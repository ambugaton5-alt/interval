const needBandV2 = song => !window.IntervalBandV2 && typeof document !== 'undefined' &&
  (prefs.engine !== 'classic' || song?.trackV2Id === 'v2:low-tide' || __mods.transport.liveDuet(song?.[__mods.arranger.rehearsal]?.jam));
async function playLoop(spec) {
  jamNonce = (Date.now() & 0xffffff) | 1;
  startN++;
  const song = withMoments(loopSong(spec), spec);
  wake();
  const token = (playToken = {});
  if (needBandV2(song)) {
    await Promise.race([ensureBandV2().catch(() => null), new Promise((r) => (cancelWait = r))]);
    cancelWait = null;
    if (token !== playToken) return false;
  }
  const band = __mods.transport.playbackBand(song);
  if (!soundsReady(band, song.rigId)) { loading = true; emit(); await Promise.race([ensureSounds(band, 20000, song.rigId), new Promise((r) => (cancelWait = r))]); loading = false; emit(); if (token !== playToken) return false; }
  cur = { song, spec, changes: changesOf(spec.bars), bars: spec.bars };
  return (await transport.play(song, { from: 0, loop: true, countIn: spec.countIn ? 1 : 0, ...(spec.gap ? { gap: spec.gap } : {}), alive: () => token === playToken })) !== false;
}
/** Live edit while playing (tempo, style, players, key): keeps the bar position. */
function updateLoop(patch = {}, nextPass = false) {
  if (!cur) return;
  // A transfer ending changes one chord, never the timing or the mix.
  // Leave the scheduled performance alone, including queued releases.
  if (cur.spec.preview) {
    if (cur.spec.lesson && transport.playing && Number.isFinite(patch.tempo)) {
      cur.song = { ...cur.song, tempo:patch.tempo };
      transport.update(cur.song);
    }
    if (nextPass && cur.spec.preview === 'handoff' && transport.playing && patch.song) {
      cur.song = transport.song = {...cur.song,sections:structuredClone(patch.song.sections)};
    }
    return;
  }
  const spec = { ...cur.spec, ...patch };
  if (cur.mode === 'song') {
    const s = withMoments(buildSong(spec.song, spec), spec);
    cur.spec = spec;
    if (transport.playing) ensureSounds(s.band);
    cur.song = s; cur.changes = sectionChanges(s);
    if (transport.playing && transport.song) {
      const cycle = transport.cycle;
      if (cur.hold?.cycle !== cycle || (patch.song && !nextPass)) cur.hold = null;
      if (nextPass && (spec.loop || spec.loopSong)) {
        cur.hold ||= {cycle, sections:transport.song.sections};
      } else if (!cur.hold) {
        transport.update(s);
        return;
      } else {
        // A tempo or mixer change before the seam still needs the
        // current chords. Restore the pending pass after rebuilding it.
        transport.update({...s,sections:cur.hold.sections});
      }
      transport.song = s;
    }
    return;
  }
  const song = withMoments(loopSong(spec), spec);
  cur.spec = spec;
  if (patch.bars) { cur.changes = changesOf(patch.bars); cur.bars = patch.bars; }
  if (transport.playing) ensureSounds(song.band);
  cur.song = song;
  if (transport.playing && transport.song && transport.opts && transport.opts.loop) transport.update(song);
}
let playToken = null, loading = false, cancelWait = null;
/** Stop, or cancel a start that is still waiting for its sounds. */
function stop() { playToken = null; if (cancelWait) { cancelWait(); cancelWait = null; } if (loading) { loading = false; emit(); } if (transport.playing) transport.stop(); }
/** leave release v1: leaving a place lets the music go over about a beat instead of cutting it. The app calls this
 *  (through its stopAll) only when something is playing: whatever the engine is sounding fades out over `ms` and nothing
 *  new starts. For that long, a plain stopNotes() (the app's own stop, which follows) must not cut the fade short. */
let releasing = 0;
function release(ms = 400) {
  noteGeneration++;
  const f = Math.max(40, Math.min(1200, Math.round(ms) || 400));
  playToken = null; if (cancelWait) { cancelWait(); cancelWait = null; } if (loading) { loading = false; emit(); }
  if (!transport.node) return 0;
  releasing = performance.now() + f;
  if (transport.playing) transport.stop(f); else transport.stopInternal(f);
  return f;
}

/** Where the loop is: bar of the progression, beat, which chord change, or the count-in. */
function position() {
  const p = transport.playing ? transport.position() : null;
  if (!p || !cur) return null;
  const arr = p.arr;
  if (p.inCountIn || !p.mark) {
    const beat = arr ? Math.floor(Math.max(0, p.countInElapsed ?? p.sec) / arr.secPerBeat) : 0;
    return { counting: true, beat: beat % (arr ? arr.beatsPerBar : 4), beats: arr ? arr.beatsPerBar : 4 };
  }
  const m = p.mark;
  if (cur.mode === 'song') return songPosition(p, arr, m);
  let barStart = m.t;
  for (const x of arr.marks) if (x.bar === m.bar) { barStart = x.t; break; }
  const inBar = Math.max(0, Math.min(0.999, (p.sec - barStart) / arr.barSec));
  const n = cur.bars.length;
  const bar = ((m.bi % n) + n) % n;
  const half = m.seg ?? 0;
  let change = 0;
  for (let i = 0; i < cur.changes.length; i++) if (cur.changes[i].bar === bar && cur.changes[i].half === half) { change = i; break; }
  const steps = Math.round(arr.barSec / (arr.secPerBeat / (gridFor(cur.song.style, cur.song.meter).sub)));
  return { counting: false, mark: m, bar, loopBar: m.bi, half, change, inBar, beat: Math.floor(inBar * arr.beatsPerBar), beats: arr.beatsPerBar, steps, step: Math.floor(inBar * steps), tempo: cur.song.tempo };
}

/** Drum hits the listener has heard since the last call: [{ lane, v, bar, at (0..1 of the bar), reps }]. Lights follow the real arrangement,
 *  so chance, repeats and conditions show exactly as they play. */
let heardArr = null, heardSec = 0;
function drumsHeard() {
  const p = transport.playing ? transport.position() : null;
  if (!p || !p.arr || !cur) { heardArr = null; return []; }
  const arr = p.arr, now = p.sec;
  if (arr !== heardArr) {
    // a new loop cycle starts its clock again; an edit while playing keeps it
    if (!heardArr) heardSec = now - 0.03;
    else if (now < heardSec - 0.25) heardSec = -1e-3;
    heardArr = arr;
  }
  if (now <= heardSec) return [];
  const out = [];
  for (const e of arr.events) {
    if (e.t > now) break;
    if (e.t <= heardSec || e.inst !== 'drums') continue;
    let m = null;
    for (const x of arr.marks) { if (x.t <= e.t + 1e-6) m = x; else break; }
    const bstart = m ? (arr.marks.find((y) => y.bar === m.bar) || m).t : 0;
    out.push({ lane: e.p, v: e.v, bar: m ? m.bi : 0, at: Math.max(0, (e.t - bstart) / arr.barSec), t: e.t });
  }
  heardSec = now;
  return out;
}


