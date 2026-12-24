// Interval reference tracer. Brute force on purpose: no denoiser, no caches, no clamps.
// Units are millimetres. x right, y down the sheet, z up towards the camera.
//
// A piece is a clay body inside a glaze. The glaze is a real layer with its own thickness, so it
// thins over the shoulder and pools at the foot. Light refracts in, is absorbed by the glaze,
// scatters through the clay (a random walk) and refracts out again.

cbuffer C : register(b0) {
  uint W, H, Frame, Row;
  uint Rows, PieceCount, Night, Mode;        // Mode bit0: white furnace. bit1: no light sampling
  float2 ViewMin, ViewSize;                  // mm
  float2 PlateMin, PlateSize;                // mm, margins included
  float Exposure, SoundPower; uint Spp; uint Style;         // 0 glazed clay, 1 cast glass, 2 enamel in brass, 3 lantern, 4 jewel, 5 layered glaze (Interval's own shapes)
};
struct Piece { float2 p; uint shape; uint glaze; float light; float seed; float2 pad; };
StructuredBuffer<Piece> Pieces : register(t0);
Texture2D<float2> Height : register(t1);     // paper relief with the pressed ink in mm, then where the strings are printed
Texture2D<float4> Ink : register(t2);        // linear pigment colour times coverage, coverage
Texture2D<float> Glyph : register(t3);       // signed distance to the letter edge, mm, inside < 0
RWTexture2D<float4> Sum : register(u0);
RWTexture2D<float4> Out : register(u1);
SamplerState Lin : register(s0);

static const float PI = 3.14159265;
static uint rng;
uint pcg() { uint s = rng; rng = s * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28) + 4)) ^ s) * 277803737u; return (w >> 22) ^ w; }
float rnd() { return (pcg() >> 8) * (1.0 / 16777216.0); }
float2 rnd2() { float a = rnd(); return float2(a, rnd()); }
uint hash(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; return x ^ (x >> 16); }

float hash2(int2 i, float s) { uint h = hash(uint(i.x + 4096) * 73856093u ^ uint(i.y + 4096) * 19349663u ^ asuint(s)); return (h & 0xffffff) / 16777216.0; }
float vnoise(float2 p, float s) {
  int2 i = int2(floor(p)); float2 f = p - i; f = f * f * f * (f * (f * 6 - 15) + 10);
  return lerp(lerp(hash2(i, s), hash2(i + int2(1, 0), s), f.x), lerp(hash2(i + int2(0, 1), s), hash2(i + int2(1, 1), s), f.x), f.y) * 2 - 1;
}

