// Visual integrity CDP gate: checks overlaps, button overflow, nav clipping,
// horizontal overflow, Jam legend completeness, Jam invitation consistency,
// and console/page errors across 4 viewports x Day & Night.
// Usage: node dev/tests/visual_integrity.cjs
'use strict';

const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { existsSync, mkdtempSync, readFileSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join, resolve } = require('node:path');
const { setTimeout: pause } = require('node:timers/promises');

const root = resolve(__dirname, '../../');
const chrome = [
  process.env.CHROME_PATH,
  ...['ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'].map(k =>
    join(process.env[k] || '', 'Google/Chrome/Application/chrome.exe')
  ),
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
].find(f => f && existsSync(f));

const VIEWPORTS = [
  { name: '390x844', width: 390, height: 844, dsf: 2, mobile: true },
  { name: '1366x768', width: 1366, height: 768, dsf: 1, mobile: false },
  { name: '1720x720', width: 1720, height: 720, dsf: 2, mobile: false },
  { name: '1920x1080', width: 1920, height: 1080, dsf: 1, mobile: false },
];

const THEMES = ['day', 'night'];
const ROUTES = [
  { name: 'stand', hash: '#/stand' },
  { name: 'fretboard', hash: '#/fretboard' },
  { name: 'library', hash: '#/library' },
  { name: 'practice', hash: '#/practice' },
  { name: 'jam-play', hash: '#/jam' },
  { name: 'jam-write', hash: '#/jam', clickWrite: true },
];

async function until(fn, desc, timeout = 15000) {
  const end = Date.now() + timeout;
  while (Date.now() < end) {
    const v = await fn();
    if (v) return v;
    await pause(100);
  }
  throw new Error('Timed out waiting for ' + desc);
}

