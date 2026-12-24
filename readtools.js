/* readtools.js · reading tools v1 (1 Dec 2026; canon dev/design/READING_TOOLS.md): the tool in the lesson.
   Not built: edit it in place. Loaded by the Library (blocks/16-module.js, case "tool") with the first reading that
   has a tool, never on first load; its CSS is the template below, injected once.
   Owner: "the first lesson, guitar tuning, doesn't mention the app's guitar tuner, much less allow the user to use it
   within the lesson. … make sure the app's tools are fully integrated into lessons, articles, and demonstrations."
   When a reading asks you to do something an Interval tool does, the tool is on the page at that moment, set up for
   the lesson, and you use it without leaving. A link is for going further, never for doing the step.
   A reading block { t: "tool", tool, ... } (source: [[tool kind key=value ...]], dev/content/tools/build.py.txt):
     tuner                                  the tuner itself (the same tuner as the sheet: tuner.js embed)
     chords   chords=Em,Am      the Chord book's grips for the instrument in hand; press one to hear it
              (under=strings: string names under the box)
     play     key= mode=|scale= bars= | lib= | track= section=  tempo= meter= style= groove= name= grips=no
                                            the band plays the progression here, the Chord book's grips under it
     changes  set=Em,Am                     the same playable charts grouped for comparison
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
.iv .iv-tool-chord .fw-chart{margin:0;transition:box-shadow var(--cp-dur-out,180ms),transform var(--cp-dur-out,180ms)}
.iv .iv-tool-chord.is-now .fw-chart{transform:translateY(2px);box-shadow:inset 0 3px 0 var(--c-ink,var(--iv-ink)),0 0 0 1px var(--c-ink,var(--iv-ink))}
.iv .iv-tool-chord.is-next .fw-chart{box-shadow:inset 0 0 0 1px var(--c-ink-2,var(--iv-ink-2))}
.iv .iv-tool-stays{margin:10px 0 0;font-size:var(--iv-t-s);line-height:1.45;color:var(--c-ink-2,var(--iv-ink-2))}
.iv .iv-tool-every{display:inline-flex;align-items:center;gap:6px}
/* Tempo and Every stack on a phone: one width for the two words and the two units keeps their keys in one column */
.iv .iv-tool-changes .iv-tool-tempo-l{min-width:3.2em}
.iv .iv-tool-changes .iv-tool-tempo-u{min-width:2.7em}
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
.iv .iv-tool-rt-chk{position:relative;width:24px;height:24px;border-radius:6px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-paper,var(--iv-paper));color:var(--c-ink,var(--iv-ink));font-weight:700;cursor:pointer;padding:0;display:inline-flex;align-items:center;justify-content:center}
/* the box stays 24 px to the eye; a thumb gets 44, out to the edge of its row and the start of the words */
.iv .iv-tool-rt-chk::after{content:"";position:absolute;inset:-10px}
.iv .iv-tool-rt-chk.is-done{background:var(--c-ink,var(--iv-ink));color:var(--c-paper,var(--iv-paper))}
.iv .iv-tool-rt-body{min-width:0;display:grid;gap:1px}
.iv .iv-tool-rt-body strong{font-size:var(--iv-t-s);color:var(--c-ink,var(--iv-ink))}
.iv .iv-tool-rt-body span{font-size:var(--iv-t-xs);line-height:1.35;color:var(--c-ink-2,var(--iv-ink-2))}
.iv .iv-tool-rt-bar{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 12px;margin-top:10px;font-size:var(--iv-t-xs);color:var(--c-ink-2,var(--iv-ink-2))}
/* AUG slide-rule brightness scrubber */
.iv .iv-tool-sr-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:6px;margin-top:12px}
.iv .iv-tool-sr-btn{display:grid;gap:2px;padding:8px 6px;border-radius:9px;border:1px solid var(--c-line,var(--iv-line));background:var(--c-surface,var(--iv-surface));color:var(--c-ink,var(--iv-ink));text-align:center;cursor:pointer;font-size:var(--iv-t-xs)}
.iv .iv-tool-sr-btn.is-on{background:var(--c-ink,var(--iv-ink));color:var(--c-paper,var(--iv-paper));border-color:var(--c-ink,var(--iv-ink))}
.iv .iv-tool-sr-info{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px 14px;margin-top:10px;padding:9px 11px;border-radius:10px;background:var(--c-surface,var(--iv-surface));box-shadow:0 0 0 1px var(--c-line,var(--iv-line))}
/* scene & whatchord interactive cards (P4 tool-first pilot) */
.iv .iv-sc-bars{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 6px}
.iv .iv-sc-bar{display:grid;gap:1px;min-width:60px;padding:6px 10px;border:0;border-radius:8px;background:var(--c-surface,var(--iv-surface));box-shadow:0 0 0 1px var(--c-line,var(--iv-line));font:inherit;font-variant-numeric:tabular-nums;text-align:left;cursor:pointer}
.iv .iv-sc-bar b{font-size:var(--iv-t-k);color:var(--c-ink,var(--iv-ink))}
.iv .iv-sc-bar .iv-tool-num{font-size:var(--iv-t-xs);color:var(--c-ink-3,var(--iv-ink-3))}
.iv .iv-sc-bar small{font-size:var(--iv-t-xs);color:var(--c-ink-3,var(--iv-ink-3))}
.iv .iv-sc-bar.is-now{box-shadow:inset 0 2.5px 0 var(--c-ink,var(--iv-ink)),0 0 0 1px var(--c-ink,var(--iv-ink))}
.iv .iv-sc-bar:focus-visible{outline:2px solid var(--c-ink,var(--iv-ink));outline-offset:2px}
.iv .iv-sc-targets{font-size:var(--iv-t-s);color:var(--c-ink-2,var(--iv-ink-2));margin:4px 0 10px}
.iv .iv-sc-neck{overflow-x:auto;padding:6px 0}
.iv .iv-wc-grid{display:grid;gap:4px;margin:10px 0;padding:10px 12px;border-radius:10px;background:var(--c-surface,var(--iv-surface));box-shadow:0 0 0 1px var(--c-line,var(--iv-line));overflow-x:auto}
.iv .iv-wc-row{display:grid;grid-template-columns:36px repeat(6,minmax(40px,1fr));gap:4px;align-items:center}
.iv .iv-wc-s{font-size:var(--iv-t-xs);font-weight:700;color:var(--c-ink-3,var(--iv-ink-3));text-align:right;padding-right:6px;font-variant-numeric:tabular-nums}
.iv .iv-wc-cell{min-height:36px;border:1px solid var(--c-line,var(--iv-line));border-radius:7px;background:var(--c-paper,var(--iv-paper));color:var(--c-ink,var(--iv-ink));font:600 13px/1 var(--iv-sans,system-ui);cursor:pointer;padding:0 4px}
.iv .iv-wc-cell.is-on{background:var(--c-ink,var(--iv-ink));border-color:var(--c-ink,var(--iv-ink));color:var(--c-paper,var(--iv-paper))}
.iv .iv-wc-cell.is-bass{background:var(--fw-root,var(--iv-a));border-color:var(--fw-root,var(--iv-a));color:var(--c-paper,var(--iv-paper))}
.iv .iv-wc-cell.is-na{opacity:.25;cursor:not-allowed}
.iv .iv-wc-presets{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 8px}
.iv .iv-wc-out{display:grid;gap:6px;margin:10px 0 4px}
.iv .iv-wc-hit{display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 10px;padding:7px 10px;border-radius:8px;background:var(--c-surface,var(--iv-surface));box-shadow:0 0 0 1px var(--c-line,var(--iv-line))}
.iv .iv-wc-hit.is-top{box-shadow:inset 3px 0 0 var(--fw-root,var(--iv-a)),0 0 0 1px var(--c-line,var(--iv-line))}
.iv .iv-wc-hit b{font-size:var(--iv-t-m);color:var(--c-ink,var(--iv-ink))}
.iv .iv-wc-hit small{font-size:var(--iv-t-xs);color:var(--c-ink-3,var(--iv-ink-3))}
@media (prefers-reduced-motion: reduce){.iv .iv-tool-bar,.iv .iv-tool-chord .fw-chart{transition:none}.iv .iv-tool-bar.is-now,.iv .iv-tool-chord.is-now .fw-chart{transform:none}}`;
    document.head.append(st);
  }

  const H = () => window.IVHost || {};
  // Where a card's link returns to: the reading it sits in.
  const fromOf = (reading) => (reading && reading.id ? `library/${reading.id}` : 'library');
  const el = (...a) => H().el(...a);
  const btn = (o) => H().button(o);
  const ico = (n) => H().icon(n);
  const api = () => (window.interval && window.interval.api) || null;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pretty = (s) => String(s || '').replace(/#/g, '♯').replace(/([A-G])b/g, '$1♭');
  const ascii = (s) => String(s || '').trim().replace(/♯/g, '#').replace(/♭/g, 'b');
  const list = (v) => (Array.isArray(v) ? v : String(v || '').split(/[,\s]+/)).map((x) => String(x).trim()).filter(Boolean);
  const inst = () => { try { return window.IntervalInstruments.current(); } catch (e) { return null; } };
  const noun = () => { const I = inst(); try { return I.instrument.noun || I.instrument.name.toLowerCase(); } catch (e) { return 'guitar'; } };

  // ---------------------------------------------------------------- the card every tool sits in
  const KIND = {
    tuner: { kicker: 'Tuner', icon: 'tuner' },
    chords: { kicker: 'Chord book', icon: 'chord-book' },
    play: { kicker: 'Jam · play along', icon: 'jam' },
    changes: { kicker: 'Chord changes', icon: 'changes' },
    circle: { kicker: 'Circle of Fifths', icon: 'fifths-compass' },
    video: { kicker: 'Official recording · YouTube', icon: 'behind-song' },
    checkpoint: { kicker: 'Recording excerpt', icon: 'ear' },
    scene: { kicker: 'Interactive scene · Hear & play', icon: 'jam' },
    whatchord: { kicker: 'What chord is this?', icon: 'chords' },
    routine: { kicker: 'Practice routine', icon: 'practice' },
    sliderule: { kicker: 'Mode ruler · Brightness', icon: 'mode-rule' },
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
        `This article is for ${/^[aeio]/.test(name) ? 'an' : 'a'} ${name}; ${what} follows the instrument in your hands, set to ${I.instrument.short || I.instrument.name}${I.tuning && I.tuning.name && !/^standard$/i.test(I.tuning.id) ? ' \u00b7 ' + I.tuning.name : ''}. `,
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
    if (opt.at != null || opt.under || opt.grip || opt.hide) try { f = bookChart(sym, opt); } catch (e) { f = null; }
    // FWChart.element prints the chord's name, so a chart that hides it is drawn here or not at all
    if (!f && !opt.hide) try { f = window.FWChart && window.FWChart.element(sym, Object.assign({ size: 's', voice: opt.voice || null, anchors: opt.anchors || null, slides: opt.slides || null, interactive: true }, opt.at != null ? { near: [opt.at, opt.at + 3] } : {})); } catch (e) {}
    return f;
  }
  // The voice FWChart would draw (the Chord book's first grip, once chords.js is in), or with "Bm@7" the book's grip whose
  // barre (or lowest fretted note) is at fret 7. Drawn in FWChart.element's own markup with FWChart.svg, so the lit paper
  // prints, lights and plays it exactly as every other chart.
  //   under: 'strings'  string names under the strings in place of the degrees (the classic chord box, for teaching it)
  //   hide: { label }   name=no: the chord's name is left off the caption and out of the spoken label. A card of two or
  //                     more charts captions them First, Second…, so the lesson can still point at one; a lone chart
  //                     has no caption.
  function bookChart(sym, { at = null, under = null, grip = null, fingers = null, voice = null, anchors = null, slides = null, hide = null } = {}) {
    const B = window.IntervalChords, C = window.FWChart;
    if (!C || !C.svg) return null;
    let vv = voice || null;
    if (!vv && grip) {
      vv = gripVoice(sym, grip, fingers);
      if (!vv) return null;
    } else if (!vv && at != null) {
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
    } else if (!vv) {
      const v = C.voice(sym);
      if (!v) return null;
      vv = Object.assign({}, v, { frets: v.frets.slice(), fingers: v.fingers.slice(), midis: v.midis.slice(), tones: v.tones.slice() });
    }
    let underLabels;
    if (under === 'strings') {
      const I = inst(), names = I && I.tuning && I.tuning.notes;
      const n = vv.frets.length;
      underLabels = Array.from({ length: n }, (_, s) => {
        const raw = names && names[names.length - n + s];
        return raw ? String(raw).replace(/-?\d+$/, '').replace(/#/g, '\u266f').replace(/b$/, '\u266d') : '';
      });
    }
    const fig = document.createElement('figure');
    fig.className = 'fw-chart is-s';
    fig.dataset.sym = sym;
    fig.dataset.midis = vv.midis.map((m) => (m === null ? '' : m)).join(',');
    fig.dataset.pcs = vv.midis.filter((m) => m !== null).map((m) => ((m % 12) + 12) % 12).join(',');
    fig.setAttribute('role', 'button');
    fig.tabIndex = 0;
    const shape = `low to high strings: ${vv.frets.map((f) => (f === null ? 'x' : f)).join(' ')}${vv.base > 1 ? ', from fret ' + vv.base : ''}`;
    fig.setAttribute('aria-label', hide ? `${hide.label ? hide.label + ' chord' : 'Chord'} chart, ${shape}` : `${sym} chord chart, ${shape}`);
    const cap = hide ? (hide.label ? `<figcaption><i>${esc(hide.label)}</i></figcaption>` : '') : `<figcaption><b>${esc(sym).replace(/([\u266d\u266f])/g, '<span class="fw-c-acc">$1</span>')}</b></figcaption>`;
    fig.innerHTML = cap + C.svg(vv, { underLabels, anchors, slides });
    if (hide) fig.classList.add('is-unnamed');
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
    let open = I && Array.isArray(I.midi) && I.midi.length === frets.length ? I.midi.slice() : (I && I.tuning && I.tuning.notes ? I.tuning.notes.map(midiOf) : null);
    if (!open || open.length !== frets.length || open.some((m) => m == null)) open = frets.length === 6 ? [40, 45, 50, 55, 59, 64] : null;
    if (!open) return null;
    const starts = I && Array.isArray(I.starts) && I.starts.length === frets.length ? I.starts : null;
    const fretted = frets.filter((f, s) => f !== null && f > (starts ? starts[s] : 0));
    const lo = fretted.length ? Math.min(...fretted) : 1, hi = fretted.length ? Math.max(...fretted) : 1;
    const base = hi <= 4 ? 1 : lo;
    let rootPc = null;
    try { const c = window.IntervalChords && window.IntervalChords.parse(sym); const pc = c && c.root && c.root.pc; if (pc != null) rootPc = ((pc % 12) + 12) % 12; } catch (e) {}
    if (rootPc == null) { const m = /^([A-G])([#b♯♭]?)/.exec(sym); if (m) rootPc = (midiOf(m[1] + m[2] + '4') % 12 + 12) % 12; }
    const midis = frets.map((f, s) => (f === null || (starts && f < starts[s]) ? null : open[s] + f));
    const fg = fingers ? fretsOf(fingers).map((x) => (x == null ? 0 : x)) : frets.map(() => 0);
    let fc = null; try { fc = window.FWChart.parse(sym); } catch (e) {}
    return { chord: fc || {}, frets, fingers: fg, barre: null, base, rows: Math.max(4, hi - base + 1), midis,
      tones: midis.map((m) => (m === null || rootPc == null ? '' : DEG[(((m - rootPc) % 12) + 12) % 12])), own: true };
  }
  const ORDINAL = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth'];
  const COUNT = ['', 'A', 'Two', 'Three', 'Four', 'Five', 'Six'];
  function chordStrip(tokens, k, look = {}) {
    const row = el('div', { class: 'iv-tool-charts', role: 'list', 'aria-label': 'Chord charts' });
    const parsed = tokens.map(tok), syms = parsed.map((t) => t.sym);
    const draw = () => {
      const CH = window.IntervalChords, C = window.FWChart;
      let optList = null;
      if (look.optimize && !look.under && parsed.length >= 2 && CH && CH.optimizeFingering && C && C.voice && parsed.every((p) => !p.grip && p.at == null)) {
        try {
          const vs = parsed.map((p) => C.voice(p.sym, null));
          if (vs.every(Boolean)) optList = CH.optimizeFingering(vs, { loop: !!look.loop });
        } catch (e) { optList = null; }
      }
      row.replaceChildren(...parsed.map((p, i) => {
        const { sym: s, at, grip, fingers } = p;
        const ov = optList ? optList[i] : null;
        const anchors = ov && ov.opt ? [...new Set([...ov.opt.anchorsPrev, ...ov.opt.anchorsNext])] : null;
        const slides = ov && ov.opt ? [...new Set([...ov.opt.slidesPrev, ...ov.opt.slidesNext])] : null;
        const hide = look.hide ? { label: parsed.length > 1 ? (ORDINAL[i] || `Chord ${i + 1}`) : '' } : null;
        const f = chartFor(s, { at, grip, fingers, under: look.under, voice: ov, anchors, slides, hide });
        return el('div', { class: 'iv-tool-chord', role: 'listitem' },
          f || el('p', { class: 'iv-note' }, hide ? 'This chart didn’t draw.' : pretty(s)),
          // one book link per chord: five Cs in a row get one "Every C grip", under the first. The link names the
          // chord, so a card that hides the name has none.
          hide || syms.indexOf(s) !== i ? null : el('a', { class: 'iv-textlink iv-tool-book', href: bookHref(s), 'data-k': `${k}-book-${i}` }, `Every ${pretty(s)} grip`));
      }));
    };
    draw();
    loadChords().then(() => row.isConnected !== false && draw()); // the book's own grips, for the instrument in hand
    try { api() && api().context.subscribe(() => row.isConnected && draw()); } catch (e) {}
    return row;
  }
  function chords(b, reading) {
    const toks = list(b.chords), syms = toks.map((t) => tok(t).sym);
    if (!syms.length) return null;
    const k = `tool-ch-${(reading && reading.id) || 'r'}-${syms.join('-')}`.replace(/[^\w-]/g, '');
    // name=no asks the reader to look or listen before the chord is named: the title and lead are the lesson's own,
    // the captions read First, Second…, and there is no Chord book link, which would name it. The lesson names the
    // chord in the paragraph that follows.
    const hide = b.name === 'no';
    const look = { under: b.under || null, optimize: toks.length >= 2, loop: false, hide };
    const lead = b.lead || (look.under ? 'The letters below the chart name the open strings. Press a chart to hear it.' : 'Press a chart to hear it. The diamond marks the root and the numbers show the fingering.');
    const named = syms.length === 1 ? `${pretty(syms[0])} on your ${noun()}` : `${syms.map(pretty).join(', ').replace(/, ([^,]*)$/, ' and $1')} on your ${noun()}`;
    const unnamed = `${COUNT[syms.length] || syms.length} chord${syms.length === 1 ? '' : 's'} on your ${noun()}`;
    return card(b, b.title || (hide ? unnamed : named), {
      lead,
      body: el('div', null, instLine(b, reading, 'the Chord book'), chordStrip(toks, k, look)),
      carry: [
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
    'IL-RH-ISLAND-01': ['pop', null, 'oldfaithful'], 'IL-RH-OLD-FAITHFUL-01': ['pop', null, 'oldfaithful'], 'IL-RH-TRESILLO-01': ['pop', null, 'tresillo'], 'IL-RH-FINGERPICK-01': ['folk', null, null, 'finger'],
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
  // The page ships a few Jam tracks; the rest of the catalogue comes on request, and until 19 December 2026 no lesson
  // asked, so a card naming one of the others said the band was missing. Ask, then put the real card in its place.
  function playLater(b, reading, B) {
    const note = el('p', { class: 'iv-note', role: 'status' }, 'Loading the band…');
    const fig = card(b, b.name || 'Play along', { lead: b.lead || null, body: note });
    const load = b.track ? B.ensureTracksV2() : B.ensureCatalogue();
    load.catch(() => null).then(() => {
      if (!fig.parentNode) return;
      if (b.track ? B.lessonTrack(b.track, b.section, b) : B.progById(b.lib)) fig.replaceWith(play(b, reading));
      else note.textContent = 'This track didn’t load. Check your connection, then open the article again.';
    });
    return fig;
  }
  function play(b, reading) {
    const B = window.IntervalBand;
    const arrangement = b.track && B?.lessonTrack?.(b.track, b.section, b);
    if (b.track && !arrangement && B?.ensureTracksV2) return playLater(b, reading, B);
    if (arrangement) {
      const {song,section} = arrangement;
      b = { ...b, key:song.key.tonic, mode:song.key.mode, style:song.style, tempo:song.tempo,
        bars:section.roman, meter:song.meter, name:b.name || song.title + ' · ' + section.name };
    }
    if (b.lib && B && B.progById && B.ensureCatalogue && !B.progById(b.lib)) return playLater(b, reading, B);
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
      strum: v.strum || null,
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
    const [gStyle, gMeter, gStrum, gPart] = GROOVE[b.groove] || [];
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
      // grips=no: improvising over a vamp needs the bars, not the shapes; grips=Am@5,D7@5: these grips, in this hand position (carried across variants!)
      const resolveGrips = () => {
        if (b.grips === 'no') return null;
        if (VARS[vi] && VARS[vi].grips) return list(VARS[vi].grips);
        if (!b.grips) return uniq;
        const baseList = list(b.grips);
        if (vi === 0) return baseList;
        const byRoot = new Map();
        for (const tokG of baseList) {
          const symPart = tok(tokG).sym;
          if (!byRoot.has(symPart)) byRoot.set(symPart, tokG);
        }
        if (uniq.every((u) => byRoot.has(u))) return uniq.map((u) => byRoot.get(u));
        const posMatch = baseList.map((g) => /@(\d+)$/.exec(g)).find(Boolean);
        if (posMatch && VARS[0] && VARS[vi]) {
          const t0 = tonicOf(VARS[0].key || b.key || 'C');
          const t1 = tonicOf(VARS[vi].key || b.key || 'C');
          const semiDelta = (t0 && t1) ? (((t1.pc - t0.pc) % 12) + 12) % 12 : 0;
          const basePos = +posMatch[1];
          const shifted = ((basePos - 1 + semiDelta) % 12) + 1;
          return uniq.map((u) => `${u}@${shifted}`);
        }
        return uniq;
      };
      const gToks = resolveGrips();
      strip = gToks ? chordStrip(gToks, `${k}-${vi}`, { optimize: true, loop: true }) : null;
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
      const strumVal = (v && v.strum) || b.strum || gStrum || null;
      const partVal = (v && v.gtrPart) || b.part || b.gtrPart || gPart || null;
      if (v) {
        if (v.gtrVoice && p.gtr) p.gtr.voice = v.gtrVoice;
        if (typeof v.drumsOn === 'boolean' && p.drums) p.drums.on = v.drumsOn;
        if (typeof v.keysOn === 'boolean' && p.keys) p.keys.on = v.keysOn;
      }
      if (p.gtr) {
        if (partVal) p.gtr.part = partVal;
        if (strumVal) { p.gtr.strum = strumVal; if (!p.gtr.part) p.gtr.part = 'strum'; }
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
      tempo = Math.max(arrangement?.min ?? 40, Math.min(arrangement?.max ?? 220, tempo + d));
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
    const parseGap = (g) => {
      if (!g) return null;
      if (typeof g === 'object' && g.play > 0 && g.rest > 0) return { play: +g.play, rest: +g.rest };
      const m = /^(\d+)\s*[,:/x-]\s*(\d+)$/.exec(String(g).trim());
      return m && +m[1] > 0 && +m[2] > 0 ? { play: +m[1], rest: +m[2] } : null;
    };
    const gap = parseGap(b.gap);
    async function start() {
      if (playing && playing !== S) playing.stop();
      try { api() && api().audio.stopAll(); } catch (e) {}
      S.starting = true; paint();
      status.textContent = B.isLoading && B.isLoading() ? 'Loading the band…' : '';
      let ok = false;
      try {
        if (arrangement) {
          ok = await B.previewTrack({ id:k, song:{ ...arrangement.song, tempo } }, { sectionIndex:arrangement.index, lesson:true });
        } else {
          const players = buildPlayers();
          ok = await B.playLoop({ tonic, scale, tempo, meter, bars, countIn: true, title: name, style, players, ...(gap ? { gap } : {}) });
        }
      } catch (e) { status.textContent = 'The band couldn’t start.'; }
      S.starting = false;
      if (!ok || !fig.isConnected) {
        if (ok && arrangement && B.previewing === k) B.stop();
        paint();
        return;
      }
      playing = S;
      try {
        api() && api().audio.adopt({ owner: `Library · ${(reading && reading.title) || 'Library'}`, label: name, beats: meter.n, beat: -1, tempo, place: 'library', href: location.hash }, () => { try { B.stop(); } catch (e) {} done(); });
      } catch (e) {}
      paint();
      S.raf = requestAnimationFrame(tick);
    }
    S.stop = stopIt;
    function jamHref() {
      const q = new URLSearchParams();
      q.set('key', String(keyOf()).replace(/♭/g, 'b').replace(/♯/g, '#'));
      if (b.scale && !['major', 'minor'].includes(b.scale)) q.set('scale', b.scale); else q.set('mode', mode);
      if (arrangement) { q.set('track', b.track); q.set('section', b.section); }
      else if (!libP) { q.set('bars', bars.join(' ')); q.set('name', VARS[vi] ? `${name} · ${VARS[vi].label}` : name); }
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
          status.textContent = carryGtrMuted ? 'Band guitar muted. Carry the chords or the upper line yourself.' : '';
          if (playing === S) try { B.updateLoop({ players: buildPlayers() }); } catch (e) {}
        },
      });
      return cb;
    })() : null;
    const keepBtn = b.keep ? (() => {
      const pinTitle = (typeof b.keep === 'object' && b.keep.title) || `${(reading && reading.title) || 'Study'} · ${name}`;
      const baseLabel = (typeof b.keep === 'object' && b.keep.label) || 'Pin to Home';
      const setBtnKept = (elBtn, kept) => {
        if (!elBtn) return;
        const t = elBtn.querySelector('.iv-btn-t');
        if (t) t.textContent = kept ? 'Pinned to Home' : baseLabel;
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
            try { api() && api().receipt && api().receipt({ text: 'Pinned to Home', detail: `${pinTitle}${vLabel}` }); } catch (e) {}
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
        keepBtn,
      ],
    });
    paint();
    return fig;
  }

  // Chord changes reference and optional steady pulse (ADR-095: no quizzes, no scoring, no retired assignment runner).
  // Shows optimized grips, what finger anchors or slides between changes, and lets players practice at their own tempo.
  function changes(b, reading) {
    const toks = list(b.set || b.chords);
    const syms = toks.map((t) => tok(t).sym);
    if (!syms.length) return null;
    const k = `tool-cg-${(reading && reading.id) || 'r'}-${(b.id || syms.join('-'))}`.replace(/[^\w-]/g, '');
    const look = { under: b.under || null, optimize: true, loop: syms.length >= 2 };
    const title = b.title || (syms.length === 1 ? `${pretty(syms[0])} grip` : `${syms.map(pretty).join(' \u2192 ')} changes`);
    const prepOnly = b.mode === 'prep';
    const lead = b.lead || (prepOnly
      ? 'Find the finger that stays or slides one fret between each pair before you put the changes on the clock.'
      : 'Press a chart to hear it, or start the steady pulse to move between the shapes at your own pace.');
    const strip = chordStrip(toks, k, look);
    const staysEl = el('p', { class: 'iv-note iv-tool-stays' });
    const renderStays = () => {
      const CH = window.IntervalChords, C = window.FWChart;
      const parsed = toks.map(tok);
      if (!CH || !CH.optimizeFingering || !C || !C.voice || parsed.length < 2) {
        staysEl.hidden = true;
        return;
      }
      let optList = null;
      try {
        const vs = parsed.map((p) => (p.grip ? gripVoice(p.sym, p.grip, p.fingers) : C.voice(p.sym, p.at != null ? { near: [p.at, p.at + 3] } : null)));
        // A lesson that writes its own fingering is describing those fingers: the charts draw them, so the line below must too.
        const written = parsed.every((p) => p.grip && p.fingers) && CH.transitionCost;
        if (vs.every(Boolean)) optList = written
          ? vs.map((v, i) => {
            const a = vs[(i - 1 + vs.length) % vs.length], tr = CH.transitionCost(a.frets, a.fingers, v.frets, v.fingers);
            return Object.assign({}, v, { opt: { anchorsPrev: tr.anchors.flatMap((x) => x.strings), slidesPrev: tr.slides.flatMap((x) => x.strings) } });
          })
          : CH.optimizeFingering(vs, { loop: parsed.length >= 2 });
      } catch (e) { optList = null; }
      if (!optList || optList.length < 2) {
        staysEl.hidden = true;
        return;
      }
      const pairCount = parsed.length === 2 ? 1 : parsed.length;
      const notes = [];
      for (let i = 0; i < pairCount; i++) {
        const j = (i + 1) % parsed.length;
        const vA = optList[i], vB = optList[j];
        const aName = pretty(parsed[i].sym), bName = pretty(parsed[j].sym);
        const anch = [...new Set((vB.opt?.anchorsPrev || []).map((s) => vB.fingers?.[s]).filter((f) => f > 0))].sort((x, y) => x - y);
        const slRows = (vB.opt?.slidesPrev || []).map((s) => {
          const f = vB.fingers?.[s];
          const df = vA?.frets?.[s] != null && vB?.frets?.[s] != null ? Math.abs(vB.frets[s] - vA.frets[s]) : null;
          return f > 0 ? { f, df } : null;
        }).filter(Boolean);
        const slF = [...new Set(slRows.map((x) => x.f))].sort((x, y) => x - y);
        const bits = [];
        if (anch.length) bits.push(`finger${anch.length > 1 ? 's' : ''} ${anch.join(' & ')} stay${anch.length > 1 ? '' : 's'}`);
        if (slF.length) {
          const oneFret = slRows.every((x) => x.df === 1);
          bits.push(`finger${slF.length > 1 ? 's' : ''} ${slF.join(' & ')} slide${slF.length > 1 ? '' : 's'}${oneFret ? ' 1 fret' : ''}`);
        }
        notes.push(`${aName} \u2192 ${bName}: ${bits.length ? bits.join(', ') : 'no finger stays, so lift and land together'}`);
      }
      staysEl.hidden = false;
      staysEl.textContent = `What stays: ${notes.join(' \u00b7 ')}.`;
    };
    renderStays();
    loadChords().then(() => staysEl.isConnected !== false && renderStays());
    try { api() && api().context.subscribe(() => staysEl.isConnected && renderStays()); } catch (e) {}

    const wantsPulse = !prepOnly && (b.every || b.tempo) && syms.length >= 2;
    if (!wantsPulse) {
      return card(b, title, {
        lead,
        body: el('div', { class: 'iv-tool-changes' }, instLine(b, reading, 'the Chord book'), strip, staysEl),
        carry: [b.jam ? btn({ k: `${k}-jam`, label: 'Play them in Jam', icon: 'jam', kind: 'is-quiet is-small', href: b.jam }) : null],
      });
    }

    let tempo = Math.max(40, Math.min(220, Math.round(+b.tempo || 72)));
    let every = Math.max(1, Math.min(16, Math.round(+b.every || 4)));
    const bpmOut = el('output', { class: 'iv-tool-bpm', 'aria-live': 'polite' }, String(tempo));
    const everyOut = el('output', { class: 'iv-tool-bpm', 'aria-live': 'polite' }, String(every));
    const status = el('p', { class: 'iv-tool-status', role: 'status' }, '');
    const go = el('span', { class: 'iv-tool-go' });
    const cards = () => [...strip.querySelectorAll('.iv-tool-chord')];
    const S = { timer: 0, on: false, cur: -1, beat: -1, count: 0, next: 0, started: 0 };

    const markPulse = (nowIdx, nextIdx) => {
      cards().forEach((c, idx) => {
        c.classList.toggle('is-now', idx === nowIdx);
        c.classList.toggle('is-next', idx === nextIdx);
      });
    };
    const paint = () => {
      go.replaceChildren(btn({ k: `${k}-start`, label: S.on ? 'Stop' : 'Start', icon: S.on ? 'stop' : 'play', kind: 'is-ink is-small', onClick: () => (S.on ? stopIt() : start()) }));
      fig.classList.toggle('is-playing', S.on);
    };
    function stopIt() {
      clearTimeout(S.timer);
      const was = S.on;
      S.on = false; S.cur = -1; S.beat = -1; S.count = 0;
      if (playing === S) playing = null;
      markPulse(-1, -1);
      status.textContent = '';
      if (was) try { api() && api().audio.stopAll(); } catch (e) {}
      paint();
    }
    S.stop = stopIt;
    const stepBeat = () => {
      if (!S.on) return;
      if (!fig.isConnected || document.hidden) { stopIt(); return; }
      // Keep beat one while the shared audio engine wakes on a cold start.
      const band = window.IntervalBand;
      const ctx = band?.clock.ctx;
      if (band && (!band.primeVoice() || ctx?.state !== 'running') && performance.now() - S.started < 2000) {
        S.timer = setTimeout(stepBeat, 25);
        return;
      }
      const counting = S.count < every;
      const accent = counting ? S.count === 0 : S.cur < 0 || S.beat + 1 >= every;
      // Use the audio clock as the reference so timer jitter cannot accumulate.
      const now = ctx?.state === 'running' ? ctx.currentTime : performance.now() / 1000;
      const at = Math.max(now + .03, S.next);
      band?.drumAt(accent ? 'accent' : 'click', at);
      S.next = at + 60 / tempo;
      S.timer = setTimeout(stepBeat, (S.next - now - .05) * 1000);
      if (counting) {
        S.count++;
        status.textContent = `Count-in: ${S.count}`;
        try { api() && api().audio.update?.({ beat: S.count - 1, beats: every, label: 'Count-in', tempo }); } catch (e) {}
        return;
      }
      S.beat++;
      if (S.beat >= every || S.cur < 0) {
        S.beat = 0;
        S.cur = (S.cur + 1) % syms.length;
      }
      const nextIdx = S.beat === every - 1 ? (S.cur + 1) % syms.length : -1;
      markPulse(S.cur, nextIdx);
      status.textContent = `${pretty(syms[S.cur])} \u00b7 beat ${S.beat + 1} of ${every}`;
      try { api() && api().audio.update?.({ beat: S.beat, beats: every, label: pretty(syms[S.cur]), tempo }); } catch (e) {}
    };
    const start = () => {
      if (playing && playing !== S) playing.stop();
      try { api() && api().audio.stopAll(); } catch (e) {}
      playing = S;
      S.on = true; S.cur = -1; S.beat = -1; S.count = 0;
      try {
        api() && api().audio.adopt?.({ owner: `Library \u00b7 ${(reading && reading.title) || 'Library'}`, label: title, beats: every, beat: -1, tempo, place: 'library', href: location.hash }, stopIt);
      } catch (e) {}
      paint();
      window.IntervalBand?.unlock();
      S.next = 0;
      S.started = performance.now();
      stepBeat();
    };
    const setTempo = (d) => {
      tempo = Math.max(40, Math.min(220, tempo + d));
      bpmOut.textContent = String(tempo);
      if (S.on) {
        clearTimeout(S.timer);
        S.next = 0;
        S.timer = setTimeout(stepBeat, 60000 / tempo);
        try { api()?.audio.update?.({ tempo }); } catch (e) {}
      }
    };
    const setEvery = (d) => {
      every = Math.max(1, Math.min(16, every + d));
      everyOut.textContent = String(every);
      if (S.on && S.beat >= every) S.beat = every - 1;
    };
    const tempoRow = el('div', { class: 'iv-tool-tempo', role: 'group', 'aria-label': 'Tempo' },
      el('span', { class: 'iv-tool-tempo-l' }, 'Tempo'),
      btn({ k: `${k}-tempo-prev`, title: 'Slower', icon: 'minus', kind: 'is-small', onClick: () => setTempo(-4) }),
      bpmOut, el('span', { class: 'iv-tool-tempo-u' }, 'bpm'),
      btn({ k: `${k}-tempo-next`, title: 'Faster', icon: 'plus', kind: 'is-small', onClick: () => setTempo(4) }));
    const everyRow = el('div', { class: 'iv-tool-every', role: 'group', 'aria-label': 'Beats per chord' },
      el('span', { class: 'iv-tool-tempo-l' }, 'Every'),
      btn({ k: `${k}-every-prev`, title: 'Fewer beats', icon: 'minus', kind: 'is-small', onClick: () => setEvery(-1) }),
      everyOut, el('span', { class: 'iv-tool-tempo-u' }, 'beats'),
      btn({ k: `${k}-every-next`, title: 'More beats', icon: 'plus', kind: 'is-small', onClick: () => setEvery(1) }));
    const fig = card(b, title, {
      lead,
      actions: [go],
      body: el('div', { class: 'iv-tool-changes' }, instLine(b, reading, 'the Chord book'), strip, staysEl, el('div', { class: 'iv-tool-under' }, tempoRow, everyRow, status)),
      carry: [b.jam ? btn({ k: `${k}-jam`, label: 'Play them in Jam', icon: 'jam', kind: 'is-quiet is-small', href: b.jam }) : null],
    });
    paint();
    return fig;
  }

  // ---------------------------------------------------------------- circle: the real Circle of Fifths (circle.js) embedded inline in Library E07 (zero duplication)
  function circle(b, reading) {
    const host = el('div', { class: 'iv-tool-circle', role: 'group', 'aria-label': b.title || 'Circle of Fifths' },
      el('p', { class: 'iv-note iv-tool-wait' }, 'Opening the Circle of Fifths…'));
    const explanation = b.predict ? el('p', { class: 'iv-tool-lead', html: b.predict }) : null;
    const k = `tool-cf-${(reading && reading.id) || 'r'}-${b.scene || b.id || '0'}`.replace(/[^\w-]/g, '');
    const fig = card(b, b.title || 'Circle of Fifths', {
      lead: b.lead || b.prompt || null,
      body: el('div', null, explanation, host),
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
          if (ytDesktop()) entry.iframe.contentWindow.postMessage({ interval: 'recording', do: 'pause' }, new URL(entry.iframe.src).origin);
          else entry.iframe.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', '*');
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
  // YouTube refuses the desktop app's numeric address, so recording.html hosts the player on localhost.
  // The count makes each jump a new page: a change after # alone would not reload it.
  let ytVisit = 0;
  const ytDesktop = () => location.protocol === 'http:' && location.hostname === '127.0.0.1' && !!location.port;
  function ytEmbedUrl(vid, sec, autoplay) {
    if (ytDesktop()) {
      const url = new URL('recording.html?visit=' + ++ytVisit, location.href);
      url.hostname = 'localhost';
      url.hash = new URLSearchParams({ video: vid, start: String(Math.floor(sec) || 0), control: '1', autoplay: autoplay ? '1' : '0' });
      return url.href;
    }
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
      (cps[0] && cps[0].note) || b.caption || 'Play the official YouTube recording or jump to a timestamp below.');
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
    const cpBox = cps.length ? el('div', { class: 'iv-yt-cps', role: 'group', 'aria-label': 'Recording timestamps' }) : null;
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
  function checkpoint(b) {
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
            const ok = window.ivSeekLessonVideo(sec, vid, b.listen || b.lead || null);
            if (!ok && vid) window.open(`https://www.youtube.com/watch?v=${encodeURIComponent(vid)}&t=${Math.floor(sec)}s`, '_blank', 'noopener');
          },
        })),
    });
  }

  // ---------------------------------------------------------------- scene: portable Musical Scene card (P4 pilot)
  function sceneCard(b, reading) {
    const SC = window.IntervalScene;
    const key = ascii(b.key || 'C');
    const scale = b.scale || b.mode || 'major';
    const bars = list(b.bars || []);
    const targets = list(b.targets || []);
    const tempo = Number(b.tempo) || 88;
    const region = b.region || null;
    const scene = { key, scale, bars, tempo, region, targets, name: b.name || (reading && reading.title) || 'Study loop' };
    const PC_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const notePc = (tok) => {
      const m = /^([A-G])(#|b|♯|♭)?$/.exec(String(tok || '').trim());
      if (!m) return null;
      const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]];
      const acc = m[2] === '#' || m[2] === '♯' ? 1 : m[2] === 'b' || m[2] === '♭' ? -1 : 0;
      return (base + acc + 12) % 12;
    };
    const barBox = el('div', { class: 'iv-sc-bars', role: 'list', 'aria-label': 'Progression bars' });
    const status = el('p', { class: 'iv-tool-status', 'aria-live': 'polite' }, '');
    const tInfo = el('p', { class: 'iv-sc-targets' }, '');
    const tonic = (() => { try { return H().parseNote ? H().parseNote(key).sp : key; } catch { return key; } })();
    const displayNames = (() => {
      try {
        const B = window.IntervalBand;
        if (B && B.changeNames && bars.length) {
          const out = B.changeNames(bars, tonic, scale);
          if (Array.isArray(out) && out.length === bars.length) return out.map((x, i) => x || bars[i]);
        }
      } catch {}
      return bars.slice();
    })();
    const triadMidis = (sym) => {
      try {
        const v = window.FWChart && window.FWChart.voice && window.FWChart.voice(ascii(sym));
        if (v && Array.isArray(v.midis)) {
          const ms = v.midis.filter((m) => typeof m === 'number').sort((a, z) => a - z);
          if (ms.length >= 2) return ms;
        }
      } catch {}
      const m = /^([A-G][#b♯♭]?)(.*)/.exec(String(sym || '').trim());
      if (!m) return [];
      const rpc = notePc(m[1]);
      if (rpc === null) return [];
      const q = m[2] || '';
      const ivs = /^m(?!aj)/i.test(q) ? [0, 3, 7] : /dim|°/i.test(q) ? [0, 3, 6] : /aug|\+/i.test(q) ? [0, 4, 8] : /sus4/i.test(q) ? [0, 5, 7] : /sus2/i.test(q) ? [0, 2, 7] : [0, 4, 7];
      const base = 48 + rpc;
      return ivs.map((d) => base + d);
    };
    const playBar = (sym, tg) => {
      const A = api();
      if (!A || !A.audio) return;
      const chordMs = triadMidis(sym);
      chordMs.forEach((m, idx) => setTimeout(() => { try { A.audio.audition(m); } catch {} }, idx * 26));
      const tpc = tg ? notePc(tg) : notePc(key);
      if (tpc !== null) {
        const top = chordMs.length ? chordMs[chordMs.length - 1] : 60;
        let tMidi = 60 + tpc;
        while (tMidi <= top && tMidi < 72) tMidi += 12;
        if (tMidi > 84) tMidi -= 12;
        setTimeout(() => { try { A.audio.audition(tMidi); } catch {} }, 140);
      }
    };
    let playing = false, timer = null;
    const stopLoop = (clearMsg = false) => {
      if (timer) { clearInterval(timer); timer = null; }
      playing = false;
      const lbl = hearBtn.querySelector('.iv-btn-t');
      if (lbl) lbl.textContent = 'Hear loop';
      barBox.querySelectorAll('.is-now').forEach((n) => n.classList.remove('is-now'));
      if (clearMsg) status.textContent = '';
    };
    const paint = () => {
      const I = inst();
      const tunName = I ? `${I.instrument.short || I.instrument.name}${I.tuning && I.tuning.name && !/^standard$/i.test(I.tuning.id) ? ' · ' + I.tuning.name : ''}` : 'current instrument';
      barBox.replaceChildren(...bars.map((raw, i) => {
        const sym = displayNames[i] || raw;
        const tg = targets[i % targets.length];
        const showNum = raw && raw !== sym;
        return el('button', {
          type: 'button',
          class: 'iv-sc-bar',
          role: 'listitem',
          'data-bi': i,
          'aria-label': `Play bar ${i + 1}: ${pretty(sym)}${showNum ? ` (${numText(raw)})` : ''}${tg ? `, target ${pretty(tg)}` : ''}`,
          onclick: () => {
            barBox.querySelectorAll('.is-now').forEach((n) => n.classList.remove('is-now'));
            barBox.querySelector(`[data-bi="${i}"]`)?.classList.add('is-now');
            playBar(sym, tg);
            status.textContent = `Bar ${i + 1}: ${pretty(sym)}${tg ? ` · sing ${pretty(tg)}` : ''}`;
          },
        },
          el('b', null, pretty(sym)),
          showNum ? el('span', { class: 'iv-tool-num' }, numText(raw)) : null,
          tg ? el('small', null, `target: ${pretty(tg)}`) : null);
      }));
      if (targets.length && I) {
        const starts = I.starts || I.midi.map(() => 0);
        const pcs = [...new Set(targets.map(notePc).filter((x) => x !== null))];
        const locs = pcs.map((pc) => {
          const hits = [];
          for (let s = 0; s < I.strings; s++) {
            const st = starts[s] || 0;
            for (let f = st; f <= Math.min(I.frets || 15, st + 5); f++) {
              const m = (I.open ? I.open[s] - st : I.midi[s]) + f;
              if (((m % 12) + 12) % 12 === pc) hits.push(`str ${I.strings - s} fr ${f}`);
            }
          }
          return `${pretty(PC_SHARP[pc])}: ${hits.slice(0, 2).join(' or ') || 'higher up the neck'}`;
        });
        tInfo.textContent = `On ${tunName}: ${locs.join(' · ')}`;
      } else {
        tInfo.textContent = '';
      }
    };
    const hearBtn = btn({
      k: `sc-hear-${b.id || key}`,
      label: 'Hear loop',
      icon: 'play',
      kind: 'is-small is-primary',
      onClick: () => {
        if (playing) return stopLoop(true);
        const A = api();
        if (!A || !A.audio) return;
        let step = 0;
        const ms = Math.max(520, Math.round(60000 / tempo * 2));
        const tick = () => {
          if (!barBox.isConnected) return stopLoop(false);
          const i = step % Math.max(1, bars.length);
          const sym = displayNames[i] || bars[i] || key;
          barBox.querySelectorAll('.iv-sc-bar').forEach((n, idx) => n.classList.toggle('is-now', idx === i));
          const tg = targets[i % targets.length];
          playBar(sym, tg);
          status.textContent = `Bar ${i + 1}: ${pretty(sym)}${tg ? ` · sing ${pretty(tg)}` : ''}`;
          step++;
          if (step >= bars.length * 2) stopLoop(false);
        };
        playing = true;
        const lbl = hearBtn.querySelector('.iv-btn-t');
        if (lbl) lbl.textContent = 'Stop';
        tick();
        timer = setInterval(tick, ms);
      },
    });
    paint();
    try { api() && api().context.subscribe(() => barBox.isConnected !== false && paint()); } catch {}
    const carry = [
      SC ? btn({ k: `sc-jam-${b.id || key}`, label: 'Play with band in Jam', icon: 'jam', kind: 'is-small is-ink', href: SC.href('jam', { ...scene, hint: { from: 'library' } }) }) : null,
      SC ? btn({ k: `sc-fb-${b.id || key}`, label: 'Open on Fretboard', icon: 'fretboard', kind: 'is-small is-quiet', href: SC.href('fretboard/shapes', { key, scale, region, targets, hint: { from: 'library' } }) }) : null,
      (SC && b.sliderule) ? btn({ k: `sc-sr-${b.id || key}`, label: 'Compare on the Mode ruler', icon: 'mode-rule', kind: 'is-small is-quiet', href: SC.href('fretboard/modes', { key, scale, hint: { view: 'parallel', from: 'library' } }) }) : null,
    ].filter(Boolean);
    return card(b, b.title || b.name || `${pretty(key)} ${scale}`, {
      lead: b.lead || null,
      actions: [hearBtn],
      body: el('div', { class: 'iv-sc-wrap' }, barBox, tInfo, status),
      carry,
    });
  }

  // ---------------------------------------------------------------- whatchord: reverse "What Chord Is This?" card (P4 pilot)
  function whatChordCard(b, reading) {
    const SC = window.IntervalScene;
    const presetNames = list(b.presets || 'G G/B C6 Am7');
    const MAX_F = 5;
    let selected = []; // array of fret (number|null) indexed by physical string s (0..n-1)
    const grid = el('div', { class: 'iv-wc-grid', role: 'group', 'aria-label': 'Click frets to identify a chord' });
    const out = el('div', { class: 'iv-wc-out', 'aria-live': 'polite' });
    const status = el('p', { class: 'iv-tool-status' }, '');
    const NOTE_NAMES = ['C', 'C♯', 'D', 'E♭', 'E', 'F', 'F♯', 'G', 'A♭', 'A', 'B♭', 'B'];
    const loadPreset = (sym) => {
      const CH = window.IntervalChords;
      const I = inst();
      if (!I || !CH) return;
      selected = new Array(I.strings).fill(null);
      try {
        const parsed = CH.parse(ascii(sym));
        const vs = parsed && CH.voicings(parsed, I);
        const grip = vs && (vs.primary || (vs.fams?.[0]?.rows?.[0]?.grips?.[0]));
        if (grip && Array.isArray(grip.frets)) {
          selected = grip.frets.slice();
        }
      } catch {}
      paint();
    };
    const midisNow = () => {
      const I = inst();
      if (!I) return [];
      const starts = I.starts || I.midi.map(() => 0);
      return selected.map((f, s) => {
        if (f === null) return null;
        if (f === 0) return I.open ? I.open[s] : I.midi[s] + starts[s];
        if (f < starts[s]) return null;
        return I.midi[s] + f;
      }).filter((m) => typeof m === 'number');
    };
    const paint = () => {
      const I = inst();
      if (!I) return;
      const starts = I.starts || I.midi.map(() => 0);
      const midis = midisNow();
      const bassMidi = midis.length ? Math.min(...midis) : null;
      const bassStr = bassMidi !== null ? selected.findIndex((f, s) => {
        if (f === null) return false;
        const m = f === 0 ? (I.open ? I.open[s] : I.midi[s] + starts[s]) : I.midi[s] + f;
        return m === bassMidi;
      }) : -1;
      const rows = [];
      for (let s = I.strings - 1; s >= 0; s--) {
        const openM = I.open ? I.open[s] : I.midi[s] + starts[s];
        const sLabel = NOTE_NAMES[((openM % 12) + 12) % 12];
        const cells = [];
        for (let f = 0; f <= MAX_F; f++) {
          const disabled = f > 0 && f < (starts[s] || 0);
          const on = selected[s] === f;
          const isBass = on && s === bassStr;
          const m = f === 0 ? openM : I.midi[s] + f;
          const lbl = disabled ? '—' : on ? NOTE_NAMES[((m % 12) + 12) % 12] : String(f);
          cells.push(el('button', {
            type: 'button',
            class: `iv-wc-cell${on ? ' is-on' : ''}${isBass ? ' is-bass' : ''}${disabled ? ' is-na' : ''}`,
            disabled: disabled || null,
            'aria-pressed': String(on),
            'aria-label': `String ${I.strings - s} ${sLabel}, ${f === 0 ? 'open' : 'fret ' + f}${on ? ' (selected)' : ''}`,
            onclick: () => {
              selected[s] = selected[s] === f ? null : f;
              if (selected[s] !== null) { try { api()?.audio?.audition(m); } catch {} }
              paint();
            },
          }, lbl));
        }
        rows.push(el('div', { class: 'iv-wc-row' }, el('span', { class: 'iv-wc-s' }, sLabel), ...cells));
      }
      grid.replaceChildren(...rows);
      if (midis.length < 2) {
        status.textContent = 'Pick at least two strings to name the chord.';
        out.replaceChildren();
        return;
      }
      const bassName = NOTE_NAMES[((bassMidi % 12) + 12) % 12];
      status.textContent = `Lowest sounding note: ${bassName} (string ${I.strings - bassStr})${I.tuning?.reentrant ? '. This tuning is re-entrant, so the lowest note can sit on an inner string.' : ''}`;
      const CH = window.IntervalChords;
      const hits = CH && CH.identifyChords ? CH.identifyChords(midis, { limit: 5 }) : [];
      if (!hits.length) {
        out.replaceChildren(el('p', { class: 'iv-note' }, 'No chord name fits those notes yet. Add a third or a fifth.'));
        return;
      }
      out.replaceChildren(...hits.map((h, i) => el('div', { class: `iv-wc-hit${i === 0 ? ' is-top' : ''}` },
        el('b', null, h.symbol),
        el('small', null, `${h.name} · ${h.inversion}${h.omitted5 ? ' (no 5th)' : ''} · ${h.intervals.join('–')}`),
        el('a', { class: 'iv-btn is-quiet is-small', href: h.href }, 'Chord book'))));
    };
    const presetRow = el('div', { class: 'iv-wc-presets' }, presetNames.map((sym) =>
      btn({ k: `wc-pre-${sym.replace(/[^\w]/g, '')}`, label: pretty(sym), kind: 'is-small is-quiet', onClick: () => loadPreset(sym) })));
    const hearBtn = btn({
      k: `wc-hear-${b.id || 'chord'}`,
      label: 'Hear chord',
      icon: 'play',
      kind: 'is-small is-primary',
      onClick: () => {
        const A = api(), ms = midisNow().sort((a, z) => a - z);
        if (!A || !A.audio || !ms.length) return;
        ms.forEach((m, i) => setTimeout(() => { try { A.audio.audition(m); } catch {} }, i * 42));
      },
    });
    const init = () => {
      const first = b.chord || presetNames[0] || 'G/B';
      if (window.IntervalChords) loadPreset(first);
      else loadChords().then(() => grid.isConnected !== false && loadPreset(first));
    };
    init();
    try { api() && api().context.subscribe(() => grid.isConnected !== false && paint()); } catch {}
    const carry = [
      SC ? btn({ k: `wc-jam-${b.id || 'chord'}`, label: 'Open in Jam', icon: 'jam', kind: 'is-small is-quiet', href: SC.href('jam', { key: ascii(b.key || 'C'), scale: b.scale || 'major', bars: ['I', 'V/7', 'vi', 'IV'], hint: { from: 'library' } }) }) : null,
    ].filter(Boolean);
    return card(b, b.title || 'Tap frets to name any chord', {
      lead: b.lead || 'Tap any fret below. The red mark is always the lowest sounding pitch, even on a re-entrant ukulele or banjo.',
      actions: [hearBtn],
      body: el('div', { class: 'iv-wc-wrap' }, presetRow, grid, status, out),
      carry,
    });
  }

  // ---------------------------------------------------------------- routine: preset practice & review block (session-only checkmarks per ADR-106 / ADR-111)
  const RT_FIFTHS = ['C', 'G', 'D', 'A', 'E', 'B', 'F#', 'Db', 'Ab', 'Eb', 'Bb', 'F'];
  const RT_LABELS = { 'F#': 'F♯', Db: 'D♭', Ab: 'A♭', Eb: 'E♭', Bb: 'B♭' };
  const RT_STRINGS = ['Strings 1–2–3 (top set)', 'Strings 2–3–4 (middle set)', 'Strings 3–4–5 (warm set)', 'Strings 1–2 only (horizontal)', 'Single string end-to-end'];
  const RT_RHYTHMS = ['Start every phrase on beat 2', 'Quarter notes + 2 beats of rest', 'Backbeat accents (2 & 4)', 'Call-and-answer: 2 bars play, 2 bars silent', 'Anticipate bar 1 on the "and" of 4'];
  const RT_FALLBACK = {
    'interleaved-20': {
      id: 'interleaved-20', title: '20-Min Interleaved Daily Core', minutes: 20,
      source: 'Make It Stick interleaving · JustinGuitar modular blocks',
      why: 'Switch tasks every four to six minutes instead of grinding one scale for half an hour. Mixed recall feels harder today and is still there tomorrow.',
      steps: [
        { min: 4, title: 'Every copy of one note', tool: 'Fretboard · Neck', cue: 'In Show, choose Find matching notes and tap one note. Look away, play every copy, then look back.', href: '#/fretboard/shapes' },
        { min: 5, title: 'Triads in one position', tool: 'Fretboard · Voice leading', cue: 'Pick From and To. Say how many fingers move before you read the line under the neck.', href: '#/fretboard/chords?cv=voices' },
        { min: 5, title: 'Backbeat pocket', tool: 'Pulse', cue: 'Tap Backbeat (2 & 4). The click is the snare, and beat 1 is yours to place.', href: '#/pulse?bpm=72&meter=4/4' },
        { min: 6, title: 'Land the note that moves', tool: 'Fretboard · Common tones', cue: 'Choose the next chord. Hold what stays and play only the note that moves, right on the change.', href: '#/fretboard/common' },
      ],
    },
    'fretscience-4drills': {
      id: 'fretscience-4drills', title: 'Fret Science 4-Drill Neck Internalization', minutes: 16,
      source: 'Keith Martin · 4 core memorization & geometry drills',
      why: 'Four short passes anchor the neck on roots, triads, single strings and octaves, so no box has to be memorized whole.',
      steps: [
        { min: 4, title: 'Drill 1 · Roots and their shapes', tool: 'Fretboard · Neck', cue: 'Set Show to Roots. At each one, name the Stack or Rectangle that hangs from it, then play it.', href: '#/fretboard/shapes?layer=root' },
        { min: 4, title: 'Drill 2 · Triads in one position', tool: 'Fretboard · Voice leading', cue: 'Stay inside five frets. Predict which note holds still, then tap What stays to check.', href: '#/fretboard/chords?cv=voices' },
        { min: 4, title: 'Drill 3 · One string, end to end', tool: 'Fretboard · Neck', cue: 'Tap One string and play the scale along it, calling each whole step and half step as you cross it.', href: '#/fretboard/shapes' },
        { min: 4, title: 'Drill 4 · Octave jumps', tool: 'Fretboard · Neck', cue: 'Turn on Octaves in Show. Jump from a root to its octave without looking, then look.', href: '#/fretboard/shapes?layer=root' },
      ],
    },
    'cappelletto-12day': {
      id: 'cappelletto-12day', title: '12-Day Cycle-of-Fifths Spiral Routine', minutes: 15,
      source: 'Robb Cappelletto spiral method · Fret Science',
      why: 'Advance one key clockwise around the circle of fifths each day. Twelve days covers every key without getting stuck in A minor forever.',
      cycleKeys: RT_FIFTHS,
      steps: [
        { min: 3, title: 'Anchor today’s key', tool: 'Fretboard · Circle of Fifths', cue: 'On the Circle, find its relative minor and the IV and V either side before you touch a scale.', href: '#/fretboard/keys?key={KEY}' },
        { min: 4, title: 'Map Rectangle, Stack and seam', tool: 'Fretboard · Boxes', cue: 'Trace the home box and its neighbour across the G–B seam.', href: '#/fretboard/boxes?key={KEY}' },
        { min: 4, title: 'Rebuild the shape from its roots', tool: 'Fretboard · Neck', cue: 'Look once, set Show to Roots, and play the whole box around them. Switch back to Scale to check.', href: '#/fretboard/shapes?key={KEY}' },
        { min: 4, title: 'Outline the chords inside it', tool: 'Fretboard · Chord tones', cue: 'Tap I, IV and V in turn and play each chord’s three notes without leaving the box.', href: '#/fretboard/chords?cv=tones&key={KEY}' },
      ],
    },
    'aug-ear-modes': {
      id: 'aug-ear-modes', title: 'AUG Modes & Functional Ear Lab', minutes: 15,
      source: 'Scotty West 4 Ways & 7-Step Ear Ladder · Max Benbassat Tonal Gravity',
      why: 'Think, hear, and speak every mode over one fixed home note instead of counting relative starting frets. One flipped note flips the whole mood!',
      steps: [
        { min: 4, title: 'Find home: 1, 5, 8', tool: 'Fretboard · Mode ruler', cue: 'Hear the mode once, stop, and play 1, 5 and 8 on one string before you look at the neck.', href: '#/fretboard/modes' },
        { min: 4, title: 'One note brighter, one darker', tool: 'Fretboard · Mode ruler', cue: 'Stay on Same root. Step one row darker, name the note that moved, and play it against 1.', href: '#/fretboard/modes' },
        { min: 3, title: 'Major or minor, by the third', tool: 'Compare chords', cue: 'Eyes shut, press Hear change. Say which note fell before you read the row that names it.', href: '#/practice/compare?root=C&from=maj&to=min' },
        { min: 4, title: 'Say it on the neck', tool: 'Fretboard · Neck', cue: 'Labels on Degrees. Find the mode’s colour note in three places, and play 1 after each.', href: '#/fretboard/shapes' },
      ],
    },
    'triad-changes-15': {
      id: 'triad-changes-15', title: '15-Min Triad Voice Leading & Changes', minutes: 15,
      source: 'Fret Science 5-fret triads · Pickup Music',
      why: 'Move between chords by one or two frets on three adjacent strings, then keep the changes going with the neck out of sight.',
      steps: [
        { min: 4, title: 'Seven chords, one position', tool: 'Fretboard · Voice leading', cue: 'It opens on G·B·E, from I to ii. Walk From and To through the key. Before each change, say how many notes move.', href: '#/fretboard/chords?cv=voices&set=GBE&pair=1-2' },
        { min: 4, title: 'Four chords on a click', tool: 'Pulse', cue: 'Four beats a chord at 60. Change on beat 1 and never lift a finger that stays.', href: '#/pulse?bpm=60&meter=4/4' },
        { min: 3, title: 'Major to minor, one finger', tool: 'Compare chords', cue: 'Press Hear change, then find the 3rd in your three-string shape and lower it one fret.', href: '#/practice/compare?root=A&from=maj&to=min' },
        { min: 4, title: 'Neck out of sight', tool: 'Fretboard · Chord tones', cue: 'Labels open on Blank (Recall). Play each chord of your loop, then tap its frets to check.', href: '#/fretboard/chords?cv=tones&labels=blank' },
      ],
    },
    'spaced-review-15': {
      id: 'spaced-review-15', title: '15-Min Spaced Retrieval & Scaffolding Fade', minutes: 15,
      source: 'Spaced retrieval · Kahneman System 2 → System 1',
      why: 'Trade visual crutches for real recall. Every pass with the picture hidden moves a concept from slow rule-lookup toward playing by ear.',
      steps: [
        { min: 4, title: 'Oldest lesson first', tool: 'Library', cue: 'Open the lesson you finished longest ago and play its transfer check cold, before you reread a word.', href: '#/library' },
        { min: 4, title: 'Chords from memory', tool: 'Fretboard · Chord tones', cue: 'Labels open on Blank (Recall). Play I, IV, V and vi on three strings, tapping to check each.', href: '#/fretboard/chords?cv=tones&labels=blank' },
        { min: 3, title: 'Shape from its roots', tool: 'Fretboard · Neck', cue: 'Set Show to Roots and play the whole box around them. Switch back to Scale to check.', href: '#/fretboard/shapes?layer=root' },
        { min: 4, title: 'Ear only', tool: 'Compare chords', cue: 'Eyes shut, press Hear change and say what moved. Change the root and go again.', href: '#/practice/compare' },
      ],
    },
  };
  const RT_KEY = 'iv-routines-session';
  function rtLoad() {
    try {
      const raw = sessionStorage.getItem(RT_KEY);
      const s = JSON.parse(raw || '{}') || {};
      return { done: s.done || {}, cycleIdx: Number.isInteger(s.cycleIdx) ? s.cycleIdx : 0, varIdx: Number.isInteger(s.varIdx) ? s.varIdx : 0 };
    } catch (e) { return { done: {}, cycleIdx: 0, varIdx: 0 }; }
  }
  function rtSave(s) {
    try {
      sessionStorage.setItem(RT_KEY, JSON.stringify({ done: s.done || {}, cycleIdx: s.cycleIdx || 0, varIdx: s.varIdx || 0 }));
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
        el('span', null, `${rt.minutes} min · ${doneArr.length}/${rt.steps.length} checked this session · ${rt.source}`),
        rt.cycleKeys ? el('span', null,
          btn({ k: `rt-cprev-${rt.id}`, title: 'Previous key', icon: 'prev', kind: 'is-small is-quiet', onClick: () => { st.cycleIdx = (st.cycleIdx + 11) % 12; rtSave(st); paint(); } }),
          ` Key ${(st.cycleIdx % 12) + 1}/12 · ${cl} `,
          btn({ k: `rt-cnext-${rt.id}`, title: 'Next key', icon: 'next', kind: 'is-small is-quiet', onClick: () => { st.cycleIdx = (st.cycleIdx + 1) % 12; rtSave(st); paint(); } })) : null);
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
            }, isDone ? ico('check') : ''),
            el('div', { class: 'iv-tool-rt-body' },
              el('strong', null, `${s.min} min · ${s.title}`),
              el('span', null, `${s.tool} — ${s.cue}`)),
            btn({ k: `rt-open-${rt.id}-${idx}`, label: 'Open →', kind: 'is-small is-quiet', href }));
        }));
      const bar = el('div', { class: 'iv-tool-rt-bar' },
        el('span', null, comboStr),
        btn({ k: `rt-shuf-${rt.id}`, label: 'Shuffle constraint', icon: 'shuffle', kind: 'is-small', onClick: () => { st.varIdx = (st.varIdx + 1) % 60; rtSave(st); paint(); } }));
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
          btn({ k: `sr-open-${b.id || 'm'}`, label: 'Open the Mode ruler →', kind: 'is-small', href })));
      body.replaceChildren(strip, info);
    };
    paint();
    return card(b, b.title || `Modes by brightness in ${pretty(keyStr)}`, {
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
        case 'practice': return null;
        case 'changes': return changes(b, reading);
        case 'circle': return circle(b, reading);
        case 'video': return video(b, reading);
        case 'checkpoint': return checkpoint(b);
        case 'scene': return sceneCard(b, reading);
        case 'whatchord': return whatChordCard(b, reading);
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
