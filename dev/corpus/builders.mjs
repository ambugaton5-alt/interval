/**
 * Interval Corpus · Pure Node.js deterministic builders for Terms, Fact Cards, and Partner Lickbook.
 * Guaranteed byte-for-byte identical to dev/tools/terms.py.txt, dev/content/facts/facts.py.txt,
 * and dev/tools/lickbook.mjs.txt so Windows (Node-only) and Linux CI (Python + Node) stay in lockstep.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ROOT } from './theory.mjs';
import { smartTermQuotes } from './voice.mjs';

// ============================================================================
// 1. TERMS BUILDER (mirrors dev/tools/terms.py.txt byte-for-byte)
// ============================================================================

const TERM_FAMILIES = new Set(['guitar', 'bass', 'ukulele', 'banjo']);
const TERM_SCALES = new Set([
  'major', 'dorian', 'phrygian', 'lydian', 'mixolydian', 'minor', 'locrian',
  'harmonicMinor', 'melodicMinor', 'majorPentatonic', 'minorPentatonic',
]);
const TERM_FIELDS = new Set([
  'aka', 'needs', 'rel', 'hear', 'read', 'see', 'practice', 'jam', 's', 'x', 'only', 'skipin', 'onlyin',
]);
const TERM_GO = ['see', 'read', 'practice', 'jam'];
const TERM_ACTIONS = new Set(['action:tuner', 'action:inst', 'action:key']);
const TERM_BANNED = [
  /\blet['\u2019]s\b/i, /\bgreat job\b/i, /\bmagic(al)?\b/i, /\bjourney\b/i, /\bunlock/i,
  /\bdive\b/i, /\bsecret\b/i, /\bsuperpower/i, /game-changer/i, /here'?s the thing/i,
  /the real trick/i, /it turns out/i, /\bpractis/i, /\bsimply\b/i, /\bjust remember\b/i, /\bawesome\b/i,
];
const TERM_DRUMS = new Set([...'kshcC']);
const TERM_NOTE_RE = /^([A-G])([#b]?)(-?\d)$/;

function normTermAlias(text, cs = false) {
  let t = text
    .replace(/’/g, "'")
    .replace(/–/g, '-')
    .replace(/—/g, '-')
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cs ? t : t.toLowerCase();
}

function parseTermAlias(raw, where, errs) {
  const m = /^([^{]+?)\s*((?:\{[^}]*\}\s*)*)$/.exec(raw.trim());
  if (!m) {
    errs.push(`${where}: cannot read alias ${JSON.stringify(raw)}`);
    return null;
  }
  const text = m[1].trim();
  const gtxt = m[2];
  const g = {};
  for (const gm of gtxt.matchAll(/\{([^}]*)\}/g)) {
    const body = gm[1].trim();
    if (body === 'cs' || body === 'lc') {
      g[body] = 1;
      continue;
    }
    const gm2 = /^(!?)(prev|next):(.+)$/.exec(body);
    if (!gm2) {
      errs.push(`${where}: bad guard {${body}} on ${JSON.stringify(text)}`);
      continue;
    }
    const words = gm2[3].split(',').map((w) => w.trim()).filter(Boolean);
    if (words.some((w) => w.includes(' '))) {
      errs.push(`${where}: guard words must be single words (${JSON.stringify(text)})`);
    }
    const key = (gm2[1] ? 'n' : '') + (gm2[2] === 'prev' ? 'p' : 'x');
    g[key] = words.map((w) => w.toLowerCase());
  }
  if (!text) {
    errs.push(`${where}: empty alias`);
    return null;
  }
  return [text, g];
}

function parseTermHear(spec, where, errs) {
  let toks = spec.trim().split(/\s+/).filter(Boolean);
  if (toks.length && toks[0].startsWith('@')) {
    if (!/^@\d{2,3}$/.test(toks[0])) errs.push(`${where}: bad tempo ${toks[0]}`);
    toks = toks.slice(1);
  }
  for (const t of toks) {
    if (t === '|' || t === '.') continue;
    const colonIdx = t.indexOf(':');
    const body = colonIdx >= 0 ? t.slice(0, colonIdx) : t;
    const dur = colonIdx >= 0 ? t.slice(colonIdx + 1) : '';
    if (dur && !/^\d*\.?\d+$/.test(dur)) errs.push(`${where}: bad length in ${JSON.stringify(t)}`);
    for (const part of body.split('+')) {
      if (TERM_DRUMS.has(part) || part === '.') continue;
      if (!TERM_NOTE_RE.test(part)) errs.push(`${where}: bad note ${JSON.stringify(part)} in hear`);
    }
  }
}

function parseTermGo(val, where, errs) {
  const parts = val.split('|').map((p) => p.trim());
  if (parts.length < 2 || !parts[0] || !parts[1]) {
    errs.push(`${where}: link needs 'label | href'`);
    return null;
  }
  const [label, href] = parts;
  if (!href.startsWith('#/') && !TERM_ACTIONS.has(href)) {
    errs.push(`${where}: href must start with #/ or be one of ${[...TERM_ACTIONS].sort().join(', ')}: ${href}`);
  }
  const out = [smartTermQuotes(label), href];
  for (const extra of parts.slice(2)) {
    const m = /^ctx=([A-G])([#b]?):(\w+)$/.exec(extra);
    if (!m || !TERM_SCALES.has(m[3])) {
      errs.push(`${where}: bad ctx ${JSON.stringify(extra)}`);
      continue;
    }
    const acc = m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0;
    out.push([m[1], acc, m[3]]);
  }
  return out;
}

export function readTermSources(root = ROOT) {
  const srcDir = path.join(root, 'dev', 'content', 'terms');
  const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.txt')).sort();
  const terms = {};
  const topics = [];
  const errs = [];
  const order = [];
  let topic = null;

  for (const f of files) {
    const lines = fs.readFileSync(path.join(srcDir, f), 'utf8').replace(/\r\n/g, '\n').split('\n');
    let cur = null;
    lines.forEach((rawLine, idx) => {
      const i = idx + 1;
      const where = `${f}:${i}`;
      const s = rawLine.replace(/\s+$/, '');
      if (s.startsWith('# topic ')) {
        const m = /^# topic (\w[\w-]*) \| (.+)$/.exec(s);
        if (!m) {
          errs.push(`${where}: bad topic line`);
          return;
        }
        topic = m[1];
        topics.push([topic, m[2].trim()]);
        cur = null;
        return;
      }
      if (s.startsWith('#') || !s.trim()) {
        if (!s.trim()) cur = null;
        return;
      }
      if (s.startsWith('@ ')) {
        const m = /^@ ([a-z0-9][a-z0-9-]*) \| (.+)$/.exec(s);
        if (!m) {
          errs.push(`${where}: bad term line ${JSON.stringify(s)}`);
          cur = null;
          return;
        }
        const tid = m[1];
        if (terms[tid]) errs.push(`${where}: duplicate id ${tid}`);
        if (!topic) errs.push(`${where}: term before any topic`);
        cur = terms[tid] = {
          id: tid,
          title: smartTermQuotes(m[2].trim()),
          rawTitle: m[2].trim(),
          topic,
          file: f,
          line: i,
          f: new Map(),
          where,
        };
        order.push(tid);
        return;
      }
      if (!cur) {
        errs.push(`${where}: text outside a term block: ${JSON.stringify(s.slice(0, 40))}`);
        return;
      }
      if (s.trim() === 'noauto') {
        cur.noauto = true;
        return;
      }
      const m = /^(\w+)(?:\[([a-z,]+)\])?:\s*(.*)$/.exec(s);
      if (!m) {
        errs.push(`${where}: cannot read ${JSON.stringify(s.slice(0, 50))}`);
        return;
      }
      const [, k, fam, rawVal] = m;
      const v = rawVal.trim();
      if (!TERM_FIELDS.has(k)) {
        errs.push(`${where}: unknown field ${k}`);
        return;
      }
      const fams = fam ? fam.split(',') : [null];
      for (const fm of fams) {
        if (fm && !TERM_FAMILIES.has(fm)) errs.push(`${where}: unknown family ${fm}`);
        const mapKey = `${k}::${fm || ''}`;
        if (cur.f.has(mapKey)) {
          errs.push(`${where}: ${k}${fm ? `[${fm}]` : ''} given twice in ${cur.id}`);
        }
        cur.f.set(mapKey, { val: v, where, key: k, fam: fm });
      }
    });
  }
  return { terms, topics, errs, order };
}

export function compileTerms({ root = ROOT, write = false, extraReadings = [] } = {}) {
  const { terms, topics, errs, order } = readTermSources(root);
  const warns = [];
  const cp = path.join(root, 'content.json');
  let readings = null;
  if (fs.existsSync(cp)) {
    const c = JSON.parse(fs.readFileSync(cp, 'utf8'));
    readings = new Set((c.readings || []).map((r) => r.id));
    // Readings staged in the same corpus build are not in content.json until the app build that follows.
    for (const id of extraReadings) readings.add(id);
  } else {
    warns.push('content.json not found: reading ids not checked');
  }

  const ids = new Set(order);
  const outT = {};
  const aliasRows = [];
  const seenAlias = new Map();

  for (const tid of order) {
    const T = terms[tid];
    const F = T.f;
    const o = { n: T.title, c: T.topic };

    const getField = (k, fm = null) => F.get(`${k}::${fm || ''}`);
    const getFams = (k) => {
      const list = [];
      for (const entry of F.values()) {
        if (entry.key === k && entry.fam) list.push([entry.fam, entry]);
      }
      return list;
    };

    if (!getField('s')) errs.push(`${T.where}: ${tid} has no s:`);
    for (const k of ['s', 'x']) {
      const base = getField(k);
      if (base) o[k] = smartTermQuotes(base.val);
      const fmList = getFams(k);
      if (fmList.length) {
        const up = {};
        for (const [fm, entry] of fmList) up[fm] = smartTermQuotes(entry.val);
        o[k.toUpperCase()] = up;
      }
    }

    for (const k of ['s', 'x']) {
      const texts = [o[k], ...Object.values(o[k.toUpperCase()] || {})].filter(Boolean);
      for (const t of texts) {
        const n = t.trim().split(/\s+/).length;
        const lim = k === 's' ? 52 : 26;
        if (n > lim) warns.push(`${tid}: ${k} is ${n} words (aim for ${lim} or fewer)`);
        for (const b of TERM_BANNED) {
          if (b.test(t)) errs.push(`${tid}: banned phrase ${b} in ${k}`);
        }
        if (/\b[A-G](#|b(?=[\s,.;:)]|$|\d))/.test(t)) {
          errs.push(`${tid}: write accidentals as ♯/♭ in prose: ${t.slice(0, 60)}`);
        }
      }
    }

    for (const [k, outKey] of [['needs', 'b'], ['rel', 'r']]) {
      const base = getField(k);
      if (base) {
        const lst = base.val.split(';').map((x) => x.trim()).filter(Boolean);
        for (const x of lst) {
          if (!ids.has(x)) errs.push(`${base.where}: ${tid} ${k} unknown term ${JSON.stringify(x)}`);
          if (x === tid) errs.push(`${base.where}: ${tid} lists itself in ${k}`);
        }
        o[outKey] = lst.filter((x) => ids.has(x) && x !== tid);
      }
    }

    const hearBase = getField('hear');
    if (hearBase) {
      parseTermHear(hearBase.val, hearBase.where, errs);
      o.h = hearBase.val;
    }
    const hearFams = getFams('hear');
    if (hearFams.length) {
      const H = {};
      for (const [fm, entry] of hearFams) {
        parseTermHear(entry.val, entry.where, errs);
        H[fm] = entry.val;
      }
      o.H = H;
    }

    const g = {};
    const G = {};
    for (const k of TERM_GO) {
      const items = [];
      const base = getField(k);
      if (base) items.push([null, base]);
      for (const [fm, entry] of getFams(k)) items.push([fm, entry]);
      for (const [fm, entry] of items) {
        let val;
        if (k === 'read') {
          if (readings && !readings.has(entry.val)) {
            errs.push(`${entry.where}: ${tid} read: unknown reading ${entry.val}`);
          }
          val = entry.val;
        } else {
          val = parseTermGo(entry.val, entry.where, errs);
          if (val === null) continue;
        }
        if (fm === null) g[k] = val;
        else {
          if (!G[fm]) G[fm] = {};
          G[fm][k] = val;
        }
      }
    }
    if (Object.keys(g).length) o.g = g;
    if (Object.keys(G).length) o.G = G;

    const onlyEntry = getField('only');
    if (onlyEntry) {
      const only = onlyEntry.val.split(';').map((x) => x.trim()).filter(Boolean);
      const bad = only.filter((x) => !TERM_FAMILIES.has(x));
      if (bad.length) errs.push(`${tid}: only: unknown family ${JSON.stringify(bad)}`);
      o.o = only;
    }
    const oiEntry = getField('onlyin');
    if (oiEntry) {
      const oi = oiEntry.val.split(';').map((x) => x.trim()).filter(Boolean);
      for (const x of oi) {
        if (readings && !readings.has(x)) errs.push(`${tid}: onlyin unknown reading ${x}`);
      }
      o.oi = oi;
    }
    const skEntry = getField('skipin');
    if (skEntry) {
      const sk = skEntry.val.split(';').map((x) => x.trim()).filter(Boolean);
      for (const x of sk) {
        if (readings && !readings.has(x)) errs.push(`${tid}: skipin unknown reading ${x}`);
      }
      o.k = sk;
    }
    if (T.noauto) o.na = 1;
    if (!o.g && !o.G && !o.r) warns.push(`${tid}: no links and no related terms`);
    outT[tid] = o;

    const akaEntry = getField('aka');
    if (!akaEntry) {
      warns.push(`${tid}: no aka (the linker cannot find it in text)`);
    } else {
      for (const raw of akaEntry.val.split(';').filter((x) => x.trim())) {
        const p = parseTermAlias(raw, akaEntry.where, errs);
        if (!p) continue;
        const [text, gd] = p;
        const norm = normTermAlias(text, Boolean(gd.cs));
        const guardRest = {};
        for (const gk of Object.keys(gd).sort()) {
          if (gk !== 'cs' && gk !== 'lc') guardRest[gk] = gd[gk];
        }
        const key = `${norm}::${JSON.stringify(guardRest)}`;
        if (seenAlias.has(key) && seenAlias.get(key) !== tid) {
          errs.push(`${akaEntry.where}: alias ${JSON.stringify(text)} already belongs to ${seenAlias.get(key)}`);
        }
        seenAlias.set(key, tid);
        const row = [smartTermQuotes(text).replace(/’/g, "'"), tid];
        if (Object.keys(gd).length) row.push(gd);
        aliasRows.push(row);
      }
    }
  }

  const plain = new Map();
  for (const row of aliasRows) {
    const gd = row.length > 2 ? row[2] : {};
    if (Object.keys(gd).some((k) => k !== 'cs' && k !== 'lc')) continue;
    const n = normTermAlias(row[0], Boolean(gd.cs));
    if (plain.has(n) && plain.get(n) !== row[1]) {
      errs.push(`alias ${JSON.stringify(row[0])} is unguarded in both ${plain.get(n)} and ${row[1]}`);
    }
    plain.set(n, row[1]);
  }

  const data = { v: 1, topics, t: outT, a: aliasRows };
  const jsonText = JSON.stringify(data) + '\n';
  const outPath = path.join(root, 'terms.json');
  const matchesDisk = fs.existsSync(outPath) && fs.readFileSync(outPath, 'utf8') === jsonText;

  if (write && errs.length === 0 && !matchesDisk) {
    fs.writeFileSync(outPath, jsonText, 'utf8');
  }

  return {
    ok: errs.length === 0,
    data,
    jsonText,
    bytes: Buffer.byteLength(jsonText, 'utf8'),
    matchesDisk: write && errs.length === 0 ? true : matchesDisk,
    errors: errs,
    warnings: warns,
  };
}

// ============================================================================
// 2. STAND FACT CARDS BUILDER (mirrors dev/content/facts/facts.py.txt)
// ============================================================================

export const FACT_INST = new Set(['guitar', 'bass', 'ukulele', 'banjo']);
export const FACT_GENRE = new Set([
  'blues', 'jazz', 'rock', 'metal', 'funk', 'soul', 'latin', 'folk', 'country', 'pop', 'classical', 'ambient',
]);
export const FACT_TOPICS = new Set([
  'neck', 'tuning', 'intervals', 'scales', 'modes', 'pentatonic', 'chords', 'harmony', 'rhythm', 'ear', 'improv',
  'technique', 'gear', 'history', 'notation', 'caged', 'harmonics', 'keys',
]);
export const ALL_FACT_TAGS = new Set([...FACT_INST, ...FACT_GENRE, ...FACT_TOPICS]);

/**
 * Parse every `F(...)` call in dev/content/facts/facts.py.txt deterministically.
 */