// ── songs: the songwriter's half of the band ──
const Q_MIN = { min: '', m7: '7', m9: '9', m6: '6', m11: '11', madd9: 'add9', dim: '°', dim7: '°7', m7b5: 'ø7', mmaj7: 'maj7' };
const Q_MAJ = { maj: '', 7: '7', maj7: 'maj7', 9: '9', maj9: 'maj9', 6: '6', 69: '69', 13: '13', sus2: 'sus2', sus4: 'sus4', '7sus4': '7sus4', add9: 'add9', 5: '5', aug: '+', aug7: '+7', '7b9': '7b9', '7#9': '7#9', maj7s11: 'maj7#11' };
const SCALE_DEG = [0, 2, 4, 5, 7, 9, 11];
/** A band chord ({ root, q, bass } relative to the tonic) as a Roman token: "V7/7", "bVIImaj7", "ii7". */
function romanOf(c) {
  if (!c) return null;
  const minor = c.q in Q_MIN;
  const deg = __mods.theory.degreeOf(c).replace('♭', 'b').replace('♯', '#');
  const acc = deg.match(/^[b#]?/)[0], num = deg.slice(acc.length);
  let t = acc + (minor ? num.toLowerCase() : num) + (minor ? Q_MIN[c.q] : (Q_MAJ[c.q] ?? ''));
  if (c.bass != null && mod12(c.bass) !== mod12(c.root)) {
    const b = mod12(c.bass);
    const i = SCALE_DEG.indexOf(b);
    t += '/' + (i >= 0 ? String(i + 1) : 'b' + String(SCALE_DEG.indexOf(mod12(b + 1)) + 1));
  }
  return t;
}
/** One token per bar ("ii7,V7" when a bar changes twice); empty bars hold the chord before. */
function sectionTokens(sec, prevTok = 'I') {
  const out = [];
  let last = prevTok;
  for (let b = 0; b < sec.bars; b++) {
    const cell = (sec.chords && sec.chords[b]) || [null];
    const toks = cell.map((c) => (c ? (last = romanOf(c)) : last));
    out.push(toks.join(','));
  }
  return out;
}
// The transport can already be preparing the next cycle. Use its audible
// position, not the scheduler's latest arrangement, for the playing chart.
function soundingMarks() {
  return transport.playing && cur ? transport.position()?.arr?.marks || null : null;
}
function soundingSections(song, only) {
  const sections = song.sections.map(() => []);
  for (const { si, segs } of __mods.arranger.soundingBars(song, { only }).bars)
    sections[si].push(segs.map(romanOf).join(','));
  return sections;
}
function soundingTokens(song, si, only) {
  return soundingSections(song, only)[si]?.flatMap(bar => bar.split(',')) || [];
}
/** Parse one Roman token (as the chord picker writes them) into a band chord. */
const chordOf = (tok) => rn(tok)[0][0];
const ivTonic = (name) => {
  const L = 'CDEFGAB'.indexOf(String(name)[0]);
  const a = /[♭b]$/.test(String(name).slice(1)) ? -1 : /[♯#]$/.test(String(name).slice(1)) ? 1 : 0;
  return { letter: Math.max(0, L), acc: a };
};
function sectionChanges(s) {
  return s.sections.map((sec) => {
    const out = [];
    for (let b = 0; b < sec.bars; b++) { const n = ((sec.chords && sec.chords[b]) || [null]).length; for (let h = 0; h < n; h++) out.push({ bar: b, half: h, of: n }); }
    return out;
  });
}
/** The song as the band will play it: key, tempo and players from Interval; the beat from the Rhythm Station. */
function withResponse(s, spec) {
  if (spec.responseState && !spec.ensemble) {
    const {voice} = spec.responseState;
    // Apply only to the performance copy, after the band's player mix.
    // Loading, the renderer and exports must all see the same instrument.
    if (['moonlight','meta','ep','piano'].includes(voice)) s.band.keys.voice = voice;
    s[__mods.arranger.rehearsal] = {jam:spec.responseState};
  }
  return s;
}
function buildSong(src, spec) {
  const s = normalizeSong(structuredClone(src));
  const context = src[scoreSource];
  if (context?.sections && context.signature === JSON.stringify([src.key, src.meter, src.sections]))
    s[scoreSource] = { ...context, signature: null, sections: normalizeSong({ ...s, sections: context.sections }).sections };
  else if (spec.source === 'stage' && spec.loop) s[scoreSource] = true;
  if (spec.ensemble === true) s[__mods.arranger.rehearsal] = true;
  else if (spec.ensemble?.conversation === true || spec.ensemble?.taste === true) {
    const { memory, foreground, conversation, taste } = spec.ensemble;
    s[__mods.arranger.rehearsal] = { conversation: conversation === true, memory: memory === true,
      ...(taste === true && { taste:true }),
      ...(taste === true && ['steady','responsive'].includes(spec.ensemble.response)
        && {response:spec.ensemble.response}),
      foreground: Array.isArray(foreground) ? foreground.filter(n =>
        Number.isFinite(n?.b) && Number.isFinite(n.d) && n.d > 0).map(({b,d,midi}) =>
        ({ b, d, midi: Number.isFinite(midi) ? midi : undefined })) : [] };
  }
  else if (spec.ensemble?.memory === true) s[__mods.arranger.rehearsal] = { memory: true };
  if (spec.tonic) s.key = { tonic: tonicName(spec.tonic), mode: MODE_FROM_SCALE[spec.scale] || s.key.mode };
  // Changing the Stage speed scales the whole performance, including
  // written changes of tempo. Recompute from the untouched chart each time.
  if (spec.source === 'stage' && spec.tempo > 0 && spec.tempo !== s.tempo) {
    const ratio = spec.tempo / s.tempo;
    for (const sec of s.sections) if (sec.tempo != null) sec.tempo *= ratio;
    if (s[scoreSource]?.sections) s[scoreSource].ratio = (s[scoreSource].ratio ?? 1) * ratio;
  }
  if (spec.tempo) s.tempo = spec.tempo;
  s.style = prefs.style;
  const st = STYLES[s.style] || STYLES.pop;
  if (!METERS[s.meter]) s.meter = st.meters[0];
  for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) {
    const p = prefs.players[k], b = s.band[k];
    if (!p) continue;
    b.on = !!p.on; b.vol = p.vol;
    if (k === 'drums') b.kit = kitId(p.kit);
    else { b.voice = p.voice; if (p.part) b.part = p.part; if (p.strum) b.strum = p.strum; }
  }
  s.room = s.room ?? prefs.room;
  s.master = 1.6;
  if (prefs.rig) s.rigId = prefs.rig;
  const bid = prefs.beatId, beat = bid && prefs.beats[bid];
  if (beat) {
    s.patterns = { ...(s.patterns || {}), [bid]: fitBeat(beat, gridFor(s.style, s.meter).steps) };
    for (const sec of s.sections) if (!sec.beat) sec.beat = bid;
    for (const sec of s[scoreSource]?.sections || []) if (!sec.beat) sec.beat = bid;
  }
  return withResponse(s, spec);
}
// band moments v1: in Jam the band may do something of its own on a later pass (jamDirector in the arranger).
// prefs.moments 'off' plays every pass as written. One nonce per press of Play, so a live edit keeps the same plan.
let jamNonce = 1;
const withMoments = (s, spec) => {
  const IM = window.IntervalMoments;
  if (IM && prefs.moments !== 'off' && typeof s.direct !== 'function' && !spec?.preview) {
    s.direct = IM.jamDirector(__mods, s, jamNonce);
    s.direct.autoJam = true;
  }
  return withResponse(s, spec);
};
/** The moment the band is in now ('mosh', 'halftime', 'stop', ...), or null: for the screen. */
function momentNow() {
  try {
    if (!cur || !transport.playing || !cur.song || !cur.song.direct || !cur.song.direct.at || !transport.arr) return null;
    const p = transport.position(); if (!p || !p.mark || p.inCountIn) return null;
    // Use the pass reaching the speakers, even during lookahead. Ask
    // about the same section (or looping song) used by Transport.build.
    if (p.mark.response && cur.song.direct.autoJam) return null;
    const opts = transport.opts;
    if (!opts.loop && !opts.loopSong) return null;
    return cur.song.direct.at(p.arr === transport.arr ? transport.cycle : transport.cycle - 1,
      p.mark.bar, opts.loop ? {only:opts.from || 0} : {});
  } catch (e) { return null; }
}
const sessionRows = __mods.progressions.sessions;
const jamLibrary = sessionRows || PROGRESSIONS_LIB;
function desktopShuffle(song) {
  return prefs.engine !== 'classic' && sessionRows?.some(p => p.track === song.trackV2Id);
}
async function prepareSession(s, spec, token) {
  if (!desktopShuffle(s) || !window.IntervalBandV2?.sessionCue || __mods.transport.liveDuet(s[__mods.arranger.rehearsal]?.jam)) return null;
  loading = true; emit();
  try {
    const job = import('/dev/src/band/desktop-shuffle.mjs').then(m => m.prepare(transport, s, spec));
    return await Promise.race([job, new Promise(r => (cancelWait = r))]);
  } catch (e) { console.warn('Session unavailable. Using Band v2.', e); return null; }
  finally {
    if (token === playToken) { cancelWait = null; loading = false; emit(); }
  }
}
async function playSong(spec) {
  jamNonce = (Date.now() & 0xffffff) | 1;
  startN++;
  const s = withMoments(buildSong(spec.song, spec), spec);
  // Pointerdown may already have unlocked the context before click.
  const fresh = !transport.ready && !transport.node;
  wake();
  const token = (playToken = {});
  if (needBandV2(s)) {
    await Promise.race([ensureBandV2().catch(() => null), new Promise((r) => (cancelWait = r))]);
    cancelWait = null;
    if (token !== playToken) return false;
  }
  // The desktop trio already includes the amp and room. Do not block its
  // first downbeat on a second guitar bank and a second amp. Keep regular
  // loading for other parts and for any unavailable or incompatible pack.
  const openSession = desktopShuffle(s) ? await prepareSession(s, spec, token) : null;
  if (token !== playToken) return false;
  const response = spec.responseState || s[__mods.arranger.rehearsal]?.jam || s.jamResponse;
  const needsLead = ['trade','responsive'].includes(response?.choice?.mode);
  const trioOnly = openSession && !s.band.keys.on && !s.band.synth.on && !needsLead;
  // On first Play the samples can be cached before the amp has a node.
  // Only after attachment can needsLoad tell us which model is missing.
  const band = __mods.transport.playbackBand(s);
  const gtr = band.gtr;
  if (!trioOnly && !transport.node && transport.ready && gtr?.on && REC_FOR.gtr[gtr.voice] === 'electric' && window.IntervalAmp?.needsLoad) {
    // Overlap the downloads with attachment. The regular readiness check
    // below still gates playback, including when this first request fails.
    window.IntervalAmp.prefetch?.(transport.ctx, gtr.voice, s.rigId);
    soundsReady(band, s.rigId);
    await Promise.race([transport.ready, new Promise((r) => (cancelWait = r))]);
    if (token !== playToken) return false;
    cancelWait = null;
    // The two model imports can occupy the realtime thread for several
    // callbacks. Only park a brand-new, empty output after gesture unlock.
    // transport.play calls ensure() to resume before reading the clock.
    const c = transport.ctx;
    if (fresh && !transport.playing && !transport.gen && c?.state === 'running' &&
        (c.playbackStats || c.playoutStats) && window.IntervalAmp.needsLoad(gtr.voice, s.rigId)) {
      // Do not wait on the browser here. It can defer suspension while
      // changing devices. Stop must still be able to cancel preparation.
      try { c.suspend().catch(() => {}); } catch {}
    }
  }
  const studioStart = !!(s[__mods.arranger.rehearsal]?.response || spec.responseState?.choice) && window.IntervalQuality?.is('audio','studio');
  if (!trioOnly && (!soundsReady(band, s.rigId) || studioStart)) {
    loading = true; emit();
    try {
      await Promise.race([ensureSounds(band, 20000, s.rigId, {studioStart}), new Promise((r) => (cancelWait = r))]);
    } finally {
      if (token === playToken) { cancelWait = null; loading = false; emit(); }
    }
    if (token !== playToken) return false;
  }
  cur = { mode: 'song', song: s, spec: { ...spec }, changes: sectionChanges(s), bars: [] };
  return (await transport.play(s, { openSession, steadySession: spec.responseState?.choice?.mode === 'steady', jump: spec.jump, from: spec.from || 0, loop: !!spec.loop, loopSong: !spec.loop && !!spec.loopSong, countIn: spec.countIn ? 1 : 0, alive: () => token === playToken })) !== false;
}
function songPosition(p, arr, m) {
  const si = m.si;
  let barStart = m.t;
  for (const x of arr.marks) if (x.bar === m.bar) { barStart = x.t; break; }
  const inBar = Math.max(0, Math.min(0.999, (p.sec - barStart) / arr.barSec));
  const bar = m.bi;
  // A split lands on the arranger's beat boundary, e.g. beat three in 3/4.
  const half = m.seg ?? 0;
  const ch = cur.changes[si] || [];
  let change = 0;
  for (let i = 0; i < ch.length; i++) if (ch[i].bar === bar && ch[i].half === half) { change = i; break; }
  const steps = Math.round(arr.barSec / (arr.secPerBeat / gridFor(cur.song.style, cur.song.meter).sub));
  return { counting: false, mark: m, section: si, bar, loopBar: bar, half, change, inBar, beat: Math.floor(inBar * arr.beatsPerBar), beats: arr.beatsPerBar, steps, step: Math.floor(inBar * steps), tempo: cur.song.tempo };
}
/** A new song: blank, from a template, or from the loop Jam is playing (one section). */
function newSong(kind, { tonic, scale, tempo, meter, bars, name, one, keepKey, roleId } = {}) {
  let s;
  const mode = MODE_FROM_SCALE[scale] || 'major';
  const key = tonic ? tonicName(tonic) : 'C';
  const m = meter ? `${meter.n}/${meter.d}` : '4/4';
  if (kind && kind.startsWith('v2:')) {
    const res = resolveTrack(kind);
    s = res && res.kind === 'v2' ? buildTrackV2Song(res.track, { keepKey, tonic, scale, roleId }) : makeSong('Untitled song', key, mode, prefs.style, m, [section('Verse', 'I V vi IV', 8, 3)]);
  } else if (kind && kind.startsWith('template:')) {
    const t = TEMPLATES.find((x) => x.id === kind.slice(9));
    s = t ? t.make() : makeSong('Untitled song', key, mode, prefs.style, m, [section('Verse', 'I V vi IV', 8, 3)]);
    s.title = t ? t.name : 'Untitled song';
  } else if (kind === 'loop' && bars && bars.length) {
    const prog = { bars: rn(bars.join(' ')) };
    const n = bars.length < 4 ? bars.length * Math.ceil(4 / bars.length) : bars.length;
    s = one
      ? makeSong(name || 'Untitled song', key, mode, prefs.style, m, [section('Verse', prog, n, 3)], { tempo })
      : makeSong(name ? `${name} song` : 'Untitled song', key, mode, prefs.style, m, [section('Verse', prog, n, 2), section('Chorus', prog, n, 4)], { tempo });
  } else {
    s = makeSong('Untitled song', key, mode, prefs.style, m, [section('Verse', 'I vi IV V', 8, 2), section('Chorus', 'IV I V vi', 8, 4)], { tempo });
  }
  // A fresh loop starts in the current room. Named arrangements keep
  // their own mix, and subsequent edits belong to the saved song.
  if (kind === 'loop') s.room = prefs.room;
  // A newly opened desktop shuffle starts with the trio. Leave saved
  // songs and subsequent keyboard choices alone.
  if (desktopShuffle(s) && s.key.mode === 'major' && s.tempo >= 84 && s.tempo <= 144) s.band.keys.on = false;
  s = normalizeSong(s);
  const id = newSongId();
  saveSong(id, s, true);
  emit();
  return id;
}
function newSongId() {
  return 'song-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
}
// Insert and select together. A rejected write leaves the original active.
function keepNewSong(song, beat = null) {
  checkBars(song);
  const next = loadPrefs();
  // A restored version can need a private copy of a deleted or edited beat.
  // Insert both in the same write, and never overwrite an existing pattern.
  if (beat) {
    const key = song.beatId;
    if (!key || typeof key !== 'string' || Object.hasOwn(next.beats, key)) return null;
    next.beats = { ...next.beats, [key]: structuredClone(beat) };
    next.beatId = key;
  }
  const id = newSongId();
  next.songs = { ...next.songs, [id]: structuredClone(song) };
  next.songId = id;
  if (!writeBand(next)) return null;
  adoptLibrary(next, id, true);
  return id;
}
function saveSong(id, s, select = false) {
  checkBars(s);
  const next = loadPrefs();
  checkBars(next.songs[id]);
  // Compare the exact persisted song, ignoring unrelated library/mixer changes.
  const base = drafts.has(id) ? drafts.get(id).base :
    id === prefs.songId ? activeBase : JSON.stringify(prefs.songs[id]);
  const revision = drafts.has(id) ? drafts.get(id).revision :
    id === prefs.songId ? activeRevision : prefs._songRev?.[id];
  const conflict = JSON.stringify(next.songs[id]) !== base || next._songRev?.[id] !== revision;
  const song = structuredClone(s);
  next.songs = { ...next.songs, [id]: song };
  if (select) next.songId = id;
  const ok = !conflict && writeBand(next);
  setDraft(id, ok ? null : { id, song, base, revision, conflict });
  if (ok && !pendingWrite) clearEdit(id);
  const selected = select ? id : prefs.songId;
  adoptLibrary(ok ? next : prefs, selected, selected === id);
  if (!ok && selected === id) activeBase = base;
  return ok;
}
function deleteSong(id, { unusedPreset = false } = {}) {
  const disk = loadPrefs();
  const base = id === prefs.songId ? activeBase : JSON.stringify(prefs.songs[id]);
  const revision = id === prefs.songId ? activeRevision : prefs._songRev?.[id];
  if (drafts.has(id) || JSON.stringify(disk.songs[id]) !== base || disk._songRev?.[id] !== revision) return false;
  // Opening another track may have refreshed the library since the caller
  // decided to discard an untouched preset. Recheck the latest copy.
  if (unusedPreset && (!disk.songs[id]?.preset || disk.songs[id].edited)) return false;
  delete disk.songs[id];
  if (disk.songId === id) disk.songId = null;
  if (!writeBand(disk)) return false;
  adoptLibrary(disk, prefs.songId === id ? null : prefs.songId);
  emit();
  return true;
}
function useSong(id) {
  const disk = loadPrefs();
  if (id && !disk.songs[id] && !drafts.has(id)) return false;
  if (!drafts.has(id)) { disk.songId = id; writeBand(disk); }
  // Explicitly choosing the current song also picks up edits from another
  // tab. Passive storage events keep the active editor. Drafts win in both.
  adoptLibrary(disk, id, true);
  emit();
  return true;
}
function rescueSong(id, key) {
  const draft = key ? recovered.get(key) : drafts.get(id);
  if (!draft) return null;
  const saved = keepNewSong({ ...draft.song, title: draft.song.title + ' copy' });
  if (saved) {
    if (key) {
      if (IntervalStore.getJSON(key)?.revision === draft.revision) IntervalStore.remove(key);
      recovered.delete(key);
    } else { setDraft(id, null); clearEdit(id); }
    adoptLibrary(loadPrefs(), saved, true);
  }
  return saved;
}
// Two float channels alone reach 115 MB at five minutes, before the
// offline graph, buffer copies and PCM encoding. MIDI has no audio buffer.
const loopExportLimit = 300;
// Stored practice plans can accelerate at the start of a pass. The menu,
// exported audio and MIDI tempo map all use this sequence.
function loopTempos(song, passes, tempo = song.tempo) {
  const p = song.practice;
  let boost = 0;
  return Array.from({length:passes}, (_,pass) => {
    if (pass && p?.speed && pass % (p.speedEvery || 2) === 0)
      boost = Math.min((p.speedMax || 240) - tempo, boost + (p.speedStep || 4));
    return Math.min(240,tempo+boost);
  });
}
function prepareExport(s, spec, audio, ending = true) {
  const arranger = __mods.arranger, spice = s.spice ?? prefs.spice ?? 0;
  // The brain may still be loading. Save the arc now, then give every
  // pass the same private conductor, including when the arc is flat.
  const arc = window.__ivConductor?.arc ?? prefs.arc ?? 'flat';
  let conductor;
  const A = {
    rehearsal:arranger.rehearsal,
    arrange(song, opts) {
      conductor ??= new window.IntervalBrain.EnergyConductor({arc});
      return arranger.arrange(song,{...opts,conductor});
    }
  };
  // Capture settings before any download. A live state can include DOM
  // references and callbacks, but only the plain choice belongs in a score.
  const state = s[A.rehearsal]?.jam;
  if (state) s[A.rehearsal] = { jam:{choice:state.choice && {...state.choice}} };
  if (spec.loopExport === undefined)
    return () => A.arrange(s, {ending, direct:s.directOnce, spice});
  const {section,passes} = spec.loopExport || {};
  if (!Number.isInteger(section) || !s.sections[section] || ![1,2,4,8].includes(passes))
    throw new RangeError('Choose a section and 1, 2, 4 or 8 passes.');
  return () => window.IntervalBrain.planJamLoops(A, s, section, loopTempos(s,passes), spice, audio ? loopExportLimit : Infinity);
}
const fileBase = (s, {loopExport:l}) =>
  ((s.title || 'song').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'song') +
  (l ? '-section-' + (l.section+1) + '-' + l.passes + 'x' : '');
/** Through Claude's save prompt when Interval runs as an artifact (WAV and MIDI travel in a zip there), a plain download in a browser tab. */
async function exportMidi(src, spec) {
  if (needBandV2()) await ensureBandV2().catch(() => null);
  const s = buildSong(src, spec);
  const compile = prepareExport(s,spec,false);
  await __mods.styles.ensureTurns();
  if (!window.IntervalBrain) throw new Error('Couldn’t load the arrangement. Try exporting again.');
  const plan = compile(), name = fileBase(s,plan);
  return saveFiles([{ name: name + '.mid', blob: midiBlob(s, plan) }], name + '-midi.zip');
}
/** The song as a WAV blob (and how it was rendered): `amp: false` keeps the engine's own amp whatever the tier. */
async function renderSong(src, spec, onProgress, { amp = true, stems } = {}) {
  const { plan, ...rendered } = await renderMix(buildSong(src, spec), spec, onProgress, amp, stems);
  return rendered;
}
async function renderMix(s, spec, onProgress, amp, stems) {
  if (needBandV2()) await ensureBandV2().catch(() => null);
  // Snapshot the selected performance and signal path before any async load.
  // One private event list drives every renderer and the companion MIDI.
  const compile = prepareExport(s,spec,true,!stems);
  const config = configMessage({ ...s, clickVol: 0 });
  if (spec && spec.direct) s.directOnce = spec.direct; // band moments v1: a plan for this one render (dev/tools/listen_ab.py.txt --moment); a saved song is rendered as written
  const b = s.band;
  const zones = [];
  // Loading export samples must not switch the live amp under a playing song.
  await ensureSounds(b, 9000, null, { offline: true });
  if (!window.IntervalBrain) throw new Error('Couldn’t load the arrangement. Try exporting again.');
  config.rigId ||= window.IntervalBrain.rigForStyle?.(config.style, config.voices.gtr, 'gtr');
  const plan = compile();
  if (RECORDED_KITS[b.drums.kit] && kitState[b.drums.kit] === 'ready') { zones.push(kitMessage(await loadKit(b.drums.kit))); if (kitState.perc === 'ready') zones.push(kitMessage(await loadKit('perc'))); }
  for (const inst of ['keys', 'gtr', 'bass', 'synth']) { const id = b[inst] && REC_FOR[inst][b[inst].voice]; if (id && b[inst].on && instState[id] === 'ready' && !zones.some((z) => z.id === id)) zones.push(await instMessage(id, instHd[id] === 'ready' ? HD_INSTS[id] : id)); }
  if (b.bass.on && b.bass.voice === 'upright' && instHd.upright === 'ready') zones.push(await instMessage('upright', 'upright-hd')); // quality v5
  if (b.bass.on && b.bass.voice === 'pick' && instHd.pick === 'ready') zones.push(await instMessage('pick', 'pick-hd')); // band glue v1
  for (const id of rhythmSets(b)) if (instState[id] === 'ready') zones.push(await instMessage(id));
  // A missing optional string model leaves the ordinary guitar bank playable.
  const syn = needsSynth(b) ? (await fetchSynth().catch(err => { if (needsSynth(b, false)) throw err; return ''; })) + '\n' : '';
  // Native Jam prints the same performance at two fader settings, without a closing hit.
  return stems ? stems(s, plan, config, pass) : pass(config, onProgress, amp);
  async function pass(config, onProgress, amp = true) {
    // Both tiers play electric guitar through a capture (slim in Standard, full in Studio). Anything
    // that stops that (no offline worklet, the captures unavailable, an error part-way) falls back to the engine alone
    let blob = null, amped = false, roomed = false;
    // quality v5: and in studio sound every song is saved in the recorded room or hall it is heard in
    const withAmp = amp && b.gtr.on && REC_FOR.gtr[b.gtr.voice] === 'electric';
    if (withAmp || config.studio) {
      try { const r = await renderWavAmped(s, syn + window.__ENGINE_SRC, config, zones, onProgress, withAmp, plan); if (r) { blob = r.blob; amped = r.amp; roomed = r.room; } }
      catch (e) { try { console.warn('[interval] the studio render failed; the engine renders alone:', e && e.message); } catch {} }
    }
    if (!blob) blob = await renderWav(s, syn + window.__ENGINE_SRC, config, zones, onProgress, plan);
    return { song: s, blob, amped, room: roomed, plan };
  }
}
async function exportWav(src, spec, onProgress) {
  const mix = buildSong(src, spec);
  if (!Object.values(mix.band).some(part => part.on && part.vol > 0))
    throw new Error('All parts are silent. Turn up a part or export MIDI alone.');
  const { song: s, blob, plan } = await renderMix(mix, spec, onProgress, true);
  const name = fileBase(s,plan);
  return saveFiles([{ name: name + '.wav', blob }, { name: name + '.mid', blob: midiBlob(s, plan) }], name + '.zip');
}

// ── single notes and drums for the rest of Interval ──
let slot = 0, lastSlotUsed = -1;
const DRUM = { kick: 'K', snare: 'S', rim: 'X', hat: 'H', open: 'O', ride: 'R' };
let voiceReady = false, noteGeneration = 0, scoreAttack = 0;
function voiceSong() {
  // when the band isn't playing, notes use the recorded acoustic and the recorded kit
  return { key: { tonic: 'C', mode: 'major' }, room: 0.3, master: 1.5, band: { drums: { on: true, kit: kitId(prefs.players.drums.kit), vol: 0.8 }, bass: { on: true, voice: 'finger', vol: 0.8 }, gtr: { on: true, voice: singleVoice(), vol: 0.8, part: 'strum', pan: 0 }, keys: { on: true, voice: 'piano', vol: 0.7, part: 'pad' } } };
}
// pc-uke-5 + Conv 10 U2: a ukulele's notes and chords play the recorded uke (High-G / Low-G / D-tuning) or the dedicated mahogany baritone ukulele voice (D3–G3–B3–E4)
function singleVoice() {
  let I = null; try { I = window.IntervalInstruments && window.IntervalInstruments.current(); } catch {}
  if (I && I.family === 'ukulele' && I.tuning) {
    if (I.tuning.id === 'ukuleleBaritone' && REC_FOR.gtr.baritone) return 'baritone';
    if (REC_FOR.gtr.uke) return 'uke';
  }
  return I && I.instrument && I.instrument.nylon && GTR_VOICES.nylon && typeof REC_FOR !== 'undefined' && REC_FOR.gtr && REC_FOR.gtr.nylon ? 'nylon' : 'acoustic';
}
let voiceWas = null, voiceWait = null;
function primeVoice() {
  if (voiceReady === true) return true;
  if (voiceReady === 'pending') return false;
  voiceReady = 'pending';
  let gtrWait = [];
  try { gtrWait = ensureInsts({ gtr: { on: true, voice: singleVoice() }, keys: { on: false }, bass: { on: false } }); } catch {}
  voiceWait = Promise.all([
    transport.ensure(),
    Promise.race([Promise.all(gtrWait), new Promise((r) => setTimeout(r, 1200))]),
  ]).then(() => {
    if (!transport.playing) transport.configure(voiceSong());
    voiceReady = true;
    if (isMachine(kitId(prefs.players.drums.kit))) ensureSynth().catch(() => {});
    return true;
  }, () => { voiceReady = false; return false; });
  return false;
}
function frameIn(delay) {
  // live notes go in as soon as the engine can take them (the Feel layer's margin), not on the transport's 30 ms horizon;
  // an event that arrives late simply plays at the start of the next render block
  const F = window.IntervalFeel, m = F && F.liveMargin ? F.liveMargin() : 0.03;
  return Math.ceil((transport.ctx.currentTime + m) * transport.sr) + Math.round(Math.max(0, delay) * transport.sr);
}
/** rhythm engine v1 (one clock): the engine frame for audio-clock time T (seconds on the band's context), exactly:
 *  a drill that keeps time on this context hears each sound on the frame it counted, not a margin early. A time that
 *  has already gone plays as soon as the engine can take it. */
function frameAt(T) { const f0 = frameIn(0), f = Math.round(T * transport.sr); return f < f0 ? f0 : f; }
const feelScheduled = (f, midi, vel, inst) => { try { const F = window.IntervalFeel; if (F && F.noteScheduled) F.noteScheduled({ ctx: transport.ctx, frame: f, sr: transport.sr, midi, vel, inst }); } catch {} };
/** A plucked note `delay` seconds from now. Returns false when the engine isn't ready (Interval then uses its own synth). */
function note(midi, delay = 0, { vel = 0.7, dur = 1.6, str = null, at = null, exact = false, releaseAt, contact } = {}) {
  if (voiceReady !== true) {
    wake(); warmGuitar(); primeVoice();
    if (voiceReady === 'pending' && voiceWait && typeof AudioWorkletNode !== 'undefined') {
      const t0 = performance.now();
      const generation = noteGeneration;
      voiceWait.then((ok) => {
        if (generation !== noteGeneration) return;
        if (!ok || !transport.ctx || transport.ctx.state !== 'running') return;
        const dt = (performance.now() - t0) / 1000;
        note(midi, Math.max(0, delay - dt), { vel, dur, str, at, exact, releaseAt, contact });
      });
      return true;
    }
    return false;
  }
  if (!transport.ctx || transport.ctx.state !== 'running') return false;
  const fr = () => (at != null ? frameAt(at) : frameIn(delay));
  // the instrument in the player's hands chooses the voice: a bass sounds the recorded bass
  let I = null; try { I = window.IntervalInstruments && window.IntervalInstruments.current(); } catch {}
  if (I && I.voice === 'bass') {
    // High C and extended-range bass tunings exceed the old sample limits.
    // The engine can use its modelled bass when a recording is unavailable.
    const f = fr(), n = Math.max(0, Math.min(127, midi)), off = f + Math.round(Math.max(0.25, Math.min(4, dur)) * transport.sr);
    transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'bass', k: 'on', n, v: Math.min(1, vel * 1.05), art: 'pluck', f }, { inst: 'bass', k: 'off', n, f: off }] }, null, contact);
    feelScheduled(f, n, vel, 'bass');
    return true;
  }
  { const want = singleVoice(); if (voiceWas === null) { voiceWas = want; if (want !== 'acoustic') try { ensureInsts({ gtr: { on: true, voice: want }, keys: { on: false }, bass: { on: false } }); } catch {} } if (want !== voiceWas && !transport.playing) { voiceWas = want; try { const vs = voiceSong(); transport.configure(vs); ensureSounds(vs.band).then(() => { if (!transport.playing) transport.configure(voiceSong()); }, () => {}); } catch {} } }
  // the hand v1: a caller that knows which string plays the note names it (a lesson's example does): the note is that
  // string's recording and stops what the string was sounding. Otherwise six slots in turn, as before.
  const s = Number.isInteger(str) && str >= 0 && str < 6 ? str : slot++ % 6; lastSlotUsed = s;
  const f = fr(), n = Math.max(28, Math.min(96, midi)); strumRing[s] = ((n % 12) + 12) % 12;
  // a banjo's head damps fast: the recorded acoustic, choked a little, until a free banjo set is in the pack
  if (I && I.family === 'banjo') { transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'gtr', k: 'pluck', s, n, v: Math.min(1, vel * 1.15), mute: 0.32, f }] }, null, contact); feelScheduled(f, n, vel, 'gtr'); return true; }
  const evs = [{ inst: 'gtr', k: 'pluck', s, n, v: Math.min(1, vel * 1.1), mute: 0, f }];
  if (exact && s === str && Number.isFinite(releaseAt)) {
    // Round the absolute boundary once. A moving third ends on the very
    // sample where its replacement starts. A late load can miss a note.
    const end = Math.round(releaseAt * transport.sr);
    if (end <= f) return true;
    releasing = 0; // A stop during the previous place's fade now owns this score.
    evs[0].scoreAttack = ++scoreAttack;
    evs.push({ inst: 'gtr', k: 'damp', s, fast: dur < 0.3, f: end, scoreAttack });
  } else if (exact && dur > 0 && dur < 0.75) evs.push({ inst: 'gtr', k: 'damp', s, fast: dur < 0.3, f: f + Math.round(Math.max(0.04, dur) * transport.sr) });
  transport.post({ type: 'events', gen: transport.gen, list: evs }, null, contact && { ...contact, dur });
  feelScheduled(f, n, vel, 'gtr');
  return true;
}
/** A chord strummed `delay` seconds from now by the hand (the hand v1), for everything outside the band: a chord tapped,
 *  a lesson's demo, Practice. Each note sounds on its own string (the string's own recording, and a second strum
 *  re-strikes the same strings), the sweep runs at a player's speed in the direction asked, every string comes from one
 *  recorded dynamic, and strings the chord does not use are stopped. `roll` of 30 ms or more a string is a deliberate
 *  slow roll and is kept. Returns false when the engine isn't ready (callers then do as they did). */
