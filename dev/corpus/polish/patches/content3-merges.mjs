// Content batch 3 (CT5 merges), 14 Dec 2026. node dev/corpus/polish/patches/content3-merges.mjs <checkout root> [--write]
// content136.json is edited as text (it does not round-trip through JSON: Python floats), then proved:
// JSON.parse(edited) must equal the same edits made on the parsed original. corpus.json round-trips (indent 2).
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = process.argv[2];
const write = process.argv.includes('--write');
const L = (f) => path.join(root, 'dev/content/layers', f);

// ---------- the new words ----------
const E30_STRINGS_OLD = '<strong>When to change them.</strong> When the sound has gone dull, when they won’t stay in tune, or when they feel rough or look discoloured under the fingers. For someone playing most days, that is every month or three. Wiping the strings with a dry cloth after playing puts it off.';
const E30_STRINGS_NEW = '<strong>When to change them.</strong> When the sound has gone dull, when they won’t stay in tune, or when they feel rough or look discoloured under the fingers. For someone playing most days, that is every month or three, and if one breaks, the rest are usually the same age. Two things wear them out: sweat and skin packed into the windings of the thick strings, and tiny dents where every string meets the frets. The dents stop a string vibrating evenly, which is why old strings stop playing in tune along their length. A dry cloth after playing puts all of it off.';
const E30_INTON_OLD = 'If the twelfth-fret notes read sharp or flat on several strings, the guitar’s <strong>intonation</strong> is out. It will sound in tune on open chords and sour further up the neck. Old strings can cause it, so change those first. If it is still out with new strings, the bridge saddles need adjusting.';
const E30_INTON_NEW = 'If the twelfth-fret notes read sharp or flat on several strings, the guitar’s <strong>intonation</strong> is out. It will sound in tune on open chords and sour further up the neck. Rule out your own hand first: squeezing pulls every note sharp, so test again with the lightest touch that sounds clean. Old strings come next, so change those. If it is still out with new strings, the bridge saddles need adjusting.';
const E30_KEYWORDS_ADD = ['old strings', 'new strings', 'restring', 'dull tone', 'out of tune', 'saddle'];
const E30_ASKS = ['how often should i change my strings', 'why does my guitar sound out of tune higher up the neck', 'why do barre chords sound out of tune when open chords are fine'];

const E16_SYNC_TITLE = 'Length decides the push';
const E16_SYNC_OLD = '<strong>Syncopation</strong> stresses positions that work against the metre. In the ringing version, the attack on 2 &amp; keeps sounding across beat 3, where the kick drum lands. That’s a push against the beat. In the clipped version, the same attack on 2 &amp; stops before 3: the off-beat is still there, but it doesn’t hang over the strong beat. Same position, less tension.';
const E16_SYNC_NEW = 'Go back to the two Em versions above. In the ringing one, the attack on 2 &amp; keeps sounding across beat 3, where the kick drum lands: a push against the beat. In the clipped one, the same attack stops before 3. The off-beat is still there, but it no longer hangs over the strong beat. Same position, less tension, and only the length changed. <a href="#/library/E04?s=accents-and-syncopation">Rhythm and metre</a> has the definition of <strong>syncopation</strong> and the bar it comes from.';
const E16_BACKBEAT = 'A <strong>backbeat</strong>, emphasis on 2 and 4 in 4/4, is its own thing: a regular accent pattern, not a kind of syncopation.';
const E16_SWING_OLD = '<strong>Straight eighths</strong> split the beat evenly. <strong>Swing</strong> delays the second eighth. At 100 BPM, a beat lasts 600 ms:';
const E16_SWING_NEW = '<strong>Swing</strong> is placement inside the beat. The second eighth of each pair arrives late, and the beat still ends on time, which is what separates it from rushing. <a href="#/library/E04?s=straight-swung-and-shuffled">Rhythm and metre</a> plays straight and swung eighths side by side, and shuffle with them. The next section moves whole attacks instead.';
const E16_SWING_AFTER = 'Only the second attack moves; the beat still ends at 600 ms.';