export function readFactSources(root = ROOT) {
  const srcPath = path.join(root, 'dev', 'content', 'facts', 'facts.py.txt');
  const lines = fs.readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n').split('\n');
  const cards = [];
  const errs = [];
  const seen = new Set();

  const unquotePy = (q) => JSON.parse(q);

  lines.forEach((rawLine, idx) => {
    const s = rawLine.trim();
    if (!s.startsWith('F("')) return;
    // Match: F("id", "kind", "text", "tags"[, goExpr])
    const m = /^F\(("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*")(?:,\s*(.+))?\)$/.exec(s);
    if (!m) {
      errs.push(`facts.py.txt:${idx + 1}: cannot parse F(...) call: ${s.slice(0, 80)}`);
      return;
    }
    const id = unquotePy(m[1]);
    const kind = unquotePy(m[2]);
    const text = unquotePy(m[3]);
    const tags = unquotePy(m[4]).split(/\s+/).filter(Boolean);
    const goRaw = m[5] ? m[5].trim() : null;

    let go = null;
    if (goRaw && goRaw !== 'None') {
      let gm;
      if ((gm = /^T\(("(?:[^"\\]|\\.)*")(?:,\s*("(?:[^"\\]|\\.)*"))?\)$/.exec(goRaw))) {
        const term = unquotePy(gm[1]);
        const label = gm[2] ? unquotePy(gm[2]) : 'Look it up';
        go = [label, `#/library/terms/${term}`];
      } else if ((gm = /^P\(("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*")\)$/.exec(goRaw))) {
        go = [unquotePy(gm[2]), `#/practice/${unquotePy(gm[1])}`];
      } else if ((gm = /^FB\(("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*")\)$/.exec(goRaw))) {
        go = [unquotePy(gm[2]), `#/fretboard/${unquotePy(gm[1])}`];
      } else if ((gm = /^R\(("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*")\)$/.exec(goRaw))) {
        go = [unquotePy(gm[2]), `#/library/${unquotePy(gm[1])}`];
      } else if ((gm = /^\(("(?:[^"\\]|\\.)*"),\s*("(?:[^"\\]|\\.)*")\)$/.exec(goRaw))) {
        go = [unquotePy(gm[1]), unquotePy(gm[2])];
      } else {
        errs.push(`facts.py.txt:${idx + 1}: unrecognized go expression ${goRaw}`);
      }
    }

    if (!['fact', 'history', 'quip'].includes(kind)) {
      errs.push(`facts.py.txt:${idx + 1}: ${id} has invalid kind "${kind}"`);
    }
    const badTags = tags.filter((t) => !ALL_FACT_TAGS.has(t));
    if (badTags.length) {
      errs.push(`facts.py.txt:${idx + 1}: ${id} has unknown tag(s): ${badTags.join(', ')}`);
    }
    if (text.length > 240) {
      errs.push(`facts.py.txt:${idx + 1}: ${id} exceeds 240 chars (${text.length})`);
    }
    if (seen.has(id)) {
      errs.push(`facts.py.txt:${idx + 1}: duplicate fact id "${id}"`);
    }
    seen.add(id);

    const card = { id, k: kind, t: text, tags };
    if (go) card.go = go;
    cards.push(card);
  });

  return { cards, errs };
}

