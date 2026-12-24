// Improvisor UX & Band v2 response mark contracts (Step 4)
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';
import bandV2 from '../src/band/band-v2-entry.js';

const ROOT = resolve(import.meta.dirname, '..', '..');

function makeLegacyArr({ bars = 8, tempo = 120, beatsPerBar = 4, sub = 4, scale = 1, chords, legacyReason = 'meter' }) {
  const spb = (60 / tempo) * scale;
  const barSec = beatsPerBar * spb;
  const marks = [];
  for (let i = 0; i < bars; i++) {
    const ch = chords[i % chords.length];
    marks.push({
      t: i * barSec,
      si: 0,
      bi: i,
      bar: i,
      seg: 0,
      name: ch.name || 'C',
      chord: { root: ch.root ?? 0, q: ch.q || 'maj' },
      response: { mode: 'trade', pass: 0, reason: legacyReason, revision: 1 },
    });
  }
  return {
    events: [{ inst: 'click', k: 'tick', t: 0, v: 0.9 }],
    marks,
    length: bars * barSec,
    secPerBeat: spb,
    beatsPerBar,
    barSec,
    countIn: 0,
    bars,
    hash: 'legacy',
  };
}

function makeSong({ style, meter = '4/4', tempo = 120, band, bars = 8 }) {
  return {
    id: `test-${style}-${meter}`,
    title: `Test ${style}`,
    style,
    meter,
    tempo,
    key: { tonic: 'C', mode: 'major' },
    band: {
      drums: { on: true, vol: 0.8 },
      bass: { on: true, vol: 0.8 },
      gtr: { on: true, vol: 0.8, voice: 'clean' },
      keys: { on: true, vol: 0.8, voice: 'ep' },
      synth: { on: false, vol: 0.5 },
      ...band,
    },
    sections: [{ name: 'A', bars, energy: 3 }],
  };
}

