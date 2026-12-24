// The other direction: the neck is one slab of glass. Milk by day, smoke by night. Each note is a drop of coloured
// glass set into it, and a sounding note is a light inside the slab. Strings are real wires. Shares Reference.hlsl's light and film.
cbuffer C : register(b0) {
  uint W, H, Frame, Row;
  uint Rows, PieceCount, Night, Mode;        // Mode bit0: white furnace. bit1: no light sampling
  float2 ViewMin, ViewSize;                  // mm
  float2 PlateMin, PlateSize;                // mm, margins included
  float Exposure, SoundPower; uint Spp; uint Style;         // 0 glazed clay, 1 cast glass, 2 enamel in brass, 3 lantern, 4 jewel
};
struct Piece { float2 p; uint shape; uint glaze; float light; float seed; float2 pad; };
StructuredBuffer<Piece> Pieces : register(t0);
Texture2D<float> Height : register(t1);      // paper relief with the pressed ink, mm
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
  inset += shape == 2 ? -.30 : 0;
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

// ---- The neck -------------------------------------------------------------
static float tau;                                   // where in its swing each string is, one instant per path
static const float DEEP = 7.0;
static const float WY[6] = { 6.303, 18.424, 30.545, 42.667, 54.788, 66.909 };
static const float WR[6] = { .15, .19, .24, .29, .36, .43 };
float size(Piece k) { return k.pad.x > 0 ? k.pad.x : 1; }
float ol(float2 xy, Piece k) { float s = size(k); return outline((xy - k.p) / s, k.shape, 0) * s; }
float pieceAt(float2 xy, out int id) { id = -1; float d = 1e3; for (uint i = 0; i < PieceCount; i++) { float2 q = xy - Pieces[i].p; float b = dot(q, q) > 49 ? 2 : ol(xy, Pieces[i]); if (b < d) { d = b; id = int(i); } } return d; }
float solid(float3 p) {
  float d = p.z; if (p.z > 1.2 || p.z < -.6) return d;
  int id; float o = pieceAt(p.xy, id); if (o > 1.2) return d;
  float r = .42 * min(1, size(Pieces[id]) * 1.4), top = .62 * min(1, size(Pieces[id]) * 1.3) ; float2 q = p.xy - Pieces[id].p;
  float g = Glyph.SampleLevel(Lin, (p.xy - PlateMin) / PlateSize, 0);
  float2 e = float2(o + r, p.z - top + .010 * dot(q, q) + .03 * (1 - smoothstep(-.12, .10, g)) + r);
  float drop = min(max(e.x, e.y), 0) + length(max(e, 0)) - r;
  float h = max(.12 - abs(d - drop), 0) / .12; return min(d, drop) - h * h * .12 * .25;      // surface tension at the foot
}
float swing(float x, uint s) { float a = 0; for (uint i = 0; i < PieceCount; i++) if (Pieces[i].light > 0 && abs(Pieces[i].p.y - WY[s]) < 1) a = max(a, Pieces[i].light * min(1.05, max(0, x - Pieces[i].p.x - 3.5) * .045)); return a * tau; }
float wire(float3 p, out uint s) {
  s = 0; float d = 1e3; if (p.z > 2.2) return p.z - 1.2;
  for (uint i = 0; i < 6; i++) if (abs(p.y - WY[i]) < 2.2) { float r = WR[i]; float2 c = float2(p.y - WY[i] - swing(p.x, i), p.z - r - .16); float w = length(c) - r; if (i > 2) w -= .022 * sin(p.x * 26.) - .022; s = i; d = w; }
  if (d > 1) return max(d - .1, .3); int id; float o = pieceAt(p.xy, id); return max(d, .18 - o);          // a string stops where the note takes over
}
float scene(float3 p, out int id) { uint s; float a = solid(p), b = wire(p, s) * .8; id = b < a ? 100 + int(s) : 0; return min(a, b); }
float3 nSolid(float3 p) { const float2 h = float2(.004, 0); return normalize(float3(solid(p + h.xyy) - solid(p - h.xyy), solid(p + h.yxy) - solid(p - h.yxy), solid(p + h.yyx) - solid(p - h.yyx))); }
float3 nWire(float3 p) { uint s; const float2 h = float2(.003, 0); return normalize(float3(wire(p + h.xyy, s) - wire(p - h.xyy, s), wire(p + h.yxy, s) - wire(p - h.yxy, s), wire(p + h.yyx, s) - wire(p - h.yyx, s)) + 1e-9); }
bool march(float3 o, float3 d, float tmax, out float t, out int id) {
  t = 0; id = 0; if (o.z > 1.5) { if (d.z >= 0) return false; t = (o.z - 1.5) / -d.z; }
  for (int i = 0; i < 240; i++) { float3 p = o + d * t; if (t > tmax || (p.z > 1.55 && d.z > 0)) return false; float s = scene(p, id) * .85; if (s < .0006) return true; t += max(s, .0005); }
  return true;
}
float leave(float3 o, float3 d) { float t = 0; for (int i = 0; i < 80; i++) { float s = -solid(o + d * t) * .85; if (s < .0008) return t; t += max(s, .0008); if (t > 60) break; } return t; }

