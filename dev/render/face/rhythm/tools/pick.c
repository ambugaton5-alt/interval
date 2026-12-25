// A tortoiseshell plectrum on air above paper, seen from straight above, lit by the study's window (upper left). out.f32: w*h*4 floats, colour times cover, cover.
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
typedef struct { float x, y, z; } V; static V v(float x, float y, float z) { V r = {x, y, z}; return r; } static V add(V a, V b) { return v(a.x+b.x,a.y+b.y,a.z+b.z); } static V mul(V a, float k) { return v(a.x*k,a.y*k,a.z*k); } static float dot(V a, V b) { return a.x*b.x+a.y*b.y+a.z*b.z; } static V norm(V a) { return mul(a, 1/sqrtf(dot(a,a))); }
static float smax(float a, float b, float k) { float h = fmaxf(k - fabsf(a-b), 0)/k; return fmaxf(a,b) + h*h*k*.25f; }
// outline: three wide arcs, soft shoulders above, a rounder point below (y up)
static float outline(float x, float y) { float top = sqrtf(x*x + (y+2.35f)*(y+2.35f)) - 3.12f, ax = fabsf(x), side = sqrtf((ax+2.02f)*(ax+2.02f) + (y-.86f)*(y-.86f)) - 2.97f, l = sqrtf((x+2.02f)*(x+2.02f)+(y-.86f)*(y-.86f))-2.97f, r = sqrtf((x-2.02f)*(x-2.02f)+(y-.86f)*(y-.86f))-2.97f; (void)side; float tip = smax(l, r, .34f); return smax(tip, top, .52f); }
static unsigned s0 = 7; static float rnd(void) { s0 ^= s0 << 13; s0 ^= s0 >> 17; s0 ^= s0 << 5; return (s0 >> 8) / 16777216.f; }
static float hash(int x, int y, int z) { unsigned h = x*374761393u + y*668265263u + z*2147483647u; h = (h ^ (h >> 13)) * 1274126177u; return ((h ^ (h >> 16)) & 0xffffff) / 16777215.f; }
static float noise(float x, float y, float z) { int i = floorf(x), j = floorf(y), k = floorf(z); float a = x-i, b = y-j, c = z-k; a=a*a*(3-2*a); b=b*b*(3-2*b); c=c*c*(3-2*c); float r = 0; for (int q = 0; q < 8; q++) r += hash(i+(q&1), j+(q>>1&1), k+(q>>2)) * ((q&1)?a:1-a) * ((q>>1&1)?b:1-b) * ((q>>2)?c:1-c); return r; }
static float fbm(float x, float y, float z) { return .55f*noise(x,y,z)+.28f*noise(2.1f*x+3,2.1f*y,2.1f*z)+.17f*noise(4.3f*x,4.3f*y+9,4.3f*z); }
int main(int c, char **a) {
  int night = c > 2 && atoi(a[2]), W = 512, H = 512, SP = 320; float sc = 1.42f; float *o = calloc(W*H*4, sizeof(float)); FILE *f;
  V key = night ? norm(v(-.50f,.42f,.75f)) : norm(v(-.46f,.56f,.69f)); float keyR = night ? .10f : .30f, amb = night ? .26f : .30f, kI = night ? 2.7f : 1.05f; V kc = night ? v(1.f,.80f,.55f) : v(1.f,.965f,.90f), ac = night ? v(.55f,.50f,.62f) : v(.86f,.92f,1.f);
  for (int j = 0; j < H; j++) for (int i = 0; i < W; i++) { float R=0,G=0,B=0,A=0; for (int s = 0; s < SP; s++) {
    float x = ((i + rnd())/W*2-1)*sc, y = (1-(j + rnd())/H*2)*sc - .14f, d = outline(x, y);
    // a light direction in the window
    float ph = 6.2831853f*rnd(), rr = sqrtf(rnd())*keyR*1.6f; V up = norm(v(0,0,1)), t = norm(v(key.y,-key.x,0)), b2 = v(key.y*t.z-key.z*t.y, key.z*t.x-key.x*t.z, key.x*t.y-key.y*t.x); (void)up; V L = norm(add(key, add(mul(t, rr*cosf(ph)), mul(b2, rr*sinf(ph)))));
    if (d < 0) { // on the plectrum: a flat slab, thumbed smooth, with a rounded, buffed edge
      float e = .0025f, gx = outline(x+e,y)-outline(x-e,y), gy = outline(x,y+e)-outline(x,y-e), g = sqrtf(gx*gx+gy*gy)+1e-6f; gx/=g; gy/=g; float w = .15f, q = fminf(1, fmaxf(0, 1 + d/w)), slope = q*q*1.5f; float wob = .035f*(noise(x*2.2f, y*2.2f, 3)-.5f), wob2 = .035f*(noise(x*2.2f+7, y*2.2f, 5)-.5f); V n = norm(v(gx*slope - x*.045f + wob, gy*slope - y*.045f - .05f + wob2, 1));
      float m = fbm(x*1.9f+5.2f, y*1.9f-3.1f, 1.7f), m2 = fbm(x*3.2f-4, y*3.2f+2, 4.1f), k = fminf(1, fmaxf(0, (m*.8f+m2*.32f - .535f)*4.6f)); k = k*k*(3-2*k);
      V dark = v(.020f,.0085f,.0055f), amber = v(.40f,.125f,.018f), base = add(mul(dark, 1-k), mul(amber, k)); float thin = q*q; base = add(mul(base, 1), mul(v(.20f,.075f,.014f), thin*.55f)); // light gathers in the thin edge
      float nl = fmaxf(0, dot(n, L)), F0 = .045f; V E = v(0,0,1), h = norm(add(L, E)); float nh = fmaxf(0, dot(n,h)); (void)nh;
      // light through the celluloid: some comes in at the window side and leaves on the far edge
      float through = .22f*fmaxf(0, -(gx*key.x+gy*key.y))*thin;
      V col = mul(v(base.x*kc.x,base.y*kc.y,base.z*kc.z), kI*(nl*.95f + through*(night?6.f:3.f))); col = add(col, mul(v(base.x*ac.x,base.y*ac.y,base.z*ac.z), amb*(1+.4f*n.y)));
      // the polish: the room mirrored in the surface
      V r = add(mul(n, 2*n.z), v(0,0,-1)); float cs = dot(norm(r), key), fr = F0 + (1-F0)*powf(1-fmaxf(0,n.z), 5), pane = 1/(1+expf(-(cs - cosf(night?.20f:.42f))*(night?260:70))); float sky = .5f+.5f*r.y; col = add(col, mul(kc, fr*pane*(night?15.f:7.2f))); col = add(col, mul(ac, fr*amb*(.6f+1.1f*sky)));
      R += col.x; G += col.y; B += col.z; A += 1; }
    else { // paper: how much of the window the plectrum hides, and the soft dark right under it
      float z = .34f - .10f*(y < 0 ? -y : 0), px = x + L.x/L.z*z, py = y + L.y/L.z*z, hid = outline(px, py) < 0 ? 1 : 0; A += hid*(night ? .60f : .46f); float near = expf(-d*7.f)*.10f; if (!hid) A += near; }
  } float *p = o + (j*W+i)*4; p[0]=R/SP; p[1]=G/SP; p[2]=B/SP; p[3]=A/SP; }
  f = fopen(a[1], "wb"); fwrite(o, 4, W*H*4, f); fclose(f); return 0; }
