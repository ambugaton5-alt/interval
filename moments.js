/* Interval · band moments v1 (3 Dec 2026). Not built: edit it in place.
   Owner: "making the band more intelligent and musically creative within reasonable bounds: unexpected genre specific
   band moments in jam and call and response - breakdowns, etc. Partner should react and play accordingly."

   What a band may do of its own accord, and Jam's director. Loaded with the fourth-bar turns the first time the band is
   asked to play (ensureTurns in dev/src/page/blocks/09-iv-band.js), so a first visit does not carry it; if it cannot
   be fetched the band plays as written. The arranger plays a moment from a director's bar plan
   (`moment: { kind, v, i }`, momentBar in 09); Call and answer's director (partner.js, SPECIALS and FIGURES) asks for
   the same kinds, so keep the two in step. Tests: dev/tests/band_moments.js.txt, partner_moments.js.txt.

   The table
     pat    figures the arranger plays, by kind, then by band or family ('*' for any): a list of variants, each a
            phrase of one or more bars. A bar is { d: drum lanes, g: guitar strokes for a power or chug part (A a
            ringing accent, P a palm mute, or 'K': on the figure's kick, where a kick after a gap rings and the rest
            are muted), gs: strokes for a strummed part, b: the bass (roles as in a style's bass line, or 'K') }.
            Sixteen steps, 4/4 only: a band in another metre or on a triplet grid is never offered a figure.
     who    how likely each kind is for a family, then for a band (a band's row is laid over its family's; 0 removes)
     hits   where a family's stop-time hits fall, in beats from the bar's start
     lim    the tempos a figure makes sense at: [slowest, fastest] in beats a minute
     rate   how often a unit has a moment, when it may
     riffs, riffRate   heavy guitar parts that move (riffs v1; described where they are defined, below)
   Kinds: mosh (a metal or hardcore breakdown), halftime, double (double time), blast, gallop, riser (dance music's
   snare build), and those needing no figure: up (one unit a level higher), down (the band thins out), alone (one
   player, then everyone crashes in), stop (stop-time), break (a solo break), drums (the drums alone).
   Every number here was chosen from how these styles are played, unheard. */