// What fills the slab at a point: scattering and absorption per mm, and light.
void matter(float3 p, out float ss, out float3 sa, out float3 glow) {
  glow = 0; ss = Night ? .055 : 2.4; sa = Night ? float3(.150, .147, .142) : float3(.0035, .0045, .0070);
  if (Mode & 1) { sa = 0; }
  int id; float o = pieceAt(p.xy, id); if (id < 0 || o > 0 || p.z < -3.1) return; Piece k = Pieces[id]; bool big = size(k) > .9;
  float g = Glyph.SampleLevel(Lin, (p.xy - PlateMin) / PlateSize, 0); float2 q = p.xy - k.p;
  if (Mode & 1) return;
  float3 role = k.glaze == 1 ? float3(.02, 1.9, 2.4) : k.glaze == 3 ? float3(2.0, .10, .80) : k.glaze == 2 ? float3(2., .8, .08) : k.shape >= 4 ? float3(.02, .34, 1.9) : float3(.02, .05, .12);
  if (big && p.z < -1.5 && p.z > -1.8 && g > 0 && o < -.80) { ss = 0; sa = 16; return; }           // a dark plate behind the face, so light leaves only by the edge and the letter
  if (p.z < -1.7 && o > -1.0) { ss = .3; sa = role; return; }                                       // a collar of the note's colour round the lamp
  if (p.z < -1.7) { ss = .5; sa = .002; if (k.light > 0 && dot(q, q) < 6.5) glow = k.light * SoundPower * float3(1., .86, .68); return; }
  if (big && g < 0) { ss = p.z > .16 ? 19 : .35; sa = p.z > .16 ? float3(.001, .0014, .0024) : Night ? 1.15 : .35; return; }     // the letter: porcelain over a clear shaft
  float deep = big ? lerp(2.1, .75, smoothstep(.08, 1.2, g)) : 1;                                // colour packed round the letter
  ss = 1.5;
  if (k.glaze == 1) sa = float3(.16 + .5 * saturate(deep - .75), 3.1, 3.6); else if (k.glaze == 3) sa = float3(3.4, .42 + .5 * saturate(deep - .75), 1.35);
  else if (k.glaze == 2) sa = float3(3.4, 1.4, .22); else if (k.shape >= 4) sa = float3(.22 + .6 * saturate(deep - .75), .95, 4.2);   // the third: amber
  else sa = float3(1.55, 1.5, 1.4);                                                             // the fifth: plain smoke
  sa *= deep;
}
static const float3 BRASS = float3(.887, .789, .434), NICKEL = float3(.66, .61, .53), STEEL = float3(.60, .59, .57);