const E04_SYNC_OLD_END = 'Strike the note again on 3 and the surprise disappears.';
const E04_SYNC_ADD = ' Cut it short before 3 and most of it goes too, which is how <a href="#/library/E16?s=syncopation-needs-an-expectation">Groove and rhythmic feel</a> changes a groove without moving an attack.';
const E04_SWING_OLD = 'Compare <strong>Straight eighths</strong> with <strong>Swung eighths · about 2:1</strong>. The beats are identical; every off-beat has moved. A handy approximation splits each beat into three and plays on the first and third parts, a <strong>2:1</strong> long–short ratio. Treat that as a starting point, not a law. Real swing ratios vary with tempo, style and player, and a ratio can’t capture everything a good swing feel does.';
const E04_SWING_NEW = 'Compare <strong>Straight eighths</strong> with <strong>Swung eighths · about 2:1</strong>. The beats are identical; every off-beat has moved. A handy approximation splits each beat into three and plays on the first and third parts, a <strong>2:1</strong> long–short ratio. At 100 BPM a beat lasts 600 ms, so the second eighth moves from 300 ms to 400 ms and the beat still ends at 600. Treat 2:1 as a starting point, not a law. Real swing ratios vary with tempo, style and player, and a ratio can’t capture everything a good swing feel does.';

const E05_BOXES_OLD = 'Every box has neighbours like this in both directions. <a href="#/fretboard/boxes?mode=join&amp;from=library">Boxes › Joins</a> draws each pair in any key, with the notes they share marked, and <a href="#/library/LX-LENSES">One hand position, three musical views</a> shows what else to ask of a box.';
const E05_BOXES_NEW = 'Every box has neighbours like this in both directions. <a href="#/fretboard/boxes?mode=join&amp;from=library">Boxes › Joins</a> draws each pair in any key, with the notes they share marked. <a href="#/library/LX-SHAPES">Scale shapes: the rooms, and the doors between them</a> builds each box around a chord you already know, so it stays learned, and <a href="#/library/LX-LENSES">One hand position, three musical views</a> shows what else to ask of a box.';

const LXL_MARK_ASK = 'what do the square diamond and hexagon markers mean';
const LXL_Q_NEW = 'Your hand sits at frets 2–5 in G major, and the next shape up the neck starts at fret 5. Before you step through the neighbouring-box view above, which notes can carry you into it, and which finger takes one on the way up?';
const LXL_CHECK_NEW = 'Every note at fret 5. Each belongs to both shapes, so slide into one with your index finger and you’re in the next shape without a jump. On the way home, reach back for the same notes with your ring or little finger.';

