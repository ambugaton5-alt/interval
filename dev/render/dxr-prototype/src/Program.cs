using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Windows.Forms;

namespace IntervalDXR
{
    public static class Program
    {
        private class RenderForm : Form
        {
            public RenderForm(int w, int h)
            {
                ClientSize = new Size(w, h);
                Text = "IntervalDXR — Native DX12 + DXR Tier 1.1 Hardware Ray-Traced Fretboard";
                BackColor = Color.Black;
                SetStyle(ControlStyles.AllPaintingInWmPaint | ControlStyles.UserPaint | ControlStyles.Opaque, true);
            }
            protected override void OnPaintBackground(PaintEventArgs e) { }
        }

        [STAThread]
        public static int Main(string[] args)
        {
            try
            {
                string capturePath = null;
                string jsonPath = null;
                uint width = 1920, height = 820;
                bool heightSet = false;
                int frames = 24;
                int preset = 1;
                int forceCard = -1;
                int forceLabelMode = -1;
                int forceTuning = -1;
                int forceLightRig = -1;
                bool forceLeft = false, forceMatching = false, forceCalliper = false, forceForecast = false, forceKey = false;
                bool? forceNight = null;
                bool bench = false;
                bool bridgeServer = false;
                int bridgePort = 41739;
                int strikePiece = -1;
                bool strikeChord = false;
                float forceZoom = -1f, forcePanX = 0f, forcePanY = 0f;
                bool panSet = false;
                bool noSpectral = false, noSss = false, noCaustics = false, noDenoise = false, noPaper = false, noAnim = false, noAnalytical = false;

                for (int i = 0; i < args.Length; i++)
                {
                    string a = args[i];
                    if (a == "--capture" && i + 1 < args.Length) capturePath = args[++i];
                    else if (a == "--json" && i + 1 < args.Length) jsonPath = args[++i];
                    else if (a == "--width" && i + 1 < args.Length) width = uint.Parse(args[++i]);
                    else if (a == "--height" && i + 1 < args.Length) { height = uint.Parse(args[++i]); heightSet = true; }
                    else if (a == "--frames" && i + 1 < args.Length) frames = int.Parse(args[++i]);
                    else if (a == "--preset" && i + 1 < args.Length) preset = int.Parse(args[++i]);
                    else if (a == "--card" && i + 1 < args.Length) forceCard = int.Parse(args[++i]);
                    else if (a == "--tuning" && i + 1 < args.Length) forceTuning = int.Parse(args[++i]);
                    else if (a == "--lights" && i + 1 < args.Length) forceLightRig = int.Parse(args[++i]);
                    else if (a == "--port" && i + 1 < args.Length) bridgePort = int.Parse(args[++i]);
                    else if (a == "--strike" && i + 1 < args.Length) strikePiece = int.Parse(args[++i]);
                    else if (a == "--strike-chord") strikeChord = true;
                    else if (a == "--zoom" && i + 1 < args.Length) forceZoom = float.Parse(args[++i], CultureInfo.InvariantCulture);
                    else if (a == "--panx" && i + 1 < args.Length) { forcePanX = float.Parse(args[++i], CultureInfo.InvariantCulture); panSet = true; }
                    else if (a == "--pany" && i + 1 < args.Length) { forcePanY = float.Parse(args[++i], CultureInfo.InvariantCulture); panSet = true; }
                    else if (a == "--bridge-server") bridgeServer = true;
                    else if (a == "--left") forceLeft = true;
                    else if (a == "--matching") forceMatching = true;
                    else if (a == "--calliper") forceCalliper = true;
                    else if (a == "--forecast") forceForecast = true;
                    else if (a == "--key") forceKey = true;
                    else if (a == "--night") forceNight = true;
                    else if (a == "--day") forceNight = false;
                    else if (a == "--both") forceLabelMode = 2;
                    else if (a == "--degrees") forceLabelMode = 1;
                    else if (a == "--notes") forceLabelMode = 0;
                    else if (a == "--bench") bench = true;
                    else if (a == "--no-spectral") noSpectral = true;
                    else if (a == "--no-sss") noSss = true;
                    else if (a == "--no-caustics") noCaustics = true;
                    else if (a == "--no-denoise") noDenoise = true;
                    else if (a == "--no-paper") noPaper = true;
                    else if (a == "--no-analytical") noAnalytical = true;
                    else if (a == "--static") noAnim = true;
                }
                if (!heightSet && preset != 1) height = 640;

                Stopwatch assetSw = Stopwatch.StartNew();
                int probeW, probeH, atlasSize, fibreW, fibreH, lensW, lensH;
                float[] hdrProbe = GeometryAndAssets.LoadCrownProbe(out probeW, out probeH);
                Dictionary<string, int> glyphLookup;
                float[] glyphAtlas = GeometryAndAssets.BuildGlyphSDFAtlas(out atlasSize, out glyphLookup);
                byte[] fibreRgba = GeometryAndAssets.LoadFibreTexture(out fibreW, out fibreH);
                byte[] lensRgba = GeometryAndAssets.LoadLensCausticsTexture(out lensW, out lensH);
                Console.WriteLine(string.Format("Assets loaded (HDR probe + {0}x{0} Glyph SDF + fibre {1}x{2} + lens {3}x{4}) in {5:F1} ms",
                    atlasSize, fibreW, fibreH, lensW, lensH, assetSw.Elapsed.TotalMilliseconds));

                bool needBridge = bridgeServer || (capturePath == null && !bench);
                FretboardScene scene = new FretboardScene(glyphLookup, bridgePort, needBridge);
                scene.AllowRemoteShutdown = bridgeServer;
                if (noAnalytical) scene.AnalyticalNeckOn = false;
                if (forceLabelMode >= 0) scene.LabelMode = forceLabelMode;
                if (forceLeft) scene.LeftHanded = true;
                if (forceTuning >= 0) scene.SetTuning(forceTuning);
                scene.LoadPreset(preset);
                if (forceLightRig >= 0) scene.LightRigMode = ((forceLightRig % 3) + 3) % 3;
                if (forceCard >= 0 && scene.ShowJamCards) scene.SelectJamCard(forceCard, false);
                if (forceMatching && !scene.MatchingNotesMode) scene.ToggleMatchingNotes();
                if (forceCalliper && !scene.Overlays.Calliper.Active) scene.ToggleCalliperDemo();
                if (forceForecast && !scene.ShowForecastMode) scene.ToggleForecastMode();
                if (forceKey && !scene.ShowRoleKey) scene.ToggleRoleKey();
                if (forceNight.HasValue)
                {
                    scene.NightRoom = forceNight.Value;
                    scene.ApplyThemeToPieces();
                    scene.RebuildInkSheet();
                }
                if (forceZoom > 0f) { scene.CameraZoom = forceZoom; scene.SceneDirty = true; }
                if (panSet) { scene.CameraPanX = forcePanX; scene.CameraPanY = forcePanY; scene.SceneDirty = true; }
                if (strikeChord) scene.StrikeVoicedChord(2.0f);
                if (strikePiece >= 0) scene.StrikePiece(strikePiece, 2.0f);
                if (noSpectral) scene.EnableSpectral = false;
                if (noSss) scene.EnableVolumetricSSS = false;
                if (noCaustics) scene.EnableCaustics = false;
                if (noDenoise) scene.EnableReSTIRDenoise = false;
                if (noPaper) scene.EnableMicroPaper = false;
                if (noAnim) scene.PlayingAnim = false;

                if (bridgeServer)
                {
                    scene.ShowHUD = false;
                    using (DxrRenderer renderer = new DxrRenderer())
                    {
                        renderer.Init(IntPtr.Zero, width, height, scene, hdrProbe, probeW, probeH, glyphAtlas, atlasSize, fibreRgba, fibreW, fibreH, lensRgba, lensW, lensH);
                        Console.WriteLine(string.Format("IntervalDXR headless bridge server ready | Tier {0} | Compile {1:F1} ms | http://127.0.0.1:{2}/",
                            renderer.RaytracingTier, renderer.CompileMs, bridgePort));
                        Console.Out.Flush();
                        while (!scene.ShutdownRequested)
                        {
                            FretboardScene.CaptureRequest req;
                            if (scene.TryDequeueCapture(out req))
                            {
                                try
                                {
                                    uint rw = req.Width > 0 ? req.Width : renderer.Width;
                                    uint rh = req.Height > 0 ? req.Height : renderer.Height;
                                    if (rw != renderer.Width || rh != renderer.Height) renderer.Resize(rw, rh);
                                    renderer.ResetAccumulation();
                                    int nf = Math.Max(1, req.Frames);
                                    for (int f = 0; f < nf; f++)
                                    {
                                        scene.Step(1.0 / 60.0);
                                        renderer.RenderFrame(scene, false, (f == nf - 1) ? req.Path : null, 60.0f);
                                    }
                                    req.Width = renderer.Width;
                                    req.Height = renderer.Height;
                                    req.GpuMs = renderer.LastGpuMs;
                                }
                                catch (Exception cex) { req.Error = cex.Message; }
                                finally { req.Done.Set(); }
                            }
                            else
                            {
                                scene.WaitForCapture(40);
                            }
                        }
                    }
                    scene.Stop();
                    return 0;
                }

                if (capturePath != null || bench)
                {
                    if (capturePath != null) scene.ShowHUD = false;
                    using (DxrRenderer renderer = new DxrRenderer())
                    {
                        renderer.Init(IntPtr.Zero, width, height, scene, hdrProbe, probeW, probeH, glyphAtlas, atlasSize, fibreRgba, fibreW, fibreH, lensRgba, lensW, lensH);
                        Console.WriteLine(string.Format("DXR Tier {0} | HLSL 6.6 compile: {1:F1} ms | Target: {2}x{3} | Preset {4}",
                            renderer.RaytracingTier, renderer.CompileMs, width, height, preset));

                        List<double> gpuTimes = new List<double>();
                        Stopwatch totalSw = Stopwatch.StartNew();
                        for (int f = 0; f < frames; f++)
                        {
                            scene.Step(1.0 / 60.0);
                            string outFile = (f == frames - 1) ? capturePath : null;
                            renderer.RenderFrame(scene, false, outFile, 60.0f);
                            if (f >= 2) gpuTimes.Add(renderer.LastGpuMs);
                        }
                        double totalMs = totalSw.Elapsed.TotalMilliseconds;
                        gpuTimes.Sort();
                        double sum = 0;
                        foreach (double t in gpuTimes) sum += t;
                        double mean = gpuTimes.Count > 0 ? sum / gpuTimes.Count : 0;
                        double median = gpuTimes.Count > 0 ? gpuTimes[gpuTimes.Count / 2] : 0;
                        double p95 = gpuTimes.Count > 0 ? gpuTimes[(int)Math.Min(gpuTimes.Count - 1, gpuTimes.Count * 0.95)] : 0;
                        double p99 = gpuTimes.Count > 0 ? gpuTimes[(int)Math.Min(gpuTimes.Count - 1, gpuTimes.Count * 0.99)] : 0;
                        double max = gpuTimes.Count > 0 ? gpuTimes[gpuTimes.Count - 1] : 0;
                        double fps = 1000.0 / Math.Max(mean, 0.001);

                        Console.WriteLine(string.Format("GPU Frame Time ({0}x{1}, {2} frames): median={3:F3} ms | mean={4:F3} ms | p95={5:F3} ms | p99={6:F3} ms | max={7:F3} ms | ~{8:F1} FPS",
                            width, height, frames, median, mean, p95, p99, max, fps));
                        if (capturePath != null) Console.WriteLine("Saved capture: " + capturePath);

                        if (jsonPath != null)
                        {
                            Directory.CreateDirectory(Path.GetDirectoryName(jsonPath));
                            string json = string.Format(CultureInfo.InvariantCulture,
                                "{{\n  \"width\": {0}, \"height\": {1}, \"preset\": {2}, \"frames\": {3},\n  \"raytracingTier\": {4}, \"compileMs\": {5:F2},\n  \"gpuMedianMs\": {6:F4}, \"gpuMeanMs\": {7:F4}, \"gpuP95Ms\": {8:F4}, \"gpuP99Ms\": {9:F4}, \"gpuMaxMs\": {10:F4}, \"estimatedFps\": {11:F2},\n  \"wallTotalMs\": {12:F2}\n}}\n",
                                width, height, preset, frames, renderer.RaytracingTier, renderer.CompileMs, median, mean, p95, p99, max, fps, totalMs);
                            File.WriteAllText(jsonPath, json);
                        }
                    }
                    scene.Stop();
                    return 0;
                }

                // Interactive Desktop Window Mode
                Application.EnableVisualStyles();
                using (RenderForm form = new RenderForm((int)width, (int)height))
                using (DxrRenderer renderer = new DxrRenderer())
                {
                    renderer.Init(form.Handle, width, height, scene, hdrProbe, probeW, probeH, glyphAtlas, atlasSize, fibreRgba, fibreW, fibreH, lensRgba, lensW, lensH);
                    Console.WriteLine(string.Format("IntervalDXR interactive ready | Tier {0} | Compile {1:F1} ms | Bridge http://127.0.0.1:{2}/",
                        renderer.RaytracingTier, renderer.CompileMs, bridgePort));

                    bool draggingLeft = false, draggingRight = false, draggingMid = false, draggingCalliper = false;
                    int lastMouseX = 0, lastMouseY = 0;

                    Func<int, int, PointF> screenToWorld = delegate(int mx, int my)
                    {
                        float w = Math.Max(1, form.ClientSize.Width);
                        float h = Math.Max(1, form.ClientSize.Height);
                        float aspect = w / h;
                        float viewW = scene.BoardW / scene.CameraZoom;
                        float viewH = viewW / aspect;
                        if (viewH < scene.BoardH / scene.CameraZoom && scene.CameraZoom <= 1.05f)
                        {
                            viewH = scene.BoardH / scene.CameraZoom;
                            viewW = viewH * aspect;
                        }
                        float cx = scene.BoardW * 0.5f + scene.CameraPanX;
                        float cy = scene.BoardH * 0.5f + scene.CameraPanY;
                        // focusPt.z == 0.0 in HLSL, so (sx0, sy0) matches exact paper z=0 projection!
                        return new PointF(cx + (mx / w - 0.5f) * viewW, cy + (my / h - 0.5f) * viewH);
                    };

                    Action<int, int, float[]> screenToRay = delegate(int mx, int my, float[] ray6)
                    {
                        PointF p0 = screenToWorld(mx, my);
                        float cx = scene.BoardW * 0.5f + scene.CameraPanX;
                        float cy = scene.BoardH * 0.5f + scene.CameraPanY;
                        float focusDist = 1.85f * Math.Max(scene.BoardW, scene.BoardH) / (float)Math.Sqrt(scene.CameraZoom);
                        float eyeX = cx;
                        float eyeY = cy + scene.CameraTiltY * focusDist;
                        float eyeZ = focusDist;
                        float dx = p0.X - eyeX, dy = p0.Y - eyeY, dz = -eyeZ;
                        float len = (float)Math.Sqrt(dx * dx + dy * dy + dz * dz);
                        ray6[0] = eyeX; ray6[1] = eyeY; ray6[2] = eyeZ;
                        ray6[3] = dx / len; ray6[4] = dy / len; ray6[5] = dz / len;
                    };

                    float[] tmpRay = new float[6];
                    form.MouseDown += delegate(object s, MouseEventArgs e)
                    {
                        lastMouseX = e.X; lastMouseY = e.Y;
                        PointF wp = screenToWorld(e.X, e.Y);
                        screenToRay(e.X, e.Y, tmpRay);
                        bool calMod = (Control.ModifierKeys & (Keys.Shift | Keys.Alt)) != 0;
                        if (e.Button == MouseButtons.Left && calMod) { draggingCalliper = true; scene.OnCalliperMouseDown(wp.X, wp.Y); }
                        else if (e.Button == MouseButtons.Left) { draggingLeft = true; scene.OnMouseDownRay(wp.X, wp.Y, tmpRay[0], tmpRay[1], tmpRay[2], tmpRay[3], tmpRay[4], tmpRay[5]); }
                        else if (e.Button == MouseButtons.Right) { draggingRight = true; scene.OnMouseDrag(wp.X, wp.Y, true); }
                        else if (e.Button == MouseButtons.Middle) { draggingMid = true; }
                    };
                    form.MouseMove += delegate(object s, MouseEventArgs e)
                    {
                        PointF wp = screenToWorld(e.X, e.Y);
                        if (draggingMid)
                        {
                            float dx = (e.X - lastMouseX) / (float)Math.Max(1, form.ClientSize.Width) * (scene.BoardW / scene.CameraZoom);
                            float dy = (e.Y - lastMouseY) / (float)Math.Max(1, form.ClientSize.Height) * (scene.BoardH / scene.CameraZoom);
                            scene.CameraPanX -= dx; scene.CameraPanY -= dy; scene.SceneDirty = true;
                        }
                        else if (draggingCalliper)
                        {
                            scene.OnCalliperMouseDrag(wp.X, wp.Y);
                        }
                        else if (draggingLeft || draggingRight)
                        {
                            scene.OnMouseDrag(wp.X, wp.Y, draggingRight);
                        }
                        else
                        {
                            screenToRay(e.X, e.Y, tmpRay);
                            scene.OnMouseHoverRay(wp.X, wp.Y, tmpRay[0], tmpRay[1], tmpRay[2], tmpRay[3], tmpRay[4], tmpRay[5]);
                        }
                        lastMouseX = e.X; lastMouseY = e.Y;
                    };
                    form.MouseUp += delegate(object s, MouseEventArgs e)
                    {
                        if (e.Button == MouseButtons.Left)
                        {
                            if (draggingCalliper) { draggingCalliper = false; scene.OnCalliperMouseUp(); }
                            else { draggingLeft = false; scene.OnMouseUp(); }
                        }
                        else if (e.Button == MouseButtons.Right) draggingRight = false;
                        else if (e.Button == MouseButtons.Middle) draggingMid = false;
                    };
                    form.MouseLeave += delegate(object s, EventArgs e)
                    {
                        if (draggingLeft || draggingCalliper) { draggingLeft = false; draggingCalliper = false; scene.OnCalliperMouseUp(); scene.OnMouseUp(); }
                        draggingRight = false; draggingMid = false;
                    };
                    form.Deactivate += delegate(object s, EventArgs e)
                    {
                        draggingLeft = false; draggingRight = false; draggingMid = false; draggingCalliper = false;
                        scene.OnCalliperMouseUp();
                        scene.OnMouseUp();
                    };
                    form.MouseWheel += delegate(object s, MouseEventArgs e)
                    {
                        float factor = e.Delta > 0 ? 1.12f : 1.0f / 1.12f;
                        scene.CameraZoom = Math.Max(0.75f, Math.Min(6.0f, scene.CameraZoom * factor));
                        scene.SceneDirty = true;
                    };
                    form.KeyDown += delegate(object s, KeyEventArgs e)
                    {
                        if (e.KeyCode == Keys.Escape) form.Close();
                        else if (e.KeyCode == Keys.D1) scene.LoadPreset(1);
                        else if (e.KeyCode == Keys.D2) scene.LoadPreset(2);
                        else if (e.KeyCode == Keys.D3) scene.LoadPreset(3);
                        else if (e.KeyCode == Keys.D4) scene.LoadPreset(4);
                        else if (e.KeyCode == Keys.D5) scene.LoadPreset(5);
                        else if (e.KeyCode == Keys.D6) scene.LoadPreset(6);
                        else if (e.KeyCode == Keys.D7) scene.LoadPreset(7);
                        else if (e.KeyCode == Keys.D8) scene.LoadPreset(8);
                        else if (e.KeyCode == Keys.U) scene.ToggleMatchingNotes();
                        else if (e.KeyCode == Keys.I) scene.ToggleCalliperDemo();
                        else if (e.KeyCode == Keys.O) scene.ToggleForecastMode();
                        else if (e.KeyCode == Keys.K) scene.ToggleRoleKey();
                        else if (e.KeyCode == Keys.Tab && scene.ShowJamCards) { scene.PlayingAnim = false; scene.SelectJamCard((scene.ActiveJamCard + 1) % 4, true); }
                        else if (e.KeyCode == Keys.Space) scene.PlayingAnim = !scene.PlayingAnim;
                        else if (e.KeyCode == Keys.N) { scene.NightRoom = !scene.NightRoom; scene.ApplyThemeToPieces(); scene.RebuildInkSheet(); scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.L) { scene.StudyLampOn = !scene.StudyLampOn; scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.B) { scene.LightRigMode = (scene.LightRigMode + 1) % 3; scene.StudyLampOn = true; scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.T) { scene.LabelMode = (scene.LabelMode + 1) % 3; scene.RebuildInkSheet(); scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.A) { scene.AnalyticalNeckOn = !scene.AnalyticalNeckOn; scene.RebuildInkSheet(); scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.M) { scene.ToggleLeftHanded(); }
                        else if (e.KeyCode == Keys.G) { scene.SetTuning(scene.TuningIndex + 1); }
                        else if (e.KeyCode == Keys.R) { scene.ClearVisitors(); }
                        else if (e.KeyCode == Keys.S) { scene.EnableSpectral = !scene.EnableSpectral; scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.V) { scene.EnableVolumetricSSS = !scene.EnableVolumetricSSS; scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.C) { scene.EnableCaustics = !scene.EnableCaustics; scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.D) { scene.EnableReSTIRDenoise = !scene.EnableReSTIRDenoise; scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.P) { scene.EnableMicroPaper = !scene.EnableMicroPaper; scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.F) { scene.ApertureMode = (scene.ApertureMode + 1) % 3; scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.H) { scene.ShowHUD = !scene.ShowHUD; scene.SceneDirty = true; }
                        else if (e.KeyCode == Keys.F12)
                        {
                            string snap = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "out", string.Format("snap-{0:yyyyMMdd-HHmmss}.png", DateTime.Now));
                            renderer.RenderFrame(scene, false, snap, 60f);
                            Console.WriteLine("Snapshot saved: " + snap);
                        }
                    };
                    form.Resize += delegate(object s, EventArgs e)
                    {
                        if (form.ClientSize.Width > 0 && form.ClientSize.Height > 0)
                            renderer.Resize((uint)form.ClientSize.Width, (uint)form.ClientSize.Height);
                    };

                    form.Show();
                    Stopwatch sw = Stopwatch.StartNew();
                    double lastSec = 0, lastFrame = 0;
                    int fpsCount = 0;
                    float curFps = 60f;
                    string[] lblNames = { "Notes", "Deg", "Both" };

                    while (form.Created)
                    {
                        Application.DoEvents();
                        if (!form.Created) break;
                        double now = sw.Elapsed.TotalSeconds;
                        double dt = now - lastFrame;
                        lastFrame = now;
                        scene.Step(dt);
                        FretboardScene.CaptureRequest capReq;
                        if (scene.TryDequeueCapture(out capReq))
                        {
                            try
                            {
                                bool prevHud = scene.ShowHUD;
                                scene.ShowHUD = false;
                                renderer.ResetAccumulation();
                                int nf = Math.Max(1, capReq.Frames);
                                for (int f = 0; f < nf; f++)
                                {
                                    scene.Step(1.0 / 60.0);
                                    renderer.RenderFrame(scene, false, (f == nf - 1) ? capReq.Path : null, curFps);
                                }
                                scene.ShowHUD = prevHud;
                                capReq.Width = renderer.Width;
                                capReq.Height = renderer.Height;
                                capReq.GpuMs = renderer.LastGpuMs;
                            }
                            catch (Exception cex) { capReq.Error = cex.Message; }
                            finally { capReq.Done.Set(); }
                        }
                        else
                        {
                            renderer.RenderFrame(scene, true, null, curFps);
                        }
                        fpsCount++;
                        if (now - lastSec >= 0.4)
                        {
                            curFps = (float)(fpsCount / (now - lastSec));
                            fpsCount = 0;
                            lastSec = now;
                            string calPart = !string.IsNullOrEmpty(scene.CalliperReadout) ? (" | Calliper: " + scene.CalliperReadout) : "";
                            form.Text = string.Format(
                                "IntervalDXR (DX12+DXR) | P{0} | {1}x{2} | {3:F1} FPS ({4:F2} ms GPU) | {5} | {6}{7} | Light:{8}{9} | Spec:{10} SSS:{11} Caus:{12} DoF:f/{13}",
                                scene.PresetIndex, renderer.Width, renderer.Height, curFps, renderer.LastGpuMs,
                                lblNames[scene.LabelMode % 3],
                                scene.TuningName,
                                scene.LeftHanded ? " LH" : "",
                                scene.LightRigName,
                                calPart,
                                scene.EnableSpectral ? "ON" : "off",
                                scene.EnableVolumetricSSS ? "ON" : "off",
                                scene.EnableCaustics ? "ON" : "off",
                                scene.ApertureMode == 0 ? "16" : (scene.ApertureMode == 1 ? "4.5" : "2.4"));
                        }
                    }
                    scene.Stop();
                }
                return 0;
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine(ex.ToString());
                return 1;
            }
        }
    }
}
