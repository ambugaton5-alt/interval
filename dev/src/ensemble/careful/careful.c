// Hears several strings at once, 20 ms at a time.
// The network and its weights are JIT-MPE by Yoshiyuki Kobayashi (2026), MIT licence, https://github.com/Frieve-A/jit-mpe. This is a small streaming version of it with no libraries.
// Every 20 ms it says, for each of 88 pitches from MIDI 21, how sure it is that the pitch sounded 0, 20, 40, 80 and 160 ms ago, and that it was struck 20, 40 and 80 ms ago.
// Build: clang --target=wasm32 -O3 -msimd128 -mnontrapping-fptoint -ffast-math -fno-builtin -nostdlib -Wl,--no-entry -Wl,--strip-all -o careful.wasm careful.c
#ifdef __wasm__
#define OUT(name) __attribute__((export_name(#name)))
#define IN(name) __attribute__((import_module("m"), import_name(#name)))
IN(cos) double cos(double); IN(sin) double sin(double); IN(pow) double pow(double, double); IN(log) double log(double);
#define floor __builtin_floor
#define ceil __builtin_ceil
#define sqrtf __builtin_sqrtf
static void zero(void *p, int n) { float *q = p; for (n >>= 2; n--;) *q++ = 0; }
static void copy(void *a, const void *b, int n) { float *q = a; const float *s = b; for (n >>= 2; n--;) *q++ = *s++; }
#else
#include <math.h>
#include <string.h>
#define OUT(name)
#define zero(p, n) memset(p, 0, n)
#define copy(a, b, n) memmove(a, b, n)
#endif
enum { B = 300, C = 24, D = 64, K = 18, O = 15, R = 16, N = 88, NUMBERS = 103389, SHORT = 4096, LONG = 16384, FROM = 0, TO = 72 }; // pitches above MIDI 92 are left out: no guitar is up there
#define PI 3.14159265358979323846
static float W[NUMBERS + 8]; static const float *mean, *sd, *l0w, *l0b, *dw[7], *dwb[7], *pw[7], *pwb[7], *gw, *gb, *nb, *iw, *ib, *ow, *ob, *nw, *nob, *wih, *whh, *bih, *bhh, *pwt, *pb, *pnb, *onw, *onb, *cal;
static const int off[O] = {0, 1, -1, 2, -2, 5, -5, 7, -7, 12, -12, 19, -19, 24, -24}, dil[7] = {1, 2, 4, 8, 16, 32, 64};
static int hb[K], rp, got, hop, n1, n2, lo1[B], ct1[B], lo2[B], ct2[B]; static float ring[LONG], w1[SHORT], w2[LONG], bw1[B * 96], bw2[B * 400], tw[LONG], x0[3][2][B], hist[7][2][C][B], mem[N][D], pres[N * 5], ons[N * 3], in[4096], re[LONG / 2], im[LONG / 2], mag[LONG / 2 + 1];
OUT(numbers) float *numbers(void) { return W; } OUT(input) float *input(void) { return in; } OUT(presence) float *presence(void) { return pres; } OUT(onsets) float *onsets(void) { return ons; }

static inline float ex(float x) { x = x < -87 ? -87 : x > 87 ? 87 : x; float y = x * 1.44269504f; int i = (int)(y + (y < 0 ? -.5f : .5f)); float f = (y - i) * .693147181f, p = 1 + f * (1 + f * (.5f + f * (.166666667f + f * (.0416666667f + f * (.00833333333f + f * .00138888889f))))); union { int i; float f; } u; u.i = (i + 127) << 23; return p * u.f; }
static inline float sig(float x) { return 1 / (1 + ex(-x)); }
static inline float th(float x) { return 1 - 2 / (1 + ex(2 * x)); }

