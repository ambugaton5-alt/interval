/**
 * Interval deterministic Node.js builder (mirrors dev/tools/page.py.txt byte-for-byte with esbuild 0.25.12).
 * Usage:
 *   node dev/tools/build_node.mjs build
 *   node dev/tools/build_node.mjs check
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { compileTerms, compileFacts } from '../corpus/builders.mjs';
import { reportLiveLibrary } from '../corpus/store.mjs';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..', '..');
const SRC = path.join(ROOT, 'dev', 'src', 'page');
const PAGE = path.join(ROOT, 'index.html');

function resolveEsbuild() {
  if (process.env.ESBUILD && fs.existsSync(process.env.ESBUILD)) return { cmd: process.env.ESBUILD, prefix: [] };
  const npxCache = path.join(process.env.LOCALAPPDATA || '', 'npm-cache', '_npx');
  if (fs.existsSync(npxCache)) {
    for (const d of fs.readdirSync(npxCache)) {
      const cand = path.join(npxCache, d, 'node_modules', '@esbuild', 'win32-x64', 'esbuild.exe');
      if (fs.existsSync(cand)) return { cmd: cand, prefix: [] };
      const cand2 = path.join(npxCache, d, 'node_modules', '.bin', 'esbuild.cmd');
      if (fs.existsSync(cand2)) return { cmd: cand2, prefix: [] };
    }
  }
  return { cmd: process.platform === 'win32' ? 'C:\\Program Files\\nodejs\\npx.cmd' : 'npx', prefix: ['--yes', 'esbuild@0.25.12'] };
}
const ESB = resolveEsbuild();

function vunits(text) {
  return text.replace(/(?<![\w.#/+=-])(?<!--iv-vh,)(?<!--iv-vw,)(-?(?:\d+\.?\d*|\.\d+))([dsl]?)v([hw])\b/g,
    (_, num, mod, axis) => `calc(${num}*var(--iv-v${axis},1${mod}v${axis}))`);
}

function esbuild(text, loader, flags) {
  const args = [...ESB.prefix, `--loader=${loader}`, ...flags];
  const out = execFileSync(ESB.cmd, args, { input: text, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, shell: ESB.cmd.endsWith('.cmd') });
  return vunits(out.replace(/\r?\n$/, ''));
}

function glslLean(src) {
  let ticks = 0;
  for (let i = 0; i < src.length; i++) if (src[i] === '`') ticks++;
  if (ticks % 2 !== 0) throw new Error('19-fw-script.js: odd number of backticks');
  // Pack common shader tokens on disk. Restore the exact GLSL before
  // compilation, including strings assembled from several source files.
  const words = 'float vec2 vec3 smoothstep uniform u_night return clamp normalize texture2D sdShape u_unit gl_FragColor pigment vec4 length u_dpr gl_FragCoord u_mask sampler2D vnoise rough varying bounce pbrNeutral transmission u_res sdBox isWall rimWidth u_tooth neutral diffScale facingKey white afterlightDisplay';
  const table = new Map(words.split(' ').map((word,i) => [word, '~'+i.toString(36)]));
  const packed = src.replace(/`[^`]*`/g, (t) => {
    // Include the small shader fragments joined into the main source
    // before token expansion, including pieces with no uniforms.
    if (!/gl_FragColor|precision highp|uniform |\b(?:float|vec[234]) /.test(t)) return t;
    t = t.replace(/[ \t]*\/\/(?!@F\d)[^\n]*/g, '');
    t = t.replace(/\n[ \t]+/g, '\n');
    // Preserve preprocessor lines and token boundaries, especially + + and - -.
    t = t.replace(/^[^#\n][^\n]*/gm, line => line
      .replace(/[ \t]*([{}()=,;:*\/<>?])[ \t]*/g, '$1')
      .replace(/(?<=[\w.)]) +([+-]) +(?=[\w.(])/g, '$1'));
    if(t.includes('~')) throw Error('Reserved GLSL escape');
    return t.replace(/\n{2,}/g, '\n').replace(/\b\w+\b/g, w => table.get(w) || w);
  });
  return packed.replace('gl.shaderSource(x, src);',
    "const tokens='"+words+"'.split(' ');gl.shaderSource(x,src.replace(/~([0-9a-z])/g,(_,c)=>tokens[parseInt(c,36)]));");
}

function readCatalogueSource() {
  const p = path.join(ROOT, 'dev', 'src', 'band', 'progressions.json');
  return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null;
}

// Keep the authored step grids readable. In the page, share identical
// patterns and spell each drum lane as one letter plus a two-digit index.
function packGrooves(src) {
  const table = new Map();
  function id(steps) {
    if (!table.has(steps)) table.set(steps, table.size);
    if (table.size > 1296) throw Error('Groove dictionary full');
    return table.get(steps).toString(36).padStart(2, '0');
  }
  const pattern = /'[.xXogR58A3DuUd6bCmKP24]+'/.source;
  const lanes = '\\{ [A-Z]: '+pattern+'(?:, [A-Z]: '+pattern+')* \\}';
  const levels = entry => new RegExp('\\{\\s*low: ('+entry+'),\\s*mid: ('+entry+'),\\s*high: ('+entry+'),?\\s*\\}', 'g');
  const kit = row => row.slice(2,-2).split(', ').map(x => x[0]+id(x.slice(4,-1))).join('');
  let out = src.replace(levels(lanes), (_,a,b,c) => "ivKit('"+[a,b,c].map(kit).join(' ')+"')");
  out = out.replace(levels(pattern), (_,a,b,c) => "ivLine('"+[a,b,c].map(x=>id(x.slice(1,-1))).join('')+"')");
  if (!table.size) return out;
  const data = [...table.keys()].join(' ').replace(/\.{2,16}/g, s=>'efhijklnpqrstvw'[s.length-2]);
  const code = fs.readFileSync(path.join(SRC,'grooves.js.txt'),'utf8').replace('@@GRIDS@@',data);
  return out.replace('const __mods = {};', () => 'const __mods = {};\n'+code);
}

