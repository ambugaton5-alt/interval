// Three versions of the clay fretboard. Millimetres, x right, y down the sheet, z up.
// --style 1  A: light fills the clay. The letter is an opaque dark inlay, so it stands out more as the note sounds.
// --style 2  B: deep glaze that thins at the shoulder over white porcelain. The letter is bare porcelain, and light leaves through it.
// --style 3  C: a dense cap on a translucent foot. Light leaves round the edge and the face never changes.
//
// Every piece is a random walk through its own layers. Where the walk leaves the clay it is treated as diffuse and
// the lamp is sampled directly, which is what removes the speckle. That is the one approximation in the transport.
cbuffer Cb : register(b0) {
  uint W, H, Frame, Row; uint Rows, PieceCount, Night, Mode;
  float2 ViewMin, ViewSize; float2 PlateMin, PlateSize; float Exposure, SoundPower; uint Spp, Style;
};
struct Piece { float2 p; uint shape, glaze; float light, seed; float2 pad; };
StructuredBuffer<Piece> Pieces : register(t0);
Texture2D<float2> Height : register(t1);     // paper relief, string mask
Texture2D<float4> Ink : register(t2);        // pigment times coverage, coverage
Texture2D<float> Glyph : register(t3);       // distance to the letter's edge, inside < 0
Texture2D<float> Near : register(t4);        // nearest piece, one cell per mm
RWTexture2D<float4> Sum : register(u0);
RWTexture2D<float4> Out : register(u1);
SamplerState Lin : register(s0);
static const float PI = 3.14159265; static const float ETA = 1.52, KEEP = .908;   // KEEP: diffuse light let in through the surface
static uint rng;
uint pcg() { uint s = rng; rng = s * 747796405u + 2891336453u; uint w = ((s >> ((s >> 28) + 4)) ^ s) * 277803737u; return (w >> 22) ^ w; }
float rnd() { return (pcg() >> 8) * (1.0 / 16777216.0); }
float2 rnd2() { float a = rnd(); return float2(a, rnd()); }
uint hash(uint x) { x ^= x >> 16; x *= 0x7feb352du; x ^= x >> 15; x *= 0x846ca68bu; return x ^ (x >> 16); }
float hash2(int2 i, float s) { uint h = hash(uint(i.x + 4096) * 73856093u ^ uint(i.y + 4096) * 19349663u ^ asuint(s)); return (h & 0xffffff) / 16777216.0; }
float vnoise(float2 p, float s) { int2 i = int2(floor(p)); float2 f = p - i; f = f * f * f * (f * (f * 6 - 15) + 10); return lerp(lerp(hash2(i, s), hash2(i + int2(1, 0), s), f.x), lerp(hash2(i + int2(0, 1), s), hash2(i + int2(1, 1), s), f.x), f.y) * 2 - 1; }

