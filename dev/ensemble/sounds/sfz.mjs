// A small SFZ reader: which recording plays for which key, strength, take and trigger.
import fs from 'node:fs';
import path from 'node:path';

const NOTE = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export const key = s => { if (/^-?\d+$/.test(s)) return +s; const m = /^([a-g])([#♯b♭]?)(-?\d+)$/i.exec(s); return m ? NOTE[m[1].toLowerCase()] + (/[#♯]/.test(m[2]) ? 1 : m[2] ? -1 : 0) + 12 * (+m[3] + 1) : NaN; };

export function regions(file) {
  const home = path.dirname(file), defs = [], seen = [];
  const text = (f, deep) => {
    if (deep > 12) throw Error('SFZ includes loop at ' + f);
    seen.push(f);
    let out = '';
    for (let line of fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, ' ').split(/\r?\n/)) {
      line = line.replace(/\/\/.*$/, '');
      for (let m; (m = /#define\s+(\$\w+)\s+(\S+)/.exec(line));) { defs.push([m[1], m[2]]); defs.sort((a, b) => b[0].length - a[0].length); line = line.replace(m[0], ''); }
      if (line.includes('$')) for (const [k, v] of defs) line = line.replaceAll(k, v);
      const inc = /#include\s+"([^"]+)"/.exec(line);
      out += inc ? line.slice(0, inc.index) + '\n' + text(path.join(home, inc[1].replaceAll('\\', '/')), deep + 1) + '\n' + line.slice(inc.index + inc[0].length) : line + '\n';
    }
    return out;
  };
  const src = text(file, 0), level = { control: {}, global: {}, master: {}, group: {}, region: {} }, order = ['global', 'master', 'group', 'region'], out = [];
  let now = null;
  const close = () => { if (now === 'region' && level.region) { const r = { ...level.global, ...level.master, ...level.group, ...level.region }; if (r.sample && !r.sample.startsWith('*')) out.push(shape(r, level.control.default_path || '', home)); } };
  for (const part of src.split(/(<\w+>)/)) {
    const h = /^<(\w+)>$/.exec(part);
    if (h) { close(); now = h[1]; if (now === 'control') continue; const i = order.indexOf(now); if (i >= 0) for (const k of order.slice(i)) level[k] = {}; continue; }
    if (!now || !level[now]) continue;
    for (const line of part.split('\n')) { const at = [...line.matchAll(/(?:^|\s)([A-Za-z_]\w*)=/g)]; at.forEach((m, i) => { level[now][m[1]] = line.slice(m.index + m[0].length, i + 1 < at.length ? at[i + 1].index : undefined).trim(); }); }
  }
  close();
  return { regions: out, files: seen };
}

function shape(r, base, home) {
  const k = n => r[n] == null ? null : key(r[n]), one = k('key');
  return { file: path.normalize(path.join(home, (base + r.sample).replaceAll('\\', '/'))), lo: k('lokey') ?? one ?? 0, hi: k('hikey') ?? one ?? 127, root: r.pitch_keycenter === 'sample' ? null : k('pitch_keycenter') ?? one ?? 60, tune: +(r.tune || r.pitch || 0) + 100 * (r.transpose || 0),
    vlo: +(r.lovel ?? 0), vhi: +(r.hivel ?? 127), take: +(r.seq_position || 1), takes: +(r.seq_length || 1), rand: [+(r.lorand ?? 0), +(r.hirand ?? 1)], trigger: r.trigger || 'attack', track: +(r.pitch_keytrack ?? 100), gain: +(r.volume || 0), offset: +(r.offset || 0), end: r.end == null ? null : +r.end, loop: r.loop_mode || null, raw: r };
}
