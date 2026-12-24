/* readtools.js · reading tools v1 (1 Dec 2026; canon dev/design/READING_TOOLS.md): the tool in the lesson.
   Not built: edit it in place. Loaded by the Library (blocks/16-module.js, case "tool") with the first reading that
   has a tool, never on first load; its CSS is the template below, injected once.
   Owner: "the first lesson, guitar tuning, doesn't mention the app's guitar tuner, much less allow the user to use it
   within the lesson. … make sure the app's tools are fully integrated into lessons, articles, and demonstrations."
   When a reading asks you to do something an Interval tool does, the tool is on the page at that moment, set up for
   the lesson, and you use it without leaving. A link is for going further, never for doing the step.
   A reading block { t: "tool", tool, ... } (source: [[tool kind key=value ...]], dev/content/tools/build.py.txt):
     tuner                                  the tuner itself (the same tuner as the sheet: tuner.js embed)
     chords   chords=Em,Am practice=1      the Chord book's grips for the instrument in hand; press one to hear it
              (under=strings: string names under the box; name=no: a box to read first, its name hidden)
     play     key= mode=|scale= bars= | lib=  tempo= meter= style= groove= name= grips=no practice=N set=
                                            the band plays the progression here, the Chord book's grips under it
     practice ex= level= (set= only= target=)   an exercise at the level that fits, with your record
   Every kind is a figure card (.iv-fig.iv-tool), so it reads like the reading's other figures. Nothing sounds or
   moves until it is touched; the tuner never starts the microphone by itself. */