// ---- Shapes ----------------------------------------------------------------
struct Form { float top, rx, rz, bx, bz, crown; float2 pw; };   // height, shoulder, foot, dome, and how square the diamond and hexagon stay
Form form() {
  Form f;
  if (Style == 1) { f.top = 2.75; f.rx = 1.75; f.rz = 1.25; f.bx = .75; f.bz = .65; f.crown = .010; f.pw = float2(6, 16); }
  else if (Style == 2) { f.top = 2.5; f.rx = 1.30; f.rz = .95; f.bx = .40; f.bz = .40; f.crown = .008; f.pw = float2(8, 22); }
  else { f.top = 3.0; f.rx = 1.45; f.rz = 1.05; f.bx = 1.0; f.bz = 1.15; f.crown = .009; f.pw = float2(7, 18); }
  return f;
}
float outline(float2 q, uint shape, Form f) {
  if (shape == 0) return length(q) - 4.05;
  if (shape == 3) { float3 a = abs(float3(q.y, q.x * .8660254 + q.y * .5, q.x * .8660254 - q.y * .5)); float m = max(a.x, max(a.y, a.z)) + 1e-5; a /= m; return m * pow(dot(pow(a, f.pw.y), 1), 1 / f.pw.y) - 3.86; }
  float2 a = shape == 2 ? abs(float2(q.x + q.y, q.x - q.y)) * .70710678 : abs(q); float m = max(a.x, a.y) + 1e-5; a /= m; return m * pow(dot(pow(a, f.pw.x), 1), 1 / f.pw.x) - 3.70;
}
float glyphAt(float2 xy) { return Glyph.SampleLevel(Lin, (xy - PlateMin) / PlateSize, 0); }
float corner(float2 e, float m) { return (min(max(e.x, e.y), 0) + length(max(e, 0)) - 1) * m; }
float outer(float3 p, Piece k) {
  float2 q = p.xy - k.p; float b = max(length(q) - 5.3, abs(p.z - 1.5) - 2.0); if (b > .6) return b;
  Form f = form(); float d = outline(q, k.shape, f), z = p.z + f.crown * dot(q, q) + .010 * vnoise(q * .38 + k.seed * 7.1, 3.);   // a hand made it
  if (Style == 2 && z > 1.8) z += .035 * (1 - smoothstep(-.10, .10, glyphAt(p.xy)));                     // the bare letter sits a hair below the glaze
  float up = corner(float2((d + f.rx) / f.rx, (z - (f.top - f.rz)) / f.rz), f.rz), dn = corner(float2((d + f.bx) / f.bx, (.03 + f.bz - z) / f.bz), min(f.bx, f.bz));
  return max(up, dn);
}
float ground(float2 xy) { return Height.SampleLevel(Lin, (xy - PlateMin) / PlateSize, 0).x; }
uint nearest(float2 xy) { int2 c = clamp(int2(floor(xy - PlateMin)), 0, int2(PlateSize) - 1); return uint(Near.Load(int3(c, 0)) + .5); }
float field(float3 p, out int id) {
  id = -1; float d = p.z > .35 ? p.z - .25 : (p.z - ground(p.xy)) * .75;
  uint i = nearest(p.xy); float e = outer(p, Pieces[i]) * .84; if (e < d) { d = e; id = int(i); } return d;
}
float3 normalOuter(float3 p, Piece k) { const float2 h = float2(.006, 0); return normalize(float3(outer(p + h.xyy, k) - outer(p - h.xyy, k), outer(p + h.yxy, k) - outer(p - h.yxy, k), outer(p + h.yyx, k) - outer(p - h.yyx, k))); }
float3 normalGround(float2 p) { const float h = .035; return normalize(float3(ground(p - float2(h, 0)) - ground(p + float2(h, 0)), ground(p - float2(0, h)) - ground(p + float2(0, h)), 2 * h)); }
bool march(float3 o, float3 d, float tmax, out float t, out int id) {
  t = 0; id = -2; if (d.z > 0 && o.z > 3.4) return false; if (o.z > 3.4) t = (o.z - 3.4) / -d.z;
  for (int i = 0; i < 220; i++) { float3 p = o + d * t; if (t > tmax || (p.z > 3.45 && d.z > 0)) return false; float s = field(p, id); if (s < .0008) return true; t += clamp(s, .0006, 1.2); }
  return true;
}

