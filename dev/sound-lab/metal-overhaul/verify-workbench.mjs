/* Headless Chrome CDP smoke verification for Interval Metal Overhaul Workbench + AudioWorklet */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { startWorkbenchServer } from './serve-workbench.mjs';

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

class CDP {
  constructor(url) {
    this.ws = new WebSocket(url);
    this.id = 0;
    this.wait = new Map();
    this.events = [];
    this.ws.onmessage = (m) => {
      const d = JSON.parse(m.data);
      if (d.id && this.wait.has(d.id)) {
        const [ok, no] = this.wait.get(d.id);
        this.wait.delete(d.id);
        d.error ? no(Error(d.error.message)) : ok(d.result);
      } else if (d.method) {
        this.events.push(d);
      }
    };
  }
  open() { return new Promise((ok, no) => { this.ws.onopen = ok; this.ws.onerror = no; }); }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((ok, no) => this.wait.set(id, [ok, no]));
  }
  async eval(expr) {
    const r = await this.send('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  }
  close() { try { this.ws.close(); } catch {} }
}

const srv = await startWorkbenchServer(0);
const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), 'iv-metal-wb-'));
let chrome = null;
let cdp = null;

try {
  const health = await (await fetch(`${srv.url}health`)).json();
  assert.equal(health.ok, true);
  // Verify HTTP 206 Partial Content byte-range support (required for iOS Safari <audio>)
  const r206 = await fetch(`${srv.url}audio/dry-riff-loop.wav`, { headers: { Range: 'bytes=0-1023' } });
  assert.equal(r206.status, 206);
  assert.equal(r206.headers.get('accept-ranges'), 'bytes');
  assert.equal((await r206.arrayBuffer()).byteLength, 1024);

  chrome = spawn(CHROME, [
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    '--autoplay-policy=no-user-gesture-required',
    '--remote-debugging-port=0',
    `--user-data-dir=${userDataDir}`,
    'about:blank',
  ], { windowsHide: true, stdio: ['ignore', 'ignore', 'pipe'] });

  let wsBase = null;
  const stderr = [];
  chrome.stderr.on('data', (d) => {
    const s = d.toString();
    stderr.push(s);
    const m = s.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (m) wsBase = m[1];
  });

  for (let i = 0; i < 80 && !wsBase; i++) await sleep(50);
  assert.ok(wsBase, `Chrome DevTools port did not open: ${stderr.join('')}`);

  const port = new URL(wsBase).port;
  const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  cdp = new CDP(pageTarget.webSocketDebuggerUrl);
  await cdp.open();

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Network.enable');

  const pageErrs = [];
  const consoleErrs = [];
  const badReqs = [];
  cdp.ws.addEventListener('message', (ev) => {
    const d = JSON.parse(ev.data);
    if (d.method === 'Runtime.exceptionThrown') pageErrs.push(d.params?.exceptionDetails?.text || 'exception');
    if (d.method === 'Runtime.consoleAPICalled' && d.params?.type === 'error') {
      consoleErrs.push(d.params.args?.map((a) => a.value || a.description).join(' '));
    }
    if (d.method === 'Network.responseReceived' && d.params?.response?.status >= 400) {
      badReqs.push(`${d.params.response.status} ${d.params.response.url}`);
    }
  });

  await cdp.send('Page.navigate', { url: srv.url });
  await sleep(1200);

  const tab1 = await cdp.eval(`(() => ({
    title: document.title,
    cards: document.querySelectorAll('#tab-bench .card').length,
    audios: document.querySelectorAll('#tab-bench audio').length,
    rows: document.querySelectorAll('#tab-bench tbody tr').length,
  }))()`);
  assert.equal(tab1.cards, 9); // 8 suites (00..07) + 1 metrics table card
  assert.equal(tab1.audios, 24); // Suite 00 (10 tracks) + Suites 01-07 (14 tracks)
  assert.equal(tab1.rows, 5);

  // Switch to Tab 2 and test default Dual-NAM (SLO L + Herbert R), GEQ sliders, DI Source switch, and WhiteBox 4x
  const liveStatus = await cdp.eval(`(async () => {
    document.querySelector('.tab[data-tab="live"]').click();
    document.getElementById('btn-play').click();
    for (let i = 0; i < 80; i++) {
      const txt = document.getElementById('worklet-status').textContent;
      if (txt.includes('NAM_DUAL_SLO_HERB')) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    const namText = document.getElementById('worklet-status').textContent;
    const geq2 = document.getElementById('s-geq2');
    geq2.value = '3.5';
    geq2.dispatchEvent(new Event('input'));
    const geq2BeforePreset = document.getElementById('v-geq2').textContent;

    const diSel = document.getElementById('p-di');
    diSel.value = 'phys';
    diSel.dispatchEvent(new Event('change'));
    await new Promise((r) => setTimeout(r, 250));

    const eng = document.getElementById('p-engine');
    eng.value = 'whitebox';
    eng.dispatchEvent(new Event('change'));
    for (let i = 0; i < 60; i++) {
      const txt = document.getElementById('worklet-status').textContent;
      if (txt.includes('WhiteBox 4')) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    const whiteboxText = document.getElementById('worklet-status').textContent;

    const eraSel = document.getElementById('p-era');
    eraSel.value = 'prog_70s';
    eraSel.dispatchEvent(new Event('input'));
    await new Promise((r) => setTimeout(r, 150));

    const presetSel = document.getElementById('p-preset');
    presetSel.value = 'nam_punk_80s';
    presetSel.dispatchEvent(new Event('change'));
    for (let i = 0; i < 60; i++) {
      const txt = document.getElementById('worklet-status').textContent;
      if (txt.includes('NAM_2203')) break;
      await new Promise((r) => setTimeout(r, 100));
    }
    const punkNamText = document.getElementById('worklet-status').textContent;
    const punkEraVal = document.getElementById('p-era').value;

    const gain = document.getElementById('s-gain');
    gain.value = '0.78';
    gain.dispatchEvent(new Event('input'));
    await new Promise((r) => setTimeout(r, 200));
    document.getElementById('btn-stop').click();
    const stopText = document.getElementById('worklet-status').textContent;
    return {
      whiteboxText,
      namText,
      punkNamText,
      punkEraVal,
      stopText,
      gainVal: document.getElementById('v-gain').textContent,
      geq2BeforePreset,
      geq2Val: document.getElementById('v-geq2').textContent,
    };
  })()`);

  assert.match(liveStatus.namText, /Playing live.*SAMPLED -> NAM_DUAL_SLO_HERB/);
  assert.match(liveStatus.whiteboxText, /Playing live.*PHYS -> Dual WhiteBox 4/);
  assert.match(liveStatus.punkNamText, /Playing live.*PHYS -> NAM_2203/);
  assert.equal(liveStatus.punkEraVal, 'punk_80s');
  assert.equal(liveStatus.stopText, 'Stopped');
  assert.equal(liveStatus.gainVal, '0.78');
  assert.equal(liveStatus.geq2BeforePreset, '3.5');
  assert.equal(liveStatus.geq2Val, '1.5');
  assert.deepEqual(pageErrs, []);
  assert.deepEqual(consoleErrs, []);
  assert.deepEqual(badReqs, []);

  console.log(JSON.stringify({ ok: true, health, tab1, liveStatus, pageErrs, consoleErrs, badReqs }, null, 2));
} finally {
  if (cdp) cdp.close();
  try { if (chrome && !chrome.killed) chrome.kill(); } catch {}
  try { srv.server.close(); } catch {}
  try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
}