// ---- Shapes ---------------------------------------------------------------
float ngon(float2 p, float R, uint n) {       // exact interior-style distance to a regular polygon, vertices at angle 0
  float an = PI / n, a = atan2(p.y, p.x); a = abs(a - 2 * an * floor(a / (2 * an) + .5) );
  float2 q = length(p) * float2(cos(a), sin(a));
  float2 v = float2(R, 0), e = R * float2(cos(2 * an), sin(2 * an)) - v;
  float2 w = q - v; float t = saturate(dot(w, e) / dot(e, e));
  float d = length(w - e * t), side = e.x * w.y - e.y * w.x;
  return side > 0 ? -d : d;
}
float outline(float2 q, uint shape, float inset) {
  if (Style == 3) inset += shape == 2 ? -.42 : .12;            // the root stands largest
  if (Style == 4) inset += shape == 2 ? -.42 : 0;
  if (shape >= 4) {                              // a pick: point up for a major third, down for a minor one
    float2 c = float2(abs(q.x), shape == 4 ? .38 - q.y : q.y + .38); const float r1 = 3.74, r2 = .34, h = 4.75, b = (r1 - r2) / h, a = sqrt(1 - b * b);
    float w = dot(c, float2(-b, a)); return (w < 0 ? length(c) - r1 : w > a * h ? length(c - float2(0, h)) - r2 : dot(c, float2(a, b)) - r1) + inset;
  }
  if (shape == 0) return length(q) - 4.0 + inset;
  if (shape == 1) { float2 d = abs(q) - (3.6 - 1.0); return length(max(d, 0)) + min(max(d.x, d.y), 0) - 1.0 + inset; }
  float r = .7;                                // rounded corners
  uint n = shape == 2 ? 4 : 6; float R = shape == 2 ? 4.64 : 4.24;
  return ngon(q, R - r / cos(PI / n), n) - r + inset;
}
static const float TOP = 2.7;                  // glazed height
float slab(float2 q, float z, uint shape, float inset, float z0, float z1, float round_) {
  float2 d = float2(outline(q, shape, inset) + round_, abs(z - .5 * (z0 + z1)) - .5 * (z1 - z0) + round_);
  return min(max(d.x, d.y), 0) + length(max(d, 0)) - round_;
}
float dome(float2 q) { return .011 * dot(q, q); }
// Style 5 keeps Interval's shapes and colours and gives each job its own layer: a translucent foot and core, a dark slip that stops
// light under the face, a dense coloured glaze that thins where it breaks over the shoulder, and a letter of bare porcelain through it all.
static const float TOP5 = 2.45, FACE = .40, SLIP5 = .14, FOOT5 = .50;
float3 glaze5(uint g) {                        // absorption beside a scattering of 8 per mm
  if (g == 1) return float3(.66, 24.4, 25.6); if (g == 2) return float3(25., 9.5, 1.0); if (g == 3) return float3(25., 3.4, 8.6);
  return Night ? float3(.05, .085, .19) : float3(25.5, 25.7, 25.9);
}
void layer5(float3 o, Piece k, float g, out float ss, out float3 sa) {
  float in_ = -outline(o.xy - k.p, k.shape, 0), depth = min(TOP5 - o.z, in_ * 1.15); bool ivory = Night && k.glaze == 0;
  if (o.z < FOOT5) { ss = 7; sa = k.glaze == 0 ? float3(.004, .010, .030) : min(glaze5(k.glaze), 12) * .035; }                 // the foot, bare but for a breath of colour
  else if (g < 0 && in_ > .7) { bool cap = o.z > TOP5 - .45; if (ivory) { ss = cap ? 1 : 9; sa = cap ? float3(27., 27.5, 28.) : .002; } else { ss = cap ? 32 : 11; sa = float3(.0004, .0007, .0014); } }
  else if (depth < FACE) { ss = ivory ? 14 : 8; sa = glaze5(k.glaze) * lerp(.22, 1., smoothstep(.10, .75, in_)); }             // the glaze, thin where it breaks
  else if (!ivory && depth < FACE + SLIP5 && in_ > .95) { ss = 5; sa = 24; }                                                   // the slip
  else { ss = 9; sa = float3(.0014, .0026, .0056); }                                                                           // porcelain
}
// The printed string carries the sound: its ink glows from the stopped note towards the bridge.
float3 inkGlow(float2 xy, float cover) {
  if (Mode & 1) return 0; float a = 0; for (uint i = 0; i < PieceCount; i++) { float2 q = xy - Pieces[i].p; if (Pieces[i].light > 0 && abs(q.y) < .45 && q.x > 0) a = max(a, min(1.2, Pieces[i].light) * exp(-q.x * .012)); }
  return a * cover * (Night ? float3(1., .66, .30) * 1.7 : float3(1., .36, .035) * 5.2) * (Mode & 128 ? 0 : 1);
}
float jewelTop(Piece k) { return k.shape == 2 ? 2.75 : 2.3; }
float outer(float3 p, Piece k) {
  float2 q = p.xy - k.p;
  float bound = max(length(q) - 6.0, abs(p.z - 1.4) - 1.9);
  if (bound > .6) return bound;
  float wob = .012 * vnoise(q * .42 + k.seed * 7.1, 3.) + .004 * vnoise(q * 1.3 + k.seed * 3.7, 5.);
  float g = Glyph.SampleLevel(Lin, (p.xy - PlateMin) / PlateSize, 0);
  float cut = .055 * (1 - smoothstep(-.16, .12, g)) * smoothstep(1.6, 2.2, p.z);   // glaze sinks over the inlay
  if (Style == 5) return slab(q, p.z + wob * .35 + .26 * saturate(dot(q, q) / 17), k.shape, 0, .02, TOP5, 1.0);
  if (Style == 4) return slab(q, p.z + cut * .35 + wob * .4 + .06 * saturate(1 - dot(q, q) / 14), k.shape, 0, .02, jewelTop(k), .42);
  if (Style == 1) { float o = outline(q, k.shape, 0), b = slab(q, p.z + wob * .25, k.shape, 0, .02, 3.1, .22); return max(b, (o + p.z - 3.1 + 1.05) * .7071) - .0; }
  if (Style == 3) { float up = k.shape == 2 ? .45 : 0, o = outline(q, k.shape, 0), rim = 1 - smoothstep(.0, .14, -.44 - o);
    return slab(q, p.z + (cut + wob) * .5 + (.13 + dome(q) * .3) * (1 - rim), k.shape, 0, .02, 2.5 + up, .22); }
  if (Style == 2) { float o = outline(q, k.shape, 0); float rim = 1 - smoothstep(.0, .16, -.62 - o); return slab(q, p.z + cut + wob * .5 + .16 * (1 - rim), k.shape, 0, .02, 2.3, .26); }
  return slab(q, p.z + dome(q) + cut + wob, k.shape, 0, .02, TOP, 1.05);
}
float clay(float3 p, Piece k) {
  float2 q = p.xy - k.p;
  if (Style == 1) return slab(q, p.z, k.shape, .62, .10, .75, .2);      // a white bed under the glass, held back from the edge
  if (Style == 3) return slab(q, p.z + dome(q) * .55, k.shape, .34, .72, 2.06 + (k.shape == 2 ? .45 : 0), .05);
  if (Style == 2) return slab(q, p.z, k.shape, .5, .10, 1.72, .05);
  return slab(q, p.z + dome(q), k.shape, .30, .10, TOP - .36, .34);
}