// ---- Light -----------------------------------------------------------------
struct Panel { float3 c, u, v, e; };
Panel key() {
  Panel L; float2 m = PlateMin + PlateSize * .5; float k = max(1, PlateSize.x / 150);
  if (Night) {
    float3 at = Style == 1 ? float3(-165, -175, 235) : Style == 2 ? float3(-150, -120, 250) : float3(-250, -165, 215);
    L.c = float3(m, 0) + at * k; float3 n = normalize(float3(m, 0) - L.c); L.u = normalize(cross(n, float3(0, 1, 0))) * 40 * k; L.v = normalize(cross(n, L.u)) * 40 * k; L.e = float3(1., .87, .71) * (Style == 3 ? 112 : Style == 1 ? 110 : 62);
  } else {
    float3 at = Style == 3 ? float3(-640, -430, 480) : float3(-430, -500, 640);
    L.c = float3(m, 0) + at; float3 n = normalize(float3(m, 0) - L.c); L.u = normalize(cross(n, float3(0, 0, 1))) * 190; L.v = normalize(cross(n, L.u)) * 260; L.e = (Style == 3 ? float3(1., .93, .82) * 25 : float3(1., .965, .91) * 19);
  }
  return L;
}
float3 panelE(Panel L, float2 s) {
  if (Night) { float r = length(s); return r > 1 ? 0 : L.e * lerp(1.2, .8, r * r); }
  return min(abs(s.x) * 190, abs(s.y) * 260) < 11 ? L.e * .06 : L.e;      // four panes
}
float3 room(float3 d) {
  if (Mode & 1) return 1; if (Mode & 8) return 0; float up = saturate(d.z);
  if (Night) return lerp(float3(.085, .068, .055), float3(.034, .032, .033), up) + smoothstep(.93, .985, dot(d, normalize(float3(.80, .30, .52)))) * float3(.30, .40, .58) * 2.2;
  return lerp(float3(.36, .335, .30), float3(.46, .47, .48), up) + .45 * smoothstep(-.2, 1., dot(d, normalize(float3(-.6, -.7, .4)))) * float3(.92, .97, 1.04);
}
bool hitPanel(float3 o, float3 d, out float t, out float2 s, Panel L) { float3 n = cross(L.u, L.v); t = dot(L.c - o, n) / dot(d, n); float3 q = o + d * t - L.c; s = float2(dot(q, L.u) / dot(L.u, L.u), dot(q, L.v) / dot(L.v, L.v)); return t > 0 && all(abs(s) <= 1); }
float panelPdf(Panel L, float3 d, float t) { float3 n = cross(L.u, L.v); return t * t / max(1e-6, abs(dot(normalize(n), d)) * 4 * length(n)); }
bool lampAt(Panel L, float3 q, out float3 x, out float3 e, out float pl) {       // one point on the lamp, false when something is in the way
  float2 s = rnd2() * 2 - 1; x = L.c + L.u * s.x + L.v * s.y - q; float dist = length(x); x /= dist; e = panelE(L, s); pl = panelPdf(L, x, dist); float t; int j; return any(e > 0) && !march(q, x, dist, t, j);
}