async function openSession(port, errors) {
  const pages = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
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
      const e = msg.params.exceptionDetails;
      errors.push('pageerror: ' + (e.exception?.description || e.text));
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push('console.error: ' + msg.params.args.map(a => a.value ?? a.description).join(' '));
    } else if (msg.method === 'Network.responseReceived') {
      const { status, url } = msg.params.response;
      if (status >= 400 && !url.endsWith('/favicon.ico')) {
        errors.push(`http ${status}: ${url}`);
      }
    }
  };
  const call = (method, params = {}) => new Promise((res, rej) => {
    const t = setTimeout(() => rej(new Error(method + ' timed out')), 15000);
    pending.set(++id, msg => {
      clearTimeout(t);
      if (msg.error) rej(new Error(msg.error.message));
      else res(msg.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evaluate = async expression => {
    const r = await call('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) {
      throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    }
    return r.result.value;
  };
  return { call, evaluate, close: () => ws.close() };
}

const AUDIT_FN = `(() => {
  const issues = [];
  const vis = el => {
    if (!el || !el.isConnected) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) return false;
    if (el.closest('[hidden]')) return false;
    const det = el.closest('details:not([open])');
    if (det && !el.closest('summary')) return false;
    const r = el.getBoundingClientRect();
    return r.width > 1 && r.height > 1;
  };
  const srOnly = el => {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (r.width <= 2 && r.height <= 2) return true;
    if (cs.clip === 'rect(0px, 0px, 0px, 0px)') return true;
    if (cs.clipPath && cs.clipPath.includes('inset(50%)')) return true;
    return false;
  };
  const labelOf = el => (el.getAttribute('data-k') || el.getAttribute('aria-label') || el.textContent || el.tagName).trim().replace(/\\s+/g, ' ').slice(0, 32);

  // 1. Horizontal page overflow
  const docOverflow = document.documentElement.scrollWidth - window.innerWidth;
  if (docOverflow > 2) {
    issues.push({ kind: 'page-overflow', detail: 'scrollWidth=' + document.documentElement.scrollWidth + ' innerWidth=' + window.innerWidth });
  }

  // 2. Sibling overlaps in .iv-dock-in, .iv-rail, .iv-jg-bar
  const rowSelectors = ['.iv-dock-in', '.iv-rail', '.iv-jg-bar'];
  for (const sel of rowSelectors) {
    for (const container of document.querySelectorAll(sel)) {
      if (!vis(container)) continue;
      // Collect leaf interactive controls (avoid parent/child false positives)
      const all = [...container.querySelectorAll('a, button, select, input, .iv-stepper, .iv-ctxchip, .iv-pulsechip')].filter(vis);
      const controls = all.filter(el => {
        // Skip buttons inside .iv-stepper so stepper is checked as a unit (and check its inner buttons separately)
        if (el.matches('button') && el.closest('.iv-stepper')) return false;
        return !all.some(other => other !== el && other.contains(el));
      });
      const checkOverlap = (list, scope) => {
        for (let i = 0; i < list.length; i++) {
          const a = list[i].getBoundingClientRect();
          for (let j = i + 1; j < list.length; j++) {
            const b = list[j].getBoundingClientRect();
            const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
            const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
            if (oy > 3 && ox > 2) {
              issues.push({
                kind: 'overlap',
                scope,
                a: labelOf(list[i]),
                b: labelOf(list[j]),
                ox: Math.round(ox),
                oy: Math.round(oy),
              });
            }
          }
        }
      };
      checkOverlap(controls, sel);
      for (const st of container.querySelectorAll('.iv-stepper')) {
        if (!vis(st)) continue;
        const inner = [...st.children].filter(c => vis(c) && !srOnly(c));
        checkOverlap(inner, sel + ' .iv-stepper');
      }
      // Also check top-level nav links vs brand vs tools inside .iv-rail
      if (sel === '.iv-rail') {
        const navItems = [...container.querySelectorAll('.iv-nav .iv-navitem')].filter(vis);
        for (const el of navItems) {
          const r = el.getBoundingClientRect();
          if (r.right > window.innerWidth + 1 || r.left < -1) {
            issues.push({
              kind: 'nav-clip',
              el: labelOf(el),
              left: Math.round(r.left),
              right: Math.round(r.right),
              innerWidth: window.innerWidth,
            });
          }
        }
        const brand = container.querySelector('.iv-brand');
        const tools = container.querySelector('.iv-bar-tools');
        const setBtn = container.querySelector('.iv-rail-foot');
        const groups = [brand, ...navItems, tools, setBtn].filter(vis);
        checkOverlap(groups, '.iv-rail-groups');
      }
    }
  }

  // 3. Button/pill content overflow in .iv-dock-in and .iv-rail
  for (const sel of ['.iv-dock-in', '.iv-rail']) {
    for (const container of document.querySelectorAll(sel)) {
      if (!vis(container)) continue;
      const btns = [...container.querySelectorAll('a, button, .iv-stepper-v')].filter(el => vis(el) && !srOnly(el));
      for (const btn of btns) {
        const br = btn.getBoundingClientRect();
        if (btn.scrollWidth > btn.clientWidth + 2) {
          issues.push({
            kind: 'btn-overflow',
            scope: sel,
            el: labelOf(btn),
            scrollWidth: Math.round(btn.scrollWidth),
            clientWidth: Math.round(btn.clientWidth),
          });
        }
        for (const child of btn.children) {
          if (!vis(child) || srOnly(child)) continue;
          const cr = child.getBoundingClientRect();
          if (cr.left < br.left - 2 || cr.right > br.right + 2) {
            issues.push({
              kind: 'child-overflow',
              scope: sel,
              el: labelOf(btn),
              child: labelOf(child),
              btnRect: [Math.round(br.left), Math.round(br.right)],
              childRect: [Math.round(cr.left), Math.round(cr.right)],
            });
          }
        }
      }
    }
  }

  // 4. Jam legend completeness
  const jamView = document.querySelector('.iv-place[data-place="jam"]:not([hidden])');
  if (jamView) {
    const neck = jamView.querySelector('.iv-jam-neck');
    if (neck && vis(neck)) {
      const shapes = new Set();
      for (const n of neck.querySelectorAll('.udf-n')) {
        if (n.classList.contains('k-route') || n.closest('[hidden]')) continue;
        if (n.classList.contains('s-sq')) shapes.add('home');
        if (n.classList.contains('s-hex')) shapes.add('colour');
        // Fallback: inspect IntervalMarks path shape via class on note or shape attribute
        const ds = n.getAttribute('data-shape');
        if (ds === 'square') shapes.add('home');
        if (ds === 'hex') shapes.add('colour');
      }
      // Also inspect actual SVG path vertex/arc signature if IntervalMarks classes vary
      for (const p of neck.querySelectorAll('path.udf-n-shape')) {
        const d = p.getAttribute('d') || '';
        const arcs = (d.match(/A/g) || []).length;
        if (arcs === 6) shapes.add('colour');
        if (arcs === 4 && /H/.test(d) && /V/.test(d)) shapes.add('home');
      }
      const legend = jamView.querySelector('.iv-mk-legend');
      const hasHome = !!(legend && legend.querySelector('.mk-sym.is-home'));
      const hasColour = !!(legend && legend.querySelector('.mk-sym.is-colour'));
      if (shapes.has('home') && !hasHome) {
        issues.push({ kind: 'legend-missing', role: 'home' });
      }
      if (shapes.has('colour') && !hasColour) {
        issues.push({ kind: 'legend-missing', role: 'colour' });
      }
    }

    // 5. Jam invitation consistency
    const invite = jamView.querySelector('.ivj-invite');
    if (invite && vis(invite)) {
      const txt = invite.textContent || '';
      // Match explicit chord progression sequences like "Em – C – G – D" or "C - G - Am - F"
      const seqRe = /([A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\\d?(?:\\/[A-G][#b]?)?(?:\\s*[–—-]\\s*[A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\\d?(?:\\/[A-G][#b]?)?){1,7})/g;
      const cards = [...jamView.querySelectorAll('.iv-jam-bar .iv-jam-sym')]
        .map(el => el.textContent.trim().replace(/♭/g, 'b').replace(/♯/g, '#'));
      if (cards.length) {
        const cardSet = new Set(cards);
        const cardRoots = new Set(cards.map(c => c.split('/')[0]));
        let m;
        while ((m = seqRe.exec(txt)) !== null) {
          const toks = m[1].split(/\\s*[–—-]\\s*/).map(s => s.trim().replace(/♭/g, 'b').replace(/♯/g, '#')).filter(Boolean);
          const missing = toks.filter(t => !cardSet.has(t) && !cardRoots.has(t.split('/')[0]));
          if (missing.length) {
            issues.push({ kind: 'invite-mismatch', text: txt.slice(0, 80), missing, cards });
          }
        }
      }
    }
  }

  return issues;
})()`;

async function main() {
  if (!chrome) {
    console.error('FAIL: No Chrome/Edge binary found');
    process.exit(1);
  }
  const temp = mkdtempSync(join(tmpdir(), 'interval-vis-'));
  const profile = join(temp, 'profile');
  const children = [];
  const launch = (cmd, args) => {
    const child = spawn(cmd, args, { cwd: root, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] });
    children.push(child);
    return child;
  };
  let client;
  const failures = [];
  try {
    const server = launch(process.execPath, ['dev/tools/serve.mjs', '0']);
    const [line] = await once(server.stdout, 'data');
    const base = line.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    const browser = launch(chrome, [
      '--headless=new', '--no-first-run', '--no-default-browser-check',
      '--disable-background-networking', '--remote-debugging-port=0',
      '--user-data-dir=' + profile, '--autoplay-policy=no-user-gesture-required',
      'about:blank',
    ]);
    const active = join(profile, 'DevToolsActivePort');
    const port = await until(() => {
      if (browser.exitCode !== null) throw new Error('Chrome exited during startup');
      return existsSync(active) && Number(readFileSync(active, 'utf8').split('\n')[0]);
    }, 'Chrome DevTools port');
    const errors = [];
    client = await openSession(port, errors);
    const { call, evaluate } = client;
    for (const d of ['Page', 'Runtime', 'Network']) await call(d + '.enable');
    await call('Page.addScriptToEvaluateOnNewDocument', {
      source: "localStorage.setItem('interval.tour.v1','done');",
    });

    for (const theme of THEMES) {
      await call('Page.addScriptToEvaluateOnNewDocument', {
        source: `localStorage.setItem('interval.theme','${theme}');`,
      });
      await call('Page.navigate', { url: base + 'index.html#/stand' });
      await until(() => evaluate('!!window.IVHost && document.readyState === "complete"'), 'IVHost');
      await evaluate(`(() => {
        document.documentElement.dataset.theme = '${theme}';
        if (window.interval?.api?.context?.set) window.interval.api.context.set({ theme: '${theme}' });
      })()`);
      await pause(250);

      for (const vp of VIEWPORTS) {
        await call('Emulation.setDeviceMetricsOverride', {
          width: vp.width, height: vp.height, deviceScaleFactor: vp.dsf, mobile: vp.mobile,
        });
        await evaluate('window.dispatchEvent(new Event("resize"))');
        await pause(200);

        for (const route of ROUTES) {
          errors.length = 0;
          await evaluate(`location.hash = ${JSON.stringify(route.hash)}`);
          await pause(300);
          await until(() => evaluate(`(() => {
            const p = document.querySelector('.iv-place:not([hidden])');
            return p && p.innerText.trim().length > 10;
          })()`), `${theme} ${vp.name} ${route.name}`).catch(() => {});

          if (route.clickWrite) {
            await evaluate(`(() => {
              const btn = [...document.querySelectorAll('.iv-place[data-place="jam"] button')]
                .find(b => b.getAttribute('data-k') === 'jam-write' || /^\\s*Write\\s*$/i.test(b.textContent || ''));
              if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
            })()`);
            await pause(300);
          }

          await evaluate('new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))');
          await pause(150);
          const issues = await evaluate(AUDIT_FN);
          if (errors.length) {
            for (const e of errors) issues.push({ kind: 'runtime-error', detail: e });
          }
          if (issues.length) {
            failures.push({ theme, vp: vp.name, route: route.name, issues });
          }

          // Photo 1-3 regression check on desktop Jam (1720x720): G/B legend + is-practice dock clamp
          if (theme === 'day' && vp.name === '1720x720' && route.name === 'jam-play') {
            const photoIssues = await evaluate(`(() => {
              const out = [];
              const dock = document.querySelector('.iv-dock.is-jam');
              const hadPractice = dock ? dock.classList.contains('is-practice') : false;
              if (dock) dock.classList.add('is-practice');
              const dockIn = dock && dock.querySelector('.iv-dock-in');
              if (dock && dockIn) {
                const dr = dock.getBoundingClientRect();
                if (dockIn.scrollWidth > dock.clientWidth + 2) {
                  out.push({ kind: 'practice-dock-overflow', scrollWidth: Math.round(dockIn.scrollWidth), clientWidth: Math.round(dock.clientWidth) });
                }
                const kids = [...dockIn.querySelectorAll('button, .iv-stepper')].filter(el => {
                  const cs = getComputedStyle(el);
                  return cs.display !== 'none' && cs.visibility !== 'hidden' && !el.closest('.iv-stepper') || el.classList.contains('iv-stepper');
                });
                for (let i = 0; i < kids.length; i++) {
                  const a = kids[i].getBoundingClientRect();
                  if (a.width < 2 || a.height < 2) continue;
                  for (let j = i + 1; j < kids.length; j++) {
                    const b = kids[j].getBoundingClientRect();
                    if (b.width < 2 || b.height < 2) continue;
                    const oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
                    const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left);
                    if (oy > 3 && ox > 2) out.push({ kind: 'practice-dock-overlap', a: kids[i].textContent.trim().slice(0,20), b: kids[j].textContent.trim().slice(0,20), ox: Math.round(ox), oy: Math.round(oy) });
                  }
                }
                if (dr.width < 200) out.push({ kind: 'practice-dock-tiny', width: Math.round(dr.width) });
              }
              if (dock && !hadPractice) dock.classList.remove('is-practice');
              // Check IntervalMarks.present directly for ghost home square on G/B in C major
              if (window.IntervalMarks?.present) {
                const items = window.IntervalMarks.present(
                  [
                    { kind: 'note', shape: 'diamond', home: false },
                    { kind: 'note', shape: void 0, home: false },
                    { kind: 'ghost', shape: 'square', home: false, label: 'C' },
                  ],
                  { home: 'C home', root: 'G/B root', tone: 'G/B tone', colour: 'colour note', scale: 'also fits' }
                );
                if (!items.some(x => x.role === 'home')) out.push({ kind: 'legend-missing-ghost-home', items });
              }
              return out;
            })()`);
            if (photoIssues.length) failures.push({ theme, vp: vp.name, route: 'jam-photo-regression', issues: photoIssues });
          }
        }
      }
    }

    // P4/P4.2 pilot-card & Library Interactive labs regression checks (desktop day 1366x768)
    await call('Emulation.setDeviceMetricsOverride', { width: 1366, height: 768, deviceScaleFactor: 1, mobile: false });
    {
      errors.length = 0;
      await evaluate(`location.hash = "#/library"`);
      const labOk = await until(() => evaluate(`(() => {
        const s = document.querySelector('.iv-s3');
        return s && s.dataset.seg === 'reference' && document.querySelectorAll('.iv-s3-bts.is-labs li').length === 3;
      })()`), 'default library interactive labs', 12000).catch(() => false);
      if (!labOk) failures.push({ theme: 'day', vp: '1366x768', route: 'library-labs-default', issues: [{ kind: 'labs-missing-on-reference' }] });
    }
    const pilots = [
      { id: 'E08.one-note-change.1', sel: '.iv-tool.is-scene', expectText: 'C' },
      { id: 'E03.first-inversion.1', sel: '.iv-tool.is-whatchord', expectText: 'G/B' },
      { id: 'E31.dorian.1', sel: '.iv-tool.is-scene', expectText: 'F♯' },
    ];
    for (const pl of pilots) {
      errors.length = 0;
      await evaluate(`location.hash = ${JSON.stringify('#/library/' + pl.id)}`);
      const ok = await until(() => evaluate(`(() => {
        const card = document.querySelector(${JSON.stringify(pl.sel)});
        if (!card) return false;
        const txt = card.textContent || '';
        return txt.includes(${JSON.stringify(pl.expectText)});
      })()`), `pilot ${pl.id}`, 12000).catch(() => false);
      const pIssues = [];
      if (!ok) pIssues.push({ kind: 'pilot-missing', id: pl.id, sel: pl.sel, expectText: pl.expectText });
      const overflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
      if (overflow > 2) pIssues.push({ kind: 'pilot-overflow', id: pl.id, overflow });
      for (const e of errors) pIssues.push({ kind: 'runtime-error', detail: e });
      if (pIssues.length) failures.push({ theme: 'day', vp: '1366x768', route: 'pilot:' + pl.id, issues: pIssues });
    }
    // Verify Jam handoff from E08.one-note-change.1 loads C-Am-F-G without receipt error
    {
      errors.length = 0;
      await evaluate(`location.hash = "#/library/E08.one-note-change.1"`);
      await until(() => evaluate(`!!document.querySelector('.iv-tool.is-scene [data-k^="sc-jam-"]')`), 'E08 jam link', 10000);
      await evaluate(`document.querySelector('.iv-tool.is-scene [data-k^="sc-jam-"]').click()`);
      const jamOk = await until(() => evaluate(`location.hash.startsWith('#/jam')`), 'jam route', 10000).catch(() => false);
      await pause(800);
      const jamText = await evaluate(`document.body.innerText`);
      if (!jamOk || /Couldn.t read this progression/i.test(jamText)) {
        failures.push({ theme: 'day', vp: '1366x768', route: 'pilot-jam-handoff', issues: [{ kind: 'jam-handoff-failed', hash: await evaluate('location.hash'), badReceipt: /Couldn.t read this progression/i.test(jamText) }] });
      }
    }
    // P5/P6 surface regression checks (desktop day 1366x768)
    {
      errors.length = 0;
      await evaluate(`location.hash = "#/fretboard/shapes"`);
      const revOk = await until(() => evaluate(`document.querySelectorAll('.iv-at-revgrp button').length >= 3`), 'Reveal strip', 10000).catch(() => false);
      const revOverflow = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
      if (revOk) {
        await evaluate(`document.querySelector('[data-k="at-rev-roles"]')?.click(); document.querySelector('[data-k="at-q-warp"]')?.click();`);
        await pause(250);
        await evaluate(`document.querySelector('[data-k="at-q-warp"]')?.click(); document.querySelector('[data-k="at-rev-scale"]')?.click();`);
      }
      if (!revOk || revOverflow > 2 || errors.length) {
        failures.push({ theme: 'day', vp: '1366x768', route: 'p5-fretboard-reveal', issues: [{ revOk, revOverflow, errors: errors.slice() }] });
      }
    }
    {
      errors.length = 0;
      await evaluate(`location.hash = "#/jam"`);
      const gearOk = await until(() => evaluate(`(() => { const g = document.querySelector('.iv-jg-gear'); return g && g.textContent.trim().length > 0; })()`), 'Jam Gear Shift HUD', 10000).catch(() => false);
      const jamOv = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
      if (!gearOk || jamOv > 2 || errors.length) {
        failures.push({ theme: 'day', vp: '1366x768', route: 'p5-jam-gear', issues: [{ gearOk, jamOv, errors: errors.slice() }] });
      }
    }
    {
      errors.length = 0;
      await evaluate(`location.hash = "#/practice/compare"`);
      const chemOk = await until(() => evaluate(`document.querySelectorAll('.iv-cmp-chem button').length === 6`), 'Compare 1-fret chemistry', 10000).catch(() => false);
      if (chemOk) {
        await evaluate(`document.querySelector('[data-k="cmp-chem-maj-sus4"]').click()`);
        await pause(250);
      }
      const chemActive = await evaluate(`document.querySelector('[data-k="cmp-chem-maj-sus4"]')?.getAttribute('aria-pressed') === 'true'`);
      if (!chemOk || !chemActive || errors.length) {
        failures.push({ theme: 'day', vp: '1366x768', route: 'p5-compare-chem', issues: [{ chemOk, chemActive, errors: errors.slice() }] });
      }
    }
    {
      errors.length = 0;
      await evaluate(`location.hash = "#/library?tab=lessons"`);
      const gpOk = await until(() => evaluate(`document.querySelectorAll('.iv-s3-gpath .iv-s3-stage').length === 6`), '6-stage Guided Path', 10000).catch(() => false);
      const gpOv = await evaluate('document.documentElement.scrollWidth - window.innerWidth');
      if (!gpOk || gpOv > 2 || errors.length) {
        failures.push({ theme: 'day', vp: '1366x768', route: 'p6-guided-path', issues: [{ gpOk, gpOv, errors: errors.slice() }] });
      }
    }
  } finally {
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
  }

  if (failures.length) {
    console.log(`visual_integrity: FAIL (${failures.length} viewport/route/theme failures)`);
    for (const f of failures) {
      console.log(`  [${f.theme} ${f.vp} ${f.route}]`);
      for (const i of f.issues) console.log('    -', JSON.stringify(i));
    }
    process.exit(1);
  }
  console.log(`visual_integrity: PASS (${THEMES.length} themes x ${VIEWPORTS.length} viewports x ${ROUTES.length} routes = ${THEMES.length * VIEWPORTS.length * ROUTES.length} checks)`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
