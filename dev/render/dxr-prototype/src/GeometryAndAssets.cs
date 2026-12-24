using System;
using System.Collections.Generic;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Drawing.Text;
using System.IO;
using System.IO.Compression;
using System.Runtime.InteropServices;

namespace IntervalDXR
{
    public struct MeshData
    {
        public float[] Vertices; // pos.xyz, norm.xyz (6 floats per vertex)
        public uint[] Indices;
    }

    public struct TriadEdge
    {
        public int StrA, FretA, StrB, FretB;
        public int Inversion; // 0 = root (vermilion solid), 1 = 1st inv (cobalt 8/5 dash), 2 = 2nd inv (graphite 8/5/1/5 dash-dot)
        public float OffsetSign; // -1, 0, +1 parallel offset for shared triad edges (INK_CANON.md!)
        public int Notches; // 0, 1, 2 perpendicular cross-ticks (triads-light.png!)
    }

    public struct OctaveArch
    {
        public int StrA, FretA, StrB, FretB;
        public float CurveHeight; // >0 bows downward, <0 bows upward
    }

    public struct VoiceArrow
    {
        public int StrA, FretA, StrB, FretB;
        public int Style; // 0 = solid voice-leading arrow, 1 = dashed forecast ring at target B
        public int ColorKind; // 0 = graphite, 1 = vermilion, 2 = cobalt
    }

    public struct CalliperOverlay
    {
        public bool Active;
        public int StrA, FretA, StrB, FretB;
        public string ShortLabel;
        public string FullReadout;
        public float BowSign; // -1 = bow upward, +1 = bow downward
    }

    public class DiagramOverlays
    {
        public readonly List<TriadEdge> TriadEdges = new List<TriadEdge>();
        public readonly List<OctaveArch> OctaveArches = new List<OctaveArch>();
        public readonly List<VoiceArrow> VoiceArrows = new List<VoiceArrow>();
        public CalliperOverlay Calliper;
        public bool ShowRoleKey;
    }

    public struct SheetInkOutput
    {
        public byte[] InkRGBA;       // RGB = ink colour, A = ink coverage
        public byte[] ReserveA;
        public byte[] LuminousRGBA;  // RGB = luminous dye colour (linear-ready sRGB), A = bit-encoded (0=none, 1..4=Jam card 0..3 luminous ink, 255=paper-reserve string knockout)
        public float[] FretXs;
        public float[] StringYs;
        public float NeckLeft, NeckRight, NeckTop, NeckBot, M3Y, JamStripBotY;
    }

    public static class GeometryAndAssets
    {
        // =====================================================================
        // 1. Studio HDR Probe Loader (optics/crown.bin)
        // =====================================================================
        public static float[] LoadCrownProbe(out int width, out int height)
        {
            width = 1024;
            height = 512;
            string probePath = FindAssetPath(Path.Combine("optics", "crown.bin"));
            byte[] rgbe = new byte[width * height * 4];
            if (probePath != null)
            {
                using (FileStream fs = File.OpenRead(probePath))
                using (GZipStream gz = new GZipStream(fs, CompressionMode.Decompress))
                {
                    int off = 0;
                    while (off < rgbe.Length)
                    {
                        int n = gz.Read(rgbe, off, rgbe.Length - off);
                        if (n <= 0) break;
                        off += n;
                    }
                }
            }
            float[] hdr = new float[width * height * 4];
            for (int i = 0; i < width * height; i++)
            {
                int b = i * 4;
                int e = rgbe[b + 3];
                if (e == 0)
                {
                    hdr[b + 0] = 0.02f; hdr[b + 1] = 0.02f; hdr[b + 2] = 0.025f; hdr[b + 3] = 1f;
                }
                else
                {
                    float scale = (float)Math.Pow(2.0, e - 136);
                    hdr[b + 0] = rgbe[b + 0] * scale;
                    hdr[b + 1] = rgbe[b + 1] * scale;
                    hdr[b + 2] = rgbe[b + 2] * scale;
                    hdr[b + 3] = 1f;
                }
            }
            return hdr;
        }

        // =====================================================================
        // 1b. Opal Cotton-Rag Paper Fibre Texture (optics/fibre.bin, 512x256 RGBA8)
        //     & Snell-Refracted Porcelain Foot Caustic Atlas (optics/lens.bin, 640x1920 RGBA8)
        // =====================================================================
        private static byte[] LoadGzippedRaw(string relPath, int expectedBytes)
        {
            string fullPath = FindAssetPath(relPath);
            if (fullPath == null) return null;
            byte[] raw = new byte[expectedBytes];
            using (FileStream fs = File.OpenRead(fullPath))
            using (GZipStream gz = new GZipStream(fs, CompressionMode.Decompress))
            {
                int off = 0;
                while (off < raw.Length)
                {
                    int n = gz.Read(raw, off, raw.Length - off);
                    if (n <= 0) break;
                    off += n;
                }
            }
            return raw;
        }

        public static byte[] LoadFibreTexture(out int width, out int height)
        {
            width = 512;
            height = 256;
            byte[] raw = LoadGzippedRaw(Path.Combine("optics", "fibre.bin"), width * height * 4);
            if (raw != null) return raw;
            raw = new byte[width * height * 4];
            for (int i = 0; i < width * height; i++)
            {
                raw[i * 4 + 0] = 173; raw[i * 4 + 1] = 171; raw[i * 4 + 2] = 170; raw[i * 4 + 3] = 239;
            }
            return raw;
        }

        public static byte[] LoadLensCausticsTexture(out int width, out int height)
        {
            width = 640;
            height = 1920;
            byte[] raw = LoadGzippedRaw(Path.Combine("optics", "lens.bin"), width * height * 4);
            if (raw != null) return raw;
            return new byte[width * height * 4];
        }

        public static string FindAssetPath(string relPath)
        {
            string dir = AppDomain.CurrentDomain.BaseDirectory;
            for (int i = 0; i < 8 && !string.IsNullOrEmpty(dir); i++)
            {
                string cand = Path.Combine(dir, relPath);
                if (File.Exists(cand)) return cand;
                DirectoryInfo parent = Directory.GetParent(dir);
                dir = parent != null ? parent.FullName : null;
            }
            if (File.Exists(relPath)) return relPath;
            return null;
        }

        // =====================================================================
        // 2. Exact Opal Porcelain SDF & Watertight 3D Meshes
        //    shapeKind: 0 = rounded square, 1 = circle, 2 = diamond, 3 = hexagon
        // =====================================================================
        private static float Smoothstep(float e0, float e1, float x)
        {
            float t = Math.Max(0f, Math.Min(1f, (x - e0) / (e1 - e0)));
            return t * t * (3f - 2f * t);
        }

        public static float ClayEdge(float px, float py, int shapeKind)
        {
            if (shapeKind == 1) return (float)Math.Sqrt(px * px + py * py) - 1f;
            float ax = Math.Abs(px), ay = Math.Abs(py);
            if (shapeKind == 3)
            {
                const float rHex = 0.305f;
                const float apothem = 0.902f;
                ax *= 0.911f;
                float dotSide = -0.8660254f * ax + 0.5f * ay;
                if (dotSide < 0f)
                {
                    ax -= 2f * dotSide * (-0.8660254f);
                    ay -= 2f * dotSide * 0.5f;
                }
                float h = apothem - rHex;
                float cx = Math.Max(-0.57735027f * h, Math.Min(0.57735027f * h, ax));
                float dx = ax - cx, dy = ay - h;
                return (float)Math.Sqrt(dx * dx + dy * dy) * (dy >= 0f ? 1f : -1f) - rHex;
            }
            bool root = (shapeKind == 2);
            float outer = 0.918f;
            float r = 0.477f;
            if (root)
            {
                outer = 0.875f;
                r = 0.376f;
                float tip = 1.41421356f * (outer - r) + r;
                float vx = px * tip / 1.115f;
                float vy = py * tip;
                ax = Math.Abs((vx + vy) * 0.70710678f);
                ay = Math.Abs((vx - vy) * 0.70710678f);
            }
            float bx = ax - (outer - r);
            float by = ay - (outer - r);
            float mx = Math.Max(bx, 0f), my = Math.Max(by, 0f);
            float sd = (float)Math.Sqrt(mx * mx + my * my) + Math.Min(Math.Max(bx, by), 0f) - r;
            if (!root)
            {
                float circ = (float)Math.Sqrt(px * px + py * py) - outer;
                sd = sd * 0.76f + circ * 0.24f;
            }
            return sd;
        }

        public static float PorcelainObjectSDF(float px, float py, float pz, int shapeKind)
        {
            float edge = ClayEdge(px, py, shapeKind);
            float roll = Smoothstep(-0.437f, 0.0f, edge);
            float toe = 1.0f - Smoothstep(0.015f, 0.092f, pz);
            float crown = 0.389f + 0.070f * (1.0f - (px * px + py * py)) - 0.044f * roll * roll;
            float r = 0.069f + (0.137f - 0.069f) * Smoothstep(0.08f, 0.21f, pz);
            float dx = edge + 0.024f * toe;
            float dy = Math.Max(pz - crown, -pz);
            float ox = Math.Max(dx, 0f), oy = Math.Max(dy, 0f);
            return (float)Math.Sqrt(ox * ox + oy * oy) + Math.Min(Math.Max(dx, dy), 0f) - r;
        }

        private static void ComputeNormal(float px, float py, float pz, int shapeKind, out float nx, out float ny, out float nz)
        {
            const float h = 0.002f;
            float gx = PorcelainObjectSDF(px + h, py, pz, shapeKind) - PorcelainObjectSDF(px - h, py, pz, shapeKind);
            float gy = PorcelainObjectSDF(px, py + h, pz, shapeKind) - PorcelainObjectSDF(px, py - h, pz, shapeKind);
            float gz = PorcelainObjectSDF(px, py, pz + h, shapeKind) - PorcelainObjectSDF(px, py, pz - h, shapeKind);
            float len = (float)Math.Sqrt(gx * gx + gy * gy + gz * gz);
            if (len < 1e-6f) { nx = 0; ny = 0; nz = 1; return; }
            nx = gx / len; ny = gy / len; nz = gz / len;
        }

        public static MeshData BuildPorcelainMesh(int shapeKind, int angularSegs, int radialSegs)
        {
            const float cx = 0f, cy = 0f, cz = 0.20f;
            List<float> verts = new List<float>();
            List<uint> indices = new List<uint>();

            float topZ = 0.459f;
            for (int it = 0; it < 16; it++) topZ -= PorcelainObjectSDF(0f, 0f, topZ, shapeKind);
            verts.Add(0f); verts.Add(0f); verts.Add(topZ);
            verts.Add(0f); verts.Add(0f); verts.Add(1f);

            float[] phis = new float[radialSegs - 1];
            for (int r = 1; r < radialSegs; r++)
            {
                float t = (float)r / radialSegs;
                float s = t - 0.10f * (float)Math.Sin(2.0 * Math.PI * t);
                phis[r - 1] = s * (float)Math.PI;
            }

            for (int r = 0; r < phis.Length; r++)
            {
                float phi = phis[r];
                float sp = (float)Math.Sin(phi), cp = (float)Math.Cos(phi);
                for (int a = 0; a < angularSegs; a++)
                {
                    float theta = (float)(2.0 * Math.PI * a / angularSegs);
                    float dx = (float)Math.Cos(theta) * sp;
                    float dy = (float)Math.Sin(theta) * sp;
                    float dz = cp;

                    float dist = 0.15f;
                    for (int step = 0; step < 32; step++)
                    {
                        float sd = PorcelainObjectSDF(cx + dx * dist, cy + dy * dist, cz + dz * dist, shapeKind);
                        dist -= sd * 0.9f;
                        if (Math.Abs(sd) < 1e-5f) break;
                    }
                    float px = cx + dx * dist;
                    float py = cy + dy * dist;
                    float pz = Math.Max(-0.02f, cz + dz * dist);
                    // Conservative bounding hull strictly enclosing exact analytical porcelainGeomSDF (1.04x XY/Z padding)
                    px *= 1.04f;
                    py *= 1.04f;
                    pz = Math.Max(-0.02f, 0.22f + (pz - 0.22f) * 1.05f);
                    float nx, ny, nz;
                    ComputeNormal(px, py, pz, shapeKind, out nx, out ny, out nz);
                    verts.Add(px); verts.Add(py); verts.Add(pz);
                    verts.Add(nx); verts.Add(ny); verts.Add(nz);
                }
            }

            uint botIdx = (uint)(verts.Count / 6);
            float botZ = -0.02f;
            verts.Add(0f); verts.Add(0f); verts.Add(botZ);
            verts.Add(0f); verts.Add(0f); verts.Add(-1f);

            for (int a = 0; a < angularSegs; a++)
            {
                uint n = (uint)((a + 1) % angularSegs);
                indices.Add(0);
                indices.Add(1 + (uint)a);
                indices.Add(1 + n);
            }
            for (int r = 0; r < phis.Length - 1; r++)
            {
                uint row0 = (uint)(1 + r * angularSegs);
                uint row1 = (uint)(1 + (r + 1) * angularSegs);
                for (int a = 0; a < angularSegs; a++)
                {
                    uint an = (uint)((a + 1) % angularSegs);
                    uint v00 = row0 + (uint)a, v01 = row0 + an;
                    uint v10 = row1 + (uint)a, v11 = row1 + an;
                    indices.Add(v00); indices.Add(v10); indices.Add(v11);
                    indices.Add(v00); indices.Add(v11); indices.Add(v01);
                }
            }
            uint lastRow = (uint)(1 + (phis.Length - 1) * angularSegs);
            for (int a = 0; a < angularSegs; a++)
            {
                uint an = (uint)((a + 1) % angularSegs);
                indices.Add(botIdx);
                indices.Add(lastRow + an);
                indices.Add(lastRow + (uint)a);
            }

            return new MeshData { Vertices = verts.ToArray(), Indices = indices.ToArray() };
        }

