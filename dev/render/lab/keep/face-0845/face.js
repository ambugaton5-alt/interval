// The engine. Takes a scene (SCENE.md) and shows it: a little tracing every frame, then one cheap pass that adds the room and the sounding pieces together.
import { layout, outline, plate, glyph, words, stamp, glazes, EMBER, relief, keyOf, printedAt, GAP } from './board.js';
const q = new URLSearchParams(location.search), canvas = document.getElementById('neck'), el = id => document.getElementById(id), GLOW = 60, LIFT = 24, RAISE = .7;
const code = await Promise.all(['trace', 'resolve', 'show'].map(f => fetch(f + '.wgsl').then(r => r.text())));
for (const [n, f] of [['FaceSans', 'folio-instrument-normal-2ee17598a9.woff2'], ['FaceAcc', 'folio-accidentals-normal-edc803650d.woff2']]) document.fonts.add(await new FontFace(n, `url(/fonts/${f})`, n === 'FaceSans' ? { weight: '400 700' } : {}).load());
const ad = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
if (!ad) { document.body.dataset.error = 'This needs WebGPU, which this browser has turned off.'; throw new Error('no WebGPU'); }
const dev = await ad.requestDevice({ requiredFeatures: ['texture-formats-tier2', 'float32-filterable', 'timestamp-query'].filter(f => ad.features.has(f)), requiredLimits: { maxBufferSize: ad.limits.maxBufferSize, maxTextureDimension2D: ad.limits.maxTextureDimension2D } });
dev.addEventListener('uncapturederror', e => console.error('GPU ' + e.error.message));
const Q = dev.queue, B = GPUBufferUsage, U = GPUTextureUsage, RT = U.TEXTURE_BINDING | U.RENDER_ATTACHMENT, RW = U.TEXTURE_BINDING | U.STORAGE_BINDING | U.COPY_SRC, CP = U.TEXTURE_BINDING | U.COPY_DST;
const [mT, mR, mS] = code.map(code => dev.createShaderModule({ code })), lin = dev.createSampler({ magFilter: 'linear', minFilter: 'linear' }), rep = dev.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat' });
const tex = (format, w, h, usage, layers = 1) => dev.createTexture({ format, size: [w, h, layers], usage }), bind = (layout, list) => dev.createBindGroup({ layout, entries: list.map((resource, binding) => ({ binding, resource })).filter(e => e.resource) });

