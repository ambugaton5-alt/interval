'use strict';
// node tools/race.cjs portA portB [rounds]   two versions of the engine, one browser at a time and turn about, so that other work on the card weighs on both alike: milliseconds for one path per pixel, middle of the rounds
const { open } = require('./chrome.cjs'), nap = ms => new Promise(r => setTimeout(r, ms)), mid = a => [...a].sort((x, y) => x - y)[a.length >> 1];
const within = (p, ms, what) => Promise.race([p, nap(ms).then(() => { throw new Error('no answer in ' + ms / 1000 + ' s: ' + what); })]);
(async () => {
  const ports = process.argv.slice(2, 4), n = +(process.argv[4] || 3), kinds = ['paper', 'clay', 'glow'], r = ports.map(() => Object.fromEntries(kinds.map(k => [k, []]))); let lost = 0;
  for (let i = 0; i < n; i++) for (const k of i % 2 ? [1, 0] : [0, 1]) {
    const c = await within(open(`http://127.0.0.1:${ports[k]}/engine.html?mute&only`, { w: 3440, h: 1440 }), 20000, 'opening ' + ports[k]);
    try {
      let up = false; for (let j = 0; j < 200 && !up; j++) { up = await within(c.eval('!!(document.body.dataset.ready && face.cur && face.cur.shown >= 24)').catch(() => false), 5000, 'loading ' + ports[k]); if (!up) await nap(100); } if (!up) throw new Error(ports[k] + ' never got to 24 paths');
      await c.eval('face.state.hold=true'); await nap(500); for (const kind of kinds) for (let j = 0; j < 3; j++) r[k][kind].push((await within(c.eval(`face.test('${kind}')`), 20000, kind + ' on ' + ports[k])).ms);
    } catch (e) { lost++; console.log('round ' + (i + 1) + ' lost: ' + e.message.split('\n')[0]); if (c.log.length) console.log('  ' + c.log.slice(0, 3).join('\n  ')); }
    await c.close();
  }
  for (const kind of kinds) if (r.every(x => x[kind].length)) console.log(kind.padEnd(6), ports.map((p, k) => `${p}: ${mid(r[k][kind]).toFixed(3)} ms (${Math.min(...r[k][kind]).toFixed(3)} to ${Math.max(...r[k][kind]).toFixed(3)}, ${r[k][kind].length} runs)`).join('   '), ' ratio', (mid(r[1][kind]) / mid(r[0][kind])).toFixed(2)); else console.log(kind, 'has no fair pair');
  console.log('lost', lost); process.exit(0);
})().catch(e => { console.log('STOPPED', e.message); process.exit(1); });