        // =====================================================================
        // 3. Supersampled Editorial Glyph SDF Atlas (2048x2048, Interval Sans + UDF Accidentals)
        // =====================================================================
        private static readonly List<PrivateFontCollection> _fontCollections = new List<PrivateFontCollection>();
        private static readonly List<IntPtr> _fontMemPtrs = new List<IntPtr>();
        private static FontFamily _intervalSansFamily;
        private static FontFamily _glyphSansFamily;
        private static FontFamily _udfAccFamily;
        private static FontFamily _sheetPrintFamily;
        private static bool _fontsLoaded;

        private static uint ReadBE32(byte[] buf, int off)
        {
            return ((uint)buf[off] << 24) | ((uint)buf[off + 1] << 16) | ((uint)buf[off + 2] << 8) | buf[off + 3];
        }

        private static ushort ReadBE16(byte[] buf, int off)
        {
            return (ushort)((buf[off] << 8) | buf[off + 1]);
        }

        private static void WriteBE32(byte[] buf, int off, uint v)
        {
            buf[off + 0] = (byte)(v >> 24);
            buf[off + 1] = (byte)(v >> 16);
            buf[off + 2] = (byte)(v >> 8);
            buf[off + 3] = (byte)(v);
        }

        private static void WriteBE16(byte[] buf, int off, ushort v)
        {
            buf[off + 0] = (byte)(v >> 8);
            buf[off + 1] = (byte)(v);
        }

        private static bool LoadWoffFontFamily(string relPath, out FontFamily family)
        {
            family = null;
            try
            {
                string path = FindAssetPath(relPath);
                if (path == null) return false;
                byte[] woff = File.ReadAllBytes(path);
                if (woff.Length < 44) return false;
                if (ReadBE32(woff, 0) != 0x774F4646u) return false; // 'wOFF'
                uint flavor = ReadBE32(woff, 4);
                if (flavor != 0x00010000u) return false; // TrueType SFNT only

                ushort numTables = ReadBE16(woff, 12);
                if (numTables == 0 || woff.Length < 44 + numTables * 20) return false;

                ushort p2 = 1;
                ushort entrySel = 0;
                while ((ushort)(p2 * 2) <= numTables) { p2 = (ushort)(p2 * 2); entrySel++; }
                ushort searchRange = (ushort)(p2 * 16);
                ushort rangeShift = (ushort)(numTables * 16 - searchRange);

                int dirStart = 12;
                int dataPos = dirStart + numTables * 16;
                uint[] tTag = new uint[numTables];
                uint[] tCompLen = new uint[numTables];
                uint[] tOrigLen = new uint[numTables];
                uint[] tOrigSum = new uint[numTables];
                uint[] tWoffOff = new uint[numTables];
                uint[] tOutOff = new uint[numTables];

                for (int i = 0; i < numTables; i++)
                {
                    int rec = 44 + i * 20;
                    tTag[i] = ReadBE32(woff, rec + 0);
                    tWoffOff[i] = ReadBE32(woff, rec + 4);
                    tCompLen[i] = ReadBE32(woff, rec + 8);
                    tOrigLen[i] = ReadBE32(woff, rec + 12);
                    tOrigSum[i] = ReadBE32(woff, rec + 16);
                    tOutOff[i] = (uint)dataPos;
                    int padded = (int)((tOrigLen[i] + 3u) & ~3u);
                    dataPos += padded;
                }

                byte[] sfnt = new byte[dataPos];
                WriteBE32(sfnt, 0, flavor);
                WriteBE16(sfnt, 4, numTables);
                WriteBE16(sfnt, 6, searchRange);
                WriteBE16(sfnt, 8, entrySel);
                WriteBE16(sfnt, 10, rangeShift);

                for (int i = 0; i < numTables; i++)
                {
                    int drec = dirStart + i * 16;
                    WriteBE32(sfnt, drec + 0, tTag[i]);
                    WriteBE32(sfnt, drec + 4, tOrigSum[i]);
                    WriteBE32(sfnt, drec + 8, tOutOff[i]);
                    WriteBE32(sfnt, drec + 12, tOrigLen[i]);

                    int srcOff = (int)tWoffOff[i];
                    int compLen = (int)tCompLen[i];
                    int origLen = (int)tOrigLen[i];
                    int dstOff = (int)tOutOff[i];

                    if (compLen < origLen)
                    {
                        if (compLen <= 2) return false;
                        using (MemoryStream ms = new MemoryStream(woff, srcOff + 2, compLen - 2))
                        using (DeflateStream ds = new DeflateStream(ms, CompressionMode.Decompress))
                        {
                            int readTotal = 0;
                            while (readTotal < origLen)
                            {
                                int r = ds.Read(sfnt, dstOff + readTotal, origLen - readTotal);
                                if (r <= 0) break;
                                readTotal += r;
                            }
                        }
                    }
                    else
                    {
                        Buffer.BlockCopy(woff, srcOff, sfnt, dstOff, origLen);
                    }
                }

                IntPtr mem = Marshal.AllocCoTaskMem(sfnt.Length);
                Marshal.Copy(sfnt, 0, mem, sfnt.Length);
                PrivateFontCollection pfc = new PrivateFontCollection();
                pfc.AddMemoryFont(mem, sfnt.Length);
                if (pfc.Families.Length == 0)
                {
                    pfc.Dispose();
                    Marshal.FreeCoTaskMem(mem);
                    return false;
                }
                _fontMemPtrs.Add(mem);
                _fontCollections.Add(pfc);
                family = pfc.Families[pfc.Families.Length - 1];
                return true;
            }
            catch
            {
                return false;
            }
        }

        private static FontFamily ResolveGlyphDisplayFamily()
        {
            string[] prefs = { "Bahnschrift SemiBold", "Segoe UI Semibold", "Segoe UI Variable Text Semibold", "Segoe UI" };
            InstalledFontCollection ifc = new InstalledFontCollection();
            foreach (string name in prefs)
            {
                foreach (FontFamily ff in ifc.Families)
                {
                    if (string.Equals(ff.Name, name, StringComparison.OrdinalIgnoreCase))
                        return ff;
                }
            }
            return new FontFamily("Segoe UI");
        }

        private static FontFamily ResolveSystemDisplayFamily()
        {
            string[] prefs = { "Segoe UI Semibold", "Bahnschrift SemiBold", "Segoe UI" };
            InstalledFontCollection ifc = new InstalledFontCollection();
            foreach (string name in prefs)
            {
                foreach (FontFamily ff in ifc.Families)
                {
                    if (string.Equals(ff.Name, name, StringComparison.OrdinalIgnoreCase))
                        return ff;
                }
            }
            return new FontFamily("Segoe UI");
        }

        private static void EnsureEditorialFonts()
        {
            if (_fontsLoaded) return;
            _fontsLoaded = true;
            _glyphSansFamily = ResolveGlyphDisplayFamily();
            _sheetPrintFamily = ResolveSystemDisplayFamily();
            if (!LoadWoffFontFamily(Path.Combine("fonts", "interval-sans-normal-4d357f0851.woff"), out _intervalSansFamily))
                _intervalSansFamily = _sheetPrintFamily;
            if (!LoadWoffFontFamily(Path.Combine("dev", "src", "page", "fonts", "udf-accidentals-normal-77cf0d08ef.woff"), out _udfAccFamily))
                _udfAccFamily = _glyphSansFamily;
            Console.WriteLine(string.Format("Typography loaded: Glyph='{0}', Sheet='{1}', Accidentals='{2}'",
                _glyphSansFamily.Name, _sheetPrintFamily.Name, _udfAccFamily.Name));
        }

        private static Font CreateEditorialFont(float pxSize, bool bold, bool accidental)
        {
            EnsureEditorialFonts();
            if (accidental)
            {
                FontStyle ast = _udfAccFamily.IsStyleAvailable(FontStyle.Regular) ? FontStyle.Regular : FontStyle.Bold;
                return new Font(_udfAccFamily, pxSize, ast, GraphicsUnit.Pixel);
            }
            FontFamily fam = _sheetPrintFamily ?? _glyphSansFamily;
            FontStyle st = bold && fam.IsStyleAvailable(FontStyle.Bold) ? FontStyle.Bold : FontStyle.Regular;
            if (!fam.IsStyleAvailable(st)) st = FontStyle.Regular;
            return new Font(fam, pxSize, st, GraphicsUnit.Pixel);
        }

        private static void AddCharPath(GraphicsPath dst, FontFamily fam, FontStyle style, float emSize, string text, float x, float y)
        {
            using (StringFormat sf = new StringFormat(StringFormat.GenericTypographic))
            {
                sf.FormatFlags |= StringFormatFlags.MeasureTrailingSpaces | StringFormatFlags.NoClip;
                FontStyle useStyle = fam.IsStyleAvailable(style) ? style : FontStyle.Regular;
                dst.AddString(text, fam, (int)useStyle, emSize, new PointF(x, y), sf);
            }
        }

        private static void RenderAndCenterTwoPaths(Graphics g, Brush fillBr, GraphicsPath mainPath, float mainStrokeW, GraphicsPath accPath, float accStrokeW, int hiCell)
        {
            RectangleF bm = mainPath.GetBounds();
            bool hasAcc = (accPath != null && accPath.PointCount > 0);
            RectangleF b = hasAcc ? RectangleF.Union(bm, accPath.GetBounds()) : bm;
            if (b.Width <= 0.1f || b.Height <= 0.1f) return;

            float maxSpan = hiCell * 0.85f;
            float scale = Math.Min(1.0f, Math.Min(maxSpan / b.Width, maxSpan / b.Height));
            float cx = (b.Left + b.Right) * 0.5f;
            float cy = (b.Top + b.Bottom) * 0.5f;
            using (Matrix m = new Matrix())
            {
                m.Translate(hiCell * 0.5f, hiCell * 0.5f);
                if (scale < 0.999f) m.Scale(scale, scale);
                m.Translate(-cx, -cy);
                mainPath.Transform(m);
                if (hasAcc) accPath.Transform(m);
            }
            if (mainStrokeW > 0.5f)
            {
                using (Pen pm = new Pen(Color.White, mainStrokeW) { LineJoin = LineJoin.Round, StartCap = LineCap.Round, EndCap = LineCap.Round })
                    g.DrawPath(pm, mainPath);
            }
            g.FillPath(fillBr, mainPath);

            if (hasAcc)
            {
                if (accStrokeW > 0.5f)
                {
                    using (Pen pa = new Pen(Color.White, accStrokeW) { LineJoin = LineJoin.Round, StartCap = LineCap.Round, EndCap = LineCap.Round })
                        g.DrawPath(pa, accPath);
                }
                g.FillPath(fillBr, accPath);
            }
        }
        public static readonly string[] GlyphNames = new string[]
        {
            "C", "C\u266f", "D\u266d", "D", "D\u266f", "E\u266d", "E", "F",
            "F\u266f", "G\u266d", "G", "G\u266f", "A\u266d", "A", "A\u266f", "B\u266d",
            "B", "R", "1", "2", "3", "4", "5", "6",
            "7", "\u266d2", "\u266d3", "\u266f4", "\u266d5", "\u266d6", "\u266d7", "9",
            "11", "13", "M3", "m3", "P5", "P4", "", "x",
            "o", "0", "T", "E\u266f", "B\u266f", "C\u266d", "F\u266d", "\u266f1",
            "\u266f2", "\u266f5", "\u266f6", "\u266d4", "\u266d9", "\u266f9", "\u266f11", "\u266d13"
        };

