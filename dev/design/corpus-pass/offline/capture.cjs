// Records readings from the draft preview (../preview.mjs on 41752) for the offline review file: the text as the app
// shows it, a picture of every tool, figure, lab and lens, and the app's own sound for each control.
//   NODE_PATH=<playwright+sharp> node dev/design/corpus-pass/offline/capture.cjs E07 E01 ... [--port=41752]
// Writes offline/cache/<id>.json and offline/cache/<id>/*. An empty Chrome profile, muted, no microphone.
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('node:fs'), path = require('node:path');
const { encode } = require('./adpcm.cjs');
const args = process.argv.slice(2), ids = args.filter((a) => !a.startsWith('--'));
const port = (args.find((a) => a.startsWith('--port=')) || '--port=41752').slice(7);
const RATE = 24000, cache = path.join(__dirname, 'cache');

function tap() {
  localStorage.setItem('interval.tour.v1', 'done');
  localStorage.setItem('interval.prefs.v1', JSON.stringify({ theme: 'light' }));
  window.take = []; window.saving = false; window.loud = { first: 0, last: 0 };
  const taps = new Map(), connect = AudioNode.prototype.connect;
  AudioNode.prototype.connect = function (dest, ...rest) {
    if (dest === this.context.destination && this.context.createScriptProcessor) {
      if (!taps.has(dest)) {
        const sink = this.context.createScriptProcessor(2048, 1, 1);
        sink.onaudioprocess = (e) => {
          if (!window.saving) return;
          const x = e.inputBuffer.getChannelData(0); window.sr = e.inputBuffer.sampleRate; window.take.push(x.slice());
          let m = 0; for (let i = 0; i < x.length; i += 4) m = Math.max(m, Math.abs(x[i]));
          if (m > 0.002) { const t = performance.now(); window.loud.first ||= t; window.loud.last = t; }
        };
        connect.call(sink, dest); taps.set(dest, sink);
      }
      connect.call(this, taps.get(dest));
    }
    return connect.call(this, dest, ...rest);
  };
}

