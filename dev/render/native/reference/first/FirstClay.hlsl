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
  float Exposure, SoundPower; uint Spp; uint Pad;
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
float outer(float3 p, Piece k) {
  float2 q = p.xy - k.p;
  float bound = max(length(q) - 5.4, abs(p.z - 1.4) - 1.9);
  if (bound > .6) return bound;
  float wob = .012 * vnoise(q * .42 + k.seed * 7.1, 3.) + .004 * vnoise(q * 1.3 + k.seed * 3.7, 5.);
  float g = Glyph.SampleLevel(Lin, (p.xy - PlateMin) / PlateSize, 0);
  float cut = .055 * (1 - smoothstep(-.16, .12, g)) * smoothstep(1.6, 2.2, p.z);   // glaze sinks over the inlay
  return slab(q, p.z + dome(q) + cut + wob, k.shape, 0, .02, TOP, 1.05);
}
float clay(float3 p, Piece k) {
  float2 q = p.xy - k.p;
  return slab(q, p.z + dome(q), k.shape, .30, .10, TOP - .36, .34);
}

float ground(float2 xy) { return Height.SampleLevel(Lin, (xy - PlateMin) / PlateSize, 0); }

// Nearest surface. id -1 is the sheet.
float field(float3 p, out int id) {
  id = -1; float d = p.z > .35 ? p.z - .25 : (p.z - ground(p.xy)) * .72;
  for (uint i = 0; i < PieceCount; i++) { float e = outer(p, Pieces[i]) * .86; if (e < d) { d = e; id = int(i); } }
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
  return L;
}
float3 panelE(Panel L, float2 s) {             // s in -1..1
  if (Night) { float r = length(s); return r > 1 ? 0 : L.e * lerp(1.25, .75, r * r); }
  float2 b = abs(frac(float2(s.x, s.y * 1.5) * .5 + .5 + float2(.5, .5)) - .5);
  float bar = min(abs(s.x) * 210, min(abs(s.y - .33) , abs(s.y + .33)) * 300);
  return bar < 9 ? L.e * .05 : L.e * lerp(1.12, .86, saturate(s.y * .5 + .5));
}
float3 room(float3 d) {                         // everything that is not the key: walls, ceiling, a far doorway
  if (Mode & 1) return 1;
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
  if (g == 1) return float3(.42, 5.2, 6.1);     // vermilion
  if (g == 2) return float3(4.9, 2.3, .42);     // lapis
  if (g == 3) return float3(5.0, 1.02, 2.05);   // viridian
  return Night ? float3(.10, .19, .42) : float3(13., 13.4, 13.8);  // ivory by night, black by day
}

float3 trace(float3 o, float3 d) {
  Panel L = key(); bool nee = !(Mode & 3); float3 T = 1, E = 0; float lastPdf = 0; bool counted = true;
  for (int depth = 0; depth < 48; depth++) {
    float t; int id;
    if (!march(o, d, 1e5, t, id)) {
      float tl; float2 s;
      if (!(Mode & 1) && hitPanel(o, d, tl, s, L)) { float w = counted ? 1 : lastPdf / (lastPdf + panelPdf(L, d, tl)); return E + T * panelE(L, s) * w; }
      return E + T * room(d);
    }
    float3 p = o + d * t;
    if (id == -1) {
      float3 n = normalGround(p.xy), tx, ty; if (dot(n, -d) < .02) n = normalize(n - d * (.03 + dot(n, d)));
      basis(n, tx, ty); float3 v = float3(dot(-d, tx), dot(-d, ty), dot(-d, n)); Sheet m = sheetAt(p.xy); float3 q = p + n * .0035;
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
      basis(n, tx, ty); const float eta = 1.52, rough = .022; float3 v = float3(dot(-d, tx), dot(-d, ty), dot(-d, n));
      float3 h = vndf(v, rough, rnd2()); float c = dot(v, h), F = fres(c, eta);
      lastPdf = 0; counted = true;
      if (rnd() < F) { float3 l = reflect(-v, h); if (l.z <= 0) { l.z = max(1e-3, -l.z); } d = normalize(tx * l.x + ty * l.y + n * l.z); o = p + n * .003; }
      else {
        float3 l = refract(-v, h, 1 / eta); d = normalize(tx * l.x + ty * l.y + n * min(l.z, -1e-3)); o = p - n * .003;
        // Random walk. Scattering is grey, so weighted tracking stays unbiased in every channel.
        const float SS = 8.0, SLIP = 19.0, M = 22.0; bool out_ = false;
        float exitT = leave(o, d, k);
        for (int e = 0; e < 4000; e++) {
          float s = -log(1 - rnd()) / M;
          if (s >= exitT) {
            p = o + d * exitT; n = normalOuter(p, k); basis(n, tx, ty); v = float3(dot(d, tx), dot(d, ty), dot(d, n)); if (v.z < 1e-3) v = normalize(float3(v.xy, 1e-3));
            h = vndf(v, rough, rnd2()); c = dot(v, h); F = fres(c, 1 / eta);
            if (rnd() < F) { l = reflect(-v, h); l.z = max(l.z, 1e-3); d = -normalize(tx * l.x + ty * l.y + n * l.z); o = p - n * .003; exitT = leave(o, d, k); continue; }
            l = refract(-v, h, eta); d = -normalize(tx * l.x + ty * l.y + n * min(l.z, -1e-3)); o = p + n * .003; out_ = true; break;
          }
          o += d * s; exitT -= s;
          bool body = clay(o, k) < 0; float g = Glyph.SampleLevel(Lin, (o.xy - PlateMin) / PlateSize, 0); bool inlay = g < 0 && o.z > 1.75 && !(Mode & 1);
          bool dark = Night && k.glaze == 0; float ss = inlay && !dark ? SLIP : body || inlay ? SS : 0; float3 sa = body ? float3(.0016, .0032, .0070) : glazeA(k.glaze);
          if (Mode & 1) sa = 0;
          else if (inlay) { sa = dark ? float3(6.0, 6.1, 6.2) : float3(.0012, .002, .004); }
          else if (body && k.glaze == 0 && !Night) sa = float3(.9, .95, 1.);
          // A sounding note: a small warm filament in the foot of the clay.
          if (body && k.light > 0 && o.z < .95) { float2 q = o.xy - k.p; if (dot(q, q) < 6.2) E += T * k.light * SoundPower * float3(1., .80, .56) / M; }
          float ps = ss / M;
          if (rnd() < ps) { float z = 1 - 2 * rnd(), r = sqrt(saturate(1 - z * z)), a = 2 * PI * rnd(); d = float3(r * cos(a), r * sin(a), z); exitT = leave(o, d, k); }
          else T *= saturate((M - ss - sa) / (M - ss));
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
[numthreads(8, 8, 1)] void Film(uint3 id : SV_DispatchThreadID) {
  if (id.x >= W || id.y >= H) return; float4 s = Sum[id.xy]; float3 h = s.rgb / max(s.a, 1) * Exposure;
  if (Mode & 1) { Out[id.xy] = float4(h, 1); return; }
  float Y = dot(h, float3(.2126, .7152, .0722)); h = lerp(h, Y, .16 * Y * Y / (3.4 + Y * Y)); float3 k = 4.5 * h; h = h * (k + .16) / (h * (k + 1.06) + .416);
  Out[id.xy] = float4(lerp(1.055 * pow(max(h, 0), 1 / 2.4) - .055, 12.92 * h, h < .0031308), 1);
}
