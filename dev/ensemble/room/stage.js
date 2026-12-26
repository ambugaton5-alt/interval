// The band on a stage you look down on. Every player is a piece of glazed clay on paper with a lamp inside, like the pieces on the neck.
// One piece holds four controls: nearer to you is louder, left and right is left and right, off the stage is sitting out, and a tap opens the player. A printed cross marks where the mix has everybody.
// The clay is traced once for a picture and again only while something moves. The lamps are worked out every frame, from what each player strikes and what that note is to the chord.
const FOV = 26 * Math.PI / 180, R = .205, H = .13, BACK = -1.16, FRONT = .44, SIDE = 1.42, FEW = 9;
const VERT = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}`;
const SHARED = `#version 300 es
precision highp float; precision highp int;
uniform vec2 size; uniform vec3 eye, right, up, ahead; uniform float zoom; uniform vec2 shift; uniform vec4 at[${FEW}]; uniform int many;
vec3 ray(vec2 px){vec2 q=(px-.5*size)/size.y*2.; q-=shift; return normalize(ahead+(q.x*right+q.y*up)*zoom);}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
const TRACE = SHARED + `
layout(location=0) out vec4 A; layout(location=1) out vec4 B;
const float R=${R.toFixed(3)},H=${H.toFixed(3)},C=.046;
float puck(vec3 p,vec4 a){p-=a.xyz; p.y-=H*.5; vec2 d=vec2(length(p.xz)-R+C,abs(p.y)-H*.5+C); return length(max(d,0.))+min(max(d.x,d.y),0.)-C;}
float map(vec3 p){float d=1e3; for(int i=0;i<many;i++) d=min(d,puck(p,at[i])); return d;}
vec3 normal(vec3 p){vec2 e=vec2(.0012,0.); return normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));}
float soft(vec3 p,vec3 l,float k){float r=1.,t=.012; for(int i=0;i<34;i++){float d=map(p+l*t); r=min(r,.5+.5*d/(k*t)); if(r<0.) break; t+=clamp(d,.012,.09); if(t>1.5) break;} r=max(r,0.); return r*r*(3.-2.*r);}
void main(){
  vec3 d=ray(gl_FragCoord.xy); float tp=-eye.y/d.y; vec3 hit=eye+d*tp; float t=max(0.,(H+.2-eye.y)/d.y); int id=0; vec3 p; bool on=false;
  for(int i=0;i<44;i++){p=eye+d*t; float q=map(p); if(q<.0009){on=true;break;} t+=q; if(t>tp) break;}
  vec3 nn=vec3(0,1,0); if(on){nn=normal(p); float b=1e3; for(int i=0;i<many;i++){float q=puck(p,at[i]); if(q<b){b=q;id=i+1;}}} else p=hit;
  vec3 sun=normalize(vec3(-.62,.82,-.52)); float lit=soft(p+nn*.004,sun,.17)*max(0.,dot(nn,sun));
  float ao=1.; if(id==0){for(int i=0;i<many;i++){float e=length(p.xz-at[i].xz)-R; float h=at[i].y; ao*=1.-.62*exp(-max(e,0.)*(16./(1.+h*22.)))/(1.+h*9.);}} else ao=.62+.38*smoothstep(0.,H,p.y-at[id-1].y);
  A=vec4(nn,float(id)); B=vec4(p,lit*.94+ao*2.); B.w=floor(clamp(ao,0.,1.)*255.)+min(lit,.999);
}`;
const SHOW = SHARED + `
uniform sampler2D A,B; uniform vec4 lamp[${FEW}]; uniform float asleep[${FEW}], day, room, picked; uniform vec4 pool; out vec4 color;
const float R=${R.toFixed(3)},H=${H.toFixed(3)};
vec3 film(vec3 x){x*=.92; return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){
  ivec2 q=ivec2(gl_FragCoord.xy); vec4 a=texelFetch(A,q,0),b=texelFetch(B,q,0); vec3 n=a.xyz,p=b.xyz; int id=int(a.w+.5); float ao=floor(b.w)/255.,lit=fract(b.w)/.999;
  vec3 v=normalize(eye-p), sun=normalize(vec3(-.62,.82,-.52)), key=mix(vec3(.066,.064,.066),vec3(1.62,1.55,1.42),day), sky=mix(vec3(.030,.030,.032),vec3(.67,.645,.60),day);
  float grain=noise(p.xz*210.)*.5+noise(p.xz*74.)*.5; vec3 paper=vec3(.735,.712,.672)*(1.+(grain-.5)*.075), alb=paper; float gloss=0.;
  // where the stage ends the sheet is a step lower
  float off=max(max(${(BACK + .16).toFixed(2)}-.16*pow(max(0.,1.-p.x*p.x/${(SIDE * SIDE).toFixed(3)}),.65)-p.z,abs(p.x)-${SIDE.toFixed(2)}),0.); 
  if(id>0){ float s=asleep[id-1]; alb=mix(vec3(.80,.755,.675),vec3(.40,.38,.35),s); gloss=1.-.55*s; alb*=1.+(noise(p.xz*46.+float(id)*9.)-.5)*.05; } else alb*=1.-.13*smoothstep(0.,.02,off);
  vec3 L=(key*lit+sky*ao*(.55+.45*n.y))*(id>0?mix(2.3,1.,day):1.);
  // your own light: how much room the band leaves you
  float d=length((p.xz-pool.xy)*vec2(1.,1.12)); float rim=1.-smoothstep(pool.z*.80,pool.z*1.04,d); L+=mix(vec3(.23,.18,.115),vec3(.42,.33,.20),day)*rim*(id==0?1.:max(0.,.35+.65*n.y))*ao*(1.-.35*d/max(pool.z,.01));
  vec3 e=vec3(0.),spec=vec3(0.); float sunny=1.+.9*day;
  for(int i=0;i<many;i++){ vec4 l=lamp[i]; if(l.w<.004) continue; vec3 c=l.rgb*l.w*sunny, to=vec3(at[i].x,at[i].y+H*.45,at[i].z)-p; float r=length(p.xz-at[i].xz);
    if(id==i+1){ float top=smoothstep(.2,.9,n.y), core=exp(-r*r*17.); e+=c*(top*(.34+1.25*core)+(1.-top)*(.62+.5*smoothstep(H,0.,p.y-at[i].y))); e+=l.w*l.w*core*top*vec3(.42,.36,.26)*1.2; }
    else { float g=max(r-R,0.); if(id==0){ float foot=exp(-g*17.)*1.15+.055/(.045+g*g*3.6)*.42; L+=c*foot*ao*1.15; } else { float dd=dot(to,to); L+=c*max(0.,dot(n,normalize(to)))*.030/(.02+dd)*1.6; } } }
  if(id>0){ vec3 h=normalize(sun+v); float f=.04+.96*pow(1.-max(0.,dot(n,v)),5.); spec=key*lit*pow(max(0.,dot(n,h)),190.)*5.*gloss+f*sky*gloss*1.3; vec3 w=reflect(-v,n); spec+=mix(vec3(.05,.055,.07),vec3(.42,.42,.40),day)*gloss*.35*smoothstep(.55,.62,w.y)*smoothstep(.98,.9,w.y)*smoothstep(.35,.0,abs(w.x+.45)); if(picked==float(id)) L*=1.12; }
  vec3 col=alb*L*.62+e+spec; vec2 u=gl_FragCoord.xy/size; col*=1.-.16*dot(u-.5,u-.5)*2.; col=film(col); col=pow(col,vec3(1./2.2)); col+=(hash(gl_FragCoord.xy+room)-.5)/255.; color=vec4(col,1.);
}`;
export const HOME = { drums: [0, -.80], bass: [-.60, -.42], gtr: [.60, -.42], gtr2: [1.08, .02], keys: [-1.08, .02], keys2: [-1.05, -.82], lead: [1.06, -.84] }, WING = { drums: 0, bass: -.72, gtr: .72, gtr2: 1.24, keys: -1.24, keys2: -1.2, lead: 1.16 };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), tick = ms => { try { navigator.vibrate?.(ms); } catch { /* no motor */ } };
/** From a place to a loudness and back. The cross is 0 dB, the back edge is -18, and as near as anybody may come is +8. */
const loudness = (h, z) => z < h ? -18 * ((h - z) / (h - BACK)) ** 1.15 : 8 * (z - h) / (FRONT - h), depth = (h, db) => db < 0 ? h - (h - BACK) * (Math.min(18, -db) / 18) ** (1 / 1.15) : h + (FRONT - h) * Math.min(1, db / 8), REACH = .85;
export class Stage {
  /** on: { move(id, { db, pan, off }, done), tap(id), room(x, done) } */
  constructor(el, { on = {}, haptics = true } = {}) {
    Object.assign(this, { el, on, haptics, P: [], day: 0, room: .6, lamps: {}, dirty: true, hold: null, chosen: null }); el.classList.add('stagebox'); el.innerHTML = '<canvas></canvas><svg class="print" aria-hidden="true"></svg><div class="tags"></div>'; this.canvas = el.querySelector('canvas'); this.svg = el.querySelector('svg'); this.tags = el.querySelector('.tags');
    const g = this.gl = this.canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); this.plain = !g || !g.getExtension('EXT_color_buffer_float'); if (this.plain) el.classList.add('plain'); else this.build(); new ResizeObserver(() => this.fit()).observe(el); this.fit();
    el.addEventListener('pointerdown', e => this.down(e)); el.addEventListener('pointermove', e => this.move(e)); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, e => this.up(e));
  }
  build() { const g = this.gl, make = (v, f) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, v], [g.FRAGMENT_SHADER, f]]) { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(x)); g.attachShader(p, x); } g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p)); const loc = {}; return { p, u: k => loc[k] ??= g.getUniformLocation(p, k) }; }; this.trace = make(VERT, TRACE); this.show = make(VERT, SHOW); this.fb = g.createFramebuffer(); this.tex = [g.createTexture(), g.createTexture()]; }
  players(L) {
    this.P = L.slice(0, FEW - 1).map(p => { const h = HOME[p.id] || [0, -.4], was = this.P.find(q => q.id === p.id); return { ...p, h, x: was?.x ?? h[0], z: was?.z ?? h[1], y: 0, tx: was?.tx ?? h[0], tz: was?.tz ?? h[1], ty: 0, vx: 0, vz: 0, db: 0, pan: 0, off: false }; });
    this.tags.innerHTML = ''; for (const p of this.P) { const b = p.tag = document.createElement('button'); b.className = 'tag'; b.type = 'button'; b.dataset.id = p.id; b.innerHTML = `<span class="mark">${p.icon || ''}</span><span class="nm">${p.name}</span><span class="say" aria-hidden="true"></span>`; b.addEventListener('keydown', e => this.key(p, e)); b.addEventListener('click', e => { if (e.detail === 0) this.on.tap?.(p.id); }); this.tags.append(b); this.speak(p); } this.print(); this.dirty = true;
  }
  /** Put somebody where these numbers say. */
  set(id, { db = 0, pan = 0, off = false }, now = false) { const p = this.P.find(q => q.id === id); if (!p || this.hold?.p === p) return; Object.assign(p, { db, pan, off }); [p.tx, p.tz] = off ? [WING[id] ?? p.h[0], BACK - .24] : [clamp(p.h[0] + pan * REACH, -SIDE + .1, SIDE - .1), depth(p.h[1], db)]; if (now) { p.x = p.tx; p.z = p.tz; } this.speak(p); this.print(); this.dirty = true; }
  glow(id, rgb, v) { const l = this.lamps[id] ||= { c: [1, .8, .5], v: 0 }; if (v >= l.v * .55) l.c = rgb; l.v = Math.min(1.5, Math.max(l.v, v)); }
  setRoom(x) { this.room = x; this.print(); }
  words(p) { const db = Math.round(p.db), s = Math.abs(p.pan) < .06 ? '' : (Math.abs(p.pan) < .35 ? 'a little ' : Math.abs(p.pan) > .8 ? 'hard ' : '') + (p.pan < 0 ? 'left' : 'right'); return p.off ? p.away || 'Sits out' : [db ? (db > 0 ? '+' : '−') + Math.abs(db) + ' dB' : 'As mixed', s].filter(Boolean).join(', '); }
  speak(p) { if (!p.tag) return; p.tag.setAttribute('aria-label', `${p.name}. ${this.words(p)}. Arrow keys move them, Enter opens them.`); p.tag.querySelector('.say').textContent = this.words(p); p.tag.classList.toggle('off', p.off); }

  // ---- The camera ----
  fit() {
    const w = this.el.clientWidth || 300, h = this.el.clientHeight || 300; this.w = w; this.h = h; const s = Math.min(2.5, Math.max(2, devicePixelRatio || 1), Math.sqrt(1.9e6 / (w * h))) * (this.fine ?? 1); this.canvas.width = Math.round(w * s); this.canvas.height = Math.round(h * s); this.scale = s; const wide = w / h, TILT = (wide < .9 ? 74 : wide < 1.25 ? 67 : 57) * Math.PI / 180, need = Math.max(1.62 / wide, 1.02), dist = need / Math.tan(FOV / 2); this.ahead = [0, -Math.sin(TILT), -Math.cos(TILT)]; this.up_ = [0, Math.cos(TILT), -Math.sin(TILT)]; const c = [0, 0, wide < 1.25 ? .03 : .01]; this.eye = c.map((v, i) => v - this.ahead[i] * dist); this.zoom = Math.tan(FOV / 2);
    if (this.gl && !this.plain) { const g = this.gl; for (const t of this.tex) { g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, this.canvas.width, this.canvas.height, 0, g.RGBA, g.FLOAT, null); for (const k of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, k, g.NEAREST); for (const k of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, k, g.CLAMP_TO_EDGE); } g.bindFramebuffer(g.FRAMEBUFFER, this.fb); this.tex.forEach((t, i) => g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0 + i, g.TEXTURE_2D, t, 0)); g.drawBuffers([g.COLOR_ATTACHMENT0, g.COLOR_ATTACHMENT1]); if (g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE) { this.plain = true; this.el.classList.add('plain'); } g.bindFramebuffer(g.FRAMEBUFFER, null); } this.print(); this.dirty = true;
  }
  /** A place in the room, in pixels of the page. */
  project(x, y, z) { const v = [x - this.eye[0], y - this.eye[1], z - this.eye[2]], f = v[0] * this.ahead[0] + v[1] * this.ahead[1] + v[2] * this.ahead[2], u = v[0] * this.up_[0] + v[1] * this.up_[1] + v[2] * this.up_[2]; return [this.w / 2 + v[0] / f / this.zoom * this.h / 2, this.h / 2 - u / f / this.zoom * this.h / 2, this.h / 2 / f / this.zoom]; }
  ground(px, py, y = 0) { const a = (px - this.w / 2) / (this.h / 2) * this.zoom, b = (this.h / 2 - py) / (this.h / 2) * this.zoom, d = [a, this.ahead[1] + b * this.up_[1], this.ahead[2] + b * this.up_[2]], t = (y - this.eye[1]) / d[1]; return [this.eye[0] + d[0] * t, this.eye[2] + d[2] * t]; }
  /** What is printed on the paper: the edge of the stage, a cross for everybody, and how far your light goes. */
  print() {
    if (!this.w) return; const pt = (x, z) => this.project(x, 0, z).slice(0, 2).map(v => v.toFixed(1)).join(','), edge = []; for (let i = 0; i <= 40; i++) { const a = Math.PI * (1 + i / 40); edge.push(pt(Math.cos(a) * SIDE, BACK + .16 + Math.sin(a) * .16 * (Math.abs(Math.sin(a)) ** .3))); } const L = [`<path d="M${pt(-SIDE, .98)}L${edge.join('L')}L${pt(SIDE, .98)}"/>`]; for (const p of this.P) { const [x, z] = p.h; if (Math.hypot(p.tx - x, p.tz - z) < R * 1.35) continue; L.push(`<path class="x" d="M${pt(x - .055, z - .055)}L${pt(x + .055, z + .055)}M${pt(x - .055, z + .055)}L${pt(x + .055, z - .055)}"/>`); }
    const r = this.reach(), arc = []; for (let i = 0; i <= 48; i++) { const a = Math.PI + Math.PI * i / 48; arc.push(pt(Math.cos(a) * r, YOU[1] + Math.sin(a) * r / 1.12)); } L.push(`<path class="ring" d="M${arc.join('L')}"/>`); this.svg.setAttribute('viewBox', `0 0 ${this.w} ${this.h}`); this.svg.innerHTML = L.join('');
  }
  reach() { return .36 + .62 * this.room; }

  // ---- Your hand ----
  at(e) { const b = this.el.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
  near(px, py) { let best = null; for (const p of this.P) { const [x, y, s] = this.project(p.x, H * .7, p.z), d = Math.hypot(px - x, (py - y) * 1.15), r = Math.max(30, R * s * 1.25); if (d < r && (!best || d < best.d)) best = { p, d }; } return best?.p; }
  down(e) {
    if (e.button) return; const [px, py] = this.at(e), p = this.near(px, py); if (p) { this.el.setPointerCapture(e.pointerId); const [gx, gz] = this.ground(px, py, H * .7); this.hold = { id: e.pointerId, p, dx: p.x - gx, dz: p.z - gz, px, py, moved: false, was: { db: p.db, pan: p.pan, off: p.off } }; p.tag.focus({ preventScroll: true }); e.preventDefault(); return; }
    const [gx, gz] = this.ground(px, py), d = Math.hypot(gx - YOU[0], (gz - YOU[1]) * 1.12); if (Math.abs(d - this.reach()) < .17 && gz < YOU[1] + .05) { this.el.setPointerCapture(e.pointerId); this.hold = { id: e.pointerId, ring: true, d: d - this.reach() }; this.el.classList.add('ringing'); e.preventDefault(); } else if (d < .3) this.on.tap?.('you');
  }
  move(e) {
    const [px, py] = this.at(e), H_ = this.hold; if (!H_ || H_.id !== e.pointerId) { if (e.pointerType === 'mouse') { const [gx, gz] = this.ground(px, py), d = Math.hypot(gx - YOU[0], (gz - YOU[1]) * 1.12), p = this.near(px, py); this.el.style.cursor = p ? 'grab' : Math.abs(d - this.reach()) < .1 && gz < YOU[1] + .05 ? 'ns-resize' : d < .3 ? 'pointer' : ''; } return; }
    if (H_.ring) { const [gx, gz] = this.ground(px, py), x = clamp((Math.hypot(gx - YOU[0], (gz - YOU[1]) * 1.12) - H_.d - .36) / .62, 0, 1); if (Math.round(x * 10) !== Math.round(this.room * 10) && this.haptics) tick(4); this.setRoom(x); this.on.room?.(x, false); return; }
    const p = H_.p; if (!H_.moved && Math.hypot(px - H_.px, py - H_.py) < (e.pointerType === 'mouse' ? 4 : 8)) return; if (!H_.moved) { H_.moved = true; p.ty = .07; this.el.classList.add('moving'); p.tag.classList.add('held'); if (this.haptics) tick(6); }
    const fine = e.shiftKey ? .25 : 1, [gx, gz] = this.ground(H_.px + (px - H_.px) * fine, H_.py + (py - H_.py) * fine, H * .7); this.place(p, gx + H_.dx, gz + H_.dz);
  }
  /** Somebody at a place on the paper: which loudness and which side that is, with a small pull toward the cross. */
  place(p, x, z) {
    x = clamp(x, -SIDE - .22, SIDE + .22); z = clamp(z, BACK - .3, FRONT); const off = z < BACK - .04 || Math.abs(x) > SIDE + .04; if (off !== p.off && this.haptics) tick(18); let snap = false; if (!off) { if (Math.abs(x - p.h[0]) < .05 && Math.abs(z - p.h[1]) < .05) { snap = p.db !== 0 || p.pan !== 0 || p.off; [x, z] = p.h; } else if (Math.abs(x - p.h[0]) < .035) x = p.h[0]; } if (snap && this.haptics) tick(10);
    for (const q of [...this.P, ME]) if (q !== p) { const dx = x - q.x, dz = z - q.z, d = Math.hypot(dx, dz), least = 2 * R + .015; if (d < least && d > 1e-4) { x = q.x + dx / d * least; z = q.z + dz / d * least; } }
    p.tx = x; p.tz = z; p.off = off; p.db = off ? p.db : clamp(loudness(p.h[1], z), -18, 8); p.pan = off ? p.pan : clamp((x - p.h[0]) / REACH, -1, 1); if (Math.abs(p.db) < .3) p.db = 0; this.speak(p); this.print(); this.on.move?.(p.id, { db: p.db, pan: p.pan, off: p.off }, false); this.dirty = true;
  }
  up(e) { const h = this.hold; if (!h || h.id !== e.pointerId) return; this.hold = null; this.el.classList.remove('moving', 'ringing'); if (h.ring) return this.on.room?.(this.room, true); const p = h.p; p.ty = 0; p.tag.classList.remove('held'); if (!h.moved) { const now = performance.now(); clearTimeout(p.wait); if (now - (p.tapped || 0) < 320) { p.tapped = 0; this.home(p); } else { p.tapped = now; const away = p.off || p.db || p.pan; if (away) p.wait = setTimeout(() => this.on.tap?.(p.id), 260); else this.on.tap?.(p.id); } return; } if (this.haptics) tick(12); this.on.move?.(p.id, { db: p.db, pan: p.pan, off: p.off }, true, h.was); if (p.off) this.set(p.id, p); this.dirty = true; }
  home(p) { const was = { db: p.db, pan: p.pan, off: p.off }; this.set(p.id, { db: 0, pan: 0, off: false }); if (this.haptics) tick(10); this.on.move?.(p.id, { db: 0, pan: 0, off: false }, true, was); }
  key(p, e) { const s = e.shiftKey ? .5 : 2, m = { ArrowUp: [-s, 0], ArrowDown: [s, 0], ArrowLeft: [0, -.1], ArrowRight: [0, .1] }[e.key], was = { db: p.db, pan: p.pan, off: p.off }; if (m) { const o = { db: clamp(Math.round((p.db + m[0]) * 2) / 2, -18, 8), pan: clamp(p.pan + m[1], -1, 1), off: false }; this.set(p.id, o); this.on.move?.(p.id, o, true, was); } else if (e.key === 'Home') this.home(p); else if (e.key === 'Delete' || e.key === 'Backspace') { const o = { db: p.db, pan: p.pan, off: !p.off }; this.set(p.id, o); this.on.move?.(p.id, o, true, was); } else return; e.preventDefault(); e.stopPropagation(); }

  // ---- The picture ----
  frame(dt, still = false) {
    // A device that can't keep up gets a coarser picture of the clay, never a late one of your finger.
    if (!still && !this.plain) { this.pace = (this.pace ?? 1 / 60) * .97 + dt * .03; this.since = (this.since || 0) + 1; if (this.pace > 1 / 36 && this.since > 150 && (this.fine ?? 1) > .45) { this.fine = (this.fine ?? 1) * .72; this.since = 0; this.pace = 1 / 60; this.fit(); } }
    let busy = this.dirty; for (const p of this.P) { const k = this.hold?.p === p ? 26 : 13; for (const [a, t, v] of [['x', 'tx', 'vx'], ['z', 'tz', 'vz']]) { if (still) { p[a] = p[t]; p[v] = 0; continue; } const m = Math.max(1, Math.ceil(dt * k * 4)), q = dt / m; for (let i = 0; i < m; i++) { p[v] += ((p[t] - p[a]) * k * k - 2 * k * .82 * p[v]) * q; p[a] += p[v] * q; } if (Math.abs(p[v]) > .001 || Math.abs(p[t] - p[a]) > .0004) busy = true; else p[a] = p[t]; } const y = p.y; p.y += (p.ty - p.y) * Math.min(1, dt * 18); if (Math.abs(p.y - y) > 2e-4) busy = true; }
    for (const p of this.P) { const [x, y, s] = this.project(p.x, H + p.y, p.z); p.tag.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; p.tag.style.setProperty('--s', (R * s).toFixed(1) + 'px'); const l = this.lamps[p.id]; if (l) { l.v *= Math.exp(-dt / (l.long || .24)); if (l.v < .003) l.v = 0; } p.tag.style.setProperty('--lit', l ? Math.min(1, l.v).toFixed(3) : 0); }
    if (this.plain) { for (const p of this.P) { const l = this.lamps[p.id]; p.tag.style.setProperty('--glow', l?.v ? `rgb(${l.c.map(v => Math.round(255 * Math.min(1, v * l.v + .1))).join()})` : 'transparent'); } return; }
    const g = this.gl, all = this.P.map(p => [p.x, p.y, p.z, 1]), at = new Float32Array(FEW * 4), lamp = new Float32Array(FEW * 4), nap = new Float32Array(FEW); all.push([YOU[0], 0, YOU[1], 1]); all.forEach((a, i) => at.set(a, i * 4)); this.P.forEach((p, i) => { const l = this.lamps[p.id]; if (l) lamp.set([...l.c, p.off ? 0 : l.v], i * 4); p.nap = (p.nap || 0) + ((p.off ? 1 : 0) - (p.nap || 0)) * Math.min(1, dt * 9); nap[i] = p.nap; }); const me = this.lamps.you; lamp.set(me ? [...me.c, me.v] : [1, .8, .5, 0], this.P.length * 4); if (me) me.v *= Math.exp(-dt / .24);
    const common = o => { g.useProgram(o.p); g.uniform2f(o.u('size'), this.canvas.width, this.canvas.height); g.uniform3fv(o.u('eye'), this.eye); g.uniform3f(o.u('right'), 1, 0, 0); g.uniform3fv(o.u('up'), this.up_); g.uniform3fv(o.u('ahead'), this.ahead); g.uniform1f(o.u('zoom'), this.zoom); g.uniform2f(o.u('shift'), 0, 0); g.uniform4fv(o.u('at[0]'), at); g.uniform1i(o.u('many'), all.length); }; g.viewport(0, 0, this.canvas.width, this.canvas.height); g.disable(g.DITHER);
    if (busy) { g.bindFramebuffer(g.FRAMEBUFFER, this.fb); common(this.trace); g.drawArrays(g.TRIANGLES, 0, 3); g.bindFramebuffer(g.FRAMEBUFFER, null); this.dirty = false; }
    common(this.show); this.tex.forEach((t, i) => { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); }); g.uniform1i(this.show.u('A'), 0); g.uniform1i(this.show.u('B'), 1); g.uniform4fv(this.show.u('lamp[0]'), lamp); g.uniform1fv(this.show.u('asleep[0]'), nap); g.uniform1f(this.show.u('day'), this.day); g.uniform1f(this.show.u('room'), performance.now() % 97); g.uniform1f(this.show.u('picked'), this.chosen ? this.P.findIndex(p => p.id === this.chosen) + 1 : -1); g.uniform4f(this.show.u('pool'), YOU[0], YOU[1], this.reach(), 1); g.drawArrays(g.TRIANGLES, 0, 3);
  }
}
const YOU = [0, .84], ME = { x: 0, z: .84 };