const strumRing = [null, null, null, null, null, null]; // the pitch class each string was last given (by a strum or a named-string note)
function strumChord(midis, delay = 0, { vel = 0.7, down = true, dur = 1.6, roll = 0, strings = null, at = null, exact = false, chunk = false, contact } = {}) {
  if (chunk) return chunkStroke(midis, delay, { vel, at });
  // rhythm engine v1 (one clock, ADR-050): `at` = the stroke's moment on the band's audio clock; every string then goes
  // on its exact frame (frameAt), as a counted click does. Without it, a delay from now, as before.
  const fAt = (sec) => (at != null ? frameAt(at + sec) : frameIn(sec));
  // pc-uke-5: a ukulele strums its strings in their order on the neck, whatever their pitch (a re-entrant G is struck
  // first, though it sounds above the C), so a chord's notes are given strings here when the caller did not: each note
  // a string of its own, the fewest frets between them (Am, 2000 on high G: the A on string 4, the A on string 1)
  if (!strings) { let U = null; try { U = window.IntervalInstruments && window.IntervalInstruments.current(); } catch {} if (U && U.family === 'ukulele' && Array.isArray(U.midi) && U.midi.length <= 5) strings = ukeStrings([].concat(midis).filter((m) => Number.isFinite(m)), U.midi.map((m) => m + (U.capo || 0))); }
  // `strings`: each note's string (0 the lowest), when the caller knows the fingering; the notes are then taken low string to high
  const named = Array.isArray(strings) && strings.length === [].concat(midis).length && new Set(strings).size === strings.length && strings.every((x) => Number.isInteger(x) && x >= 0 && x < 6)
    ? [].concat(midis).map((m, i) => [m, strings[i]]).filter((p) => Number.isFinite(p[0])).sort((a, b) => a[1] - b[1]) : null;
  const notes = named ? named.map((p) => p[0]) : [].concat(midis).filter((m) => Number.isFinite(m)).sort((a, b) => a - b);
  // A named stroke can be rendered as separate voices. Keep the string
  // from its fingering even when the audio engine rotates through slots.
  const single = i => {
    const pos = named && contact?.positions.find(p => p.s === named[i][1]);
    return pos ? { board: contact.board, ...pos, dir: contact.dir } : undefined;
  };
  if (notes.length < 2) return notes.length ? note(notes[0], delay, { vel, dur, str: named ? named[0][1] : (Array.isArray(strings) ? strings[0] : null), at, exact, contact: single(0) }) : false;
  if (voiceReady !== true) {
    wake(); warmGuitar(); primeVoice();
    if (voiceReady === 'pending' && voiceWait && typeof AudioWorkletNode !== 'undefined') {
      const t0 = performance.now();
      const generation = noteGeneration;
      voiceWait.then((ok) => {
        if (generation !== noteGeneration) return;
        if (!ok || !transport.ctx || transport.ctx.state !== 'running') return;
        const dt = (performance.now() - t0) / 1000;
        strumChord(midis, Math.max(0, delay - dt), { vel, down, dur, roll, strings, at, exact, contact });
      });
      return true;
    }
    return false;
  }
  if (!transport.ctx || transport.ctx.state !== 'running') return false;
  let I = null; try { I = window.IntervalInstruments && window.IntervalInstruments.current(); } catch {}
  // a bass or a banjo keeps its own single-note voice
  if (I && (I.voice === 'bass' || I.family === 'banjo')) {
    const g = roll || 0.014;
    let ok = true;
    notes.forEach((_, i) => {
      const j = down ? i : notes.length - 1 - i;
      ok = note(notes[j], delay + i * g, { vel: vel * (1 - i * 0.04), dur, at: at != null ? at + i * g : null, exact, contact: single(j) }) && ok;
    });
    return ok;
  }
  { const want = singleVoice(); if (voiceWas === null) { voiceWas = want; if (want !== 'acoustic') try { ensureInsts({ gtr: { on: true, voice: want }, keys: { on: false }, bass: { on: false } }); } catch {} } if (want !== voiceWas && !transport.playing) { voiceWas = want; try { const vs = voiceSong(); transport.configure(vs); ensureSounds(vs.band).then(() => { if (!transport.playing) transport.configure(voiceSong()); }, () => {}); } catch {} } }
  // each note's string: low to high across the strings, in the lowest position that can hold the chord
  const open = I && I.strings === 6 && Array.isArray(I.midi) ? I.midi.map((m) => m + (I.capo || 0)) : null;
  let str = named ? named.map((p) => p[1]) : null;
  if (!str && open && notes.length <= 6) { let best = 1e9; for (let mask = 0; mask < 64; mask++) { const set = []; for (let k = 0; k < 6; k++) if (mask & (1 << k)) set.push(k); if (set.length !== notes.length) continue;
    let cost = 0; for (let i = 0; i < set.length && cost < 1e8; i++) { const fr = notes[i] - open[set[i]]; cost = fr < 0 || fr > 22 ? 1e9 : cost + fr; } if (cost < best) { best = cost; str = set; } } }
  if (!str) str = notes.map((m, i) => Math.min(5, Math.max(0, 6 - notes.length) + i));
  const d = down ? 'D' : 'U', n = notes.length, v0 = Math.max(0.05, Math.min(1, vel * 1.1)), H = __mods.arranger.hand;
  const gap = roll >= 0.03 ? roll : H.gap[d] * (exact ? 1 : (0.92 + Math.random() * 0.16)) * Math.pow(10, -(27 * Math.log10(Math.max(0.2, v0) / 0.7)) / 60);
  const sw = H.sweep(d, n, gap, 27 * Math.log10(Math.max(0.2, v0) / 0.7), null), offs = roll >= 0.03 ? notes.map((_, j) => j * gap) : sw.offs;
  // the middle of the sweep on the moment asked, when there is time (on the clock there always is: it is ahead)
  const span = offs[n - 1], t0 = at != null ? (roll >= 0.03 ? 0 : -span / 2) : roll >= 0.03 ? delay : Math.max(0, delay - span / 2);
  const list = [], used = new Set(str), f0 = fAt(t0);
  // a string this stroke leaves alone is stopped only when what it is sounding does not belong: a stroke of four
  // strings or more states a chord, and a note outside it stops; a smaller stroke is part of whatever is ringing and
  // stops only a note a semitone from one of its own
  const pcs = new Set(notes.map((m) => ((m % 12) + 12) % 12)), rub = (p) => pcs.has((p + 1) % 12) || pcs.has((p + 11) % 12);
  for (let s = 0; s < 6; s++) if (!used.has(s) && strumRing[s] != null && !pcs.has(strumRing[s]) && (notes.length >= 4 || rub(strumRing[s]))) { list.push({ inst: 'gtr', k: 'damp', s, fast: true, f: f0 }); strumRing[s] = null; }
  for (let j = 0; j < n; j++) { const i = down ? j : n - 1 - j, m = Math.max(28, Math.min(96, notes[i])), f = fAt(t0 + offs[j]), v = Math.max(0.05, Math.min(1, v0 * Math.pow(10, sw.dbs[j] / 27)));
    list.push({ inst: 'gtr', k: 'pluck', s: str[i], n: m, v, lv: v0, mute: 0, f });
    if (exact && dur > 0 && dur < 0.75) list.push({ inst: 'gtr', k: 'damp', s: str[i], fast: dur < 0.3, f: f + Math.round(Math.max(0.05, dur) * transport.sr) });
    feelScheduled(f, m, vel, 'gtr'); lastSlotUsed = str[i]; strumRing[str[i]] = ((m % 12) + 12) % 12; }
  transport.post({ type: 'events', gen: transport.gen, list }, null, named && contact ? { ...contact, dur } : undefined);
  return true;
}
/** Conv 10 U2: percussive palm-muted ukulele "chunk" dead-note stroke (chokes ringing strings & triggers UkeChunkVoice). */
function chunkStroke(midis, delay = 0, { vel = 0.72, at = null } = {}) {
  if (voiceReady !== true) {
    wake(); warmGuitar(); primeVoice();
    if (voiceReady === 'pending' && voiceWait && typeof AudioWorkletNode !== 'undefined') {
      const t0 = performance.now();
      const generation = noteGeneration;
      voiceWait.then((ok) => {
        if (generation !== noteGeneration) return;
        if (!ok || !transport.ctx || transport.ctx.state !== 'running') return;
        const dt = (performance.now() - t0) / 1000;
        chunkStroke(midis, Math.max(0, delay - dt), { vel, at });
      });
      return true;
    }
    return false;
  }
  if (!transport.ctx || transport.ctx.state !== 'running') return false;
  const arr = [].concat(midis || []).filter((m) => Number.isFinite(m));
  const refMidi = arr.length ? arr[Math.floor(arr.length / 2)] : 64;
  { const want = singleVoice(); if (voiceWas === null) { voiceWas = want; if (want !== 'acoustic') try { ensureInsts({ gtr: { on: true, voice: want }, keys: { on: false }, bass: { on: false } }); } catch {} } if (want !== voiceWas && !transport.playing) { voiceWas = want; try { const vs = voiceSong(); transport.configure(vs); ensureSounds(vs.band).then(() => { if (!transport.playing) transport.configure(voiceSong()); }, () => {}); } catch {} } }
  const f = at != null ? frameAt(at) : frameIn(delay);
  strumRing.fill(null);
  transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'gtr', k: 'chunk', n: Math.max(40, Math.min(88, refMidi)), v: Math.max(0.08, Math.min(1, vel)), f }] });
  feelScheduled(f, refMidi, vel, 'gtr');
  return true;
}
/** pc-uke-5: the strings of a few-string neck that hold these notes, one string each, with the fewest frets (0 to 15)
 *  between them; null if they cannot be held. */
