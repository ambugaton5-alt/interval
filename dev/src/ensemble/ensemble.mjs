// The band. Everyone brings several ways to play the next two bars; the band
// settles on a set that works together, and remembers what it actually played.
import { yours } from './own.mjs';
import { T, mod, low, rng, scaleFor } from './theory.mjs';
import { FAMILY, styleOf } from './styles.mjs';
import { plan } from './form.mjs';
import * as P from './players.mjs';
import { invent, realise, move, likeness, abstract } from './idea.mjs'; import { writeTune, GUITARIST } from './tune.mjs'; import { bassHands } from './bassist.mjs';
import { negotiate, blueprint, alone } from './agree.mjs'; import { ABOUT } from './modes.mjs'; import { themeLine } from './fluent/theme.mjs'; import { SPEAKS } from './fluent/story.mjs'; import { tasteOf, holds } from './choices.mjs'; import { writes, together as onePage, newRiff, riffSection } from './riffs.mjs'; import { plainly, simple, FORM } from './gentle.mjs'; import { native } from './idiom.mjs'; import { WRITTEN } from './written.mjs'; import { plot, act, PEOPLE } from './surprise.mjs'; import { signs, letRing } from './tell.mjs'; import { casting, performing, learned } from './people/live.mjs';
/** The learned player, if this computer has it. Without one the band keeps to short hooks. */
export let fluent = null, tunes = false;
/** tunes: also write longer tunes with it. A live band leaves that off, because a tune is written in one go and would hold everybody up. */
export const speakWith = (f, o = {}) => { fluent = f; tunes = !!f && o.tunes !== false; };

/** Styles where only power chords and a bass play once the tune is gone, so a second guitar has to hold the note that names the mode. */
export const holdsOne = style => (!!style.heavy || style.gtr?.type === 'chug') && style.hook?.by === 'gtr2' && !style.gtr2 && !style.keys && !style.keys2;
/** Two bands with different instincts. Same chart, same style, other people. */
export const CREWS = {
  // The rhythm section settles; the piano has the ideas.
  settled: { drums: { risk: -.55, place: 3, touch: .94 }, bass: { risk: -.35, place: 5, likes: ['long', 'roots', 'root', 'hold', 'two'] }, gtr: { risk: -.2, place: 3 }, keys: { risk: .4, place: 4, likes: ['late', 'answer', 'held'] } },
  // The bass leads, the drummer follows it up, the chords get out of the way.
  forward: { drums: { risk: .35, place: -4, touch: 1.05, likes: ['push', 'open', 'broken'] }, bass: { risk: .55, place: -5, touch: 1.05, likes: ['up', 'walk', 'turning', 'climb', 'skips'] }, gtr: { risk: .1, place: -2, likes: ['scratch', 'push'] }, keys: { risk: -.4, place: -1, likes: ['Charleston', 'two and four', 'leave'] } },
};
export const CAST = ['drums', 'bass', 'gtr', 'gtr2', 'keys', 'keys2', 'lead'];

/** Lay the chart along the form as one line of time. */
export function timeline(chart, sections, { loop = false, ending = true } = {}) {
  const bars = [], part = { n: {}, k: [] }; let at = 0; chart.bars.forEach((b, i) => { part.k[i] = b.sec + ':' + (part.n[b.sec] = (part.n[b.sec] ?? -1) + 1); });
  const push = (s, ci, n, chords, m, extra = {}) => { bars.push({ i: bars.length, n, ci, at, len: m.len, m, sec: s, chords, k: part.k[ci], ...extra }); at += m.len; };
  for (const s of sections) { s.from = bars.length; s.at = at; s.bars.forEach((ci, n) => push(s, ci, n, chart.bars[ci].chords, chart.bars[ci].m)); s.n = s.bars.length; s.end = at; }
  if (!loop && ending) {
    const all = chart.bars.flatMap(b => b.chords), home = all.find(c => !c.c.nc && c.c.root === chart.key.pc) || all.find(c => !c.c.nc) || all[0], m = chart.bars.at(-1).m;
    const s = { role: 'end', label: 'Ending', e: .7, you: 0, i: sections.length, from: bars.length, at, n: 1, bars: [chart.bars.findIndex(b => b.chords.includes(home))] };
    sections.push(s); push(s, s.bars[0], 0, [{ t: 0, d: m.len, sym: home.sym, c: home.c }], m, { last: true }); s.end = at;
  }
  const changes = [];
  for (const b of bars) for (const c of b.chords) {
    const p = changes.at(-1), t = b.at + c.t;
    if (p && p.c === c.c && p.sec === b.sec && !(b.n % 4 === 0 && c.t === 0)) { p.end = t + c.d; continue; }
    changes.push({ t, t0: t, end: t + c.d, c: c.c, sym: c.sym, sec: b.sec, bar: b.i });
  }
  const find = t => { let a = 0, z = changes.length - 1; while (a < z) { const k = (a + z + 1) >> 1; if (changes[k].t <= t) a = k; else z = k - 1; } return a; };
  const barAt = t => { let a = 0, z = bars.length - 1; while (a < z) { const k = (a + z + 1) >> 1; if (bars[k].at <= t) a = k; else z = k - 1; } return bars[a]; };
  return { bars, changes, len: at, barAt, at: t => changes[find(t)], next: t => { const i = find(t); let j = i + 1; while (j < changes.length && changes[j].c === changes[i].c) j++; return changes[j] || (loop ? { ...changes[0], t: at, t0: at, wrap: true } : null); } };
}

/** The style as this song plays it, and its sections in time. */
function laidOut({ chart, style: sid = 'rock', taste: asked = null, ease = 0, loop = false, seconds = 110, blocks = null, pace = null, form = null, controls = {}, insert = null, locks = {}, ending = true }) {
  const taste = tasteOf(asked, typeof sid === 'string' ? sid : sid?.id), named = typeof sid === 'string' ? styleOf(sid) : sid, full = taste.idiom ? native(named) : named, plain = ease ? plainly(full) : full, style = (taste.riffs || plain.of?.length || taste.book && WRITTEN[plain.id]?.some(w => (w.meter || '4/4') === chart.m.sig)) && writes(plain) ? onePage(plain, locks) : plain;
  if (ease && loop) form ||= FORM; const C = { space: .5, variation: .5, energy: .5, ...controls }, secs = plan(chart, style, { seconds, loop, blocks, pace, form, energy: C.energy, insert }); return { taste, named, plain, style, C, secs, tl: timeline(chart, secs, { loop, ending }) };
}
/** Who plays this song when the band goes by what it learned from people, without writing a note of it: the desk has to know who is coming. Nothing when it plays the old way. */
export function playersOf(o) {
  const sid = typeof o.style === 'string' ? o.style : o.style?.id, taste = tasteOf(o.taste, sid); if (!learned() || !holds(taste.people, sid) || o.ease && !holds(taste.gentle, sid)) return null; const F = o.first, chart = F?.chart || o.chart, x = laidOut({ ...o, chart }), C = casting({ ...o, chart, seed: F?.seed ?? o.seed, style: x.named, secs: x.secs, tl: x.tl, controls: x.C, tune: o.tune ?? true, given: o.hook, bpm: o.pace || chart.bpm, own: holds(taste.beats, sid) && !o.ease ? 2 : 1, mix: holds(taste.guests, sid), known: holds(taste.bands, sid), whole: holds(taste.whole, sid) });
  return C && F ? { ...C, first: { tl: x.tl, secs: x.secs, key: chart.key } } : C; // `first`: the chart they were chosen for, when the song has moved on since
}

/** Write the whole performance. */
export function compose(o) { const g = rehearse(o); let r = g.next(); while (!r.done) r = g.next(null); return r.value; }