// ---- Surfaces --------------------------------------------------------------
void basis(float3 n, out float3 t, out float3 b) { float s = n.z >= 0 ? 1 : -1, a = -1 / (s + n.z), c = n.x * n.y * a; t = float3(1 + s * n.x * n.x * a, s * c, -s * n.x); b = float3(c, s + n.y * n.y * a, -n.y); }
float3 vndf(float3 v, float a, float2 u) { float3 vh = normalize(float3(a * v.xy, v.z)); float phi = 2 * PI * u.x, z = (1 - u.y) * (1 + vh.z) - vh.z, s = sqrt(saturate(1 - z * z)); float3 h = float3(s * cos(phi), s * sin(phi), z) + vh; return normalize(float3(a * h.xy, max(1e-6, h.z))); }
float lam(float3 v, float a) { float c = v.z * v.z; return .5 * (sqrt(1 + a * a * (1 - c) / max(c, 1e-7)) - 1); }
float ggxD(float3 h, float a) { float k = h.z * h.z * (a * a - 1) + 1; return a * a / (PI * k * k); }
float fres(float c, float eta) { float s2 = (1 - c * c) / (eta * eta); if (s2 >= 1) return 1; float ct = sqrt(1 - s2), a = (c - eta * ct) / (c + eta * ct), b = (eta * c - ct) / (eta * c + ct); return .5 * (a * a + b * b); }
float p5(float x) { float y = x * x; return y * y * x; }
float3 cosine(float2 u) { float r = sqrt(u.x), a = 2 * PI * u.y; return float3(r * cos(a), r * sin(a), sqrt(1 - u.x)); }
struct Sheet { float3 rho, f0; float a; };
Sheet sheetAt(float2 xy) {
  Sheet s; if (Mode & 1) { s.rho = 1; s.a = 1; s.f0 = 0; return s; }
  float3 stock;
  if (Style == 1) stock = Night ? float3(.030, .0262, .0225) : float3(.700, .628, .525);
  else if (Style == 2) stock = Night ? float3(.0165, .0205, .0325) : float3(.800, .735, .620);
  else stock = Night ? float3(.0400, .0405, .0375) : float3(.735, .745, .740);
  stock *= 1 + .04 * vnoise(xy * .35, 11.) + .035 * vnoise(xy * 5.1, 12.);
  float2 uv = (xy - PlateMin) / PlateSize; float4 k = Ink.SampleLevel(Lin, uv, 0); float2 hs = Height.SampleLevel(Lin, uv, 0);
  float c = saturate(k.a * (1.0 + 3.0 * clamp(hs.x + .055, -.03, 0) + .05 * vnoise(xy * 7.7, 13.)));               // ink misses the deepest fibres
  s.rho = lerp(stock, k.rgb / max(k.a, .002), c); s.a = lerp(.62, .33, c); s.f0 = lerp(.022, .045, c);
  if (Style == 2) { float m = hs.y; s.rho *= 1 - m; s.f0 = lerp(s.f0, Night ? float3(.86, .62, .40) : float3(.66, .40, .21), m); s.a = lerp(s.a, .30, m); }   // bronze foil strings
  return s;
}
float3 sheetF(Sheet m, float3 v, float3 l, out float pdf) {
  pdf = 0; if (v.z <= 0 || l.z <= 0) return 0; float3 h = normalize(v + l); float D = ggxD(h, m.a), g1 = 1 / (1 + lam(v, m.a)), g2 = 1 / (1 + lam(v, m.a) + lam(l, m.a)); bool plain = m.f0.x == 0;
  float3 F = plain ? 0 : m.f0 + (1 - m.f0) * p5(1 - dot(v, h)), dif = plain ? m.rho / PI : m.rho * (28. / (23. * PI)) * (1 - m.f0) * (1 - p5(1 - .5 * v.z)) * (1 - p5(1 - .5 * l.z));
  float ps = plain ? 0 : m.f0.x > .2 ? .8 : .3; pdf = (1 - ps) * l.z / PI + ps * D * g1 / (4 * v.z); return dif + F * D * g2 / (4 * v.z * l.z);
}
// Paper near a sounding piece looks towards it part of the time.
bool lure(float3 q, out float3 axis, out float cm) {
  axis = float3(0, 0, 1); cm = 1; int2 c = int2(q.xy); float best = 22; int id = -1;
  for (uint i = 0; i < PieceCount; i++) if (Pieces[i].light > 0) { float r = distance(q.xy, Pieces[i].p); if (r < best) { best = r; id = int(i); } }
  if (id < 0) return false; float3 x = float3(Pieces[id].p, 1.4) - q; float l = length(x); if (l < 5.2) return false; axis = x / l; cm = sqrt(1 - 25. / (l * l)); return true;
}

