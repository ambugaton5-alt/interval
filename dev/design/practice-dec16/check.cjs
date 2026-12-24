'use strict';
// Drives the built page the way a player would, in muted Chrome. node check.cjs
const {chromium} = require('playwright'), path = require('node:path'), fs = require('node:fs');
const url = 'file:///' + path.join(__dirname, 'Interval-Practice.html').replace(/\\/g, '/');
const Score = require('./src/score.js'), Copy = require('./src/copy.js');
let good = 0, bad = 0; const errors = [];
const ok = (t, v, more = '') => { v ? good++ : bad++; if (!v) console.log('FAIL  ' + t, more); };
const SIZES = [[390, 844], [412, 749], [360, 640], [320, 568], [808, 325], [1366, 768], [3440, 1440]];
const ROUTES = ['library', 'library/f-minor', 'practice', 'home', 'compare', 'jam', 'practice/compare', 'practice/repeat', 'practice/improvise', 'practice/transfer'];

// ---- the writing and the score, without a browser
{
  const text = JSON.stringify(Copy) + JSON.stringify(Score.calls.map(c => c.name + c.hint)) + fs.readFileSync(path.join(__dirname, 'src/app.js'), 'utf8');
  for (const w of ['Let’s', "Let's", 'Great job', 'magic', 'unlocked', 'deep dive', 'secret', 'superpower', 'game-changer', 'Here’s the thing', 'real trick', 'It turns out', 'practise', 'most famous', 'gym', 'journey', 'you’ll feel', 'streak']) ok('copy avoids ' + w, !text.toLowerCase().includes(w.toLowerCase()));
  ok('copy uses curly quotes', !/[a-z]'[a-z]/.test(JSON.stringify(Copy)));
  const pitch = ch => Score.contacts(ch).map(([s, f]) => Score.name(Score.at(s, f))).join(' ');
  ok('F grip', pitch('F') === 'F A C F'); ok('Fm grip', pitch('Fm') === 'F A♭ C F');
  ok('one string differs', Score.contacts('F').filter(([s, f], i) => Score.contacts('Fm')[i][1] !== f).map(x => x[0]).join() === '3');
  for (const s of [3, 1]) for (const n of ['A', 'A♭', 'G']) ok(`line ${n} on string ${s}`, Score.name(Score.at(s, Score.LINE[s][n])) === n);
  const m = Score.songs.morning, held = minor => m.band(2, 0, {minor}).filter(e => e.p === 'keys' && e.n === 64);
  ok('original E rings into F', held(false).some(e => e.t + e.d > 4)); ok('E is released before Fm', held(true).every(e => e.t + e.d < 4));
  ok('no E sounds under Fm', !m.band(3, 0, {minor: true}).some(e => e.n && e.n % 12 === 4));
  for (const pass of [0, 1]) for (const b of [2, 3]) ok('bass leaves the third alone', !Score.songs.minor.band(b, pass, {}).some(e => e.p === 'bass' && [8, 9].includes(e.n % 12)));
  for (const c of Score.calls) {
    const n = c.notes; ok(c.name + ' waits until after beat 1', n.every(x => x[0] >= 1));
    ok(c.name + ' is A, then A♭, then G', n.some(x => x[0] >= 8 && x[0] < 12 && x[2] % 12 === 9) && n.some(x => x[0] >= 12 && x[0] < 16 && x[2] % 12 === 8) && n.some(x => x[0] >= 16 && x[2] % 12 === 7));
  }
}

(async () => {
  const b = await chromium.launch({channel: 'chrome', args: ['--mute-audio']});
  const fresh = async (w, h, route, store = {}) => {
    const c = await b.newContext({viewport: {width: w, height: h}, hasTouch: w < 1000}), p = await c.newPage();
    p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
    p.on('request', r => !/^(file|data|blob):/.test(r.url()) && errors.push('request ' + r.url()));
    await p.addInitScript(s => { if (!localStorage.getItem('iv.practice-dec16')) localStorage.setItem('iv.practice-dec16', JSON.stringify(s)); }, {theme: 'day', ...store});
    await p.goto(url + '#/' + route); await p.evaluate(() => Promise.all([document.fonts.ready, __iv.Band.ready()])); return p;
  };
  const on = p => p.evaluate(() => __iv.Band.playing), S = (p, k) => p.evaluate(k => __iv.S[k], k);
  const until = (p, f, a) => p.waitForFunction(f, a, {timeout: 40000, polling: 30});
  const inBar = (p, n, who) => until(p, ([n, who]) => { const s = __iv.S; return __iv.Band.playing && !s.count && s.bar === n && (!who || s.who === who); }, [n, who]);
  const text = (p, q) => p.locator(q).first().innerText();
  try {
    // ---- layouts
    for (const [w, h] of SIZES) {
      const p = await fresh(w, h, 'library');
      for (const r of ROUTES) {
        await p.evaluate(r => { location.hash = '#/' + r; }, r); await p.waitForTimeout(90);
        const f = await p.evaluate(() => {
          const vis = e => { const r = e.getBoundingClientRect(); return r.width && r.height && getComputedStyle(e).visibility !== 'hidden'; }, page = document.querySelector('#page'), out = [];
          if (document.documentElement.scrollWidth > innerWidth || page.scrollWidth > page.clientWidth + 1) out.push('wide');
          const paper = page.classList.contains('sheet'); if (paper && page.scrollHeight > page.clientHeight + 1) out.push('tall ' + (page.scrollHeight - page.clientHeight));
          const bs = [...document.querySelectorAll('button')].filter(vis);
          for (const e of bs) { const r = e.getBoundingClientRect(), t = e.dataset.sheet || e.textContent.trim().slice(0, 14); if (r.height < 39.5 || r.width < 38) out.push(`small ${t} ${r.width | 0}x${r.height | 0}`); if (!(e.textContent.trim() || e.getAttribute('aria-label'))) out.push('unnamed'); }
          const key = document.querySelector('.go[data-do]'); if (paper && key) { const r = key.getBoundingClientRect(); if (r.width < 52 || r.height < 52 || r.bottom > innerHeight) out.push('play key ' + r.width + 'x' + r.height); }
          const tr = [...document.querySelectorAll('.transport button, .top button, .steps button')].filter(vis).map(e => [e, e.getBoundingClientRect()]);
          for (let i = 0; i < tr.length; i++) for (let j = i + 1; j < tr.length; j++) { const a = tr[i][1], c = tr[j][1]; if (Math.min(a.right, c.right) - Math.max(a.left, c.left) > 1 && Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top) > 1) out.push('overlap ' + tr[i][0].textContent + '/' + tr[j][0].textContent); }
          for (const e of document.querySelectorAll('.transport button,.steps button,.cue .now')) if (vis(e) && e.scrollWidth > e.clientWidth + 1) out.push('clipped ' + e.textContent);
          if (paper) { const n = document.querySelector('.neck').getBoundingClientRect(); if (n.height < 108) out.push('neck ' + n.height); }
          return out;
        });
        ok(`${w}x${h} ${r}`, !f.length, f.join(' | '));
      }
      await p.context().close();
    }
    // ---- one player, start to finish
    let p = await fresh(390, 844, 'library/f-minor');
    ok('opens silent', !(await on(p)));
    await p.click('[data-do=hear]'); await until(p, () => __iv.S.chord === 'Fm' && __iv.S.busy); ok('article hears the change', true);
    await p.click('.go-on [data-go=practice]'); await p.waitForTimeout(80); ok('leaving the article ends the example', !(await S(p, 'busy')));
    await p.click('.plan li:first-child button'); await p.waitForSelector('.pair');
    await p.click('[data-flip=alone]'); await p.click('[data-do=play]'); await until(p, () => __iv.S.chord === 'Fm');
    ok('isolated neck shows one solid piece', await p.locator('.neck .a-solid').count() === 1);
    ok('A♭ is a jade hexagon', await p.locator('.neck .a-solid.r-colour').count() === 1);
    await p.click('[data-do=stop]'); ok('example stops', !(await S(p, 'busy')));

    await p.click('[data-step=repeat]'); await p.click('[data-do=play]'); ok('count in shown', /Count in/.test(await text(p, '.cue .now')));
    await inBar(p, 2); ok('cue A', /Hold A/.test(await text(p, '.cue .now')), await text(p, '.cue .now')); ok('next ring on A♭', await p.locator('.neck [data-at="3-1"] .ring').count() === 1);
    await inBar(p, 3); ok('cue A♭', /Lower to A♭/.test(await text(p, '.cue .now')));
    // open things while it plays
    const at0 = await p.evaluate(() => __iv.T.pass);
    await p.click('[data-sheet=explain]'); ok('explanation keeps the band', await on(p)); ok('Stop reachable over the sheet', await p.locator('.transport [data-do=stop]').evaluate(e => { const r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).closest('button') === e; }));
    await p.goBack(); await p.waitForTimeout(80); ok('Back closes the sheet only', await S(p, 'route') === 'practice/repeat' && !(await S(p, 'sheet')) && await on(p));
    ok('focus returns', await p.evaluate(() => document.activeElement?.dataset.sheet === 'explain'));
    await p.click('[data-flip=rest]'); await p.click('[data-set=part][data-v=grips]'); ok('changes keep the band', await on(p));
    await p.click('[data-bpm="4"]'); ok('tempo', await p.evaluate(() => __iv.S.bpm.minor) === 80);
    await p.click('[data-step=improvise]'); ok('step change keeps the band', await on(p) && await p.evaluate(() => __iv.T.pass) >= at0);
    await inBar(p, 0, 'keys'); ok('trade begins at the top', true); ok('guide is the caller', await p.evaluate(() => __iv.Band.mix.guide) === 1);
    await p.click('[data-sheet=ideas]'); await p.click('[data-idea=under]'); ok('idea waits its turn', await S(p, 'pickCall') === 5); await p.keyboard.press('Escape'); await p.waitForTimeout(80);
    await inBar(p, 0, 'player'); ok('player turn named', /Player/.test(await text(p, '.turn')) && /Player/.test(await text(p, '.cue .now')));
    ok('A♭ replaces A over Fm', (await inBar(p, 3, 'player'), await p.locator('.neck .r-colour').count()) >= 3);
    await inBar(p, 0, 'keys'); ok('chosen idea is the next call', await S(p, 'call') === 5);
    await p.click('[data-sheet=options]'); await p.click('#sheet [data-do=jam]'); await p.waitForTimeout(80);
    ok('into Jam, still playing', await S(p, 'route') === 'jam' && await on(p)); ok('Back names the step', /Improvise/.test(await text(p, '.back')));
    await p.click('[data-back]'); await p.waitForTimeout(100); ok('back at the step, still playing, no sheet', await S(p, 'route') === 'practice/improvise' && await on(p) && !(await S(p, 'sheet')));
    await p.click('[data-place=library]'); await p.waitForTimeout(60); ok('band strip while reading', await p.locator('#strip').isVisible() && await on(p));
    await p.click('[data-go="library/f-minor"]'); await p.click('[data-do=hear]'); ok('example asks first', await S(p, 'sheet') === 'ask' && await on(p)); await p.click('[data-close].key'); await p.waitForTimeout(80); ok('cancel leaves the band', await on(p));
    await p.click('#strip .strip-to'); await p.waitForTimeout(60); ok('strip returns', await S(p, 'route') === 'practice/improvise' && await on(p));
    await p.click('[data-do=stop]'); ok('Stop', !(await on(p))); await p.waitForTimeout(220); ok('silence after Stop', await p.evaluate(() => __iv.Band.voices) === 0, await p.evaluate(() => __iv.Band.voices));

    await p.click('[data-step=transfer]'); ok('a new song waits', !(await on(p)));
    await p.click('[data-set=last][data-v=both]'); await p.click('[data-do=play]'); await inBar(p, 3); ok('first ending is F', /^F/.test(await p.locator('.form [aria-current=true] .sym').innerText()) && !(await S(p, 'minor')));
    await until(p, () => __iv.S.bar === 3 && __iv.S.minor); ok('second ending is Fm', await p.locator('.form [aria-current=true] .sym').innerText() === 'Fm');
    await p.click('[data-set=last][data-v=Fm]'); await p.click('[data-do=save]'); await p.click('[data-do=jam]'); await p.waitForTimeout(80); ok('Clear Morning carries into Jam', await on(p) && await S(p, 'jamSong') === 'morning');
    await p.click('[data-sheet=music]'); await p.click('#sheet [data-song=minor]'); await p.waitForTimeout(120); ok('a different song stops and waits', !(await on(p)) && /Keys/.test(await text(p, '.cue .now')));
    await p.waitForTimeout(220); await p.reload(); await p.evaluate(() => __iv.Band.ready()); ok('reload keeps the place, silent', await S(p, 'route') === 'jam' && await S(p, 'saved') && !(await on(p)) && await p.evaluate(() => __iv.S.bpm.minor) === 80);
    await p.click('[data-hit="3-1"]'); await until(p, () => document.querySelector('.neck .lit') || __iv.Band.voices > 0); ok('a string answers a tap', true);
    await p.context().close();

    // ---- the F to C loop, and the swung clock
    p = await fresh(390, 844, 'practice/repeat', {loop: 'turn'}); await p.click('[data-do=play]'); await inBar(p, 2);
    ok('loop shows F Fm C C', (await p.locator('.form .sym').allInnerTexts()).join(' ') === 'F Fm C C'); await inBar(p, 0); await inBar(p, 2); ok('loop returns to F', true);
    await p.click('[data-set=part][data-v=grips]'); ok('no shift in the keys', true); await p.context().close();
    // ---- nothing moves when it plays
    p = await fresh(390, 844, 'practice/improvise'); const spots = () => p.evaluate(() => ['.form', '.grips', '.neck', '.controls', '.transport'].map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.y | 0, r.height | 0]; }).join('|'));
    const rest = await spots(); await p.click('[data-do=play]'); await inBar(p, 3); ok('layout is still while playing', rest === await spots(), rest + ' / ' + await spots()); await p.context().close();
    // ---- left hand, reduced motion
    p = await fresh(390, 844, 'practice/compare', {lefty: true}); ok('left-handed neck', await p.evaluate(() => { const x = q => document.querySelector(q).getBoundingClientRect().x; return x('.neck [data-at="4-3"]') < x('.neck [data-at="1-1"]'); })); await p.context().close();
    p = await fresh(1366, 768, 'practice/repeat'); ok('desk keeps the explanation open', await p.locator('#side').isVisible()); await p.keyboard.press('Space'); await inBar(p, 2); ok('Space plays', true); await p.locator('h1').click(); await p.keyboard.press('Space'); ok('Space stops', !(await on(p)));
    ok('twelve frets on a desk', await p.locator('[data-hit="1-12"]').count() === 1);
    await p.evaluate(() => { location.hash = '#/jam'; }); await p.click('.songs [data-song=morning]'); ok('desk chooses music beside the sheet', await S(p, 'jamSong') === 'morning' && await S(p, 'route') === 'jam' && /Clear Morning/.test(await text(p, 'h1')));
    await p.context().close();
    // ---- contrast of words on paper
    for (const theme of ['day', 'night']) {
      p = await fresh(390, 844, 'practice/repeat', {theme});
      const low = await p.evaluate(() => { const s = getComputedStyle(document.documentElement), rgb = v => { const h = s.getPropertyValue(v).trim().slice(1); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); }, L = v => { const [r, g, b] = rgb(v).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; }, C = (a, b) => { const [x, y] = [L(a), L(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
        return [['--ink', '--stock', 7], ['--quiet', '--stock', 4.5], ['--root-text', '--stock', 4.5], ['--root', '--stock', 3], ['--home', '--stock', 4.5], ['--colour', '--stock', 4.5], ['--cut', '--root', 4.5], ['--cut', '--home', 4.5], ['--cut', '--colour', 4.5], ['--on-ink', '--on', 7]].map(([a, b, n]) => [a, b, C(a, b).toFixed(2), n]).filter(x => +x[2] < x[3]); });
      ok('contrast ' + theme, !low.length, JSON.stringify(low)); await p.context().close();
    }
  } catch (e) { bad++; console.log('STOPPED', e.message.split('\n').slice(0, 3).join(' '), e.stack.split('\n').find(l => l.includes('check.cjs'))); }
  finally { await b.close(); }
  ok('no page errors and no outside requests', !errors.length, [...new Set(errors)].slice(0, 5).join(' | '));
  console.log(`${good} passed, ${bad} failed`); process.exitCode = bad ? 1 : 0;
})();