// ---- Pipelines ----
const v = GPUShaderStage.COMPUTE, t0 = performance.now();
const g0 = dev.createBindGroupLayout({ entries: [{ buffer: { type: 'uniform', hasDynamicOffset: true } }, { buffer: { type: 'read-only-storage' } }, { texture: {} }, { texture: {} }, { texture: { viewDimension: '2d-array' } }, { texture: { sampleType: 'uint' } }, { sampler: {} }, { sampler: {} }, { texture: { sampleType: 'uint' } }, { buffer: { type: 'read-only-storage' } }, { texture: {} }, { texture: {} }, { sampler: {} }, { buffer: { type: 'uniform' } }].map((e, binding) => ({ binding, visibility: v, ...e })) });
const g1 = dev.createBindGroupLayout({ entries: ['rgba32float', 'rgba16float', 'r32float'].map((format, binding) => ({ binding, visibility: v, storageTexture: { access: 'read-write', format } })) });
const rl = dev.createBindGroupLayout({ entries: [{ buffer: {} }, ...Array(4).fill({ texture: { sampleType: 'unfilterable-float' } }), { storageTexture: { format: 'rgba16float' } }, { storageTexture: { format: 'rgba8unorm' } }].map((e, binding) => ({ binding, visibility: v, ...e })) });
const comp = (layouts, module, entryPoint) => dev.createComputePipelineAsync({ layout: dev.createPipelineLayout({ bindGroupLayouts: layouts }), compute: { module, entryPoint, constants: module === mT ? { ...(q.has('long') && { LONGEST: +q.get('long') }), ...Object.fromEntries(['foot', 'near', 'side', 'desk', 'sunk', 'roomk', 'glim', 'break', 'pool', 'bite', 'tooth', 'wave', 'mot', 'card', 'hole', 'lant', 'offs', 'lip', 'reach', 'aim', 'soft', 'grit', 'roll', 'eye', 'lean', 'spike', 'kiln', 'night', 'close', 'blue', 'stockn', 'bare', 'plate', 'reeve', 'chill', 'low', 'slit', 'stem', 'caust', 'haze', 'ripple', 'tint', 'footd'].filter(k => q.has(k)).map(k => [k.toUpperCase(), +q.get(k)])) } : module === mR && entryPoint === 'smooth_' && q.has('clay') ? { CLAY: +q.get('clay') } : {} } });
const [paperP, clayP, prepP, smoothP, doneP] = await Promise.all([comp([g0, g1], mT, 'paper'), comp([g0, g1], mT, 'clay'), ...['prep', 'smooth_', 'done'].map(e => comp([rl], mR, e))]), keepP = await dev.createComputePipelineAsync({ layout: 'auto', compute: { module: mR, entryPoint: 'keep' } });
const one = { srcFactor: 'one', dstFactor: 'one' }, add = { color: one, alpha: one }, mx = { ...one, operation: 'max' }, fmt = navigator.gpu.getPreferredCanvasFormat(), HF = 'rgba16float';
const inst = [{ arrayStride: 16, stepMode: 'instance', attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x4' }] }], segs = [{ arrayStride: 24, stepMode: 'instance', attributes: [{ shaderLocation: 0, offset: 0, format: 'float32x4' }, { shaderLocation: 1, offset: 16, format: 'float32x2' }] }];
const draw = (vs, fs, format, blend, buffers) => dev.createRenderPipeline({ layout: 'auto', vertex: { module: mS, entryPoint: vs, buffers }, fragment: { module: mS, entryPoint: fs, targets: [{ format, blend }], constants: fs === 'fsInk' ? Object.fromEntries(['stockn', 'under'].filter(k => q.has(k)).map(k => [k.toUpperCase(), +q.get(k)])) : fs === 'fsUp' && q.has('halo') ? { HALO: +q.get('halo') } : fs === 'fsGlow' ? Object.fromEntries(['hold', 'give'].filter(k => q.has(k)).map(k => [k.toUpperCase(), +q.get(k)])) : fs === 'fsFilm' ? Object.fromEntries(['knee', 'pale', 'hot', 'vivid'].filter(k => q.has(k)).map(k => [k.toUpperCase(), +q.get(k)])) : {} }, primitive: { topology: vs === 'vsFull' ? 'triangle-list' : 'triangle-strip' } });
const P = { room: draw('vsFull', 'fsRoom', HF), glow: draw('vsTile', 'fsGlow', HF, add, inst), lift: draw('vsLift', 'fsLift', HF, add, inst), ink: draw('vsInk', 'fsInk', HF, add, inst), link: draw('vsLink', 'fsLink', 'rg8unorm', { color: mx, alpha: mx }, segs), down: draw('vsFull', 'fsDown', HF), up: draw('vsFull', 'fsUp', HF, add), film: draw('vsFull', 'fsFilm', fmt) };
const compileMs = performance.now() - t0;

// ---- Shared by every board ----
const ROOM = await fetch('room/room.bin').then(r => { if (!r.ok) throw new Error('Run node tools/room.cjs first.'); return r.arrayBuffer(); }); let roomAt = 0;
const chain = (w, h, n) => { const t = dev.createTexture({ format: 'rgb9e5ufloat', size: [w, h], mipLevelCount: n, usage: CP }); for (let l = 0; l < n; l++, w >>= 1, h >>= 1) { Q.writeTexture({ texture: t, mipLevel: l }, ROOM, { offset: roomAt, bytesPerRow: w * 4 }, [w, h]); roomAt += w * h * 4; } return t; };
const envDay = chain(1024, 512, 9), envNight = chain(1024, 512, 9), winT = chain(512, 512, 8), tri = dev.createSampler({ magFilter: 'linear', minFilter: 'linear', mipmapFilter: 'linear', addressModeU: 'repeat' });
const RL = relief(), reliefT = tex('rgba32float', RL.n, RL.n, CP); Q.writeTexture({ texture: reliefT }, RL.data, { bytesPerRow: RL.n * 16 }, [RL.n, RL.n]);
const CELLS = 160, CELL = 256, glyphT = tex('r32float', CELL, CELL, CP, CELLS), cells = new Map();      // one layer per different label
function cellOf(w) {
  const id = [w.text, w.sub, w.size].join('|'); if (cells.has(id)) return cells.get(id); let at = cells.size;
  if (at >= CELLS) { const busy = new Set([...boards.values()].flatMap(b => b.labels)), old = [...cells].find(([k]) => !busy.has(k)); if (!old) return 0; cells.delete(old[0]); at = old[1]; }
  Q.writeTexture({ texture: glyphT, origin: [0, 0, at] }, glyph(w, CELL), { bytesPerRow: CELL * 4, rowsPerImage: CELL }, [CELL, CELL, 1]); cells.set(id, at); return at;
}
const glazeB = [false, true].map(n => { const d = new Float32Array(144); d.set(glazes(n)); const b = dev.createBuffer({ size: 576, usage: B.UNIFORM | B.COPY_DST }); Q.writeBuffer(b, 0, d); return b; });
const RING = 2048, ub = dev.createBuffer({ size: RING * 256, usage: B.UNIFORM | B.COPY_DST }), ud = new ArrayBuffer(RING * 256), db = dev.createBuffer({ size: 80, usage: B.UNIFORM | B.COPY_DST }); let slot = 0;
const ib = dev.createBuffer({ size: 1 << 16, usage: B.VERTEX | B.COPY_DST }), lb = dev.createBuffer({ size: 1 << 18, usage: B.VERTEX | B.COPY_DST }), consts = new Map();
const constant = (w, h, step, fade) => { const k = [w, h, step, fade].join(); if (!consts.has(k)) { const b = dev.createBuffer({ size: 16, usage: B.UNIFORM | B.COPY_DST }); Q.writeBuffer(b, 0, new Uint32Array([w, h, step])); Q.writeBuffer(b, 12, new Float32Array([fade])); consts.set(k, { buffer: b }); } return consts.get(k); };
const qs = dev.createQuerySet({ type: 'timestamp', count: 4 }), qres = dev.createBuffer({ size: 32, usage: B.QUERY_RESOLVE | B.COPY_SRC }), clocks = [];

const LOOK = { night: { power: +(q.get('pn') || 15), expose: +(q.get('en') || .96) }, day: { power: +(q.get('pd') || 12), expose: +(q.get('ed') || .79) } }, look = b => b.night ? LOOK.night : LOOK.day, FULL = Math.max(128, +(q.get('full') || 1600)), FIRST = 48, LIT = 192, PAPER = Math.ceil(FULL / 4), MOST = +(q.get('most') || 17), KEEP = +(q.get('keep') || 7);
const state = { swap: 1, gain: +(q.get('gain') || 1), glare: +(q.get('glare') || .009), iris: 1, shut: +(q.get('iris') || .20), forced: null, hold: false, budget: 0, mode: q.has('furnace') ? 1 : 0 }, stat = { trace: 0, show: 0, paths: 0, frames: [], cpu: 0, gpu: [] };
const live = new Float32Array(512), none = new Float32Array(512), boards = new Map(), inset = { l: 24, r: 24, t: 70, b: 96 }; let W, H, V, want = null, cam = null, cur = null, prev = null, next_ = null, ahead = [], pool = [], tmp = [], hover = -1, source = null, marks = [], clean = true, grip = { x: 0, y: 0, z: 1, on: false }, tick = 0;

const accum = (w, h) => { const t = [tex('rgba32float', w, h, RW), tex(HF, w, h, RW), tex('r32float', w, h, RW)]; return { t, w, g: bind(g1, t.map(x => x.createView())) }; };
const borrow = n => { const i = pool.findIndex(p => p.w === n); return i < 0 ? accum(n, n) : pool.splice(i, 1)[0]; };
let ready; const boot = new Promise(r => { ready = r; });
function size() {
  if (ended) return;
  const r = devicePixelRatio || 1, w = Math.max(320, Math.round(canvas.clientWidth * r)), h = Math.max(200, Math.round(canvas.clientHeight * r)); if (w === W && h === H) return; W = canvas.width = w; H = canvas.height = h;
  for (const b of boards.values()) b.free(); boards.clear(); for (const t of [...pool.flatMap(p => p.t), ...tmp, ...(V ? [V.hdr, V.link, V.over, ...V.mip] : [])]) t.destroy(); pool = []; cur = prev = next_ = null; ahead = [];
  canvas.getContext('webgpu').configure({ device: dev, format: fmt, alphaMode: 'opaque' }); tmp = [tex(HF, W, H, RW), tex(HF, W, H, RW), tex('rgba8unorm', W, H, RW)];
  V = { hdr: tex(HF, W, H, RT), link: tex('rg8unorm', W, H, RT), over: tex('rgba8unorm', W, H, CP | U.RENDER_ATTACHMENT), pen: new OffscreenCanvas(W, H), mip: Array.from({ length: 7 }, (_, i) => tex(HF, Math.max(1, W >> i + 1), Math.max(1, H >> i + 1), RT)) }; V.g = V.pen.getContext('2d'); clean = true;
  V.lens = [P.down, P.up].map(p => dev.createBindGroup({ layout: p.getBindGroupLayout(0), entries: [{ binding: 1, resource: lin }] })); V.down = V.mip.map((m, i) => bind(P.down.getBindGroupLayout(1), [(i ? V.mip[i - 1] : V.hdr).createView()])); V.up = V.mip.map(m => bind(P.up.getBindGroupLayout(1), [m.createView()]));
  V.d = Object.fromEntries(['room', 'glow', 'lift', 'ink', 'link', 'film'].map(k => [k, bind(P[k].getBindGroupLayout(0), [{ buffer: db }, k === 'ink' || k === 'film' ? lin : null])])); if (want) set(want.state, want.scene);
}
// Where the camera stands: the frets asked for, as large as the space between the controls allows.
function frame_(b, c) {
  const r = devicePixelRatio || 1, l = inset.l * r, t = inset.t * r, w = Math.max(W * .3, W - l - inset.r * r), h = Math.max(H * .3, H - t - inset.b * r), [x0, y0, x1, y1] = b.box, tall = h / (y1 - y0), ppm = c ? Math.max(3.2, Math.min(c.ppm, tall, MOST * Math.max(1, H / 1440))) : Math.min(w / (x1 - x0), tall, MOST * Math.max(1, H / 1440)), x = c ? c.x : (x0 + x1) / 2, y = (y0 + y1) / 2;
  return { ppm, view: [x - (l + w / 2) / ppm, y - (t + h / 2) / ppm], mid: [x, (b.n - 1) / 2 * GAP] };
}
// ---- A board: the pieces, the sheet, and the light traced for them so far ----
function board(st, scene, c = null) {
  const b = layout(scene, st), night = st.night, { ppm, view, mid } = frame_(b, c), key = JSON.stringify([night, st.hand, st.top, scene.strings, scene.frets, scene.notes, scene.ink, ppm.toFixed(3), view.map(v => v.toFixed(2))]); if (boards.has(key)) { const o = boards.get(key); o.used = ++tick; return o; }
  const spare = [...boards.values()].filter(o => o !== cur && o !== prev && o !== next_ && o !== cur?.from && !ahead.includes(o)).sort((p, q) => p.used - q.used); while (boards.size >= KEEP && spare.length) { const o = spare.shift(); boards.delete(o.key); o.free(); }
  const inView = t => t.p[0] > view[0] - 12 && t.p[0] < view[0] + W / ppm + 12; b.pieces = b.pieces.filter(inView); b.printed = b.printed.filter(t => t.p[0] > view[0] + 1 && t.p[0] < view[0] + W / ppm - 1);      // half a printed ring at the edge says the neck goes on, a sliver of one looks like a misprint
  b.all = [...b.pieces, ...b.printed];
  const M = 4, pmin = [Math.floor(view[0]) - M, Math.floor(view[1]) - M], ps = [Math.ceil(W / ppm) + 2 * M + 1, Math.ceil(H / ppm) + 2 * M + 1], N = b.pieces.length, img = plate(b, ppm * Math.min(1.5, 7680 / (ps[0] * ppm)), pmin, ps, night, ppm / (devicePixelRatio || 1));
  const ink = tex('rgba8unorm-srgb', img.width, img.height, CP | U.RENDER_ATTACHMENT); Q.copyExternalImageToTexture({ source: img }, { texture: ink }, [img.width, img.height]);
  const K = Math.max(1, N), pb = dev.createBuffer({ size: K * 32, usage: B.STORAGE | B.COPY_DST }), pd = new ArrayBuffer(K * 32), pf = new Float32Array(pd), pu = new Uint32Array(pd), near = new Uint32Array(ps[0] * ps[1]); pf.set([-9999, -9999]); b.labels = [];
  b.pieces.forEach((p, i) => { const w = p.words = words(p); b.labels.push([w.text, w.sub, w.size].join('|')); pf.set(p.p, i * 8); pu.set([p.shape, p.glaze, cellOf(w)], i * 8 + 2); const s = 1 + p.s * 2.39 + p.f * 1.618, r = k => { const v = Math.sin(s * k) * 43758.5453; return (v - Math.floor(v)) * 2 - 1; }; pf.set([s, .0065 * r(12.98), .024 * r(78.23)], i * 8 + 5); }); Q.writeBuffer(pb, 0, pd);
  { const best = new Float32Array(ps[0] * ps[1]).fill(1e9); b.pieces.forEach((p, i) => { const X = p.p[0] - pmin[0], Y = p.p[1] - pmin[1], R = 40; for (let y = Math.max(0, Math.floor(Y - R)); y < Math.min(ps[1], Y + R); y++) for (let x = Math.max(0, Math.floor(X - R)); x < Math.min(ps[0], X + R); x++) { const d = (x + .5 - X) ** 2 + (y + .5 - Y) ** 2, o = y * ps[0] + x; if (d < best[o]) { best[o] = d; near[o] = i; } } }); }
  const under = JSON.stringify([scene.strings, scene.frets, st.hand, st.top]), ink_ = printedAt(b);
  // What has moved since the picture on show? Light within reach of a changed piece is traced afresh, the rest is kept.
  const old = cur && !cur.gone && cur.shown >= 24 && cur.ppm === ppm && cur.view[0] === view[0] && cur.view[1] === view[1] && cur.night === night && cur.under === under ? cur : null, id = p => p.p.join() + p.shape + p.glaze + [p.words.text, p.words.sub, p.words.size].join(), calm = new Uint8Array(ps[0] * ps[1]); let moved = b.pieces;
  if (old) { const A = new Set(b.pieces.map(id)), Z = new Set(old.pieces.map(id)); moved = [...b.pieces.filter(p => !Z.has(id(p))), ...old.pieces.filter(p => !A.has(id(p)))]; calm.fill(255); for (const p of moved) { const X = p.p[0] - pmin[0], Y = p.p[1] - pmin[1]; for (let y = Math.max(0, Math.floor(Y - 16)); y < Math.min(ps[1], Y + 16); y++) for (let x = Math.max(0, Math.floor(X - 16)); x < Math.min(ps[0], X + 16); x++) { const t = Math.min(1, Math.max(0, (Math.hypot(x + .5 - X, y + .5 - Y) - 9) / 6)), o = y * ps[0] + x; calm[o] = Math.min(calm[o], Math.round(255 * t * t * (3 - 2 * t))); } } }
  const redrawn = old ? [...[...ink_].filter(([k]) => !old.marks.has(k)), ...[...old.marks].filter(([k]) => !ink_.has(k))].flatMap(([, d]) => d) : [], away = (p, r) => !!old && !moved.some(m => Math.hypot(m.p[0] - p.p[0], m.p[1] - p.p[1]) < r), worth = old ? old.shown : 0, bpr = Math.ceil(ps[0] / 256) * 256, st_ = tex('r8unorm', ps[0], ps[1], CP); { const pad = new Uint8Array(bpr * ps[1]); for (let y = 0; y < ps[1]; y++) pad.set(calm.subarray(y * ps[0], (y + 1) * ps[0]), y * bpr); Q.writeTexture({ texture: st_ }, pad, { bytesPerRow: bpr }, ps); }
  const nt = tex('r32uint', ps[0], ps[1], CP); Q.writeTexture({ texture: nt }, near, { bytesPerRow: ps[0] * 4 }, ps); for (const p of b.all) p.px = [(p.p[0] - view[0]) * ppm, (p.p[1] - view[1]) * ppm];
  const G = Math.round(GLOW * ppm), F = Math.round(LIFT * ppm), jobs = (kind, s) => b.pieces.map((p, i) => ({ kind, i, key: p.key, n: 0, have: 0, s, org: p.px.map(v => Math.round(v - s / 2)) }));
  Object.assign(b, { key, night, ppm, view, mid, pmin, ps, ink, G, F, a: null, n: 0, c: 0, shown: 0, used: ++tick, room: tex(HF, W, H, RW), alb: tex('rgba8unorm', W, H, RW), glow: null, lift: null, from: old, same: st_, worth, under, marks: ink_, glows: jobs('glow', G), lifts: jobs('lift', F), h: new Float32Array(N), tiles: [], first: (scene.plays[0]?.steps || []).map(x => keyOf(x.s, x.f)) });
  b.byKey = new Map(b.all.map((t, i) => [t.key, i])); const mask = new Uint8Array(W * H), list = [], R = Math.ceil(5.6 * ppm); [...b.pieces].sort((p, q) => away(p, 15) - away(q, 15)).forEach(p => { p.at = list.length; const X = Math.round(p.px[0]), Y = Math.round(p.px[1]);
    for (let y = Math.max(0, Y - R); y < Math.min(H, Y + R); y++) for (let x = Math.max(0, X - R); x < Math.min(W, X + R); x++) { if (mask[y * W + x]) continue; const u = (x + .5 - p.px[0]) / ppm, v = (y + .5 - p.px[1]) / ppm, d = u * u + v * v; if (d > 13 && (d > 31 || p.shape === 0 && d > 19.98 || outline(u, v, p.shape) >= .42)) continue; mask[y * W + x] = 1; list.push(x | y << 16); } p.len = list.length - p.at; if (!away(p, 15)) b.fresh = list.length; }); b.fresh ??= old ? 0 : list.length;
  const mt = tex('r8uint', W, H, CP), cb = dev.createBuffer({ size: Math.max(16, list.length * 4), usage: B.STORAGE | B.COPY_DST }); Q.writeTexture({ texture: mt }, mask, { bytesPerRow: W }, [W, H]); if (list.length) Q.writeBuffer(cb, 0, new Uint32Array(list));
  b.g = bind(g0, [{ buffer: ub, size: 128 }, { buffer: pb }, ink.createView(), reliefT.createView(), glyphT.createView(), nt.createView(), lin, rep, mt.createView(), { buffer: cb }, (night ? envNight : envDay).createView(), winT.createView(), tri, { buffer: glazeB[night ? 1 : 0] }]);
  b.chunks = []; for (let i = 0; i < list.length; i += 16384) b.chunks.push({ at: i, len: Math.min(16384, list.length - i), n: 0, old: i >= b.fresh ? worth : 0 }); if (!list.length) b.c = FULL;
  const still = (x, y) => { for (let v = Math.floor(view[1] + y / ppm - pmin[1]); v <= Math.min(ps[1] - 1, view[1] + (y + 256) / ppm - pmin[1]); v++) for (let u = Math.floor(view[0] + x / ppm - pmin[0]); u <= Math.min(ps[0] - 1, view[0] + (x + 256) / ppm - pmin[0]); u++) if (calm[v * ps[0] + u] < 255) return false; return !redrawn.some(d => d[0] + d[2] > view[0] + x / ppm && d[0] - d[2] < view[0] + (x + 256) / ppm && d[1] + d[2] > view[1] + y / ppm && d[1] - d[2] < view[1] + (y + 256) / ppm); };
  for (let y = 0; y < H; y += 256) for (let x = 0; x < W; x += 256) b.tiles.push({ x, y, w: Math.min(256, W - x), h: Math.min(256, H - y), n: 0, old: old && still(x, y) ? worth : 0 });
  // The pieces' own lamps take most of the memory, so only a picture on show gets them. What has not moved brings its light along.
  b.light = () => { if (b.glow) return; b.glow = tex(HF, G, G, RW | U.COPY_DST, K); b.lift = tex(HF, F, F, RW | U.COPY_DST, K); const old = b.from; if (!old?.glow) return; const e = dev.createCommandEncoder(); for (const [kind, reach] of [['glow', 36], ['lift', 18]]) if (old[kind].width === b[kind].width) for (const j of b[kind + 's']) { const p = b.pieces[j.i], o = old.byKey.get(p.key), z = o != null && old[kind + 's'][o]; if (z && z.have && away(p, reach)) { e.copyTextureToTexture({ texture: old[kind], origin: [0, 0, z.i] }, { texture: b[kind], origin: [0, 0, j.i] }, [j.s, j.s, 1]); j.have = Math.min(z.have, 24); } } Q.submit([e.finish()]); };
  b.dark = () => { for (const j of [...b.glows, ...b.lifts]) { j.a?.t.forEach(t => t.destroy()); j.a = null; j.n = j.have = 0; } b.glow?.destroy(); b.lift?.destroy(); b.glow = b.lift = null; };
  b.keep = old && dev.createBuffer({ size: 32, usage: B.UNIFORM | B.COPY_DST }); if (old) Q.writeBuffer(b.keep, 0, new Float32Array([...view, ppm, worth, ...pmin, ...ps]));
  b.free = () => { b.gone = true; for (const o of boards.values()) if (o.from === b) { o.from = null; if (o.a || !o.shown) for (const t of [...o.tiles, ...o.chunks]) t.old = 0; } b.keep?.destroy(); b.dark(); for (const t of [ink, nt, st_, mt, cb, b.room, b.alb, ...(b.a?.t || [])]) t.destroy(); pb.destroy(); }; boards.set(key, b); return b;
}
// Show a scene. The board on show stays until the new one has its first picture, then fades across.
function set(st, scene, o = {}) { want = { state: st, scene }; if (o.view) cam = null; if (!W || ended) return; next_ = board(st, scene, cam); next_.light(); const lit = [...boards.values()].filter(b => b.glow && b !== cur && b !== prev && b !== next_).sort((p, q) => q.used - p.used); for (const b of lit.slice(1)) b.dark(); if (next_ === cur) { next_ = null; grip = { x: 0, y: 0, z: 1, on: false }; } hover = -1; wake(); }

// ---- Tracing ----
// What to trace next: a piece that is sounding, then the room, then every other glow, then a first picture of the boards that may come next, then everything again, finer.
function phase(b, me, deep, start) {
  const need = (list, t) => list.filter(j => j.have < t).map(j => ({ j, target: t })), room = t => b.n < Math.min(t / 2, PAPER) || b.c < t ? [{ room: true, target: t }] : [], try_ = (...f) => { for (const g of f) { const r = g(); if (r.length) return r; } return null; };
  if (!b.glow) return try_(() => room(deep ? FULL / 4 : 24));
  if (deep) return try_(() => room(FULL / 4), () => need(b.glows, FULL / 4), () => need(b.lifts, FULL / 8), () => room(FULL));
  return try_(() => b.shown ? [] : room(8), () => me ? need(b.glows.filter(j => live[j.key] > .002), FIRST) : [], () => room(24), () => me ? need(b.glows.filter(j => live[j.key] > .002), LIT) : [], () => need(b.glows.filter(j => b.first.includes(j.key)), FIRST), () => room(me ? 96 : 24), () => need(b.glows, FIRST), () => start ? [] : room(me ? 256 : 128), () => start ? [] : need(b.lifts, 96), () => me && !start && hover >= 0 ? need(b.lifts.filter(j => j.key === hover), 384) : []);      // the one under the pointer is looked at closely
}
function next() {
  const main = next_ || cur; if (!main) return null; let r = phase(main, true, false, true); if (r) return [main, r]; if (grip.on) return null;
  for (const b of ahead) if (r = phase(b, false, false, true)) return [b, r]; for (const b of [main, ...ahead]) if (r = phase(b, b === main, false)) return [b, r]; for (const b of [main, ...ahead]) if (r = phase(b, b === main, true)) return [b, r]; return null;
}
const cost = { paper: 3e-6, clay: 3e-5, nearPaper: 5e-6, nearClay: 5e-5 }; let settled = false;   // milliseconds for one path per pixel, corrected by the graphics card's own clock
function emit(pass, b, a, r, d, n, spp, lit, lifted, run) {
  const o = slot * 256, I = new Int32Array(ud, o, 32), F = new Float32Array(ud, o, 32); slot = (slot + 1) % RING;
  I.set([r[0], r[1], d[0], d[1]]); F.set([...b.view, b.ppm, Math.max(1, W / b.ppm / 254), ...b.mid, ...b.pmin, ...b.ps], 4); I.set([n, spp, lit, lifted], 14); F[18] = RAISE; I.set([b.night ? 1 : 0, b.pieces.length, state.mode, 7], 19); F[23] = look(b).power; I.set(run ? [run.len, run.at, r[2], r[3]] : [r[2], r[3], r[2], r[3]], 24); pass.setPipeline(run ? clayP : paperP);
  Q.writeBuffer(ub, o, ud, o, 128); pass.setBindGroup(0, b.g, [o]); pass.setBindGroup(1, a.g); if (run) pass.dispatchWorkgroups(Math.ceil(run.len / 64)); else pass.dispatchWorkgroups(Math.ceil(r[2] / 8), Math.ceil(r[3] / 8)); stat.paths += (run ? run.len : r[2] * r[3]) * spp;
}
function resolve(pass, a, out, alb, w, h, fade, n) {
  const k = q.has('raw') || n >= 1200 ? 0 : q.has('it') ? +q.get('it') : n >= 300 ? 2 : 4, T = [tmp[0].createView(), tmp[1].createView()], sums = a.t.map(t => t.createView()); let s = 0;
  const go = (p, step, i, o) => { pass.setPipeline(p); pass.setBindGroup(0, bind(rl, [constant(w, h, step, fade), ...sums, i, o, alb])); pass.dispatchWorkgroups(Math.ceil(w / 8), Math.ceil(h / 8)); };
  go(prepP, 0, T[1], T[0]); for (let i = 0; i < k; i++) { go(smoothP, 1 << i, T[s], T[1 - s]); s = 1 - s; } go(doneP, 0, T[s], out);
}
function trace(enc, budget) {
  const work = next(); settled = !work; if (!work) return null; const [b, jobs] = work, ck = clocks.find(c => !c.busy) || (clocks.length < 4 && (clocks.push({ buf: dev.createBuffer({ size: 32, usage: B.COPY_DST | B.MAP_READ }) }), clocks.at(-1))) || null, now = performance.now(), touched = []; let spent = 0;
  let pass = enc.beginComputePass(ck ? { timestampWrites: { querySet: qs, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 } } : {}); const px = { paper: 0, clay: 0, nearPaper: 0, nearClay: 0 }, left = () => budget - spent;
  for (const { j, room, target } of jobs) {
    if (spent >= budget) break;
    if (room) {      // light walks about inside clay, so clay gets twice the paths paper does
      b.a ??= accum(W, H); const line = [...b.chunks.filter(t => t.n + t.old < target), ...b.tiles.filter(t => t.n + t.old < Math.min(target / 2, PAPER))].sort((a, c) => (a.n + a.old) * (a.len ? 1 : 2) - (c.n + c.old) * (c.len ? 1 : 2)), top = t => t.len ? target : Math.min(target / 2, PAPER); let k = 0;
      while (spent < budget && line.length) { k %= line.length; const t = line[k], kind = t.len ? 'clay' : 'paper', count = t.len || t.w * t.h, c = cost[kind] * count; if (spent && c > left()) break; const spp = Math.max(1, Math.min(8, top(t) - t.n - t.old, Math.floor(left() / c))); emit(pass, b, b.a, t.len ? [0, 0, W, H] : [t.x, t.y, t.w, t.h], t.len ? [0, 0] : [t.x, t.y], t.n, spp, -1, -1, t.len ? t : null); t.n += spp; px[kind] += count * spp; spent += c * spp; if (t.n + t.old >= top(t)) line.splice(k, 1); else k++; }
      b.n = Math.min(...b.tiles.map(t => t.n + t.old)); b.c = b.chunks.length ? Math.min(...b.chunks.map(t => t.n + t.old)) : FULL;
    } else {
      if (!j.a) { j.a = borrow(j.s); j.n = j.m = 0; } const x = Math.max(0, j.org[0]), y = Math.max(0, j.org[1]), w = Math.min(W, j.org[0] + j.s) - x, h = Math.min(H, j.org[1] + j.s) - y, glow = j.kind === 'glow', me = b.pieces[j.i], runs = b.pieces.filter(p => Math.abs(p.px[0] - me.px[0]) < j.s / 2 + 5 * b.ppm && Math.abs(p.px[1] - me.px[1]) < j.s / 2 + 5 * b.ppm), n = runs.reduce((s, p) => s + p.len * (glow && p !== me ? 1 / 3 : 1), 0), c = w * h * cost.nearPaper + n * cost.nearClay;      // a neighbour only catches a little of the light, so it gets a third of the paths
      while (j.n < target && (!spent || c <= left())) { const spp = Math.max(1, Math.min(target - j.n, 8, Math.floor(left() / c))), at = [x - j.org[0], y - j.org[1]], who = [glow ? j.i : -1, glow ? -1 : j.i]; emit(pass, b, j.a, [x, y, w, h], at, j.n, spp, ...who); const few = Math.max(0, Math.ceil((j.n + spp) / 3) - j.m); for (const p of runs) if (!glow || p === me) emit(pass, b, j.a, [x, y, w, h], at, j.n, spp, ...who, p); else if (few) emit(pass, b, j.a, [x, y, w, h], at, j.m, few, ...who, p); j.m += few; j.n += spp; spent += c * spp; px.nearPaper += w * h * spp; px.nearClay += n * spp; } touched.push([j, target]); if (j.n < target) break;
    }
  }
  pass.end(); pass = enc.beginComputePass();
  for (const [j, target] of touched) { const end = j.n >= target, glow = j.kind === 'glow'; if (end || (glow && b === cur && live[j.key] > .002 && j.n > j.have && (!j.have || now - j.at > 50))) { resolve(pass, j.a, b[j.kind].createView({ dimension: '2d', baseArrayLayer: j.i, arrayLayerCount: 1 }), tmp[2].createView(), j.s, j.s, glow ? 1 : 0, j.n); j.have = j.n; j.at = now; } if (end) { pool.push(j.a); j.a = null; } }
  const got = Math.min(b.c, b.n >= PAPER ? FULL : b.n * 2);      // how far the least finished part has come: kept pieces must not speak for paper that has no light yet
  if (jobs[0].room && got > b.shown && (got >= jobs[0].target || !b.shown || ((b === cur || b === next_) && got >= b.shown * 1.4 && now - b.seen > 90))) { const real = Math.min(...[...b.chunks, ...b.tiles].filter(t => !t.old).map(t => t.n), 9999); resolve(pass, b.a, b.room.createView(), b.alb.createView(), W, H, 0, real === 9999 ? b.c : real); if (b.from) { pass.setPipeline(keepP); pass.setBindGroup(0, bind(keepP.getBindGroupLayout(0), [{ buffer: b.keep }, b.room.createView(), b.from.room.createView(), b.ink.createView(), b.from.ink.createView(), b.same.createView(), b.a.t[0].createView(), lin, b.a.t[1].createView(), b.from.alb.createView(), b.alb.createView()])); pass.dispatchWorkgroups(Math.ceil(W / 8), Math.ceil(H / 8)); } b.shown = got; b.seen = now; if (b.c >= FULL && b.n >= PAPER) { const a = b.a; b.a = null; Q.onSubmittedWorkDone().then(() => a.t.forEach(t => t.destroy())); } }
  pass.end(); return { ck, px, spent };
}

// ---- Showing ----
function show(enc, ck) {
  const S = state.swap, pair = prev && S < 1 ? [[prev, 1 - S], [cur, S]] : [[cur, 1]], A = pair[0][0], list = [], draws = [], K = [], ex = pair.reduce((s, [b, w]) => s + look(b).expose * w, 0) * state.iris;
  Q.writeBuffer(db, 0, new Float32Array([W, H, ...cur.view, cur.ppm, S, ex, cur.night ? 1 : 0, cur.G, cur.F, ...cur.pmin, ...cur.ps, state.glare, grip.z, grip.x, grip.y, 0, 0]));
  const put = (k, g, rows) => { if (rows.length) { draws.push([k, g, list.length / 4, rows.length]); list.push(...rows.flat()); } };
  for (const [b, w] of pair) {
    const lv = b === cur ? live : none, l1 = k => P[k].getBindGroupLayout(1); if (b.G === cur.G) {
    put('lift', () => bind(l1('lift'), [b.lift.createView({ dimension: '2d-array' }), b.room.createView()]), b.lifts.filter(j => b.h[j.i] > .001 && j.have).map(j => [...j.org, b.h[j.i] * w, j.i]));
    put('glow', () => bind(l1('glow'), [b.glow.createView({ dimension: '2d-array' }), b.alb.createView()]), b.glows.filter(j => lv[j.key] > .0005 && j.have).map(j => [...j.org, lv[j.key] * w * state.gain, j.i + EMBER[b.pieces[j.i].glaze] * .999])); }
    if (b === cur) { const rows = b.printed.filter(p => lv[p.key] > .001).map(p => [...p.px, lv[p.key] * w * (b.night ? 1.1 : 1), p.role === 'rest' ? 4 : p.role === 'passing' ? 0 : p.shape]); for (let k = 0; k < 512; k++) if (lv[k] > .001 && !b.byKey.has(k) && (k >> 5) < b.n) { const p = b.at(k >> 5, k & 31); rows.push([(p[0] - b.view[0]) * b.ppm, (p[1] - b.view[1]) * b.ppm, lv[k] * w * (b.night ? .10 : 1), 5]); } put('ink', () => bind(l1('ink'), [null, null, b.ink.createView()]), rows); }
    for (const a of b.arcs) if (a.kind === 'octave') { const hot = Math.min(1, Math.max(lv[a.ka], lv[a.kb]) * 2.2); if (hot > .01) for (const d of a.dash) K.push(...d, ...(a.tone === 'home' ? [hot * w, 0] : [0, hot * w])); }
  }
  if (list.length) Q.writeBuffer(ib, 0, new Float32Array(list)); if (K.length) Q.writeBuffer(lb, 0, new Float32Array(K.slice(0, 43000)));
  const pass = (t, keep, extra) => enc.beginRenderPass({ colorAttachments: [{ view: t.createView(), loadOp: keep ? 'load' : 'clear', storeOp: 'store', clearValue: [0, 0, 0, 1] }], ...extra }), use = (p, k, g) => { p.setPipeline(P[k]); p.setBindGroup(0, V.d[k]); if (g) p.setBindGroup(1, g); };
  let p = pass(V.hdr, false, ck ? { timestampWrites: { querySet: qs, beginningOfPassWriteIndex: 2 } } : {}); use(p, 'room', bind(P.room.getBindGroupLayout(1), [A.room.createView(), cur.room.createView()])); p.draw(3); for (const [k, g, first, n] of draws) { use(p, k, g()); p.setVertexBuffer(0, ib); p.draw(4, n, 0, first); } p.end();
  p = pass(V.link); if (K.length) { use(p, 'link'); p.setVertexBuffer(0, lb); p.draw(4, Math.min(43000, K.length) / 6 | 0); } p.end();
  const lens = (t, k, i, keep) => { const p = pass(t, keep); p.setPipeline(P[k]); p.setBindGroup(0, V.lens[k === 'up' ? 1 : 0]); p.setBindGroup(1, V[k][i]); p.draw(3); p.end(); }; V.mip.forEach((m, i) => lens(m, 'down', i)); for (let i = V.mip.length - 1; i > 0; i--) lens(V.mip[i - 1], 'up', i, true);
  p = pass(canvas.getContext('webgpu').getCurrentTexture(), false, ck ? { timestampWrites: { querySet: qs, endOfPassWriteIndex: 3 } } : {}); use(p, 'film', bind(P.film.getBindGroupLayout(1), [V.hdr, V.mip[0], V.link, A.alb, cur.alb, V.over].map(t => t.createView()))); p.draw(3); p.end();
}
// Marks that come and go while playing. They are drawn flat and take the room's light, so nothing is traced again.
function overlay(items = marks) {
  marks = items; if (!cur || clean && !items.length) return; const g = V.g, k = cur.ppm; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(k, 0, 0, k, -cur.view[0] * k, -cur.view[1] * k); for (const i of items) stamp(g, cur, i, cur.night); clean = !items.length;
  Q.copyExternalImageToTexture({ source: V.pen }, { texture: V.over, premultipliedAlpha: true }, [W, H]); wake();
}
let running = false, ended = false, last = 0, asked = 0; const heard = new Set(); function wake() { asked = performance.now(); if (!running && !ended && W) { running = true; last = 0; requestAnimationFrame(frame); } }
function frame(t) {
  if (ended) { running = false; return; }
  const c0 = performance.now(), dt = last ? Math.min(50, t - last) : 10; if (last) { stat.frames.push(t - last); if (stat.frames.length > 4000) stat.frames.shift(); } last = t; let moving = false, sounding = false;
  if (state.forced) { live.fill(0); for (const [i, x] of state.forced) { const n = cur?.all[i]; if (n) live[n.key] = x; } } else { live.fill(0); moving = sounding = source ? source(live) > 0 : false; }
  if (next_ && next_.shown >= (grip.z !== 1 || grip.x ? 8 : 1)) { const jump = grip.z !== 1 || grip.x !== 0; prev = jump ? null : cur; cur = next_; next_ = null; grip = { x: 0, y: 0, z: 1, on: false }; state.swap = prev ? 0 : 1; ready(); if (marks.length || !clean) overlay(); for (const f of heard) f(cur); }
  if (cur) {
    for (const b of new Set([cur, prev])) b?.h.forEach((h, i) => { const to = b === cur && b.pieces[i].key === hover && live[hover] < .02 && b.lifts[i].have ? 1 : 0; if (h !== to) { const n = h + (to - h) * (1 - Math.exp(-dt / (to ? 38 : 13))); b.h[i] = Math.abs(n - to) < .004 ? to : n; moving = true; } });
    if (prev) { state.swap = Math.min(1, state.swap + dt / 170); if (state.swap >= 1) prev = null; moving = true; }
  }
  // The eye closes a little when several lamps light up at once, quickly, and opens again slowly.
  if (cur) { let sum = 0; for (const p of cur.pieces) sum += live[p.key]; const to = 1 - state.shut * (cur.night ? 1 : .5) * (1 - Math.exp(-sum / 3)), k = 1 - Math.exp(-dt / (to < state.iris ? 45 : 650)); state.iris = state.forced || Math.abs(to - state.iris) < .0015 ? to : state.iris + (to - state.iris) * k; if (state.iris !== to) moving = true; }
  const enc = dev.createCommandEncoder(), work = state.hold ? null : trace(enc, state.budget || ((next_ || cur)?.shown < 24 ? (sounding ? 8 : 26) : cur?.shown < 96 && !sounding && !grip.on ? 20 : moving ? 4.5 : c0 - asked < 700 ? 7 : 15)), ck = work?.ck; if (cur) show(enc, ck); if (ck) { enc.resolveQuerySet(qs, 0, cur ? 4 : 2, qres, 0); enc.copyBufferToBuffer(qres, 0, ck.buf, 0, 32); } Q.submit([enc.finish()]); state.after?.();
  if (ck) { ck.busy = true; ck.buf.mapAsync(GPUMapMode.READ).then(() => { const n = new BigUint64Array(ck.buf.getMappedRange()).slice(), ms = Number(n[1] - n[0]) / 1e6, sh = Number(n[3] - n[2]) / 1e6; ck.buf.unmap(); ck.busy = false; if (ms > 0 && ms < 500 && work.spent > .3) { stat.trace += (ms - stat.trace) * .1; stat.gpu.push(ms); if (stat.gpu.length > 4000) stat.gpu.shift(); const e = Math.min(3, Math.max(.33, ms / work.spent)), all = Object.keys(cost).reduce((s, k) => s + work.px[k] * cost[k], 0); for (const k in cost) cost[k] *= e ** (.25 * work.px[k] * cost[k] / all); } if (sh > 0 && sh < 100) stat.show += (sh - stat.show) * .1; }).catch(() => {}); }
  stat.cpu += (performance.now() - c0 - stat.cpu) * .05; if (moving || !settled || performance.now() - asked < 400) requestAnimationFrame(frame); else running = false;
}

// ---- What the page uses ----
const ratio = () => devicePixelRatio || 1, toMm = (x, y) => { const r = ratio(); return [cur.view[0] + (x * r - grip.x) / grip.z / cur.ppm, cur.view[1] + (y * r - grip.y) / grip.z / cur.ppm]; };
function pick(x, y) { if (!cur) return null; const m = toMm(x, y); let best = 5, on = null; for (const p of cur.all) { const d = Math.hypot(p.p[0] - m[0], p.p[1] - m[1]); if (d < best && p.role !== 'rest') { best = d; on = p; } } if (on) return { s: on.s, f: on.f, on }; const c = cur.pick(...m); return c && { ...c, on: cur.find(c.s, c.f) || null }; }
function where(s, f) { if (!cur) return null; const p = cur.at(s, f), r = ratio(), k = cur.ppm * grip.z; return { x: ((p[0] - cur.view[0]) * k + grip.x) / r, y: ((p[1] - cur.view[1]) * k + grip.y) / r, r: 4.05 * k / r, gap: GAP * k / r }; }
// Slide or zoom the picture under the hand. Nothing is traced until the hand lets go.
function drag(dx, zoom = 1, atX = 0) {
  if (!cur) return; const r = ratio(), z0 = grip.z, lo = 3.2 / cur.ppm, hi = Math.min(MOST * Math.max(1, H / 1440), (H - (inset.t + inset.b) * r) / (cur.box[3] - cur.box[1])) / cur.ppm, z = Math.max(lo, Math.min(hi, z0 * zoom)), cy = (inset.t * r + H - inset.b * r) / 2; let x = grip.x + dx * r; x = atX * r - (atX * r - x) * z / z0;
  const k = cur.ppm * z, L = cur.left ? -1 : 1, ends = [cur.X(-18), cur.X(cur.X(0) + (cur.box[2] - cur.box[0]))].sort((a, b) => a - b); void L; const mid = W / 2, nut = (cur.X(-14) - cur.view[0]) * k + x, end = (cur.last - cur.view[0]) * k + x, lo_ = Math.min(nut, end), hi_ = Math.max(nut, end); void ends; if (lo_ > mid) x -= lo_ - mid; if (hi_ < mid) x += mid - hi_; grip = { x, y: cy * (1 - z), z, on: true }; wake();
}
function settle() { if (!cur || !want) return; grip.on = false; if (grip.z === 1 && !grip.x) return wake(); const r = ratio(), ppm = cur.ppm * grip.z, w = inset.l * r + (W - (inset.l + inset.r) * r) / 2; cam = { ppm, x: cur.view[0] + (w - grip.x) / grip.z / cur.ppm }; next_ = board(want.state, want.scene, cam); next_.light(); if (next_ === cur) { next_ = null; grip = { x: 0, y: 0, z: 1, on: false }; } wake(); }
let rs; const resized = () => { clearTimeout(rs); rs = setTimeout(size, 150); }; addEventListener('resize', resized);
// Stops for good and lets go of the canvas, so that a fresh engine can take it over after the graphics card was lost.
function end() { if (ended) return; ended = true; clearTimeout(rs); clearTimeout(face.wait); removeEventListener('resize', resized); heard.clear(); source = null; ahead = []; for (const free of [() => canvas.getContext('webgpu').unconfigure(), () => dev.destroy()]) try { free(); } catch { /* the card has already let go */ } }
async function test(kind, N = 8) {
  const a = accum(W, H), set = dev.createQuerySet({ type: 'timestamp', count: 2 }), r = dev.createBuffer({ size: 16, usage: B.QUERY_RESOLVE | B.COPY_SRC }), m = dev.createBuffer({ size: 16, usage: B.COPY_DST | B.MAP_READ }), e = dev.createCommandEncoder(), w = e.beginComputePass(); emit(w, cur, a, [0, 0, W, H], [0, 0], 0, 1, -1, -1); w.end(); const c = e.beginComputePass({ timestampWrites: { querySet: set, beginningOfPassWriteIndex: 0, endOfPassWriteIndex: 1 } }), len = cur.chunks.reduce((s, c) => s + c.len, 0), i = cur.pieces.length >> 1, p = cur.pieces[i];
  if (kind === 'paper') emit(c, cur, a, [0, 0, W, H], [0, 0], 0, N, -1, -1); else emit(c, cur, a, [0, 0, W, H], [0, 0], 0, N, kind.startsWith('glow') ? i : -1, -1, kind === 'glow' || kind === 'one' ? p : { at: 0, len }); c.end(); e.resolveQuerySet(set, 0, 2, r, 0); e.copyBufferToBuffer(r, 0, m, 0, 16); Q.submit([e.finish()]);
  await m.mapAsync(GPUMapMode.READ); const t = new BigUint64Array(m.getMappedRange()), ms = Number(t[1] - t[0]) / 1e6 / N, n = kind === 'paper' ? W * H - len : kind === 'glow' || kind === 'one' ? p.len : len; a.t.forEach(t => t.destroy()); return { pixels: n, ms: +ms.toFixed(3), millionPathsPerSecond: +(n / ms / 1e3).toFixed(1) };
}
async function probe(x, y, w = 1, h = 1) {      // mean light in a box of the traced room, before the film
  const a = cur.a, bpr = Math.ceil(w * 16 / 256) * 256, m = dev.createBuffer({ size: bpr * h, usage: B.COPY_DST | B.MAP_READ }), e = dev.createCommandEncoder(); if (!a) return null; e.copyTextureToBuffer({ texture: a.t[0], origin: [x, y] }, { buffer: m, bytesPerRow: bpr }, [w, h]); Q.submit([e.finish()]); await m.mapAsync(GPUMapMode.READ);
  const f = new Float32Array(m.getMappedRange()), s = [0, 0, 0]; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let c = 0; c < 3; c++) s[c] += f[j * bpr / 4 + i * 4 + c] / f[j * bpr / 4 + i * 4 + 3] / w / h; return s.map(v => +v.toFixed(5));
}
export const face = {
  set, end, overlay, pick, where, drag, settle, wake, live, state, stat, dev, test, probe, cost, compileMs, FULL, FIRST, LOOK, canvas, ready: boot, inset: (o, quiet) => { Object.assign(inset, o); if (want && W && !quiet) set(want.state, want.scene); }, start: size, fit: () => { cam = null; if (want) set(want.state, want.scene); },
  hover: k => { if (k !== hover) { hover = k; wake(); } }, force: m => { state.forced = m; wake(); }, listen: f => { source = f; wake(); }, shown: f => { heard.add(f); return () => heard.delete(f); },
  // Boards to trace in the time left over. Making one costs a moment, so only one is made at a time, and only while nothing is sounding.
  ahead: list => { clearTimeout(face.wait); ahead = []; const go = () => { if (ended || !list.length || !cur || ahead.length >= 4) return; if (next_ || cur.shown < 24 || live.filter(v => v > .02).length > 1) return void (face.wait = setTimeout(go, 250)); const [s, c] = list.shift(); ahead.push(board(s, c, cam)); wake(); face.wait = setTimeout(go, 120); }; if (!q.has('only')) face.wait = setTimeout(go, 400); },
  get cur() { return cur; }, get next() { return next_; }, get aheadReady() { return ahead.filter(b => b.shown >= 24).length; }, get aheadCount() { return ahead.length; }, get settled() { return settled; }, get ppm() { return cur?.ppm; }, get mid() { return cur?.mid; }
}; window.face = face;
