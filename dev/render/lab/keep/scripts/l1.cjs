const fs = require('fs'), D = '%USERPROFILE%/OneDrive/Desktop/Interval/dev/render/lab/'; const edit = (f, list) => { let s = fs.readFileSync(D + f, 'utf8'); for (const [a, b] of list) { const n = s.split(a).length - 1; if (n !== 1) throw new Error(f + ': ' + n + ' matches: ' + a.slice(0, 90)); s = s.replace(a, () => b); } fs.writeFileSync(D + f, s); };
edit('trace.wgsl', [
  ['@group(0) @binding(2) var inkT: texture_2d<f32>;            // the printed sheet, in its own colours on the paper\'s colour', '@group(0) @binding(2) var inkT: texture_2d<f32>;            // how much ink lies where. Only light on its second bounce asks: what the eye sees of the sheet is printed afterwards, every frame, in show.wgsl'],
  ['const PI = 3.14159265;', '@group(1) @binding(3) var dirT: texture_storage_2d<rgba16float, read_write>;   // where the light on the bare sheet comes from: its slant (light times the slope towards it), how much of the window the spot can see, how much of the light is the window\'s\nconst PI = 3.14159265;'],
  ['fn inkAt(xy: vec2f) -> vec3f { return textureSampleLevel(inkT, lin, (xy - u.pmin) / u.psize, 0.).xyz; }\n', ''],
]);
let s = fs.readFileSync(D + 'trace.wgsl', 'utf8');
{ const a = s.indexOf('override BITE: f32'), z = s.indexOf('// Energy-preserving Oren-Nayar'); if (a < 0 || z < 0) throw 1;
  s = s.slice(0, a) + `// The first time a path meets the sheet it finds bare, level paper of one colour. So the picture keeps only the light that arrives, which is smooth and settles fast, and the grain, the ink and anything that moves are laid under that light when it is shown.
fn sheet(xy: vec2f, first: bool) -> Sheet {
  if ((u.mode & FURNACE) != 0u) { return Sheet(vec3f(1), 0., 1., vec3f(0, 0, 1)); } if (first) { return Sheet(stock(), 0., 1., vec3f(0, 0, 1)); }
  let k = textureSampleLevel(inkT, lin, (xy - u.pmin) / u.psize, 0.).x; return Sheet(mix(stock(), select(vec3f(.012), vec3f(.55, .49, .39), u.night == 1u), k), .016, .45, vec3f(0, 0, 1));
}
` + s.slice(z); }
{ const a = s.indexOf("// How the paper's own slope should take the main light."), z = s.indexOf('fn surface() -> bool {'); if (a < 0 || z < 0) throw 2;
  s = s.slice(0, a) + `var<private> slant: vec4f; var<private> aim: vec2f; var<private> before: f32;      // for the path in hand: what it adds to dirT, the slope towards where it went from the sheet, and its light until then
fn lum(c: vec3f) -> f32 { return dot(c, vec3f(.2126, .7152, .0722)); }
` + s.slice(z); }
fs.writeFileSync(D + 'trace.wgsl', s);
edit('trace.wgsl', [
  ['if (bounce == 0) { first = vec4f(m.rho * tooth(m.n, p), 0.); } var n = m.n;', 'if (bounce == 0) { first = vec4f(m.rho, 0.); } var n = m.n;'],
  ['if (s.pdf > 0. && l.z > 0.) { let r = sheetF(m, v, l); E += T * r.f * l.z * s.e / (s.pdf + r.pdf); } }\n    if (a.p > 0.', 'if (s.pdf > 0. && l.z > 0.) { let r = sheetF(m, v, l); let e = T * r.f * l.z * s.e / (s.pdf + r.pdf); E += e; if (bounce == 0) { slant = vec4f(lum(e) * s.d.xy / max(s.d.z, .15), 1., lum(e)); } } }\n    if (bounce == 0) { before = lum(E); }\n    if (a.p > 0.'],
  ['last = pdf; counted = !nee; Dir = x; O = q; return onward();\n  }', 'last = pdf; counted = !nee; if (bounce == 0) { aim = x.xy / max(x.z, .2); } Dir = x; O = q; return onward();\n  }'],
  ['setLamp(); var c = vec3f(0); var a = vec4f(0);', 'setLamp(); var c = vec3f(0); var a = vec4f(0); var b = vec4f(0);'],
  ['first = vec4f(0); O = eye;', 'first = vec4f(0); slant = vec4f(0); aim = vec2f(0); before = 0.; O = eye;'],
  ['a += first; s++;', 'a += first; let away = lum(E) - before; if (away > 0. && away < 1e5) { slant += vec4f(away * aim, 0., 0.); } b += slant; s++;'],
  ['textureStore(momT, at, vec4f((om * n0 + m) / n1, 0, 0, 0));', 'textureStore(momT, at, vec4f((om * n0 + m) / n1, 0, 0, 0));\n  if (u.lit < 0 && u.lifted < 0) { var ob = vec4f(0); if (u.n > 0u) { ob = textureLoad(dirT, at); } textureStore(dirT, at, (ob * n0 + b) / n1); }'],
]);
edit('resolve.wgsl', [
  ['override CLAY: f32 = 4.;', "@group(0) @binding(7) var dirS: texture_2d<f32>;                        // the slant of the light on the sheet, smoothed with the same weights as the light\n@group(0) @binding(8) var dirI: texture_2d<f32>;\n@group(0) @binding(9) var dirO: texture_storage_2d<rgba16float, write>;\noverride CLAY: f32 = 4.;"],
  ['textureStore(outT, g.xy, vec4f(c / d, select(min(', 'textureStore(dirO, g.xy, textureLoad(dirS, g.xy, 0)); textureStore(outT, g.xy, vec4f(c / d, select(min('],
  ['if (c.w < 0.) { textureStore(outT, p, c); return; }', 'if (c.w < 0.) { textureStore(outT, p, c); return; } var sd = textureLoad(dirI, p, 0);'],
  ['sum += w * e.rgb; sv += w * w * e.w; w0 += w;', 'sum += w * e.rgb; sv += w * w * e.w; w0 += w; sd += w * textureLoad(dirI, q, 0);'],
  ['textureStore(outT, p, vec4f(sum / w0, sv / (w0 * w0)));', 'textureStore(outT, p, vec4f(sum / w0, sv / (w0 * w0))); textureStore(dirO, p, sd / w0);'],
  ['textureStore(outT, g.xy, vec4f(c, 1.)); textureStore(albT, g.xy, vec4f(sqrt(a.rgb), a.w));', 'textureStore(outT, g.xy, vec4f(c, 1.)); textureStore(albT, g.xy, vec4f(sqrt(a.rgb), a.w));\n  let v = textureLoad(dirI, g.xy, 0); let y = max(lum(c), 1e-6); textureStore(dirO, g.xy, vec4f(clamp(v.xy / y, vec2f(-3.), vec2f(3.)), v.z, saturate(v.w / y)));'],
  ['@group(0) @binding(3) var inkA: texture_2d<f32>;\n@group(0) @binding(4) var inkB: texture_2d<f32>;\n', '@group(0) @binding(3) var dirN: texture_storage_2d<rgba16float, read_write>;\n@group(0) @binding(4) var dirL: texture_2d<f32>;\n'],
  ["  let e = 1.5 / k.ppm / k.psize; for (var i = 0; i < 5; i++) { let o = array<vec2f, 5>(vec2f(0), vec2f(1, 1), vec2f(-1, 1), vec2f(1, -1), vec2f(-1, -1))[i] * e; let d = abs(textureSampleLevel(inkA, lin, uv + o, 0.).rgb - textureSampleLevel(inkB, lin, uv + o, 0.).rgb); w *= 1. - smoothstep(.004, .02, max(d.x, max(d.y, d.z))); }\n", ''],
  ['textureLoad(oldT, g.xy, 0).rgb, a), 1.));\n', 'textureLoad(oldT, g.xy, 0).rgb, a), 1.)); textureStore(dirN, g.xy, mix(textureLoad(dirN, g.xy), textureLoad(dirL, g.xy, 0), a));\n'],
]);
console.log('ok');