function ukeStrings(notes, open) {
  const n = notes.length, S = open.length; if (!n || n > S) return null;
  let best = null, bc = 1e9;
  const pick = (i, used, acc, cost) => {
    if (cost >= bc) return;
    if (i === n) { bc = cost; best = acc.slice(); return; }
    for (let s = 0; s < S; s++) { if (used & (1 << s)) continue; const f = notes[i] - open[s]; if (f < 0 || f > 15) continue; acc.push(s); pick(i + 1, used | (1 << s), acc, cost + f + (f > 0 ? 0.5 : 0)); acc.pop(); }
  };
  pick(0, 0, [], 0);
  return best;
}
/** Bend (or slide) the note sounding in slot `s` to `semi` semitones from where it started, gliding over `glide` ms.
 *  Recorded voices only; the waveguide fallback ignores it. */
function bend(s, semi = 0, glide = 20, contact) {
  if (!transport.ctx || transport.ctx.state !== 'running' || !(s >= 0)) return false;
  transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'gtr', k: 'bend', s, semi: Math.max(-12, Math.min(12, semi)), glide, f: frameIn(0) }] }, null, contact);
  return true;
}
/** Choke what slot `s` is sounding ('bass' chokes the bass voice): a touch that became a pan (neck-pan v1). */
function damp(s, fast = true) {
  if (!transport.ctx || transport.ctx.state !== 'running') return false;
  const e = s === 'bass' ? { inst: 'bass', k: 'off', n: -1, f: frameIn(0) } : s >= 0 ? { inst: 'gtr', k: 'damp', s, fast, f: frameIn(0) } : null;
  if (!e) return false;
  transport.post({ type: 'events', gen: transport.gen, list: [e] });
  return true;
}
function drum(name, delay = 0, vel = 0.8, at = null) {
  if (!primeVoice() || !transport.ctx || transport.ctx.state !== 'running') return false;
  const e = name === 'click' || name === 'accent' ? { inst: 'click', k: 'tick', accent: name === 'accent', v: vel } : DRUM[name] ? { inst: 'drums', k: 'hit', p: DRUM[name], v: vel } : null;
  if (!e) return false;
  if (e.inst === 'click') wantClick();
  const f = at != null ? frameAt(at) : frameIn(delay);
  transport.post({ type: 'events', gen: transport.gen, list: [{ ...e, f }] });
  if (e.inst === 'click') feelScheduled(f, -1, vel, 'click');
  return true;
}
/** rhythm engine v1: a click or drum on audio-clock time T exactly (see frameAt). */
const drumAt = (name, T, vel = 0.8) => drum(name, 0, vel, T);
const noteAt = (midi, T, o = {}) => note(midi, 0, { ...o, at: T });
/** The recorded clicks load the first time a click wants them (about 100 KB); until then the tick is synthesized. */
function wantClick() { const v = clickVoice(); if (v === 'W' || v === 'V') ensureKit('click'); }
/** rhythm engine v1 (one clock): play a plan (a function of the pass number returning one loop, as groove.js `plan`
 *  writes it) on the band's transport. One transport plays one thing: a band that is playing stops. */
