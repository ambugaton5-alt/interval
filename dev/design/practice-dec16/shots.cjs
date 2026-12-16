'use strict';
// Pictures of real states. node shots.cjs <folder> [name filter]
const {chromium} = require('playwright'), path = require('node:path'), fs = require('node:fs');
const out = process.argv[2], only = process.argv[3], page0 = 'file:///' + path.join(__dirname, 'Interval-Practice.html').replace(/\\/g, '/');
const SIZES = {phone: [390, 844], desk: [1366, 768], small: [360, 640], tiny: [320, 568], chris: [412, 749], side: [808, 325], ultra: [3440, 1440]};
// name: [size, theme, route, optional steps]
const bar = n => p => p.waitForFunction(n => !__iv.S.count && __iv.S.info && __iv.S.bar === n && __iv.S.beat === 1 && __iv.Band.playing, n, {timeout: 30000});
const play = async p => { await p.click('[data-do=play]'); };
const at = n => async p => { await p.click(`[data-bar="${n}"]`); await p.waitForTimeout(80); await p.click('[data-do=stop]').catch(() => {}); };
const rolling = n => async p => { await play(p); await bar(n)(p); };
const open = s => async p => { await p.click(`[data-sheet=${s}]`); await p.waitForTimeout(250); };
const LIST = [
  ['article', 'phone', 'library/f-minor'], ['routine', 'phone', 'practice'], ['library', 'phone', 'library'],
  ['compare', 'phone', 'practice/compare'], ['compare-isolate', 'phone', 'practice/compare', async p => { await p.click('[data-flip=alone]'); await p.click('[data-chord=Fm]'); await p.waitForTimeout(350); }],
  ['repeat', 'phone', 'practice/repeat', rolling(3)], ['improvise', 'phone', 'practice/improvise', rolling(3)], ['transfer', 'phone', 'practice/transfer', rolling(3)], ['jam', 'phone', 'jam', rolling(0)],
  ['explain', 'phone', 'practice/repeat', open('explain')], ['options', 'phone', 'practice/repeat', open('options')], ['ideas', 'phone', 'practice/improvise', open('ideas')],
  ['compare', 'desk', 'practice/compare'], ['repeat', 'desk', 'practice/repeat', rolling(3)], ['improvise', 'desk', 'practice/improvise', rolling(3)], ['transfer', 'desk', 'practice/transfer', rolling(3)], ['jam', 'desk', 'jam', rolling(0)], ['article', 'desk', 'library/f-minor'],
  ['repeat', 'small', 'practice/repeat', rolling(3)], ['improvise', 'small', 'practice/improvise', rolling(3)], ['compare', 'small', 'practice/compare'], ['transfer', 'tiny', 'practice/transfer', rolling(3)], ['repeat', 'tiny', 'practice/repeat', rolling(2)],
  ['repeat', 'chris', 'practice/repeat', rolling(3)], ['improvise', 'chris', 'practice/improvise', rolling(3)], ['repeat', 'side', 'practice/repeat', rolling(3)], ['compare', 'side', 'practice/compare'], ['repeat', 'ultra', 'practice/repeat', rolling(3)]
];
(async () => {
  fs.mkdirSync(out, {recursive: true});
  const b = await chromium.launch({channel: 'chrome', args: ['--mute-audio', '--autoplay-policy=no-user-gesture-required']});
  try {
    const jobs = LIST.flatMap(x => ['day', 'night'].map(t => [...x.slice(0, 2), t, ...x.slice(2)])).filter(([n, s, t]) => !only || new RegExp(only).test(`${n}-${s}-${t}`));
    await Promise.all([0, 1, 2, 3].map(async () => {
      for (let j; (j = jobs.shift());) {
        const [name, size, theme, route, act] = j, [width, height] = SIZES[size];
        const c = await b.newContext({viewport: {width, height}, deviceScaleFactor: size === 'ultra' ? 1 : 2, hasTouch: size !== 'desk' && size !== 'ultra'});
        const p = await c.newPage(); p.on('pageerror', e => console.log('ERROR', name, size, e.message)); p.on('console', m => m.type() === 'error' && console.log('CONSOLE', name, m.text()));
        await p.addInitScript(t => localStorage.setItem('iv.practice-dec16', JSON.stringify({theme: t})), theme);
        await p.goto(page0 + '#/' + route); await p.evaluate(() => Promise.all([document.fonts.ready, __iv.Band.ready()]));
        try { if (act) await act(p); else await p.waitForTimeout(150); } catch (e) { console.log('STEP', name, size, e.message.split('\n')[0]); }
        await p.screenshot({path: path.join(out, `${name}-${size}-${theme}.png`)}); await c.close();
      }
    }));
  } finally { await b.close(); }
})();
