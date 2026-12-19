// Read-only content scorer for Interval. Usage: node score.mjs <repoRoot>
import fs from 'node:fs';
import path from 'node:path';
const ROOT = process.argv[2] || 'C:/Users/chris/OneDrive/Desktop/Interval';
const OUT = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1'));
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
const meta = J('content.json'), text = J('content-text.json');
const terms = J('terms.json'), facts = J('facts.json'), licks = J('licks.json'), bandtext = J('bandtext.json'), cat = J('band-catalogue.json');

const decode = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&nbsp;/g, ' ');
const strip = h => decode(String(h || '').replace(/<[^>]+>/g, ''));
const words = s => (s.match(/[A-Za-z0-9♯♭’'][A-Za-z0-9♯♭’'\-]*/g) || []);
const sentences = s => s.split(/(?<=[.!?])\s+(?=[A-Z“"‘(0-9♯♭])/).map(x => x.trim()).filter(x => words(x).length > 0);

const BANNED = [
  ['Let’s', /\blet[’']s\b/gi], ['Great job', /\bgreat job\b/gi], ['magic', /\bmagic(al|ally)?\b/gi], ['journey', /\bjourneys?\b/gi],
  ['unlock', /\bunlock(s|ed|ing)?\b/gi], ['dive', /\b(deep[- ])?dives?\b|\bdiving\b/gi], ['secret', /\bsecrets?\b/gi], ['superpower', /\bsuperpowers?\b/gi],
  ['game-changer', /\bgame[- ]changers?\b/gi], ['Here’s the thing', /\bhere[’']s the thing\b/gi], ['The real trick', /\bthe real trick\b/gi],
  ['It turns out', /\bit turns out\b/gi], ['practise', /\bpractis(e|es|ed|ing)\b/gi], ['the most famous', /\bthe most famous\b/gi],
];
const PRESUME = /\byou[’']?(ll| will| just| probably| might)? ?(feel|felt|hear|heard|notice|noticed|sense|sensed)\b|\byou can (feel|hear) (it|the|that|how)\b/gi;
const ASCII_ACC = /(?<![#/=\w])[A-G](#|b)(?![a-z])(?:m|maj|7|sus|dim|aug|\b)|\b[b#][2-79]\b|\b#(4|11|5)\b/g;
const PERSONIFY = /\b(chords?|scales?|notes?|strings?|keys?|guitar|ukulele|bass|banjo|ear|melod(y|ies)|tonic|progressions?)\s+(wants?|says|said|likes|loves|insists|asks|begs|hates|tells)\b/gi;
const REVERSAL = /isn[’']t [^.?!]{1,70}[.] It[’']s\b|not [^.?!]{1,40}[.] It[’']s\b/g;
const RECAP = /^(last time|previously|quick recap|recap|in this (lesson|reading)|this (lesson|reading|page) (covers|will|teaches|explains|is about))/i;
const WE = /\b(we|we[’']ll|we[’']re|let us|our|us)\b/gi;
const IMPER = /^(play|press|put|pick|move|keep|strum|try|hold|place|listen|find|count|tap|brush|sing|leave|start|use|slide|mute|fret|let|set|open|choose|pluck|hear|clap|say|lift|rest|drop|switch|tune|turn|go|loop|swap|change|add|land|aim|stop|record|look|read|write|name|walk|shift|bend|lower|raise|repeat|return|check|compare|take|give|make|run)\b/i;
const BECAUSE = /\b(because|so that|which is why|that[’']s why|so the|so your|so it|so you|since|otherwise)\b/gi;
const INTER_BLOCK = new Set(['figure', 'tool', 'lab', 'lens', 'video', 'checkpoint']);
const ACTION_LINK = /href="#\/(practice|fretboard|jam|tuner)/g;
const STRAIGHT = /["']/g;

function blockText(bl) {
  switch (bl.t) {
    case 'p': case 'check': case 'quote': return strip(bl.html);
    case 'ul': case 'ol': return (bl.items || []).map(i => strip(typeof i === 'string' ? i : i.html || i.text || '')).join(' \n');
    default: return '';
  }
}
function auxText(bl) { // strings shown to the reader inside tools/labs/figures/tables
  const out = [];
  for (const k of ['title', 'lead', 'listen', 'kicker', 'alt', 'text']) if (typeof bl[k] === 'string') out.push(strip(bl[k]));
  if (bl.t === 'table') { const rows = [bl.head || [], ...(bl.rows || [])]; for (const r of rows) for (const c of (Array.isArray(r) ? r : [])) out.push(strip(typeof c === 'string' ? c : '')); }
  return out.join(' \n');
}
function proseStats(s) {
  const w = words(s), sents = sentences(s);
  const r = {
    words: w.length, sentences: sents.length,
    avgSent: sents.length ? +(w.length / sents.length).toFixed(1) : 0,
    questions: (s.match(/\?/g) || []).length,
    exclaims: (s.match(/!/g) || []).length,
    banned: [], presume: [], ascii: [], straight: (s.match(STRAIGHT) || []).length,
    personify: (s.match(PERSONIFY) || []), reversal: (s.match(REVERSAL) || []).length,
    we: (s.match(WE) || []).length, you: (s.match(/\byou(r|rs|rself|[’']ll|[’']re|[’']ve|[’']d)?\b/gi) || []).length,
    emdash: (s.match(/—/g) || []).length,
    imper: sents.filter(x => IMPER.test(x)).length, because: (s.match(BECAUSE) || []).length,
  };
  for (const [n, re] of BANNED) { const m = s.match(re); if (m) r.banned.push(...m.map(x => n === 'dive' ? x : x)); }
  r.presume = s.match(PRESUME) || [];
  r.ascii = s.match(ASCII_ACC) || [];
  return r;
}

// ---------- n-grams across readings ----------
const ngramDocs = new Map();
function ngramsOf(s, n0 = 4, n1 = 6) {
  const toks = s.toLowerCase().replace(/[’']/g, "'").split(/[^a-z0-9♯♭']+/).filter(Boolean);
  const set = new Set();
  for (let n = n0; n <= n1; n++) for (let i = 0; i + n <= toks.length; i++) set.add(toks.slice(i, i + n).join(' '));
  return set;
}

const colOf = {}, posOf = {};
for (const c of meta.collections) c.items.forEach((id, i) => { colOf[id] = c.id; posOf[id] = i; });
const bodies = text.bodies;
const rows = [];
const proseById = {};
for (const m of meta.readings) {
  const b = bodies[m.id]; const blocks = b?.blocks || [];
  let prose = '', aux = '', firstIdx = -1, wordsBefore = 0, inter = 0, actionLinks = 0, labs = 0, tools = 0, figs = 0, h2s = 0;
  const kinds = {};
  blocks.forEach((bl, i) => {
    kinds[bl.t] = (kinds[bl.t] || 0) + 1;
    const t = blockText(bl); const a = auxText(bl);
    const links = ((bl.html || '') + JSON.stringify(bl.items || '')).match(ACTION_LINK) || [];
    actionLinks += links.length;
    const isInter = INTER_BLOCK.has(bl.t) || links.length > 0;
    if (isInter) { inter++; if (firstIdx < 0) { firstIdx = i; } }
    if (firstIdx < 0 && t) wordsBefore += words(t).length;
    if (bl.t === 'h2') h2s++;
    prose += t + '\n'; aux += a + '\n';
  });
  // first sentence & opener
  const firstP = blocks.find(bl => bl.t === 'p');
  const opener = firstP ? sentences(strip(firstP.html))[0] || '' : '';
  const ps = proseStats(prose); const as = proseStats(aux);
  proseById[m.id] = prose;
  const parasRecap = blocks.filter(bl => bl.t === 'p' && RECAP.test(strip(bl.html))).length;
  rows.push({
    id: m.id, kind: m.kind, instrument: m.instrument || '', collection: colOf[m.id] || '', pos: posOf[m.id] ?? '', title: m.title,
    edition: b?.edition || '', blocks: blocks.length, ...ps,
    auxBanned: as.banned, auxAscii: as.ascii.length, auxStraight: as.straight,
    firstInteractiveBlock: firstIdx, wordsBeforeInteractive: firstIdx < 0 ? ps.words : wordsBefore,
    interactive: inter, actionLinks, interPer300: ps.words ? +(inter * 300 / ps.words).toFixed(2) : 0,
    qPer300: ps.words ? +(ps.questions * 300 / ps.words).toFixed(2) : 0,
    youPer100: ps.words ? +(ps.you * 100 / ps.words).toFixed(1) : 0,
    becauseRatio: ps.imper ? +(ps.because / ps.imper).toFixed(2) : null,
    opener, openerRecap: RECAP.test(opener) ? 1 : 0, parasRecap,
    kinds: Object.entries(kinds).map(([k, v]) => k + ':' + v).join(' '),
  });
  for (const g of ngramsOf(prose)) { if (!ngramDocs.has(g)) ngramDocs.set(g, new Set()); ngramDocs.get(g).add(m.id); }
}
// top repeated phrases (doc frequency), drop n-grams contained in a longer n-gram with equal df
let grams = [...ngramDocs.entries()].map(([g, s]) => [g, s.size]).filter(([g, n]) => n >= 6);
grams.sort((a, b) => b[1] - a[1] || b[0].length - a[0].length);
const kept = [];
for (const [g, n] of grams) { if (kept.some(([k, kn]) => k.includes(g) && kn >= n - 1)) continue; kept.push([g, n]); }
const STOPISH = /^(the|a|of|on|in|to|and|is|it|that|this|with|for|at|from|one|you|your|string|fret|\d+|s|t)( (the|a|of|on|in|to|and|is|it|that|this|with|for|at|from|one|you|your|\d+|s|t))+$/;
const COORD = /\b(string|strings|fret|frets)\b.*\d|\d.*\b(string|fret)\b|^([a-g] )+[a-g]$|\b[a-g] [a-g] (and )?[a-g]\b/;
const topPhrases = kept.filter(([g]) => !STOPISH.test(g) && !COORD.test(g)).slice(0, 60).map(([g, n]) => ({ phrase: g, readings: n, ids: [...ngramDocs.get(g)].slice(0, 12) }));
const boilerSet = topPhrases.slice(0, 40).map(x => x.phrase);
for (const r of rows) { const g = ngramsOf(proseById[r.id]); r.boilerplate = boilerSet.filter(p => g.has(p)).length; }

// ---------- penalty score ----------
for (const r of rows) {
  const p = {}; const isLesson = r.kind === 'lesson' || r.kind === 'song' || r.kind === 'study';
  p.banned = 10 * (r.banned.length + r.auxBanned.length);
  p.presume = 4 * r.presume.length;
  p.ascii = Math.min(10, 2 * r.ascii.length + r.auxAscii);
  p.straight = Math.min(8, r.straight + r.auxStraight);
  const waitLimit = r.kind === 'question' ? 60 : 90;
  p.wait = r.firstInteractiveBlock < 0 ? 20 : Math.min(15, Math.max(0, (r.wordsBeforeInteractive - waitLimit) / 20));
  p.sparse = r.interPer300 < 1 ? +((1 - r.interPer300) * 10).toFixed(1) : 0;
  p.noQuestion = r.questions === 0 ? (r.kind === 'question' ? 3 : 8) : (r.qPer300 < 0.5 && r.words > 300 ? 3 : 0);
  p.longSent = r.avgSent > 18 ? +(r.avgSent - 18).toFixed(1) : 0;
  p.exclaim = Math.max(0, r.exclaims - (isLesson ? 2 : 1)) * 2;
  p.distant = r.youPer100 < 2 ? 5 : r.youPer100 < 3.5 ? 2 : 0;
  p.we = Math.min(8, 2 * r.we);
  p.length = isLesson ? (r.words > 650 ? (r.words - 650) / 50 : r.words < 300 ? 5 : 0) : r.kind === 'reference' ? Math.max(0, (r.words - 1200) / 100) : 0;
  p.because = r.imper >= 4 && r.becauseRatio !== null && r.becauseRatio < 0.25 ? 4 : 0;
  p.emdash = Math.max(0, r.emdash - 3);
  p.personify = 2 * r.personify.length;
  p.reversal = Math.max(0, r.reversal - 1) * 2;
  p.recap = 3 * (r.openerRecap + r.parasRecap);
  p.boiler = Math.max(0, r.boilerplate - 3);
  r.penalty = +Object.values(p).reduce((a, b) => a + b, 0).toFixed(1);
  r.penaltyParts = Object.entries(p).filter(([, v]) => v > 0).map(([k, v]) => k + '=' + (+v).toFixed(1)).join(' ');
  r.score = +(100 - r.penalty).toFixed(1);
}
rows.sort((a, b) => a.score - b.score);

// ---------- other families ----------
function famRow(id, family, fields, extra = {}) {
  const s = Object.values(fields).filter(Boolean).join('\n');
  const st = proseStats(s);
  const r = { id, family, chars: s.length, words: st.words, sentences: st.sentences, avgSent: st.avgSent, questions: st.questions, exclaims: st.exclaims,
    banned: st.banned, presume: st.presume, ascii: st.ascii, straight: st.straight, personify: st.personify, we: st.we, you: st.you, emdash: st.emdash, because: st.because, ...extra, text: s.slice(0, 400) };
  let pen = 10 * r.banned.length + 4 * r.presume.length + 2 * r.ascii.length + Math.min(5, r.straight) + 2 * r.personify.length + 2 * r.we + Math.max(0, r.avgSent - 20);
  r._pen = pen; return r;
}
const termRows = [];
const textbookOpen = /^(an? |the )?[\w\s\-’']{1,40} (is|are|refers to|means) (an?|the) /i;
for (const [id, t] of Object.entries(terms.t)) {
  const fields = { s: t.s, x: t.x, o: t.o };
  if (t.X) for (const [k, v] of Object.entries(t.X)) fields['X_' + k] = v;
  if (t.S) for (const [k, v] of Object.entries(t.S)) fields['S_' + k] = typeof v === 'string' ? v : '';
  const sSents = sentences(t.s || '').length;
  const r = famRow(id, 'term', fields, { name: t.n, topic: t.c, sSentences: sSents, hasHear: t.h ? 1 : 0, hasExercise: (t.x || t.X) ? 1 : 0, links: t.g ? Object.keys(t.g).length : 0, textbook: textbookOpen.test(t.s || '') ? 1 : 0 });
  r._pen += (sSents > 4 ? (sSents - 4) * 2 : 0) + (sSents < 2 ? 2 : 0) + (r.hasHear ? 0 : 3) + (r.hasExercise ? 0 : 2) + (r.textbook ? 3 : 0) + (r.links ? 0 : 3);
  termRows.push(r);
}
const factRows = facts.cards.map(c => { const r = famRow(c.id, 'fact:' + c.k, { t: c.t }, { len: [...c.t].length, tags: (c.tags || []).join(' '), go: c.go ? c.go[1] : '' });
  r._pen += r.len > 240 ? 10 + (r.len - 240) / 10 : 0; r._pen += r.go ? 0 : 2; r._pen += r.len < 90 ? 3 : 0; return r; });
const whyRows = Object.entries(bandtext.why).map(([id, w]) => { const p = cat.progressions.find(x => x.id === id);
  const r = famRow(id, 'why', { w }, { roman: p?.roman || '', mode: p?.mode || '', rarity: p?.rarity || '', inCatalogue: p ? 1 : 0 });
  r._pen += /\b(uses|consists of|is built from|contains) the\b/i.test(w) ? 3 : 0; r._pen += r.words < 12 ? 4 : 0; r._pen += r.words > 70 ? (r.words - 70) / 10 : 0;
  r._pen += /\b(ear|hear|sound|land|lean|pull|slide|resolve|rest|home|tension)/i.test(w) ? 0 : 3; return r; });
const catNoWhy = cat.progressions.filter(p => !bandtext.why[p.id] && !(p.why && p.why.trim())).map(p => p.id);
const lickRows = Object.entries(licks.licks).map(([id, l]) => { const r = famRow(id, 'lick', { about: l.about, line: (l.line || []).join(' ').replace(/\{[^}]*\}/g, 'X'), try: l.try, quip: (l.quip || []).join(' ') }, { name: l.name, hasQuip: l.quip ? 1 : 0, aboutWords: words(l.about || '').length });
  r._pen += /\b(when|answer|after|reach|over)\b/i.test(l.about || '') ? 0 : 3; r._pen += r.aboutWords > 60 ? (r.aboutWords - 60) / 10 : 0; return r; });

// near-duplicate detection
function jacc(a, b) { const A = new Set(words(a.toLowerCase())), B = new Set(words(b.toLowerCase())); let i = 0; for (const x of A) if (B.has(x)) i++; return i / (A.size + B.size - i || 1); }
function nearDups(list, key, thr) { const out = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) { const v = jacc(list[i][key], list[j][key]); if (v >= thr) out.push([list[i].id, list[j].id, +v.toFixed(2)]); } return out.sort((a, b) => b[2] - a[2]); }
const readDup = nearDups(rows.map(r => ({ id: r.id, t: proseById[r.id] })).filter(x => words(x.t).length > 80), 't', 0.45);
const termDup = nearDups(termRows.map(r => ({ id: r.id, t: terms.t[r.id].s })), 't', 0.5);
const factDup = nearDups(facts.cards.map(c => ({ id: c.id, t: c.t })), 't', 0.4);
const whyDup = nearDups(Object.entries(bandtext.why).map(([id, t]) => ({ id, t })), 't', 0.5);
const lickDup = nearDups(Object.entries(licks.licks).map(([id, l]) => ({ id, t: l.about })), 't', 0.5);
const titleDup = {}; for (const m of meta.readings) { const k = m.title.toLowerCase(); (titleDup[k] = titleDup[k] || []).push(m.id); }

// family stats
const median = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const sum = (a, f) => a.reduce((x, r) => x + f(r), 0);
const fam = {};
const groups = {}; for (const r of rows) { const k = r.kind; (groups[k] = groups[k] || []).push(r); }
for (const [k, g] of Object.entries(groups)) fam['reading:' + k] = { n: g.length, medWords: median(g.map(r => r.words)), medScore: median(g.map(r => r.score)), banned: sum(g, r => r.banned.length + r.auxBanned.length), presume: sum(g, r => r.presume.length), ascii: sum(g, r => r.ascii.length + r.auxAscii), straight: sum(g, r => r.straight + r.auxStraight), zeroQuestion: g.filter(r => r.questions === 0).length, noInteractive: g.filter(r => r.firstInteractiveBlock < 0).length, waitOver90: g.filter(r => r.wordsBeforeInteractive > 90).length, medInterPer300: median(g.map(r => r.interPer300)), medAvgSent: median(g.map(r => r.avgSent)), exclaims: sum(g, r => r.exclaims), we: sum(g, r => r.we), emdash: sum(g, r => r.emdash), personify: sum(g, r => r.personify.length) };
const byInst = {}; for (const r of rows) { const k = r.instrument || '(none)'; byInst[k] = byInst[k] || { n: 0, lessons: 0, words: 0, labs: 0, lens: 0, tools: 0 }; const b = byInst[k]; b.n++; if (r.kind === 'lesson') b.lessons++; b.words += r.words; b.labs += /lab:(\d+)/.test(r.kinds) ? +r.kinds.match(/lab:(\d+)/)[1] : 0; b.lens += /lens:(\d+)/.test(r.kinds) ? +r.kinds.match(/lens:(\d+)/)[1] : 0; b.tools += /tool:(\d+)/.test(r.kinds) ? +r.kinds.match(/tool:(\d+)/)[1] : 0; }
const famOther = (name, list, extra = {}) => ({ n: list.length, banned: sum(list, r => r.banned.length), presume: sum(list, r => r.presume.length), ascii: sum(list, r => r.ascii.length), straight: sum(list, r => r.straight), personify: sum(list, r => r.personify.length), we: sum(list, r => r.we), questions: list.filter(r => r.questions).length, medWords: median(list.map(r => r.words)), ...extra });
fam.term = famOther('term', termRows, { noHear: termRows.filter(r => !r.hasHear).length, noExercise: termRows.filter(r => !r.hasExercise).length, over4Sent: termRows.filter(r => r.sSentences > 4).length, textbookOpen: termRows.filter(r => r.textbook).length, noLinks: termRows.filter(r => !r.links).length });
fam.fact = famOther('fact', factRows, { over240: factRows.filter(r => r.len > 240).length, under90: factRows.filter(r => r.len < 90).length, noGo: factRows.filter(r => !r.go).length, maxLen: Math.max(...factRows.map(r => r.len)) });
fam.why = famOther('why', whyRows, { catalogueWithoutWhy: catNoWhy.length, whyWithoutCatalogue: whyRows.filter(r => !r.inCatalogue).length });
fam.lick = famOther('lick', lickRows, { noQuip: lickRows.filter(r => !r.hasQuip).length });

const rank = (list) => list.sort((a, b) => b._pen - a._pen);
const out = { generated: new Date().toISOString(), fam, byInstrument: byInst, topPhrases, nearDuplicates: { readings: readDup.slice(0, 40), terms: termDup.slice(0, 40), facts: factDup.slice(0, 40), why: whyDup.slice(0, 40), licks: lickDup.slice(0, 40) }, duplicateTitles: Object.entries(titleDup).filter(([, v]) => v.length > 1), catalogueWithoutWhy: catNoWhy,
  readings: rows, terms: rank(termRows), facts: rank(factRows), why: rank(whyRows), licks: rank(lickRows) };
fs.writeFileSync(path.join(OUT, 'scores.json'), JSON.stringify(out, null, 1));
const csvCols = ['score', 'id', 'kind', 'instrument', 'collection', 'pos', 'title', 'words', 'avgSent', 'questions', 'qPer300', 'interactive', 'interPer300', 'actionLinks', 'firstInteractiveBlock', 'wordsBeforeInteractive', 'exclaims', 'youPer100', 'we', 'emdash', 'imper', 'because', 'becauseRatio', 'straight', 'boilerplate', 'banned', 'auxBanned', 'presume', 'ascii', 'personify', 'penaltyParts', 'opener'];
const q = v => { const s = Array.isArray(v) ? v.join('|') : String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
fs.writeFileSync(path.join(OUT, 'readings.csv'), [csvCols.join(','), ...rows.map(r => csvCols.map(c => q(r[c])).join(','))].join('\n'));
for (const [n, list] of [['terms', termRows], ['facts', factRows], ['why', whyRows], ['licks', lickRows]]) {
  const cols = ['_pen', 'id', 'family', 'name', 'len', 'chars', 'words', 'avgSent', 'questions', 'banned', 'presume', 'ascii', 'straight', 'personify', 'we', 'sSentences', 'hasHear', 'hasExercise', 'textbook', 'roman', 'text'];
  fs.writeFileSync(path.join(OUT, n + '.csv'), [cols.join(','), ...list.map(r => cols.map(c => q(typeof r[c] === 'number' ? +r[c].toFixed?.(1) : r[c])).join(','))].join('\n'));
}
console.log(JSON.stringify({ fam, byInst }, null, 1));
console.log('worst readings:'); for (const r of rows.slice(0, 30)) console.log(r.score, r.id, r.kind, r.collection, r.words, '|', r.penaltyParts);
console.log('top phrases:'); for (const p of topPhrases.slice(0, 35)) console.log(p.readings, p.phrase);
console.log('dup titles', out.duplicateTitles.length, 'readDup', readDup.slice(0, 25));
console.log('termDup', termDup.slice(0, 20)); console.log('factDup', factDup.slice(0, 15)); console.log('whyDup', whyDup.slice(0, 15)); console.log('lickDup', lickDup.slice(0, 10));
console.log('catalogue without why', catNoWhy);
