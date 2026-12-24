// Today's set on Stand, Practice home and inside a drill, against dev/design/today-set.md's seven checks.
// Reads only. Each fixture is a fresh temporary profile seeded through localStorage before the app boots.
//   node today-review.mjs <out-dir>      (cwd = the site root to serve)
import {serveStatic, launch} from './cdp.mjs'
import fs from 'node:fs'
const out = process.argv[2]; fs.mkdirSync(out, {recursive: true})
const site = await serveStatic(process.cwd())
const d = new Date(), day = [d.getFullYear(), d.getMonth() + 1, d.getDate()].join('-'), ago = n => Date.now() - n * 864e5
const base = {v: 3, x: {}, listen: {}, courses: {}}
const plan = (...q) => ({d: day, q})
const FIX = {
  'new': null,
  returning: {...base, x: {
    'find-note': {lv: 3, at: ago(3), L: {1: {n: 2, last: [8, 8], best: [8, 8], at: ago(6)}, 2: {n: 2, last: [7, 8], best: [7, 8], at: ago(4)}, 3: {n: 1, last: [5, 8], best: [5, 8], at: ago(3)}}},
    shapes: {lv: 3, at: ago(1), L: {3: {n: 1, last: [3, 8], best: [3, 8], at: ago(1)}}},
    'hear-degree': {lv: 2, at: ago(2), L: {1: {n: 1, last: [8, 8], best: [8, 8], at: ago(5)}, 2: {n: 1, last: [6, 8], best: [6, 8], at: ago(2)}}}}},
  started: {...base, today: plan({ex: 'find-note', lv: 1, why: 'Not tried yet', done: false, started: true}, {ex: 'hear-degree', lv: 1, why: 'Not tried yet', done: false}, {ex: 'play-back', lv: 1, why: 'To end on music', done: false})},
  oneDone: {...base, today: plan({ex: 'find-note', lv: 1, why: 'Not tried yet', done: true}, {ex: 'hear-degree', lv: 1, why: 'Not tried yet', done: false}, {ex: 'play-back', lv: 1, why: 'To end on music', done: false})},
  allDone: {...base, today: plan({ex: 'find-note', lv: 1, done: true}, {ex: 'hear-degree', lv: 1, done: true}, {ex: 'play-back', lv: 1, done: true})},
}
const init = (th, rec) => `try{localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'${th}'}));${rec ? `if(!localStorage.getItem('interval.practice.v3'))localStorage.setItem('interval.practice.v3',${JSON.stringify(JSON.stringify(rec))});` : ''}}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
const read = pre => `(()=>{
  const place=document.querySelector('.iv-place:not([hidden])')||document;
  const seen=e=>{const s=getComputedStyle(e),b=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&b.width>1&&b.height>1};
  const card=place.querySelector('.iv-daily');
  const rows=[...place.querySelectorAll('[data-k^="${pre}-today-row-"]')].map(a=>({text:a.innerText.replace(/\\s+/g,' ').trim(),href:a.getAttribute('href'),cur:a.getAttribute('aria-current')}));
  const act=[...place.querySelectorAll('[data-k="${pre}-today"]')].filter(seen).map(b=>({label:b.innerText.trim(),filled:/is-primary/.test(b.className),r:[Math.round(b.getBoundingClientRect().top),Math.round(b.getBoundingClientRect().bottom)]}));
  const filled=[...place.querySelectorAll('.iv-btn.is-primary,.is-primary')].filter(seen).map(b=>(b.getAttribute('data-k')||'')+':'+b.innerText.trim().slice(0,24));
  const chg=[...place.querySelectorAll('[data-k^="${pre}-chg-"]')].filter(seen).length;
  const chip=document.querySelector('[data-live-tempo] b');
  const words=(place.innerText.match(/\\b(session|Start set|Carry on|Continue session|room|rooms)\\b/gi)||[]);
  return {heading:card&&card.querySelector('h2')?card.querySelector('h2').innerText:null,meta:card&&card.querySelector('.iv-daily-meta')?card.querySelector('.iv-daily-meta').innerText:null,
    aria:card&&card.querySelector('ol')?card.querySelector('ol').getAttribute('aria-label'):null,rows,act,filled,chg,chip:chip?chip.textContent:null,words,vb:innerHeight}})()`
const drill = `(()=>{const b=document.querySelector('.iv-x3-todaybar');const chip=document.querySelector('[data-live-tempo] b');return {hash:location.hash,bar:b&&!b.hidden?b.innerText.replace(/\\s+/g,' ').trim():null,items:b?[...b.querySelectorAll('li')].map(li=>li.textContent+(li.classList.contains('is-done')?' ✓':'')+(li.classList.contains('is-now')?' •':'')):[],chip:chip?chip.textContent:null,prompt:(document.querySelector('.iv-pr-prompt')||{}).textContent||''}})()`
const report = {}
for (const [w, h, th] of [[412, 749, 'light'], [1366, 768, 'dark']]) {
  for (const [name, rec] of Object.entries(FIX)) {
    const chrome = await launch({width: w, height: h})   // one profile per fixture: storage must start empty
    try {
      const R = report[`${name} ${w}x${h} ${th}`] = {}
      const p = await chrome.page(site.url + `index.html?t=${name}${w}#/stand`, {width: w, height: h, mobile: w < 900, init: init(th, rec)})
      await p.wait(`!!document.querySelector('[data-k="stand-today-row-0"]')`, {timeout: 15000}); await p.sleep(1200)
      R.stand = await p.eval(read('stand')); await p.shot(`${out}/${name}-stand-${w}x${h}-${th}.png`)
      if (name === 'new') {           // check 4: change a round on Stand, Practice must show the swap
        await p.eval(`document.querySelector('[data-k="stand-chg-0"]').click()`); await p.sleep(500)
        R.standChanged = await p.eval(read('stand'))
      }
      await p.eval(`location.hash='#/practice'`); await p.wait(`!!document.querySelector('.iv-place:not([hidden]) [data-k="pr-today-row-0"]')`, {timeout: 15000}); await p.sleep(900)
      R.practice = await p.eval(read('pr')); await p.shot(`${out}/${name}-practice-${w}x${h}-${th}.png`)
      if (name === 'allDone') {       // check 5: Again builds a new plan and both places show it
        await p.eval(`document.querySelector('.iv-place:not([hidden]) [data-k="pr-today"]').click()`); await p.sleep(600)
        R.practiceAgain = await p.eval(read('pr'))
        await p.eval(`location.hash='#/stand'`); await p.sleep(1200); R.standAgain = await p.eval(read('stand'))
      } else {                        // Start / Resume opens the plan's first unfinished round
        await p.eval(`document.querySelector('.iv-place:not([hidden]) [data-k="pr-today"]').click()`)
        await p.wait(`/practice\\/[a-z-]+\\?/.test(location.hash)&&!!document.querySelector('.iv-x3-stage')`, {timeout: 15000}); await p.sleep(2500)
        R.drill = await p.eval(drill); await p.shot(`${out}/${name}-drill-${w}x${h}-${th}.png`)
        await p.eval(`location.hash='#/stand'`); await p.sleep(1500); R.standAfterOpen = await p.eval(read('stand'))
      }
      R.errors = p.errors.slice(0, 5)
      await p.close()
    } finally { await chrome.close() }
  }
}
site.close()
fs.writeFileSync(`${out}/today-review.json`, JSON.stringify(report, null, 1))
const row = r => r.rows.map(x => x.text + ' → ' + x.href.replace('#/practice/', '')).join(' ‖ ')
for (const [k, R] of Object.entries(report)) {
  console.log('\n== ' + k)
  for (const [s, v] of Object.entries(R)) {
    if (s === 'errors') { if (v.length) console.log('  errors', v); continue }
    if (s === 'drill') { console.log('  drill   ', v.hash, '|', v.bar, '|', v.items.join(', '), '| chip', v.chip); continue }
    console.log('  ' + s.padEnd(15), '[' + v.heading + '] ' + v.meta + ' | chip ' + v.chip + ' | actions ' + JSON.stringify(v.act) + ' | filled ' + JSON.stringify(v.filled) + ' | change ' + v.chg + (v.words.length ? ' | WORDS ' + v.words.join(',') : ''))
    console.log('  ' + ''.padEnd(15), row(v))
    if (v.aria) console.log('  ' + ''.padEnd(15), 'aria: ' + v.aria)
  }
}