async function playPlan(planFn, o = {}) {
  stop();
  wantClick();
  const vs = voiceSong();
  const song = { ...vs, tempo: o.tempo || 120, clickVol: o.clickVol ?? 0.7, band: o.drums === false ? vs.band : vs.band };
  if (o.drums !== false) ensureKits(song.band);
  cur = null;
  await transport.play(song, { from: 0, loop: true, plan: planFn });
  return true;
}
/** rhythm engine v1: the shared clock as the rest of Interval reads it (frames leave the speaker at nowFrame). */
const clock = {
  get ctx() { return transport.ctx; }, get sr() { return transport.sr; },
  nowFrame: () => transport.nowFrame(), frameAt, heardSec: () => (transport.ctx ? transport.nowFrame() / transport.sr : 0),
  position: () => (transport.playing ? transport.position() : null), get planning() { return !!(transport.playing && transport.opts && transport.opts.plan); },
};
/** One drum hit now (row pads, step edits). */
function hit(lane, v = 0.85) {
  if (!primeVoice() || !transport.ctx || transport.ctx.state !== 'running') { transport.ensure().catch(() => {}); return false; }
  const f = frameIn(0);
  transport.post({ type: 'events', gen: transport.gen, list: [{ inst: 'drums', k: 'hit', p: lane, v, f }] });
  feelScheduled(f, -1, v, 'drums');
  return true;
}
/** A beat that starts as the style's own groove at an energy level. */
function styleBeat(style = prefs.style, meter = '4/4', energy = prefs.energy, groups = null) {
  const st = STYLES[style] || STYLES.pop;
  const m = st.meters.includes(meter) || METERS[meter] ? meter : st.meters[0];
  const s = makeSong('x', 'C', 'major', style, m, [section('x', { bars: [[{ root: 0, q: 'maj' }]] }, 1, energy)], {});
  if (groups) s.groups = groups;
  return { ...beatFromStyle(s, energy, 0), name: `${st.name} groove` };
}