// Style 4, the metal inside the glass: outer rim, one inner wire, and an engraved plate pierced by the letter.
static const float RIM = .24, RING = .70, WIRE = .79, FOOT = .62, BEAD = .52;   // the glass stands BEAD proud of the brass
static const float3 BRASS = float3(.887, .789, .434);          // from Querry's measured n and k for 70/30 brass
float metal(float3 p, Piece k) {
  float2 q = p.xy - k.p; float e = -outline(q, k.shape, 0), top = jewelTop(k), g = Glyph.SampleLevel(Lin, (p.xy - PlateMin) / PlateSize, 0);
  float r = length(q), a = atan2(q.y, q.x) * 44 / (2 * PI), cut = .0086 * r * smoothstep(.12, .75, g) * (4 * abs(frac(a) - .5) - 1);
  float rim = max(e - RIM, max(FOOT - p.z, p.z - top + BEAD)), wire = max(max(RING - e, e - WIRE), max(FOOT - p.z, p.z - top + .12));
  return min(min(rim, wire), max(max(RING + .02 - e, .05 - g), max(p.z - (top - .60 + cut), FOOT + .10 - p.z)));
}
float3 normalMetal(float3 p, Piece k) { const float2 h = float2(.007, 0); return normalize(float3(metal(p + h.xyy, k) - metal(p - h.xyy, k), metal(p + h.yxy, k) - metal(p - h.yxy, k), metal(p + h.yyx, k) - metal(p - h.yyx, k)) + 1e-9); }

float ground(float2 xy) { return Height.SampleLevel(Lin, (xy - PlateMin) / PlateSize, 0).x; }

// Style 5 is the jewel with real strings: plain steel for the thin three, wound bronze for the others. A sounding string
// swings between its note and the bridge, and each path sees it at one instant, so it blurs as it would to the eye.
#define Strings (Mode & 64)
static float tau;
static const float WY[6] = { 6.303, 18.424, 30.545, 42.667, 54.788, 66.909 }, WR[6] = { .15, .19, .24, .29, .36, .43 };
float swing(float x, uint s) { float a = 0; for (uint i = 0; i < PieceCount; i++) if (Pieces[i].light > 0 && abs(Pieces[i].p.y - WY[s]) < 1) a = max(a, min(1, Pieces[i].light) * min(.95, max(0, x - Pieces[i].p.x - 4.) * .045)); return a * tau; }
float wire(float3 p, out uint s) {
  s = 0; float d = 1e3; if (p.z > 1.8) return p.z - 1.25;
  for (uint i = 0; i < 6; i++) if (abs(p.y - WY[i]) < 2.) { float r = WR[i], w = length(float2(p.y - WY[i] - swing(p.x, i), p.z - r - .14)) - r; if (i > 2) w -= .022 * sin(p.x * 26.) - .022; s = i; d = w; }
  return d > .9 ? .8 : d;
}
float3 normalWire(float3 p) { uint s; const float2 h = float2(.003, 0); return normalize(float3(wire(p + h.xyy, s) - wire(p - h.xyy, s), wire(p + h.yxy, s) - wire(p - h.yxy, s), wire(p + h.yyx, s) - wire(p - h.yyx, s)) + 1e-9); }

// Nearest surface. id -1 is the sheet, 100 and up are strings.
float field(float3 p, out int id) {
  id = -1; float d = p.z > .35 ? p.z - .25 : (p.z - ground(p.xy)) * .72;
  float near = 1e3; for (uint i = 0; i < PieceCount; i++) { float e = outer(p, Pieces[i]) * .86; near = min(near, e); if (e < d) { d = e; id = int(i); } }
  if (Strings) { uint s; float w = max(wire(p, s) * .8, .02 - near); if (w < d) { d = w; id = 100 + int(s); } }
  return d;
}
float3 normalOuter(float3 p, Piece k) {
  const float2 h = float2(.004, 0);
  return normalize(float3(outer(p + h.xyy, k) - outer(p - h.xyy, k), outer(p + h.yxy, k) - outer(p - h.yxy, k), outer(p + h.yyx, k) - outer(p - h.yyx, k)));
}
float3 normalGround(float2 p) {
  const float h = .035;
  return normalize(float3(ground(p - float2(h, 0)) - ground(p + float2(h, 0)), ground(p - float2(0, h)) - ground(p + float2(0, h)), 2 * h));
}
bool march(float3 o, float3 d, float tmax, out float t, out int id) {
  t = 0; id = -2;
  if (d.z > 0 && o.z > 3.2) return false;
  if (o.z > 3.2) t = (o.z - 3.2) / -d.z;
  for (int i = 0; i < 260; i++) {
    float3 p = o + d * t; if (t > tmax || (p.z > 3.25 && d.z > 0)) return false;
    float s = field(p, id); if (s < .0006) return true; t += max(s, .0004);
  }
  return true;
}
// Distance to leave piece k from inside.
float leave(float3 o, float3 d, Piece k) {
  float t = 0;
  for (int i = 0; i < 90; i++) { float s = -outer(o + d * t, k) * .86; if (s < .0008) break; t += max(s, .0006); }
  return t;
}