// ---- Clay ------------------------------------------------------------------
// Scatter and absorption that give a wanted colour once the surface has kept some light inside.
float3 pig(float3 seen, float ss) { float3 r = clamp(seen / (.384 + .6 * seen), .004, .985); return ss * .1875 * (1 - r) * (1 - r) / r; }
static const float M = 26.0;
// The lamp inside each piece. Paler clay lets more out, so it gets a smaller one.
float3 warm(Piece k) {
  if (Style == 1) return SoundPower * (k.glaze == 0 ? float3(.20, .146, .072) : k.glaze == 3 ? float3(.5, .36, .15) : float3(.36, .27, .10));
  if (Style == 2) return SoundPower * float3(1., .60, .26) * (k.glaze == 0 ? .27 : .26);
  return SoundPower * float3(1., .64, .30) * (k.glaze == 0 ? 1.1 : 1.5);
}
struct Med { float ss; float3 sa; float em; };
Med inside(float3 o, Piece k, Form f) {
  Med m; m.em = 0; if (Mode & 1) { m.ss = 7; m.sa = 0; return m; }
  float2 q = o.xy - k.p; float d = outline(q, k.shape, f), z = o.z + f.crown * dot(q, q), depth = -outer(o, k), g = glyphAt(o.xy); bool letter = g < 0;
  if (Style == 1) {
    if (letter && z > f.top - .75) { m.ss = .5; m.sa = float3(12., 12.4, 12.8); return m; }
    if (depth < .10) { m.ss = 0; m.sa = 0; return m; }                                                       // clear glaze
    float3 c = k.glaze == 1 ? float3(.95, .195, .080) : k.glaze == 3 ? float3(.135, .440, .270) : k.glaze == 2 ? float3(.16, .30, .66) : Night ? float3(.86, .80, .68) : float3(.93, .895, .815);
    m.ss = 7; m.sa = min(pig(c, 7), 9.5); if (depth > .62) m.sa = float3(.004, .007, .014);                         // coloured slip over a pale core
    if (z > .7 && z < 1.65 && dot(q, q) < 5.) m.em = 1; return m;
  }
  if (Style == 2) {
    m.ss = 7; m.sa = float3(.004, .007, .014); if (z < 1.0) m.em = d < -1.1 ? 1 : d < -.3 ? .42 : 0;
    if (letter && z > 1.3) { if (z > f.top - .42) m.ss = 15; return m; }                                                                          // bare porcelain, right through the glaze
    float thick = .46 * smoothstep(.10, 1.75, -d) + .03; if (z < 1.35) thick = lerp(.10, thick, smoothstep(.55, 1.35, z)); thick *= 1 + .10 * vnoise(q * .55 + k.seed * 5.3, 21.);
    if (d < -1.0 && g > .10 && depth > thick + .30 && depth < thick + .75) { m.ss = 2; m.sa = 14; return m; }
    if (d < -.8 && depth >= thick && depth < thick + .35) m.ss = 18;
    if (depth < thick) { m.ss = 0; m.sa = k.glaze == 1 ? float3(.72, 5.6, 8.6) : k.glaze == 3 ? float3(7.4, 1.75, 4.1) : k.glaze == 2 ? float3(7.5, 3.6, .9) : float3(2.9, 6.0, 12.); }
    return m;
  }
  bool dark = Night && k.glaze == 0;                                                                         // C
  bool edge = d > -.62 && z < 2.05, foot = z < 1.0; if (!foot && d > -.84 && d <= -.62 && z < 2.2) { m.ss = 3; m.sa = 13; return m; }
  if (foot || edge) { m.ss = 3.2; m.sa = float3(.01, .02, .045); if (foot && d < -.7) m.em = 1; if (k.glaze == 1) m.sa += float3(.0, .55, .9); if (k.glaze == 3) m.sa += float3(.7, .1, .4); return m; }
  if (z < 1.3) { m.ss = 3; m.sa = 13; return m; }                                                             // an opaque slip under the cap keeps the face steady
  if (letter && z > f.top - .7) { m.ss = dark ? .5 : 22; m.sa = dark ? float3(12., 12.4, 12.8) : float3(.004, .007, .013); return m; }
  if (depth < .08) { m.ss = 0; m.sa = 0; return m; }
  float3 c = k.glaze == 1 ? float3(.245, .0118, .0090) : k.glaze == 3 ? float3(.012, .118, .066) : k.glaze == 2 ? float3(.03, .09, .40) : Night ? float3(.85, .785, .655) : float3(.014, .014, .016);
  m.ss = 6; m.sa = min(pig(c, 6), 10.5); return m;
}
float roughAt(float3 p, Piece k) {
  if (Style == 1) return .026; if (Style == 3) return .045;
  return glyphAt(p.xy) < 0 && p.z > 1.6 ? .28 : .020;
}