export function formatFactPyLine(card) {
  const q = (v) => JSON.stringify(String(v));
  let goExpr = '';
  if (Array.isArray(card.go) && card.go.length === 2) {
    const [label, href] = card.go;
    if (href.startsWith('#/library/terms/')) {
      const term = href.slice('#/library/terms/'.length);
      goExpr = label === 'Look it up' ? `, T(${q(term)})` : `, T(${q(term)}, ${q(label)})`;
    } else if (href.startsWith('#/practice/')) {
      goExpr = `, P(${q(href.slice('#/practice/'.length))}, ${q(label)})`;
    } else if (href.startsWith('#/fretboard/')) {
      goExpr = `, FB(${q(href.slice('#/fretboard/'.length))}, ${q(label)})`;
    } else if (href.startsWith('#/library/')) {
      goExpr = `, R(${q(href.slice('#/library/'.length))}, ${q(label)})`;
    } else {
      goExpr = `, (${q(label)}, ${q(href)})`;
    }
  }
  return `F(${q(card.id)}, ${q(card.k)}, ${q(card.t)}, ${q(card.tags.join(' '))}${goExpr})`;
}

export function upsertFactInPySource(card, root = ROOT) {
  const srcPath = path.join(root, 'dev', 'content', 'facts', 'facts.py.txt');
  const raw = fs.readFileSync(srcPath, 'utf8');
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const lines = raw.replace(/\r\n/g, '\n').split('\n');
  const newLine = formatFactPyLine(card);
  const prefix = `F(${JSON.stringify(card.id)},`;
  const existingIdx = lines.findIndex((l) => l.trim().startsWith(prefix));
  if (existingIdx >= 0) {
    lines[existingIdx] = newLine;
  } else {
    const mainIdx = lines.findIndex((l) => l.startsWith('if __name__'));
    const insertAt = mainIdx >= 0 ? mainIdx - 1 : lines.length;
    lines.splice(insertAt, 0, newLine);
  }
  fs.writeFileSync(srcPath, lines.join(eol), 'utf8');
}

