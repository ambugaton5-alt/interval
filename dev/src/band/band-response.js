// Jam's response sheet is loaded only on request. No second transport,
// metronome, input permission or saved-song mutation.
(() => {
  const names = {steady:'Steady',responsive:'Short replies',trade:'Trade'};
  // One tap applies an entire response. Store its normal, editable settings
  // so a saved performance needs neither a preset ID nor a schema migration.
  const presets = [
    ['reply','Short replies','Band answers your gaps','responsive',1,2,2],
    ['twos','Trade twos','2 bars band · 2 bars you','trade',2,1,2],
    ['fours','Trade fours','4 bars band · 4 bars you','trade',1,2,4],
    ['space','Room to play','Steady · open backing','steady',2,0,2]
  ];
  const key = 'interval.response.v1';
  const settings = s => ({
    space:[0,1,2].includes(s?.space) ? s.space:1,
    variation:[0,1,2].includes(s?.variation) ? s.variation:1,
    turn:s?.turn === 4 ? 4:2
  });
  const reasons = {
    keys:'Select piano or electric piano and enable Keys in Write › Band.',
    allOff:'Enable Keys, Synth, or Guitar in Write › Band.',
    meter:'Choose a straight 4/4 groove or Jazz Swing for band response.',
    figure:'The written break takes priority on this pass.'
  };
  let listenLoad = null;
  let listenStopHashBound = false;
  let cachedInputs = [];
  let selectedDeviceId = '';
  const gatePresets = [['low', 'Low', 0.65], ['med', 'Med', 1.0], ['high', 'High', 1.55]];
  let selectedGate = 'med';
  const ensureListen = () => {
    if (window.IntervalListen) {
      try { window.IntervalBandV2?.attachListen?.(); } catch (_) {}
      return Promise.resolve(window.IntervalListen);
    }
    if (!listenLoad) {
      listenLoad = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = new URL('listen-worklet.js', document.baseURI).href;
        s.onload = () => {
          try { window.IntervalBandV2?.attachListen?.(); } catch (_) {}
          res(window.IntervalListen);
        };
        s.onerror = (e) => { listenLoad = null; rej(e); };
        document.head.appendChild(s);
      });
    }
    return listenLoad;
  };
  const stopListenOnLeave = () => {
    if (!/^#\/jam(?:$|[/?])/.test(location.hash)) {
      try { window.IntervalListen?.stop?.(); } catch (_) {}
    }
  };
  const partnerNameFor = (jam, B, heard, duet = false) => {
    if (heard?.partnerLabel) return heard.partnerLabel;
    const draft = jam.pending?.song || jam.song?.();
    const style = String(draft?.style || B?.prefs?.style || 'pop').toLowerCase();
    const isMetal = /metal|heavy|thrash|djent|thall|nwobhm|death|prog|punk|hardcore|stoner|doom/.test(style);
    const band = draft?.band || B?.prefs?.players || {};
    const keys = band.keys;
    const gtr = band.gtr;
    const synth = band.synth;
    if (!duet && !jam.responseState?.()?.voice && B?.mods?.arranger?.guitarStudy(draft)?.lead) return 'Guitar';
    if (isMetal && gtr?.on !== false && gtr?.voice !== 'uke' && gtr?.voice !== 'baritone') return 'Guitar';
    if (keys?.on !== false && keys?.voice !== 'strings') return draft?.trackV2Id === 'v2:low-tide' ? 'Piano' : 'Keys';
    if (synth?.on) return 'Synth';
    if (gtr?.on !== false && gtr?.voice !== 'uke' && gtr?.voice !== 'baritone') return 'Guitar';
    return 'Keys';
  };
  const listenStatusText = () => {
    const L = window.IntervalListen;
    const d = L?.getDiagnostics ? L.getDiagnostics() : null;
    if (!d || !d.active) {
      if (d && d.status === 'denied') return 'Input blocked — allow access in your browser, or play chart-led';
      if (d && d.status === 'unsupported') return 'Input unavailable in this browser — chart-led';
      if (d && d.status === 'disconnected') return 'Input disconnected · Chart-led';
      if (d && d.status === 'starting') return 'Opening input…';
      return 'Chart-led · Input off. Choose a microphone or audio interface to play live.';
    }
    const modeLabel = d.deviceLabel || 'Audio';
    const st = window.IntervalBandV2?.status?.()?.liveAdapt;
    const dyn = st?.dynamicLevel === 'soft' ? ' · Soft' : st?.dynamicLevel === 'push' ? ' · Push' : '';
    const clip = d.mode === 'mic' && d.rms > 0.72 ? ' · Clipping — lower gain' : '';
    const intent = st?.partnerIntent && st.partnerIntent !== 'listen' ? ' · ' + st.partnerIntent[0].toUpperCase() + st.partnerIntent.slice(1) : '';
    if (d.lastNoteName) return `Listening (${modeLabel}) · Heard ${d.lastNoteName}${dyn}${clip}${intent}`;
    if (d.onsetsHeard > 0) return `Listening (${modeLabel}) · Rhythm / chords${dyn}${clip}${intent}`;
    return `Listening (${modeLabel}) · Play to cue the band${clip}`;
  };
  const liveInputShortText = () => {
    const L = window.IntervalListen;
    const d = L?.getDiagnostics ? L.getDiagnostics() : null;
    if (!d || !d.active) return 'Input off';
    const modeLabel = 'Audio';
    if (d.lastNoteName) return `${modeLabel} · Heard ${d.lastNoteName}`;
    if (d.onsetsHeard > 0) return `${modeLabel} · Rhythm / chords`;
    return `${modeLabel} · Play to cue`;
  };
  const css = `
  .iv .ir-ending {
    display:flex; align-items:center; gap:4px; padding:2px 6px;
    color:var(--press-ink); background:var(--udf-board) var(--fo-sheet) center / 512px;
    background-blend-mode:multiply; border-bottom:1px solid var(--iv-rule);
    font:550 14px/1.2 var(--iv-sans);
    & b {margin-right:6px;font-weight:550}
    & span {margin-left:auto;padding-right:6px;white-space:nowrap;font-variant-numeric:tabular-nums}
    & button {height:44px;min-width:48px;padding:0 8px;border-radius:7px;cursor:pointer;
      font:600 17px/1 var(--iv-sans);color:inherit;background:transparent;border:1px solid var(--iv-rule)}
    & button[aria-pressed=true] {background:var(--press-ink);color:var(--udf-board)}
    & button:focus-visible {outline:2px solid var(--press-ink);outline-offset:1px}
    &[data-queued] button[aria-pressed=true] {outline:1px dashed var(--press-ink);outline-offset:1px}
  }
  .iv .is-band .ir-ending {background:none}
  .iv .iv-dock .ir-ending {background:none;border:0;color:inherit}
  .iv .iv-dock .ir-ending span:empty {display:none}
  @media (max-width:1099px) {
    .iv .iv-dock .ir-ending:not([data-queued]) span {display:none}
  }
  @media (min-width:1100px) {
    .iv .iv-dock .ir-ending span {min-width:96px;padding:0;text-align:center}
  }
  .iv .iv-dock.is-jam [data-k=jam-response] {
    min-height:44px;border:1px solid var(--iv-rule);border-radius:9px
  }
  @media (max-width:640px) {
    .iv[data-place=jam] .iv-bar .iv-localnav .iv-backchip[data-k=jam-origin] {
      gap:3px;margin:0;padding:0 2px;min-width:44px;
      @media (max-width:379px) { & .iv-btn-t {display:none} }
    }
  }
  .iv .iv-dock .ivj-dock-cue:has(.ir-ending) .ivj-cue {display:none}
  @media (max-width:640px) {
    .iv .iv-jam.ivj2 .ir-ending {border-radius:9px 9px 0 0}
    .iv .iv-jam.ivj2 .ir-ending + .ivj-index {border-radius:0}
    .iv .iv-jam.ivj2 .ivj-centre:has(.ir-ending) .ivj-pair {--print:clamp(80px,13svh,118px)}
  }
  @media (max-height:690px) {
    .iv .iv-jam.ivj2 .ivj-centre:has(.ir-ending) .ivj-pair {--print:80px}
    .iv .iv-dock .ir-ending {padding:0;gap:2px}
    .iv .iv-dock .ir-ending b {font-size:12px;margin-right:2px}
    .iv .iv-dock .ir-ending[data-queued] b {display:none}
    .iv .iv-dock .ir-ending[data-queued] span {font-size:12px;white-space:normal;padding:0 3px;max-width:56px}
    .iv .iv-dock .ir-ending button {min-width:44px}
  }
  /* A single printed row over the instrument. The live bar shares its
     ink with the index on a phone. Keep the guide after the neck on tablets. */
  @media (min-width:641px) and (min-height:521px) {
    .iv .iv-jam.ivj2 .ivj-centre.is-study {
      & .iv-jam-pin:not(:has(.ivj-insp)) {position:static}
      & .iv-jam-rail:not(.is-large):has(> li:nth-child(4):last-child) {
        display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;
        padding:0;margin:0;overflow:visible;
        background:var(--udf-board) var(--fo-sheet) center / 512px;
        background-blend-mode:multiply;color:var(--press-ink);border-radius:10px 10px 0 0;
        border-bottom:1px solid var(--iv-rule);
        & > li {width:auto;min-width:0;padding:0}
        & > li + li {border-left:1px solid var(--iv-rule)}
        & .iv-jam-bar button {
          display:grid; grid-template-columns:auto minmax(0,1fr); gap:0 10px;
          align-items:baseline;padding:7px 14px 8px; margin:0;
          box-shadow:none;border:none;border-radius:0;transform:none;
          background:transparent;color:inherit;min-height:46px
        }
        & .iv-jam-bar button::before, & .iv-jam-bar button::after {display:none}
        & .iv-jam-bar:is(.is-sel,.is-now) button {
          background:color-mix(in srgb,currentColor 6%,transparent);
          box-shadow:inset 0 3px currentColor
        }
        & .iv-jam-bar button:focus-visible {outline:2px solid currentColor;outline-offset:-3px}
        & .iv-jam-bar button:hover {background-color:color-mix(in srgb,currentColor 5%,transparent)}
        & .iv-jam-bar-n {top:11px}
        & .iv-jam-sym {padding:0}
        & .ivj-numrow {margin:0;padding-right:14px}
        & .ivj-grip {grid-column:1/-1;margin-top:2px}
        & .ivj-grip .fw-chart-svg {max-height:clamp(88px,15svh,147px);max-width:144px}
        & .ivj-beat {grid-column:1/-1;margin-top:3px}
      }
    }
    @media (max-width:1199px), (min-height:901px) {
      .iv .iv-jam.ivj2 .ivj-centre.is-study .iv-jam-pin {display:flex;flex-direction:column}
      .iv .iv-jam.ivj2 .ivj-centre.is-study .iv-jam-neck {order:-1;width:100%;margin:0}
    }
  }
  @media (orientation:landscape) and (max-height:350px) {
    .iv .iv-jam.ivj2 .ivj-centre.is-study .iv-jam-rail {padding:0;margin:0}
    /* Keep the 44px chord keys and their 2px downward travel. The extra
       space above them pushes the fret numbers under the dock. */
    .iv .iv-jam.ivj2 .ivj-centre.is-study .iv-jam-rail > li {padding-top:0}
    .iv .iv-jam.ivj2 .ivj-centre.is-study .ivj-chartrow {margin:0}
  }
  .iv :is(.ir-livebar,.ir-plot,.iv-response) {
    --sky:var(--press-blue,var(--iv-b))
  }
  .iv .ir-plot {
    display:block;position:relative;min-width:0;
    & canvas {display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    & i {display:none}
    &:is([data-live],[data-review]) i {
      display:block;position:absolute;left:var(--head,0);top:0;bottom:0;width:1px;
      background:var(--iv-ink);box-shadow:1px 0 color-mix(in srgb,var(--iv-paper) 72%,transparent);
      &::after {content:'';position:absolute;top:0;left:-4px;width:9px;height:7px;
        clip-path:polygon(0 0,100% 0,50% 100%);background:var(--iv-ink)}
    }
  }
  .iv dialog.iv-response {
    --side:clamp(14px,3vw,26px);
    box-sizing:border-box;position:fixed;inset:0;margin:auto;padding:0;
    width:min(914px,calc(100vw - 24px));max-width:96%;max-height:calc(100 * var(--iv-vh,1dvh) - 24px);
    overscroll-behavior:contain;overflow:auto;border:1px solid var(--iv-line);border-radius:16px;
    background:var(--iv-paper);color:var(--iv-ink);font:500 var(--iv-t-k)/1.35 var(--iv-sans);
    box-shadow:0 24px 64px #120f0b42,0 3px 9px #120f0b29;text-align:left;scroll-padding-block:8px 88px;
    &::backdrop {background:rgb(17 15 12 / .43)}
    & header, & footer, & .ir-section-head, & .ir-label {display:flex;align-items:center;justify-content:space-between;gap:8px}
    & .ir-screen {
      background:var(--iv-raised);min-width:0;
      padding:16px var(--side) 14px;border-bottom:1px solid var(--iv-line);position:relative;
    }
    & h2 {font:640 22px/1.18 var(--iv-sans);letter-spacing:-.025em;margin:0}
    & h3 {font:620 var(--iv-t-l)/1.2 var(--iv-sans);letter-spacing:-.022em;margin:0}
    & .ir-screen header small, & .ir-readout {font:500 var(--iv-t-s)/1.5 var(--iv-sans);color:var(--iv-ink-2)}
    & .ir-clock {margin-left:auto;padding-right:8px;display:grid;text-align:right;font-variant-numeric:tabular-nums}
    & .ir-cue {font:620 var(--iv-t-l)/1.25 var(--iv-sans);letter-spacing:-.015em}
    & [data-live] .ir-cue {color:var(--iv-ink)}
    & .ir-expand {width:44px;height:44px;flex:none;display:grid;place-items:center}
    & .ir-expand svg {display:block}
    & .ir-changes {display:grid;grid-auto-flow:column;grid-auto-columns:1fr;margin:14px 0 4px}
    & .ir-changes span {min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
      color:var(--iv-ink-2);font:550 19px/1.22 var(--iv-sans);letter-spacing:-.02em}
    & .ir-changes span[data-now] {color:var(--iv-ink);font-weight:700}
    & .ir-changes span[data-now]::before {display:inline-block;vertical-align:.12em;
      width:.45em;height:.45em;margin-right:.3em;background:currentColor;border-radius:50%;content:''}
    & [data-player] .ir-changes span[data-now]::before {border-radius:0;transform:rotate(45deg)}
    & .ir-art {position:relative;min-width:0;height:clamp(135px,24 * var(--iv-vh,1dvh),228px)}
    & .ir-art canvas {position:absolute;inset:0;width:100%;height:100%}
    & .ir-full {height:45px}
    & .ir-chart {display:flex;justify-content:space-between;gap:8px;margin-top:7px}
    & .ir-chart span {display:flex;flex-wrap:wrap;align-items:center;gap:4px;color:var(--iv-ink)}
    & .ir-chart b {display:flex;align-items:center;gap:7px;font-weight:600;order:1}
    & .ir-chart small {color:var(--iv-ink-2);font:500 var(--iv-t-s)/1.3 var(--iv-sans)}
    & .ir-chart em {font-style:normal;font-variant-numeric:tabular-nums;color:var(--iv-ink)}
    & .ir-chart em:empty {display:none}
    & .ir-chart b::before {content:'';width:8px;height:8px;border-radius:50%;background:currentColor}
    & .ir-chart span+span b::before {border-radius:1px;transform:rotate(45deg)}
    & .ir-chart[data-trade] span {flex:1}
    & .ir-chart[data-trade] b {width:100%;justify-content:center}
    & .ir-chart i {flex:1;height:5px;border:solid currentColor;border-width:0 0 1px;opacity:.52}
    & .ir-chart i:first-of-type {border-left-width:1px}
    & .ir-chart i:last-of-type {border-right-width:1px}
    & .ir-chart i[data-now] {opacity:1;border-bottom-width:3px}
    /* One measure occupies the same horizontal span in both turns. */
    & .ir-screen header {position:relative}
    & .ir-pulse {
      position:absolute;left:50%;transform:translateX(-50%);width:clamp(112px,29%,200px);
      display:grid;gap:6px;text-align:center;font-variant-numeric:tabular-nums;
    }
    & .ir-pair {display:flex;align-items:baseline;justify-content:center;gap:.55em;line-height:1.1}
    & .ir-pair > * {min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
    & .ir-pair b {font-weight:650;font-size:22px;letter-spacing:-.025em}
    & .ir-pair span {font-size:17px;color:var(--iv-ink-2)}
    & .ir-pair span:not(:empty)::before {content:'→';margin-right:.56em}
    & .ir-screen[data-review] .ir-pair {
      & span {color:var(--iv-ink);font:inherit}
      & span:not(:empty)::before {content:'·';color:var(--iv-ink-2)}
    }
    & .ir-pips {display:flex;gap:4px}
    & .ir-pips i {
      height:5px;background:var(--iv-rule);border-radius:3px;flex:1;overflow:hidden;
    }
    & .ir-pips i[data-past] {background:var(--iv-line)}
    & .ir-pips i[data-current] {background:var(--iv-ink)}
    & .ir-staff {position:relative}
    & .ir-water {position:absolute;inset:0;overflow:hidden;border-radius:8px}
    & .ir-tone {display:none;color:inherit;font-variant-numeric:tabular-nums;line-height:1.1}
    & .ir-tone strong {font-size:clamp(18px,1.8vw,25px);letter-spacing:-.035em;font-weight:630}
    & .ir-tone:not([data-on]) strong {color:var(--iv-ink-2);opacity:.42}
    & .ir-screen[data-match] .ir-tone {display:flex;align-items:baseline;gap:8px}
    & .ir-palette {display:none}
    @media (min-width:820px) {
      &[data-expanded] .ir-palette {
        display:flex;gap:16px;position:absolute;left:50%;transform:translateX(-50%);
        font:550 var(--iv-t-s)/1.3 var(--iv-sans);white-space:nowrap
      }
      & .ir-palette > span::before {
        content:'';display:inline-block;vertical-align:.18em;background:currentColor;
        width:13px;height:3px;border-radius:2px;margin-right:5px
      }
    }
    & .ir-scrub {
      position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;
      appearance:none;margin:0;padding:0;touch-action:pan-y;z-index:2
    }
    & .ir-scrub::-webkit-slider-thumb {appearance:none;width:1px;height:100%}
    & .ir-scrub:focus-visible {outline:none}
    & .ir-full:has(.ir-scrub:focus-visible) {outline:2px solid var(--iv-focus)}
    & .ir-scrub[hidden], & .ir-pulse[hidden] {display:none}
    & .ir-screen[data-review] .ir-pips i[data-current] {background:var(--iv-ink)}
    & .ir-screen[data-aligned] {
      --row:78px;--bar-top:22px;--caption:30px;
      & .ir-staff {height:calc(2 * var(--row));margin-top:8px}
      & .ir-full {position:absolute;inset:var(--caption) 0 0;height:auto;z-index:1}
      & .ir-full i {opacity:.75;z-index:-1}
      & .ir-full i::after {top:-3px}
      & .ir-changes {
        position:absolute;inset:var(--caption) 0 0;margin:0;
        grid-template-columns:repeat(calc(2 * var(--span)),minmax(0,1fr));
      }
      & .ir-changes span {
        line-height:var(--bar-top);font-size:15px;letter-spacing:-.01em;
        padding-left:7px;color:var(--iv-ink-2);border-left:1px solid var(--iv-line);
      }
      & .ir-changes span[data-now]::before {display:none}
      & .ir-changes span[data-now] {color:var(--iv-ink);font-weight:660}
      & .ir-chart {
        position:absolute;inset:0;display:grid;grid-template-columns:1fr 1fr;
        gap:0;margin:0;border-block:1px solid var(--iv-rule)
      }
      & .ir-chart span {
        display:grid;grid-template-columns:repeat(var(--span),minmax(0,1fr));
        grid-template-rows:var(--caption) 1fr;gap:0;align-items:stretch;min-width:0;
      }
      & .ir-chart span+span {box-shadow:inset 1px 0 var(--iv-line)}
      & .ir-chart i {height:auto;border:none;opacity:1}
      & .ir-chart i[data-now] {background:color-mix(in srgb,currentColor 6%,transparent);box-shadow:inset 0 -2px currentColor}
      & .ir-chart b {
        grid-column:1/-1;display:flex;align-items:center;order:0;min-width:0;
        padding-inline:9px;gap:8px;text-align:left;justify-content:start;font-size:15px;
      }
      & .ir-chart b small, & .ir-chart b em {margin-left:auto}
      & .ir-chart em {font-size:15px;font-weight:560}
      &[data-match] .ir-chart em {display:none}
      &:not([data-match]) .ir-chart b:has(em:not(:empty)) small {display:none}
      & .ir-chart b::before {justify-self:center}
    }
    &[data-expanded] .ir-screen[data-aligned] {
      --row:clamp(84px,14 * var(--iv-vh,1dvh),145px);--caption:39px;--bar-top:29px;
      & .ir-chart b, & .ir-changes span {font-size:clamp(17px,1.55vw,20px)}
      & .ir-chart em {font-size:22px}
      & .ir-art {height:clamp(100px,100 * var(--iv-vh,1dvh) - 256px - 2 * var(--row),586px)}
      & .ir-pair b {font-size:30px}
      & .ir-pair span {font-size:22px}
      &[data-review] .ir-pair {font-size:26px}
      &[data-review] .ir-pair b {font-size:inherit}
    }
    @media (max-width:1100px) and (min-width:791px) {
      &:not([data-expanded]) .ir-pulse {display:none}
    }
    @media (max-height:630px) {
      & .ir-screen[data-aligned], &[data-expanded] .ir-screen[data-aligned] {
        --row:clamp(52px,13 * var(--iv-vh,1dvh),82px);--bar-top:18px;--caption:26px;
        & .ir-changes span {font-size:14px}
      }
      &[data-expanded] .ir-screen[data-aligned] .ir-art {height:max(68px,100 * var(--iv-vh,1dvh) - 192px - 2 * var(--row))}
    }
    @media (max-width:790px) {
      & .ir-tone strong {font-size:16px}
      & .ir-screen[data-match] .ir-chart b:has(.ir-tone[data-on]) small {display:none}
      & .ir-screen[data-aligned], &[data-expanded] .ir-screen[data-aligned] {
        --caption:28px;--row:clamp(62px,10vh,84px);--bar-top:20px;
        & .ir-chart b {font-size:13px;column-gap:4px;padding-inline:5px}
        & .ir-chart em {font-size:14px}
        & .ir-changes span {font-size:14px;padding-left:4px}
        & .ir-pair b {font-size:21px}
        & .ir-pair span {font-size:16px}
        &[data-review] .ir-pair {font-size:18px;gap:.36em}
        &[data-review] .ir-pair span::before {margin-right:.36em}
      }
      & .ir-screen:not([data-live]):not([data-count]):not([data-review]) .ir-pulse {display:none}
      & .ir-screen:is([data-live],[data-count],[data-review]) header > div:first-child {
        position:absolute;width:1px;height:1px;clip-path:inset(100%);overflow:hidden
      }
      & .ir-pulse {position:static;transform:none;min-width:0;width:32%}
      & .ir-pair {justify-content:flex-start}
      & .ir-clock {padding-right:0}
      &[data-expanded] .ir-screen[data-aligned] .ir-art {height:clamp(70px,100dvh - 213px - 2 * var(--row),98vw)}
    }
    @media (min-width:791px) and (max-width:1000px) {
      &:not([data-expanded]) .ir-tone strong {font-size:19px}
    }
    & .ir-main {display:grid;grid-template-columns:1fr 1fr;padding:8px 0 16px}
    & .ir-section {padding-inline:var(--side);min-width:0}
    & .ir-section+.ir-section {border-left:1px solid var(--iv-rule)}
    & .ir-section-head {min-height:44px;margin:0 0 4px}
    & small, & .ir-label span, & .ir-info, & p {font:500 var(--iv-t-s)/1.4 var(--iv-sans);color:var(--iv-ink-2)}
    & p {margin:8px 0 0;text-wrap:pretty}
    & .ir-label {font-weight:600;margin:12px 0 5px}
    & .ir-options {display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:2px;
      background:var(--c-sunken,var(--iv-rule));box-shadow:var(--cp-well);border-radius:10px;padding:3px}
    & button:not(.iv-btn) {box-sizing:border-box;cursor:pointer;font:580 var(--iv-t-k)/1.2 var(--iv-sans);
      color:inherit;background:transparent;min-height:44px;border:1px solid var(--iv-line);padding:3px 7px;
      margin:0;border-radius:8px;overflow-wrap:anywhere}
    & button:not(.iv-btn):hover {background:color-mix(in srgb,currentColor 7%,transparent)}
    & button:focus-visible {outline:2px solid var(--iv-focus);outline-offset:1px}
    & .ir-options button {padding:2px;border-color:transparent;color:var(--iv-ink-2)}
    & .ir-options button[aria-pressed=true] {color:var(--iv-ink);background:var(--iv-raised);
      border-color:var(--iv-rule);box-shadow:var(--cp-edge),var(--cp-laid)}
    & button.ir-original {border:0;padding:0 4px;font-size:var(--iv-t-s);color:var(--iv-ink-2)}
    & .ir-original[aria-pressed=true] {color:var(--iv-b)}
    & .ir-original svg {vertical-align:middle;margin-right:5px}
    & .ir-presets {display:grid;grid-template-columns:1fr 1fr;gap:7px}
    & .ir-presets button.iv-btn {text-align:left;display:block;white-space:normal;padding:7px 12px;font-size:var(--iv-t-m);
      letter-spacing:-.01em;min-height:62px;border-radius:10px}
    & .ir-presets small {display:block;margin-top:3px;letter-spacing:0;font-weight:450}
    & .ir-presets button[aria-pressed=true] {background:var(--iv-ink);color:var(--iv-paper);border-color:var(--iv-ink)}
    & .ir-presets button[aria-pressed=true] small {color:inherit}
    & .ir-voice {grid-template-columns:1fr 1.65fr 1fr .85fr;grid-auto-flow:row}
    & .ir-voice button:disabled {opacity:.7;cursor:default}
    & .ir-voice button[aria-pressed=true] {opacity:1}
    & .ir-setting {display:grid;align-items:center;grid-template-columns:25% 1fr;gap:6px;margin-top:10px}
    & .ir-setting .ir-label {margin:0}
    & footer {position:sticky;bottom:0;background:var(--iv-paper);border-top:1px solid var(--iv-rule);
      padding:12px var(--side) max(12px,env(safe-area-inset-bottom))}
    & .ir-info {min-width:0;margin:0}
    & button.ir-link {padding-inline:0;border-color:transparent;font-size:var(--iv-t-s);margin-right:6px}
    & .ir-done {padding-inline:15px;margin-left:auto}
    & .ir-play {padding-inline:18px;gap:8px}
    & .ir-play[hidden], & .ir-play:not(.is-primary):not([data-stop])::before {display:none}
    & .ir-play::before {content:'';display:inline-block;width:10px;height:11px;background:currentColor;
      clip-path:polygon(0 0,100% 50%,0 100%);vertical-align:-.02em}
    & .ir-play[data-stop]::before {clip-path:none;border-radius:1px;height:10px}
    & .ir-listen-meta {display:flex;align-items:center;gap:8px;min-height:1.35em;margin-top:8px}
    & .ir-listen-status {margin:0;flex:1;min-width:0}
    & .ir-meter {width:48px;height:5px;border-radius:3px;background:color-mix(in srgb,currentColor 16%,transparent);overflow:hidden;flex:none}
    & .ir-meter i {display:block;height:100%;width:0%;background:var(--iv-b)}
    & .ir-device {width:100%;min-height:44px;border:1px solid var(--iv-rule);border-radius:8px;background:var(--iv-paper);color:var(--iv-ink);font:500 13px/1.2 var(--iv-sans);padding:4px 8px;margin-top:8px}
    &[data-expanded] {width:min(1180px,calc(100vw - 24px))}
    &[data-expanded] .ir-art {height:clamp(124px,100 * var(--iv-vh,1dvh) - 405px,570px)}
    &[data-expanded] .ir-full {height:clamp(40px,9 * var(--iv-vh,1dvh),84px)}
    &[data-expanded] .ir-changes span {font-size:clamp(19px,3vw,32px)}
    &[data-expanded] .ir-screen {padding-block:var(--side)}
    &[data-expanded] .ir-cue {font-size:clamp(19px,2.5vw,30px)}
    &[data-expanded] .ir-chart b {font-size:var(--iv-t-m)}
    &[data-expanded] .ir-chart span {row-gap:10px}
    @media (min-width:791px) {
      &[open]:not([data-expanded]) {
        width:min(1096px,calc(100vw - 22px));display:grid;
        grid-template-columns:minmax(0,1fr) clamp(357px,39vw,435px);
        grid-template-rows:minmax(0,1fr) auto;
        & .ir-screen {
          border-right:1px solid var(--iv-line);border-bottom:0;display:grid;
          grid-template-rows:auto minmax(0,1fr) auto;padding-block:22px;
        }
        & .ir-art {height:auto;min-height:0}
        & .ir-changes {margin-top:2px}
        & .ir-screen:not([data-aligned]) .ir-full {height:58px}
        & .ir-main {min-height:0;overflow:auto;display:block;scroll-padding:5px;padding-block:10px 18px}
        & .ir-section {padding-inline:clamp(14px,1.6vw,24px)}
        & .ir-section+.ir-section {border:0;border-top:1px solid var(--iv-rule);margin-top:13px;padding-top:4px}
        & .ir-section-head {margin-bottom:3px}
        & .ir-listen-row {display:grid;grid-template-columns:auto minmax(0,1fr)}
        & .ir-listen-row > * {grid-column:1/-1}
        & .ir-listen-row .ir-section-head {grid-column:1;grid-row:1}
        & .ir-listen-meta {grid-column:2;grid-row:1;margin:0 0 0 8px;text-align:right}
        & footer {grid-column:1/-1}
      }
    }
    @media (max-height:810px) and (min-width:791px) {
      &[open]:not([data-expanded]) {
        & .ir-main {padding-block:4px 11px}
        & .ir-section+.ir-section {margin-top:9px;padding-top:0}
        & .ir-label {margin-block:9px 4px}
        & .ir-setting .ir-label {margin:0}
        & .ir-setting {margin-top:7px}
        & .ir-section-head {margin:0}
        & .ir-explain {margin-top:5px}
      }
    }
    @media (max-height:670px) and (min-width:791px) {
      &[open]:not([data-expanded]) .ir-screen {padding-block:10px}
      &[open]:not([data-expanded]) .ir-screen:not([data-aligned]) .ir-full {height:37px}
      &[data-expanded] .ir-screen {padding-block:10px}
      &[data-expanded] .ir-art {height:max(84px,100 * var(--iv-vh,1dvh) - 310px)}
    }
    @media (max-width:790px) {
      &, &[data-expanded] {width:min(476px,calc(100vw - 16px));max-height:calc(100dvh - 16px);--side:clamp(12px,4vw,22px)}
      & .ir-screen {padding-block:14px}
      & .ir-full {height:36px}
      &[data-expanded] .ir-art {height:clamp(111px,100dvh - 313px,102vw)}
      & .ir-screen {padding-bottom:10px}
      & .ir-changes {margin-top:9px}
      & .ir-chart b {gap:5px}
      & .ir-chart small {font-size:12px}
      & .ir-section-head {margin-bottom:2px}
      & .ir-main {display:block;padding:6px 0 15px}
      & .ir-section+.ir-section {border:0;border-top:1px solid var(--iv-rule);margin-top:12px;padding-top:4px}
      & .ir-label {margin:12px 0 5px}
      & .ir-setting {margin-top:8px}
      & .ir-presets button.iv-btn {padding:8px}
      & footer {display:grid;grid-template-columns:auto 1fr auto;gap:5px;padding-block:8px max(8px,env(safe-area-inset-bottom))}
      & .ir-info {grid-column:1/-1;grid-row:1}
      &[data-expanded] footer {grid-template-columns:minmax(0,1fr) auto auto}
      &[data-expanded] .ir-info {grid-column:1;grid-row:1;font-size:13px;text-wrap:balance}
      & .ir-info:empty {display:none}
      & .ir-done {grid-column:2}
      & .ir-play {padding-inline:12px}
      & footer:has(.ir-play-here:not([hidden])) {grid-template-columns:auto 1fr auto auto}
    }
    @media (max-width:375px) {
      & .ir-options button,& .ir-presets small,& .ir-screen header small,& .ir-readout {font-size:12px}
      & .ir-expand {width:44px}
      & .ir-clock {padding-right:0}
      & .ir-setting {grid-template-columns:23% 1fr}
      & .ir-setting .ir-label {font-size:13px}
      & .ir-presets button.iv-btn {font-size:14px}
      & .ir-done {padding-inline:10px}
      &[data-expanded] footer button {font-size:13px;padding-inline:9px}
      &[data-expanded] .ir-info {font-size:12px}
      & footer:has(.ir-play-here:not([hidden])) {
        gap:4px;
        & button {font-size:13px}
        & .ir-link {margin-right:0}
        & .ir-done, & .ir-play {padding-inline:7px}
        & .ir-play::before {display:none}
      }
      & .ir-chart b {font-size:13px}
      & .ir-chart span[data-part] em {font-size:12px}
    }
    @media (max-height:520px) {
      & .ir-screen {padding-block:8px}
      & .ir-full {height:34px}
      & footer {padding-block:6px}
      & .ir-changes {margin-top:6px}
    }
  }
  .iv .ir-livebar {
    display:flex;align-items:center;gap:10px;margin:0 0 8px;min-width:0;max-width:760px;
    background:var(--iv-raised);
    padding:0 10px 0 14px;box-shadow:var(--cp-well);
    font:500 13px/1.2 var(--iv-sans);color:var(--iv-ink);border-radius:10px;
    & .ir-live-turn {font-weight:600;white-space:nowrap;color:var(--iv-ink)}
    & .ir-live-pips:not([hidden]) {display:inline-flex;gap:3px;align-items:center}
    & .ir-live-pips i {display:block;width:7px;height:7px;border:1px solid currentColor;border-radius:50%;opacity:.5}
    & .ir-live-pips i[data-now] {background:currentColor;opacity:1}
    & .ir-strip {height:34px;flex:1 1 220px;min-width:52px}
    & .ir-live-in {display:flex;align-items:center;gap:6px;min-width:0;color:var(--iv-ink-2)}
    & .ir-live-text {white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    & .ir-meter {width:36px;height:4px;border-radius:3px;background:var(--iv-rule);overflow:hidden;flex:none}
    & .ir-meter i {display:block;height:100%;width:0%;background:var(--sky)}
    & .ir-live-setup {flex:none;min-height:44px;padding:0 6px 0 10px;border:0;border-left:1px solid var(--iv-rule);
      background:transparent;color:inherit;font:600 13px/1 var(--iv-sans);cursor:pointer}
    & .ir-live-setup:hover {color:var(--sky)}
    & .ir-live-setup:focus-visible {outline:2px solid var(--sky);outline-offset:-2px}
  }
  .iv .iv-jam.ivj2 .ivj-subrow > .ir-livebar {flex:1 1 420px;margin:0;padding-block:0;min-width:245px}
  .iv .ivj-subrow:has(.ivj-secnav,.ivj-invite) .ir-livebar {flex-basis:320px}
  @media (max-width:640px), (max-width:899px) and (max-height:640px), (max-height:599px) {
    .iv .ir-livebar {display:none}
    .iv .iv-dock.is-jam [data-k=jam-response]:has(.ir-pocket) {
      position:relative;
      padding:0 6px 17px;font-size:13px;min-width:106px;
      & .ir-pocket {display:block;position:absolute;bottom:2px;left:7px;right:7px;height:18px}
      & .ir-pocket i::after {width:4px;height:4px;left:-1.5px}
      &[data-queued] .ir-pocket {display:none}
      &[data-queued] {padding-bottom:0}
    }
  }
  .iv [data-k=jam-response][data-turn] {font-variant-numeric:tabular-nums;box-shadow:inset 0 -2px currentColor}
  .iv [data-k=jam-response][data-turn][data-queued] .iv-btn-t::after {
    content:'Queued';display:block;font-size:11px;line-height:1.1;font-weight:500
  }
  /* Bracket a whole answer without moving a beat, grip or touch target. */
  .iv :is(.iv-jam-bar,.is-track span)[data-answer] {
    position:relative;
    &::after {content:'';position:absolute;pointer-events:none;bottom:0;left:-4px;right:-4px;
      height:5px;border-bottom:2px solid currentColor}
    &[data-start]::after {left:6px;border-left:2px solid currentColor;border-bottom-left-radius:3px}
    &[data-end]::after {right:6px;border-right:2px solid currentColor;border-bottom-right-radius:3px}
  }
  .iv .iv-study .is-track span[data-answer]::after {bottom:-5px}
  .iv .iv-study .is-pair[data-entry] .is-chord:last-child small {color:inherit;font-weight:700}
  .iv .ir-livebar {
    & .ir-counter, & .ir-fluid, & .ir-parts, & .ir-scrub {display:none}
  }
  @media (min-width:900px) and (min-height:600px) {
    /* Share two rows with the chord chart and its guide. The existing
       section selector still has its own row above both instruments. */
    .iv:is([data-placebar=desk],[data-placebar=rail]) .iv-jam.ivj2[data-jam-desk="1"][data-jam-write="0"]:has(> .ivj-subrow > .ir-livebar) {
      --chart:43%;--bars:3;--guide:4;--neck:5;--detail:6;--section:2;
      --breath:clamp(5px,1vh,12px);
      --monitor:clamp(166px,calc(100dvh - 590px),clamp(244px,16vw,312px));
      display:grid;align-items:center;align-content:start;row-gap:var(--breath);
      & .ivj-subrow {display:contents}
      & .ivj-subrow > .ivj-secnav {grid-area:var(--section)/1/auto/-1;justify-self:start;max-width:100%}
      & .ivj-subrow > .ivj-invite {grid-area:var(--section)/1/auto/-1;justify-self:end;max-width:50%}
      & .iv-jam-rail {
        grid-area:var(--bars)/1/auto/-1;justify-self:start;align-self:end;
        min-width:0;width:var(--chart);margin:0;gap:7px;
      }
      & .iv-jam-rail.ivj-gripped .ivj-beat {min-height:19px;line-height:1.12}
      & .iv-jam-rail:has(> li:nth-child(5)) {
        display:flex;position:relative;width:var(--chart);overflow-x:auto;gap:7px;scrollbar-width:thin;
        & .iv-jam-bar {flex:0 0 max(105px,calc(25% - 6px))}
      }
      /* Keep both lines of a short verse visible beside the live score.
         Longer charts and fingering diagrams follow the current chord. */
      @media (min-width:1100px) {
        &[data-jam-shapes="off"] .iv-jam-rail:has(> li:nth-child(5)):not(:has(> li:nth-child(9))) {
          display:grid;grid-template-columns:repeat(4,minmax(0,1fr));overflow:visible;
          & .iv-jam-bar button {
            display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:baseline;
            min-height:48px;padding:3px 9px 9px;gap:1px 4px;
          }
          & .iv-jam-sym {font-size:20px;padding-right:0}
          & .ivj-numrow {margin:0 17px 0 0}
          & .ivj-fn {display:none}
          & .iv-jam-bar-n {top:6px;right:6px}
          & .ivj-beat {grid-column:1/-1;min-height:13px;padding:0;line-height:1}
        }
      }
      & .iv-jg-read {
        grid-area:var(--guide)/1/auto/-1;width:var(--chart);align-self:start;justify-self:start;
        margin:0;min-width:0;padding:0 4px;gap:2px;border:0;
      }
      & .iv-jg-next {font-size:var(--iv-t-s)}
      & .iv-jam-neck {grid-area:var(--neck)/1/auto/-1;width:100%;margin:0;align-self:start}
      & .iv-jg-detail {grid-area:var(--detail)/1/auto/-1}
      & .ivj-subrow > .ir-livebar {
        grid-area:var(--bars)/1/var(--neck)/-1;align-self:stretch;justify-self:end;
        display:grid;width:calc(100% - var(--chart) - 14px);min-height:var(--monitor);
        grid-template-columns:37% 65px minmax(0,1fr);grid-template-rows:44px minmax(0,1fr);
        gap:0 10px;min-width:0;max-width:none;padding:0 14px 10px;
        background:var(--iv-raised);border:1px solid var(--iv-line);box-shadow:none;
        & .ir-fluid {display:block;grid-area:1/1/3/2;min-width:0;position:relative;height:100%;top:5px;overflow:hidden}
        & .ir-fluid canvas {position:absolute;left:-8%;top:-4%;width:116%;height:108%}
        & .ir-live-turn {grid-area:1/2/2/4;font-size:16px;max-width:49%;overflow:hidden;text-overflow:ellipsis}
        & .ir-live-setup {grid-area:1/3;justify-self:end;padding-left:12px;font-size:14px;border:0}
        & .ir-live-setup:hover {text-decoration:underline;text-underline-offset:3px}
        & .ir-live-pips, & .ir-live-in {display:none}
        & .ir-counter {
          display:block;grid-area:1/3;justify-self:center;margin-right:35px;
          font-variant-numeric:tabular-nums;color:var(--iv-ink-2);
        }
        &:not([data-aligned]):not(:has(.ir-strip[data-live])):not([data-review],[data-count]) .ir-live-in {
          display:flex;grid-area:1/3;justify-self:center;margin-right:35px;max-width:41%;
        }
        & .ir-strip {grid-area:2/2/3/4;height:100%;min-height:0;min-width:0;isolation:isolate}
        &[data-aligned] {
          /* The centre seam of the pool, captions and score coincide. */
          grid-template-columns:repeat(2,minmax(0,1fr));
          grid-template-rows:minmax(0,1.42fr) 30px minmax(0,1fr);
          padding:0 12px 6px;gap:0;
          & .ir-fluid {grid-area:1/1/2/3;top:0;height:auto;align-self:stretch;margin-top:7px;border-radius:6px}
          & .ir-fluid canvas {inset:0;width:100%;height:100%}
          & .ir-parts {
            display:grid;grid-area:2/1/3/3;grid-template-columns:1fr 1fr;
            container-type:inline-size;font-size:14px;font-weight:610;line-height:1.2;color:var(--iv-ink);
            & > span {display:flex;gap:7px;align-items:center;padding-left:5px}
            & > span::before {content:'';width:7px;height:7px;background:currentColor;border-radius:50%}
            & > span+span::before {border-radius:1px;transform:rotate(45deg)}
            & > span[data-active] > span:first-child {text-decoration:underline 2px;text-underline-offset:4px}
            & b {font-size:clamp(16px,1.36vw,21px);font-weight:620;font-variant-numeric:tabular-nums}
            & b[data-off] {font-size:12px;color:var(--iv-ink-2);font-weight:500}
          }
          & .ir-live-turn {grid-area:2/1;justify-self:end;font-size:13px;margin-right:12px}
          &:is([data-count],:has(.ir-strip[data-live])) .ir-live-turn {
            position:absolute;width:1px;height:1px;clip-path:inset(100%);overflow:hidden
          }
          & .ir-counter {grid-area:2/1;justify-self:end;margin:0 12px 0 0}
          & .ir-live-setup {grid-area:2/2;z-index:1}
          & .ir-live-in {display:none}
          & .ir-strip {grid-area:3/1/4/3}
          & .ir-strip i {opacity:.88;z-index:-1}
        }
        & .ir-scrub:not([hidden]) {
          display:block;position:absolute;inset:0;appearance:none;margin:0;padding:0;
          opacity:0;cursor:ew-resize;width:100%;height:100%;touch-action:pan-y;
        }
        & .ir-scrub::-webkit-slider-thumb {appearance:none;width:1px;height:100%}
        & .ir-strip:has(.ir-scrub:focus-visible) {outline:2px solid var(--iv-focus)}
      }
      @media (max-width:1340px) {
        --bars:4;--guide:5;--neck:6;--detail:7;--section:3;
        --chart:45%;--breath:5px;
        --monitor:clamp(166px,calc(100dvh - 568px),215px);
        & .iv-jam-rail.ivj-gripped .ivj-beat {min-height:14px}
      }
      @media (max-width:1199px) {
        grid-template-columns:minmax(0,1fr) auto;grid-template-rows:repeat(7,auto);
        & :is(.ivj-centre,.iv-jam-stage,.iv-jam-pin,.iv-jg) {display:contents}
        & .ivj-toprow {grid-area:1/1;margin:0 12px 0 0;min-width:0}
        & .ivj-trackbar {min-height:48px;background:transparent;border:none;box-shadow:none;padding:0;min-width:0}
        & .ivj-trackbar-n {font-size:18px}
        & .ivj-trackbar-m,& .ivj-trackbar-go {display:none}
        & .ivj-head3 {grid-area:1/2;margin:0}
        & .iv-jg-bar {grid-area:2/1/3/3;margin:0;padding:0;display:flex;justify-content:space-between}
        & .iv-jam-rail {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));padding:2px;}
        & .iv-jam-rail .iv-jam-bar button {padding:3px 6px;min-height:44px}
        & .iv-jam-bar .iv-jam-sym {font-size:21px}
        & .iv-jam-bar .ivj-grip .fw-chart-svg {max-height:61px}
        & .iv-jg-read {font-size:13px}
        & .iv-jg-read .iv-jg-now {font-size:14px}
        & .ivj-subrow > .ir-livebar {
          grid-template-columns:32% 51px minmax(0,1fr);gap:0 6px;padding:0 10px 8px;
          & .ir-live-turn {font-size:13px;max-width:62%}
          & .ir-live-setup {font-size:12px}
          & .ir-counter {font-size:12px;margin-right:48px}
          &[data-review] .ir-counter, &:not(:has(.ir-strip[data-live])):not([data-review]) .ir-live-in {display:none}
          & .ir-parts {font-size:12px}
          &[data-aligned] {
            & .ir-parts {font-size:12px}
            & .ir-parts > span {gap:5px;padding-left:3px}
            & .ir-counter, & .ir-live-turn {font-size:12px;margin-right:7px}
          }
        }
      }
      @media (max-width:1340px) and (max-height:805px) {
        /* Fit the section picker between the two neck controls. */
        &:has(> .ivj-subrow > .ivj-secnav):not(:has(.ivj-invite)) {
          --bars:3;--guide:4;--neck:5;--detail:6;
          grid-template-columns:max-content minmax(0,1fr) max-content;
          grid-template-rows:repeat(6,auto);column-gap:12px;
          & .ivj-toprow {grid-area:1/1/2/3}
          & .ivj-head3 {grid-area:1/3;justify-self:end}
          & .iv-jg-bar {display:contents}
          & .iv-jg-bar > :first-child {grid-area:2/1}
          & .iv-jg-where {grid-area:2/3;justify-self:end}
          & .ivj-subrow > .ivj-secnav {grid-area:2/2;justify-self:center;overflow-x:auto;min-width:0}
        }
      }
      @media (max-height:750px) {
        --breath:4px;
        & .iv-jam-rail.ivj-gripped .iv-jam-sym {padding-right:0}
        & .iv-jam-rail.ivj-gripped .iv-jam-bar-n {top:2px}
        & .iv-jam-neck .fw-neckmap {margin-top:2px}
        & .iv-jg-read {font-size:13px}
      }
      @media (max-width:1099px) and (max-height:805px), (max-height:653px) {
        --monitor:135px;
        & .ivj-subrow > .ir-livebar[data-aligned] .ir-fluid {margin-top:0}
        & .iv-jg-read {grid-area:7/1/8/-1;width:100%;margin-top:12px}
        & .iv-jg-detail {grid-area:8/1/9/-1}
        & .iv-jam-rail {align-self:center;grid-row:var(--bars)/var(--neck)}
        & .iv-jam-rail .ivj-grip .fw-chart-svg {max-height:50px}
        &[data-jam-shapes="off"] .iv-jam-rail {
          & .iv-jam-bar {min-width:0;flex-basis:calc(25% - 6px)}
          & .iv-jam-bar button {padding-bottom:12px}
        }
      }
    }
  }
  .iv .ir-role {white-space:nowrap;font:500 13px/1.15 var(--iv-sans);letter-spacing:0}
  .iv .ir-role:empty {display:none}
  .iv .ir-parts .ir-role {order:2;font-size:12px}
  @container (width < 696px) {
    .iv .ir-parts .ir-role {display:none}
  }
  @media (max-width:790px) {
    .iv .ir-tone .ir-role {display:none}
  }
  .iv .ir-pocket {display:none}
  `;
  // Marks belong to the pass the listener hears. The scheduler may already
  // have built another one, with different settings and a different turn.
  function brace(jam,rail,pos,preview) {
    const marks = pos?.mark?.response?.turn && window.IntervalBand.soundingMarks();
    if (!rail || (!marks && !rail.hasAttribute('data-trade'))) return;
    const answer = new Set();
    if (marks) {
      if (!preview && jam.vamp()) {
        if (pos.mark.response.turn === 'Player') answer.add(jam.pos.chord);
      } else if (!preview && jam.songMode()) {
        const slots = new Set();
        for (const m of marks) if (m.si===pos.mark.si && m.response?.turn==='Player')
          slots.add(m.bi*2+m.seg);
        jam.cells().forEach(({bar,half},i)=>{ if (slots.has(bar*2+half)) answer.add(i); });
      } else {
        const first = preview ? 0 : jam.bandFirst || 0;
        marks.forEach((m,i)=>{
          if (m.response?.turn==='Player') answer.add(preview ? m.bi : (first+i)%rail.children.length);
        });
      }
    }
    rail.toggleAttribute('data-trade',!!marks);
    Array.from(rail.children).forEach((el,i)=>{
      const active = answer.has(i);
      el.toggleAttribute('data-answer',active);
      el.toggleAttribute('data-start',active && !answer.has(i-1));
      el.toggleAttribute('data-end',active && !answer.has(i+1));
      const target = preview ? el : el.querySelector('button');
      if (active) target?.setAttribute('aria-description','Player');
      else if (target?.getAttribute('aria-description')==='Player') target.removeAttribute('aria-description');
    });
  }
  function paint(state,pos) {
    const heard = pos?.mark?.response, choice = state.choice;
    const waiting = pos && !pos.counting && ((choice?.revision||0)!==(heard?.revision||0) || choice?.mode!==heard?.mode);
    const turn = heard?.turn, next = heard?.next && pos.beat === pos.beats-1;
    const call = next ? heard.next+' next':turn;
    const guide = choice?.guide && (heard?.guide ?? state.canGuide);
    const label = call || (waiting ? 'Queued' : heard?.reason ? 'Original' :
      guide ? 'Guide' : state.lesson ? 'Improvise' : names[choice?.mode] || 'Improvise');
    const btn = state.button;
    const queue = waiting ? state.looping() ? 'Queued for the next pass.' : 'Queued for the next Play.' : '';
    const message = queue || reasons[heard?.reason] ||
      (choice?.guide && !guide ? 'The piano guide follows the four practice chords.' : '') || (turn ? turn+' · '+heard.span+' bars'+(next ? ' · '+call : '') : '');
    if (btn.dataset.label !== label || state.message !== message) {
      btn.dataset.label = label;
      btn.querySelector('.iv-btn-t').textContent = label;
      btn.setAttribute('aria-label','Band response · '+label+(queue && turn ? ' · '+queue : ''));
      btn.toggleAttribute('data-turn',!!turn);
      btn.toggleAttribute('data-queued',!!waiting);
      btn.title = queue || reasons[heard?.reason] || 'Band response';
    }
    btn.toggleAttribute('data-active', !!(choice?.mode && !heard?.reason));
    btn.toggleAttribute('data-listening', !!window.IntervalListen?.getDiagnostics?.().active);
    const current = !waiting && heard?.mode==='trade' ? heard.barInTurn : null;
    if (state.message !== message || state.turn !== turn || state.current !== current) {
      state.current = current;
      state.turn = turn;
      state.message = message;
      state.notify?.(message);
    }
  }
  const previewing = (jam,state) => jam.pending?.response===state;
  function refresh(jam,state) {
    const active = previewing(jam,state) ? jam.pending.listening && window.IntervalBand.previewing==='handoff' : jam.bandOn();
    state.paint(active && window.IntervalBand.position());
  }
  function mkLiveEl(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const c of kids.flat()) {
      if (c == null || c === false) continue;
      el.append(c instanceof Node ? c : document.createTextNode(String(c)));
    }
    return el;
  }
  // The visual follows the same pass as the fretboard. The scheduler can already
  // be on a different arrangement when the last beat reaches the speakers.
  const setText = (el, text) => { if (el.textContent !== text) el.textContent = text; };
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const ease = t => t*t*(3-2*t);
  const heightOf = midi => midi==null ? .52 : .51 - .36*Math.tanh((midi-62)/14);
  const pitchName = pin => {
    if (!pin) return '';
    if (pin.midi==null) return 'Attack';
    const n = Math.round(pin.midi);
    return ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][n%12]+(Math.floor(n/12)-1);
  };
  function plot(size) {
    return mkLiveEl('span', { class: 'ir-plot ' + size, 'aria-hidden': 'true' },
      mkLiveEl('canvas'), mkLiveEl('i'));
  }



  // Grid velocities are in cells per second. The coarser simulation grid
  // carries momentum, the finer one carries premultiplied fluorescent dye.
  // Visual reference: Pavel Dobryakov's WebGL Fluid Simulation.
  // https://github.com/PavelDoGreat/WebGL-Fluid-Simulation
  const vertex = `#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1 ? 2. : 0.,gl_VertexID==2 ? 2. : 0.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`;
  const common = `#version 300 es
    precision highp float;
    precision highp sampler2D;
    in vec2 uv;
    layout(location=0) out vec4 frag;
    uniform sampler2D A,B,C,D,E,tones,bed,surfaceLight;
    uniform float dt,night,elapsed;
    uniform float playing;
    uniform vec2 grid;
    uniform vec3 cells;
    uniform vec3 exchange;
    uniform vec4 brush;
    uniform int count;
    uniform vec4 notes[12];
    uniform int rings;
    uniform vec3 voices[8];
    uniform vec2 inflection[8],sweep[8];
    uniform vec2 excitation[8]; // prompt and delayed light, independent of jet velocity
    uniform vec2 strokeShape[12],stringMotion[8]; // focus & stroke, pitch speed & reversal
    vec2 delta(int i) {
      return (uv-notes[i].xy)*vec2(grid.x/grid.y,1.);
    }
    // The sign of a note only steers the jet. Advect the four musical
    // concentrations independently so two overlapping curls keep their hues.
    uniform float strikes[12],lights[8];
    uniform vec3 mood; // major/minor light, ensemble drive, tension
    uniform int roles;
    vec4 weights(float code){return vec4(equal(vec4(code),vec4(0.,1.,2.,3.)));}
    vec2 bands(float code){
      return code<0.?vec2(.5):code<1.5?vec2(1.,0.):vec2(0.,1.);
    }
    float massOf(vec4 dye){return dye.r+dye.g;}
    vec3 hueOf(vec4 w,float h){
      float n=dot(w,vec4(1.));
      w*=w;
      w/=max(1e-10,dot(w,vec4(1.)));
      vec3 gold=mix(vec3(.99,.119,.002),vec3(1.,.76,.047),h);
      vec3 rose=mix(vec3(.83,.002,.136),vec3(1.,.116,.118),h);
      vec3 cyan=mix(vec3(.001,.132,.78),vec3(.008,.86,.98),h);
      vec3 violet=mix(vec3(.17,.004,.88),vec3(.52,.075,1.),h);
      vec3 silver=mix(vec3(.15,.123,.097),vec3(.95,.899,.76),h);
      return mix(silver,w.x*gold+w.y*rose+w.z*cyan+w.w*violet,smoothstep(.0002,.007,n));
    }
    vec3 spectrum(vec4 dye,vec4 w){
      float k=clamp(dye.b/max(.0001,massOf(dye))*.91+.09*massOf(dye),0.,1.);
      return hueOf(w,k*k)*massOf(dye)*(1.21+.93*k);
    }
    float aimY(int i){
      // Retain the sign of a melodic interval, even above the centre
      // of the tank. A repeated note rolls across the previous stroke.
      float slope=notes[i].w;
      float neutral=(.52-notes[i].y)*2.2+.65*sin(elapsed*8.);
      float line=mix(neutral,slope*1.42,smoothstep(0.,.23,abs(slope)));
      return mix(line,strokeShape[i].y*.49,abs(strokeShape[i].y));
    }
    vec3 directLight(){
      vec3 sum=vec3(0.);
      for(int i=0;i<rings;i++){
        vec2 p=(uv-voices[i].xy)*vec2(grid.x/grid.y,1.);
        p.y-=inflection[i].x*p.x*.48;
        float s=excitation[i].x+.70*excitation[i].y;
        vec3 hue=hueOf(weights(lights[i]),.79);
        sum+=hue*s*(1.+.36*inflection[i].y)*.74*exp(-dot(p,p)*250.);
      }
      return sum;
    }
    // A coloured highlight can saturate one channel well before it
    // reaches display white. Meter the core independently of scattered
    // light so a wide halo cannot burn out an adjacent, darker fold.
    float peakOf(vec3 rgb){return max(rgb.r,max(rgb.g,rgb.b));}
    vec3 develop(vec3 core,vec3 halo){
      vec3 energy=max(vec3(0.),core+halo);
      float peak=peakOf(energy);
      float direct=peakOf(core);
      float veil=peakOf(halo);
      // Keep low exposures on the existing toe. Use a wider shoulder
      // at bright edges. The local contrast term is bounded and needs
      // no previous frame, including on a seek or a silent review.
      float key=dot(core,vec3(.2126,.7152,.0722));
      float signal=mix(direct,key,.32);
      float contrast=signal/(signal+1.9*veil+.12);
      float high=smoothstep(.23,1.46,signal);
      float t=2.61*peak*(1.+high*(.32+.92*contrast));
      float response=pow(t,1.28);
      vec3 chroma=energy/max(.00001,peak);
      // A long shoulder lets isolated glints touch white while
      // keeping colour differences in very bright, broad highlights.
      float shoulder=1.+max(0.,signal-.42)*(.27+.35*contrast);
      float white=1.-1./(shoulder*shoulder);
      vec3 c=mix(chroma,sqrt(chroma),.46*white);
      c=mix(c,vec3(1.),white*white);
      return pow(c*(response/(1.+response)),vec3(.51));
    }
    vec4 expose(vec3 energy){
      vec3 radiance=max(vec3(0.),energy);
      vec3 c=pow(1.-exp(-radiance*1.35),vec3(.49));
      float peak=max(c.r,max(c.g,c.b));
      float dust=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      vec3 backing=mix(vec3(.022,.020,.018),c,smoothstep(0.,.13,peak));
      return vec4(backing+.006*dust,1.);
    }
  `;
  // Kinematic viscosity in tank heights squared per second. Dissolved
  // ink and water share a velocity. High concentrations resist strain,
  // while the thinning tips recover the mobility of clear water.
  const viscosity=`
    float nu(float rho){
      float f=rho/(.48+rho);
      return .000016+.00118*f*f;
    }
  `;
  const layers=36;
  // Cubic cells in a six-column atlas. Atlas addressing clamps to the centres of
  // the edge voxels so filtering cannot bleed between adjacent layers.
  const atlas = `
    const vec2 tiles=vec2(6.,${layers/6}.);
    vec2 plane(vec2 xy,float i){
      vec2 tile=vec2(mod(i,tiles.x),floor(i/tiles.x));
      return (tile+clamp(xy,.5/cells.xy,1.-.5/cells.xy))/tiles;
    }
  `;
  const volume = atlas+`
    vec3 cell(){
      vec2 t=uv*tiles,tile=floor(t);
      return vec3(fract(t)*cells.xy,tile.x+tiles.x*tile.y+.5);
    }
    vec4 sample3(sampler2D src,vec3 p){
      vec2 xy=p.xy/cells.xy;
      float h=clamp(p.z-.5,0.,cells.z-1.);
      float lo=floor(h);
      return mix(texture(src,plane(xy,lo)),texture(src,plane(xy,min(lo+1.,cells.z-1.))),fract(h));
    }
    vec4 voxel(sampler2D src,vec3 p){
      return texture(src,plane(p.xy/cells.xy,clamp(floor(p.z),0.,cells.z-1.)));
    }
    const vec3 X=vec3(1,0,0), Y=vec3(0,1,0), Z=vec3(0,0,1);
    // The cross-section tilts with the interval. Bend the lip in the
    // plane of the nozzle, before transport, so the faster side rolls
    // over its neighbour. Both velocity and pigment use the same mouth.
    // A single mouth for the vortex and the pigment inside it.
    float mouthRadius(int i,float power){
      return (.044+.093*power)*(1.-.32*strokeShape[i].x);
    }
    vec3 nozzle(int i){
      vec4 note=notes[i];
      float side=sign(note.z);
      float turn=note.x-(side>0.?0.:.5);
      float aim=turn<.079?1.:turn>.414?-1.:side;
      return normalize(vec3(.79*aim,.89*aimY(i)+.24*(1.-abs(note.w)),.63));
    }
    vec3 section(vec3 d,vec3 axis,float scale,float phase){
      vec3 right=normalize(cross(axis,Z));
      vec3 up=cross(right,axis);
      float h=dot(d,axis);
      vec2 r=vec2(dot(d,right),dot(d,up))/scale;
      // A slightly elliptical starting jet with an uneven rim.
      float wave=.13*sin(3.8*r.x+phase)*cos(2.7*r.y-phase);
      r.x+=.18*r.y*r.y+.084*sin(r.y*3.4+phase);
      return vec3(r*vec2(.91,1.13),h/scale+wave-.13*r.y);
    }
  `;
  // Per-cell optical depth of each dye in three broad spectral bands.
  // Slab z=0 is the lamp, z=cells.z the water/air boundary. March both
  // ways in cell units using the same refractive index and extinction.
  const optics = volume+`
    const float water=1.333;
    const vec2 slant=vec2(.32,-.39);
    float indexOfDye(vec2 m){
      float rho=m.x+m.y;
      return water+.052*rho/(.60+rho);
    }
    vec3 thickness(vec2 m){
      return m.x*vec3(.108,.184,.307)+m.y*vec3(.308,.181,.102);
    }
    // Transverse optical momentum n*d.xy along a ray in varying n.
    // dz is positive distance along the chosen direction of travel.
    vec2 travel(inout vec2 k,vec4 medium,float dz,out float ds){
      float n=indexOfDye(medium.rg);
      float kz=sqrt(max(.25,n*n-dot(k,k)));
      ds=dz*n/kz;
      vec2 stepK=ds*medium.ba;
      vec2 dxy=(k+.5*stepK)*(dz/kz);
      k+=stepK;
      return dxy;
    }
  `;

  // Trace the paths once per mesh vertex. Layer 0 is the internal
  // reflection. The other angles sample a passive reflective cover
  // above the pool. They leave the water and re-enter at a different
  // patch of the same wave. Neither path supplies any light of its own.
  // The camera is tilted into the tank. The music plane stays registered
  // to the score. A freshly lifted curl, a deeper fold and the bed each
  // have their own parallax through the moving water above them.
  const tank=`
    const vec2 sight=vec2(-.113,.342);
    const float bottom=.84;
    const float clearDepth=.181;
    vec3 incidentEye(){
      vec2 k=1.333*normalize(vec3(sight,1.)).xy;
      return vec3(k,-sqrt(1.-dot(k,k)));
    }
    vec2 slopeOf(vec3 ray){return ray.xy/max(.18,-ray.z);}
  `;
  const angles=tank+`
    vec3 direction(int layer,vec2 point){
      // Integrate the finite overhead reflector with a fan of directions.
      // Reproject from the same patch for the bed and submerged receivers.
      vec2 slope=layer==0?vec2(0.):layer==1?vec2(.201,-.108):
                 layer==2?vec2(-.331,.189):layer==3?vec2(-.053,-.19):vec2(.082,.35);
      if(layer>0)slope+=vec2(.29,.34)*(point-.5);
      return normalize(vec3(slope,1.));
    }
  `;
  const paths=optics+angles+`
    layout(location=1) out vec4 launch;
    layout(location=2) out vec4 bend;
    vec3 normalAt(vec2 q){
      vec2 dx=vec2(.5/grid.x,0.),dy=vec2(0.,.5/grid.y);
      vec2 slope=vec2(texture(A,q-dx).r-texture(A,q+dx).r,
                      texture(A,q-dy).r-texture(A,q+dy).r);
      return normalize(vec3(.5*slope,1.));
    }
    // Fresnel power reflectance for unpolarised light, including TIR.
    float reflectance(float ci,float eta){
      float ct=sqrt(max(0.,1.-eta*eta*(1.-ci*ci)));
      vec2 a=vec2(ci*eta,ci),b=vec2(ct,ct*eta);
      vec2 r=(a-b)/max(a+b,vec2(.0001));
      return dot(r,r)*.5;
    }
    void main(){
      vec2 size=grid*2.,id=floor(gl_FragCoord.xy);
      int layer=int(id.y/(size.y+1.));
      vec2 start=vec2(id.x,id.y-float(layer)*(size.y+1.))/size;
      vec2 shape=vec2(grid.y/grid.x,1.);
      vec2 q=start;
      vec3 n=normalAt(q),up=direction(layer,q);
      float R=reflectance(max(0.,dot(n,up)),water);
      vec3 ray=reflect(up,n);
      float flux=R;
      if(layer!=0){
        vec3 air=refract(up,-n,water);
        // Two legs across the air gap, including the change in elevation
        // between the exit and entry points. Fade unresolved grazing rays.
        vec2 stepXY=shape*air.xy/max(.23,air.z);
        float h1=texture(A,q).r/size.y;
        q=start+stepXY*(.174-2.*h1);
        q=start+stepXY*(.174-h1-texture(A,q).r/size.y);
        n=normalAt(q);
        air.z=-air.z;
        float ci=max(0.,-dot(n,air));
        ray=refract(air,n,1./water);
        float weight=layer==1?.068:layer==2?.042:layer==3?.044:.035;
        // Re-entry through a sloping patch clips the visible part of the
        // aperture. Let the illuminated footprint change with this wave.
        float facet=smoothstep(.35,.99,.68+14.*dot(n.xy,up.xy));
        flux=weight*(.14+1.68*facet)*(1.-R)*(1.-reflectance(ci,1./water))*smoothstep(.23,.54,-air.z);
        vec2 border=min(q,1.-q)*grid/grid.y;
        flux*=smoothstep(0.,.036,min(border.x,border.y));
      }
      flux*=smoothstep(.22,.54,-ray.z);
      // March back through the same index gradients seen by the camera.
      // Extinction and distance travelled are different at each landing.
      float h=texture(A,q).r/size.y;
      float centre=clearDepth+.5*cells.z/cells.y;
      vec2 p=q*cells.xy+cells.y*((clearDepth+h)*slopeOf(ray)-centre*sight);
      vec2 k=water*ray.xy;
      vec2 column=vec2(0.);
      for(int j=0;j<${layers/3};j++){
        float ds;
        vec2 mid=p+1.5*k/sqrt(max(.25,water*water-dot(k,k)));
        vec4 m=texture(B,plane(mid/cells.xy,cells.z-2.-3.*float(j)));
        if(any(lessThan(mid,vec2(0.)))||any(greaterThan(mid,cells.xy)))m=vec4(0.);
        p+=travel(k,m,3.,ds);
        column+=ds*m.rg;
        // Retain the actual intersection and transmittance halfway
        // through the pigment. A roll can bend or screen part of a ray.
        if(j==${layers/6-1})bend=vec4(p/cells.xy-start,exp(-thickness(column).rb));
      }
      float height=bottom+h;
      float dz=bottom-clearDepth-cells.z/cells.y;
      vec2 heading=k/sqrt(max(.25,water*water-dot(k,k)));
      vec2 hit=p/cells.xy+shape*(dz*heading-(bottom-centre)*sight);
      vec3 absorb=thickness(column)+vec3(.38,.17,.08)*height*length(vec3(heading,1.));
      frag=vec4(hit-start,flux*exp(-absorb.rb));
      launch=vec4(q-start,flux,h);
    }`;

  // The free surface carries the reflections. Below it the clear strata
  // affect refraction and flow, without drawing tracer contours.
  const waterLight=tank+`
    vec2 aspectScale(){return vec2(grid.y/grid.x,1.);}
    vec3 waterNormal(sampler2D heights){
      vec2 slope=vec2(textureOffset(heights,uv,ivec2(-1,0)).r-textureOffset(heights,uv,ivec2(1,0)).r,
                      textureOffset(heights,uv,ivec2(0,-1)).r-textureOffset(heights,uv,ivec2(0,1)).r);
      return normalize(vec3(.5*slope,1.));
    }
    // Finite angular extent of the daylight source at the receiver.
    vec4 causticAt(sampler2D receiver,vec2 p){
      // Integrate a soft aperture in receiver texels. Overlapping
      // bilinear footprints avoid a dotted edge along a thin fold.
      vec2 d=1./vec2(textureSize(receiver,0));
      vec4 c=vec4(0.);
      for(int y=0;y<4;y++)for(int x=0;x<4;x++){
        vec2 a=vec2(x,y)-1.5;
        vec2 weight=mix(vec2(.396),vec2(.104),step(vec2(1.),abs(a)));
        vec2 pxy=sign(a)*mix(vec2(.743),vec2(2.69),step(vec2(1.),abs(a)));
        c+=texture(receiver,p+d*pxy)*(weight.x*weight.y);
      }
      return c;
    }
    vec3 floorLight(vec2 hit,float focus){
      vec2 p=hit-.5;
      float strip=smoothstep(3.6,5.8,grid.x/grid.y);
      float sun=.145+.855*exp(-1.94*(p.x+.18)*(p.x+.18)-4.3*(p.y-.28)*(p.y-.28));
      float depth=1.06-.41*p.y+.21*p.x;
      // Use the same warm neutral surround as the Jam chart. The water
      // transmits room light. Reserve the strong hues for the played notes.
      vec3 stone=mix(vec3(.56,.52,.445),vec3(.040,.037,.032),night);
      vec3 path=exp(-depth*vec3(.29,.235,.214));
      vec3 fill=mix(vec3(.08,.078,.073),vec3(.0045,.0041,.0038),night);
      float beam=clamp(focus,0.,8.)*(1.-.41*mood.y);
      vec3 direct=mix(vec3(.89,.956,1.),vec3(1.,.954,.85),mood.x);
      float ambient=mix(.36+.15*strip,.185+.012*strip,night);
      vec3 ground=stone*path*(ambient+direct*sun*(.24+.07*mood.y)*beam);
      ground+=direct*mix(.053,.0072,night)*sun*max(0.,beam-1.56);
      return ground+fill*(1.-.62*path);
    }
    // Reflect an extended sky and its brighter horizon at the air-water
    // boundary. Integrate the narrowest highlight over a pixel footprint.
    float interfaceFresnel(vec3 n){
      // Unpolarised Fresnel reflection at the moving air-water interface.
      float ci=clamp(dot(-incidentEye(),n),.0,1.);
      float ct=sqrt(1.-(1.-ci*ci)/(1.333*1.333));
      float rs=(ci-1.333*ct)/(ci+1.333*ct);
      float rp=(1.333*ci-ct)/(1.333*ci+ct);
      return .5*(rs*rs+rp*rp);
    }
    vec3 skyLight(vec3 n){
      vec2 r=reflect(incidentEye(),n).xy-sight*1.18+vec2(.14,-.21)*(uv-.5);
      vec2 dir=vec2(.447,-.894);
      vec2 q=vec2(dot(dir,r),dot(vec2(-dir.y,dir.x),r));
      float width=.012+.82*fwidth(q.x);
      float edge=exp(-pow(abs(q.x-.096)/width,2.))*.018/width;
      float sky=exp(-56.*(q.x+.20)*(q.x+.20)-7.*q.y*q.y);
      float sun=exp(-850.*dot(q-vec2(.138,.056),q-vec2(.138,.056)));
      float F=interfaceFresnel(n);
      float glint=exp(-315.*(q.x-.193)*(q.x-.193)-26.*(q.y+.19)*(q.y+.19));
      return F*(vec3(.86,.9,.96)*(.036+.33*sky)+vec3(1.,.977,.908)*
        (mix(2.45,.69,night)*edge*exp(-57.*q.y*q.y)+mix(5.4,1.65,night)*sun+.32*glint));
    }
  `;
  // Midpoint traces of the upper and lower currents. The orbital
  // component of a surface wave changes direction across the layer.
  const waterPath=`
    vec4 currents(vec2 p){
      vec4 v=texture(B,p);
      return vec4(.87*v.xy+.62*v.zw,.46*v.xy-.31*v.zw)*dt/grid.xyxy;
    }
    vec4 trace(vec4 path){
      return uv.xyxy-vec4(currents(uv-.5*path.xy).xy,currents(uv-.5*path.zw).zw);
    }
  `;
  const fluidPasses = {
    // A pair of transparent tracer concentrations in the upper and
    // lower currents. This initial stratification is evaluated once.
    origin:`
    float veil(vec2 p){
      // Backtrace through finite-core swirls to start in motion without
      // spending dozens of simulation frames on a cold open.
      vec2 q=p;
      for(int j=0;j<14;j++){
        float f=float(j);
        vec2 centre=vec2(.62*(f-6.5)+.19*sin(f*4.2),.37*sin(f*2.45));
        vec2 d=q-centre;
        float rad=.31+.13*cos(f*2.25);
        float spin=4.45*cos(f*3.28)*exp(-dot(d,d)/(rad*rad));
        q=centre+d*cos(spin)+vec2(-d.y,d.x)*sin(spin);
      }
      for(int i=0;i<6;i++){
        float f=float(i);
        float k=2.65*exp2(.88*f);
        vec2 u=vec2(.8,-.6),v=vec2(.6,.8);
        q=vec2(dot(u,q),dot(v,q));
        q+=vec2(sin(k*q.y+1.71*f),cos(k*q.x-.75*f))*(.84-.054*f)/k;
      }
      float a=4.7*q.x+8.12*q.y;
      float b=5.6*q.x-2.62*q.y;
      float t=sin(a)+.54*cos(b)+.25*sin(1.59*b-1.4*a);
      return .048+.51*smoothstep(-.95,1.1,t)+.26*exp(-7.*t*t)
        +.21*smoothstep(-.58,.82,sin(3.51*a+sin(3.12*b)));
    }
    void main(){
      vec2 p=(uv-.5)*vec2(grid.x/grid.y,1.);
      frag=vec4(veil(p),veil(vec2(1.38,-.9)+p.yx*.91),0.,1.);
    }`,
    // Average the velocity over the area of a clear parcel before
    // backtracing. Short eddies still advect the fine dye directly.
    current:`
    void main(){
      vec4 mean=vec4(0.);
      for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
        vec2 q=uv+1.54*vec2(i,j)/grid;
        float w=(2.-abs(float(i)))*(2.-abs(float(j)));
        mean+=w*vec4(texture(A,q).xy,texture(B,q).ba);
      }
      frag=mean*.0625;
    }`,
    waterCarry:waterPath+`
    void main(){
      vec4 from=trace(currents(uv));
      frag=vec4(texture(A,from.xy).r,texture(A,from.zw).g,0.,1.);
    }`,
    waterCorrect:waterPath+`
    float limitAt(vec2 q,int i,float value){
      vec2 size=vec2(textureSize(A,0));
      vec2 p=(floor(q*size-.5)+.5)/size;
      vec4 v=vec4(texture(A,p)[i],textureOffset(A,p,ivec2(1,0))[i],
                  textureOffset(A,p,ivec2(0,1))[i],textureOffset(A,p,ivec2(1,1))[i]);
      return clamp(value,min(min(v.x,v.y),min(v.z,v.w)),max(max(v.x,v.y),max(v.z,v.w)));
    }
    void main(){
      vec4 path=currents(uv);
      vec4 from=trace(path);
      vec2 reverse=vec2(texture(C,uv+path.xy).r,texture(C,uv+path.zw).g);
      vec2 value=texture(C,uv).rg+.46*(texture(A,uv).rg-reverse);
      value=vec2(limitAt(from.xy,0,value.r),limitAt(from.zw,1,value.g));
      // Slow exchange with the surrounding reservoir replaces losses to
      // numerical diffusion, well below the decay rate of played pigment.
      vec2 edge=uv*(1.-uv);
      vec2 shift=vec2(sin(.21*elapsed+uv.y*2.),cos(.19*elapsed+uv.x*3.));
      vec2 replenishment=texture(D,uv+.28*edge*shift*vec2(grid.y/grid.x,1.)).rg;
      frag=vec4(mix(value,replenishment,1.-exp(-dt*.20)),0.,1.);
    }`,
    // Start with clear water. A spectrum of incident pressure seeds the
    // free surface once. Subsequent motion integrates velocity and height.
    swell:`
    void main(){
      vec2 p=(uv-.5)*vec2(grid.x/grid.y,1.);
      float h=0.,v=0.;
      p+=.059*vec2(sin(3.41*p.y-1.7*p.x),cos(3.7*p.x+1.4*p.y));
      for(int i=0;i<14;i++){
        // Give a shallow Jam strip longer waves, so a highlight remains
        // legible when the floor is only a few dozen screen pixels tall.
        float f=float(i),k=mix(5.7,4.18,smoothstep(3.6,5.8,grid.x/grid.y))*exp2(.335*f);
        vec2 dir=vec2(cos(2.41*f+1.14),sin(2.41*f+1.14));
        float phase=k*dot(p,dir)+f*1.77;
        float band=exp(-.065*(f-7.6)*(f-7.6));
        float a=(.018+.067*band)*grid.y/(k*(1.+.059*f));
        h+=a*sin(phase);
        v-=a*.19*k*cos(phase);
      }
      frag=vec4(h,v,0.,0.);
    }`,
    curl:`
    void main(){
      float w=textureOffset(A,uv,ivec2(1,0)).y-textureOffset(A,uv,ivec2(-1,0)).y
        -textureOffset(A,uv,ivec2(0,1)).x+textureOffset(A,uv,ivec2(0,-1)).x;
      frag=vec4(.5*w,0.,0.,1.);
    }`,
    // Keep the small rolls at the edge of a viscous plume. Trace a
    // predictor forward and back and bound the correction at its foot.
    predict:`
    void main(){
      vec2 v=texture(A,uv).xy;
      vec2 mid=texture(A,uv-v*.5*dt/grid).xy;
      frag=vec4(texture(A,uv-mid*dt/grid).xy,0.,1.);
    }`,
    // Midpoint advection and vorticity confinement. The pressure solve
    // converts each directed jet into a pair of rolling vortices.
    move:volume+`
    uniform sampler2D predictor;
    void main(){
      vec2 v=texture(A,uv).xy;
      vec2 mid=texture(A,uv-v*.5*dt/grid).xy;
      #ifdef COMPACT
      v=texture(A,uv-mid*dt/grid).xy;
      #else
      vec2 foot=uv-mid*dt/grid;
      vec2 p0=(floor(foot*grid-.5)+.5)/grid;
      vec2 a=texture(A,p0).xy,b=textureOffset(A,p0,ivec2(1,0)).xy;
      vec2 c=textureOffset(A,p0,ivec2(0,1)).xy,d=textureOffset(A,p0,ivec2(1,1)).xy;
      vec2 back=texture(A,uv+v*.5*dt/grid).xy;
      vec2 error=v-texture(predictor,uv+back*dt/grid).xy;
      vec2 adv=texture(predictor,uv).xy;
      float blend=.37-.27*smoothstep(1.4,6.,dt*length(v));
      v=clamp(adv+blend*error,min(min(a,b),min(c,d)),max(max(a,b),max(c,d)));
      #endif
      v*=exp(-.39*dt);
      vec2 slope=vec2(abs(textureOffset(B,uv,ivec2(1,0)).x)-abs(textureOffset(B,uv,ivec2(-1,0)).x),
        abs(textureOffset(B,uv,ivec2(0,1)).x)-abs(textureOffset(B,uv,ivec2(0,-1)).x));
      float curl=texture(B,uv).x;
      // Limit confinement in quiet water. This stops minute pressure
      // errors from growing into ripples along every filament.
      float turbulence=smoothstep(.082,.40,length(v)/grid.y);
      float confine=mix(.62,17.+3.*exchange.y,turbulence)*dt*curl/(1.+abs(curl)*.005);
      #ifndef COMPACT
      // Reciprocal drag from the centre of the pressure-projected
      // volume. The 2D grid carries the finest visible striations.
      vec2 current=sample3(C,vec3(uv,.5)*cells).xy*grid/cells.xy;
      v=mix(v,current,1.-exp(-dt*.49));
      #endif
      v+=confine*vec2(slope.y,-slope.x)/max(.001,length(slope));
      // Surface drift entrains ink. Projection removes compression but
      // leaves the rotational part and the drag around the plumes.
      vec2 currentTop=texture(D,uv).ba;
      v+=dt*(.68+.52*mood.y)*currentTop;
      // Weak buoyancy in the stratified solvent. Light and dense parcels
      // exchange momentum before the pressure projection.
      vec2 parcel=texture(E,uv).rg;
      v.y+=dt*grid.y*(parcel.y-parcel.x)*.041;
      vec2 scale=vec2(grid.x/grid.y,1.);
      vec2 q=(uv-.5)*scale;
      // Closed, opposing circulations supply the slow current. Both the
      // resting water and the ink pass through the same pressure solve.
      for(int i=0;i<9;i++){
        float j=float(i);
        vec2 centre=vec2((j+.5)/9.,.5+.28*sin(j*4.23+.27*elapsed));
        vec2 r=(uv-centre)*scale;
        float rad=.22+.11*cos(j*5.73+elapsed*.19);
        float spin=cos(j*3.05+.46*sin(elapsed*.24+j));
        v+=dt*grid.y*spin*(.108+.106*mood.y)*vec2(-r.y,r.x)/rad*exp(-dot(r,r)/(rad*rad));
      }
      float seam=exp(-6.*q.x*q.x);
      v.x-=dt*grid.y*.35*seam*exchange.x;
      for(int i=0;i<count;i++){
        vec2 p=delta(i);
        float strength=abs(notes[i].z);
        float side=sign(notes[i].z);
        float radius=(.035+.098*strength)*(1.-.32*strokeShape[i].x)*mix(1.,1.28,smoothstep(3.,5.,scale.x));
        float phase=notes[i].x-(side>0.?0.:.5);
        float direction=phase<.082?1.:phase>.418?-1.:side;
        vec2 jet=normalize(vec2(direction,aimY(i)));
        vec2 across=vec2(-jet.y,jet.x);
        vec2 d=vec2(dot(p,jet),dot(p,across))/radius;
        d.y+=.46*(parcel.x-parcel.y)+.17*d.x*d.x*side;
        float f=exp(-dot(d*d,vec2(.86,1.43)));
        // The sheared edges roll up before the denser core turns. A
        // narrower secondary pair pulls entrained water into the roll.
        for(int j=0;j<2;j++){
          float edge=j==0?1.:-1.;
          vec2 r=d-vec2(.11+.28*edge*sin(1.61*elapsed),edge*(.41+.13*notes[i].w));
          v+=grid.y*(1.65+9.1*strength)*edge*(across*r.x-jet*r.y)*exp(-6.4*dot(r,r));
        }
        float lift=(.79+5.38*strength+.64*strength*mood.z);
        v+=grid.y*f*lift*(jet+side*.68*vec2(-p.y,p.x)/radius);
        // A counter-rotating pair rolls the two edges back into the jet.
        for(int j=0;j<2;j++){
          float signY=j==0?-1.:1.;
          vec2 r=d-vec2(.53,signY*.74);
          v+=grid.y*lift*.91*signY*(across*r.x-jet*r.y)*exp(-2.*dot(r,r));
        }
        vec2 other=p-vec2(side*.5*scale.x,0.);
        v+=grid.y*strength*2.7*vec2(-other.y,other.x)*exp(-dot(other,other)*16.);
      }
      for(int i=0;i<rings;i++){
        vec2 p=(uv-voices[i].xy)*scale-sweep[i];
        float jet=abs(voices[i].z)*exp(-dot(p,p)*129.);
        v+=dt*grid.y*jet*(vec2(4.9,1.9*inflection[i].x+14.*stringMotion[i].x)+sweep[i]*83.);
      }
      if(brush.w!=0. || brush.z!=0.){
        vec2 p=(uv-brush.xy)*scale;
        v+=grid.y*exp(-dot(p,p)*97.)*brush.zw;
      }
      ivec2 cell=ivec2(gl_FragCoord.xy);
      if(cell.x==int(grid.x)-1) v.x=0.;
      if(cell.y==int(grid.y)-1) v.y=0.;
      frag=vec4(clamp(v,vec2(-6.*grid.y),vec2(6.*grid.y)),0.,1.);
    }`,
    // Implicit viscous stress on the fine grid. Each link exchanges
    // momentum along its axis only. Opposite forces cancel, so rigid
    // translation and rotation survive while shearing motion dissipates.
    // The axial/diagonal weights give an isotropic Laplacian on the
    // divergence-free field. Solve both components together before pressure.
    viscous:viscosity+`
    void main(){
      vec2 rhs=texture(A,uv).xy;
      float centre=nu(massOf(texture(C,uv)));
      mat2 block=mat2(1.);
      for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
        if(x==0 && y==0)continue;
        vec2 d=vec2(x,y),p=uv+d/grid;
        if(any(lessThan(p,vec2(0.)))||any(greaterThan(p,vec2(1.))))continue;
        float mu=.5*(centre+nu(massOf(texture(C,p))));
        float k=dt*grid.y*grid.y*mu*(x*y==0?2.:.5);
        block+=k*outerProduct(d,d);
        rhs+=d*(k*dot(d,texture(B,p).xy));
      }
      vec2 v=inverse(block)*rhs;
      frag=vec4(v*step(gl_FragCoord.xy,grid-1.),0.,1.);
    }`,
    divergence:`
    void main(){
      vec2 v=texture(A,uv).xy;
      float l=gl_FragCoord.x<1. ? 0. : textureOffset(A,uv,ivec2(-1,0)).x;
      float b=gl_FragCoord.y<1. ? 0. : textureOffset(A,uv,ivec2(0,-1)).y;
      frag=vec4(v.x-l+v.y-b,0.,0.,1.);
    }`,
    // Solve the pressure Poisson equation with clamped (Neumann) edges.
    jacobi:`
    void main(){
      float sum=textureOffset(A,uv,ivec2(-1,0)).x+textureOffset(A,uv,ivec2(1,0)).x+
        textureOffset(A,uv,ivec2(0,-1)).x+textureOffset(A,uv,ivec2(0,1)).x;
      frag=vec4(.25*(sum-texture(B,uv).x),0.,0.,1.);
    }`,
    project:`
    void main(){
      vec2 grad=vec2(textureOffset(B,uv,ivec2(1,0)).r,textureOffset(B,uv,ivec2(0,1)).r)
        -texture(B,uv).r;
      frag=vec4(texture(A,uv).xy-grad,0.,1.);
    }`,
    carry:`
    void main(){
      vec2 drift=texture(C,uv).ba*.64;
      vec2 path=(texture(B,uv).xy+drift)*dt/grid;
      frag=texture(A,uv-(texture(B,uv-path*.5).xy+drift)*dt/grid);
    }`,
    // MacCormack correction with a local limiter keeps fine boundaries
    // intact as dye is stretched, without adding colour at a discontinuity.
    pigment:`
    void main(){
      vec2 drift=texture(D,uv).ba*.64;
      vec2 path=(texture(B,uv).xy+drift)*dt/grid;
      vec2 back=uv-(texture(B,uv-path*.5).xy+drift)*dt/grid;
      vec4 reverseStep=texture(C,uv+(texture(B,uv+path*.5).xy+drift)*dt/grid);
      // Limit reverse correction where a fast jet has crossed several
      // velocity cells. Avoid frozen pinholes in the hottest folds.
      float correction=mix(.47,.21,smoothstep(1.,4.,length(path*grid)));
      vec4 paint=texture(C,uv)+correction*(texture(A,uv)-reverseStep);
      vec2 size=vec2(textureSize(A,0));
      vec2 p=(floor(back*size-.5)+.5)/size;
      vec4 a=texture(A,p), b=textureOffset(A,p,ivec2(1,0));
      vec4 c=textureOffset(A,p,ivec2(0,1)), d=textureOffset(A,p,ivec2(1,1));
      paint=clamp(paint,min(min(a,b),min(c,d)),max(max(a,b),max(c,d)));
      // RG carry broad absorption bands, B the hot fraction and A
      // excitation. In the second layer all four channels are pigments.
      float mass=roles==1?dot(paint,vec4(1.)):massOf(paint);
      paint*=exp(-dt*(.49+.69*smoothstep(.14,1.1,mass)));
      if(roles==0)paint.a*=exp(-dt*(playing>0.?4.19:2.2));
      for(int i=0;i<count;i++) {
        vec2 p=delta(i);
        float power=abs(notes[i].z);
        float radius=(.029+.089*power)*(1.-.32*strokeShape[i].x)*mix(1.,1.34,smoothstep(3.,5.,grid.x/grid.y));
        vec2 along=normalize(vec2(sign(notes[i].z),aimY(i)));
        vec2 local=vec2(dot(p,along),dot(p,vec2(-along.y,along.x)))/radius;
        // Stretch and fold the injected cross-section along the
        // local current. The narrow return stream rims the main jet.
        float shear=dot(texture(B,uv).xy/grid.y,vec2(-along.y,along.x));
        local.y+=.33*shear;
        float r=dot(local*local,vec2(.81,1.86));
        float hue=clamp(.47+notes[i].y*.89-.39*r+.26*notes[i].w+.27*local.y,.01,1.);
        float mantle=local.y+.39*sin(local.x*2.64+shear)-.26*notes[i].w;
        // The two reservoirs are advected by different orbital currents.
        // Sample both at the opening, never as a pattern on the image.
        vec2 swirl=texture(E,uv).rg-.47;
        mantle+=.34*swirl.x-.19*swirl.y;
        float jet=exp(-.78*local.x*local.x-6.1*mantle*mantle);
        float lip=mantle+.24+.05*shear;
        float jetEdge=exp(-1.3*local.x*local.x-116.*lip*lip);
        // A folded sheet with two thinner streams shed from the lip.
        // Transport these concentrations with the ink, including heat.
        float sheet=mantle-.19+.087*cos(3.8*local.x+shear);
        float thread=exp(-.77*local.x*local.x-174.*sheet*sheet);
        float returnFlow=exp(-1.7*r-87.*pow(abs(sheet-.39),2.));
        float shoulder=mantle+.61+.17*sin(5.57*local.x+.63*shear);
        float lace=exp(-73.*shoulder*shoulder-1.31*local.x*local.x);
        // Seed two slender threads at the outer shear layer.
        // The projected flow carries them away from the rising core.
        float tail=local.y-.17*shear+.16*sin(3.17*local.x+shear);
        float peel=abs(tail)-(.77+.12*local.x-.13*local.x*local.x);
        float shed=exp(-.59*local.x*local.x-188.*peel*peel);
        float density=(.58+3.46*power)*(.12*exp(-1.23*r)+.32*jet+jetEdge+.83*thread+.61*returnFlow+.41*lace+.39*shed);
        density*=exp(.79*swirl.x-.51*swirl.y);
        hue+=.43*thread-.31*returnFlow+.28*lace+.49*swirl.x;
        hue=clamp(hue+.45*jetEdge-.24*jet,.02,1.);
        float heat=(.16+1.57*power*power)*(.44+1.18*thread+1.65*jetEdge+.55*returnFlow+.72*lace+1.26*shed);
        paint+=density*(roles==1?weights(strikes[i]):vec4(bands(strikes[i]),hue,heat));
      }
      vec2 scale=vec2(grid.x/grid.y,1.);
      for(int i=0;i<rings;i++){
        vec2 p=(uv-voices[i].xy)*scale-sweep[i];
        float r=dot(p,p);
        vec2 origin=p+sweep[i];
        vec2 axis=normalize(sweep[i]+vec2(.015,.006));
        float a=dot(p,axis),b=dot(p,vec2(-axis.y,axis.x));
        // A held note feeds a fine stream through the slower outer
        // column. The flow bends its core at the mouth of the jet.
        vec2 vel=texture(B,uv).xy/grid.y;
        float side=dot(vel,vec2(-axis.y,axis.x));
        // Integrate the narrow stream over the distance swept during
        // this step. Add the variance of the path to its Gaussian width
        // and conserve the amount of pigment across refresh rates.
        float along=dot(vel,axis);
        float mid=a-.5*dt*along;
        float phase=54.*mid+(elapsed-.5*dt)*6.;
        float filament=b-(.026+.5*dt)*side-.009*sin(phase);
        float swept=dt*(side-.009*cos(phase)*(54.*along+6.));
        float variance=1.+(13600./6.)*swept*swept;
        vec2 feed=vec2(dot(origin,axis),dot(origin,vec2(-axis.y,axis.x)));
        feed.y+=.23*feed.x*sin(36.*feed.x+phase*.17)+.0035*side;
        float mouth=exp(-feed.x*feed.x*607.-feed.y*feed.y*3470.);
        float stream=exp(-mid*mid*258.-filament*filament*14700./variance)*inversesqrt(variance);
        float lip=filament+.017+.007*sin(76.*mid+phase);
        float split=exp(-mid*mid*312.-lip*lip*32800./variance)*inversesqrt(variance);
        float density=dt*abs(voices[i].z)*(exp(-a*a*218.-b*b*798.)*5.4
          +mouth*9.+stream*29.+split*17.);
        float hue=clamp(voices[i].y+.33+inflection[i].x*.23+sin(elapsed*8.)*.32-r*46.,.02,1.);
        float heat=.58+.89*stream+.96*split+(.68+abs(stringMotion[i].x)*.56)*mouth;
        heat*=.16+.84*smoothstep(.02,.63,excitation[i].x+.75*excitation[i].y);
        paint+=density*(roles==1?weights(lights[i]):vec4(bands(lights[i]),hue,heat));
      }
      if(brush.w!=0. || brush.z!=0.){
        vec2 p=(uv-brush.xy)*scale;
        float mass=min(.82,.5*length(brush.zw))*exp(-dot(p,p)*249.);
        float warmth=.53+.42*sin(elapsed*6.2)+p.y*5.;
        if(roles==0)paint+=mass*vec4(.5,.5,clamp(warmth,0.,1.),1.);
      }
      frag=paint/max(1.,(roles==1?dot(paint,vec4(1.)):massOf(paint))*.15);
    }`,
    // Transport elevation, vertical speed and orbital velocity together.
    // The waves then propagate relative to the moving fluid below them.
    surfaceFlow:`
    void main(){
      vec2 d=texture(B,uv).xy;
      vec2 u=.23*d/(1.+length(d)/(.74*grid.y))+.46*texture(A,uv).ba;
      vec2 mid=uv-.5*dt*u/grid;
      d=texture(B,mid).xy;
      u=.23*d/(1.+length(d)/(.74*grid.y))+.46*texture(A,mid).ba;
      frag=texture(A,uv-dt*u/grid);
    }`,
    // Height and its time derivative, in grid units. Step the damped
    // wave equation under the CFL bound, even after a missed frame.
    ripple:volume+viscosity+`
    void main(){
      vec4 state=texture(A,uv);
      vec2 h=state.rg;
      vec2 lap=textureOffset(A,uv,ivec2(1,0)).rg+textureOffset(A,uv,ivec2(-1,0)).rg+
        textureOffset(A,uv,ivec2(0,1)).rg+textureOffset(A,uv,ivec2(0,-1)).rg-4.*h;
      float speed=grid.y*(.168+.098*mood.y);
      // Surface tension adds the negative biharmonic term. Use the
      // same grid spacing and stable substep as the gravity waves.
      float farH=textureOffset(A,uv,ivec2(2,0)).x+textureOffset(A,uv,ivec2(-2,0)).x+
        textureOffset(A,uv,ivec2(0,2)).x+textureOffset(A,uv,ivec2(0,-2)).x;
      float corners=textureOffset(A,uv,ivec2(1,1)).x+textureOffset(A,uv,ivec2(-1,1)).x+
        textureOffset(A,uv,ivec2(1,-1)).x+textureOffset(A,uv,ivec2(-1,-1)).x;
      float capillary=farH+2.*corners-8.*lap.x-12.*h.x;
      // Wind pressure, two long swells and capillary chop. Only this
      // external stress is prescribed. It never enters the image directly.
      vec2 p=(uv-.5)*vec2(grid.x/grid.y,1.);
      float t=elapsed, wind=0.;
      float frequency=mix(1.,.734,smoothstep(3.6,5.8,grid.x/grid.y));
      p+=.061*vec2(sin(3.41*p.y-1.7*p.x+.35*t),cos(3.7*p.x+1.4*p.y-.31*t));
      for(int i=0;i<12;i++){
        float f=float(i), k=5.7*frequency*exp2(.364*f);
        vec2 dir=vec2(cos(2.41*f+1.14),sin(2.41*f+1.14));
        float phase=k*dot(p,dir)+1.77*f-.19*k*t;
        float energy=exp(-.11*(f-7.7)*(f-7.7));
        wind-=cos(phase)*(.0026+.0088*energy+.002*mood.y+.002*mood.z);
        // A second wind direction changes gradually across the pool.
        // Adjacent wavelengths beat together, breaking up standing rows.
        float angle=2.71*f+.73;
        vec2 r=vec2(cos(angle),sin(angle));
        float freq=frequency*(23.+f*2.41);
        float offset=1.25*sin(4.1*dot(p,vec2(-r.y,r.x))+.43*t+f);
        float breeze=freq*(dot(p,r)-(.176+.013*sin(f*4.51))*t)+offset;
        wind-=cos(breeze)*(.0059+.0023*mood.y);
      }
      float force=wind*grid.y;
      #ifndef COMPACT
      float up=voxel(B,vec3(uv*cells.xy,cells.z-2.5)).z*grid.y/cells.y;
      force+=up*1.86;
      #endif
      vec2 d=(uv-brush.xy)*vec2(grid.x/grid.y,1.);
      force+=dot(d,brush.zw)*grid.y*32.*exp(-dot(d,d)*172.);
      // Drag from the shearing flow below, and loading by dense ink.
      float rho=massOf(texture(C,uv));
      vec2 slope=.5*vec2(textureOffset(A,uv,ivec2(1,0)).x-textureOffset(A,uv,ivec2(-1,0)).x,
                          textureOffset(A,uv,ivec2(0,1)).x-textureOffset(A,uv,ivec2(0,-1)).x);
      vec2 current=texture(D,uv).xy;
      float depth=grid.y*.13;
      vec2 drift=state.ba-dt*speed*speed/depth*slope;
      drift+=dt*(.084+.19*min(1.,rho))*(current-drift);
      drift*=exp(-dt*.98);
      force-=.036*grid.y*rho/(1.+rho)+.44*h.x;
      force-=.075*dot(current,slope);
      // The same viscosity preferentially damps short, steep ripples.
      // Limit the explicit damping step independently of the frame rate.
      float diffusion=min(.073,dt*(3.6+.61*grid.y*grid.y*nu(rho)));
      // Nine-point gravity stencil reduces grid-aligned ripples.
      // Keep high-frequency dispersion in the surface tension term.
      float gravity=lap.x+(corners-4.*h.x-2.*lap.x)/6.;
      h.y=(h.y+dt*(speed*speed*(gravity-.084*capillary)+force)+diffusion*lap.y)*exp(-dt*(1.01+.35*min(1.,rho)));
      for (int i=0;i<count;i++) {
        vec2 q=delta(i);
        float power=abs(notes[i].z);
        float r=dot(q,q)/pow((.012+.027*power)*(1.-.24*strokeShape[i].x),2.);
        // Two zero-net-volume pressures. Resolve the fine indentation
        // over at least two cells so a quiet pick cannot excite aliasing.
        float width=max(2./grid.y,(.006+.009*power)*(1.-.19*strokeShape[i].x));
        float tip=dot(q,q)/(width*width);
        float impact=(r-1.)*exp(-r);
        float fine=(tip-1.)*exp(-tip);
        h.y+=grid.y*power*((.39+.48*power)*impact+(.26+.34*power)*fine);
      }
      // A moving string displaces water in opposite directions on
      // either side of its path. Reversals shed a small capillary ring.
      for(int i=0;i<rings;i++) {
        vec2 q=(uv-voices[i].xy)*vec2(grid.x/grid.y,1.)/.031;
        float r=dot(q,q);
        float wake=stringMotion[i].x*q.y*4.5+stringMotion[i].y*(r-1.)*7.5;
        h.y+=dt*grid.y*abs(voices[i].z)*wake*exp(-r);
      }
      h.x+=dt*h.y;
      frag=vec4(h,clamp(drift,vec2(-depth),vec2(depth)));
    }`,
    // Restore local rotational energy lost to interpolation. Use the
    // curl of the submerged flow, including the two vertical planes.
    curl3:volume+`
    void main(){
      vec3 p=cell();
      vec3 x=voxel(A,p+X).xyz-voxel(A,p-X).xyz;
      vec3 y=voxel(A,p+Y).xyz-voxel(A,p-Y).xyz;
      vec3 z=voxel(A,p+Z).xyz-voxel(A,p-Z).xyz;
      vec3 spin=.5*vec3(y.z-z.y,z.x-x.z,x.y-y.x);
      frag=vec4(spin,length(spin));
    }`,
    // The volume moves independently in depth. Couple its mid-plane to
    // the finer dye sheet and drive vortex rings at each real attack.
    drift:volume+viscosity+`
    void main(){
      vec3 p=cell(), q=p/cells;
      vec3 v0=texture(A,uv).xyz;
      vec3 back=p-dt*sample3(A,p-.5*dt*v0).xyz;
      vec3 v=sample3(A,back).xyz;
      // Blend a first-order covector pullback into the midpoint trace
      // to reduce circulation loss. Limit stretching near the mouth
      // before the pressure solve removes the gradient component.
      vec3 ux=voxel(A,p+X).xyz-voxel(A,p-X).xyz;
      vec3 uy=voxel(A,p+Y).xyz-voxel(A,p-Y).xyz;
      vec3 uz=voxel(A,p+Z).xyz-voxel(A,p-Z).xyz;
      vec3 pull=.5*dt*vec3(dot(v,ux),dot(v,uy),dot(v,uz));
      v-=pull*min(.24,.083*length(v)/(.01+length(pull)));
      v*=exp(-dt*.89);
      vec3 grad=vec3(voxel(E,p+X).a-voxel(E,p-X).a,voxel(E,p+Y).a-voxel(E,p-Y).a,
                     voxel(E,p+Z).a-voxel(E,p-Z).a);
      vec3 spin=texture(E,uv).xyz;
      vec3 roll=cross(grad,spin)*inversesqrt(.016+dot(grad,grad));
      float rho=massOf(texture(C,uv));
      v+=min(.30,dt*9.3)*roll/(1.+1.11*rho);
      float z=q.z-.5;
      vec2 flow=(texture(B,q.xy).xy+texture(D,q.xy).ba*q.z)*cells.xy/grid;
      v.xy+=(1.-exp(-dt*(2.19-8.35*z*z)))*(flow-v.xy);
      vec4 previous=texture(C,uv);
      // A spent, dense fold sinks through the surface current.
      v.z+=dt*cells.y*(previous.b*.82-.46*rho/(1.+.58*rho));
      v.y+=dt*cells.y*(previous.b*.035-.008*rho);
      for(int i=0;i<count;i++){
        // A deformed Gaussian vortex drives the jet forward at the
        // centre and rolls the outer lip back through the water.
        vec3 d=vec3((q.xy-notes[i].xy)*vec2(grid.x/grid.y,1.),(z+.132)*cells.z/cells.y);
        float side=sign(notes[i].z), strength=abs(notes[i].z);
        vec3 axis=nozzle(i);
        float radius=mouthRadius(i,strength)*mix(1.,1.32,smoothstep(3.,5.,grid.x/grid.y));
        vec3 r=section(d,axis,radius,elapsed*2.7);
        vec3 across=(d-axis*dot(axis,d))/radius;
        float rr=dot(r.xy,r.xy);
        float start=exp(-1.23*rr-3.25*r.z*r.z);
        vec3 ring=axis*(1.-1.23*rr)+across*(3.25*r.z);
        vec3 swirl=cross(axis,across)*(.23+.21*r.y);
        v+=cells.y*strength*start*(3.52*ring+swirl*side);
      }
      for(int i=0;i<rings;i++){
        // As the head separates, a narrower wake entrains water. The
        // travelling mouth follows the note's articulation into the curl.
        vec2 delta=(q.xy-voices[i].xy)*vec2(grid.x/grid.y,1.);
        vec3 d=vec3(delta-.31*sweep[i],(z+.147)*cells.z/cells.y);
        vec3 axis=normalize(vec3(.48*sign(voices[i].z)+sweep[i].x*2.,.46+sweep[i].y*2.+1.2*stringMotion[i].x,.85));
        float h=dot(d,axis);
        vec3 r=(d-h*axis)/.049;
        float rr=dot(r,r);
        float jet=exp(-rr-143.*h*h)*abs(voices[i].z);
        v+=dt*cells.y*jet*(axis*(1.-rr)+r*(7.*h)+.38*cross(axis,r))*7.8;
      }
      if(dot(brush.zw,brush.zw)>0.){
        vec3 d=vec3((q.xy-brush.xy)*vec2(grid.x/grid.y,1.),z*cells.z/cells.y);
        v+=cells.y*exp(-dot(d,d)*120.)*vec3(.46*brush.zw,.28);
      }
      vec3 weight=smoothstep(vec3(.5),vec3(2.5),min(p,cells-p));
      frag=vec4(clamp(v*weight,vec3(-cells.y),vec3(cells.y)),nu(rho)*cells.y*cells.y);
    }`,
    // The coarser 3D grid uses two bounded half steps. The 18 neighbours
    // include diagonals in all three planes. The link projectors sum to
    // 6 I, hence the per-link cap below 1/6 even on a missed frame.
    viscous3:volume+`
    vec3 stress(vec4 v,vec3 p,vec3 d){
      vec3 q=p+d;
      if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,cells)))return vec3(0.);
      vec4 w=voxel(A,q);
      float k=min(.158,.25*dt*(v.a+w.a));
      return d*(k*dot(w.xyz-v.xyz,d)/dot(d,d));
    }
    void main(){
      vec3 p=cell();
      vec4 v=texture(A,uv);
      vec3 dv=vec3(0.);
      for(int i=-1;i<=1;i+=2){
        vec3 x=X*float(i), y=Y*float(i), z=Z*float(i);
        dv+=stress(v,p,x)+stress(v,p,y)+stress(v,p,z);
        dv+=stress(v,p,x+Y)+stress(v,p,x-Y)+stress(v,p,y+Z)+stress(v,p,y-Z)
           +stress(v,p,z+X)+stress(v,p,z-X);
      }
      frag=vec4((v.xyz+dv)*step(p,cells-1.),v.a);
    }`,
    flux:volume+`
    void main(){
      vec3 p=cell(),v=texture(A,uv).xyz;
      float l=p.x<1.?0.:voxel(A,p-X).x;
      float b=p.y<1.?0.:voxel(A,p-Y).y;
      float k=p.z<1.?0.:voxel(A,p-Z).z;
      frag=vec4(v.x-l+v.y-b+v.z-k,0.,0.,1.);
    }`,
    pressure3:volume+`
    void main(){
      vec3 p=cell();
      float sum=voxel(A,p+X).r+voxel(A,p-X).r+voxel(A,p+Y).r+
        voxel(A,p-Y).r+voxel(A,p+Z).r+voxel(A,p-Z).r;
      frag=vec4((sum-texture(B,uv).r)/6.,0.,0.,1.);
    }`,
    project3:volume+`
    void main(){
      vec3 p=cell();
      vec3 grad=vec3(voxel(B,p+X).r,voxel(B,p+Y).r,voxel(B,p+Z).r)-texture(B,uv).r;
      frag=vec4(texture(A,uv).xyz-grad,0.);
    }`,
    // Reverse-correct the transported concentrations in 3D. The local
    // extrema bound rejects overshoot across a fast or very thin fold.
    advect3:volume+`
    void main(){
      vec3 p=cell();
      vec3 mid=sample3(B,p-.5*dt*texture(B,uv).xyz).xyz;
      frag=sample3(A,p-dt*mid);
    }`,
    suspend:volume+`
    void main(){
      vec3 p=cell(),q=p/cells;
      vec3 v=texture(B,uv).xyz;
      vec3 back=p-dt*sample3(B,p-.5*dt*v).xyz;
      vec3 ahead=p+dt*sample3(B,p+.5*dt*v).xyz;
      vec4 old=texture(A,uv), moving=texture(D,uv);
      vec4 approx=moving+.44*(old-sample3(D,ahead));
      vec3 cellSize=vec3(cells.xy*tiles/vec2(textureSize(A,0)),1.);
      vec3 base=(floor(back/cellSize-.5)+.5)*cellSize;
      vec4 lo=moving,hi=moving;
      for(int i=0;i<8;i++){
        vec4 s=voxel(A,base+cellSize*vec3(i&1,(i>>1)&1,i>>2));
        lo=min(lo,s);
        hi=max(hi,s);
      }
      vec4 mist=clamp(approx,lo,hi);
      // Weak molecular mixing. Keep the explicit diffusion step below
      // the 3D stability bound, independently of display refresh.
      vec3 dx=X*cellSize.x,dy=Y*cellSize.y;
      vec4 sum=voxel(D,p+dx)+voxel(D,p-dx)+voxel(D,p+dy)+voxel(D,p-dy)+voxel(D,p+Z)+voxel(D,p-Z);
      mist=mix(mist,sum/6.,min(.32,dt*1.1/(1.+massOf(mist))));
      float z=q.z-.5;
      vec2 aspect=vec2(grid.x/grid.y,1.);
      // The resolved flow shears the fine layer through the volume.
      // Excitation decays much faster than the two pigment densities.
      vec2 slip=clamp(v.xy/cells.xy,vec2(-.43),vec2(.43));
      vec4 layer=texture(C,q.xy-.52*z*slip);
      // A rising jet rolls the young centre up and over the sinking rim.
      // Keep this source inside the slab even at the velocity limit.
      float heat=layer.b/max(.02,massOf(layer));
      float fold=z-clamp(.37*(heat-.56)+.22*v.z/cells.y,-.34,.32);
      float source=exp(-fold*fold*97.)*(1.-smoothstep(.35,.49,abs(z)));
      // The sheet replenishes a narrow source. Away from it the dye
      // is carried by the 3D velocity, free to cross over the source.
      mist.rg*=exp(-dt*(1.24+.43*smoothstep(.25,1.,massOf(mist))));
      mist.rg+=layer.rg*source*(exchange.z>.5?.8:1.-exp(-dt*1.81));
      // Heat in B provides buoyancy. A is short-lived, optically
      // excited pigment. It travels with this parcel even after release.
      mist.ba*=exp(-vec2(4.2,8.6)*dt);
      mist.b+=layer.a*source*(exchange.z>.5?.48:dt*1.8);
      for(int i=0;i<count;i++) {
        vec3 d=vec3((q.xy-notes[i].xy)*aspect,(p.z-cells.z*.368)/cells.y);
        vec3 axis=nozzle(i);
        float s=abs(notes[i].z);
        float radius=mouthRadius(i,s)*mix(1.,1.32,smoothstep(3.,5.,aspect.x));
        vec3 r=section(d,axis,radius,elapsed*2.7);
        float rr=dot(r.xy,r.xy);
        float lip=r.z+.64*rr-.41;
        float cap=exp(-9.2*lip*lip-.65*rr*rr);
        float stem=exp(-4.8*rr-2.5*r.z*r.z);
        float skirt=exp(-41.*(lip+.45)*(lip+.45)-2.9*(rr-.59)*(rr-.59));
        float column=massOf(layer);
        float hit=s*(1.57*cap+.91*stem+.72*skirt)*(.75+1.19*column/(.61+column));
        mist.rg+=hit*bands(strikes[i]);
        mist.b+=((.50+.46*s)+stem*.6)*hit;
        mist.a+=hit*(.21+.64*s)*(.54+stem+.28*cap);
      }
      for(int i=0;i<rings;i++) {
        vec3 d=vec3((q.xy-voices[i].xy)*aspect,(p.z-cells.z*.357)/cells.y);
        vec3 wake=d-vec3(.31*sweep[i],.0);
        float amount=abs(voices[i].z)*dt*(.68*exp(-dot(d,d)*396.)+exp(-dot(wake,wake)*313.));
        mist.b+=amount*(4.4+2.*inflection[i].y+1.5*abs(stringMotion[i].x));
        vec2 power=excitation[i];
        vec3 core=d-vec3(.08*sweep[i],.025);
        mist.a+=dt*(power.x*21.*exp(-dot(core,core)*1110.)+
                    power.y*6.1*exp(-dot(wake,wake)*246.));
        mist.rg+=amount*4.85*bands(lights[i]);
      }
      if(dot(brush.zw,brush.zw)>0.){
        // A silent stroke displaces and tints the volume immediately,
        // even if the first drag sample lands between simulation steps.
        vec3 d=vec3((q.xy-brush.xy)*aspect,z*cells.z/cells.y);
        // The thin core of the jet acts as a lens. The wider entrained
        // plume carries a smaller concentration, absorbing less light.
        float r=dot(d,d);
        float amount=min(1.,length(brush.zw)*.5)*(.053*exp(-r*245.)+1.23*exp(-r*4100.));
        mist+=amount*vec4(.61,.61,.52,.14);
      }
      frag=min(mist,vec4(2.5,2.5,3.,1.));
    }`,
    // Colour follows the three-dimensional flow. At each depth pigment
    // can be occluded or carried away from the fine central sheet.
    pigment3:volume+`
    void main(){
      vec3 p=cell(),q=p/cells;
      vec3 v=texture(B,uv).xyz;
      vec3 back=p-dt*sample3(B,p-.5*dt*v).xyz;
      vec4 old=sample3(A,back);
      vec2 shift=clamp(v.xy/cells.xy,vec2(-.43),vec2(.43));
      vec4 fresh=texture(C,q.xy-.52*(q.z-.5)*shift);
      vec4 m=texture(D,uv);
      float rho=massOf(m);
      float f=dot(fresh,vec4(1.));
      float history=dot(old,vec4(1.));
      float fraction=f/(.003+f);
      float pickup=1.-exp(-dt*(.86+5.3*m.b));
      // Fill new parcels at once. Diffusion through older, denser layers
      // leaves a deeper trail when a note changes harmonic function.
      float feed=max(pickup,1.-history/max(.001,rho))*fraction;
      // Inject the note's actual harmonic colour in the submerged
      // mouth too, including parcels outside the thin sheet.
      vec4 w=mix(old/max(.00001,history),fresh/max(.00001,f),feed);
      vec4 injected=vec4(0.);
      vec2 shape=vec2(grid.x/grid.y,1.);
      for(int i=0;i<count;i++){
        vec3 d=vec3((q.xy-notes[i].xy)*shape,(p.z-cells.z*.368)/cells.y);
        injected+=weights(strikes[i])*exp(-dot(d,d)*95.)*abs(notes[i].z);
      }
      for(int i=0;i<rings;i++){
        vec3 d=vec3((q.xy-voices[i].xy)*shape,(p.z-cells.z*.357)/cells.y);
        injected+=weights(lights[i])*exp(-dot(d,d)*190.)*dt*abs(voices[i].z)*7.;
      }
      float total=dot(injected,vec4(1.));
      if(total>.0001)w=mix(w,injected/total,max(1.-dot(w,vec4(1.)),min(1.,total/(rho+.001))));
      frag=w*rho;
    }`,
    // Carry two overlapping maps of where the moving water came
    // from. Store displacement in cell units to preserve precision.
    // Reseed each at zero weight, half a period apart, before persistent
    // stretch folds the sample footprint below the resolution of the grid.
    ancestry:volume+`
    void main(){
      vec3 p=cell(),stepV=dt*sample3(B,p-.5*dt*texture(B,uv).xyz).xyz;
      vec3 from=clamp(p-stepV,vec3(.5),cells-.5);
      vec4 prev=sample3(A,from);
      float phase=fract(elapsed*1.62+.5*float(roles));
      vec3 travelled=p-from+prev.xyz;
      if(phase<dt*1.62)travelled=vec3(0.);
      // The high pass of the projected current measures the energy
      // available for unresolved motion. Preserve a short wake.
      vec3 avg=voxel(B,p-X).xyz+voxel(B,p+X).xyz+voxel(B,p+Y).xyz+
               voxel(B,p-Y).xyz+voxel(B,p-Z).xyz+voxel(B,p+Z).xyz;
      float energy=length(texture(B,uv).xyz-avg/6.);
      frag=vec4(travelled,max(energy,prev.a*exp(-dt*4.)));
    }`,
    // Reconstruct unresolved strands once in fluid space. Both the
    // illumination paths and the camera encounter the same folds. The
    // offset follows the local 3D velocity, including the rising jet.
    fibres:volume+`
    // Small eddies in material coordinates. Each component of a
    // mode is independent of its own axis (zero divergence). Warp
    // the higher octave to break up aligned structures in the return.
    vec3 eddies(vec3 q){
      vec3 a=sin(q.yzx)+cos(q.zxy*1.24);
      vec3 b=sin(q.yzx*1.89+2.1)+cos(q.zxy*1.78+.36);
      return a+.42*b;
    }
    vec4 filament(vec3 p,vec4 history){
      vec3 x=(p-history.xyz)*(105./cells.y);
      vec3 f=eddies(x*.245);
      vec3 y=x+1.46*f;
      vec3 g=eddies(.53*y);
      return vec4(f+.43*g,sin(y.z*.74+.84*g.z+.37*g.x));
    }
    void main(){
      vec3 p=cell();
      vec4 ink=texture(A,uv);
      if(massOf(ink)<.0001){frag=vec4(0.);return;}
      vec4 a=texture(D,uv),b=texture(E,uv);
      float ratio=.5-.5*cos(6.2831853*elapsed*1.62);
      vec4 motion=mix(filament(p,b),filament(p,a),ratio);
      float strength=mix(b.a,a.a,ratio);
      float amplitude=strength/(.68+strength);
      vec3 displaced=p+motion.xyz*(.19+1.26*amplitude)*(cells.y/105.);
      ink=sample3(A,displaced);
      float rho=massOf(ink);
      vec3 v=sample3(B,displaced).xyz/cells.y;
      float z=p.z/cells.z-.5;
      vec2 slip=vec2(v.x,v.y)+v.z*vec2(.3,-.21);
      vec2 offset=(vec2(-.021,.012)*z-.09*slip*z)*vec2(cells.y/cells.x,1.);
      vec4 fine=texture(C,displaced.xy/cells.xy+offset);
      float thread=massOf(fine);
      float contrast=thread/(.24+thread);
      float factor=clamp(.42+1.15*contrast+.63*fine.b/(.092+thread),.40,1.85);
      float cloud=smoothstep(.006,.22,rho);
      float wisp=.81+.53*amplitude*motion.w;
      float filament=exp(-12.*pow(abs(motion.w+.31),2.));
      float veil=1.-smoothstep(.045,.61,rho);
      ink.rg*=mix(1.09+.16*motion.w,wisp+.91*filament,veil);
      ink.rg*=(.69+1.06*cloud)*mix(1.,factor,smoothstep(.0,.066,rho));
      // Resolve excitation in the thin folded streams as well as in
      // the coarse jet. Sample their light at the same displaced point.
      float charge=fine.a/(.35+thread);
      float fresh=ink.a/(.13+rho);
      ink.a*=.76+.62*filament+.49*charge;
      ink.a+=charge*min(rho,.92)*(.23+.62*fresh);
      frag=ink;
    }`,
    medium:optics+`
    float n(vec3 p){
      // A weak index change across the two clear strata bends both
      // incident and returning rays, including just outside a plume.
      vec2 w=texture(B,p.xy/cells.xy).rg;
      return indexOfDye(voxel(A,p).rg)+.007*(mix(w.g,w.r,p.z/cells.z)-.5);
    }
    void main(){
      vec3 p=cell();
      vec2 grad=.5*vec2(n(p+X)-n(p-X),n(p+Y)-n(p-Y));
      frag=vec4(texture(A,uv).rg,grad);
    }`,
    // Each cell is the endpoint of one initially parallel incident ray.
    // Store lateral deflection from clear water and integrated dye mass.
    // Sampling at slab centres keeps moving shadows attached to the dye.
    illuminate:optics+`
    void main(){
      vec3 target=cell();
      vec2 xy=target.xy-target.z*slant;
      vec2 k=water*normalize(vec3(slant,1.)).xy;
      vec2 column=vec2(0.);
      for(int j=0;j<${layers};j++){
        float left=target.z-float(j);
        if(left<=0.)break;
        float dz=min(1.,left), ds;
        vec2 mid=xy+.5*dz*k/sqrt(max(.25,water*water-dot(k,k)));
        vec4 m=texture(A,plane(mid/cells.xy,float(j)));
        if(any(lessThan(mid,vec2(0.)))||any(greaterThan(mid,cells.xy)))m=vec4(0.);
        xy+=travel(k,m,dz,ds);
        column+=ds*m.rg;
      }
      frag=vec4(xy-target.xy,column);
    }`,
    // Project a refracted mesh into every receiver layer. The inverse
    // area measures focusing. Folded triangles add light in the caustic.
    focus:optics+`
    flat in vec2 tile;
    in vec2 mass;
    void main(){
      vec2 receiver=gl_FragCoord.xy/cells.xy;
      vec2 x=dFdx(uv)*cells.xy, y=dFdy(uv)*cells.xy;
      if(any(notEqual(floor(receiver),tile)))discard;
      float gain=clamp(abs(x.x*y.y-x.y*y.x),.0,5.);
      float layer=tile.x+tile.y*tiles.x+.5;
      vec2 origin=uv+slant*(.5*cells.z-layer)/cells.xy;
      vec3 lamp=mix(vec3(.79,.86,1.04),vec3(1.04,.975,.84),mood.x)*(.21+.08*mood.y);
      float pump=0.;
      // Project each sounding aperture through the liquid. Align the
      // chief ray to the pitch at the centre of the clear tank.
      for(int i=0;i<rings;i++){
        vec2 p=(origin-voices[i].xy)*vec2(grid.x/grid.y,1.);
        p.y-=p.x*(inflection[i].x*.28+stringMotion[i].x*.65);
        float r=dot(p,p);
        // The initial aperture is narrow. Its secondary emission
        // spreads along the moving current as the string rings out.
        vec2 power=excitation[i]*(1.+.18*inflection[i].y);
        vec2 tail=p-.26*sweep[i];
        pump+=power.x*(.33*exp(-92.*r)+2.06*exp(-812.*r))
             +power.y*(.69*exp(-58.*dot(tail,tail))+.54*exp(-324.*r));
      }
      frag=vec4(lamp*exp(-thickness(mass)),pump*exp(-dot(mass,vec2(.035,.042))))*gain;
    }`,
    // Single scattering of the backlight and local dye fluorescence.
    // Keep the diffusion coefficient alongside the source term.
    scatter:optics+tank+`
    void main(){
      vec4 m=texture(A,uv);
      vec3 incoming=texture(B,uv).rgb;
      float rho=m.r+m.g;
      vec4 w=texture(C,uv);
      vec3 dye=hueOf(w,.39);
      vec3 flare=mix(hueOf(w,.84),vec3(1.),.06);
      if(rho<.00002){frag=vec4(0.,0.,0.,1.);return;}
      // The moving overhead caustic lights both the dye and the water.
      // Its penumbra increases with distance from the focal plane.
      vec3 q=cell()/cells;
      vec2 spot=q.xy+.043*q.z*vec2(-.67,1.)*vec2(grid.y/grid.x,1.);
      float focused=texture(D,spot).r;
      // An oblique key and a broader fill traverse separate parcels.
      // Compute optical depth in ink space before integrating the eye ray.
      vec3 p=q*cells;
      vec3 key=normalize(vec3(-.84,.68,.48));
      vec2 path=vec2(0.),fill=vec2(0.);
      float reach=min(23.,(cells.z-p.z)/key.z);
      for(int i=0;i<8;i++){
        float u=(float(i)+.5)/8.;
        path+=sample3(A,p+key*(u*u*reach)).rg*(.25*u*reach);
      }
      for(int i=0;i<4;i++){
        vec3 d=vec3(1.,-.26,.56)*(float(i)+.5)*2.8;
        fill+=voxel(A,p+d).rg*3.3;
      }
      vec3 direct=exp(-thickness(path)*1.21);
      vec3 bounce=exp(-thickness(fill));
      vec3 grad=vec3(massOf(voxel(A,p-X))-massOf(voxel(A,p+X)),
                     massOf(voxel(A,p-Y))-massOf(voxel(A,p+Y)),
                     massOf(voxel(A,p-Z))-massOf(voxel(A,p+Z)));
      vec3 outward=grad*inversesqrt(dot(grad,grad)+.0016);
      float facing=clamp(dot(outward,key),0.,1.);
      float rim=max(0.,dot(outward,normalize(vec3(.86,-.29,-.51))));
      vec3 side=direct*(.046+2.62*facing*facing)*(.78+.22*min(focused,2.5));
      vec3 light=side+bounce*(.018+.44*rim*rim);
      // Integrate light arriving from excited pigment behind this
      // parcel. Extinction along the incident ray changes the phase
      // function, so a thin backlit fringe beams light toward the eye.
      vec3 back=normalize(vec3(-slant,-1.));
      float behind=min(21.,p.z/-back.z);
      vec3 tau=vec3(0.),shine=vec3(0.);
      for(int i=0;i<7;i++){
        float t=(float(i)+.5)/7.;
        vec3 point=p+back*(behind*t*t);
        vec4 src=sample3(A,point);
        float ds=behind*(2./7.)*t;
        vec3 depth=ds*thickness(src.rg);
        vec3 colour=hueOf(sample3(C,point),.83);
        vec3 beam=colour*(.52*src.b+.95*src.a);
        shine+=exp(-tau-.5*depth)*beam*(1.-exp(-.31*ds*massOf(src)));
        tau+=depth;
      }
      vec3 trans=exp(-tau);
      float clear=exp(-.46*rho)*dot(trans,vec3(.26,.55,.19));
      float g=mix(-.14,.785,clear);
      float mu=dot(back,normalize(vec3(sight,-1.)));
      float phase=(1.-g*g)/pow(max(.01,1.+g*g-2.*g*mu),1.5);
      vec3 shaft=phase*(incoming*.066+shine*.85);
      vec3 source=light*dye+shaft*(.14+.86*dye);
      // Shadowed folds remain luminous but the light from deeper
      // parcels is extinguished by the ink between them and the eye.
      float pump=texture(B,uv).a;
      float depth=p.z/cells.z;
      float core=exp(-19.*(depth-.415)*(depth-.415));
      // The submerged jet fluoresces close to the pick. Its wake is
      // less directional, and fades before the pigment loses density.
      float heat=.21*m.b+.84*m.a+pump*(.10+.47*core);
      float hot=heat*(.56+1.28*heat+.68*pump);
      vec3 emission=flare*hot*(.43+.19*bounce+.38*direct);
      emission+=mix(flare,vec3(1.),.16)*direct*pow(facing,5.)*(.044+.78*heat);
      // A thin region passes light farther. Limit the diffusion length
      // in clear water, where a diffusion model alone is ill-conditioned.
      float conductance=.34/(.34+.82*rho);
      // Diffuse the light actually removed from each spectral band.
      // Empty cells can carry indirect light but contribute no dye.
      frag=vec4((source+emission)*(1.-exp(-.224*rho)),conductance);
    }`,
    // Integrate the first bounce from other emitting folds. Three
    // opposing pairs of oblique rays sample the actual 3D source field.
    // Increasing steps cover the nearby curl and the wider cloud.
    interlight:optics+`
    vec3 gatherRay(vec3 p,vec3 dir){
      vec3 flux=vec3(0.),tr=vec3(1.);
      float distanceAlong=0.;
      for(int j=0;j<4;j++){
        float ds=1.4+float(j*j)*.61;
        vec3 at=p+dir*(distanceAlong+.5*ds);
        if(any(lessThan(at,vec3(0.)))||any(greaterThan(at,cells)))break;
        vec3 tau=ds*thickness(sample3(B,at).rg);
        vec3 halfStep=exp(-.5*tau);
        flux+=tr*halfStep*sample3(A,at).rgb*ds;
        tr*=halfStep*halfStep;
        distanceAlong+=ds;
      }
      return flux;
    }
    void main(){
      vec4 direct=texture(A,uv);
      vec2 dye=texture(B,uv).rg;
      if(dye.r+dye.g<.002){frag=direct;return;}
      vec3 p=cell();
      vec3 x=normalize(vec3(.84,.41,.36));
      vec3 y=normalize(cross(x,vec3(.21,-.61,.76)));
      vec3 z=cross(x,y);
      vec3 incident=gatherRay(p,x)+gatherRay(p,-x)+gatherRay(p,y)+
                    gatherRay(p,-y)+gatherRay(p,z)+gatherRay(p,-z);
      vec3 scattered=incident*(1.-exp(-thickness(dye)))*(.64/6.);
      frag=vec4(direct.rgb+scattered,direct.a);
    }`,
    // Implicit diffusion on the 6 faces of each voxel. Harmonic means
    // give equal and opposite fluxes even across concentration jumps.
    diffuse:volume+`
    vec4 face(vec3 q,float d){
      if(any(lessThan(q,vec3(0.)))||any(greaterThan(q,cells)))return vec4(0.,0.,0.,d);
      vec4 v=voxel(B,q);
      return vec4(v.rgb,1.)*(2.*d*v.a/(d+v.a));
    }
    void main(){
      vec3 p=cell();
      vec4 source=texture(A,uv);
      float d=source.a;
      vec4 sum=face(p+X,d)+face(p-X,d)+face(p+Y,d)+face(p-Y,d)+face(p+Z,d)+face(p-Z,d);
      frag=vec4((source.rgb+sum.rgb)/(1.+sum.a),d);
    }`,
    // Recover the fine three-dimensional density gradient after the
    // low-frequency diffusion solve. Resolve the edge of each roll in
    // the higher resolution concentration grid, before the camera march.
    shape:volume+tank+`
    void main(){
      vec3 p=cell();
      vec4 m=texture(A,uv);
      float rho=massOf(m);
      if(rho<.0004){frag=vec4(0.);return;}
      vec2 pitch=cells.xy*tiles/vec2(textureSize(A,0));
      vec3 dx=X*pitch.x,dy=Y*pitch.y;
      float l=massOf(voxel(A,p-dx)),r=massOf(voxel(A,p+dx));
      float b=massOf(voxel(A,p-dy)),t=massOf(voxel(A,p+dy));
      float down=massOf(voxel(A,p-Z)),up=massOf(voxel(A,p+Z));
      vec3 grad=vec3(l-r,b-t,pitch.x*(down-up));
      vec3 n=grad*inversesqrt(dot(grad,grad)+.00018);
      vec3 eye=normalize(vec3(-sight,1.));
      vec3 key=normalize(vec3(-.93,.74,.38));
      float wrap=clamp(.27+.84*dot(n,key),0.,1.);
      float edge=pow(1.-clamp(dot(n,eye),0.,1.),2.);
      float ridge=clamp((6.*rho-l-r-t-b-down-up)/(.052+rho),0.,1.);
      float cloud=smoothstep(.012,.152,rho);
      float relief=(.28+1.93*wrap*wrap)*(1.+.77*ridge);
      vec3 light=texture(B,uv).rgb;
      float heat=.46*m.b+.91*m.a;
      float mask=rho/(.015+massOf(texture(C,uv)));
      // Charge is resolved at the pigment resolution. Restore the
      // subcell variation lost in the coarser transport solve.
      float mean=texture(B,uv).a;
      float chargeRatio=clamp((.095+heat)/(.095+mean),.32,2.35);
      vec3 col=light*(.19+.81*relief)*min(mask,2.35)*chargeRatio*mix(.59,1.54,smoothstep(.45,1.85,chargeRatio));
      vec3 tint=light/(.002+max(light.r,max(light.g,light.b)));
      // Illumination is strongest where the rolled lip faces the
      // source and only a short path of dye separates it from the eye.
      float grazing=pow(clamp(1.-abs(dot(n,eye)),0.,1.),2.);
      float film=exp(-2.4*rho)*smoothstep(.005,.13,rho);
      col+=mix(tint,vec3(1.),.092)*film*(grazing+.18)*(.068+1.02*heat)*ridge;
      col+=mix(tint,vec3(1.),.13)*(.008+.061*heat)*wrap*wrap*edge*cloud;
      // A cone of camera rays converges just in front of the injection
      // plane. Filter radiance and its occluding mass in the same slab,
      // before compositing, so a distant fold cannot blur a near one.
      float z=1.-p.z/cells.z;
      float distanceToEye=clearDepth+z*cells.z/cells.y;
      float focus=clearDepth+.46*cells.z/cells.y;
      float coc=abs(distanceToEye-focus)/focus;
      float blur=smoothstep(.085,.63,coc);
      if(blur>.012){
        vec3 a=vec3(.96,.28,0.)*(.38+1.9*coc);
        vec3 b=vec3(-a.y,a.x,0.);
        vec3 wide=.25*(voxel(B,p+a)+voxel(B,p-a)+voxel(B,p+b)+voxel(B,p-b)).rgb;
        float soft=.25*(massOf(voxel(A,p+a))+massOf(voxel(A,p-a))+
                        massOf(voxel(A,p+b))+massOf(voxel(A,p-b)));
        col=mix(col,wide,.84*blur);
        rho=mix(rho,soft,.84*blur);
      }
      // A longer path in the clear water absorbs a little more red.
      frag=vec4(col*exp(-distanceToEye*vec3(.36,.26,.22)),rho);
    }`,
    radiance:volume+`
    void main(){
      vec3 direct=texture(A,uv).rgb;
      vec3 indirect=texture(B,uv).rgb;
      vec4 dye=texture(C,uv);
      frag=vec4(mix(direct,indirect,.34),.46*dye.b+.91*dye.a);
    }`,
    // Radiance leaving the coloured volume, before the water, sky or
    // lens contribute. Dense ink screens the light behind each voxel.
    escaping:optics+`
    void main(){
      vec3 light=vec3(0.),through=vec3(1.);
      for(int z=0;z<${layers};z++){
        vec2 p=plane(uv,float(z));
        vec4 s=texture(C,p);
        vec3 transmission=exp(-thickness(texture(D,p).rg));
        if(z>=${layers/2})through*=transmission;
        light=light*transmission+s.rgb;
      }
      vec4 dye=texture(A,uv);
      float rho=massOf(dye);
      vec3 colour=hueOf(texture(B,uv),.62+.24*clamp(dye.b,0.,1.));
      vec3 hot=colour*(dye.a+.048*rho)/(.48+.87*rho);
      // Light escaping through a thin, hot fold is more directional
      // than the diffuse glow. Store the fraction in the spare channel.
      float energy=dye.a/(.15+rho);
      float rim=length(vec2(dFdx(rho),dFdy(rho)))/(.06+rho);
      float shaft=smoothstep(.18,1.29,energy+.87*rim);
      frag=vec4(1.13*light+1.72*hot*through,shaft);
    }`,
    // A diffuse emitter subtends a range of angles at the free surface.
    // Integrate concentric footprints from the energy pyramid before
    // reflecting the incoming light. This is separate from lens bloom.
    incident:`
    vec3 cone(sampler2D field){
      vec2 px=1./vec2(textureSize(field,0));
      vec2 a=px*vec2(.81,.33),b=px*vec2(-.33,.81);
      return .24*texture(field,uv).rgb+.19*(texture(field,uv+a).rgb+texture(field,uv-a).rgb+
                                           texture(field,uv+b).rgb+texture(field,uv-b).rgb);
    }
    void main(){
      vec3 light=.09*cone(A)+.145*cone(B)+.245*cone(C)+.29*cone(D)+.23*cone(E);
      frag=vec4(light,1.);
    }`,
    // Height is measured in surface texels. Ripples ride on a smooth
    // meniscus. The optical normal is independent of the output size.
    surface:`
    void main(){
      vec2 px=1./vec2(textureSize(A,0));
      vec4 m=vec4(0.);
      for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++) {
        vec2 d=vec2(i,j);
        m+=texture(A,uv+d*px*3.25)*exp(-.52*dot(d,d));
      }
      m/=5.83;
      float water=0.;
      for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
        vec2 d=vec2(i,j);
        water+=texture(B,uv+d*.51/grid).r*(2.-abs(d.x))*(2.-abs(d.y))*.0625;
      }
      // Concentration only raises the surface a little. Preserve the
      // short waves in the height field used by all refracted paths.
      float wave=mix(water,texture(B,uv).r,.31);
      float h=(1.-exp(-1.4*massOf(m)))*.054+2.04*wave;
      frag=vec4(h,water,0.,1.);
    }`,
    paths,
    // Red stores ambient daylight. GBA accumulate the ink's spectral flux.
    caustics:`
    void main(){
      vec2 a=dFdx(uv)*grid*4., b=dFdy(uv)*grid*4.;
      frag=vec4(min(7.,abs(a.x*b.y-b.x*a.y)),0.,0.,0.);
    }`,
    returned:`
    in vec3 transmission;
    flat in int layer;
    void main(){
      vec2 resolution=grid*4.;
      vec2 a=dFdx(uv)*resolution,b=dFdy(uv)*resolution;
      float flux=min(8.,abs(a.x*b.y-a.y*b.x));
      vec2 border=min(uv,1.-uv)*grid/grid.y;
      float aperture=smoothstep(-.04,.012,min(border.x,border.y));
      vec3 light=texture(B,uv).rgb;
      light=mix(light,texture(C,uv).rgb,layer==0?.28:.13);
      // The edge of a narrow fold integrates over a larger footprint.
      light=mix(light,texture(D,uv).rgb,.15+.32*smoothstep(2.,8.,flux));
      frag=vec4(0.,light*transmission*(aperture*flux));
    }`,
    // Clear water needs no 3D dye march while waiting for the first note.
    rest:waterLight+`
    void main(){
      vec3 n=waterNormal(A);
      vec3 ray=refract(incidentEye(),n,1./1.333);
      vec2 hit=uv+(slopeOf(ray)-sight)*aspectScale()*bottom;
      frag=vec4((1.-interfaceFresnel(n))*floorLight(hit,causticAt(B,hit).x)+skyLight(n),0.);
    }`,
    // Rasterize the finite beam segment into its own depth interval.
    scatterBeam:`
    flat in vec3 power;
    flat in vec2 tile;
    flat in float halfLength;
    void main(){
      vec2 pos=gl_FragCoord.xy/(2.*grid);
      if(any(notEqual(floor(pos),tile)))discard;
      vec2 d=vec2(max(0.,abs(uv.x)-halfLength),uv.y);
      float kernel=.40*exp(-.514*dot(d,d));
      frag=vec4(power*kernel,0.);
    }`,
    liquid:optics+waterLight+`
    uniform sampler2D shafts,concentration,reflection;
    // A bent ray can leave the simulated column. Taper its last
    // footprint to clear water instead of stretching the boundary texel.
    float coverage(vec2 point){
      vec2 margin=(.5-abs(point-.5))*cells.xy;
      return smoothstep(-.48,1.54,min(margin.x,margin.y));
    }
    vec3 shaftAt(int i,vec2 p){
      vec2 tile=vec2(i%2,i/2);
      vec2 pad=.26/grid;
      return coverage(p)*texture(shafts,(tile+clamp(p,pad,1.-pad))/vec2(2.,3.)).rgb;
    }
    void main(){
      vec2 px=1./vec2(textureSize(A,0));
      vec3 normal=waterNormal(B);
      vec3 eye=incidentEye();
      vec3 ray=refract(eye,normal,1./water);
      float centrePlane=clearDepth+.5*cells.z/cells.y;
      float elevation=texture(B,uv).r/(2.*grid.y);
      vec2 k=water*ray.xy;
      vec2 p=uv*cells.xy+cells.y*((clearDepth+elevation)*slopeOf(ray)-centrePlane*sight);
      vec3 T=vec3(1.), fog=vec3(0.);
      vec3 front=vec3(0.), through=vec3(1.);
      vec2 midUV=uv;
      float energy=0.,weight=0.,moment=0.;
      vec2 entry=uv,exitPoint=uv;
      for(int j=${layers-1};j>=0;j--){
        vec2 mid=p+.5*k/sqrt(max(.25,water*water-dot(k,k)));
        vec2 pos=plane(mid/cells.xy,float(j));
        vec4 m=texture(C,pos), source=texture(D,pos);
        float inside=coverage(mid/cells.xy);
        m.ba*=inside;
        // An entirely clear slab still bends the ray. Skip the fine
        // pigment read and the six extinction terms when it emits and
        // occludes nothing. Keep the ray positions for the receivers.
        float ds;
        if(source.a>0. && inside>0.){
          vec4 actual=texture(concentration,pos);
          // The focal footprint changes density but preserves each
          // pigment's share of absorption on this ray.
          m.rg=actual.rg*(inside*source.a/max(.0001,massOf(actual)));
          p+=travel(k,m,1.,ds);
          vec3 extinction=thickness(m.rg);
          // Scale the integrated source by the path inside the slab
          // and by the half-step extinction of that extra distance.
          fog+=T*(inside*ds)*source.rgb*exp(-.5*(ds-1.)*extinction);
          T*=exp(-ds*extinction);
          float sampleWeight=ds*massOf(m)*dot(T,vec3(.31,.47,.22));
          weight+=sampleWeight;
          moment+=sampleWeight*(float(j)+.5-.5*cells.z);
          energy+=inside*(.46*actual.b+.91*actual.a)*.05;
        }else{
          m.rg=vec2(0.);
          p+=travel(k,m,1.,ds);
        }
        if(j==${layers*3/4})entry=p/cells.xy;
        if(j==${layers/4})exitPoint=p/cells.xy;
        if(j==${layers/2}){
          midUV=p/cells.xy;
          front=fog;
          through=T;
        }
      }
      // Place the fine structure at the visible centre of mass along
      // this refracted ray. A plume can pass in front of an older fold.
      float centre=clamp(moment/(.025+weight)/(.25*cells.z),-1.,1.);
      vec2 xy=midUV+max(0.,centre)*(entry-midUV)+max(0.,-centre)*(exitPoint-midUV);
      vec4 pool=texture(A,xy)*coverage(xy);
      float density=massOf(pool);
      float e=clamp(pool.b/max(.001,density),0.,1.);
      vec4 w=texture(tones,xy);
      vec3 pigment=hueOf(w,smoothstep(.16,.91,e));
      vec3 tint=hueOf(w,.44);
      vec3 pale=mix(hueOf(w,.92),vec3(1.),.219);
      // Sample the finite spot on both sides of the high-resolution
      // layer. Its depth shadow and the fine, grazing shadow are separate.
      vec4 light=sample3(E,vec3(xy*cells.xy,(.5+.25*centre)*cells.z));
      vec3 lamp=light.rgb;
      vec2 axis=normalize(-slant);
      float veil=0.,flank=0.;
      for(int i=1;i<=7;i++){
        float t=float(i);
        vec2 d=axis*px*(.96*t+.48*t*t);
        veil+=min(massOf(texture(A,xy+d)),3.)*(.18-.013*t);
        flank+=min(massOf(texture(A,xy-d*.68)),2.)*.07;
      }
      float key=exp(-1.15*veil),fill=exp(-1.60*flank);
      float a=massOf(texture(A,xy+px*axis*1.65));
      float b=massOf(texture(A,xy-px*axis*1.65));
      float edge=clamp(1.65*(b-a)/(.072+a+b)+2.*length(vec2(dFdx(e),dFdy(e))),0.,1.);
      vec2 gradient=vec2(massOf(textureOffset(A,xy,ivec2(1,0)))-massOf(textureOffset(A,xy,ivec2(-1,0))),
        massOf(textureOffset(A,xy,ivec2(0,1)))-massOf(textureOffset(A,xy,ivec2(0,-1))));
      vec3 fold=normalize(vec3(-gradient*11./(.14+.66*density),1.));
      float relief=max(0.,dot(fold,normalize(vec3(axis,.48))));
      float rim=pow(1.-fold.z,1.55);
      float glancing=.5+.5*dot(fold,normalize(vec3(.86,-.42,.28)));
      vec3 absorb=exp(-1.18*density*(.84-.68*min(pigment,vec3(1.))));
      float veilAlpha=1.-exp(-.8*density);
      // The broad source models illumination off the side walls. The
      // direct beam and scattered radiance come from the moving volume.
      vec3 shade=pigment*(.011+.092*key+.027*fill);
      shade+=tint*(.012+.47*rim)*glancing;
      shade+=pale*edge*edge*.068;
      shade*=.51+.72*relief+.26*key+.16*absorb;
      vec3 lit=pigment*(.011+.27*key+.091*relief+.048*e*e);
      lit+=pale*(.25*edge*edge+.53*pow(relief,6.))*(key+.23);
      lit+=pale*absorb*(.011+.047*rim);
      float opticalDepth=clamp(weight*.31,0.,5.);
      vec3 sheet=veilAlpha*(shade+lit*lamp*through)*(.46+.63*key);
      sheet+=spectrum(pool,w)*(.004+.014*key+.032*relief+.034*rim)*(.81-.72*smoothstep(1.2,5.6,density));
      // The shadowed ridges of the denser film delineate the small
      // refractive folds without strengthening the lens bloom.
      float ridge=clamp(1.5*abs(a-b)/(.096+a+b),0.,1.);
      sheet*=.75+.41*ridge+.35*relief*relief;
      sheet+=pale*(ridge*ridge)*veilAlpha*(.13+.62*key)*(.45+light.a);
      // Excited dye re-emits light within a fold, even when the
      // backlight on the far side of it is almost completely screened.
      sheet+=energy*veilAlpha*(.35*tint+pale*(.05+.29*rim+.29*relief*relief));
      vec3 flash=mix(hueOf(w,.94),vec3(1.),.15);
      float foldLight=.092+2.3*relief*relief+.87*rim+.76*edge+.63*key;
      sheet+=light.a*veilAlpha*(tint*.34+flash*foldLight)*(.32+.95*through);
      // Excitation is in the fluid's frame, independent of lamp or
      // camera position. Newly stretched folds glow through their
      // translucent neighbours. Old pigment still shadows the beam.
      float q=pool.a;
      float band=clamp(e*.62+.71*ridge+.21*key+.28*rim-.23,0.,1.);
      vec3 emission=hueOf(w,band);
      // Separate fluorescence from reflected light. Excitation in the
      // dense core is self-screened. Thin edges are free to bloom.
      float emitting=q/(.54+.99*density);
      float escape=exp(-.71*opticalDepth);
      float activeDye=emitting*(.118+.89*rim+.61*key+.56*edge+3.17*ridge);
      vec3 glow=emission*activeDye*(.20+1.18*through)*(.63+.64*escape);
      glow+=pale*ridge*ridge*activeDye*(.45+.85*light.a);
      float glint=pow(clamp(ridge*.68+edge*.27+.14*relief,0.,1.),3.);
      // The hot seam is narrow. Cooler folds between seams are visible
      // by transmitted volume light even where little excitation remains.
      float temp=q/(.018+density);
      float incandescent=smoothstep(.31,1.94,temp);
      glow*=1.10+incandescent*(1.06+4.41*glint*glint*escape);
      // The thin sheet supplies fine structure within the volume.
      // Transmitted light illuminates its ridges from behind. The
      // brightest accent stays in the water, below the moving surface.
      vec3 behind=sqrt(absorb)*(fog-front);
      // At a crossing the nearest sheet filters the submerged light.
      // A thin illuminated lip lets a small, sharply focused peak out.
      vec3 cover=exp(-density*(vec3(.64)-.51*tint)*(.24+.68*(1.-key)));
      vec3 volumeLight=front*cover+behind;
      float window=key*(.38+.62*escape);
      float causticGain=glint*glint*(.74+2.84*window)*incandescent;
      volumeLight*=.61+.47*key+.29*relief+causticGain;
      vec3 detail=(.28*sheet+1.15*glow)*(.06+.94*through);
      vec3 body=1.68*volumeLight+detail*(.72+.56*key);
      body+=behind*veilAlpha*ridge*(.36+1.22*relief);
      // A thread losing its last pigment is still lit by the denser
      // cloud. Backlight the grazing edge before it dissolves.
      float fringe=ridge*ridge*rim*exp(-1.18*density);
      float scatter=dot(fog,vec3(.28,.5,.22));
      body+=mix(tint,pale,.66)*fringe*(.55+3.45*scatter+1.34*energy)*sqrt(through);
      body+=vec3(.95,.98,1.)*glint*(.025+.17*light.a+.043*q)*veilAlpha*sqrt(through);
      // Continue the camera ray from the last volume slice to the bed.
      vec2 floorUV=p/cells.xy+aspectScale()*((bottom-clearDepth-cells.z/cells.y)
                     *k/sqrt(max(.25,water*water-dot(k,k)))-(bottom-centrePlane)*sight);
      vec4 caustic=mix(vec4(1.,0.,0.,0.),causticAt(bed,floorUV),coverage(floorUV));
      vec3 ground=floorLight(floorUV,caustic.r);
      // Direct irradiance and folded bundles arrive independently of
      // daylight. A lit red curl can cast red light in a blue trough.
      vec3 shallow=texture(surfaceLight,uv).rgb;
      vec2 lampUV=floorUV+aspectScale()*(bottom-centrePlane)*sight;
      vec3 down=coverage(lampUV)*texture(surfaceLight,lampUV).rgb;
      float localFlux=max(down.r,max(down.g,down.b));
      ground*=1.-.43*localFlux/(.027+localFlux);
      ground+=(.074*down+2.35*caustic.gba)*vec3(.97,.99,1.);
      // Composite the front and occluded segments at their own depths
      // along this bent camera ray. The film only masks the far side.
      // Sample each packet in its projected depth interval. Depth ratios
      // depend on the volume grid, which can change with aspect ratio.
      float frontDepth=clearDepth/bottom;
      float halfSpan=.5*cells.z/(cells.y*bottom);
      float backDepth=frontDepth+2.*halfSpan;
      vec2 upper=uv+aspectScale()*((clearDepth+elevation)*slopeOf(ray)-clearDepth*sight);
      vec2 lower=p/cells.xy-aspectScale()*sight*.5*cells.z/cells.y;
      vec3 shaftsInWater=vec3(0.);
      vec3 halfLog=log(max(through,vec3(1.e-7))),fullLog=log(max(T,vec3(1.e-7)));
      for(int i=0;i<6;i++){
        float at=(float(i)+.5)/6.;
        float z=clamp((at-frontDepth)/halfSpan,0.,2.);
        vec2 pos=mix(uv,upper,min(at/frontDepth,1.));
        pos+=min(z,1.)*(midUV-upper)+max(z-1.,0.)*(lower-midUV);
        pos+=max(0.,at-backDepth)/(1.-backDepth)*(floorUV-lower);
        // Interpolate optical depth, which adds with travel distance.
        // The second half includes the submerged fine sheet.
        vec3 tr=exp(mix(min(z,1.)*halfLog,fullLog,max(0.,z-1.)));
        tr*=mix(vec3(1.),absorb,step(1.,z));
        shaftsInWater+=tr*shaftAt(i,pos);
      }
      body+=1.31*shaftsInWater;
      // A sloping interface refracts light travelling up from the ink.
      // Use the actual angular distribution at the refracted entry.
      vec2 reflected=uv+(reflect(eye,normal).xy-1.19*sight)*centrePlane*aspectScale();
      vec3 crest=texture(surfaceLight,reflected).rgb;
      // Sloping crests return a tighter image than the diffuse
      // irradiance. Spread the highlight over a pixel footprint.
      float extent=length(fwidth(reflected)*vec2(grid.x/grid.y,1.));
      // Integrate the reflected footprint across the crest. Use the
      // same Fresnel split for the quiet water and the illuminated pool.
      vec2 dx=dFdx(reflected)*.34,dy=dFdy(reflected)*.34;
      vec3 nearby=.25*(texture(reflection,reflected+dx).rgb+texture(reflection,reflected-dx).rgb+
                       texture(reflection,reflected+dy).rgb+texture(reflection,reflected-dy).rgb);
      float F=interfaceFresnel(normal);
      float catchLight=smoothstep(.022,.19,length(normal.xy));
      float gloss=catchLight/(1.+112.*extent);
      float reflectedPower=coverage(reflected)*F;
      vec3 overhead=skyLight(normal)+F*.23*shallow+reflectedPower*(.28+7.3*catchLight)*crest;
      overhead+=reflectedPower*gloss*8.4*nearby;
      float seam=exp(-pow(abs(uv.x-.5)*6.,2.))*abs(exchange.x);
      body*=1.+.21*seam+.06*exchange.y;
      body+=ground*T*sqrt(absorb)*exp(-.31*density-.048*weight);
      frag=vec4(max(vec3(0.),(1.-F)*body+overhead),veilAlpha);
    }`,
    // Multi-scale light transport in linear HDR. Each reduction integrates
    // over a wider solid angle, then the upsample combines the scales.
    // Let the fluid itself illuminate the empty space around it.
    // A soft threshold preserves a dark floor once the turn has faded.
    luminous:`
    void main(){
      vec2 d=.55/vec2(textureSize(A,0));
      vec4 s=texture(A,uv+d)+texture(A,uv-d)+texture(A,uv+d*vec2(-1,1))+texture(A,uv+d*vec2(1,-1));
      s*=.25;
      float peak=max(s.r,max(s.g,s.b));
      // Quadratic knee. Keep the slope continuous at the two ends,
      // and limit the leverage of a single subpixel caustic.
      float threshold=mix(.84,.35,night);
      float knee=threshold*.66;
      float over=peak-threshold;
      float x=clamp(over+knee,0.,2.*knee);
      float spill=max(over,x*x/(4.*knee));
      vec3 energy=s.rgb*spill/(max(.001,peak)*(1.+.095*peak));
      frag=vec4(energy,s.a);
    }`,
    shrink:`
    void main(){
      vec2 d=.76/vec2(textureSize(A,0));
      vec3 c=texture(A,uv).rgb*4.;
      c+=texture(A,uv+d).rgb+texture(A,uv-d).rgb;
      c+=texture(A,uv+vec2(d.x,-d.y)).rgb+texture(A,uv+vec2(-d.x,d.y)).rgb;
      frag=vec4(c*.125,texture(A,uv).a);
    }`,
    spread:`
    void main(){
      vec2 unit=.73/vec2(textureSize(B,0));
      vec3 light=vec3(0.);
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        float w=(2.-abs(float(i)))*(2.-abs(float(j)));
        light+=w*texture(B,uv+vec2(i,j)*unit).rgb;
      }
      frag=vec4(.215*texture(A,uv).rgb+.785*light*.0625,1.);
    }`,
    resolve:`
    void main(){
      vec3 core=texture(A,uv).rgb;
      vec3 halo=texture(B,uv).rgb;
      // Only the lens halo belongs here. The water has already
      // reflected, coloured and focused the light before exposure.
      vec3 c=develop(core,halo*mix(.61,1.23,night));
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      vec3 black=vec3(.009,.008,.007);
      frag=vec4(black+(1.-black)*c+.005*noise,1.);
    }`,
    display:waterLight+`
    void main(){
      vec4 dye=texture(A,uv);
      float mass=massOf(dye);
      vec2 g=vec2(dFdx(mass),dFdy(mass))*grid.y;
      float relief=.85+dot(normalize(vec3(-g*.042,1.)),vec3(-.15,-.28,.18));
      // Small screens keep the same moving emission. Use a short
      // radiance gather instead of the volume and full bloom pyramid.
      vec3 aura=vec3(0.);
      for(int i=0;i<12;i++){
        float t=float(i)+.5;
        vec2 d=vec2(cos(2.4*t),sin(2.4*t))*t*.006*vec2(grid.y/grid.x,1.);
        vec4 m=texture(A,uv+d);
        aura+=spectrum(m,texture(C,uv+d))*(m.a/max(.01,massOf(m)))*(.058-.0036*t);
      }
      vec3 core=spectrum(dye,texture(C,uv))*relief*(.39+.6*dye.a/max(.01,mass));
      vec2 slope=vec2(textureOffset(B,uv,ivec2(-1,0)).r-textureOffset(B,uv,ivec2(1,0)).r,
                      textureOffset(B,uv,ivec2(0,-1)).r-textureOffset(B,uv,ivec2(0,1)).r);
      vec3 normal=normalize(vec3(.5*slope,1.));
      vec2 bend=refract(vec3(0.,0.,-1.),normal,1./1.333).xy*.52;
      vec2 a=dFdx(bend)*grid.y,b=dFdy(bend)*grid.y;
      float focus=1./max(.22,abs((1.+a.x)*(1.+b.y)-a.y*b.x));
      vec3 pool=floorLight(uv+bend*aspectScale(),focus)+skyLight(normal);
      vec3 direct=core+.55*directLight();
      vec3 base=direct+pool*exp(-mass);
      frag=expose(base+aura);
      // Protect the clear water and let compact highlights share the
      // same roll-off, using the short gather as their local meter.
      float activeDye=smoothstep(.14,.86,peakOf(direct));
      frag.rgb=mix(frag.rgb,develop(base,aura),activeDye);
    }`
  };
  const lightVertex=`#version 300 es
    precision highp float;
    uniform highp sampler2D A;
    uniform vec3 cells;
    flat out vec2 tile;
    out vec2 uv, mass;
    ${atlas}
    void main(){
      int id=gl_VertexID/6,corner=gl_VertexID%6;
      int w=int(cells.x),h=int(cells.y);
      float layer=float(id/(w*h));
      tile=vec2(mod(layer,tiles.x),floor(layer/tiles.x));
      vec2 offset=vec2(corner==1||corner==4||corner==5,corner==2||corner==3||corner==5);
      uv=(vec2(id%w,(id/w)%h)+offset)/cells.xy;
      vec4 photon=textureLod(A,plane(uv,layer),0.);
      mass=photon.ba;
      vec2 landing=tile+uv+photon.xy/cells.xy;
      gl_Position=vec4(2.*landing/tiles-1.,0.,1.);
    }`;

  // Split each finite beam at six depths, project it into a 2 x 3
  // atlas and integrate its transverse Gaussian footprint. Unlike a
  // blur at one plane, the near and far segments can occlude separately.
  const shaftVertex=`#version 300 es
    precision highp float;
    uniform highp sampler2D A,B,C,D,E;
    uniform vec2 grid;
    uniform vec3 cells;
    out vec2 uv;
    flat out vec3 power;
    flat out vec2 tile;
    flat out float halfLength;
    ${angles}
    vec2 segment(vec2 a,vec2 b,vec2 c,float f,float pivot){
      return a+(b-a)*min(f/pivot,1.)+(c-b)*max(0.,(f-pivot)/(1.-pivot));
    }
    vec3 rgb(vec2 rb){return vec3(rb.x,sqrt(rb.x*rb.y),rb.y);}
    void main(){
      ivec2 size=ivec2(grid);
      int area=size.x*size.y, id=gl_InstanceID%area;
      int packet=gl_InstanceID/area, slice=packet%6, layer=1+packet/6;
      float at=(float(slice)+.5)/6.;
      tile=vec2(slice%2,slice/2);
      ivec2 p=ivec2(id%size.x,id/size.x)*2+1;
      ivec2 coord=p+ivec2(0,layer*(size.y*2+1));
      vec4 path=texelFetch(A,coord,0),launch=texelFetch(B,coord,0);
      vec2 point=vec2(p)/(2.*grid);
      vec2 shape=vec2(grid.y/grid.x,1.);
      vec3 up=direction(layer,point);
      vec2 source=point-shape*(clearDepth+.5*cells.z/cells.y)*(up.xy/up.z+sight);
      vec2 border=min(source,1.-source)/shape;
      float aperture=smoothstep(-.01,.022,min(border.x,border.y));
      vec4 radiance=textureLod(C,source,0.);
      vec3 light=mix(radiance.rgb,textureLod(D,source,0.).rgb,.056)*(.038+2.58*radiance.a);
      float flux=launch.z*aperture;
      if(max(light.r,max(light.g,light.b))*flux<.000065){
        gl_Position=vec4(2.,2.,0.,1.);
        return;
      }
      vec4 pivot=texelFetch(E,coord,0);
      float depth=bottom+launch.a;
      float center=(clearDepth+.5*cells.z/cells.y+launch.a)/depth;
      vec2 a=segment(launch.xy,pivot.xy,path.xy,at-1./12.,center);
      vec2 b=segment(launch.xy,pivot.xy,path.xy,at+1./12.,center);
      vec2 axis=b-a;
      vec2 span=axis*grid*2.;
      float len=length(span);
      vec2 dir=len>.001?span/len:vec2(1.,0.);
      // The emitter subtends a finite angle. Broaden its footprint
      // with flight distance, conserving the power of the segment.
      float width=.86+at*at*(1.23+.68*length(axis/shape)*6.);
      halfLength=len*.5/width;
      // A narrow shaft stretches but never gains power as its apparent
      // length increases. Smooth caps overlap at adjacent slice edges.
      int c=gl_VertexID;
      vec2 side=2.*vec2(c==1||c==4||c==5,c==2||c==3||c==5)-1.;
      uv=side*vec2(halfLength+2.,2.76);
      vec2 xy=point+.5*(a+b)+mat2(dir,vec2(-dir.y,dir.x))*uv*width/(2.*grid);
      gl_Position=vec4(2.*(tile+xy)/vec2(2.,3.)-1.,0.,1.);
      // Evaluate scattering angle in tank space. The refracted bundle
      // crosses the coloured suspension only partway through its path.
      vec3 ray=vec3(axis/shape+depth*sight/6.,-depth/6.);
      float mu=dot(normalize(ray),normalize(vec3(-sight,1.)));
      float g=-.077;
      float phase=(1.-g*g)/pow(1.+g*g-2.*g*mu,1.5);
      vec3 tau=rgb(path.zw)/max(.00001,launch.z);
      vec3 middle=rgb(pivot.zw)*exp(-depth*center*vec3(.38,.17,.08));
      float z=clamp((at-center)*depth*cells.y/(.5*cells.z),-1.,1.);
      vec3 transmission=mix(middle,vec3(1.),max(0.,-z));
      transmission=mix(transmission,tau,max(0.,z));
      power=light*flux*transmission*phase*length(ray)*4./(width*width*(2.*halfLength+2.47));
    }`;

  const returnVertex=`#version 300 es
    precision highp float;
    uniform highp sampler2D A;
    uniform vec2 grid;
    uniform vec3 cells;
    out vec2 uv;
    out vec3 transmission;
    flat out int layer;
    ${angles}
    void main(){
      ivec2 size=ivec2(grid)*2;
      int area=size.x*size.y,id=gl_InstanceID%area,corner=gl_VertexID;
      layer=gl_InstanceID/area;
      ivec2 offset=ivec2(corner==1||corner==4||corner==5,corner==2||corner==3||corner==5);
      ivec2 p=ivec2(id%size.x,id/size.x)+offset;
      vec4 path=texelFetch(A,p+ivec2(0,layer*(size.y+1)),0);
      vec2 point=vec2(p)/vec2(size);
      vec3 up=direction(layer,point);
      uv=point-(clearDepth+.5*cells.z/cells.y)*(up.xy/up.z+sight)*vec2(grid.y/grid.x,1.);
      transmission=vec3(path.z,sqrt(path.z*path.w),path.w);
      gl_Position=vec4((point+path.xy)*2.-1.,0.,1.);
    }`;

  const floorVertex=`#version 300 es
    precision highp float;
    uniform highp sampler2D A;
    // The sun enters outside the crop on the top and left. Continue
    // the field there by crossfading overlapping pieces of the same
    // simulated surface before taking derivatives. Mirroring normals
    // would imprint a stationary crease across the pool.
    float surfaceAt(vec2 p){
      float h=textureLod(A,p,0.).r;
      float x=1.-smoothstep(0.,.12,p.x);
      float y=smoothstep(.86,1.,p.y);
      vec2 dx=vec2(.58,0.),dy=vec2(0.,-.62);
      if(x>0.)h=mix(h,textureLod(A,p+dx,0.).r,x);
      if(y>0.){
        float g=textureLod(A,p+dy,0.).r;
        if(x>0.)g=mix(g,textureLod(A,p+dx+dy,0.).r,x);
        h=mix(h,g,y);
      }
      return h;
    }
    out vec2 uv;
    void main(){
      ivec2 size=textureSize(A,0);
      int w=size.x, id=gl_InstanceID, corner=gl_VertexID;
      vec2 offset=vec2(corner==1||corner==4||corner==5,corner==2||corner==3||corner==5);
      uv=(vec2(id%w,id/w)+offset)/vec2(size);
      vec2 shape=vec2(float(size.y)/float(w),1.);
      vec3 incoming=normalize(vec3(.46,-.63,-1.));
      vec3 flatRay=refract(incoming,vec3(0.,0.,1.),1./1.333);
      vec2 flatShift=flatRay.xy/(-flatRay.z);
      // Trace the oblique light from its entry point.
      vec2 q=uv-flatShift*.84*shape;
      vec2 dx=vec2(1./float(w),0.),dy=vec2(0.,1./float(size.y));
      vec2 slope=vec2(surfaceAt(q-dx)-surfaceAt(q+dx),surfaceAt(q-dy)-surfaceAt(q+dy));
      vec3 n=normalize(vec3(.5*slope,1.));
      vec3 ray=refract(incoming,n,1./1.333);
      vec2 hit=uv+(ray.xy/-ray.z-flatShift)*.84*shape;
      gl_Position=vec4(hit*2.-1.,0.,1.);
    }`;

  function createFluid(canvas,compact,wide,aspect) {
    const gl=canvas.getContext('webgl2',{antialias:false,alpha:true,depth:false,
      powerPreference:'high-performance',premultipliedAlpha:false});
    if (!gl?.getExtension('EXT_color_buffer_float')) return null;
    const programs=[], buffers=[], textures=[];
    const dispose=()=>{
      gl.useProgram(null);
      programs.forEach(p=>gl.deleteProgram(p));
      buffers.forEach(f=>gl.deleteFramebuffer(f));
      textures.forEach(t=>gl.deleteTexture(t));
    };
    function compile(name,body) {
      const program=gl.createProgram();
      programs.push(program);
      const vs=name==='scatterBeam'?shaftVertex:name==='returned'?returnVertex:name==='caustics'?floorVertex:name==='focus'?lightVertex:vertex;
      const fs=common+(compact?'#define COMPACT\n':'')+body;
      for (const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
        const shader=gl.createShader(type);
        gl.shaderSource(shader,source);
        gl.compileShader(shader);
        gl.attachShader(program,shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      return program;
    }
    function target(w,h,format) {
      const tex=gl.createTexture(), fb=gl.createFramebuffer();
      textures.push(tex);
      buffers.push(fb);
      gl.bindTexture(gl.TEXTURE_2D,tex);
      gl.texStorage2D(gl.TEXTURE_2D,1,format,w,h);
      const filter=format===gl.R16F ? gl.NEAREST : gl.LINEAR;
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
        throw Error('Fluid texture unavailable');
      return {tex,fb,w,h};
    }
    const pass={};
    // Keep cells nearly square and limit total work for an ultra-wide
    // strip. The enlarged player and the setup view share a GL context.
    const height=compact ? 72 : wide ? 120 : Math.min(192,Math.round(Math.sqrt(56600/aspect)));
    const width=Math.round(height*aspect);
    const velocity=()=>target(width,height,gl.RG16F);
    const scalar=()=>target(width,height,gl.R16F);
    const scale=compact?3:wide?4:5;
    const colour=()=>target(width*scale,height*scale,gl.RGBA16F);
    const rows=wide ? 78 : Math.min(130,Math.round(Math.sqrt(33700/aspect)));
    const columns=Math.round(rows*aspect);
    const field=(format=gl.RGBA16F)=>target(columns*6,rows*(layers/6),format);
    let vel,temp,shear,pressure,next,div,dye,output,forward,wave,otherWave,depth,tones,bed;
    let reserve,water,advected,newWater,pigments,nextPigments,rayMap,launchMap,bendMap,shafts;
    let roles=0,mood=[.58,.09,0];
    let maps,mapScratch;
    let flow,drift,flux,pressure3,next3,mist,nextMist,advectedMist,mixed,medium,beam,source,lit,scene;
    const pyramid=[],spread=[];
    try {
      const commonPasses=['origin','current','waterCarry','waterCorrect','swell','surfaceFlow','ripple','curl','move','viscous','divergence','jacobi','project','carry','pigment'];
      const entries=Object.entries(fluidPasses)
        .filter(([name])=>compact ? commonPasses.includes(name)||name==='display' : name!=='display')
        .map(([name,body])=>[name,compile(name,body)]);
      for (const [name,prog] of entries) {
        if (!gl.getProgramParameter(prog,gl.LINK_STATUS)) {
          const log=gl.getAttachedShaders(prog)?.map(s=>gl.getShaderInfoLog(s)).join(' ');
          throw Error(name+' '+gl.getProgramInfoLog(prog)+' '+log);
        }
        const loc=id=>gl.getUniformLocation(prog,id);
        gl.useProgram(prog);
        ['A','B','C','D','E','tones','bed','surfaceLight'].forEach((id,i)=>gl.uniform1i(loc(id),i));
        if(name==='move')gl.uniform1i(loc('predictor'),5);
        if(name==='liquid'){
          gl.uniform1i(loc('shafts'),8);
          gl.uniform1i(loc('concentration'),9);
          gl.uniform1i(loc('reflection'),10);
        }
        gl.uniform2f(loc('grid'),width,height);
        gl.uniform3f(loc('cells'),columns,rows,layers);
        pass[name]={prog,mood:loc('mood'),roles:loc('roles'),strikes:loc('strikes[0]'),
          lights:loc('lights[0]'),dt:loc('dt'),count:loc('count'),notes:loc('notes[0]'),
          grid:loc('grid'),playing:loc('playing'),night:loc('night'),brush:loc('brush'),rings:loc('rings'),voices:loc('voices[0]'),
          shape:loc('strokeShape[0]'),motion:loc('stringMotion[0]'),
          excitation:loc('excitation[0]'),
          inflection:loc('inflection[0]'),sweep:loc('sweep[0]'),exchange:loc('exchange'),elapsed:loc('elapsed')};
      }
      vel=velocity(); temp=velocity(); shear=velocity();
      pressure=scalar(); next=scalar(); div=scalar();
      dye=colour(); output=colour(); forward=colour(); tones=colour();
      const n=compact?2:4;
      const tracer=()=>target(width*n,height*n,gl.RG16F);
      reserve=tracer(); water=tracer(); advected=tracer(); newWater=tracer();
      wave=target(width,height,gl.RGBA16F);
      otherWave=target(width,height,gl.RGBA16F);
      if (!compact) {
        bed=target(width*4,height*4,gl.RGBA16F);
        rayMap=target(width*2+1,5*(height*2+1),gl.RGBA16F);
        launchMap=target(rayMap.w,rayMap.h,gl.RGBA16F);
        bendMap=target(rayMap.w,rayMap.h,gl.RGBA16F);
        gl.bindFramebuffer(gl.FRAMEBUFFER,rayMap.fb);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT1,gl.TEXTURE_2D,launchMap.tex,0);
        gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT2,gl.TEXTURE_2D,bendMap.tex,0);
        gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1,gl.COLOR_ATTACHMENT2]);
        if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
          throw Error('Fluid light paths unavailable');
        shafts=target(width*4,height*6,gl.RGBA16F);
        depth=target(width*2,height*2,gl.RG16F);
        flow=field(); drift=field(); flux=field(gl.R16F);
        maps=[field(),field()]; mapScratch=field();
        pressure3=field(gl.R16F); next3=field(gl.R16F);
        // Advect concentration at twice the resolution of the velocity
        // grid. All three buffers use the same physical cell coordinates.
        const inkScale=columns*12<=gl.getParameter(gl.MAX_TEXTURE_SIZE)?2:1;
        const ink=()=>target(columns*6*inkScale,rows*(layers/6)*inkScale,gl.RGBA16F);
        mist=ink(); nextMist=ink(); advectedMist=ink();
        mixed=field(); medium=field(); beam=field(); source=field(); lit=field();
        pigments=field(); nextPigments=field();
        scene=target(width*4,height*4,gl.RGBA16F);
        for(let i=1;i<=7;i++){
          const w=Math.max(2,scene.w>>i),h=Math.max(2,scene.h>>i);
          pyramid.push(target(w,h,gl.RGBA16F));
          if(i<7)spread.push(target(w,h,gl.RGBA16F));
        }
      }
    } catch (error) {
      console.warn('Improvise',error.message);
      dispose();
      return null;
    }
    let step, strokes, dark, active=false, frame, prime=false, elapsed=0, bundles=5;
    function clear(dst) {
      gl.bindFramebuffer(gl.FRAMEBUFFER,dst.fb);
      gl.clear(gl.COLOR_BUFFER_BIT);
    }
    function run(op,dst,...inputs) {
      gl.useProgram(op.prog);
      gl.bindFramebuffer(gl.FRAMEBUFFER,dst?.fb || null);
      const h=op===pass.paths?(height*2+1)*bundles:dst?.h;
      gl.viewport(0,0,dst?.w || canvas.width,h || canvas.height);
      for (let i=0;i<inputs.length;i++) {
        gl.activeTexture(gl.TEXTURE0+i);
        gl.bindTexture(gl.TEXTURE_2D,inputs[i].tex);
      }
      if (!dst) gl.uniform2f(op.grid,canvas.width,canvas.height);
      if (op.night) gl.uniform1f(op.night,+dark);
      if (op.playing) gl.uniform1f(op.playing,frame.playing?1:0);
      if (op.dt) gl.uniform1f(op.dt,step);
      if (op.elapsed) gl.uniform1f(op.elapsed,elapsed);
      if (op.brush) gl.uniform4f(op.brush,...(frame.brush||[0,0,0,0]));
      if (op.count) {
        gl.uniform1i(op.count,strokes.length/4);
        if (strokes.length) gl.uniform4fv(op.notes,strokes);
        if(op.shape && strokes.length)gl.uniform2fv(op.shape,frame.shape);
      }
      if (op.rings) {
        gl.uniform1i(op.rings,frame.lit.length/3);
        if(frame.lit.length) {
          gl.uniform3fv(op.voices,frame.lit);
          if(op.inflection)gl.uniform2fv(op.inflection,frame.bends);
          if(op.sweep)gl.uniform2fv(op.sweep,frame.sweep);
          if(op.motion)gl.uniform2fv(op.motion,frame.motion);
          if(op.excitation)gl.uniform2fv(op.excitation,frame.excitation);
        }
      }
      if(op.mood)gl.uniform3f(op.mood,...mood);
      if(op.roles)gl.uniform1i(op.roles,roles);
      if(op.strikes && strokes.length)gl.uniform1fv(op.strikes,frame.strikes);
      if(op.lights && frame.lit.length)gl.uniform1fv(op.lights,frame.lights);
      if(op.exchange)gl.uniform3f(op.exchange,frame.handoff,frame.tension,+prime);
      if(op===pass.focus || op===pass.caustics || op===pass.returned || op===pass.scatterBeam){
        if(op!==pass.returned)gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE,gl.ONE);
        if(op===pass.scatterBeam)
          gl.drawArraysInstanced(gl.TRIANGLES,0,6,width*height*6*(bundles===5?2:1));
        else if(op!==pass.focus)
          gl.drawArraysInstanced(gl.TRIANGLES,0,6,width*height*4*(op===pass.returned?bundles:1));
        else gl.drawArrays(gl.TRIANGLES,0,columns*rows*layers*6);
        gl.disable(gl.BLEND);
      } else gl.drawArrays(gl.TRIANGLES,0,3);
    }
    function project(iterations,velocity) {
      run(pass.divergence,div,velocity);
      for(let k=0;k<iterations;k++) {
        run(pass.jacobi,next,pressure,div);
        [pressure,next]=[next,pressure];
      }
      run(pass.project,vel,velocity,pressure);
    }
    function paint(iterations,empty) {
      run(pass.curl,div,vel);
      if(!compact)run(pass.predict,shear,vel);
      run(pass.move,temp,vel,div,compact?wave:flow,wave,water,shear);
      let current=temp;
      if(!empty){
        // Even iteration count leaves the result in shear and vel free.
        for(let i=0;i<(compact?2:4);i++){
          const dst=i%2?shear:vel;
          run(pass.viscous,dst,temp,current,dye);
          current=dst;
        }
      }
      project(iterations,current);
      run(pass.current,otherWave,vel,wave);
      run(pass.waterCarry,advected,water,otherWave);
      run(pass.waterCorrect,newWater,water,otherWave,advected,reserve);
      [water,newWater]=[newWater,water];
      if(empty)return;
      run(pass.carry,forward,dye,vel,wave);
      run(pass.pigment,output,dye,vel,forward,wave,water);
      [dye,output]=[output,dye];
      roles=1;
      run(pass.carry,forward,tones,vel,wave);
      run(pass.pigment,output,tones,vel,forward,wave,water);
      [tones,output]=[output,tones];
      roles=0;
    }
    // For silent inspection keep at most two turns plus the pair being
    // compared. Copy the resolved light on the GPU, never microphone data.
    // Bar keys are absolute across loop boundaries. A recalled phrase that
    // has already expired falls back to relighting the held simulation.
    const history=[];
    const tileH=Math.min(170,Math.round(Math.sqrt(56000/aspect)));
    const tileW=Math.min(500,gl.getParameter(gl.MAX_TEXTURE_SIZE)>>3,Math.round(tileH*aspect));
    const samples=48; // 8 by 6 tiles, at most 42 MiB total for four turns
    let pinned=[], disabled=false;
    function forget() {
      for(const {pic} of history){
        gl.deleteFramebuffer(pic.fb);
        gl.deleteTexture(pic.tex);
        buffers.splice(buffers.indexOf(pic.fb),1);
        textures.splice(textures.indexOf(pic.tex),1);
      }
      history.length=0;
      pinned=[];
    }
    function capture(key,phase,attack){
      if(disabled)return;
      let turn=history.at(-1);
      if(turn?.key!==key){
        if(history.length===4){
          const index=history.findIndex(t=>!pinned.includes(t.key));
          turn=history.splice(index,1)[0];
        } else {
          try {
            turn={pic:target(tileW*8,tileH*6,gl.RGBA8)};
          } catch {
            // The review cache is optional on memory-constrained devices.
            disabled=true;
            forget();
            gl.bindFramebuffer(gl.FRAMEBUFFER,null);
            return;
          }
        }
        turn.key=key;
        turn.times=[];
        history.push(turn);
      }
      const i=Math.min(samples-1,Math.floor(clamp01(phase)*samples));
      if(turn.times[i]!=null && !attack)return;
      turn.times[i]=phase;
      const x=(i%8)*tileW,y=Math.floor(i/8)*tileH;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,turn.pic.fb);
      gl.blitFramebuffer(0,0,canvas.width,canvas.height,x,y,x+tileW,y+tileH,gl.COLOR_BUFFER_BIT,gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    function inspect(key,phase){
      const turn=history.find(t=>t.key===key);
      if(!turn)return false;
      let index=-1, distance=1;
      turn.times.forEach((t,i)=>{
        const d=Math.abs(phase-t);
        if(d<distance){ distance=d;index=i; }
      });
      if(distance>2/samples)return false;
      const x=(index%8)*tileW,y=Math.floor(index/8)*tileH;
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER,turn.pic.fb);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,null);
      gl.blitFramebuffer(x,y,x+tileW,y+tileH,0,0,canvas.width,canvas.height,gl.COLOR_BUFFER_BIT,gl.LINEAR);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      return true;
    }
    return {
      wide,compact,aspect,forget,
      retain(keys){pinned=keys},
      draw(live,night,dt,events,hold,lean) {
        const snapshot=events.snapshot;
        if(snapshot?.review && inspect(snapshot.key,snapshot.phase))return;
        // Never reset the water on a turn or when playback stops. Clear
        // any leftover pigment on return to the empty, playable surface.
        prime=dark===undefined;
        elapsed=prime ? 0 : elapsed+dt;
        dark=night;
        step=dt;
        frame=events;
        strokes=events.hits;
        const target=events.mood;
        if(prime)mood=target.slice();
        else if(!hold || live) for(let i=0;i<3;i++){
          const rate=i===0?2.6:i===1 && target[i]>mood[i]?6.5:2.25;
          mood[i]+=(target[i]-mood[i])*(1-Math.exp(-dt*rate));
        }
        if(prime){
          run(pass.origin,reserve);
          run(pass.origin,water);
          run(pass.swell,wave,water);
          clear(vel);
          clear(pressure);
        }
        if(prime || (active&&!events.playing&&!hold)){
          for(const f of compact ? [dye,tones] : [dye,tones,flow,pressure3,mist,pigments,...maps]) clear(f);
          active=false;
        }
        const advance=live && (dt || strokes.length || frame.brush);
        const empty=!events.playing&&!hold;
        if (advance){
          // A long presentation frame must not stretch an entire vortex
          // over a single step or re-inject an attack on a substep.
          const steps=empty||compact||lean||frame.brush?1:Math.min(2,Math.ceil(dt/.024)||1);
          step=dt/steps;
          for(let i=0;i<steps;i++){
            paint(empty?10:compact||lean?12:steps>1?16:22,empty);
            strokes=[];
          }
          step=dt;
          strokes=events.hits;
        }
        if (advance && !empty) {
          if (!compact) {
            run(pass.curl3,mixed,flow);
            run(pass.drift,drift,flow,vel,mist,wave,mixed);
            run(pass.viscous3,mixed,drift);
            run(pass.viscous3,drift,mixed);
            run(pass.flux,flux,drift);
            for(let i=0;i<(lean?6:12);i++){
              run(pass.pressure3,next3,pressure3,flux);
              [pressure3,next3]=[next3,pressure3];
            }
            run(pass.project3,flow,drift,pressure3);
            for(let i=0;i<2;i++){
              roles=i;
              run(pass.ancestry,mapScratch,maps[i],flow);
              [maps[i],mapScratch]=[mapScratch,maps[i]];
            }
            roles=0;
          }
          active=true;
        }
        if (!compact && !empty && (prime || advance || !active)) {
          run(pass.advect3,advectedMist,mist,flow);
          run(pass.suspend,nextMist,mist,flow,dye,advectedMist);
          [mist,nextMist]=[nextMist,mist];
          run(pass.pigment3,nextPigments,pigments,flow,tones,mist);
          [pigments,nextPigments]=[nextPigments,pigments];
          // The advection scratch buffer now holds fine optical density
          // until the next simulation step. nextMist is free for lighting.
          run(pass.fibres,advectedMist,mist,flow,dye,...maps);
          run(pass.medium,medium,advectedMist,water);
          run(pass.illuminate,drift,medium);
        }
        if (advance) {
          run(pass.surfaceFlow,otherWave,wave,vel);
          [wave,otherWave]=[otherWave,wave];
          // With max symbol 8+.084*64, the wave term plus twice
          // the viscosity term remains below 4 at a Courant number of .43.
          const ticks=Math.max(1,Math.ceil(dt*height*.266/.43));
          step=dt/ticks;
          for (let i=0;i<ticks;i++) {
            run(pass.ripple,otherWave,wave,compact?vel:flow,dye,vel);
            [wave,otherWave]=[otherWave,wave];
            strokes=[];
          }
        }
        if (compact) run(pass.display,null,dye,wave,tones,water);
        else {
          run(pass.surface,depth,dye,wave);
          run(pass.caustics,bed,depth);
          if(empty)run(pass.rest,scene,depth,bed);
          else {
            // Re-light the same field on silent review. Neither the solver
            // nor the stored excitation advances as the player scrubs.
            run(pass.focus,beam,drift);
            run(pass.scatter,source,advectedMist,beam,pigments,bed);
            // The previous pigment target is free until pigment3 writes
            // its next state. Reuse it for the first optical bounce.
            run(pass.interlight,nextPigments,source,medium);
            let indirect=nextPigments;
            for(let i=0;i<(lean?2:4);i++){
              const dst=i%2?mixed:lit;
              run(pass.diffuse,dst,nextPigments,indirect);
              indirect=dst;
            }
            run(pass.radiance,lit,nextPigments,indirect,advectedMist);
            run(pass.shape,nextMist,advectedMist,lit,medium);
            // Reuse the bloom buffers before exposing the HDR image.
            run(pass.escaping,pyramid[1],dye,tones,lit,medium);
            for(let i=2;i<pyramid.length;i++)run(pass.shrink,pyramid[i],pyramid[i-1]);
            run(pass.incident,spread[1],pyramid[2],pyramid[3],pyramid[4],pyramid[5],pyramid[6]);
            bundles=lean?3:5;
            run(pass.paths,rayMap,depth,medium);
            run(pass.returned,bed,rayMap,spread[1],pyramid[2],pyramid[4]);
            run(pass.scatterBeam,shafts,rayMap,launchMap,pyramid[1],spread[1],bendMap);
            run(pass.liquid,scene,dye,depth,medium,nextMist,beam,tones,bed,spread[1],shafts,advectedMist,pyramid[1]);
          }
          let src=scene;
          for (const layer of pyramid) {
            run(src===scene?pass.luminous:pass.shrink,layer,src);
            src=layer;
          }
          for(let i=spread.length-1;i>=0;i--) {
            run(pass.spread,spread[i],pyramid[i],src);
            src=spread[i];
          }
          run(pass.resolve,null,scene,src);
          if(snapshot && !snapshot.review)capture(snapshot.key,snapshot.phase,events.hits.length>0);
        }
      },
      dispose
    };
  }
  // Score and liquid share one coordinate system. Only the painted
  // attack centre is inset enough to keep a downbeat inside its own lane.
  const register = midi=>midi==null ? .5 : .5-.5*Math.tanh((midi-62)/11.5);
  const phaseOf = (x,score)=>x*(score.trade?2:1)%1;
  function centre(pin,score,player) {
    const inset=Math.min(.045,6.5/Math.max(1,score.viewWidth));
    return (player ? .5 : 0)+Math.min(.5-inset,Math.max(inset,.5*phaseOf(pin.x,score)));
  }
  // The score, the review cursor and both ink solvers use the same chord
  // boundaries. A held note can change function without a second attack.
  const intervalNames=['Root','Minor second','Second','Minor third','Major third','Fourth',
    'Tritone','Fifth','Minor sixth','Sixth','Minor seventh','Major seventh'];
  const inks=[
    ['#935500','#ffca66'],['#b42a52','#ff8c9e'],['#006e80','#52deea'],['#7440ae','#c8a2ff']
  ];
  function harmony(mark,x) {
    const name=mark?.name||'';
    const parsed=/^([A-G])([#♯b♭]?)/.exec(name);
    if(!parsed)return {x,name};
    const root=({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[parsed[1]]+
      ({'♯':1,'#':1,'♭':-1,b:-1}[parsed[2]]||0)+12)%12;
    const pcs=mark[Symbol.for('interval.visual.chord')];
    const quality=name.slice(parsed[0].length).split('/')[0];
    const minor=pcs?.length ? pcs.includes((root+3)%12) && !pcs.includes((root+4)%12) :
      /^(m(?!aj)|min|dim|ø|°|−|-)/.test(quality);
    const open=/sus|^5$/.test(quality);
    const third=open ? -1 : minor ? 3 : 4;
    const fifth=/dim|ø|°|[b♭]5/.test(quality)?6:/aug|\+|[#♯]5/.test(quality)?8:7;
    const colour=minor ? 0 : open ? .49 : 1;
    const strain=fifth!==7 ? .94 : open ? .56 : /^7|^9|^13/.test(quality) ? .43 : .06;
    return {x,name,root,third,fifth,pcs,colour,strain};
  }
  function harmonyAt(track,x) {
    return track?.findLast(c=>c.x<=x+1e-8);
  }
  function functionOf(pin,chord) {
    if(pin?.midi==null || chord?.root==null)return -1;
    const d=(Math.round(pin.midi)+12-chord.root)%12;
    if(d===0)return 0;
    if(d===chord.third)return 1;
    if(d===chord.fifth)return 2;
    return 3;
  }
  function noteInk(pin,score,x) {
    const role=functionOf(pin,harmonyAt(pin.track||score.track,x));
    return inks[role]?.[+!!score.dark] || (score.dark?'#c5cdd4':'#505963');
  }
  // Bar numbers in the arrangement wrap, time on a printed pair does not.
  // Spans can change part way through a bar or even a recalled phrase.
  function chordTrack(arr,first,bars) {
    const count=arr.bars||arr.marks.at(-1).bar+1;
    const track=[];
    let origin;
    for(const m of arr.marks){
      if(!m.seg)origin=m.t;
      const within=(m.t-origin)/arr.barSec;
      let slot=(m.bar-Math.floor(first)+count)%count;
      for(;slot<bars+first%1;slot+=count){
        const x=(slot+within-first%1)/bars;
        if(x<1)track.push(harmony(m,x));
      }
    }
    return track.sort((a,b)=>a.x-b.x);
  }
  // Use the actual arranged accents, including rests, for the changing
  // pressure on the water. Ignore stops and the unsounded future of a take.
  function dynamics(arr,start,bars,beats) {
    const levels=new Float32Array(bars*beats*2);
    for(const e of arr.events){
      if(e.t<start)continue;
      const i=Math.floor((e.t-start)*beats*2/arr.barSec+1e-6);
      if(i>=levels.length)break;
      if(e.v>0 && (e.k==='on'||e.k==='pluck'||e.k==='hit'||e.k==='drum'))
        levels[i]+=Math.min(1,e.v)**2;
    }
    return levels;
  }
  // Timing is in seconds for gestures and in fractions of the printed pair
  // for the score. The same pick should feel the same at 60 and 160 bpm.
  const pairSeconds=score=>score.bars*score.beats*(score.check?.start!=null ? .5 : 60/(score.tempo||92));
  const pitchY=midi=>.5+(.5-register(midi))*.68;
  function articulate(pin,prev,seconds) {
    // Several audio messages may reach the display in one animation frame.
    if(Number.isFinite(pin.attack) && Number.isFinite(prev?.attack))seconds=pin.attack-prev.attack;
    if(pin.midi==null || prev?.midi==null || prev.memory || seconds<0 || seconds>.52)return;
    const d=pin.midi-prev.midi;
    // A pick train tightens with speed. Its alternating curl has no
    // vertical pitch displacement. A run carries momentum until it turns.
    if(!d && seconds<=.205) {
      pin.repeat=prev.repeat===1 ? -1 : 1;
      pin.rate=clamp01((.225-seconds)/.145);
    } else if(d) {
      const continueRun=Math.sign(d)===Math.sign(prev.direction);
      const flow=1-.68*ease(clamp01((seconds-.17)/.35));
      pin.direction=Math.tanh(d/4)*flow;
      if(continueRun)pin.direction=Math.tanh(pin.direction+prev.direction*.74);
    }
  }
  function addVoice(part,pin,seconds) {
    const prev=part.at(-1);
    if (prev && !prev.memory && !prev.tie && prev.midi!=null && pin.midi!=null &&
        (pin.x-(prev.unison??prev.x))*seconds<.026 && pin.x>=prev.x) {
      // Exact arranged pitches keep their own gates, including rolled
      // chords. Treat them as a single fan, never as a very fast arpeggio.
      const origin=prev.unison??prev.x;
      let start=part.length-1;
      while(start>0 && part[start-1].unison===origin)start--;
      const group=part.slice(start);
      if(group.some(p=>p.midi===pin.midi))return;
      group.push(pin);
      group.sort((a,b)=>a.midi-b.midi);
      group.forEach((p,i)=>{
        p.unison=origin;
        p.voices=group.length;
        p.fan=2*i/(group.length-1)-1;
        p.direction=p.repeat=p.rate=0;
      });
    } else articulate(pin,prev,prev?(pin.x-prev.x)*seconds:Infinity);
    part.push(pin);
  }
  // Keep one level per confirmed attack for this Listen session. Raw
  // level survives the musical velocity floor and ceiling. Never adjust
  // the input gain, pitch detector or the notes sent to the band.
  function pickRange() {
    const levels=[];
    let current,started,centre=-30,halfRange=17;
    function learn(db) {
      if(levels.length===32)levels.shift();
      levels.push(db);
      if(levels.length<4)return;
      // Trim outliers on both sides. Limit how far the range can move
      // after one pick and leave room for accents in a quiet passage.
      const sorted=levels.slice().sort((a,b)=>a-b);
      const trim=Math.max(1,Math.floor(sorted.length*.2));
      const lo=sorted[trim],hi=sorted[sorted.length-1-trim];
      const target=Math.max(9,Math.min(22,.62*(hi-lo)));
      centre+=Math.max(-3,Math.min(3,((lo+hi)*.5-centre)*.35));
      halfRange+=(target-halfRange)*.35;
    }
    return (pin,e,noise)=>{
      const now=e.t??performance.now()*.001;
      if(e.type==='frame'){
        // Catch the peak as the analysis window fills. A long sustain
        // or a swelling tail cannot set the range for subsequent picks.
        if(pin!==current || now-started>.065 || e.silenceSec>0)return;
      } else if(pin!==current){
        if(current?.attackDb!=null && (current.midi!=null || current.tones))
          learn(current.attackDb);
        current=pin;
        started=now;
      }
      const rms=e.attackRms??e.rms;
      if(!(rms>0) || !Number.isFinite(rms) || rms<=(pin.attackPeak||0))return;
      const floor=Number.isFinite(noise) ? Math.max(0,noise) : 0;
      if(rms<2*floor)return;
      pin.attackPeak=rms;
      pin.attackDb=10*Math.log10(Math.max(1e-10,rms*rms-floor*floor));
      pin.intensity=.5+.5*Math.tanh(1.19*(pin.attackDb-centre)/halfRange);
    };
  }
  const intensityOf=pin=>pin.intensity??pin.v;
  // Follow the envelope relative to the attack, so a held note can
  // bloom or die away without pumping at each detector hop.
  function followLevel(pin,e) {
    if(!(e.rms>0) || !Number.isFinite(e.rms) || e.silenceSec>0)return;
    const ratio=pin.attackPeak ? Math.sqrt(e.rms/pin.attackPeak) : 1.9*Math.sqrt(e.rms)/Math.max(.18,pin.v);
    const target=Math.min(1.48,Math.max(.14,ratio));
    const last=pin.gain??1;
    pin.gain=last+(target-last)*(target>last ? .46 : .28);
  }
  // A path is a short, local pitch envelope. Preserve the beginning and
  // recent detail if someone holds a bend for longer than six seconds.
  function tracePitch(pin,e,x,seconds) {
    if(!pin || pin.midi==null || e.poly || !(e.conf>.68) || e.silenceSec>0 ||
        !Number.isFinite(e.bendSemis) || Math.abs(e.bendSemis)>24 || x<pin.x)return;
    const path=pin.path;
    const t=path?.at(-1)?.[0]??pin.x;
    if(x<t)return;
    const last=pin.bend||0;
    const shift=pin.shift||0;
    let pitch=e.bendSemis+shift;
    if(e.t!=null) {
      pin.sampleTime=e.t;
      pin.level=e.rms;
      pin.trust=e.conf;
    }
    // One bad octave from a partial should not turn into a dive. Allow a
    // real jump once the next frame confirms it, including a long slide.
    if(Math.abs(pitch-last)>Math.min(7,Math.max(3.5,75*(x-Math.max(t,pin.steadyAt??t))*seconds)) &&
        !(pin.pendingPitch!=null && Math.abs(pin.pendingPitch-pitch)<1.5)) {
      pin.pendingPitch=pitch;
      return;
    }
    pin.pendingPitch=null;
    if(Math.abs(pitch)<(last ? .055 : .10))pitch=0;
    if(Math.abs(pitch-last)<.042){
      pin.steadyAt=x;
      return;
    }
    const p=pin.path||=[[pin.x,0]];
    const start=Math.max(t,pin.steadyAt??t,x-.05/seconds);
    if(start>t)p.push([start,last]);
    if(p.length>=192)p.splice(1,96,...p.slice(1,97).filter((_,i)=>i%2));
    p.push([x,pitch]);
    pin.bend=pitch;
    const dir=Math.sign(pitch-last);
    if(pin.slope && dir!==pin.slope && Math.abs(pitch-last)>.065)pin.turn=x;
    if(Math.abs(pitch-last)>.065)pin.slope=dir;
  }
  // On a quick slide the listener can successively lock to several
  // frets. Join only contiguous locks on a clean, already moving pitch
  // with no drop or fresh attack between them. Leave the audio alone.
  function continueSlide(pin,e,onset,x,seconds) {
    if(!pin || e.t==null || e.t!==pin.offTime || !Number.isFinite(e.exactMidi) ||
        !(pin.trust>.91 && e.t-pin.sampleTime<.052 && pin.level>0) ||
        (onset && (onset.attack!==e.t || !(onset.conf>.91))))return false;
    const step=e.exactMidi-pin.origin-(pin.shift||0);
    const slope=(pin.bend||0)-(pin.shift||0);
    const gap=step-slope;
    const ratio=e.vel/Math.min(1,1.9*Math.sqrt(pin.level));
    if(!(Math.abs(slope)>.19 && Math.abs(step)<3 && Math.abs(step)>.5 &&
        step*slope>0 && Math.abs(gap)<1.75 && Math.sign(step)*gap>-.15 &&
        ratio>=.72 && ratio<1.12))return false;
    pin.lock=e.midi;
    pin.shift=e.exactMidi-pin.origin;
    pin.held=true;
    pin.end=pin.offTime=undefined;
    tracePitch(pin,{bendSemis:0,conf:1},x,seconds);
    return true;
  }
  function atPitch(pin,x) {
    const path=pin.path;
    if(!path?.length)return pin.bend||0;
    let i=path.length-1;
    while(i>0 && path[i][0]>x)i--;
    const [t,a]=path[i],next=path[i+1];
    return !next||t>=x ? a : a+(next[1]-a)*(x-t)/(next[0]-t);
  }
  // Do not invent frets or octaves from a chromagram. Two consistent
  // frames can feed colour into a strum, even without a single pitch lock.
  function strum(pin,e,x,seconds) {
    if(!pin || pin.midi!=null || e.silenceSec>0 || !e.chroma ||
        x<pin.x || (x-(pin.ringing??pin.x))*seconds>.18)return;
    const bins=e.chroma,peak=Math.max(...bins);
    if(!(peak>.12) || bins.length!==12)return;
    const tones=[];
    for(let i=0;i<12;i++){
      if(bins[i]>=peak*.47 && bins[i]>=bins[(i+11)%12] && bins[i]>bins[(i+1)%12])
        tones.push(i);
    }
    const stable=tones.filter(i=>pin.peaks?.includes(i));
    pin.peaks=tones;
    if(!e.poly || stable.length<2)return;
    // The lowest strings may arrive first. Allow a slower string to
    // join during the attack, then freeze the fan through the decay.
    if(!pin.tones || ((x-pin.x)*seconds<.18 && stable.length>pin.tones.length))
      pin.tones=stable.sort((a,b)=>bins[b]-bins[a]).slice(0,4).sort((a,b)=>a-b);
    pin.rms=e.rms;
    pin.ringing=x;
    pin.end=x+.06/seconds;
  }
  // A clean new pick can hit the same ringing string without a second
  // pitch event. Require a fresh transient, a level rise and the same
  // measured pitch after the pick. Never multiply ticks on a held note.
  function repeatPick(pin,prev,e,x,seconds) {
    if(!prev?.held || pin.midi!=null || pin.tones || e.poly || e.silenceSec>0 ||
        !((x-pin.x)*seconds<.084 && (pin.x-prev.x)*seconds<.204 &&
          pin.hint===prev.midi && Math.abs(e.midi-prev.midi)<.26 &&
          pin.conf>.76 && e.conf>.93 && e.rms>pin.level*1.22 &&
          e.t-pin.attack>.027))return false;
    prev.held=false;
    prev.end=pin.x;
    pin.midi=prev.midi;
    pin.v=clamp01(Math.sqrt(e.rms)*1.9);
    pin.held=true;
    pin.origin=e.midi;
    pin.inferred=true;
    articulate(pin,prev,(pin.x-prev.x)*seconds);
    return true;
  }
  function ringing(pin,e,x,seconds) {
    return pin?.tones && e.poly && (x-pin.ringing)*seconds<.105 && e.rms<=pin.rms*1.34;
  }
  function pitchRole(pin,chord,bend) {
    return functionOf(bend && Math.abs(bend)>.62 ? {midi:pin.midi+bend} : pin,chord);
  }
  // Motion uses one-shot impulses. Light lasts through the actual gate,
  // then leaves a slow trace in the transported volume. Past notes shown
  // in the comparison can never wake the other musician.
  function impulses(score,at,seen,reviewPhase) {
    const hits=[],lit=[],bends=[],sweep=[],shape=[],motion=[],excitation=[],strikes=[],lights=[];
    const count=score.bars*score.beats;
    // A sound check has no chart time. Age just the player's ink, leaving
    // the playhead, backing and phrase comparison at rest.
    const check=score.check;
    const head=check ? check.x+(performance.now()-check.start)*.002/count : at/score.bars;
    const until=(.5-head)*count;
    const handoff=score.trade && score.live ? (until>0 ? -ease(clamp01(1.-until/2)) :
      ease(clamp01(1.-(1.-head)*count/2))) : 0;
    let tension=0,intensity=0;
    // Priority goes to sounding notes on either side before fading tails.
    // The GPU has room for twelve new impulses and eight moving lights.
    const seconds=pairSeconds(score);
    const parts=score.playerSide?[score.player,score.band]:[score.band,score.player];
    for(let pass=0;pass<2;pass++) for(const part of parts) {
      const human=part===score.player;
      const side=human ? -1 : 1;
      for (let i=part.length-1;i>=0;i--) {
        const pin=part[i], age=(head-pin.x)*count;
        if((age<0 || pin.memory) && !score.review)continue;
        const end=check ? (check.release==null ? head : pin.x+(check.release-check.start)*.002/count) :
          pin.held ? head : pin.end ?? pin.x+.16/count;
        const elapsed=Math.max(0,(head-end)*count);
        if(score.review) {
          if(pass || human!==score.playerSide ||
              !sounding(pin,(reviewPhase+(score.trade&&pin.x>=.5?1:0))/(score.trade?2:1),pin.memory?1:head,score))continue;
        } else if((elapsed>0)!==!!pass || elapsed>1.4)continue;
        const x=centre(pin,score,human);
        const point=score.review ? (reviewPhase+(score.trade&&pin.x>=.5?1:0))/(score.trade?2:1)
          : end>=head ? head : Math.max(pin.x,end-1e-7);
        const chord=harmonyAt(pin.track||score.track,point);
        // The light travels with the sounding end of the score stroke.
        // A pickup cannot wrap into the next turn on a long release.
        const boundary=score.trade && pin.x<.5 ? .5 : 1;
        const tip=check ? x : centre({x:Math.min(point,boundary-1e-7)},score,human);
        const bend=atPitch(pin,point);
        // Use the slope over one detector hop, including the release
        // direction. No synthetic LFO. A stopped string stops stirring.
        const delta=pin.path?.length ? bend-atPitch(pin,Math.max(pin.x,point-.042/seconds)) : 0;
        const speed=Math.tanh(1.9*delta);
        const turn=pin.turn!=null && point>=pin.turn ? Math.exp(-(point-pin.turn)*seconds*27) : 0;
        const rate=pin.rate||0, repeat=(pin.repeat||0)*rate;
        const ageSec=age*seconds/count;
        const lift=(pin.bright==null?0:clamp01((pin.bright-.04)*4));
        const tight=clamp01(rate*.83+lift*.25+(pin.mute||0)*.43);
        const initial=pin.path?.[0]?.[1]||0;
        const launch=pin.direction || (initial ? -Math.tanh(initial/4) : 0);
        const start=harmonyAt(pin.track||score.track,pin.x);
        const roles=pin.tones;
        const voices=roles?.length||pin.voices||1;
        const touch=intensityOf(pin);
        const strength=(.12+1.02*touch)*(.82+.24*touch)*(pin.midi==null&&!roles?.length ? .44 : 1)*
          (1-.32*rate)/Math.sqrt(voices);
        // Wait only on an unresolved transient. A pitch lock inherits the
        // pick's time and energy and cannot fire a second attack.
        const pending=pin.midi==null && !roles && ageSec<(pin.peaks?.length ? .09 : .052);
        const attack=!seen.has(pin)&&(score.live||check)&&!score.still&&!pin.tie&&age<.7&&!pending;
        if(attack)seen.add(pin);
        const light=score.review ? .55 : (pin.gain??1)*((.43+.29*touch-.24*rate)+(pin.tie ? 0 :
          (.26+.33*touch+.39*rate+.16*lift)*Math.exp(-ageSec*(13+24*rate)))+.19*Math.abs(speed)+.12*turn)*
          Math.exp(-elapsed*seconds/count*(9.6+19*rate));
        // Light follows the string in seconds. A fast excitation feeds
        // a slower glow. Use the closed-form response to the pick so
        // a missed frame cannot stretch it or re-fire a held bend.
        const releaseSec=elapsed*seconds/count;
        const time=Math.max(0,ageSec-releaseSec)*(1+1.35*rate+.55*(pin.mute||0));
        const steady=score.review||score.still;
        const strike=steady||pin.tie||pending ? 0 : (.28+.75*touch+.17*lift);
        const fast=Math.exp(-time*22);
        const flash=strike*fast;
        const bloom=strike*2.34*(Math.exp(-time*6.8)-fast);
        const sustain=steady ? .55 : (.25+.23*touch-.12*rate)+.21*Math.abs(speed)+.15*turn;
        const power=strength*(steady?1:(pin.gain??1));
        const prompt=power*(flash+.32*sustain)*Math.exp(-releaseSec*(32+22*rate));
        const diffuse=power*(.88*bloom+.68*sustain)*Math.exp(-releaseSec*(10+21*rate));
        const n=roles?.length||1;
        for(let k=0;k<n;k++){
          const fan=roles ? k*2/(n-1)-1 : pin.fan||0;
          const dy=voices>1 ? (roles?-.91:.91)*fan : launch;
          const colour=roles ? {midi:roles[k]} : pin;
          const y=roles ? .5-.15*fan : pitchY(pin.midi==null?null:pin.midi+initial);
          const height=pin.midi==null ? y : pitchY(pin.midi+bend);
          if(attack && hits.length<48) {
            hits.push(x,y,side*strength,dy);
            strikes.push(pitchRole(colour,start,initial));
            shape.push(Math.max(tight,voices>1 ? .36 : 0),repeat);
          }
          if(lit.length>=24 || light<.016)continue;
          lights.push(pitchRole(colour,chord,bend));
          intensity+=strength*light;
          lit.push(tip,height,side*strength*light);
          excitation.push(prompt,diffuse);
          bends.push(Math.tanh(bend/2)*2,pin.recalled?1:0);
          motion.push(speed,turn);
          // The wake peels away from the score position. Runs climb or
          // dive, chords open, and closely spaced picks stay close to home.
          const u=pin.tie||score.review ? 0 : clamp01(ageSec/(.32-.20*rate));
          const reach=Math.sin(u*Math.PI)*(.048+.28*strength)*(1-.62*tight);
          const drift=dy || (repeat ? .55*repeat : .64*Math.cos(pin.x*18+u*4));
          sweep.push((reach*(1-.42*Math.abs(dy))+.049*speed)*(tip>.93?-1:1),
            reach*drift+.092*speed);
          const pcs=chord?.pcs||pin.chord;
          if(colour.midi!=null && pcs?.length && !pcs.includes((Math.round(colour.midi+bend)+12)%12))
            tension=Math.max(tension,light);
        }
      }
    }
    const c=harmonyAt(score.track,head);
    const pulse=score.levels?.[Math.floor(head*count*2)]||0;
    const drive=score.live ? clamp01(.09+.19*clamp01(((score.tempo||92)-56)/105)+
      .35*(1-Math.exp(-pulse))+.37*clamp01(intensity)) : .09;
    return {hits,lit,bends,sweep,shape,motion,excitation,strikes,lights,handoff,tension,playing:score.live||score.review||!!check,
      mood:[c?.colour??.58,drive,clamp01(.59*(c?.strain||0)+.71*tension)]};
  }
  function fit(canvas,scale) {
    const w=Math.round(canvas.clientWidth*scale), h=Math.round(canvas.clientHeight*scale);
    if (canvas.width!==w) canvas.width=w;
    if (canvas.height!==h) canvas.height=h;
  }

  function reviewKeys(score){
    // Trade has two equal halves. A short reply refers to the bar
    // containing the original input, which can precede the answer.
    const first=2*score.firstBar;
    return [first,score.trade?first+1:2*Math.floor(score.sourceBar??score.firstBar)];
  }
  // Reparent one surface on settings changes. Losing the context never
  // takes the score or the transport with it.
  function studio(wake) {
    const surface=document.createElement('canvas'), fallback=document.createElement('canvas');
    let gpu, lost=false, previous=0, seen=new WeakSet();
    let level=0, slow=0, stable=0, limited=false, painted=0, soft, softWide;
    // Before playing, a drag can stir the resting study. This separate
    // force has no path to Listen, performance events or score memory.
    let interactive=false, drag, brush, driftUntil=0;
    const stroke=e=>{
      if(!interactive || !e.isPrimary)return;
      const down=e.type==='pointerdown';
      if(down ? e.button!==0 : drag?.id!==e.pointerId)return;
      if(down)e.currentTarget.setPointerCapture(e.pointerId);
      const {left,top,width,height}=e.currentTarget.getBoundingClientRect();
      if(!width || !height)return;
      const x=clamp01((e.clientX-left)/width),y=1-clamp01((e.clientY-top)/height);
      const dx=down ? (x<.5?1:-1) : (x-drag.x)*width/height;
      const dy=down ? .4 : y-drag.y;
      const amount=down ? 2.5 : Math.min(23,4.8/Math.max(.001,Math.hypot(dx,dy)));
      brush=[x,y,dx*amount,dy*amount];
      drag={x,y,id:e.pointerId};
      driftUntil=performance.now()+3100;
      wake(true);
    };
    const release=()=>{drag=null};
    for(const c of [surface,fallback]){
      c.addEventListener('pointerdown',stroke);
      c.addEventListener('pointermove',stroke);
      c.addEventListener('lostpointercapture',release);
    }
    const onLoss=e=>{ e.preventDefault(); lost=true; wake(true); };
    const onRestore=()=>{ lost=false; gpu=undefined; seen=new WeakSet(); wake(true); };
    surface.addEventListener('webglcontextlost',onLoss);
    surface.addEventListener('webglcontextrestored',onRestore);
    return {
      forget(){gpu?.forget()},
      retain(score){gpu?.retain(reviewKeys(score))},
      draw(stage,score,at,still,changed,reviewPhase=0) {
        const w=stage.clientWidth,h=stage.clientHeight;
        if (!w || !h) return;
        const wide=stage.classList.contains('ir-fluid');
        const compact=window.innerWidth<760 || limited;
        const aspect=wide ? 6 : Math.max(.8,Math.min(6,Math.round(4*w/h)/4));
        if (gpu && !lost && (gpu.wide!==wide || gpu.compact!==compact ||
            aspect/gpu.aspect>1.6 || gpu.aspect/aspect>1.6)) {
          gpu.dispose();
          gpu=undefined;
          previous=0;
        }
        if (gpu===undefined) {
          gpu=createFluid(surface,compact,wide,aspect);
          if (!gpu && !compact && !lost) {
            limited=true;
            gpu=createFluid(surface,true,wide,aspect);
          }
        }
        const canvas=gpu && !lost ? surface : fallback;
        if (canvas.parentNode!==stage) stage.replaceChildren(canvas);
        const ready=!score.live && !score.review && !still;
        if(ready!==interactive){
          interactive=ready;
          for(const c of [surface,fallback]){
            c.style.cursor=ready?'crosshair':'';
            c.style.touchAction=ready?'none':'';
          }
          drag=brush=null;
          driftUntil=0;
        }
        score.viewWidth=w;
        const now=performance.now();
        const stirring=interactive && now<driftUntil;
        const gap=previous ? now-previous : 0;
        // Lower only render cost. The transport and single playhead
        // continue to sample the original audio clock at every quality.
        if (gap>0 && gap<100 && score.live && !still) {
          slow=gap>22 ? slow+1 : Math.max(0,slow-1);
          stable=gap<18.7 ? stable+1 : 0;
          if (slow>14 && level<3) {level++;slow=0;stable=0}
          if (slow>50 && !compact) {limited=true;slow=0;level=1}
          if (stable>300 && level) {level--;stable=0}
        }
        const scale=Math.min(wide ? 2.5 : Math.min(2,Math.max(1.5,window.devicePixelRatio||1)),Math.sqrt(1550000/(w*h)));
        fit(canvas,scale*[1,.8,.6,.45][level]);
        const dt=previous && !still ? Math.min(.046,gap*.001) : 0;
        const moving=(score.live && !still) || stirring || (ready && (canvas===surface || !!score.check));
        const hold=score.review || stirring;
        if(ready && !stirring && moving){
          wake();
          // The clear surface can run at 24 Hz. The audio clock and
          // pointer and live string gestures bypass this idle limit.
          if(!score.check && !changed && previous && gap<40)return;
        }
        previous=moving ? now : 0;
        const data=impulses(score,at,seen,reviewPhase);
        if(stirring){
          data.brush=brush;
          brush=null;
          wake(true);
        }
        if (canvas===surface) {
          if(!compact && score.input && (score.trade || score.gap) && !score.still){
            const head=at/score.bars;
            if(score.review){
              const side=+score.playerSide;
              const offset=side && score.gap ? score.sourceBar%1 : 0;
              if(Number.isFinite(offset) && reviewPhase+offset<1)
                data.snapshot={review:true,key:reviewKeys(score)[side],phase:reviewPhase+offset};
            } else if(score.live){
              const side=score.trade && head>=.5 ? 1 : 0;
              data.snapshot={key:2*score.firstBar+side,phase:phaseOf(head,score)};
            }
          }
          gpu.draw(moving,score.dark,dt,data,hold,level>=2);
        } else if (changed || data.hits.length || now-painted>50) {
          if(!soft || softWide!==wide){
            softWide=wide;
            soft=softwareFlow(wide);
          }
          soft(canvas,moving,hold,Math.min(.06,(now-painted)*.001),data,score.dark);
          painted=now;
        }
      },
      dispose() {
        for(const c of [surface,fallback]){
          c.removeEventListener('pointerdown',stroke);
          c.removeEventListener('pointermove',stroke);
          c.removeEventListener('lostpointercapture',release);
        }
        surface.removeEventListener('webglcontextlost',onLoss);
        surface.removeEventListener('webglcontextrestored',onRestore);
        gpu?.dispose();
      }
    };
  }
  // The score remains available on PCs with hardware acceleration
  // disabled. Carry two dye densities on a small CPU grid there. The
  // three-dimensional light, ripples and fine bloom stay on the GPU.
  function softwareFlow(wide) {
    const w=wide ? 312 : 172, h=wide ? 56 : 96, size=w*h;
    const layer=document.createElement('canvas');
    layer.width=w;layer.height=h;
    const source=layer.getContext('2d');
    const pixels=source.createImageData(w,h);
    const field=()=>new Float32Array(size);
    // Two velocity components, then neutral, root, third, fifth and other.
    let pressure=field(),next=field(),flow=Array.from({length:7},field),step=flow.map(field);
    const palette=[[213,204,186],[255,174,30],[255,67,102],[20,210,248],[168,83,255]];
    const height=field(),speed=field();
    let time=0,light=.58;
    const div=field();
    function jet(x,y,r,dx,dy,mass,role=-1) {
      const [u,v]=flow, dye=flow[3+role];
      const cx=x*w,cy=y*h,radius=r*h;
      for(let j=Math.max(1,Math.floor(cy-3*radius));j<=Math.min(h-2,cy+3*radius);j++){
        for(let i=Math.max(1,Math.floor(cx-3*radius));i<=Math.min(w-2,cx+3*radius);i++){
          const a=(i-cx)/radius,b=(j-cy)/radius,k=i+j*w;
          const f=Math.exp(-a*a-b*b);
          u[k]+=f*h*(dx-.55*b);
          v[k]+=f*h*(dy+.55*a);
          dye[k]+=f*Math.abs(mass);
          speed[k]+=f*mass*.9;
        }
      }
    }
    function advance(dt) {
      const [u,v]=flow;
      for(let k=w+1;k<size-w-1;k++)div[k]=u[k]-u[k-1]+v[k]-v[k-w];
      for(let j=0;j<9;j++){
        for(let k=w+1;k<size-w-1;k++)
          next[k]=.25*(pressure[k-1]+pressure[k+1]+pressure[k-w]+pressure[k+w]-div[k]);
        [pressure,next]=[next,pressure];
      }
      for(let k=w+1;k<size-w-1;k++) {
        u[k]-=pressure[k+1]-pressure[k];
        v[k]-=pressure[k+w]-pressure[k];
      }
      for(let j=1;j<h-1;j++)for(let i=1;i<w-1;i++){
        const k=i+j*w;
        const x=Math.max(0,Math.min(w-1.01,i-dt*u[k])), y=Math.max(0,Math.min(h-1.01,j-dt*v[k]));
        const a=x-(x|0),b=y-(y|0),l=(x|0)+(y|0)*w;
        for(let c=0;c<flow.length;c++){
          const f=flow[c];
          step[c][k]=((f[l]*(1-a)+f[l+1]*a)*(1-b)+(f[l+w]*(1-a)+f[l+w+1]*a)*b)*(1-dt*(c<2 ? .48 : .69));
        }
      }
      [flow,step]=[step,flow];
    }
    let live=false;
    function reset(){
      for(const f of [...flow,...step,pressure,next])f.fill(0);
      for(let i=0;i<size;i++)height[i]=.18*Math.sin((i%w)*.16)+.12*Math.cos(Math.floor(i/w)*.2);
      speed.fill(0);
    }
    reset();
    return (canvas,moving,hold,dt,{hits,lit,excitation,brush,shape,motion,strikes,lights,mood},night)=>{
      const ctx=canvas.getContext('2d');
      if(!ctx)return;
      if(!moving && live && !hold)reset();
      live=moving;
      if(moving){
        for(let i=0;i<hits.length;i+=4){
          const x=hits[i],s=hits[i+2];
          const force=Math.abs(s),radius=(.035+.098*force)*(1-.32*shape[i/2]);
          jet(x,hits[i+1],radius,(x>.93?-1:1)*(.65+2.25*force),
            (hits[i+3]*2+shape[i/2+1])*force,3*force,strikes[i/4]);
        }
        if(brush)jet(brush[0],brush[1],.095,brush[2],brush[3],1);
        for(let i=0;i<lit.length;i+=3){
          const power=Math.abs(lit[i+2]);
          jet(lit[i],lit[i+1],.046+.068*Math.min(1,power),.24,.18+motion[i/3*2]*2,power*dt*8,lights[i/3]);
        }
        advance(Math.min(.04,dt));
        light+=(mood[0]-light)*dt*2.6;
        time+=dt;
        for(let k=w+1;k<size-w-1;k++){
          const lap=height[k-1]+height[k+1]+height[k-w]+height[k+w]-4*height[k];
          const wind=.28*Math.sin(k%w*.14-time*1.6+Math.floor(k/w)*.16);
          speed[k]=(speed[k]+dt*((61+41*mood[1])*lap+wind))*(1-dt*.94);
        }
        for(let k=w+1;k<size-w-1;k++)height[k]+=dt*speed[k];
      }
      for(let k=0;k<size;k++){
        const i=4*k,shine=1+Math.min(.95,Math.abs(height[k]))*(night ? 1 : .41);
        const base=night ? 22 : 139;
        let r=base+light*6,g=base+2,b=base-(night ? 1 : 5);
        for(let j=0;j<palette.length;j++){
          const dye=flow[j+2][k];
          if(dye<.001)continue;
          const s=clamp01(dye*1.3);
          r+=s*(palette[j][0]-r);
          g+=s*(palette[j][1]-g);
          b+=s*(palette[j][2]-b);
        }
        pixels.data[i]=r*shine;
        pixels.data[i+1]=g*shine;
        pixels.data[i+2]=b*shine;
        pixels.data[i+3]=255;
      }
      source.putImageData(pixels,0,0);
      ctx.setTransform(1,0,0,-1,0,canvas.height);
      ctx.drawImage(layer,0,0,canvas.width,canvas.height);
      for(let i=0;i<lit.length;i+=3){
        // Mirror the same timing when WebGL is unavailable. Let the
        // brief core widen into the slower bloom without moving the ink.
        const pulse=excitation[i/3*2],bloom=excitation[i/3*2+1];
        const x=lit[i]*canvas.width,y=lit[i+1]*canvas.height;
        const r=canvas.height*(.096+.139*bloom/(.018+pulse+bloom));
        const glow=ctx.createRadialGradient(x,y,0,x,y,r);
        const ink=palette[1+lights[i/3]],hot=clamp01(pulse*1.4);
        const core=ink.map(c=>Math.round(c+(255-c)*hot));
        glow.addColorStop(0,'rgba('+core+',1)');
        glow.addColorStop(.17,'rgba('+ink+',.94)');
        glow.addColorStop(1,'rgba('+ink+',0)');
        ctx.globalAlpha=clamp01(pulse+.76*bloom);
        ctx.fillStyle=glow;
        ctx.fillRect(x-r,y-r,2*r,2*r);
      }
      ctx.globalAlpha=1;
    };
  }


  // A separate score keeps exact attack positions readable even in the
  // dock. The band marks are round, the player's are diamonds. Unpitched
  // onsets get a vertical tick only. No notes are fabricated for a preview.
  function drawTimeline(canvas,score,full,dark) {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    const ctx=canvas.getContext('2d');
    if (!ctx) return;
    fit(canvas,Math.min(3,Math.max(2,window.devicePixelRatio||1)));
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.clearRect(0,0,w,h);
    const {bars,beats,band,player,trade}=score;
    const style=getComputedStyle(canvas);
    const ink=style.color;
    for (let i=0;i<bars*beats;i++) {
      const x=Math.floor(w*i/(bars*beats));
      const bar=i%beats===0;
      if (!bar && w<bars*beats*7) continue;
      ctx.fillStyle=ink;
      ctx.globalAlpha=bar ? .24 : .14;
      ctx.fillRect(x,bar ? 0 : h*.28,1,bar ? h : h*.44);
      ctx.globalAlpha=.52;
      ctx.fillRect(x,h-(bar ? 6 : 3),1,bar ? 6 : 3);
    }
    if (!full && trade) {
      ctx.globalAlpha=.48;
      ctx.fillStyle=ink;
      ctx.fillRect(0,h-2,w*.5-2,2);
      ctx.fillRect(w*.5+2,h-2,w*.5-2,2);
    }
    ctx.globalAlpha=1;
    ctx.font='550 12px '+style.fontFamily;
    ctx.textBaseline='middle';
    let labelEnd=-1;
    const dots=[...band,...player].sort((a,b)=>a.x-b.x);
    for (let i=0;i<dots.length;i++) {
      const pin=dots[i], human=pin.t==null;
      const r=(full ? 2.7 : 1.3)+intensityOf(pin)*(full ? 2.3 : 1);
      const x=Math.max(r,Math.min(w-r,pin.x*w)), y=heightOf(pin.midi)*h;
      ctx.beginPath();
      if (pin.midi==null) ctx.rect(x-1,y-r*1.4,2,2.8*r);
      else if (human) {
        ctx.moveTo(x,y-r*1.25);
        ctx.lineTo(x+r*1.25,y);
        ctx.lineTo(x,y+r*1.25);
        ctx.lineTo(x-r*1.25,y);
      } else ctx.arc(x,y,r,0,2*Math.PI);
      ctx.fillStyle=noteInk(pin,score,pin.x);
      ctx.fill();
      if (full && pin.midi!=null && w>560 && x>labelEnd) {
        const name=pitchName(pin), end=x+r+4+ctx.measureText(name).width;
        if (end+8<(dots[i+1]?.x??1)*w) {
          ctx.fillText(name,x+r+4,y);
          labelEnd=end;
        }
      }
    }
  }

  // Each half reads left to right. Identical beats have the same offset
  // from their own downbeat, and both halves use the same pitch scale.
  function sounding(pin,t,head,score) {
    // Neither an ungated attack nor a pluck tells us how long it rang.
    const end=pin.held ? head : pin.end ?? pin.x+.2/(score.beats*score.bars);
    return pin.x<=t && t<=Math.min(head,end);
  }
  function drawReply(canvas,score,head,phase,inline=false) {
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if (!w || !h) return;
    const c=canvas.getContext('2d');
    if (!c) return;
    fit(canvas,Math.min(3,Math.max(2,window.devicePixelRatio||1)));
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    c.clearRect(0,0,w,h);
    const style=getComputedStyle(canvas);
    const color=key=>style.getPropertyValue(key).trim();
    const row=h, half=w/2, margin=inline ? (row<56 ? 3 : 17) : parseFloat(color('--bar-top')) || 20;
    const turns=score.trade ? 2 : 1, span=score.bars/turns;
    const n=span*score.beats;
    const beatWidth=half/n;
    const spacious=row>=86 && beatWidth>41;
    const pad=spacious ? 15 : 8;
    const room=Math.max(4,row-margin-pad*2);
    // Leave the call in place when an answer enters in a new octave.
    // Compress the extremes of the register like the liquid's jets.
    score.viewWidth=w;
    c.font='500 12px '+style.fontFamily;
    c.textBaseline='middle';
    const rect=(x,y,width,height,ink,alpha)=>{
      c.globalAlpha=alpha;
      c.fillStyle=ink;
      c.fillRect(x,y,width,height);
    };
    for (let lane=0;lane<2;lane++) {
      const origin=lane*half;
      if (inline) {
        for (let i=0;i<span;i++) {
          const slot=score.trade ? i+lane*span : i, x=origin+i*beatWidth*score.beats;
          rect(x,0,1,row,style.color,.24);
          if (margin<16 || beatWidth*score.beats<30) continue;
          c.globalAlpha=score.live && slot===score.index && lane===+cursorOnPlayer(score) ? 1 : .73;
          c.fillText(score.pairNames?.[lane] || score.labels[slot] || '·',x+5,9,beatWidth*score.beats-9);
        }
      }
      if ((score.live || score.review) && lane===+cursorOnPlayer(score)) {
        const onBeat=Math.min(n-1,Math.floor(phase*n));
        rect(origin+onBeat*beatWidth,0,beatWidth,row,style.color,.055);
      }
      for (let i=1;i<n;i++) {
        if (i%score.beats===0) continue;
        const x=Math.round(origin+i*beatWidth);
        rect(x,margin,1,row-margin,style.color,.1);
        rect(x,row-5,1,5,style.color,.35);
        if (beatWidth>=60 && margin>20) {
          c.globalAlpha=.58;
          c.fillText(String(1+i%score.beats),x+6,margin/2);
        }
      }
      if (room>=28) {
        const mid=margin+pad+room*register(60);
        rect(origin,Math.floor(mid),half,1,style.color,.068);
      }
    }
    c.font='580 '+(spacious ? 14 : 12)+'px '+style.fontFamily;
    const marks=[];
    for (const part of [score.band,score.player]) for (const p of part) {
      const human=part===score.player;
      // A pickup stays on the player's side. The answer gets a fresh
      // measure at the handoff so it cannot inherit an earlier attack.
      const turn=+(score.trade && p.x>=.5), origin=human ? half : 0;
      if (score.trade && human && head>=.5 && !turn) continue;
      const first=p.path?.[0]?.[1]||0;
      const x=centre(p,score,human)*w, y=margin+pad+room*register(first?p.midi+first:p.midi);
      const release=p.held ? head : p.end ?? p.x;
      const end=Math.max(x,origin+half*Math.min(1,Math.min(p.memory?1:head,release)*turns-turn));
      const ink=noteInk(first?{midi:p.midi+first,track:p.track}:p,score,p.x);
      const scale=p.voices>1 ? .68 : 1-(p.rate||0)*.36;
      const r=scale*((spacious ? 4.2 : 2.7)+intensityOf(p)*(spacious ? 2.3 : 1.75));
      const active=(score.live || score.review) && human===score.playerSide && (!p.memory || score.reference || score.review)
        && sounding(p,(phase+turn)/turns,p.memory?1:head,score);
      marks.push({x,y,end,r,ink,human,active,p,origin});
      if (end-x<2 || p.midi==null) continue;
      const thick=(spacious ? 10 : 7)*scale;
      const track=p.track||score.track||[];
      if(p.path?.length>1 && end-x>2) {
        // Follow the string all the way to the head. Stroke a soft body
        // and one bright centreline, leaving the unbent attack in place.
        const stop=Math.min(p.memory?1:head,release);
        const map=t=>Math.min(end,Math.max(x,origin+half*(t*turns-turn)));
        const ordinate=b=>margin+pad+room*register(p.midi+b);
        let px=x,py=y,old=ink;
        const mark=marks.at(-1);
        mark.lo=mark.hi=y;
        c.save();
        c.lineJoin=c.lineCap='round';
        const stroke=()=>{
          c.strokeStyle=old;
          c.globalAlpha=p.memory ? .14 : active ? .34 : .22;
          c.lineWidth=thick;
          c.stroke();
          c.globalAlpha=p.memory ? .61 : .94;
          c.lineWidth=spacious?2.35:1.7;
          c.stroke();
          c.beginPath();
          c.moveTo(px,py);
        };
        c.beginPath();
        c.moveTo(px,py);
        const curve=(t,b,boundary=false)=>{
          const role=pitchRole(p,harmonyAt(track,t),b);
          const colour=inks[role]?.[+!!score.dark]||ink;
          const nx=map(t),ny=ordinate(b);
          if(colour!==old){
            px=boundary ? nx : (px+nx)*.5;
            py=boundary ? ny : (py+ny)*.5;
            c.lineTo(px,py);
            stroke();
            old=colour;
          }
          c.lineTo(nx,ny);
          px=nx;py=ny;
          mark.lo=Math.min(mark.lo,py);
          mark.hi=Math.max(mark.hi,py);
        };
        let j=0;
        for(const [t,b] of p.path){
          if(t>stop)break;
          while(j<track.length && track[j].x<=t){
            const boundary=track[j++].x;
            if(boundary>p.x)curve(boundary,atPitch(p,boundary),true);
          }
          curve(t,b);
        }
        while(j<track.length && track[j].x<=stop){
          const boundary=track[j++].x;
          if(boundary>p.x)curve(boundary,atPitch(p,boundary),true);
        }
        curve(stop,atPitch(p,stop));
        stroke();
        if(active && !score.review && !p.memory){
          c.fillStyle=old;
          c.beginPath();
          c.arc(px,py,spacious?3.6:2.45,0,2*Math.PI);
          c.fill();
        }
        c.restore();
        continue;
      }
      // A change under a sustained note changes the tail, never its head.
      c.save();
      c.beginPath();
      c.roundRect(x,y-thick/2,end-x,thick,Math.min(thick/2,(end-x)/2));
      c.clip();
      let from=x,colour=ink;
      const segment=to=>{
        rect(from,y-thick/2,to-from,thick,colour,active ? .68 : p.memory ? .21 : .32);
        rect(from,y-1,to-from,2,colour,p.memory ? .47 : .74);
      };
      for(const chord of track||[]){
        const to=origin+half*(chord.x*turns-turn);
        if(to<=from || chord.x<=p.x)continue;
        if(to>=end)break;
        segment(to);
        from=to;
        colour=noteInk(p,score,chord.x);
      }
      segment(end);
      c.restore();
    }
    const labels=[];
    for (const {x,y,end,r,ink,human,active,p,origin} of marks) {
      const px=Math.max(origin+r+1,Math.min(origin+half-r-1,x));
      if(p.tones){
        // Each colour is a pitch class. Keep these close to the centre
        // to distinguish them from notes at known octaves.
        const dy=spacious?6:4;
        for(let j=0;j<p.tones.length;j++){
          const line=y+(j-(p.tones.length-1)*.5)*dy;
          const tone=noteInk({midi:p.tones[j],track:p.track},score,p.x);
          rect(px,line-1,Math.max(2,end-px),2,tone,active ? .79 : .48);
          rect(px-r*.64,line-1.6,r*1.28,3.2,tone,p.memory ? .66 : 1);
        }
        continue;
      }
      if (active) {
        c.globalAlpha=.18;
        c.fillStyle=ink;
        c.beginPath();
        c.arc(px,y,r+5,0,2*Math.PI);
        c.fill();
      }
      c.globalAlpha=p.memory&&!active ? .63 : 1;
      c.beginPath();
      if (p.tie) c.roundRect(px-r,y-1.6,r*2,3.2,1);
      else if (p.midi==null) c.rect(px-1.4,y-6,2.8,12);
      else if (human) {
        c.moveTo(px,y-r*1.24);
        c.lineTo(px+r*1.24,y);
        c.lineTo(px,y+r*1.24);
        c.lineTo(px-r*1.24,y);
        c.closePath();
      } else c.arc(px,y,r,0,2*Math.PI);
      c.fillStyle=ink;
      c.fill();
      if (p.midi==null || p.repeat || row<55) continue;
      const name=pitchName(p), width=c.measureText(name).width;
      const left=Math.max(origin+1,Math.min(origin+half-width-1,px-width/2));
      const right=left+width;
      const candidates=spacious ? [y-16,y+16] : [y-14,y+14];
      for (const cy of candidates) {
        if (cy<margin+5 || cy>row-6) continue;
        if (marks.some(m=>m.p!==p && Math.max(m.x+m.r,m.end)>left-2 && m.x-m.r<right+2 && cy>(m.lo??m.y)-14 && cy<(m.hi??m.y)+14)
          || labels.some(l=>l.right>left-2 && l.left<right+2 && Math.abs(l.y-cy)<14)) continue;
        labels.push({left,right,y:cy,name,ink,alpha:c.globalAlpha});
        break;
      }
    }
    for (const {left,y,name,ink,alpha} of labels) {
      c.globalAlpha=alpha;
      c.lineWidth=3;
      c.strokeStyle=color('--iv-raised') || color('--iv-paper');
      c.strokeText(name,left,y);
      c.fillStyle=ink;
      c.fillText(name,left,y);
    }
  }

  function showFunction(el,pin,score,phase,inline=false) {
    const pitch=inline?el.lastElementChild:el.firstElementChild;
    const label=inline?pitch.previousElementSibling:el.lastElementChild;
    const x=score.trade ? (phase+(pin?.x>=.5?1:0))*.5 : phase;
    const chord=harmonyAt(pin?.track||score.track,x);
    const role=functionOf(pin,chord);
    const color=inks[role]?.[+!!score.dark]||'';
    const interval=role<0?'':intervalNames[(Math.round(pin.midi)+12-chord.root)%12];
    const name=interval ? interval+' over '+chord.name : '';
    setText(label,inline?interval:name);
    if(pitch.title!==name)pitch.title=name;
    if(el.dataset.ink!==color){
      el.dataset.ink=color;
      pitch.style.color=label.style.color=color;
    }
  }
  function compareNotes(score,head,phase) {
    // Reading a call again never creates sound or another fluid impulse.
    const at=(notes,t,first)=> {
      const pin=notes.findLast(p=>p.x>=first && (!p.memory||score.reference||score.review) &&
        sounding(p,t,p.memory?1:head,score));
      if(!pin?.path?.length)return pin;
      const b=atPitch(pin,t);
      return Math.abs(b)>.62 ? {...pin,midi:pin.midi+Math.round(b)} : pin;
    };
    if(!score.trade)return [at(score.band,phase,0),at(score.player,phase,0)];
    const start=head>=.5 ? .5 : 0;
    return [at(score.band,phase/2,0),at(score.player,start+phase/2,start)];
  }
  function attachScrub(jam,state,screen) {
    const scrub=mkLiveEl('input',{type:'range',min:0,max:10000,step:1,value:0,
      class:'ir-scrub','aria-label':'Compare phrases',hidden:true});
    screen.plot.append(scrub);
    screen.scrub=scrub;
    // One continuous time axis. A drag can cross the handoff and
    // keyboard navigation visits the two phrases in performance order.
    let drag;
    const move=e=>{
      if (drag?.id!==e.pointerId) return;
      scrub.value=String(Math.round(10000*clamp01((e.clientX-drag.left)/drag.width)));
      visual(jam,state).wake(true);
    };
    scrub.addEventListener('pointerdown',e=>{
      if (e.button!==0 || !e.isPrimary) return;
      e.preventDefault();
      const {left,width}=scrub.getBoundingClientRect();
      drag={id:e.pointerId,width,left};
      scrub.focus({preventScroll:true});
      scrub.setPointerCapture(e.pointerId);
      move(e);
    });
    scrub.addEventListener('pointermove',move);
    // Keep the exact pointer fraction when Chromium also sees a touch.
    scrub.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
    scrub.addEventListener('lostpointercapture',()=>{drag=null});
    scrub.addEventListener('input',()=>visual(jam,state).wake(true));
    scrub.addEventListener('keydown',e=>{
      if (!['ArrowLeft','ArrowRight'].includes(e.key) || !screen.reply) return;
      e.preventDefault();
      const pair=screen.reply.score;
      const steps=[...pair.band.map(pin=>scrubPosition(pin,pair,false)),
        ...pair.player.filter(pin=>!pair.trade || pin.x>=.5).map(pin=>scrubPosition(pin,pair,true))]
        .sort((a,b)=>a-b);
      scrub.value=String(e.key==='ArrowLeft' ? steps.findLast(x=>x<+scrub.value) ?? 0 :
        steps.find(x=>x>+scrub.value) ?? 10000);
      visual(jam,state).wake(true);
    });
    return scrub;
  }
  const scrubPosition=(pin,pair,player)=>(player?5000:0)+Math.min(4999,Math.ceil(phaseOf(pin.x,pair)*5000));
  // Short replies share one bar of timing across the two voices. Sweep
  // the halves in order, even through rests and replies that start mid-bar.
  // firstBar includes completed passes, so odd-length loops keep moving.
  const responsive = clock => !!clock?.arr?.scheduledReplies || clock?.mark?.response?.mode==='responsive';
  const cursorOnPlayer = score => score.live && score.responsive ? score.firstBar%2===1 : score.playerSide;
  function playerSide(score,head) {
    if(score.trade)return head>=.5;
    if(score.input && score.steady)return true;
    const human=score.player.findLast(pin=>!pin.memory);
    const partner=score.band.findLast(pin=>!pin.memory);
    if(!partner)return !!human || !!(score.gap && score.input);
    return !!human && (human.held || human.x>=partner.x);
  }
  // Trade has fixed turns. In Short replies the player owns the gap
  // until a reply actually sounds. Steady leaves the floor open.
  function turnName(score,heard,partner) {
    if (heard?.turn) return heard.turn;
    if (score.input && (score.gap || score.steady)) return score.playerSide ? 'Player' : partner;
    return null;
  }
  function beatCue(score,heard,partner) {
    const {beats,beat,bars,trade}=score;
    if (!trade) return 'Beat '+(beat+1)+' of '+beats;
    if (heard.barInTurn!==bars/2-1) return 'Bar '+(heard.barInTurn+1)+' · Beat '+(beat+1);
    const left=beats-beat, other=heard.turn==='Player' ? partner : 'Player';
    return other+' in '+left+' beat'+(left===1 ? '' : 's');
  }
  function reviewBeat(score,phase) {
    const at=phase*score.bars/(score.trade?2:1);
    const bar=Math.floor(at),beat=Math.floor(at*score.beats)%score.beats;
    return {bar,beat,label:'Bar '+(bar+1)+' · Beat '+(beat+1)};
  }
  const readPitch=pin=>pin ? (pin.tones ? 'Strum' : pin.midi==null ? 'Hit' : pitchName(pin)) : '–';

  // Only the active Jam view owns a frame request or a GPU context.
  let activeVisual;
  function visual(jam,state) {
    if (activeVisual?.state === state) return activeVisual;
    activeVisual?.dispose();
    const B = window.IntervalBand;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let target, frame = 0, page, score, lastArr, queue, next, barStart, mark;
    let measure=pickRange();
    let dirty = true, form, lastDraw=0, reply, check, wasPlaying=false, lastScreen;
    const resize = window.ResizeObserver && new ResizeObserver(()=>wake(true));
    const dispose = () => {
      resize?.disconnect();
      form?.dispose();
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      removeEventListener('iv:listen',listen);
      removeEventListener('hashchange',leave);
      if (activeVisual?.state === state) activeVisual = null;
    };
    const leave = () => { if (!jam.view.isConnected || !jam.jamShown?.()) dispose(); };
    const listening = () => !!window.IntervalListen?.getDiagnostics?.().active;
    function wake(redraw = false) {
      dirty ||= redraw;
      if (!frame && window.requestAnimationFrame) frame = requestAnimationFrame(tick);
    }
    function locate(clock) {
      if (mark !== clock.mark || lastArr !== clock.arr) {
        mark = clock.mark;
        barStart = clock.arr.marks.find(m=>m.bar===mark.bar).t;
      }
      const r = mark.response;
      const index = r?.turn ? r.barInTurn + (r.turn==='Player' ? r.span : 0) :
        responsive(clock) ? 0 : mark.bar % 4;
      return index + Math.min(.999999, clamp01((clock.sec-barStart)/clock.arr.barSec));
    }
    function listen({detail:e}) {
      const d = window.IntervalListen?.getDiagnostics?.();
      if (!d || !state.button?.isConnected) return;
      state.button.toggleAttribute('data-listening',d.active);
      const ui = jam.view.querySelector('.ir-livebar')?._refs;
      if (ui) {
        setText(ui.inText,liveInputShortText());
        ui.meterWrap.hidden = !d.active;
        if (d.active) ui.meterFill.style.width = Math.min(100, Math.round(d.rms*420))+'%';
      }
      if (e?.type==='state') {
        measure=pickRange();
        check=null;
        if (score) {
          score.player.length = 0;
          score.reference=null;
          score.recalled=false;
        }
        reply=null;
        form?.forget();
        if (state.screen) state.screen.reply=null;
        refresh(jam,state);
        wake(true);
      } else if (d.active && e?.type==='frame') {
        if(check && score?.check===check && !jam.bandOn()) {
          const seconds=pairSeconds(score);
          const x=check.x+(performance.now()-check.start)*.001/seconds;
          if(check.midi==null || check.release==null){
            measure(check,e,d.noiseFloor);
            followLevel(check,e);
          }
          if(check.midi==null) {
            strum(check,e,x,seconds);
            if(check.ringing===x)check.release=performance.now()+60;
          } else if(check.release==null)tracePitch(check,e,x,seconds);
          return;
        }
        if(!score?.live || !score.player.length)return;
        const clock=B.transport?.position();
        if(!clock?.mark || clock.arr!==lastArr || clock.mark!==mark)return;
        const pin=score.player.at(-1);
        if(pin.memory || (!pin.held && pin.midi!=null))return;
        const x=locate(clock)/score.bars;
        const seconds=pairSeconds(score);
        measure(pin,e,d.noiseFloor);
        followLevel(pin,e);
        if(pin.midi==null){
          if(!repeatPick(pin,score.player.at(-2),e,x,seconds))strum(pin,e,x,seconds);
        } else tracePitch(pin,e,x,seconds);
      } else if (d.active && (e?.type==='onset' || e?.type==='noteOn' || e?.type==='noteOff')) {
        // Show the input before Play too. Keep this one temporary mark
        // separate from any timed take or stopped comparison.
        if (!jam.bandOn() && !jam.bandStarting && !jam.pending?.listening && !reply) {
          const now=performance.now();
          if (e.type==='noteOff') {
            if (check?.midi===e.midi) check.release=now;
          } else {
            const lock=e.type==='noteOn' && check && check.midi==null && now-check.start<85;
            if(e.type==='onset' && check?.tones && score?.check===check &&
                ringing(check,e,check.x+(now-check.start)*.001/pairSeconds(score),pairSeconds(score)))return;
            const prev=lock ? check.previous : check;
            if(!lock)check={start:now,attack:e.t};
            check.midi=e.type==='noteOn' ? e.midi : null;
            check.v=clamp01(e.vel??.65);
            check.bright=e.bright;
            measure(check,e,d.noiseFloor);
            check.release=check.midi==null ? now+80 : null;
            if(check.midi==null)check.previous=prev?.midi!=null ? prev : undefined;
            else {
              check.previous=null;
              check.tones=null;
              if(prev)articulate(check,prev,(check.start-prev.start)*.001);
            }
          }
          wake(true);
          return;
        }
        const clock = B.transport?.position();
        if (!clock?.mark || clock.inCountIn || !jam.bandOn()) return;
        const at = locate(clock), index = Math.floor(at);
        if (clock.arr!==lastArr || index!==score?.index || clock.mark.bar!==score?.bar) prepare(clock,index);
        let x = at/score.bars;
        let notes = score.player;
        if (e.type==='noteOff') {
          const held = notes.findLast(p=>p.held && (p.lock??p.midi)===e.midi);
          if (held) {
            held.end = Math.max(held.x,x);
            held.held = false;
            held.offTime=e.t;
            wake(true);
          }
          return;
        }
        const midi = e.type==='noteOn' && Number.isFinite(e.midi) ? e.midi : null;
        if(score.gap && notes[0]?.memory) {
          // The new take supersedes the reference. Keep the completed
          // comparison intact until this phrase gets its own answer.
          if(reply?.score===score)reply.score={...score,pairNames:score.pairNames.slice(),band:score.band.slice()};
          notes=score.player=[];
          score.reference=null;
          score.recalled=false;
          score.pairNames[1]=clock.mark.name;
        }
        // A picked note can report a transient just before a pitch lock.
        const seconds=pairSeconds(score);
        if(e.type==='onset' && ringing(notes.at(-1),e,x,seconds))return;
        const transient=midi!=null && notes.length && (notes.at(-1).midi==null || notes.at(-1).inferred) && !notes.at(-1).tones &&
          (x-notes.at(-1).x)*seconds < .085 ? notes.pop() : null;
        if(transient)x=transient.x;
        if (midi!=null) {
          if(continueSlide(notes.at(-1),e,transient,x,seconds))return;
          const old=notes.findLast(p=>p.held && (p.lock??p.midi)===midi);
          if(old){old.held=false;old.end=x;}
        }
        const pin=Object.assign(transient||{},{x,midi,v:clamp01(e.vel??.65),held:midi!=null,
          attack:e.t,hint:e.midi,level:e.rms,conf:e.conf,origin:e.exactMidi,bright:e.bright??transient?.bright,
          chord:clock.mark[Symbol.for('interval.visual.chord')]});
        if(midi!=null && transient){pin.inferred=false;pin.end=undefined;}
        measure(pin,e,d.noiseFloor);
        // Unlike a keyboard chord a single-channel pitch lock can only
        // tell us about one string. Keep adjacent attacks in time order.
        const prev=notes.at(-1);
        if(prev)articulate(pin,prev,(x-prev.x)*seconds);
        notes.push(pin);
        if (notes.length > 128) notes.shift();
        wake(true);
      }
    }
    function prepare(clock, index) {
      const arr = clock?.arr, m = clock?.mark, r = m?.response;
      const trade = m ? !!r?.turn : state.choice?.mode === 'trade';
      const gap = !!arr?.scheduledReplies;
      const bars = trade ? 2*(r?.span || settings(state.choice).turn) : responsive(clock) ? 1 : 4;
      const beats = arr?.beatsPerBar || state.previewBeats || 4;
      // A four-bar trade can span two passes of a four-bar loop.
      const count = arr ? arr.bars || arr.marks.at(-1).bar+1 : 0;
      const cycle = r?.pass ?? (B.transport?.cycle || 0) - (arr && arr===B.transport?.prevArr ? 1 : 0);
      const key = m ? [r?.revision, cycle*count + m.bar-index, bars, trade].join('/') : null;
      if (!m || key !== page) {
        page = key;
        const prior=score;
        score = {bars, beats, trade, gap, steady:r?.mode==='steady', live:!!m, firstBar:m ? cycle*count+m.bar-index : 0,
          responsive:responsive(clock), band:[], player:[], labels:Array(bars).fill('')};
        if(gap){
          score.pairNames=[m.name,m.name];
          if(prior?.gap && listening()){
            // Retain the last bar for comparison without firing it a second
            // time. A tie across the seam remains a single light source.
            const held=prior.player.filter(p=>p.held);
            if(held.length){
              score.player=held.map(p=>({...p,x:0,tie:true,path:p.bend?[[0,p.bend]]:[],turn:null,steadyAt:0}));
            } else {
              for(const [lane,part] of ['band','player'].entries()){
                const last=prior[part].filter(p=>!p.memory);
                if(!last.length)continue;
                score[part]=last.map(p=>({...p,track:prior.track,memory:true}));
                score.pairNames[lane]=prior.pairNames[lane];
              }
            }
          }
        } else if(trade && prior?.trade && listening()) {
          score.player=prior.player.filter(p=>p.held).map(p=>({...p,x:0,tie:true,path:p.bend?[[0,p.bend]]:[],turn:null,steadyAt:0}));
        }
        lastArr = null;
        dirty = true;
      }
      score.index = index;
      score.bar = m?.bar;
      if (!m) {
        const names = jam.pending?.names || jam.chords?.().map(c=>c.symbol) || [];
        const lengths = !jam.pending && jam.durs?.();
        const first = jam.pending ? 0 : jam.vamp?.() ? jam.pos.chord : jam.changeBar?.(jam.startAt || 0).first || 0;
        for (let i=0, at=0; i<bars*4 && at<bars && names.length; i++) {
          const k = (first + (jam.vamp?.() ? 0 : i))%names.length;
          if (!score.labels[Math.floor(at)]) score.labels[Math.floor(at)] = names[k];
          at += lengths?.[k] || 1;
        }
        score.track=[harmony({name:score.labels[0]},0)];
        if (check) {
          check.x=trade ? .25 : .5;
          score.check=check;
          score.player.push(check);
        }
        return;
      }
      if (arr === lastArr) return;
      lastArr = arr;
      const start = barStart - index*arr.barSec;
      const boundary=index/bars;
      const track=chordTrack(arr,m.bar-index,bars);
      const levels=dynamics(arr,start,bars,beats);
      if(score.track && index>0){
        score.track=score.track.filter(c=>c.x<boundary).concat(track.filter(c=>c.x>=boundary));
        levels.set(score.levels.subarray(0,index*beats*2));
      } else score.track=track;
      score.levels=levels;
      score.tempo=60/arr.secPerBeat;
      for (const a of arr.marks) {
        const slot = a.bar - m.bar + index;
        if (a.seg || slot<0) continue;
        if (slot<bars) score.labels[slot] = a.name;
        if (trade && count>0 && (B.transport.opts?.loop || B.transport.opts?.loopSong))
          for (let i=slot+count; i<bars; i+=count) score.labels[i] = a.name;
      }
      // Accompaniment continues under Player bars. The call ends at the handoff.
      const end = start + arr.barSec*(trade ? bars/2 : bars);
      // The late reply queue grows as each note is committed. Never draw
      // accompaniment as a call while the partner is waiting for a gap.
      if (arr.scheduledReplies) {
        if (queue===arr.scheduledReplies && score.origin===start) return;
        queue = arr.scheduledReplies;
        score.origin = start;
        next = 0;
        // One audio frame of rounding at a downbeat belongs to the new bar.
        while (next < queue.length && queue[next].t < start-.0001) next++;
        return;
      }
      const voice = r?.partnerInst || arr.brain?.v2?.partnerInst;
      const lead = arr.events.some(e=>e.partner);
      const notes = arr.events.filter(e=>((!trade && !lead) || e.partner) && e.t>=start && e.t<end && (e.k==='on' || e.k==='pluck') &&
        Number.isFinite(e.n) && e.v>0 && e.inst!=='drums');
      const inst = voice || ['keys','synth','gtr','gtr2','bass'].find(v=>notes.some(e=>e.inst===v));
      // Match gates once per sounding arrangement. The unpitched stops
      // cut all notes of this voice. Plucks without a gate get an attack only.
      const releases=new Map(), strings=new Map(), lengths=new Map();
      const curves=new Map(),bends=new Map();
      let cut=Infinity;
      for (let i=arr.events.length-1;i>=0;i--) {
        const e=arr.events[i];
        if (e.t<start) break;
        if (e.inst!==inst || e.t>end) continue;
        if(e.k==='damp'){
          strings.set(e.s,e.t);
          bends.delete(e.s);
        } else if(e.k==='bend' && Number.isFinite(e.semi??e.semitones)) {
          if(!bends.has(e.s))bends.set(e.s,[]);
          bends.get(e.s).unshift(e);
        } else if (e.k==='pluck') {
          if(bends.has(e.s))curves.set(e,bends.get(e.s));
          bends.delete(e.s);
          const stop=strings.get(e.s);
          if (stop!=null) lengths.set(e,(stop-start)/(arr.barSec*bars));
          strings.set(e.s,e.t);
        } else if (e.k==='off') {
          if (e.n===-1) cut=e.t;
          else releases.set(e.n,e.t);
        } else if (e.k==='on') {
          const stop=Math.min(cut,releases.get(e.n) ?? Infinity);
          if (Number.isFinite(stop)) lengths.set(e,(stop-start)/(arr.barSec*bars));
          releases.set(e.n,e.t);
        }
      }
      queue = [];
      const seconds=bars*arr.barSec;
      for (const e of notes) if (e.inst===inst) {
        const x=(e.t-start)/seconds;
        const pin={t:e.t,x,midi:e.n,v:clamp01(e.v),end:lengths.get(e),mute:e.mute};
        if(e.preBendSemi || curves.has(e)){
          const path=pin.path=[[x,e.preBendSemi||0]];
          if(e.preBendSemi)path.push([x+(e.bendMs||85)*.001/seconds,0]);
          for(const b of curves.get(e)||[]){
            const t=(b.t-start)/seconds;
            const from=atPitch(pin,t);
            while(path.at(-1)?.[0]>t)path.pop();
            path.push([t,from],[t+(b.glide??95)*.001/seconds,b.semi??b.semitones]);
          }
        }
        addVoice(queue,pin,seconds);
      }
      next = 0;
      while (next<queue.length && queue[next].x <= (score.band.at(-1)?.x ?? -1)) next++;
      dirty = true;
    }
    function heardReply(note,clock){
      const duration=clock.arr.barSec;
      const offset=note.t-score.origin;
      if(offset<-.0001 || offset>=duration-.0001) return;
      const x=offset<.0001 ? 0 : offset/duration;
      if(score.band[0]?.memory)score.band=[];
      score.pairNames[0]=clock.mark.name;
      // Only the scheduler knows which phrase it used, particularly on
      // recall. Restore its actual pitches, timing and original harmony.
      const ref=note.reference;
      // A gap can begin in the same bar as the call or after a tie.
      // Retire those live pins when the first answer actually sounds.
      if(ref?.notes.length && listening() && score.reference!==ref.id &&
          !score.player.some(p=>!p.memory && p.x>=x && !p.tie)) {
        score.reference=ref.id;
        score.recalled=note.intent==='recall';
        const first=ref.notes[0].beat, last=ref.notes.at(-1).beat;
        const slot=Math.floor(first/score.beats);
        const offset=last<(slot+1)*score.beats ? slot*score.beats : first;
        const count=clock.arr.bars||clock.arr.marks.at(-1).bar+1;
        const source=clock.arr.marks.find(m=>m.bar===slot%count);
        score.sourceBar=offset/score.beats;
        score.pairNames[1]=source?.name||score.pairNames[1];
        const track=chordTrack(clock.arr,score.sourceBar,1);
        const played=score.player;
        score.player=ref.notes.map(p=>{
          const t=(p.beat-offset)/score.beats;
          // Keep this take's measured level and pitch curve. Match the
          // closest attack so two quick picks can carry different accents.
          let match;
          if(!score.recalled)for(const q of played){
            if(q.midi===p.midi && Math.abs(q.x-t)*duration<.085 &&
                (!match || Math.abs(q.x-t)<Math.abs(match.x-t)))match=q;
          }
          const path=match?.path?.map(([x,b])=>[x-match.x+t,b]);
          return {x:t,end:Math.min(1,t+p.dur/score.beats),midi:p.midi,
            v:clamp01(p.v??.65),intensity:match?.intensity,bend:path?.length ? match.bend:p.bend,path,track,memory:true};
        });
      }
      // A player entrance can shorten the sounding note after we draw it.
      const origin=score.origin;
      const touch=note[Symbol.for('interval.visual.touch')];
      const pin={t:note.t,x,midi:note.n,get end(){return (note.end-origin)/duration},
        v:clamp01(note.v),mute:touch?.mute,recalled:note.intent==='recall',
        chord:clock.mark[Symbol.for('interval.visual.chord')]};
      if(note.bend || touch?.slide){
        const path=[[x,touch?.slide||0]];
        if(touch?.slide)path.push([x+touch.slideTime/duration,0]);
        if(note.bend){
          const t=x+(touch?.delay??.04)/duration;
          path.push([t,0],[t+(touch?.glide??.095)/duration,note.bend]);
        }
        // The scheduler can still withdraw a bend when the player enters.
        const flat=path.slice(0,touch?.slide ? 2 : 1);
        Object.defineProperty(pin,'path',{get:()=>note.bend ? path : flat});
      }
      addVoice(score.band,pin,duration);
    }
    function tick() {
      frame = 0;
      const panel = state.screen?.isConnected ? state.screen : null;
      const strip = !panel && jam.view.querySelector('.ir-livebar');
      const screen = panel || (strip?.stage?.clientWidth ? strip : null);
      const el = screen?.plot || (strip?.clientWidth ? strip._refs.plot : state.button?._plot);
      if (el !== target || screen!==lastScreen) {
        resize?.disconnect();
        target = el;
        lastScreen=screen;
        if (el) resize?.observe(el);
        if (screen || strip) resize?.observe((screen || strip).stage);
        dirty = true;
      }
      if (!el?.isConnected) {
        page = score = mark = lastArr = queue = null;
        return;
      }
      const playing = previewing(jam,state) ? jam.pending.listening && B.previewing==='handoff' : jam.bandOn();
      if (check && (playing || jam.bandStarting || (check.release!=null && performance.now()-check.release>900))) {
        check=null;
        dirty=true;
      }
      const clock = playing && B.transport?.position();
      const live = !!clock?.mark && !clock.inCountIn;
      if ((playing && !wasPlaying) || jam.bandStarting || (reply && (!listening() ||
          state.choice?.mode!==(reply.score.gap?'responsive':'trade') ||
          reply.revision!==state.choice?.revision || !screen))) reply=null;
      if(playing && !wasPlaying)form?.forget();
      wasPlaying=playing;
      if (screen) screen.reply=reply;
      if (!playing && reply && screen?.expanded) {
        // Keep one pair in memory while this Jam view is active. Inspection
        // never replays, seeks or records the player's audio.
        const {score:pair,head}=reply;
        const review={...pair,live:false,review:true};
        if (screen.scrub.hidden) {
          const pin=pair.player.find(p=>pair.gap || p.x>=.5);
          screen.scrub.value=String(pin?scrubPosition(pin,pair,true):0);
        }
        const position=Math.min(.999999,Number(screen.scrub.value)/10000);
        review.playerSide=position>=.5;
        const phase=position*2%1;
        screen.update(review,null);
        screen.compare(review,head,phase);
        if (dirty && form) form.draw(screen.stage,review,head*review.bars,true,true,phase);
        dirty=false;
        el.removeAttribute('data-live');
        el.toggleAttribute('data-review',true);
        el.toggleAttribute('data-player',review.playerSide);
        el.style.setProperty('--head',position*100+'%');
        drawReply(el.firstElementChild,review,head,phase,screen===strip);
        page=score=mark=lastArr=queue=null;
        return;
      }
      const dark = jam.view.closest('.iv')?.dataset.theme==='dark';
      if(!playing && screen && score && !score.live && !dirty && !score.still && form && score.dark===dark){
        form.draw(screen.stage,score,0,false,false);
        return;
      }
      const at = live ? locate(clock) : 0;
      const index = Math.floor(at);
      if (!live || clock.arr!==lastArr || index!==score?.index || clock.mark.bar!==score?.bar) {
        prepare(live ? clock : null,index);
        dirty = true;
      }
      if (live) while (next<queue.length && queue[next].t <= clock.sec) {
        const note = queue[next++];
        if (queue === clock.arr.scheduledReplies) {
          heardReply(note,clock);
        } else {
          note.chord=clock.mark[Symbol.for('interval.visual.chord')];
          score.band.push(note);
        }
        dirty = true;
      }
      const still = reduced?.matches || jam.view.closest('.iv')?.dataset.motion === 'reduce';
      const beat = clock?.inCountIn ?
        Math.floor(Math.max(0,clock.countInElapsed ?? clock.sec)/clock.arr.secPerBeat)%score.beats :
        Math.floor((at-index)*score.beats);
      if (dark!==score.dark || still!==score.still) dirty=true;
      const side=live && playerSide(score,at/score.bars);
      const changed = dirty || beat!==score.beat || clock?.mark?.name!==score.chord || side!==score.playerSide;
      if (changed) {
        score.dark = dark;
        score.still = still;
        score.beat = beat;
        score.chord = clock?.mark?.name;
        if (live) {
          const marks=clock.arr.marks;
          const loop=B.transport.opts?.loop || B.transport.opts?.loopSong;
          score.following = (marks[marks.indexOf(clock.mark)+1] || (loop && marks[0]))?.name;
        }
        score.input = listening();
        score.playerSide=live && playerSide(score,at/score.bars);
        screen?.update(score,clock);
      }
      if (screen && (changed || (live && !still))) {
        form ||= studio(wake);
        form.draw(screen.stage,score,at,still,changed);
      }
      const cursor = still ? index+beat/score.beats : at;
      const moving = screen && live;
      const phase=(cursor*(score.trade ? 2 : 1)/score.bars)%1;
      if (moving && screen.expanded) {
        if (score.input && ((score.trade && score.player.some(p=>p.x>=.5)) ||
            (score.gap && score.reference && score.band.length))) {
          if (reply?.score!==score) {
            screen.reply=reply={score,revision:state.choice?.revision};
            form?.retain(score);
            state.notify?.(state.message);
          }
          reply.head=at/score.bars;
        }
        screen.compare(score,at/score.bars,phase);
      }
      if (dirty || (moving && (still ? changed : performance.now()-lastDraw>28))) {
        if (screen) drawReply(el.firstElementChild,score,cursor/score.bars,phase,screen===strip);
        else drawTimeline(el.firstElementChild,score,!!screen,dark);
        lastDraw=performance.now();
        el.removeAttribute('data-review');
        el.toggleAttribute('data-live',live);
        el.toggleAttribute('data-player',!!cursorOnPlayer(score));
        dirty = false;
      }
      if (live) {
        // The score moves once across both halves. Compare the same
        // beat in the other phrase without drawing another cursor.
        const position=screen && !score.trade ? (phase+(cursorOnPlayer(score)?1:0))*.5 : cursor/score.bars;
        el.style.setProperty('--head',(100*position).toFixed(3)+'%');
        if (!still) wake();
      }
    }
    addEventListener('iv:listen',listen);
    addEventListener('hashchange',leave);
    function mount() {
      if (!window.requestAnimationFrame) return;
      if (frame) cancelAnimationFrame(frame);
      dirty = true;
      tick();
    }
    activeVisual = {state,wake,mount,dispose};
    return activeVisual;
  }

  // The Jam monitor shares its plot and WebGL surface with the sheet.
  // CSS allocates room beside the chord cards only in the Play layout.
  function mountMonitor(bar,jam,state) {
    const l=mkLiveEl, {plot:trace,turnEl}=bar._refs;
    const label=part=>l('span',null,l('span',null,part),l('span',{class:'ir-role'}),l('b',null,'–'));
    const call=label('Band'),answer=label('Player');
    const counter=l('span',{class:'ir-counter'});
    const stage=l('div',{class:'ir-fluid','aria-hidden':'true'});
    const names=l('div',{class:'ir-parts'},call,answer);
    bar.append(counter,stage,names);
    bar.stage=stage;
    bar.plot=trace;
    bar.expanded=true;
    const scrub=attachScrub(jam,state,bar);
    bar.update=(score,clock)=>{
      const heard=clock?.mark?.response;
      const partner=heard?.partnerLabel || score.partner || partnerNameFor(jam,window.IntervalBand,heard);
      score.partner=partner;
      bar.toggleAttribute('data-aligned',true);
      bar.toggleAttribute('data-review',!!score.review);
      scrub.hidden=!score.review;
      trace.setAttribute('aria-hidden',String(!score.review));
      setText(call.firstElementChild,partner);
      const cue=score.live ? (score.recalled?'Recall · ':'')+beatCue(score,heard,partner) : clock?.inCountIn ?
        'Count-in · '+(score.beat+1) : '';
      bar.toggleAttribute('data-count',!!clock?.inCountIn);
      setText(counter,score.review ? '' : cue);
      answer.lastElementChild.toggleAttribute('data-off',!score.input);
      if (!score.live && !score.review) {
        showFunction(call,null,score,0,true);
        showFunction(answer,null,score,0,true);
        setText(call.lastElementChild,'–');
        setText(answer.lastElementChild,score.input ? readPitch(score.check) : 'Input off');
      }
      bar.liveTurn=score.live && turnName(score,heard,partner);
      call.toggleAttribute('data-active',bar.liveTurn===partner);
      answer.toggleAttribute('data-active',bar.liveTurn==='Player');
      if (score.review) setText(turnEl,'Drag to compare');
      else if (bar.liveTurn) {
        setText(turnEl,bar.liveTurn);
        turnEl.setAttribute('data-turn',bar.liveTurn);
      }
    };
    bar.compare=(score,head,phase)=>{
      const pair=compareNotes(score,head,phase);
      showFunction(call,pair[0],score,phase,true);
      showFunction(answer,score.input&&pair[1],score,phase,true);
      const [a,b]=pair.map(readPitch);
      setText(call.lastElementChild,a);
      setText(answer.lastElementChild,score.input ? b : 'Input off');
      if (score.review) {
        const {label}=reviewBeat(score,phase);
        setText(counter,'');
      scrub.setAttribute('aria-valuetext',(score.playerSide?'Player':score.partner)+' · '+label+' · '+score.partner+' '+a+' · Player '+b);
      }
    };
  }

  function updateLiveBar(jam, state, pos, rail) {
    const choice = state.choice;
    const listening = !!window.IntervalListen?.getDiagnostics?.().active;
    const show = !previewing(jam, state) && !state.study && !jam.writing?.() && jam.wmode !== 'studio'
      && !jam.pending && !!rail && (!!choice?.mode || pos?.mark?.response?.turn || listening);
    const existing = jam.view.querySelector('.ir-livebar');
    if (show && !state.button._plot) {
      state.button._plot = plot('ir-pocket');
      state.button.append(state.button._plot);
    }
    if (!show) {
      state.button._plot?.remove();
      state.button._plot = null;
      if (existing) existing.remove();
      return;
    }
    let bar = existing;
    if (!bar) {
      const meterFill = mkLiveEl('i', { 'aria-hidden': 'true' });
      const turnEl = mkLiveEl('span', { class: 'ir-live-turn' });
      const pipsEl = mkLiveEl('span', { class: 'ir-live-pips', 'aria-hidden': 'true' });
      const inText = mkLiveEl('span', { class: 'ir-live-text' });
      const meterWrap = mkLiveEl('span', { class: 'ir-meter', 'aria-hidden': 'true' }, meterFill);
      const setupBtn = mkLiveEl('button', {
        type: 'button',
        class: 'ir-live-setup',
        'data-k': 'response-live-open',
        onclick: () => {
          if (state.open) state.open();
          else window.IVBandResponse(jam, state, { l: mkLiveEl });
        },
      }, 'Improvise');
      const trace = plot('ir-strip');
      bar = mkLiveEl('div', { class: 'ir-livebar' },
        turnEl,
        pipsEl,
        trace,
        mkLiveEl('span', { class: 'ir-live-in' }, meterWrap, inText),
        setupBtn);
      turnEl.setAttribute('role','status');
      bar._refs = { turnEl, pipsEl, inText, meterFill, meterWrap, plot:trace };
      mountMonitor(bar,jam,state);
    }
    const subrow = jam.view.querySelector('.ivj-subrow');
    if (subrow) {
      const invite = subrow.querySelector('.ivj-invite');
      if (bar.parentNode !== subrow || (invite && bar.nextElementSibling !== invite)) {
        if (invite) invite.before(bar);
        else subrow.append(bar);
      }
    } else if (bar.parentNode !== rail.parentNode || bar.nextElementSibling !== rail) {
      rail.before(bar);
    }
    const { turnEl, pipsEl, inText, meterFill, meterWrap } = bar._refs;
    const heard = pos?.mark?.response;
    const pName = partnerNameFor(jam, window.IntervalBand, heard);
    const turn = heard?.turn || (pos && !pos.inCountIn && listening && bar.stage?.clientWidth && bar.hasAttribute('data-aligned') && bar.liveTurn);
    if (!pos && bar.hasAttribute?.('data-review')) {
      setText(turnEl,'Drag to compare');
    } else if (turn) {
      const turnText = turn;
      if (turnEl.textContent !== turnText) turnEl.textContent = turnText;
      turnEl.setAttribute('data-turn', turn);
    } else if (choice?.mode) {
      const modeText = names[choice.mode] || 'Improvise';
      const detail = choice.mode === 'trade' ? (bar.stage?.clientWidth ?
        (settings(choice).turn===4 ? 'Trade fours' : 'Trade twos') : `${modeText} · ${pName} / You`) : modeText;
      if (turnEl.textContent !== detail) turnEl.textContent = detail;
      turnEl.removeAttribute('data-turn');
    } else {
      if (turnEl.textContent !== 'Listening') turnEl.textContent = 'Listening';
      turnEl.removeAttribute('data-turn');
    }
    const spanCount = heard?.mode === 'trade' && heard.span ? heard.span : 0;
    if (spanCount > 0) {
      if (pipsEl.children.length !== spanCount) {
        pipsEl.replaceChildren(...Array.from({ length: spanCount }, () => mkLiveEl('i')));
      }
      Array.from(pipsEl.children).forEach((el, idx) => el.toggleAttribute('data-now', heard.barInTurn === idx));
      pipsEl.hidden = false;
    } else {
      pipsEl.hidden = true;
    }
    const shortTxt = liveInputShortText();
    if (inText.textContent !== shortTxt) inText.textContent = shortTxt;
    const d = window.IntervalListen?.getDiagnostics?.() || null;
    meterWrap.hidden = !d?.active;
    if (d?.active) meterFill.style.width = Math.min(100, Math.round((d.rms || 0) * 420)) + '%';
  }
  function bindState(jam,state) {
    if (!document.getElementById('iv-response-style')) {
      const style = document.createElement('style');
      style.id = 'iv-response-style';
      style.textContent = css;
      document.head.append(style);
    }
    state.looping = () => previewing(jam,state) || !jam.songMode() || jam.repeat() !== 'off';
    let lastMark, lastRail;
    state.paint = (pos,track) => {
      if (state.study && (pos?.mark!==lastMark || !pos)) state.paintEnding?.();
      const preview = previewing(jam,state);
      const rail = track || jam.view.querySelector(preview ? '.is-band .is-track' : '.iv-jam-rail');
      if (rail !== lastRail || pos?.mark !== lastMark) {
        brace(jam,rail,pos,preview);
        lastRail = rail;
        lastMark = pos?.mark;
      }
      paint(state,pos);
      updateLiveBar(jam,state,pos,rail);
      visual(jam,state).wake();
      state.updateTransport?.();
    };
    refresh(jam,state);
    return state;
  }
  window.IVBandResponse = function(jam,state,{l}) {
    const B = window.IntervalBand, root = jam.view.closest('.iv');
    if (!root || root.querySelector('dialog.iv-response')) return;
    const dialog = l('dialog',{class:'iv-response','aria-labelledby':'ir-title'});
    let expanded = false;
    const [, , , replyMode, space, variation, turn] = presets.find(p=>p[0]==='reply');
    const short = {mode:replyMode,space,variation,turn};
    // Opening the sheet previews the live setup. Leave the underlying
    // chart alone until a player makes a choice or starts a performance.
    const firstVisit = !Object.hasOwn(state,'choice') && !state.study && !jam.pending && !jam.playing && !jam.bandStarting;
    const prefs = window.IntervalStore?.getJSON(key);
    const saved = Object.fromEntries(Object.keys(names).map(m=>[m,settings(prefs?.[m])]));
    if (Object.hasOwn(saved,state.choice?.mode)) saved[state.choice.mode] = settings(state.choice);
    let guide = !!state.choice?.guide;
    const close = () => dialog.close();
    const button = (id,title,action,selected,kind) => {
      const raised = id.startsWith('preset-') || ['play','play-here','done','expand'].includes(id);
      const beside = (id==='play-here' || id==='play') && jam.view.querySelector('.ir-fluid')?.clientWidth;
      const ink = (id==='play-here' && !beside) || (id==='play' && (beside || expanded || jam.pending)) ||
        (id.startsWith('preset-') && selected);
      return l('button',{type:'button',class:[kind,raised && 'iv-btn',ink && 'is-primary'].filter(Boolean).join(' '),
        'data-k':'response-'+id,'aria-pressed':selected==null ? null:String(selected),onclick:action},title);
    };
    function select(mode,patch,remember=true) {
      if (state !== jam.responseState()) return close();
      const revision = state.revision = (state.revision||0)+1;
      if (mode === 'responsive' || mode === 'trade') state.fullBand ??= !!state.lesson;
      else if (!state.lesson) delete state.fullBand;
      if (mode) {
        saved[mode] = settings({...saved[mode],...patch});
        state.choice = {...saved[mode],mode,revision,...(state.study && mode==='steady' && {guide})};
        if (remember) window.IntervalStore?.setJSON(key,saved);
      } else state.choice = null;
      refresh(jam,state);
      render();
    }
    if (!listenStopHashBound) {
      listenStopHashBound = true;
      addEventListener('hashchange', stopListenOnLeave);
    }
    let listenUnsub = null;
    let meterEl = null;
    let listenStatusEl = null;
    const inputStatus = () => {
      const d = window.IntervalListen?.getDiagnostics?.();
      if (listenStatusEl?.dataset.duet === 'true' && !d?.active && d?.status !== 'starting') {
        if (d?.status === 'denied') return 'Input blocked. Allow microphone access to play a duet.';
        if (d?.status === 'disconnected') return 'Input disconnected. Reconnect to resume.';
        if (d?.status === 'unsupported' || d?.error) return 'Input unavailable. Check the audio interface.';
        return 'Choose Audio input / mic to hear replies.';
      }
      return listenStatusText();
    };
    const syncListenUi = () => {
      if (listenStatusEl) {
        const text = inputStatus();
        if (listenStatusEl.textContent !== text) listenStatusEl.textContent = text;
      }
      if (meterEl) {
        const rms = window.IntervalListen?.getDiagnostics?.().rms || 0;
        const width = Math.min(100, Math.round(rms * 420)) + '%';
        if (meterEl.style.width !== width) meterEl.style.width = width;
      }
    };
    const bindListenSub = () => {
      if (listenUnsub || !window.IntervalListen?.subscribe) return;
      listenUnsub = window.IntervalListen.subscribe((ev) => {
        if (!dialog.open) return;
        syncListenUi();
        if (ev?.type === 'state') render();
      });
    };
    selectedDeviceId = window.IntervalListen?.getInput?.() || '';
    let startRequest = 0, inputNeeded = false;
    const setListenMode = async (nextMode) => {
      const request = ++startRequest;
      inputNeeded = false;
      if (nextMode === 'off') {
        try { window.IntervalListen?.stop?.(); } catch (_) {}
        render();
        return;
      }
      try {
        const [L] = await Promise.all([ensureListen(), B.ensureBandV2?.()]);
        if (request !== startRequest || !dialog.open || document.hidden) return;
        bindListenSub();
        const bandCtx = B.transport?.ctx || null;
        const gateVal = (gatePresets.find((g) => g[0] === selectedGate) || gatePresets[1])[2];
        const enableReplies = !L.getDiagnostics().active && !state.choice?.mode;
        const revision = state.revision;
        const ok = await L.connect('mic', bandCtx, null, { sensitivity: gateVal, deviceId: selectedDeviceId });
        if (request !== startRequest || !dialog.open || state !== jam.responseState()) return;
        if (ok && enableReplies && revision === state.revision && !state.choice?.mode) {
          // Starting a sound check mustn't overwrite saved response settings.
          select(replyMode,short,false);
        }
        if (ok && ['responsive','trade'].includes(state.choice?.mode)) state.fullBand ??= false;
        try { window.IntervalBandV2?.attachListen?.(); } catch (_) {}
        if (nextMode === 'mic' && L.listAudioInputs) {
          cachedInputs = await L.listAudioInputs();
        }
        render();
      } catch (_) {
        render();
      }
    };
    if (window.IntervalListen) bindListenSub();
    function render() {
      const active = document.activeElement?.dataset?.k;
      const preview = firstVisit && state.choice === undefined;
      const c = preview ? short : state.choice || {}, mode = c.mode;
      const opt = settings(c);
      const label = (title,detail) => l('div',{class:'ir-label'},title,detail && l('span',null,detail));
      const row = (title,buttons) => l('div',{class:'ir-options',role:'group','aria-label':title},buttons);
      const field = (id,title,list) => [label(title),row(title,list.map((name,i)=>
        button(id+'-'+i,name,()=>select(mode,{[id]:i}),opt[id]===i)))];
      const draft = jam.pending?.song || jam.song?.();
      const keys = draft?.band.keys || B.prefs.players.keys;
      const gtr = draft?.band.gtr || B.prefs.players.gtr;
      const synth = draft?.band.synth || B.prefs.players.synth;
      const meter = draft?.meter || jam.song()?.meter || '4/4';
      const style = draft?.style || B.prefs.style;
      const {sub,beats} = B.gridFor(style,meter);
      state.previewBeats = beats;
      const lDiag = window.IntervalListen?.getDiagnostics?.() || null;
      const exchange = mode === 'responsive' || mode === 'trade';
      const duet = exchange && !(state.fullBand ?? (state.study && !lDiag?.active));
      const tide = draft?.trackV2Id === 'v2:low-tide';
      const isV2 = tide || duet || (B.getEngine ? B.getEngine() : 'v2') !== 'classic';
      const piano = duet && keys.voice === 'p_warm' && !keys.pack;
      const voice = state.voice || (piano ? 'piano' : keys.voice);
      const blocked = isV2
        ? (!keys?.on && !synth?.on && !gtr?.on ? reasons.allOff : '')
        : (meter!=='4/4' || (sub!==4 && !(style==='jazz' && sub===3)) ? reasons.meter :
          !keys.on || keys.vol===0 || !['ep','piano','moonlight','meta','p_warm'].includes(voice) ? reasons.keys : '');
      const listenMode = lDiag?.active ? lDiag.mode : 'off';
      const needsInput = duet && mode === 'responsive' && !lDiag?.active;
      listenStatusEl = l('p', { class: 'ir-listen-status', 'data-k': 'response-listen-status', 'data-duet':String(duet && mode === 'responsive') });
      listenStatusEl.textContent = inputStatus();
      meterEl = l('i', { 'aria-hidden': 'true' });
      const listenRow = l('div', { class: 'ir-listen-row' },
        l('div',{class:'ir-section-head'},l('h3',null,'Listen')),
        row('Listen', [
          button('listen-off', 'Off', () => setListenMode('off'), listenMode === 'off'),
          button('listen-mic', 'Audio input / mic', () => setListenMode('mic'), listenMode === 'mic'),
        ]),
        cachedInputs.length || selectedDeviceId
          ? l('select', {
              class: 'ir-device', 'data-k': 'response-listen-device', 'aria-label': 'Audio input device',
              onchange: (e) => {
                selectedDeviceId = e.target.value;
                window.IntervalListen?.setInput?.(selectedDeviceId);
                if (listenMode === 'mic') setListenMode('mic');
              },
            },
            l('option', { value: '', selected: !selectedDeviceId || null }, 'Default input'),
            cachedInputs.map((d) => l('option', { value: d.deviceId, selected: selectedDeviceId === d.deviceId || null }, d.label)))
          : null,
        listenMode === 'mic'
          ? [
              label('Sensitivity', gatePresets.find((g) => g[0] === selectedGate)?.[1] || 'Med'),
              row('Sensitivity', gatePresets.map(([id, title, val]) =>
                button('listen-gate-' + id, title, () => {
                  selectedGate = id;
                  try { window.IntervalListen?.setSensitivity?.(val); } catch (_) {}
                  render();
                }, selectedGate === id))),
            ]
          : null,
        l('div', { class: 'ir-listen-meta' }, listenStatusEl, listenMode === 'mic' ? l('span', { class: 'ir-meter', 'aria-hidden': 'true' }, meterEl) : null));
      const idiom = {
        jazz:'The piano answers the walking bass with short, swung chords.',
        funk:'Bass and keys share a syncopated figure, then leave a gap.',
        neosoul:'The keys carry a line through the changes and leave room for a reply.'
      };
      const pName = partnerNameFor(jam, B, window.IntervalBand?.position?.()?.mark?.response, duet);
      const notes = {
        steady:'Keep the pulse, with small changes in touch and release.',
        responsive:duet ? 'Play a phrase. Listen for a solo reply in the gap.' :
          tide ? 'Play over the rolling chords. Leave a gap for the piano to answer.' :
          pName==='Guitar' && style==='funk' ? 'Play a short pickup. Leave a gap for a clipped guitar answer.' :
          pName==='Guitar' && style==='slowblues' ? 'Let a note ring, then leave room for the guitar to answer over the change.' :
          idiom[style] || 'The band follows the changes and leaves gaps between phrases.',
        trade:`${pName} play${pName === 'Keys' ? '' : 's'} first. Take the next ${opt.turn} bars.`
      };
      const info = l('p',{class:'ir-info',role:'status'});
      const busy = () => !!(jam.bandStarting || jam.pending?.listening || jam.playing);
      const sounds = [tide?['piano','Grand']:['',piano?'Piano':'Band'],['moonlight','Moonlight'],['meta','Upright piano'],['ep','EP']];
      const sound = row('Keys for this jam',sounds.map(([v,name])=>{
        const b=button('voice-'+(v||'band'),name,()=>{
          if (busy() || jam.responseState()!==state) return;
          state.voice=v || undefined;
          render();
        },v===(state.voice || (tide ? keys.voice : '')));
        b.title = (v || piano ? '' : 'Band · ')+B.KEYS_VOICES[v || (piano ? 'piano' : keys.voice)];
        if (v==='ep') b.setAttribute('aria-label','EP · Electric piano');
        return b;
      }));
      sound.classList.add('ir-voice');
      const voiceLabel=label('Keys for this jam',B.KEYS_VOICES[voice] || voice);
      const ready = () => {
        if (state !== jam.responseState()) { close(); return false; }
        if (busy() || !duet) return true;
        if (mode === 'responsive' && !window.IntervalListen?.getDiagnostics?.().active) {
          // Let the player open the input explicitly. A denied permission
          // or disconnected interface must never start the backing instead.
          inputNeeded = true;
          expanded = false;
          render();
          const mic = dialog.querySelector('[data-k="response-listen-mic"]');
          mic?.focus();
          mic?.scrollIntoView({block:'nearest'});
          return false;
        }
        state.fullBand = false;
        if (preview) select(replyMode,short,false);
        return true;
      };
      const play = button('play','Play band',()=>{
        if (!ready()) return;
        if (!expanded) close();
        else if (screen.reply && !busy()) {
          screen.reply=null;
          screen.removeAttribute('data-review');
          setText(info,'');
        }
        jam.primary();
        if (expanded) {
          state.updateTransport();
          visual(jam,state).wake(true);
        }
      },null,'ir-play');
      const here = !expanded && !jam.pending && button('play-here','Play here',()=>{
        if (busy() || !ready()) return;
        expanded=true;
        dialog.scrollTop=0;
        render();
        dialog.querySelector('[data-k="response-play"]')?.focus({preventScroll:true});
        jam.primary();
        state.updateTransport?.();
        visual(jam,state).wake(true);
      },null,'ir-play ir-play-here');
      state.updateTransport = () => {
        const text=jam.bandStarting ? 'Cancel start' : busy() ? 'Stop' :
          jam.pending ? 'Play preview' : expanded ? 'Play band' : 'Play in Jam';
        if(play.textContent===text && play.dataset.ready) return;
        if (here) here.hidden=busy();
        play.textContent = text;
        play.toggleAttribute('data-stop',busy());
        play.dataset.ready='1';
        for(const b of sound.children) b.disabled=busy();
        voiceLabel.lastChild.textContent = busy() ? 'Stop to change' : B.KEYS_VOICES[voice] || voice;
      };
      const match = ([,,,m,space,variation,turn]) => m===mode && space===opt.space &&
        variation===opt.variation && (m!=='trade' || turn===opt.turn);
      const bank = l('div',{class:'ir-presets',role:'group','aria-label':'Improvisation presets'},
        presets.map(p=>{
          const [id,title,detail,m,space,variation,turn]=p;
          const description = tide && m === 'responsive' ? 'Piano answers your gaps' :
            tide && m === 'trade' ? turn+' bars each' : !duet || m === 'steady' ? detail :
            m === 'trade' ? turn+' bars each' : 'Solo in your gaps';
          return button('preset-'+id,[title,l('small',null,description)],()=>select(m,{space,variation,turn}),match(p));
        }));
      const tempo = draft?.tempo || jam.api.context.get().tempo;
      const meta = l('small',null,[tide ? draft.title : B.STYLES[style]?.name,tempo && tempo+' bpm',meter].filter(Boolean).join('   ·   '));
      const cue = l('span',{class:'ir-cue'});
      const readout = l('span',{class:'ir-readout'});
      const currentChord = l('b'), nextChord = l('span');
      const pips = l('div',{class:'ir-pips','aria-hidden':'true'});
      const pulse = l('div',{class:'ir-pulse'},
        l('div',{class:'ir-pair'},currentChord,nextChord),pips);
      const axis = l('div',{class:'ir-changes','aria-hidden':'true'});
      const tone=()=>l('output',{class:'ir-tone','aria-live':'off'},l('strong'),l('samp',{class:'ir-role'}));
      const palette=l('div',{class:'ir-palette','aria-label':'Note colours'},
        ['Root','Third','Fifth','Other'].map(t=>l('span',null,t)));
      const callTone=tone(), replyTone=tone();
      const stage=l('div',{class:'ir-water'});
      const trace = plot('ir-full');
      const legend = l('div',{class:'ir-chart'});
      const glyph = (name,size) => l('span',{'aria-hidden':'true',html:window.IntervalIcons?.render(name,size) || ''});
      const expand = button('expand',glyph(expanded ? 'collapse' : 'fit',22),()=>{
        expanded = !expanded;
        dialog.scrollTop = 0;
        render();
      },null,'ir-expand');
      expand.title = expanded ? 'Show controls' : 'Expand visualizer';
      expand.setAttribute('aria-label',expand.title);
      expand.setAttribute('aria-expanded',String(expanded));
      const screen = l('div',{class:'ir-screen'},
        l('header',null,l('div',null,l('h2',{id:'ir-title'},'Improvise'),meta),
          pulse,l('div',{class:'ir-clock'},cue,readout),expand),
        l('div',{class:'ir-art','aria-hidden':'true'},stage),
        l('div',{class:'ir-staff'},axis,trace,legend));
      let chartKey;
      screen.plot = trace;
      screen.stage = stage;
      screen.expanded = expanded;
      const scrub=expanded && attachScrub(jam,state,screen);
      const updateTone=(el,pin,score,phase)=>{
        const text=readPitch(pin);
        showFunction(el,pin,score,phase);
        setText(el.firstElementChild,text);
        el.toggleAttribute('data-on',!!pin);
        return text;
      };
      screen.compare=(score,head,phase)=>{
        const [source,answer]=compareNotes(score,head,phase);
        const name=score.partner || pName;
        const a=updateTone(callTone,source,score,phase);
        const b=updateTone(replyTone,answer,score,phase);
        if (score.review) {
          const {bar,beat,label}=reviewBeat(score,phase);
          setText(info,'Drag to compare');
          setText(readout,label);
          setText(currentChord,score.pairNames?.[0] || score.labels[bar] || '');
          setText(nextChord,score.pairNames?.[1] || score.labels[bar+score.bars/2] || '');
          Array.from(pips.children).forEach((pip,i)=>{
            pip.toggleAttribute('data-current',i===beat);
            pip.toggleAttribute('data-past',i<beat);
          });
          scrub.setAttribute('aria-valuetext',(score.playerSide?'Player':name)+' · '+label+' · '+name+' '+a+' · Player '+b);
        }
      };

      screen.update = (score,clock) => {
        if(expanded)Array.from(palette.children).forEach((el,i)=>{el.style.color=inks[i][+!!score.dark]});
        const {live,bars,trade,labels,index,beat,beats,chord} = score;
        const heard = clock?.mark?.response;
        const partner = trade || score.gap ? heard?.partnerLabel || score.partner || pName : duet || tide ? pName : 'Band';
        score.partner=partner;
        screen.toggleAttribute('data-match',expanded && (live || score.review));
        screen.toggleAttribute('data-review',!!score.review);
        if (scrub) scrub.hidden=!score.review;
        trace.setAttribute('aria-hidden',String(!score.review));
        const key = [partner,trade,bars,beats,live,score.input,!!score.review].join('/');
        if (key!==chartKey) {
          chartKey = key;
          screen.toggleAttribute('data-aligned',true);
          screen.style?.setProperty?.('--span',trade ? bars/2 : bars);
          pips.replaceChildren(...Array.from({length:beats},()=>l('i')));
          axis.replaceChildren(...Array.from({length:trade ? bars : 2*bars},()=>l('span')));
          legend.toggleAttribute('data-trade',trade);
          legend.replaceChildren(...[partner,'Player'].map((part,i)=>
            l('span',{'data-part':part},
              l('b',null,part,i?replyTone:callTone,trade ? l('small',null,i && live && !score.input ? 'Input off' : (bars/2)+' bars') :
                i && !score.input ? l('small',null,'Input off') : null,l('em')),
              trade && Array.from({length:bars/2},()=>l('i',{'aria-hidden':'true'})))));
        }
        Array.from(axis.children).forEach((el,i)=>{
          const current = live && index===i%bars && (trade || (i>=bars)===cursorOnPlayer(score));
          const symbol = score.pairNames?.[i] || current && chord || labels[i%bars];
          setText(el,symbol || '·');
          el.toggleAttribute('data-now',current);
        });
        const turn=turnName(score,heard,partner);
        for (const el of legend.children) {
          const here = live && turn===el.dataset.part;
          const notes = el.dataset.part==='Player' ? score.player : score.band;
          setText(el.querySelector('em'),pitchName(notes.at(-1)));
          el.toggleAttribute('data-active',here);
          el.querySelectorAll('i').forEach((bar,i)=>bar.toggleAttribute('data-now',here && heard.barInTurn===i));
        }
        const counting = !!clock?.inCountIn;
        const now = live ? chord : labels[0];
        const after = live ? score.following : labels[1];
        setText(currentChord,now || '');
        setText(nextChord,after && after!==now ? after : '');
        for (const [i,pip] of Array.from(pips.children).entries()) {
          pip.toggleAttribute('data-current',(live || counting) && i===beat);
          pip.toggleAttribute('data-past',(live || counting) && i<beat);
        }
        setText(cue,score.review ? 'Last reply' : live ? turn || 'Band' :
          counting ? 'Count-in' : jam.bandStarting ? 'Loading' : 'Preview');
        setText(readout,live ? beatCue(score,heard,partner) :
          counting ? 'Beat '+(beat+1)+' of '+beats :
          trade ? partner+' first' : score.input ? 'Listening' : 'Chart');
        screen.toggleAttribute('data-count',counting);
        screen.toggleAttribute('data-live',live);
        screen.toggleAttribute('data-player',live && (score.responsive ? cursorOnPlayer(score) : turn==='Player'));
        screen.setAttribute('aria-label',score.review ? 'Last reply' : live ? cue.textContent+' · '+chord+' · '+readout.textContent :
          'Preview · '+labels.filter(Boolean).join(', '));
      };
      state.screen = screen;
      state.notify = message => {
        state.updateTransport();
        if (screen.hasAttribute('data-review')) setText(info,'Drag to compare');
        else if (expanded && mode==='trade' && state.turn && message?.startsWith(state.turn+' · ')) {
          const d=window.IntervalListen?.getDiagnostics?.();
          const input=d?.active ? 'Audio' : 'Input off';
          setText(info,input+' · '+(screen.reply ? 'Stop to compare' : opt.turn+' bars each'));
        }
        else if (inputNeeded && needsInput && !busy()) setText(info,'Select Audio input / mic to start.');
        else setText(info,message || (mode && blocked) || '');
      };
      const modeRow = row('Mode',Object.entries(names).map(([m,name])=>button(m,name,()=>select(m),mode===m)));
      const left = l('div',{class:'ir-section'},
        l('div',{class:'ir-section-head'},l('h3',null,'Band response'),button('original',
          l('span',null,!mode ? glyph('check',16) : null,'Original'),()=>select(null),!mode,'ir-original')),
        l('div',{class:'ir-setting'},label('Backing'),row('Backing',[
          button('duet','Duet',()=>{
            state.fullBand=false;
            if (preview || !exchange) select(replyMode,short,false);
            else render();
          },duet),
          button('full-band',tide?'Soft piano':'Full band',()=>{
            state.fullBand=true;
            if (preview) select(replyMode,short,false);
            else render();
          },!duet)
        ])),
        bank, label('Mode',mode && (presets.find(match)?.[1] || 'Custom')),modeRow,
        mode==='trade' && l('div',{class:'ir-setting'},label('Turn length'),
          row('Turn length',[2,4].map(n=>button('turn-'+n,n+' bars',()=>select(mode,{turn:n}),opt.turn===n)))),
        state.canGuide && mode==='steady' && l('div',{class:'ir-setting'},label('Guide line'),row('Guide line',[true,false].map(on=>
          button('guide-'+(on?'on':'off'),on?'Piano':'Off',()=>{guide=on;select(mode);},guide===on)))),
        l('p',{class:'ir-explain'},notes[mode] || 'The band plays the original arrangement.'));
      const right = l('div',{class:'ir-section'},
        listenRow, !isV2 || pName === 'Keys' || pName === 'Piano' ? [voiceLabel,sound] : null,
        mode && l('div',{class:'ir-setting'},field('space','Space',['Close','Balanced','Open'])),
        mode && l('div',{class:'ir-setting'},field('variation','Variation',['Low','Medium','High'])));
      dialog.toggleAttribute('data-expanded',expanded);
      dialog.replaceChildren(screen,
        ...(expanded ? [] : [l('div',{class:'ir-main'},left,right)]),
        l('footer',null,!expanded && mode && button('reset','Reset',()=>select(mode,settings()),null,'ir-link'),
          info,button('done','Done',close,null,'ir-done'),play,here || null,expanded && palette));
      if (dialog.open) visual(jam,state).mount();
      state.notify(state.message);
      if (active) dialog.querySelector('[data-k="'+CSS.escape(active)+'"]')?.focus({preventScroll:true});
    }
    bindState(jam,state);
    render();
    dialog.addEventListener('click',e=>{
      if (e.target!==dialog) return;
      const r=dialog.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) close();
    });
    dialog.addEventListener('close',()=>{
      startRequest++;
      if (window.IntervalListen?.getState?.().status === 'starting') window.IntervalListen.stop();
      if (listenUnsub) { listenUnsub(); listenUnsub = null; }
      state.notify=state.updateTransport=state.screen=null;
      if (activeVisual?.state===state) activeVisual.wake(true);
      removeEventListener('hashchange',close);
      dialog.remove();
      if (state.button.isConnected) state.button.focus({preventScroll:true});
    },{once:true});
    addEventListener('hashchange',close);
    root.append(dialog);
    dialog.showModal();
    visual(jam,state).mount();
    (dialog.querySelector('.ir-original[aria-pressed=true], .ir-presets [aria-pressed=true], .ir-options:not(.ir-voice) [aria-pressed=true]') ||
      dialog.querySelector('header button')).focus({preventScroll:true});
  };
  // Available on the unaltered four-bar transfer shape only. Keep
  // custom chords, slash bass, split bars and unrelated songs intact.
  function ending(jam,state,l,forDock=false) {
    if (!state.study) return;
    const B = window.IntervalBand, draft = jam.pending, song = draft?.song || jam.song();
    const sec = song?.sections?.[0];
    if (jam.writing() || jam.wmode==='studio' || !sec || song.sections.length!==1 ||
        !/^I V vi (IV|iv)$/.test(B.sectionTokens(sec).join(' ')) ||
        !sec.chords[3]?.[0] || (draft ? draft.params.step!=='transfer' :
          !jam.songMode() || jam.vamp() || B.getSpice()!==0)) return;
    // The shell can replace just the transport at Play or Stop. Build the
    // dock's own controls with it, leaving tall phones and previews alone.
    const onRail = jam.phoneStage() && !jam.lying() && innerHeight>705;
    if (forDock && (draft || onRail)) return;
    const anchor = !forDock && (draft ? jam.view.querySelector('.is-band .is-track') :
      onRail ? jam.view.querySelector('.iv-jam-rail') :
      jam.view.closest('.iv')?.querySelector('.iv-dock.is-jam .ivj-dock-cue'));
    if (!forDock && (!anchor || jam.view.querySelector('.ir-ending'))) return;
    const minor = sec.chords[3][0].q==='min';
    const label = draft ? ['F','Fm'] : B.changeNames(['IV','iv'],jam.api.context.get().tonic,song.key.mode);
    const status = l('span',{role:'status'});
    const change = (q,btn) => {
      if (jam.responseState()!==state || draft!==jam.pending || draft?.saving ||
          jam.bandStarting || (!draft && song!==jam.song()) ||
          (draft?.listening && B.previewing!=='handoff')) return;
      const mutate = copy => {
        copy.sections[0].chords[3][0].q=q;
        if (copy.title==='Clear Morning' || copy.title==='Clear Morning · Minor ending')
          copy.title=q==='min'?'Clear Morning · Minor ending':'Clear Morning';
      };
      if (sec.chords[3][0].q!==q) {
        if (draft) {
          mutate(song);
          draft.names[3]=label[+(q==='min')];
          if (draft.listening) B.updateLoop({song},true);
          jam.render();
        } else {
          if (jam.editSong(mutate,null,true)===false) return;
        }
      }
      if (!draft && !jam.playing) jam.hearToken(q==='min'?'iv':'IV');
      jam.view.closest('.iv')?.querySelector('[data-k="'+btn.dataset.k+'"]')?.focus({preventScroll:true});
    };
    const options=label.map((name,i)=>l('button',{
      type:'button',disabled:!!draft?.saving,'data-k':i?'jam-ending-min':'jam-ending-maj',
      'aria-pressed':String(!!i===minor),onclick:e=>change(i?'min':'maj',e.currentTarget)
    },name));
    const row=l('div',{class:'ir-ending',role:'group','aria-label':'Ending'},
      l('b',null,'Ending'),...options,status);
    const paintEnding=()=>{
      const live=draft ? draft.listening && B.previewing==='handoff' : jam.songPlaying();
      const notes=live && B.soundingMarks()?.find(m=>m.bi===3);
      const queued=!!notes && (notes.chord.q==='min')!==minor;
      const msg=queued ? (state.looping()?'Next pass':'Next play') :
        label[0]==='F' ? (minor?'A → A♭ → G':'A → A → G') : '';
      if (status.textContent!==msg) status.textContent=msg;
      row.toggleAttribute('data-queued',queued);
    };
    state.paintEnding=()=>{ if (row.isConnected) paintEnding(); };
    paintEnding();
    if (forDock) return row;
    if (draft || onRail) anchor.before(row);
    else { anchor.querySelector('.ir-ending')?.remove(); anchor.prepend(row); }
  }
  window.IVBandResponse.bindState = bindState;
  window.IVBandResponse.ending = ending;
})();
