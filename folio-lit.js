(()=>{const I=()=>{if(document.getElementById("fo-defs"))return;if(!document.body){requestAnimationFrame(I);return}const e=document.createElementNS("http://www.w3.org/2000/svg","svg");e.id="fo-defs",e.setAttribute("aria-hidden","true"),e.setAttribute("style","position:absolute;width:0;height:0;overflow:hidden;pointer-events:none");const r=(t,m)=>'<linearGradient id="'+t+'" x1=".18" y1="0" x2=".82" y2="1">'+m.map(([a,c])=>'<stop offset="'+a+'" stop-color="'+c+'"/>').join("")+"</linearGradient>";e.innerHTML="<defs>"+r("fo-n-face",[[0,"#CEC8BD"],[.5,"#C4BEB3"],[1,"#B8B2A7"]])+r("fo-n-edge",[[0,"#D4CCC0"],[.3,"#8F897E"],[.55,"#1E1D1B"],[1,"#0C0C0B"]])+r("fo-d-edge",[[0,"#FFFEFA"],[.45,"#F4F0E8"],[1,"#B9B2A6"]])+'<mask id="fo-grain" maskContentUnits="objectBoundingBox"><image href="paper/folio/card-grain.webp" x="-.1" y="-.1" width="1.2" height="1.2" preserveAspectRatio="none"/></mask></defs>',document.body.appendChild(e)};I();const G=140,N="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_h; uniform vec2 u_wh; varying vec2 v_p; varying vec4 v_c; varying vec4 v_h; void main(){ v_p = a_pos; v_c = a_c; v_h = a_h; gl_Position = vec4(a_pos / u_wh * 2.0 - 1.0, 0.0, 1.0); }",U=`precision highp float;
varying vec2 v_p; varying vec4 v_c; varying vec4 v_h;
uniform float u_mode; uniform vec2 u_ko; uniform vec4 u_lp;
float sdBox(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + vec2(r); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdShape(vec2 q, float t, float s){
q /= s; float d;
if (t < 0.5) d = sdBox(q, vec2(11.7), 2.21);
else if (t > 1.5) { vec2 r = vec2(q.x - q.y, q.x + q.y) * 0.70710678; d = sdBox(r, vec2(11.57), 2.08); }
else if (t > 1.1) { vec2 h = abs(q); h -= 2.0 * min(dot(vec2(-0.8660254, 0.5), h), 0.0) * vec2(-0.8660254, 0.5); h -= vec2(clamp(h.x, -5.949, 5.949), 10.304); d = length(h) * sign(h.y) - 2.08; }
else d = length(q) - 13.0;
return d * s;
}
void main(){
vec2 q = v_p - v_c.xy;
float al = fract(v_h.x) * 2.0;
float h = floor(v_h.x) / 16.0;
if (u_mode < 0.5) {
vec2 ko = u_ko; float w = 0.32 + h * 0.36;
if (u_lp.w > 0.0) { h *= 1.42; ko = (u_lp.xy - v_c.xy) / u_lp.z; w = 0.40 + 1.65 * h * u_lp.w / u_lp.z; }
float occ = (1.0 - smoothstep(-w, w, sdShape(q + ko * h, v_c.z, v_c.w))) * al;
gl_FragColor = vec4(vec3(1.0 - occ), 1.0);
} else {
float d = sdShape(q, v_c.z, v_c.w) + (1.0 - al) * 16.0;
gl_FragColor = vec4(vec3(clamp((d + 8.0) / 32.0, 0.0, 1.0)), 1.0);
}
}`,O="attribute vec2 a_pos; attribute vec4 a_c; attribute vec4 a_r; attribute vec4 a_f; attribute vec4 a_k; attribute vec4 a_i; attribute vec4 a_g; attribute vec4 a_h; uniform vec2 u_res; uniform float u_dpr; varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h; void main(){ v_c = a_c; v_r = a_r; v_f = a_f; v_k = a_k; v_i = a_i; v_g = a_g; v_h = a_h; gl_Position = vec4(a_pos * u_dpr / u_res * 2.0 - 1.0, 0.0, 1.0); }",P=`precision highp float;
varying vec4 v_c; varying vec4 v_r; varying vec4 v_f; varying vec4 v_k; varying vec4 v_i; varying vec4 v_g; varying vec4 v_h;
uniform vec2 u_res; uniform vec2 u_size; uniform float u_dpr; uniform float u_unit; uniform float u_night; uniform float u_expo; uniform vec4 u_vp;
uniform sampler2D u_mask; uniform sampler2D u_paper;
uniform vec4 u_L[6]; uniform vec3 u_LC[6]; uniform float u_nL;
float sdBox(vec2 q, vec2 b, float r){ vec2 d = abs(q) - b + vec2(r); return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r; }
float sdShape(vec2 q, float t, float s){
q /= s; float d;
if (t < 0.5) d = sdBox(q, vec2(11.7), 2.21);
else if (t > 1.5) { vec2 r = vec2(q.x - q.y, q.x + q.y) * 0.70710678; d = sdBox(r, vec2(11.57), 2.08); }
else if (t > 1.1) { vec2 h = abs(q); h -= 2.0 * min(dot(vec2(-0.8660254, 0.5), h), 0.0) * vec2(-0.8660254, 0.5); h -= vec2(clamp(h.x, -5.949, 5.949), 10.304); d = length(h) * sign(h.y) - 2.08; }
else d = length(q) - 13.0;
return d * s;
}
vec3 pbrNeutral(vec3 c){
float ks = 0.80, pk = max(c.r, max(c.g, c.b));
if (pk < ks) return max(c, 0.0);
float d = 1.0 - ks, npk = 1.0 - d * d / (pk + d - ks);
c *= npk / pk;
return mix(c, vec3(npk), 1.0 - 1.0 / (0.15 * (pk - npk) + 1.0));
}
float ggx(vec3 n, vec3 l, float rough, float f0){
vec3 h = normalize(l + vec3(0.0, 0.0, 1.0)); float nh = clamp(dot(n, h), 0.0, 1.0), nl = clamp(dot(n, l), 0.0001, 1.0), nv = clamp(n.z, 0.0001, 1.0);
float a = rough * rough, a2 = a * a, dd = nh * nh * (a2 - 1.0) + 1.0;
float Vis = 0.5 / (nl * sqrt(nv * nv * (1.0 - a2) + a2) + nv * sqrt(nl * nl * (1.0 - a2) + a2));
return 3.14159265 * a2 / (3.14159265 * dd * dd) * Vis * (f0 + (1.0 - f0) * pow(1.0 - clamp(h.z, 0.0, 1.0), 5.0));
}
vec3 pageLight(vec2 q){
if (u_night > 0.5) { float t = length((q - u_vp.zw * vec2(0.24, 0.16)) / u_vp.zw / vec2(1.15, 0.75));
vec3 a = vec3(255., 248., 236.) / 255., b = vec3(241., 232., 218.) / 255., c = vec3(185., 177., 164.) / 255., d = vec3(124., 118., 109.) / 255., e = vec3(95., 91., 85.) / 255.;
return t < .22 ? mix(a, b, t / .22) : t < .5 ? mix(b, c, (t - .22) / .28) : t < .78 ? mix(c, d, (t - .5) / .28) : mix(d, e, min((t - .78) / .22, 1.)); }
vec2 d = vec2(0.62932, 0.777146);
return mix(vec3(1.0), vec3(0.93725, 0.92549, 0.90588), clamp((dot(q - u_vp.zw * 0.5, d) / dot(u_vp.zw, d) + 0.5 - 0.18) / 0.82, 0.0, 1.0));
}
vec3 studioEnv(vec3 n, vec3 L, float rough){
vec3 R = normalize(vec3(2.0 * n.z * n.xy, 2.0 * n.z * n.z - 1.0));
vec3 wDir = u_night > 0.5 ? normalize(vec3(L.xy * 0.65, max(L.z, 0.35) + 0.68)) : normalize(vec3(-0.36, 0.42, 0.83));
float dw = dot(R, wDir);
float edge = mix(0.90, 0.48, rough);
float soft = mix(0.065, 0.42, rough);
float box = smoothstep(edge - soft, edge + soft, dw) * mix(0.86, 0.20, rough * rough);
vec3 boxCol = mix(vec3(1.03, 1.01, 0.97), vec3(1.08, 0.91, 0.68), u_night);
float sky = smoothstep(-0.12, 0.88, R.z) * mix(0.15, 0.045, u_night);
vec3 skyCol = mix(vec3(0.96, 0.975, 1.00), vec3(0.74, 0.72, 0.70), u_night);
float fill = smoothstep(0.45, 0.95, dot(R, normalize(vec3(0.58, -0.54, 0.61)))) * mix(0.16, 0.055, u_night) * (1.0 - 0.55 * rough);
vec3 fillCol = mix(vec3(0.86, 0.91, 0.99), vec3(0.76, 0.80, 0.92), u_night);
float gnd = smoothstep(0.30, -0.22, R.z) * mix(0.46, 0.16, u_night);
vec3 gndCol = mix(vec3(0.92, 0.88, 0.80), vec3(0.18, 0.15, 0.12), u_night);
return boxCol * box * mix(0.96, 0.82, u_night) + skyCol * sky + fillCol * fill + gndCol * gnd;
}
vec3 shadeM(vec3 alb, vec3 n, vec3 L, float Ik, float ndl, float rough, float f0, vec3 specTint, float specGain, float envGain, float diffScale, vec3 bounce){
vec3 kCol = mix(vec3(1.03, 1.005, 0.97), vec3(1.06, 0.96, 0.84), u_night);
vec3 aCol = mix(vec3(0.97, 0.985, 1.01), vec3(0.96, 0.94, 0.91), u_night);
float nv = clamp(n.z, 0.001, 1.0);
float fres = f0 + (1.0 - f0) * pow(1.0 - nv, 4.4);
float kd = diffScale * (1.0 - fres * 0.42);
float wrapNdl = mix(ndl, max((dot(n, L) + 0.12) / 1.12, 0.0), 0.24);
vec3 amb = mix(aCol * mix(0.47, 0.18, u_night), mix(vec3(0.44, 0.41, 0.36), vec3(0.13, 0.11, 0.09), u_night), clamp(0.5 - 0.5 * n.z, 0.0, 1.0));
vec3 env = studioEnv(n, L, rough) * specTint * fres * envGain;
vec3 spec = kCol * specTint * ggx(n, L, rough, f0) * Ik * ndl * specGain;
vec3 rad = (alb * kd * (kCol * Ik * wrapNdl + amb) + spec + env) * u_expo + bounce;
return pow(clamp(pbrNeutral(rad), 0.0, 1.0), vec3(1.0 / 2.2));
}
vec3 shade(vec3 alb, vec3 n, vec3 L, float Ik, float ndl, float rough, float f0, vec3 bounce){
return shadeM(alb, n, L, Ik, ndl, rough, f0, vec3(1.0), mix(0.46, 0.40, u_night), 0.22, 1.0, bounce);
}
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float mnoise(vec2 p){
vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
return mix(mix(hash12(i), hash12(i + vec2(1.0, 0.0)), u.x), mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x), u.y);
}
float lum(vec3 c){ return dot(pow(c, vec3(2.2)), vec3(0.2126, 0.7152, 0.0722)); }
float lumL(vec3 c){ return dot(c, vec3(0.2126, 0.7152, 0.0722)); }
float ringAt(vec4 g, float d, float t){
if (g.x <= 0.0) return 0.0;
float aa = 0.5 / u_dpr, c = 1.0 - smoothstep(g.y * 0.5 - aa, g.y * 0.5 + aa, abs(d - g.x));
float dash = floor(g.z / 4096.0) / 16.0, gap = mod(g.z, 4096.0) / 16.0;
if (dash > 0.0) {
float tot = max(dash + gap, 0.5);
float nD = max(4.0, floor(6.2831853 * g.x / tot + 0.5));
float per = 6.2831853 * g.x / nD, dS = dash * per / tot;
float s = mod(t * g.x, per);
c *= smoothstep(-aa, aa, s) * (1.0 - smoothstep(dS - aa, dS + aa, s));
}
return c;
}
vec3 inkOf(float w){ return floor(vec3(w / 65536.0, mod(w / 256.0, 256.0), mod(w, 256.0))) / 255.0; }
float cr(float a, float b){ return (max(a, b) + 0.05) / (min(a, b) + 0.05); }
void main(){
vec2 p = gl_FragCoord.xy / u_dpr;
float sc = max(v_r.z, 0.05), s = v_c.w;
float matId = v_i.w;
vec2 q = (p - v_c.xy) * u_unit;
float sdp = sdShape(q, v_c.z, s) / u_unit, hs = v_f.w, aa = 0.5 / u_dpr;
float wallScale = matId > 4.5 ? 0.30 : (matId > 1.5 && matId < 2.5) ? 0.68 : 1.0;
vec2 wOff = vec2(1.18, -1.56) * clamp(sc, 0.65, 1.18) * wallScale;
float sdb = sdShape(q - wOff * u_unit, v_c.z, s) / u_unit;
float acTop = clamp(1.0 - (sdp - hs) * u_dpr, 0.0, 1.0);
float acBase = clamp(1.0 - (sdb - hs) * u_dpr, 0.0, 1.0);
float ac = max(acTop, acBase);
float isWall = clamp(acBase - acTop, 0.0, 1.0);
vec2 dp = (p - v_c.xy) / sc; float th = atan(dp.y, dp.x) + 3.14159265;
float m0 = 13.0 * (s / sc) / u_unit, dRing = m0 + sdp / sc;
float r1 = ringAt(v_g, dRing, th), r2 = ringAt(v_h, dRing, th), rg = max(r1, r2) * (1.0 - ac);
float a = max(ac, rg) * v_r.w;
if (a < 0.003) discard;
vec2 pS = v_r.xy + (p - v_c.xy) / sc;
vec2 uv = pS * u_dpr / u_res;
vec2 pg = u_vp.xy + vec2(p.x, u_size.y - p.y);
vec3 L = normalize(vec3(-0.48, 0.56, 0.67));
if (u_night > 0.5) { if (u_vp.z > 0.5) { vec3 d = vec3(u_vp.z * 0.24 - pg.x, pg.y - u_vp.w * 0.16, 150.0); L = normalize(d); } else L = normalize(vec3(-0.55, 0.68, 0.22)); }
float Ik = mix(0.54, 0.50, u_night) / L.z;
float inFace = clamp(0.5 - (sdp + 0.45) * u_dpr, 0.0, 1.0) * (1.0 - isWall);
float lab = texture2D(u_mask, uv).b * inFace;
vec2 ld = normalize(L.xy);
vec2 px = vec2(1.0) / u_res;
vec2 sL = ld * 0.85 * px;
vec2 sT = vec2(-ld.y, ld.x) * 0.75 * px;
float mUp = texture2D(u_mask, uv + sL).b * inFace;
float mDn = texture2D(u_mask, uv - sL).b * inFace;
float mL  = texture2D(u_mask, uv + sT).b * inFace;
float mR  = texture2D(u_mask, uv - sT).b * inFace;
float labInSh   = clamp(lab - mUp, 0.0, 1.0);
float labOutRim = clamp(mUp - lab, 0.0, 1.0);
float labOutDip = clamp(mDn - lab, 0.0, 1.0);
float labSeam   = clamp(max(max(mUp, mDn), max(mL, mR)) - lab, 0.0, 1.0);
vec2 lg = ld * (mUp - mDn) + vec2(-ld.y, ld.x) * (mL - mR);
float sk = hs > 0.05 ? (v_k.w > 0.5 ? smoothstep(-aa, aa, sdp) : 1.0 - smoothstep(hs - aa, hs + aa, abs(sdp + hs * 0.72))) * (1.0 - isWall) : 0.0;
vec4 pp = texture2D(u_paper, uv);
float skTex = sk * (1.0 - 0.14 * (pp.b - 0.5) - 0.05 * (1.0 - pp.a));
vec3 face = mix(v_f.rgb, v_k.rgb, clamp(skTex, 0.0, 1.0));
vec2 seed = fract(v_r.xy * vec2(0.0173, 0.0239)) * 131.0;
float ang = fract(sin(dot(v_r.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.28318;
float ca = cos(ang), sa = sin(ang);
mat2 rTok = mat2(ca, -sa, sa, ca);
vec2 loc = rTok * (q / max(s, 0.25));
float e = 0.35 * u_unit;
vec2 g = vec2(sdShape(q + vec2(e, 0.0), v_c.z, s) - sdShape(q - vec2(e, 0.0), v_c.z, s), sdShape(q + vec2(0.0, e), v_c.z, s) - sdShape(q - vec2(0.0, e), v_c.z, s));
g /= max(length(g), 1e-4);
float dIn = -(sdp - hs * step(0.5, v_k.w));
float fMx0 = max(v_f.r, max(v_f.g, v_f.b)), fMn0 = min(v_f.r, min(v_f.g, v_f.b));
float fChroma = (fMx0 - fMn0) / (fMx0 + 0.02);
float fLum0 = lumL(v_f.rgb);
float camb = 0.13;
float bevW = 1.70;
float bevTilt = 0.66;
float rFace = 0.44;
float f0Face = 0.044;
float specGain = mix(0.54, 0.48, u_night);
float envGain = 0.56;
float diffScale = 1.0;
vec3 specTint = vec3(1.0);
float coatW = 0.0;
float coatR = 0.14;
float coatF0 = 0.054;
vec3 subTint = vec3(0.0);
vec2 microN = vec2(0.0);
vec3 grainMod = vec3(1.0);
vec3 inkAlb = v_i.rgb;
float inkRgh = 0.40;
float inkF0 = 0.042;
float inkSpecGain = 0.42;
float inkEnvGain = 0.36;
float inkCoat = 0.0;
float inkDiff = 1.0;
vec3 inkLift = vec3(0.0);
float engraveAmt = 0.20;
float seamAmt = 0.12;
float toothCarry = 0.22;
float inDepth = 0.14;
if (matId < 0.5) {
if (fChroma > 0.24) {
float en = mnoise(loc * 2.2 + seed) * 0.6 + mnoise(loc * 5.2 + seed * 1.7) * 0.4;
grainMod = mix(vec3(0.96, 0.96, 0.95), vec3(1.04, 1.03, 1.02), en);
face *= grainMod;
camb = 0.14; bevW = 1.75; bevTilt = 0.68;
float b0 = 1.0 - smoothstep(0.0, bevW, dIn);
rFace = mix(0.36, 0.24, b0); f0Face = 0.048; specGain = 0.50; envGain = 0.42;
coatW = mix(0.52, 0.48, u_night); coatR = 0.17; coatF0 = 0.050;
microN = vec2(mnoise(loc * 2.8 + vec2(1.0, 0.0)) - mnoise(loc * 2.8 - vec2(1.0, 0.0)),
mnoise(loc * 2.8 + vec2(0.0, 1.0)) - mnoise(loc * 2.8 - vec2(0.0, 1.0))) * 0.025;
bool hiInk = lumL(v_i.rgb) > 0.35;
inkAlb = hiInk ? vec3(0.96, 0.93, 0.88) : vec3(0.015, 0.013, 0.011);
inkDiff = hiInk ? mix(1.0, 1.65, u_night) : 1.0;
inkLift = hiInk ? vec3(0.065, 0.062, 0.056) * u_night : vec3(0.0);
inkRgh = 0.36; inkF0 = 0.044; inkSpecGain = 0.44; inkEnvGain = 0.34; inkCoat = 0.65;
engraveAmt = 0.20; seamAmt = 0.12; toothCarry = 0.18; inDepth = 0.12;
} else if (fLum0 < 0.22) {
float eb = mnoise(vec2(loc.x * 0.55, loc.y * 5.6) + seed);
float eb2 = mnoise(vec2(loc.x * 1.35, loc.y * 11.5) + seed * 1.7);
float pore = smoothstep(0.72, 0.94, eb2);
grainMod = mix(vec3(0.90, 0.89, 0.88), vec3(1.16, 1.10, 1.02), eb) * (1.0 - 0.12 * pore);
face *= grainMod;
camb = 0.135; bevW = 1.75; bevTilt = 0.68;
float b0 = 1.0 - smoothstep(0.0, bevW, dIn);
rFace = mix(0.35, 0.23, b0) + 0.08 * pore;
f0Face = 0.045; specGain = 0.58; envGain = 0.74 * (1.0 - 0.30 * pore);
microN = vec2(-sa, ca) * ((eb - 0.5) * 0.065 + (eb2 - 0.5) * 0.075);
inkAlb = vec3(0.84, 0.79, 0.71);
inkRgh = 0.32; inkF0 = 0.048; inkSpecGain = 0.54; inkEnvGain = 0.62; inkCoat = 0.0;
engraveAmt = 0.24; seamAmt = 0.28; toothCarry = 0.26; inDepth = 0.18;
} else {
float bn = mnoise(loc * 0.70 + seed) * 0.60 + mnoise(loc * 2.1 + seed * 1.3) * 0.40;
float vein = sin(loc.x * 0.62 + bn * 3.4) * 0.5 + 0.5;
grainMod = mix(vec3(0.97, 0.95, 0.91), vec3(1.045, 1.02, 0.965), bn * 0.68 + vein * 0.32);
face *= grainMod;
camb = 0.135; bevW = 1.75; bevTilt = 0.64;
float b0 = 1.0 - smoothstep(0.0, bevW, dIn);
rFace = mix(0.32, 0.18, b0);
f0Face = 0.046; specGain = mix(0.52, 0.52, b0 * u_night); envGain = mix(0.62, 0.60, b0 * u_night);
diffScale = mix(1.0, 0.76, u_night);
subTint = vec3(0.020, 0.014, 0.006) * mix(1.0 - smoothstep(0.0, 2.5, dIn), 1.15 * (1.0 - smoothstep(0.0, 1.85, dIn)), u_night);
microN = -(pp.rg - 0.5) * 0.032 + vec2(mnoise(loc * 2.4 + vec2(1.0, 0.0)) - mnoise(loc * 2.4 - vec2(1.0, 0.0)),
mnoise(loc * 2.4 + vec2(0.0, 1.0)) - mnoise(loc * 2.4 - vec2(0.0, 1.0))) * 0.032;
inkAlb = vec3(0.004, 0.003, 0.002);
inkRgh = 0.78; inkF0 = 0.014; inkSpecGain = mix(0.24, 0.04, u_night); inkEnvGain = mix(0.14, 0.02, u_night); inkCoat = 0.0;
engraveAmt = 0.52; seamAmt = 0.06; toothCarry = 0.20; inDepth = 0.26;
}
} else if (matId < 1.5) {
float cn = mnoise(loc * 2.3 + seed) * 0.60 + mnoise(loc * 5.8 + seed * 1.9) * 0.40;
float b0 = 1.0 - smoothstep(0.0, 1.90, dIn);
grainMod = mix(vec3(0.965, 0.945, 0.935), vec3(1.035, 1.01, 1.00), cn);
face *= grainMod * mix(vec3(0.93, 0.82, 0.80) * mix(1.0, 0.90, b0 * 0.85), vec3(0.76, 0.63, 0.61) * mix(1.0, 1.40, b0), u_night);
camb = 0.15; bevW = 1.90; bevTilt = 0.70;
rFace = 0.35; f0Face = 0.046; specGain = mix(0.44, 0.54, u_night); envGain = mix(0.32, 0.42, u_night);
diffScale = mix(1.0, 1.18, u_night);
coatW = mix(0.95, 0.98, u_night); coatR = 0.14; coatF0 = 0.054;
subTint = vec3(0.055, 0.010, 0.004) * b0 * u_night;
microN = vec2(mnoise(loc * 3.0 + vec2(1.2, 0.0)) - mnoise(loc * 3.0 - vec2(1.2, 0.0)),
mnoise(loc * 3.0 + vec2(0.0, 1.2)) - mnoise(loc * 3.0 - vec2(0.0, 1.2))) * 0.022;
inkAlb = mix(vec3(0.98, 0.95, 0.89), vec3(1.0, 0.985, 0.95), u_night);
inkDiff = mix(1.08, 2.75, u_night);
inkLift = vec3(0.205, 0.198, 0.185) * u_night;
inkRgh = 0.32; inkF0 = 0.046; inkSpecGain = 0.46; inkEnvGain = 0.34; inkCoat = 0.92;
engraveAmt = 0.15; seamAmt = 0.24; toothCarry = 0.15; inDepth = 0.12;
} else if (matId < 2.5) {
float mg = mnoise(pS * 2.8 + vec2(3.1, 7.4)) - 0.5;
float pulp = 1.0 - mix(0.048, 0.032, u_night) * (pp.b - 0.5) + mix(0.028, 0.018, u_night) * pp.a + mg * mix(0.036, 0.022, u_night);
grainMod = vec3(pulp);
face *= grainMod;
camb = 0.062; bevW = 1.22; bevTilt = 0.54;
rFace = 0.86; f0Face = 0.018; specGain = 0.14; envGain = 0.08;
diffScale = mix(1.0, mix(1.16, 1.62, clamp(skTex, 0.0, 1.0)), u_night);
microN = -(pp.rg - 0.5) * mix(0.34, 0.20, u_night);
inkAlb = u_night > 0.5 ? vec3(0.92, 0.88, 0.80) : vec3(0.018, 0.016, 0.014);
inkDiff = mix(1.0, 1.72, u_night);
inkLift = vec3(0.075, 0.071, 0.063) * u_night;
inkRgh = 0.74; inkF0 = 0.022; inkSpecGain = 0.16; inkEnvGain = 0.08; inkCoat = 0.0;
engraveAmt = 0.44; seamAmt = 0.06; toothCarry = 0.68; inDepth = 0.24;
} else if (matId < 3.5) {
float lp = mnoise(loc * 1.85 + seed) * 0.58 + mnoise(loc * 4.6 + seed * 2.1) * 0.42;
float fleck = smoothstep(0.88, 0.97, mnoise(loc * 5.6 + seed * 3.1));
float b0 = 1.0 - smoothstep(0.0, 1.95, dIn);
grainMod = mix(vec3(0.95, 0.96, 0.98), vec3(1.05, 1.04, 1.02), lp);
face = face * grainMod * mix(mix(1.0, 0.90, b0 * 0.85), 0.72 * mix(1.0, 1.44, b0), u_night) + vec3(0.020, 0.024, 0.034) * fleck * (1.0 - sk);
camb = 0.16; bevW = 1.95; bevTilt = 0.72;
rFace = mix(0.25, 0.15, b0);
f0Face = 0.054; specGain = mix(0.52, 0.64, u_night); envGain = mix(0.36, 0.50, u_night);
diffScale = mix(1.0, 1.18, u_night);
coatW = mix(1.08, 1.10, u_night); coatR = 0.11; coatF0 = 0.062;
subTint = vec3(0.012, 0.034, 0.080) * b0 * u_night;
microN = vec2(mnoise(loc * 2.0 + vec2(1.0, 0.0)) - mnoise(loc * 2.0 - vec2(1.0, 0.0)),
mnoise(loc * 2.0 + vec2(0.0, 1.0)) - mnoise(loc * 2.0 - vec2(0.0, 1.0))) * 0.018;
inkAlb = mix(vec3(0.94, 0.95, 0.97), vec3(1.0, 1.0, 1.0), u_night);
inkDiff = mix(1.0, 2.82, u_night);
inkLift = vec3(0.215, 0.218, 0.226) * u_night;
inkRgh = 0.25; inkF0 = 0.052; inkSpecGain = 0.48; inkEnvGain = 0.36; inkCoat = 0.96;
engraveAmt = 0.16; seamAmt = 0.26; toothCarry = 0.16; inDepth = 0.11;
} else if (matId < 4.5) {
float br = mnoise(vec2(loc.x * 0.42, loc.y * 8.5) + seed) * 0.62 + mnoise(vec2(loc.x * 1.1, loc.y * 16.0) + seed * 1.4) * 0.38;
grainMod = vec3(0.925 + 0.15 * br);
face *= grainMod;
camb = 0.13; bevW = 1.65; bevTilt = 0.70;
float b0 = 1.0 - smoothstep(0.0, bevW, dIn);
rFace = mix(0.30, 0.19, b0);
f0Face = 0.52; diffScale = 0.62; specGain = 0.92; envGain = 1.25;
float mPeak = max(face.r, max(face.g, max(face.b, 0.05)));
specTint = mix(vec3(1.0), face / mPeak, 0.86);
microN = vec2(-sa, ca) * (br - 0.5) * 0.12;
inkAlb = vec3(0.020, 0.015, 0.010);
inkRgh = 0.78; inkF0 = 0.024; inkSpecGain = 0.20; inkEnvGain = 0.10; inkCoat = 0.0;
engraveAmt = 0.56; seamAmt = 0.08; toothCarry = 0.15; inDepth = 0.28;
} else {
float mg = mnoise(pS * 2.6 + vec2(5.2, 1.8)) - 0.5;
grainMod = vec3(1.0 - 0.024 * (pp.b - 0.5) + mg * 0.018);
face *= grainMod;
camb = 0.032; bevW = 0.72; bevTilt = 0.42;
rFace = 0.80; f0Face = 0.022; specGain = 0.20; envGain = 0.08;
diffScale = mix(1.0, mix(1.22, 1.56, clamp(skTex, 0.0, 1.0)), u_night);
microN = -(pp.rg - 0.5) * mix(0.16, 0.09, u_night);
inkAlb = v_i.rgb;
inkDiff = mix(1.0, lumL(v_i.rgb) > 0.25 ? 1.58 : 1.0, u_night);
inkLift = lumL(v_i.rgb) > 0.25 ? vec3(0.052, 0.049, 0.044) * u_night : vec3(0.0);
inkRgh = 0.64; inkF0 = 0.026; inkSpecGain = 0.22; inkEnvGain = 0.10; inkCoat = 0.0;
engraveAmt = 0.18; seamAmt = 0.04; toothCarry = 0.48; inDepth = 0.12;
}
if (fChroma <= 0.28 || lumL(v_i.rgb) <= 0.35) {
float yf0 = lumL(face), yi0 = lumL(inkAlb);
if (cr(yf0, yi0) < 4.5) {
vec3 cW0 = vec3(0.93, 0.90, 0.84), cB0 = vec3(0.014, 0.012, 0.010);
float cw0 = cr(yf0, lumL(cW0)), cb0 = cr(yf0, lumL(cB0));
inkAlb = cw0 >= cb0 ? cW0 : cB0;
}
}
face *= (1.0 - labSeam * seamAmt * 0.55 - labOutDip * engraveAmt * 0.20);
inkAlb *= mix(vec3(1.0), grainMod, toothCarry) * (1.0 - labInSh * engraveAmt * mix(0.22, 0.15, u_night));
vec3 n = vec3(q / (13.0 * s) * camb, 1.0);
float bev = 1.0 - smoothstep(0.0, bevW, dIn);
float bevCurve = bev * bev * (2.1 - 1.1 * bev);
n.xy += g * bevCurve * bevTilt;
n.xy += lg * inDepth * (1.0 - 0.22 * u_night) * (1.0 - isWall);
n.xy += microN * mix(1.0, toothCarry, lab);
n = normalize(n);
float edgeRoll = smoothstep(0.55, 1.0, bev) * clamp(-dot(g, ld), 0.0, 1.0) * (1.0 - isWall);
face *= (1.0 - 0.10 * edgeRoll);
float wallBot = clamp(1.0 + sdb / max(length(wOff), 0.25), 0.0, 1.0);
vec3 nWall = normalize(vec3(g * 0.88, 0.38));
vec3 nUse = normalize(mix(n, nWall, isWall));
float ndl = max(dot(nUse, L), 0.0);
vec3 rimB = vec3(0.0);
if (u_nL > 0.5) {
float rimW = max(1.0 - smoothstep(0.0, bevW + 0.25, dIn), isWall);
for (int j = 0; j < 6; j++) {
if (float(j) >= u_nL) break;
vec4 lp = u_L[j];
vec2 toL = lp.xy - p;
float d2 = dot(toL, toL);
if (d2 < 144.0 || lp.z < 0.01) continue;
float invD = inversesqrt(d2);
vec2 dirL = toL * invD;
float facing = max(dot(g, dirL), 0.0);
float att = lp.z / (1.0 + d2 / 3600.0);
rimB += u_LC[j] * att * (rimW * facing * mix(0.66, 1.38, u_night) + 0.08 * mix(0.35, 0.82, u_night) * max(dot(nUse.xy, dirL), 0.0));
}
}
vec3 pl = u_vp.z > 0.5 ? pageLight(pg) : vec3(1.0);
pl *= max(1.0, 0.76 * u_night / max(dot(pl, vec3(0.2126, 0.7152, 0.0722)), 1e-3));
float wallPly = 0.96 + 0.07 * mnoise(vec2(th * 8.0, wallBot * 4.5) + seed);
vec3 deepWall = v_f.rgb * mix(vec3(mix(0.56, 0.44, u_night)), pow(clamp(v_f.rgb, 0.02, 1.0), vec3(0.24)) * mix(0.68, 0.54, u_night), smoothstep(0.15, 0.55, fChroma));
float baseCrease = 1.0 - 0.16 * smoothstep(0.72, 1.0, wallBot);
vec3 wallAlb = deepWall * wallPly * mix(0.88, 1.04, wallBot) * baseCrease;
vec3 paperBounce = isWall * smoothstep(0.15, 0.82, wallBot) * (1.0 - 0.35 * smoothstep(0.84, 1.0, wallBot)) * mix(vec3(0.068, 0.062, 0.052), vec3(0.016, 0.013, 0.010), u_night) * (v_f.rgb * 0.45 + 0.55);
vec3 lipGlow = labOutRim * (1.0 - lab) * engraveAmt * mix(0.070, 0.046, u_night) * (face * 0.55 + 0.45) * mix(vec3(1.02, 1.00, 0.96), vec3(1.06, 0.94, 0.78), u_night);
vec3 coatAdd = vec3(0.0);
if (coatW > 0.01) {
float cF = coatF0 + (1.0 - coatF0) * pow(1.0 - clamp(nUse.z, 0.001, 1.0), 4.2);
vec3 cEnv = studioEnv(nUse, L, coatR) * cF * coatW;
vec3 cDir = vec3(ggx(nUse, L, coatR, coatF0) * Ik * ndl * coatW * 0.46);
float coatMask = mix(1.0 - 0.68 * isWall, inkCoat, lab);
coatAdd = (cEnv + cDir) * coatMask * u_expo;
}
vec3 surfAlb = mix(mix(face, wallAlb, isWall), inkAlb, lab);
float surfRgh = mix(mix(rFace, 0.60, isWall), inkRgh, lab);
float surfF0 = mix(mix(f0Face, 0.032, isWall), inkF0, lab);
vec3 surfSpecTint = mix(mix(specTint, vec3(1.0), isWall), vec3(1.0), lab);
float surfSpecGain = mix(mix(specGain, 0.30, isWall), inkSpecGain, lab);
float surfEnvGain = mix(mix(envGain, 0.24, isWall), inkEnvGain, lab);
float surfDiffScale = mix(mix(diffScale, 0.92, isWall), inkDiff, lab);
vec3 surfBounce = rimB * mix((v_f.rgb * 0.45 + 0.55) * mix(1.0, 1.35, isWall), vec3(0.24), lab) + paperBounce + subTint * (1.0 - isWall) * (1.0 - 0.5 * lab) + lipGlow + coatAdd + inkLift * lab * (1.0 - isWall);
vec3 plTok = mix(pl, mix(pl, vec3(1.0), 0.38 * u_night), lab * step(0.5, lumL(inkAlb)) * (1.0 - isWall));
vec3 cTok = shadeM(surfAlb, nUse, L, Ik, ndl, surfRgh, surfF0, surfSpecTint, surfSpecGain, surfEnvGain, surfDiffScale, surfBounce) * plTok;
vec3 rc = r2 > r1 ? inkOf(v_h.w) : inkOf(v_g.w);
vec3 nF = vec3(0.0, 0.0, 1.0), cR = shade(pow(rc, vec3(2.2)), nF, L, Ik, max(L.z, 0.0), 0.44, 0.044, vec3(0.0)) * pl;
gl_FragColor = vec4(mix(cTok, cR, rg / max(a / max(v_r.w, 1e-3), 1e-3)), a);
}`,E=e=>e.map(r=>Math.pow(r/255,2.2)),T={"196,190,179":[238,234,225],"142,136,126":[238,234,225],"228,94,66":[228,76,46],"240,105,74":[228,76,46],"94,142,226":[64,126,224],"134,169,236":[64,126,224],"36,34,31":[46,43,39],"46,43,39":[46,43,39],"44,41,37":[52,48,43],"50,36,32":[66,44,38],"223,176,74":[232,174,56],"240,181,68":[232,174,56],"125,187,132":[88,154,98]},M=e=>.2126*e[0]+.7152*e[1]+.0722*e[2],H=(e,r)=>{const t=[];try{for(const m of r.el.querySelectorAll(".udf-n-ring > *")){const a=getComputedStyle(m);if(a.display==="none"||a.visibility==="hidden"||a.stroke==="none"||parseFloat(a.strokeOpacity||"1")<.05)continue;const c=e.xf(m);if(!c)continue;const s=Math.hypot(c.a,c.b),v=(a.strokeDasharray||"none").split(/[ ,]+/).map(parseFloat).filter(o=>o>=0),u=(a.stroke.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/)||[0,0,0,0]).slice(1,4).map(o=>Math.round(+o)),y=o=>Math.min(4095,Math.round(o*16)),g=+m.getAttribute("r")||+m.getAttribute("data-r")||0;t.push([g*s,(parseFloat(a.strokeWidth)||1)*s,v.length>=2?y(v[0]*s)*4096+y(v[1]*s):0,u[0]*65536+u[1]*256+u[2]])}}catch{}return t};window.IntervalFolioLit={VS:N,FS:U,cardsInit(e,r){try{return this.cardsProg(e,r)}catch(t){return console.warn("[interval lit] lit cards off:",t&&t.message),null}},cardsProg(e,r){const t=e.createProgram();if(e.attachShader(t,r(e.VERTEX_SHADER,O)),e.attachShader(t,r(e.FRAGMENT_SHADER,P)),["a_pos","a_c","a_r","a_f","a_k","a_i","a_g","a_h"].forEach((a,c)=>e.bindAttribLocation(t,c,a)),e.linkProgram(t),!e.getProgramParameter(t,e.LINK_STATUS))throw new Error(e.getProgramInfoLog(t)||"link");const m={};return["u_res","u_size","u_dpr","u_unit","u_night","u_expo","u_vp","u_mask","u_paper","u_L","u_LC","u_nL"].forEach(a=>{m[a]=e.getUniformLocation(t,a)}),{p:t,u:m,buf:e.createBuffer()}},cards(e,r,t,m,a,c,s){const v=t.sheet&&t.vp&&t.night?c:.84,u=r.cards,y=(t.marks||[]).filter(i=>i.type<=2),g=t.livePrev,o=(s||[]).filter(i=>i.I>.01).slice(0,6);t.cv||(t.cv=document.createElement("canvas"),t.cv.className="ivl-over fo-cards",t.cv.setAttribute("aria-hidden","true"),t.over.before(t.cv),t.cvx=t.cv.getContext("2d"));for(const i of["left","top","width","height"])t.cv.style[i]!==t.glass.style[i]&&(t.cv.style[i]=t.glass.style[i]);(t.cv.width!==t.cw||t.cv.height!==t.ch)&&(t.cv.width=t.cw,t.cv.height=t.ch,t.cvSig="");const w=o.map(i=>Math.round(i.k.x)+","+Math.round(i.k.y)+","+Math.round(i.I*40)).join(";"),A=[t.geoSig,t.night?"n":"d",v,t.vp?t.vp.join(","):"",t.W,t.H,w,g?Array.prototype.join.call(g,","):""].join("|");if(A===t.cvSig){for(const i of y)i.glass&&i.fill&&i.el&&!i.el.classList.contains("fo-lit")&&i.el.classList.add("fo-lit");return}t.cvSig=A;const _=[],F=new Set;y.forEach((i,l)=>{if(!i.glass||!i.fill)return;if(i.fo===void 0){const S=getComputedStyle(i.shapeEl).stroke||"";i.fo=/url\(/.test(S)?1:0}const n=l*10,h=g&&g.length>=n+10,R=h?g[n]:i.x,f=h?g[n+1]:i.y,p=h?g[n+5]:1,d=h?g[n+3]*(t.mMed||i.M)/i.M:1;if(p<.01)return;const L=i.fill.map(Math.round).join(),C=t.night&&T[L]||i.fill;let b=i.skc||C;if(i.fo&&M(b)<M(C)&&(b=C),i.rings===void 0&&(i.rings=H(t,i),t.night&&(L==="196,190,179"||L==="142,136,126")))for(const S of i.rings)(S[3]===156*65536+150*256+139||S[3]===125*65536+119*256+110)&&(S[3]=196*65536+191*256+183);const W=[0,1].map(S=>i.rings[S]||[0,0,0,0]),k=i.el&&i.el.classList,V=k&&(k.contains("is-mini")||k.contains("is-dim")||k.contains("k-ghost"))?5:k&&k.contains("t-pn")?2:k&&(k.contains("k-tonic")||k.contains("s-dia")||i.type===0||i.type===2)?1:k&&(k.contains("t-b")||k.contains("s-hex")||i.type===1.25)?3:k&&(k.contains("t-a")||k.contains("t-ab"))?4:0,z=E(C),B=E(b),D=E(i.ink||C),q=Math.max(i.M*1.4*d+(i.sw||0)+7,...i.rings.slice(0,2).map(S=>(S[0]+S[1])*d+2)),j=[R,t.H-f,i.type,i.M/(t.mMed||i.M)*d,i.x,t.H-i.y,d,p,z[0],z[1],z[2],(i.sw||0)/2*d,B[0],B[1],B[2],i.po?1:0,D[0],D[1],D[2],V,...W[0],...W[1]];for(const[S,Y]of[[-1,-1],[1,-1],[-1,1],[-1,1],[1,-1],[1,1]])_.push(R+S*q,t.H-f+Y*q,...j);F.add(i.el)});for(const i of t.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))F.has(i)||i.classList.remove("fo-lit");for(const i of F)i.classList.contains("fo-lit")||i.classList.add("fo-lit");const x=_.length/30;if(e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,t.cw,t.ch),e.enable(e.SCISSOR_TEST),e.scissor(0,0,t.cw,t.ch),e.clearColor(0,0,0,0),e.clear(e.COLOR_BUFFER_BIT),e.disable(e.SCISSOR_TEST),x){e.useProgram(u.p);const i=u.u;e.uniform2f(i.u_res,t.cw,t.ch),e.uniform2f(i.u_size,t.W,t.H),e.uniform1f(i.u_dpr,t.dpr),e.uniform1f(i.u_unit,t.unit),e.uniform1f(i.u_night,t.night?1:0),e.uniform1f(i.u_expo,v);const l=t.sheet&&t.vp;e.uniform4f(i.u_vp,l?l[0]:0,l?l[1]:0,l?l[2]:0,l?l[3]:0),e.uniform1i(i.u_mask,0),e.uniform1i(i.u_paper,2);const n=new Float32Array(24),h=new Float32Array(18);o.forEach((f,p)=>{n[p*4]=f.k.x,n[p*4+1]=t.H-f.k.y,n[p*4+2]=f.I,n[p*4+3]=f.lift||0;const d=f.k.fill?E(t.night&&T[f.k.fill.map(Math.round).join()]||f.k.fill):[1,.72,.42],L=Math.max(d[0],d[1],d[2],.05),C=(L-Math.min(d[0],d[1],d[2]))/L,b=Math.min(1,C*.65);h[p*3]=1*(1-b)+d[0]/L*b,h[p*3+1]=.72*(1-b)+d[1]/L*.85*b,h[p*3+2]=.42*(1-b)+d[2]/L*.75*b}),e.uniform4fv(i.u_L,n),e.uniform3fv(i.u_LC,h),e.uniform1f(i.u_nL,o.length),e.bindBuffer(e.ARRAY_BUFFER,u.buf),e.bufferData(e.ARRAY_BUFFER,new Float32Array(_),e.DYNAMIC_DRAW);const R=120;e.vertexAttribPointer(0,2,e.FLOAT,!1,R,0);for(let f=1;f<=7;f++)e.enableVertexAttribArray(f),e.vertexAttribPointer(f,4,e.FLOAT,!1,R,8+(f-1)*16);e.drawArrays(e.TRIANGLES,0,x);for(let f=1;f<=7;f++)e.disableVertexAttribArray(f);e.bindBuffer(e.ARRAY_BUFFER,r.quad),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0)}t.cvx.clearRect(0,0,t.cw,t.ch),t.cvx.drawImage(m,0,a,t.cw,t.ch,0,0,t.cw,t.ch)},cardsOff(e){if(e.svg)for(const r of e.svg.querySelectorAll(".udf-n.fo-lit, .fw-visit.fo-lit"))r.classList.remove("fo-lit");e.cv&&(e.cv.remove(),e.cv=null,e.cvSig="")},glsl:[`uniform sampler2D u_sun;
uniform float u_live;
uniform vec4 u_vp;
uniform float u_expo;
uniform float u_vnight;
const float FW = 0.0082;
const float TOE = 1.65;
vec3 pbrNeutral(vec3 c){
float ks = 0.80, pk = max(c.r, max(c.g, c.b));
if (pk < ks) return max(c, 0.0);
float d = 1.0 - ks, npk = 1.0 - d * d / (pk + d - ks);
c *= npk / pk;
return mix(c, vec3(npk), 1.0 - 1.0 / (0.15 * (pk - npk) + 1.0));
}
vec3 pageLight(vec2 q){
if (u_vnight > 0.5) { float t = length((q - u_vp.zw * vec2(0.24, 0.16)) / u_vp.zw / vec2(1.15, 0.75));
vec3 a = vec3(255., 248., 236.) / 255., b = vec3(241., 232., 218.) / 255., c = vec3(185., 177., 164.) / 255., d = vec3(124., 118., 109.) / 255., e = vec3(95., 91., 85.) / 255.;
return t < .22 ? mix(a, b, t / .22) : t < .5 ? mix(b, c, (t - .22) / .28) : t < .78 ? mix(c, d, (t - .5) / .28) : mix(d, e, min((t - .78) / .22, 1.)); }
vec2 d = vec2(0.62932, 0.777146);
return mix(vec3(1.0), vec3(0.93725, 0.92549, 0.90588), clamp((dot(q - u_vp.zw * 0.5, d) / dot(u_vp.zw, d) + 0.5 - 0.18) / 0.82, 0.0, 1.0));
}`,`  if (u_vnight > 0.5 && u_vp.z > 0.5) { vec2 g = u_vp.xy + vec2(p.x, u_size.y - p.y); ko = vec2(u_vp.z * 0.24 - g.x, g.y - u_vp.w * 0.16) / 150.0; }
  float dF = sdfAt(pu);
  float mS = mix(m, 1.0 - smoothstep(-0.6, 0.4, dF), u_live);
  vec3 Vk = vec3(1.0) - (1.0 - mS) * (vec3(1.0) - mix(vec3(smoothstep(-wK, wK, sdfAt(pu + ko * TH))), texture2D(u_sun, uv).rgb, u_live));
  float aoC = 1.0 - smoothstep(-0.35, mix(2.1, 2.8, u_vnight), dF);
  float aoB = 1.0 - smoothstep(-0.7, mix(9.6, 12.0, u_vnight), dF);
  float ao = 1.0 - (1.0 - mS) * clamp(aoC * mix(0.54, 0.64, u_vnight) + aoB * mix(0.24, 0.36, u_vnight), 0.0, mix(0.70, 0.82, u_vnight));`,"    Vk = min(vec3(1.0), Vk + outd * max(0.0, dip - full));",`  if (u_vp.z > 0.5) { win = 1.0; if (u_vnight > 0.5) { vec2 g = u_vp.xy + vec2(p.x, u_size.y - p.y);
    Lk = normalize(vec3(u_vp.z * 0.24 - g.x, g.y - u_vp.w * 0.16, 150.0)); Ik = 0.75 / Lk.z; ndk = clamp(dot(n, Lk), 0.0, 1.0); ao *= 0.43; } }`,"  rad *= mix(u_expo, mix(0.84, 0.76, u_vnight), icov);","  if (u_vp.z > 0.5) col *= mix(pageLight(u_vp.xy + vec2(p.x, u_size.y - p.y)), vec3(1.0), 0.36 * u_vnight * icov);",`float hwR = max(hw * 0.65, 0.56 * u_unit);
float rN = (1. - u_K.y) * (1. - smoothstep(hwR - aa * 0.6, hwR + aa * 0.6, abs(sdA + 0.42 * u_unit)));
cut = max(cut, rN); float rg = max(ring, rN) * (1. - lab);
float n2 = 0.;
for (int i = 0; i < 8; i++) n2 += texture2D(u_mask, (pS + 0.95 * vec2(cos(float(i) * .785398), sin(float(i) * .785398))) * u_dpr / u_res).b;
float brW = mix(2.25, 1.15, u_night);
float br = clamp(max(u_K.y, 1.0 - u_night) * exp(-rd / brW) - cut, 0., 1.) * aaIn, bq = clamp(n2 / 6.2 - cut, 0., 1.) * aaIn;
vec3 em = vec3(1., .32, .06), go = vec3(1., .72, .28);
seen *= mix(vec3(1.), vec3(1., .78, .46), rg) * mix(1., .62, rg * u_night);
body += (mix(em, go, br) * br * (mix(.55, .24, u_night) + mix(.75, .32, u_night) * br) + mix(em, go, bq) * bq * (.12 + .26 * bq) + em * .018 * lobe * lobe * exp(-2.2 * (thick - 1.))) * E * mix(4.15, .12, u_night);`,`float ie = ik.a * (1. - ik.a) * 4. * smoothstep(.06, .28, ik.a);
icov = clamp(icov + ie * (.34 * (vnoise(p * 1.9 + 3.7) - .5) + (1. - u_vnight) * .055) - ik.a * (.065 * (vnoise(rot(1.1) * p * .45) - .5) + .06 * fib), 0., 1.);`,`if (ty < 2.5) { float hw = TH + .24 * L.w; l = normalize(vec3(-q / max(length(q), 1e-3) * max(sd, 0.4), hw));
  direct = on * phi * vis * FW * hw / (sd * sd + hw * hw) * max(dot(nl, l), 0.) / max(l.z, .08) * mix(.82, 1., u_night) * clamp(sd * u_dpr / u_unit, 0., 1.); }`,`glowS *= mix(.3, 1., ifilm);
float yg = dot(alb * glowD + glowS, vec3(.2126, .7152, .0722)), tf = yg / (yg + TOE * u_vnight * dot(rad, vec3(.2126, .7152, .0722)) + 1e-6);
glowD *= tf; glowS *= tf;`,"lampC = mix(vec3(1., .8, .55), mix(vec3(1., .82, .64), vec3(1., .56, .27), neutral), u_night);",`if (u_Rk.w > 0.05 && u_K.z < 0.5) {
  float rMx = max(u_Rk.r, max(u_Rk.g, u_Rk.b)), rMn = min(u_Rk.r, min(u_Rk.g, u_Rk.b));
  float dyed = step(0.28, (rMx - rMn) / (rMx + 0.02));
  if (dyed < 0.5 || u_night < 0.5) {
    float hw = u_Rk.w * u_unit, ra = 0.55 * u_unit;
    float rg = (u_K.w > 0.5 ? smoothstep(-0.5 * ra, 0.5 * ra, sdA) : 1.0 - smoothstep(hw - ra, hw + ra, abs(sdA))) * (1.0 - lab);
    vec3 rl = u_Rk.rgb * mix(0.85, 0.5, u_night) + trans * u_Rk.rgb * 0.6;
    rl = pbrNeutral(rl);
    lit = mix(lit, rl, rg * mix(1.0, 0.35, dyed)); rest = mix(rest, u_Rk.rgb, rg);
  }
}`],rim(e,r,t,m){const a=m.night&&T[t.fill.map(Math.round).join()]||t.fill;let c=t.skc||a;t.fo&&M(c)<M(a)&&(c=a);const s=E(c);e.uniform4f(r.rk||(r.rk=e.getUniformLocation(r,"u_Rk")),s[0],s[1],s[2],(t.sw||0)/2)},lamp:[1,.59,.24],dye:[1,.35],W:[[1,.8,.55],[1,.62,.3]],live(e,r,t,m,a,c,s){const v=r.live,u=a.unit,y=Math.min(2,a.dpr),g=a.night,o=[-.48,.56,.67],w=[o[0]/o[2],o[1]/o[2]],A=g&&a.sheet&&a.vp,_=A?[(A[2]*.24-A[0])*u,(a.H-A[3]*.16+A[1])*u,150*u,70*u]:[0,0,1,0],F=[[Math.max(1,Math.round(a.W*y)),Math.max(1,Math.round(a.H*y))],[a.W,a.H]];["tSun","tField"].forEach((l,n)=>{a[l]&&a[l+"Z"]===F[n].join("x")||(a[l]||(a[l]=t()),e.activeTexture(e.TEXTURE4),e.bindTexture(e.TEXTURE_2D,a[l]),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,F[n][0],F[n][1],0,e.RGBA,e.UNSIGNED_BYTE,null),m(),a[l+"Z"]=F[n].join("x"))});const x=new Float32Array(s*6*10),i=[-1,-1,1,-1,-1,1,-1,1,1,-1,1,1];for(let l=0,n=0;l<s;l++){const h=l*10,R=c[h]*u,f=(a.H-c[h+1])*u,p=c[h+3],d=c[h+4],L=15.6*p+26+(A?Math.hypot(_[0]-R,_[1]-f)/_[2]*1.6+2*_[3]/_[2]:Math.hypot(w[0],w[1]))*d,C=Math.round(Math.min(60,d)*16)+Math.min(.4995,Math.max(0,c[h+5])*.5);for(let b=0;b<6;b++)x[n++]=R+i[b*2]*L,x[n++]=f+i[b*2+1]*L,x[n++]=R,x[n++]=f,x[n++]=c[h+2],x[n++]=p,x[n++]=C,x[n++]=c[h+6],x[n++]=c[h+7],x[n++]=c[h+8]}e.useProgram(v.p),e.bindBuffer(e.ARRAY_BUFFER,v.buf),e.bufferData(e.ARRAY_BUFFER,x,e.DYNAMIC_DRAW),e.vertexAttribPointer(0,2,e.FLOAT,!1,40,0),e.enableVertexAttribArray(1),e.vertexAttribPointer(1,4,e.FLOAT,!1,40,8),e.enableVertexAttribArray(2),e.vertexAttribPointer(2,4,e.FLOAT,!1,40,24),e.uniform2f(v.u.u_wh,a.W*u,a.H*u),e.uniform2f(v.u.u_ko,w[0],w[1]),e.uniform4fv(v.u.u_lp||(v.u.u_lp=e.getUniformLocation(v.p,"u_lp")),_),e.bindFramebuffer(e.FRAMEBUFFER,r.fb),e.disable(e.SCISSOR_TEST),e.enable(e.BLEND),e.blendEquation(v.min),e.blendFunc(e.ONE,e.ONE),e.clearColor(1,1,1,1),["tSun","tField"].forEach((l,n)=>{e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,a[l],0),e.viewport(0,0,F[n][0],F[n][1]),e.clear(e.COLOR_BUFFER_BIT),e.uniform1f(v.u.u_mode,n),s&&e.drawArrays(e.TRIANGLES,0,s*6)}),e.disable(e.BLEND),e.blendEquation(e.FUNC_ADD),e.clearColor(0,0,0,0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.disableVertexAttribArray(1),e.disableVertexAttribArray(2),e.bindBuffer(e.ARRAY_BUFFER,r.quad),e.vertexAttribPointer(0,2,e.FLOAT,!1,0,0)},liveStep(e,r){const t=this.marks||[],m=new Map;let a=!1;try{for(const o of document.getAnimations()){const w=o.effect&&o.effect.target;if(!w||!this.svg.contains(w))continue;const A=o.playState==="running"||o.pending;for(const _ of[w,w.parentNode])m.set(_,m.get(_)||A)}}catch{}const c=new Float32Array(t.length*10);let s=0,v=null;for(const o of t){if(o.type>2)continue;let w=o.x,A=o.y,_=1,F=1;const x=m.get(o.el),i=o.shapeEl&&m.get(o.shapeEl);if((x!==void 0||i!==void 0)&&o.shapeEl&&!o.sounding&&o.w0>0){(x||i)&&(a=!0);const p=o.shapeEl.getBoundingClientRect();v=v||this.area.getBoundingClientRect(),w=p.left+p.width/2-v.left,A=p.top+p.height/2-v.top,_=Math.max(.05,p.width/o.w0),F=(parseFloat(getComputedStyle(o.el).opacity)||0)*(parseFloat(getComputedStyle(o.shapeEl).opacity)||0)/(o.a0>.05?o.a0:1)}const l=s*10,n=o.el&&o.el.classList,h=!!(n&&n.contains("is-small")),R=!!(n&&(n.contains("is-mini")||n.contains("is-dim")||n.contains("k-ghost"))),f=!!(n&&n.contains("t-pn"));c[l]=w,c[l+1]=A,c[l+2]=o.type,c[l+3]=_*o.M/(this.mMed||o.M||1),c[l+4]=(h?.12:R?r*.36:f?r*.76:r)+Math.max(0,_-1)*G,c[l+5]=h?Math.min(.14,F*.14):Math.min(1,F),s++}const u=s+"|"+this.W+"x"+this.H+"|"+(this.night?"n":"d"),y=this.livePrev;let g=u===this.liveSig&&!!y;for(let o=0;g&&o<s*10;o++)c[o]!==y[o]&&(g=!1);return g||(this.liveSig=u,this.livePrev=c,e.live(this,c,s),this.valid=null),a},sheetStep(){const e=performance.now();if(!(e-(this.sheetAt||-1e9)<1500)){this.sheetAt=e;let s=!0,v=this.host.parentElement,u=null;for(;v;v=v.parentElement){if(v.classList.contains("iv")){u=v;break}const y=getComputedStyle(v);if(y.backgroundColor!=="rgba(0, 0, 0, 0)"||y.backgroundImage!=="none"){s=!1;break}}this.sheetIv=s?u:null,!!this.sheetIv!=!!this.sheet&&(this.sheet=!!this.sheetIv,this.valid=null)}if(!this.sheet)return;const r=this.area.getBoundingClientRect(),t=this.sheetIv.getBoundingClientRect(),m=s=>Math.round(s/32)*32,a=[m(r.left-t.left),m(r.top-t.top),Math.round(t.width),Math.round(t.height)],c=a.join(",");c!==this.vpSig&&(this.vpSig=c,this.vp=a,this.valid=null)}}})();
