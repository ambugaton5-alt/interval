// Reuse the desktop server, MIME table and Chrome/Edge discovery. The launch
// and storage policy are deliberately isolated from the normal application.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const desktop=path.resolve(__dirname,'../../../../tools/desktop');
const routes={neck:'index.html#/fretboard/shapes?box=all',jam:'index.html#/jam'};

function prototypeSource(){
  const source=fs.readFileSync(path.join(desktop,'IntervalLauncher.cs'),'utf8').replaceAll('\r\n','\n');
  function section(begin,end){
    const a=source.indexOf(begin),b=source.indexOf(end,a+begin.length);
    assert(a>=0&&b>a,'Review desktop launcher at '+begin);
    return source.slice(a,b);
  }
  const header='using System.Runtime.InteropServices;\n'+section('using System;','        private const int PreferredPort')+
    section('        private static volatile bool _running','        private static string _baseUrl');
  const types=section('        private static readonly Dictionary','        [STAThread]')
    .replace('            { ".html",','            { ".webmanifest", "application/manifest+json" },\n            { ".html",');
  // The isolated rendering prototype remains a static-only server.
  const server=section('        private static void AcceptLoop()','                        string relPath =')
    .replace(/^ +LiveSong\(method, request,.*$/m,'                            SendSimple(ns, "404 Not Found", "Not found");')
    .replace('string rangeHeader = null;', 'string host = null, rangeHeader = null;')
    .replace('if (line.StartsWith("Range:', 'if (line.StartsWith("Host:", StringComparison.OrdinalIgnoreCase)) host = line.Substring(5).Trim();\n                            if (line.StartsWith("Range:')+
    '                        string fullPath = host == _authority ? AppFile(urlPath) : null;\n'+
    section('                        if (!File.Exists(fullPath))','        private static Process LaunchAppWindow(');
  assert(server.includes('host = line.Substring')&&server.includes('FindChromiumBrowser()'));
  const main=String.raw`
        // This launcher has no global mutex, tray, persistent profile or default-browser fallback.
        private static string _authority;
        private static bool Ordinary(string path)
        {
            return (File.GetAttributes(path) & FileAttributes.ReparsePoint) == 0;
        }

        // A OneDrive desktop can contain cloud placeholders. Admit just the
        // WinNT.h CLOUD family and ONEDRIVE tag for the read-only site.
        [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
        private struct FindData
        {
            public uint attributes;
            public System.Runtime.InteropServices.ComTypes.FILETIME created, accessed, written;
            public uint sizeHigh, sizeLow, tag, reserved;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 260)] public string name;
            [MarshalAs(UnmanagedType.ByValTStr, SizeConst = 14)] public string alternate;
        }
        [DllImport("kernel32.dll", CharSet = CharSet.Unicode)]
        private static extern IntPtr FindFirstFile(string file, out FindData data);
        [DllImport("kernel32.dll")]
        private static extern bool FindClose(IntPtr handle);
        private static bool SiteMember(string path)
        {
            if (Ordinary(path)) return true;
            FindData info;
            IntPtr handle = FindFirstFile(path, out info);
            if (handle == new IntPtr(-1)) return false;
            FindClose(handle);
            return (info.tag & ~0x0000F000u) == 0x9000001Au || info.tag == 0x80000021u;
        }

        private static string AppFile(string url)
        {
            string full = _rootDir;
            foreach (string part in url.TrimStart('/').Split('/'))
            {
                if (part.Length == 0 || part.StartsWith(".") || part.EndsWith(".") ||
                    part.EndsWith(" ") || part.IndexOfAny(Path.GetInvalidFileNameChars()) >= 0) return null;
                full = Path.Combine(full, part);
                if ((!File.Exists(full) && !Directory.Exists(full)) || !SiteMember(full)) return null;
            }
            return File.Exists(full) ? full : null;
        }

        private static string StartServer()
        {
            int port;
            for (;;)
            {
                _listener = new TcpListener(IPAddress.Loopback, 0);
                _listener.Start(64);
                port = ((IPEndPoint)_listener.LocalEndpoint).Port;
                if (port < 41731 || port > 41751) break;
                _listener.Stop();
            }
            _authority = "127.0.0.1:" + port;
            new Thread(AcceptLoop) { IsBackground = true }.Start();
            return "http://" + _authority + "/";
        }

        // Never follow a junction or symlink. If a file stays locked, leave the
        // rest of that private session alone rather than deleting any other path.
        private static void ClearSession(DirectoryInfo folder)
        {
            if (!Ordinary(folder.FullName)) throw new IOException();
            foreach (var entry in folder.GetFileSystemInfos())
            {
                var sub = entry as DirectoryInfo;
                if (sub != null) ClearSession(sub);
                else if (Ordinary(entry.FullName)) entry.Delete();
            }
            folder.Delete();
        }

        [STAThread]
        static int Main(string[] args)
        {
            bool check = Array.IndexOf(args, "--check") >= 0;
            try
            {
                _rootDir = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "app");
                if (!Directory.Exists(_rootDir) || !SiteMember(_rootDir) ||
                    AppFile("index.html") == null || AppFile("porcelain-pc.js") == null)
                    throw new IOException("Keep Interval Prototype.exe beside the complete app folder.");

                string url = StartServer() + (Array.IndexOf(args, "--jam") >= 0 ? "@JAM@" : "@NECK@");
                string temp = Path.GetFullPath(Path.GetTempPath());
                string id = "Interval-Prototype-" + Guid.NewGuid().ToString("N");
                string path = Path.Combine(temp, id);
                if (Directory.Exists(path)) throw new IOException("Cannot create a private profile.");
                DirectoryInfo profile = Directory.CreateDirectory(path);
                try
                {
                    if (check)
                    {
                        Console.WriteLine("http://" + _authority + "/");
                        Console.Out.Flush();
                        Console.ReadLine();
                        return 0;
                    }

                    string browser = FindChromiumBrowser();
                    if (String.IsNullOrEmpty(browser) || !Path.IsPathRooted(browser))
                        throw new IOException("Chrome or Edge is required for this prototype.");
                    string flags = "--app=\"" + url + "\" --user-data-dir=\"" + profile.FullName +
                        "\" --start-maximized --no-first-run --no-default-browser-check --disable-sync --disable-background-mode";
                    using (Process app = Process.Start(new ProcessStartInfo(browser, flags) { UseShellExecute = false }))
                    {
                        app.WaitForExit();
                        return app.ExitCode;
                    }
                }
                finally
                {
                    if (profile.FullName == Path.Combine(temp, id))
                    {
                        for (int attempt = 0; attempt < 8 && Directory.Exists(path); attempt++)
                        {
                            try { ClearSession(profile); break; }
                            catch (IOException) { Thread.Sleep(200); }
                            catch (UnauthorizedAccessException) { Thread.Sleep(200); }
                        }
                    }
                }
            }
            catch (Exception ex)
            {
                if (check) Console.Error.WriteLine(ex.Message);
                else MessageBox.Show(ex.Message, "Interval Prototype", MessageBoxButtons.OK, MessageBoxIcon.Error);
                return 1;
            }
            finally
            {
                _running = false;
                if (_listener != null) _listener.Stop();
            }
        }
`;
  return header+types+server+main.replace('@NECK@',routes.neck).replace('@JAM@',routes.jam)+'\n    }\n}\n';
}

function buildLauncher(destinationDirectory){
  const compiler=['Framework64','Framework'].map(f=>path.join(process.env.SystemRoot,
    'Microsoft.NET',f,'v4.0.30319','csc.exe')).find(n=>fs.existsSync(n));
  assert(compiler,'Windows .NET Framework 4 compiler required');
  const target=path.resolve(destinationDirectory,'Interval Prototype.exe');
  fs.mkdirSync(path.dirname(target),{recursive:true});
  const tmp=fs.realpathSync(os.tmpdir());
  const work=fs.mkdtempSync(path.join(tmp,'iv-pc-launcher-'));
  try{
    const src=path.join(work,'Prototype.cs');
    const exe=path.join(work,path.basename(target));
    fs.writeFileSync(src,prototypeSource());
    execFileSync(compiler,['/nologo','/optimize+','/target:winexe','/out:'+exe,
      '/win32icon:'+path.join(desktop,'interval.ico'),'/r:System.Drawing.dll','/r:System.Windows.Forms.dll',src],
      {windowsHide:true,stdio:'inherit'});
    fs.copyFileSync(exe,target);
    return target;
  }finally{
    assert.equal(path.dirname(fs.realpathSync(work)),tmp);
    assert(path.basename(work).startsWith('iv-pc-launcher-'));
    fs.rmSync(work,{recursive:true,maxRetries:4});
  }
}
module.exports=buildLauncher;
module.exports.routes=routes;