/** The same work two bars at a time. Between steps the band can hear what happened. */
export function* rehearse({ chart, style: sid = 'rock', seed = 1, controls = {}, approach = 'talk', loop = false, seconds = 110, blocks = null, pace = null, form = null, hook: given = null, melody = null, cast = null, drummers = null, locks = {}, ending = true, tune: withHook = true, crew = null, direct = {}, fixed = [], handed = [], clash = {}, pass = 0, insert = null, keep = null, stay = false, taste: asked = null, point = null, ease = 0, first = null, rhythms = {} } = {}) {
  const { taste, named, plain, style, C, secs, tl } = laidOut({ chart, style: sid, taste: asked, ease, loop, seconds, blocks, pace, form, controls, insert, locks, ending }), key = chart.key, R = (...k) => rng(seed, ...k), team = typeof crew === 'string' ? CREWS[crew] : crew;
  const heavy = !!style.heavy || ['chug', 'riff'].includes(style.gtr?.type) || ['grunge', 'rock'].includes(style.id), hs = style.hook;
  const has = w => w === 'drums' ? true : w === 'lead' ? hs?.by === 'lead' || !!melody : w === 'gtr2' ? !!style.gtr2 || hs?.by === 'gtr2' : !!style[w];
  const present = CAST.filter(w => has(w) && (!cast || cast[w] !== false)), tracks = Object.fromEntries(CAST.map(w => [w, []])), ledger = [], memory = { parts: {}, last: {}, said: [] };
  const base = { style, key, seed, bpm: chart.bpm, vary: C.variation, at: tl.at, next: tl.next, heavy, stay, taste, signs: point ? point.map(pc => ({ pc, was: null })) : taste.tell && stay ? signs(key) : [], shade: style.shade || C.shade, lock: style.lock ?? ({ shuffle: .4, slowblues: .6, swing: .1 }[style.id] ?? .9) };

  // The hook comes first: it is what the rest of the song is about.
  const hook = given || newHook(chart, style, secs, tl, R('hook')); hook.bars = Math.max(1, Math.round(hook.len / chart.m.len));

  const idea = style.riffs ? newRiff(style, chart, point?.at(-1) ?? signs(key)[0]?.pc ?? null, seed, taste.book) : null; // what the heavy band plays is one idea too

  // Voicings are solved per section, so a line can cross every bar line in it.
  const maps = {}, shape = (w, spec, sec) => {
    const k = w + sec.i; if (maps[k]) return maps[k];
    const again = { return: 'state', peak: 'open', open2: 'open' }[sec.role] || sec.role;
    return maps[k] = P.shapes(w.startsWith('gtr') ? 'gtr' : 'keys', { ...spec, target: spec.target ?? { gtr2: 70, keys: 70, keys2: 77 }[w] ?? null }, { ...base, changes: tl.changes.filter(c => c.sec === sec), r: R('shape', w, again), loop: false });
  };

  const score = { version: 1, taste, stay, crew: team, pass, chart, style: style.id, styleObj: style, bpm: chart.bpm, seed, controls: C, approach, loop, sections: secs, tl, tracks, hook, said: memory.said, ledger, len: tl.len }, grid = chart.m.comp ? 3 : style.grid;
  const mine = (sec, a, z, twice) => yours(tracks, sec, a, z, { tl, key, style, seed, bpm: chart.bpm, stay, taste, rhythms, twice }); // what you wrote yourself takes the place of what they would have played
  const enterAt = w => { const x = style.enter?.[w]; return x && secs[0].role === 'intro' ? tl.bars[secs[0].from + Math.round(secs[0].n * x)]?.at ?? 0 : 0; };
  // A tune that goes on for eight bars takes a second to write. A band that is already playing takes what is ready, and leaves word of what it would like (`wants`).
  const sentence = sec => { if (!fluent || !tunes && !taste.tunes) return null; const o = { fluent, hook, sec, tl, chart, style: plain, key, seed, bpm: chart.bpm, way: hs.by.startsWith('keys') ? 'folk' : SPEAKS[style.id] || 'folk', space: C.space, strict: stay }, L = themeLine({ ...o, said: memory.said, ready: !tunes }); if (!L && !tunes) (score.wants ||= []).push(o); return L; };
  const winks = taste.wink && loop && !point && !melody && !Object.keys(locks).length ? plot(secs, tl, { style, seed, pass, vary: C.variation, ease }) : []; score.winks = winks;
  // A band that has learned this kind of music from people plays it their way. The old way stays for everything nobody has taught it.
  const people = keep ? keep.score.casting || null : playersOf({ chart, style: sid, seed, taste: asked, ease, loop, seconds, blocks, pace, form, controls, insert, locks, ending, tune: withHook, fixed, handed, melody, point, hook: given, first }); // after an edit it is still the same people
  if (people) { const st = { ...style, gtr: { ...style.gtr, double: style.gtr?.double && !people.chairs.gtrR } }; score.casting = people; score.winks = taste.wink && loop && !point ? plot(secs, tl, { style, seed, pass, vary: C.variation, ease, only: PEOPLE(people.loud, ease) }) : []; yield* performing({ score, C: people, secs, tl, key, stay, cast, keep, point, pass, own: people.loud ? holds(taste.beats, named.id) && !ease ? 2 : 1 : 0, settle: (sec, a, z) => { mine(sec, a, z, !!people.chairs.gtrR); sitOut(tracks, sec, a, z); settleHands(st, tracks, a, z, tl); }, yours: people.loud && holds(taste.hears, named.id) ? { join: (w, ns, h) => together(w, ns, h, style).map(n => n.by || w === 'drums' ? n : { ...n, by: 'people' }), find: sec => { const it = ['lift', 'open2', 'return', 'peak', 'break'].includes(sec.role) ? pickOne(score.heard?.(sec), style) : null, H = it ? unison(it, sec, style, tl, key) : []; if (H.length) ledger.push({ kind: 'unison', sec: sec.i, role: sec.role, from: it.id, heard: it.bar, way: 'unison', bars: H.map(h => tl.barAt(h.a).i), said: it.notes.map(n => ({ t: n.t, d: n.d, m: n.m })) }); return H; } } : null, minds: holds(taste.hears, named.id) }); for (const w of Object.keys(tracks)) tracks[w].sort((a, b) => a.t - b.t || (a.m || 0) - (b.m || 0)); score.cost = 0; return score; }
  // In another key, another scale or over other chords, everybody keeps the part and the rhythm they had (`first.score`), so that what you hear change is the music and not the band.
  const had = !keep && first?.score && !first.score.people ? first.score : null;
  for (const sec of secs) {
    const on = present.filter(w => castFor(w, sec, style, C)), units = [];
    for (let i = 0; i < sec.n; i += 2) units.push(tl.bars.slice(sec.from + i, sec.from + Math.min(sec.n, i + 2)));
    if (sec.role === 'end') { yield { score, sec, bars: units[0], u: 0 }; finale(sec, on, tl, style, tracks, shape); settleHands(style, tracks, sec.at, sec.end, tl); continue; }

    // Where the hook speaks in this section, and what it does there.
    const heardOf = !melody && withHook && !heavy && ['lift', 'open2', 'return', 'peak', 'break'].includes(sec.role) ? pickOne(score.heard?.(sec), style) : null, yours = heardOf && tuneFrom(heardOf, hook, chart.m, hs); // what you played comes back as the band's tune, on the chords it lands on
    if (yours) ledger.push({ kind: 'tune', sec: sec.i, role: sec.role, by: hs.by, from: heardOf.id, heard: heardOf.bar, way: 'sung', said: heardOf.notes.map(n => ({ t: n.t, d: n.d, m: n.m })) });
    const line = melody ? melody.notes.filter(n => n.t >= sec.at && n.t < sec.end) : withHook ? !yours && ['state', 'return'].includes(sec.role) && sentence(sec) || hookLine(hook, sec, { tl, style, key, C, memory, yours }) : [];
    if (line.length) {
      const by = melody ? 'lead' : hs.by, o = { bank: by.startsWith('keys') ? 'keys' : 'gtr', pal: style.palette, touch: melody ? 'line' : hs.touch, ctx: base, tune: style.tune || 0, soft: .82 + .16 * sec.e, plain: hs.plain };
      if (present.includes(by)) tracks[by].push(...P.sing(line, o).map(n => ({ ...n, role: 'hook', sec: sec.i })));
      if (hs.twin && sec.role === 'return' && !melody) (tracks.gtr3 ||= []).push(...P.sing(P.twin(line, base), { ctx: base, soft: .8, plain: true, tune: style.tune || 0 }).map(n => ({ ...n, role: 'twin', sec: sec.i })));
    }
    // With no tune and nothing but power chords, a second guitar holds the note that tells you which mode this is.
    if (!line.length && !withHook && !melody && holdsOne(plain) && present.includes('gtr2') && sec.role !== 'stop') { const hold = P.holdLine(sec, { ...base, changes: tl.changes, bars: tl.bars.slice(sec.from, sec.from + 1) }, { own: point || (ABOUT[key.mode]?.own || []).map(o => mod(key.pc + o)), last: memory.last.hold ?? null }); if (hold.length) memory.last.hold = hold.at(-1).m; tracks.gtr2.push(...P.sing(hold, { bank: 'gtr', pal: 'none', plain: true, ctx: base, soft: .74 + .2 * sec.e, tune: style.tune || 0 }).map(n => ({ ...n, role: 'hold', sec: sec.i }))); }
    const riff = idea ? riffSection(sec, idea, { style, key, tl, bpm: chart.bpm, vary: C.variation, seed }) : style.gtr?.type === 'riff' ? riffFor(sec, style, tl, base, memory, R) : null;
    if (riff?.voice?.length && tracks.gtr2) tracks.gtr2.push(...P.sing(riff.voice, { bank: 'gtr', pal: 'none', plain: true, ctx: base, soft: .92 + .12 * sec.e, tune: style.tune || 0 }).map(n => ({ ...n, role: 'hold', sec: sec.i }))); // the second guitar of a written idea has a line of its own
    // In heavy music your phrase becomes a unison lick where a phrase of ours ends. The riff itself is left alone.
    const lick = heavy && !melody && ['lift', 'open2', 'return', 'peak', 'break'].includes(sec.role) ? pickOne(score.heard?.(sec), style) : null, hits = lick ? unison(lick, sec, style, tl, key) : []; if (hits.length) ledger.push({ kind: 'unison', sec: sec.i, role: sec.role, from: lick.id, heard: lick.bar, way: 'unison', bars: hits.map(h => tl.barAt(h.a).i), said: lick.notes.map(n => ({ t: n.t, d: n.d, m: n.m })) });
    const partKey = { return: 'state', intro: 'state' }[sec.role] || sec.role, before = memory.now || {};
    let mood = null; const ctxFor = (bars, u) => { const a = bars[0].at, z = bars.at(-1).at + bars.at(-1).len; return { ...base, bars, e: mood?.e ?? sec.e, r: R('unit', sec.i, u), changes: tl.changes, range: style.bass.range, riff, beats: (z - a) / T, line: line.filter(n => n.t < z && n.t + n.d > a), handed: handed.filter(h => bars.some(b => b.i === h.bar)).map(h => ({ pc: mod(h.m), a: tl.bars[h.bar].at, z: tl.bars[h.bar].at + tl.bars[h.bar].len })), you: mood?.playing ?? sec.you > .6, space: mood?.space ?? C.space, last: u === units.length - 1, u, sec }; };
    const make = (w, part, ctx) => {
      if (part.cell === 'gaps') part = { ...part, cell: riff?.gaps || [] };
      if (riff?.mute?.includes(w) || w === 'gtr2' && riff?.idea?.page?.voice) return []; if (w === 'drums') return P.drumPart(part, ctx);
      if (w === 'bass') return P.bassPart(part, { ...ctx, last: memory.last.bass ?? null, again: ctx.u > 0 });
      const spec = style[w], a = ctx.bars[0].at, z = ctx.bars.at(-1).at + ctx.bars.at(-1).len;
      if (spec.type === 'boogie') return P.boogie(part, ctx);
      if (spec.type === 'line') return P.linePart(part, ctx, spec);
      if (spec.type === 'group') return P.groupPart(part, ctx, spec, shape(w, spec, sec));
      if (spec.type === 'riff') return riff.filter(h => h.t >= a && h.t < z).map(h => ({ ...h }));
      const map = shape(w, spec.type === 'chug' ? { ...spec, grip: 'power' } : spec, sec);
      return spec.type === 'chug' ? P.chug(part, ctx, map) : spec.type === 'arp' ? P.arp(part, ctx, map, spec) : w.startsWith('gtr') ? P.chordPart(part, ctx, spec, map) : P.keysPart(part, ctx, spec, map);
    };
    const settle = (pool, ctx, u, tag) => approach === 'plan' ? blueprint(pool, ctx, u) : approach === 'alone' ? alone(pool, ctx, w => R('solo', w, tag), C.variation) : negotiate(pool, ctx);

    // A surprise gives way to a tune, to notes you were given and to bars you fixed.
    const wink = winks.find(e => e.sec === sec.i && !line.some(n => n.t < e.z + T && n.t + n.d > e.a - T) && ![...handed, ...fixed].some(h => h.bar >= e.bar - 1 && h.bar <= e.bar + e.n)); if (wink) ledger.push({ kind: 'surprise', sec: sec.i, bar: wink.bar, n: wink.n, what: wink.kind, words: wink.words });
    // First agree the parts. A section that returns starts from the parts people already know.
    let parts = {}, agreed = sec.e; const agree = (bars, u, why) => {
    const kc = ctxFor(bars, u), pool = {}; agreed = kc.e;
    for (const w of on) {
      if (w === 'lead' || w !== 'drums' && !style[w]) continue;
      const known = memory.parts[w + partKey], own = locks[w] || had?.sections[sec.i]?.role === sec.role && had.ledger.find(l => l.kind === 'parts' && l.sec === sec.i)?.picks[w], list = own ? [kept(own, w, style, drummers)] : bare(roomFor(partsFor(w, style, kc.e, chart, drummers), style, partKey), w, sec);
      pool[w] = list.map(part => ({ id: part.id, who: w, part, notes: make(w, part, kc), own: (known ? (known.id === part.id ? -.7 : .5) : 0) - Math.log(part.w || 1) * .5 + R('taste', w, part.id)() * .95 - (team?.[w]?.likes?.some(x => part.id.includes(x)) ? .8 : 0) + (part.roles ? (part.roles.includes(partKey) ? -.9 : 1.4) : sec.i && before.key !== partKey && before.parts?.[w]?.id === part.id && !locks[w] && !(w === 'bass' && style.bass.type === 'walk') ? .95 : 0) }));
    }
    const deal = settle(pool, kc, 0, 'p' + sec.i); parts = Object.fromEntries(Object.entries(deal.pick).map(([w, c]) => [w, c.part]));
    for (const w in parts) memory.parts[w + partKey] ||= parts[w]; memory.now = { key: partKey, parts };
    ledger.push({ kind: 'parts', sec: sec.i, role: sec.role, bar: bars[0].i, why, picks: Object.fromEntries(Object.entries(parts).map(([w, p]) => [w, p.id])), talk: deal.log, cost: deal.cost }); };

    for (const [u, bars] of units.entries()) {
      mood = yield { score, sec, bars, u }; if (u === 0) agree(bars, 0, 'section'); else if (mood && Math.abs(mood.e - agreed) > .17) agree(bars, u, mood.why || 'the player');
      // After an edit, bars that don't touch the changed chord keep the performance you already know.
      if (keep && !mood && keep.score.tl.bars[bars.at(-1).i] && bars.every(b => !keep.near.has(b.ci) && keep.score.tl.bars[b.i].ci === b.ci && keep.score.tl.bars[b.i].at === b.at)) {
        const a0 = bars[0].at, z0 = bars.at(-1).at + bars.at(-1).len, inside = n => n.t >= a0 && n.t < z0;
        for (const w of new Set([...Object.keys(tracks), ...Object.keys(keep.score.tracks)])) { const old = (keep.score.tracks[w] || []).filter(inside); tracks[w] = [...(tracks[w] || []).filter(n => !inside(n)), ...old.map(n => ({ ...n }))]; const l = old.filter(n => n.m != null && n.art !== 'ghost' && n.role !== 'hook').at(-1); if (l) memory.last[w] = l.m; }
        ledger.push(...keep.score.ledger.filter(l => l.kind === 'bars' && l.bar === bars[0].i)); continue;
      }
      const ctx = ctxFor(bars, u), halt = sec.role === 'stop' && bars[0].n < 4, pool = {};
      for (const w of Object.keys(parts)) pool[w] = variants(w, halt ? stops(w, parts[w], ctx, make) : w === hs?.by && line.length ? besideTune(make(w, parts[w], ctx), line) : make(w, parts[w], ctx), ctx, { C, style, drummers, r: R('var', w, sec.i, u, pass), risk: (team?.[w]?.risk || 0) + (direct[w] || 0), part: parts[w], halt, waited: memory.turn?.[w] ?? 3, again: style[w]?.free && memory.cell?.[w] === parts[w].id });
      for (const w of Object.keys(pool)) if (!halt && !locks[w]) pool[w].push(...others(w, parts[w], ctx, { style, C, make, chart, drummers, line, hs, r: R('other', w, sec.i, u, pass), last: memory.cell?.[w] }));
      if (ctx.line.length) for (const w of ['keys', 'keys2', 'gtr', 'gtr2']) if (pool[w]) pool[w] = pool[w].map(c => ({ ...c, notes: P.meetClash(c.notes, ctx.line, tl, clash) }));
      // Notes you have been given are yours. The chords leave them out so you can hear yourself supply them.
      if (ctx.handed.length) for (const w of ['keys', 'keys2', 'gtr', 'gtr2']) if (pool[w]) pool[w] = pool[w].map(c => ({ ...c, notes: c.notes.filter(n => n.m == null || !ctx.handed.some(h => h.pc === mod(n.m) && n.t < h.z && n.t + n.d > h.a)) }));
      // What you fixed stays exactly as it is. Everyone else chooses around it.
      const a0 = bars[0].at, z0 = bars.at(-1).at + bars.at(-1).len;
      for (const w of Object.keys(pool)) {
        const F = fixed.filter(f => f.who === w && tl.bars[f.bar]).map(f => ({ ...f, at: tl.bars[f.bar].at })).filter(f => f.at < z0 && f.at + f.len > a0); if (!F.length) continue;
        const base = pool[w][0].notes.filter(n => !F.some(f => n.t >= f.at && n.t < f.at + f.len)).map(n => { const f = F.find(f => n.t < f.at && n.t + n.d > f.at); return f ? { ...n, d: f.at - n.t } : n; });
        const mine = F.flatMap(f => f.notes.filter(n => n.role !== 'hook').map(n => ({ ...n, t: n.t + f.at, hit: n.t + f.at }))).filter(n => n.t >= a0 && n.t < z0), busy = mine.filter(n => n.tok === 'a' || w === 'drums' && 'TMF'.includes(n.lane)).map(n => ({ a: n.t, b: n.t + Math.min(n.d, T) }));
        pool[w] = [{ id: 'yours', who: w, own: 0, busy: busy.length ? busy : null, notes: [...base, ...mine].sort((p, q) => p.t - q.t) }];
      }
      // Next to a changed chord, everyone keeps the rhythm they had and moves only the notes that have to move.
      const held = mood ? null : keep?.near.size ? keep.score : had; if (held?.tl.bars[bars[0].i]?.at === a0) for (const w of Object.keys(pool)) { const S = ns => new Set(ns.filter(n => n.t >= a0 && n.t < z0 && n.role !== 'hook').map(n => n.t + (n.lane || ''))), old = S(held.tracks[w] || []); pool[w] = pool[w].map(c => { const now = S(c.notes); let same = 0; for (const k of now) if (old.has(k)) same++; return { ...c, own: c.own + (had ? 8 : 2.4) * (1 - (now.size + old.size ? 2 * same / (now.size + old.size) : 1)) }; }); }
      const d = settle(pool, ctx, u, sec.i + ':' + u);
      if (u === 0 && ctx.e >= .5 && sec.role !== 'stop' && d.pick.drums) d.pick.drums = { ...d.pick.drums, notes: crash(d.pick.drums.notes, sec.at, ctx.e) };
      for (const [w, c] of Object.entries(d.pick)) { const t0 = enterAt(w); let ns = c.notes; if (t0 > bars[0].at) { const z = bars.at(-1).at + bars.at(-1).len; ns = ns.filter(n => n.t >= t0); if (w === 'drums' && t0 >= bars[0].at && t0 <= z) ns.push(...pickMeUp(t0, grid)); } else if (w === 'drums' && t0 && t0 === bars[0].at) ns = crash(ns, t0, .5); for (const h of hits) if (h.a < bars.at(-1).at + bars.at(-1).len && h.z > bars[0].at) ns = together(w, ns, h, style); if (wink && parts[w]) ns = act(w, ns, wink, { bars, tl, style, key, grid, part: parts[w], next: units[u + 1], make: (part, B) => make(w, part, ctxFor(B, u)), stops: B => stops(w, parts[w], ctxFor(B, u), make), tutti: (w, ns, h) => together(w, ns, h, style) }); for (const [p, q] of riff?.stops || []) if (p < bars.at(-1).at + bars.at(-1).len && q > bars[0].at) ns = P.landTogether(w, ns, p, q); if (w === 'drums') ns = P.limbs(ns, chart.bpm); tracks[w].push(...ns.map(n => ({ ...n, sec: sec.i, by: c.id }))); const l = c.notes.filter(n => n.m != null && n.art !== 'ghost').at(-1); if (l) memory.last[w] = l.m; }
      memory.cell ||= {}; for (const [w, c] of Object.entries(d.pick)) memory.cell[w] = c.cell || parts[w].id;
      memory.turn ||= {}; for (const w of Object.keys(d.pick)) memory.turn[w] = d.pick[w].busy?.length ? 0 : (memory.turn[w] ?? 2) + 1;
      ledger.push({ kind: 'bars', sec: sec.i, bar: bars[0].i, extra: Object.entries(d.pick).filter(([, c]) => c.busy?.length).map(([w, c]) => ({ who: w, what: c.id, from: c.busy[0].a, to: c.busy[0].b })), talk: d.log, cost: d.cost, rounds: d.rounds });
      mine(sec, bars[0].at, bars.at(-1).at + bars.at(-1).len, false); sitOut(tracks, sec, bars[0].at, bars.at(-1).at + bars.at(-1).len);
      settleHands(style, tracks, bars[0].at, bars.at(-1).at + bars.at(-1).len, tl, { tl, bpm: chart.bpm, seed: score.seed, sec });
    }
  }
  for (const w of Object.keys(tracks)) tracks[w].sort((a, b) => a.t - b.t || (a.m || 0) - (b.m || 0));
  const b = ledger.filter(l => l.kind === 'bars'); score.cost = +(b.reduce((s, l) => s + l.cost, 0) / Math.max(1, b.length)).toFixed(3);
  return score;
}
/** Finish these two bars completely before anyone hears them, so live play and export are the same notes. */
/** Whoever you sent off for this section. A guitar takes its other side along. */
const PAIR = { gtrR: 'gtr', gtr3: 'gtr2' };
function sitOut(tracks, sec, a, z) { if (sec.out?.length) for (const [w, L] of Object.entries(tracks)) if (w !== 'lead' && (sec.out.includes(w) || sec.out.includes(PAIR[w]))) tracks[w] = L.filter(n => n.t < a - 40 || n.t >= z); }
function settleHands(style, tracks, a, z, tl, who) {
  // One bass, one string at a time. A written rest is a rest for everybody, the tune included.
  if (tracks.bass) { const B = tracks.bass.filter(n => n.t >= a - T * 8 && n.t < z).sort((p, q) => p.t - q.t, tl); B.forEach((n, i) => { const x = B[i + 1]; if (x && x.t > n.t && n.t + n.d > x.t && x.t >= a) n.d = x.t - n.t; }); if (who) tracks.bass.push(...bassHands(style, tracks.bass, a, z, who)); }
  // “No chord” stops the chords and the bass, early arrivals included. The tune and the drums may go on.
  for (const g of tl.changes) if (g.c.nc && !g.c.rest && g.t < z && g.end > a) for (const w of Object.keys(tracks)) if (w !== 'drums' && w !== 'lead') tracks[w] = tracks[w].filter(n => ['hook', 'twin'].includes(n.role) || !(n.t >= g.t - 1 && n.t < g.end - 1));
  for (const g of tl.changes) if (g.c.rest && g.t < z && g.end > a) for (const w of Object.keys(tracks)) tracks[w] = tracks[w].filter(n => !(n.t >= g.t - 1 && n.t < g.end - 1)).map(n => n.t < g.t && n.t + n.d > g.t && w !== 'drums' ? { ...n, d: g.t - n.t } : n);
  for (const w of ['gtr', 'gtr2', 'gtr3', 'lead']) if (tracks[w]) oneHand(tracks[w].filter(n => n.t >= a && n.t < z).sort((p, q) => p.t - q.t || (p.m || 0) - (q.m || 0)));
  if (style.gtr?.double) (tracks.gtrR ||= []).push(...tracks.gtr.filter(n => n.t >= a && n.t < z).map(n => ({ ...n, take: 2 })));
}
function crash(ns, t, e) { const out = ns.filter(n => !(n.t === t && 'HROC'.includes(n.lane))); out.push({ t, lane: 'C', v: .62 + .3 * e, d: T * 6 }); if (!out.some(n => n.t === t && n.lane === 'K')) out.push({ t, lane: 'K', v: .9, d: T }); return out; }
/** The drummer brings the band in. */
const pickMeUp = (t, g) => (g === 3 ? [[2, .55], [1, .8]] : [[4, .5], [3, .42], [2, .66], [1, .86]]).map(([k, v]) => ({ t: t - k * T / g, lane: 'S', v, d: T }));

