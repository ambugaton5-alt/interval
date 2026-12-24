using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO;
using System.Net;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;

namespace IntervalDXR
{
    [StructLayout(LayoutKind.Sequential)]
    public struct PieceGPU
    {
        public float X, Y, ZLift, Radius;
        public float ShapeKind, Intensity, TiltX, TiltY;
        public float BaseR, BaseG, BaseB, MaterialMode; // 0=glaze, 1=ivory, 2=split, 3=bisque
        public float SecR, SecG, SecB, GlyphIndex;
        public float SplitAxis, LampR, LampG, LampB;
        public float SubGlyphIndex, KilnSeed, RoleFlags, SeatAmt; // 96 bytes (6 x float4)
    }

    public class FretboardScene
    {
        public class PieceState
        {
            public int StringIdx; // 0..5 (1=high .. 6=low)
            public int Fret;
            public float BaseX, BaseY, X, Y, ZLift, TargetLift, VelLift;
            public float MorphFromX, MorphFromY, MorphT;
            public float Radius;
            public int ShapeKind; // 0=square, 1=circle, 2=diamond, 3=hex
            public float Intensity, TargetIntensity;
            public float TiltX, TiltY;
            public float BaseR, BaseG, BaseB;
            public float SecR, SecG, SecB;
            public int MaterialMode; // 0=glaze, 1=ivory, 2=split, 3=bisque
            public int ColorRole;    // 0=custom, 1=vermilionRoot, 2=lapisHome, 3=obsidianTone, 4=bisque
            public float SplitAxis;
            public float LampR, LampG, LampB;
            public string NoteName;
            public string DegreeName;
            public string CustomLabel;
            public string CustomSubLabel;
            public int ExplicitGlyphIdx = -1;
            public int ExplicitSubGlyphIdx = -1;
            public int LabelMode; // 0=Notes, 1=Degrees, 2=Both
            public bool IsQuietOnPaper;
            public bool HasOuterRing;
            public int MatchKind; // 0=none, 1=unison (double solid ring), 2=octave (broken dashed ring)
            public bool HasHomeBracket;
            public bool Hovered;
            public bool Pressed;
            public bool IsHeld;
            public float HoldTimer;
            public bool IsVisitor;
            public float SeatAmt;
            public float TargetSeat;
            public float KilnSeed;

            public string Label
            {
                get
                {
                    if (!string.IsNullOrEmpty(CustomLabel)) return CustomLabel;
                    return LabelMode == 1 ? DegreeName : NoteName;
                }
            }
            public string SubLabel
            {
                get
                {
                    if (!string.IsNullOrEmpty(CustomSubLabel)) return CustomSubLabel;
                    return LabelMode == 2 ? DegreeName : "";
                }
            }
        }

        // Option 1: Optical Shimmer + Capillary Flow continuous voice per string (19-fw-script.js nibModes!)
        private struct NibVoice
        {
            public bool Active;
            public float Age;       // seconds since pluck
            public float Velocity;  // 0..1 pick force
            public float Mute;      // 0..1 palm mute
            public float Dir;       // +1 downstroke, -1 upstroke
            public float StopX;
            public float EmitX;
            public float Seed;
            public float CatchA0, CatchA2, CatchKick, CatchA3;
            public bool HasCatch;
            public bool Sustained;  // keep optical spindle softly alive for still/preset showcases
        }

        private struct ScheduledPluck
        {
            public double TriggerTime;
            public int PieceIndex;
            public int Str;
            public int Fret;
            public float Velocity;
            public float Dir;
            public float R, G, B;
        }

        public const int MaxStrings = 8;
        public int PresetIndex { get; private set; }
        public int FretCount { get; private set; }
        public int StringCount { get; private set; }
        public int ExternalCardCount { get; private set; }
        public uint BridgeFrameSeq { get; private set; }
        public uint BridgeInkSeq { get; private set; }
        public bool NightRoom { get; set; }
        public bool StudyLampOn { get; set; }
        public int LabelMode { get; set; } // 0=Notes, 1=Degrees, 2=Both
        public bool PlayingAnim { get; set; }
        public bool ShowJamCards { get; set; }
        public int ActiveJamCard { get; set; }
        public int HoverJamCard { get; private set; }
        public bool ShowGripHull { get; set; }
        public bool AnalyticalNeckOn { get; set; }
        public bool LeftHanded { get; set; }
        public int TuningIndex { get; private set; } // 0=Standard, 1=Drop D, 2=DADGAD
        public bool MatchingNotesMode { get; set; }
        public bool ShowForecastMode { get; set; }
        public bool ShowRoleKey { get; set; }
        public string CalliperReadout { get; private set; }
        public readonly DiagramOverlays Overlays = new DiagramOverlays();
        private bool _draggingCalliper;
        private int _calAnchorStr, _calAnchorFret;
        private int _matchMidi = -1;
        private float _cardHoldTimer = 0f;

        // Real-time visual feature toggles (for direct A/B comparison)
        public bool EnableSpectral { get; set; }
        public bool EnableVolumetricSSS { get; set; }
        public bool EnableCaustics { get; set; }
        public bool EnableReSTIRDenoise { get; set; }
        public bool EnableMicroPaper { get; set; }
        public int ApertureMode { get; set; } // 0 = f/16 Crisp Playing, 1 = f/4.5 Subtle Lens, 2 = f/2.4 Macro Cinema
        public int LightRigMode { get; set; } // 0 = Studio Gallery (Key+Fill+Spot), 1 = Dual Chromatic Spots, 2 = Low Raking Fresnel Spot
        public static readonly string[] LightRigNames = { "Gallery", "DualSpot", "Raking" };
        public string LightRigName { get { return LightRigNames[((LightRigMode % 3) + 3) % 3]; } }
        public bool ShowHUD { get; set; }

        public float BoardW { get; private set; }
        public float BoardH { get; private set; }
        public float NeckLeft { get; private set; }
        public float NeckRight { get; private set; }
        public float NeckTop { get; private set; }
        public float NeckBot { get; private set; }
        public float M3Y { get; private set; }
        public float JamStripBotY { get; private set; }

        public float StudyTargetX { get; set; }
        public float StudyTargetY { get; set; }
        public float StudyCurX { get; set; }
        public float StudyCurY { get; set; }
        public float StudySizeX { get; set; }
        public float StudySizeY { get; set; }
        public float StudyAimX { get; set; }
        public float StudyAimY { get; set; }
        public uint StringStyleMask { get; private set; }
        public uint ShortStrInfo { get; private set; }
        public int CircleTonicStep { get; private set; }

        public float CameraZoom { get; set; }
        public float CameraPanX { get; set; }
        public float CameraPanY { get; set; }
        public float CameraTiltY { get; set; }

        // Per-string physical + Option 1 Optical Shimmer + Capillary Flow arrays (strings 0..7)
        public float[] StringStopX = new float[MaxStrings];
        public float[] StringAmp = new float[MaxStrings];
        public float[] StringPhase = new float[MaxStrings];
        public float[] StringBendY = new float[MaxStrings];
        public float[] StringGlow = new float[MaxStrings];
        public float[] StringLightR = new float[MaxStrings];
        public float[] StringLightG = new float[MaxStrings];
        public float[] StringLightB = new float[MaxStrings];
        public float[] StringLightX = new float[MaxStrings];

        // Option 1 Optical Spindle & Capillary Flow GPU channels
        public float[] StringSpread = new float[MaxStrings];   // standing-wave optical spindle half-width
        public float[] StringKick = new float[MaxStrings];     // directional pick-attack bow
        public float[] StringShimmer = new float[MaxStrings];  // turnaround filament interference (0..1)
        public float[] StringSurge = new float[MaxStrings];    // capillary ink surge intensity
        public float[] StringFront = new float[MaxStrings];    // capillary wavefront [0..1] along vibrating span
        public float[] StringLoad = new float[MaxStrings];     // wet ink optical load & grain-dissolve weight
        public float[] StringA2 = new float[MaxStrings];       // 2nd harmonic standing-wave modulation
        public float[] StringGrainSeed = new float[MaxStrings];// locked per-pick grain seed

        // Compact Jam / Dynamic External Chord Cards luminous ink lamps (up to 8 cards)
        public float[] CardLamp = new float[8];
        public float[] CardRects = new float[32]; // 8 x (x0, y0, x1, y1) world bounds

        public readonly List<PieceState> Pieces = new List<PieceState>();
        public readonly List<PieceState> QuietMarks = new List<PieceState>();
        public byte[] PrintInkRGBA { get; private set; }
        public byte[] LuminousMaskRGBA { get; private set; }
        public int PrintTexW { get; private set; }
        public int PrintTexH { get; private set; }
        public bool InkDirty { get; set; }
        public bool SceneDirty { get; set; }
        public bool HasExternalInk { get; set; }

        public float[] FretXs { get; private set; }
        public float[] StringYs { get; private set; }
        public int BoxFretMin { get; private set; }
        public int BoxFretMax { get; private set; }

        private struct TuningDef
        {
            public string Name;
            public int StringCount;
            public int[] OpenMidis;
            public uint WoundMask;
            public uint InstKind;     // 0=Guitar, 1=Bass, 2=Ukulele, 3=Banjo
            public int ShortStrIdx;   // -1 = none
            public int ShortStartFret;
        }

        private static readonly TuningDef[] TuningDefs = {
            new TuningDef { Name = "6-str Std",     StringCount = 6, OpenMidis = new[] { 64, 59, 55, 50, 45, 40 },         WoundMask = 0x38u, InstKind = 0u, ShortStrIdx = -1, ShortStartFret = 0 },
            new TuningDef { Name = "6-str DropD",   StringCount = 6, OpenMidis = new[] { 64, 59, 55, 50, 45, 38 },         WoundMask = 0x38u, InstKind = 0u, ShortStrIdx = -1, ShortStartFret = 0 },
            new TuningDef { Name = "6-str DADGAD",  StringCount = 6, OpenMidis = new[] { 62, 57, 55, 50, 45, 38 },         WoundMask = 0x38u, InstKind = 0u, ShortStrIdx = -1, ShortStartFret = 0 },
            new TuningDef { Name = "4-str Bass",    StringCount = 4, OpenMidis = new[] { 43, 38, 33, 28 },                 WoundMask = 0x0Fu, InstKind = 1u, ShortStrIdx = -1, ShortStartFret = 0 },
            new TuningDef { Name = "4-str Uke",     StringCount = 4, OpenMidis = new[] { 69, 64, 60, 67 },                 WoundMask = 0x00u, InstKind = 2u, ShortStrIdx = -1, ShortStartFret = 0 },
            new TuningDef { Name = "5-str Banjo",   StringCount = 5, OpenMidis = new[] { 62, 59, 55, 50, 67 },             WoundMask = 0x08u, InstKind = 3u, ShortStrIdx = 4,  ShortStartFret = 5 },
            new TuningDef { Name = "7-str B-Std",   StringCount = 7, OpenMidis = new[] { 64, 59, 55, 50, 45, 40, 35 },     WoundMask = 0x78u, InstKind = 0u, ShortStrIdx = -1, ShortStartFret = 0 },
            new TuningDef { Name = "8-str F\u266f-Std", StringCount = 8, OpenMidis = new[] { 64, 59, 55, 50, 45, 40, 35, 30 }, WoundMask = 0xF8u, InstKind = 0u, ShortStrIdx = -1, ShortStartFret = 0 }
        };

        private int[] _openMidi = { 64, 59, 55, 50, 45, 40, 35, 30 }; // 1=E4 .. 6=E2 (+7=B1, 8=F#1)
        public static readonly string[] TuningNames = { "6-str Std", "6-str DropD", "6-str DADGAD", "4-str Bass", "4-str Uke", "5-str Banjo", "7-str B-Std", "8-str F#-Std" };
        private static readonly string[] SharpNames = { "C", "C\u266f", "D", "D\u266f", "E", "F", "F\u266f", "G", "G\u266f", "A", "A\u266f", "B" };
        private static readonly string[] FlatNames = { "C", "D\u266d", "D", "E\u266d", "E", "F", "G\u266d", "G", "A\u266d", "A", "B\u266d", "B" };
        private static readonly string[] DegreeNames = { "R", "\u266d2", "2", "\u266d3", "3", "4", "\u266f4", "5", "\u266d6", "6", "\u266d7", "7" };

        private Dictionary<string, int> _glyphLookup;
        private NibVoice[] _nibVoices = new NibVoice[MaxStrings];
        private List<ScheduledPluck> _rakeQueue = new List<ScheduledPluck>();
        private double _animTime = 0.0;
        private double _clockSec = 0.0;
        private int _selectedPiece = -1;
        private int _hoveredPiece = -1;
        private int _lastJamCardAnim = -1;
        private HttpListener _http;
        private Thread _httpThread;
        private volatile bool _running = true;
        public class CaptureRequest
        {
            public string Path;
            public uint Width;
            public uint Height;
            public int Frames;
            public double GpuMs;
            public string Error;
            public readonly ManualResetEvent Done = new ManualResetEvent(false);
        }

        public int BridgePort { get; private set; }
        public bool AllowRemoteShutdown { get; set; }
        public volatile bool ShutdownRequested;

        private readonly object _sync = new object();
        private readonly Queue<string> _eventQueue = new Queue<string>();
        private readonly Queue<CaptureRequest> _captureQueue = new Queue<CaptureRequest>();
        private readonly AutoResetEvent _captureWake = new AutoResetEvent(false);

        public string TuningName { get { return TuningDefs[TuningIndex % TuningDefs.Length].Name; } }

        public FretboardScene(Dictionary<string, int> glyphLookup, int bridgePort = 41739, bool startBridge = true)
        {
            _glyphLookup = glyphLookup;
            BridgePort = bridgePort;
            EnableSpectral = true;
            EnableVolumetricSSS = true;
            EnableCaustics = true;
            EnableReSTIRDenoise = true;
            EnableMicroPaper = true;
            AnalyticalNeckOn = true;
            ApertureMode = 0;
            ShowHUD = true;
            StudyLampOn = true;
            PlayingAnim = false; // Hard Rule #2: Light means sound — calm at rest until played!
            LabelMode = 0;
            HoverJamCard = -1;
            StudyAimX = 1.0f;
            StudyAimY = 0.0f;
            LoadPreset(1);
            if (startBridge) StartBridgeServer();
        }

        public bool TryDequeueCapture(out CaptureRequest req)
        {
            lock (_captureQueue)
            {
                if (_captureQueue.Count > 0) { req = _captureQueue.Dequeue(); return true; }
            }
            req = null;
            return false;
        }

        public void WaitForCapture(int timeoutMs)
        {
            _captureWake.WaitOne(timeoutMs);
        }

        private TuningDef CurrentTuning { get { return TuningDefs[((TuningIndex % TuningDefs.Length) + TuningDefs.Length) % TuningDefs.Length]; } }

        private int[] GetStartFretsArray()
        {
            TuningDef td = CurrentTuning;
            int sc = Math.Max(1, Math.Min(MaxStrings, StringCount));
            int[] arr = new int[sc];
            if (td.ShortStrIdx >= 0 && td.ShortStrIdx < sc) arr[td.ShortStrIdx] = td.ShortStartFret;
            return arr;
        }

        private string[] GetOpenStringNames()
        {
            int sc = Math.Max(1, Math.Min(MaxStrings, StringCount));
            string[] names = new string[sc];
            for (int s = 0; s < sc; s++)
            {
                int pc = ((_openMidi[s] % 12) + 12) % 12;
                names[s] = SharpNames[pc];
            }
            return names;
        }

        private int DetectM3PairIdx()
        {
            int sc = Math.Max(1, Math.Min(MaxStrings, StringCount));
            for (int s = 0; s < sc - 1; s++)
                if (_openMidi[s] - _openMidi[s + 1] == 4) return s;
            return -1;
        }

        private void SyncStringStyleMetadata()
        {
            TuningDef td = CurrentTuning;
            int sc = Math.Max(1, Math.Min(MaxStrings, StringCount));
            if (!HasExternalInk && sc == td.StringCount)
            {
                StringStyleMask = (td.WoundMask & 0xFFu) | ((td.InstKind & 3u) << 8);
                uint shIdx = (td.ShortStrIdx >= 0 && td.ShortStrIdx < sc) ? (uint)td.ShortStrIdx : 255u;
                uint shFr = (uint)Math.Max(0, td.ShortStartFret);
                ShortStrInfo = (shIdx & 0xFFu) | ((shFr & 0xFFu) << 8);
            }
            else
            {
                uint wm = 0u;
                for (int s = 0; s < sc; s++)
                    if (_openMidi[s] < 53) wm |= (1u << s);
                StringStyleMask = wm;
                ShortStrInfo = 255u;
            }
        }

        public void SetTuning(int idx)
        {
            lock (_sync)
            {
                TuningIndex = ((idx % TuningDefs.Length) + TuningDefs.Length) % TuningDefs.Length;
                TuningDef td = CurrentTuning;
                for (int s = 0; s < td.StringCount && s < MaxStrings; s++) _openMidi[s] = td.OpenMidis[s];
                StringCount = td.StringCount;
                SyncStringStyleMetadata();
                LoadPreset(PresetIndex);
            }
        }

