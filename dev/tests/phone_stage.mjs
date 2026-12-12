// node --test dev/tests/phone_stage.mjs  (Node 22+, installed Chrome or CHROME_PATH)
// Phone stage (12 Dec 2026): on a phone, upright or on its side, Jam's first screen holds the chords and every string,
// a bar's editor opens against a neck that is still whole, and a drill on its side shows its question and its neck.
// Sizes are the visible page of Chris's phone (412 x 749 upright, 808 x 325 on its side) and a smaller one.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';
import { setTimeout as pause } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../', import.meta.url));
const chrome = [
  process.env.CHROME_PATH, ...['ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA']
    .map(key => join(process.env[key] || '', 'Google/Chrome/Application/chrome.exe')),
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].find(file => file && existsSync(file));

async function until(fn, description, timeout = 15000) {
  const deadline = Date.now() + timeout;
  do {
    const value = await fn();
    if (value) return value;
    await pause(100);
  } while (Date.now() < deadline);
  throw new Error('Timed out waiting for ' + description);
}

const measure = `(() => {
  const R = (s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return r.width ? { top: Math.round(r.top), bottom: Math.round(r.bottom), left: Math.round(r.left), right: Math.round(r.right) } : null; };
  const main = document.querySelector('.iv-main').getBoundingClientRect();
  const on = (r) => r.bottom <= main.bottom + 1 && r.top >= main.top - 1;
  const names = [...document.querySelectorAll('.iv-jam-neck .udf-g-names text, .iv-jam-neck .udf-sname text')].map(t => t.getBoundingClientRect()).filter(r => r.width);
  const frets = [...document.querySelectorAll('.iv-jam-neck .udf-fretnum')].map(t => t.getBoundingClientRect()).filter(r => r.width);
  const beat = document.querySelector('.iv-jam-bar.is-now .ivb'), card = document.querySelector('.iv-jam-bar.is-now button');
  return {
    mainBottom: Math.round(main.bottom), strings: names.length, stringsOn: names.filter(on).length,
    fretNumbers: frets.length, fretNumbersOn: frets.filter(on).length,
    rail: R('.iv-jam-rail'), board: R('.iv-jam-neck .udf-board'), editor: R('.ivj-chordpop'), play: R('.iv-dock.is-jam .iv-jam-play'),
    beat: beat && card ? [Math.round(beat.getBoundingClientRect().left - card.getBoundingClientRect().left), Math.round(card.getBoundingClientRect().right - beat.getBoundingClientRect().right)] : null,
    overflowX: document.documentElement.scrollWidth > innerWidth + 1,
  };
})()`;

