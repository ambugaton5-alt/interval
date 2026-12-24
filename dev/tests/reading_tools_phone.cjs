// Reading tools on a 412 x 749 phone, on every instrument family.
// Pins the ten Library faults Opus's drafters logged on 17 Dec 2026 (dev/project/handoffs/team/claude.md, "To Astra").
// Raw CDP against installed Chrome: no Playwright. Skips itself where Chrome is missing.
// Usage: node --test dev/tests/reading_tools_phone.cjs
'use strict';
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { existsSync, mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { setTimeout: pause } = require('node:timers/promises');

const root = resolve(__dirname, '../../');
const chrome = [
  process.env.CHROME_PATH, process.env.CHROME,
  ...['ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'].map((k) => join(process.env[k] || '', 'Google/Chrome/Application/chrome.exe')),
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find((f) => f && existsSync(f));
const skip = chrome ? false : 'Chrome not found';

let server, proc, profile, ws, base;
const pending = new Map(), errors = [];
let seq = 0;
const call = (method, params = {}) => new Promise((res, rej) => {
  const t = setTimeout(() => rej(new Error(method + ' timed out')), 30000);
  pending.set(++seq, (m) => { clearTimeout(t); m.error ? rej(new Error(m.error.message)) : res(m.result); });
  ws.send(JSON.stringify({ id: seq, method, params }));
});
const js = async (expression) => {
  const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result.value;
};
const until = async (expression, what, timeout = 20000) => {
  const end = Date.now() + timeout;
  while (Date.now() < end) { try { const v = await js(expression); if (v) return v; } catch (e) {} await pause(120); }
  throw new Error('Timed out waiting for ' + what);
};
const TUNING = { guitar: 'standard', ukulele: 'ukuleleHighG', bass: 'bassStandard', banjo: 'banjoOpenG' };
const hold = (instrument, tuning) => js(`window.interval.api.context.set({ instrument: ${JSON.stringify(instrument)}, tuning: ${JSON.stringify(tuning || TUNING[instrument])}, capo: 0 })`);
// Open a reading, walk the page once so every lazy tool mounts, and come back to the top.
const read = async (id) => {
  await call('Page.navigate', { url: 'about:blank' });
  await pause(60);
  await call('Page.navigate', { url: base + '#/library/' + id });
  await until('document.readyState === "complete" && !!window.interval && document.querySelectorAll(".iv-reader p, .iv-lx p").length > 3', 'reading ' + id);
  await pause(500);
  await js(`(async () => { const m = [...document.querySelectorAll('*')].find((e) => e.scrollHeight > e.clientHeight + 200 && /auto|scroll/.test(getComputedStyle(e).overflowY)) || document.scrollingElement; for (let y = 0; y < m.scrollHeight; y += 500) { m.scrollTop = y; await new Promise((r) => setTimeout(r, 60)); } m.scrollTop = 0; })()`);
  await pause(1000);
};
const figText = (re) => js(`[...document.querySelectorAll('figure')].map((f) => f.textContent).filter((t) => ${re}.test(t)).map((t) => { const i = t.search(${re}); return t.slice(i, i + 460); })`);

before(async () => {
  if (skip) return;
  server = spawn(process.execPath, ['dev/tools/serve.mjs', '0'], { cwd: root, windowsHide: true });
  base = (await once(server.stdout, 'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  profile = mkdtempSync(join(tmpdir(), 'iv-readtools-'));
  const port = 9400 + Math.floor(Math.random() * 400);
  proc = spawn(chrome, ['--headless=new', '--mute-audio', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, '--window-size=412,749', 'about:blank'], { windowsHide: true, stdio: 'ignore' });
  let pages;
  for (let i = 0; i < 80; i++) {
    try { pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (pages.some((p) => p.type === 'page')) break; } catch (e) {}
    await pause(150);
  }
  ws = new WebSocket(pages.find((p) => p.type === 'page').webSocketDebuggerUrl);
  await once(ws, 'open');
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) { pending.get(m.id)?.(m); pending.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
  };
  await call('Runtime.enable'); await call('Page.enable'); await call('Network.enable');
  await call('Network.setBypassServiceWorker', { bypass: true });
  await call('Emulation.setDeviceMetricsOverride', { width: 412, height: 749, deviceScaleFactor: 1, mobile: true });
  await call('Page.navigate', { url: base + '#/library' });
  await until('document.readyState === "complete" && !!window.interval', 'the app');
});
after(async () => {
  try { ws?.close(); } catch (e) {}
  proc?.kill(); server?.kill();
  await pause(300);
  try { profile && rmSync(profile, { recursive: true, force: true }); } catch (e) {}
});

test('1 · a reading with no instrument never asks an ukulele, bass or banjo player to switch to guitar', { skip }, async () => {
  for (const inst of ['ukulele', 'bass', 'banjo']) {
    await hold(inst);
    for (const id of ['E03', 'E07']) {
      await read(id);
      const seen = await js(`({ tools: document.querySelectorAll('.iv-tool').length, lines: [...document.querySelectorAll('.iv-tool-inst')].filter((e) => !e.hidden).map((e) => e.textContent) })`);
      assert.ok(seen.tools > 2, `${id} on ${inst} drew its tools`);
      assert.deepEqual(seen.lines, [], `${id} on ${inst}`);
    }
  }
});

test('2 · the seam caption counts from the tuning in hand', { skip }, async () => {
  const cap = async (inst, tuning) => { await hold(inst, tuning); await read('E05'); return (await figText('/Climbing a fourth/'))[0] || ''; };
  const guitar = await cap('guitar');
  assert.match(guitar, /the same fret, until the G–B pair, which is 4 semitones apart\. The shape moves 1 fret higher/);
  const uke = await cap('ukulele', 'ukuleleHighG');
  assert.match(uke, /the G string is re-entrant, tuned 7 semitones above the C string, so the fourth above it sits 12 frets up on C\. The C–E pair is 4 semitones apart, so the shape moves 1 fret higher\./);
  assert.doesNotMatch(uke, /—|G–B/);
  assert.match(await cap('ukulele', 'ukuleleLowG'), /until the C–E pair, which is 4 semitones apart/);
  assert.match(await cap('bass'), /every pair here is a fourth/);
  const banjo = await cap('banjo');
  assert.match(banjo, /the low G–B pair is 4 semitones apart, so the shape moves 1 fret higher\. The B–high D pair is 3 semitones apart, so the shape moves 2 frets higher\./);
  assert.match(banjo, /The short high G string is a re-entrant drone and stays out of the chain\./);
  assert.doesNotMatch(banjo, /12 semitones|17 frets|—/);
  // the gutter beside the short string reads its real pitch: high G down to D3 is 17 semitones
  const gutter = await js(`[...document.querySelectorAll('figure')].filter((f) => /Climbing a fourth/.test(f.textContent)).map((f) => [...f.querySelectorAll('svg text')].map((t) => t.textContent.trim()).filter((t) => /^(P4|M3|m3|↓\\d+)$/.test(t)).join(' '))[0]`);
  assert.equal(gutter, '↓17 P4 M3 m3');
});

test('3 and 5 · lab words keep their space, the Parallel caption counts its notes, no “Mode Rule” strip on E02', { skip }, async () => {
  await hold('guitar'); await read('E02');
  const seen = await js(`({ listen: [...document.querySelectorAll('.iv-lab-listen')].map((p) => p.textContent), text: document.body.innerText })`);
  assert.ok(seen.listen.length > 0, 'E02 has labs with a listening line');
  for (const t of seen.listen) assert.match(t, /^(Notice|Listen for|Scale pattern)\s/, t.slice(0, 40));
  assert.doesNotMatch(seen.text, /See · Mode Rule/);
  const src = require('node:fs').readFileSync(join(root, 'dev/src/lenses/engine/lenses.js'), 'utf8');
  assert.match(src, /changed\.length === 1 \? 'That one note is the whole difference\.' : `Those \$\{changed\.length\} notes are the whole difference\.`/);
});

test('4 · bass Cadd9 and C13 sound their added note', { skip }, async () => {
  await hold('bass'); await read('E03');
  const pcs = await js(`(() => { const out = {}; for (const s of ['Cadd9', 'C13']) out[s] = [...new Set(window.FWChart.voice(s).midis.filter((m) => m != null).map((m) => m % 12))]; return out; })()`);
  assert.ok(pcs.Cadd9.includes(2), 'Cadd9 has its D: ' + pcs.Cadd9);
  assert.ok(pcs.C13.includes(9), 'C13 has its A: ' + pcs.C13);
});

test('6 · each Circle of fifths in E07 fits one phone screen with its chords and modes folded away', { skip }, async () => {
  await hold('guitar'); await read('E07');
  const wheels = await js(`[...document.querySelectorAll('.iv-tool.is-circle')].map((f) => ({ h: Math.round(f.getBoundingClientRect().height), drawers: [...f.querySelectorAll('details.iv-cf-embed-drawer')].map((d) => d.open) }))`);
  assert.ok(wheels.length >= 4, 'E07 draws its wheels');
  for (const w of wheels) { assert.ok(w.h <= 749, 'wheel card ' + w.h + ' px'); assert.deepEqual(w.drawers, [false]); }
});

test('7 · the interval ruler in E01 keeps the climbing note on screen', { skip }, async () => {
  await hold('guitar'); await read('E01');
  const lab = `[...document.querySelectorAll('figure.iv-lab')].find((f) => /Twelve frets/.test(f.textContent))`;
  await js(`${lab}.scrollIntoView({ block: 'start' })`);
  for (const step of ['3', '5', '6', '9', '12']) {
    await js(`[...${lab}.querySelectorAll('button')].find((b) => b.textContent.trim() === '${step}').click()`);
    await pause(900);
    const notes = await js(`(() => { const f = ${lab}, r = f.querySelector('.udf-scroller').getBoundingClientRect(); return [...f.querySelectorAll('.udf-n')].filter((n) => n.textContent.trim()).map((n) => { const b = n.getBoundingClientRect(); return { x: b.x, inView: b.x >= r.x - 1 && b.right <= r.right + 1 }; }).sort((a, b) => a.x - b.x); })()`);
    assert.ok(notes.length >= 2, 'two notes at step ' + step);
    assert.ok(notes[notes.length - 1].inView, 'the higher note is on screen at ' + step + ' frets apart');
    if (+step <= 3) assert.ok(notes[0].inView, 'both notes are on screen at ' + step + ' frets apart');
  }
});

test('8 · a changes card with every and tempo counts in, then moves through the chords', { skip }, async () => {
  await hold('guitar'); await read('HV03');
  const card = `document.querySelector('.iv-tool.is-changes')`;
  await until(`!!${card}?.querySelector('[data-k$="-start"]')`, 'the changes card');
  const shown = await js(`({ lead: ${card}.querySelector('.iv-tool-lead').textContent, tempo: ${card}.querySelector('.iv-tool-tempo output').textContent, every: ${card}.querySelector('.iv-tool-every output').textContent, stays: ${card}.querySelector('.iv-tool-stays').textContent })`);
  assert.match(shown.lead, /^Eighth-note downstrokes/);
  assert.deepEqual([shown.tempo, shown.every], ['120', '4']);
  assert.doesNotMatch(shown.stays, /—/);
  // The clock starts after the band is ready. Observe each transition in
  // the page so a busy CDP connection cannot miss a half-second beat.
  const said = await js(`new Promise(resolve => {
    const card = ${card}, start = card.querySelector('[data-k$="-start"]');
    const seen = [];
    const observer = new MutationObserver(() => {
      const status = card.querySelector('.iv-tool-status')?.textContent;
      if (status && seen.at(-1) !== status) seen.push(status);
      if (status === 'E5 · beat 1 of 4') finish();
    });
    function finish() {
      observer.disconnect();
      clearTimeout(timer);
      start.click();
      resolve(seen);
    }
    const timer = setTimeout(finish, 15000);
    observer.observe(card, {childList:true, characterData:true, subtree:true});
    start.click();
  })`);
  assert.deepEqual(said.filter(s => /^Count-in: [14]$|^[ADE]5 · beat 1 of 4$/.test(s)),
    ['Count-in: 1','Count-in: 4','A5 · beat 1 of 4','D5 · beat 1 of 4','E5 · beat 1 of 4'], said.join(' / '));
  // a prep card stays a plain comparison: no clock
  await hold('ukulele'); await read('u04');
  assert.equal(await js(`document.querySelectorAll('.iv-tool.is-changes [data-k$="-start"]').length`), 0);
});

test('9 · bold variation names in ukulele lessons are play chips', { skip }, async () => {
  await hold('ukulele');
  for (const id of ['u03', 'u04', 'u05S', 'u11S']) {
    await read(id);
    assert.ok(await js(`document.querySelectorAll('.iv-varlink').length`) >= 3, id + ' has its chips');
  }
});

test('10 · the E07 song prompt tells, and no page threw', { skip }, () => {
  const songs = JSON.parse(require('node:fs').readFileSync(join(root, 'dev/src/library/songs.json'), 'utf8'));
  const survive = songs.find((s) => s.id === 'survive');
  assert.equal(survive.reference.reading, 'E07');
  assert.doesNotMatch(survive.reference.tip, /\?\s*$/);
  assert.deepEqual(errors, []);
});