        public void ToggleLeftHanded()
        {
            lock (_sync)
            {
                LeftHanded = !LeftHanded;
                LoadPreset(PresetIndex);
            }
        }

        public void LoadPreset(int idx)
        {
            lock (_sync)
            {
                PresetIndex = idx;
                PlayingAnim = false;
                _cardHoldTimer = 0f;
                Pieces.Clear();
                QuietMarks.Clear();
                _rakeQueue.Clear();
                CameraPanX = 0f;
                CameraPanY = 0f;
                _animTime = 0.0;
                _clockSec = 0.0;
                _selectedPiece = -1;
                _hoveredPiece = -1;
                HoverJamCard = -1;
                _lastJamCardAnim = -1;
                HasExternalInk = false;
                TuningDef tdCur = CurrentTuning;
                StringCount = tdCur.StringCount;
                for (int s = 0; s < tdCur.StringCount && s < MaxStrings; s++) _openMidi[s] = tdCur.OpenMidis[s];
                SyncStringStyleMetadata();
                ExternalCardCount = 0;
                AnalyticalNeckOn = (idx != 8);
                ShowJamCards = false;
                ShowGripHull = false;
                ActiveJamCard = 0;
                MatchingNotesMode = false;
                ShowForecastMode = (idx == 1);
                ShowRoleKey = false;
                _matchMidi = -1;
                _draggingCalliper = false;
                CalliperReadout = "";
                Overlays.TriadEdges.Clear();
                Overlays.OctaveArches.Clear();
                Overlays.VoiceArrows.Clear();
                Overlays.Calliper = new CalliperOverlay();
                Overlays.ShowRoleKey = false;
                BoxBadge = ""; BoxAccent = null;
                StudyAimX = 1.0f;
                StudyAimY = 0.0f;
                for (int s = 0; s < MaxStrings; s++)
                {
                    _nibVoices[s] = new NibVoice();
                    StringStopX[s] = 0f; StringAmp[s] = 0f; StringPhase[s] = 0f; StringBendY[s] = 0f;
                    StringGlow[s] = 0f; StringLightR[s] = 1f; StringLightG[s] = 0.85f; StringLightB[s] = 0.65f; StringLightX[s] = 0f;
                    StringSpread[s] = 0f; StringKick[s] = 0f; StringShimmer[s] = 0f; StringSurge[s] = 0f;
                    StringFront[s] = 0f; StringLoad[s] = 0f; StringA2[s] = 0f; StringGrainSeed[s] = (float)(s * 1.73 + 0.5);
                }
                for (int c = 0; c < 8; c++) CardLamp[c] = 0f;
                Array.Clear(CardRects, 0, CardRects.Length);

                if (idx == 1)
                {
                    // Preset 1: 17 Dec Jam Stage (4 Compact Luminous Chord Cards C·G·Am·F + Fretboard)
                    NightRoom = false;
                    FretCount = 10;
                    ShowJamCards = true;
                    BoardW = 19.2f;
                    BoardH = 8.2f;
                    PrintTexW = 2400; PrintTexH = 1024;
                    BoxFretMin = 0; BoxFretMax = 0;
                    CameraZoom = 1.0f;
                    CameraTiltY = 0.14f;
                    ApertureMode = 0;
                    StudyLampOn = true;
                    BuildNeckGrid();
                    PopulateJamStage(0, false);
                    StudyTargetX = FretCenterX(2);
                    StudyTargetY = StringYs[Math.Min(2, Math.Max(0, StringCount - 1))];
                    StudySizeX = 5.4f; StudySizeY = 3.2f;
                }
                else if (idx == 2)
                {
                    // Preset 2: Full 22-Fret Night Map
                    NightRoom = true;
                    FretCount = 22;
                    BoardW = 22.8f;
                    BoardH = 5.9f;
                    PrintTexW = 3072; PrintTexH = 795;
                    BoxFretMin = 0; BoxFretMax = 0;
                    CameraZoom = 1.0f;
                    CameraTiltY = 0.14f;
                    ApertureMode = 0;
                    StudyLampOn = true;
                    BuildNeckGrid();
                    PopulateNight22Map();
                    StudyTargetX = FretCenterX(3);
                    StudyTargetY = StringYs[Math.Min(1, Math.Max(0, StringCount - 1))];
                    StudySizeX = 4.2f; StudySizeY = 2.5f;
                }
                else if (idx == 3)
                {
                    // Preset 3: Macro Material & Optics Lab (All 4 Shapes, All 7 Finishes, 2048px Accidentals & Precision Caustics)
                    NightRoom = true;
                    FretCount = 10;
                    BoardW = 19.2f;
                    BoardH = 6.2f;
                    PrintTexW = 2400; PrintTexH = 775;
                    BoxFretMin = 2; BoxFretMax = 6;
                    CameraZoom = 2.08f;
                    CameraPanX = LeftHanded ? 2.40f : -2.40f;
                    CameraPanY = -0.62f;
                    CameraTiltY = 0.34f;
                    ApertureMode = 0;
                    StudyLampOn = true;
                    BuildNeckGrid();
                    PopulateMacroShowcase();
                    StudyTargetX = FretCenterX(4);
                    StudyTargetY = StringYs[Math.Min(2, Math.Max(0, StringCount - 1))];
                    StudySizeX = 4.9f; StudySizeY = 3.2f;
                }
                else if (idx == 4)
                {
                    // Preset 4: 3440x1440 Ultrawide Option 1 Spindle Motion Benchmark
                    NightRoom = false;
                    FretCount = 14;
                    BoardW = 21.0f;
                    BoardH = 6.2f;
                    PrintTexW = 2688; PrintTexH = 794;
                    BoxFretMin = 5; BoxFretMax = 7;
                    CameraZoom = 1.0f;
                    CameraTiltY = 0.24f;
                    ApertureMode = 1;
                    StudyLampOn = true;
                    BuildNeckGrid();
                    PopulateUltrawideStress();
                    StudyTargetX = FretCenterX(5);
                    StudyTargetY = StringYs[Math.Min(2, Math.Max(0, StringCount - 1))];
                    StudySizeX = 4.6f; StudySizeY = 2.6f;
                }
                else if (idx == 5)
                {
                    // Preset 5: Room-Dimming Anamorphic Study Lamp over C-Grip Hull (dark-study.png)
                    NightRoom = true;
                    FretCount = 14;
                    ShowGripHull = true;
                    BoardW = 21.0f;
                    BoardH = 6.2f;
                    PrintTexW = 2688; PrintTexH = 794;
                    BoxFretMin = 0; BoxFretMax = 0;
                    CameraZoom = 1.0f;
                    CameraTiltY = 0.14f;
                    ApertureMode = 0;
                    StudyLampOn = true;
                    BuildNeckGrid();
                    PopulateStudyLampCGrip();
                    StudyTargetY = StringYs[Math.Min(1, Math.Max(0, StringCount - 1))];
                    StudySizeX = 2.85f; StudySizeY = 1.85f;
                    StudyAimX = LeftHanded ? -0.88f : 0.88f;
                    StudyAimY = 0.47f;
                }
                else if (idx == 6)
                {
                    // Preset 6: Interval Diagrams & Triad Inversions Showcase
                    PresetIndex = 6;
                    NightRoom = false;
                    FretCount = 15;
                    BoardW = 21.6f;
                    BoardH = 7.4f;
                    PrintTexW = 2880; PrintTexH = 986;
                    BoxFretMin = 0; BoxFretMax = 0;
                    CameraZoom = 1.0f;
                    CameraTiltY = 0.14f;
                    ApertureMode = 0;
                    StudyLampOn = true;
                    ShowRoleKey = true;
                    Overlays.ShowRoleKey = true;
                    Overlays.Calliper.Active = true;
                    Overlays.Calliper.BowSign = -1f;
                    BuildNeckGrid();
                    PopulateIntervalDiagramsShowcase();
                    StudyTargetX = FretCenterX(5);
                    StudyTargetY = StringYs[Math.Min(2, Math.Max(0, StringCount - 1))];
                    StudySizeX = 6.8f; StudySizeY = 3.2f;
                }
                else if (idx == 7)
                {
                    // Preset 7: Stage 2 Scale-over-Triad on Fretboard > Neck (A box + Chord · C, 1..8 strings!)
                    PresetIndex = 7;
                    NightRoom = false;
                    FretCount = 12;
                    BoardW = 20.8f;
                    BoardH = StringCount >= 7 ? 7.2f : 6.2f;
                    PrintTexW = 2800; PrintTexH = (int)Math.Round(2800 * (BoardH / BoardW));
                    BoxFretMin = 2; BoxFretMax = 5;
                    BoxBadge = "A";
                    BoxAccent = Color.FromArgb(245, 22, 138, 138);
                    CameraZoom = 1.0f;
                    CameraTiltY = 0.16f;
                    ApertureMode = 0;
                    StudyLampOn = true;
                    ShowRoleKey = true;
                    Overlays.ShowRoleKey = true;
                    BuildNeckGrid();
                    PopulateStage2ScaleOverTriad();
                    StudyTargetX = FretCenterX(4);
                    StudyTargetY = StringYs[Math.Min(StringCount / 2, Math.Max(0, StringCount - 1))];
                    StudySizeX = 4.6f; StudySizeY = 2.9f;
                }
                else
                {
                    // Preset 8: Interactive Circle of Fifths with 3D Glazed Porcelain Progression Stones (I - V - vi - IV)
                    PresetIndex = 8;
                    NightRoom = false;
                    AnalyticalNeckOn = false;
                    FretCount = 12;
                    BoardW = 14.4f;
                    BoardH = 9.72f;
                    PrintTexW = 2160; PrintTexH = 1458;
                    BoxFretMin = 0; BoxFretMax = 0;
                    CameraZoom = 1.0f;
                    CameraTiltY = 0.18f;
                    ApertureMode = 0;
                    StudyLampOn = true;
                    BuildCircleOfFifthsScene(CircleTonicStep);
                    StudyTargetX = BoardW * 0.44f;
                    StudyTargetY = BoardH * 0.50f;
                    StudySizeX = 5.6f; StudySizeY = 4.2f;
                }

                StudyCurX = StudyTargetX;
                StudyCurY = StudyTargetY;
                ApplyThemeToPieces();
                RebuildInkSheet();
                SceneDirty = true;
            }
        }

        public Color? BoxAccent { get; set; }
        public string BoxBadge { get; set; }

        private void BuildNeckGrid()
        {
            Overlays.ShowRoleKey = ShowRoleKey;
            SheetInkOutput grid = GeometryAndAssets.RenderFretboardInkSheet(
                64, 32, FretCount, StringCount, NightRoom, AnalyticalNeckOn, ShowJamCards, ActiveJamCard, HoverJamCard,
                ShowGripHull, LeftHanded, GetOpenStringNames(), DetectM3PairIdx(), GetStartFretsArray(),
                BoxAccent, BoxBadge, null, null, Overlays,
                BoxFretMin, BoxFretMax, BoardW, BoardH);
            FretXs = grid.FretXs;
            StringYs = grid.StringYs;
            NeckLeft = grid.NeckLeft;
            NeckRight = grid.NeckRight;
            NeckTop = grid.NeckTop;
            NeckBot = grid.NeckBot;
            M3Y = grid.M3Y;
            JamStripBotY = grid.JamStripBotY;
        }

        public float FretCenterX(int fret)
        {
            float gutterW = BoardW * 0.082f;
            if (fret <= 0) return LeftHanded ? (FretXs[0] + gutterW * 0.24f) : (FretXs[0] - gutterW * 0.24f);
            if (fret > FretCount) fret = FretCount;
            return (FretXs[fret - 1] + FretXs[fret]) * 0.5f;
        }

        public void ApplyThemeToPieces()
        {
            foreach (PieceState p in Pieces)
            {
                if (p.ColorRole == 1) // 17 Dec Vermilion chord root — deep kiln-fired cinnabar lacquer glaze!
                {
                    if (NightRoom) { p.BaseR = 0.84f; p.BaseG = 0.21f; p.BaseB = 0.125f; }
                    else { p.BaseR = 0.74f; p.BaseG = 0.135f; p.BaseB = 0.075f; }
                    p.MaterialMode = 0;
                    p.LampR = 1.00f; p.LampG = 0.72f; p.LampB = 0.50f;
                }
                else if (p.ColorRole == 2) // 17 Dec Lapis key home — rich deep cobalt stoneware glaze (never chalky baby blue!)
                {
                    if (NightRoom) { p.BaseR = 0.165f; p.BaseG = 0.355f; p.BaseB = 0.765f; }
                    else { p.BaseR = 0.120f; p.BaseG = 0.275f; p.BaseB = 0.580f; }
                    p.MaterialMode = 0;
                    p.LampR = 0.68f; p.LampG = 0.84f; p.LampB = 1.00f;
                }
                else if (p.ColorRole == 3) // MARKERS.md Tone: Dark Piano Obsidian (Day) / Warm Kiln Ivory (Night)!
                {
                    if (NightRoom && (PresetIndex == 1 || PresetIndex == 2 || PresetIndex == 5 || PresetIndex == 6 || PresetIndex == 7 || PresetIndex == 8))
                    {
                        // Canonical Night warm ivory porcelain with matte charcoal intaglio letters (MARKERS.md line 13 & 65!)
                        p.BaseR = 0.895f; p.BaseG = 0.855f; p.BaseB = 0.775f;
                        p.MaterialMode = 1;
                        p.LampR = 1.00f; p.LampG = 0.90f; p.LampB = 0.72f;
                    }
                    else
                    {
                        p.BaseR = NightRoom ? 0.148f : 0.125f;
                        p.BaseG = NightRoom ? 0.142f : 0.118f;
                        p.BaseB = NightRoom ? 0.136f : 0.112f;
                        p.MaterialMode = 0;
                        p.LampR = 1.00f; p.LampG = 0.94f; p.LampB = 0.84f;
                    }
                }
                else if (p.ColorRole == 4) // Matte Unfired Bisque Clay Visitor — warm raw stoneware body
                {
                    if (NightRoom) { p.BaseR = 0.74f; p.BaseG = 0.65f; p.BaseB = 0.54f; }
                    else { p.BaseR = 0.83f; p.BaseG = 0.75f; p.BaseB = 0.64f; }
                    p.MaterialMode = 3;
                    p.LampR = 1.00f; p.LampG = 0.90f; p.LampB = 0.76f;
                }
                else if (p.ColorRole == 5) // MARKERS.md Colour role: Deep Forest Viridian / Celadon Emerald Glaze!
                {
                    if (NightRoom) { p.BaseR = 0.068f; p.BaseG = 0.445f; p.BaseB = 0.305f; }
                    else { p.BaseR = 0.075f; p.BaseG = 0.395f; p.BaseB = 0.270f; }
                    p.MaterialMode = 0;
                    p.LampR = 0.68f; p.LampG = 1.00f; p.LampB = 0.80f;
                }
                else if (p.ColorRole == 6) // Always Polished Piano Obsidian (contrast mirror blocker in Macro Lab)
                {
                    p.BaseR = 0.115f; p.BaseG = 0.110f; p.BaseB = 0.105f;
                    p.MaterialMode = 0;
                    p.LampR = 1.00f; p.LampG = 0.94f; p.LampB = 0.84f;
                }
            }
        }

        public void RebuildInkSheet()
        {
            if (HasExternalInk) return;
            Overlays.ShowRoleKey = ShowRoleKey;
            foreach (PieceState p in QuietMarks) p.LabelMode = LabelMode;
            foreach (PieceState p in Pieces) p.LabelMode = LabelMode;
            if (PresetIndex == 8)
            {
                float[] vx, vy;
                SheetInkOutput cSheet = GeometryAndAssets.RenderCircleOfFifthsSheet(
                    PrintTexW, PrintTexH, NightRoom, CircleTonicStep, BoardW, BoardH, out vx, out vy);
                PrintInkRGBA = cSheet.InkRGBA;
                LuminousMaskRGBA = cSheet.LuminousRGBA;
                InkDirty = true;
                return;
            }
            SheetInkOutput sheet = GeometryAndAssets.RenderFretboardInkSheet(
                PrintTexW, PrintTexH, FretCount, StringCount, NightRoom, AnalyticalNeckOn,
                ShowJamCards, ActiveJamCard, HoverJamCard, ShowGripHull, LeftHanded,
                GetOpenStringNames(), DetectM3PairIdx(), GetStartFretsArray(),
                BoxAccent, BoxBadge, Pieces.ToArray(), QuietMarks.ToArray(), Overlays,
                BoxFretMin, BoxFretMax, BoardW, BoardH);
            PrintInkRGBA = sheet.InkRGBA;
            LuminousMaskRGBA = sheet.LuminousRGBA;
            FretXs = sheet.FretXs;
            StringYs = sheet.StringYs;
            NeckLeft = sheet.NeckLeft;
            NeckRight = sheet.NeckRight;
            NeckTop = sheet.NeckTop;
            NeckBot = sheet.NeckBot;
            M3Y = sheet.M3Y;
            JamStripBotY = sheet.JamStripBotY;
            InkDirty = true;
        }