// ---- Light ----------------------------------------------------------------
// Day: a tall window up and to the left, with bars. Night: a shaded reading lamp in the same place.
struct Panel { float3 c, u, v; float3 e; };
Panel key() {
  Panel L;
  if (Night) { L.c = float3(-150, -190, 430); float3 n = normalize(float3(50, 36, 0) - L.c); L.u = normalize(cross(n, float3(0, 1, 0))) * 82; L.v = normalize(cross(n, L.u)) * 82; L.e = float3(1., .86, .70) * 36; }
  else { L.c = float3(-420, -520, 620); float3 n = normalize(float3(50, 36, 0) - L.c); L.u = normalize(cross(n, float3(0, 0, 1))) * 210; L.v = normalize(cross(n, L.u)) * 300; L.e = float3(1., .965, .91) * 17; }
  if (Mode & 8) L.e = 0;
  return L;
}
float3 panelE(Panel L, float2 s) {             // s in -1..1
  if (Night) { float r = length(s); return r > 1 ? 0 : L.e * lerp(1.25, .75, r * r); }
  float2 b = abs(frac(float2(s.x, s.y * 1.5) * .5 + .5 + float2(.5, .5)) - .5);
  float bar = min(abs(s.x) * 210, min(abs(s.y - .33) , abs(s.y + .33)) * 300);
  return bar < 9 ? L.e * .05 : L.e * lerp(1.12, .86, saturate(s.y * .5 + .5));
}
float3 room(float3 d) {                         // everything that is not the key: walls, ceiling, a far doorway
  if (Mode & 1) return 1; if (Mode & 8) return 0;      // bit3: record a note's own light, room dark
  float up = saturate(d.z);
  if (Night) {
    float3 c = lerp(float3(.085, .066, .052), float3(.030, .029, .031), up);
    float g = smoothstep(.93, .985, dot(d, normalize(float3(.80, .30, .52)))); // cool dusk from another window
    return c + g * float3(.30, .42, .62) * 4.;
  }
  float3 c = lerp(float3(.33, .30, .265), float3(.40, .41, .42), up);
  return c + .5 * smoothstep(-.2, 1., dot(d, normalize(float3(-.6, -.7, .4)))) * float3(.9, .97, 1.05);
}
bool hitPanel(float3 o, float3 d, out float t, out float2 s, Panel L) {
  float3 n = cross(L.u, L.v); float dn = dot(d, n); t = dot(L.c - o, n) / dn;
  float3 q = o + d * t - L.c; s = float2(dot(q, L.u) / dot(L.u, L.u), dot(q, L.v) / dot(L.v, L.v));
  return t > 0 && all(abs(s) <= 1);
}
float panelPdf(Panel L, float3 d, float t) { float3 n = cross(L.u, L.v); return t * t / max(1e-6, abs(dot(normalize(n), d)) * 4 * length(n)); }