test('Band v2 stamps truthful Trade marks across styles, meters, and instruments', () => {
  bandV2.resetPartner();

  // 1. Metal 7/8 with Keys off -> partner is Guitar (gtr2)
  const metalSong = makeSong({
    style: 'metal',
    meter: '7/8',
    tempo: 132,
    band: { keys: { on: false, vol: 0 }, gtr: { on: true, vol: 0.9, voice: 'heavy' } },
  });
  const metalLegacy = makeLegacyArr({
    bars: 8, tempo: 132, beatsPerBar: 7, scale: 0.5,
    chords: [{ root: 4, q: '5', name: 'E5' }],
    legacyReason: 'meter',
  });
  const metalArr = bandV2.arrange(metalSong, { ensemble: { jam: { choice: { mode: 'trade', turn: 2, space: 1, variation: 1, revision: 3 } }, pass: 0 } }, metalLegacy);
  assert.equal(metalArr.marks[0].response.reason, null);
  assert.equal(metalArr.marks[0].response.partnerLabel, 'Guitar');
  assert.equal(metalArr.marks[0].response.turn, 'Guitar');
  assert.equal(metalArr.marks[0].response.span, 2);
  assert.equal(metalArr.marks[0].response.barInTurn, 0);
  assert.equal(metalArr.marks[1].response.next, 'Player');
  assert.equal(metalArr.marks[2].response.turn, 'Player');
  assert.equal(metalArr.marks[2].response.barInTurn, 0);
  assert.equal(metalArr.marks[3].response.next, 'Guitar');
  assert.equal(metalArr.brain.v2.partnerLabel, 'Guitar');

  // 2. Blues shuffle 4/4 (sub=3) -> no false 'meter' error, Keys trades with Player
  const bluesSong = makeSong({ style: 'blues', meter: '4/4', tempo: 96 });
  const bluesLegacy = makeLegacyArr({
    bars: 8, tempo: 96, beatsPerBar: 4, sub: 3,
    chords: [{ root: 0, q: '7', name: 'C7' }, { root: 5, q: '7', name: 'F7' }],
    legacyReason: 'meter',
  });
  const bluesArr = bandV2.arrange(bluesSong, { ensemble: { jam: { choice: { mode: 'trade', turn: 2, space: 1, variation: 1, revision: 4 } }, pass: 0 } }, bluesLegacy);
  assert.equal(bluesArr.marks[0].response.reason, null);
  assert.equal(bluesArr.marks[0].response.partnerLabel, 'Keys');
  assert.equal(bluesArr.marks[0].response.turn, 'Keys');
  assert.equal(bluesArr.marks[2].response.turn, 'Player');

  // 3. Jazz 3/4 waltz -> no false 'meter' error, Keys trades with Player
  const waltzSong = makeSong({ style: 'jazz', meter: '3/4', tempo: 140 });
  const waltzLegacy = makeLegacyArr({
    bars: 8, tempo: 140, beatsPerBar: 3,
    chords: [{ root: 2, q: 'm7', name: 'Dm7' }, { root: 7, q: '7', name: 'G7' }, { root: 0, q: 'maj7', name: 'Cmaj7' }],
    legacyReason: 'meter',
  });
  const waltzArr = bandV2.arrange(waltzSong, { ensemble: { jam: { choice: { mode: 'trade', turn: 2, space: 1, variation: 1, revision: 5 } }, pass: 0 } }, waltzLegacy);
  assert.equal(waltzArr.marks[0].response.reason, null);
  assert.equal(waltzArr.marks[0].response.turn, 'Keys');
  assert.equal(waltzArr.marks[2].response.turn, 'Player');

  // 4. Rock 6/8 with only Guitar on -> partner is Guitar
  const rockSong = makeSong({
    style: 'rock',
    meter: '6/8',
    tempo: 110,
    band: { keys: { on: false, vol: 0 }, synth: { on: false, vol: 0 }, gtr: { on: true, vol: 0.85, voice: 'clean' } },
  });
  const rockLegacy = makeLegacyArr({
    bars: 8, tempo: 110, beatsPerBar: 2, scale: 1.5,
    chords: [{ root: 0, q: 'maj', name: 'C' }, { root: 5, q: 'maj', name: 'F' }],
    legacyReason: 'keys',
  });
  const rockArr = bandV2.arrange(rockSong, { ensemble: { jam: { choice: { mode: 'trade', turn: 2, space: 1, variation: 1, revision: 6 } }, pass: 0 } }, rockLegacy);
  assert.equal(rockArr.marks[0].response.reason, null);
  assert.equal(rockArr.marks[0].response.partnerLabel, 'Guitar');
  assert.equal(rockArr.marks[0].response.turn, 'Guitar');
  assert.equal(rockArr.marks[2].response.turn, 'Player');

  // 5. All harmonic instruments off -> truthful reason 'allOff'
  const emptySong = makeSong({
    style: 'rock',
    meter: '4/4',
    band: { keys: { on: false, vol: 0 }, synth: { on: false, vol: 0 }, gtr: { on: false, vol: 0 } },
  });
  const emptyLegacy = makeLegacyArr({
    bars: 4, tempo: 120, beatsPerBar: 4,
    chords: [{ root: 0, q: 'maj', name: 'C' }],
    legacyReason: 'keys',
  });
  const emptyArr = bandV2.arrange(emptySong, { ensemble: { jam: { choice: { mode: 'trade', turn: 2, space: 1, variation: 1, revision: 7 } }, pass: 0 } }, emptyLegacy);
  assert.equal(emptyArr.marks[0].response.reason, 'allOff');
  assert.equal(emptyArr.marks[0].response.turn, undefined);
});