function newHook(chart, style, secs, tl, r) {
  const hs = style.hook, g = chart.m.comp ? 3 : style.grid, src = g * 4, per = Math.round(chart.m.len / (T / g)), st = secs.find(s => s.role === 'state') || secs[0];
  const fit = c => { const s = P.strip(c); if (per === src || chart.m.comp && per === src / 2) return s; let o = ''; for (let k = 0; k < Math.max(1, s.length / src); k++) { let q = s.slice(k * src, (k + 1) * src); while (q.length < per) q += '.'; o += q.slice(0, per); } return o; };
  const cells = hs.cells.map(c => { const s = P.strip(c); return fit(style.grid === 4 && g === 3 ? s.replace(/(.)(.)(.)(.)/g, '$1$3$4') : s); });
  const way = GUITARIST[style.id]; if (way && hs.by !== 'keys') return writeTune({ way, cells, unit: T / g, grid: g, at: t => tl.at(st.at + t).c, key: chart.key, rng: r, lo: hs.reg[0], hi: hs.reg[1], land: hs.land });
  return invent({ cells, unit: T / g, at: t => tl.at(st.at + t).c, key: chart.key, rng: r, kind: style.palette, lo: hs.reg[0], hi: hs.reg[1], start: (hs.reg[0] + hs.reg[1]) / 2 + 1, land: hs.land });
}