float3 trace(float3 o, float3 d) {
  Panel L = key(); bool nee = !(Mode & 11); float3 T = 1, E = 0; float lastPdf = 0; bool counted = true; Form f = form();
  for (int depth = 0; depth < (Mode & 8 ? 8 : 40); depth++) {
    float t; int id;
    if (!march(o, d, 1e5, t, id)) {
      float tl; float2 s; if (!(Mode & 9) && hitPanel(o, d, tl, s, L)) { float3 e = panelE(L, s); if (any(e > 0)) return E + T * e * (counted ? 1 : lastPdf / (lastPdf + panelPdf(L, d, tl))); }
      return E + T * room(d);
    }
    float3 p = o + d * t, n, tx, ty, x, e; float pl;
    if (id == -1) {
      n = normalGround(p.xy); if (dot(n, -d) < .02) n = normalize(n - d * (.03 + dot(n, d))); basis(n, tx, ty); float3 v = float3(dot(-d, tx), dot(-d, ty), dot(-d, n)), q = p + n * .004, axis; Sheet m = sheetAt(p.xy);
      float cm; bool near = !(Mode & 1) && lure(q, axis, cm); float pg = near ? .45 : 0, pc = near ? 1 / (2 * PI * (1 - cm)) : 0;
      if (nee && lampAt(L, q, x, e, pl)) { float3 l = float3(dot(x, tx), dot(x, ty), dot(x, n)); float pb; float3 fr = sheetF(m, v, l, pb); if (l.z > 0) { pb = (1 - pg) * pb + (dot(x, axis) > cm ? pg * pc : 0); E += T * fr * l.z * e / (pl + pb); } }
      float3 l; if (rnd() < pg) { float z = 1 - rnd() * (1 - cm), r = sqrt(saturate(1 - z * z)), a = 2 * PI * rnd(); float3 ax, ay; basis(axis, ax, ay); x = ax * r * cos(a) + ay * r * sin(a) + axis * z; l = float3(dot(x, tx), dot(x, ty), dot(x, n)); }
      else { if (rnd() < (m.f0.x == 0 ? 0 : m.f0.x > .2 ? .8 : .3)) l = reflect(-v, vndf(v, m.a, rnd2())); else l = cosine(rnd2()); x = tx * l.x + ty * l.y + n * l.z; }
      float pdf; float3 fr = sheetF(m, v, l, pdf); pdf = (1 - pg) * pdf + (dot(x, axis) > cm ? pg * pc : 0); if (pdf <= 0 || l.z <= 0) return E; T *= fr * l.z / pdf; lastPdf = pdf; counted = !nee; d = x; o = q;
    } else {
      Piece k = Pieces[id]; n = normalOuter(p, k); if (dot(n, -d) < .001) n = normalize(n - d * (.002 + dot(n, d))); basis(n, tx, ty); float rough = depth == 0 ? roughAt(p, k) : max(.18, roughAt(p, k)); float3 v = float3(dot(-d, tx), dot(-d, ty), dot(-d, n)), h = vndf(v, rough, rnd2());
      float c = dot(v, h), F = fres(c, ETA), pr = depth == 0 ? max(F, .3) : F;
      if (rnd() < pr) {                                                                                       // the shine
        T *= 1 / pr; float3 q = p + n * .004;
        if (nee && lampAt(L, q, x, e, pl)) { float3 l = float3(dot(x, tx), dot(x, ty), dot(x, n)); if (l.z > 0) { float3 hh = normalize(v + l); float D = ggxD(hh, rough), g1 = 1 / (1 + lam(v, rough)), g2 = 1 / (1 + lam(v, rough) + lam(l, rough)), pb = D * g1 / (4 * v.z); E += T * fres(dot(v, hh), ETA) * D * g2 / (4 * v.z) * e / (pl + pb); } }
        float3 l = reflect(-v, h); if (l.z <= 0) return E; T *= F * (1 + lam(v, rough)) / (1 + lam(v, rough) + lam(l, rough)); lastPdf = ggxD(h, rough) / (1 + lam(v, rough)) / (4 * v.z); counted = !nee; d = tx * l.x + ty * l.y + n * l.z; o = q;
      } else {
        T *= (1 - F) / (1 - pr); float3 l = refract(-v, h, 1 / ETA); d = normalize(tx * l.x + ty * l.y + n * min(l.z, -1e-3)); o = p - n * .004; bool left = false;
        for (int i = 0; i < 2500; i++) {
          float s = -log(1 - rnd()) / M; float3 b = o + d * s;
          if (outer(b, k) >= 0) {
            float lo = 0, hi = s; for (int j = 0; j < 9; j++) { float mid = .5 * (lo + hi); if (outer(o + d * mid, k) < 0) lo = mid; else hi = mid; }
            p = o + d * lo; n = normalOuter(p, k); basis(n, tx, ty); c = max(1e-3, dot(d, n)); F = fres(c, 1 / ETA);
            if (rnd() < F) { d = normalize(d - 2 * dot(d, n) * n); o = p - n * .002; continue; }
            left = true; break;
          }
          o = b; Med m = inside(o, k, f); if (k.light > 0) E += T * m.em * k.light * warm(k) / M;
          float ps = m.ss / M; if (rnd() < ps) { float z = 1 - 2 * rnd(), r = sqrt(saturate(1 - z * z)), a = 2 * PI * rnd(); d = float3(r * cos(a), r * sin(a), z); } else T *= saturate((M - m.ss - m.sa) / (M - m.ss));
          if (i > 12) { float w = max(T.x, max(T.y, T.z)); if (w < .3) { w = max(w, .03); if (rnd() > w) return E; T /= w; } }
        }
        if (!left) return E; o = p + n * .004; basis(n, tx, ty);
        if (nee && lampAt(L, o, x, e, pl)) { float cz = dot(x, n); if (cz > 0) E += T * (1 - fres(cz, ETA)) / KEEP * cz / PI * e / (pl + cz / PI); }
        l = cosine(rnd2()); T *= (1 - fres(l.z, ETA)) / KEEP; lastPdf = l.z / PI; counted = !nee; d = tx * l.x + ty * l.y + n * l.z;
      }
    }
    if (depth > 3 && !(Mode & 1)) { float q = min(.95, max(T.x, max(T.y, T.z))); if (rnd() > q) return E; T /= q; }
  }
  return E;
}