(() => {
  const pat = {
    halftime: {
      rock: [
        [{d: {K: 'x.........x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.'}, g: 'A.......A.A.....', gs: 'D.......D.U.....', b: 'R.........R.....'}, {d: {K: 'x.......x.x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.', O: '..............x.'}, g: 'A.......A.A.....', gs: 'D.......D.U...U.', b: 'R.......R.R.....'}],
        [{d: {K: 'x.....x...x.....', S: '........X.......', R: 'x...x...x...x...'}, g: 'A.....A...A.....', gs: 'D.....D...D.U...', b: 'K'}],
      ],
      metal: [
        [{d: {K: 'x..x......x.x...', S: '........X.......', C: 'x...x...x...x...'}, g: 'K', b: 'K'}, {d: {K: 'x..x....x.x.x...', S: '........X.......', C: 'x...x...x...x...'}, g: 'K', b: 'K'}],
        [{d: {K: 'x.x.......x.x...', S: '........X.......', R: 'x...x...x...x...'}, g: 'A.P.....A.P.P...', b: 'K'}],
      ],
      '*': [
        [{d: {K: 'x.........x.....', S: '........X.......', H: 'x.x.x.x.x.x.x.x.'}}],
      ],
    },
    mosh: {
      metal: [
        [{d: {K: 'x.x..x.x..x.x...', S: '........X.......', C: 'X...x...x...x...'}, g: 'K', b: 'K'}, {d: {K: 'x.x..x.x..xxx.xx', S: '........X.......', C: 'x...x...x...x...'}, g: 'K', b: 'K'}],
        [{d: {K: 'xx..xx....xx.x..', S: '........X.......', C: 'X...x...x...x...'}, g: 'K', b: 'K'}, {d: {K: 'xx..xx..x.xx.xxx', S: '........X.......', C: 'x...x...x...x...'}, g: 'K', b: 'K'}],
        [{d: {K: 'x..x..x...x..x..', S: '........X.......', O: 'x...x...x...x...'}, g: 'K', b: 'K'}, {d: {K: 'x..x..x.x.x..xxx', S: '........X.......', O: 'x...x...x...x...'}, g: 'K', b: 'K'}],
      ],
      djent: [
        [{d: {K: 'x..x.xx...x.xx.x', S: '........X.......', C: 'X...x...x...x...'}, g: 'K', b: 'K'}, {d: {K: 'xx.x..x.x..x.xxx', S: '........X.......', C: 'x...x...x...x...'}, g: 'K', b: 'K'}],
        [{d: {K: 'x.xx...x.xx...x.', S: '........X.......', C: 'X...x...x...x...'}, g: 'K', b: 'K'}, {d: {K: 'x.xx...x.xx.xx.x', S: '........X.......', C: 'x...x...x...x...'}, g: 'K', b: 'K'}],
      ],
      hardcore: [
        [{d: {K: 'x.x...x.x.....x.', S: '........X.......', C: 'X...x...x...x...'}, g: 'K', b: 'K'}, {d: {K: 'x.x...x.x...x.xx', S: '........X.......', C: 'x...x...x...x...'}, g: 'K', b: 'K'}],
      ],
    },
    double: {
      rock: [
        [{d: {K: 'x...x...x...x...', S: '..X...X...X...X.', H: 'x.x.x.x.x.x.x.x.'}, g: 'A.A.A.A.A.A.A.A.', gs: 'D.D.D.D.D.D.D.D.', b: 'R.R.R.R.R.R.R.R.'}],
      ],
    },
    blast: {
      metal: [
        [{d: {K: 'x.x.x.x.x.x.x.x.', S: '.x.x.x.x.x.x.x.x', R: 'x.x.x.x.x.x.x.x.'}, g: 'APPPAPPPAPPPAPPP', gs: 'DUDUDUDUDUDUDUDU', b: 'R.R.R.R.R.R.R.R.'}],
        [{d: {K: 'xxxxxxxxxxxxxxxx', S: 'x.x.x.x.x.x.x.x.', C: 'x...x...x...x...'}, g: 'APPPAPPPAPPPAPPP', gs: 'DUDUDUDUDUDUDUDU', b: 'R.R.R.R.R.R.R.R.'}],
      ],
    },
    gallop: {
      '*': [
        [{d: {K: 'x.xxx.xxx.xxx.xx', S: '....X.......X...', R: 'x.x.x.x.x.x.x.x.'}, g: 'A.PPA.PPA.PPA.PP', gs: 'D.DUD.DUD.DUD.DU', b: 'R.RRR.RRR.RRR.RR'}],
      ],
    },
    riser: {
      '*': [
        [{d: {S: 'x...x...x...x...', H: 'x.x.x.x.x.x.x.x.'}}, {d: {S: 'x.x.x.x.xxxxxxxx'}}],
      ],
    },
  };
  const who = {
    rock: {up: 1, alone: 1, halftime: 1.2, stop: 0.8, break: 0.8, double: 0.6},
    metal: {mosh: 1.6, halftime: 0.8, alone: 1.2, stop: 0.8, break: 0.5, gallop: 0.7},
    shuffle: {stop: 1.4, break: 1.2, up: 1, down: 0.6},
    jazz: {stop: 0.9, break: 1.4, down: 0.6, up: 0.8},
    funk: {drums: 1.4, stop: 1, up: 0.8, down: 0.5, break: 0.6},
    latin: {stop: 1.2, break: 1, up: 0.8},
    reggae: {down: 1.5, stop: 0.4},
    country: {stop: 1.2, break: 1, up: 0.8, halftime: 0.5},
    electronic: {down: 1.2, riser: 1.6, drums: 0.6, up: 0.6},
    hiphop: {down: 0.8, drums: 1, break: 0.6},
    soft: {down: 1, up: 0.8},
    // a band's own habits, over its family's
    thrash: {blast: 0.7, gallop: 0.8, halftime: 1.2},
    death: {blast: 0.8, gallop: 0, mosh: 1.6, halftime: 1.2},
    blackmetal: {blast: 0.8, gallop: 0, mosh: 0.5, halftime: 1.2},
    doom: {mosh: 0, halftime: 0, gallop: 0, up: 1, break: 0.8},
    djent: {mosh: 1.8, gallop: 0, halftime: 0.6, stop: 1},
    powermetal: {gallop: 1.4, blast: 0.5},
    nwobhm: {gallop: 1.5, double: 0},
    stoner: {alone: 1.3, double: 0},
    hardcore: {mosh: 1.6, double: 0, halftime: 1},
    punk: {halftime: 1.4, double: 0, stop: 1},
    prog: {halftime: 1, double: 0.4},
    prog70s: {double: 0, down: 0.8},
    motown: {double: 0, halftime: 0, down: 0.8},
    citypop: {double: 0, halftime: 0.5, down: 0.8},
    ska: {double: 0, halftime: 1.2},
    bluegrass: {halftime: 0, double: 0, drums: 0, stop: 1.0, break: 1.0, up: 0.8, down: 0.7},
  };
  // riffs v1 (Phase 3 step 3): heavy guitar parts that move, by band (the arranger's guitarBar in blocks/09). `g`: a
  // phrase of bars with its own rhythm, sixteen steps: P a palm-muted root, A the root ringing, 2 to 7 that step of
  // the song's mode above the chord's root (a power chord when its fifth is in the mode, else the note). `c`: for a
  // band whose chugs follow the kick, only the steps its accents take in turn, bar by bar (1 the root). A section
  // is played as a riff about `riffRate` of the time, at middle and high energy. Every bar starts on its chord's root:
  // the harmony stays plain to whoever is playing over it. Chosen from how these styles are played; unheard.
  const riffs = {
    thrash: [{ g: ['A.P.P.3.P.P.4.P.', 'A.P.P.3.P.P.5.4.'] }, { g: ['A.PPA.PP3.PP4.PP', 'A.PPA.PP3.4.5.4.'] }, { g: ['A.P.2.P.A.P.3.P.', 'A.P.2.P.4.3.2.P.'] }],
    death: [{ g: ['APPP2PPPAPPP3PPP', 'APPP2PPP4P3P2PPP'] }, { g: ['A.P.2.P.A.P.3.2.', 'A.P.2.P.5.P.3.2.'] }],
    nwobhm: [{ g: ['A.PPA.PP3.PP4.PP', 'A.PP5.PP4.PP3.PP'] }, { g: ['A.PPP.PP3.PP4.PP', 'A.PP5.PP4.PP3.PP'] }],
    powermetal: [{ g: ['A.PPA.PP3.PP4.PP', 'A.PP5.PP4.PP3.PP'] }],
    doom: [{ g: ['A.......3.......', 'A.......4...3...'] }, { g: ['A...........3...', 'A.......2.......'] }],
    hardcore: [{ g: ['A.A.3.A.A.4.A.3.', 'A.A.3.A.5.4.3.A.'] }],
    metal: [{ c: [[1, 3], [1, 4, 3]] }, { c: [[1, 1, 3], [1, 4, 2]] }],
    djent: [{ c: [[1, 1, 2], [1, 3, 2]] }, { c: [[1, 2], [1, 7, 1, 3]] }],
    stoner: [{ c: [[1, 3], [1, 4, 3]] }, { c: [[1, 7], [1, 3, 4]] }],
  };
  /** A figure's guitar rhythm for a power, chug or strummed part. 'K': on the figure's kick, where the first kick and
   *  any kick after a gap of three steps ring (A) and the rest are palm mutes (P). A strummed part plays the figure's
   *  own strum (gs) or the same rhythm as down strokes and muted ones. */
  const strokes = (M, kick, part) => {
    let m = M.g === 'K' ? Array.from(kick, (c, i) => (c === '.' ? '.' : i === 0 || /^\.{3}/.test(kick.slice(Math.max(0, i - 3), i).padStart(3, 'x')) ? 'A' : 'P')).join('') : M.g;
    if (part === 'strum') m = M.g !== 'K' && M.gs ? M.gs : m.replace(/A/g, 'D').replace(/P/g, 'm');
    return m;
  };
  /** riffs v1: the riff for one bar of one guitar, or null. `pat` is the bar's own rhythm when the figure has one;
   *  grip(c, chord, frets) is asked for every stroke that is not a palm mute (c its pattern character, frets the root
   *  power chord's grip) and answers the grip to play instead, or null for the root as written. One figure for a whole
   *  section (a riff is something a band repeats), by the song's seed. The note is that step of the mode above the
   *  chord's root, on the root's string, or one string up when that is past the twelfth fret; a power chord when its
   *  fifth is in the mode too, the single note when it is not. A chord whose root is outside the mode keeps its root. */
  function riffAt(mods, song, bar, steps) {
    const list = riffs[song.style]; if (!list || !list.length) return null;
    const { mulberry32 } = mods.arranger, { MODES, mod12 } = mods.theory, lock = (mods.styles.STYLES[song.style].gtr || {}).lock === 'kick';
    const r = mulberry32((((song.seed >>> 0) || 1) ^ Math.imul(bar.si + 1, 0x2545f491)) >>> 0);
    if (r() >= table.riffRate) return null;
    const fig = list[Math.floor(r() * list.length)];
    if (!fig.c && !(fig.g && steps === 16 && !lock)) return null;
    const mSteps = (MODES[song.key.mode] || MODES.major).steps, row = fig.c ? fig.c[bar.bi % fig.c.length] : null; let n = 0;
    return { pat: fig.c ? null : fig.g[bar.bi % fig.g.length],
      grip(c, chord, frets) {
        const deg = c >= '2' && c <= '7' ? +c : row ? row[n % row.length] : 1; n++;
        const rRel = mod12(chord.bass != null ? chord.bass : chord.root), i = mSteps.indexOf(rRel);
        const off = deg > 1 && i >= 0 ? mod12(mSteps[(i + deg - 1) % 7] - rRel) : 0;
        if (!off) return null;
        const s0 = frets.findIndex((f) => f >= 0); let s = s0, fr = frets[s0] + off;
        if (fr > 12) { s = s0 + 1; fr -= 5; }
        const g = [-1, -1, -1, -1, -1, -1]; g[s] = fr;
        if (mSteps.includes(mod12(rRel + off + 7))) g[s + 1] = fr + 2;
        return g;
      } };
  }
  const table = { v: 1, riffs, riffAt, strokes, riffRate: 0.65, rate: 0.4, pat, who, hits: {rock: [0], shuffle: [0], jazz: [0, 1.5], funk: [0, 0.75], latin: [0, 1.5, 3], reggae: [0], country: [0], metal: [0, 0.5], electronic: [0], hiphop: [0], soft: [0]}, lim: {halftime: [96, 400], mosh: [100, 400], double: [60, 138], blast: [140, 400], gallop: [110, 200]} };

  /** Jam's director: (pass, { only }) → a plan for that pass of the loop or the song, or null (play it as written).
   *  The music is cut into units: a looped section in choruses of eight bars or more, a song in its sections. The first
   *  two choruses of a loop and the whole first pass of a song are always as written. After that a unit has a moment
   *  about `rate` of the time, never two units running, never the same moment twice running, and only one this band
   *  plays at this tempo and metre with the players it has. A pass without a moment gets no plan at all, so it is
   *  arranged exactly as before. What happens is fixed by the song's seed and `nonce` (one per press of Play). */
  function jamDirector(mods, song, nonce = 1) {
    const { songBars, grooveFor, mulberry32, momentBar } = mods.arranger, { METERS, FILL_FAMILY, moments } = mods.styles;
    const fam = FILL_FAMILY[song.style] || 'rock', S = song.sections.length, band = song.band;
    const memo = new Map();
    let only, lastKind = null;
    const grid = grooveFor(song).sub === 4 && (METERS[song.meter || '4/4'] || {}).beats === 4;
    const lead = band.gtr.on ? 'gtr' : band.keys.on ? 'keys' : null;
    const unit = (u) => { const sec = song.sections[only != null ? only : u % S] || {}; const n = sec.bars || 0; return { sec, L: only != null ? (n >= 8 ? n : n * Math.ceil(8 / Math.max(1, n))) : n }; };
    const can = (T, k, L, sec) => {
      const lim = T.lim[k];
      if (lim && (song.tempo < lim[0] || song.tempo > lim[1])) return false;
      if (T.pat[k] && !(grid && !sec.beat && momentBar({ kind: k }, song.style))) return false;
      if (k === 'alone') return !!lead && band.drums.on && L >= 4;
      if (k === 'drums' || k === 'riser') return band.drums.on;
      if (k === 'down') return (band.gtr.on || band.keys.on) && (sec.energy || 3) >= 2;
      if (k === 'up') return (sec.energy || 3) <= 4;
      return true;
    };
    const decide = (u) => {
      if (u < 0) return null;
      if (memo.has(u)) return memo.get(u);
      let out = null;
      const T = moments(), { sec, L } = unit(u);
      if (u >= (only != null ? 2 : S) && L >= 4 && !Object.values(sec.mute || {}).some(Boolean) && sec.fill !== false) {
        const prev = decide(u - 1), prev2 = decide(u - 2);
        const r = mulberry32(((song.seed >>> 0 || 1) ^ Math.imul(u + 1, 0x9e3779b1) ^ Math.imul(nonce | 0, 0x85ebca6b)) >>> 0);
        if (!prev && r() < (T.rate ?? 0.4) * (prev2 ? 0.5 : 1)) {
          const W = Object.entries({ ...(T.who[fam] || {}), ...(T.who[song.style] || {}) }).filter(([k, w]) => w > 0 && k !== lastKind && can(T, k, L, sec));
          let x = r() * W.reduce((a, [, w]) => a + w, 0), kind = null;
          for (const [k, w] of W) { x -= w; if (x <= 0) { kind = k; break; } }
          if (kind) {
            const tail = kind === 'blast' || kind === 'riser' ? 2 : kind === 'double' || kind === 'gallop' ? Math.min(L, 4) : L >= 8 && r() < 0.6 ? 4 : Math.min(L, 8);
            out = { kind, v: Math.floor(r() * 8), from: T.pat[kind] ? L - tail : 0 };
          }
        }
      }
      if (out) lastKind = out.kind;
      memo.set(u, out);
      return out;
    };
    const toEnd = (d) => !!d && d.kind !== 'alone' && d.kind !== 'stop' && d.kind !== 'break';
    const atTop = (d) => !!d && d.from === 0 && d.kind !== 'break' && d.kind !== 'drums';
    const lay = (d, L, b) => {
      const k = d.kind, P = {}, T = moments();
      if (T.pat[k]) {
        if (b >= d.from) {
          P.moment = { kind: k, v: d.v, i: b - d.from };
          if (k === 'double' || k === 'blast') P.de = 1;
          if (k === 'riser') { const n = L - d.from; P.moment.r = [0.45 + (0.55 * (b - d.from)) / n, 0.45 + (0.55 * (b - d.from + 1)) / n]; P.mute = { bass: true }; }
          if (b === d.from && b > 0) P.crash = true;
        } else if (b === d.from - 1) P.fill = { beats: 1, kind: 'normal', pick: d.v };
      } else if (k === 'up') P.de = 1;
      else if (k === 'down') { P.de = fam === 'reggae' ? -1 : -2; P.mute = fam === 'electronic' ? (b < L / 2 ? { drums: true } : {}) : { keys: lead !== 'keys', synth: true, gtr: fam === 'reggae' || lead !== 'gtr' || band.keys.on }; }
      else if (k === 'alone') {
        const others = { bass: true, keys: lead !== 'keys', gtr: lead !== 'gtr', synth: true };
        if (b === 0) P.mute = { ...others, drums: true };
        else if (b === 1) { P.mute = others; P.moment = { kind: 'alone' }; P.fill = { beats: 2, kind: 'build', pick: d.v }; }
        else if (b === 2) P.crash = true;
      } else if (k === 'stop') { const n = L >= 12 ? 4 : 2; if (b < n) P.stop = { hits: (T.hits[fam] || [0]).filter((h) => h < (METERS[song.meter || '4/4'] || {}).beats), crash: b === 0 }; else if (b === n) P.crash = true; }
      else if (k === 'break') { const n = L >= 12 ? 2 : 1; if (b >= L - n) P.tacet = { hit: b === L - n }; }
      else if (k === 'drums') { if (b >= L - 2) P.mute = { bass: true, keys: true, gtr: true, synth: true }; }
      return P;
    };
    const plan = (pass, ctx = {}) => {
      if (!moments() || (song.practice && (song.practice.gaps || song.practice.speed))) return null;
      if (ctx.only !== only) { only = ctx.only; memo.clear(); lastKind = null; }
      const { bars } = songBars(song, only != null ? { only } : {});
      const n = bars.length; let any = false;
      const out = bars.map((bar, i) => {
        const L = unit(only != null ? 0 : pass * S + bar.si).L;
        const u = only != null ? Math.floor((pass * n + i) / L) : pass * S + bar.si, b = only != null ? (pass * n + i) % L : bar.bi;
        if (u < (only != null ? 2 : S)) return null; // the opening is always as written, to its last bar
        const d = decide(u), P = d ? lay(d, L, b) : {};
        // the way in and the way out: a fill into a moment that starts on a unit's first bar, a crash where the band lands
        if (b === L - 1 && !P.tacet && !P.fill && !(P.moment && P.moment.r)) {
          const nx = decide(u + 1);
          if (atTop(nx)) P.fill = { beats: nx.kind === 'down' ? 1 : 2, kind: nx.kind === 'down' ? 'soft' : nx.kind === 'alone' || nx.kind === 'stop' ? 'normal' : 'build', pick: nx.v };
          else if (toEnd(d)) P.fill = { beats: 2, kind: d.kind === 'down' ? 'build' : 'normal', pick: d.v + 3 };
        }
        if (b === 0 && fam !== 'reggae' && fam !== 'hiphop') {
          const pv = decide(u - 1);
          if ((toEnd(pv) || (pv && pv.kind === 'break')) && !(d && (d.kind === 'down' || d.kind === 'alone'))) P.crash = true;
          if (atTop(d) && d.kind !== 'down' && d.kind !== 'alone' && d.kind !== 'stop') P.crash = true;
        }
        for (const k in P) { any = true; return P; }
        return null;
      });
      return any ? { bars: out } : null;
    };
    /** What is happening at a bar of a pass (for the screen): the moment's kind, or null. */
    plan.at = (pass, i, ctx = {}) => { const p = plan(pass, ctx); const { bars } = songBars(song, ctx.only != null ? { only: ctx.only } : {}); if (!p || !bars[i]) return null; const L = unit(ctx.only != null ? 0 : pass * S + bars[i].si).L; const d = decide(ctx.only != null ? Math.floor((pass * bars.length + i) / L) : pass * S + bars[i].si); return d && p.bars[i] ? d.kind : null; };
    return plan;
  }

  // what Jam says, once, when the band does it (Jam's momentCue in blocks/16-module.js): a name and a line, in Tess's plain voice
  const words = {
    mosh: ["Breakdown", "Half the speed, twice the weight. Play less and lean on the kick."],
    halftime: ["Half-time", "Same tempo, the snare lands half as often. Try long notes."],
    blast: ["Blast beat", "The band is flat out for two bars."],
    gallop: ["Gallop", "One long, two short. Ride it."],
    double: ["Double time", "The band’s feet move twice as fast."],
    alone: ["One player alone", "The band crashes back in after two bars."],
    riser: ["A build", "The kick drops out and the snare climbs."],
    up: ["The band lifts", "One time round with more behind it."],
    down: ["The band drops down", "Room to play soft."],
    stop: ["Stop-time", "The band hits and goes quiet. Fill the gaps."],
    break: ["Solo break", "The band stops. It’s all yours; land on the one."],
    drums: ["Just the drums", "Lock in with the groove."],
  };

  // jam light v2 (6 Dec 2026). Owner, in Jam: "I'm finding it hard to tell what's being played." The neck was lit by one
  // strike per chord, at its first beat, of a textbook voicing: not the band's rhythm, nor what its guitar plays. Now the
  // transport hands every list of events it sends the engine to this (t: the transport), and each stroke of the band's
  // guitar (its plucks within 50 ms; a band with no guitar playing: its keys' or synth's notes) goes out as `ivl-notes`
  // (src 'band') when the engine's clock says it is heard; the lit neck lights those pitches among the chord's cards, and
  // the chord chart strums with it. `dur` is the time to the next stroke (a muted stroke is short), so eighth-note strums
  // pulse and a ringing chord glows. The chart's own strike at each chord's first beat is gone (nothing sounded it).
  // Here, not on the page: it is wanted only once the band plays.
  function heard(t, list) {
    let g;
    const go = (d, gen = t.gen, ms = ((d.f - t.nowFrame()) / t.sr) * 1e3) =>
      gen === t.gen && (ms > 8 ? setTimeout(() => go(d, gen), ms) : dispatchEvent(new CustomEvent('ivl-notes', { detail: d })));
    let ev = list.filter((e) => e.inst === 'gtr' && e.k === 'pluck');
    if (!ev.length) ev = list.filter((e) => (e.inst === 'keys' || e.inst === 'synth') && e.k === 'on');
    for (const e of ev) {
      if (!g || e.f - g.f > t.sr / 20) {
        if (g) go(g);
        g = { f: e.f, src: 'band', midis: [], vel: 0, dur: e.mute > 0.2 ? 0.3 : 2 };
        const l = t.lastStroke;
        if (l && l.dur > 1) l.dur = (e.f - l.f) / t.sr;
        t.lastStroke = g;
      }
      g.midis.push(e.n);
      // Keep the chart pulse grouped, but retain the played order and sample
      // of each string for the neck. Queue replacement invalidates both.
      if (e.inst === 'gtr') {
        g.gen = t.gen;
        (g.frames ||= []).push(e.f);
      }
      g.vel = Math.max(g.vel, e.v);
    }
    if (g) go(g);
  }
  (typeof window !== 'undefined' ? window : globalThis).IntervalMoments = { table, jamDirector, words, heard };
})();