function createMiniDom() {
  class MiniNode {
    constructor(tag) {
      this.nodeType = 1;
      this.tagName = String(tag || 'div').toUpperCase();
      this.attrs = new Map();
      this.dataset = {};
      this.children = [];
      this.parentNode = null;
      this.listeners = new Map();
      this.className = '';
      this.textContent = '';
      this.style = {};
      this.open = false;
      this.isConnected = true;
      this.classList = {
        _set: () => new Set(this.className.split(/\s+/).filter(Boolean)),
        add: (...cs) => { const s = this.classList._set(); cs.forEach(c => s.add(c)); this.className = [...s].join(' '); },
        remove: (...cs) => { const s = this.classList._set(); cs.forEach(c => s.delete(c)); this.className = [...s].join(' '); },
        contains: (c) => this.classList._set().has(c),
        toggle: (c, f) => {
          const s = this.classList._set();
          const on = f === undefined ? !s.has(c) : !!f;
          if (on) s.add(c); else s.delete(c);
          this.className = [...s].join(' ');
          return on;
        },
      };
    }
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
      if (k.startsWith('data-')) {
        const key = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        this.dataset[key] = String(v);
      }
      if (k === 'class') this.className = String(v);
      if (k === 'id') this.id = String(v);
    }
    getAttribute(k) { return this.attrs.has(k) ? this.attrs.get(k) : null; }
    hasAttribute(k) { return this.attrs.has(k); }
    removeAttribute(k) { this.attrs.delete(k); }
    toggleAttribute(k, force) {
      const on = force === undefined ? !this.attrs.has(k) : !!force;
      if (on) this.attrs.set(k, ''); else this.attrs.delete(k);
      return on;
    }
    addEventListener(type, fn) {
      if (!this.listeners.has(type)) this.listeners.set(type, []);
      this.listeners.get(type).push(fn);
    }
    removeEventListener(type, fn) {
      const arr = this.listeners.get(type);
      if (arr) this.listeners.set(type, arr.filter(x => x !== fn));
    }
    append(...nodes) {
      for (const n of nodes) {
        if (n == null || n === false) continue;
        if (typeof n === 'string' || typeof n === 'number') {
          this.children.push({ nodeType: 3, textContent: String(n) });
          this.textContent += String(n);
        } else {
          n.parentNode = this;
          this.children.push(n);
        }
      }
    }
    appendChild(n) { this.append(n); return n; }
    replaceChildren(...nodes) { this.children = []; this.textContent = ''; this.append(...nodes); }
    before() {}
    remove() { if (this.parentNode) this.parentNode.children = this.parentNode.children.filter(x => x !== this); }
    showModal() { this.open = true; }
    close() { this.open = false; (this.listeners.get('close') || []).forEach(fn => fn()); }
    focus() {}
    get nextElementSibling() { return null; }
    get lastChild() { return this.children[this.children.length - 1] || null; }
    getBoundingClientRect() { return { left: 0, top: 0, right: 400, bottom: 600 }; }
    _matches(sel) {
      if (!sel) return false;
      const mData = /^\[data-k="([^"]+)"\]$/.exec(sel);
      if (mData) return this.dataset.k === mData[1];
      if (sel === 'dialog.iv-response') return this.tagName === 'DIALOG' && this.classList.contains('iv-response');
      if (sel === '.iv-btn-t') return this.classList.contains('iv-btn-t');
      if (sel === '.ir-livebar') return this.classList.contains('ir-livebar');
      if (sel === '.iv-jam-rail') return this.classList.contains('iv-jam-rail');
      if (sel === 'header [aria-pressed=true], .ir-presets [aria-pressed=true], .ir-options:not(.ir-voice) [aria-pressed=true]') {
        return this.getAttribute('aria-pressed') === 'true';
      }
      if (sel === 'header button') return this.tagName === 'BUTTON';
      return false;
    }
    querySelector(sel) {
      for (const ch of this.children) {
        if (ch.nodeType !== 1) continue;
        if (ch._matches(sel)) return ch;
        const hit = ch.querySelector(sel);
        if (hit) return hit;
      }
      return null;
    }
    querySelectorAll(sel) {
      const out = [];
      const walk = (n) => {
        for (const ch of n.children || []) {
          if (ch.nodeType !== 1) continue;
          if (ch._matches(sel)) out.push(ch);
          walk(ch);
        }
      };
      walk(this);
      return out;
    }
    closest() { return root; }
  }

  const root = new MiniNode('div');
  const head = new MiniNode('head');
  const ids = new Map();
  const doc = {
    baseURI: 'http://localhost/',
    head,
    activeElement: null,
    createElement: (tag) => new MiniNode(tag),
    createTextNode: (t) => ({ nodeType: 3, textContent: String(t) }),
    getElementById: (id) => ids.get(id) || null,
  };
  const origAppend = head.append.bind(head);
  head.append = (...nodes) => {
    for (const n of nodes) { if (n?.id) ids.set(n.id, n); }
    return origAppend(...nodes);
  };
  return { MiniNode, root, head, doc };
}

