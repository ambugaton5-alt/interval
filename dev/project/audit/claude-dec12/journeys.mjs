// Claude's checkpoint journeys at 412 x 749. Read-only: fresh profiles, sw.js refused.
import {serveStatic, launch} from './cdp.mjs'
import fs from 'node:fs'; import path from 'node:path'
const out = process.argv[2]; fs.mkdirSync(out, {recursive: true})
const site = await serveStatic(process.cwd())
const W = 412, H = 749, log = {}
const DONE = `try{localStorage.setItem('interval.tour.v1','done')}catch(e){};Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
const COLD = `Object.defineProperty(navigator,'mediaDevices',{value:undefined})`
const txt = `(document.querySelector('[role=dialog]:not([hidden])')||document.querySelector('.iv-place:not([hidden])')||document.body).innerText.replace(/\\s+/g,' ').slice(0,900)`
const click = k => `(()=>{const e=[...document.querySelectorAll('[data-k="${k}"]')].find(e=>e.getBoundingClientRect().width);if(!e)return 'missing ${k}';e.click();return 'ok'})()`
const clickText = t => `(()=>{const e=[...document.querySelectorAll('button,a,[role=button]')].find(e=>e.getBoundingClientRect().width&&e.innerText.trim().startsWith(${JSON.stringify(t)}));if(!e)return 'missing';e.click();return e.dataset.k||e.innerText.trim().slice(0,30)})()`
async function run(name, init, route, steps) {
  const chrome = await launch({width: W, height: H})
  try {
    const p = await chrome.page(site.url + 'index.html#/' + route, {width: W, height: H, mobile: true, scale: 1, init})
    await p.sleep(2800); log[name] = []
    for (const [i, s] of steps.entries()) {
      const r = s.js ? await p.eval(s.js) : null
      if (s.key) for (const k of [].concat(s.key)) { await p.send('Input.dispatchKeyEvent', {type: 'keyDown', key: k, code: k, windowsVirtualKeyCode: k === 'Tab' ? 9 : 13}); await p.send('Input.dispatchKeyEvent', {type: 'keyUp', key: k, code: k, windowsVirtualKeyCode: k === 'Tab' ? 9 : 13}) }
      await p.sleep(s.wait ?? 1500)
      const entry = {step: s.label, result: r, text: await p.eval(txt), hash: await p.eval('location.hash')}
      if (s.probe) entry.probe = await p.eval(s.probe)
      log[name].push(entry)
      if (s.shot !== false) await p.shot(path.join(out, `${name}-${i}.png`))
    }
    log[name].errors = p.errors
  } finally { await chrome.close() }
}
const FOCUS = `(()=>{const e=document.activeElement;const cs=getComputedStyle(e);return {k:e.dataset?.k,tag:e.tagName,name:(e.getAttribute('aria-label')||e.innerText||'').trim().slice(0,30),outline:cs.outlineStyle+' '+cs.outlineWidth+' '+cs.outlineColor,shadow:cs.boxShadow.slice(0,60)}})()`
try {
  await run('first-run', COLD, 'stand', [
    {label: 'cold open'},
    {label: 'tap Guitar', js: clickText('Guitar')},
    {label: 'tap primary', js: `(()=>{const d=document.querySelector('[role=dialog]');const b=d&&[...d.querySelectorAll('button')].filter(b=>b.getBoundingClientRect().width);return b?b.map(b=>b.innerText.trim()).join(' | '):'no dialog'})()`, shot: false},
  ])
  await run('stand-set', DONE, 'stand', [
    {label: 'Start today’s set', js: click('stand-today'), wait: 2500},
    {label: 'after 6 s', wait: 6000},
  ])
  await run('practice-session', DONE, 'practice', [
    {label: 'Start session', js: click('pr-today'), wait: 2500},
  ])
  await run('jam-write', DONE, 'jam', [
    {label: 'Write', js: click('jam-mode:write')},
    {label: 'Play pressed', js: `(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^play$/i.test((b.getAttribute('aria-label')||'').trim())&&b.getBoundingClientRect().width);if(!b)return 'no play';b.click();return b.dataset.k||'play'})()`, wait: 3000},
  ])
  await run('keyboard', DONE, 'stand', Array.from({length: 8}, (_, i) => ({label: 'Tab ' + (i + 1), key: 'Tab', wait: 250, probe: FOCUS, shot: i === 7})))
  await run('b03', DONE, 'library/B03', [
    {label: 'body', probe: `document.querySelector('.iv-place:not([hidden])').innerText.slice(0,6000)`, shot: false},
  ])
} finally { site.close() }
fs.writeFileSync(path.join(out, 'journeys.json'), JSON.stringify(log, null, 2) + '\n')
