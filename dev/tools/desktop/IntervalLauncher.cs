// Interval Desktop Launcher (Windows Native .NET 4.x GUI Executable)
// Serves the local Interval workspace on http://127.0.0.1:41731/ (zero stale cache,
// persistent localStorage/IntervalStore across updates, full AudioWorklet/audio input
// secure context) and opens Interval in a standalone desktop app window + tray icon.
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.IO;
using System.IO.MemoryMappedFiles;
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
            // Exercise the actual desktop HTTP path in a disposable browser.
            // Avoid the user's port, profile, tray and single-instance mutex.
            if (args.Length == 1 && args[0] == "--check-band")
            {
                _rootDir = FindAppRoot();
                if (_rootDir == null) return;
                int testPort = StartServer(true);
                if (testPort <= 0) return;
                Console.WriteLine("http://127.0.0.1:" + testPort + "/");
                Console.Out.Flush();
                Console.ReadLine();
                Shutdown();
                return;
            }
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

                bool phone = Array.Exists(args, a => string.Equals(a, "--phone", StringComparison.OrdinalIgnoreCase));
                bool improvise = Array.Exists(args, a => string.Equals(a, "--improvise", StringComparison.OrdinalIgnoreCase));
                _stayInTray = Array.Exists(args, a => string.Equals(a, "--tray", StringComparison.OrdinalIgnoreCase));

                // The mutex includes older copies. Only reuse a window server
                // that identifies this folder and its actual listening port.
                if (!createdNew)
                {
                    int existing = FindRunningPort(_rootDir);
                    if (existing == 0)
                    {
                        MessageBox.Show(
                            "Another copy of Interval is running. Save your work, choose Exit Interval in the system tray, then open this shortcut again.",
                            "Interval", MessageBoxButtons.OK, MessageBoxIcon.Information);
                        return;
                    }
                    OpenWindow(existing, phone, improvise);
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
                _baseUrl = DesktopUrl(port);

                using (var endpoint = PublishPort(_rootDir, port))
                {
                    SetupTray();
                    Process appProc = OpenWindow(port, phone, improvise);
                    if (appProc != null && !_stayInTray)
                    {
                        ThreadPool.QueueUserWorkItem(_ => WatchProcess(appProc));
                    }
                    Application.Run();
                    Shutdown();
                }
            }
        }

        private static string DesktopUrl(int port)
        {
            return "http://127.0.0.1:" + port + "/?desktop=1";
        }

        private static Process OpenWindow(int port, bool phone, bool improvise)
        {
            string url = DesktopUrl(port) + (phone ? "&phone=1" : "") + (improvise ? "#/jam?improvise=1" : "");
            return LaunchAppWindow(url, phone ? 406 : 1280, phone ? 884 : 860, phone);
        }

        // Share only the port, for the lifetime of this launcher. Do not
        // expose filesystem paths over HTTP or store a stale port on disk.
        private static string EndpointName(string root)
        {
            string dir = Path.GetFullPath(root).TrimEnd(Path.DirectorySeparatorChar).ToUpperInvariant();
            using (var hash = System.Security.Cryptography.SHA256.Create())
                return MutexName + "_" + BitConverter.ToString(hash.ComputeHash(Encoding.UTF8.GetBytes(dir)));
        }

        private static MemoryMappedFile PublishPort(string root, int port)
        {
            var endpoint = MemoryMappedFile.CreateNew(EndpointName(root), sizeof(int));
            using (var view = endpoint.CreateViewAccessor()) view.Write(0, port);
            return endpoint;
        }

        private static int FindRunningPort(string root)
        {
            // A second shortcut can land between mutex creation and bind.
            for (int i = 0; i < 12; i++)
            {
                try
                {
                    using (var endpoint = MemoryMappedFile.OpenExisting(EndpointName(root), MemoryMappedFileRights.Read))
                    using (var view = endpoint.CreateViewAccessor(0, sizeof(int), MemoryMappedFileAccess.Read))
                    {
                        int port = view.ReadInt32(0);
                        if (port >= PreferredPort && port <= PreferredPort + 20) return port;
                    }
                }
                catch (FileNotFoundException) { }
                catch (UnauthorizedAccessException) { return 0; }
                Thread.Sleep(50);
            }
            return 0;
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

        private static int StartServer(bool temporary = false)
        {
            for (int port = PreferredPort; port <= PreferredPort + 20; port++)
            {
                try
                {
                    var tcp = new TcpListener(IPAddress.Loopback, temporary ? 0 : port);
                    tcp.Start(64);
                    _listener = tcp;
                    var acceptThread = new Thread(AcceptLoop) { IsBackground = true, Name = "IntervalHttpAccept" };
                    acceptThread.Start();
                    return ((IPEndPoint)tcp.LocalEndpoint).Port;
                }
                catch (SocketException)
                {
                    // Try next port
                }
            }
            return -1;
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

                        string rangeHeader = null;
                        string line;
                        while (!string.IsNullOrEmpty(line = reader.ReadLine()))
                        {
                            if (line.StartsWith("Range:", StringComparison.OrdinalIgnoreCase))
                                rangeHeader = line.Substring(6).Trim();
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