(async () => {
  fs.mkdirSync(cache, { recursive: true });
  const browser = await chromium.launch({ channel: 'chrome', args: ['--mute-audio'] });
  for (const id of ids) {
    const dir = path.join(cache, id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    const p = await browser.newPage({ viewport: { width: 412, height: 900 }, deviceScaleFactor: 2, serviceWorkers: 'block', hasTouch: true });
    p.setDefaultTimeout(20000);
    const errors = []; p.on('pageerror', (e) => errors.push(e.message));
    await p.addInitScript(tap);
    await p.goto(`http://127.0.0.1:${port}/#/library/${id}`);
    await p.waitForSelector('.iv-prose', { timeout: 30000 });
    await p.waitForTimeout(1500);
    // load every lazy tool
    for (let i = 0; i < 60; i++) {
      const moved = await p.evaluate(() => { const b = [...document.querySelectorAll('*')].find((e) => e.contains(document.querySelector('.iv-prose')) && e.scrollHeight > e.clientHeight + 40 && /(auto|scroll)/.test(getComputedStyle(e).overflowY)) || document.scrollingElement; const was = b.scrollTop; b.scrollTop += 700; return b.scrollTop !== was; });
      await p.waitForTimeout(180); if (!moved) break;
    }
    await p.waitForFunction(() => !document.querySelector('.iv-prose [aria-busy=true]'), null, { timeout: 20000 }).catch(() => {});
    await p.waitForTimeout(1000);

    // hide the app's fixed bars so pictures show only the tool
    await p.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const c = getComputedStyle(e).position; if ((c === 'fixed' || c === 'sticky') && !e.closest('.iv-prose') && !e.contains(document.querySelector('.iv-prose'))) e.style.visibility = 'hidden'; } });
    const head = await p.evaluate(() => ({ title: document.querySelector('.iv-article-head h1, .iv-article h1')?.textContent.trim(), kicker: document.querySelector('.iv-article-head .iv-kicker')?.textContent.trim(), summary: document.querySelector('.iv-article-head .iv-sum, .iv-article-head p')?.textContent.trim() }));
    const n = await p.evaluate(() => { const kids = [...document.querySelector('.iv-prose').children]; kids.forEach((k, i) => k.setAttribute('data-cap', i)); return kids.length; });
    const items = [];
    let clip = 0, img = 0;
    const el = (i) => p.locator(`.iv-prose > [data-cap="${i}"]`);
    const shoot = async (loc, name) => {
      await loc.scrollIntoViewIfNeeded(); await p.waitForTimeout(250);
      const buf = await loc.screenshot();
      const file = `${name || 'i' + img++}.webp`;
      const meta = await sharp(buf).webp({ quality: 78 }).toFile(path.join(dir, file));
      return { src: `${id}/${file}`, w: meta.width / 2, h: meta.height / 2 };
    };
    const quiet = () => p.evaluate(() => { document.querySelectorAll('.iv-tool .is-on .iv-btn-t').forEach(() => {}); });
    const begin = () => p.evaluate(() => { window.take = []; window.loud = { first: 0, last: 0 }; window.saving = true; });
    // stop when the sound has been quiet for `rest` ms, or after `max` ms
    const settle = async (max = 12000, rest = 900) => {
      const t0 = Date.now();
      for (;;) {
        await p.waitForTimeout(150);
        const l = await p.evaluate(() => window.loud);
        const now = await p.evaluate(() => performance.now());
        if (l.first && now - l.last > rest) break;
        if (!l.first && Date.now() - t0 > 4000) break;
        if (Date.now() - t0 > max) break;
      }
    };
    // stop saving, trim to first sound (and, unless `seconds` is given, to last sound plus a tail), encode
    const save = async (seconds) => {
      const r = await p.evaluate(async ([rate, seconds]) => {
        window.saving = false;
        const n = window.take.reduce((a, x) => a + x.length, 0), all = new Float32Array(n);
        let at = 0; for (const x of window.take) { all.set(x, at); at += x.length; }
        let first = all.findIndex((v) => Math.abs(v) > 0.001);
        if (first < 0) return { error: 'silent' };
        let last = n - 1; while (last > first && Math.abs(all[last]) < 0.0008) last--;
        const sr = window.sr, len = seconds ? Math.min(n - first, Math.round(seconds * sr)) : Math.min(n - first, last - first + Math.round(0.35 * sr));
        const off = new OfflineAudioContext(1, Math.round((len / sr) * rate), rate), src = off.createBufferSource();
        const buf = off.createBuffer(1, len, sr); buf.copyToChannel(all.subarray(first, first + len), 0);
        src.buffer = buf; src.connect(off.destination); src.start();
        const y = (await off.startRendering()).getChannelData(0);
        let peak = 0; for (const v of y) peak = Math.max(peak, Math.abs(v));
        const ints = Int16Array.from(y, (v) => Math.round(32767 * Math.max(-1, Math.min(1, v)))), bytes = new Uint8Array(ints.buffer);
        let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
        return { s: btoa(s), peak, secs: y.length / rate, short: seconds && len < Math.round(seconds * sr) };
      }, [RATE, seconds || 0]);
      if (r.error) return null;
      const pcm = Buffer.from(r.s, 'base64'), x = new Int16Array(pcm.buffer, pcm.byteOffset, pcm.length / 2);
      const gain = Math.min(4, 0.8 / Math.max(r.peak, 0.02)); // even out the levels: necks are quiet, the band is loud
      const file = `c${clip++}.adpcm`;
      fs.writeFileSync(path.join(dir, file), encode(Int16Array.from(x, (v) => Math.max(-32768, Math.min(32767, Math.round(v * gain))))));
      return { src: `${id}/${file}`, secs: +r.secs.toFixed(3), n: x.length };
    };
    const sound = async (loc, opts = {}) => {
      await loc.scrollIntoViewIfNeeded(); await begin(); await loc.click(); await settle(opts.max, opts.rest); return save();
    };
    const html = (i) => el(i).evaluate((node) => {
      const keep = new Set(['P', 'H2', 'H3', 'STRONG', 'B', 'EM', 'I', 'A', 'TABLE', 'THEAD', 'TBODY', 'TR', 'TH', 'TD', 'CAPTION', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'BR', 'CODE', 'SUP', 'SUB']);
      const out = (n) => {
        if (n.nodeType === 3) return n.textContent.replace(/&/g, '&amp;').replace(/</g, '&lt;');
        if (n.nodeType !== 1 || /^(BUTTON|svg|SCRIPT|STYLE)$/.test(n.tagName) || n.getAttribute('aria-hidden') === 'true') return '';
        const inner = [...n.childNodes].map(out).join('');
        if (!keep.has(n.tagName)) return inner;
        const t = n.tagName.toLowerCase();
        if (t === 'a') { const h = n.getAttribute('href') || ''; return /^#\/library\/(?!terms|chords|practice)[A-Za-z0-9.-]+/.test(h) ? `<a href="${h.split('?')[0]}">${inner}</a>` : inner; }
        return `<${t}>${inner}</${t}>`;
      };
      if (node.matches('.iv-table-wrap')) return out(node.querySelector('table') || node);
      return out(node);
    });

    for (let i = 0; i < n; i++) {
      const kind = await el(i).evaluate((e) => {
        if (e.matches('.iv-lab, [data-lab]')) return 'lab';
        if (e.matches('.iv-tool.is-play')) return 'play';
        if (e.matches('.iv-tool.is-chords')) return 'chords';
        if (e.matches('.iv-tool.is-circle')) return 'circle';
        if (e.matches('.iv-tool')) return 'tool';
        if (e.matches('.iv-ln-fig, [data-lens]')) return 'lens';
        if (e.matches('[data-example]')) return 'figure';
        if (e.matches('aside.iv-song')) return 'song';
        if (e.matches('figure')) return 'picture';
        if (e.matches('nav, .iv-toc')) return 'skip';
        return 'text';
      });
      const title = await el(i).evaluate((e) => (e.querySelector('.iv-fig-title strong') || e.querySelector('figcaption strong') || e.querySelector('figcaption'))?.textContent.trim() || '');
      try {
        if (kind === 'skip') continue;
        if (kind === 'text') { const h = await html(i); if (h.trim()) items.push({ t: 'html', html: h }); continue; }
        if (kind === 'song') {
          const s = await el(i).evaluate((e) => ({ lines: e.innerText.split('\n').map((x) => x.trim()).filter(Boolean) }));
          items.push({ t: 'song', ...s }); continue;
        }
        if (kind === 'lab') {
          const lab = await el(i).getAttribute('data-lab');
          if (!lab) { const band = el(i).locator('.ivsr-band').first(); items.push({ t: 'picture', title: title || 'Scale ruler', pic: await shoot((await band.count()) ? band : el(i)), note: 'In the app this scale ruler moves and plays.' }); continue; }
          const states = await el(i).evaluate((e, lab) => [...e.querySelectorAll(`[data-k^="lab-s-${lab}:"]`)].map((b) => ({ k: b.getAttribute('data-k'), label: b.textContent.trim() })), lab);
          const out = { t: 'lab', title, states: [] };
          for (const s of states.length ? states : [{ k: null, label: '' }]) {
            if (s.k) { await p.locator(`[data-k="${s.k}"]`).first().evaluate((b) => b.click()); await p.waitForTimeout(600); }
            const board = el(i).locator('.udf-board, .iv-pulse').first();
            const pic = await shoot(board);
            const marks = await board.evaluate((b) => { const r = b.getBoundingClientRect(); return [...b.querySelectorAll('g.udf-n')].map((g) => { const q = g.getBoundingClientRect(); return { x: (q.x + q.width / 2 - r.x) / r.width, y: (q.y + q.height / 2 - r.y) / r.height, w: Math.max(q.width, q.height) / r.width }; }); });
            const cue = await el(i).evaluate((e) => [...e.querySelectorAll('p, .udf-listen, [class*=listen]')].map((x) => x.textContent.trim()).filter(Boolean).slice(-1)[0] || '');
            const play = el(i).locator(`[data-k="lab-play-${lab}"]`);
            const audio = (await play.count()) ? await sound(play, { max: 15000, rest: 1100 }) : null;
            out.states.push({ label: s.label, pic, marks, cue, audio });
          }
          out.id = lab; items.push(out); continue;
        }
        if (kind === 'play') {
          const vars = await el(i).evaluate((e) => [...e.querySelectorAll('[data-k$="-var:0"], [data-k*="-var:"]')].map((b) => ({ k: b.getAttribute('data-k'), label: b.textContent.trim() })));
          const playK = await el(i).evaluate((e) => e.querySelector('[data-k$="-play"]')?.getAttribute('data-k'));
          const out = { t: 'play', title, vars: [] };
          for (const v of vars.length ? vars : [{ k: null, label: '' }]) {
            if (v.k) { await p.locator(`[data-k="${v.k}"]`).click(); await p.waitForTimeout(400); }
            const info = await el(i).evaluate((e) => ({ chords: [...e.querySelectorAll('.iv-tool-bar')].map((b) => ({ sym: b.querySelector('.iv-tool-sym')?.textContent.trim(), num: b.querySelector('.iv-tool-num')?.textContent.trim() })), bpm: +e.querySelector('.iv-tool-bpm')?.textContent || 90 }));
            const beats = await p.evaluate(() => 4);
            const bar = (60 / info.bpm) * beats, secs = bar * (info.chords.length + 2) + 0.15;
            const go = p.locator(`[data-k="${playK}"]`);
            await go.scrollIntoViewIfNeeded(); await begin(); await go.click();
            await p.waitForFunction(() => window.loud.first, null, { timeout: 15000 });
            await p.waitForTimeout(secs * 1000 + 500);
            const audio = await save(secs);
            await go.click(); await p.waitForTimeout(500);
            out.vars.push({ label: v.label, ...info, beats, audio });
          }
          items.push(out); continue;
        }
        if (kind === 'chords') {
          const charts = el(i).locator('figure.fw-chart');
          const out = { t: 'chords', title, charts: [] };
          for (let c = 0; c < (await charts.count()); c++) {
            const ch = charts.nth(c), sym = await ch.getAttribute('data-sym');
            const pic = await shoot(ch);
            out.charts.push({ sym, pic, audio: await sound(ch, { max: 5000, rest: 700 }) });
          }
          items.push(out); continue;
        }
        if (kind === 'circle') {
          const stage = el(i).locator('.iv-cf-paper').first();
          const pic = await shoot((await stage.count()) ? stage : el(i));
          const lead = await el(i).evaluate((e) => e.querySelector('.iv-tool-lead')?.textContent.trim() || '');
          const hears = await el(i).evaluate((e) => [...e.querySelectorAll('button')].filter((b) => /^(Hear|Compare)/.test(b.textContent.trim())).map((b, j) => { b.setAttribute('data-hear', j); return b.textContent.trim(); }));
          const out = { t: 'circle', title, lead, pic, hears: [] };
          for (let j = 0; j < hears.length; j++) out.hears.push({ label: hears[j], audio: await sound(el(i).locator(`[data-hear="${j}"]`), { max: 10000, rest: 900 }) });
          items.push(out); continue;
        }
        if (kind === 'figure' || kind === 'lens') {
          const ex = await el(i).getAttribute(kind === 'figure' ? 'data-example' : 'data-lens');
          const vars = kind === 'figure' ? await el(i).evaluate((e, ex) => [...e.querySelectorAll(`[data-k^="fig-sel-${ex}:"], [data-k^="fig-${ex}:route-"]`)].map((b) => ({ k: b.getAttribute('data-k'), label: b.textContent.trim() })), ex) : [];
          const playSel = kind === 'figure' ? `[data-k="fig-play-${ex}"]` : `[data-k^="lf-hear-"]`;
          const lead = await el(i).evaluate((e) => [...e.querySelectorAll('figcaption p, .iv-fig-cap, .iv-ln-lead, p')].map((x) => x.textContent.trim()).filter(Boolean).join(' ').slice(0, 600));
          const out = { t: kind, title, lead, vars: [] };
          for (const v of vars.length ? vars : [{ k: null, label: '' }]) {
            if (v.k) { await p.locator(`[data-k="${v.k}"]`).first().evaluate((b) => { b.click(); b.closest('details')?.removeAttribute('open'); }); await p.waitForTimeout(600); }
            const board = el(i).locator(kind === 'figure' ? '.iv-fig-stage' : '.udf-board, svg').first();
            if (kind === 'figure') { await board.scrollIntoViewIfNeeded(); await p.waitForFunction((e) => e.childElementCount > 0, await board.elementHandle(), { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(250); }
            const pic = await shoot((await board.count()) ? board : el(i));
            const cap = await el(i).evaluate((e) => { const t = e.querySelector('.iv-fig-text > p, .iv-fig-desc, .udf-desc'); const d = [...e.querySelectorAll('.iv-fig-diff dt')].map((dt) => `${dt.textContent.trim()}: ${dt.nextElementSibling?.textContent.trim() || ''}`); return [t?.textContent.trim() || '', ...d].filter(Boolean).join(' · '); });
            const play = el(i).locator(playSel).first();
            const audio = (await play.count()) ? await sound(play, { max: 16000, rest: 1100 }) : null;
            out.vars.push({ label: v.label, pic, cap, audio });
          }
          items.push(out); continue;
        }
        // any other tool or picture: a still, with its title
        items.push({ t: 'picture', title, pic: await shoot(el(i)) });
      } catch (e) {
        console.log(`  ${id} block ${i} (${kind}) not captured: ${e.message.split('\n')[0]}`);
        items.push({ t: 'html', html: `<p class="note">${kind === 'text' ? '' : 'One ' + kind + ' could not be recorded for this copy.'}</p>` });
      }
    }
    fs.writeFileSync(path.join(cache, id + '.json'), JSON.stringify({ id, ...head, items, errors }));
    const count = (t) => items.filter((x) => x.t === t).length;
    console.log(`${id}: ${items.length} blocks · labs ${count('lab')} · play ${count('play')} · chords ${count('chords')} · wheels ${count('circle')} · figures ${count('figure')} · lenses ${count('lens')} · clips ${clip}${errors.length ? ' · PAGE ERRORS ' + errors.join(' | ') : ''}`);
    await p.close();
  }
  await browser.close();
})();