/** In a blend, some cells are only for the sections where the riff rests, and some only for where it plays. */
const roomFor = (L, style, role) => { if (!style.riffs) return L; const mine = L.filter(c => c.roles ? c.roles.includes(role) : !L.some(q => q.roles?.includes(role))); return mine.length ? mine : L; };
/** In a breakdown everyone but the drummer keeps to the pattern with the fewest attacks. */
function bare(L, w, sec) { if (sec.role !== 'break' || w === 'drums' || L.length < 2) return L; const n = c => { const s = String(c.cell); return s.replace(/[^A-Za-z0-9]/g, '').length / s.split(' ').length; }, few = Math.min(...L.map(n)); return L.filter(c => n(c) <= few + 1); }
function castFor(w, sec, style, C) {
  if (w === 'drums' && style.noDrums) return false;
  if (sec.role === 'intro') return style.intro ? style.intro.includes(w) : w !== 'keys2';
  if (sec.role === 'break') return ['drums', 'bass', 'gtr', 'keys'].includes(w) || w === style.hook.by; // extras leave, the four stay on their barest pattern: dropping a whole player fell 5.6 LU
  if (w === 'drums' && style.noDrums) return false;
  if (w === 'gtr2' || w === 'keys2') return style.hook.by === w || sec.e >= .55 + (C.space - .5) * .5 || !!style[w]?.always;
  return style.ease || !(w === 'keys' && sec.you > .9 && C.space > .8); // for a beginner, somebody always says the chord
}
const swingPos = s => { const r = typeof s.swing === 'number' ? s.swing : 1; return r / (1 + r); };
/** A borrowed groove must state the time this style states. */
function steady(x, st) {
  const all = (f, min) => x.bars.filter(f).length / x.bars.length >= min, hit = (b, l, s, v) => b.some(e => l.includes(e[1]) && Math.abs(e[0] - s) <= 1 && e[2] >= v);
  if (st.drums.jazz) return all(b => b.filter(e => 'RB'.includes(e[1])).length >= 4, .75);
  return all(b => hit(b, 'SX', 12, .5) && hit(b, 'SX', 36, .5), .75) && all(b => hit(b, 'K', 0, .3), .5) && (st.drums.floor || !all(b => hit(b, 'K', 12, .3) && hit(b, 'K', 36, .3), .5)) && all(b => b.filter(e => 'HROB'.includes(e[1])).length >= 4, .9);
}
/** Styles that learned from the same drummers keep different grooves of theirs. */
const SHARE = { neosoul: [0, 3], lofi: [1, 3], hiphop: [2, 3], rock: [0, 2], stoner: [1, 2], country: [0, 2], twostep: [1, 2], grunge: [0, 2], indie: [1, 2] };
/** A locked pattern, found again by name. */
function kept(id, w, style, drummers) {
  if (typeof id !== 'string') return id; const c = style[w].cells.find(x => x.id === id); if (c) return c;
  const h = w === 'drums' && Object.values(drummers?.grooves || {}).flat().find(x => 'played ' + x.id + ' @' + x.at === id); if (h) return { id, human: h, w: 1, e: [0, 1] };
  throw Error(`The ${w} pattern “${id}” isn’t in ${style.name || style.id}.`);
}
export function partsFor(w, style, e, chart, drummers) {
  const inside = c => e >= c.e[0] - .02 && e <= c.e[1] + .02;
  if (w !== 'drums') { const L = style[w].cells.filter(inside); return L.length ? L : [style[w].cells[0]]; }
  const L = style.drums.cells.filter(inside), out = L.length ? L.slice() : [style.drums.cells[0]], b = style.drums.bucket && drummers?.grooves[style.drums.bucket];
  if (b && chart.m.sig === '4/4') {
    const far = x => Math.abs(Math.log(x.bpm / chart.bpm)), ok = b.filter(x => (x.trip === 1) === (style.grid === 3) && far(x) < .38 && (!style.ease || simple(x)) && steady(x, style) && (style.grid === 3 || Math.abs((x.sw || .5) - swingPos(style)) < .09));
    const sh = SHARE[style.id], mine = sh ? ok.filter((_, i) => i % sh[1] === sh[0]) : ok; for (const x of mine.sort((a, c) => far(a) - far(c)).slice(0, 5)) out.push({ id: 'played ' + x.id + ' @' + x.at, human: x, w: style.drums.jazz ? 1.5 : 1.2, e: [0, 1] });
  }
  return out;
}