function bandText(src) {
  const why = {}, note = {};
  const un = (x) => x.replace(/\\(.)/g, '$1');
  const checkText = (x, where) => {
    if (/\\[^'\\]/.test(x)) throw new Error(`band text: ${where} uses disallowed escape`);
    return un(x);
  };
  const cat = readCatalogueSource();
  if (cat && Array.isArray(cat.progressions)) {
    for (const row of cat.progressions) {
      if (row.id && row.why) why[row.id] = row.why;
    }
  }
  let n = 0;
  let out = src.replace(/^([ \t]*P\('([^']+)', '[^']*', '[^']*', '[^']*', \[[^\]]*\], '(?:[^'\\]|\\.)*', )'((?:[^'\\]|\\.)*)'/gm, (m, p1, id, w) => {
    n++;
    if (w) why[id] = checkText(w, id);
    return p1 + "''";
  });
  const rows = (src.match(/^[ \t]*P\('/gm) || []).length;
  if (n !== rows) {
    throw new Error(`band text: read ${n} of ${rows} progression rows`);
  }
  out = out.replace(/^([ \t]*G\('([^']+)',.*?note: )'((?:[^'\\]|\\.)*)'/gm, (m, p1, id, nt) => {
    note[id] = checkText(nt, id);
    return p1 + "''";
  });
  const data = { note, why };
  const sortObj = (o) => {
    if (Array.isArray(o)) return o.map(sortObj);
    if (o && typeof o === 'object') {
      const r = {};
      for (const k of Object.keys(o).sort()) r[k] = sortObj(o[k]);
      return r;
    }
    return o;
  };
  return [out, JSON.stringify(sortObj(data))];
}

function buildBandCatalogue(write = true) {
  const cat = readCatalogueSource();
  if (!cat) return [0, true];
  const slim = {
    version: cat.version || 1,
    genres: cat.genres || [],
    rarity: cat.rarity || {},
    aliases: cat.aliases || {},
    progressions: (cat.progressions || []).map((p) => {
      const copy = { ...p };
      copy.why = '';
      return copy;
    }),
  };
  const js = JSON.stringify(slim);
  return writeIfChanged(path.join(ROOT, 'band-catalogue.json'), js, write);
}

function buildRigUi(write = true) {
  const src = fs.readFileSync(path.join(ROOT, 'dev', 'src', 'band', 'rig-ui.js'), 'utf8');
  const js = esbuild(src, 'js', ['--minify-whitespace', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'rig-ui.js'), js, write);
}

function buildBandV2(write = true) {
  const entry = path.join(ROOT, 'dev', 'src', 'band', 'band-v2-entry.js');
  if (!fs.existsSync(entry)) return [0, true];
  const args = [...ESB.prefix, entry, '--bundle', '--format=iife', '--platform=browser', '--minify', '--charset=utf8'];
  const out = execFileSync(ESB.cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, shell: ESB.cmd.endsWith('.cmd') });
  const js = vunits(out.replace(/\r?\n$/, '')) + '\n';
  return writeIfChanged(path.join(ROOT, 'band-v2.js'), js, write);
}

function buildTracksV2(write = true) {
  const p = path.join(ROOT, 'dev', 'src', 'band', 'tracks-v2.json');
  if (!fs.existsSync(p)) return [0, true];
  const data = JSON.parse(fs.readFileSync(p, 'utf8'));
  const js = JSON.stringify(data);
  return writeIfChanged(path.join(ROOT, 'tracks-v2.json'), js, write);
}

function buildTrackBrowser(write = true) {
  const d = path.join(ROOT, 'dev', 'src', 'band');
  const jsPath = path.join(d, 'track-browser.js');
  if (!fs.existsSync(jsPath)) return [0, true];
  const css = esbuild(fs.readFileSync(path.join(d, 'track-browser.css'), 'utf8'), 'css', ['--minify-whitespace', '--charset=utf8']);
  if (css.includes('`') || css.includes('${')) throw new Error('track-browser.css must not contain backtick or ${');
  const src = fs.readFileSync(jsPath, 'utf8');
  if (!src.includes('/*@@CSS@@*/')) throw new Error('track-browser.js missing /*@@CSS@@*/');
  const js = esbuild(src.replace('/*@@CSS@@*/', css), 'js', ['--minify', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'track-browser.js'), js, write);
}

function writeIfChanged(dst, content, write) {
  const same = fs.existsSync(dst) && fs.readFileSync(dst, 'utf8') === content;
  if (write && !same) fs.writeFileSync(dst, content, 'utf8');
  return [Buffer.byteLength(content, 'utf8'), same];
}

function buildTuner(write = true) {
  const d = path.join(ROOT, 'dev', 'src', 'tuner');
  const core = fs.readFileSync(path.join(d, 'core.js'), 'utf8');
  let sheet = fs.readFileSync(path.join(d, 'sheet.js'), 'utf8');
  const css = esbuild(fs.readFileSync(path.join(d, 'tuner.css'), 'utf8'), 'css', ['--minify-whitespace', '--charset=utf8']);
  if (css.includes('`') || css.includes('${')) throw new Error('tuner.css must not contain backtick or ${');
  sheet = sheet.replace('/*@@CSS@@*/', css);
  const js = core.replace('  /* @@SHEET@@ */\n', sheet);
  return writeIfChanged(path.join(ROOT, 'tuner.js'), js, write);
}

function buildSynth(write = true) {
  const src = fs.readFileSync(path.join(ROOT, 'dev', 'src', 'synth', 'ivsynth.js'), 'utf8');
  const js = esbuild(src, 'js', ['--minify', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'synth.js'), js, write);
}

function buildLibrary(write = true) {
  const d = path.join(ROOT, 'dev', 'src', 'library');
  const css = esbuild(fs.readFileSync(path.join(d, 'library.css'), 'utf8'), 'css', ['--minify-whitespace', '--charset=utf8']);
  if (css.includes('`') || css.includes('${')) throw new Error('library.css must not contain backtick or ${');
  const src = fs.readFileSync(path.join(d, 'lib2.js'), 'utf8');
  if (!src.includes('/*@@CSS@@*/') || !src.includes('/*@@SONGS@@*/[]')) throw new Error('lib2.js missing CSS or song marker');
  const songs = JSON.parse(fs.readFileSync(path.join(d, 'songs.json'), 'utf8'))
    .filter(s => s.reference).map(({id, title, artist, video, start, reference, chords}) => ({id, title, artist, video, start, reference, ...(chords && {along: 1})}));
  const library = src.replace('/*@@CSS@@*/', css).replace('/*@@SONGS@@*/[]', () => JSON.stringify(songs));
  const js = esbuild(library, 'js', ['--minify', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'lib2.js'), js, write);
}

// The recording player and the play-along page load as one file. Mirror page.py.txt.
function buildPlayAlong(write = true) {
  const d = path.join(ROOT, 'dev', 'src', 'library');
  const css = esbuild(fs.readFileSync(path.join(d, 'play-along.css'), 'utf8'), 'css', ['--minify-whitespace', '--charset=utf8']);
  if (css.includes('`') || css.includes('${')) throw new Error('play-along.css must not contain backtick or ${');
  const src = fs.readFileSync(path.join(d, 'play-along.js'), 'utf8');
  if (!src.includes('/*@@CSS@@*/') || !src.includes('/*@@SONGS@@*/[]')) throw new Error('play-along.js missing CSS or song marker');
  const songs = JSON.parse(fs.readFileSync(path.join(d, 'songs.json'), 'utf8'))
    .filter(s => s.chords).map(({id, title, artist, video, start, playFrom = start, chords, chordNote, tuneNote}) =>
      ({id, title, artist, video, start:playFrom, chords, chordNote, tuneNote}));
  const page = src.replace('/*@@CSS@@*/', () => css).replace('/*@@SONGS@@*/[]', () => JSON.stringify(songs));
  const player = fs.readFileSync(path.join(d, 'song-player.js'), 'utf8');
  const js = esbuild(player + '\n' + page, 'js', ['--minify', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'play-along.js'), js, write);
}

function buildStand(write = true) {
  const d = path.join(ROOT, 'dev', 'src', 'stand');
  const css = esbuild(fs.readFileSync(path.join(d, 'stand.css'), 'utf8'), 'css', ['--minify-whitespace', '--charset=utf8']);
  if (css.includes('`') || css.includes('${')) throw new Error('stand.css must not contain backtick or ${');
  const src = fs.readFileSync(path.join(d, 'stand.js'), 'utf8');
  if (!src.includes('/*@@CSS@@*/')) throw new Error('stand.js missing /*@@CSS@@*/');
  const js = esbuild(src.replace('/*@@CSS@@*/', css), 'js', ['--minify-whitespace', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'stand.js'), js, write);
}

function buildFb(write = true) {
  const d = path.join(ROOT, 'dev', 'src', 'fretboard');
  const parts = ['fb-state.js', 'fb-svg-layers.js'].map((f) => fs.readFileSync(path.join(d, f), 'utf8'));
  const js = esbuild(parts.join('\n'), 'js', ['--minify', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'fb.js'), js, write);
}

function buildFbRibbon(write = true) {
  const p = path.join(ROOT, 'dev', 'src', 'fretboard', 'fb-ribbon.js');
  if (!fs.existsSync(p)) return [0, true];
  const js = esbuild(fs.readFileSync(p, 'utf8'), 'js', ['--minify', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'fb-ribbon.js'), js, write);
}

function buildFbCalliper(write = true) {
  const p = path.join(ROOT, 'dev', 'src', 'fretboard', 'fb-calliper.js');
  if (!fs.existsSync(p)) return [0, true];
  const js = esbuild(fs.readFileSync(p, 'utf8'), 'js', ['--minify', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'fb-calliper.js'), js, write);
}

function buildFbExport(write = true) {
  const p = path.join(ROOT, 'dev', 'src', 'fretboard', 'fb-export.js');
  if (!fs.existsSync(p)) return [0, true];
  const js = esbuild(fs.readFileSync(p, 'utf8'), 'js', ['--minify', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'fb-export.js'), js, write);
}

function leanLensesCss(css) {
  let out = css.replace(/\/\*[\s\S]*?\*\//g, '');
  out = out.replace(/[ \t]*\{[ \t]*/g, '{');
  out = out.replace(/;?[ \t]*\}/g, '}');
  out = out.replace(/([;:,])[ \t]+/g, '$1');
  out = out.replace(/[ \t]*([>,])[ \t]*/g, '$1');
  out = out.replace(/\n[ \t]+/g, '\n');
  out = out.replace(/\n+/g, '\n');
  return out;
}

function buildLenses(write = true) {
  const d = path.join(ROOT, 'dev', 'src', 'lenses');
  const parts = [fs.readFileSync(path.join(d, '_bundle-head.js'), 'utf8')];
  for (const line of fs.readFileSync(path.join(d, 'ORDER.txt'), 'utf8').split(/\r?\n/)) {
    const p = line.trim();
    if (!p) continue;
    parts.push(`// ---- ${p}\n` + fs.readFileSync(path.join(d, p), 'utf8'));
  }
  let text = parts.join('');
  const a1 = text.indexOf('const AT_CSS = (() => {');
  if (a1 >= 0) {
    const b1 = text.indexOf('\n})();', a1);
    if (b1 >= 0) text = text.slice(0, a1) + leanLensesCss(text.slice(a1, b1)) + text.slice(b1);
  }
  const a2 = text.indexOf('const CSS = "');
  if (a2 >= 0) {
    const j = a2 + 'const CSS = '.length;
    let end = j + 1;
    while (end < text.length) {
      if (text[end] === '\\') { end += 2; continue; }
      if (text[end] === '"') { end++; break; }
      end++;
    }
    const val = JSON.parse(text.slice(j, end));
    text = text.slice(0, j) + JSON.stringify(leanLensesCss(val)) + text.slice(end);
  }
  const args = [...ESB.prefix, '--loader=js', '--minify', '--charset=utf8'];
  const min = execFileSync(ESB.cmd, args, { input: text, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, shell: ESB.cmd.endsWith('.cmd') }).replace(/\r\n/g, '\n');
  const js = '/* Interval · Lenses and the Scale Atlas. Built from dev/src/lenses/ by dev/tools/lenses.py.txt: edit the sources. */\n' + min;
  return writeIfChanged(path.join(ROOT, 'lenses.js'), js, write);
}

// Build before render() fingerprints the public filenames. Mirror page.py.txt.
function buildStandaloneScripts(write) {
  let same = true;
  for (const [rel, flag, output] of [
    ['fretboard/circle.js', '--minify-whitespace'],
    ['fretboard/chords.js', '--minify'],
    ['tour/tour.js', '--minify'],
    ['library/tess.js', '--minify'],
    ['library/compare.js', '--minify'],
    ['library/practice-session.js', '--minify'],
    ['band/band-response.js', '--minify'],
    ['band/co-composer.js', '--minify'],
    ['interaction/feel.js', '--minify'],
    ['interaction/gesture.js', '--minify'],
    ['interaction/haptics.js', '--minify'],
    ['folio/opal/scene.js', '--minify', 'optics/folio.js'],
  ]) {
    const name = output || path.basename(rel);
    if (write && output) fs.mkdirSync(path.dirname(path.join(ROOT, output)), {recursive:true});
    const src = fs.readFileSync(path.join(ROOT, 'dev', 'src', rel), 'utf8');
    const js = esbuild(src, 'js', [flag, '--charset=utf8']) + '\n';
    const [size, matches] = writeIfChanged(path.join(ROOT, name), js, write);
    if (write) console.log(`build: ${name} ${size.toLocaleString()} bytes`);
    if (!matches) same = false;
  }
  return same;
}

function pageLightSpec() {
  return JSON.parse(fs.readFileSync(path.join(ROOT, 'dev', 'src', 'folio', 'page-light.json'), 'utf8'));
}

function pageLightCss(spec) {
  const pct = (v) => `${Math.round(v * 100)}%`;
  const dayStops = spec.day.stops.map((s) => `${s.hex} ${pct(s.at)}`).join(', ');
  const nightStops = spec.night.stops.map((s) => `${s.hex} ${pct(s.at)}`).join(', ');
  return {
    day: `linear-gradient(${spec.day.angleDeg}deg, ${dayStops})`,
    night: `radial-gradient(${pct(spec.night.radii[0])} ${pct(spec.night.radii[1])} at ${pct(spec.night.center[0])} ${pct(spec.night.center[1])}, ${nightStops})`,
  };
}

function hexToRgb255(hex) {
  let h = hex.replace('#', '');
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

function pageLightGlsl(spec, nightVar) {
  const rad = (spec.day.angleDeg * Math.PI) / 180;
  const dx = Number(Math.sin(rad).toFixed(5));
  const dy = Number((-Math.cos(rad)).toFixed(6));
  const dEnd = hexToRgb255(spec.day.stops[spec.day.stops.length - 1].hex).map((v) => Number((v / 255).toFixed(5)));
  const dStartAt = spec.day.stops[1].at;
  const dSpan = Number((1 - dStartAt).toFixed(2));
  const ns = spec.night.stops;
  const nRgb = ns.map((s) => hexToRgb255(s.hex).map((v) => `${v}.`).join(', '));
  const [cx, cy] = spec.night.center;
  const [rx, ry] = spec.night.radii;
  const s1 = ns[1].at, s2 = ns[2].at, s3 = ns[3].at;
  const d12 = Number((s2 - s1).toFixed(2)), d23 = Number((s3 - s2).toFixed(2)), d34 = Number((1 - s3).toFixed(2));
  const fmt = (x) => String(x).replace(/^0\./, '.');
  return [
    'vec3 pageLight(vec2 q){',
    `  if (${nightVar} > 0.5) { float t = length((q - u_vp.zw * vec2(${cx}, ${cy})) / u_vp.zw / vec2(${rx}, ${ry}));`,
    `    vec3 a = vec3(${nRgb[0]}) / 255., b = vec3(${nRgb[1]}) / 255., c = vec3(${nRgb[2]}) / 255., d = vec3(${nRgb[3]}) / 255., e = vec3(${nRgb[4]}) / 255.;`,
    `    return t < ${fmt(s1)} ? mix(a, b, t / ${fmt(s1)}) : t < ${fmt(s2)} ? mix(b, c, (t - ${fmt(s1)}) / ${fmt(d12)}) : t < ${fmt(s3)} ? mix(c, d, (t - ${fmt(s2)}) / ${fmt(d23)}) : mix(d, e, min((t - ${fmt(s3)}) / ${fmt(d34)}, 1.)); }`,
    `  vec2 d = vec2(${dx}, ${dy});`,
    `  return mix(vec3(1.0), vec3(${dEnd.join(', ')}), clamp((dot(q - u_vp.zw * 0.5, d) / dot(u_vp.zw, d) + 0.5 - ${dStartAt}) / ${dSpan}, 0.0, 1.0));`,
    '}',
  ].join('\n');
}

function buildSplitBlock(dirName, blockName, write = true) {
  const d = path.join(SRC, dirName);
  const orderPath = path.join(d, 'ORDER.txt');
  if (!fs.existsSync(orderPath)) return [0, true];
  const names = fs.readFileSync(orderPath, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  const body = names.map((n) => fs.readFileSync(path.join(d, n), 'utf8')).join('');
  return writeIfChanged(path.join(SRC, 'blocks', blockName), body, write);
}

function buildBandEngine(write = true) {
  const d = path.join(ROOT, 'dev', 'src', 'audio');
  const engPath = path.join(d, 'band-engine.js');
  const roomPath = path.join(d, 'room-dsp.js');
  if (!fs.existsSync(engPath) || !fs.existsSync(roomPath)) return [0, true];
  const eng = fs.readFileSync(engPath, 'utf8');
  const room = fs.readFileSync(roomPath, 'utf8').trimEnd();
  if (!eng.includes('/*@@ROOM_DSP@@*/')) throw new Error('dev/src/audio/band-engine.js missing /*@@ROOM_DSP@@*/');
  const out = eng.replace('/*@@ROOM_DSP@@*/', room);
  return writeIfChanged(path.join(SRC, 'blocks', '08-iv-band-engine.js'), out, write);
}

function buildFolioCss(write = true) {
  const srcPath = path.join(ROOT, 'dev', 'src', 'folio', 'folio.css');
  if (!fs.existsSync(srcPath)) return [0, true];
  const pl = pageLightCss(pageLightSpec());
  const css = fs.readFileSync(srcPath, 'utf8')
    .replace('/*@@PAGE_LIGHT_DAY@@*/', pl.day)
    .replace('/*@@PAGE_LIGHT_NIGHT@@*/', pl.night);
  return writeIfChanged(path.join(ROOT, 'folio.css'), esbuild(css, 'css', ['--minify-whitespace', '--charset=utf8']) + '\n', write);
}

function buildSw(write = true) {
  const tplPath = path.join(ROOT, 'dev', 'src', 'pwa', 'sw.js');
  if (!fs.existsSync(tplPath)) return [0, true];
  const rootSkip = new Set(['sw.js', 'package.json', 'package-lock.json', 'practice.js', 'play.js', 'partner.js', 'stretch.js']);
  const rootExt = new Set(['.html', '.js', '.css', '.json', '.webmanifest', '.svg']);
  // E02: deduplicate root navigation (./index.html serves both / and /index.html offline)
  const urls = [];
  for (const name of fs.readdirSync(ROOT).sort()) {
    if (name.startsWith('.') || rootSkip.has(name)) continue;
    const full = path.join(ROOT, name);
    if (!fs.statSync(full).isFile()) continue;
    if (!rootExt.has(path.extname(name).toLowerCase())) continue;
    urls.push('./' + name);
  }
  const walkDir = (relDir) => {
    const abs = path.join(ROOT, relDir);
    if (!fs.existsSync(abs)) return;
    for (const e of fs.readdirSync(abs, { withFileTypes: true })) {
      const sub = relDir + '/' + e.name;
      if (e.isDirectory()) walkDir(sub);
      else urls.push('./' + sub);
    }
  };
  for (const d of ['paper', 'rooms', 'rig', 'fonts']) walkDir(d);
  urls.sort(); // Match Python independent of locale and directory traversal order.
  // Include fixed-length digests for every precached response, even unversioned modules.
  const h = crypto.createHash('sha256');
  h.update(JSON.stringify(urls));
  for (const url of urls)
    h.update(crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, url))).digest());
  const ver = h.digest('hex').slice(0, 10);
  const src = fs.readFileSync(tplPath, 'utf8')
    .replace('/*@@SHELL_VERSION@@*/', ver)
    .replace('/*@@SHELL_URLS@@*/', JSON.stringify(urls));
  const js = esbuild(src, 'js', ['--minify-whitespace', '--charset=utf8']) + '\n';
  return writeIfChanged(path.join(ROOT, 'sw.js'), js, write);
}

function buildFolioLit(write = true) {
  const spec = pageLightSpec();
  let raw = fs.readFileSync(path.join(ROOT, 'dev', 'src', 'folio', 'folio-lit.js'), 'utf8');
  raw = raw
    .replace('/*@@PAGE_LIGHT_GLSL:u_night@@*/', pageLightGlsl(spec, 'u_night'))
    .replace('/*@@PAGE_LIGHT_GLSL:u_vnight@@*/', pageLightGlsl(spec, 'u_vnight'));
  const src = glslLean(raw);
  const js = esbuild(src, 'js', ['--minify', '--charset=utf8']) + '\n';
  const result = writeIfChanged(path.join(ROOT, 'folio-lit.js'), js, write);
  const stage = fs.readFileSync(path.join(ROOT, 'dev', 'src', 'folio', 'folio-studio.js'), 'utf8');
  const studio = esbuild(glslLean(stage), 'js', ['--minify','--charset=utf8']) + '\n';
  const extra = writeIfChanged(path.join(ROOT, 'folio-studio.js'), studio, write);
  return [result[0], result[1] && extra[1]];
}

function buildTerms(write = true) {
  const tRes = compileTerms({ root: ROOT, write });
  if (!tRes.ok) throw new Error('terms: ' + tRes.errors.slice(0, 8).join('; '));
  const d = path.join(ROOT, 'dev', 'src', 'terms');
  const css = esbuild(fs.readFileSync(path.join(d, 'terms.css'), 'utf8'), 'css', ['--minify-whitespace', '--charset=utf8']);
  if (css.includes('`') || css.includes('${')) throw new Error('terms.css must not contain backtick or ${');
  const src = fs.readFileSync(path.join(d, 'terms.js'), 'utf8');
  if (!src.includes('/*@@CSS@@*/')) throw new Error('terms.js missing /*@@CSS@@*/');
  const js = esbuild(src.replace('/*@@CSS@@*/', css), 'js', ['--minify', '--charset=utf8']) + '\n';
  const [jsBytes, jsSame] = writeIfChanged(path.join(ROOT, 'terms.js'), js, write);
  return [jsBytes, tRes.bytes, jsSame && tRes.matchesDisk];
}

function buildFacts(write = true) {
  const fRes = compileFacts({ root: ROOT, write });
  if (!fRes.ok) throw new Error('facts: ' + fRes.errors.slice(0, 8).join('; '));
  return [fRes.bytes, fRes.matchesDisk];
}

function buildBandtext(write = true) {
  const [, js] = bandText(fs.readFileSync(path.join(SRC, 'blocks', '09-iv-band.js'), 'utf8'));
  return writeIfChanged(path.join(ROOT, 'bandtext.json'), js, write);
}

function buildContent(write = true) {
  const layersDir = path.join(ROOT, 'dev', 'content', 'layers');
  if (!fs.existsSync(path.join(layersDir, 'inline.json'))) return [0, 0, true];
  const K = new Set(['p', 'h2', 'h3', 'table', 'figure', 'img', 'quote', 'ul', 'ol', 'missing', 'note']);
  const loadLayer = (f) => JSON.parse(fs.readFileSync(path.join(layersDir, f), 'utf8'));

  const pass135 = (c, p) => {
    const old = Object.fromEntries(c.readings.map((r) => [r.id, r]));
    for (const r of p.readings) {
      const o = old[r.id];
      if (!o) continue;
      for (const k of ['kind', 'topic', 'instrument', 'slug']) if (k in o) r[k] = o[k];
      const x = (o.blocks || []).filter((b) => !K.has(b.t));
      if (x.length) {
        let i = r.blocks.findIndex((b) => b.t === 'h2');
        i = i < 0 ? 0 : i + 1;
        while (i < r.blocks.length && r.blocks[i].t !== 'p') i++;
        const pos = Math.min(i + 1, r.blocks.length);
        r.blocks.splice(pos, 0, ...x);
      }
    }
    const nw = Object.fromEntries(p.readings.map((r) => [r.id, r]));
    c.readings = c.readings.map((r) => nw[r.id] || r).concat(p.readings.filter((r) => !(r.id in old)));
    for (const [k, v] of Object.entries(p.examples || {})) if (!(k in c.examples)) c.examples[k] = v;
    return c;
  };

  const overlay = (c, p) => {
    const by = Object.fromEntries(c.readings.map((r) => [r.id, r]));
    const order = c.readings.map((r) => r.id);
    for (const r of p.readings || []) {
      const o = by[r.id];
      if (o) {
        for (const k of ['kind', 'topic', 'instrument', 'slug']) if (!(k in r) && k in o) r[k] = o[k];
      }
      if (r.instrument === null) delete r.instrument;
      by[r.id] = r;
      if (!order.includes(r.id)) order.push(r.id);
    }
    for (const x of p.patches || []) {
      const r = by[x.reading];
      if (!r) continue;
      if ('instrument' in x) {
        if (x.instrument === null) delete r.instrument;
        else r.instrument = x.instrument;
      }
      if (x.replaceBlocks) r.blocks = x.replaceBlocks;
      if (x.blocks && x.blocks.length) {
        let i = r.blocks.length;
        if (x.section) {
          const h = r.blocks.findIndex((b) => b.t === 'h2' && b.id === x.section);
          if (h >= 0) {
            if (x.at === 'lead') {
              i = h + 1;
              while (i < r.blocks.length && r.blocks[i].t === 'p') i++;
            } else {
              const j = r.blocks.findIndex((b, k) => k > h && b.t === 'h2');
              i = j < 0 ? r.blocks.length : j;
            }
          }
        }
        r.blocks.splice(i, 0, ...x.blocks);
      }
      if (x.related && x.related.length) {
        const seq = (x.relatedFirst ? x.related : []).concat(r.related || [], x.related);
        r.related = [...new Set(seq)];
      }
      if (x.keywords && x.keywords.length) r.keywords = [...new Set((r.keywords || []).concat(x.keywords))];
      if (x.asks && x.asks.length) r.asks = (r.asks || []).concat(x.asks);
      if (x.tools && x.tools.length) r.tools = x.tools;
    }
    c.readings = order.map((id) => by[id]);
    for (const [k, v] of Object.entries(p.examples || {})) c.examples[k] = v;
    for (const col of p.collections || []) {
      const o = c.collections.find((x) => x.id === col.id);
      if (!o) { c.collections.push(col); continue; }
      if (col.items && col.items.length) o.items = col.items;
      for (const a of col.add || []) {
        if (o.items.includes(a.id)) continue;
        const at = a.after && o.items.includes(a.after) ? o.items.indexOf(a.after) + 1 : 0;
        o.items.splice(at > 0 ? at : o.items.length, 0, a.id);
      }
    }
    if (Array.isArray(p.removeReadings) && p.removeReadings.length) {
      const rm = new Set(p.removeReadings);
      c.readings = c.readings.filter((r) => !rm.has(r.id));
      for (const r of c.readings) {
        if (Array.isArray(r.related)) r.related = r.related.filter((id) => !rm.has(id));
      }
      for (const col of c.collections || []) {
        if (Array.isArray(col.items)) col.items = col.items.filter((id) => !rm.has(id));
      }
    }
    if (Array.isArray(p.removeCollections) && p.removeCollections.length) {
      const rmCol = new Set(p.removeCollections);
      c.collections = (c.collections || []).filter((col) => !rmCol.has(col.id));
    }
    return c;
  };

  const checks = (c) => {
    for (const r of c.readings) {
      r.blocks = (r.blocks || []).map((b) => {
        if (b.t === 'p') {
          const m = /^\s*<em>(?:Check|Answer)[^<]*<\/em>\s*/.exec(b.html || '');
          if (m) {
            let h = b.html.slice(m[0].length);
            if (/^[a-z]/.test(h)) h = h[0].toUpperCase() + h.slice(1);
            return { t: 'check', html: h };
          }
        }
        return b;
      });
    }
    return c;
  };

  const toolsAdd = (c, q) => {
    for (const x of q.toolsAdd || []) {
      const r = c.readings.find((rd) => rd.id === x.reading);
      if (!r) continue;
      const nw = x.tools;
      const old = (r.tools || []).filter((t) => !nw.some((n) => n.href.split('?')[0] === t.href.split('?')[0] && n.label === t.label));
      r.tools = x.first ? nw.concat(old) : old.concat(nw);
    }
    return c;
  };

  let c = loadLayer('inline.json');
  c = pass135(c, loadLayer('pass135.json'));
  for (const f of ['lib3.json', 'sliderule.json', 'lenses.json', 'first-steps.json']) {
    const q = loadLayer(f);
    c = overlay(c, q);
    if (f === 'sliderule.json') c = toolsAdd(c, q);
  }
  c = checks(c);
  c = checks(overlay(c, loadLayer('content136.json')));
  for (const extra of ['conv04.json', 'conv07.json', 'corpus.json']) {
    const p = path.join(layersDir, extra);
    if (fs.existsSync(p)) c = checks(overlay(c, loadLayer(extra)));
  }

  const TEXT = new Set(['blocks', 'sources', 'objective', 'edition', 'originalEdition', 'edited', 'sections', 'keywords', 'tools', 'asks', 'related']);
  const bodies = {};
  for (const r of c.readings) {
    const b = {};
    for (const k of Object.keys(r)) if (TEXT.has(k)) b[k] = r[k];
    bodies[r.id] = b;
  }
  const index = Object.assign({}, c, {
    readings: c.readings.map((r) => {
      const o = {};
      for (const k of Object.keys(r)) if (!TEXT.has(k)) o[k] = r[k];
      return o;
    }),
    examples: {},
  });
  const text = { udfVersion: c.udfVersion, bodies, examples: c.examples };
  const idxJson = JSON.stringify(index);
  const txtJson = JSON.stringify(text);
  const [b1, s1] = writeIfChanged(path.join(ROOT, 'content.json'), idxJson, write);
  const [b2, s2] = writeIfChanged(path.join(ROOT, 'content-text.json'), txtJson, write);
  return [b1, b2, s1 && s2];
}

function render(write = false) {
  const tpl = fs.readFileSync(path.join(SRC, 'index.html'), 'utf8');
  const metaList = JSON.parse(fs.readFileSync(path.join(SRC, 'blocks.json'), 'utf8'));
  const meta = Object.fromEntries(metaList.map((b) => [b.name, b]));
  const fontFiles = new Set();

  let html = tpl.replace(/@@BLOCK ([^@]+)@@/g, (_, name) => {
    const b = meta[name];
    if (!b) throw new Error(`Unknown block ${name}`);
    let src = fs.readFileSync(path.join(SRC, 'blocks', b.name), 'utf8');
    if (b.name === '09-iv-band.js') src = packGrooves(bandText(src)[0]);
    if (b.name === '19-fw-script.js') src = glslLean(src);
    if (b.name === '08-iv-band-engine.js' && b.mode === 'minify-engine') {
      src = src
        .replace('window.__makeBandProcessor = function (sampleRate) {', 'window.__makeBandProcessor = function () {')
        .replace("const SR = typeof sampleRate !== 'undefined' ? sampleRate : 48000;", "const SR = typeof arguments !== 'undefined' && arguments.length && arguments[0] != null ? arguments[0] : (typeof sampleRate !== 'undefined' ? sampleRate : 48000);");
    }
    if (b.mode === 'minify-js') src = esbuild(src, 'js', ['--minify-whitespace', '--charset=utf8']);
    else if (b.mode === 'minify-closure') src = esbuild(src, 'js', ['--minify', '--charset=utf8']);
    else if (b.mode === 'minify-engine') src = esbuild(src, 'js', ['--minify-whitespace', '--minify-identifiers', '--charset=utf8']);
    else if (b.mode === 'minify-css') src = esbuild(src, 'css', ['--minify-whitespace', '--charset=utf8']).replace(/;\}/g, '}');
    else if (b.mode === 'engine-string') src = 'window.__ENGINE_SRC = ' + JSON.stringify(src) + (b.semi ? ';' : '') + (b.tail || '');
    if (b.mode !== 'engine-string' && !b.name.endsWith('.json')) src = vunits(src);
    if (b.tag === 'style') {
      src = src.replace(/url\(@@FONT:([^@]+)@@\)/g, (__, fn) => {
        const data = fs.readFileSync(path.join(SRC, 'fonts', fn));
        return 'url(data:font/woff;base64,' + data.toString('base64') + ')';
      });
    }
    if (new RegExp(`</${b.tag}`, 'i').test(src)) throw new Error(`${b.name}: body contains closing tag`);
    if (b.stylesheet) {
      const [, same] = writeIfChanged(path.join(ROOT, b.stylesheet), src, write);
      if (!same && !write) throw Error(b.stylesheet + ' needs a rebuild');
      return b.stylesheet + '?v=' + crypto.createHash('sha256').update(src).digest('hex').slice(0, 10);
    }
    return src;
  });

  html = html.replace(/@@FONTFILE:([^@]+)@@/g, (_, name) => {
    fontFiles.add(name);
    return 'fonts/' + name;
  });

  html = html.replace(/@@HASH:([^@]+)@@/g, (_, rel) => {
    const data = fs.readFileSync(path.join(ROOT, rel));
    return crypto.createHash('sha256').update(data).digest('hex').slice(0, 10);
  });

  return { html, fontFiles };
}

const cmd = process.argv[2] || 'build';
if (cmd === 'build') {
  console.log(`build: 16-module.js ${buildSplitBlock('module', '16-module.js', true)[0].toLocaleString()} bytes`);
  console.log(`build: 09-iv-band.js ${buildSplitBlock('band', '09-iv-band.js', true)[0].toLocaleString()} bytes`);
  console.log(`build: 08-iv-band-engine.js ${buildBandEngine(true)[0].toLocaleString()} bytes`);
  const [cIdx, cTxt] = buildContent(true);
  console.log(`build: content.json ${cIdx.toLocaleString()} bytes; content-text.json ${cTxt.toLocaleString()} bytes`);
  console.log(`build: tuner.js ${buildTuner(true)[0].toLocaleString()} bytes`);
  console.log(`build: synth.js ${buildSynth(true)[0].toLocaleString()} bytes`);
  console.log(`build: lib2.js ${buildLibrary(true)[0].toLocaleString()} bytes`);
  console.log(`build: play-along.js ${buildPlayAlong(true)[0].toLocaleString()} bytes`);
  console.log(`build: stand.js ${buildStand(true)[0].toLocaleString()} bytes`);
  console.log(`build: lenses.js ${buildLenses(true)[0].toLocaleString()} bytes`);
  console.log(`build: fb.js ${buildFb(true)[0].toLocaleString()} bytes`);
  console.log(`build: fb-ribbon.js ${buildFbRibbon(true)[0].toLocaleString()} bytes`);
  console.log(`build: fb-calliper.js ${buildFbCalliper(true)[0].toLocaleString()} bytes`);
  console.log(`build: fb-export.js ${buildFbExport(true)[0].toLocaleString()} bytes`);
  buildStandaloneScripts(true);
  console.log(`build: folio.css ${buildFolioCss(true)[0].toLocaleString()} bytes`);
  console.log(`build: folio-lit.js ${buildFolioLit(true)[0].toLocaleString()} bytes`);
  const [tJs, tJson] = buildTerms(true);
  console.log(`build: terms.js ${tJs.toLocaleString()} bytes; terms.json ${tJson.toLocaleString()} bytes`);
  console.log(`build: facts.json ${buildFacts(true)[0].toLocaleString()} bytes`);
  console.log(`build: band-catalogue.json ${buildBandCatalogue(true)[0].toLocaleString()} bytes`);
  console.log(`build: tracks-v2.json ${buildTracksV2(true)[0].toLocaleString()} bytes`);
  console.log(`build: track-browser.js ${buildTrackBrowser(true)[0].toLocaleString()} bytes`);
  console.log(`build: rig-ui.js ${buildRigUi(true)[0].toLocaleString()} bytes`);
  console.log(`build: band-v2.js ${buildBandV2(true)[0].toLocaleString()} bytes`);
  console.log(`build: bandtext.json ${buildBandtext(true)[0].toLocaleString()} bytes`);
  const { html, fontFiles } = render(true);
  fs.writeFileSync(PAGE, html, 'utf8');
  console.log(`build: index.html ${Buffer.byteLength(html, 'utf8').toLocaleString()} bytes; fonts/ ${[...fontFiles].sort().join(', ') || 'none'}`);
  console.log(`build: sw.js ${buildSw(true)[0].toLocaleString()} bytes`);
} else if (cmd === 'check') {
  const { html } = render();
  const same =
    buildSplitBlock('module', '16-module.js', false)[1] &&
    buildSplitBlock('band', '09-iv-band.js', false)[1] &&
    buildBandEngine(false)[1] &&
    html === fs.readFileSync(PAGE, 'utf8') &&
    buildSw(false)[1] &&
    buildContent(false)[2] &&
    buildTuner(false)[1] &&
    buildSynth(false)[1] &&
    buildLibrary(false)[1] &&
    buildPlayAlong(false)[1] &&
    buildStand(false)[1] &&
    buildLenses(false)[1] &&
    buildFb(false)[1] &&
    buildFbRibbon(false)[1] &&
    buildFbCalliper(false)[1] &&
    buildFbExport(false)[1] &&
    buildStandaloneScripts(false) &&
    buildFolioCss(false)[1] &&
    buildFolioLit(false)[1] &&
    buildTerms(false)[2] &&
    buildFacts(false)[1] &&
    buildBandCatalogue(false)[1] &&
    buildTracksV2(false)[1] &&
    buildTrackBrowser(false)[1] &&
    buildRigUi(false)[1] &&
    buildBandV2(false)[1] &&
    buildBandtext(false)[1];
  console.log('check:', same ? 'ALL ARTIFACTS MATCH SOURCES (PASS)' : 'ARTIFACTS DIFFER FROM SOURCES (run build)');
  const liveOK = reportLiveLibrary();
  process.exit(same && liveOK ? 0 : 1);
} else {
  console.error('Usage: node dev/tools/build_node.mjs [build|check]');
  process.exit(1);
}