export function compileFacts({ root = ROOT, write = false } = {}) {
  const { cards, errs } = readFactSources(root);
  const jsonText = JSON.stringify({ v: 1, cards });
  const outPath = path.join(root, 'facts.json');
  const matchesDisk = fs.existsSync(outPath) && fs.readFileSync(outPath, 'utf8') === jsonText;
  if (write && errs.length === 0 && !matchesDisk) {
    fs.writeFileSync(outPath, jsonText, 'utf8');
  }
  return {
    ok: errs.length === 0,
    cards,
    jsonText,
    bytes: Buffer.byteLength(jsonText, 'utf8'),
    matchesDisk: write && errs.length === 0 ? true : matchesDisk,
    errors: errs,
  };
}

// ============================================================================
// 3. PARTNER LICKBOOK BUILDER (mirrors dev/tools/lickbook.mjs.txt byte-for-byte)
// ============================================================================

let _partnerLexCache = null;

export function loadPartnerLex(root = ROOT) {
  if (_partnerLexCache) return _partnerLexCache;
  const partnerPath = path.join(root, 'partner.js');
  const req = createRequire(import.meta.url);
  req(partnerPath);
  const { Brain } = globalThis.IVPartner;
  _partnerLexCache = new Map(Brain.LEX.map((L) => [L.id, L]));
  return _partnerLexCache;
}