        private int FretMidi(int str, int fret)
        {
            if (str < 0 || str >= _openMidi.Length) return str;
            TuningDef td = CurrentTuning;
            int startFret = (!HasExternalInk && td.ShortStrIdx == str) ? td.ShortStartFret : 0;
            return _openMidi[str] + Math.Max(0, fret - startFret);
        }

        private PieceState MakePiece(int str, int fret, int shape, float r, float g, float b, int matMode, float intensity, float lift, bool useFlats, int colorRole)
        {
            int midi = FretMidi(str, fret);
            int pc = ((midi % 12) + 12) % 12;
            string note = (useFlats ? FlatNames : SharpNames)[pc];
            string deg = DegreeNames[pc];
            float x = FretCenterX(fret);
            float y = StringYs[str];
            uint h = (uint)(str * 73856093 ^ fret * 19349663 ^ shape * 83492791);
            float kilnSeed = (float)(h % 10000u) / 10000.0f;
            return new PieceState
            {
                StringIdx = str, Fret = fret,
                BaseX = x, BaseY = y, X = x, Y = y,
                ZLift = lift, TargetLift = lift,
                Radius = 0.305f,
                ShapeKind = shape,
                Intensity = intensity, TargetIntensity = intensity,
                BaseR = r, BaseG = g, BaseB = b,
                SecR = r, SecG = g, SecB = b,
                MaterialMode = matMode,
                ColorRole = colorRole,
                LampR = 1.0f, LampG = 0.94f, LampB = 0.84f,
                NoteName = note, DegreeName = deg,
                LabelMode = LabelMode,
                KilnSeed = kilnSeed
            };
        }

        public void CopyInkForUpload(out byte[] ink, out byte[] lum, out int w, out int h, out bool dirty)
        {
            lock (_sync)
            {
                w = PrintTexW;
                h = PrintTexH;
                dirty = InkDirty;
                ink = PrintInkRGBA;
                lum = LuminousMaskRGBA;
                InkDirty = false;
            }
        }

        private void TriggerSympatheticResonance(int pluckedStr, int fret)
        {
            int sc = Math.Max(1, Math.Min(MaxStrings, StringCount));
            int targetPc = ((FretMidi(pluckedStr, fret) % 12) + 12) % 12;
            for (int s = 0; s < sc; s++)
            {
                if (s == pluckedStr || _nibVoices[s].Active) continue;
                if (((_openMidi[s] % 12) + 12) % 12 == targetPc)
                    StringAmp[s] = Math.Max(StringAmp[s], 0.14f);
            }
        }
        public void PluckString(int str, int fret, float velocity, float r, float g, float b, float dir, bool sustained)
        {
            if (str < 0 || str >= Math.Max(1, Math.Min(MaxStrings, StringCount))) return;
            float stopX = fret <= 0 ? FretXs[0] : FretCenterX(fret);
            NibVoice prev = _nibVoices[str];
            NibVoice v = new NibVoice
            {
                Active = true,
                Age = 0.0f,
                Velocity = Math.Max(0.15f, Math.Min(1.0f, velocity)),
                Mute = 0.0f,
                Dir = dir >= 0f ? 1.0f : -1.0f,
                StopX = stopX,
                EmitX = FretCenterX(fret),
                Seed = (float)((_clockSec * 17.3 + str * 19.1 + fret * 3.7) % 100.0),
                Sustained = sustained
            };
            if (prev.Active && prev.Age < 2.4f && Math.Abs(prev.StopX - stopX) < 0.08f)
            {
                // Catch existing bow smoothly within 35 ms (matching 19-fw-script.js line 2940!)
                v.HasCatch = true;
                v.CatchA0 = StringSpread[str];
                v.CatchA2 = StringA2[str];
                v.CatchKick = StringKick[str];
                v.CatchA3 = 0.0f;
            }
            _nibVoices[str] = v;

            StringStopX[str] = stopX;
            StringAmp[str] = Math.Max(StringAmp[str], velocity);
            StringPhase[str] = 0.0f;
            StringGlow[str] = Math.Max(StringGlow[str], Math.Min(1.25f, velocity * 1.18f));
            StringLightR[str] = r; StringLightG[str] = g; StringLightB[str] = b;
            StringLightX[str] = FretCenterX(fret);
            StringGrainSeed[str] = v.Seed;
            EvaluateOption1String(str, v);
            TriggerSympatheticResonance(str, fret);
        }

        private void EvaluateOption1String(int s, NibVoice v)
        {
            // Exact Option 1: Optical Shimmer + Capillary Flow equations (19-fw-script.js nibModes!)
            float strGap = Math.Max(0.25f, StringYs[1] - StringYs[0]);
            float bass = s / 5.0f; // 0=high E .. 1=low E
            float sec = v.Sustained ? Math.Min(v.Age, 0.048f) : v.Age; // Fresh pluck sweet spot for sustained showcases!
            float energy = (float)Math.Sqrt(Math.Min(1.0f, v.Velocity) / 0.8f) * (1.0f - 0.68f * v.Mute);
            float bite = Math.Min(1.0f, v.Velocity / 0.84f);

            float d0 = (6.2f - 1.6f * bass) + 12.0f * v.Mute;
            float a0 = (0.064f + 0.032f * bass) * energy * (float)Math.Exp(-d0 * sec);
            float a2 = 0.28f * a0 * (0.55f + 0.45f * bite) * (float)Math.Exp(-(6.5f - 1.5f * bass) * sec);
            float kick = v.Dir * (0.034f + 0.016f * bass) * energy * (0.6f + 0.4f * bite) * (float)Math.Exp(-(26.0f + 16.0f * v.Mute) * sec);

            if (v.HasCatch && v.Age < 0.035f)
            {
                float k = 1.0f - v.Age / 0.035f;
                a0 += (v.CatchA0 / Math.Max(strGap, 0.1f) - a0) * k;
                a2 += (v.CatchA2 / Math.Max(strGap, 0.1f) - a2) * k;
                kick += (v.CatchKick / Math.Max(strGap, 0.1f) - kick) * k;
            }

            float fShim = 15.5f + 3.5f * bass;
            float shimmer = 0.5f + 0.5f * (float)Math.Cos(2.0 * Math.PI * fShim * v.Age);
            float front = Math.Min(1.0f, v.Age / 0.16f);
            float surge = front * (float)Math.Exp(-Math.Max(0.0f, sec - 0.14f) * (3.2f - 0.7f * bass + 8.0f * v.Mute));
            float fade = Math.Min(1.0f, Math.Max(0.0f, (2.58f - sec) / 0.8f));
            float w = energy * (float)Math.Exp(-sec * (1.85f - 0.35f * bass + 10.0f * v.Mute)) * fade * fade * (3.0f - 2.0f * fade);
            float wave = Math.Min(1.0f, (float)Math.Sqrt(a0 * a0 + kick * kick) / Math.Max(1e-4f, 0.068f + 0.028f * bass));
            float load = (0.84f + 0.22f * bass) * (0.34f + 0.66f * wave) * (0.76f + 0.24f * bite) * (v.Dir < 0f ? 0.88f : 1.0f) * w;

            // Convert dimensionless spindle amplitudes into world sheet units bounded strictly inside < 0.34 * strGap!
            float maxSpread = strGap * 0.32f;
            StringSpread[s] = Math.Min(maxSpread, a0 * strGap * 2.55f);
            StringKick[s] = Math.Max(-maxSpread * 0.65f, Math.Min(maxSpread * 0.65f, kick * strGap * 2.2f));
            StringA2[s] = a2 * strGap * 2.1f;
            StringShimmer[s] = shimmer;
            StringSurge[s] = surge;
            StringFront[s] = front;
            StringLoad[s] = load;
            StringAmp[s] = Math.Min(1.2f, (a0 * 10.5f + Math.Abs(kick) * 8.0f));
        }

        private void PopulateJamStage(int cardIdx, bool rakeStrum)
        {
            Dictionary<int, float> prevXByString = new Dictionary<int, float>();
            if (rakeStrum)
            {
                foreach (PieceState oldP in Pieces)
                {
                    if ((oldP.TargetSeat > 0.5f || oldP.SeatAmt > 0.5f) && !prevXByString.ContainsKey(oldP.StringIdx))
                        prevXByString[oldP.StringIdx] = oldP.X;
                }
            }

            ActiveJamCard = Math.Max(0, Math.Min(3, cardIdx));
            Pieces.Clear();
            QuietMarks.Clear();
            _rakeQueue.Clear();
            int sc = Math.Max(1, Math.Min(MaxStrings, StringCount));
            int[] startFrets = GetStartFretsArray();
            for (int c = 0; c < 4; c++) CardLamp[c] = (rakeStrum && c == ActiveJamCard) ? 1.05f : 0.0f;
            if (rakeStrum) _cardHoldTimer = 0.75f;
            for (int s = 0; s < MaxStrings; s++)
            {
                _nibVoices[s] = new NibVoice();
                StringGlow[s] = 0f; StringSpread[s] = 0f; StringKick[s] = 0f;
                StringSurge[s] = 0f; StringLoad[s] = 0f; StringA2[s] = 0f; StringAmp[s] = 0f;
            }

            int[] rootPcs = { 0, 7, 9, 5 };
            int[][] chordPcs = {
                new[] { 0, 4, 7 },
                new[] { 7, 11, 2 },
                new[] { 9, 0, 4 },
                new[] { 5, 9, 0 }
            };
            int[][] voicings = {
                new[] { 0, 1, 0, 2, 3, -1 }, // C: x32010
                new[] { 3, 0, 0, 0, 2, 3 },  // G: 320003
                new[] { 0, 1, 2, 2, 0, -1 }, // Am: x02210
                new[] { 1, 1, 2, 3, -1, -1 } // F: xx3211
            };

            int chordRoot = rootPcs[ActiveJamCard];
            int nextChordIdx = (ActiveJamCard + 1) % 4;
            HashSet<int> ctones = new HashSet<int>(chordPcs[ActiveJamCard]);
            HashSet<int> nextTones = new HashSet<int>(chordPcs[nextChordIdx]);
            HashSet<int> cMajor = new HashSet<int> { 0, 2, 4, 5, 7, 9, 11 };

            List<int> voicedIndices = new List<int>();
            float pieceRad = Math.Min(0.285f, Math.Max(0.21f, (sc > 1 ? Math.Abs(StringYs[1] - StringYs[0]) : 0.72f) * 0.40f));
            for (int f = 0; f <= FretCount; f++)
            {
                for (int s = 0; s < sc; s++)
                {
                    if (f < startFrets[s]) continue;
                    int pc = ((FretMidi(s, f) % 12) + 12) % 12;
                    if (!cMajor.Contains(pc)) continue;

                    if (ctones.Contains(pc))
                    {
                        bool isChordRoot = (pc == chordRoot);
                        bool isKeyHome = (pc == 0);
                        bool isVoiced = (TuningIndex == 0 && sc == 6 && voicings[ActiveJamCard][s] == f) ||
                                        ((TuningIndex != 0 || sc != 6) && f <= 4 && isChordRoot);
                        bool isFifth = (pc == (chordRoot + 7) % 12);

                        int shape = isChordRoot ? 2 : (isKeyHome ? 0 : 1);
                        int role = isChordRoot ? 1 : (isKeyHome ? 2 : 3);

                        // Calm at rest (Rule #2): pieces sit quietly until struck or raked!
                        PieceState p = MakePiece(s, f, shape, 0.14f, 0.13f, 0.12f, 0, 0f, 0f, false, role);
                        p.Radius = pieceRad;
                        p.HasHomeBracket = (isChordRoot && isKeyHome);
                        p.HasOuterRing = ShowForecastMode ? (f >= 1 && f <= 6 && nextTones.Contains(pc)) : (isVoiced && isFifth);
                        p.SeatAmt = 0f;
                        p.TargetSeat = 0f;
                        p.ZLift = 0f;
                        p.TargetLift = 0f;
                        float fromX;
                        if (isVoiced && prevXByString.TryGetValue(s, out fromX) && Math.Abs(fromX - p.BaseX) > 0.05f && Math.Abs(fromX - p.BaseX) < 6.5f)
                        {
                            p.MorphFromX = fromX;
                            p.MorphFromY = p.BaseY;
                            p.MorphT = 0.001f;
                            p.X = fromX;
                        }
                        Pieces.Add(p);

                        if (isVoiced) voicedIndices.Add(Pieces.Count - 1);
                    }
                    else
                    {
                        int shape = (pc == 11) ? 3 : 1;
                        PieceState qm = MakePiece(s, f, shape, 0, 0, 0, 0, 0, 0, false, 0);
                        qm.Radius = pieceRad * 0.91f;
                        qm.IsQuietOnPaper = true;
                        QuietMarks.Add(qm);
                    }
                }
            }

            if (rakeStrum)
            {
                voicedIndices.Sort(delegate(int a, int b) { return Pieces[b].StringIdx.CompareTo(Pieces[a].StringIdx); });
                for (int k = 0; k < voicedIndices.Count; k++)
                {
                    PieceState p = Pieces[voicedIndices[k]];
                    float sr = p.ColorRole == 1 ? 1.0f : (p.ColorRole == 2 ? 0.45f : 0.96f);
                    float sg = p.ColorRole == 1 ? 0.36f : (p.ColorRole == 2 ? 0.68f : 0.84f);
                    float sb = p.ColorRole == 1 ? 0.20f : (p.ColorRole == 2 ? 1.00f : 0.64f);
                    float vel = p.ColorRole == 1 ? 0.92f : 0.76f;
                    _rakeQueue.Add(new ScheduledPluck
                    {
                        TriggerTime = _clockSec + k * 0.019,
                        PieceIndex = voicedIndices[k],
                        Str = p.StringIdx, Fret = p.Fret, Velocity = vel, Dir = 1.0f,
                        R = sr, G = sg, B = sb
                    });
                }
            }
            UpdateJamForecastOverlay();
        }

        public void UpdateJamForecastOverlay()
        {
            if (!ShowJamCards) return;
            Overlays.VoiceArrows.Clear();
            if (!ShowForecastMode || StringCount < 6 || TuningIndex != 0) return;
            // Stage 2 Anticipation k-pull Voice-Leading Hairs between C -> G -> Am -> F -> C!
            int[][] voicings = {
                new[] { 0, 1, 0, 2, 3, -1 }, // C
                new[] { 3, 0, 0, 0, 2, 3 },  // G
                new[] { 0, 1, 2, 2, 0, -1 }, // Am
                new[] { 1, 1, 2, 3, -1, -1 } // F
            };
            int cur = ActiveJamCard;
            int nxt = (ActiveJamCard + 1) % 4;
            for (int s = 0; s < 6; s++)
            {
                int f0 = voicings[cur][s];
                int f1 = voicings[nxt][s];
                if (f1 < 0) continue;
                if (f0 >= 0 && f0 != f1)
                {
                    bool halfStep = (Math.Abs(f1 - f0) == 1);
                    Overlays.VoiceArrows.Add(new VoiceArrow { StrA = s, FretA = f0, StrB = s, FretB = f1, Style = halfStep ? 0 : 2, ColorKind = halfStep ? 1 : 2 });
                    Overlays.VoiceArrows.Add(new VoiceArrow { StrA = s, FretA = f1, StrB = s, FretB = f1, Style = 1, ColorKind = halfStep ? 1 : 2 });
                }
                else if (f0 < 0 && f1 >= 0)
                {
                    Overlays.VoiceArrows.Add(new VoiceArrow { StrA = s, FretA = f1, StrB = s, FretB = f1, Style = 1, ColorKind = 1 });
                }
            }
        }

        private void PopulateNight22Map()
        {
            int sc = Math.Max(1, Math.Min(MaxStrings, StringCount));
            int[] startFrets = GetStartFretsArray();
            float rad = Math.Min(0.252f, Math.Max(0.185f, (sc > 1 ? Math.Abs(StringYs[1] - StringYs[0]) : 0.72f) * 0.36f));
            HashSet<int> cMajor = new HashSet<int> { 0, 2, 4, 5, 7, 9, 11 };
            for (int f = 0; f <= 22; f++)
            {
                for (int s = 0; s < sc; s++)
                {
                    if (f < startFrets[s]) continue;
                    int pc = ((FretMidi(s, f) % 12) + 12) % 12;
                    if (!cMajor.Contains(pc)) continue;
                    bool isRoot = (pc == 0);
                    int shape = isRoot ? 2 : 1;
                    int role = isRoot ? 1 : 3;
                    PieceState p = MakePiece(s, f, shape, 0.15f, 0.14f, 0.13f, 0, 0.0f, 0f, false, role);
                    p.Radius = rad;
                    p.HasHomeBracket = isRoot;
                    p.SeatAmt = 0.0f;
                    p.TargetSeat = 0.0f;
                    Pieces.Add(p);
                }
            }
        }

