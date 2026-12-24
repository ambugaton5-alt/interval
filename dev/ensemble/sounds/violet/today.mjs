// The same two pieces on the app's own strings, through the app's own export, in a throwaway Chrome.
// Notes carry exactly what the app's arranger gives a bowed note: how it is bowed, the section's recorded dynamic, and a quick start.
//   node dev/ensemble/sounds/violet/today.mjs
import fs from 'node:fs';
import { serve, chrome, pull, sleep } from '../../incumbent/harness.mjs';
const WORK = 'G:/interval-violet/work';
const at = (loud, t) => { let i = 0; while (i < loud.length - 2 && loud[i + 1][0] <= t) i++; const [a, x] = loud[i], [b, y] = loud[i + 1]; return x + (y - x) * Math.min(1, Math.max(0, (t - a) / (b - a || 1))); };
function events(S) {
  const ev = [];
  for (const v of S.voices) v.forEach((x, i) => {
    const short = x.how === 'x', next = v[i + 1], cc = at(S.loud, x.t + Math.min(.2, x.d / 2)), vel = .35 + .6 * cc / 127;
    const joined = next && 'lp'.includes(next.how) && Math.abs(next.t - x.t - x.d) < .001;
    const t = x.t + S.lead, end = short ? t + Math.min(x.d * .5, .16) : t + x.d + (joined ? .03 : -.02);
    ev.push({ t, inst: 'keys', k: 'on', n: x.n, v: vel, art: short ? 'spic' : 'sus', lv: cc < 70 ? .4 : .9, ...(!short && { sk: 1 }) }, { t: end, t0: t, inst: 'keys', k: 'off', n: x.n, ...(short && { art: 'spic' }) });
  });
  return ev.sort((a, b) => a.t - b.t);
}
async function inPage(ev, seconds, bpm, dry) {
  const B = window.IntervalBand, songs = B.mods.songs, th = B.mods.theory;
  await Promise.all([B.ensureRigs(), B.ensureTracksV2(), window.IntervalRhythm?.feelReady]);
  const key = { tonic: 'D', mode: 'minor' }, bars = Math.ceil(seconds * bpm / 240) + 1;
  let song = songs.normalizeSong(songs.song('Strings test', 'D', 'minor', 'disco', '4/4', [songs.section('A', { bars: Array.from({ length: bars }, () => [th.parseChord('Dm7', key)]) }, bars, 3)], { tempo: bpm }));
  song.band.keys = { ...song.band.keys, on: true, voice: 'strings', part: 'pad' };
  B.setPrefs({ style: song.style, engine: 'v2', arc: 'flat', moments: 'off', rig: null });
  B.usePlayers(song.band); await B.ensureSounds(song.band, 60000, null, { offline: true });
  let info;
  await B.renderSong(song, {}, undefined, { stems: async (s, plan, config, pass) => {
    plan.events.length = 0; plan.events.push(...ev); plan.length = seconds;
    const c = structuredClone(config); if (dry) { c.room = 0; c.bleed = 0; }
    const r = await pass(c); window.__wav_x = new Uint8Array(await r.blob.arrayBuffer());
    info = { room: r.room, voices: c.voices, mix: c.mix, set: c.room, inst: { ...B.instState } }; return { blob: null };
  } });
  return info;
}
const server = await serve(), browser = await chrome();
try {
  fs.mkdirSync(WORK + '/today', { recursive: true });
  for (const p of ['line', 'chords']) for (const dry of [true, false]) {
    const S = JSON.parse(fs.readFileSync(`${WORK}/${p}.json`)), page = await browser.page(server.base + 'index.html', "try{localStorage.setItem('interval.quality.audio','studio');localStorage.setItem('interval.tour.v1','done')}catch(e){}");
    for (let i = 0; !(await page.eval('!!(window.IntervalBand?.renderSong && window.IntervalBand.mods)').catch(() => false)); i++) { await sleep(100); if (i > 300) throw Error('Interval did not load'); }
    const info = await page.call(inPage.toString(), events(S), S.lead + S.seconds + 1.5, S.bpm, dry);
    fs.writeFileSync(`${WORK}/today/${p}${dry ? '-dry' : ''}.wav`, await pull(page, '__wav_x'));
    console.log(p, dry ? 'dry' : 'as the app plays it', JSON.stringify({ room: info.room, keys: info.voices?.keys, strings: info.inst?.strings, vol: info.mix?.keys }), page.console.filter(x => /error|fail|exception/i.test(x)).slice(0, 3));
    await page.shut();
  }
} finally { await browser.close(); await server.close(); }