static void fft(float *a, float *b, int n) {
  for (int i = 1, j = 0; i < n; i++) { int h = n >> 1; for (; j & h; h >>= 1) j ^= h; j ^= h; if (i < j) { float t = a[i]; a[i] = a[j]; a[j] = t; t = b[i]; b[i] = b[j]; b[j] = t; } }
  for (int L = 2; L <= n; L <<= 1) { int h = L >> 1, st = LONG / L; for (int i = 0; i < n; i += L) for (int k = 0; k < h; k++) { float c = tw[2 * k * st], s = tw[2 * k * st + 1], x = a[i + k + h] * c - b[i + k + h] * s, y = a[i + k + h] * s + b[i + k + h] * c; a[i + k + h] = a[i + k] - x; b[i + k + h] = b[i + k] - y; a[i + k] += x; b[i + k] += y; } }
}
/** Loudness of each frequency in the last `len` samples. */
static void spectrum(const float *w, int len, int n) {
  int h = n / 2, st = LONG / n; zero(re, 4 * h); zero(im, 4 * h); for (int i = 0; i < len; i++) { float v = ring[(rp - len + i + 2 * LONG) & (LONG - 1)] * w[i]; if (i & 1) im[i >> 1] = v; else re[i >> 1] = v; }
  fft(re, im, h); for (int k = 0; k <= h; k++) { int a = k & (h - 1), b = (h - k) & (h - 1); float er = .5f * (re[a] + re[b]), ei = .5f * (im[a] - im[b]), qr = .5f * (im[a] + im[b]), qi = -.5f * (re[a] - re[b]), c = k < h ? tw[2 * k * st] : -1, s = k < h ? tw[2 * k * st + 1] : 0, x = er + qr * c - qi * s, y = ei + qr * s + qi * c; mag[k] = sqrtf(x * x + y * y); }
}
static void window(float *w, int n, double fall, double rate) { int nf = (int)floor(fall * rate / 1000 + .5), nr = n - nf; double s = 0; for (int i = 0; i < n; i++) { double v = i < nr ? .5 * (1 - cos(PI * (i + .5) / nr)) : .5 * (1 + cos(PI * (i - nr + .5) / nf)); w[i] = v; s += v; } for (int i = 0; i < n; i++) w[i] /= s; }
static void bands(int n, double rate, int *lo, int *ct, float *w, int room) {
  double df = rate / n; for (int k = 0; k < B; k++) { double c = 21 + (k - 1) / 3., f0 = 440 * pow(2, (c - 69) / 12), fl = 440 * pow(2, (c - 1 / 3. - 69) / 12), fh = 440 * pow(2, (c + 1 / 3. - 69) / 12), sum = 0; float *q = w + k * room; int m = 0, a = (int)ceil(fl / df), z = (int)floor(fh / df); if (z > n / 2) z = n / 2;
    if ((fh - fl) / 2 > df) for (int j = a; j <= z && m < room; j++) { double f = j * df, u = (f - fl) / (f0 - fl), v = (fh - f) / (fh - f0), t = u < v ? u : v; if (t < 0) t = 0; q[m++] = t; sum += t; }
    if (sum > 0) { for (int j = 0; j < m; j++) q[j] /= sum; lo[k] = a; ct[k] = m; } else { double j = f0 / df; int j0 = (int)floor(j); q[0] = 1 - (j - j0); q[1] = j - j0; lo[k] = j0; ct[k] = 2; } }
}
OUT(reset) void reset(void) { zero(ring, sizeof ring); zero(hist, sizeof hist); zero(mem, sizeof mem); zero(x0, sizeof x0); rp = got = 0; }
/** Call once the numbers are in place. Returns the samples in one step. */
OUT(start) int start(double rate) {
  const float *p = W; const float **one[] = {&mean, &sd, &l0w, &l0b}; const int size[] = {2 * B, 2 * B, C * 42, C}; for (int i = 0; i < 4; i++) { *one[i] = p; p += size[i]; }
  for (int i = 0; i < 7; i++) { dw[i] = p; p += C * 21; dwb[i] = p; p += C; pw[i] = p; p += C * C; pwb[i] = p; p += C; }
  const float **two[] = {&gw, &gb, &nb, &iw, &ib, &ow, &ob, &nw, &nob, &wih, &whh, &bih, &bhh, &pwt, &pb, &pnb, &onw, &onb, &cal}; const int s2[] = {K * C * D, D, N * D, O * D * R, R, D * R, D, D, D, 3 * D * D, 3 * D * D, 3 * D, 3 * D, 5 * D, 5, N * 5, N * D * 3, N * 3, N * 5}; for (int i = 0; i < 19; i++) { *two[i] = p; p += s2[i]; }
  for (int k = 0; k < K; k++) { double h = k == 0 ? .5 : k == 1 ? 1 : k == 2 ? 1.5 : k - 1; hb[k] = 1 + (int)floor(36 * log(h) / log(2) + .5); } for (int k = 0; k < LONG / 2; k++) { tw[2 * k] = cos(2 * PI * k / LONG); tw[2 * k + 1] = -sin(2 * PI * k / LONG); }
  hop = (int)floor(rate * .02 + .5); n1 = (int)floor(rate * 4096 / 48000 + .5); n2 = (int)floor(rate * 16384 / 48000 + .5); if (n1 > SHORT) n1 = SHORT; if (n2 > LONG) n2 = LONG; window(w1, n1, 10, rate); window(w2, n2, 20, rate); bands(SHORT, rate, lo1, ct1, bw1, 96); bands(LONG, rate, lo2, ct2, bw2, 400); reset(); return hop;
}
static void step(void) {
  static float h[C][B], y[C][B], z[C][B], pad[B + 384], v[N][D];
  // A short and a long look at the sound that just ended, on a scale of thirds of a semitone.
  copy(x0[0], x0[1], sizeof x0[0] * 2); for (int i = 0; i < 2; i++) { spectrum(i ? w2 : w1, i ? n2 : n1, i ? LONG : SHORT); for (int k = 0; k < B; k++) { const float *q = i ? bw2 + k * 400 : bw1 + k * 96; float s = 0; int a = (i ? lo2 : lo1)[k], m = (i ? ct2 : ct1)[k]; for (int j = 0; j < m; j++) s += mag[a + j] * q[j]; x0[2][i][k] = ((float)log(1 + 1e4 * s) - mean[i * B + k]) / sd[i * B + k]; } }
  for (int c = 0; c < C; c++) { for (int k = 0; k < B; k++) y[c][k] = l0b[c]; for (int i = 0; i < 2; i++) for (int t = 0; t < 3; t++) { zero(pad, sizeof pad); copy(pad + 192, x0[t][i], 4 * B); for (int f = 0; f < 7; f++) { float w = l0w[((c * 2 + i) * 3 + t) * 7 + f]; const float *q = pad + 189 + f; for (int k = 0; k < B; k++) y[c][k] += w * q[k]; } } for (int k = 0; k < B; k++) h[c][k] = y[c][k] > 0 ? y[c][k] : 0; }
  for (int l = 0; l < 7; l++) {
    int d = dil[l]; for (int c = 0; c < C; c++) { for (int k = 0; k < B; k++) y[c][k] = dwb[l][c]; for (int t = 0; t < 3; t++) { zero(pad, sizeof pad); copy(pad + 192, t < 2 ? hist[l][t][c] : h[c], 4 * B); for (int f = 0; f < 7; f++) { float w = dw[l][(c * 3 + t) * 7 + f]; const float *q = pad + 192 + (f - 3) * d; for (int k = 0; k < B; k++) y[c][k] += w * q[k]; } } }
    copy(hist[l][0], hist[l][1], sizeof hist[l][0]); copy(hist[l][1], h, sizeof h);
    for (int c = 0; c < C; c++) { for (int k = 0; k < B; k++) z[c][k] = pwb[l][c]; for (int i = 0; i < C; i++) { float w = pw[l][c * C + i]; for (int k = 0; k < B; k++) z[c][k] += w * y[i][k]; } for (int k = 0; k < B; k++) h[c][k] += z[c][k] > 0 ? z[c][k] : 0; }
  }
  // Each pitch gathers its own harmonics.
  for (int p = 0; p < N; p++) { float *o = v[p]; for (int j = 0; j < D; j++) o[j] = gb[j] + nb[p * D + j]; for (int k = 0; k < K; k++) { int b = hb[k] + 3 * p; if (b < 0 || b >= B) continue; for (int c = 0; c < C; c++) { float x = h[c][b]; const float *w = gw + (k * C + c) * D; for (int j = 0; j < D; j++) o[j] += x * w[j]; } } for (int j = 0; j < D; j++) o[j] = o[j] > 0 ? o[j] : 0; }
  for (int p = FROM; p < TO; p++) {
    // Then it looks at the pitches it is easily confused with: neighbours, fourths, fifths, octaves, twelfths.
    float m[R], u[D], mu = 0, va = 0; copy(m, ib, sizeof m); for (int k = 0; k < O; k++) { int q = p + off[k]; if (q < 0 || q >= N) continue; const float *x = v[q]; for (int j = 0; j < D; j++) { float a = x[j]; if (a == 0) continue; const float *w = iw + (k * D + j) * R; for (int r = 0; r < R; r++) m[r] += a * w[r]; } } for (int r = 0; r < R; r++) m[r] = m[r] > 0 ? m[r] : 0;
    for (int j = 0; j < D; j++) { float s = v[p][j] + ob[j]; for (int r = 0; r < R; r++) s += ow[j * R + r] * m[r]; u[j] = s; mu += s; } mu /= D; for (int j = 0; j < D; j++) va += (u[j] - mu) * (u[j] - mu); va = 1 / sqrtf(va / D + 1e-5f); for (int j = 0; j < D; j++) u[j] = (u[j] - mu) * va * nw[j] + nob[j];
    // And it remembers: one memory for each pitch, so a string that is still ringing is not taken for a new one.
    float *s = mem[p], a[3 * D], b[3 * D]; for (int g = 0; g < 3 * D; g++) { float x = bih[g], q = bhh[g]; const float *wi = wih + g * D, *wh = whh + g * D; for (int j = 0; j < D; j++) { x += wi[j] * u[j]; q += wh[j] * s[j]; } a[g] = x; b[g] = q; }
    for (int j = 0; j < D; j++) { float r = sig(a[j] + b[j]), g = sig(a[D + j] + b[D + j]), n = th(a[2 * D + j] + r * b[2 * D + j]); s[j] = (1 - g) * n + g * s[j]; }
    for (int k = 0; k < 5; k++) { float q = pb[k] + pnb[p * 5 + k] + cal[p * 5 + k]; for (int j = 0; j < D; j++) q += pwt[k * D + j] * s[j]; pres[p * 5 + k] = q; } for (int k = 0; k < 3; k++) { float q = onb[p * 3 + k]; for (int j = 0; j < D; j++) q += onw[(p * D + j) * 3 + k] * s[j]; ons[p * 3 + k] = q; }
  }
}
/** Take n samples from input(). Returns 1 when a step was finished. */
OUT(push) int push(int n) { int f = 0; for (int i = 0; i < n; i++) { ring[rp] = in[i]; rp = (rp + 1) & (LONG - 1); if (++got >= hop) { got = 0; step(); f = 1; } } return f; }