        public static float[] BuildGlyphSDFAtlas(out int atlasSize, out Dictionary<string, int> lookup)
        {
            EnsureEditorialFonts();
            atlasSize = 2048;
            int cols = 8;
            int cell = atlasSize / cols; // 256 px per glyph cell (4x texel density!)
            int ss = 2; // 2x supersampling -> 512 px cell raster before EDT
            int hiCell = cell * ss;

            lookup = new Dictionary<string, int>();
            float[] atlas = new float[atlasSize * atlasSize];
            for (int i = 0; i < atlas.Length; i++) atlas[i] = -32.0f;

            bool accCustom = (_udfAccFamily != null && _udfAccFamily.Name.IndexOf("UDF", StringComparison.OrdinalIgnoreCase) >= 0);
            FontFamily glyphFam = _glyphSansFamily ?? ResolveGlyphDisplayFamily();
            FontStyle baseStyle = glyphFam.IsStyleAvailable(FontStyle.Bold) ? FontStyle.Bold : FontStyle.Regular;

            for (int gi = 0; gi < GlyphNames.Length; gi++)
            {
                string txt = GlyphNames[gi];
                lookup[txt] = gi;
                int gx = gi % cols;
                int gy = gi / cols;
                if (txt.Length == 0) continue;

                using (Bitmap bmp = new Bitmap(hiCell, hiCell, PixelFormat.Format32bppArgb))
                using (Graphics g = Graphics.FromImage(bmp))
                using (Brush whiteBr = new SolidBrush(Color.White))
                {
                    g.Clear(Color.Black);
                    g.SmoothingMode = SmoothingMode.HighQuality;
                    g.PixelOffsetMode = PixelOffsetMode.HighQuality;

                    bool hasPrefixAcc = (txt.Length >= 2 && (txt[0] == '\u266d' || txt[0] == '\u266f'));
                    bool hasSuffixAcc = (txt.Length == 2 && (txt[1] == '\u266d' || txt[1] == '\u266f'));

                    using (GraphicsPath pMain = new GraphicsPath(FillMode.Winding))
                    using (GraphicsPath pAcc = new GraphicsPath(FillMode.Winding))
                    {
                        // Phase 3B bold optical-weight stems (~14% stroke-to-cap) while keeping counters cleanly open
                        float mainStroke = (txt.Length >= 2) ? 7.5f : 10.0f;
                        float accStroke = accCustom ? 10.5f : mainStroke;

                        if (hasPrefixAcc)
                        {
                            string acc = txt.Substring(0, 1);
                            string num = txt.Substring(1);
                            float numEm = num.Length >= 2 ? 324f : 382f;

                            AddCharPath(pAcc, _udfAccFamily, FontStyle.Regular, 296f, acc, 0f, 0f);
                            AddCharPath(pMain, glyphFam, baseStyle, numEm, num, 0f, 0f);
                            RectangleF ba = pAcc.GetBounds();
                            RectangleF bn = pMain.GetBounds();
                            float gap = (acc == "\u266f") ? 18f : 14f;
                            float accCy = (ba.Top + ba.Bottom) * 0.5f;
                            float numCy = (bn.Top + bn.Bottom) * 0.5f;
                            using (Matrix ma = new Matrix())
                            {
                                ma.Translate(0f, numCy - accCy - 6f);
                                pAcc.Transform(ma);
                            }
                            ba = pAcc.GetBounds();
                            using (Matrix mn = new Matrix())
                            {
                                mn.Translate((ba.Right - bn.Left) + gap, 0f);
                                pMain.Transform(mn);
                            }
                        }
                        else if (hasSuffixAcc)
                        {
                            string let = txt.Substring(0, 1);
                            string acc = txt.Substring(1, 1);

                            AddCharPath(pMain, glyphFam, baseStyle, 384f, let, 0f, 0f);
                            AddCharPath(pAcc, _udfAccFamily, FontStyle.Regular, 316f, acc, 0f, 0f);
                            RectangleF bl = pMain.GetBounds();
                            RectangleF ba = pAcc.GetBounds();
                            float gap = (acc == "\u266f") ? 14f : 10f;
                            float targetTop = bl.Top - 20f;
                            using (Matrix ma = new Matrix())
                            {
                                ma.Translate((bl.Right - ba.Left) + gap, targetTop - ba.Top);
                                pAcc.Transform(ma);
                            }
                        }
                        else
                        {
                            float em = (txt.Length >= 2) ? 332f : 422f;
                            AddCharPath(pMain, glyphFam, baseStyle, em, txt, 0f, 0f);
                        }

                        RenderAndCenterTwoPaths(g, whiteBr, pMain, mainStroke, pAcc, accStroke, hiCell);
                    }

                    bool[] inside = new bool[hiCell * hiCell];
                    BitmapData bd = bmp.LockBits(new Rectangle(0, 0, hiCell, hiCell), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
                    unsafe
                    {
                        byte* ptr = (byte*)bd.Scan0;
                        for (int y = 0; y < hiCell; y++)
                        {
                            byte* row = ptr + y * bd.Stride;
                            for (int x = 0; x < hiCell; x++)
                                inside[y * hiCell + x] = row[x * 4] >= 128;
                        }
                    }
                    bmp.UnlockBits(bd);

                    float[] distOut = ComputeEDT(inside, hiCell, hiCell, true);
                    float[] distIn = ComputeEDT(inside, hiCell, hiCell, false);
                    double normScale = 128.0 / (hiCell * ss * ss); // Keep canonical SDF scale invariant at 2048x2048!

                    for (int y = 0; y < cell; y++)
                    {
                        for (int x = 0; x < cell; x++)
                        {
                            double sum = 0;
                            for (int sy = 0; sy < ss; sy++)
                                for (int sx = 0; sx < ss; sx++)
                                {
                                    int idx = (y * ss + sy) * hiCell + (x * ss + sx);
                                    sum += inside[idx] ? distIn[idx] : -distOut[idx];
                                }
                            atlas[(gy * cell + y) * atlasSize + (gx * cell + x)] = (float)(sum * normScale);
                        }
                    }
                }
            }
            return atlas;
        }

        private static float[] ComputeEDT(bool[] mask, int w, int h, bool wantDistToTrue)
        {
            const float INF = 1e12f;
            float[] f = new float[w * h];
            for (int i = 0; i < w * h; i++) f[i] = (mask[i] == wantDistToTrue) ? 0f : INF;

            float[] tmp = new float[Math.Max(w, h)];
            int[] v = new int[Math.Max(w, h)];
            float[] z = new float[Math.Max(w, h) + 1];

            for (int x = 0; x < w; x++)
            {
                for (int y = 0; y < h; y++) tmp[y] = f[y * w + x];
                EDT1D(tmp, h, v, z);
                for (int y = 0; y < h; y++) f[y * w + x] = tmp[y];
            }
            for (int y = 0; y < h; y++)
            {
                int row = y * w;
                for (int x = 0; x < w; x++) tmp[x] = f[row + x];
                EDT1D(tmp, w, v, z);
                for (int x = 0; x < w; x++) f[row + x] = (float)Math.Sqrt(tmp[x]);
            }
            return f;
        }

        private static void EDT1D(float[] f, int n, int[] v, float[] z)
        {
            int k = 0;
            v[0] = 0;
            z[0] = float.NegativeInfinity;
            z[1] = float.PositiveInfinity;
            for (int q = 1; q < n; q++)
            {
                float s;
                while (true)
                {
                    float fq = f[q], fv = f[v[k]];
                    if (fq >= 1e11f && fv >= 1e11f) { s = float.PositiveInfinity; break; }
                    s = ((fq + q * q) - (fv + v[k] * v[k])) / (2f * (q - v[k]));
                    if (s > z[k]) break;
                    k--;
                    if (k < 0) { k = 0; v[0] = q; z[0] = float.NegativeInfinity; z[1] = float.PositiveInfinity; break; }
                }
                if (k >= 0 && v[k] != q) { k++; v[k] = q; z[k] = s; z[k + 1] = float.PositiveInfinity; }
            }
            float[] d = new float[n];
            k = 0;
            for (int q = 0; q < n; q++)
            {
                while (z[k + 1] < q) k++;
                float dx = q - v[k];
                d[q] = dx * dx + f[v[k]];
            }
            Array.Copy(d, f, n);
        }

        // =====================================================================
        // 4. 17 Dec Ink Canon Sheet + Paper-Reserve Knockouts + Luminous Jam Cards
        // =====================================================================
        public static SheetInkOutput RenderFretboardInkSheet(
            int texW, int texH,
            int fretCount,
            int stringCount,
            bool night,
            bool analyticalNeck,
            bool showJamCards,
            int activeJamCard,
            int hoverJamCard,
            bool showGripHull,
            bool leftHanded,
            string[] openStringNames,
            int m3PairIdx,
            int[] stringStartFrets,
            Color? boxAccent,
            string boxBadge,
            FretboardScene.PieceState[] activePieces,
            FretboardScene.PieceState[] quietMarks,
            DiagramOverlays overlays,
            int boxFretMin, int boxFretMax,
            float boardW, float boardH)
        {
            stringCount = Math.Max(1, Math.Min(8, stringCount));
            SheetInkOutput result = new SheetInkOutput();
            bool hasKey = (overlays != null && overlays.ShowRoleKey);
            bool hasTopCalliper = (overlays != null && overlays.Calliper.Active && overlays.Calliper.BowSign < 0f);
            bool hasBoxBadge = (!string.IsNullOrEmpty(boxBadge) && boxFretMin > 0 && boxFretMax <= fretCount);
            float gutterW = boardW * 0.082f;
            float outerPad = boardW * 0.022f;
            float leftPad = leftHanded ? outerPad : gutterW;
            float rightPad = leftHanded ? gutterW : outerPad;
            float jamStripBot = showJamCards ? boardH * 0.34f : 0f;
            float topPad = showJamCards ? (jamStripBot + boardH * 0.095f) : (boardH * (hasTopCalliper ? 0.165f : (hasBoxBadge ? 0.155f : 0.11f)));
            float botPad = boardH * (showJamCards ? 0.105f : (hasKey ? 0.215f : 0.14f));

            float neckLeft = leftPad;
            float neckRight = boardW - rightPad;
            float neckTop = topPad;
            float neckBot = boardH - botPad;
            float neckW = neckRight - neckLeft;
            float neckH = neckBot - neckTop;

            float[] fretXs = new float[fretCount + 1];
            double scaleDenom = 1.0 - Math.Pow(2.0, -fretCount / 17.5);
            for (int f = 0; f <= fretCount; f++)
            {
                double t = (1.0 - Math.Pow(2.0, -f / 17.5)) / scaleDenom;
                double tEq = (double)f / fretCount;
                double blend = 0.62 * t + 0.38 * tEq;
                fretXs[f] = leftHanded
                    ? (float)(neckRight - blend * neckW)
                    : (float)(neckLeft + blend * neckW);
            }
            float[] stringYs = new float[stringCount];
            for (int s = 0; s < stringCount; s++)
                stringYs[s] = stringCount > 1 ? (neckTop + neckH * (s / (float)(stringCount - 1))) : (neckTop + neckH * 0.5f);
            float strStepWorld = stringCount > 1 ? Math.Abs(stringYs[1] - stringYs[0]) : Math.Max(0.45f, neckH * 0.32f);

            result.FretXs = fretXs;
            result.StringYs = stringYs;
            result.NeckLeft = neckLeft;
            result.NeckRight = neckRight;
            result.NeckTop = neckTop;
            result.NeckBot = neckBot;
            result.M3Y = (m3PairIdx >= 0 && m3PairIdx < stringCount - 1) ? (stringYs[m3PairIdx] + stringYs[m3PairIdx + 1]) * 0.5f : -10.0f;
            result.JamStripBotY = jamStripBot;

            byte[] rgba = new byte[texW * texH * 4];
            byte[] lumRgba = new byte[texW * texH * 4];
            if (texW <= 64)
            {
                result.InkRGBA = rgba;
                result.LuminousRGBA = lumRgba;
                return result;
            }

            float sx = (float)texW / boardW;
            float sy = (float)texH / boardH;
            float uScale = (Math.Max(neckH, strStepWorld * 4.5f) * sy) / 290.0f;

            // 17 Dec Marker Colours + Phase 3B crisp archival contrast
            Color inkMain = night ? Color.FromArgb(250, 244, 238, 226) : Color.FromArgb(252, 26, 23, 20);
            Color inkSub = night ? Color.FromArgb(215, 212, 202, 186) : Color.FromArgb(232, 54, 48, 41);
            Color inkM3 = night ? Color.FromArgb(228, 144, 185, 252) : Color.FromArgb(235, 34, 74, 144);
            Color inkBox = night ? Color.FromArgb(170, 210, 198, 180) : Color.FromArgb(182, 82, 74, 64);
            Color vermilion = night ? Color.FromArgb(255, 255, 98, 69) : Color.FromArgb(255, 203, 38, 22);
            Color lapis = night ? Color.FromArgb(255, 118, 170, 252) : Color.FromArgb(255, 36, 79, 158);

            using (Bitmap bmp = new Bitmap(texW, texH, PixelFormat.Format32bppArgb))
            using (Bitmap lumBmp = new Bitmap(texW, texH, PixelFormat.Format32bppArgb))
            using (Graphics g = Graphics.FromImage(bmp))
            using (Graphics lg = Graphics.FromImage(lumBmp))
            {
                g.Clear(Color.Transparent);
                lg.Clear(Color.Transparent);
                g.SmoothingMode = SmoothingMode.HighQuality;
                g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;
                lg.SmoothingMode = SmoothingMode.HighQuality;
                lg.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

                // Separated paper gutter hairline (left for standard, right for left-handed)
                float gutterX = (leftHanded ? (fretXs[0] + gutterW * 0.50f) : (fretXs[0] - gutterW * 0.50f)) * sx;
                using (Pen gp = new Pen(Color.FromArgb(night ? 56 : 58, inkSub), 1.0f * uScale))
                    g.DrawLine(gp, gutterX, (neckTop - 0.35f) * sy, gutterX, (neckBot + 0.55f) * sy);

                // Position frame box (frets boxFretMin..boxFretMax + optional CAGED colour & top badge)
                if (boxFretMin > 0 && boxFretMax <= fretCount)
                {
                    float xA = (fretXs[boxFretMin - 1] + fretXs[boxFretMin]) * 0.5f;
                    float xB = (fretXs[boxFretMax - 1] + fretXs[boxFretMax]) * 0.5f;
                    float halfA = Math.Abs(fretXs[boxFretMin] - fretXs[boxFretMin - 1]) * 0.44f;
                    float halfB = Math.Abs(fretXs[boxFretMax] - fretXs[boxFretMax - 1]) * 0.44f;
                    float bx0 = Math.Min(xA, xB) - Math.Max(halfA, halfB);
                    float bx1 = Math.Max(xA, xB) + Math.Max(halfA, halfB);
                    float by0 = stringYs[0] - strStepWorld * 0.46f;
                    float by1 = stringYs[stringCount - 1] + strStepWorld * 0.46f;
                    Color bCol = boxAccent ?? inkBox;
                    using (Pen bp = new Pen(bCol, (boxAccent.HasValue ? 2.1f : 1.45f) * uScale))
                    using (GraphicsPath gp = RoundedRect(bx0 * sx, by0 * sy, (bx1 - bx0) * sx, (by1 - by0) * sy, 10f * uScale))
                        g.DrawPath(bp, gp);
                    using (Pen ul = new Pen(bCol, 1.35f * uScale))
                        g.DrawLine(ul, bx0 * sx, (neckBot + botPad * (hasKey ? 0.44f : 0.72f)) * sy, bx1 * sx, (neckBot + botPad * (hasKey ? 0.44f : 0.72f)) * sy);
                    if (!string.IsNullOrEmpty(boxBadge))
                    {
                        float bMidX = 0.5f * (bx0 + bx1) * sx;
                        float pillY = by0 * sy - 24f * uScale;
                        float pillW = 28f * uScale, pillH = 22f * uScale;
                        using (Pen rail = new Pen(Color.FromArgb(145, bCol), 1.6f * uScale))
                            g.DrawLine(rail, bx0 * sx, pillY + pillH * 0.5f, bx1 * sx, pillY + pillH * 0.5f);
                        using (Brush pb = new SolidBrush(boxAccent ?? inkMain))
                        using (GraphicsPath pill = RoundedRect(bMidX - pillW * 0.5f, pillY, pillW, pillH, 6f * uScale))
                            g.FillPath(pb, pill);
                        using (Font fBg = CreateEditorialFont(13.2f * uScale, true, false))
                        using (Brush bW = new SolidBrush(Color.FromArgb(255, 252, 249, 244)))
                        using (StringFormat sfB = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
                            g.DrawString(boxBadge, fBg, bW, new RectangleF(bMidX - pillW * 0.5f, pillY, pillW, pillH), sfB);
                    }
                }

                // Optional C-grip mathematically C1-tangent rounded convex hull loop
                if (showGripHull && fretCount >= 10 && stringCount >= 3)
                {
                    float cX = (fretXs[7] + fretXs[8]) * 0.5f * sx;
                    float eX = (fretXs[8] + fretXs[9]) * 0.5f * sx;
                    float y1 = stringYs[0] * sy;
                    float y2 = stringYs[1] * sy;
                    float y3 = stringYs[2] * sy;
                    float rH = 26f * uScale;

                    float[] vx = leftHanded ? new[] { cX, cX, eX } : new[] { cX, eX, cX };
                    float[] vy = leftHanded ? new[] { y1, y2, y3 } : new[] { y1, y3, y2 };
                    float[] ang = new float[3];
                    for (int i = 0; i < 3; i++)
                    {
                        int nxt = (i + 1) % 3;
                        float dx = vx[nxt] - vx[i], dy = vy[nxt] - vy[i];
                        float a = (float)(Math.Atan2(-dx, dy) * 180.0 / Math.PI);
                        if (a < 0f) a += 360f;
                        ang[i] = a;
                    }

                    using (Pen hp = new Pen(night ? Color.FromArgb(220, 238, 232, 220) : Color.FromArgb(215, 42, 38, 34), 1.95f * uScale))
                    using (GraphicsPath hull = new GraphicsPath())
                    {
                        for (int i = 0; i < 3; i++)
                        {
                            float startA = ang[(i + 2) % 3];
                            float endA = ang[i];
                            float sw = (endA - startA + 360f) % 360f;
                            hull.AddArc(vx[i] - rH, vy[i] - rH, rH * 2, rH * 2, startA, sw);
                        }
                        hull.CloseFigure();
                        g.DrawPath(hp, hull);
                    }
                    using (Font hf = CreateEditorialFont(13.2f * uScale, true, false))
                    using (Brush hb = new SolidBrush(inkMain))
                        g.DrawString("C grip", hf, hb, leftHanded ? (cX - rH * 2.1f) : (cX + rH * 0.78f), y1 - rH - 16f * uScale);
                }

                // Fallback non-analytical structural wires (only if analyticalNeck == false)
                if (!analyticalNeck)
                {
                    for (int f = 0; f <= fretCount; f++)
                    {
                        float x = fretXs[f] * sx;
                        float y0 = (stringYs[0] - strStepWorld * 0.44f) * sy;
                        float y1 = (stringYs[stringCount - 1] + strStepWorld * 0.44f) * sy;
                        using (Pen fp = new Pen(f == 0 ? inkMain : inkSub, (f == 0 ? 1.8f : 1.1f) * uScale))
                            g.DrawLine(fp, x, y0, x, y1);
                    }
                    for (int s = 0; s < stringCount; s++)
                    {
                        int sf = (stringStartFrets != null && s < stringStartFrets.Length) ? stringStartFrets[s] : 0;
                        float xStart = sf > 0 ? fretXs[Math.Min(sf, fretCount)] : (leftHanded ? neckRight + leftPad * 0.20f : fretXs[0] - leftPad * 0.20f);
                        float xEnd = leftHanded ? neckLeft : neckRight;
                        using (Pen sp = new Pen(inkMain, (1.0f + s * 0.28f) * uScale))
                            g.DrawLine(sp, xStart * sx, stringYs[s] * sy, xEnd * sx, stringYs[s] * sy);
                    }
                }

                // Gutter string numbers & open names, M3 badge, fret numbers + Phase 3B bold QuietMarks
                string[] fallbackNames = { "E", "B", "G", "D", "A", "E", "B", "F\u266f" };
                using (Font fLabel = CreateEditorialFont(14.0f * uScale, true, false))
                using (Font fSub = CreateEditorialFont(13.4f * uScale, false, false))
                using (Font fBold = CreateEditorialFont(12.2f * uScale, true, false))
                using (Font fQuiet = CreateEditorialFont(15.4f * uScale, true, false))
                using (Font fQuietSm = CreateEditorialFont(13.6f * uScale, true, false))
                using (Font fQuietAcc = CreateEditorialFont(12.2f * uScale, false, true))
                using (Brush bMain = new SolidBrush(inkMain))
                using (Brush bSub = new SolidBrush(inkSub))
                using (Brush bM3 = new SolidBrush(inkM3))
                using (StringFormat sfR = new StringFormat { Alignment = StringAlignment.Near, LineAlignment = StringAlignment.Center })
                using (StringFormat sfC = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
                {
                    for (int s = 0; s < stringCount; s++)
                    {
                        float y = stringYs[s] * sy;
                        string sName = (openStringNames != null && s < openStringNames.Length)
                            ? openStringNames[s]
                            : fallbackNames[Math.Min(s, fallbackNames.Length - 1)];
                        if (leftHanded)
                        {
                            float gxBase = fretXs[0] + gutterW * 0.56f;
                            DrawNoteLabelGDI(g, sName, fLabel, fQuietSm, fQuietAcc, bMain, new RectangleF(gxBase * sx - 4f, y - 13 * uScale, 36 * uScale, 26 * uScale), sfR);
                            g.DrawString((s + 1).ToString(), fSub, bSub, new RectangleF((gxBase + gutterW * 0.24f) * sx, y - 13 * uScale, 28 * uScale, 26 * uScale), sfR);
                        }
                        else
                        {
                            g.DrawString((s + 1).ToString(), fSub, bSub, new RectangleF(gutterW * 0.08f * sx, y - 13 * uScale, 28 * uScale, 26 * uScale), sfR);
                            DrawNoteLabelGDI(g, sName, fLabel, fQuietSm, fQuietAcc, bMain, new RectangleF(gutterW * 0.24f * sx - 4f, y - 13 * uScale, 36 * uScale, 26 * uScale), sfR);
                        }
                    }
                    if (result.M3Y > 0f)
                    {
                        float m3X = leftHanded ? (fretXs[0] + gutterW * 0.56f) : (gutterW * 0.07f);
                        g.DrawString("M3", fBold, bM3, new RectangleF(m3X * sx, result.M3Y * sy - 12 * uScale, 44 * uScale, 24 * uScale), sfR);
                    }

                    float fy = (neckBot + (hasKey ? botPad * 0.28f : botPad * 0.44f)) * sy;
                    for (int f = 0; f <= fretCount; f++)
                    {
                        float cx = (f == 0 ? (leftHanded ? (fretXs[0] + gutterW * 0.24f) : (fretXs[0] - gutterW * 0.24f)) : (fretXs[f - 1] + fretXs[f]) * 0.5f) * sx;
                        bool majorFret = (f == 3 || f == 5 || f == 7 || f == 9 || f == 12 || f == 15 || f == 17 || f == 19 || f == 21 || f == 24);
                        g.DrawString(f.ToString(), majorFret ? fLabel : fSub, f == 12 ? bMain : bSub, new RectangleF(cx - 24 * uScale, fy - 14 * uScale, 48 * uScale, 28 * uScale), sfC);
                    }

                    // Diagram Overlays: Triad Inversions, Octave Arches, Stage 2 k-pull Arrows, Calliper & Role Key
                    if (overlays != null)
                    {
                        DrawDiagramOverlays(g, lg, overlays, fretXs, stringYs, stringCount, fretCount, leftHanded, gutterW, sx, sy, uScale, night,
                            inkMain, inkSub, vermilion, lapis, activePieces, quietMarks, neckLeft, neckRight, neckBot, botPad, boardH);
                    }

                    // Printed concentric emphasis rings, Unison/Octave rings & home-in-key corner ticks
                    if (activePieces != null)
                    {
                        foreach (FretboardScene.PieceState ap in activePieces)
                        {
                            float cx = ap.X * sx;
                            float cy = ap.Y * sy;
                            float rPx = ap.Radius * sx;
                            if (ap.MatchKind == 1)
                            {
                                float r1 = rPx * 1.22f;
                                float r2 = rPx * 1.39f;
                                using (Pen rp1 = new Pen(inkMain, 1.65f * uScale))
                                using (Pen rp2 = new Pen(inkMain, 1.45f * uScale))
                                {
                                    DrawContourOutline(g, rp1, cx, cy, r1, ap.ShapeKind);
                                    DrawContourOutline(g, rp2, cx, cy, r2, ap.ShapeKind);
                                }
                            }
                            else if (ap.MatchKind == 2)
                            {
                                float r1 = rPx * 1.28f;
                                using (Pen rp = new Pen(inkSub, 1.65f * uScale))
                                {
                                    rp.DashPattern = new[] { 3.5f, 3.0f };
                                    DrawContourOutline(g, rp, cx, cy, r1, ap.ShapeKind);
                                }
                            }
                            else if (ap.HasOuterRing)
                            {
                                float ringR = rPx * 1.28f;
                                using (Pen rp = new Pen(inkMain, 1.65f * uScale))
                                    DrawContourOutline(g, rp, cx, cy, ringR, ap.ShapeKind);
                            }
                            if (ap.HasHomeBracket)
                            {
                                float ox = cx + rPx * 0.72f;
                                float oy = cy + rPx * 0.68f;
                                float arm = rPx * 0.34f;
                                using (Pen bp = new Pen(night ? Color.FromArgb(240, 118, 170, 252) : lapis, 1.95f * uScale))
                                {
                                    g.DrawLine(bp, ox + arm, oy - arm * 0.65f, ox + arm, oy + arm * 0.55f);
                                    g.DrawLine(bp, ox + arm, oy + arm * 0.55f, ox - arm * 0.45f, oy + arm * 0.55f);
                                }
                            }
                        }
                    }

                    // Quiet open scale rings printed flat on cotton paper WITH Opal solid ink contours + clean string knockout
                    if (quietMarks != null)
                    {
                        using (Brush reserveBr = new SolidBrush(Color.FromArgb(255, 0, 0, 0)))
                        using (Brush bQuietInk = new SolidBrush(night ? Color.FromArgb(252, 242, 236, 224) : Color.FromArgb(252, 34, 31, 28)))
                        {
                            foreach (FretboardScene.PieceState qm in quietMarks)
                            {
                                float cx = qm.X * sx;
                                float cy = qm.Y * sy;
                                float rPx = qm.Radius * sx * 0.96f;
                                if (qm.ShapeKind == 3)
                                {
                                    PointF[] hex = new PointF[6];
                                    PointF[] hexClear = new PointF[6];
                                    for (int k = 0; k < 6; k++)
                                    {
                                        double ang = Math.PI / 3.0 * k;
                                        hex[k] = new PointF(cx + rPx * (float)Math.Cos(ang), cy + rPx * (float)Math.Sin(ang));
                                        hexClear[k] = new PointF(cx + rPx * 0.96f * (float)Math.Cos(ang), cy + rPx * 0.96f * (float)Math.Sin(ang));
                                    }
                                    var prevComp = g.CompositingMode;
                                    g.CompositingMode = CompositingMode.SourceCopy;
                                    g.FillPolygon(Brushes.Transparent, hexClear);
                                    g.CompositingMode = prevComp;
                                    lg.FillPolygon(reserveBr, hex);
                                    using (Pen pHex = new Pen(night ? Color.FromArgb(245, 148, 192, 255) : lapis, 1.82f * uScale))
                                        g.DrawPolygon(pHex, hex);
                                    DrawNoteLabelGDI(g, qm.Label, fQuiet, fQuietSm, fQuietAcc, bQuietInk, new RectangleF(cx - rPx * 1.15f, cy - rPx, rPx * 2.3f, rPx * 2), sfC);
                                }
                                else
                                {
                                    var prevComp = g.CompositingMode;
                                    g.CompositingMode = CompositingMode.SourceCopy;
                                    g.FillEllipse(Brushes.Transparent, cx - rPx * 0.96f, cy - rPx * 0.96f, rPx * 1.92f, rPx * 1.92f);
                                    g.CompositingMode = prevComp;
                                    lg.FillEllipse(reserveBr, cx - rPx * 0.98f, cy - rPx * 0.98f, rPx * 1.96f, rPx * 1.96f);
                                    Color ringCol = qm.HasOuterRing ? inkMain : (night ? Color.FromArgb(242, 236, 227, 212) : Color.FromArgb(242, 42, 38, 34));
                                    using (Pen pRing = new Pen(ringCol, (qm.HasOuterRing ? 1.90f : 1.72f) * uScale))
                                        g.DrawEllipse(pRing, cx - rPx, cy - rPx, rPx * 2, rPx * 2);
                                    DrawNoteLabelGDI(g, qm.Label, fQuiet, fQuietSm, fQuietAcc, bQuietInk, new RectangleF(cx - rPx * 1.15f, cy - rPx, rPx * 2.3f, rPx * 2), sfC);
                                }
                            }
                        }
                    }
                }

                // Compact Jam Printed Chord Cards with 17 Dec Luminous Ink (Markers-Day.png / Markers-Night.png!)
                if (showJamCards)
                {
                    DrawJamChordCards(g, lg, texW, (int)(jamStripBot * sy), uScale, night, activeJamCard, hoverJamCard, inkMain, inkSub, vermilion, lapis);
                }

                CopyBitmapToRGBA(bmp, rgba, texW, texH);
                CopyBitmapToRGBA(lumBmp, lumRgba, texW, texH);
            }

            result.InkRGBA = rgba;
            result.LuminousRGBA = lumRgba;
            return result;
        }

        private static void DrawJamChordCards(
            Graphics g, Graphics lg,
            int texW, int stripH, float uScale,
            bool night, int activeCard, int hoverCard,
            Color inkMain, Color inkSub, Color vermilion, Color lapis)
        {
            // 4 cards matching Markers-Day/Night.png: C (I home), G (V tension), Am (vi home), F (IV away)
            string[] names = { "C", "G", "Am", "F" };
            string[] roles = { "I  home", "V  tension", "vi  home", "IV  away" };
            string[][] degs = {
                new[] { "", "R", "3", "5", "R", "3" },
                new[] { "R", "3", "5", "R", "3", "R" },
                new[] { "", "R", "5", "R", "\u266d3", "5" },
                new[] { "", "", "R", "3", "5", "R" }
            };
            // frets low->high (string 6..1): -1=mute, 0=open, 1..4=fret
            int[][] frets = {
                new[] { -1, 3, 2, 0, 1, 0 },
                new[] { 3, 2, 0, 0, 0, 3 },
                new[] { -1, 0, 2, 2, 1, 0 },
                new[] { -1, -1, 3, 2, 1, 1 }
            };
            string[][] fingers = {
                new[] { "", "3", "2", "", "1", "" },
                new[] { "2", "1", "", "", "", "3" },
                new[] { "", "", "2", "3", "1", "" },
                new[] { "", "", "3", "2", "1", "1" }
            };
            // role per string: 0=tone, 1=chord root (vermilion diamond), 2=key home (lapis square)
            int[][] markRole = {
                new[] { 0, 1, 0, 0, 1, 0 },
                new[] { 1, 0, 0, 1, 0, 1 },
                new[] { 0, 1, 0, 1, 2, 0 },
                new[] { 0, 0, 1, 0, 2, 1 }
            };

            float pad = 16f * uScale;
            float cardH = stripH - pad * 1.4f;
            float cardW = Math.Min(cardH * 0.88f, (texW - pad * 6f) / 7.2f);
            float startX = texW * 0.082f;
            float startY = pad * 0.55f;

            using (Font fTitle = CreateEditorialFont(19.0f * uScale, true, false))
            using (Font fRole = CreateEditorialFont(10.8f * uScale, false, false))
            using (Font fDeg = CreateEditorialFont(11.2f * uScale, true, false))
            using (Font fFin = CreateEditorialFont(11.2f * uScale, true, false))
            using (StringFormat sfC = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
            using (Brush bMain = new SolidBrush(inkMain))
            using (Brush bSub = new SolidBrush(inkSub))
            using (Brush bVerm = new SolidBrush(vermilion))
            using (Brush bLapis = new SolidBrush(lapis))
            using (Brush bDark = new SolidBrush(night ? Color.FromArgb(245, 224, 218, 206) : Color.FromArgb(245, 34, 31, 28)))
            using (Brush bDigitOnColor = new SolidBrush(Color.FromArgb(255, 250, 246, 238)))
            using (Brush bDigitOnDark = new SolidBrush(night ? Color.FromArgb(255, 28, 24, 20) : Color.FromArgb(255, 250, 246, 238)))
            {
                for (int c = 0; c < 4; c++)
                {
                    float cx0 = startX + c * (cardW + 14f * uScale);
                    float cy0 = startY;
                    bool isAct = (c == activeCard);
                    bool isHov = (c == hoverCard && !isAct);

                    // Card border & subtle tinted card frame
                    using (GraphicsPath rCard = RoundedRect(cx0, cy0, cardW, cardH, 9f * uScale))
                    using (Pen cp = new Pen(isAct ? inkMain : Color.FromArgb(isHov ? 215 : (night ? 125 : 155), inkSub), (isAct ? 2.15f : (isHov ? 1.65f : 1.25f)) * uScale))
                    {
                        g.DrawPath(cp, rCard);
                    }

                    // Card header: name + role + bar index
                    g.DrawString(names[c], fTitle, bMain, cx0 + 10f * uScale, cy0 + 6f * uScale);
                    g.DrawString(roles[c], fRole, bSub, cx0 + 11f * uScale, cy0 + 29f * uScale);
                    g.DrawString((c + 1).ToString(), fRole, bSub, cx0 + cardW - 18f * uScale, cy0 + 9f * uScale);

                    // Mini chord grid (6 strings x 4 frets)
                    float gx0 = cx0 + cardW * 0.16f;
                    float gx1 = cx0 + cardW * 0.84f;
                    float gy0 = cy0 + cardH * 0.36f;
                    float gy1 = cy0 + cardH * 0.80f;
                    float gw = gx1 - gx0, gh = gy1 - gy0;
                    float colStep = gw / 5f, rowStep = gh / 4f;

                    using (Pen pNut = new Pen(inkMain, 2.2f * uScale))
                        g.DrawLine(pNut, gx0, gy0, gx1, gy0);
                    using (Pen pGrid = new Pen(Color.FromArgb(night ? 165 : 190, inkSub), 1.0f * uScale))
                    {
                        for (int r = 1; r <= 4; r++) g.DrawLine(pGrid, gx0, gy0 + r * rowStep, gx1, gy0 + r * rowStep);
                        for (int s = 0; s < 6; s++) g.DrawLine(pGrid, gx0 + s * colStep, gy0, gx0 + s * colStep, gy1);
                    }

                    // Luminous card channel encoded in lumBmp alpha: (c + 1) * 40 (40, 80, 120, 160)
                    // Dark chord tones emit subtle warm amber on Night only (on Day they stay crisp charcoal while vermilion/lapis glow!)
                    int lumAlpha = (c + 1) * 40;
                    using (Brush lbVerm = new SolidBrush(Color.FromArgb(lumAlpha, vermilion.R, vermilion.G, vermilion.B)))
                    using (Brush lbLapis = new SolidBrush(Color.FromArgb(lumAlpha, lapis.R, lapis.G, lapis.B)))
                    using (Brush lbTone = new SolidBrush(Color.FromArgb(night ? lumAlpha : 0, 215, 195, 165)))
                    using (Brush lbClear = new SolidBrush(Color.FromArgb(0, 0, 0, 0)))
                    {
                        // Slim rounded Barre Connector Bar for same-finger adjacent fret stops (e.g. F chord index '1' on strings 2-1, chords-light.png!)
                        if (c == 3)
                        {
                            float bx0 = gx0 + 4f * colStep;
                            float bx1 = gx0 + 5f * colStep;
                            float by = gy0 + 0.5f * rowStep;
                            float br = colStep * 0.27f;
                            using (GraphicsPath bp = RoundedRect(bx0 - br, by - br, (bx1 - bx0) + br * 2f, br * 2f, br))
                            {
                                g.FillPath(bDark, bp);
                                lg.FillPath(lbTone, bp);
                            }
                        }

                        for (int s = 0; s < 6; s++)
                        {
                            float sxp = gx0 + s * colStep;
                            int fr = frets[c][s];
                            int mr = markRole[c][s];
                            float rDot = colStep * 0.37f;

                            // Degree below grid (clean engraved spacing for b3/#4 without Windows font glyph clipping!)
                            if (degs[c][s].Length > 0)
                            {
                                Brush db = mr == 1 ? bVerm : (mr == 2 ? bLapis : bSub);
                                string degStr = degs[c][s];
                                if (degStr.Length == 2 && (degStr[0] == '\u266d' || degStr[0] == '\u266f'))
                                {
                                    string asciiAcc = (degStr[0] == '\u266d') ? "b" : "#";
                                    using (Font fAcc = CreateEditorialFont(10.0f * uScale, true, false))
                                    {
                                        g.DrawString(asciiAcc, fAcc, db, new RectangleF(sxp - 13.0f * uScale, gy1 + 2.5f * uScale, 14f * uScale, 17f * uScale), sfC);
                                        g.DrawString(degStr.Substring(1, 1), fDeg, db, new RectangleF(sxp - 3.5f * uScale, gy1 + 3.0f * uScale, 16f * uScale, 17f * uScale), sfC);
                                    }
                                }
                                else
                                {
                                    g.DrawString(degStr, fDeg, db, new RectangleF(sxp - 18 * uScale, gy1 + 3f * uScale, 36 * uScale, 17 * uScale), sfC);
                                }
                            }

                            if (fr < 0)
                            {
                                // Muted X above nut
                                float my = gy0 - 11f * uScale, hs = 3.2f * uScale;
                                using (Pen xp = new Pen(inkSub, 1.3f * uScale))
                                {
                                    g.DrawLine(xp, sxp - hs, my - hs, sxp + hs, my + hs);
                                    g.DrawLine(xp, sxp + hs, my - hs, sxp - hs, my + hs);
                                }
                            }
                            else if (fr == 0)
                            {
                                // Open ring or open diamond above nut + luminous outline (only warm-emit plain circles on Night so Day black rings stay razor-crisp!)
                                float oy = gy0 - 11f * uScale, orad = 4.2f * uScale;
                                Pen op = new Pen(mr == 1 ? vermilion : inkMain, 1.45f * uScale);
                                int openLumA = (mr == 1 || night) ? lumAlpha : 0;
                                Pen lop = new Pen(Color.FromArgb(openLumA, mr == 1 ? vermilion.R : 240, mr == 1 ? vermilion.G : 225, mr == 1 ? vermilion.B : 195), 1.7f * uScale);
                                if (mr == 1)
                                {
                                    PointF[] d = { new PointF(sxp, oy - orad), new PointF(sxp + orad, oy), new PointF(sxp, oy + orad), new PointF(sxp - orad, oy) };
                                    g.DrawPolygon(op, d);
                                    lg.DrawPolygon(lop, d);
                                }
                                else
                                {
                                    g.DrawEllipse(op, sxp - orad, oy - orad, orad * 2, orad * 2);
                                    lg.DrawEllipse(lop, sxp - orad, oy - orad, orad * 2, orad * 2);
                                }
                                op.Dispose(); lop.Dispose();
                            }
                            else
                            {
                                float fy = gy0 + (fr - 0.5f) * rowStep;
                                Brush fillB = mr == 1 ? bVerm : (mr == 2 ? bLapis : bDark);
                                Brush lumB = mr == 1 ? lbVerm : (mr == 2 ? lbLapis : lbTone);
                                if (mr == 1) // Vermilion diamond
                                {
                                    float dr = rDot * 1.15f;
                                    PointF[] d = { new PointF(sxp, fy - dr), new PointF(sxp + dr, fy), new PointF(sxp, fy + dr), new PointF(sxp - dr, fy) };
                                    g.FillPolygon(fillB, d);
                                    lg.FillPolygon(lumB, d);
                                }
                                else if (mr == 2) // Lapis home square
                                {
                                    float sr = rDot * 0.94f;
                                    g.FillRectangle(fillB, sxp - sr, fy - sr, sr * 2, sr * 2);
                                    lg.FillRectangle(lumB, sxp - sr, fy - sr, sr * 2, sr * 2);
                                }
                                else // Dark/ivory circle
                                {
                                    g.FillEllipse(fillB, sxp - rDot, fy - rDot, rDot * 2, rDot * 2);
                                    lg.FillEllipse(lumB, sxp - rDot, fy - rDot, rDot * 2, rDot * 2);
                                }

                                // Finger digit (knocked out of luminous ink per dye.glsl / MARKERS.md!)
                                if (fingers[c][s].Length > 0)
                                {
                                    Brush digB = (mr == 0) ? bDigitOnDark : bDigitOnColor;
                                    g.DrawString(fingers[c][s], fFin, digB, new RectangleF(sxp - rDot, fy - rDot, rDot * 2, rDot * 2), sfC);
                                    // Erase luminous ink right over digit strokes so digits never bloom/wash out!
                                    CompositingMode prev = lg.CompositingMode;
                                    lg.CompositingMode = CompositingMode.SourceCopy;
                                    lg.DrawString(fingers[c][s], fFin, lbClear, new RectangleF(sxp - rDot, fy - rDot, rDot * 2, rDot * 2), sfC);
                                    lg.CompositingMode = prev;
                                }
                            }
                        }
                    }

                    // Bottom accent bar under card
                    Color accCol = (c == 0) ? vermilion : (c == 1 ? Color.FromArgb(220, 215, 160, 72) : (c == 2 ? Color.FromArgb(220, 120, 165, 240) : Color.FromArgb(220, 72, 165, 118)));
                    using (Pen ab = new Pen(accCol, 2.0f * uScale))
                        g.DrawLine(ab, cx0 + 10f * uScale, cy0 + cardH - 5f * uScale, cx0 + cardW - 10f * uScale, cy0 + cardH - 5f * uScale);
                }
            }
        }

        private static float SheetFretCenterX(float[] fretXs, int fret, int fretCount, bool leftHanded, float gutterW)
        {
            if (fret <= 0) return leftHanded ? (fretXs[0] + gutterW * 0.24f) : (fretXs[0] - gutterW * 0.24f);
            if (fret > fretCount) fret = fretCount;
            return (fretXs[fret - 1] + fretXs[fret]) * 0.5f;
        }

        private static void DrawContourOutline(Graphics g, Pen pen, float cx, float cy, float r, int shapeKind)
        {
            if (shapeKind == 2) // Diamond contour
            {
                PointF[] d = { new PointF(cx, cy - r * 1.08f), new PointF(cx + r * 1.12f, cy), new PointF(cx, cy + r * 1.08f), new PointF(cx - r * 1.12f, cy) };
                g.DrawPolygon(pen, d);
            }
            else if (shapeKind == 0) // Rounded square contour
            {
                using (GraphicsPath sq = RoundedRect(cx - r * 0.96f, cy - r * 0.96f, r * 1.92f, r * 1.92f, r * 0.42f))
                    g.DrawPath(pen, sq);
            }
            else if (shapeKind == 3) // Hexagon contour
            {
                PointF[] hex = new PointF[6];
                for (int k = 0; k < 6; k++)
                {
                    double ang = Math.PI / 3.0 * k;
                    hex[k] = new PointF(cx + r * 1.04f * (float)Math.Cos(ang), cy + r * 1.04f * (float)Math.Sin(ang));
                }
                g.DrawPolygon(pen, hex);
            }
            else
            {
                g.DrawEllipse(pen, cx - r, cy - r, r * 2f, r * 2f);
            }
        }

        private static void DrawNoteLabelGDI(
            Graphics g, string text, Font fMain, Font fSmall, Font fAcc, Brush br, RectangleF rect, StringFormat sf)
        {
            if (string.IsNullOrEmpty(text)) return;
            if (text.Length == 2 && (text[1] == '\u266f' || text[1] == '\u266d'))
            {
                float cx = (rect.Left + rect.Right) * 0.5f;
                float cy = (rect.Top + rect.Bottom) * 0.5f;
                float em = fSmall.Size;
                g.DrawString(text.Substring(0, 1), fSmall, br, new RectangleF(cx - em * 0.82f, rect.Top, em * 1.20f, rect.Height), sf);
                g.DrawString(text.Substring(1, 1), fAcc, br, new RectangleF(cx - em * 0.05f, cy - em * 0.62f, em * 0.95f, em * 1.10f), sf);
            }
            else if (text.Length == 2 && (text[0] == '\u266f' || text[0] == '\u266d'))
            {
                float cx = (rect.Left + rect.Right) * 0.5f;
                float cy = (rect.Top + rect.Bottom) * 0.5f;
                float em = fSmall.Size;
                g.DrawString(text.Substring(0, 1), fAcc, br, new RectangleF(cx - em * 0.90f, cy - em * 0.62f, em * 0.95f, em * 1.10f), sf);
                g.DrawString(text.Substring(1, 1), fSmall, br, new RectangleF(cx - em * 0.18f, rect.Top, em * 1.20f, rect.Height), sf);
            }
            else
            {
                g.DrawString(text, fMain, br, rect, sf);
            }
        }

        private static void DrawDiagramOverlays(
            Graphics g, Graphics lg, DiagramOverlays ov,
            float[] fretXs, float[] stringYs, int stringCount, int fretCount, bool leftHanded, float gutterW,
            float sx, float sy, float uScale, bool night,
            Color inkMain, Color inkSub, Color vermilion, Color lapis,
            FretboardScene.PieceState[] activePieces, FretboardScene.PieceState[] quietMarks,
            float neckLeft, float neckRight, float neckBot, float botPad, float boardH)
        {
            int maxS = Math.Max(0, stringCount - 1);
            // 1. Octave Arches (measure-light.png: graceful dashed quadratic arches connecting octaves)
            if (ov.OctaveArches.Count > 0)
            {
                using (Pen pArch = new Pen(Color.FromArgb(night ? 175 : 168, inkSub), 1.45f * uScale))
                {
                    pArch.DashPattern = new[] { 4.2f, 3.2f };
                    foreach (OctaveArch arch in ov.OctaveArches)
                    {
                        float x0 = SheetFretCenterX(fretXs, arch.FretA, fretCount, leftHanded, gutterW) * sx;
                        float y0 = stringYs[Math.Max(0, Math.Min(maxS, arch.StrA))] * sy;
                        float x1 = SheetFretCenterX(fretXs, arch.FretB, fretCount, leftHanded, gutterW) * sx;
                        float y1 = stringYs[Math.Max(0, Math.Min(maxS, arch.StrB))] * sy;
                        float mx = 0.5f * (x0 + x1);
                        float my = 0.5f * (y0 + y1) + arch.CurveHeight * uScale;
                        PointF c1 = new PointF(x0 + (mx - x0) * 0.667f, y0 + (my - y0) * 0.667f);
                        PointF c2 = new PointF(x1 + (mx - x1) * 0.667f, y1 + (my - y1) * 0.667f);
                        g.DrawBezier(pArch, new PointF(x0, y0), c1, c2, new PointF(x1, y1));
                    }
                }
            }

            // 2. Three-Note Triad Inversions with Parallel Offset Shared Edges & Cross-Notches
            if (ov.TriadEdges.Count > 0)
            {
                Color graphiteInv = night ? Color.FromArgb(228, 214, 206, 192) : Color.FromArgb(232, 48, 44, 40);
                foreach (TriadEdge te in ov.TriadEdges)
                {
                    float x0 = SheetFretCenterX(fretXs, te.FretA, fretCount, leftHanded, gutterW) * sx;
                    float y0 = stringYs[Math.Max(0, Math.Min(maxS, te.StrA))] * sy;
                    float x1 = SheetFretCenterX(fretXs, te.FretB, fretCount, leftHanded, gutterW) * sx;
                    float y1 = stringYs[Math.Max(0, Math.Min(maxS, te.StrB))] * sy;
                    float dx = x1 - x0, dy = y1 - y0;
                    float len = (float)Math.Sqrt(dx * dx + dy * dy);
                    if (len < 1f) continue;
                    float nx = -dy / len, ny = dx / len;
                    float off = te.OffsetSign * 3.1f * uScale;
                    float ax = x0 + nx * off, ay = y0 + ny * off;
                    float bx = x1 + nx * off, by = y1 + ny * off;

                    Color col = te.Inversion == 0 ? vermilion : (te.Inversion == 1 ? lapis : graphiteInv);
                    using (Pen tp = new Pen(col, (te.Inversion == 0 ? 2.15f : 2.0f) * uScale))
                    {
                        tp.StartCap = LineCap.Round;
                        tp.EndCap = LineCap.Round;
                        if (te.Inversion == 1) tp.DashPattern = new[] { 4.2f, 2.6f };
                        else if (te.Inversion == 2) tp.DashPattern = new[] { 4.2f, 2.4f, 1.0f, 2.4f };
                        g.DrawLine(tp, ax, ay, bx, by);
                    }

                    if (te.Notches > 0)
                    {
                        float ux = dx / len, uy = dy / len;
                        float tPos = 0.5f + te.OffsetSign * 0.14f;
                        float midX = ax + dx * tPos, midY = ay + dy * tPos;
                        float tickH = 3.2f * uScale;
                        using (Pen np = new Pen(col, 1.40f * uScale))
                        {
                            for (int k = 0; k < te.Notches; k++)
                            {
                                float shift = (k - (te.Notches - 1) * 0.5f) * 3.4f * uScale;
                                float cx = midX + ux * shift, cy = midY + uy * shift;
                                g.DrawLine(np, cx - nx * tickH, cy - ny * tickH, cx + nx * tickH, cy + ny * tickH);
                            }
                        }
                    }
                }
            }

            // 3. Voice-Leading Arrows, Stage 2 k-pull Anticipation Hairs (Style 0 solid half-step, Style 2 stippled whole-step) & Forecast Rings
            if (ov.VoiceArrows.Count > 0)
            {
                Color viridian = night ? Color.FromArgb(245, 72, 206, 152) : Color.FromArgb(245, 28, 128, 86);
                foreach (VoiceArrow va in ov.VoiceArrows)
                {
                    float x0 = SheetFretCenterX(fretXs, va.FretA, fretCount, leftHanded, gutterW) * sx;
                    float y0 = stringYs[Math.Max(0, Math.Min(maxS, va.StrA))] * sy;
                    float x1 = SheetFretCenterX(fretXs, va.FretB, fretCount, leftHanded, gutterW) * sx;
                    float y1 = stringYs[Math.Max(0, Math.Min(maxS, va.StrB))] * sy;
                    Color col = va.ColorKind == 1 ? vermilion : (va.ColorKind == 2 ? lapis : viridian);

                    if (va.Style == 1)
                    {
                        float rr = 20.5f * uScale;
                        using (Pen fp = new Pen(Color.FromArgb(225, col), 1.65f * uScale))
                        {
                            fp.DashPattern = new[] { 3.2f, 2.5f };
                            g.DrawEllipse(fp, x1 - rr, y1 - rr, rr * 2f, rr * 2f);
                        }
                        continue;
                    }

                    float dx = x1 - x0, dy = y1 - y0;
                    float len = (float)Math.Sqrt(dx * dx + dy * dy);
                    if (len < 4f) continue;
                    float ux = dx / len, uy = dy / len;
                    float nx = -uy, ny = ux;
                    float trim = 19.5f * uScale;
                    if (len <= trim * 2.1f) trim = len * 0.24f;
                    float sx0 = x0 + ux * trim, sy0 = y0 + uy * trim;
                    float sx1 = x1 - ux * trim, sy1 = y1 - uy * trim;
                    float bow = (va.Style == 2) ? Math.Min(16f * uScale, len * 0.13f) : Math.Min(19f * uScale, len * 0.16f);
                    float mx = 0.5f * (sx0 + sx1) + nx * bow;
                    float my = 0.5f * (sy0 + sy1) + ny * bow;
                    PointF c1 = new PointF(sx0 + (mx - sx0) * 0.667f, sy0 + (my - sy0) * 0.667f);
                    PointF c2 = new PointF(sx1 + (mx - sx1) * 0.667f, sy1 + (my - sy1) * 0.667f);

                    using (Pen ap = new Pen(col, (va.Style == 2 ? 1.75f : 1.95f) * uScale))
                    {
                        ap.StartCap = LineCap.Round;
                        ap.EndCap = LineCap.Round;
                        if (va.Style == 2) ap.DashPattern = new[] { 3.2f, 2.4f };
                        g.DrawBezier(ap, new PointF(sx0, sy0), c1, c2, new PointF(sx1, sy1));
                    }
                    // Crisp open-nib chevron arrowhead (always solid strokes!)
                    using (Pen ahp = new Pen(col, (va.Style == 2 ? 1.75f : 1.95f) * uScale))
                    {
                        ahp.StartCap = LineCap.Round;
                        ahp.EndCap = LineCap.Round;
                        float tx = sx1 - c2.X, ty = sy1 - c2.Y;
                        float tl = (float)Math.Sqrt(tx * tx + ty * ty);
                        if (tl > 0.1f)
                        {
                            tx /= tl; ty /= tl;
                            float px = -ty, py = tx;
                            float ah = 6.8f * uScale, aw = 4.6f * uScale;
                            g.DrawLine(ahp, sx1, sy1, sx1 - tx * ah + px * aw, sy1 - ty * ah + py * aw);
                            g.DrawLine(ahp, sx1, sy1, sx1 - tx * ah - px * aw, sy1 - ty * ah - py * aw);
                        }
                    }
                }
            }

            // 4. Authentic Interval Calliper
            if (ov.Calliper.Active)
            {
                CalliperOverlay cal = ov.Calliper;
                float x0 = SheetFretCenterX(fretXs, cal.FretA, fretCount, leftHanded, gutterW) * sx;
                float y0 = stringYs[Math.Max(0, Math.Min(maxS, cal.StrA))] * sy;
                float x1 = SheetFretCenterX(fretXs, cal.FretB, fretCount, leftHanded, gutterW) * sx;
                float y1 = stringYs[Math.Max(0, Math.Min(maxS, cal.StrB))] * sy;
                float dx = x1 - x0, dy = y1 - y0;
                float dist = (float)Math.Sqrt(dx * dx + dy * dy);
                if (dist > 8f)
                {
                    // Dotted diagonal projection line when span crosses both strings and frets (INK_CANON.md §3!)
                    if (cal.StrA != cal.StrB && cal.FretA != cal.FretB)
                    {
                        using (Pen pProj = new Pen(Color.FromArgb(night ? 155 : 148, inkSub), 1.25f * uScale))
                        {
                            pProj.DashPattern = new[] { 1.5f, 3.0f };
                            g.DrawLine(pProj, x0, y0, x1, y1);
                        }
                    }

                    float ux = dx / dist, uy = dy / dist;
                    // Outward perpendicular toward bow side (BowSign < 0 bows upward toward -Y!)
                    float nx = -uy, ny = ux;
                    if ((cal.BowSign < 0f && ny > 0f) || (cal.BowSign > 0f && ny < 0f)) { nx = -nx; ny = -ny; }
                    if (Math.Abs(ny) < 0.05f) { nx = 0f; ny = cal.BowSign < 0f ? -1f : 1f; }

                    float bowH = Math.Min(52f * uScale, Math.Max(26f * uScale, dist * 0.16f));
                    // Anchor/target attachment right outside piece contour along bow tangent!
                    float clearR = 17.5f * uScale;
                    float ax = x0 + (ux * 0.45f + nx * 0.89f) * clearR;
                    float ay = y0 + (uy * 0.45f + ny * 0.89f) * clearR;
                    float bx = x1 + (-ux * 0.45f + nx * 0.89f) * clearR;
                    float by = y1 + (-uy * 0.45f + ny * 0.89f) * clearR;
                    float ctrlX = 0.5f * (ax + bx) + nx * bowH * 1.45f;
                    float ctrlY = 0.5f * (ay + by) + ny * bowH * 1.45f;

                    // Quadratic Bezier point at t=0.5 (apex where interval label sits)
                    float apexX = 0.25f * ax + 0.5f * ctrlX + 0.25f * bx;
                    float apexY = 0.25f * ay + 0.5f * ctrlY + 0.25f * by;

                    // Split quadratic bow cleanly around label gap (t in [0, 0.5-gap] and [0.5+gap, 1])!
                    float gapT = Math.Min(0.20f, (19f * uScale) / Math.Max(dist, 40f));
                    DrawQuadArcRange(g, inkMain, 1.85f * uScale, ax, ay, ctrlX, ctrlY, bx, by, 0.0f, 0.5f - gapT);
                    DrawQuadArcRange(g, inkMain, 1.85f * uScale, ax, ay, ctrlX, ctrlY, bx, by, 0.5f + gapT, 1.0f);

                    // Single vermilion terminal stroke at anchor A
                    float tAx = ctrlX - ax, tAy = ctrlY - ay;
                    float tAl = Math.Max(1f, (float)Math.Sqrt(tAx * tAx + tAy * tAy));
                    tAx /= tAl; tAy /= tAl;
                    float pAx = -tAy, pAy = tAx;
                    float tickLen = 7.2f * uScale;
                    using (Pen pTermA = new Pen(vermilion, 2.25f * uScale))
                    {
                        pTermA.StartCap = LineCap.Round; pTermA.EndCap = LineCap.Round;
                        g.DrawLine(pTermA, ax - pAx * tickLen, ay - pAy * tickLen, ax + pAx * tickLen, ay + pAy * tickLen);
                    }

                    // Double parallel cobalt terminal strokes (||) at target B
                    float tBx = bx - ctrlX, tBy = by - ctrlY;
                    float tBl = Math.Max(1f, (float)Math.Sqrt(tBx * tBx + tBy * tBy));
                    tBx /= tBl; tBy /= tBl;
                    float pBx = -tBy, pBy = tBx;
                    float sep = 3.8f * uScale;
                    using (Pen pTermB = new Pen(lapis, 2.2f * uScale))
                    {
                        pTermB.StartCap = LineCap.Round; pTermB.EndCap = LineCap.Round;
                        g.DrawLine(pTermB, bx - pBx * tickLen, by - pBy * tickLen, bx + pBx * tickLen, by + pBy * tickLen);
                        float b2x = bx - tBx * sep, b2y = by - tBy * sep;
                        g.DrawLine(pTermB, b2x - pBx * tickLen, b2y - pBy * tickLen, b2x + pBx * tickLen, b2y + pBy * tickLen);
                    }

                    // Crisp Calliper interval label centered in the bow break + paper-reserve knockout!
                    string lbl = string.IsNullOrEmpty(cal.ShortLabel) ? "P5" : cal.ShortLabel;
                    using (Brush resBr = new SolidBrush(Color.FromArgb(255, 0, 0, 0)))
                        lg.FillEllipse(resBr, apexX - 18f * uScale, apexY - 11f * uScale, 36f * uScale, 22f * uScale);
                    using (Font fCal = CreateEditorialFont(13.8f * uScale, true, false))
                    using (Brush bCal = new SolidBrush(inkMain))
                    using (StringFormat sfC = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
                        g.DrawString(lbl, fCal, bCal, new RectangleF(apexX - 30f * uScale, apexY - 14f * uScale, 60f * uScale, 28f * uScale), sfC);
                }
            }

            // 5. Compact Printed Role Key / Legend Strip (MARKERS.md §The key: ONLY draws symbols actually present!)
            if (ov.ShowRoleKey)
            {
                bool hasRoot = false, hasHome = false, hasColour = false, hasTone = false;
                bool hasUnison = false, hasOctave = false, hasQuiet = (quietMarks != null && quietMarks.Length > 0);
                bool hasTriad = (ov.TriadEdges.Count > 0);
                if (activePieces != null)
                {
                    foreach (FretboardScene.PieceState p in activePieces)
                    {
                        if (p.ColorRole == 1) hasRoot = true;
                        else if (p.ColorRole == 2) hasHome = true;
                        else if (p.ColorRole == 5) hasColour = true;
                        else hasTone = true;
                        if (p.MatchKind == 1) hasUnison = true;
                        if (p.MatchKind == 2) hasOctave = true;
                    }
                }

                float ky = (neckBot + botPad * 0.72f) * sy;
                float kx = neckLeft * sx;
                float symR = 6.2f * uScale;
                float gap = 22f * uScale;
                Color viridian = night ? Color.FromArgb(255, 42, 170, 124) : Color.FromArgb(255, 27, 116, 83);
                Color toneFill = night ? Color.FromArgb(245, 224, 214, 196) : Color.FromArgb(245, 34, 31, 28);
                Color graphiteInv = night ? Color.FromArgb(228, 214, 206, 192) : Color.FromArgb(232, 48, 44, 40);

                // Subtle hairline rule above Role Key
                using (Pen hr = new Pen(Color.FromArgb(night ? 46 : 48, inkSub), 0.9f * uScale))
                    g.DrawLine(hr, neckLeft * sx, (neckBot + botPad * 0.50f) * sy, neckRight * sx, (neckBot + botPad * 0.50f) * sy);

                using (Font fKey = CreateEditorialFont(11.6f * uScale, false, false))
                using (Brush bTxt = new SolidBrush(night ? Color.FromArgb(232, 224, 214, 198) : inkSub))
                using (StringFormat sfL = new StringFormat { Alignment = StringAlignment.Near, LineAlignment = StringAlignment.Center })
                {
                    if (hasRoot)
                    {
                        PointF[] d = { new PointF(kx + symR, ky - symR), new PointF(kx + symR * 2.05f, ky), new PointF(kx + symR, ky + symR), new PointF(kx - symR * 0.05f, ky) };
                        using (Brush br = new SolidBrush(vermilion)) g.FillPolygon(br, d);
                        g.DrawString("Root", fKey, bTxt, new RectangleF(kx + symR * 2.6f, ky - 11f * uScale, 60f * uScale, 22f * uScale), sfL);
                        kx += 46f * uScale + gap;
                    }
                    if (hasHome)
                    {
                        using (Brush br = new SolidBrush(lapis))
                        using (GraphicsPath sq = RoundedRect(kx, ky - symR * 0.92f, symR * 1.84f, symR * 1.84f, symR * 0.4f))
                            g.FillPath(br, sq);
                        g.DrawString("Home", fKey, bTxt, new RectangleF(kx + symR * 2.5f, ky - 11f * uScale, 60f * uScale, 22f * uScale), sfL);
                        kx += 50f * uScale + gap;
                    }
                    if (hasColour)
                    {
                        PointF[] hx = new PointF[6];
                        for (int k = 0; k < 6; k++) hx[k] = new PointF(kx + symR + symR * (float)Math.Cos(Math.PI / 3.0 * k), ky + symR * (float)Math.Sin(Math.PI / 3.0 * k));
                        using (Brush br = new SolidBrush(viridian)) g.FillPolygon(br, hx);
                        g.DrawString("Colour", fKey, bTxt, new RectangleF(kx + symR * 2.6f, ky - 11f * uScale, 64f * uScale, 22f * uScale), sfL);
                        kx += 54f * uScale + gap;
                    }
                    if (hasTone)
                    {
                        using (Brush br = new SolidBrush(toneFill)) g.FillEllipse(br, kx, ky - symR * 0.92f, symR * 1.84f, symR * 1.84f);
                        g.DrawString("Triad", fKey, bTxt, new RectangleF(kx + symR * 2.5f, ky - 11f * uScale, 60f * uScale, 22f * uScale), sfL);
                        kx += 46f * uScale + gap;
                    }
                    if (hasQuiet)
                    {
                        using (Pen rp = new Pen(inkSub, 1.25f * uScale)) g.DrawEllipse(rp, kx, ky - symR * 0.88f, symR * 1.76f, symR * 1.76f);
                        g.DrawString("Scale", fKey, bTxt, new RectangleF(kx + symR * 2.5f, ky - 11f * uScale, 60f * uScale, 22f * uScale), sfL);
                        kx += 46f * uScale + gap;
                    }
                    if (hasUnison)
                    {
                        using (Pen p1 = new Pen(inkMain, 1.25f * uScale))
                        {
                            g.DrawEllipse(p1, kx + 1.5f * uScale, ky - symR * 0.65f, symR * 1.3f, symR * 1.3f);
                            g.DrawEllipse(p1, kx - 1.5f * uScale, ky - symR * 1.1f, symR * 2.2f, symR * 2.2f);
                        }
                        g.DrawString("Unison", fKey, bTxt, new RectangleF(kx + symR * 2.7f, ky - 11f * uScale, 68f * uScale, 22f * uScale), sfL);
                        kx += 56f * uScale + gap;
                    }
                    if (hasOctave)
                    {
                        using (Pen p1 = new Pen(inkSub, 1.35f * uScale))
                        {
                            p1.DashPattern = new[] { 2.4f, 2.0f };
                            g.DrawEllipse(p1, kx, ky - symR * 0.95f, symR * 1.9f, symR * 1.9f);
                        }
                        g.DrawString("Octave", fKey, bTxt, new RectangleF(kx + symR * 2.6f, ky - 11f * uScale, 68f * uScale, 22f * uScale), sfL);
                        kx += 56f * uScale + gap;
                    }
                    if (hasTriad)
                    {
                        float sw = 18f * uScale;
                        using (Pen pR = new Pen(vermilion, 2.0f * uScale)) g.DrawLine(pR, kx, ky, kx + sw, ky);
                        g.DrawString("Root pos", fKey, bTxt, new RectangleF(kx + sw + 5f * uScale, ky - 11f * uScale, 76f * uScale, 22f * uScale), sfL);
                        kx += sw + 56f * uScale + gap * 0.7f;

                        using (Pen p1 = new Pen(lapis, 1.95f * uScale)) { p1.DashPattern = new[] { 3.5f, 2.2f }; g.DrawLine(p1, kx, ky, kx + sw, ky); }
                        g.DrawString("1st inv", fKey, bTxt, new RectangleF(kx + sw + 5f * uScale, ky - 11f * uScale, 64f * uScale, 22f * uScale), sfL);
                        kx += sw + 46f * uScale + gap * 0.7f;

                        using (Pen p2 = new Pen(graphiteInv, 1.95f * uScale)) { p2.DashPattern = new[] { 3.5f, 2.0f, 1.0f, 2.0f }; g.DrawLine(p2, kx, ky, kx + sw, ky); }
                        g.DrawString("2nd inv", fKey, bTxt, new RectangleF(kx + sw + 5f * uScale, ky - 11f * uScale, 68f * uScale, 22f * uScale), sfL);
                    }
                }
            }
        }

        private static void DrawQuadArcRange(Graphics g, Color col, float width, float x0, float y0, float cx, float cy, float x1, float y1, float tStart, float tEnd)
        {
            if (tEnd <= tStart + 0.005f) return;
            const int segs = 16;
            PointF[] pts = new PointF[segs + 1];
            for (int i = 0; i <= segs; i++)
            {
                float t = tStart + (tEnd - tStart) * (i / (float)segs);
                float u = 1f - t;
                pts[i] = new PointF(u * u * x0 + 2f * u * t * cx + t * t * x1, u * u * y0 + 2f * u * t * cy + t * t * y1);
            }
            using (Pen p = new Pen(col, width))
            {
                p.StartCap = LineCap.Round;
                p.EndCap = LineCap.Round;
                g.DrawLines(p, pts);
            }
        }

        private static void CopyBitmapToRGBA(Bitmap bmp, byte[] dst, int w, int h)
        {
            BitmapData bd = bmp.LockBits(new Rectangle(0, 0, w, h), ImageLockMode.ReadOnly, PixelFormat.Format32bppArgb);
            unsafe
            {
                byte* ptr = (byte*)bd.Scan0;
                for (int y = 0; y < h; y++)
                {
                    byte* s = ptr + y * bd.Stride;
                    int row = y * w * 4;
                    for (int x = 0; x < w; x++)
                    {
                        dst[row + x * 4 + 0] = s[x * 4 + 2];
                        dst[row + x * 4 + 1] = s[x * 4 + 1];
                        dst[row + x * 4 + 2] = s[x * 4 + 0];
                        dst[row + x * 4 + 3] = s[x * 4 + 3];
                    }
                }
            }
            bmp.UnlockBits(bd);
        }

        public static SheetInkOutput RenderCircleOfFifthsSheet(
            int texW, int texH, bool night, int tonicStep, float boardW, float boardH,
            out float[] vertexWorldX, out float[] vertexWorldY)
        {
            // 12 outer Major keys around the Circle of Fifths starting from top (C = step 0, clockwise by fifths)
            string[] majorNames = { "C", "G", "D", "A", "E", "B", "F\u266f", "D\u266d", "A\u266d", "E\u266d", "B\u266d", "F" };
            string[] minorNames = { "Am", "Em", "Bm", "F\u266fm", "C\u266fm", "G\u266fm", "D\u266fm", "B\u266dm", "Fm", "Cm", "Gm", "Dm" };

            int kTonic = ((tonicStep % 12) + 12) % 12;
            int stepI = kTonic;
            int stepV = (kTonic + 1) % 12;
            int stepVi = kTonic; // inner minor track
            int stepIV = (kTonic + 11) % 12;

            float cxW = boardW * 0.44f;
            float cyW = boardH * 0.50f;
            float rOuterW = boardH * 0.42f;
            float rMidW = boardH * 0.305f;
            float rInnerW = boardH * 0.195f;
            float rStoneMajorW = boardH * 0.362f;
            float rStoneMinorW = boardH * 0.250f;

            Func<int, float, float, PointF> polarW = (int step, float r, float angOffset) =>
            {
                double ang = -Math.PI * 0.5 + step * (Math.PI / 6.0) + angOffset;
                return new PointF(cxW + r * (float)Math.Cos(ang), cyW + r * (float)Math.Sin(ang));
            };

            PointF pI = polarW(stepI, rStoneMajorW, 0f);
            PointF pV = polarW(stepV, rStoneMajorW, 0f);
            PointF pVi = polarW(stepVi, rStoneMinorW, 0f);
            PointF pIV = polarW(stepIV, rStoneMajorW, 0f);
            vertexWorldX = new[] { pI.X, pV.X, pVi.X, pIV.X };
            vertexWorldY = new[] { pI.Y, pV.Y, pVi.Y, pIV.Y };

            SheetInkOutput res = new SheetInkOutput
            {
                InkRGBA = new byte[texW * texH * 4],
                LuminousRGBA = new byte[texW * texH * 4],
                FretXs = new float[0],
                StringYs = new float[0],
                M3Y = -10f
            };
            if (texW <= 64) return res;

            float sx = (float)texW / boardW;
            float sy = (float)texH / boardH;
            float uScale = (boardH * sy) / 680.0f;

            Color inkMain = night ? Color.FromArgb(250, 244, 238, 226) : Color.FromArgb(252, 26, 23, 20);
            Color inkSub = night ? Color.FromArgb(215, 212, 202, 186) : Color.FromArgb(232, 68, 61, 52);
            Color inkHair = night ? Color.FromArgb(95, 205, 194, 176) : Color.FromArgb(90, 88, 79, 68);
            Color vermilion = night ? Color.FromArgb(255, 255, 98, 69) : Color.FromArgb(255, 203, 38, 22);
            Color lapis = night ? Color.FromArgb(255, 118, 170, 252) : Color.FromArgb(255, 36, 79, 158);
            Color viridian = night ? Color.FromArgb(255, 58, 190, 138) : Color.FromArgb(255, 27, 116, 83);
            Color keyholeTint = night ? Color.FromArgb(34, 255, 218, 150) : Color.FromArgb(26, 203, 38, 22);

            float cx = cxW * sx, cy = cyW * sy;
            float rOuter = rOuterW * sy, rMid = rMidW * sy, rInner = rInnerW * sy;

            using (Bitmap bmp = new Bitmap(texW, texH, PixelFormat.Format32bppArgb))
            using (Bitmap lumBmp = new Bitmap(texW, texH, PixelFormat.Format32bppArgb))
            using (Graphics g = Graphics.FromImage(bmp))
            using (Graphics lg = Graphics.FromImage(lumBmp))
            {
                g.Clear(Color.Transparent);
                lg.Clear(Color.Transparent);
                g.SmoothingMode = SmoothingMode.HighQuality;
                g.TextRenderingHint = TextRenderingHint.AntiAliasGridFit;

                // Rotated diatonic keyhole aperture highlighting IV - I - V outer + ii - vi - iii inner
                float khStart = -90f + kTonic * 30f - 45f;
                using (GraphicsPath kh = new GraphicsPath())
                {
                    kh.AddArc(cx - rOuter, cy - rOuter, rOuter * 2f, rOuter * 2f, khStart, 90f);
                    kh.AddArc(cx - rInner, cy - rInner, rInner * 2f, rInner * 2f, khStart + 90f, -90f);
                    kh.CloseFigure();
                    using (Brush kb = new SolidBrush(keyholeTint)) g.FillPath(kb, kh);
                    using (Pen kp = new Pen(vermilion, 2.0f * uScale)) g.DrawPath(kp, kh);
                }

                // Concentric wheel rings & 12 spoke hairlines
                using (Pen rPen = new Pen(inkMain, 1.55f * uScale))
                using (Pen sPen = new Pen(inkHair, 1.15f * uScale))
                {
                    g.DrawEllipse(rPen, cx - rOuter, cy - rOuter, rOuter * 2f, rOuter * 2f);
                    g.DrawEllipse(sPen, cx - rMid, cy - rMid, rMid * 2f, rMid * 2f);
                    g.DrawEllipse(rPen, cx - rInner, cy - rInner, rInner * 2f, rInner * 2f);
                    for (int k = 0; k < 12; k++)
                    {
                        double a = -Math.PI * 0.5 + (k - 0.5) * (Math.PI / 6.0);
                        g.DrawLine(sPen, cx + rInner * (float)Math.Cos(a), cy + rInner * (float)Math.Sin(a),
                            cx + rOuter * (float)Math.Cos(a), cy + rOuter * (float)Math.Sin(a));
                    }
                }

                // Outer Major & Inner Minor wedge typography
                using (Font fMaj = CreateEditorialFont(21.0f * uScale, true, false))
                using (Font fMajSm = CreateEditorialFont(18.5f * uScale, true, false))
                using (Font fAcc = CreateEditorialFont(16.0f * uScale, false, true))
                using (Font fMin = CreateEditorialFont(14.5f * uScale, true, false))
                using (Font fHead = CreateEditorialFont(25.0f * uScale, true, false))
                using (Font fBody = CreateEditorialFont(14.5f * uScale, false, false))
                using (Font fStep = CreateEditorialFont(12.2f * uScale, true, false))
                using (Brush bMain = new SolidBrush(inkMain))
                using (Brush bSub = new SolidBrush(inkSub))
                using (Brush bVerm = new SolidBrush(vermilion))
                using (Brush bLapis = new SolidBrush(lapis))
                using (StringFormat sfC = new StringFormat { Alignment = StringAlignment.Center, LineAlignment = StringAlignment.Center })
                using (StringFormat sfL = new StringFormat { Alignment = StringAlignment.Near, LineAlignment = StringAlignment.Center })
                {
                    for (int k = 0; k < 12; k++)
                    {
                        double a = -Math.PI * 0.5 + k * (Math.PI / 6.0);
                        float mx = cx + rStoneMajorW * sy * (float)Math.Cos(a);
                        float my = cy + rStoneMajorW * sy * (float)Math.Sin(a);
                        float nx = cx + rStoneMinorW * sy * (float)Math.Cos(a);
                        float ny = cy + rStoneMinorW * sy * (float)Math.Sin(a);
                        bool skipMaj = (k == stepI || k == stepV || k == stepIV);
                        bool skipMin = (k == stepVi);
                        if (!skipMaj)
                            DrawNoteLabelGDI(g, majorNames[k], fMaj, fMajSm, fAcc, bMain, new RectangleF(mx - 28f * uScale, my - 18f * uScale, 56f * uScale, 36f * uScale), sfC);
                        if (!skipMin)
                            g.DrawString(minorNames[k], fMin, bSub, new RectangleF(nx - 28f * uScale, ny - 14f * uScale, 56f * uScale, 28f * uScale), sfC);
                    }

                    // Progression Route Curves: I (stepI) -> V (stepV) -> vi (stepVi) -> IV (stepIV) -> I
                    PointF[] ptsPx = {
                        new PointF(pI.X * sx, pI.Y * sy),
                        new PointF(pV.X * sx, pV.Y * sy),
                        new PointF(pVi.X * sx, pVi.Y * sy),
                        new PointF(pIV.X * sx, pIV.Y * sy)
                    };
                    Color[] segCols = { vermilion, inkMain, lapis, viridian };
                    float nodeTrim = 24f * uScale;
                    for (int i = 0; i < 4; i++)
                    {
                        PointF A = ptsPx[i], B = ptsPx[(i + 1) % 4];
                        float dx = B.X - A.X, dy = B.Y - A.Y;
                        float len = (float)Math.Sqrt(dx * dx + dy * dy);
                        if (len < nodeTrim * 2.1f) continue;
                        float ux = dx / len, uy = dy / len;
                        float ax = A.X + ux * nodeTrim, ay = A.Y + uy * nodeTrim;
                        float bx = B.X - ux * nodeTrim, by = B.Y - uy * nodeTrim;
                        // Bow inward toward wheel center slightly for sweeping calligraphic ribbons
                        float midX = 0.5f * (ax + bx), midY = 0.5f * (ay + by);
                        float ctrlX = midX + (cx - midX) * 0.24f, ctrlY = midY + (cy - midY) * 0.24f;
                        PointF c1 = new PointF(ax + (ctrlX - ax) * 0.667f, ay + (ctrlY - ay) * 0.667f);
                        PointF c2 = new PointF(bx + (ctrlX - bx) * 0.667f, by + (ctrlY - by) * 0.667f);
                        using (Pen pp = new Pen(segCols[i], 2.4f * uScale))
                        {
                            pp.StartCap = LineCap.Round; pp.EndCap = LineCap.Round;
                            if (i == 3) pp.DashPattern = new[] { 4.2f, 2.8f };
                            g.DrawBezier(pp, new PointF(ax, ay), c1, c2, new PointF(bx, by));
                        }
                        using (Pen ahp = new Pen(segCols[i], 2.4f * uScale))
                        {
                            ahp.StartCap = LineCap.Round; ahp.EndCap = LineCap.Round;
                            float tx = bx - c2.X, ty = by - c2.Y;
                            float tl = Math.Max(1f, (float)Math.Sqrt(tx * tx + ty * ty));
                            tx /= tl; ty /= tl;
                            float px = -ty, py = tx;
                            g.DrawLine(ahp, bx, by, bx - tx * 9.5f * uScale + px * 6f * uScale, by - ty * 9.5f * uScale + py * 6f * uScale);
                            g.DrawLine(ahp, bx, by, bx - tx * 9.5f * uScale - px * 6f * uScale, by - ty * 9.5f * uScale - py * 6f * uScale);
                        }
                    }

                    // Step badges (1..4) anchored cleanly outside outer rim (I, V, IV) and inside inner rim (vi)
                    string[] labels = { "1", "2", "3", "4" };
                    for (int i = 0; i < 4; i++)
                    {
                        float vx = ptsPx[i].X - cx, vy = ptsPx[i].Y - cy;
                        float vl = Math.Max(1f, (float)Math.Sqrt(vx * vx + vy * vy));
                        float badgeDist = (i == 2) ? (rInner - 18f * uScale) : (rOuter + 18f * uScale);
                        float bx = cx + (vx / vl) * badgeDist;
                        float by = cy + (vy / vl) * badgeDist;
                        float br = 11.0f * uScale;
                        using (Brush bb = new SolidBrush(segCols[i])) g.FillEllipse(bb, bx - br, by - br, br * 2f, br * 2f);
                        Color numCol = (night && i == 1) ? Color.FromArgb(255, 24, 22, 20) : Color.FromArgb(255, 252, 249, 244);
                        using (Brush bw = new SolidBrush(numCol))
                            g.DrawString(labels[i], fStep, bw, new RectangleF(bx - br, by - br, br * 2f, br * 2f), sfC);
                    }

                    // Hub Tonic Label
                    g.DrawString(majorNames[kTonic], fHead, bMain, new RectangleF(cx - 60f * uScale, cy - 26f * uScale, 120f * uScale, 32f * uScale), sfC);
                    g.DrawString("major", fBody, bSub, new RectangleF(cx - 60f * uScale, cy + 6f * uScale, 120f * uScale, 24f * uScale), sfC);

                    // Editorial Side Key (Right panel on wide board)
                    float panX = (cxW + rOuterW + 0.85f) * sx;
                    float panY = (cyW - rOuterW * 0.65f) * sy;
                    string[] pLabels = {
                        string.Format("1   I  \u00b7  {0}  (home)", majorNames[stepI]),
                        string.Format("2   V  \u00b7  {0}  (fifth pull)", majorNames[stepV]),
                        string.Format("3   vi \u00b7  {0}  (relative minor)", minorNames[stepVi]),
                        string.Format("4   IV \u00b7  {0}  (subdominant)", majorNames[stepIV])
                    };
                    g.DrawString("Circle of fifths", fHead, bMain, new RectangleF(panX, panY - 46f * uScale, 280f * uScale, 36f * uScale), sfL);
                    g.DrawString("Click any key to rotate", fBody, bSub, new RectangleF(panX, panY - 12f * uScale, 280f * uScale, 24f * uScale), sfL);
                    for (int i = 0; i < 4; i++)
                    {
                        float ry = panY + (36f + i * 38f) * uScale;
                        using (Brush sb = new SolidBrush(segCols[i])) g.FillEllipse(sb, panX, ry - 6f * uScale, 12f * uScale, 12f * uScale);
                        g.DrawString(pLabels[i], fMin, i == 0 ? bVerm : (i == 2 ? bLapis : bMain),
                            new RectangleF(panX + 22f * uScale, ry - 15f * uScale, 320f * uScale, 30f * uScale), sfL);
                    }
                }

                CopyBitmapToRGBA(bmp, res.InkRGBA, texW, texH);
                CopyBitmapToRGBA(lumBmp, res.LuminousRGBA, texW, texH);
            }
            return res;
        }

        private static GraphicsPath RoundedRect(float x, float y, float w, float h, float r)
        {
            GraphicsPath p = new GraphicsPath();
            float d = r * 2f;
            p.AddArc(x, y, d, d, 180, 90);
            p.AddArc(x + w - d, y, d, d, 270, 90);
            p.AddArc(x + w - d, y + h - d, d, d, 0, 90);
            p.AddArc(x, y + h - d, d, d, 90, 90);
            p.CloseFigure();
            return p;
        }
    }
}