        private void PopulateMacroShowcase()
        {
            // Tight Fret 2..5 Opal Material & Optics Showcase:
            // All 4 canonical shapes (Square, Circle, Diamond, Hexagon) & clean Opal ceramic glazes (NO tan clay blobs or string smears!)
            // 1. Canonical Obsidian + Ivory & Vermilion/Lapis/Viridian ceramics cleanly lit across neighbors
            PieceState aQuiet = MakePiece(2, 2, 1, 0.115f, 0.110f, 0.105f, 0, 0.0f, 0.0f, false, 3);
            aQuiet.Radius = 0.355f;
            Pieces.Add(aQuiet);

            // 2. Vermilion diamond chord root (C / R on G string fret 5, glowing vividly + casting warm ruby rim bounce onto Ivory E & Obsidian G!)
            PieceState vermRoot = MakePiece(2, 5, 2, 0.985f, 0.365f, 0.255f, 0, 1.32f, 0.038f, false, 1);
            vermRoot.Radius = 0.355f;
            vermRoot.HasHomeBracket = true;
            Pieces.Add(vermRoot);

            // 3. Lapis key home square (F / 4 on D string fret 3, seated & glowing -> crisp 4-corner sapphire caustics!)
            PieceState lapisSq = MakePiece(3, 3, 0, 0.420f, 0.610f, 0.945f, 0, 1.15f, -0.010f, false, 2);
            lapisSq.Radius = 0.355f;
            lapisSq.SeatAmt = 1.0f; lapisSq.TargetSeat = 1.0f;
            Pieces.Add(lapisSq);

            // 4. Warm Glazed Ivory porcelain circle with matte charcoal intaglio inlay (E / 3 on B string fret 5, catching vermilion rim bounce!)
            PieceState ivory = MakePiece(1, 5, 1, 0.87f, 0.815f, 0.72f, 1, 0.0f, 0.0f, false, 0);
            ivory.Radius = 0.355f;
            Pieces.Add(ivory);

            // 5. Polished Piano Obsidian blocker (G / 5 on D string fret 5) — dark mirror catching vermilion/lapis specular crescents!
            PieceState obs = MakePiece(3, 5, 1, 0.115f, 0.110f, 0.105f, 0, 0.0f, 0.0f, false, 6);
            obs.Radius = 0.355f;
            obs.HasOuterRing = true;
            Pieces.Add(obs);

            // 6. Crisp quiet printed scale mark (D / 2 on B string fret 3) on cotton paper
            PieceState quietD = MakePiece(1, 3, 1, 0.14f, 0.13f, 0.12f, 0, 0f, 0f, false, 3);
            quietD.IsQuietOnPaper = true;
            quietD.Radius = 0.335f;
            QuietMarks.Add(quietD);

            // 7. Viridian Emerald Colour Hexagon (F# / #4 on high E string fret 2, seated calm)
            PieceState virHex = MakePiece(0, 2, 3, 0.165f, 0.665f, 0.485f, 0, 0.0f, 0.0f, false, 5);
            virHex.Radius = 0.355f;
            Pieces.Add(virHex);
        }

        private void PopulateUltrawideStress()
        {
            int[] frets = { 5, 5, 5, 7, 7, 5 }; // A minor barre (577555)
            for (int s = 0; s < 6; s++)
            {
                bool isRoot = (s == 0 || s == 3 || s == 5);
                bool isHomeC = (s == 2);
                int shape = isRoot ? 2 : (isHomeC ? 0 : 1);
                int role = isRoot ? 1 : (isHomeC ? 2 : 3);
                PieceState p = MakePiece(s, frets[s], shape, 0.15f, 0.14f, 0.13f, 0, 1.05f, -0.008f, false, role);
                p.Radius = 0.295f;
                p.SeatAmt = 0.9f; p.TargetSeat = 0.9f;
                Pieces.Add(p);
                PluckString(s, frets[s], 0.88f, isRoot ? 0.95f : (isHomeC ? 0.38f : 0.95f), isRoot ? 0.30f : (isHomeC ? 0.62f : 0.82f), isRoot ? 0.18f : (isHomeC ? 0.98f : 0.60f), 1.0f, true);
                _nibVoices[s].Age = 0.06f + s * 0.02f;
                EvaluateOption1String(s, _nibVoices[s]);
            }
            int[,] extra = { {0, 8}, {1, 8}, {2, 7}, {3, 5}, {4, 5}, {5, 8}, {0, 3}, {1, 3}, {4, 3} };
            for (int i = 0; i < extra.GetLength(0); i++)
            {
                PieceState q = MakePiece(extra[i, 0], extra[i, 1], 1, 0.14f, 0.13f, 0.12f, 0, 0f, 0f, false, 3);
                q.Radius = 0.275f;
                Pieces.Add(q);
            }
        }

        private int FindFretForPC(int str, int targetPc, int nearFret)
        {
            int bestF = nearFret, bestDist = 99;
            TuningDef td = CurrentTuning;
            int minF = (!HasExternalInk && td.ShortStrIdx == str) ? Math.Max(1, td.ShortStartFret) : 1;
            for (int f = minF; f <= FretCount; f++)
            {
                if (((FretMidi(str, f) % 12) + 12) % 12 == targetPc)
                {
                    int d = Math.Abs(f - nearFret);
                    if (d < bestDist) { bestDist = d; bestF = f; }
                }
            }
            return bestF;
        }

        private void PopulateStudyLampCGrip()
        {
            // Dynamically locate C (str 0), G (str 1), E (str 2) near frets 7..11 so Standard, Drop D, AND DADGAD all match!
            int fC = FindFretForPC(0, 0, 9);
            int fG = FindFretForPC(1, 7, 9);
            int fE = FindFretForPC(2, 4, 9);
            StudyTargetX = (FretCenterX(fC) + FretCenterX(fE)) * 0.5f;
            ShowGripHull = (TuningIndex != 2); // Standard/Drop D C-grip hull geometry

            HashSet<int> cMajor = new HashSet<int> { 0, 2, 4, 5, 7, 9, 11 };
            for (int f = 0; f <= FretCount; f++)
            {
                for (int s = 0; s < 6; s++)
                {
                    int pc = ((FretMidi(s, f) % 12) + 12) % 12;
                    if (!cMajor.Contains(pc)) continue;

                    bool inGrip = (s == 0 && f == fC) || (s == 1 && f == fG) || (s == 2 && f == fE);
                    bool inChord = (pc == 0 || pc == 4 || pc == 7);
                    if (inChord)
                    {
                        bool isRoot = (pc == 0);
                        int shape = isRoot ? 2 : 1;
                        int role = isRoot ? 1 : 3;
                        PieceState p = MakePiece(s, f, shape, 0.15f, 0.14f, 0.13f, 0, 0.0f, 0f, false, role);
                        p.Radius = 0.28f;
                        p.HasHomeBracket = isRoot;
                        p.SeatAmt = 0.0f;
                        p.TargetSeat = 0.0f;
                        Pieces.Add(p);
                    }
                    else
                    {
                        int shape = (pc == 11) ? 3 : 1;
                        PieceState qm = MakePiece(s, f, shape, 0, 0, 0, 0, 0, 0, false, 0);
                        qm.Radius = 0.25f;
                        qm.IsQuietOnPaper = true;
                        QuietMarks.Add(qm);
                    }
                }
            }
        }

        private void PopulateStage2ScaleOverTriad()
        {
            // Preset 7: Native Stage 2 Scale-over-Triad (Fretboard > Neck, A box frets 2..5 + Chord · C)
            int sc = Math.Max(1, Math.Min(MaxStrings, StringCount));
            int[] startFrets = GetStartFretsArray();
            float strStep = (sc > 1) ? Math.Abs(StringYs[1] - StringYs[0]) : 0.72f;
            float pieceRad = Math.Min(0.285f, Math.Max(0.205f, strStep * 0.40f));
            HashSet<int> cMajor = new HashSet<int> { 0, 2, 4, 5, 7, 9, 11 };
            HashSet<int> cTriad = new HashSet<int> { 0, 4, 7 };

            for (int f = 0; f <= FretCount; f++)
            {
                for (int s = 0; s < sc; s++)
                {
                    if (f < startFrets[s]) continue;
                    int pc = ((FretMidi(s, f) % 12) + 12) % 12;
                    if (!cMajor.Contains(pc)) continue;

                    bool inBox = (f >= 2 && f <= 5);
                    if (cTriad.Contains(pc) && inBox)
                    {
                        bool isRoot = (pc == 0);
                        int shape = isRoot ? 2 : 1;
                        int role = isRoot ? 1 : 3;
                        PieceState p = MakePiece(s, f, shape, 0.14f, 0.13f, 0.12f, 0, 0.0f, 0f, false, role);
                        p.Radius = pieceRad;
                        p.HasHomeBracket = isRoot;
                        p.SeatAmt = 0.0f;
                        p.TargetSeat = 0.0f;
                        Pieces.Add(p);
                    }
                    else
                    {
                        int shape = (pc == 11) ? 3 : 1;
                        PieceState qm = MakePiece(s, f, shape, 0, 0, 0, 0, 0, 0, false, 0);
                        qm.Radius = pieceRad * (inBox ? 0.96f : 0.82f);
                        qm.IsQuietOnPaper = true;
                        QuietMarks.Add(qm);
                    }
                }
            }
        }

        private void BuildCircleOfFifthsScene(int tonicStep)
        {
            CircleTonicStep = ((tonicStep % 12) + 12) % 12;
            Pieces.Clear();
            QuietMarks.Clear();
            string[] majorNames = { "C", "G", "D", "A", "E", "B", "F\u266f", "D\u266d", "A\u266d", "E\u266d", "B\u266d", "F" };
            string[] minorNames = { "Am", "Em", "Bm", "F\u266fm", "C\u266fm", "G\u266fm", "D\u266fm", "B\u266dm", "Fm", "Cm", "Gm", "Dm" };
            float[] vx, vy;
            GeometryAndAssets.RenderCircleOfFifthsSheet(
                64, 48, NightRoom, CircleTonicStep, BoardW, BoardH, out vx, out vy);

            int stepI = CircleTonicStep;
            int stepV = (CircleTonicStep + 1) % 12;
            int stepVi = CircleTonicStep;
            int stepIV = (CircleTonicStep + 11) % 12;

            PieceState pI = MakePiece(0, 0, 2, 0.74f, 0.135f, 0.075f, 0, 0.0f, 0.0f, false, 1);
            pI.BaseX = pI.X = vx[0]; pI.BaseY = pI.Y = vy[0];
            pI.Radius = 0.42f; pI.HasHomeBracket = true; pI.SeatAmt = pI.TargetSeat = 0.0f;
            pI.CustomLabel = majorNames[stepI];
            pI.CustomSubLabel = "";
            Pieces.Add(pI);

            PieceState pV = MakePiece(0, 0, 1, 0.14f, 0.13f, 0.12f, 0, 0.0f, 0.0f, false, 3);
            pV.BaseX = pV.X = vx[1]; pV.BaseY = pV.Y = vy[1];
            pV.Radius = 0.39f;
            pV.CustomLabel = majorNames[stepV];
            pV.CustomSubLabel = "";
            Pieces.Add(pV);

            PieceState pVi = MakePiece(0, 0, 0, 0.12f, 0.275f, 0.58f, 0, 0.0f, 0.0f, false, 2);
            pVi.BaseX = pVi.X = vx[2]; pVi.BaseY = pVi.Y = vy[2];
            pVi.Radius = 0.37f;
            string minRaw = minorNames[stepVi];
            pVi.CustomLabel = minRaw.Length >= 2 ? minRaw.Substring(0, minRaw.Length - 1) : minRaw;
            pVi.CustomSubLabel = "";
            Pieces.Add(pVi);

            PieceState pIV = MakePiece(0, 0, 3, 0.075f, 0.395f, 0.270f, 0, 0.0f, 0.0f, false, 5);
            pIV.BaseX = pIV.X = vx[3]; pIV.BaseY = pIV.Y = vy[3];
            pIV.Radius = 0.39f;
            pIV.CustomLabel = majorNames[stepIV];
            pIV.CustomSubLabel = "";
            Pieces.Add(pIV);
        }

        private void PopulateIntervalDiagramsShowcase()
        {
            // Preset 6: Complete Interval Diagram Grammar Showcase (INK_CANON.md + MARKERS.md)
            // C-Major Triad Inversions across frets 0..15 + Parallel Shared Edges + Unison/Octave Matching + Calliper + Voice Leading + Role Key!
            HashSet<int> cMajor = new HashSet<int> { 0, 2, 4, 5, 7, 9, 11 };
            HashSet<int> cTriad = new HashSet<int> { 0, 4, 7 };

            for (int f = 0; f <= FretCount; f++)
            {
                for (int s = 0; s < 6; s++)
                {
                    int pc = ((FretMidi(s, f) % 12) + 12) % 12;
                    if (!cMajor.Contains(pc)) continue;
                    if (cTriad.Contains(pc))
                    {
                        bool isRoot = (pc == 0);
                        int shape = isRoot ? 2 : 1;
                        int role = isRoot ? 1 : 3;
                        PieceState p = MakePiece(s, f, shape, 0.14f, 0.13f, 0.12f, 0, 0.0f, 0f, false, role);
                        p.Radius = 0.268f;
                        p.HasHomeBracket = isRoot;
                        p.SeatAmt = 0.0f;
                        p.TargetSeat = 0.0f;
                        Pieces.Add(p);
                    }
                    else
                    {
                        int shape = (pc == 11) ? 3 : 1; // B = open cobalt hexagon
                        PieceState qm = MakePiece(s, f, shape, 0, 0, 0, 0, 0, 0, false, 0);
                        qm.Radius = 0.238f;
                        qm.IsQuietOnPaper = true;
                        QuietMarks.Add(qm);
                    }
                }
            }

            // Three C-Major Triad Inversions with exact parallel offset shared edges & cross-notches (triads-light.png!)
            if (TuningIndex == 0)
            {
                // Root position (0 = vermilion solid): C-E-G
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 4, FretA = 3, StrB = 3, FretB = 2, Inversion = 0, OffsetSign = -1f, Notches = 1 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 3, FretA = 2, StrB = 2, FretB = 0, Inversion = 0, OffsetSign = -1f, Notches = 0 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 2, FretA = 5, StrB = 1, FretB = 5, Inversion = 0, OffsetSign = -1f, Notches = 1 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 1, FretA = 5, StrB = 0, FretB = 3, Inversion = 0, OffsetSign = 0f, Notches = 0 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 5, FretA = 8, StrB = 4, FretB = 7, Inversion = 0, OffsetSign = 0f, Notches = 0 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 4, FretA = 7, StrB = 3, FretB = 5, Inversion = 0, OffsetSign = -1f, Notches = 0 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 3, FretA = 10, StrB = 2, FretB = 9, Inversion = 0, OffsetSign = -1f, Notches = 1 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 2, FretA = 9, StrB = 1, FretB = 8, Inversion = 0, OffsetSign = -1f, Notches = 0 });