test('band-response auto-arms Short replies on Listen connect, preserves Trade, and sets 44px .ir-device', async () => {
  const src = readFileSync(resolve(ROOT, 'dev/src/band/band-response.js'), 'utf8');
  const { MiniNode, root, head, doc } = createMiniDom();
  const mk = (tag, props, ...kids) => {
    const el = doc.createElement(tag);
    if (props) for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2).toLowerCase(), v);
      else el.setAttribute(k, v === true ? '' : v);
    }
    kids.flat().forEach(c => el.append(c));
    return el;
  };
  const listenState = { active: false, mode: 'off', status: 'off', rms: 0, onsetsHeard: 0, lastNoteName: '' };
  const windowObj = {
    location: { hash: '#/jam' },
    IntervalStore: { getJSON: () => null, setJSON: () => {} },
    IntervalListen: {
      connect: async (mode) => { listenState.active = true; listenState.mode = mode; listenState.status = 'live'; return true; },
      stop: () => { listenState.active = false; listenState.status = 'off'; },
      listAudioInputs: async () => [],
      subscribe: () => () => {},
      getDiagnostics: () => ({ ...listenState }),
    },
    IntervalBand: {
      previewing: null,
      prefs: { style: 'jazz', players: { keys: { on: true, vol: 0.8, voice: 'ep' }, gtr: { on: true, vol: 0.8 }, synth: { on: false } } },
      STYLES: { jazz: { name: 'Jazz Swing' } },
      KEYS_VOICES: { ep: 'Electric piano', moonlight: 'Moonlight', meta: 'Meta' },
      gridFor: () => ({ sub: 3 }),
      getEngine: () => 'v2',
      position: () => null,
      soundingMarks: () => null,
    },
    IntervalBandV2: { attachListen: () => true, status: () => ({ liveAdapt: {} }) },
  };
  vm.runInNewContext(src, {
    window: windowObj,
    document: doc,
    Node: MiniNode,
    URL,
    CSS: { escape: (x) => String(x) },
    location: windowObj.location,
    addEventListener: () => {},
    removeEventListener: () => {},
    setTimeout,
  });

  const btn = mk('button', { 'data-k': 'jam-response' }, mk('span', { class: 'iv-btn-t' }, 'Improvise'));
  const jamView = mk('div', null, mk('ol', { class: 'iv-jam-rail' }));
  const state = { choice: null, button: btn };
  const jam = {
    view: jamView,
    pending: null,
    playing: false,
    bandStarting: false,
    writing: () => false,
    wmode: 'play',
    songMode: () => false,
    bandOn: () => false,
    song: () => ({ meter: '4/4' }),
    repeat: () => 'section',
    responseState: () => state,
    api: { context: { get: () => ({ tempo: 120 }) } },
    primary: () => {},
  };

  windowObj.IVBandResponse(jam, state, { l: mk });
  const styleEl = head.children.find(c => c.id === 'iv-response-style');
  assert.ok(styleEl && /\.ir-device\s*\{[^}]*min-height:\s*44px/.test(styleEl.textContent), '.ir-device must have min-height: 44px');

  // Turning on Mic from Original auto-arms responsive (Short replies)
  const dlg = root.querySelector('dialog.iv-response');
  const micBtn = dlg.querySelector('[data-k="response-listen-mic"]');
  assert.ok(micBtn, 'Listen Mic button should exist');
  await micBtn.listeners.get('click')[0]();
  await new Promise(r => setImmediate(r));
  assert.equal(state.choice?.mode, 'responsive');
  assert.equal(state.choice?.variation, 2);

  // Turning on MIDI when Trade is already selected preserves Trade
  const tradeBtn = dlg.querySelector('[data-k="response-trade"]');
  tradeBtn.listeners.get('click')[0]();
  assert.equal(state.choice?.mode, 'trade');
  const midiBtn = dlg.querySelector('[data-k="response-listen-midi"]');
  await midiBtn.listeners.get('click')[0]();
  await new Promise(r => setImmediate(r));
  assert.equal(state.choice?.mode, 'trade');
});

test('Find index includes #/jam?improvise=1 with improvisor keywords', () => {
  const src = readFileSync(resolve(ROOT, 'dev/src/page/module/02-context-audio.js'), 'utf8');
  assert.ok(src.includes('"#/jam?improvise=1"'), 'Find must include #/jam?improvise=1');
  for (const kw of ['improvisor', 'improviser', 'improvise', 'partner', 'trade', 'call and answer']) {
    assert.ok(src.includes(kw), `Find entry keywords must include "${kw}"`);
  }
});

