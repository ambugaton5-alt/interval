// Can Interval's page and a D3D12 surface share one window? The page is transparent where the neck goes and
// sits above the native surface, so its menus and focus rings stay ordinary HTML.
// Both layers draw a bar from the same counter. Screen grabs then show how far apart they land.
// Window.exe [seconds] [shader work] [result.json] [shot.png]
using System; using System.Collections.Generic; using System.Diagnostics; using System.Drawing; using System.Drawing.Imaging; using System.Globalization;
using System.IO; using System.Linq; using System.Runtime.InteropServices; using System.Threading; using System.Windows.Forms; using IntervalDXR; using N = IntervalDXR.D3D12Native;

[ComImport, Guid("4e8a3389-c9d8-4bd2-b6b5-124fee6cc14d"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] public interface IEnvDone { [PreserveSig] int Invoke(int hr, IntPtr env); }
[ComImport, Guid("02fab84b-1428-4fb7-ad45-1b2e64736184"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] public interface ICompDone { [PreserveSig] int Invoke(int hr, IntPtr controller); }
[ComImport, Guid("57213f19-00e6-49fa-8e07-898ea01ecbd2"), InterfaceType(ComInterfaceType.InterfaceIsIUnknown)] public interface IMessage { [PreserveSig] int Invoke(IntPtr sender, IntPtr args); }
[ComVisible(true), ClassInterface(ClassInterfaceType.None)] public class EnvDone : IEnvDone { public Func<int, IntPtr, int> F; public int Invoke(int h, IntPtr p) { return F(h, p); } }
[ComVisible(true), ClassInterface(ClassInterfaceType.None)] public class CompDone : ICompDone { public Func<int, IntPtr, int> F; public int Invoke(int h, IntPtr p) { return F(h, p); } }
[ComVisible(true), ClassInterface(ClassInterfaceType.None)] public class Message : IMessage { public Func<IntPtr, int> F; public int Invoke(IntPtr s, IntPtr a) { return F(a); } }

unsafe class Host : Form {
  [StructLayout(LayoutKind.Sequential)] struct RECT { public int l, t, r, b; }
  [StructLayout(LayoutKind.Sequential)] struct PT { public int x, y; }
  [DllImport("WebView2Loader.dll", CharSet = CharSet.Unicode)] static extern int CreateCoreWebView2EnvironmentWithOptions(string exe, string data, IntPtr opt, IntPtr done);
  [DllImport("dcomp.dll")] static extern int DCompositionCreateDevice(IntPtr dxgi, ref Guid iid, out IntPtr dev);
  [DllImport("user32.dll")] static extern bool SetProcessDpiAwarenessContext(IntPtr v);
  delegate int D0(IntPtr s); delegate int DP(IntPtr s, IntPtr a); delegate int DO(IntPtr s, out IntPtr a); delegate int DTarget(IntPtr s, IntPtr hwnd, int top, out IntPtr t); delegate int DAdd(IntPtr s, IntPtr v, int above, IntPtr r);
  delegate int DRect(IntPtr s, RECT r); delegate int DCol(IntPtr s, uint c); delegate int DHwnd(IntPtr s, IntPtr hwnd, IntPtr h); delegate int DStr(IntPtr s, [MarshalAs(UnmanagedType.LPWStr)] string v); delegate int DEvt(IntPtr s, IntPtr h, out long tok); delegate int DMouse(IntPtr s, int kind, int keys, uint data, PT p);
  delegate int DSwap(IntPtr f, IntPtr q, ref N.DXGI_SWAP_CHAIN_DESC1 d, IntPtr o, out IntPtr sc); delegate int DQI(IntPtr s, ref Guid g, out IntPtr p);
  static T V<T>(IntPtr o, int i) where T : class { return Marshal.GetDelegateForFunctionPointer(*(*(IntPtr**)o + i), typeof(T)) as T; }
  static IntPtr QI(IntPtr o, string g) { Guid id = new Guid(g); IntPtr p; N.Check(V<DQI>(o, 0)(o, ref id, out p), "QueryInterface " + g); return p; }
  static readonly List<object> alive = new List<object>();
  static IntPtr Com(object o, Type t) { alive.Add(o); return Marshal.GetComInterfaceForObject(o, t); }

  const int CW = 1280, CH = 640; double seconds; uint work; string json, shot; IntPtr dcomp, visNeck, visPage, comp, ctl, core; volatile int counter; volatile string pageStats = "null"; volatile int clicks; volatile bool stop, ready; readonly List<double> gaps = new List<double>(); readonly List<int> lag = new List<int>(); readonly Stopwatch clock = Stopwatch.StartNew();
  protected override CreateParams CreateParams { get { var c = base.CreateParams; c.ExStyle |= 0x00200000 | 0x8 | 0x08000000; return c; } }
  protected override bool ShowWithoutActivation { get { return true; } }
  protected override void OnPaintBackground(PaintEventArgs e) { }
  Host(string[] a) { seconds = a.Length > 0 ? double.Parse(a[0], CultureInfo.InvariantCulture) : 10; work = a.Length > 1 ? uint.Parse(a[1]) : 0; json = a.Length > 2 ? a[2] : "window.json"; shot = a.Length > 3 ? a[3] : "window.png"; Text = "Interval window test"; FormBorderStyle = FormBorderStyle.FixedSingle; StartPosition = FormStartPosition.Manual; Location = new Point(80, 80); ClientSize = new Size(CW, CH); }
  static int X(int n) { int s = (n * 6) % 2000; return 100 + (s < 1000 ? s : 2000 - s); }

  protected override void OnLoad(EventArgs e) {
    base.OnLoad(e); Guid id = new Guid("C37EA93A-E7AA-450D-B16F-9746CB0407F3"); N.Check(DCompositionCreateDevice(IntPtr.Zero, ref id, out dcomp), "DCompositionCreateDevice");
    IntPtr target, root; N.Check(V<DTarget>(dcomp, 6)(dcomp, Handle, 1, out target), "Target"); N.Check(V<DO>(dcomp, 7)(dcomp, out root), "Visual"); V<DO>(dcomp, 7)(dcomp, out visNeck); V<DO>(dcomp, 7)(dcomp, out visPage);
    N.Check(V<DP>(target, 3)(target, root), "SetRoot"); N.Check(V<DAdd>(root, 16)(root, visNeck, 1, IntPtr.Zero), "Add neck"); N.Check(V<DAdd>(root, 16)(root, visPage, 1, visNeck), "Add page");
    new Thread(Render) { IsBackground = true }.Start();
    string data = Path.Combine(Path.GetTempPath(), "interval-window-test"); int hr = CreateCoreWebView2EnvironmentWithOptions(null, data, IntPtr.Zero, Com(new EnvDone { F = OnEnv }, typeof(IEnvDone))); N.Check(hr, "Create environment");
  }
  int OnEnv(int hr, IntPtr env) { try { N.Check(hr, "Environment"); IntPtr e3 = QI(env, "80a22ae3-be7c-4ce2-afe1-5a50056cdeeb"); N.Check(V<DHwnd>(e3, 9)(e3, Handle, Com(new CompDone { F = OnComp }, typeof(ICompDone))), "Composition controller"); } catch (Exception x) { Fail(x); } return 0; }
  int OnComp(int hr, IntPtr c) { try {
      N.Check(hr, "Controller"); Marshal.AddRef(c); comp = c; N.Check(V<DP>(comp, 4)(comp, visPage), "RootVisualTarget"); ctl = QI(c, "4d00c0d1-9434-4eb6-8078-8697a560334f"); IntPtr c2 = QI(c, "c979903e-d4ca-4228-92eb-47ee3fa96eab"); N.Check(V<DCol>(c2, 27)(c2, 0), "Transparent page");
      N.Check(V<DRect>(ctl, 6)(ctl, new RECT { r = CW, b = CH }), "Bounds"); N.Check(V<DO>(ctl, 25)(ctl, out core), "Page"); long tok; N.Check(V<DEvt>(core, 34)(core, Com(new Message { F = OnMessage }, typeof(IMessage)), out tok), "Messages"); N.Check(V<DStr>(core, 6)(core, Page), "Navigate"); N.Check(V<D0>(dcomp, 3)(dcomp), "Commit"); } catch (Exception x) { Fail(x); } return 0; }
  int OnMessage(IntPtr args) { IntPtr s; if (V<DO>(args, 5)(args, out s) < 0) return 0; string m = Marshal.PtrToStringUni(s); Marshal.FreeCoTaskMem(s); if (m[0] == 'n') { counter = int.Parse(m.Substring(1)); if (!ready) { ready = true; new Thread(Watch) { IsBackground = true }.Start(); } } else if (m[0] == 'c') clicks++; else pageStats = m; return 0; }
  void Fail(Exception x) { Console.WriteLine("FAILED " + x.Message); Environment.Exit(1); }

  const string Page = @"<!doctype html><style>html,body{margin:0;height:100%;background:transparent;overflow:hidden;font:600 17px system-ui;color:#ddd}
header,footer{position:absolute;left:0;right:0;background:#1b1917;padding:0 24px;height:70px;line-height:70px}footer{bottom:0}
#card{position:absolute;left:480px;top:210px;width:300px;padding:18px;border-radius:14px;background:rgba(30,27,24,.82);box-shadow:0 14px 40px #000a}
button{font:inherit;padding:8px 14px}#bar{position:absolute;top:70px;left:0;width:24px;height:90px;background:#f0f;will-change:transform}</style>
<header>Interval’s page, in HTML</header><div id=bar></div><div id=card>An HTML card over the native surface<br><br><button id=b>Click test</button></div><footer>Page footer</footer><script>
let n=0,last=0,g=[];b.onclick=()=>chrome.webview.postMessage('c');
const X=n=>{const s=n*6%2000;return 100+(s<1000?s:2000-s)};
function f(t){if(last)g.push(t-last);last=t;n++;bar.style.transform='translateX('+X(n)+'px)';chrome.webview.postMessage('n'+n);
 if(n%60==0&&g.length>120){const q=g.slice(60).sort((a,b)=>a-b),p=v=>+q[Math.floor(v*(q.length-1))].toFixed(2);chrome.webview.postMessage(JSON.stringify({frames:q.length,p50:p(.5),p95:p(.95),p99:p(.99),max:p(1)}))}requestAnimationFrame(f)}requestAnimationFrame(f)</script>";
  const string Hlsl = @"cbuffer C:register(b0){uint W,H,X,Work;float T;};RWTexture2D<float4> O:register(u0);
[numthreads(8,8,1)]void Main(uint3 i:SV_DispatchThreadID){float2 p=i.xy;float a=0;for(uint k=0;k<Work;k++)a=frac(sin(a*12.9898+p.x*.013+p.y*.071)*43758.5);
 float d=length(p-float2(W*.5+300*sin(T*.7),H*.5));float3 c=float3(.10,.09,.08)+.35*exp(-d*d/9000)*float3(1,.35,.2)+a*.002;
 if(p.x>=X&&p.x<X+24&&p.y>=380&&p.y<480)c=float3(0,1,1);O[i.xy]=float4(c,1);}";

  void Render() { try {
      IntPtr dev, queue, list, fence, heap, sig, factory, sc1, blob, err; Guid g = N.IID_ID3D12Device5; N.Check(N.D3D12CreateDevice(IntPtr.Zero, N.D3D_FEATURE_LEVEL_12_1, ref g, out dev), "Device"); queue = N.CreateCommandQueue(dev, 0); IntPtr al = N.CreateCommandAllocator(dev, 0); list = N.CreateCommandList(dev, 0, al); N.Close(list); fence = N.CreateFence(dev, 0); IntPtr ev = N.CreateEventW(IntPtr.Zero, 0, 0, IntPtr.Zero);
      g = N.IID_IDXGIFactory4; N.Check(N.CreateDXGIFactory1(ref g, out factory), "Factory"); var sd = new N.DXGI_SWAP_CHAIN_DESC1 { Width = CW, Height = CH, Format = 28, SampleCount = 1, BufferUsage = 0x20, BufferCount = 2, Scaling = 0, SwapEffect = 4, AlphaMode = 1 };
      N.Check(V<DSwap>(factory, 24)(factory, queue, ref sd, IntPtr.Zero, out sc1), "CreateSwapChainForComposition"); IntPtr sc = QI(sc1, N.IID_IDXGISwapChain3.ToString()); IntPtr[] bb = { N.SwapChainGetBuffer(sc, 0), N.SwapChainGetBuffer(sc, 1) }; N.Check(V<DP>(visNeck, 15)(visNeck, sc1), "SetContent"); N.Check(V<D0>(dcomp, 3)(dcomp), "Commit");
      heap = N.CreateDescriptorHeap(dev, 0, 1, true); IntPtr tex = N.CreateCommittedResource(dev, 1, N.D3D12_RESOURCE_DESC.Tex2D(28, CW, CH, 4, 1), 8); var ud = new N.D3D12_UNORDERED_ACCESS_VIEW_DESC { Format = 28, ViewDimension = 4 }; N.CreateUAV(dev, tex, &ud, N.GetCPUDescriptorHandleForHeapStart(heap));
      var range = new N.D3D12_DESCRIPTOR_RANGE { RangeType = 1, NumDescriptors = 1 }; var rp = stackalloc N.D3D12_ROOT_PARAMETER[2]; rp[0] = new N.D3D12_ROOT_PARAMETER { ParameterType = 1, Num32BitValues = 5 }; rp[1] = new N.D3D12_ROOT_PARAMETER { ParameterType = 0, NumDescriptorRanges = 1, pDescriptorRanges = (IntPtr)(&range) }; var rd = new N.D3D12_ROOT_SIGNATURE_DESC { NumParameters = 2, pParameters = (IntPtr)rp };
      N.Check(N.D3D12SerializeRootSignature(ref rd, 1, out blob, out err), "Signature"); sig = N.CreateRootSignature(dev, N.GetBlobPointer(blob), N.GetBlobSize(blob)); byte[] dx = N.CompileHLSL(Hlsl, "Main", "cs_6_6"); IntPtr pso; fixed (byte* q = dx) pso = N.CreateComputePSO(dev, sig, (IntPtr)q, (UIntPtr)(ulong)dx.Length);
      ulong val = 0; double last = 0; uint* k = stackalloc uint[5];
      while (!stop) {
        N.ResetAllocator(al); N.ResetCmdList(list, al); k[0] = CW; k[1] = CH; k[2] = (uint)X(counter); k[3] = work; *(float*)&k[4] = (float)clock.Elapsed.TotalSeconds;
        N.SetDescriptorHeaps(list, heap); N.SetComputeRootSignature(list, sig); N.SetPipelineState(list, pso); N.SetComputeRoot32BitConstants(list, 0, 5, k); N.SetComputeRootDescriptorTable(list, 1, N.GetGPUDescriptorHandleForHeapStart(heap)); N.Dispatch(list, CW / 8, CH / 8, 1);
        IntPtr back = bb[N.SwapChainGetCurrentBackBufferIndex(sc)]; N.ResourceBarriers(list, new[] { N.D3D12_RESOURCE_BARRIER.Transition(tex, 8, 0x800), N.D3D12_RESOURCE_BARRIER.Transition(back, 0, 0x400) }); N.CopyResource(list, back, tex); N.ResourceBarriers(list, new[] { N.D3D12_RESOURCE_BARRIER.Transition(tex, 0x800, 8), N.D3D12_RESOURCE_BARRIER.Transition(back, 0x400, 0) });
        N.Close(list); N.ExecuteCommandList(queue, list); N.SwapChainPresent(sc, 1); N.QueueSignal(queue, fence, ++val); if (N.GetCompletedValue(fence) < val) { N.SetEventOnCompletion(fence, val, ev); N.WaitForSingleObject(ev, 5000); }
        double now = clock.Elapsed.TotalMilliseconds; if (ready && last > 0) lock (gaps) gaps.Add(now - last); last = now;
      } } catch (Exception x) { Fail(x); } }

  void Watch() { try {
      Thread.Sleep(1500); lock (gaps) gaps.Clear(); Point o = Point.Empty; Invoke((Action)(() => o = PointToScreen(Point.Empty))); double end = clock.Elapsed.TotalSeconds + seconds; int seen = 0;
      while (clock.Elapsed.TotalSeconds < end) using (var b = new Bitmap(CW, CH, PixelFormat.Format32bppRgb)) {
        using (var gr = Graphics.FromImage(b)) gr.CopyFromScreen(o, Point.Empty, b.Size); int p = -1, q = -1; for (int x = 0; x < CW; x++) { Color c = b.GetPixel(x, 120), d = b.GetPixel(x, 440); if (p < 0 && c.R > 230 && c.B > 230 && c.G < 40) p = x; if (q < 0 && d.G > 230 && d.B > 230 && d.R < 40) q = x; }
        if (p >= 0 && q >= 0) lag.Add(Math.Abs(p - q)); if (seen++ == 5) b.Save(shot, ImageFormat.Png); if (seen == 8) Invoke((Action)(() => { var at = new PT { x = 545, y = 300 }; V<DMouse>(comp, 5)(comp, 0x200, 0, 0, at); V<DMouse>(comp, 5)(comp, 0x201, 1, 0, at); V<DMouse>(comp, 5)(comp, 0x202, 0, 0, at); })); Thread.Sleep(37); }
      stop = true; double[] s; lock (gaps) s = gaps.OrderBy(v => v).ToArray(); Func<double, string> P = v => s[(int)(v * (s.Length - 1))].ToString("F2", CultureInfo.InvariantCulture);
      string r = "{\"native\":{\"frames\":" + s.Length + ",\"p50\":" + P(.5) + ",\"p95\":" + P(.95) + ",\"p99\":" + P(.99) + ",\"max\":" + P(1) + "},\"page\":" + pageStats + ",\"clicksReachedPage\":" + clicks + ",\"grabs\":" + seen + ",\"barGapPx\":{" + string.Join(",", lag.GroupBy(v => v).OrderBy(v => v.Key).Select(v => "\"" + v.Key + "\":" + v.Count())) + "},\"pxPerFrame\":6}";
      File.WriteAllText(json, r); Console.WriteLine(r); Thread.Sleep(100); Environment.Exit(0); } catch (Exception x) { Fail(x); } }
  [STAThread] static void Main(string[] a) { SetProcessDpiAwarenessContext((IntPtr)(-4)); Application.Run(new Host(a)); }
}
