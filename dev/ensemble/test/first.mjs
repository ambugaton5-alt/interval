// The first second of the first Play. Chrome refreshes its dropout count about once a second,
// so this waits for the count to settle after loading, and only then presses Play.
//   node dev/ensemble/test/first.mjs [slowdown] [small]
import fs from 'node:fs'; import { chrome } from './chrome.mjs'; const slow = +(process.argv[2] || 1), small = process.argv.includes('small'), rows = [];
const PLAY = [['shuffle', '| A7 | D7 | A7 | E7 |', 114], ['gallop', '| E5 | C5 | D5 | E5 |', 154], ['neosoul', '| Dm9 | G7sus4 | Cmaj9 | Am9 |', 84], ['swing', '| Gm9 | C13 | Fmaj9 | D7 |', 120], ['soul68', '| Eb | Gm | Ab | Bb7 |', 58], ['funk', '| Em7 | A9 | Em7 | A9 |', 104]];
for (const [style, text, bpm] of PLAY) { // a fresh browser each time, so nothing is warm
  const c = await chrome({ port: 41752 }), cd = await c.cx.newCDPSession(c.pg); await cd.send('Emulation.setCPUThrottlingRate', { rate: slow }); await c.pg.goto(c.at + '/dev/ensemble/test/blank.html');
  const r = await c.pg.evaluate(async ([style, text, bpm, small]) => { const { Band } = await import('/dev/src/ensemble/live/client.mjs'), b = new Band({ small }), wait = ms => new Promise(r => setTimeout(r, ms)), q = () => { const s = b.ctx.playbackStats || b.ctx.playoutStats; return [s.underrunEvents, Math.round(s.underrunDuration * 1000)]; };
    const t0 = performance.now(); await b.start(); await b.load({ text, bpm, style, seed: 9001, seconds: 60 }); const ready = performance.now() - t0; await wait(2600); const a = q(); await b.play(); await wait(3200); const z = q(); await b.edit('set', { style: style === 'swing' ? 'rock' : 'swing' }); await wait(9000); const y = q(); await b.stop(); return { readyMs: Math.round(ready), loading: a, firstSeconds: [z[0] - a[0], z[1] - a[1]], styleChange: [y[0] - z[0], y[1] - z[1]], late: b.late, problems: b.problems }; }, [style, text, bpm, small]);
  rows.push({ style, ...r }); console.log(style, JSON.stringify(r)); await c.close();
}
{ const f = 'dev/ensemble/out/listen/first.json', was = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {}; was[small ? `light x${slow}` : `full x${slow}`] = rows; fs.writeFileSync(f, JSON.stringify(was, null, 1)); }