test('Dock Listen attaches Band v2 and survives same-place hashchange', async () => {
  const src = readFileSync(resolve(ROOT, 'dev/src/page/module/07-library-stand-practice.js'), 'utf8');
  const start = src.indexOf('let __ivListenReadout = "";');
  const end = src.indexOf('function ivTransportListenControls()');
  assert.ok(start >= 0 && end > start);
  const snippet = src.slice(start, end);

  let attached = 0;
  let stopped = 0;
  const listeners = new Map();
  const win = {
    location: { hash: '#/jam?improvise=1' },
    IntervalListen: {
      connect: async () => true,
      stop: () => { stopped++; },
      getState: () => ({ active: true, mode: 'mic' }),
      getDiagnostics: () => ({ active: true, mode: 'mic', lastNoteName: 'G4', onsetsHeard: 1 }),
    },
    IntervalBand: { transport: { ctx: null } },
    IntervalBandV2: { attachListen: () => { attached++; } },
    addEventListener: (k, fn) => {
      if (!listeners.has(k)) listeners.set(k, []);
      listeners.get(k).push(fn);
    },
    dispatchEvent: () => {},
  };
  const doc = {
    hidden: false,
    addEventListener: () => {},
    querySelectorAll: () => [],
  };
  const ctx = vm.createContext({
    window: win,
    document: doc,
    location: win.location,
    CustomEvent: class { constructor(type, init) { this.type = type; this.detail = init?.detail; } },
    ivEnsureFb: () => {},
    ivLate: async () => {},
  });
  vm.runInContext(snippet, ctx);

  const ok = await ctx.ivConnectLiveInput('mic');
  assert.equal(ok, true);
  assert.equal(attached, 1, 'ivConnectLiveInput must call IntervalBandV2.attachListen()');

  const onHash = listeners.get('hashchange')[0];
  // Same place (#/jam?improvise=1 -> #/jam) must NOT stop listening
  win.location.hash = '#/jam';
  onHash();
  assert.equal(stopped, 0, 'Same-place hashchange within #/jam must not stop listening');

  // Leaving #/jam -> #/library MUST stop listening
  win.location.hash = '#/library';
  onHash();
  assert.equal(stopped, 1, 'Leaving #/jam must stop listening');
});

test('Menu architecture unifies Improvise in Jam dock, Tools directory, and desktop subrow', () => {
  const libSrc = readFileSync(resolve(ROOT, 'dev/src/page/module/07-library-stand-practice.js'), 'utf8');
  const jamIdx = libSrc.indexOf('jam: ["Jam"');
  const impIdx = libSrc.indexOf('improvise: ["Improvise"');
  assert.ok(jamIdx >= 0 && impIdx > jamIdx, 'ivTools.directory must list improvise right after jam');
  assert.ok(libSrc.slice(impIdx, impIdx + 160).includes('#/jam?improvise=1'), 'improvise tool must point to #/jam?improvise=1');

  const cmpSrc = readFileSync(resolve(ROOT, 'dev/src/library/compare.js'), 'utf8');
  assert.ok(cmpSrc.includes('jam:"Jam"'), 'compare.js places map must label jam as Jam');

  const jamSrc = readFileSync(resolve(ROOT, 'dev/src/page/module/08-jam-boot.js'), 'utf8');
  const trackOptsBlock = jamSrc.slice(jamSrc.indexOf('trackOpts = () => ['), jamSrc.indexOf('const inviteEl ='));
  assert.ok(!trackOptsBlock.includes('responseButton()'), 'responseButton() must not remain in trackOpts()');
  const tcStart = jamSrc.indexOf('transportControls() {');
  const tcBlock = jamSrc.slice(tcStart, jamSrc.indexOf('circleButton() {', tcStart));
  assert.ok(tcBlock.includes('c && !this.phoneStage() ? this.responseButton() : null'), 'desktop transportControls must render responseButton() beside Listen');
  assert.ok(jamSrc.includes('const deskGrid = !onPhone && !this.pending && (this.writeDesk || !this.shapes() || !this.st.largeCharts);'), 'deskGrid must include desktop Write, multi-section songs, invitations and Studio');
  assert.ok(jamSrc.includes('this.writeDesk = !!(writing && S && !onPhone && !this.pending && widePlace);'), 'compact devices and pending previews keep the Play layout');
  assert.ok(jamSrc.includes('class: "ivj-subrow"'), 'desktop Jam must render .ivj-subrow container');

  const respSrc = readFileSync(resolve(ROOT, 'dev/src/band/band-response.js'), 'utf8');
  assert.ok(respSrc.includes("jam.view.querySelector('.ivj-subrow')"), 'updateLiveBar must mount inside .ivj-subrow when present');
});