                // 1st inversion (1 = cobalt 8/5 dashed): E-G-C
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 3, FretA = 2, StrB = 2, FretB = 0, Inversion = 1, OffsetSign = +1f, Notches = 0 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 2, FretA = 0, StrB = 1, FretB = 1, Inversion = 1, OffsetSign = -1f, Notches = 1 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 4, FretA = 7, StrB = 3, FretB = 5, Inversion = 1, OffsetSign = +1f, Notches = 0 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 3, FretA = 5, StrB = 2, FretB = 5, Inversion = 1, OffsetSign = -1f, Notches = 1 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 2, FretA = 9, StrB = 1, FretB = 8, Inversion = 1, OffsetSign = +1f, Notches = 0 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 1, FretA = 8, StrB = 0, FretB = 8, Inversion = 1, OffsetSign = 0f, Notches = 1 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 5, FretA = 12, StrB = 4, FretB = 10, Inversion = 1, OffsetSign = 0f, Notches = 0 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 4, FretA = 10, StrB = 3, FretB = 10, Inversion = 1, OffsetSign = 0f, Notches = 1 });

                // 2nd inversion (2 = graphite 8/5/1/5 dash-dot): G-C-E
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 5, FretA = 3, StrB = 4, FretB = 3, Inversion = 2, OffsetSign = 0f, Notches = 2 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 4, FretA = 3, StrB = 3, FretB = 2, Inversion = 2, OffsetSign = +1f, Notches = 2 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 2, FretA = 0, StrB = 1, FretB = 1, Inversion = 2, OffsetSign = +1f, Notches = 2 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 1, FretA = 1, StrB = 0, FretB = 0, Inversion = 2, OffsetSign = 0f, Notches = 1 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 3, FretA = 5, StrB = 2, FretB = 5, Inversion = 2, OffsetSign = +1f, Notches = 2 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 2, FretA = 5, StrB = 1, FretB = 5, Inversion = 2, OffsetSign = +1f, Notches = 1 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 2, FretA = 12, StrB = 1, FretB = 13, Inversion = 2, OffsetSign = 0f, Notches = 2 });
                Overlays.TriadEdges.Add(new TriadEdge { StrA = 1, FretA = 13, StrB = 0, FretB = 12, Inversion = 2, OffsetSign = 0f, Notches = 1 });

                // Octave arches tying C roots across registers (measure-light.png!)
                Overlays.OctaveArches.Add(new OctaveArch { StrA = 4, FretA = 3, StrB = 2, FretB = 5, CurveHeight = 28f });
                Overlays.OctaveArches.Add(new OctaveArch { StrA = 5, FretA = 8, StrB = 3, FretB = 10, CurveHeight = 32f });
                Overlays.OctaveArches.Add(new OctaveArch { StrA = 3, FretA = 10, StrB = 1, FretB = 13, CurveHeight = -28f });

                // Leading-tone voice-leading arrow: B (open str 2) -> C (fret 1 str 2)
                Overlays.VoiceArrows.Add(new VoiceArrow { StrA = 1, FretA = 0, StrB = 1, FretB = 1, Style = 0, ColorKind = 1 });
            }

            // Highlight exact MIDI Unisons (double solid rings) & Octaves (dashed ring) for E4 (MIDI 64)!
            MatchingNotesMode = true;
            ApplyMatchingNotesForMidi(64);

            // Calliper along top string: C5 (str 0, fret 8) -> G5 (str 0, fret 15) = P5!
            SetCalliper(0, 8, 0, 15, -1f);
        }

        // Exact Interval fb-calliper.js interval + inversion + B-string M3 warp measurement!
        private static readonly string[] SimpleShort = { "P1", "m2", "M2", "m3", "M3", "P4", "d5", "P5", "m6", "M6", "m7", "M7", "P8" };
        private static readonly string[] SimpleFull = { "Unison", "Minor 2nd", "Major 2nd", "Minor 3rd", "Major 3rd", "Perfect 4th", "Tritone", "Perfect 5th", "Minor 6th", "Major 6th", "Minor 7th", "Major 7th", "Octave" };
        private static readonly string[] CompoundShort = { "P8", "m9", "M9", "m10", "M10", "P11", "A11", "P12", "m13", "M13", "m14", "M14", "P15" };

        public void SetCalliper(int strA, int fretA, int strB, int fretB, float bowSign)
        {
            int maxS = Math.Max(0, Math.Min(MaxStrings - 1, StringCount - 1));
            strA = Math.Max(0, Math.Min(maxS, strA));
            strB = Math.Max(0, Math.Min(maxS, strB));
            fretA = Math.Max(0, Math.Min(FretCount, fretA));
            fretB = Math.Max(0, Math.Min(FretCount, fretB));

            int midiA = FretMidi(strA, fretA);
            int midiB = FretMidi(strB, fretB);
            int semis = Math.Abs(midiB - midiA);

            string shortLbl, fullName;
            if (semis <= 12) { shortLbl = SimpleShort[semis]; fullName = SimpleFull[semis]; }
            else if (semis <= 24) { shortLbl = CompoundShort[semis - 12]; fullName = CompoundShort[semis - 12] + " (" + semis + " st)"; }
            else { shortLbl = semis + "st"; fullName = semis + " semitones"; }

            int pcA = ((midiA % 12) + 12) % 12;
            int pcB = ((midiB % 12) + 12) % 12;
            int octA = midiA / 12 - 1;
            int octB = midiB / 12 - 1;
            string inv = (semis > 0 && semis < 12) ? (" inv " + SimpleShort[12 - semis]) : "";
            int m3Pair = DetectM3PairIdx();
            bool crossesWarp = (m3Pair >= 0 && Math.Min(strA, strB) <= m3Pair && Math.Max(strA, strB) > m3Pair);
            string warp = crossesWarp ? " [M3 warp]" : "";

            CalliperReadout = string.Format("{0}{1}->{2}{3} {4} ({5}{6}){7}",
                SharpNames[pcA], octA, SharpNames[pcB], octB, shortLbl, fullName, inv, warp);

            Overlays.Calliper = new CalliperOverlay
            {
                Active = (strA != strB || fretA != fretB),
                StrA = strA, FretA = fretA, StrB = strB, FretB = fretB,
                ShortLabel = shortLbl,
                FullReadout = CalliperReadout,
                BowSign = bowSign
            };
        }

        public void ToggleCalliperDemo()
        {
            lock (_sync)
            {
                if (Overlays.Calliper.Active)
                {
                    Overlays.Calliper.Active = false;
                    CalliperReadout = "";
                }
                else
                {
                    int maxS = Math.Max(0, Math.Min(MaxStrings - 1, StringCount - 1));
                    int fB = Math.Min(FretCount, 7);
                    SetCalliper(maxS, 0, maxS, fB, -1f);
                }
                RebuildInkSheet();
                SceneDirty = true;
            }
        }

        public void ApplyMatchingNotesForMidi(int targetMidi)
        {
            _matchMidi = targetMidi;
            int targetPc = ((targetMidi % 12) + 12) % 12;
            foreach (PieceState p in Pieces)
            {
                if (targetMidi < 0) { p.MatchKind = 0; continue; }
                int m = FretMidi(p.StringIdx, p.Fret);
                int pc = ((m % 12) + 12) % 12;
                if (m == targetMidi) p.MatchKind = 1;      // Unison: double solid ring!
                else if (pc == targetPc) p.MatchKind = 2;  // Octave: broken dashed ring!
                else p.MatchKind = 0;
            }
        }

        public void ToggleMatchingNotes()
        {
            lock (_sync)
            {
                MatchingNotesMode = !MatchingNotesMode;
                if (!MatchingNotesMode)
                {
                    ApplyMatchingNotesForMidi(-1);
                }
                else
                {
                    int target = 64; // Default E4 if nothing selected
                    if (_selectedPiece >= 0 && _selectedPiece < Pieces.Count)
                        target = FretMidi(Pieces[_selectedPiece].StringIdx, Pieces[_selectedPiece].Fret);
                    else if (Pieces.Count > 0)
                        target = FretMidi(Pieces[0].StringIdx, Pieces[0].Fret);
                    ApplyMatchingNotesForMidi(target);
                }
                RebuildInkSheet();
                SceneDirty = true;
            }
        }

        public void ToggleForecastMode()
        {
            lock (_sync)
            {
                ShowForecastMode = !ShowForecastMode;
                UpdateJamForecastOverlay();
                RebuildInkSheet();
                SceneDirty = true;
            }
        }

        public void ToggleRoleKey()
        {
            lock (_sync)
            {
                ShowRoleKey = !ShowRoleKey;
                Overlays.ShowRoleKey = ShowRoleKey;
                BuildNeckGrid();
                // Reposition existing pieces to updated grid Ys cleanly
                foreach (PieceState p in Pieces) { p.BaseX = FretCenterX(p.Fret); p.BaseY = StringYs[p.StringIdx]; p.X = p.BaseX; p.Y = p.BaseY; }
                foreach (PieceState q in QuietMarks) { q.BaseX = FretCenterX(q.Fret); q.BaseY = StringYs[q.StringIdx]; q.X = q.BaseX; q.Y = q.BaseY; }
                RebuildInkSheet();
                SceneDirty = true;
            }
        }

        private void WorldToNearestStop(float worldX, float worldY, out int outStr, out int outFret)
        {
            int sc = Math.Max(1, Math.Min(MaxStrings, StringYs != null ? StringYs.Length : StringCount));
            outStr = 0;
            float bestSy = 1e9f;
            for (int s = 0; s < sc; s++)
            {
                float dy = Math.Abs(StringYs[s] - worldY);
                if (dy < bestSy) { bestSy = dy; outStr = s; }
            }
            outFret = 0;
            float bestFx = 1e9f;
            for (int f = 0; f <= FretCount; f++)
            {
                float dx = Math.Abs(FretCenterX(f) - worldX);
                if (dx < bestFx) { bestFx = dx; outFret = f; }
            }
        }

        public void OnCalliperMouseDown(float worldX, float worldY)
        {
            lock (_sync)
            {
                WorldToNearestStop(worldX, worldY, out _calAnchorStr, out _calAnchorFret);
                _draggingCalliper = true;
                PlayingAnim = false;
                SetCalliper(_calAnchorStr, _calAnchorFret, _calAnchorStr, _calAnchorFret, _calAnchorStr <= 1 ? -1f : 1f);
                RebuildInkSheet();
                SceneDirty = true;
            }
        }

        public void OnCalliperMouseDrag(float worldX, float worldY)
        {
            lock (_sync)
            {
                if (!_draggingCalliper) return;
                int sB, fB;
                WorldToNearestStop(worldX, worldY, out sB, out fB);
                if (sB != Overlays.Calliper.StrB || fB != Overlays.Calliper.FretB || !Overlays.Calliper.Active)
                {
                    float bowSign = (Math.Min(_calAnchorStr, sB) <= 1) ? -1f : 1f;
                    SetCalliper(_calAnchorStr, _calAnchorFret, sB, fB, bowSign);
                    RebuildInkSheet();
                    SceneDirty = true;
                }
            }
        }

        public void OnCalliperMouseUp()
        {
            lock (_sync) { _draggingCalliper = false; }
        }

        public void SelectJamCard(int cardIdx, bool rakeStrum)
        {
            lock (_sync)
            {
                if (!ShowJamCards) return;
                PopulateJamStage(cardIdx, rakeStrum);
                _lastJamCardAnim = ActiveJamCard;
                _animTime = ActiveJamCard * 2.6 + 0.02;
                ApplyThemeToPieces();
                RebuildInkSheet();
                SceneDirty = true;
            }
        }

        public void Step(double dt)
        {
            lock (_sync)
            {
                float dtClamped = (float)Math.Min(0.05, Math.Max(0.0005, dt));
                _clockSec += dtClamped;
                if (PlayingAnim) _animTime += dtClamped;

                // Fire scheduled guitar-rake chord plucks!
                for (int i = _rakeQueue.Count - 1; i >= 0; i--)
                {
                    if (_clockSec >= _rakeQueue[i].TriggerTime)
                    {
                        ScheduledPluck sp = _rakeQueue[i];
                        _rakeQueue.RemoveAt(i);
                        if (sp.PieceIndex >= 0 && sp.PieceIndex < Pieces.Count)
                        {
                            PieceState p = Pieces[sp.PieceIndex];
                            p.Intensity = Math.Max(p.Intensity, p.ColorRole == 1 ? 1.05f : 0.90f);
                            p.TargetIntensity = p.ColorRole == 1 ? 1.25f : 1.02f;
                            p.HoldTimer = 0.65f;
                            p.TargetSeat = 1.0f;
                            p.TargetLift = -0.011f;
                            p.VelLift = -0.45f; // Crisp tactile seat-down impulse!
                        }
                        PluckString(sp.Str, sp.Fret, sp.Velocity, sp.R, sp.G, sp.B, sp.Dir, false);
                    }
                }

                if (!PlayingAnim && _cardHoldTimer > 0f && PresetIndex == 1 && !HasExternalInk)
                {
                    _cardHoldTimer -= dtClamped;
                    if (_cardHoldTimer <= 0f)
                    {
                        _cardHoldTimer = 0f;
                        for (int c = 0; c < 4; c++) CardLamp[c] = 0f;
                    }
                    else
                    {
                        for (int c = 0; c < 4; c++) CardLamp[c] = (c == ActiveJamCard) ? Math.Min(1.05f, _cardHoldTimer * 1.8f) : 0f;
                    }
                }
                if (PresetIndex == 1 && PlayingAnim && !HasExternalInk)
                {
                    int targetCard = ((int)(_animTime / 2.6)) % 4;
                    if (targetCard != _lastJamCardAnim && _animTime > 0.05)
                    {
                        _lastJamCardAnim = targetCard;
                        if (targetCard != ActiveJamCard)
                        {
                            PopulateJamStage(targetCard, true);
                            ApplyThemeToPieces();
                            RebuildInkSheet();
                        }
                    }
                    double beatPhase = (_animTime % 2.6) / 2.6;
                    float beatEnv = 0.78f + 0.30f * (float)Math.Exp(-beatPhase * 2.4);
                    for (int c = 0; c < 4; c++)
                        CardLamp[c] = (c == ActiveJamCard) ? (0.85f + 0.32f * beatEnv) : 0.0f;
                    foreach (PieceState p in Pieces)
                    {
                        if (p.TargetSeat > 0.5f)
                            p.TargetIntensity = (p.ColorRole == 1 ? 1.15f : 0.90f) * beatEnv;
                    }
                }
                else if (PresetIndex == 3 && PlayingAnim)
                {
                    if (Pieces.Count >= 2)
                    {
                        Pieces[1].TargetLift = 0.058f + 0.038f * (float)Math.Sin(_animTime * 1.8);
                        Pieces[1].TargetIntensity = 1.15f + 0.22f * (float)Math.Sin(_animTime * 1.8);
                        Pieces[0].TiltX = 0.055f * (float)Math.Sin(_animTime * 1.2);
                        Pieces[0].TiltY = 0.045f * (float)Math.Cos(_animTime * 1.2);
                    }
                }
                else if (PresetIndex == 4 && PlayingAnim)
                {
                    double phase = _animTime * 2.5;
                    for (int i = 0; i < Math.Min(6, Pieces.Count); i++)
                    {
                        double local = Math.Max(0.0, Math.Sin(phase - i * 0.24));
                        Pieces[i].TargetIntensity = (float)(0.48 + 0.72 * local);
                        Pieces[i].TargetSeat = (float)(0.35 + 0.65 * local);
                        Pieces[i].TargetLift = -0.010f * Pieces[i].TargetSeat + (float)(0.025 * (1.0 - local));
                        Pieces[i].X = Pieces[i].BaseX + 0.12f * (float)Math.Sin(_animTime * 1.6 + i * 0.25);
                        Pieces[i].Y = Pieces[i].BaseY + 0.045f * (float)Math.Cos(_animTime * 2.8 + i * 0.4);
                        StringGlow[i] = Pieces[i].TargetIntensity;
                        StringLightX[i] = Pieces[i].X;
                        _nibVoices[i].Velocity = (float)(0.55 + 0.45 * local);
                    }
                    StudyTargetX = FretCenterX(5) + 2.4f * (float)Math.Sin(_animTime * 0.9);
                }

                // Advance continuous Option 1 Optical Shimmer + Capillary Flow voices ONLY on active strings (rest frames converge!)
                float[] strFreqs = { 26.0f, 22.0f, 19.0f, 16.5f, 14.0f, 11.8f, 10.2f, 8.9f };
                int sc = Math.Max(1, Math.Min(MaxStrings, StringCount));
                for (int s = 0; s < sc; s++)
                {
                    if (_nibVoices[s].Active)
                    {
                        StringPhase[s] += dtClamped * strFreqs[s];
                        _nibVoices[s].Age += dtClamped;
                        EvaluateOption1String(s, _nibVoices[s]);
                        if (!_nibVoices[s].Sustained && _nibVoices[s].Age > 2.60f)
                        {
                            _nibVoices[s].Active = false;
                            StringSpread[s] = 0f; StringKick[s] = 0f; StringSurge[s] = 0f;
                            StringLoad[s] = 0f; StringA2[s] = 0f; StringAmp[s] = 0f;
                        }
                    }
                    if (!HasExternalInk && (!_nibVoices[s].Active || !_nibVoices[s].Sustained))
                    {
                        StringGlow[s] *= (float)Math.Exp(-dtClamped * 1.25f);
                        if (StringGlow[s] < 1e-4f) StringGlow[s] = 0f;
                    }
                    if (_selectedPiece < 0 || Pieces[_selectedPiece].StringIdx != s)
                    {
                        StringBendY[s] *= (float)Math.Exp(-dtClamped * 14.0f);
                        if (Math.Abs(StringBendY[s]) < 1e-4f) StringBendY[s] = 0f;
                    }
                }

                // Smooth Study Lamp glide & fluid 220ms cubic-out string-slide morphing
                float lampLerp = HasExternalInk ? 1.0f : Math.Min(1.0f, dtClamped * 10.0f);
                StudyCurX += (StudyTargetX - StudyCurX) * lampLerp;
                StudyCurY += (StudyTargetY - StudyCurY) * lampLerp;
                if (Math.Abs(StudyTargetX - StudyCurX) < 1e-4f) StudyCurX = StudyTargetX;
                if (Math.Abs(StudyTargetY - StudyCurY) < 1e-4f) StudyCurY = StudyTargetY;

                // Tactile MARKERS.md Spring Physics: Strike holds softly then cools naturally back to room light!
                for (int pi = Pieces.Count - 1; pi >= 0; pi--)
                {
                    PieceState p = Pieces[pi];
                    if (p.MorphT > 0.0f && p.MorphT < 1.0f)
                    {
                        p.MorphT = Math.Min(1.0f, p.MorphT + dtClamped / 0.22f);
                        float u = 1.0f - (1.0f - p.MorphT) * (1.0f - p.MorphT) * (1.0f - p.MorphT);
                        p.X = p.MorphFromX + (p.BaseX - p.MorphFromX) * u;
                        p.Y = p.MorphFromY + (p.BaseY - p.MorphFromY) * u;
                        if (p.MorphT >= 1.0f) p.MorphT = 0.0f;
                    }

                    if (!HasExternalInk && !PlayingAnim && PresetIndex != 3)
                    {
                        if (!p.IsHeld)
                        {
                            if (p.HoldTimer > 0f)
                            {
                                p.HoldTimer -= dtClamped;
                            }
                            else
                            {
                                p.TargetIntensity = 0f;
                                p.TargetSeat = 0f;
                                p.TargetLift = p.Hovered ? 0.045f : 0f;
                            }
                        }
                    }

                    float stiffness = (p.TargetSeat > p.SeatAmt) ? 450f : 145f;
                    float damping = (p.TargetSeat > p.SeatAmt) ? 35f : 18f;
                    float force = (p.TargetLift - p.ZLift) * stiffness - p.VelLift * damping;
                    p.VelLift += force * dtClamped;
                    p.ZLift = Math.Max(-0.018f, p.ZLift + p.VelLift * dtClamped);
                    if (Math.Abs(p.ZLift - p.TargetLift) < 1e-4f && Math.Abs(p.VelLift) < 1e-3f)
                    {
                        p.ZLift = p.TargetLift;
                        p.VelLift = 0f;
                    }

                    float seatRate = p.TargetSeat > p.SeatAmt ? 28.0f : 10.0f;
                    p.SeatAmt += (p.TargetSeat - p.SeatAmt) * Math.Min(1f, dtClamped * seatRate);
                    if (Math.Abs(p.SeatAmt - p.TargetSeat) < 1e-4f) p.SeatAmt = p.TargetSeat;

                    float lightRate = (p.TargetIntensity > p.Intensity) ? 28.0f : 2.8f; // Fast strike, warm filament cool!
                    p.Intensity += (p.TargetIntensity - p.Intensity) * Math.Min(1f, dtClamped * lightRate);
                    if (Math.Abs(p.Intensity - p.TargetIntensity) < 1e-4f) p.Intensity = p.TargetIntensity;
                    p.LabelMode = LabelMode;

                    if (p.IsVisitor && !HasExternalInk && !p.IsHeld && p.HoldTimer <= 0f && p.Intensity < 0.025f && PresetIndex != 3)
                    {
                        Pieces.RemoveAt(pi);
                        if (_selectedPiece >= Pieces.Count) _selectedPiece = -1;
                        if (_hoveredPiece >= Pieces.Count) _hoveredPiece = -1;
                    }
                }
            }
        }

        public void StrikePiece(int pieceIdx, float holdSec = 0.45f)
        {
            lock (_sync)
            {
                if (pieceIdx < 0 || pieceIdx >= Pieces.Count) return;
                PieceState p = Pieces[pieceIdx];
                p.Pressed = true;
                p.IsHeld = false;
                p.HoldTimer = holdSec;
                p.TargetSeat = 1.0f;
                p.TargetLift = -0.012f;
                p.VelLift = -0.45f;
                p.TargetIntensity = p.ColorRole == 1 ? 1.28f : 1.08f;
                p.Intensity = Math.Max(p.Intensity, p.TargetIntensity * 0.85f);
                PluckString(p.StringIdx, p.Fret, 0.96f, p.BaseR, p.BaseG, p.BaseB, 1.0f, false);
                SceneDirty = true;
            }
        }

        public void StrikeVoicedChord(float holdSec = 0.65f)
        {
            lock (_sync)
            {
                int[][] voicings = {
                    new[] { 0, 1, 0, 2, 3, -1 }, // C
                    new[] { 3, 0, 0, 0, 2, 3 },  // G
                    new[] { 0, 1, 2, 2, 0, -1 }, // Am
                    new[] { 1, 1, 2, 3, -1, -1 } // F
                };
                int card = Math.Max(0, Math.Min(3, ActiveJamCard));
                CardLamp[card] = 1.08f;
                _cardHoldTimer = holdSec;
                for (int i = 0; i < Pieces.Count; i++)
                {
                    PieceState p = Pieces[i];
                    bool match = ShowJamCards
                        ? (p.StringIdx >= 0 && p.StringIdx < 6 && voicings[card][p.StringIdx] == p.Fret)
                        : (p.Fret >= 2 && p.Fret <= 5 && i < 6);
                    if (match)
                    {
                        p.Pressed = true;
                        p.IsHeld = false;
                        p.HoldTimer = holdSec;
                        p.TargetSeat = 1.0f;
                        p.SeatAmt = 0.9f;
                        p.TargetLift = -0.011f;
                        p.TargetIntensity = p.ColorRole == 1 ? 1.30f : 1.10f;
                        p.Intensity = p.TargetIntensity;
                        PluckString(p.StringIdx, p.Fret, 0.92f, p.BaseR, p.BaseG, p.BaseB, 1.0f, false);
                    }
                }
                SceneDirty = true;
            }
        }

        private int PickPieceIdx(float paperX, float paperY, bool useRay, float eyeX, float eyeY, float eyeZ, float rdX, float rdY, float rdZ, float maxDist)
        {
            int bestIdx = -1;
            float bestD = maxDist;
            for (int i = 0; i < Pieces.Count; i++)
            {
                PieceState p = Pieces[i];
                float px = paperX, py = paperY;
                if (useRay && Math.Abs(rdZ) > 1e-4f)
                {
                    float zCrown = Math.Max(0.01f, p.ZLift + p.Radius * 0.34f);
                    float t = (zCrown - eyeZ) / rdZ;
                    px = eyeX + rdX * t;
                    py = eyeY + rdY * t;
                }
                float dx = p.X - px;
                float dy = p.Y - py;
                float d = (float)Math.Sqrt(dx * dx + dy * dy);
                if (d < bestD && d < Math.Max(p.Radius * 1.18f, maxDist))
                {
                    bestD = d;
                    bestIdx = i;
                }
            }
            return bestIdx;
        }

        private int HitTestJamCard(float worldX, float worldY)
        {
            if (!ShowJamCards || worldY >= JamStripBotY) return -1;
            float startX = BoardW * 0.082f;
            float stripH = JamStripBotY;
            float cardH = stripH - 0.25f;
            float cardW = Math.Min(cardH * 0.88f, BoardW / 7.2f);
            for (int c = 0; c < 4; c++)
            {
                float cx0 = startX + c * (cardW + 0.16f);
                if (worldX >= cx0 && worldX <= cx0 + cardW) return c;
            }
            return -1;
        }

        public void OnMouseHover(float worldX, float worldY)
        {
            OnMouseHoverRay(worldX, worldY, 0f, 0f, 0f, 0f, 0f, 0f);
        }

        public void OnMouseHoverRay(float worldX, float worldY, float eyeX, float eyeY, float eyeZ, float rdX, float rdY, float rdZ)
        {
            lock (_sync)
            {
                int newCardHover = HitTestJamCard(worldX, worldY);
                if (newCardHover != HoverJamCard)
                {
                    HoverJamCard = newCardHover;
                    RebuildInkSheet();
                }

                bool hasRay = Math.Abs(rdZ) > 1e-4f;
                int newHover = PickPieceIdx(worldX, worldY, hasRay, eyeX, eyeY, eyeZ, rdX, rdY, rdZ, 0.55f);
                if (newHover != _hoveredPiece)
                {
                    if (_hoveredPiece >= 0 && _hoveredPiece < Pieces.Count)
                    {
                        PieceState oldP = Pieces[_hoveredPiece];
                        oldP.Hovered = false;
                        if (!oldP.IsHeld && oldP.TargetSeat < 0.5f) oldP.TargetLift = 0.0f;
                    }
                    _hoveredPiece = newHover;
                    if (_hoveredPiece >= 0)
                    {
                        PieceState np = Pieces[_hoveredPiece];
                        np.Hovered = true;
                        if (!np.IsHeld && np.TargetSeat < 0.5f) np.TargetLift = 0.048f;
                    }
                }
            }
        }

        public void OnMouseDown(float worldX, float worldY)
        {
            OnMouseDownRay(worldX, worldY, 0f, 0f, 0f, 0f, 0f, 0f);
        }

        public void OnMouseDownRay(float worldX, float worldY, float eyeX, float eyeY, float eyeZ, float rdX, float rdY, float rdZ)
        {
            lock (_sync)
            {
                int clickedCard = HitTestJamCard(worldX, worldY);
                if (clickedCard >= 0)
                {
                    PlayingAnim = false;
                    PopulateJamStage(clickedCard, true); // Realistic 19ms/string guitar rake!
                    ApplyThemeToPieces();
                    RebuildInkSheet();
                    EnqueueEvent("chord", clickedCard, 0, 0f);
                    SceneDirty = true;
                    return;
                }

                if (PresetIndex == 8)
                {
                    float cxW = BoardW * 0.44f, cyW = BoardH * 0.50f;
                    float dxW = worldX - cxW, dyW = worldY - cyW;
                    float radW = (float)Math.Sqrt(dxW * dxW + dyW * dyW);
                    if (radW >= BoardH * 0.17f && radW <= BoardH * 0.45f)
                    {
                        double ang = Math.Atan2(dyW, dxW) + Math.PI * 0.5;
                        while (ang < 0.0) ang += Math.PI * 2.0;
                        int step = ((int)Math.Round(ang / (Math.PI / 6.0))) % 12;
                        BuildCircleOfFifthsScene(step);
                        ApplyThemeToPieces();
                        RebuildInkSheet();
                        EnqueueEvent("chord", step, 0, 0f);
                        SceneDirty = true;
                        return;
                    }
                }

                bool hasRay = Math.Abs(rdZ) > 1e-4f;
                _selectedPiece = PickPieceIdx(worldX, worldY, hasRay, eyeX, eyeY, eyeZ, rdX, rdY, rdZ, 0.58f);

                if (_selectedPiece >= 0)
                {
                    PlayingAnim = false;
                    PieceState p = Pieces[_selectedPiece];
                    // Consistent click-to-strike: NEVER toggle an already lit note dim when clicked!
                    p.Pressed = true;
                    p.IsHeld = true;
                    p.HoldTimer = 0.35f;
                    p.TargetIntensity = p.ColorRole == 1 ? 1.30f : 1.12f;
                    p.Intensity = Math.Max(p.Intensity, 0.94f);
                    p.TargetSeat = 1.0f;
                    p.TargetLift = -0.012f;
                    p.VelLift = -0.45f;
                    PluckString(p.StringIdx, p.Fret, 0.96f, p.BaseR, p.BaseG, p.BaseB, 1.0f, false);
                    EnqueueEvent("note", p.StringIdx, p.Fret, 0f);
                    if (MatchingNotesMode)
                    {
                        ApplyMatchingNotesForMidi(FretMidi(p.StringIdx, p.Fret));
                        RebuildInkSheet();
                    }
                    SceneDirty = true;
                }
                else if (worldY >= NeckTop - 0.35f && worldY <= NeckBot + 0.35f && worldX >= NeckLeft - 1.2f && worldX <= NeckRight + 1.2f)
                {
                    PlayingAnim = false;
                    int sc = Math.Max(1, Math.Min(StringCount, StringYs != null ? StringYs.Length : StringCount));
                    int bestStr = 0;
                    float bestSy = 1e9f;
                    for (int s = 0; s < sc; s++)
                    {
                        float dy = Math.Abs(StringYs[s] - worldY);
                        if (dy < bestSy) { bestSy = dy; bestStr = s; }
                    }
                    int bestFret = 0;
                    float bestFx = 1e9f;
                    for (int f = 0; f <= FretCount; f++)
                    {
                        float dx = Math.Abs(FretCenterX(f) - worldX);
                        if (dx < bestFx) { bestFx = dx; bestFret = f; }
                    }
                    // Clean temporary porcelain visit piece that sounds and fades away after release (never a persistent tan clay blob!)
                    PieceState vis = MakePiece(bestStr, bestFret, 1, 0.14f, 0.13f, 0.12f, NightRoom ? 1 : 0, 0.95f, -0.010f, false, 3);
                    vis.Radius = FretCount > 16 ? 0.25f : 0.28f;
                    vis.IsVisitor = true;
                    vis.Pressed = true;
                    vis.IsHeld = true;
                    vis.HoldTimer = 0.40f;
                    vis.SeatAmt = 0.4f;
                    vis.TargetSeat = 1.0f;
                    vis.TargetIntensity = 1.15f;
                    Pieces.Add(vis);
                    if (!HasExternalInk) ApplyThemeToPieces();
                    _selectedPiece = Pieces.Count - 1;
                    PluckString(bestStr, bestFret, 0.92f, vis.BaseR, vis.BaseG, vis.BaseB, 1.0f, false);
                    EnqueueEvent("visitor", bestStr, bestFret, 0f);
                    SceneDirty = true;
                }
            }
        }

        public void OnMouseDrag(float worldX, float worldY, bool rightButton)
        {
            lock (_sync)
            {
                if (rightButton)
                {
                    StudyTargetX = Math.Max(0.5f, Math.Min(BoardW - 0.5f, worldX));
                    StudyTargetY = Math.Max(0.5f, Math.Min(BoardH - 0.5f, worldY));
                    StudyLampOn = true;
                    SceneDirty = true;
                }
                else if (_selectedPiece >= 0 && _selectedPiece < Pieces.Count)
                {
                    PieceState p = Pieces[_selectedPiece];
                    float bend = Math.Max(-0.38f, Math.Min(0.38f, worldY - p.BaseY));
                    p.Y = p.BaseY + bend;
                    p.X = p.BaseX + Math.Max(-0.18f, Math.Min(0.18f, worldX - p.BaseX));
                    p.TiltY = bend * 0.45f;
                    p.TargetIntensity = 1.25f;
                    p.TargetSeat = 1.0f;
                    p.TargetLift = -0.012f;
                    if (p.StringIdx >= 0 && p.StringIdx < MaxStrings)
                    {
                        StringBendY[p.StringIdx] = bend;
                        StringGlow[p.StringIdx] = 1.15f;
                        if (Math.Abs(bend) > 0.04f)
                        {
                            _nibVoices[p.StringIdx].Active = true;
                            _nibVoices[p.StringIdx].Age = Math.Min(_nibVoices[p.StringIdx].Age, 0.14f);
                            _nibVoices[p.StringIdx].Velocity = Math.Min(1.0f, 0.65f + Math.Abs(bend) * 1.1f);
                            EnqueueEvent("bend", p.StringIdx, p.Fret, bend * 2.5f);
                        }
                    }
                    SceneDirty = true;
                }
            }
        }

        public void OnMouseUp()
        {
            lock (_sync)
            {
                if (_selectedPiece >= 0 && _selectedPiece < Pieces.Count)
                {
                    PieceState p = Pieces[_selectedPiece];
                    p.X = p.BaseX;
                    p.Y = p.BaseY;
                    p.TiltY = 0f;
                    p.IsHeld = false;
                    p.Pressed = false;
                    if (p.HoldTimer < 0.16f) p.HoldTimer = 0.16f;
                    p.TargetSeat = 0f;
                    p.TargetLift = p.Hovered ? 0.045f : 0f;
                    _selectedPiece = -1;
                    SceneDirty = true;
                }
                foreach (PieceState p in Pieces)
                {
                    if (p.IsHeld)
                    {
                        p.IsHeld = false;
                        p.Pressed = false;
                        if (p.HoldTimer < 0.14f) p.HoldTimer = 0.14f;
                    }
                }
            }
        }

        public void ClearVisitors()
        {
            lock (_sync)
            {
                Pieces.RemoveAll(delegate(PieceState p) { return p.IsVisitor; });
                SceneDirty = true;
            }
        }

        private void EnqueueEvent(string type, int str, int fret, float bend)
        {
            int midi = FretMidi(str, fret);
            string ev = string.Format(CultureInfo.InvariantCulture,
                "{{\"type\":\"{0}\",\"s\":{1},\"f\":{2},\"midi\":{3},\"bend\":{4:F3} }}", type, str, fret, midi, bend);
            _eventQueue.Enqueue(ev);
            while (_eventQueue.Count > 32) _eventQueue.Dequeue();
        }

        private int LookupGlyph(string raw, int fallback)
        {
            if (string.IsNullOrEmpty(raw)) return fallback;
            int idx;
            if (_glyphLookup.TryGetValue(raw, out idx)) return idx;
            string norm = raw.Replace('#', '\u266f');
            if (norm.Length >= 2 && (norm[0] == 'b' || norm[1] == 'b'))
                norm = norm.Replace('b', '\u266d');
            if (_glyphLookup.TryGetValue(norm, out idx)) return idx;
            return fallback;
        }

        public int PackGPUData(PieceGPU[] dst)
        {
            lock (_sync)
            {
                int blankIdx = 38;
                int n = Math.Min(Pieces.Count, dst.Length);
                for (int i = 0; i < n; i++)
                {
                    PieceState p = Pieces[i];
                    int gIdx = (p.ExplicitGlyphIdx >= 0 && p.ExplicitGlyphIdx < GeometryAndAssets.GlyphNames.Length)
                        ? p.ExplicitGlyphIdx : LookupGlyph(p.Label, blankIdx);
                    int subIdx = (p.ExplicitSubGlyphIdx >= 0 && p.ExplicitSubGlyphIdx < GeometryAndAssets.GlyphNames.Length)
                        ? p.ExplicitSubGlyphIdx : LookupGlyph(p.SubLabel, -1);
                    int roleFlags = (p.Hovered ? 1 : 0) | (p.Pressed ? 2 : 0) | (p.IsVisitor ? 4 : 0) | (p.HasHomeBracket ? 8 : 0);
                    // Blackbody filament cooling tint: shifts slightly warmer amber as glowing note fades out!
                    float cool = Math.Max(0f, Math.Min(1f, p.Intensity));
                    float lr = p.LampR * (0.85f + 0.15f * cool) + 0.15f * (1f - cool);
                    float lg = p.LampG * (0.62f + 0.38f * cool);
                    float lb = p.LampB * (0.40f + 0.60f * cool);
                    dst[i] = new PieceGPU
                    {
                        X = p.X, Y = p.Y, ZLift = p.ZLift, Radius = p.Radius,
                        ShapeKind = p.ShapeKind, Intensity = p.Intensity, TiltX = p.TiltX, TiltY = p.TiltY,
                        BaseR = p.BaseR, BaseG = p.BaseG, BaseB = p.BaseB, MaterialMode = p.MaterialMode,
                        SecR = p.SecR, SecG = p.SecG, SecB = p.SecB, GlyphIndex = gIdx,
                        SplitAxis = p.SplitAxis, LampR = lr, LampG = lg, LampB = lb,
                        SubGlyphIndex = subIdx, KilnSeed = p.KilnSeed, RoleFlags = roleFlags, SeatAmt = p.SeatAmt
                    };
                }
                return n;
            }
        }

        // =====================================================================
        // Live Interval Web App Sync Bridge (http://127.0.0.1:41739/)
        // =====================================================================
        private void StartBridgeServer()
        {
            try
            {
                _http = new HttpListener();
                _http.Prefixes.Add(string.Format("http://127.0.0.1:{0}/", BridgePort));
                _http.Start();
                _httpThread = new Thread(BridgeLoop) { IsBackground = true };
                _httpThread.Start();
            }
            catch { _http = null; }
        }

        private void BridgeLoop()
        {
            while (_running && _http != null && _http.IsListening)
            {
                try
                {
                    HttpListenerContext ctx = _http.GetContext();
                    ctx.Response.Headers.Add("Access-Control-Allow-Origin", "*");
                    ctx.Response.Headers.Add("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
                    ctx.Response.Headers.Add("Access-Control-Allow-Headers", "Content-Type");
                    if (ctx.Request.HttpMethod == "OPTIONS") { ctx.Response.StatusCode = 204; ctx.Response.Close(); continue; }
                    string path = ctx.Request.Url.AbsolutePath;
                    if (ctx.Request.HttpMethod == "POST" && path == "/frame")
                    {
                        byte[] raw = ReadRequestBytes(ctx.Request);
                        ApplyBridgeBinary(raw);
                        WriteJson(ctx.Response, "{\"ok\":true,\"bin\":true}");
                    }
                    else if (ctx.Request.HttpMethod == "POST" && path == "/inkbin")
                    {
                        byte[] raw = ReadRequestBytes(ctx.Request);
                        ApplyExternalInkBinary(raw);
                        WriteJson(ctx.Response, "{\"ok\":true,\"inkbin\":true}");
                    }
                    else if (ctx.Request.HttpMethod == "POST" && path == "/state")
                    {
                        using (StreamReader sr = new StreamReader(ctx.Request.InputStream, Encoding.UTF8))
                            ApplyBridgeJson(sr.ReadToEnd());
                        WriteJson(ctx.Response, "{\"ok\":true}");
                    }
                    else if (ctx.Request.HttpMethod == "POST" && path == "/ink")
                    {
                        using (MemoryStream ms = new MemoryStream())
                        {
                            ctx.Request.InputStream.CopyTo(ms);
                            ApplyExternalInk(ms.ToArray(), ctx.Request.ContentType ?? "");
                        }
                        WriteJson(ctx.Response, "{\"ok\":true,\"ink\":true}");
                    }
                    else if (ctx.Request.HttpMethod == "GET" && path == "/events")
                    {
                        StringBuilder sb = new StringBuilder();
                        sb.Append("[");
                        lock (_sync)
                        {
                            bool first = true;
                            while (_eventQueue.Count > 0)
                            {
                                if (!first) sb.Append(",");
                                sb.Append(_eventQueue.Dequeue());
                                first = false;
                            }
                        }
                        sb.Append("]");
                        WriteJson(ctx.Response, sb.ToString());
                    }
                    else if (ctx.Request.HttpMethod == "POST" && path == "/capture")
                    {
                        string body;
                        using (StreamReader sr = new StreamReader(ctx.Request.InputStream, Encoding.UTF8)) body = sr.ReadToEnd();
                        string capPath = ExtractStr(body, "\"path\":\"");
                        if (!string.IsNullOrEmpty(capPath)) capPath = capPath.Replace("\\\\", "\\");
                        uint cw = (uint)Math.Max(0, (int)ExtractNum(body, "\"width\":", 0));
                        uint ch = (uint)Math.Max(0, (int)ExtractNum(body, "\"height\":", 0));
                        int cf = Math.Max(1, Math.Min(64, (int)ExtractNum(body, "\"frames\":", 16)));
                        if (string.IsNullOrEmpty(capPath))
                        {
                            ctx.Response.StatusCode = 400;
                            WriteJson(ctx.Response, "{\"ok\":false,\"error\":\"missing path\"}");
                        }
                        else
                        {
                            CaptureRequest req = new CaptureRequest { Path = capPath, Width = cw, Height = ch, Frames = cf };
                            lock (_captureQueue) { _captureQueue.Enqueue(req); }
                            _captureWake.Set();
                            bool done = req.Done.WaitOne(30000);
                            if (!done)
                            {
                                ctx.Response.StatusCode = 504;
                                WriteJson(ctx.Response, "{\"ok\":false,\"error\":\"capture timeout\"}");
                            }
                            else if (!string.IsNullOrEmpty(req.Error))
                            {
                                ctx.Response.StatusCode = 500;
                                WriteJson(ctx.Response, "{\"ok\":false,\"error\":\"" + req.Error.Replace("\"", "'") + "\"}");
                            }
                            else
                            {
                                int pCnt, sCnt;
                                lock (_sync) { pCnt = Pieces.Count; sCnt = StringCount; }
                                WriteJson(ctx.Response, string.Format(CultureInfo.InvariantCulture,
                                    "{{\"ok\":true,\"width\":{0},\"height\":{1},\"frames\":{2},\"gpuMs\":{3:F4},\"pieces\":{4},\"strings\":{5}}}",
                                    req.Width, req.Height, req.Frames, req.GpuMs, pCnt, sCnt));
                            }
                        }
                    }
                    else if (ctx.Request.HttpMethod == "POST" && path == "/click")
                    {
                        string body;
                        using (StreamReader sr = new StreamReader(ctx.Request.InputStream, Encoding.UTF8)) body = sr.ReadToEnd();
                        int cs = (int)ExtractNum(body, "\"s\":", -1);
                        int cf = (int)ExtractNum(body, "\"f\":", -1);
                        float wx = ExtractNum(body, "\"x\":", -1f);
                        float wy = ExtractNum(body, "\"y\":", -1f);
                        if (cs >= 0 && cf >= 0)
                        {
                            lock (_sync)
                            {
                                bool found = false;
                                foreach (PieceState ps in Pieces)
                                {
                                    if (ps.StringIdx == cs && ps.Fret == cf) { wx = ps.X; wy = ps.Y; found = true; break; }
                                }
                                if (!found && cs < StringCount)
                                {
                                    wx = FretCenterX(Math.Max(0, Math.Min(FretCount, cf)));
                                    wy = StringYs[cs];
                                }
                            }
                        }
                        if (wx >= 0f && wy >= 0f)
                        {
                            OnMouseDown(wx, wy);
                            OnMouseUp();
                            WriteJson(ctx.Response, "{\"ok\":true}");
                        }
                        else
                        {
                            ctx.Response.StatusCode = 400;
                            WriteJson(ctx.Response, "{\"ok\":false,\"error\":\"missing s/f or x/y\"}");
                        }
                    }
                    else if (ctx.Request.HttpMethod == "POST" && path == "/shutdown")
                    {
                        if (AllowRemoteShutdown)
                        {
                            ShutdownRequested = true;
                            _captureWake.Set();
                            WriteJson(ctx.Response, "{\"ok\":true,\"shutdown\":true}");
                        }
                        else
                        {
                            ctx.Response.StatusCode = 403;
                            WriteJson(ctx.Response, "{\"ok\":false,\"error\":\"shutdown disabled\"}");
                        }
                    }
                    else if (ctx.Request.HttpMethod == "GET" && path == "/status")
                    {
                        string st;
                        lock (_sync)
                        {
                            st = string.Format(CultureInfo.InvariantCulture,
                                "{{\"ok\":true,\"app\":\"IntervalDXR\",\"version\":\"3a\",\"port\":{8},\"frameSeq\":{0},\"inkSeq\":{1},\"pieces\":{2},\"strings\":{3},\"frets\":{4},\"printW\":{5},\"printH\":{6},\"external\":{7},\"boardW\":{9:F3},\"boardH\":{10:F3} }}",
                                BridgeFrameSeq, BridgeInkSeq, Pieces.Count, StringCount, FretCount, PrintTexW, PrintTexH, HasExternalInk ? "true" : "false", BridgePort, BoardW, BoardH);
                        }
                        WriteJson(ctx.Response, st);
                    }
                    else
                    {
                        WriteJson(ctx.Response, "{\"app\":\"IntervalDXR\",\"version\":\"3a\",\"port\":" + BridgePort + ",\"endpoints\":[\"/frame\",\"/inkbin\",\"/state\",\"/ink\",\"/events\",\"/status\",\"/capture\",\"/click\"]}");
                    }
                    ctx.Response.Close();
                }
                catch { if (!_running) break; }
            }
        }

        private static byte[] ReadRequestBytes(HttpListenerRequest req)
        {
            long len = req.ContentLength64;
            if (len > 0 && len < 64L * 1024L * 1024L)
            {
                byte[] buf = new byte[len];
                int got = 0;
                while (got < buf.Length)
                {
                    int n = req.InputStream.Read(buf, got, buf.Length - got);
                    if (n <= 0) break;
                    got += n;
                }
                if (got == buf.Length) return buf;
                byte[] trimmed = new byte[got];
                Buffer.BlockCopy(buf, 0, trimmed, 0, got);
                return trimmed;
            }
            using (MemoryStream ms = new MemoryStream())
            {
                req.InputStream.CopyTo(ms);
                return ms.ToArray();
            }
        }

        private static void WriteJson(HttpListenerResponse resp, string body)
        {
            byte[] data = Encoding.UTF8.GetBytes(body);
            resp.ContentType = "application/json";
            resp.ContentLength64 = data.Length;
            resp.OutputStream.Write(data, 0, data.Length);
        }

        private void ApplyExternalInk(byte[] rawBytes, string contentType)
        {
            try
            {
                byte[] pngBytes = rawBytes;
                if (contentType.Contains("json") || (rawBytes.Length > 20 && rawBytes[0] == '{'))
                {
                    string text = Encoding.UTF8.GetString(rawBytes);
                    int b64Idx = text.IndexOf("base64,");
                    if (b64Idx >= 0)
                    {
                        int end = text.IndexOf('"', b64Idx + 7);
                        if (end > b64Idx) pngBytes = Convert.FromBase64String(text.Substring(b64Idx + 7, end - b64Idx - 7));
                    }
                }
                using (MemoryStream ms = new MemoryStream(pngBytes))
                using (Bitmap bmp = new Bitmap(ms))
                {
                    int w = bmp.Width, h = bmp.Height;
                    byte[] rgba = new byte[w * h * 4];
                    BitmapData bd = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppPArgb);
                    unsafe
                    {
                        byte* ptr = (byte*)bd.Scan0;
                        for (int y = 0; y < h; y++)
                        {
                            byte* s = ptr + y * bd.Stride;
                            int row = y * w * 4;
                            for (int x = 0; x < w; x++)
                            {
                                rgba[row + x * 4 + 0] = s[x * 4 + 2];
                                rgba[row + x * 4 + 1] = s[x * 4 + 1];
                                rgba[row + x * 4 + 2] = s[x * 4 + 0];
                                rgba[row + x * 4 + 3] = s[x * 4 + 3];
                            }
                        }
                    }
                    bmp.UnlockBits(bd);
                    lock (_sync)
                    {
                        PrintTexW = w;
                        PrintTexH = h;
                        PrintInkRGBA = rgba;
                        LuminousMaskRGBA = new byte[w * h * 4];
                        HasExternalInk = true;
                        AnalyticalNeckOn = false;
                        InkDirty = true;
                        SceneDirty = true;
                        BridgeInkSeq++;
                    }
                }
            }
            catch { }
        }

        // Phase 3A: Zero-PNG raw RGBA binary ink upload ("INK3" 32B header + rectW*rectH*4 bytes)
        // Premultiplies straight HTML5 Canvas ImageData alpha on upload so Kubelka-Munk ink absorption matches WebGL2 Opal 1:1.
        private void ApplyExternalInkBinary(byte[] raw)
        {
            if (raw == null || raw.Length < 32) return;
            try
            {
                uint magic = BitConverter.ToUInt32(raw, 0);
                if (magic != 0x334B4E49u) return; // "INK3"
                int fullW = (int)BitConverter.ToUInt32(raw, 4);
                int fullH = (int)BitConverter.ToUInt32(raw, 8);
                int rx = (int)BitConverter.ToUInt32(raw, 12);
                int ry = (int)BitConverter.ToUInt32(raw, 16);
                int rw = (int)BitConverter.ToUInt32(raw, 20);
                int rh = (int)BitConverter.ToUInt32(raw, 24);
                uint flags = BitConverter.ToUInt32(raw, 28);
                if (fullW <= 0 || fullH <= 0 || fullW > 8192 || fullH > 8192) return;
                if (rx < 0 || ry < 0 || rw <= 0 || rh <= 0 || rx + rw > fullW || ry + rh > fullH) return;
                long expected = 32L + (long)rw * rh * 4L;
                if (raw.Length < expected) return;
                bool alreadyPremul = (flags & 1u) != 0u;
                bool clearFirst = (flags & 2u) != 0u;

                lock (_sync)
                {
                    int total = fullW * fullH * 4;
                    if (PrintInkRGBA == null || PrintTexW != fullW || PrintTexH != fullH)
                    {
                        PrintTexW = fullW;
                        PrintTexH = fullH;
                        PrintInkRGBA = new byte[total];
                        LuminousMaskRGBA = new byte[total];
                    }
                    else if (clearFirst)
                    {
                        Array.Clear(PrintInkRGBA, 0, total);
                    }

                    byte[] dst = PrintInkRGBA;
                    int srcOff = 32;
                    for (int y = 0; y < rh; y++)
                    {
                        int dstOff = ((ry + y) * fullW + rx) * 4;
                        if (alreadyPremul)
                        {
                            Buffer.BlockCopy(raw, srcOff, dst, dstOff, rw * 4);
                            srcOff += rw * 4;
                        }
                        else
                        {
                            for (int x = 0; x < rw; x++)
                            {
                                byte r = raw[srcOff + 0];
                                byte g = raw[srcOff + 1];
                                byte b = raw[srcOff + 2];
                                byte a = raw[srcOff + 3];
                                if (a == 0)
                                {
                                    dst[dstOff + 0] = 0; dst[dstOff + 1] = 0; dst[dstOff + 2] = 0; dst[dstOff + 3] = 0;
                                }
                                else if (a == 255)
                                {
                                    dst[dstOff + 0] = r; dst[dstOff + 1] = g; dst[dstOff + 2] = b; dst[dstOff + 3] = 255;
                                }
                                else
                                {
                                    dst[dstOff + 0] = (byte)((r * a + 127) / 255);
                                    dst[dstOff + 1] = (byte)((g * a + 127) / 255);
                                    dst[dstOff + 2] = (byte)((b * a + 127) / 255);
                                    dst[dstOff + 3] = a;
                                }
                                srcOff += 4;
                                dstOff += 4;
                            }
                        }
                    }

                    HasExternalInk = true;
                    ShowJamCards = false;
                    JamStripBotY = 0f;
                    InkDirty = true;
                    SceneDirty = true;
                    BridgeInkSeq++;
                }
            }
            catch { }
        }

        // Phase 3A: Zero-GC 120 Hz Canonical Binary Frame Protocol ("DXR3" 80B header + strings/frets/nibs/cards/pieces)
        private void ApplyBridgeBinary(byte[] raw)
        {
            if (raw == null || raw.Length < 80) return;
            try
            {
                using (MemoryStream ms = new MemoryStream(raw))
                using (BinaryReader br = new BinaryReader(ms))
                {
                    uint magic = br.ReadUInt32();
                    if (magic != 0x33525844u) return; // "DXR3"
                    uint version = br.ReadUInt32();
                    if (version != 1u) return;
                    uint flags = br.ReadUInt32();
                    uint seq = br.ReadUInt32();
                    float bw = br.ReadSingle();
                    float bh = br.ReadSingle();
                    float srcW = br.ReadSingle();
                    float srcH = br.ReadSingle();
                    float nLeft = br.ReadSingle();
                    float nRight = br.ReadSingle();
                    float nTop = br.ReadSingle();
                    float nBot = br.ReadSingle();
                    float m3Y = br.ReadSingle();
                    float stX = br.ReadSingle();
                    float stY = br.ReadSingle();
                    float stSX = br.ReadSingle();
                    float stSY = br.ReadSingle();
                    uint c0 = br.ReadUInt32();
                    uint c1 = br.ReadUInt32();
                    float tiltY = br.ReadSingle();

                    int strCount = Math.Max(1, Math.Min(MaxStrings, (int)(c0 & 0xFFu)));
                    int fretCount = Math.Max(1, Math.Min(23, (int)((c0 >> 8) & 0xFFu)));
                    int pieceCount = Math.Max(0, Math.Min(256, (int)((c0 >> 16) & 0xFFFFu)));
                    int nibCount = Math.Max(0, Math.Min(MaxStrings, (int)(c1 & 0xFFu)));
                    int cardCount = Math.Max(0, Math.Min(8, (int)((c1 >> 8) & 0xFFu)));
                    int lblMode = (int)((c1 >> 16) & 0xFFu);
                    int lightRig = (int)((c1 >> 24) & 0xFFu);

                    float[] sYs = new float[MaxStrings];
                    int[] sMidis = new int[MaxStrings];
                    for (int s = 0; s < strCount; s++) sYs[s] = br.ReadSingle();
                    for (int s = 0; s < strCount; s++) sMidis[s] = br.ReadInt32();

                    float[] fXs = new float[Math.Max(24, fretCount + 1)];
                    for (int f = 0; f <= fretCount; f++) fXs[f] = br.ReadSingle();

                    float[,] nibs = new float[nibCount, 12];
                    for (int n = 0; n < nibCount; n++)
                        for (int k = 0; k < 12; k++) nibs[n, k] = br.ReadSingle();

                    float[,] cards = new float[cardCount, 5];
                    for (int c = 0; c < cardCount; c++)
                        for (int k = 0; k < 5; k++) cards[c, k] = br.ReadSingle();

                    List<PieceState> nextPieces = new List<PieceState>(pieceCount);
                    for (int i = 0; i < pieceCount; i++)
                    {
                        float px = br.ReadSingle();
                        float py = br.ReadSingle();
                        float pz = br.ReadSingle();
                        float prad = br.ReadSingle();
                        float pshape = br.ReadSingle();
                        float pinten = br.ReadSingle();
                        float pseat = br.ReadSingle();
                        float ptiltX = br.ReadSingle();
                        float ptiltY = br.ReadSingle();
                        float r = br.ReadSingle(), g = br.ReadSingle(), b = br.ReadSingle();
                        float sr = br.ReadSingle(), sg = br.ReadSingle(), sb = br.ReadSingle();
                        float axis = br.ReadSingle();
                        float lr = br.ReadSingle(), lg = br.ReadSingle(), lb = br.ReadSingle();
                        uint meta0 = br.ReadUInt32();
                        uint meta1 = br.ReadUInt32();

                        int strIdx = (int)(meta0 & 0xFFu);
                        int fret = (int)((meta0 >> 8) & 0xFFu);
                        int mat = (int)((meta0 >> 16) & 0xFFu);
                        int rFlags = (int)((meta0 >> 24) & 0xFFu);
                        int gIdx = (int)(meta1 & 0xFFFFu);
                        int subRaw = (int)((meta1 >> 16) & 0xFFFFu);
                        int subIdx = (subRaw == 0xFFFF) ? -1 : subRaw;
                        uint kh = (uint)(strIdx * 73856093 ^ fret * 19349663 ^ ((int)pshape) * 83492791);
                        PieceState ps = new PieceState
                        {
                            StringIdx = strIdx, Fret = fret,
                            BaseX = px, BaseY = py, X = px, Y = py,
                            ZLift = pz, TargetLift = pz,
                            Radius = Math.Max(0.05f, prad),
                            ShapeKind = Math.Max(0, Math.Min(3, (int)Math.Round(pshape))),
                            Intensity = pinten, TargetIntensity = pinten,
                            SeatAmt = pseat, TargetSeat = pseat,
                            TiltX = ptiltX, TiltY = ptiltY,
                            BaseR = r, BaseG = g, BaseB = b,
                            SecR = sr, SecG = sg, SecB = sb,
                            SplitAxis = axis,
                            MaterialMode = mat,
                            LampR = lr, LampG = lg, LampB = lb,
                            ExplicitGlyphIdx = gIdx,
                            ExplicitSubGlyphIdx = subIdx,
                            Hovered = (rFlags & 1) != 0,
                            Pressed = (rFlags & 2) != 0,
                            IsVisitor = (rFlags & 4) != 0,
                            HasHomeBracket = (rFlags & 8) != 0,
                            LabelMode = lblMode,
                            KilnSeed = (float)(kh % 10000u) / 10000.0f
                        };
                        nextPieces.Add(ps);
                    }

                    lock (_sync)
                    {
                        PlayingAnim = false;
                        ShowJamCards = false;
                        JamStripBotY = 0f;
                        NightRoom = (flags & 1u) != 0u;
                        LeftHanded = (flags & 2u) != 0u;
                        StudyLampOn = (flags & 4u) != 0u;
                        AnalyticalNeckOn = (flags & 8u) != 0u;
                        if (bw > 0.5f && bh > 0.5f) { BoardW = bw; BoardH = bh; }
                        NeckLeft = nLeft; NeckRight = nRight; NeckTop = nTop; NeckBot = nBot; M3Y = m3Y;
                        if (StudyLampOn && stSX > 0.1f && stSY > 0.1f)
                        {
                            StudyTargetX = stX; StudyTargetY = stY; StudySizeX = stSX; StudySizeY = stSY;
                            StudyCurX = stX; StudyCurY = stY;
                        }
                        if (tiltY >= 0f && tiltY <= 0.6f) CameraTiltY = tiltY;
                        CameraZoom = 1.0f; CameraPanX = 0f; CameraPanY = 0f;
                        LabelMode = lblMode;
                        if (lightRig <= 2) LightRigMode = lightRig;

                        StringCount = strCount;
                        FretCount = fretCount;
                        StringYs = sYs;
                        FretXs = fXs;
                        for (int s = 0; s < strCount; s++) _openMidi[s] = sMidis[s];
                        SyncStringStyleMetadata();

                        // Reset external Option 1 channels for idle strings, populate active nibs
                        float strGap = (strCount > 1) ? Math.Max(0.25f, Math.Abs(sYs[1] - sYs[0])) : 0.72f;
                        for (int s = 0; s < MaxStrings; s++)
                        {
                            StringSpread[s] = 0f; StringKick[s] = 0f; StringA2[s] = 0f;
                            StringShimmer[s] = 0f; StringSurge[s] = 0f; StringFront[s] = 0f; StringLoad[s] = 0f;
                            StringGlow[s] = 0f;
                            _nibVoices[s].Active = false;
                        }
                        for (int n = 0; n < nibCount; n++)
                        {
                            int s = (int)Math.Round(nibs[n, 0]);
                            if (s < 0 || s >= MaxStrings) continue;
                            StringStopX[s] = nibs[n, 2];
                            StringLightX[s] = nibs[n, 3];
                            StringSpread[s] = Math.Min(strGap * 0.34f, nibs[n, 4] * strGap * 2.15f);
                            StringA2[s] = nibs[n, 5] * strGap * 1.9f;
                            StringKick[s] = nibs[n, 6] * strGap * 2.2f;
                            StringShimmer[s] = nibs[n, 7];
                            StringSurge[s] = nibs[n, 8];
                            StringFront[s] = nibs[n, 9];
                            StringLoad[s] = nibs[n, 10];
                            StringGrainSeed[s] = nibs[n, 11];
                            StringGlow[s] = Math.Max(StringGlow[s], nibs[n, 10]);
                        }
                        // Propagate glowing pieces to per-string spill color/position
                        foreach (PieceState ps in nextPieces)
                        {
                            if (ps.Intensity > 0.05f && ps.StringIdx >= 0 && ps.StringIdx < MaxStrings)
                            {
                                StringGlow[ps.StringIdx] = Math.Max(StringGlow[ps.StringIdx], ps.Intensity);
                                StringLightR[ps.StringIdx] = ps.BaseR;
                                StringLightG[ps.StringIdx] = ps.BaseG;
                                StringLightB[ps.StringIdx] = ps.BaseB;
                                StringLightX[ps.StringIdx] = ps.X;
                            }
                        }

                        ExternalCardCount = cardCount;
                        for (int c = 0; c < 8; c++)
                        {
                            if (c < cardCount)
                            {
                                CardRects[c * 4 + 0] = cards[c, 0];
                                CardRects[c * 4 + 1] = cards[c, 1];
                                CardRects[c * 4 + 2] = cards[c, 2];
                                CardRects[c * 4 + 3] = cards[c, 3];
                                CardLamp[c] = cards[c, 4];
                            }
                            else
                            {
                                CardRects[c * 4 + 0] = 0f; CardRects[c * 4 + 1] = 0f;
                                CardRects[c * 4 + 2] = 0f; CardRects[c * 4 + 3] = 0f;
                                CardLamp[c] = 0f;
                            }
                        }

                        Pieces.Clear();
                        Pieces.AddRange(nextPieces);
                        HasExternalInk = true;
                        BridgeFrameSeq = seq != 0u ? seq : (BridgeFrameSeq + 1u);
                        SceneDirty = true;
                    }
                }
            }
            catch { }
        }

        private void ApplyBridgeJson(string json)
        {
            if (string.IsNullOrEmpty(json)) return;
            lock (_sync)
            {
                PlayingAnim = false;
                if (json.Contains("\"night\":true")) NightRoom = true;
                else if (json.Contains("\"night\":false")) NightRoom = false;

                int lm = (int)ExtractNum(json, "\"labelMode\":", -1);
                if (lm >= 0 && lm <= 2) LabelMode = lm;
                if (json.Contains("\"leftHanded\":true") && !LeftHanded) { LeftHanded = true; BuildNeckGrid(); }
                else if (json.Contains("\"leftHanded\":false") && LeftHanded) { LeftHanded = false; BuildNeckGrid(); }

                int matchMidi = (int)ExtractNum(json, "\"matchMidi\":", -999);
                if (matchMidi != -999)
                {
                    MatchingNotesMode = matchMidi >= 0;
                    ApplyMatchingNotesForMidi(matchMidi);
                    RebuildInkSheet();
                }

                int calIdx = json.IndexOf("\"calliper\":{");
                if (calIdx >= 0)
                {
                    int calEnd = json.IndexOf("}", calIdx);
                    if (calEnd > calIdx)
                    {
                        string cs = json.Substring(calIdx, calEnd - calIdx + 1);
                        int sa = (int)ExtractNum(cs, "\"sA\":", -1);
                        int fa = (int)ExtractNum(cs, "\"fA\":", 0);
                        int sb = (int)ExtractNum(cs, "\"sB\":", -1);
                        int fb = (int)ExtractNum(cs, "\"fB\":", 0);
                        if (sa >= 0 && sb >= 0) SetCalliper(sa, fa, sb, fb, Math.Min(sa, sb) <= 1 ? -1f : 1f);
                        else { Overlays.Calliper.Active = false; CalliperReadout = ""; }
                        RebuildInkSheet();
                    }
                }

                // Optional live Option 1 nibPoses from Interval's continuous clock!
                int nIdx = json.IndexOf("\"nib\":[");
                if (nIdx >= 0)
                {
                    int nEnd = json.IndexOf("]", nIdx);
                    if (nEnd > nIdx)
                    {
                        string narr = json.Substring(nIdx + 7, nEnd - nIdx - 7);
                        string[] nItems = narr.Split(new[] { "},{" }, StringSplitOptions.RemoveEmptyEntries);
                        float strGap = Math.Max(0.25f, StringYs[1] - StringYs[0]);
                        foreach (string raw in nItems)
                        {
                            int s = (int)ExtractNum(raw, "\"s\":", -1);
                            int f = (int)ExtractNum(raw, "\"f\":", 0);
                            if (s < 0 || s >= MaxStrings) continue;
                            float a0 = ExtractNum(raw, "\"a0\":", 0f);
                            float a2 = ExtractNum(raw, "\"a2\":", 0f);
                            float kick = ExtractNum(raw, "\"kick\":", 0f);
                            float shim = ExtractNum(raw, "\"shimmer\":", 0.5f);
                            float surge = ExtractNum(raw, "\"surge\":", 0f);
                            float front = ExtractNum(raw, "\"front\":", 1f);
                            float load = ExtractNum(raw, "\"load\":", 0f);
                            StringStopX[s] = f <= 0 ? FretXs[0] : FretCenterX(f);
                            StringSpread[s] = Math.Min(strGap * 0.34f, a0 * strGap * 2.15f);
                            StringKick[s] = kick * strGap * 2.2f;
                            StringA2[s] = a2 * strGap * 1.9f;
                            StringShimmer[s] = shim;
                            StringSurge[s] = surge;
                            StringFront[s] = front;
                            StringLoad[s] = load;
                            StringGlow[s] = Math.Max(StringGlow[s], load);
                            _nibVoices[s].Active = (load > 0.01f || a0 > 0.001f);
                        }
                    }
                }

                int idx = json.IndexOf("\"pieces\":[");
                if (idx >= 0)
                {
                    int end = json.IndexOf("]", idx);
                    if (end > idx)
                    {
                        string arr = json.Substring(idx + 10, end - idx - 10);
                        string[] items = arr.Split(new[] { "},{" }, StringSplitOptions.RemoveEmptyEntries);
                        if (items.Length > 0)
                        {
                            Pieces.Clear();
                            foreach (string raw in items)
                            {
                                int s = (int)ExtractNum(raw, "\"s\":", 0);
                                int f = (int)ExtractNum(raw, "\"f\":", 0);
                                float inten = ExtractNum(raw, "\"i\":", 0);
                                float lift = ExtractNum(raw, "\"l\":", 0);
                                float seat = ExtractNum(raw, "\"seat\":", inten > 0.4f ? 1f : 0f);
                                int sh = (int)ExtractNum(raw, "\"shape\":", 1);
                                int mat = (int)ExtractNum(raw, "\"mat\":", 0);
                                float r = ExtractNum(raw, "\"r\":", 0.14f);
                                float g = ExtractNum(raw, "\"g\":", 0.13f);
                                float b = ExtractNum(raw, "\"b\":", 0.12f);
                                float sr = ExtractNum(raw, "\"sr\":", r);
                                float sg = ExtractNum(raw, "\"sg\":", g);
                                float sb = ExtractNum(raw, "\"sb\":", b);
                                float axis = ExtractNum(raw, "\"axis\":", 0f);
                                string lbl = ExtractStr(raw, "\"label\":\"");
                                string sub = ExtractStr(raw, "\"sub\":\"");

                                if (s >= 0 && s < MaxStrings && f >= 0 && f <= FretCount)
                                {
                                    PieceState ps = MakePiece(s, f, sh, r, g, b, mat, inten, lift, false, 0);
                                    ps.SecR = sr; ps.SecG = sg; ps.SecB = sb; ps.SplitAxis = axis;
                                    ps.SeatAmt = seat; ps.TargetSeat = seat;
                                    if (!string.IsNullOrEmpty(lbl)) ps.CustomLabel = lbl;
                                    if (!string.IsNullOrEmpty(sub)) ps.CustomSubLabel = sub;
                                    Pieces.Add(ps);
                                    if (inten > 0.4f) PluckString(s, f, Math.Min(1.0f, inten), r, g, b, 1.0f, false);
                                }
                            }
                            SceneDirty = true;
                        }
                    }
                }
            }
        }

        private static float ExtractNum(string src, string key, float def)
        {
            int i = src.IndexOf(key);
            if (i < 0) return def;
            i += key.Length;
            int j = i;
            while (j < src.Length && (char.IsDigit(src[j]) || src[j] == '.' || src[j] == '-')) j++;
            float v;
            return float.TryParse(src.Substring(i, j - i), NumberStyles.Float, CultureInfo.InvariantCulture, out v) ? v : def;
        }

        private static string ExtractStr(string src, string key)
        {
            int i = src.IndexOf(key);
            if (i < 0) return null;
            i += key.Length;
            int j = src.IndexOf('"', i);
            return j > i ? src.Substring(i, j - i) : null;
        }

        public void Stop()
        {
            _running = false;
            ShutdownRequested = true;
            try { _captureWake.Set(); } catch { }
            try { if (_http != null) _http.Stop(); } catch { }
        }
    }
}
