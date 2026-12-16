// Test the HTTP implementation in Interval.exe without running its UI, profile or singleton.
using System;
using System.IO;
using System.Net;
using System.Net.Sockets;
using System.Reflection;
using System.Threading;

static class Loopback {
    public static void Main(string[] args) {
        string root = Path.GetFullPath(args[1]) + Path.DirectorySeparatorChar;
        if (!File.Exists(Path.Combine(root, "index.html"))) throw new Exception("Missing site");
        var launcher = Assembly.Load(File.ReadAllBytes(args[0])).GetType("IntervalDesktop.Program", true);
        const BindingFlags flags = BindingFlags.NonPublic | BindingFlags.Static;
        var listener = new TcpListener(IPAddress.Loopback, 0);
        launcher.GetField("_rootDir", flags).SetValue(null, root);
        launcher.GetField("_listener", flags).SetValue(null, listener);
        var accept = (ThreadStart)Delegate.CreateDelegate(typeof(ThreadStart), launcher.GetMethod("AcceptLoop", flags));
        listener.Start(64);
        try {
            new Thread(accept) { IsBackground = true }.Start();
            Console.WriteLine("http://127.0.0.1:" + ((IPEndPoint)listener.LocalEndpoint).Port + "/");
            Console.ReadLine();
        } finally {
            launcher.GetField("_running", flags).SetValue(null, false);
            listener.Stop();
        }
    }
}