// ---- Surfaces -------------------------------------------------------------
void basis(float3 n, out float3 t, out float3 b) { float s = n.z >= 0 ? 1 : -1, a = -1 / (s + n.z), c = n.x * n.y * a; t = float3(1 + s * n.x * n.x * a, s * c, -s * n.x); b = float3(c, s + n.y * n.y * a, -n.y); }
float3 vndf(float3 v, float a, float2 u) {
  float3 vh = normalize(float3(a * v.xy, v.z)); float phi = 2 * PI * u.x;
  float z = (1 - u.y) * (1 + vh.z) - vh.z, s = sqrt(saturate(1 - z * z));
  float3 h = float3(s * cos(phi), s * sin(phi), z) + vh; return normalize(float3(a * h.xy, max(1e-6, h.z)));
}
float lam(float3 v, float a) { float c = v.z * v.z; return .5 * (sqrt(1 + a * a * (1 - c) / max(c, 1e-7)) - 1); }
float ggxD(float3 h, float a) { float k = h.z * h.z * (a * a - 1) + 1; return a * a / (PI * k * k); }
float fres(float c, float eta) {               // eta = n_transmitted / n_incident
  float s2 = (1 - c * c) / (eta * eta); if (s2 >= 1) return 1; float ct = sqrt(1 - s2);
  float a = (c - eta * ct) / (c + eta * ct), b = (eta * c - ct) / (eta * c + ct); return .5 * (a * a + b * b);
}
float p5(float x) { float y = x * x; return y * y * x; }
struct Sheet { float3 rho; float a, f0; };
Sheet sheetAt(float2 xy) {
  Sheet s; if (Mode & 1) { s.rho = 1; s.a = 1; s.f0 = 0; return s; }
  float3 stock = Night ? float3(.0235, .0215, .0195) : float3(.80, .765, .70);
  if (Style == 5 && !Night) stock = float3(.86, .785, .675);
  stock *= 1 + .06 * vnoise(xy * .9, 11.) + .05 * vnoise(xy * 4.3, 12.);
  float4 k = Ink.SampleLevel(Lin, (xy - PlateMin) / PlateSize, 0);
  // Ink catches the high fibres first: coverage breaks up slightly in the valleys.
  float c = saturate(k.a * (1.01 + 2.2 * min(0, ground(xy) + .03)));
  s.rho = lerp(stock, k.rgb / max(k.a, .002), c); s.a = lerp(.62, .36, c); s.f0 = lerp(.022, .042, c); return s;
}
// Coupled diffuse and gloss (Ashikhmin and Shirley): reciprocal, never gains energy.
float3 sheetF(Sheet m, float3 v, float3 l, out float pdf) {
  pdf = 0; if (v.z <= 0 || l.z <= 0) return 0;
  float3 h = normalize(v + l); float D = ggxD(h, m.a), g1 = 1 / (1 + lam(v, m.a)), g2 = 1 / (1 + lam(v, m.a) + lam(l, m.a));
  float F = m.f0 + (1 - m.f0) * p5(1 - dot(v, h)); if (m.f0 == 0) F = 0;
  float3 dif = m.f0 == 0 ? m.rho / PI : m.rho * (28. / (23. * PI)) * (1 - m.f0) * (1 - p5(1 - .5 * v.z)) * (1 - p5(1 - .5 * l.z));
  float ps = m.f0 == 0 ? 0 : .3; pdf = (1 - ps) * l.z / PI + ps * D * g1 / (4 * v.z);
  return dif + F * D * g2 / (4 * v.z * l.z);
}

// Absorption per mm, chosen so roughly 0.95 mm of path gives the glaze's colour.
float3 glazeA(uint g) {
  if (Mode & 1) return 0;
  if (Style == 1) {
    if (g == 1) return float3(.035, 1.15, 1.35); if (g == 2) return float3(1.1, .42, .05); if (g == 3) return float3(1.25, .13, .46);
    return Night ? float3(.004, .005, .008) : float3(5.5, 5.4, 5.2);
  }
  if (g == 1) return float3(.42, 5.2, 6.1);     // vermilion
  if (g == 2) return float3(4.9, 2.3, .42);     // lapis
  if (g == 3) return float3(5.0, 1.02, 2.05);   // viridian
  return Night ? float3(.10, .19, .42) : float3(13., 13.4, 13.8);  // ivory by night, black by day
}

