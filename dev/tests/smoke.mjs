// node --test dev/tests/smoke.mjs  (Node 22+, installed Chrome or CHROME_PATH)
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { appendFileSync, cpSync, existsSync, mkdtempSync, rmSync, readFileSync } from 'node:fs';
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

async function session(port, errors) {
  const pages = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  const ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
  await once(ws, 'open');
  const pending = new Map();
  let id = 0;
  ws.onmessage = ({ data }) => {
    const msg = JSON.parse(data);
    if (msg.id) {
      pending.get(msg.id)?.(msg);
      pending.delete(msg.id);
    } else if (msg.method === 'Runtime.exceptionThrown') {
      const err = msg.params.exceptionDetails;
      errors.push(err.exception?.description || err.text);
    } else if (msg.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(msg.params.type)) {
      errors.push(msg.params.args.map(a => a.value ?? a.description).join(' '));
    } else if (msg.method === 'Network.responseReceived') {
      const { status, url } = msg.params.response;
      if (status >= 400 && !url.endsWith('/favicon.ico')) errors.push(status + ' ' + url);
    }
  };
  function call(method, params = {}) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error(method + ' timed out')), 15000);
      pending.set(++id, msg => {
        clearTimeout(timer);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async function evaluate(expression) {
    const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  return { call, evaluate, close: () => ws.close() };
}

test('phone smoke: all five places, lessons, Jam and Call & Answer', { timeout: 120000 }, async t => {
  assert.ok(chrome, 'Install Chrome or set CHROME_PATH');
  const temp = mkdtempSync(join(tmpdir(), 'interval-smoke-'));
  const profile = join(temp, 'profile');
  const children = [];
  const launch = (cmd, args) => {
    const child = spawn(cmd, args, { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'inherit'] });
    children.push(child);
    return child;
  };
  let client;
  t.after(async () => {
    if (client) {
      await client.call('Browser.close').catch(() => {});
      client.close();
    }
    for (const child of children) {
      if (child.exitCode !== null || child.signalCode) continue;
      const done = once(child, 'exit');
      child.kill();
      await done;
    }
    rmSync(temp, { recursive: true, force: true, maxRetries: 8, retryDelay: 150 });
  });

  const server = launch(process.execPath, ['dev/tools/serve.mjs', '0']);
  const [line] = await once(server.stdout, 'data');
  const base = line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  const browser = launch(chrome, ['--headless=new', '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--remote-debugging-port=0', '--user-data-dir=' + profile,
    '--autoplay-policy=no-user-gesture-required', 'about:blank']);
  const active = join(profile, 'DevToolsActivePort');
  const port = await until(() => {
    assert.equal(browser.exitCode, null, 'Chrome exited during startup');
    return existsSync(active) && Number(readFileSync(active, 'utf8').split('\n')[0]);
  }, 'Chrome');
  const errors = [];
  client = await session(port, errors);
  const { call, evaluate } = client;
  for (const name of ['Page', 'Runtime', 'Network']) await call(name + '.enable');
  await call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  await call('Page.addScriptToEvaluateOnNewDocument', { source: "localStorage.setItem('interval.tour.v1','done')" });
  await call('Page.navigate', { url: base + 'index.html#/stand' });
  await until(() => evaluate('!!window.IVHost && document.readyState === "complete"'), 'IVHost');
  const host = await evaluate('Object.values(IVHost).map(value => typeof value)');
  assert.ok(host.length && !host.includes('undefined'));

  // On an existing profile the tour is fetched only on replay.
  assert.equal(await evaluate("!!document.querySelector('script[src*=\"tour.js\"]')"), false);
  await evaluate('IVTour.start()');
  await until(() => evaluate("document.querySelectorAll('.ivt-root.is-in [data-k^=tour-inst-]').length === 4"), 'tour choices');
  const measureChoices = () => evaluate(`[...document.querySelectorAll('.ivt-choice')].map(el => {
    const r = el.getBoundingClientRect();
    return [r.left, r.right, r.height, innerWidth];
  })`);
  const assertFit = choices => {
    assert.equal(choices.length, 4);
    assert.ok(choices.every(([left,right,height,width]) => left >= 0 && right <= width && right > left && height >= 44), JSON.stringify(choices));
  };
  assertFit(await measureChoices());
  await evaluate("Promise.all(document.querySelector('.ivt-card').getAnimations().map(a => a.finished)).then(() => true)");
  assertFit(await measureChoices());
  await evaluate("document.querySelector('.ivt-root .ivt-btn.is-link').click()");
  await until(() => evaluate("!document.querySelector('.ivt-root')"), 'tour dismissal');
  assert.equal(await evaluate("localStorage.getItem('interval.tour.v1')"), 'skipped');
  t.diagnostic('Welcome tour loaded on demand and remembered dismissal');

  const lessons = JSON.parse(readFileSync(join(root, 'content.json'))).readings;
  const routes = ['stand', 'fretboard', 'fretboard/intervals', 'fretboard/modes', 'fretboard/keys',
    'fretboard/chords', 'fretboard/lenses', 'library', 'library/B00', 'library/B03', 'library/E07',
    'library/LX-PENTA', 'library/LX-LENSES', 'practice', 'jam', 'practice/call-answer'];
  for (const route of routes) {
    const [place, sub] = route.split('/');
    const title = place === 'library' && sub ? lessons.find(r => r.id === sub).title : '';
    await evaluate('location.hash = ' + JSON.stringify('#/' + route));
    await pause(400);
    const state = await until(async () => {
      const view = await evaluate(`(() => {
        const el = document.querySelector('.iv-place:not([hidden])');
        if (!el) return null;
        return { place: el.dataset.place, text: el.innerText, partner: !!el.querySelector('.pa-stage .px-status'),
          tool: el.querySelector('.iv-cf-title')?.getClientRects().length ? 'keys' : el.querySelector('[data-tool]')?.dataset.tool,
          hash: location.hash, heading: [...el.querySelectorAll('h1,h2')].find(h => h.getClientRects().length)?.textContent };
      })()`);
      if (!view || view.place !== place || view.text.length < 15 || !view.text.includes(title)) return false;
      if (sub === 'call-answer' && !view.partner) return false;
      if (['intervals', 'keys', 'modes'].includes(sub) && view.tool !== sub) return false;
      if (sub === 'lenses' && !view.hash.startsWith('#/fretboard/shapes')) return false;
      return view;
    }, route);
    t.diagnostic(state.hash + ' ' + (state.heading || state.text).trim().slice(0, 60));
  }
  assert.equal(await evaluate('navigator.serviceWorker.getRegistrations().then(r => r.length)'), 0);
  assert.deepEqual(errors, []);

  // Serve a second throwaway origin. A local edit must reach the next page load
  // without clearing browser storage or rebuilding any generated file.
  const site = join(temp, 'site');
  const manifest = readFileSync(join(root, 'sw.js'), 'utf8').match(/SHELL_URLS=(\[.*?\])/)[1];
  for (const rel of ['dev/tools/serve.mjs', 'sw.js', ...JSON.parse(manifest)])
    cpSync(join(root, rel), join(site, rel));
  const copyServer = launch(process.execPath, [join(site, 'dev/tools/serve.mjs'), '0']);
  const [address] = await once(copyServer.stdout, 'data');
  const origin = address.toString().match(/http:\/\/127\.0\.0\.1:\d+/)[0];
  await call('Page.navigate', { url: origin + '/index.html#/stand' });
  await until(() => evaluate('location.origin === ' + JSON.stringify(origin) +
    ' && !!window.IVHost && document.readyState === "complete"'), 'temporary site');
  await pause(1600); // allow the deferred worker registration to run if it regresses
  const probe = 'fetch("partner.js").then(r => r.text()).then(s => s.endsWith("// smoke revision"))';
  assert.equal(await evaluate(probe), false);
  await evaluate('window.beforeReload = true');
  appendFileSync(join(site, 'partner.js'), '\n// smoke revision');
  await call('Page.reload');
  await until(() => evaluate('!window.beforeReload && !!window.IVHost && document.readyState === "complete"'), 'reload');
  assert.equal(await evaluate(probe), true);
  assert.deepEqual(errors, []);
  t.diagnostic('Reload picked up the changed partner.js');
});