// ---------- logical edits on parsed objects (the specification) ----------
const one = (arr, pred, what) => { const h = arr.filter(pred); assert.equal(h.length, 1, what + ': ' + h.length + ' matches'); return h[0]; };
function spec136(c) {
  const before = c.readings.length;
  c.readings = c.readings.filter((r) => r.id !== 'E30.strings.1' && r.id !== 'E30.intonation.1');
  assert.equal(c.readings.length, before - 2, 'both question pages present once');
  const e30 = one(c.readings, (r) => r.id === 'E30', 'E30');
  one(e30.blocks, (b) => b.html === E30_STRINGS_OLD, 'E30 strings').html = E30_STRINGS_NEW;
  one(e30.blocks, (b) => b.html === E30_INTON_OLD, 'E30 intonation').html = E30_INTON_NEW;
  assert.ok(!e30.asks, 'E30 has no asks yet');
  e30.keywords = e30.keywords.concat(E30_KEYWORDS_ADD.filter((k) => !e30.keywords.includes(k)));
  { // asks go straight after keywords, where the text edit puts them
    const o = {};
    for (const k of Object.keys(e30)) { o[k] = e30[k]; if (k === 'keywords') o.asks = E30_ASKS; }
    c.readings[c.readings.indexOf(e30)] = o;
  }
  const e16 = one(c.readings, (r) => r.id === 'E16', 'E16');
  one(e16.sections, (s) => s.id === 'syncopation-needs-an-expectation', 'E16 sync section').title = E16_SYNC_TITLE;
  one(e16.blocks, (b) => b.t === 'h2' && b.id === 'syncopation-needs-an-expectation', 'E16 sync h2').text = E16_SYNC_TITLE;
  one(e16.blocks, (b) => b.html === E16_SYNC_OLD, 'E16 sync').html = E16_SYNC_NEW;
  const sw = e16.blocks.findIndex((b) => b.html === E16_SWING_OLD);
  assert.ok(sw > 0 && e16.blocks[sw + 1].t === 'table' && e16.blocks[sw + 2].html.startsWith(E16_SWING_AFTER), 'E16 swing run');
  e16.blocks[sw].html = E16_SWING_NEW;
  e16.blocks.splice(sw + 1, 2);
  const bb = e16.blocks.findIndex((b) => b.html === E16_BACKBEAT);
  assert.ok(bb > 0, 'E16 backbeat');
  e16.blocks.splice(bb, 1);
  const ref = one(c.collections, (x) => x.id === 'reference', 'reference');
  ref.items = ref.items.filter((i) => i !== 'LX-LENSES');
  ref.items.splice(ref.items.indexOf('LX-SHAPES') + 1, 0, 'LX-LENSES');
  return c;
}
function specCorpus(c) {
  const e04 = one(c.patches, (p) => p.reading === 'E04' && p.replaceBlocks, 'E04 patch');
  const s4 = one(e04.replaceBlocks, (b) => (b.html || '').startsWith('<strong>Syncopation</strong> puts prominence') && b.html.endsWith(E04_SYNC_OLD_END), 'E04 sync');
  s4.html += E04_SYNC_ADD;
  one(e04.replaceBlocks, (b) => b.html === E04_SWING_OLD, 'E04 swing').html = E04_SWING_NEW;
  const e05 = one(c.patches, (p) => p.reading === 'E05' && p.replaceBlocks, 'E05 patch');
  one(e05.replaceBlocks, (b) => b.html === E05_BOXES_OLD, 'E05 boxes').html = E05_BOXES_NEW;
  const lx = one(c.readings, (r) => r.id === 'LX-LENSES', 'LX-LENSES');
  const h = lx.blocks.findIndex((b) => b.t === 'h2' && b.id === 'reading-the-marks');
  assert.ok(h > 0 && lx.blocks[h + 1].t === 'p' && lx.blocks[h + 2].t === 'table' && lx.blocks[h + 3].t === 'quote', 'legend run');
  lx.blocks.splice(h, 3); // the quote stays, closing the chord section
  lx.sections = lx.sections.filter((s) => s.id !== 'reading-the-marks');
  assert.equal(lx.sections.length, 4);
  assert.ok(lx.asks.includes(LXL_MARK_ASK));
  lx.asks = lx.asks.filter((a) => a !== LXL_MARK_ASK);
  lx.related = ['E05', ...lx.related.filter((r) => r !== 'E05')];
  const t = lx.blocks.findIndex((b) => b.t === 'h2' && b.id === 'try-it-elsewhere');
  assert.equal(lx.blocks.length, t + 3, 'question and check close the page');
  assert.ok(lx.blocks[t + 1].t === 'p' && lx.blocks[t + 1].html.startsWith('Open <a href') && lx.blocks[t + 2].t === 'check');
  lx.blocks[t + 1] = { t: 'p', html: LXL_Q_NEW };
  lx.blocks[t + 2] = { t: 'check', html: LXL_CHECK_NEW };
  return c;
}