float3 trace(float3 o, float3 d) {
  Panel L = key(); bool nee = !(Mode & 11); tau = sin(2 * PI * rnd()); float3 T = 1, E = 0; float lastPdf = 0; bool counted = true;
  for (int depth = 0; depth < 48; depth++) {
    float t; int id;
    if (!march(o, d, 1e5, t, id)) {
      float tl; float2 s;
      if (!(Mode & 1) && hitPanel(o, d, tl, s, L)) { float w = counted ? 1 : lastPdf / (lastPdf + panelPdf(L, d, tl)); return E + T * panelE(L, s) * w; }
      return E + T * room(d);
    }
    float3 p = o + d * t;
    if (id >= 100) {
      float3 n = normalWire(p), tx, ty; if (dot(n, -d) < .01) n = normalize(n - d * (.02 + dot(n, d))); basis(n, tx, ty); float3 v = float3(dot(-d, tx), dot(-d, ty), dot(-d, n)), f0 = Mode & 1 ? 1 : id >= 103 ? float3(.80, .62, .42) : float3(.60, .59, .57);
      const float a = .17; float3 h = vndf(v, a, rnd2()), l = reflect(-v, h); if (l.z <= 0) { if (Mode & 1) l.z = max(1e-3, -l.z); else return E; }
      if (!(Mode & 1)) T *= (f0 + (1 - f0) * p5(1 - dot(v, h))) * (1 + lam(v, a)) / (1 + lam(v, a) + lam(l, a)); d = normalize(tx * l.x + ty * l.y + n * l.z); o = p + n * .003; lastPdf = 0; counted = true;
    } else if (id == -1) {
      float3 n = normalGround(p.xy), tx, ty; if (dot(n, -d) < .02) n = normalize(n - d * (.03 + dot(n, d)));
      basis(n, tx, ty); float3 v = float3(dot(-d, tx), dot(-d, ty), dot(-d, n)); Sheet m = sheetAt(p.xy); if (Style == 5) E += T * inkGlow(p.xy, Height.SampleLevel(Lin, (p.xy - PlateMin) / PlateSize, 0).y); float3 q = p + n * .0035;
      if (nee) {
        float2 s = rnd2() * 2 - 1; float3 x = L.c + L.u * s.x + L.v * s.y - q; float dist = length(x); x /= dist;
        float3 l = float3(dot(x, tx), dot(x, ty), dot(x, n)); float pb; float3 f = sheetF(m, v, l, pb); float3 e = panelE(L, s);
        float tt; int j; if (l.z > 0 && any(e > 0) && !march(q, x, dist, tt, j)) { float pl = panelPdf(L, x, dist); E += T * f * l.z * e / pl * (pl / (pl + pb)); }
      }
      float3 l; if (rnd() < (m.f0 == 0 ? 0 : .3)) l = reflect(-v, vndf(v, m.a, rnd2()));
      else { float2 u = rnd2(); float r = sqrt(u.x), a = 2 * PI * u.y; l = float3(r * cos(a), r * sin(a), sqrt(1 - u.x)); }
      float pdf; float3 f = sheetF(m, v, l, pdf); if (pdf <= 0) return E; T *= f * l.z / pdf; lastPdf = pdf; counted = !nee;
      d = tx * l.x + ty * l.y + n * l.z; o = q;
    } else {
      Piece k = Pieces[id]; float3 n = normalOuter(p, k), tx, ty; if (dot(n, -d) < .001) n = normalize(n - d * (.002 + dot(n, d)));
      basis(n, tx, ty); const float eta = 1.52;
      float edge = outline(p.xy - k.p, k.shape, 0), rough = .022;
      if (Style == 1) rough = lerp(.30, .012, smoothstep(-1.22, -1.02, edge));   // ground face, polished bevel
      if (Style == 2) rough = .16;
      if (Style >= 4) rough = Style == 5 ? .055 : .04;
      if (Style == 3) rough = lerp(.20, .03, smoothstep(-.70, -.45, edge));
      float3 v = float3(dot(-d, tx), dot(-d, ty), dot(-d, n));
      if ((Style == 2 && edge > -.70 || Style == 3 && edge > -.50 && p.z > .62 || Style == 4 && edge > -RIM && p.z > FOOT && p.z < jewelTop(k) - BEAD) && (!(Mode & 1) || Style == 4)) {      // brass
        float3 m = vndf(v, .13, rnd2()), l = reflect(-v, m); if (l.z <= 0) { if (Mode & 1) l.z = max(1e-3, -l.z); else return E; } float c5 = p5(1 - dot(v, m)); if (!(Mode & 1)) T *= (BRASS * (1 - c5) + c5) * (1 + lam(v, .13)) / (1 + lam(v, .13) + lam(l, .13));
        d = normalize(tx * l.x + ty * l.y + n * l.z); o = p + n * .003; lastPdf = 0; counted = true; continue; }
      float3 h = vndf(v, rough, rnd2()); float c = dot(v, h), F = fres(c, eta);
      lastPdf = 0; counted = true;
      if (rnd() < F) { float3 l = reflect(-v, h); if (l.z <= 0) { l.z = max(1e-3, -l.z); } d = normalize(tx * l.x + ty * l.y + n * l.z); o = p + n * .003; }
      else {
        float3 l = refract(-v, h, 1 / eta); d = normalize(tx * l.x + ty * l.y + n * min(l.z, -1e-3)); o = p - n * .003;
        // Random walk. Scattering is grey, so weighted tracking stays unbiased in every channel.
        const float SS = 8.0, SLIP = 19.0, M = 34.0; bool out_ = false;
        float exitT = leave(o, d, k);
        for (int e = 0; e < 4000; e++) {
          float s = -log(1 - rnd()) / M;
          if (Style == 4) {                       // does this flight meet metal first?
            float lim = min(s, exitT), at_ = -1; int n_ = int(ceil(lim / .035)); if (e == 0 && metal(o, k) < 0) return E;
            for (int j = 1; j <= n_; j++) if (metal(o + d * (lim * j / n_), k) < 0) { float a0 = lim * (j - 1) / n_, a1 = lim * j / n_; for (int b = 0; b < 6; b++) { float mid = .5 * (a0 + a1); if (metal(o + d * mid, k) < 0) a1 = mid; else a0 = mid; } at_ = a0; break; }
            if (at_ >= 0) {
              o += d * at_; n = normalMetal(o, k); if (dot(n, -d) < .01) n = normalize(n - d * (.02 + dot(n, d))); basis(n, tx, ty); v = float3(dot(-d, tx), dot(-d, ty), dot(-d, n));
              const float mr = .15; h = vndf(v, mr, rnd2()); l = reflect(-v, h); if (l.z <= 0) { if (Mode & 1) l.z = max(1e-3, -l.z); else return E; }
              if (!(Mode & 1)) { float c5 = p5(1 - dot(v, h)); T *= (BRASS * (1 - c5) + c5) * (1 + lam(v, mr)) / (1 + lam(v, mr) + lam(l, mr)); }
              d = normalize(tx * l.x + ty * l.y + n * l.z); o += n * .0015; exitT = leave(o, d, k); continue;
            }
          }
          if (s >= exitT) {
            p = o + d * exitT; n = normalOuter(p, k); basis(n, tx, ty); v = float3(dot(d, tx), dot(d, ty), dot(d, n)); if (v.z < 1e-3) v = normalize(float3(v.xy, 1e-3));
            h = vndf(v, rough, rnd2()); c = dot(v, h); F = fres(c, 1 / eta);
            if (rnd() < F) { l = reflect(-v, h); l.z = max(l.z, 1e-3); d = -normalize(tx * l.x + ty * l.y + n * l.z); o = p - n * .003; exitT = leave(o, d, k); continue; }
            l = refract(-v, h, eta); d = -normalize(tx * l.x + ty * l.y + n * min(l.z, -1e-3)); o = p + n * .003; out_ = true; break;
          }
          o += d * s; exitT -= s;
          bool body = clay(o, k) < 0; float g = Glyph.SampleLevel(Lin, (o.xy - PlateMin) / PlateSize, 0); bool inlay = g < 0 && o.z > (Style == 1 ? 2.35 : Style == 2 ? 1.2 : 1.75) && !(Mode & 1);
          bool dark = Night && k.glaze == 0; float ss = inlay && !dark ? SLIP : body || inlay ? SS : 0; float3 sa = body ? float3(.0016, .0032, .0070) : glazeA(k.glaze);
          if (Mode & 1) sa = 0;
          else if (inlay) { sa = dark ? float3(6.0, 6.1, 6.2) : float3(.0012, .002, .004); }
          else if (body && k.glaze == 0 && !Night) sa = float3(.9, .95, 1.);
          // A sounding note: a small warm filament in the foot of the clay.
          if ((Style == 5 ? o.z < FOOT5 : Style == 4 ? o.z < .58 : Style == 3 ? o.z < .66 : body && o.z < .95) && k.light > 0) { float2 q = o.xy - k.p; if (dot(q, q) < (Style >= 4 ? 9 : 6.2)) E += T * k.light * (Style == 3 && k.shape == 2 ? 2.2 : 1) * SoundPower * float3(1., .80, .56) / M; }
          if (Style == 5) { layer5(o, k, g, ss, sa); if (Mode & 1) sa = 0; }
          float3 sc = ss;
          if (Style == 3 && !(Mode & 1)) {
            float roof = 2.06 + (k.shape == 2 ? .45 : 0); bool window_ = g < .02 && o.z > .72;
            if (window_) { ss = o.z > roof - .3 ? 19 : 4; sa = float3(.0010, .0016, .0030); }
            else if (body) { bool liner = o.z < roof - .7; ss = liner ? 2 : k.glaze == 0 ? 8 : 19; sa = liner ? 13. : k.glaze == 0 ? (Night ? float3(5.2, 5.0, 4.7) : float3(13., 13., 13.)) : .0016; }
            else if (o.z < .72) { ss = .5; float3 a = glazeA(k.glaze); sa = k.glaze == 0 ? float3(.01, .02, .04) : a * .16; }
            else if (k.glaze == 0) { ss = 0; sa = .02; }
            sc = ss;
          }
          if (Style == 4 && !(Mode & 1)) {
            float in_ = -outline(o.xy - k.p, k.shape, 0), top = jewelTop(k);
            if (o.z < .16) { ss = 19; sa = .002; }                                                     // white floor
            else if (o.z < FOOT) { ss = .4; sa = in_ < .6 ? (k.glaze == 0 ? (k.shape >= 4 ? float3(.01, .10, .55) : float3(.02, .03, .05)) : min(glazeA(k.glaze), 6) * .16) : .001; }
            else if (g < .05 && in_ > WIRE) { ss = o.z > top - .55 ? 19 : .8; sa = float3(.0008, .0012, .0022); }   // porcelain letter over a clear shaft
            else if (in_ < RIM) { ss = .1; sa = .004; }                                                // clear bead
            else if (in_ < WIRE) { ss = 1.2; sa = k.glaze == 0 ? (k.shape >= 4 ? float3(.03, .42, 2.4) : float3(.10, .11, .13)) : min(glazeA(k.glaze), 6) * .30; }   // open window of coloured glass
            else { ss = .30; sa = k.glaze == 1 ? float3(.62, 5.4, 6.0) : k.glaze == 3 ? float3(5.4, 1.15, 2.3) : k.glaze == 2 ? float3(5.2, 2.6, .55) : k.shape >= 4 ? float3(1.05, 2.3, 5.0) : float3(2.1, 2.05, 1.95);
              sa *= lerp(2.3, .62, smoothstep(.10, 1.25, g)); if (k.glaze == 1) sa.r += 1.1 * (1 - smoothstep(.10, 1.1, g)); if (k.glaze == 3) sa.g += .9 * (1 - smoothstep(.10, 1.1, g)); }   // packed darker round the letter   // enamel over the engraving
            sc = ss;
          }
          // Opal glass: particles far smaller than a wavelength, so blue scatters most. Cool by reflection, amber when lit from within.
          if (Style == 1 && Night && k.glaze == 0 && !body && !inlay && !(Mode & 1)) { ss = 1.15; sc = float3(.62, 1.05, 1.78); }
          float ps = ss / M;
          if (rnd() < ps) { T *= ss > 0 ? sc / ss : 1; float z = 1 - 2 * rnd(), r = sqrt(saturate(1 - z * z)), a = 2 * PI * rnd(); d = float3(r * cos(a), r * sin(a), z); exitT = leave(o, d, k); }
          else T *= max(0, (M - sc - sa) / (M - ss));
          if (e > 24) { float q = max(T.x, max(T.y, T.z)); if (q < .25) { q = max(q, .02) ; if (rnd() > q) return E; T /= q; } }
        }
        if (!out_) return E;
      }
    }
    if (depth > 5) { float q = min(.96, max(T.x, max(T.y, T.z))); if (!(Mode & 1)) { if (rnd() > q) return E; T /= q; } }
  }
  return E;
}