test('phone stage: the chords and every string on the first screen', { skip: !chrome && 'Chrome not found', timeout: 240000 }, async () => {
  const temp = mkdtempSync(join(tmpdir(), 'interval-stage-'));
  const children = [], errors = [];
  const launch = (cmd, args) => { const c = spawn(cmd, args, { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'ignore'] }); children.push(c); return c; };
  let call;
  try {
    const server = launch(process.execPath, ['dev/tools/serve.mjs', '0']);
    const [line] = await once(server.stdout, 'data');
    const base = line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    const profile = join(temp, 'profile');
    launch(chrome, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--mute-audio', '--no-sandbox',
      '--disable-background-networking', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank']);
    const active = join(profile, 'DevToolsActivePort');
    const port = await until(() => existsSync(active) && Number(readFileSync(active, 'utf8').split('\n')[0]), 'Chrome');
    const pages = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
    const ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
    await once(ws, 'open');
    const pending = new Map(); let id = 0;
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (m.id) { pending.get(m.id)?.(m); pending.delete(m.id); }
      else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    };
    call = (method, params = {}) => new Promise((res, rej) => {
      const t = setTimeout(() => rej(new Error(method + ' timed out')), 20000);
      pending.set(++id, m => { clearTimeout(t); m.error ? rej(new Error(m.error.message)) : res(m.result); });
      ws.send(JSON.stringify({ id, method, params }));
    });
    const evaluate = async (expression) => {
      const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    };
    for (const n of ['Page', 'Runtime']) await call(n + '.enable');
    await call('Page.addScriptToEvaluateOnNewDocument', { source: "try { localStorage.setItem('interval.tour.v1','done') } catch (e) {}" });
    const open = async (route, ready, what) => {
      await call('Page.navigate', { url: 'about:blank' });
      await call('Page.navigate', { url: base + 'index.html#/' + route });
      await until(() => evaluate('!!window.IVHost && document.readyState === "complete" && !!document.querySelector(' + JSON.stringify(ready) + ')'), what, 30000);
      await pause(1200);
    };
    const whole = (m, what) => {
      assert.equal(m.strings, 6, what + ': six string names drawn');
      assert.equal(m.stringsOn, 6, what + ': every string on the first screen');
      assert.ok(m.fretNumbers > 0 && m.fretNumbersOn === m.fretNumbers, what + ': the fret numbers on the first screen');
      assert.ok(m.rail && m.board && m.rail.bottom <= m.board.top, what + ': the chords above the neck');
      assert.ok(m.play, what + ': Play on screen');
      assert.equal(m.overflowX, false, what + ': nothing runs off the side');
    };

    for (const [w, h, tag] of [[412, 749, 'upright 412 x 749'], [360, 655, 'upright 360 x 655'], [808, 325, 'on its side 808 x 325']]) {
      const side = w > h;
      await call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: true });
      await open('jam', '.iv-jam-neck svg.udf-neck', 'Jam ' + tag);
      whole(await evaluate(measure), tag + ', the opening loop');

      // a track with named sections, eight bars and an invitation: the tallest chart head
      await evaluate(`document.querySelector('[data-k=ivs-song]').click()`);
      await until(() => evaluate(`!!document.querySelector('[data-k="ivj-pre-v2-prog-78"]')`), 'the track list');
      await evaluate(`document.querySelector('[data-k="ivj-pre-v2-prog-78"]').click()`);
      await until(() => evaluate(`!!document.querySelector('.ivj-secnav')`), 'the track with sections');
      await pause(1500);
      whole(await evaluate(measure), tag + ', a track with sections');

      // a bar's editor: against the neck, both on screen
      const p = await evaluate(`(() => { const r = document.querySelector('[data-k=jam-bar-2]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; })()`);
      for (const type of ['mousePressed', 'mouseReleased']) await call('Input.dispatchMouseEvent', { type, x: p[0], y: p[1], button: 'left', clickCount: 1 });
      await until(() => evaluate(`!!document.querySelector('.ivj-chordpop')`), 'the bar editor');
      await pause(900);
      const e = await evaluate(measure);
      assert.equal(e.stringsOn, 6, tag + ', editing a bar: every string still on screen');
      assert.ok(e.editor && e.editor.bottom <= e.mainBottom + 2, tag + ', editing a bar: the editor on screen (bottom ' + e.editor?.bottom + ', room to ' + e.mainBottom + ')');
      side
        ? assert.ok(e.editor.left >= e.board.right, tag + ': the editor beside the neck')
        : assert.ok(e.editor.top >= e.board.bottom, tag + ': the editor under the neck');
      await evaluate(`[...document.querySelectorAll('.ivj-chordpop button')].find(b => /^Done$/.test(b.textContent.trim())).click()`);
      await pause(500);
      whole(await evaluate(measure), tag + ', after the editor closes');

      // playing: the count stays inside the chord that is sounding (7/8: the widest count)
      await evaluate(`document.querySelector('.iv-dock.is-jam .iv-jam-play').click()`);
      await until(() => evaluate(`!!document.querySelector('.iv-jam-bar.is-now .ivb')`), 'the beat counter', 8000);
      await pause(600);
      const pl = await evaluate(measure);
      await evaluate(`document.querySelector('.iv-dock.is-jam .iv-jam-play').click()`);
      assert.equal(pl.stringsOn, 6, tag + ', playing: every string on screen');
      assert.ok(pl.beat && pl.beat[0] >= 0 && pl.beat[1] >= 0, tag + ', playing: the count inside its card (left ' + pl.beat?.[0] + ', right ' + pl.beat?.[1] + ')');
      await pause(300);
    }

    // a drill on its side: the question and the whole neck on the first screen
    await call('Emulation.setDeviceMetricsOverride', { width: 808, height: 325, deviceScaleFactor: 2, mobile: true });
    await open('practice/find-note?level=2', '.iv-x3-stage .iv-pr-neck svg', 'Note Finder on its side');
    const d = await evaluate(`(() => { const main = document.querySelector('.iv-main').getBoundingClientRect(); const b = (s) => document.querySelector(s)?.getBoundingClientRect();
      const p = b('.iv-x3-stage .iv-pr-prompt'), n = b('.iv-x3-stage .iv-pr-neck'), h = b('.iv-x3-head');
      return { mainTop: Math.round(main.top), mainBottom: Math.round(main.bottom), head: h && Math.round(h.height), prompt: p && Math.round(p.top), neckTop: n && Math.round(n.top), neckBottom: n && Math.round(n.bottom) }; })()`);
    assert.ok(d.head <= 48, 'drill on its side: the header is one row (' + d.head + ' px)');
    assert.ok(d.prompt >= d.mainTop && d.prompt < d.mainBottom, 'drill on its side: the question on the first screen');
    assert.ok(d.neckBottom <= d.mainBottom + 1, 'drill on its side: the whole neck on the first screen (bottom ' + d.neckBottom + ', room to ' + d.mainBottom + ')');

    assert.deepEqual(errors, [], 'no page errors');
  } finally {
    if (call) await call('Browser.close').catch(() => {});
    for (const c of children) { if (c.exitCode === null && !c.signalCode) { const d = once(c, 'exit'); c.kill(); await d; } }
    rmSync(temp, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 });
  }
});