/** Of the ideas on offer, the one a singer could hold on to, and not the one just used. */
const pickOne = (L, style) => L?.length ? L.map(x => { const ms = x.notes.map(n => n.m), r = Math.max(...ms) - Math.min(...ms); return { x, v: x.v - (x.used || 0) * .35 + (r >= 3 && r <= 12 ? .15 : -.3) + (new Set(ms).size > 2 ? .15 : -.2) }; }).sort((a, b) => b.v - a.v)[0].x : null;
/** Somebody's idea, set where the band's tune usually goes: same place in the bar, same rhythm, same shape. */
function tuneFrom(x, hook, m, hs) {
  const t0 = x.notes[0].t, off = (Math.round(t0 / (T / 4)) * (T / 4)) % m.len, N = x.notes.map((n, i) => ({ t: off + Math.round((n.t - t0) / (T / 12)) * (T / 12), d: Math.max(T / 4, i === x.notes.length - 1 ? Math.max(n.d, T) : n.d), a: Math.max(.6, Math.min(.92, (n.v ?? .7) + .1)), iv: i ? n.m - x.notes[i - 1].m : 0 })), end = N.at(-1).t + T / 2, bars = Math.max(1, Math.ceil(end / m.len)); let first = x.notes[0].m; while (first < hs.reg[0]) first += 12; while (first > hs.reg[1]) first -= 12;
  return { id: x.id, notes: N, len: bars * m.len, bars, first, pal: hook.pal, how: 'your idea' };
}
/** Your phrase, played by everyone at once at the end of every fourth bar, bent to the chord it lands on. */
function unison(x, sec, style, tl, key) {
  const st = T / 4, t0 = x.notes[0].t, on = Math.round((t0 % T) / st) % 4 * st, tune = style.tune || 0, low = 40 + tune, N = []; for (const [i, n] of x.notes.entries()) { const t = on + Math.round((n.t - t0) / st) * st, p = N.at(-1); if (p && t <= p.t || t >= T * 4) continue; N.push({ t, d: n.d, a: .9, m: n.m }); void i; }
  if (N.length < 3) return []; N.forEach((n, i) => { n.iv = i ? n.m - N[i - 1].m : 0; n.d = Math.max(st * .8, Math.min(n.d, (N[i + 1]?.t ?? n.t + T) - n.t)); }); const beats = Math.min(4, Math.ceil((N.at(-1).t + st) / T)), every = sec.n >= 12 && ['return', 'peak'].includes(sec.role) ? 8 : 4, out = []; let first = N[0].m; while (first > low + 20) first -= 12; while (first < low + 8) first += 12;
  for (let b = every - 1; b < sec.n; b += every) { const bar = tl.bars[sec.from + b], z = bar.at + bar.len, a = z - beats * T; if (a < bar.at || bar.chords.some(c => c.c.nc)) continue; const L = realise({ notes: N.map(n => ({ ...n, t: n.t + a, d: Math.min(n.d, z - a - n.t) })) }, t => tl.at(Math.min(t, tl.len - 1)).c, key, { lo: low + 3, hi: low + 27, start: first, kind: 'mode', keep: .95 }); if (L.length > 2) out.push({ a, z, notes: L }); }
  return out;
}
/** Everybody's part for the length of a unison lick: guitars and bass in octaves, the kick on every note, the backbeat still there, the rest out of the way. */
function together(w, ns, h, style) {
  const out = ns.filter(n => n.t < h.a || n.t >= h.z).map(n => n.t < h.a && n.t + n.d > h.a && w !== 'drums' ? { ...n, d: h.a - n.t } : n), tune = style.tune || 0;
  if (w === 'gtr') return [...out, ...P.sing(h.notes, { bank: 'gtr', tune, plain: true, soft: 1, pos: 5 }).map(n => ({ ...n, hit: n.t, k: 'n', tok: 'X', art: null, v: .92 }))];
  if (w === 'bass') { const [lo, hi] = style.bass.range; return [...out, ...h.notes.map(n => { let m = n.m - 12; while (m > hi) m -= 12; while (m < lo) m += 12; return { t: n.t, d: n.d, m, v: .88, art: null, tok: 'R' }; })]; }
  if (w === 'drums') return [...out, ...ns.filter(n => n.t >= h.a && n.t < h.z && !'KTMFC'.includes(n.lane)), ...h.notes.map(n => ({ t: n.t, lane: 'K', v: style.swing === 'jazz' ? .58 : .9, d: T }))];
  if (h.all && w === 'keys') return [...out, ...h.notes.map(n => ({ t: n.t, d: n.d, m: n.m + 12, v: .74, tok: 'x', hand: 'R' }))]; if (h.all && w === 'gtr2') return [...out, ...P.sing(h.notes.map(n => ({ ...n, m: n.m + 12 })), { bank: 'gtr', tune, plain: true, soft: .84, pos: 7 }).map(n => ({ ...n, hit: n.t, k: 'n', tok: 'X', art: null }))]; // a band that isn't loud has everybody on it
  if (w === 'lead') return ns; return out;
}
function hookLine(hook, sec, { tl, style, key, C, memory, yours = null }) {
  const hs = style.hook, put = [], B = sec.n, span = hook.bars, say = (bar, idea, o = {}) => { if (bar >= 0 && bar + span <= B) put.push({ bar, idea, o }); };
  const endN = move.ending(hook, hs.land.includes('1') ? ['1', '5'] : ['1', '3', 'b3']), step = B >= 8 ? 4 : Math.max(span, 2);
  if (sec.role === 'intro') { if (style.hookIntro !== false) say(B - 4, hook, { v: .85 }); }
  else if (sec.role === 'state') for (let b = 0, k = 0; b + span <= B; b += step, k++) { const z = b + step >= B; say(b, z ? endN : hook); if (k % 2 === 1 && !z && C.space < .35) say(b + 2, move.head(hook)); }
  else if (yours && ['lift', 'return', 'peak', 'open2', 'break'].includes(sec.role)) { // yours, answered by ours when the tune comes home; yours alone, climbing, on the way there
    const n = yours.bars, gap = Math.max(n, B >= 8 ? 4 : 2), home = sec.role === 'return' || sec.role === 'peak'; for (let b = 0, k = 0; b + n <= B; b += gap, k++) { if (home && k % 2 === 1) say(b, b + step >= B ? endN : hook); else put.push({ bar: b, idea: sec.role === 'break' ? move.thin(yours) : yours, o: { first: yours.first, start: sec.role === 'lift' ? Math.min(k, 2) * 2 : 0, v: sec.role === 'break' ? .8 : 1, keep: .9 } }); }
  }
  else if (sec.role === 'lift') for (let b = 0; b + span <= B; b += step) say(b, move.tail(hook), { start: 4 });
  else if (sec.role === 'return' || sec.role === 'peak' && C.space < .3) for (let b = 0, k = 0; b + span <= B; b += step, k++) { const z = b + step >= B; say(b, z ? endN : hook, { start: k % 2 ? 3 : 0 }); if (z && C.space < .6) say(b + 2, move.longer(move.head(hook), T)); }
  else if (sec.role === 'break') { if (B >= 4) say(0, move.thin(hook), { v: .75 }); }
  else if (sec.role === 'open' || sec.role === 'open2') { if (C.space < .45 && B >= 8) say(B - 2, move.tail(hook), { v: .7 }); }
  const out = [];
  for (const { bar, idea, o } of put) {
    const t0 = tl.bars[sec.from + bar].at, ns = realise({ notes: idea.notes.map(n => ({ ...n, a: n.a * (o.v || 1) })) }, t => tl.at(Math.min(t0 + t, tl.len - 1)).c, key, { lo: hs.reg[0], hi: hs.reg[1] + (o.start ? 3 : 0), start: (o.first ?? hook.first) + (o.start || 0), kind: hook.pal || style.palette, land: hs.land, keep: o.keep || .8 }).map(n => ({ ...n, t: n.t + t0, d: Math.min(n.d, sec.end - n.t - t0) })).filter(n => n.t < sec.end && n.d > 0);
    memory.said.push({ bar: sec.from + bar, how: idea.how || (memory.said.length ? 'restated' : 'stated'), like: hook.made && ns.length ? likeness(hook.made, ns) : 1 }); out.push(...ns);
  }
  return out.sort((a, b) => a.t - b.t);
}
/** Each kind of section has a riff of its own. The hook's comes back; the breakdown opens out; the peak is the hook's, harder. */
const SPARE = [{ id: 'let it ring', cell: { unit: 16, cell: 'X.......X.....pp' } }, { id: 'one hit and a push', cell: { unit: 16, cell: 'X.........p.X...' } }];
const MIDDLE = [{ id: 'syncopated eight', cell: { unit: 16, cell: 'X.pp.pX.p.pp.pX.' } }, { id: 'dotted', cell: { unit: 12, cell: 'X.pX.pp.X.p.' } }, { id: 'low drive', cell: { unit: 16, cell: 'X.ppX.ppX.X.pppp' } }];
function riffFor(sec, style, tl, base, memory, R) {
  const L = style.gtr.cells, q = R('riff'), M = memory.riffs ||= { hook: base.vary > .7 ? q.pick(L) : L[0], open: null, open2: null, low: q.pick(SPARE) }; M.open ||= q.pick(MIDDLE); M.open2 ||= q.pick([...MIDDLE.filter(x => x !== M.open), ...L.filter(x => x !== M.hook)]);
  const part = { open: M.open, open2: M.open2, lift: M.open2, break: M.low, stop: M.low }[sec.role] || M.hook, out = []; out.stops = []; const bars = tl.bars.slice(sec.from, sec.from + sec.n), root = b => b.chords[0].c.nc ? null : b.chords[0].c.root;
  for (let a = 0; a < bars.length;) { let z = a + 1; while (z < bars.length && z % 4 && root(bars[z]) === root(bars[a])) z++; out.push(...P.riffPart(part, { ...base, bars: bars.slice(a, z), run: a })); a = z; }
  const z = bars.at(-1), c = z.chords[0].c, was = bars.at(-2)?.chords.at(-1).c;
  if (['intro', 'state', 'return'].includes(sec.role) && bars.length >= 4 && !c.nc && was && !was.nc && c.root !== was.root && c.root !== base.key.pc) { const hit = P.landing(c, z.at, style.tune || 0), keep = out.filter(n => n.t < z.at), stops = out.stops; out.length = 0; out.push(...keep, ...hit); out.stops = stops; out.stops.push([z.at, z.at + z.len]); }
  return out;
}