(() => {
  // the card's CSS (tokens only, no specificity bumps: tokens_gate and cascade_gate read this file)
  if (!document.getElementById('iv-readtools-css')) {
    const st = document.createElement('style');
    st.id = 'iv-readtools-css';
    st.textContent = `/* reading tools v1 (dev/design/READING_TOOLS.md): a tool inside a reading is one of the reading's figures. It keeps the
   figure's printed head and rule; its keys are the app's keys; a chord card prints on its function's paper; the bar
   playing wears the ink strip. Tokens only (tokens_gate), and no specificity bumps (cascade_gate). */
.iv .iv-tool-k{display:inline-flex;align-items:center;gap:6px}
.iv .iv-tool-k .iv-ico{width:14px;height:14px;color:var(--c-ink-3,var(--iv-ink-3))}
.iv .iv-tool-lead{margin:10px 0 0;font-size:var(--iv-t-k);line-height:1.5;color:var(--c-ink-2,var(--iv-ink-2))}
.iv .iv-tool-carry{margin-top:10px}
.iv .iv-tool .iv-note{margin:12px 0 0}
.iv .iv-tool-inst{margin:12px 0 0;padding:2px 0 2px 14px;border-left:2px solid var(--c-line,var(--iv-line));font-size:var(--iv-t-k);line-height:1.5;color:var(--c-ink-2,var(--iv-ink-2))}
.iv .iv-tool-inst[hidden]{display:none}
.iv .iv-tool-inst .iv-btn{margin-left:4px;vertical-align:baseline}

/* the tuner: its own body sits here (tuner.css styles it) */
.iv .iv-tool-tuner{margin-top:2px}

/* the Chord book's charts */
.iv .iv-tool-charts{display:flex;flex-wrap:wrap;gap:14px 12px;margin:14px 0 2px}
.iv .iv-tool-chord{display:flex;flex-direction:column;align-items:center;gap:6px}
.iv .iv-tool-chord .fw-chart{margin:0}
.iv .iv-tool-book{font-size:var(--iv-t-xs);color:var(--c-ink-2,var(--iv-ink-2))}
/* a box taught as a box (under=strings, size=l): drawn at reading size, as large as the picture it replaces */
.iv .iv-tool.is-big .iv-tool-charts{gap:18px 16px}
.iv .iv-tool.is-big .fw-chart{width:min(232px,60vw);padding:14px 14px 10px}
.iv .iv-tool.is-big .fw-chart-svg{max-width:none}

/* play along: the bars as cards on their function's paper, the bar playing with an ink strip */
.iv .iv-tool-vars{margin:14px 0 0}.iv .iv-tool-vars .iv-select{max-width:100%}
.iv .iv-tool-bars{list-style:none;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:14px 0 0;padding:0}
.iv .iv-tool-bar{display:flex;flex-direction:column;justify-content:center;gap:1px;min-height:52px;margin:0;padding:6px 10px;border-radius:10px;background:var(--c-surface,var(--iv-surface));box-shadow:0 0 0 1px var(--c-line,var(--iv-line));transition:box-shadow var(--cp-dur-out,180ms),transform var(--cp-dur-out,180ms)}
.iv .iv-tool-bar[data-fn=home]{background:var(--c-fn-home)}
.iv .iv-tool-bar[data-fn=away]{background:var(--c-fn-away)}
.iv .iv-tool-bar[data-fn=tension]{background:var(--c-fn-tension)}
.iv .iv-tool-bar.is-now{transform:translateY(2px);box-shadow:inset 0 3px 0 var(--c-ink,var(--iv-ink)),0 0 0 1px var(--c-line,var(--iv-line))}
.iv .iv-tool-sym{font-weight:600;font-size:var(--iv-t-m);line-height:1.2;color:var(--c-ink,var(--iv-ink))}
.iv .iv-tool-num{font-size:var(--iv-t-xs);color:var(--c-ink-2,var(--iv-ink-2));font-variant-numeric:tabular-nums}
.iv .iv-tool-under{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 16px;margin-top:12px}
.iv .iv-tool-tempo{display:inline-flex;align-items:center;gap:6px}
.iv .iv-tool-tempo-l,.iv .iv-tool-tempo-u{font-size:var(--iv-t-s);color:var(--c-ink-2,var(--iv-ink-2))}
.iv .iv-tool-bpm{min-width:3ch;text-align:center;font-weight:600;font-size:var(--iv-t-m);font-variant-numeric:tabular-nums}
.iv .iv-tool-status{margin:0;min-height:1.4em;font-size:var(--iv-t-k);color:var(--c-ink-2,var(--iv-ink-2));font-variant-numeric:tabular-nums}

/* practice: the row Practice draws (iv-pr-drill), the last line of the card */
.iv .iv-tool-ex{border-bottom:0;padding-bottom:4px}
/* circle: embedded Circle of Fifths (circle.js) inside Library E07 */
.iv .iv-tool-circle{margin-top:8px}
/* official YouTube recording embed + timestamped listening checkpoints */
.iv .iv-yt-wrap{display:grid;gap:10px;margin-top:12px}
.iv .iv-yt-stage{position:relative;width:100%;aspect-ratio:16/9;min-height:220px;border-radius:10px;overflow:hidden;background:var(--c-sunken,var(--iv-sunken));box-shadow:0 0 0 1px var(--c-line,var(--iv-line))}
.iv .iv-yt-frame{display:block;width:100%;height:100%;min-height:220px;border:0}
.iv .iv-yt-cps{display:flex;flex-wrap:wrap;gap:6px;margin-top:2px}
.iv .iv-yt-note{margin:2px 0 0;font-size:var(--iv-t-s);line-height:1.45;color:var(--c-ink-2,var(--iv-ink-2))}
.iv .iv-yt-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 14px;font-size:var(--iv-t-xs);color:var(--c-ink-3,var(--iv-ink-3))}
.iv .iv-cp-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;margin-top:8px}
/* preset practice & review routines */
.iv .iv-tool-rt-meta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 12px;margin-top:10px;font-size:var(--iv-t-xs);color:var(--c-ink-3,var(--iv-ink-3))}
.iv .iv-tool-rt-list{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:6px}
.iv .iv-tool-rt-step{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:8px 10px;padding:8px 10px;border-radius:10px;background:var(--c-surface,var(--iv-surface));box-shadow:0 0 0 1px var(--c-line,var(--iv-line))}
.iv .iv-tool-rt-step.is-done{opacity:0.7}
.iv .iv-tool-rt-chk{width:24px;height:24px;border-radius:6px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-paper,var(--iv-paper));color:var(--c-ink,var(--iv-ink));font-weight:700;cursor:pointer;padding:0;display:inline-flex;align-items:center;justify-content:center}
.iv .iv-tool-rt-chk.is-done{background:var(--c-ink,var(--iv-ink));color:var(--c-paper,var(--iv-paper))}
.iv .iv-tool-rt-body{min-width:0;display:grid;gap:1px}
.iv .iv-tool-rt-body strong{font-size:var(--iv-t-s);color:var(--c-ink,var(--iv-ink))}
.iv .iv-tool-rt-body span{font-size:var(--iv-t-xs);line-height:1.35;color:var(--c-ink-2,var(--iv-ink-2))}
.iv .iv-tool-rt-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin-top:10px;font-size:var(--iv-t-xs);color:var(--c-ink-2,var(--iv-ink-2))}
/* AUG slide-rule brightness scrubber */
.iv .iv-tool-sr-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:6px;margin-top:12px}
.iv .iv-tool-sr-btn{display:grid;gap:2px;padding:8px 6px;border-radius:9px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-surface,var(--iv-surface));color:var(--c-ink,var(--iv-ink));text-align:center;cursor:pointer;font-size:var(--iv-t-xs)}
.iv .iv-tool-sr-btn.is-on{background:var(--c-ink,var(--iv-ink));color:var(--c-paper,var(--iv-paper));border-color:var(--c-ink,var(--iv-ink))}
.iv .iv-tool-sr-info{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--c-surface,var(--iv-surface));box-shadow:0 0 0 1px var(--c-line,var(--iv-line));font-size:var(--iv-t-s)}
@media (prefers-reduced-motion: reduce){.iv .iv-tool-bar{transition:none}.iv .iv-tool-bar.is-now{transform:none}}`;
    document.head.append(st);
  }

  const H = () => window.IVHost || {};
  const el = (...a) => H().el(...a);
  const btn = (o) => H().button(o);
  const ico = (n) => H().icon(n);
  const api = () => (window.interval && window.interval.api) || null;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pretty = (s) => String(s || '').replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭');
  const ascii = (s) => String(s || '').trim().replace(/♯/g, '#').replace(/♭/g, 'b');
  const list = (v) => (Array.isArray(v) ? v : String(v || '').split(/[,\s]+/)).map((x) => String(x).trim()).filter(Boolean);
  const fromOf = (reading) => (reading && reading.id ? `library/${reading.id}` : 'library');
  const inst = () => { try { return window.IntervalInstruments.current(); } catch (e) { return null; } };
  const noun = () => { const I = inst(); try { return I.instrument.noun || I.instrument.name.toLowerCase(); } catch (e) { return 'guitar'; } };

  // ---------------------------------------------------------------- the card every tool sits in
  const KIND = {
    tuner: { kicker: 'Tuner', icon: 'tuner' },
    chords: { kicker: 'Chord book', icon: 'library' },
    play: { kicker: 'Jam · play along', icon: 'jam' },
    practice: { kicker: 'Practice', icon: 'practice' },
    changes: { kicker: 'Practice · Chord changes', icon: 'changes' },
    circle: { kicker: 'Circle of Fifths', icon: 'fretboard' },
    video: { kicker: 'Official recording · YouTube', icon: 'behind-song' },
    checkpoint: { kicker: 'Listening checkpoint', icon: 'ear' },
    routine: { kicker: 'Practice routine', icon: 'practice' },
    sliderule: { kicker: 'Mode Rule · Brightness', icon: 'mode-rule' },
  };
  function card(b, title, { actions, body, carry, lead } = {}) {
    const K = KIND[b.tool] || { kicker: 'Tool', icon: 'fretboard' };
    const fig = el('figure', { class: `iv-fig iv-tool is-${b.tool}${b.under || b.size === 'l' ? ' is-big' : ''}`, 'data-tool': b.tool, 'data-tool-id': b.id || null, 'data-noterms': '' });
    fig.append(...[
      el('figcaption', { class: 'iv-fig-head' },
        el('div', { class: 'iv-fig-title' },
          el('span', { class: 'iv-kicker iv-tool-k' }, ico(K.icon), K.kicker),
          el('strong', null, title)),
        actions && actions.length ? el('div', { class: 'iv-fig-actions' }, actions) : null),
      lead ? el('p', { class: 'iv-tool-lead', html: lead }) : null,
      body || null,
      carry && carry.filter(Boolean).length ? el('div', { class: 'iv-fig-carry iv-tool-carry' }, carry.filter(Boolean)) : null].filter(Boolean));
    return fig;
  }
  function whenNear(node, fn, margin = '360px 0px') {
    if (!('IntersectionObserver' in window)) return fn();
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); fn(); } }, { rootMargin: margin });
    io.observe(node);
  }

  // ---------------------------------------------------------------- the instrument the lesson is for
  // Tools follow the instrument in hand (the key chip owns it). A ukulele lesson read with a guitar in the key chip says
  // so on its tuner and its charts, with one key that switches; the line goes away once they agree.
  const NOUN = { guitar: 'guitar', ukulele: 'ukulele', bass: 'bass', banjo: 'banjo' };
  function instLine(b, reading, what) {
    const want = b.inst || (reading && reading.instrument) || null, wantTun = b.tuning || null;
    if (!want) return null;
    const box = el('p', { class: 'iv-tool-inst', role: 'status' });
    const paint = () => {
      const I = inst();
      const fam = I && I.family, tun = I && I.tuning && I.tuning.id;
      const off = I && (fam !== want || (wantTun && tun !== wantTun));
      box.hidden = !off;
      if (!off) return box.replaceChildren();
      let tn = null;
      try { tn = wantTun && window.IntervalInstruments.tuning(wantTun); } catch (e) {}
      const name = wantTun === 'ukuleleBaritone' ? 'baritone ukulele' : tn ? `${NOUN[want] || want} in ${tn.name}` : NOUN[want] || want;
      box.replaceChildren(
        `This lesson is for ${/^[aeio]/.test(name) ? 'an' : 'a'} ${name}; ${what} follows the instrument in your hands, set to ${I.instrument.short || I.instrument.name}${I.tuning && I.tuning.name && !/^standard$/i.test(I.tuning.id) ? ' \u00b7 ' + I.tuning.name : ''}. `,
        btn({ k: `tool-inst-${want}`, label: `Switch to ${name}`, kind: 'is-quiet is-small', onClick: () => {
          // as the key chip does it: the instrument, its first tuning (or the lesson's), no capo
          try {
            const I2 = window.IntervalInstruments.instrument(want);
            api().context.set({ instrument: want, tuning: wantTun || (I2 && I2.tunings[0]), capo: 0 }, { why: 'from the lesson' });
          } catch (e) {}
        } }));
    };
    paint();
    try { api() && api().context.subscribe(() => box.isConnected !== false && paint()); } catch (e) {}
    return box;
  }

  // ---------------------------------------------------------------- tuner: the tuner itself, on the page
  function tuner(b, reading) {
    const host = el('div', { class: 'iv-tool-tuner', role: 'group', 'aria-label': 'Tuner' },
      el('p', { class: 'iv-note iv-tool-wait' }, 'Opening the tuner…'));
    const fig = card(b, b.title || 'Tune each string', {
      lead: b.lead || null,
      actions: [btn({ k: 'tool-tuner-sheet', label: 'Full screen', icon: 'fit', kind: 'is-quiet is-small', title: 'Open the tuner as a sheet (T)', onClick: () => window.IntervalTunerOpen && window.IntervalTunerOpen() })],
      body: el('div', null, instLine(b, reading, 'the tuner'), host),
    });
    whenNear(fig, () => {
      if (!window.IntervalTunerEmbed) return host.replaceChildren(el('p', { class: 'iv-note' }, 'The tuner isn’t in this build. The fork at the top of the screen opens it.'));
      host.replaceChildren(el('p', { class: 'iv-note iv-tool-wait' }, 'Opening the tuner…'));
      window.IntervalTunerEmbed(host).then(
        (ok) => { const w = host.querySelector(':scope > .iv-tool-wait'); w && w.remove(); if (ok === false) host.replaceChildren(el('p', { class: 'iv-note' }, 'The tuner is open higher up this page.')); },
        () => host.replaceChildren(el('p', { class: 'iv-note' }, 'The tuner didn’t load. Check your connection; the fork at the top of the screen opens it too.')),
      );
    });
    return fig;
  }

  // ---------------------------------------------------------------- the chord book's grips
  let chordsP = null;
  const loadChords = () => chordsP || (chordsP = window.IVChordsLoad ? window.IVChordsLoad().catch(() => null) : Promise.resolve(null));
  function chartFor(sym, opt = {}) {
    let f = null;
    // drawn here when it needs the book's exact grip (@N), the string names, or no name; else FWChart.element as-is
    if (opt.at != null || opt.under || opt.hide || opt.grip) try { f = bookChart(sym, opt); } catch (e) { f = null; }
    if (!f) try { f = window.FWChart && window.FWChart.element(sym, Object.assign({ size: 's' }, opt.at != null ? { near: [opt.at, opt.at + 3] } : {})); } catch (e) {}
    return f;
  }
  // The voice FWChart would draw (the Chord book's first grip, once chords.js is in), or with "Bm@7" the book's grip whose
  // barre (or lowest fretted note) is at fret 7. Drawn in FWChart.element's own markup with FWChart.svg, so the lit paper
  // prints, lights and plays it exactly as every other chart.
  //   under: 'strings'  string names under the strings in place of the degrees (the classic chord box, for teaching it)
  //   hide: true        no chord name, for a box the reader is asked to read first (pressing it still plays it)
  function bookChart(sym, { at = null, under = null, hide = false, grip = null, fingers = null } = {}) {
    const B = window.IntervalChords, C = window.FWChart;
    if (!C || !C.svg) return null;
    let vv = null;
    if (grip) {
      vv = gripVoice(sym, grip, fingers);
      if (!vv) return null;
    } else if (at != null) {
      if (!B) return null;
      const c = B.parse(sym), I = B.inst();
      if (!c || !I) return null;
      const v = B.voicings(c, I);
      const low = (g) => (g.barre ? g.barre.fret : Math.min(...g.frets.filter((x) => x !== null && x > 0)));
      let g = null;
      for (const id of ['full', 'open']) {
        const fam = v && v.fams.find((x) => x.id === id);
        for (const r of (fam && fam.rows) || []) for (const x of r.grips) if (!g && !x.slash && low(x) === at) g = x;
      }
      if (!g) return null;
      let fc = null; try { fc = C.parse(sym); } catch (e) {}
      vv = { chord: fc || { q: c.q.id }, frets: g.frets.slice(), fingers: g.fingers.map((x) => x || 0), barre: g.barre, base: g.base, rows: g.rows, midis: g.midis.slice(), tones: g.tones.slice(), simplified: false, own: true, book: true };
    } else {
      const v = C.voice(sym);
      if (!v) return null;
      vv = Object.assign({}, v, { frets: v.frets.slice(), fingers: v.fingers.slice(), midis: v.midis.slice(), tones: v.tones.slice() });
    }
    if (under === 'strings') {
      const I = inst(), names = I && I.tuning && I.tuning.notes;
      const n = vv.frets.length;
      vv.tones = Array.from({ length: n }, (_, s) => {
        const raw = names && names[names.length - n + s];
        return raw ? String(raw).replace(/-?\d+$/, '').replace(/#/g, '\u266f').replace(/b$/, '\u266d') : '';
      });
    }
    const fig = document.createElement('figure');
    fig.className = 'fw-chart is-s' + (hide ? ' is-unnamed' : '');
    fig.dataset.sym = sym;
    fig.dataset.midis = vv.midis.map((m) => (m === null ? '' : m)).join(',');
    fig.dataset.pcs = vv.midis.filter((m) => m !== null).map((m) => ((m % 12) + 12) % 12).join(',');
    fig.setAttribute('role', 'img');
    fig.setAttribute('aria-label', `${hide ? 'A' : sym} chord chart, low to high strings: ${vv.frets.map((f) => (f === null ? 'x' : f)).join(' ')}${vv.base > 1 ? ', from fret ' + vv.base : ''}`);
    fig.innerHTML = (hide ? '' : `<figcaption><b>${esc(sym).replace(/([\u266d\u266f])/g, '<span class="fw-c-acc">$1</span>')}</b></figcaption>`) + C.svg(vv, {});
    return fig;
  }
  const bookHref = (sym) => `#/library/chords/${encodeURIComponent(ascii(sym))}`;
  // a token is a chord symbol, or "Bm@7": the grip whose hand sits at fret 7 (FWChart's near, as Jam asks for its grips)
  // "Bm@7": the book's grip at fret 7. "C:xx201x" (or "C:x.x.10.9.8.x", "C:xx201x/xx201x" with fingers): a grip the
  // lesson names exactly, such as the compact three-string grips E14 teaches, drawn and played by the same chart.
  const tok = (t) => {
    const x = String(t).trim();
    let m = /^([^:@]+):([x0-9.]+)(?:\/([0-9x.]+))?$/i.exec(x);
    if (m) return { sym: m[1], at: null, grip: m[2], fingers: m[3] || null };
    m = /^(.*?)@(\d+)$/.exec(x);
    return m ? { sym: m[1], at: +m[2] } : { sym: x, at: null };
  };
  const fretsOf = (g) => (String(g).includes('.') ? String(g).split('.') : String(g).split('')).map((c) => (/^x$/i.test(c) ? null : +c));
  const midiOf = (n) => {
    const m = /^([A-G])([#b♯♭]?)(-?\d+)$/.exec(String(n || '').trim());
    return m ? (+m[3] + 1) * 12 + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (/[#♯]/.test(m[2]) ? 1 : /[b♭]/.test(m[2]) ? -1 : 0) : null;
  };
  const DEG = ['R', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♯5', '6', '♭7', '7'];
  function gripVoice(sym, grip, fingers) {
    const frets = fretsOf(grip), I = inst();
    let open = I && I.tuning && I.tuning.notes ? I.tuning.notes.map(midiOf) : null;
    if (!open || open.length !== frets.length || open.some((m) => m == null)) open = frets.length === 6 ? [40, 45, 50, 55, 59, 64] : null;
    if (!open) return null;
    const fretted = frets.filter((f) => f !== null && f > 0);
    const lo = fretted.length ? Math.min(...fretted) : 1, hi = fretted.length ? Math.max(...fretted) : 1;
    const base = hi <= 4 ? 1 : lo;
    let rootPc = null;
    try { const c = window.IntervalChords && window.IntervalChords.parse(sym); const pc = c && c.root && c.root.pc; if (pc != null) rootPc = ((pc % 12) + 12) % 12; } catch (e) {}
    if (rootPc == null) { const m = /^([A-G])([#b♯♭]?)/.exec(sym); if (m) rootPc = (midiOf(m[1] + m[2] + '4') % 12 + 12) % 12; }
    const midis = frets.map((f, s) => (f === null ? null : open[s] + f));
    const fg = fingers ? fretsOf(fingers).map((x) => (x == null ? 0 : x)) : frets.map(() => 0);
    let fc = null; try { fc = window.FWChart.parse(sym); } catch (e) {}
    return { chord: fc || {}, frets, fingers: fg, barre: null, base, rows: Math.max(4, hi - base + 1), midis,
      tones: midis.map((m) => (m === null || rootPc == null ? '' : DEG[(((m - rootPc) % 12) + 12) % 12])), own: true };
  }
  function chordStrip(tokens, k, look = {}) {
    const row = el('div', { class: 'iv-tool-charts', role: 'list', 'aria-label': 'Chord charts' });
    const syms = tokens.map((t) => tok(t).sym);
    const draw = () => {
      row.replaceChildren(...tokens.map((t, i) => {
        const { sym: s, at, grip, fingers } = tok(t);
        const f = chartFor(s, { at, grip, fingers, under: look.under, hide: look.hide });
        return el('div', { class: 'iv-tool-chord', role: 'listitem' },
          f || el('p', { class: 'iv-note' }, look.hide ? '?' : pretty(s)),
          // one book link per chord: five Cs in a row get one "Every C grip", under the first
          look.hide || syms.indexOf(s) !== i ? null : el('a', { class: 'iv-textlink iv-tool-book', href: bookHref(s), 'data-k': `${k}-book-${i}` }, `Every ${pretty(s)} grip`));
      }));
    };
    draw();
    loadChords().then(() => row.isConnected !== false && draw()); // the book's own grips, for the instrument in hand
    try { api() && api().context.subscribe(() => row.isConnected && draw()); } catch (e) {}
    return row;
  }
  function practiceHref(ex, level, extra, reading) {
    const q = new URLSearchParams();
    if (level) q.set('level', String(level));
    for (const [k, v] of Object.entries(extra || {})) if (v != null && v !== '') q.set(k, String(v));
    q.set('from', fromOf(reading));
    return `#/practice/${ex}?${q.toString().replace(/%2C/gi, ',')}`;
  }
  function chords(b, reading) {
    const toks = list(b.chords), syms = toks.map((t) => tok(t).sym);
    if (!syms.length) return null;
    const k = `tool-ch-${(reading && reading.id) || 'r'}-${syms.join('-')}`.replace(/[^\w-]/g, '');
    const X = exOf('changes');
    const lv = b.practice ? +b.practice : 0;
    const look = { under: b.under || null, hide: b.name === 'no' };
    const lead = b.lead || (look.under ? 'Press the box to hear the chord it describes. The numbers are fingers.' : 'Press a chart to hear it. The diamond is the root; the numbers are fingers.');
    return card(b, b.title || (look.hide ? 'Read the box' : syms.length === 1 ? `${pretty(syms[0])} on your ${noun()}` : `${syms.map(pretty).join(', ').replace(/, ([^,]*)$/, ' and $1')} on your ${noun()}`), {
      lead,
      body: el('div', null, instLine(b, reading, 'the Chord book'), chordStrip(toks, k, look)),
      carry: [
        lv && X ? btn({ k: `${k}-pr`, label: `Practice these changes · ${X.lv[lv - 1] || 'Chord changes'}`, icon: 'practice', kind: 'is-quiet is-small', href: practiceHref('changes', lv, { set: syms.map(ascii).join(',') }, reading) }) : null,
        b.jam ? btn({ k: `${k}-jam`, label: 'Play them in Jam', icon: 'jam', kind: 'is-quiet is-small', href: b.jam }) : null,
      ],
    });
  }

  // ---------------------------------------------------------------- play along: the band, in the lesson
  // A loop of the lesson's progression with Interval's band (IntervalBand.playLoop, as Jam starts it), the Chord book's
  // grip for each chord, the bar playing marked, a tempo of its own, and Open in Jam to keep going with the full tool.
  const GROOVE = {
    'IL-RH-COUNTRY-TRAIN-01': ['country', null], 'IL-RH-EIGHTH-SHUFFLE-01': ['shuffle', null], 'IL-RH-SOLID-ROCK-01': ['pop', null],
    'IL-RH-STRAIGHT-01': ['pop', null], 'IL-RH-WALTZ-01': ['folk', '3/4'], 'IL-RH-SIX-EIGHT-01': ['ballad', '6/8'], 'IL-RH-TWELVE-EIGHT-BLUES-01': ['slowblues', '12/8'],
    'IL-RH-RNB-POCKET-01': ['motown', null], 'IL-RH-SIXTEENTH-POCKET-01': ['funk', null], 'IL-RH-BROAD-HALF-01': ['indie', null], 'IL-RH-MINIMAL-PULSE-01': ['ballad', null],
  };
  const FN = { I: 'home', III: 'home', VI: 'home', II: 'away', IV: 'away', V: 'tension', VII: 'tension' };
  const fnOf = (num) => {
    const m = /^([♭♯b#]?)([ivIV]+)/.exec(String(num || '').trim());
    if (!m) return null;
    const base = m[2].toUpperCase(), flat = m[1] === '♭' || m[1] === 'b';
    if (flat) return base === 'III' ? 'home' : base === 'VI' ? 'away' : base === 'VII' ? 'tension' : null;
    return FN[base] || null;
  };
  const numText = (t) => String(t).replace(/^b/, '♭').replace(/^#/, '♯');
  let playing = null; // the play-along card that owns the band, if any
  function play(b, reading) {
    const B = window.IntervalBand;
    const P = H().parseNote;
    const libP = b.lib && B && B.progById ? B.progById(b.lib) : null;
    const scale = b.scale || (libP && libP.scale) || (libP ? ({ major: 'major', minor: 'minor', dorian: 'dorian', mixolydian: 'mixolydian', lydian: 'lydian', phrygian: 'phrygian', harmonicMinor: 'harmonicMinor' }[libP.mode] || 'major') : b.mode === 'minor' ? 'minor' : 'major');
    const mode = b.mode || (/minor|dorian|phrygian|locrian/i.test(scale) ? 'minor' : 'major');
    // content sweep v1: variants. vars="Authentic: I IV V7 I | Half: I IV I V" (other bars, same key) or keys="C,G" (the
    // same bars in other keys): a choice above the bars, as a figure has, and a band that follows it mid-loop.
    const splitBars = (x) => String(x || '').trim().split(/\s+/).filter(Boolean).map((y) => y.replace(/♭/g, 'b').replace(/♯/g, '#'));
    const VARS = libP ? [] : Array.isArray(b.vars) ? b.vars.map((v, idx) => ({
      id: v.id || String(idx),
      label: v.label || `Version ${idx + 1}`,
      key: v.key || b.key || 'C',
      bars: Array.isArray(v.bars) ? v.bars : splitBars(v.bars || b.bars),
      style: v.style || null,
      tempo: v.tempo ? +v.tempo : null,
      note: v.note || null,
      gtrVoice: v.gtrVoice || null,
      gtrPart: v.gtrPart || null,
      drumsOn: v.drumsOn,
      keysOn: v.keysOn,
    })) : b.vars ? String(b.vars).split('|').map((x) => x.trim()).filter(Boolean).map((x) => {
      const m = /^([^:]+):\s*(.+)$/.exec(x); return m ? { label: m[1].trim(), key: b.key || 'C', bars: splitBars(m[2]) } : null;
    }).filter(Boolean) : b.keys ? list(b.keys).map((x) => ({ label: `In ${pretty(x)}`, key: x, bars: splitBars(b.bars) })) : [];
    let vi = 0;
    let carryGtrMuted = false;
    const keyOf = () => (VARS[vi] ? VARS[vi].key : b.key || 'C');
    const tonicOf = (x) => { try { return P(String(x).replace(/♭/g, 'b').replace(/♯/g, '#')).sp; } catch (e) { return null; } };
    let tonic = tonicOf(keyOf());
    let bars = VARS.length ? VARS[0].bars : libP ? splitBars(libP.roman) : splitBars(b.bars);
    const [gStyle, gMeter] = GROOVE[b.groove] || [];
    let style = (VARS[0] && VARS[0].style) || b.style || gStyle || (libP && libP.style) || 'pop';
    const mt = String(b.meter || gMeter || '4/4').split('/');
    const meter = { n: +mt[0] || 4, d: +mt[1] || 4 };
    let tempo = Math.max(40, Math.min(220, Math.round((VARS[0] && VARS[0].tempo) || +b.tempo || (libP && libP.tempo) || 90)));
    const name = b.name || (libP && libP.name) || 'Play along';
    const k = `tool-pl-${(reading && reading.id) || 'r'}-${(b.lib || b.name || bars.join('')).slice(0, 24)}`.replace(/[^\w-]/g, '');
    if (!B || !tonic || !bars.length) {
      return card(b, name, { lead: b.lead || null, body: el('p', { class: 'iv-note' }, 'The band isn’t in this build.'), carry: [jamKey()] });
    }
    // chord names per change, from the band's own reader (the names Jam would print)
    let toks = [], barOf = [], names = [], uniq = [], chips = [], rail = null, strip = null;
    const railBox = el('div', { class: 'iv-tool-railbox' }), stripBox = el('div', { class: 'iv-tool-stripbox' });
    const derive = () => {
      toks = []; barOf = [];
      bars.forEach((bar, i) => bar.split(',').forEach((t) => { toks.push(t); barOf.push(i); }));
      try { names = B.changeNames(toks, tonic, scale); } catch (e) { names = toks.slice(); }
      uniq = [...new Set(names.filter(Boolean))];
      // one card per bar: the chord's name and its numeral, on the paper of its function (CUT_PAPER.md, colour paper)
      let c = 0;
      chips = bars.map((bar) => {
        const parts = bar.split(',');
        const sym = parts.map(() => pretty(names[c++] || '')).join(' ');
        return el('li', { class: 'iv-tool-bar', 'data-fn': fnOf(parts[0]) || null },
          el('span', { class: 'iv-tool-sym' }, sym),
          el('span', { class: 'iv-tool-num' }, parts.map(numText).join(' ')));
      });
      rail = el('ol', { class: 'iv-tool-bars', 'aria-label': `${name}${VARS[vi] ? `, ${VARS[vi].label}` : ''}, ${bars.length} bars` }, chips);
      // grips=no: improvising over a vamp needs the bars, not the shapes; grips=Am@5,D7@5: these grips, in this hand position
      strip = b.grips === 'no' ? null : chordStrip((VARS[vi] && VARS[vi].grips ? list(VARS[vi].grips) : b.grips && vi === 0 ? list(b.grips) : uniq), `${k}-${vi}`);
      railBox.replaceChildren(rail); stripBox.replaceChildren(...(strip ? [strip] : []));
    };
    derive();
    const varNoteEl = el('p', { class: 'iv-note iv-tool-varnote', hidden: !(VARS[0] && VARS[0].note) }, (VARS[0] && VARS[0].note) || '');
    const pick = VARS.length > 1 ? (() => {
      const box = el('div', { class: 'iv-tool-vars' });
      const draw = () => {
        const opts = VARS.map((v, i) => ({ value: String(i), label: v.label }));
        const onChange = (x) => { setVar(+x); draw(); };
        box.replaceChildren(VARS.length <= 5 && H().segmented
          ? H().segmented({ k: `${k}-var`, label: 'Variant', size: 'is-small', value: String(vi), options: opts, onChange })
          : H().menu
          ? H().menu({ k: `${k}-var`, title: 'Variant', value: String(vi), options: opts, onChange })
          : el('div', { class: 'iv-row' }, opts.map((o) => btn({ k: `${k}-var-${o.value}`, label: o.label, kind: 'is-small', pressed: o.value === String(vi), onClick: () => onChange(o.value) }))));
      };
      draw();
      return box;
    })() : null;
    function buildPlayers() {
      const base = B.lineup ? B.lineup(style, B.prefs.players) : undefined;
      if (!base) return undefined;
      const p = structuredClone(base);
      const v = VARS[vi];
      if (v) {
        if (v.gtrVoice && p.gtr) p.gtr.voice = v.gtrVoice;
        if (v.gtrPart && p.gtr) p.gtr.part = v.gtrPart;
        if (typeof v.drumsOn === 'boolean' && p.drums) p.drums.on = v.drumsOn;
        if (typeof v.keysOn === 'boolean' && p.keys) p.keys.on = v.keysOn;
      }
      if (carryGtrMuted && p.gtr) p.gtr.on = false;
      return p;
    }
    function setVar(i) {
      if (i === vi || !VARS[i]) return;
      vi = i; bars = VARS[i].bars; tonic = tonicOf(VARS[i].key) || tonic;
      if (VARS[i].style) style = VARS[i].style;
      if (VARS[i].tempo) { tempo = VARS[i].tempo; bpm.textContent = String(tempo); }
      varNoteEl.hidden = !VARS[i].note;
      varNoteEl.textContent = VARS[i].note || '';
      S.now = -2; derive();
      // the band follows at once, as Jam's does when its bars or key change mid-loop
      if (playing === S) try { B.updateLoop({ bars, tonic, tempo, style, players: buildPlayers() }); } catch (e) {}
    }
    const bpm = el('output', { class: 'iv-tool-bpm', 'aria-live': 'polite' }, `${tempo}`);
    const status = el('p', { class: 'iv-tool-status', role: 'status' }, '');
    const setTempo = (d) => {
      tempo = Math.max(40, Math.min(220, tempo + d));
      bpm.textContent = String(tempo);
      if (playing === S) try { B.updateLoop({ tempo }); api() && api().audio.update && api().audio.update({ tempo }); } catch (e) {}
    };
    const tempoRow = el('div', { class: 'iv-tool-tempo', role: 'group', 'aria-label': 'Tempo' },
      el('span', { class: 'iv-tool-tempo-l' }, 'Tempo'),
      btn({ k: `${k}-tempo-prev`, title: 'Slower', icon: 'minus', kind: 'is-small', onClick: () => setTempo(-4) }),
      bpm, el('span', { class: 'iv-tool-tempo-u' }, 'bpm'),
      btn({ k: `${k}-tempo-next`, title: 'Faster', icon: 'plus', kind: 'is-small', onClick: () => setTempo(4) }));
    const S = { raf: 0, now: -1, starting: false };
    const go = el('span', { class: 'iv-tool-go' });
    const paint = () => {
      const on = playing === S;
      go.replaceChildren(btn({ k: `${k}-play`, label: S.starting ? 'Starting…' : on ? 'Stop' : 'Play along', icon: on ? 'stop' : 'play', kind: 'is-ink is-small', onClick: () => (on || S.starting ? stopIt() : start()) }));
      fig.classList.toggle('is-playing', on);
    };
    const mark = (i) => {
      if (i === S.now) return;
      S.now = i;
      chips.forEach((c, j) => c.classList.toggle('is-now', j === i));
      // the chord the band is playing lights its chart (light means a sound is happening)
      if (i >= 0) {
        const nm = names[toks.findIndex((t, x) => barOf[x] === i)];
        const f = strip && [...strip.querySelectorAll('figure.fw-chart')].find((x) => x.dataset.sym === nm);
        f && window.IntervalLight && window.IntervalLight.strumChart(f, false);
      }
    };
    const tick = () => {
      S.raf = 0;
      if (playing !== S) return;
      if (!fig.isConnected) { try { B.looping && (B.release ? B.release(300) : B.stop()); } catch (e) {} done(); return; } // the lesson closed
      if (!B.looping) { done(); return; }
      const p = B.position();
      if (p && p.counting) { mark(-1); status.textContent = `Count-in: ${p.beat + 1}`; }
      else if (p) { mark(p.bar); status.textContent = ''; }
      // the app's dock counts the beats, as it does for Jam
      if (p && p.beat !== S.beat) { S.beat = p.beat; try { api() && api().audio.update({ beat: p.beat, label: p.counting ? 'Count-in' : name }); } catch (e) {} }
      S.raf = requestAnimationFrame(tick);
    };
    function done() {
      if (playing === S) playing = null;
      cancelAnimationFrame(S.raf); S.raf = 0; S.starting = false;
      mark(-1); status.textContent = ''; paint();
    }
    function stopIt() {
      try { B.stop(); } catch (e) {}
      try { api() && api().audio.stopAll(); } catch (e) {}
      done();
    }
    async function start() {
      if (playing && playing !== S) playing.stop();
      try { api() && api().audio.stopAll(); } catch (e) {}
      S.starting = true; paint();
      status.textContent = B.isLoading && B.isLoading() ? 'Loading the band…' : '';
      let ok = false;
      try {
        const players = buildPlayers();
        ok = await B.playLoop({ tonic, scale, tempo, meter, bars, countIn: true, title: name, style, players });
      } catch (e) { status.textContent = 'The band couldn’t start.'; }
      S.starting = false;
      if (!ok || !fig.isConnected) { paint(); return; }
      playing = S;
      try {
        api() && api().audio.adopt({ owner: `Lesson · ${(reading && reading.title) || 'Library'}`, label: name, beats: meter.n, beat: -1, tempo, place: 'library', href: location.hash }, () => { try { B.stop(); } catch (e) {} done(); });
      } catch (e) {}
      paint();
      S.raf = requestAnimationFrame(tick);
    }
    S.stop = stopIt;
    function jamHref() {
      const q = new URLSearchParams();
      q.set('key', String(keyOf()).replace(/♭/g, 'b').replace(/♯/g, '#'));
      if (b.scale && !['major', 'minor'].includes(b.scale)) q.set('scale', b.scale); else q.set('mode', mode);
      if (!libP) { q.set('bars', bars.join(' ')); q.set('name', VARS[vi] ? `${name} · ${VARS[vi].label}` : name); }
      q.set('tempo', String(tempo));
      if (meter && meter.n && meter.d) q.set('meter', `${meter.n}/${meter.d}`);
      if (style) q.set('style', style);
      if (VARS[vi]) q.set('variant', VARS[vi].id || VARS[vi].label || String(vi));
      if (b.groove) q.set('groove', b.groove);
      if (b.jamParams && typeof b.jamParams === 'object') {
        for (const [jk, jv] of Object.entries(b.jamParams)) if (jv != null) q.set(jk, String(jv));
      }
      if (reading && reading.id) q.set('ret', `${reading.id}${b.id ? `#${b.id}` : k ? `#${k}` : ''}`);
      q.set('from', 'library');
      return `#/jam${libP ? `/lib:${b.lib}` : ''}?${q.toString().replace(/\+/g, '%20')}`;
    }
    function jamKey() {
      const href = jamHref();
      const a = btn({ k: `${k}-jam`, label: b.jamLabel || 'Open in Jam', icon: 'jam', kind: 'is-quiet is-small', href, onClick: () => { if (playing === S) stopIt(); } });
      // the address follows the variant chosen
      a.addEventListener('pointerdown', () => { const h = jamHref(); a.tagName === 'A' ? a.setAttribute('href', h) : (a.dataset.href = h); }, true);
      return a;
    }
    const carryGtrBtn = b.carryGuitar ? (() => {
      const cb = btn({
        k: `${k}-mutegtr`,
        label: 'Silence guitar · you carry it',
        icon: 'guitar',
        kind: 'is-quiet is-small',
        pressed: false,
        onClick: (ev) => {
          carryGtrMuted = !carryGtrMuted;
          const elBtn = ev && ev.currentTarget;
          if (elBtn) {
            elBtn.setAttribute('aria-pressed', String(carryGtrMuted));
            elBtn.classList.toggle('is-on', carryGtrMuted);
          }
          status.textContent = carryGtrMuted ? 'Band guitar silenced — carry the chords or upper line yourself.' : '';
          if (playing === S) try { B.updateLoop({ players: buildPlayers() }); } catch (e) {}
        },
      });
      return cb;
    })() : null;
    const keepBtn = b.keep ? (() => {
      const pinTitle = (typeof b.keep === 'object' && b.keep.title) || `${(reading && reading.title) || 'Study'} · ${name}`;
      const baseLabel = (typeof b.keep === 'object' && b.keep.label) || 'Keep this for my study';
      const setBtnKept = (elBtn, kept) => {
        if (!elBtn) return;
        const t = elBtn.querySelector('.iv-btn-t');
        if (t) t.textContent = kept ? 'Kept for your study' : baseLabel;
        elBtn.setAttribute('aria-pressed', String(!!kept));
        elBtn.classList.toggle('is-on', !!kept);
      };
      const kb = btn({
        k: `${k}-keep`,
        label: baseLabel,
        icon: 'pin',
        kind: 'is-quiet is-small',
        onClick: (ev) => {
          const elBtn = ev && ev.currentTarget;
          const vLabel = VARS[vi] ? ` (${VARS[vi].label})` : '';
          const h = jamHref();
          const cueTxt = `${bars.join(' – ')} in ${keyOf()} at ${tempo} bpm${carryGtrMuted ? ' · you carry guitar' : ''}`;
          const applyPin = (ST) => {
            if (!ST || !ST.pin) return;
            const existing = ST.find ? ST.find(h) : null;
            if (existing && ST.setCue) ST.setCue(h, cueTxt);
            else ST.pin({ href: h, title: `${pinTitle}${vLabel}`, place: 'jam', cue: cueTxt });
            setBtnKept(elBtn || kb, true);
            try { api() && api().receipt && api().receipt({ text: 'Kept on your Stand for your study', detail: `${pinTitle}${vLabel}` }); } catch (e) {}
          };
          if (window.IVStand) applyPin(window.IVStand);
          else if (window.ivStandLoad) window.ivStandLoad().then(applyPin, () => {});
        },
      });
      if (window.IVStand && window.IVStand.find && window.IVStand.find(jamHref())) setBtnKept(kb, true);
      return kb;
    })() : null;
    const fig = card(b, name, {
      lead: b.lead || null,
      actions: [go],
      body: el('div', { class: 'iv-tool-play' }, [pick, varNoteEl, railBox, b.grips === 'no' ? null : instLine(b, reading, 'the Chord book'), stripBox, el('div', { class: 'iv-tool-under' }, tempoRow, carryGtrBtn, status)].filter(Boolean)),
      carry: [
        jamKey(),
        b.practice ? (() => { const X = exOf('changes'), lv = +b.practice, set = b.set ? list(b.set).map(ascii).join(',') : uniq.map(ascii).join(','); return X ? btn({ k: `${k}-pr`, label: `Practice these changes · ${X.lv[lv - 1] || ''}`.replace(/ · $/, ''), icon: 'practice', kind: 'is-quiet is-small', href: practiceHref('changes', lv, { set }, reading) }) : null; })() : null,
        keepBtn,
      ],
    });
    paint();
    return fig;
  }

  // ---------------------------------------------------------------- practice: the exercise, at the level that fits
  function exOf(id) {
    const all = H().exercises || [];
    return all.find((x) => x.id === id) || null;
  }
  function record(ex, lv) {
    try {
      const m = JSON.parse(IntervalStore.get('interval.practice.v3') || '{}') || {};
      const r = m.x && m.x[ex];
      return (r && r.L && r.L[lv]) || null;
    } catch (e) { return null; }
  }
  function practice(b, reading) {
    const X = exOf(b.ex);
    if (!X) return null;
    const lv = Math.max(1, Math.min(X.lv.length, +b.level || 1));
    const extra = {}; for (const q of ['set', 'only', 'target']) if (b[q]) extra[q] = ascii(b[q]);
    const href = practiceHref(X.id, lv, extra, reading);
    const line = el('small', { class: 'iv-tool-rec' });
    const paintRec = () => {
      const L = record(X.id, lv);
      line.textContent = !L || !L.n ? 'Not tried yet' : L.last ? `Last time ${L.last[0]} of ${L.last[1]}` : `Played ${L.n === 1 ? 'once' : `${L.n} times`}`;
    };
    paintRec();
    const onRes = () => (line.isConnected ? paintRec() : removeEventListener('iv-practice-result', onRes));
    addEventListener('iv-practice-result', onRes);
    const k = `tool-px-${X.id}-${lv}`;
    return card(b, b.title || X.purpose || `${X.title} · ${X.lv[lv - 1]}`, {
      lead: b.lead || null,
      // the row Practice itself draws for an exercise (iv-pr-drill), so it reads the same in both places
      body: el('a', { class: 'iv-pr-drill iv-tool-ex', href, 'data-k': k },
        ico(X.icon || 'practice'),
        el('span', { class: 'iv-pr-drill-t' },
          el('strong', null, X.title),
          el('span', null, `Level ${lv} of ${X.lv.length}: ${X.lv[lv - 1]}`),
          line),
        ico('next')),
    });
  }

  // ---------------------------------------------------------------- chord changes: the drill's own stage, in the lesson
  // Practice's Chord changes (play.js, one instance for the app, through window.IVPlay) draws What stays or Strum along
  // on the lesson's chords, from the Chord book's grips; the carry opens the exercise at that level with the same chords.
  // One drill sounds at a time: a card that comes into view while another is playing waits for it to stop.
  const CHG = { prep: 2, pulse: 4 };
  function changes(b, reading) {
    const set = list(b.set).map((t) => ascii(tok(t).sym));
    if (set.length < 2) return null;
    const mode = b.mode === 'prep' ? 'prep' : 'pulse', X = exOf('changes'), lv = CHG[mode];
    const k = `tool-cg-${mode}-${set.join('-')}`.replace(/[^\w-]/g, '');
    const host = el('div', { class: 'iv-tool-px', 'data-k': k }, el('p', { class: 'iv-note iv-tool-wait' }, 'Opening Chord changes…'));
    const q = { set: set.join(','), mode, every: b.every, tempo: b.tempo, strum: b.strum, title: reading && reading.title, href: reading && reading.id ? `#/library/${reading.id}` : location.hash };
    let P = null, wait = 0;
    const draw = () => {
      clearTimeout(wait);
      if (!P || !host.isConnected) return;
      const r = P.pxLesson(host, q);
      if (r === 'busy') {
        if (!host.querySelector('.px-pulse, .px-prep')) host.replaceChildren(el('p', { class: 'iv-note iv-tool-wait' }, 'Chord changes is playing higher up the page. Stop it there and this one opens.'));
        wait = setTimeout(draw, 900);
      } else if (!r) host.replaceChildren(el('p', { class: 'iv-note' }, `The Chord book has no grip for ${set.map(pretty).join(' or ')} on your ${noun()}.`));
    };
    const name = X ? X.lv[lv - 1] : mode === 'prep' ? 'What stays' : 'Strum along';
    const fig = card(b, b.title || `${name}: ${set.map(pretty).join(' ⇄ ')}`, {
      lead: b.lead || null,
      body: el('div', null, instLine(b, reading, 'Chord changes'), host),
      carry: [X ? btn({ k: `${k}-pr`, label: `Keep going in Practice · ${name}`, icon: 'practice', kind: 'is-quiet is-small', href: practiceHref('changes', lv, { set: set.join(',') }, reading) }) : null],
    });
    whenNear(fig, () => {
      if (!window.IVPlay) return host.replaceChildren(el('p', { class: 'iv-note' }, 'Chord Changes isn’t in this build. You’ll find it in Practice, under Chords & Voice Leading.'));
      window.IVPlay().then((x) => { P = x; draw(); },
        () => host.replaceChildren(el('p', { class: 'iv-note' }, 'Chord changes didn’t load. Check your connection, then open the lesson again.')));
    });
    try { api() && api().context.subscribe(() => host.isConnected && draw()); } catch (e) {}
    return fig;
  }

  // ---------------------------------------------------------------- circle: the real Circle of Fifths (circle.js) embedded inline in Library E07 (zero duplication)
  function circle(b, reading) {
    const host = el('div', { class: 'iv-tool-circle', role: 'group', 'aria-label': b.title || 'Circle of Fifths' },
      el('p', { class: 'iv-note iv-tool-wait' }, 'Opening the Circle of Fifths…'));
    const predict = b.predict ? (() => {
      const det = el('details', { class: 'iv-check' },
        el('summary', null, b.predictCta || 'Predict first, then reveal'),
        el('div', null, el('p', { html: b.predict })));
      det.addEventListener('toggle', () => {
        if (det.open && reading && reading.id && window.IVSRS && window.IVSRS.recordReadingCheck) window.IVSRS.recordReadingCheck(reading.id, true);
      });
      return det;
    })() : null;
    const k = `tool-cf-${(reading && reading.id) || 'r'}-${b.scene || b.id || '0'}`.replace(/[^\w-]/g, '');
    const fig = card(b, b.title || 'Circle of Fifths', {
      lead: b.lead || b.prompt || null,
      body: el('div', null, predict, host),
      carry: [
        btn({
          k: `${k}-harmony`, label: 'Keep exploring in Harmony →', icon: 'fretboard', kind: 'is-quiet is-small',
          href: '#/fretboard/keys',
          onClick: () => { try { window.IntervalFretboardState && window.IntervalFretboardState.set({ harmonySub: 'circle' }); } catch (e) {} },
        }),
      ],
    });
    whenNear(fig, () => {
      const mount = () => {
        if (!window.IVCircle || !window.IVCircle.embed) {
          host.replaceChildren(el('p', { class: 'iv-note' }, 'The Circle of Fifths isn’t in this build. Open Fretboard › Harmony to use it.'));
          return;
        }
        window.IVCircle.embed(host, {
          scene: b.scene ? +b.scene : null,
          key: b.key || 'G',
          mode: b.mode || 'major',
          title: b.title || null,
          prompt: b.prompt || null,
          hidePrompt: true,
          hearLabel: b.hear || null,
          lockKeyhole: b.lockKeyhole === true || b.lockKeyhole === 'yes',
          lockPin: b.lockPin === true || b.lockPin === 'yes',
          harmonicMinor: b.harmonicMinor === true || b.harmonicMinor === 'yes',
        }, api());
      };
      if (window.IVCircle) return mount();
      if (window.IVCircleLoad) {
        window.IVCircleLoad().then(mount, () => host.replaceChildren(el('p', { class: 'iv-note' }, 'The Circle of Fifths didn’t load.')));
      } else mount();
    });
    return fig;
  }

  // ---------------------------------------------------------------- official YouTube recording + listening checkpoints
  const ytRegistry = new Map();
  let ytPauseBound = false;
  function pauseAllYoutube() {
    for (const [key, entry] of ytRegistry.entries()) {
      if (entry.fig && !entry.fig.isConnected) { ytRegistry.delete(key); continue; }
      try {
        if (entry.iframe && entry.iframe.contentWindow) {
          entry.iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
        }
      } catch (e) {}
    }
  }
  function bindYoutubeCourtesy() {
    if (ytPauseBound) return;
    ytPauseBound = true;
    addEventListener('ivl-notes', pauseAllYoutube);
    try {
      api() && api().audio && api().audio.onTransport && api().audio.onTransport((t) => {
        if (t && t.playing) pauseAllYoutube();
      });
    } catch (e) {}
  }
  function fmtSec(s) {
    const n = Math.max(0, Math.floor(+s || 0));
    return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  }
  function ytEmbedUrl(vid, sec, autoplay) {
    const q = new URLSearchParams({ rel: '0', playsinline: '1', enablejsapi: '1' });
    if (sec > 0) q.set('start', String(Math.floor(sec)));
    if (autoplay) q.set('autoplay', '1');
    return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(vid)}?${q.toString()}`;
  }
  window.ivSeekLessonVideo = function (sec, videoId, noteText) {
    try { api() && api().audio && api().audio.stopAll(); } catch (e) {}
    let target = videoId ? ytRegistry.get(videoId) : null;
    if (!target) {
      for (const entry of ytRegistry.values()) {
        if (entry.fig && entry.fig.isConnected) { target = entry; break; }
      }
    }
    if (!target || !target.fig || !target.fig.isConnected) return false;
    target.seek(+sec || 0, true, noteText);
    try {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      target.fig.scrollIntoView({ block: 'center', behavior: reduced ? 'auto' : 'smooth' });
    } catch (e) {}
    return true;
  };
  function video(b, reading) {
    const vid = String(b.youtube || b.videoId || '').trim();
    if (!/^[A-Za-z0-9_-]{6,20}$/.test(vid)) return null;
    bindYoutubeCourtesy();
    const cps = Array.isArray(b.checkpoints) ? b.checkpoints : [];
    let curSec = Math.max(0, +b.start || 0);
    const stage = el('div', { class: 'iv-yt-stage' });
    const noteEl = el('p', { class: 'iv-yt-note', role: 'status', 'aria-live': 'polite' },
      (cps[0] && cps[0].note) || b.caption || 'Press play on the official YouTube recording, or jump to any listening checkpoint below.');
    const iframe = el('iframe', {
      class: 'iv-yt-frame',
      title: b.title || `${(reading && reading.title) || 'Official recording'} (YouTube)`,
      loading: 'lazy',
      referrerpolicy: 'strict-origin-when-cross-origin',
      allow: 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share',
      allowfullscreen: 'true',
    });
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      iframe.src = ytEmbedUrl(vid, curSec, false);
    }
    stage.appendChild(iframe);
    const cpBox = cps.length ? el('div', { class: 'iv-yt-cps', role: 'group', 'aria-label': 'Listening checkpoints' }) : null;
    let entry;
    function paintCps(activeSec) {
      if (!cpBox) return;
      cpBox.replaceChildren(...cps.map((cp, idx) => {
        const s = +cp.sec || 0;
        const on = activeSec === s;
        return btn({
          k: `yt-cp-${vid}-${idx}`,
          label: `${fmtSec(s)} · ${cp.label}`,
          icon: 'play',
          kind: on ? 'is-ink is-small' : 'is-small',
          pressed: on,
          onClick: () => entry.seek(s, true, cp.note || `${fmtSec(s)} — ${cp.label}`),
        });
      }));
    }
    const watchUrl = `https://www.youtube.com/watch?v=${encodeURIComponent(vid)}`;
    const meta = el('div', { class: 'iv-yt-meta' },
      el('span', null, b.credit || 'Official artist upload via YouTube privacy-enhanced embed (youtube-nocookie.com).'),
      el('a', { class: 'iv-textlink', href: watchUrl, target: '_blank', rel: 'noopener noreferrer', 'data-k': `yt-ext-${vid}` }, 'Watch on YouTube ↗'));
    const fig = card(b, b.title || 'Official recording', {
      lead: b.lead || null,
      body: el('div', { class: 'iv-yt-wrap' }, stage, cpBox, noteEl, meta),
    });
    entry = {
      vid,
      fig,
      iframe,
      seek(sec, auto, customNote) {
        curSec = Math.max(0, Math.floor(+sec || 0));
        try { api() && api().audio && api().audio.stopAll(); } catch (e) {}
        iframe.src = ytEmbedUrl(vid, curSec, !!auto);
        const hit = cps.find((c) => (+c.sec || 0) === curSec);
        if (customNote || (hit && hit.note)) noteEl.textContent = customNote || hit.note;
        paintCps(curSec);
      },
    };
    paintCps(-1);
    for (const [key, old] of ytRegistry.entries()) {
      if (old.fig && !old.fig.isConnected && old.fig !== fig) ytRegistry.delete(key);
    }
    ytRegistry.set(vid, entry);
    if (b.id) ytRegistry.set(b.id, entry);
    return fig;
  }
  function checkpoint(b, reading) {
    const sec = +b.sec || 0;
    const vid = b.youtube || b.videoId || null;
    const timeStr = fmtSec(sec);
    return card(b, b.title || `Return to the recording (${timeStr})`, {
      lead: b.lead || b.html || null,
      body: el('div', { class: 'iv-cp-bar' },
        b.listen ? el('p', { class: 'iv-yt-note' }, b.listen) : el('span'),
        btn({
          k: `cp-jump-${b.id || sec}`,
          label: b.cta || `Hear ${timeStr} in the recording`,
          icon: 'play',
          kind: 'is-small is-ink',
          onClick: () => {
            if (reading && reading.id && window.IVSRS && window.IVSRS.recordReadingCheck) window.IVSRS.recordReadingCheck(reading.id, true);
            const ok = window.ivSeekLessonVideo(sec, vid, b.listen || b.lead || null);
            if (!ok && vid) window.open(`https://www.youtube.com/watch?v=${encodeURIComponent(vid)}&t=${Math.floor(sec)}s`, '_blank', 'noopener');
          },
        })),
    });
  }

  // ---------------------------------------------------------------- routine: preset evidence-based practice & review block
  const RT_FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  const RT_LABELS = { 'F#': 'F♯', Db: 'D♭', Ab: 'A♭', Eb: 'E♭', Bb: 'B♭' };
  const RT_STRINGS = ['Strings 1–2–3 (top set)', 'Strings 2–3–4 (middle set)', 'Strings 3–4–5 (warm set)', 'Strings 1–2 only (horizontal)', 'Single string end-to-end'];
  const RT_RHYTHMS = ['Start every phrase on beat 2', 'Quarter notes + 2 beats of rest', 'Backbeat accents (2 & 4)', 'Call-and-answer: 2 bars play, 2 bars silent', 'Anticipate bar 1 on the "and" of 4'];
  const RT_FALLBACK = {
    'interleaved-20': {
      id: 'interleaved-20', title: '20-Min Interleaved Daily Core', minutes: 20,
      source: 'Make It Stick interleaving · JustinGuitar modular blocks',
      why: 'Switch tasks every 4–6 minutes instead of grinding one scale for half an hour. Mixing retrieval builds retention that lasts until tomorrow.',
      steps: [
        { min: 4, title: 'Cross-string note landmarks', tool: 'Note Finder · Lv 3', cue: 'Find every copy of one pitch across all strings without counting from the nut.', href: '#/practice/find-note?level=3' },
        { min: 5, title: '5-fret triad voice leading', tool: 'Triad Chains · Lv 2', cue: 'Play a 4-chord loop inside one 4–5 fret window. Keep shared fingers down!', href: '#/practice/triads?level=2' },
        { min: 5, title: 'Backbeat 2 & 4 pocket', tool: 'Gap Click · Lv 2', cue: 'Let the click be the snare on 2 and 4 while you hold beat 1 steady.', href: '#/practice/keep-time?level=2' },
        { min: 6, title: 'Target the 3rd (no clock)', tool: 'Target the Chord · Wait Mode', cue: 'Zero timer pressure: hit the incoming 3rd and hear the band resolve underneath you.', href: '#/practice/land?level=3&wait=1' },
      ],
    },
    'fretscience-4drills': {
      id: 'fretscience-4drills', title: 'Fret Science 4-Drill Neck Internalization', minutes: 16,
      source: 'Keith Martin · 4 core memorization & geometry drills',
      why: 'Four focused passes anchor the neck around roots, triads, vertical 4ths/5ths, and diagonal octaves—no 5-box rote memorization.',
      steps: [
        { min: 4, title: 'Drill 1 · Single-note anchor + shape', tool: 'Note Finder · Lv 3', cue: 'Pick one note name, locate every copy, and picture the Stack or Rectangle attached to it.', href: '#/practice/find-note?level=3' },
        { min: 4, title: 'Drill 2 · Constrained triad voice leading', tool: 'Triad Chains · Lv 1', cue: 'Stay inside one hand window and predict which note holds still vs. moves 1–2 frets.', href: '#/practice/triads?level=1' },
        { min: 4, title: 'Drill 3 · Single-string steps & leaps', tool: 'Formula Builder · Lv 2', cue: 'Build the scale along one string so whole- and half-step gaps sit in your fingers.', href: '#/practice/build?level=2' },
        { min: 4, title: 'Drill 4 · Octave triangles', tool: 'Note Finder · Lv 5', cue: 'Jump an octave up from any root without looking at fret markers first.', href: '#/practice/find-note?level=5' },
      ],
    },
    'cappelletto-12day': {
      id: 'cappelletto-12day', title: '12-Day Cycle-of-Fifths Spiral Routine', minutes: 15,
      source: 'Robb Cappelletto spiral method · Fret Science',
      why: 'Advance one key clockwise around the Circle of Fifths each day. Twelve days covers every key without getting stuck in A minor forever.',
      cycleKeys: RT_FIFTHS,
      steps: [
        { min: 3, title: 'Anchor today’s key', tool: 'Fifths Compass', cue: 'Check its relative minor and IV/V neighbours before touching a scale.', href: '#/fretboard/circle?key={KEY}' },
        { min: 4, title: 'Map Rectangle, Stack & warp', tool: 'Box Atlas', cue: 'Trace the home shape and its neighbour across the G–B major-third seam.', href: '#/fretboard/boxes?key={KEY}' },
        { min: 4, title: 'Rebuild the shape from memory', tool: 'Scale Shapes · Lv 2', cue: 'Look once, cover the dots, and rebuild around the root pegs.', href: '#/practice/shapes?level=2&key={KEY}' },
        { min: 4, title: 'Outline chord tones inside it', tool: 'Arpeggio Outlines · Lv 2', cue: 'Play maj7, 7, and m7 arpeggios in the same fret window.', href: '#/practice/arpeggios?level=2&key={KEY}' },
      ],
    },
    'aug-ear-modes': {
      id: 'aug-ear-modes', title: 'AUG Slide-Rule Modes & Functional Ear Lab', minutes: 15,
      source: 'Scotty West 4 Ways & 7-Step Ear Ladder · Max Benbassat Tonal Gravity · Tom Quayle Wait Mode',
      why: 'Think, hear, and speak every mode over one fixed tonic drone instead of counting relative starting frets. One flipped note flips the whole mood!',
      steps: [
        { min: 4, title: 'Find the Nucleus (1–5–8 + gravity)', tool: 'Tonal Gravity · Lv 1', cue: 'Lock onto the tonic (1) and hear 1–5–8 in your head before tapping or fretting your answer.', href: '#/practice/hear-degree?level=1' },
        { min: 4, title: 'Scrub brightness on one drone', tool: 'Mode Rule', cue: 'Hold one tonic drone, flip one note brighter or darker, and hear the shift before playing that degree on the neck.', href: '#/fretboard/modes' },
        { min: 3, title: 'Hear the 3rd & 7th quality', tool: 'Chord Ear · Lv 1', cue: 'Listen for 1–3–5 vs. 1–♭3–5 inside each strummed chord to lock major vs. minor colour.', href: '#/practice/hear-chords?level=1' },
        { min: 4, title: 'Speak it on the neck (no clock)', tool: 'Target the Chord · Wait Mode', cue: 'Turn ear into hands: play the target chord tone with zero timer pressure and hear the band resolve.', href: '#/practice/land?level=3&wait=1' },
      ],
    },
    'triad-changes-15': {
      id: 'triad-changes-15', title: '15-Min Triad Voice Leading & Changes', minutes: 15,
      source: 'Fret Science 5-fret triads · Pickup Music · Solo Wait Mode',
      why: 'Move between chords by 1–2 frets on three adjacent strings, then carry the progression after the chart fades away.',
      steps: [
        { min: 4, title: '3-string triad shapes', tool: 'Triad Chains · Lv 1', cue: 'Spot which voice holds steady and which voice steps by one or two frets.', href: '#/practice/triads?level=1' },
        { min: 4, title: 'Voice-led 4-chord loop', tool: 'Triad Chains · Lv 2', cue: 'Play all four chords inside four frets without jumping back to open position.', href: '#/practice/triads?level=2' },
        { min: 3, title: 'Common-tone thread', tool: 'Target the Chord · Lv 4', cue: 'Bridge two changing chords with the single shared note they have in common.', href: '#/practice/land?level=4' },
        { min: 4, title: 'Fade the chart away', tool: 'Fade & Carry · Lv 3', cue: 'Hold the exact bar changes after the chord boxes vanish.', href: '#/practice/fade-carry?level=3' },
      ],
    },
    'spaced-review-15': {
      id: 'spaced-review-15', title: '15-Min Spaced Retrieval & Scaffolding Fade', minutes: 15,
      source: 'SM-2 spaced repetition · Kahneman System 2 → System 1',
      why: 'Trade visual crutches for real recall. Every masked pass moves a concept from slow rule-lookup into automatic ear-led playing.',
      steps: [
        { min: 4, title: 'Clear due SM-2 reviews', tool: 'Stand · Today’s Set', cue: 'Start with the skills your scheduler flags as due before learning anything new.', href: '#/stand' },
        { min: 4, title: 'Chart-hidden memory pass', tool: 'Fade & Carry · Lv 3', cue: 'Track bar 1–4 with the chart masked so your ear carries the form.', href: '#/practice/fade-carry?level=3' },
        { min: 3, title: 'Zero-dot shape recall', tool: 'Scale Shapes · Lv 3', cue: 'Play the whole shape on a blank neck without peaking at guide dots.', href: '#/practice/shapes?level=3' },
        { min: 4, title: 'Ear-only call & answer', tool: 'Call & Answer · Lv 2', cue: 'Answer a two-note rhythmic motif by ear with no diagram on screen.', href: '#/practice/call-answer?level=2' },
      ],
    },
  };
  const RT_KEY = 'interval.routines.v1';
  const rtDay = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
  function rtLoad() {
    try {
      const raw = (window.IntervalStore && window.IntervalStore.get) ? window.IntervalStore.get(RT_KEY) : localStorage.getItem(RT_KEY);
      const s = JSON.parse(raw || '{}') || {};
      if (s.day !== rtDay()) { s.day = rtDay(); s.done = {}; }
      return { day: s.day, done: s.done || {}, cycleIdx: Number.isInteger(s.cycleIdx) ? s.cycleIdx : 0, varIdx: Number.isInteger(s.varIdx) ? s.varIdx : 0 };
    } catch (e) { return { day: rtDay(), done: {}, cycleIdx: 0, varIdx: 0 }; }
  }
  function rtSave(s) {
    try {
      const txt = JSON.stringify(s);
      if (window.IntervalStore && window.IntervalStore.set) window.IntervalStore.set(RT_KEY, txt);
      else localStorage.setItem(RT_KEY, txt);
    } catch (e) {}
  }
  function routine(b, reading) {
    const bank = window.IVPracticeRoutines || RT_FALLBACK;
    const rt = bank[b.id] || RT_FALLBACK[b.id];
    if (!rt) return null;
    const body = el('div');
    const paint = () => {
      const st = rtLoad();
      const doneArr = Array.isArray(st.done[rt.id]) ? st.done[rt.id] : [];
      const ck = rt.cycleKeys ? rt.cycleKeys[((st.cycleIdx % rt.cycleKeys.length) + rt.cycleKeys.length) % rt.cycleKeys.length] : null;
      const cl = ck ? (RT_LABELS[ck] || ck) : null;
      const comboKey = RT_FIFTHS[((st.varIdx % 12) + 12) % 12];
      const comboStr = `Constraint: Key of ${RT_LABELS[comboKey] || comboKey} · ${RT_STRINGS[(st.varIdx * 3 + 1) % RT_STRINGS.length]} · ${RT_RHYTHMS[(st.varIdx * 2 + 1) % RT_RHYTHMS.length]}`;
      const meta = el('div', { class: 'iv-tool-rt-meta' },
        el('span', null, `${rt.minutes} min · ${doneArr.length}/${rt.steps.length} checked today · ${rt.source}`),
        rt.cycleKeys ? el('span', null,
          btn({ k: `rt-cprev-${rt.id}`, label: '‹', kind: 'is-small is-quiet', onClick: () => { st.cycleIdx = (st.cycleIdx + 11) % 12; rtSave(st); paint(); } }),
          ` Day ${(st.cycleIdx % 12) + 1}/12 · ${cl} `,
          btn({ k: `rt-cnext-${rt.id}`, label: '›', kind: 'is-small is-quiet', onClick: () => { st.cycleIdx = (st.cycleIdx + 1) % 12; rtSave(st); paint(); } })) : null);
      const why = el('p', { class: 'iv-tool-lead' }, rt.why);
      const listEl = el('ol', { class: 'iv-tool-rt-list' },
        rt.steps.map((s, idx) => {
          const isDone = doneArr.includes(idx);
          const sep = s.href.includes('?') ? '&' : '?';
          const baseHref = ck ? s.href.replace('{KEY}', encodeURIComponent(ck)) : s.href;
          const href = `${baseHref}${sep}from=${encodeURIComponent(fromOf(reading))}`;
          return el('li', { class: `iv-tool-rt-step${isDone ? ' is-done' : ''}` },
            el('button', {
              type: 'button',
              class: `iv-tool-rt-chk${isDone ? ' is-done' : ''}`,
              'aria-pressed': String(isDone),
              'aria-label': isDone ? `Mark ${s.title} incomplete` : `Mark ${s.title} done`,
              onclick: () => {
                const cur = rtLoad();
                const arr = Array.isArray(cur.done[rt.id]) ? cur.done[rt.id].slice() : [];
                const at = arr.indexOf(idx);
                if (at >= 0) arr.splice(at, 1); else arr.push(idx);
                cur.done[rt.id] = arr;
                rtSave(cur);
                paint();
              },
            }, isDone ? '✓' : ''),
            el('div', { class: 'iv-tool-rt-body' },
              el('strong', null, `${s.min} min · ${s.title}`),
              el('span', null, `${s.tool} — ${s.cue}`)),
            btn({ k: `rt-open-${rt.id}-${idx}`, label: 'Open →', kind: 'is-small is-quiet', href }));
        }));
      const bar = el('div', { class: 'iv-tool-rt-bar' },
        el('span', null, comboStr),
        btn({ k: `rt-shuf-${rt.id}`, label: 'Shuffle constraint', icon: 'loop', kind: 'is-small', onClick: () => { st.varIdx = (st.varIdx + 1) % 60; rtSave(st); paint(); } }));
      body.replaceChildren(meta, why, listEl, bar);
    };
    paint();
    return card(b, b.title || rt.title, {
      lead: b.lead || null,
      body,
    });
  }

  // ---------------------------------------------------------------- sliderule: AUG brightness-ordered modes + drone flip
  const SR_MODES = [
    { id: 'lydian', name: 'Lydian', semis: [0, 2, 4, 6, 7, 9, 11], formula: '1 2 3 ♯4 5 6 7', flip: '♯4 over major — bright, lifted, floating' },
    { id: 'major', name: 'Ionian', semis: [0, 2, 4, 5, 7, 9, 11], formula: '1 2 3 4 5 6 7', flip: 'Home major reference' },
    { id: 'mixolydian', name: 'Mixolydian', semis: [0, 2, 4, 5, 7, 9, 10], formula: '1 2 3 4 5 6 ♭7', flip: '♭7 lowers the leading tone — bluesy, settled' },
    { id: 'dorian', name: 'Dorian', semis: [0, 2, 3, 5, 7, 9, 10], formula: '1 2 ♭3 4 5 6 ♭7', flip: '♭3 minor with bright ♮6 — funky, soulful' },
    { id: 'minor', name: 'Aeolian', semis: [0, 2, 3, 5, 7, 8, 10], formula: '1 2 ♭3 4 5 ♭6 ♭7', flip: 'Natural minor — ♭6 darkens Dorian' },
    { id: 'phrygian', name: 'Phrygian', semis: [0, 1, 3, 5, 7, 8, 10], formula: '1 ♭2 ♭3 4 5 ♭6 ♭7', flip: '♭2 half-step above root — tense, stark' },
    { id: 'locrian', name: 'Locrian', semis: [0, 1, 3, 5, 6, 8, 10], formula: '1 ♭2 ♭3 4 ♭5 ♭6 ♭7', flip: '♭5 destabilizes the fifth — restless' },
  ];
  const SR_PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
  let srCtx = null;
  function srPlayMode(keyStr, modeObj) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!srCtx) srCtx = new AC();
      if (srCtx.state === 'suspended') srCtx.resume();
      const now = srCtx.currentTime;
      const pc = SR_PC[ascii(keyStr)] != null ? SR_PC[ascii(keyStr)] : 0;
      const rootMidi = 48 + pc;
      const freq = (m) => 440 * Math.pow(2, (m - 69) / 12);
      const droneGain = srCtx.createGain();
      droneGain.gain.setValueAtTime(0.0001, now);
      droneGain.gain.exponentialRampToValueAtTime(0.11, now + 0.08);
      droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
      droneGain.connect(srCtx.destination);
      for (const iv of [0, 7]) {
        const osc = srCtx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq(rootMidi + iv), now);
        osc.connect(droneGain);
        osc.start(now);
        osc.stop(now + 2.65);
      }
      modeObj.semis.forEach((semi, idx) => {
        const t0 = now + 0.12 + idx * 0.22;
        const g = srCtx.createGain();
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.12, t0 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.48);
        g.connect(srCtx.destination);
        const o = srCtx.createOscillator();
        o.type = 'sine';
        o.frequency.setValueAtTime(freq(rootMidi + 12 + semi), t0);
        o.connect(g);
        o.start(t0);
        o.stop(t0 + 0.5);
      });
    } catch (e) {}
  }
  function sliderule(b, reading) {
    const keyStr = b.key || 'C';
    const wantRaw = String(b.mode || 'dorian').toLowerCase();
    const alias = wantRaw === 'ionian' ? 'major' : wantRaw === 'aeolian' ? 'minor' : wantRaw;
    let cur = SR_MODES.find((m) => m.id === alias) || SR_MODES[3];
    const body = el('div');
    const paint = () => {
      const strip = el('div', { class: 'iv-tool-sr-strip', role: 'group', 'aria-label': 'Modes ordered brightest to darkest' },
        SR_MODES.map((m, idx) => {
          const on = m.id === cur.id;
          return el('button', {
            type: 'button',
            class: `iv-tool-sr-btn${on ? ' is-on' : ''}`,
            'aria-pressed': String(on),
            onclick: () => { cur = m; paint(); srPlayMode(keyStr, m); },
          },
          el('strong', null, m.name),
          el('span', null, `${idx + 1}/7`));
        }));
      const href = `#/fretboard/modes?key=${encodeURIComponent(ascii(keyStr))}&scale=${encodeURIComponent(cur.id)}&from=${encodeURIComponent(fromOf(reading))}`;
      const info = el('div', { class: 'iv-tool-sr-info' },
        el('div', null,
          el('strong', null, `${pretty(keyStr)} ${cur.name} · ${cur.formula}`),
          el('p', { class: 'iv-yt-note' }, cur.flip)),
        el('div', { class: 'iv-row' },
          btn({ k: `sr-hear-${b.id || 'm'}`, label: 'Hear drone + scale', icon: 'play', kind: 'is-small is-ink', onClick: () => srPlayMode(keyStr, cur) }),
          btn({ k: `sr-open-${b.id || 'm'}`, label: 'Open Mode Rule →', kind: 'is-small', href })));
      body.replaceChildren(strip, info);
    };
    paint();
    return card(b, b.title || `Brightness slide rule in ${pretty(keyStr)}`, {
      lead: b.lead || 'Tap any mode brightest → darkest to hear the same tonic drone with one note flipped at a time.',
      body,
    });
  }

  window.ivReadingTool = function (b, api_, reading) {
    try {
      switch (b && b.tool) {
        case 'tuner': return tuner(b, reading);
        case 'chords': return chords(b, reading);
        case 'play': return play(b, reading);
        case 'practice': return practice(b, reading);
        case 'changes': return changes(b, reading);
        case 'circle': return circle(b, reading);
        case 'video': return video(b, reading);
        case 'checkpoint': return checkpoint(b, reading);
        case 'routine': return routine(b, reading);
        case 'sliderule': return sliderule(b, reading);
        default: return null;
      }
    } catch (e) {
      console.warn('Interval: a reading tool did not draw', b, e);
      return null;
    }
  };
})();
