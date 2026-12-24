// Interval Desktop Launcher (Windows Native .NET 4.x GUI Executable)
// Serves the local Interval workspace on http://127.0.0.1:41731/ (zero stale cache,
// persistent localStorage/IntervalStore across updates, full AudioWorklet/Mic/MIDI
// secure context) and opens Interval in a standalone desktop app window + tray icon.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Text;
using System.Threading;
using System.Windows.Forms;
using Microsoft.Win32;

namespace IntervalDesktop
{
    static class Program
    {
        private const int PreferredPort = 41731;
        private const string MutexName = "Local\\IntervalDesktopLauncher_v1";
        private static volatile bool _running = true;
        private static TcpListener _listener;
        private static string _rootDir;
        private static string _baseUrl;
        private static NotifyIcon _tray;
        private static bool _stayInTray = false;

        private static readonly Dictionary<string, string> MimeTypes = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase)
        {
            { ".html", "text/html; charset=utf-8" },
            { ".htm",  "text/html; charset=utf-8" },
            { ".js",   "application/javascript; charset=utf-8" },
            { ".mjs",  "application/javascript; charset=utf-8" },
            { ".css",  "text/css; charset=utf-8" },
            { ".json", "application/json; charset=utf-8" },
            { ".svg",  "image/svg+xml" },
            { ".png",  "image/png" },
            { ".jpg",  "image/jpeg" },
            { ".jpeg", "image/jpeg" },
            { ".webp", "image/webp" },
            { ".ico",  "image/x-icon" },
            { ".woff", "font/woff" },
            { ".woff2","font/woff2" },
            { ".ttf",  "font/ttf" },
            { ".wav",  "audio/wav" },
            { ".ogg",  "audio/ogg" },
            { ".mp3",  "audio/mpeg" },
            { ".flac", "audio/flac" },
            { ".m4a",  "audio/mp4" },
            { ".wasm", "application/wasm" },
            { ".txt",  "text/plain; charset=utf-8" },
            { ".md",   "text/markdown; charset=utf-8" },
            { ".pdf",  "application/pdf" },
        };