// Aim at the lamp from inside the glass. The surface is flat there apart from the drops' shoulders, so Snell gives the way out.
bool calmTop(float2 xy) { int i; float o = pieceAt(xy, i); return o > .35 || (o < -.60 && size(Pieces[i]) > .9); }
float3 lampThrough(float3 o, Panel L) {
  float2 s = rnd2() * 2 - 1; float3 e = panelE(L, s); if (!any(e > 0)) return 0; float3 x = L.c + L.u * s.x + L.v * s.y - o; float dist = length(x); x /= dist; if (x.z < .05) return 0;
  float3 g = float3(x.xy / 1.52, 0); g.z = sqrt(1 - dot(g.xy, g.xy)); float len = leave(o, g); float3 q = o + g * len; if (!calmTop(q.xy)) return 0;
  float F = fres(x.z, 1.52); float4 ink = Ink.SampleLevel(Lin, (q.xy - PlateMin) / PlateSize, 0); int j; if (pieceAt(q.xy, j) < .05) ink = 0;
  float tt; if (march(q + float3(0, 0, .004), x, dist, tt, j)) return 0;
  float3 Tr = 1; const float M = 26; float t = 0; for (int i = 0; i < 400; i++) { t -= log(1 - rnd()) / M; if (t >= len) break; float ss; float3 sa, gl; matter(o + g * t, ss, sa, gl); Tr *= max(0, 1 - (ss + sa) / M); float m = max(Tr.x, max(Tr.y, Tr.z)); if (m < .1) { if (rnd() > .5) return 0; Tr *= 2; } }
  return Tr * e / panelPdf(L, x, dist) * (1 - F) * (1 - ink.a) * x.z / (g.z * 1.52 * 1.52) / (4 * PI);   // n squared: the camera path never paid it on the way in
}