[numthreads(8, 8, 1)] void Trace(uint3 id : SV_DispatchThreadID) {
  uint2 px = uint2(id.x, id.y + Row); if (px.x >= W || px.y >= H) return;
  float3 c = 0;
  uint n = Spp; if (Mode & 4) { float2 q = ViewMin + (float2(px) + .5) / float2(W, H) * ViewSize; for (uint i = 0; i < PieceCount; i++) if (distance(q, Pieces[i].p) < 5.2) n = Spp * (Style == 5 ? 11 : 6); }   // spend more where light has to find its way out of clay
  for (uint s = 0; s < n; s++) {
    rng = hash(px.x + hash(px.y + hash(Frame * 64 + s)));
    float2 j = float2(px) + rnd2();                                   // box pixel
    float2 xy = ViewMin + j / float2(W, H) * ViewSize; float3 eye = float3(ViewMin + ViewSize * .5, 1000);
    float3 r = trace(eye, normalize(float3(xy, 0) - eye)); if (all(isfinite(r))) c += r;
  }
  Sum[px] = (Frame == 0 ? 0 : Sum[px]) + float4(c, n);
}

// Opal's own film curve, so the two can be compared fairly.
// Pictures only: a pixel far above every neighbour is one lucky path, so it takes their middle value.
float3 calm(int2 p) {
  float4 s = Sum[p]; float3 c = s.rgb / max(s.a, 1); if (Mode & 33) return c; const float3 K = float3(.2126, .7152, .0722); float y = dot(c, K); float3 a[8]; float l[8]; int n = 0;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) if (i || j) { float4 q = Sum[clamp(p + int2(i, j), 0, int2(W, H) - 1)]; a[n] = q.rgb / max(q.a, 1); l[n] = dot(a[n], K); n++; }
  for (int u = 0; u < 7; u++) for (int v = 0; v < 7 - u; v++) if (l[v] > l[v + 1]) { float x = l[v]; l[v] = l[v + 1]; l[v + 1] = x; float3 z = a[v]; a[v] = a[v + 1]; a[v + 1] = z; }
  return y > l[6] * 1.12 + 1e-5 ? .5 * (a[3] + a[4]) : c;
}
[numthreads(8, 8, 1)] void Film(uint3 id : SV_DispatchThreadID) {
  if (id.x >= W || id.y >= H) return; float3 h = calm(id.xy) * Exposure; if (Mode & 16) { Out[id.xy] = float4(h, 1); return; }   // bit4: linear
  if (Mode & 1) { Out[id.xy] = float4(h, 1); return; }
  float Y = dot(h, float3(.2126, .7152, .0722)); h = lerp(h, Y, .16 * Y * Y / (3.4 + Y * Y)); float3 k = 4.5 * h; h = h * (k + .16) / (h * (k + 1.06) + .416);
  Out[id.xy] = float4(lerp(1.055 * pow(max(h, 0), 1 / 2.4) - .055, 12.92 * h, h < .0031308), 1);
}