        [STAThread]
        static void Main(string[] args)
        {
            Application.EnableVisualStyles();
            Application.SetCompatibleTextRenderingDefault(false);

            bool createdNew;
            using (var mutex = new Mutex(true, MutexName, out createdNew))
            {
                _rootDir = FindAppRoot();
                if (_rootDir == null)
                {
                    MessageBox.Show(
                        "Could not find Interval's index.html beside Interval.exe.\n\nKeep Interval.exe inside your Interval folder.",
                        "Interval", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    return;
                }

                // If another Interval.exe is already serving on PreferredPort, just open a window to it
                if (!createdNew)
                {
                    LaunchAppWindow("http://127.0.0.1:" + PreferredPort + "/?desktop=1", 1280, 860, false);
                    return;
                }

                int port = StartServer();
                if (port <= 0)
                {
                    MessageBox.Show(
                        "Could not bind a local port on 127.0.0.1 for Interval.",
                        "Interval", MessageBoxButtons.OK, MessageBoxIcon.Error);
                    return;
                }
                _baseUrl = "http://127.0.0.1:" + port + "/?desktop=1";

                bool phoneMode = false;
                foreach (var a in args)
                {
                    if (string.Equals(a, "--phone", StringComparison.OrdinalIgnoreCase)) phoneMode = true;
                    if (string.Equals(a, "--tray", StringComparison.OrdinalIgnoreCase)) _stayInTray = true;
                }

                SetupTray();
                Process appProc = phoneMode
                    ? LaunchAppWindow(_baseUrl, 406, 884, true)
                    : LaunchAppWindow(_baseUrl, 1280, 860, false);

                if (appProc != null && !_stayInTray)
                {
                    ThreadPool.QueueUserWorkItem(_ => WatchProcess(appProc));
                }

                Application.Run();
                Shutdown();
            }
        }

        private static string FindAppRoot()
        {
            string dir = AppDomain.CurrentDomain.BaseDirectory;
            for (int i = 0; i < 4 && !string.IsNullOrEmpty(dir); i++)
            {
                if (File.Exists(Path.Combine(dir, "index.html"))) return Path.GetFullPath(dir);
                var parent = Directory.GetParent(dir);
                dir = parent != null ? parent.FullName : null;
            }
            return null;
        }

        private static int StartServer()
        {
            for (int port = PreferredPort; port <= PreferredPort + 20; port++)
            {
                try
                {
                    var tcp = new TcpListener(IPAddress.Loopback, port);
                    tcp.Start(64);
                    _listener = tcp;
                    var acceptThread = new Thread(AcceptLoop) { IsBackground = true, Name = "IntervalHttpAccept" };
                    acceptThread.Start();
                    return port;
                }
                catch (SocketException)
                {
                    // Try next port
                }
            }
            return -1;
        }

        private static readonly string LiveToken = Guid.NewGuid().ToString("N");
        private static int _liveBusy;

        private static void LiveReply(NetworkStream ns, string status, string json)
        {
            byte[] body = Encoding.UTF8.GetBytes(json);
            byte[] headers = Encoding.ASCII.GetBytes("HTTP/1.1 " + status +
                "\r\nContent-Type: application/json; charset=utf-8\r\nCache-Control: no-store" +
                "\r\nCross-Origin-Resource-Policy: same-origin\r\nX-Content-Type-Options: nosniff" +
                "\r\nConnection: close\r\nContent-Length: " + body.Length + "\r\n\r\n");
            ns.Write(headers, 0, headers.Length);
            ns.Write(body, 0, body.Length);
        }

        // The desktop app supplies the host, port and helper. A page can send
        // a bounded song, never an executable, argument, path or device name.
        private static void LiveSong(string method, Dictionary<string,string> headers,
            int port, NetworkStream ns, StreamReader reader)
        {
            const string error = "{\"ok\":false}";
            Func<string,string> get = key => headers.ContainsKey(key) ? headers[key] : "";
            string host = "127.0.0.1:" + port;
            if (get("Host") != host || get("Sec-Fetch-Site") != "same-origin" ||
                (method == "GET" && get("X-Interval-Live") != "1") ||
                (method == "POST" && (get("Origin") != "http://" + host || get("X-Interval-Live") != LiveToken)))
            {
                LiveReply(ns, "403 Forbidden", error);
                return;
            }
            if (method != "GET" && method != "POST")
            {
                LiveReply(ns, "405 Method Not Allowed", error);
                return;
            }
            string node = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
                "nodejs", "node.exe");
            const string helper = "dev/sound-lab/live-guitar/from-jam.mjs";
            if (!File.Exists(node) || !File.Exists(Path.Combine(_rootDir, helper)))
            {
                LiveReply(ns, "503 Service Unavailable", error);
                return;
            }
            if (method == "GET")
            {
                LiveReply(ns, "200 OK", "{\"version\":1,\"token\":\"" + LiveToken + "\"}");
                return;
            }
            long length;
            if (get("Content-Type") != "application/octet-stream" || headers.ContainsKey("Transfer-Encoding") ||
                !long.TryParse(get("Content-Length"), System.Globalization.NumberStyles.None,
                    System.Globalization.CultureInfo.InvariantCulture, out length) || length < 1)
            {
                LiveReply(ns, "400 Bad Request", error);
                return;
            }
            if (length > 256L * 1024 * 1024)
            {
                LiveReply(ns, "413 Payload Too Large", error);
                return;
            }
            if (Interlocked.CompareExchange(ref _liveBusy, 1, 0) != 0)
            {
                LiveReply(ns, "409 Conflict", error);
                return;
            }
            string result = error, status = "500 Internal Server Error";
            try
            {
                var options = new ProcessStartInfo(node, helper) {
                    WorkingDirectory = _rootDir, UseShellExecute = false,
                    RedirectStandardInput = true, RedirectStandardOutput = true,
                    WindowStyle = ProcessWindowStyle.Hidden, CreateNoWindow = true
                };
                using (var process = Process.Start(options))
                {
                    try
                    {
                        // Read from the SAME single-byte reader as the headers.
                        // It may have buffered part of the first WAV already.
                        var chars = new char[32768];
                        var bytes = new byte[chars.Length];
                        var input = process.StandardInput.BaseStream;
                        while (length > 0)
                        {
                            int n = reader.Read(chars, 0, (int)Math.Min(length, chars.Length));
                            if (n == 0) throw new EndOfStreamException();
                            reader.CurrentEncoding.GetBytes(chars, 0, n, bytes, 0);
                            input.Write(bytes, 0, n);
                            length -= n;
                        }
                        input.Close();
                        if (process.WaitForExit(80000))
                        {
                            string reply = process.StandardOutput.ReadToEnd().Trim();
                            if (process.ExitCode == 0 && reply.Length <= 1024 && reply.StartsWith("{") && reply.EndsWith("}"))
                            {
                                status = "200 OK";
                                result = reply;
                            }
                            else if (process.ExitCode == 2) status = "422 Unprocessable Entity";
                            else if (process.ExitCode == 3) status = "409 Conflict";
                            else if (process.ExitCode == 4) status = "503 Service Unavailable";
                        }
                    }
                    finally
                    {
                        if (!process.HasExited) process.Kill();
                    }
                }
            }
            catch (IOException) { }
            catch (System.ComponentModel.Win32Exception) { status = "503 Service Unavailable"; }
            finally { Interlocked.Exchange(ref _liveBusy, 0); }
            LiveReply(ns, status, result);
        }