[numthreads(8, 8, 1)] void Trace(uint3 id : SV_DispatchThreadID) {
  uint2 px = uint2(id.x, id.y + Row); if (px.x >= W || px.y >= H) return; float3 c = 0; uint n = Spp;
  if (Mode & 8) { float2 q = ViewMin + (float2(px) + .5) / float2(W, H) * ViewSize; float b = 99; for (uint i = 0; i < PieceCount; i++) if (Pieces[i].light > 0) b = min(b, distance(q, Pieces[i].p)); if (b > 24) { Sum[px] = float4(0, 0, 0, 1); return; } if (b > 13) n = max(1, Spp / 2); }
  else if (Mode & 4) { float2 q = ViewMin + (float2(px) + .5) / float2(W, H) * ViewSize; Piece k = Pieces[nearest(q)]; float r = distance(q, k.p); if (r < 5.4) n = Spp * 3; else if (k.light > 0 && r < 13) n = Spp * 2; }
  float2 lean = Style == 1 ? float2(0, 90) : Style == 2 ? 0 : float2(0, 330);                                // a shift lens: the sheet stays square on, the pieces show their near side
  for (uint s = 0; s < n; s++) {
    rng = hash(px.x + hash(px.y + hash(Frame * 64 + s))); float2 j = float2(px) + rnd2(), xy = ViewMin + j / float2(W, H) * ViewSize; float3 eye = float3(ViewMin + ViewSize * .5 + lean, 1000);
    float3 r = trace(eye, normalize(float3(xy, 0) - eye)); if (all(isfinite(r))) c += r;
  }
  Sum[px] = (Frame == 0 ? 0 : Sum[px]) + float4(c, n);
}
[numthreads(8, 8, 1)] void Film(uint3 id : SV_DispatchThreadID) {
  if (id.x >= W || id.y >= H) return; float4 s = Sum[id.xy]; float3 h = s.rgb / max(s.a, 1) * Exposure;
  if (Mode & 17) { Out[id.xy] = float4(h, 1); return; }
  float Y = dot(h, float3(.2126, .7152, .0722)); h = lerp(h, Y, .16 * Y * Y / (3.4 + Y * Y)); float3 k = 4.5 * h; h = h * (k + .16) / (h * (k + 1.06) + .416);
  Out[id.xy] = float4(lerp(1.055 * pow(max(h, 0), 1 / 2.4) - .055, 12.92 * h, h < .0031308), 1);
}