float3 trace(float3 o, float3 d) {
  Panel L = key(); float3 T = 1, E = 0; bool nee = !(Mode & 11), counted = true; float lastPdf = 0; tau = sin(2 * PI * rnd());
  for (int depth = 0; depth < 40; depth++) {
    float t; int id;
    if (!march(o, d, 1e5, t, id)) { float tl; float2 s; if (!(Mode & 1) && hitPanel(o, d, tl, s, L)) return E + T * panelE(L, s) * (counted ? 1 : lastPdf / (lastPdf + panelPdf(L, d, tl))); return E + T * room(d); }
    float3 p = o + d * t, n = id >= 100 ? nWire(p) : nSolid(p), tx, ty; if (dot(n, -d) < .001) n = normalize(n - d * (.002 + dot(n, d))); basis(n, tx, ty); float3 v = float3(dot(-d, tx), dot(-d, ty), dot(-d, n));
    int pid; float ob = pieceAt(p.xy, pid); bool fret = false; const float FX[6] = { 0, 20.848, 40.727, 59.879, 78.303, 96.727 };
    if (id < 100 && ob > .3) for (int i = 0; i < 6; i++) fret = fret || abs(p.x - FX[i]) < .17;
    bool cloison = id < 100 && abs(ob + .09) < .09; lastPdf = 0; counted = true;
    if ((id >= 100 || fret || cloison) && !(Mode & 1)) {
      float a = id >= 100 ? .16 : fret ? .22 : .12; float3 f0 = id >= 103 ? BRASS * float3(.95, .86, .80) : id >= 100 ? STEEL : fret ? NICKEL : BRASS, h = vndf(v, a, rnd2()), l = reflect(-v, h); if (l.z <= 0) return E;
      T *= (f0 + (1 - f0) * p5(1 - dot(v, h))) * (1 + lam(v, a)) / (1 + lam(v, a) + lam(l, a)); d = normalize(tx * l.x + ty * l.y + n * l.z); o = p + n * .003; continue;
    }
    const float eta = 1.52, rough = .045; float3 h = vndf(v, rough, rnd2()); float c = dot(v, h), F = fres(c, eta);
    if (rnd() < F) { float3 l = reflect(-v, h); l.z = max(1e-3, abs(l.z)); d = normalize(tx * l.x + ty * l.y + n * l.z); o = p + n * .003; }
    else {
      float4 ink = ob > .05 && !(Mode & 1) ? Ink.SampleLevel(Lin, (p.xy - PlateMin) / PlateSize, 0) : 0;
      if (rnd() < ink.a) {                                       // print, fused just under the surface
        T *= ink.rgb / max(ink.a, .002); float3 q = p + n * .003;
        if (nee) { float2 s = rnd2() * 2 - 1; float3 x = L.c + L.u * s.x + L.v * s.y - q; float dist = length(x); x /= dist; float cz = dot(x, n), tt; int j; float3 e = panelE(L, s); if (cz > 0 && any(e > 0) && !march(q, x, dist, tt, j)) { float pl = panelPdf(L, x, dist); E += T * cz / PI * e / pl * (pl / (pl + cz / PI)); } }
        float2 u = rnd2(); float r = sqrt(u.x), a = 2 * PI * u.y; float3 l = float3(r * cos(a), r * sin(a), sqrt(1 - u.x)); lastPdf = l.z / PI; counted = !nee; d = tx * l.x + ty * l.y + n * l.z; o = q; continue;
      }
      float3 l = refract(-v, h, 1 / eta); d = normalize(tx * l.x + ty * l.y + n * min(l.z, -1e-3)); o = p - n * .003; const float M = 26; bool gone = false, scat = false; float x = leave(o, d);
      for (int e = 0; e < 5000; e++) {
        float s = -log(1 - rnd()) / M;
        if (s >= x) {
          p = o + d * x; n = nSolid(p); basis(n, tx, ty); v = float3(dot(d, tx), dot(d, ty), dot(d, n)); if (v.z < 1e-3) v = normalize(float3(v.xy, 1e-3));
          h = vndf(v, rough, rnd2()); c = dot(v, h); F = fres(c, 1 / eta); int pj; float oj = pieceAt(p.xy, pj); ink = oj > .05 && !(Mode & 1) ? Ink.SampleLevel(Lin, (p.xy - PlateMin) / PlateSize, 0) : 0; bool under = rnd() < ink.a;
          if (under) T *= ink.rgb / max(ink.a, .002);
          if (under || rnd() < F) { scat = false; l = reflect(-v, h); l.z = max(l.z, 1e-3); d = -normalize(tx * l.x + ty * l.y + n * l.z); o = p - n * .003; x = leave(o, d); continue; }
          l = refract(-v, h, eta); d = -normalize(tx * l.x + ty * l.y + n * min(l.z, -1e-3)); counted = !(nee && scat && calmTop(p.xy)); lastPdf = 0; o = p + n * .003; gone = true; break;
        }
        o += d * s; x -= s;
        if (o.z < -DEEP) { scat = false; if (!(Mode & 1)) T *= Night ? .02 : .82; float2 u = rnd2(); float r = sqrt(u.x), a = 2 * PI * u.y; d = float3(r * cos(a), r * sin(a), sqrt(1 - u.x)); o.z = -DEEP + .002; x = leave(o, d); if (max(T.x, max(T.y, T.z)) < 1e-4) return E; continue; }
        float ss; float3 sa, glow; matter(o, ss, sa, glow); E += T * glow / M;
        if (rnd() < ss / M) { float z = 1 - 2 * rnd(), r = sqrt(saturate(1 - z * z)), a = 2 * PI * rnd(); d = float3(r * cos(a), r * sin(a), z); x = leave(o, d); scat = true; if (nee && rnd() < .4) E += T * lampThrough(o, L) / .4; } else T *= max(0, (M - ss - sa) / (M - ss));
        if (e > 24) { float q = max(T.x, max(T.y, T.z)); if (q < .25) { q = max(q, .02); if (rnd() > q) return E; T /= q; } }
      }
      if (!gone) return E;
    }
    if (depth > 5) { float q = min(.96, max(T.x, max(T.y, T.z))); if (!(Mode & 1)) { if (rnd() > q) return E; T /= q; } }
  }
  return E;
}
[numthreads(8, 8, 1)] void Trace(uint3 id : SV_DispatchThreadID) {
  uint2 px = uint2(id.x, id.y + Row); if (px.x >= W || px.y >= H) return;
  float3 c = 0;
  uint n = Spp; if (Mode & 4) { float2 q = ViewMin + (float2(px) + .5) / float2(W, H) * ViewSize; for (uint i = 0; i < PieceCount; i++) if (distance(q, Pieces[i].p) < 5.2) n = Spp * 6; }   // spend more where light has to find its way out of clay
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