export function compileLickbook({ root = ROOT, write = false } = {}) {
  const srcPath = path.join(root, 'dev', 'src', 'partner', 'lickbook.md');
  const outPath = path.join(root, 'licks.json');
  const LEX = loadPartnerLex(root);

  const entries = new Map();
  let cur = null;
  const errors = [];

  fs.readFileSync(srcPath, 'utf8').replace(/\r\n/g, '\n').split('\n').forEach((raw, i) => {
    const line = raw.trimEnd();
    const h = /^## (\S+) · (.+)$/.exec(line);
    if (h) {
      if (entries.has(h[1])) errors.push(`line ${i + 1}: ${h[1]} appears twice`);
      cur = { id: h[1], name: h[2].trim(), line: [], about: '', try: '', quip: [], at: i + 1 };
      entries.set(cur.id, cur);
      return;
    }
    if (/^#{1,2} /.test(line)) {
      cur = null;
      return;
    }
    const f = /^(line|about|try|quip): (.+)$/.exec(line);
    if (!f) return;
    if (!cur) {
      errors.push(`line ${i + 1}: a field outside an entry`);
      return;
    }
    const [, k, v] = f;
    if (k === 'line' || k === 'quip') cur[k].push(v.trim());
    else if (cur[k]) errors.push(`${cur.id}: two "${k}" fields`);
    else cur[k] = v.trim();
  });

  const DEG = /^[+-]*([b#]?[1-7])$/;
  const label = (d) => (DEG.exec(d) || [])[1];
  const BANNED = [
    /\blet[’']s\b/i, /great job/i, /\bmagic/i, /\bjourney/i, /\bunlock/i, /\bdive\b/i,
    /\bsecret/i, /superpower/i, /game-changer/i, /here[’']s the thing/i, /the real trick/i,
    /it turns out/i, /\bpractis/i, /\bthe most famous\b/i, /\bwants? to\b/i,
  ];
  const CAP = { line: 190, about: 430, try: 280, quip: 170, name: 40 };
  const SEMI = { 1: 0, b2: 1, 2: 2, '#2': 3, b3: 3, 3: 4, 4: 5, '#4': 6, b5: 6, 5: 7, '#5': 8, b6: 8, 6: 9, b7: 10, 7: 11 };

  const lint = (id, k, t) => {
    for (const re of BANNED) if (re.test(t)) errors.push(`${id} ${k}: voice rule (${re}) in “${t}”`);
    if (/["']/.test(t)) errors.push(`${id} ${k}: straight quote in “${t}”`);
    if (t.length > CAP[k]) errors.push(`${id} ${k}: ${t.length} characters (cap ${CAP[k]})`);
    if (k !== 'name' && !/[.?!:)”’]$/.test(t)) errors.push(`${id} ${k}: does not end a sentence: “${t}”`);
  };

  for (const L of LEX.values()) {
    if (!entries.has(L.id)) errors.push(`${L.id}: no entry in the lick book`);
  }

  for (const e of entries.values()) {
    const L = LEX.get(e.id);
    const special = /^(dev|note):/.test(e.id) || e.id === 'tihai';
    if (!L && !special) {
      errors.push(`${e.id}: not a lick in partner.js`);
      continue;
    }
    lint(e.id, 'name', e.name);
    if (!e.about) errors.push(`${e.id}: no "about"`);
    if (L && !e.line.length) errors.push(`${e.id}: no "line"`);
    if (L && !e.try) errors.push(`${e.id}: no "try"`);

    const played = L
      ? new Set(
          L.notes
            .flatMap((n) => [n.semi, ...(n.art.bend ? [n.semi - n.art.bend] : [])])
            .map((x) => ((x % 12) + 12) % 12),
        )
      : null;

    for (const k of ['about', 'try']) {
      if (e[k]) {
        lint(e.id, k, e[k]);
        if (/\{/.test(e[k])) errors.push(`${e.id} ${k}: note tokens belong in "line" only`);
      }
    }
    for (const q of e.quip) {
      lint(e.id, 'quip', q);
      if (/\{/.test(q)) errors.push(`${e.id} quip: note tokens belong in "line" only`);
    }
    for (const t of e.line) {
      lint(e.id, 'line', t);
      for (const m of t.matchAll(/\{([^}]*)\}/g)) {
        const tok = m[1];
        if (tok === 'key' || tok === 'chord') continue;
        if (tok === 'from') {
          if (L && L.ctx !== 'VI') errors.push(`${e.id}: {from} is for a lick into a change (context VI)`);
          continue;
        }
        const lb = label(tok);
        if (!lb) {
          errors.push(`${e.id}: unknown token {${tok}}`);
          continue;
        }
        if (played && !played.has(SEMI[lb])) {
          errors.push(`${e.id}: line names {${tok}}, a degree the lick never plays`);
        }
      }
    }
  }

  const pack = (e) => {
    const o = { name: e.name, about: e.about };
    if (e.line.length) o.line = e.line;
    if (e.try) o.try = e.try;
    if (e.quip.length) o.quip = e.quip;
    return o;
  };
  const book = { v: 1, licks: {}, dev: {}, notes: {} };
  for (const e of entries.values()) {
    if (e.id.startsWith('dev:')) book.dev[e.id.slice(4)] = pack(e);
    else if (e.id.startsWith('note:')) book.notes[e.id.slice(5)] = pack(e);
    else book.licks[e.id] = pack(e);
  }

  const jsonText = JSON.stringify(book);
  const matchesDisk = fs.existsSync(outPath) && fs.readFileSync(outPath, 'utf8') === jsonText;
  if (write && errors.length === 0 && !matchesDisk) {
    fs.writeFileSync(outPath, jsonText, 'utf8');
  }

  return {
    ok: errors.length === 0,
    entries,
    book,
    jsonText,
    bytes: Buffer.byteLength(jsonText, 'utf8'),
    matchesDisk: write && errors.length === 0 ? true : matchesDisk,
    errors,
  };
}
