// A performance that was recorded player by player (bake.mjs), answering to the same calls as the band itself. It is how the room works on a phone, where there is no band.
// What it can do honestly: who plays, how loud, where they stand, which section comes next, how long each one is and whether the soloist is in. It can't play anything that wasn't played.
const LEAD = .045, TAIL = .5, KINDS = { state: .52, open: .42, open2: .6, lift: .72, break: .26, stop: .55, return: .84, peak: .92 };
export class Take extends EventTarget {
  constructor(base) { super(); Object.assign(this, { base, kind: 'take', playing: false, runs: [], strips: {}, order: 'song', cards: [], buffers: {}, solo: 'trade', room: .6, loading: 0 }); }
  emit(k, d) { this.dispatchEvent(new CustomEvent(k, { detail: d })); }
  async open() {
    this.song = await (await fetch(this.base + 'take.json')).json(); const S = this.song; this.players = Object.keys(S.players); S.sections.forEach((s, i) => { s.at = S.bars[s.from].at; s.end = S.bars[s.from + s.n]?.at ?? S.len; s.i = i; });
    this.loop = Math.max(...S.bars.map(b => b.ci)) + 1; this.cards = S.sections.map((s, i) => ({ id: 'c' + i, kind: s.role, name: NAMES[s.role] || s.label, bars: s.n, e: KINDS[s.role] ?? s.e, out: [] })); return this;
  }
  async wake() {
    if (this.ctx) return this.ctx.resume(); const c = this.ctx = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); await c.resume(); const m = this.master = c.createDynamicsCompressor(); m.threshold.value = -9; m.knee.value = 8; m.ratio.value = 6; m.attack.value = .004; m.release.value = .16; this.out = c.createGain(); m.connect(this.out).connect(c.destination);
    for (const w of this.players) { const g = c.createGain(), p = c.createStereoPanner(), z = c.createGain(); g.connect(p).connect(z).connect(m); this.strips[w] = { g, p, z, db: 0, pan: 0, off: false }; }
    let n = 0; await Promise.all(this.players.map(async w => { const b = await (await fetch(this.base + this.song.players[w].file)).arrayBuffer(); this.buffers[w] = await c.decodeAudioData(b); this.loading = ++n / this.players.length; this.emit('loading', this.loading); })); for (const w of this.players) this.put(w, this.asked?.[w] || {});
  }
  /** Where somebody stands: { db, pan, off }. Heard at once. */
  put(w, o) { (this.asked ||= {})[w] = { ...this.asked?.[w], ...o }; const s = this.strips[w]; if (!s) return; Object.assign(s, o); const t = this.ctx.currentTime; s.g.gain.setTargetAtTime(s.off ? 0 : 10 ** (s.db / 20), t, s.off ? .05 : .018); s.p.pan.setTargetAtTime(Math.max(-1, Math.min(1, s.pan)), t, .018); }
  keep() { /* the band writes it into the song when your hand lets go. Here there is nothing to write */ }
  setSolo(how) { this.solo = how; this.gate(); } setRoom(x) { this.room = x; }
  /** The part of the recording that a card stands for. A kind nobody recorded is played by the one nearest to it in strength. */
  source(card) { const S = this.song.sections; return S.find(s => s.role === card.kind) || [...S].sort((a, b) => Math.abs((KINDS[a.role] ?? .5) - (KINDS[card.kind] ?? .5)) - Math.abs((KINDS[b.role] ?? .5) - (KINDS[card.kind] ?? .5)))[0]; }
  arrange(cards) { const cur = this.current()?.card; this.cards = cards; if (cur) for (const r of this.runs) { const c = cards.find(x => x.id === r.card.id); if (c) r.card = c; } this.gate(); this.emit('cards'); }

  // ---- Playing ----
  async play(from = 0) { await this.wake(); this.stop(true); this.playing = true; this.line(this.cards[from] || this.cards[0], 0, this.ctx.currentTime + .12); this.tick = setInterval(() => this.pump(), 60); this.emit('state'); }
  stop(quiet) { clearInterval(this.tick); const t = this.ctx?.currentTime || 0; for (const r of this.runs) this.cut(r, t, .06); this.runs = []; this.playing = false; this.next = null; if (!quiet) this.emit('state'); }
  /** Line up one round of a card from bar `bar`, to start at time `at`. */
  line(card, bar, at) {
    const S = this.song, src = this.source(card), B = S.bars, b0 = B[src.from + bar % src.n], n = Math.min(src.n - bar % src.n, card.bars - bar), last = B[src.from + bar % src.n + n], from = b0.at, len = (last?.at ?? S.len) - from, r = { card, bar, n, at, from, len, src, end: at + len, nodes: {} };
    for (const w of this.players) { const s = this.ctx.createBufferSource(), g = this.ctx.createGain(); s.buffer = this.buffers[w]; s.connect(g).connect(this.strips[w].g); const lead = Math.min(LEAD, from); g.gain.setValueAtTime(0, Math.max(0, at - lead)); g.gain.linearRampToValueAtTime(1, at - lead + .012); g.gain.setValueAtTime(1, r.end - .012); g.gain.setTargetAtTime(0, r.end - .012, .07); s.start(Math.max(this.ctx.currentTime, at - lead), from - lead, len + lead + TAIL); r.nodes[w] = { s, g }; }
    this.runs.push(r); this.gate(r); return r;
  }
  cut(r, t, over = .07) { for (const { s, g } of Object.values(r.nodes)) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, over / 2); try { s.stop(t + over * 5); } catch { /* it had stopped */ } } }
  /** Who is heard in each round: whoever sits this section out doesn't, and a soloist who trades leaves you every other four bars. A second layer leaves when you turn a section down. */
  gate(only = null) {
    for (const r of only ? [only] : this.runs) for (const w of this.players) { const z = r.nodes[w]?.g; if (!z) continue; void z; } const c = this.current(); if (!c) return; const t = this.ctx.currentTime; for (const w of this.players) this.strips[w].z.gain.setTargetAtTime(this.heard(w, c.card, c.barInCard), t, .03);
  }
  heard(w, card, bar) { if (card.out.includes(w)) return 0; if (w === 'lead') { if (this.solo === 'off') return 0; if (this.solo === 'trade' && Math.floor(bar / 4) % 2) return 0; } const d = card.e - (KINDS[this.source(card).role] ?? .5); if (d < -.14 && ['gtr2', 'keys2'].includes(w)) return 0; return Math.max(.4, 1 + d * .9); }
  pump() {
    const t = this.ctx.currentTime; this.runs = this.runs.filter(r => r.end > t - 1.5); const L = this.runs.at(-1); if (!L) return; if (L.end - t < .7) { const done = L.bar + L.n >= L.card.bars, i = this.cards.findIndex(c => c.id === L.card.id); if (!done) this.line(L.card, L.bar + L.n, L.end); else if (this.next) { const c = this.next; this.next = null; this.line(c, 0, L.end); } else this.line(this.order === 'stay' ? L.card : this.cards[(i + 1) % this.cards.length] || this.cards[0], 0, L.end); }
    const c = this.current(); if (c && (c.barInCard !== this.lastBar || c.card !== this.lastCard)) { this.lastBar = c.barInCard; this.lastCard = c.card; this.gate(); }
  }
  /** Nod at a section: it starts at the next bar line, on the same bar of the chords. */
  cue(id) {
    const card = this.cards.find(c => c.id === id); if (!card) return null; if (!this.playing) { this.play(this.cards.indexOf(card)); return { at: this.ctx?.currentTime || 0 }; } const c = this.current(); if (!c) return null; const t = this.ctx.currentTime, B = this.song.bars, here = c.run, k = B.findIndex(b => b.at > c.take + .16), to = B[k]?.at ?? here.from + here.len, at = Math.min(here.end, here.at + (to - here.from)); void t;
    for (const r of this.runs) if (r.at >= at - .01) { this.cut(r, t, .01); r.dead = true; } this.runs = this.runs.filter(r => !r.dead); if (at < here.end - .02) { for (const { g } of Object.values(here.nodes)) { g.gain.cancelScheduledValues(at - .02); g.gain.setValueAtTime(1, at - .02); g.gain.setTargetAtTime(0, at - .01, .06); } here.end = at; here.len = at - here.at; }
    const ci = (B[k]?.ci ?? 0) % this.loop, bar = at >= here.end - .001 && to >= here.from + here.len + .05 ? 0 : ci; const r = this.line(card, Math.min(bar, card.bars - 1), at); this.cued = { id, at }; return { at: r.at };
  }
  finish() { const c = this.current(); if (!c) return null; const at = c.run.end; this.next = null; clearInterval(this.tick); const wait = Math.max(0, at - this.ctx.currentTime); for (const r of this.runs) if (r !== c.run) this.cut(r, this.ctx.currentTime, .01); this.runs = [c.run]; clearTimeout(this.bye); this.bye = setTimeout(() => this.stop(), wait * 1000 + 400); return { at }; }

  // ---- Where the music is ----
  time() { const c = this.ctx; if (!c) return 0; const o = c.getOutputTimestamp?.(); return o?.contextTime > 0 && performance.now() - o.performanceTime < 200 ? Math.min(c.currentTime, o.contextTime + (performance.now() - o.performanceTime) / 1000) : c.currentTime - (c.outputLatency || c.baseLatency || 0); }
  current(t = this.time()) {
    if (!this.playing) return null; const r = [...this.runs].reverse().find(r => t >= r.at - .001) || this.runs[0]; if (!r) return null; const take = r.from + Math.max(0, Math.min(t - r.at, r.len - .001)), B = this.song.bars; let k = r.src.from; while (k + 1 < B.length && B[k + 1].at <= take + 1e-4) k++; const b = B[k], z = B[k + 1]?.at ?? this.song.len, frac = (take - b.at) / (z - b.at), ci = b.chords.findLastIndex(c => take - b.at >= c.t - .001), nx = b.chords[ci + 1] || B[(k + 1 - r.src.from) % r.src.n + r.src.from].chords[0], bar = r.bar + (k - r.src.from - (r.bar % r.src.n));
    return { run: r, card: r.card, take, barInCard: bar, bars: r.card.bars, frac, beat: Math.floor(frac * b.beats), beats: b.beats, ci: b.ci, chord: b.chords[Math.max(0, ci)].sym, next: nx.sym, counting: t < r.at, into: (bar + frac) / r.card.bars, bar: b };
  }
  /** Everything struck since the last time this was asked, with where everybody stands counted in. */
  strikes() {
    const c = this.current(); if (!c) { this.told = null; return []; } const N = this.song.notes, out = [], a = this.told?.run === c.run ? this.told.take : c.take - .02; this.told = { run: c.run, take: c.take }; let i = lower(N, a); for (; i < N.length && N[i][1] <= c.take; i++) { const [w, t, d, m, v, art, hand] = N[i], s = this.strips[w], h = this.heard(w, c.card, c.barInCard); if (!s || s.off || !h) continue; out.push({ w, m, v: Math.min(1.3, v * h * 10 ** (s.db / 40)), d, art: art || null, t: t - c.take, pan: s.pan, ...hand }); } return out;
  }
  can(what) { return ['mix', 'cue', 'solo', 'order'].includes(what); }
}
const lower = (N, t) => { let a = 0, z = N.length; while (a < z) { const k = (a + z) >> 1; if (N[k][1] <= t) a = k + 1; else z = k; } return a; };
export const NAMES = { state: 'Groove', open: 'Light', open2: 'Building', lift: 'Lift', break: 'Breakdown', stop: 'Stops', return: 'Full groove', peak: 'Everything' }, STRENGTH = KINDS;