/** Silence notes started with note()/drum() (Interval stopping an example). Leaves a playing band alone. */
function stopNotes(ms) {
  noteGeneration++;
  if (transport.playing || !transport.node || performance.now() < releasing) return; // leave release v1
  transport.stopInternal(ms > 0 ? ms : 60);
}
function unlock(prime = true) { transport.unlock(); if (prime) primeVoice(); }
function setVolume(v) {
  if (!Number.isFinite(v)) return;
  transport.volume = Math.min(1, Math.max(0, v));
  transport.session?.setVolume(transport.volume);
  transport.muted = transport.volume === 0;
  if (transport.outputGate) transport.outputGate.gain.value = transport.muted ? 0 : 1;
  transport.node?.port.postMessage({ type: 'monitor', volume: transport.volume });
}
transport.on(() => { if (!transport.playing && voiceReady === true) transport.configure(voiceSong()); });

// ── the library, in Interval's numerals ──
/** One library token (or Interval numeral) → the numeral Interval's chord reader understands.
 *  Colour tones fold into the nearest chord it knows (G9 reads as G7, Cadd9 as C). */
// a chord with no third (a power chord, a sus) takes the quality its root has in the key's own mode,
// so I5 in E minor reads as E Aeolian, not as an E major chord borrowed from somewhere
const MODE_STEPS = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10], lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], locrian: [0, 1, 3, 5, 6, 8, 10], harmonicMinor: [0, 2, 3, 5, 7, 8, 11], melodicMinor: [0, 2, 3, 5, 7, 9, 11] };
const RN_SEMIS = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
function thirdIn(mode, acc, num) {
  const st = MODE_STEPS[mode] || MODE_STEPS.major;
  const r = (RN_SEMIS[num.toUpperCase()] + (acc === '♭' ? -1 : acc === '♯' ? 1 : 0) + 12) % 12;
  const has = (x) => st.includes((r + x) % 12);
  return has(3) && !has(4) ? 'min' : has(4) ? 'maj' : null;
}
function ivNumeral(tok, mode) {
  const m = /^([b#♭♯]?)([IViv]+)([^/]*)/.exec(String(tok).trim());
  if (!m) return 'I';
  const acc = m[1] === 'b' || m[1] === '♭' ? '♭' : m[1] === '#' || m[1] === '♯' ? '♯' : '';
  let num = m[2];
  const sfx = m[3];
  const upper = num === num.toUpperCase();
  let q = '';
  if (/^(5|sus2|sus4|7sus4|9sus4|add9|sus)$/.test(sfx) && mode) {
    const third = thirdIn(mode, acc, num);
    num = third === 'min' ? num.toLowerCase() : third === 'maj' ? num.toUpperCase() : num;
    return acc + num + (/7/.test(sfx) ? '7' : '');
  }
  if (/^(sus2|sus4)$/.test(sfx)) { num = num.toUpperCase(); q = sfx; }
  else if (/^\+$/.test(sfx)) q = '+';
  else if (/^(7|9|13|7b9|7#9|7sus4|\+7)$/.test(sfx)) q = '7';
  else if (/^(maj7|maj9|maj7#11)$/.test(sfx)) q = upper ? 'maj7' : '';
  else if (/^(11)$/.test(sfx)) q = '7';
  else if (/^(°|°7|ø|ø7)$/.test(sfx)) q = sfx === 'ø' ? 'ø7' : sfx;
  return acc + num + q;
}
/** A library entry as an Interval Jam form: one numeral per chord change, with each change's length in bars. */
function ivForm(p) {
  const bars = [], dur = [], full = [];
  for (const tok of p.roman.trim().split(/\s+/)) {
    const parts = tok.split(',');
    for (const t of parts) { bars.push(ivNumeral(t, p.mode)); dur.push(1 / parts.length); full.push(t); }
  }
  // major- and minor-family progressions fit any key of that family; modal ones ask for their mode
  const modal = !['major', 'minor', 'harmonicMinor'].includes(p.mode);
  return { id: 'lib:' + p.id, name: p.name, scale: modal ? SCALE_FROM_MODE[p.mode] : undefined, mode: /minor|dorian|phrygian|locrian/i.test(p.mode) ? 'minor' : 'major', bars, dur, full, roman: p.roman.trim().split(/\s+/), lib: p, get idea() { return p.why; }, style: p.style, tempo: p.tempo };
}
/** Chord names of a library entry in a key. */
function chordsIn(p, tonic) {
  const key = { tonic: tonicName(tonic), mode: p.mode };
  const names = rn(p.roman).map((bar) => bar.map((c) => (c ? chordName(c, key) : '–')).join(' '));
  return names.filter((t, i) => i === 0 || t !== names[i - 1]).join(' · ');
}
/** Real chord names for each change of a form's full tokens (G9, not the G7 Interval's reader works with). */
function changeNames(full, tonic, mode) {
  const key = { tonic: tonicName(tonic), mode: MODE_FROM_SCALE[mode] || mode || 'major' };
  return full.map((t) => { try { return chordName(rn(t)[0][0], key); } catch { return ''; } });
}
/** Interval numeral → the band's Roman token. */
const rnToken = (n) => String(n).replace(/♭/g, 'b').replace(/♯/g, '#');

// L2/L3 Schema v2 lazy tracks-v2.json loader, alias resolver & non-destructive contrasting preview
let tracksV2Data = null, tracksV2Wait = null;
function hydrateTracksV2(data) {
  if (data && Array.isArray(data.tracks)) tracksV2Data = data;
  return tracksV2Data;
}
function ensureTracksV2() {
  if (tracksV2Data) return Promise.resolve(tracksV2Data);
  if (tracksV2Wait) return tracksV2Wait;
  if (typeof fetch !== 'function') return Promise.resolve(null);
  tracksV2Wait = fetch('tracks-v2.json?v=@@HASH:tracks-v2.json@@')
    .then((r) => { if (!r.ok) throw new Error('tracks-v2 ' + r.status); return r.json(); })
    .then((d) => { tracksV2Data = d; emit(); return d; })
    .catch(() => { tracksV2Wait = null; return null; });
  return tracksV2Wait;
}
function resolveTrack(idOrAlias) {
  const q = String(idOrAlias || '').trim();
  if (!q) return null;
  const low = q.toLowerCase();
  if (tracksV2Data && Array.isArray(tracksV2Data.tracks)) {
    for (const tr of tracksV2Data.tracks) {
      if (tr.id.toLowerCase() === low || (tr.aliases || []).some((a) => a.toLowerCase() === low)) return { kind: 'v2', track: tr };
    }
  }
  const tplId = low.startsWith('tpl:') ? q.slice(4) : q;
  const tpl = TEMPLATES.find((t) => t.id.toLowerCase() === tplId.toLowerCase());
  if (tpl) return { kind: 'tpl', template: tpl };
  const pid = low.startsWith('prog:') || low.startsWith('lib:') ? q.slice(q.indexOf(':') + 1) : q;
  const pr = progById(pid);
  if (pr) return { kind: 'prog', prog: pr };
  return null;
}
const asTonic = (t) => (typeof t === 'string' ? t : tonicName(t));
function formatInvitation(entry, tonic, mode) {
  if (!entry?.invitation?.template) return '';
  const key = { tonic: asTonic(tonic || entry.key.tonic), mode: MODE_FROM_SCALE[mode] || mode || entry.key.mode || 'major' };
  // {cN} counts bars across the whole track (S-M, 13 Dec), so an invitation can name a chorus or a key change.
  // No earlier template indexed past its first section, so their text is unchanged.
  const bars = (entry.sections || []).flatMap((sc) => rn(sc.roman || 'I'));
  return entry.invitation.template.replace(/\{([cr])(\d+)\}/g, (_, kind, idx) => {
    const ch = bars[Number(idx) % bars.length]?.[0];
    if (!ch) return '';
    if (kind === 'r') return __mods['theory'].pcName(__mods['theory'].tonicPc(key) + ch.root, key);
    return chordName(ch, key);
  });
}
function trackKey({key, keyPolicy}, opts = {}) {
  const keepKey = opts.keepKey && keyPolicy?.transposable;
  const userMode = MODE_FROM_SCALE[opts.scale] || opts.scale;
  const tonic = keepKey && opts.tonic ? asTonic(opts.tonic) : key.tonic;
  const mode = keepKey && userMode && (keyPolicy.allowedModes || [key.mode]).includes(userMode) ? userMode : key.mode;
  return {tonic, mode};
}
function buildTrackV2Song(entry, opts = {}) {
  checkBars(entry);
  const { playerRole, mixChain, parts } = entry;
  const { tonic, mode } = trackKey(entry, opts);
  const secs = (entry.sections || []).map(({ name, roman, bars, energy, mute, parts, beat, fill, prog }) =>
    section(name, roman, bars, energy, {
      mute: { ...mute }, parts: parts && { ...parts }, beat, fill: fill === false ? false : undefined, prog
    })
  );
  const s = makeSong(entry.title, tonic, mode, entry.style || 'pop', entry.metre || '4/4', secs, { tempo: opts.tempo || entry.tempo });
  // A factory track with a seed is the same performance on every load (audit finding: yesterday's version could not be found again).
  if (Number.isInteger(entry.seed) && entry.seed > 0) s.seed = entry.seed;
  if (entry.swing != null) s.swing = entry.swing;
  // Catalogue feel tags describe search results. The former array value
  // sounded Natural but could never select a valid timing in Studio.
  s.feel = entry.timing ?? (Array.isArray(entry.feel) ? 'natural' : entry.feel ?? null);
  if (entry.patterns && typeof entry.patterns === 'object') s.patterns = JSON.parse(JSON.stringify(entry.patterns));
  s.v = 2;
  s.trackV2Id = entry.id;
  s.trackVersion = entry.version || 2;
  s.preset = entry.id;
  if (Array.isArray(entry.grouping) && entry.grouping.length) s.groups = [...entry.grouping];
  if (entry.rigId) s.rigId = entry.rigId;
  if (entry.arc) s.arc = entry.arc;
  if (mixChain) {
    if (typeof mixChain.room === 'number') s.room = mixChain.room;
    if (mixChain.reverb) s.reverb = mixChain.reverb;
    s.mixChain = { ...mixChain };
  }
  if (parts) for (const k of ['drums', 'bass', 'gtr', 'keys', 'synth']) {
    if (parts[k]) s.band[k] = { ...s.band[k], ...parts[k] };
  }
  if (opts.roleId && Array.isArray(playerRole?.options)) {
    const ro = playerRole.options.find(x => x.id === opts.roleId);
    if (ro?.mutePart && s.band[ro.mutePart]) s.band[ro.mutePart].on = false;
    if (ro) s.playerRole = ro.id;
  }
  if (entry.jamResponse?.v === 1 && s.band.keys.on) s.jamResponse = JSON.parse(JSON.stringify(entry.jamResponse));
  s.invitation = formatInvitation(entry, tonic, mode);
  return normalizeSong(s);
}
// Only a stable track ID and a unique authored section ref can open a
// lesson. Never fall through to a similarly named progression or template.
function lessonTrack(id, ref, { key, tempo } = {}) {
  const track = resolveTrack(id)?.track;
  if (!track || track.id !== id || !ref) return null;
  const index = track.sections.findIndex(s => s.ref === ref);
  if (index < 0 || track.sections.some((s,i) => i !== index && s.ref === ref)) return null;
  const section = track.sections[index];
  const [min,max] = track.tempoRange || [40,240];
  const bpm = tempo == null ? track.tempo : Number(tempo);
  if (!Number.isFinite(bpm) || bpm < min || bpm > max) return null;
  const song = buildTrackV2Song(track, { keepKey: !!key, tonic:key, tempo:bpm });
  if (track.sessionProgression) song.band.keys.on = false;
  return { song, index, section, min, max };
}

async function previewTrack(specOrEntry, opts = {}) {
  // Non-destructive contrasting-section preview: never mutates prefs, active song, edits, or undo stack; Stop always wins.
  const previewId = opts.previewId || (typeof specOrEntry === 'string' ? specOrEntry : specOrEntry?.id || specOrEntry?.previewId || 'preview');
  let s, pick = 0;
  if (specOrEntry?.sections && specOrEntry.parts) {
    s = buildTrackV2Song(specOrEntry, opts);
    if (desktopShuffle(s)) s.band.keys.on = false;
    if (s.jamResponse && !opts.responseState) opts = {...opts, responseState:s.jamResponse};
    pick = specOrEntry.previewSection ?? 0;
  } else if (specOrEntry?.kind === 'tpl' && specOrEntry.template) {
    const t = TEMPLATES.find((x) => x.id === specOrEntry.template.id);
    if (!t) return false;
    s = normalizeSong(t.make());
    pick = 1;
  } else if (specOrEntry?.song) {
    s = normalizeSong(structuredClone(specOrEntry.song));
    if (opts.overrideStyle && STYLES[opts.overrideStyle]) {
      s.style = opts.overrideStyle;
      if (opts.swapBand) s.band = defaultBand(opts.overrideStyle);
    }
    if (opts.overrideStrum && s.band?.gtr) { s.band.gtr.on = true; s.band.gtr.part = opts.overrideStrum; }
    if (opts.overrideBeat) {
      const bid = 'prev-' + (opts.overrideBeat.id || 'beat');
      s.patterns = { ...(s.patterns || {}), [bid]: fitBeat(opts.overrideBeat, gridFor(s.style, s.meter).steps) };
      for (const sc of s.sections) sc.beat = bid;
    }
  } else return false;
  // All auditions honour the chosen section, including a one-section save.
  const sectionIndex = Math.max(0, Math.min(s.sections.length - 1, opts.sectionIndex ?? pick));
  const token = (playToken = {});
  withResponse(s, opts);
  s.master = 1.45; // normalized preview loudness
  wake();
  if (needBandV2(s)) {
    await Promise.race([ensureBandV2().catch(() => null), new Promise((r) => (cancelWait = r))]);
    cancelWait = null;
    if (token !== playToken) return false;
  }
  const studioStart = !!opts.responseState?.choice && window.IntervalQuality?.is('audio','studio');
  const openSession = desktopShuffle(s) ? await prepareSession(s, opts, token) : null;
  if (token !== playToken) return false;
  if (!openSession) s.sections = [s.sections[sectionIndex]];
  const band = __mods.transport.playbackBand(s);
  if ((!openSession || band.keys.on || band.synth.on || ['trade','responsive'].includes((opts.responseState || s.jamResponse)?.choice?.mode)) && (!soundsReady(band, s.rigId) || studioStart)) {
    loading = true; emit();
    await Promise.race([ensureSounds(band, 15000, s.rigId, {studioStart}), new Promise((r) => (cancelWait = r))]);
    loading = false; emit();
    if (token !== playToken) return false;
  }
  cur = { mode: 'song', song: s, spec: { preview: previewId, source: 'preview', lesson: !!opts.lesson }, changes: sectionChanges(s), bars: [] };
  const ok = (await transport.play(s, { openSession, steadySession: true, from: openSession ? sectionIndex : 0, loop: true, loopSong: false, countIn: opts.countIn ? 1 : 0, alive: () => token === playToken })) !== false;
  emit();
  return ok;
}

/** A library progression playing on its own, in its own style, for a quick listen (your band settings stay as they are). */
function preview(p, tonic) {
  const entry = p.track && resolveTrack(p.track)?.track;
  if (entry) return previewTrack(entry, { previewId:p.id, keepKey:true, tonic, sectionIndex:0 });
  // trust 2 A2 (F-061): in the entry's own metre (karsilama 9/8, slow128 12/8) and mode (Phrygian dominant is the band's
  // own; SCALE_FROM_MODE is for the shell's context, which has no Phrygian dominant). It passed no metre: 4/4.
  const mt = p.meter ? p.meter.split('/') : null;
  return playLoop({ tonic, scale: MODE_FROM_SCALE[p.mode] ? p.mode : SCALE_FROM_MODE[p.mode] || 'major', tempo: p.tempo, meter: mt ? { n: +mt[0], d: +mt[1] } : null, bars: p.roman.trim().split(/\s+/), title: p.name, style: p.style, players: lineup(p.style, prefs.players), preview: p.id, source: 'preview' });
}

// trust 2 A2 (ADR-068): what Jam would play is Jam's setup (registered by Jam), built by the code that plays it; the
// reader that resolves it (the partner's jamChart) loads with its own script, so the page does not carry it
let jamSource = null;
let _conductor = null;
let bandV2Wait = null;
function ensureBandV2() {
  if (typeof window !== 'undefined' && window.IntervalBandV2) return Promise.resolve(window.IntervalBandV2);
  if (typeof document === 'undefined') return Promise.resolve(null);
  if (!bandV2Wait) {
    bandV2Wait = new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = new URL('band-v2.js?v=@@HASH:band-v2.js@@', document.baseURI).href;
      sc.onload = () => { emit(); res(window.IntervalBandV2 || null); };
      sc.onerror = (e) => { bandV2Wait = null; rej(e); };
      document.head.appendChild(sc);
    });
  }
  return bandV2Wait;
}
// Desktop prepares on entry. The portable player loads on demand in
// playSong, playLoop, previewTrack and exports, or when Listen starts.
if (sessionRows && needBandV2()) ensureBandV2().catch(() => {});

let beatSaveT = 0;
let flushBeat;
addEventListener('pagehide', () => { if (beatSaveT) { clearTimeout(beatSaveT); flushBeat(); } });
window.IntervalBand = {
  sessionRows, jamLibrary, searchJam: options => searchProgressions(options, jamLibrary),
  version: 'v5',
  transport, STYLES, GTR_VOICES, BASS_VOICES, KEYS_VOICES, KITS, GTR_PARTS, STRUM_PRESETS, KEYS_PARTS, RECORDED_KITS,
  SYNTH_VOICES, SYNTH_PARTS, SYNTHS, VOICE_GROUPS, VOICE_HIDDEN, synthRole, ensureSynth, needsSynth,
  get prefs() { return prefs; },
  recordingFiles: __mods.kits.recordingFiles,
  offlinePacks() {
    if (samplePolicy === 'model') return [];
    const p = prefs.players;
    const packs = new Set([REC_FOR.gtr[singleVoice()]]);
    for (const k of ['keys','gtr','bass','synth']) if (p[k]?.on) packs.add(REC_FOR[k][p[k].voice]);
    const paths = [];
    for (const id of packs) if (id) {
      paths.push('inst/'+id);
      if (wantHd(id)) paths.push('inst/'+HD_INSTS[id]);
    }
    for (const id of rhythmSets(p)) paths.push('inst/'+id);
    if (p.bass.on && ['pick','upright'].includes(p.bass.voice) && wantHd('bass'))
      paths.push('inst/'+p.bass.voice+'-hd');
    const kit = RECORDED_KITS[kitId(p.drums.kit)];
    if (p.drums.on && kit) paths.push(kit.file, 'kits/perc');
    return paths;
  },
  setPrefs(patch, { restoring = false } = {}) {
    updatePrefs(b => {
      if ('songs' in patch) {
        Object.values(b.songs || {}).forEach(checkBars);
        Object.values(patch.songs || {}).forEach(checkBars);
      }
      return Object.assign(b, patch);
    });
    // A live room change applies to the selected track. Restoring a snapshot
    // has already restored the track's own room, separately from the default.
    const id = prefs.songId, song = prefs.songs[id];
    if (!restoring && song && Number.isFinite(patch.room) && patch.room !== song.room)
      saveSong(id, { ...song, room: patch.room });
    if (patch.players) prefetchPlayers();
  },
  setPlayer(k, patch) {
    updatePrefs(b => { b.players[k] = { ...b.players[k], ...patch }; }, before => {
      for (const field of Object.keys(patch)) before.players[k][field] = prefs.players[k]?.[field];
    });
  },
  applyStyle, lineup, instState, instHd, chug: () => instState.chug || '', kitState, ensureSounds, isLoading: () => loading,
  get previewing() { return transport.playing && cur && cur.spec.preview ? cur.spec.preview : null; },
  jamFrom: (f) => { jamSource = typeof f === 'function' ? f : null; }, jamSpec: () => (jamSource ? jamSource() : null), buildSong, loopSong, current: () => cur,
  playLoop, updateLoop, momentNow, moments: __mods["styles"].moments, momentBar: __mods["arranger"].momentBar, stop, release, releaseLeft: () => Math.max(0, releasing - performance.now()), position, preview, previewTrack,
  ensureTracksV2, hydrateTracksV2, tracksV2: () => tracksV2Data, resolveTrack, trackKey, buildTrackV2Song, lessonTrack, formatInvitation,
  get playing() { return transport.playing; },
  get looping() { return !!(transport.playing && cur && (transport.session?.requested || transport.song) === cur.song); },
  unlock, note, strum: strumChord, chunk: chunkStroke, drum, hit, drumAt, noteAt, playPlan, clock, clickVoice, stopNotes, setVolume, primeVoice, bend, damp, lastSlot: () => lastSlotUsed,
  drumsHeard, styleBeat, gridFor, fitBeat, regrid, beatOrigin, beatKept, VEL, mountRhythm: null, loadRhythm, kitIcon, KIT_ABOUT, KIT_NAME,
  TEMPLATES: TEMPLATES.map((t) => ({ id: t.id, name: t.name, desc: t.desc, genre: t.genre })),
  barIssue, get songs() { return prefs.songs; }, get songId() { return prefs.songId; },
  loadedInsts: () => instOrder.slice(), INST_KEEP, recorder,
  keepNewSong, rescueSong, soundingMarks, soundingSections, soundingTokens, loopExportLimit, loopTempos,
  get unsavedSong() { return drafts.get(prefs.songId) || drafts.values().next().value || recovered.values().next().value || null; },
  settled,
  get writeConflict() { return writeConflict; },
  clearWriteConflict() { writeConflict = null; emit(); },
  // Discard can win while another tab owns the write lock. Check the
  // originating preview inside the lock, before inserting or selecting.
  commitPreview: (song, current = () => true, beat = null) => exclusive(()=>current() ? keepNewSong(song, beat) : null),
  commitDelete: id => exclusive(()=>deleteSong(id)),
  commitDraft: draft => exclusive(()=>draft.conflict ? rescueSong(draft.id,draft.key) : saveSong(draft.id,draft.song)),
  TEMPLATE_GENRE, newSongId, newSong, saveSong, deleteSong, useSong, usePlayers, barSeconds, defaultBand, METERS, STYLE_GENRE, RHYTHMS, RHYTHM_GENRES, playSong, romanOf, ensureBandText, ensureCatalogue, catalogueReady: () => bandCatDone, useOf, useText, chordOf, sectionTokens, ivTonic, exportMidi, exportWav, renderSong,
  get songPlaying() { return transport.playing && cur && cur.mode === 'song' && (transport.session?.requested || transport.song) === cur.song; },
  saveBeat(id, beat, lazy) {
    if (beatSaveT) { clearTimeout(beatSaveT); if (flushBeat.id !== id) flushBeat(); }
    const prior = beatSaveT ? flushBeat.prior : prefs.beats[id];
    prefs.beats = { ...prefs.beats, [id]: beat };
    flushBeat = () => {
      beatSaveT = 0;
      updatePrefs(b => { b.beats = { ...b.beats, [id]: beat }; }, before => {
        before.beats[id] = prior;
      });
    };
    flushBeat.id = id;
    flushBeat.prior = prior;
    if (lazy) beatSaveT = setTimeout(flushBeat, 400); else flushBeat();
  },
  deleteBeat(id) {
    const prior = beatSaveT && flushBeat.id === id ? flushBeat.prior : prefs.beats[id];
    if (beatSaveT && flushBeat.id === id) { clearTimeout(beatSaveT); beatSaveT = 0; }
    updatePrefs(base => {
      delete base.beats[id];
      if (base.beatId === id) base.beatId = null;
    }, before => { before.beats[id] = prior; });
  },
  useBeat(id) { updatePrefs((b) => { b.beatId = id; return b; }); },
  /** Taps and auditions while the band is stopped play the chosen kit, once it has loaded. */
  refreshVoice() { const k = kitId(prefs.players.drums.kit); return Promise.all([...ensureKits({ drums: { on: true, kit: k } }), ...(isMachine(k) ? [ensureSynth().catch(() => {})] : [])]).catch(() => {}).then(() => { if (!transport.playing && voiceReady === true) transport.configure(voiceSong()); }); },
  subscribe(f) { listeners.add(f); return () => listeners.delete(f); },
  library: PROGRESSIONS_LIB, GENRES, RARITY, progById, search: searchProgressions, ivForm, ivNumeral, chordsIn, tonicName, changeNames, rnToken,
  status: () => transport.status,
  setRig(rigId) { updatePrefs((b) => { b.rig = rigId || null; return b; }); try { window.IntervalAmp?.setRig?.(rigId || null); } catch (e) {} },
  setSoloist(level) { try { transport.post({ type: 'soloist', level: Math.max(0, Math.min(1, +level || 0)) }); } catch (e) {} },
  setBleed(amount) { const v = Math.max(0, Math.min(0.25, +amount || 0)); updatePrefs((b) => { b.bleed = v; return b; }); try { transport.post({ type: 'config', bleed: v }); } catch (e) {} },
  getBleed: () => (prefs && typeof prefs.bleed === 'number' ? prefs.bleed : 0.075),
  getEngine: () => ((prefs && prefs.engine) === 'classic' ? 'classic' : 'v2'),
  ensureBandV2,
  bandV2Status: () => (typeof window !== 'undefined' && window.IntervalBandV2?.status ? window.IntervalBandV2.status() : { ready: false }),
  setEngine(mode) {
    const clean = mode === 'v2' ? 'v2' : 'classic';
    updatePrefs((b) => { b.engine = clean; return b; });
    emit();
    if (clean === 'v2' && !window.IntervalBandV2) {
      return ensureBandV2().then((v2) => {
        if (transport.playing) updateLoop({});
        emit();
        return { engine: clean, ready: !!v2 };
      }).catch(() => ({ engine: clean, ready: false }));
    }
    if (transport.playing) updateLoop({});
    return Promise.resolve({ engine: clean, ready: clean === 'classic' || !!window.IntervalBandV2 });
  },
  getRigs: () => (window.IntervalAmp && window.IntervalAmp.getRigs ? window.IntervalAmp.getRigs() : null),
  ensureRigs: () => (window.IntervalAmp && window.IntervalAmp.ensureRigs ? window.IntervalAmp.ensureRigs() : Promise.resolve(null)),
  tweakRig: (p, v) => (window.IntervalAmp && window.IntervalAmp.tweakRig ? window.IntervalAmp.tweakRig(p, v) : null),
  resetRig: () => (window.IntervalAmp && window.IntervalAmp.resetRig ? window.IntervalAmp.resetRig() : null),
  getRigState: () => (window.IntervalAmp && window.IntervalAmp.getRigState ? window.IntervalAmp.getRigState() : null),
  getRigSchema: () => (window.IntervalAmp && window.IntervalAmp.getRigSchema ? window.IntervalAmp.getRigSchema() : null),
  saveUserRig: (name) => (window.IntervalAmp && window.IntervalAmp.saveUserRig ? window.IntervalAmp.saveUserRig(name) : null),
  deleteUserRig: (id) => (window.IntervalAmp && window.IntervalAmp.deleteUserRig ? window.IntervalAmp.deleteUserRig(id) : false),
  brainTelemetry: () => (window.IntervalBrain ? window.IntervalBrain.lastTelemetry : null),
  explainBar: (barIdx, segment) => {
    const B = window.IntervalBrain, p = transport.playing ? transport.position() : null;
    const t = p?.arr?.brain || B?.lastTelemetry;
    if (!B?.explainBar || !t) return null;
    const seg = segment ?? (p?.mark?.bar === barIdx ? p.mark.seg : 0) ?? 0;
    const index = (t.barSegOffset?.[barIdx] ?? barIdx) + seg;
    return t.analysis[index]?.bar === barIdx ? B.explainBar(t.analysis, t.expr, index) : null;
  },
  setSpice(level) { const v = Math.max(0, Math.min(2, Math.round(Number(level) || 0))); updatePrefs((b) => { b.spice = v; return b; }); },
  getSpice: () => (prefs && prefs.spice ? prefs.spice : 0),
  guideTones: () => { const B = window.IntervalBrain, t = B && B.lastTelemetry; return t && t.guides ? t.guides : null; },
  getArc: () => {
    if (typeof _conductor !== 'undefined' && _conductor) return _conductor.getState().arc || 'flat';
    return (prefs && prefs.arc) || 'flat';
  },
  setArc(arcName) {
    const clean = arcName === 'off' ? 'flat' : (['flat', 'live', 'swell', 'verse-chorus', 'breakdown', 'peak-release'].includes(arcName) ? arcName : 'flat');
    updatePrefs((b) => { b.arc = clean; return b; });
    const apply = () => {
      const B = window.IntervalBrain;
      if (!B || !B.EnergyConductor) return null;
      if (!window.__ivConductor) window.__ivConductor = new B.EnergyConductor();
      _conductor = window.__ivConductor;
      if (clean === 'flat') _conductor.reset();
      else _conductor.setArc(clean);
      return _conductor.getState();
    };
    const res = apply();
    if (!res && typeof document !== 'undefined' && clean !== 'flat') {
      try {
        const sc = document.createElement('script');
        sc.src = new URL('music-brain.js?v=@@HASH:music-brain.js@@', document.baseURI).href;
        sc.onload = () => { apply(); emit(); };
        document.head.appendChild(sc);
      } catch (e) {}
    }
    return res || { arc: clean, state: 'groove', intensity: 0.55, energyDelta: 0 };
  },
  pushIntensity(sample) {
    const B = window.IntervalBrain;
    if (!B || !B.EnergyConductor) return null;
    if (!window.__ivConductor) window.__ivConductor = new B.EnergyConductor();
    _conductor = window.__ivConductor;
    return _conductor.observePlayer(sample);
  },
  conductorState: () => (typeof _conductor !== 'undefined' && _conductor ? _conductor.getState() : { arc: (prefs && prefs.arc) || 'flat', state: 'groove', intensity: 0.55, energyDelta: 0 }),
  habitReport: () => (window.__ivLastHabits ? window.__ivLastHabits.diagnose() : null),
  practiceDrill(drill) {
    const B = window.IntervalBrain;
    const d = drill || (B && B.generateRemediationDrill ? B.generateRemediationDrill(window.__ivLastHabits ? window.__ivLastHabits.diagnose() : 'polish') : null);
    if (!d) return null;
    if (typeof d.spice === 'number') updatePrefs((b) => { b.spice = d.spice; return b; });
    try {
      playLoop({ tonic: d.tonic || 'C', scale: 'major', tempo: d.tempo || 100, bars: d.bars || ['ii', 'V', 'I', 'vi'], title: d.title || 'Remediation Drill', style: d.style || 'jazz', players: lineup(d.style || 'jazz', prefs.players), source: 'drill' });
    } catch (e) {}
    return d;
  },
  mods: { theory: __mods.theory, songs: __mods.songs, styles: __mods.styles, arranger: __mods.arranger },
};

return {  };
})();

})();