// ---------- content136.json as text ----------
const src136 = fs.readFileSync(L('content136.json'), 'utf8');
const want136 = JSON.stringify(spec136(JSON.parse(src136)));
// map every object's span once
const spans = [];
{
  const st = []; let q = false;
  for (let i = 0; i < src136.length; i++) {
    const ch = src136[i];
    if (q) { if (ch === '\\') i++; else if (ch === '"') q = false; continue; }
    if (ch === '"') q = true; else if (ch === '{') st.push(i); else if (ch === '}') spans.push([st.pop(), i + 1]);
  }
}
const esc = (s) => JSON.stringify(s).slice(1, -1);
const once = (s, needle, what) => { const n = s.split(needle).length - 1; assert.equal(n, 1, `${what}: ${n} in content136`); return s.indexOf(needle); };
const innermost = (at) => spans.filter(([a, b]) => a <= at && at < b).sort((x, y) => (x[1] - x[0]) - (y[1] - y[0]))[0];
const cuts = []; // [start, end, replacement] on the original text, applied right to left
const dropObject = (at) => { let [a, b] = innermost(at); if (src136[a - 1] === ',') a--; else if (src136[b] === ',') b++; cuts.push([a, b, '']); };
const swap = (oldText, newText, what) => { const n = '"' + esc(oldText) + '"'; cuts.push([once(src136, n, what), once(src136, n, what) + n.length, '"' + esc(newText) + '"']); };
// the two question pages: the reading object that holds the id
for (const id of ['E30.strings.1', 'E30.intonation.1']) dropObject(once(src136, `{"id":"${id}"`, id) + 1);
swap(E30_STRINGS_OLD, E30_STRINGS_NEW, 'E30 strings');
swap(E30_INTON_OLD, E30_INTON_NEW, 'E30 intonation');
{ // E30 keywords, then asks
  const kw = '"keywords":["tone","pick","strings","string gauge","change strings","pickup","amp","gain","distortion","intonation","action","setup","humidity","maintenance","twelfth fret"]';
  const at = once(src136, kw, 'E30 keywords');
  const add = E30_KEYWORDS_ADD.map((k) => JSON.stringify(k)).join(',');
  cuts.push([at, at + kw.length, kw.slice(0, -1) + ',' + add + '],"asks":' + JSON.stringify(E30_ASKS)]);
}
for (const k of ['"title":', '"text":']) {
  const n = '"id":"syncopation-needs-an-expectation",' + k + '"Syncopation needs an expectation"';
  const at = once(src136, n, 'E16 sync ' + k);
  cuts.push([at, at + n.length, '"id":"syncopation-needs-an-expectation",' + k + JSON.stringify(E16_SYNC_TITLE)]);
}
swap(E16_SYNC_OLD, E16_SYNC_NEW, 'E16 sync');
dropObject(once(src136, '"' + esc(E16_BACKBEAT) + '"', 'E16 backbeat'));
{ // E16 swing: rewrite the lead, drop the table and the paragraph after it
  const a = once(src136, '"' + esc(E16_SWING_OLD) + '"', 'E16 swing');
  cuts.push([a, a + esc(E16_SWING_OLD).length + 2, '"' + esc(E16_SWING_NEW) + '"']);
  const lead = innermost(a);
  const tbl = spans.filter(([x]) => x > lead[1]).sort((p, q2) => p[0] - q2[0])[0];
  assert.ok(src136.slice(lead[1], tbl[0]) === ',' && src136.slice(tbl[0], tbl[0] + 12) === '{"t":"table"', 'table follows the lead');
  const after = spans.filter(([x]) => x > tbl[1]).sort((p, q2) => p[0] - q2[0])[0];
  assert.ok(src136.slice(tbl[1], after[0]) === ',' && src136.slice(after[0], after[1]).includes(esc(E16_SWING_AFTER)), 'paragraph follows the table');
  cuts.push([lead[1], after[1], '']);
}
{ // reference order: LX-LENSES after LX-SHAPES
  const from = '"LX-SHAPES","E25","E26","HX-TUNINGS","E35","LX-LENSES","E06"';
  const at = once(src136, from, 'reference order');
  cuts.push([at, at + from.length, '"LX-SHAPES","LX-LENSES","E25","E26","HX-TUNINGS","E35","E06"']);
}
cuts.sort((x, y) => y[0] - x[0]);
for (let i = 1; i < cuts.length; i++) assert.ok(cuts[i][1] <= cuts[i - 1][0], 'cuts overlap');
let out136 = src136;
for (const [a, b, r] of cuts) out136 = out136.slice(0, a) + r + out136.slice(b);
assert.equal(JSON.stringify(JSON.parse(out136)), want136, 'content136 text edit equals the specification');

// ---------- corpus.json ----------
const srcC = fs.readFileSync(L('corpus.json'), 'utf8');
assert.equal(JSON.stringify(JSON.parse(srcC), null, 2) + '\n', srcC, 'corpus.json round-trips');
const outC = JSON.stringify(specCorpus(JSON.parse(srcC)), null, 2) + '\n';

console.log(`content136.json: ${cuts.length} edits, ${src136.length} -> ${out136.length} bytes`);
console.log(`corpus.json: ${srcC.length} -> ${outC.length} bytes`);
if (write) {
  fs.writeFileSync(L('content136.json'), out136);
  fs.writeFileSync(L('corpus.json'), outC);
  console.log('written');
} else console.log('dry run');