// ─── Small changes, offered rather than imposed ─────────────────────────────
function variants(w, notes, ctx, { C, style, drummers, r, part, halt, waited = 3, risk = 0, again = false }) {
  const b = ctx.bars.at(-1), end = b.at + b.len, g = b.m.comp ? 3 : style.grid, un = T / g, V = C.variation, want = V * .55, out = [{ id: 'as written', who: w, notes, own: again ? .3 : 0 }];
  if (!halt && ctx.signs?.length && w !== 'drums' && w !== 'bass' && !['riff', 'pad'].includes(style[w].type)) { const ring = letRing(notes, ctx); if (ring) out.push({ id: 'let it ring', who: w, notes: ring, own: (again ? .3 : 0) + .2 }); }
  if (halt || V <= .02 || style.riffs && part.cell === 'riff') return out;
  // Whoever embellished last waits. Whoever has waited longest is heard first.
  const manners = [.75, .3, .05, -.08, -.16, -.2][Math.min(5, waited)] + r() * .22 - risk, add = (id, ns, own, busy = null) => out.push({ id, who: w, notes: ns, own: own + (busy ? manners : 0), busy }), cut = a => notes.filter(n => n.t < a), trim = a => cut(a).map(n => n.t + n.d > a ? { ...n, d: a - n.t } : n);
  // The longest accent in the tune, off the first beat, is something to meet.
  const peak = ctx.line.filter(n => n.t >= ctx.bars[0].at && !n.under && (n.t - ctx.bars[0].at) % (T * 4) !== 0 && n.d >= T * .9).sort((a, b) => b.d * b.a - a.d * a.a)[0], keen = ctx.sec.role === 'return' ? .12 : ctx.sec.role === 'state' ? .3 : .6;
  if (peak && w === 'drums' && V > .1) { const t = peak.t, ns = notes.filter(n => !(n.t === t && 'KHROC'.includes(n.lane))); ns.push({ t, lane: 'K', v: .88, d: T }, { t, lane: ctx.e > .7 ? 'C' : 'O', v: ctx.e > .7 ? .58 : .6, d: ctx.e > .7 ? T * 3 : T * .5 }); out.push({ id: 'meet the tune', who: w, notes: ns.sort((a, b) => a.t - b.t), own: keen, lands: t }); }
  if (peak && (w === 'gtr' || w === 'bass' || w === 'keys') && V > .1 && !['pad', 'riff', 'chug', 'arp', 'triplets'].includes(style[w].type) && part.cell !== 'walk') { const near = notes.filter(n => Math.abs(n.t - peak.t) < T * .8 && n.art !== 'dead' && n.art !== 'ghost').sort((a, b) => Math.abs(a.t - peak.t) - Math.abs(b.t - peak.t))[0], C1 = near && ctx.at(near.t), C2 = near && ctx.at(peak.t); if (near && C1.c === C2.c) { const g = notes.filter(n => Math.abs(n.t - near.t) < 20), a = Math.min(near.t, peak.t), z = Math.max(near.t, peak.t); out.push({ id: 'meet the tune', who: w, notes: [...notes.filter(n => !g.includes(n) && !(n.t > a - 20 && n.t < z + 20)), ...g.map(n => ({ ...n, t: peak.t + (n.t - near.t), hit: peak.t, v: Math.max(.82, n.v), d: Math.min(Math.max(n.d, T * .5), C2.end - peak.t) }))].sort((p, q) => p.t - q.t), own: keen + .05, lands: peak.t }); } }
  if (w === 'drums') {
    const bank = drummers?.fills[style.drums.bucket];
    for (const s of ctx.last ? [2, 4] : ctx.u % 2 ? [1, 2] : [1]) { const f = P.fill(ctx, r, Math.min(s, b.m.comp ? b.m.beats : 4), bank); add(f.name + ' ' + s, [...notes.filter(n => n.t < f.from || n.lane === 'P'), ...f.notes], .35 - want - (ctx.last ? .75 : 0) + (s === 4 ? .2 : 0), [{ a: f.from, b: end }]); }
    if (V > .2 && !part.human) {
      if (!notes.some(n => n.t === end - un && n.lane === 'K')) add('kick pickup', [...notes, { t: end - un, lane: 'K', v: .66, d: T }], .28 - want * .7);
      if (notes.some(n => n.lane === 'H')) add('lift the hat', notes.map(n => n.lane === 'H' && n.t === end - (g === 4 ? T / 2 : un) ? { ...n, lane: 'O', v: .6, d: un } : n), .3 - want * .7);
    }
  } else if (w === 'bass') {
    if (part.cell === 'riff' || String(part.cell).includes('N')) return out;
    const nx = ctx.sec.end > end || ctx.next(end - 1) ? ctx.at(end) : null;
    if (nx && !nx.c.nc) {
      const goal = low(nx.c), from = cut(end - T).at(-1)?.m ?? 40, [lo, hi] = style.bass.range, k = g === 3 || r.chance(.5) ? 2 : 3; let m = null;
      for (let x = lo; x <= hi; x++) if (mod(x) === goal && (m == null || Math.abs(x - from) < Math.abs(m - from))) m = x;
      const inScale = ctx.stay ? new Set(scaleFor(ctx.at(end - 1).c, ctx.key).map(s => s.pc)) : null;
      for (const dir of [-1, 1]) { const run = []; let x = m, t = end; for (let i = 0; i < k; i++) { if (inScale) { do x += dir; while (!inScale.has(mod(x)) && x > lo - 3 && x < hi + 3); } else x += dir * (i === 0 ? 1 : r.chance(.6) ? 2 : 1); t -= g === 3 ? (i === 0 ? un : un * 2) : un * (k === 3 ? 1 : 2); if (x < lo || x > hi) break; run.unshift({ t, d: un * .9, m: x, v: .72 + .05 * (k - i), tok: 'a', art: null }); } const late = run.length && ctx.at(end - 1); if (late && late.t0 > run[0].t) continue; if (late && late.t0 === run[0].t && !late.c.nc) { let q = null; for (let y = lo; y <= hi; y++) if (mod(y) === low(late.c) && (q == null || Math.abs(y - run[0].m) < Math.abs(q - run[0].m))) q = y; if (q === run[1]?.m) continue; run[0].m = q; run[0].first = true; } if (run.length === k) add(dir < 0 ? 'pickup from below' : 'pickup from above', [...trim(run[0].t), ...run], .32 - want, [{ a: run[0].t, b: end }]); }
    }
    if (V > .2 && part.cell !== 'walk' && part.cell !== 'two') add('leave more air', notes.filter(n => n.art !== 'ghost' && (n.v > .74 || n.first)).map((n, i, a) => ({ ...n, d: Math.min((a[i + 1]?.t ?? end) - n.t, T * 2) * .92 })), .45 - (ctx.you ? .1 : 0) - C.space * .15);
  } else {
    if (style[w].type === 'riff' || style[w].type === 'pad') return out;
    if (ctx.line.length) { const free = besideTune(notes, ctx.line); if (free.length < notes.length) add('leave it to the tune', free, .2); }
    const L = end - T; add('clear the last beat', trim(L), .30 - C.space * .12);
    if (V > .15) { const thin = notes.filter(n => n.tok !== 's' && n.tok !== 'm' || n.hit % (T * 2) < T); add('thin', thin, thin.length ? .42 - C.space * .2 : 1.2 - C.space * .5); add('shorten the chords', notes.map(n => n.d > T * .6 && n.tok !== 'x' ? { ...n, d: n.d * .5 } : n), .4); }
    if (w === 'keys' && style.keys.type === 'comp' && !ctx.line.length && V > .25) {
      const c = ctx.at(L).c, top = notes.filter(n => n.hand === 'R').at(-1);
      if (top && !c.nc) { const pc = c.tones.map(t => t.pc), up = []; for (let m = top.m + 1; m < top.m + 9 && up.length < 2; m++) if (pc.includes(mod(m))) up.push(m); if (up.length === 2) add('small answer', [...trim(L), { t: L, d: un, m: up[0], v: .5, tok: 'x', hand: 'R' }, { t: L + un * (g - 1), d: un * 1.4, m: up[1], v: .56, tok: 'x', hand: 'R' }], .4 - want, [{ a: L, b: end }]); }
    }
  }
  return out;
}
/** Another way of playing it that this player knows. Free players change often; the rest keep the figure and turn it round at the end of a phrase. */
function others(w, part, ctx, { style, C, make, chart, drummers, line, hs, r, last }) {
  const S = style[w]; if (w === 'drums' || w === 'lead' || !S?.cells || C.variation < .15 || ['riff', 'chug', 'pad', 'arp', 'line', 'triplets', 'group'].includes(S.type) || part.cell === 'walk' || part.cell === 'two' || !S.free && !(ctx.u % 2)) return [];
  const L = partsFor(w, style, ctx.e, chart, drummers).filter(x => x.id !== part.id && x.cell !== 'walk' && x.cell !== 'two'); if (!L.length) return [];
  return L.map(x => { let ns = make(w, x, ctx); if (w === hs?.by && line.length) ns = besideTune(ns, line); return { id: x.id, cell: x.id, who: w, notes: ns, own: (S.free ? (x.id === last ? .75 : .02) : .62 - C.variation * .5) + r() * .5 - (x.w || 1) * .06 }; });
}
/** One pair of hands cannot play the tune and the part under it. */
function besideTune(ns, line) { const on = []; for (const n of line) { const l = on.at(-1); if (l && n.t - l[1] < T * 1.5) l[1] = Math.max(l[1], n.t + n.d); else on.push([n.t - T * .25, n.t + n.d]); } return ns.filter(n => !on.some(([a, z]) => n.t >= a && n.t < z + T * .2)).map(n => { const w = on.find(([a]) => n.t < a && n.t + n.d > a); return w ? { ...n, d: w[0] - n.t } : n; }); }
function stops(w, part, ctx, make) {
  if (w === 'drums') return ctx.bars.flatMap(b => [{ t: b.at, lane: 'K', v: .92, d: T }, { t: b.at, lane: 'S', v: .8, d: T }, { t: b.at, lane: 'C', v: .5, d: T * 2 }, ...b.m.pulses.filter((_, i) => i % 2).map(p => ({ t: b.at + p, lane: 'P', v: .4, d: T }))]);
  const all = make(w, part, ctx), out = [], type = ctx.style[w]?.type; let hit = null; // a stop is everyone's: whoever plays chords says the whole chord, whatever their usual pattern
  for (const b of ctx.bars) { let f = all.filter(n => n.t >= b.at && n.t < b.at + T * .9); if (w !== 'bass' && ['comp', 'chords'].includes(type) && !f.some(n => n.t === b.at && n.m != null && n.art !== 'dead')) f = (hit ||= make(w, { ...part, cell: 'S' + '.'.repeat(ctx.style.grid * 4 - 1), push: false }, ctx)).filter(n => n.t === b.at); if (!f.length) continue; const t0 = Math.min(...f.map(n => n.t)); f.filter(n => n.t === t0).forEach(n => out.push({ ...n, t: b.at, d: T * .55, v: Math.max(n.v, .85), art: n.art === 'palm' ? null : n.art, hit: b.at })); }
  return out;
}
function finale(sec, on, tl, style, tracks, shape) {
  const b = tl.bars.at(-1), c = b.chords[0].c, L = b.len * 1.5;
  if (on.includes('drums')) tracks.drums.push({ t: b.at, lane: 'K', v: .95, d: T * 4, sec: sec.i }, { t: b.at, lane: 'C', v: .85, d: T * 8, sec: sec.i });
  if (c.nc) return; let m = style.bass.range[0]; while (mod(m) !== low(c)) m++;
  if (on.includes('bass')) tracks.bass.push({ t: b.at, d: L, m, v: .86, tok: 'R', first: true, sec: sec.i });
  for (const w of ['gtr', 'gtr2', 'keys', 'keys2']) {
    if (!on.includes(w) || !style[w]) continue; const spec = style[w].grip ? style[w] : { ...style[w], grip: style.heavy || ['chug', 'riff'].includes(style[w].type) ? 'power' : 'stab' }, G = shape(w, spec, sec).get(b.at); if (!G) continue;
    G.notes.forEach((n, j) => tracks[w].push({ t: b.at, d: L, m: n.m, s: n.s, f: n.f, deg: n.deg, v: .74 - j * .02, off: j * 11, hit: b.at, tok: 'X', sec: sec.i, hand: 'R' }));
    (G.left || []).forEach(n => tracks[w].push({ t: b.at, d: L, m: n.m, deg: n.deg, v: .6, off: 0, hit: b.at, hand: 'L', sec: sec.i }));
  }
}
/** A string can hold one note, and a hand needs time to travel. */
export function oneHand(ns) {
  const open = new Map(); for (const n of ns) { const p = open.get(n.s); if (p && p.t + p.d > n.t) p.d = Math.max(20, n.t - p.t); open.set(n.s, n); }
  const g = []; for (const n of ns) { const l = g.at(-1); if (l && Math.abs(l.t - n.t) < 20) l.n.push(n); else g.push({ t: n.t, n: [n] }); }
  for (let i = 1; i < g.length; i++) {
    const a = g[i - 1].n.filter(n => n.f > 0), b = g[i].n.filter(n => n.f > 0); if (!a.length || !b.length) continue;
    if (Math.abs(Math.min(...a.map(n => n.f)) - Math.min(...b.map(n => n.f))) >= 3) for (const n of a) { const lim = g[i].t - n.t - 34; if (n.d > lim) n.d = Math.max(60, lim); }
  }
}
for (const k in FAMILY) FAMILY[k].id = k;
export { FAMILY };