        private static void AcceptLoop()
        {
            while (_running)
            {
                try
                {
                    TcpClient client = _listener.AcceptTcpClient();
                    ThreadPool.QueueUserWorkItem(_ => HandleClient(client));
                }
                catch
                {
                    if (!_running) break;
                }
            }
        }

        private static void HandleClient(TcpClient client)
        {
            using (client)
            {
                try
                {
                    client.ReceiveTimeout = 10000;
                    client.SendTimeout = 15000;
                    using (NetworkStream ns = client.GetStream())
                    using (var reader = new StreamReader(ns, Encoding.GetEncoding(28591), false, 4096, true))
                    {
                        string reqLine = reader.ReadLine();
                        if (string.IsNullOrEmpty(reqLine)) return;

                        string[] parts = reqLine.Split(' ');
                        if (parts.Length < 2) return;
                        string method = parts[0].ToUpperInvariant();
                        string rawTarget = parts[1];

                        var request = new Dictionary<string,string>(StringComparer.OrdinalIgnoreCase);
                        string rangeHeader = null;
                        string line;
                        while (!string.IsNullOrEmpty(line = reader.ReadLine()))
                        {
                            if (rawTarget == "/__interval/live")
                            {
                                int colon = line.IndexOf(':');
                                string key = colon < 1 ? "" : line.Substring(0,colon).Trim();
                                if (key == "" || request.Count > 100 || request.ContainsKey(key))
                                {
                                    SendSimple(ns, "400 Bad Request", "Invalid headers");
                                    return;
                                }
                                request.Add(key,line.Substring(colon+1).Trim());
                            }
                            if (line.StartsWith("Range:", StringComparison.OrdinalIgnoreCase))
                                rangeHeader = line.Substring(6).Trim();
                        }

                        if (rawTarget == "/__interval/live")
                        {
                            LiveSong(method, request, ((IPEndPoint)client.Client.LocalEndPoint).Port, ns, reader);
                            return;
                        }
                        if (method != "GET" && method != "HEAD")
                        {
                            SendSimple(ns, "405 Method Not Allowed", "Method not allowed");
                            return;
                        }

                        int qIdx = rawTarget.IndexOf('?');
                        string urlPath = qIdx >= 0 ? rawTarget.Substring(0, qIdx) : rawTarget;
                        urlPath = Uri.UnescapeDataString(urlPath);
                        if (string.IsNullOrEmpty(urlPath) || urlPath == "/") urlPath = "/index.html";

                        string relPath = urlPath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar);
                        string fullPath = Path.GetFullPath(Path.Combine(_rootDir, relPath));

                        // Path traversal guard (enforce directory boundary with trailing separator)
                        string rootNorm = Path.GetFullPath(_rootDir).TrimEnd(Path.DirectorySeparatorChar, Path.AltDirectorySeparatorChar);
                        string rootPrefix = rootNorm + Path.DirectorySeparatorChar;
                        if (!fullPath.Equals(rootNorm, StringComparison.OrdinalIgnoreCase) &&
                            !fullPath.StartsWith(rootPrefix, StringComparison.OrdinalIgnoreCase))
                        {
                            SendSimple(ns, "403 Forbidden", "Forbidden");
                            return;
                        }

                        if (Directory.Exists(fullPath))
                        {
                            fullPath = Path.Combine(fullPath, "index.html");
                        }

                        if (!File.Exists(fullPath))
                        {
                            SendSimple(ns, "404 Not Found", "Not found: " + urlPath);
                            return;
                        }

                        string ext = Path.GetExtension(fullPath);
                        string mime;
                        if (!MimeTypes.TryGetValue(ext, out mime)) mime = "application/octet-stream";

                        var fi = new FileInfo(fullPath);
                        long totalLen = fi.Length;
                        long start = 0;
                        long end = totalLen - 1;
                        bool isRange = false;

                        if (!string.IsNullOrEmpty(rangeHeader) && rangeHeader.StartsWith("bytes=", StringComparison.OrdinalIgnoreCase))
                        {
                            string spec = rangeHeader.Substring(6).Split(',')[0].Trim();
                            string[] bounds = spec.Split('-');
                            if (bounds.Length == 2)
                            {
                                long s, e;
                                bool hasS = long.TryParse(bounds[0], out s);
                                bool hasE = long.TryParse(bounds[1], out e);
                                if (hasS)
                                {
                                    start = Math.Max(0, Math.Min(s, totalLen - 1));
                                    end = hasE ? Math.Min(e, totalLen - 1) : totalLen - 1;
                                    isRange = true;
                                }
                                else if (hasE && e > 0)
                                {
                                    start = Math.Max(0, totalLen - e);
                                    end = totalLen - 1;
                                    isRange = true;
                                }
                            }
                        }

                        long contentLen = Math.Max(0, end - start + 1);
                        var sb = new StringBuilder();
                        sb.Append(isRange ? "HTTP/1.1 206 Partial Content\r\n" : "HTTP/1.1 200 OK\r\n");
                        sb.Append("Content-Type: ").Append(mime).Append("\r\n");
                        sb.Append("Content-Length: ").Append(contentLen).Append("\r\n");
                        sb.Append("Accept-Ranges: bytes\r\n");
                        if (isRange)
                        {
                            sb.Append("Content-Range: bytes ").Append(start).Append("-").Append(end).Append("/").Append(totalLen).Append("\r\n");
                        }
                        sb.Append("Cache-Control: no-store, no-cache, must-revalidate\r\n");
                        sb.Append("Pragma: no-cache\r\n");
                        sb.Append("Connection: close\r\n\r\n");

                        byte[] hdr = Encoding.ASCII.GetBytes(sb.ToString());
                        ns.Write(hdr, 0, hdr.Length);

                        if (method == "GET" && contentLen > 0)
                        {
                            using (var fs = new FileStream(fullPath, FileMode.Open, FileAccess.Read, FileShare.ReadWrite))
                            {
                                if (start > 0) fs.Seek(start, SeekOrigin.Begin);
                                byte[] buf = new byte[65536];
                                long rem = contentLen;
                                while (rem > 0)
                                {
                                    int r = fs.Read(buf, 0, (int)Math.Min(buf.Length, rem));
                                    if (r <= 0) break;
                                    ns.Write(buf, 0, r);
                                    rem -= r;
                                }
                            }
                        }
                        ns.Flush();
                    }
                }
                catch
                {
                    // Client disconnected cleanly
                }
            }
        }

        private static void SendSimple(NetworkStream ns, string status, string body)
        {
            byte[] b = Encoding.UTF8.GetBytes(body);
            string h = "HTTP/1.1 " + status + "\r\nContent-Type: text/plain; charset=utf-8\r\nContent-Length: " + b.Length + "\r\nConnection: close\r\n\r\n";
            byte[] hb = Encoding.ASCII.GetBytes(h);
            ns.Write(hb, 0, hb.Length);
            ns.Write(b, 0, b.Length);
        }

        private static string FindChromiumBrowser()
        {
            string[] candidates =
            {
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Google\\Chrome\\Application\\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Google\\Chrome\\Application\\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Google\\Chrome\\Application\\chrome.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFilesX86), "Microsoft\\Edge\\Application\\msedge.exe"),
                Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles), "Microsoft\\Edge\\Application\\msedge.exe"),
            };
            foreach (string c in candidates)
            {
                if (!string.IsNullOrEmpty(c) && File.Exists(c)) return c;
            }
            string[] regKeys =
            {
                @"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe",
                @"SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\msedge.exe",
            };
            foreach (string rk in regKeys)
            {
                try
                {
                    using (var key = Registry.LocalMachine.OpenSubKey(rk))
                    {
                        var val = key != null ? key.GetValue("") as string : null;
                        if (!string.IsNullOrEmpty(val) && File.Exists(val)) return val;
                    }
                }
                catch { }
            }
            return null;
        }

        private static Process LaunchAppWindow(string url, int width, int height, bool phoneProfile)
        {
            string browser = FindChromiumBrowser();
            if (browser != null)
            {
                string profileDir = Path.Combine(
                    Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                    phoneProfile ? "IntervalDesktopPhone" : "IntervalDesktop");
                try { Directory.CreateDirectory(profileDir); } catch { }
                string args = string.Format(
                    "--app=\"{0}\" --user-data-dir=\"{1}\" --window-size={2},{3} --no-first-run --no-default-browser-check",
                    url, profileDir, width, height);
                try
                {
                    return Process.Start(new ProcessStartInfo(browser, args) { UseShellExecute = false });
                }
                catch { }
            }
            try
            {
                return Process.Start(new ProcessStartInfo(url) { UseShellExecute = true });
            }
            catch
            {
                return null;
            }
        }

        private static void WatchProcess(Process proc)
        {
            try
            {
                proc.WaitForExit();
                // Short grace period in case Chromium handed off to an existing profile window
                Thread.Sleep(600);
                if (!_stayInTray && _running)
                {
                    // If user launched a second window from tray, stay alive; if process exited quickly (<1.5s, handoff), keep tray alive
                    if ((DateTime.UtcNow - proc.StartTime.ToUniversalTime()).TotalSeconds >= 2.0)
                    {
                        Application.Exit();
                    }
                }
            }
            catch { }
        }

        private static void SetupTray()
        {
            var menu = new ContextMenuStrip();
            var openItem = new ToolStripMenuItem("Open Interval (Desktop)");
            openItem.Font = new Font(openItem.Font, FontStyle.Bold);
            openItem.Click += (s, e) => LaunchAppWindow(_baseUrl, 1280, 860, false);

            var phoneItem = new ToolStripMenuItem("Open Phone Preview (390×844)");
            phoneItem.Click += (s, e) => { _stayInTray = true; LaunchAppWindow(_baseUrl, 406, 884, true); };

            var browserItem = new ToolStripMenuItem("Open in Default Browser");
            browserItem.Click += (s, e) => { _stayInTray = true; try { Process.Start(new ProcessStartInfo(_baseUrl) { UseShellExecute = true }); } catch { } };

            var copyItem = new ToolStripMenuItem("Copy URL (" + _baseUrl + ")");
            copyItem.Click += (s, e) => { try { Clipboard.SetText(_baseUrl); } catch { } };

            var exitItem = new ToolStripMenuItem("Exit Interval");
            exitItem.Click += (s, e) => Application.Exit();

            menu.Items.Add(openItem);
            menu.Items.Add(phoneItem);
            menu.Items.Add(browserItem);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(copyItem);
            menu.Items.Add(new ToolStripSeparator());
            menu.Items.Add(exitItem);

            Icon appIcon = null;
            try { appIcon = Icon.ExtractAssociatedIcon(Application.ExecutablePath); } catch { }

            _tray = new NotifyIcon
            {
                Icon = appIcon ?? SystemIcons.Application,
                Text = "Interval · Local App (" + _baseUrl + ")",
                ContextMenuStrip = menu,
                Visible = true,
            };
            _tray.DoubleClick += (s, e) => LaunchAppWindow(_baseUrl, 1280, 860, false);
        }

        private static void Shutdown()
        {
            _running = false;
            try { if (_listener != null) _listener.Stop(); } catch { }
            try
            {
                if (_tray != null)
                {
                    _tray.Visible = false;
                    _tray.Dispose();
                    _tray = null;
                }
            }
            catch { }
        }
    }
}
