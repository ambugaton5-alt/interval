// Jam's response sheet is loaded only on request. No second transport,
// metronome, input permission or saved-song mutation.
(() => {
  const names = {steady:'Steady',responsive:'Responsive',trade:'Trade'};
  // One tap applies an entire response. Store its normal, editable settings
  // so a saved performance needs neither a preset ID nor a schema migration.
  const presets = [
    ['reply','Short replies','Band fills the gaps','responsive',1,2,2],
    ['twos','Trade twos','2 bars each','trade',2,1,2],
    ['fours','Trade fours','4 bars each','trade',1,2,4],
    ['space','Room to play','Open backing','steady',2,0,2]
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
  const partnerNameFor = (jam, B, heard) => {
    if (heard?.partnerLabel) return heard.partnerLabel;
    const draft = jam.pending?.song;
    const style = String(draft?.style || B?.prefs?.style || 'pop').toLowerCase();
    const isMetal = /metal|heavy|thrash|djent|thall|nwobhm|death|prog|punk|hardcore|stoner|doom/.test(style);
    const band = draft?.band || B?.prefs?.players || {};
    const keys = band.keys;
    const gtr = band.gtr;
    const synth = band.synth;
    if (isMetal && gtr?.on !== false && gtr?.voice !== 'uke' && gtr?.voice !== 'baritone') return 'Guitar';
    if (keys?.on !== false && keys?.voice !== 'strings') return 'Keys';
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
      if (d && d.status === 'disconnected') return 'No MIDI device detected — connect one and tap MIDI';
      if (d && d.status === 'starting') return 'Opening input…';
      return 'Following the chart';
    }
    const modeLabel = d.mode === 'midi' ? 'MIDI' : 'Mic';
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
    const modeLabel = d.mode === 'midi' ? 'MIDI' : 'Mic';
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
    --metal:var(--press-ochre,var(--iv-ink));--sky:var(--press-blue,var(--iv-b))
  }
  .iv .ir-plot {
    display:block;position:relative;min-width:0;
    & canvas {display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
    & i {display:none}
    &[data-live] i {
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
    & [data-live] .ir-cue {color:var(--metal)}
    & [data-player] .ir-cue {color:var(--sky)}
    & .ir-expand {width:44px;height:44px;flex:none;display:grid;place-items:center}
    & .ir-expand span {width:18px;height:18px;border:2px solid;border-radius:3px;
      mask:conic-gradient(at 6px 6px,#0000 75%,#000 0) 0 0/12px 12px}
    & .ir-changes {display:grid;grid-auto-flow:column;grid-auto-columns:1fr;margin:14px 0 4px}
    & .ir-changes span {min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
      color:var(--iv-ink-2);font:550 19px/1.22 var(--iv-sans);letter-spacing:-.02em}
    & .ir-changes span[data-now] {color:var(--iv-ink);font-weight:700}
    & .ir-changes span[data-now]::before {display:inline-block;vertical-align:.12em;
      width:.45em;height:.45em;margin-right:.3em;background:var(--metal);border-radius:50%;content:''}
    & [data-player] .ir-changes span[data-now]::before {background:var(--sky);border-radius:0;transform:rotate(45deg)}
    & .ir-art {position:relative;min-width:0;height:clamp(135px,24 * var(--iv-vh,1dvh),228px)}
    & .ir-art canvas {position:absolute;inset:0;width:100%;height:100%}
    & .ir-full {height:45px}
    & .ir-chart {display:flex;justify-content:space-between;gap:8px;margin-top:7px}
    & .ir-chart span {display:flex;flex-wrap:wrap;align-items:center;gap:4px;color:var(--metal)}
    & .ir-chart span+span {color:var(--sky)}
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
    & .ir-original[aria-pressed=true]::before {content:'✓';margin-right:6px}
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
    &[data-expanded] .ir-expand span {mask:none;width:12px;height:12px}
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
          grid-template-rows:auto minmax(0,1fr) auto auto auto;padding-block:22px;
        }
        & .ir-art {height:auto;min-height:0}
        & .ir-changes {margin-top:2px}
        & .ir-full {height:58px}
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
      &[open]:not([data-expanded]) .ir-full {height:37px}
      &[data-expanded] .ir-screen {padding-block:10px}
      &[data-expanded] .ir-art {height:max(84px,100 * var(--iv-vh,1dvh) - 310px)}
    }
    @media (max-width:790px) {
      & {width:min(476px,calc(100vw - 16px));max-height:calc(100dvh - 16px);--side:clamp(12px,4vw,22px)}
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
      &[data-expanded] .ir-info {grid-column:1;grid-row:1}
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
    & .ir-live-turn {font-weight:600;white-space:nowrap;color:var(--metal)}
    & .ir-live-turn[data-turn=Player] {color:var(--sky)}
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
  @media (max-width:640px), (max-height:640px) {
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
      guide ? 'Guide' : names[choice?.mode] || 'Improvise');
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

  // The two colours belong to the two performers. Use the sounding beat,
  // not wall time, so that a suspended tab resumes in time with the band.
  function gesture(score,at,still) {
    const {band,player,beats,bars,trade,live} = score;
    const response = !trade ? 0 : still ? +(at>=bars/2) :
      ease(clamp01((at-bars/2)*beats+.6))-ease(clamp01((at-bars)*beats+.6));
    if (!live || still) return [0,0,response,0,0];
    let lift=0, weight=0, power=0, echo=0;
    for (const part of [band,player]) {
      for (let i=part.length-1;i>=0;i--) {
        const p=part[i], age=Math.max(0,(at-p.x*bars)*beats);
        if (age>3) break;
        const strength=(.24+.76*p.v)*(1-Math.exp(-age*24));
        const peak=strength*Math.exp(-age*2.88);
        if (part===player) echo+=peak;
        power+=peak;
        if (p.midi!=null) {
          const w=strength*Math.exp(-age*1.55);
          lift+=w*Math.tanh((p.midi-62)/13);
          weight+=w;
        }
      }
    }
    const beat=at*beats;
    return [lift/(.16+weight),Math.tanh(power*1.6),response,Math.tanh(echo*2),beat];
  }

  // Grid velocities are in cells per second. The coarser simulation grid
  // carries momentum, the finer one carries premultiplied pigment. The
  // procedural image is only an initial condition and a slow replenishment.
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
    out vec4 frag;
    uniform sampler2D A,B,C,D;
    uniform float dt,night;
    uniform vec2 grid;
    uniform int count;
    uniform vec4 notes[12];
    vec2 delta(int i) {
      return (uv-notes[i].xy)*vec2(grid.x/grid.y,1.);
    }
  `;
  const fluidPasses = {
    seed:`
    float hash(vec2 p) {
      vec3 h=fract(p.xyx*vec3(.1031,.1030,.0973));
      h+=dot(h,h.yzx+33.33);
      return fract((h.x+h.y)*h.z);
    }
    float noise(vec2 p) {
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
    }
    float ink(vec2 p) {
      float s=0., w=.54;
      for(int i=0;i<6;i++) {
        s+=w*(noise(p)-.5);
        p=mat2(1.67,1.21,-1.21,1.67)*p+7.;
        w*=.51;
      }
      return s;
    }
    void main(){
      vec2 pos=uv;
      vec2 p=(pos-.5)*vec2(2.7,1.);
      vec2 orig=p;
      float t=.54;
      p.y+=.13*cos(4.*p.x+t)+.08*sin(2.4*p.x+t*.58);
      p.x+=.09*sin(4.*p.y+.4*t);
      for (int i=0;i<6;i++){
        float k=float(i);
        vec2 core=vec2(1.02-.39*k,.154*sin(1.9*k+t*.7));
        vec2 d=(p-core);
        float angle=sin(k*2.4+1.3)*3.45*exp(-dot(d,d)*(8.+3.1*sin(k+t*.33)));
        p=core+mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*d;
      }
      float a=ink(p*vec2(2.,4.)+t*.32);
      float b=ink(p*vec2(3.3,5.)+vec2(a*1.82,t*.15+1.5));
      float c=ink(p*vec2(7.,9.)+vec2(3.5*a,3.8*b)-.12*t);
      float f=p.y+.2*a+.113*b+.072*c;
      float v=p.x+a*.47-b*.27;
      vec3 pearl=mix(vec3(.96,.829,.655),vec3(.54,.59,.62),night);
      vec3 warm=mix(vec3(.79,.113,.015),vec3(1.,.635,.128),smoothstep(-.1,.22,f+a*.31));
      vec3 cool=mix(vec3(.009,.061,.199),vec3(.029,.395,.54),smoothstep(-.2,.1,f+b*.39));
      vec3 dye=mix(warm,cool,smoothstep(-.48,.24,v+a+.13));
      float m=abs(f)+.09*b;
      dye=mix(dye,pearl,smoothstep(.116,.32,m-.11*c));
      float line=f*20.+a*4.-c*.54;
      float aa=clamp(1.1-fwidth(line)*.6,0.,1.);
      float vein=sin(line);
      dye=mix(dye,vec3(.06,.07,.105),smoothstep(.18,.58,vein*-b+c-.08)*.87);
      dye=mix(dye,vec3(.96,.7,.32),smoothstep(.86,.97,sin(line*1.84+c))*.62*aa);
      dye=mix(dye,pearl,smoothstep(.62,1.,vein)*smoothstep(.04,.17,a-.7*c)*.94);
      dye+=vec3(.11,.1,.08)*(a+1.6*b+1.9*c);
      dye+=.065*aa*sin(87.*f+14.*b+7.*c);
      // The rest shape is a connected pool, with a rounded meniscus.
      vec2 q=(uv-.5)*vec2(2.,1.);
      q.y+=.045*sin(q.x*7.+.9)+.032*sin(4.*q.x-.2);
      q.x+=.046*cos(10.*q.y+1.8*q.x);
      float s=length((q-vec2(-.392,.018))*vec2(.855,1.))-.364;
      float r=length((q-vec2(.376,.026))*vec2(.91,1.))-.354;
      float l=length((q+vec2(.014,.121))*vec2(.88,1.))-.278;
      s=min(s,r)-pow(max(0.,.26-abs(s-r)),2.)/1.04;
      s=min(s,l)-pow(max(0.,.28-abs(s-l)),2.)/1.12;
      s+=.052*(noise(orig*3.+2.)-.5)+.019*(noise(orig*6.+9.)-.5);
      float alpha=1.-smoothstep(-.19,.064,s);
      // Small separate beads travel in the same field as the pool.
      vec2 cells=(uv-.5)*vec2(18.,9.);
      vec2 id=floor(cells);
      vec2 off=vec2(hash(id+42.),hash(id-31.))*.48+.26;
      float bead=length(fract(cells)-off);
      float radius=.073+.218*pow(hash(id+78.),2.5);
      if (s>.075 && hash(id+52.)>.53) {
        float droplet=1.-smoothstep(.18*radius,radius,bead);
        vec3 tint=mix(vec3(.91,.394,.06),vec3(.018,.288,.48),smoothstep(.33,.66,uv.x));
        dye=mix(dye,tint,.74*droplet);
        alpha=max(alpha,droplet);
      }
      frag=vec4(max(vec3(0),dye)*alpha,alpha);
    }`,
    curl:`
    void main(){
      float w=textureOffset(A,uv,ivec2(1,0)).y-textureOffset(A,uv,ivec2(-1,0)).y
        -textureOffset(A,uv,ivec2(0,1)).x+textureOffset(A,uv,ivec2(0,-1)).x;
      frag=vec4(.5*w,0.,0.,1.);
    }`,
    // Backtrace with the velocity at the midpoint. Opposing jets share a
    // single field. Equal and opposite impulses can reinforce a vortex.
    move:`
    void main(){
      vec2 v=texture(A,uv).xy;
      vec2 mid=texture(A,uv-v*.5*dt/grid).xy;
      v=texture(A,uv-mid*dt/grid).xy*exp(-1.09*dt);
      // Restore small vortices lost to grid interpolation.
      vec2 slope=vec2(abs(textureOffset(B,uv,ivec2(1,0)).x)-abs(textureOffset(B,uv,ivec2(-1,0)).x),
        abs(textureOffset(B,uv,ivec2(0,1)).x)-abs(textureOffset(B,uv,ivec2(0,-1)).x));
      v+=5.3*dt*texture(B,uv).x*vec2(slope.y,-slope.x)/max(length(slope),.04);
      for(int i=0;i<count;i++) {
        vec2 p=delta(i);
        float strength=abs(notes[i].z);
        float side=sign(notes[i].z);
        float radius=.036+.038*strength;
        float f=exp(-dot(p,p)/(radius*radius));
        vec2 push=vec2(side,notes[i].w)+.79*side*vec2(-p.y,p.x)/radius;
        v+=f*strength*grid.y*1.62*push;
      }
      ivec2 cell=ivec2(gl_FragCoord.xy);
      if(cell.x==int(grid.x)-1) v.x=0.;
      if(cell.y==int(grid.y)-1) v.y=0.;
      frag=vec4(clamp(v,vec2(-1.8*grid.y),vec2(1.8*grid.y)),0.,1.);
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
      vec2 path=texture(B,uv).xy*dt/grid;
      frag=texture(A,uv-texture(B,uv-path*.5).xy*dt/grid);
    }`,
    // MacCormack correction with a local limiter keeps fine boundaries
    // intact as dye is stretched, without adding colour at a discontinuity.
    pigment:`
    void main(){
      vec2 path=texture(B,uv).xy*dt/grid;
      vec2 back=uv-texture(B,uv-path*.5).xy*dt/grid;
      vec4 reverseStep=texture(C,uv+texture(B,uv+path*.5).xy*dt/grid);
      vec4 paint=texture(C,uv)+.5*(texture(A,uv)-reverseStep);
      vec2 size=vec2(textureSize(A,0));
      vec2 p=(floor(back*size-.5)+.5)/size;
      vec4 a=texture(A,p), b=textureOffset(A,p,ivec2(1,0));
      vec4 c=textureOffset(A,p,ivec2(0,1)), d=textureOffset(A,p,ivec2(1,1));
      paint=clamp(paint,min(min(a,b),min(c,d)),max(max(a,b),max(c,d)));
      paint=mix(paint,texture(D,uv),1.-exp(-dt*.098));
      for(int i=0;i<count;i++) {
        vec2 q=delta(i);
        float strength=abs(notes[i].z);
        float r=length(q)/(.046+.068*strength);
        float t=atan(q.y,q.x);
        float stream=sin(15.*r+1.37*sin(5.*t+r*3.)+.56*sin(9.*t)+.35*cos(18.*t+2.*r));
        float hot=.5+.5*stream;
        vec3 warm=mix(vec3(.77,.102,.023),vec3(1.,.61,.118),hot);
        vec3 cool=mix(vec3(.018,.098,.238),vec3(.07,.54,.73),hot);
        vec3 dye=notes[i].z>0. ? warm : cool;
        dye=mix(dye,vec3(1.,.89,.66),smoothstep(.81,.99,stream)*.62);
        float amount=exp(-1.25*r*r)*(.57+.48*strength);
        paint=mix(paint,vec4(dye,1.),min(.97,amount));
      }
      frag=paint;
    }`,
    // Height and its time derivative, in grid units. Step the damped
    // wave equation under the CFL bound, even after a missed frame.
    ripple:`
    void main(){
      vec2 h=texture(A,uv).rg;
      vec2 lap=textureOffset(A,uv,ivec2(1,0)).rg+textureOffset(A,uv,ivec2(-1,0)).rg+
        textureOffset(A,uv,ivec2(0,1)).rg+textureOffset(A,uv,ivec2(0,-1)).rg-4.*h;
      float speed=grid.y*.265;
      h.y=(h.y+dt*(speed*speed*lap.x+6.*lap.y))*exp(-dt*1.95);
      for (int i=0;i<count;i++) {
        vec2 q=delta(i);
        float power=abs(notes[i].z);
        float r=dot(q,q)/pow(.016+.011*power,2.);
        h.y+=grid.y*.96*power*(r-1.)*exp(-r);
      }
      h.x+=dt*h.y;
      frag=vec4(h,0.,1.);
    }`,
    // Smooth optical depth before computing the normals. The moving edge
    // follows the actual dye, and the small waves ride on top of it.
    surface:`
    void main(){
      vec2 px=1./vec2(textureSize(A,0));
      vec4 blurred=vec4(0.);
      for(int i=-2;i<=2;i++) for(int j=-2;j<=2;j++) {
        vec2 d=vec2(i,j);
        blurred+=texture(A,uv+d*px*2.45)*exp(-.52*dot(d,d));
      }
      blurred/=5.83;
      float fade=(1.-smoothstep(.395,.49,abs(uv.y-.5)))*(1.-smoothstep(.412,.49,abs(uv.x-.5)));
      float mass=clamp(blurred.a*fade,0.,1.);
      float luma=dot(blurred.rgb,vec3(.28,.69,.21));
      float wet=clamp((mass-.23)*1.45,0.,1.);
      float thick=sqrt(max(0.,wet*(2.-wet)));
      float waves=texture(B,uv).r;
      float height=thick*(7.4+1.74*luma+waves*1.7)+5.4*wet;
      frag=vec4(height,mass,luma,wet);
    }`,
    // Studio reflections, refracted pigment, depth-dependent attenuation
    // and a soft cast shadow. All normals come from the simulated surface.
    liquid:`
    float box(vec3 r,vec3 axis,vec2 span,float soft){
      vec3 right=normalize(cross(vec3(0.,1.,0.),axis));
      vec3 up=cross(axis,right);
      vec2 xy=abs(vec2(dot(right,r),dot(up,r)));
      float d=max(xy.x-span.x,xy.y-span.y);
      return (1.-smoothstep(-soft,soft,d))*step(0.,dot(r,axis));
    }
    vec3 environment(vec3 r){
      vec3 light=vec3(.012,.016,.021);
      light+=vec3(.78,.85,.92)*smoothstep(-.16,.88,r.y);
      light+=vec3(1.,.93,.82)*box(r,normalize(vec3(-.38,.62,.72)),vec2(.38,.073),.051)*8.;
      light+=vec3(1.,.97,.89)*box(r,normalize(vec3(-.57,.31,.76)),vec2(.05,.26),.017)*13.;
      light+=vec3(.82,.93,1.)*box(r,normalize(vec3(.86,.31,.36)),vec2(.084,.54),.04)*9.;
      light+=vec3(1.,.96,.86)*box(r,normalize(vec3(.32,-.81,.32)),vec2(.56,.028),.015)*5.;
      light+=vec3(1.,.923,.822)*56.*exp(178.*(dot(r,normalize(vec3(-.25,.34,.91)))-1.));
      light+=vec3(1.,.973,.96)*15.*exp(-480.*pow(abs(r.z+.28),2.))*smoothstep(-.38,.86,r.y);
      light+=vec3(.65,.86,1.)*12.*exp(-960.*pow(abs(r.z+.72),2.))*smoothstep(-.06,.64,r.x);
      return light;
    }
    void main(){
      vec2 st=(uv-.5)*vec2(1.035,clamp(1.96*grid.y/grid.x,1.01,1.42))+.5;
      vec2 px=1./vec2(textureSize(B,0));
      vec4 water=texture(B,st);
      float h=water.r;
      float left=textureOffset(B,st,ivec2(-1,0)).r;
      float right=textureOffset(B,st,ivec2(1,0)).r;
      float up=textureOffset(B,st,ivec2(0,1)).r;
      float down=textureOffset(B,st,ivec2(0,-1)).r;
      vec3 n=normalize(vec3(left-right,down-up,1.));
      vec3 eye=normalize(vec3(.06,-.08,1.));
      vec3 through=refract(-eye,n,.745);
      vec3 r=reflect(-eye,n);
      float fresnel=.034+.966*pow(1.-max(0.,dot(n,eye)),5.);
      vec2 ray=px*through.xy*2.*h;
      // Estimate how much the refracted light footprint expands on the bed.
      vec2 beam=refract(normalize(vec3(.42,-.47,-1.)),n,.745).xy;
      vec2 floorUV=st+px*beam*2.*h;
      vec2 dx=dFdx(floorUV),dy=dFdy(floorUV);
      float area=abs(dx.x*dy.y-dx.y*dy.x);
      float focus=clamp(abs(dFdx(st.x)*dFdy(st.y))/max(1.e-9,area)-1.,-.85,2.4);
      vec4 color=texture(A,st+ray*.5)*.39+texture(A,st+ray)*.34+texture(A,st+ray*.17)*.27;
      vec3 dye=color.rgb/max(color.a,.012);
      float tone=dot(color.rgb,vec3(33.,84.,-9.));
      float vein=smoothstep(.83,1.,sin(tone+.83*sin(.183*tone)))*(1.-smoothstep(.4,2.8,fwidth(tone)));
      dye=mix(dye,mix(vec3(.69,.9,1.),vec3(1.,.82,.41),smoothstep(-.12,.17,dye.r-dye.b)),vein*.15);
      vec3 density=pow(max(dye,vec3(0.)),vec3(2.2));
      vec3 attenuate=exp(-h*(1.-min(dye,vec3(1.)))*.065);
      float sun=dot(n,normalize(vec3(-.35,.6,.72)));
      vec3 reflected=environment(r);
      vec3 body=density*(.39+.76*sun+.16*focus)*attenuate;
      body+=dye*(.065+.04*focus);
      body*=.18+.82*smoothstep(.23,.58,water.g);
      body+=dye*dye*(1.-smoothstep(.02,.19,abs(water.g-.39)))*max(.0,.55-sun);
      vec3 col=mix(body,reflected,fresnel);
      float shine=1.-smoothstep(.0,.09,abs(water.g-.29));
      col+=vec3(.056,.05,.045)*shine*max(0.,sun);
      col=pow(max(vec3(0.),col),vec3(.4545));
      float shadow=0.;
      for (int i=1;i<=8;i++){
        float mass=texture(B,st+px*vec2(-.74,1.16)*float(i)).g;
        shadow+=smoothstep(.15,.56,mass);
      }
      shadow*=.077;
      float mask=smoothstep(.23,.23+max(.003,fwidth(water.g)),water.g);
      float alpha=mix(shadow,1.,mask);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      frag=vec4(mix(vec3(.046,.037,.03),col+.027*grain,mask),alpha);
    }`,
    display:`
    void main(){
      // Correct for the available stage, keeping the edges clear of type.
      float yScale=clamp(1.98*grid.y/grid.x,1.,1.45);
      vec2 p=(uv-.5)*vec2(1.,yScale)+.5;
      vec4 paint=texture(A,p);
      vec3 dye=paint.rgb/max(paint.a,.002);
      // Depth and narrow highlights are derived from the transported dye.
      // Filter fine veins out where the gradients are too steep to resolve.
      float h=dot(paint.rgb,vec3(.28,.7,.25));
      vec3 normal=normalize(vec3(-dFdx(h),-dFdy(h),.053));
      float sheen=pow(max(0.,dot(normal,normalize(vec3(-.43,.65,1.)))),11.);
      float band=dot(paint.rgb,vec3(39.,77.,-19.));
      float aa=1.-smoothstep(.4,2.8,fwidth(band));
      float trail=sin(band+.83*sin(.183*band));
      float seam=smoothstep(.84,1.,trail)*aa;
      vec3 light=mix(vec3(.69,.9,1.),vec3(1.,.82,.41),smoothstep(-.12,.17,dye.r-dye.b));
      dye=mix(dye,light,seam*.29);
      dye+=.041*aa*trail+.023*aa*aa*sin(3.*band);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      float edge=1.-smoothstep(.32,.5,abs(p.y-.5));
      edge*=1.-smoothstep(.39,.5,abs(p.x-.5));
      frag=vec4(dye+vec3(1.,.91,.72)*(.21*sheen+.04*(1.-normal.z))+.052*grain,paint.a*edge);
    }`
  };

  function createFluid(canvas,compact) {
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
    function compile(body) {
      const program=gl.createProgram();
      programs.push(program);
      for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,common+body]]) {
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
    const height=compact ? 96 : 192, width=height*2;
    const velocity=()=>target(width,height,gl.RG16F);
    const scalar=()=>target(width,height,gl.R16F);
    const color=()=>target(width*4,height*4,gl.RGBA16F);
    let vel,temp,pressure,next,div,origin,dye,output,forward,wave,otherWave,depth;
    try {
      const entries=Object.entries(fluidPasses)
        .filter(([name])=>compact ? !['surface','ripple','liquid'].includes(name) : name!=='display')
        .map(([name,body])=>[name,compile(body)]);
      for (const [name,prog] of entries) {
        if (!gl.getProgramParameter(prog,gl.LINK_STATUS))
          throw Error(name+' '+gl.getProgramInfoLog(prog));
        const loc=id=>gl.getUniformLocation(prog,id);
        gl.useProgram(prog);
        ['A','B','C','D'].forEach((id,i)=>gl.uniform1i(loc(id),i));
        gl.uniform2f(loc('grid'),width,height);
        pass[name]={prog,dt:loc('dt'),count:loc('count'),notes:loc('notes[0]'),
          grid:loc('grid'),night:loc('night')};
      }
      vel=velocity(); temp=velocity();
      pressure=scalar(); next=scalar(); div=scalar();
      origin=color(); dye=color(); output=color(); forward=color();
      if (!compact) {
        wave=velocity(); otherWave=velocity();
        depth=target(width*2,height*2,gl.RGBA16F);
      }
    } catch (error) {
      console.warn('Improvise',error.message);
      dispose();
      return null;
    }
    // Bind the small set of passes once compiled. No per-frame readbacks,
    // float filtering extensions, audio analysis or CPU copies of the grid.
    let step, strokes, dark, active=false;
    function run(op,dst,...inputs) {
      gl.useProgram(op.prog);
      gl.bindFramebuffer(gl.FRAMEBUFFER,dst?.fb || null);
      gl.viewport(0,0,dst?.w || canvas.width,dst?.h || canvas.height);
      for (let i=0;i<inputs.length;i++) {
        gl.activeTexture(gl.TEXTURE0+i);
        gl.bindTexture(gl.TEXTURE_2D,inputs[i].tex);
      }
      if (!dst) gl.uniform2f(op.grid,canvas.width,canvas.height);
      if (op.night) gl.uniform1f(op.night,+dark);
      if (op.dt) gl.uniform1f(op.dt,step);
      if (op.count) {
        gl.uniform1i(op.count,strokes.length/4);
        if (strokes.length) gl.uniform4fv(op.notes,strokes);
      }
      gl.drawArrays(gl.TRIANGLES,0,3);
    }
    return {
      draw(live,night,dt,hits) {
        if (night!==dark || (!live && active)) {
          dark=night;
          run(pass.seed,origin);
          for (const f of compact ? [vel,pressure] : [vel,pressure,wave]) {
            gl.bindFramebuffer(gl.FRAMEBUFFER,f.fb);
            gl.clear(gl.COLOR_BUFFER_BIT);
          }
          active=false;
        }
        if (live && (dt || hits.length)) {
          step=dt;
          strokes=hits;
          run(pass.curl,div,vel);
          run(pass.move,temp,vel,div);
          run(pass.divergence,div,temp);
          for (let k=0;k<(compact ? 12 : 24);k++) {
            run(pass.jacobi,next,pressure,div);
            [pressure,next]=[next,pressure];
          }
          run(pass.project,vel,temp,pressure);
          const previous=active ? dye : origin;
          run(pass.carry,forward,previous,vel);
          run(pass.pigment,output,previous,vel,forward,origin);
          [dye,output]=[output,dye];
          if (!compact) {
            const ticks=Math.max(1,Math.ceil(dt*height*.265/.58));
            step=dt/ticks;
            for (let i=0;i<ticks;i++) {
              run(pass.ripple,otherWave,wave);
              [wave,otherWave]=[otherWave,wave];
              strokes=[];
            }
          }
          active=true;
        }
        const field=active ? dye : origin;
        if (compact) run(pass.display,null,field);
        else {
          run(pass.surface,depth,field,wave);
          run(pass.liquid,null,field,depth);
        }
      },
      dispose
    };
  }

  // New attacks enter from the two sides and travel into a common pool.
  // Height tracks register. Signed strength identifies the source, and the
  // melodic interval gives the vertical component of the impulse.
  function impulses(score,at,seen) {
    const hits=[];
    for (const part of [score.band,score.player]) {
      const side=part===score.band ? 1 : -1;
      for (let i=part.length-1;i>=0;i--) {
        const pin=part[i];
        if (seen.has(pin) || (at-pin.x*score.bars)*score.beats>.7) break;
        seen.add(pin);
        const prev=part[i-1];
        const dy=pin.midi==null || prev?.midi==null ? 0 : Math.tanh((pin.midi-prev.midi)/6);
        const phase=pin.x*(score.trade ? 2 : 1)%1;
        const x=.5-side*(.295-.255*phase);
        const y=1-heightOf(pin.midi);
        if (hits.length<48) hits.push(x,y,side*(.23+.77*pin.v),dy);
      }
    }
    return hits;
  }
  function fit(canvas,scale) {
    const w=Math.round(canvas.clientWidth*scale), h=Math.round(canvas.clientHeight*scale);
    if (canvas.width!==w) canvas.width=w;
    if (canvas.height!==h) canvas.height=h;
  }

  // Reparent one surface on settings changes. Losing the context never
  // takes the score or the transport with it.
  function studio(wake) {
    const surface=document.createElement('canvas'), fallback=document.createElement('canvas');
    let gpu, lost=false, previous=0, seen=new WeakSet();
    const onLoss=e=>{ e.preventDefault(); lost=true; wake(true); };
    const onRestore=()=>{ lost=false; gpu=undefined; seen=new WeakSet(); wake(true); };
    surface.addEventListener('webglcontextlost',onLoss);
    surface.addEventListener('webglcontextrestored',onRestore);
    return {
      draw(stage,score,at,still,changed) {
        const w=stage.clientWidth,h=stage.clientHeight;
        if (!w || !h) return;
        if (gpu===undefined) gpu=createFluid(surface,window.innerWidth<760);
        const canvas=gpu && !lost ? surface : fallback;
        if (canvas.parentNode!==stage) stage.replaceChildren(canvas);
        const scale=Math.min(2,Math.max(1.5,window.devicePixelRatio||1),Math.sqrt(1800000/(w*h)));
        fit(canvas,scale);
        const now=performance.now();
        const dt=previous && !still ? Math.min(.046,(now-previous)*.001) : 0;
        previous=score.live && !still ? now : 0;
        if (canvas===surface) {
          const hits=score.live && !still ? impulses(score,at,seen) : [];
          gpu.draw(score.live && !still,score.dark,dt,hits);
        } else if (changed) drawFallback(canvas,gesture(score,at,still),score.dark);
      },
      dispose() {
        surface.removeEventListener('webglcontextlost',onLoss);
        surface.removeEventListener('webglcontextrestored',onRestore);
        gpu?.dispose();
      }
    };
  }
  // Low-cost version for machines without WebGL. The colour balance and
  // vertical displacement use the same musical coordinates as the shader.
  function drawFallback(canvas,[lift,power,response,echo,beat],dark) {
    const c=canvas.getContext('2d');
    if (!c) return;
    const {width:w,height:h}=canvas;
    c.clearRect(0,0,w,h);
    const t=.54+.94*Math.sin(beat*Math.PI/16);
    const cut=.61-response*.26-echo*.12;
    const warm=['#941f0b','#d83912','#f78d0b','#f3be73','#fff1c3'];
    const blue=['#091739','#0c3d66','#256998','#4a9bb6','#bbe4e2'];
    for (let i=0;i<120;i++) {
      const u=i/119-.5;
      const stripe=Math.round(4*(.5+.33*Math.sin(16*u+t)+.16*Math.cos(61*u)));
      const grad=c.createLinearGradient(0,0,w,0);
      grad.addColorStop(0,'transparent');
      grad.addColorStop(.14,warm[stripe]);
      grad.addColorStop(cut-.07,warm[stripe]);
      grad.addColorStop(cut+.07,blue[stripe]);
      grad.addColorStop(.84,blue[stripe]);
      grad.addColorStop(1,'transparent');
      c.beginPath();
      for (let j=0;j<=144;j++) {
        const x=j/144;
        const y=.5-lift*.096+Math.sin(10*x+t+u*2)*.14+Math.sin(21*x+t*.5+u*1.1)*.084;
        c.lineTo(w*(x+Math.sin(y*5+u*3)*.071),h*(y+u*(.36+.13*power+.087*Math.sin(17*x))));
      }
      c.lineWidth=h*.014;
      c.globalAlpha=clamp01(1-4*u*u)*(dark ? .64 : .5);
      c.strokeStyle=grad;
      c.stroke();
    }
    c.globalAlpha=1;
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
    const warm=style.getPropertyValue('--press-ochre').trim() || (dark?'#e8b465':'#885618');
    const blue=style.getPropertyValue('--press-blue').trim() || (dark?'#90b9fc':'#264e94');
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
      ctx.fillStyle=warm;
      ctx.fillRect(0,h-2,w*.5-2,2);
      ctx.fillStyle=blue;
      ctx.fillRect(w*.5+2,h-2,w*.5-2,2);
    }
    ctx.globalAlpha=1;
    ctx.font='550 12px '+style.fontFamily;
    ctx.textBaseline='middle';
    let labelEnd=-1;
    const dots=[...band,...player].sort((a,b)=>a.x-b.x);
    for (let i=0;i<dots.length;i++) {
      const pin=dots[i], human=pin.t==null;
      const r=(full ? 2.7 : 1.3)+pin.v*(full ? 2.3 : 1);
      const x=Math.max(r,Math.min(w-r,pin.x*w)), y=heightOf(pin.midi)*h;
      ctx.beginPath();
      if (pin.midi==null) ctx.rect(x-1,y-r*1.4,2,2.8*r);
      else if (human) {
        ctx.moveTo(x,y-r*1.25);
        ctx.lineTo(x+r*1.25,y);
        ctx.lineTo(x,y+r*1.25);
        ctx.lineTo(x-r*1.25,y);
      } else ctx.arc(x,y,r,0,2*Math.PI);
      ctx.fillStyle=human ? blue : warm;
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

  // Only the active Jam view owns a frame request or a GPU context.
  let activeVisual;
  function visual(jam,state) {
    if (activeVisual?.state === state) return activeVisual;
    activeVisual?.dispose();
    const B = window.IntervalBand;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let target, frame = 0, page, score, lastArr, queue, next, barStart, mark;
    let dirty = true, form;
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
      const index = r?.turn ? r.barInTurn + (r.turn==='Player' ? r.span : 0) : mark.bar % 4;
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
        if (score) score.player.length = 0;
        refresh(jam,state);
        wake(true);
      } else if (d.active && (e?.type==='onset' || e?.type==='noteOn')) {
        const clock = B.transport?.position();
        if (!clock?.mark || clock.inCountIn || !jam.bandOn()) return;
        const at = locate(clock), index = Math.floor(at);
        if (clock.arr!==lastArr || index!==score?.index) prepare(clock,index);
        const x = at/score.bars;
        const notes = score.player;
        const midi = e.type==='noteOn' && Number.isFinite(e.midi) ? e.midi : null;
        // A picked note can report a transient just before a pitch lock.
        if (midi!=null && notes.length && notes.at(-1).midi==null &&
            (x-notes.at(-1).x)*score.bars*clock.arr.barSec < .085) notes.pop();
        notes.push({x,midi,v:clamp01(e.vel ?? .65)});
        if (notes.length > 128) notes.shift();
        wake(true);
      }
    }
    function prepare(clock, index) {
      const arr = clock?.arr, m = clock?.mark, r = m?.response;
      const trade = m ? !!r?.turn : state.choice?.mode === 'trade';
      const bars = trade ? 2*(r?.span || settings(state.choice).turn) : 4;
      const beats = arr?.beatsPerBar || state.previewBeats || 4;
      // A four-bar trade can span two passes of a four-bar loop.
      const count = arr ? arr.bars || arr.marks.at(-1).bar+1 : 0;
      const cycle = r?.pass ?? (B.transport?.cycle || 0) - (arr && arr===B.transport?.prevArr ? 1 : 0);
      const key = m ? [r?.revision, cycle*count + m.bar-index, bars, trade].join('/') : null;
      if (!m || key !== page) {
        page = key;
        score = {bars, beats, trade, live:!!m, band:[], player:[], labels:Array(bars).fill('')};
        lastArr = null;
        dirty = true;
      }
      score.index = index;
      if (!m) {
        const names = jam.pending?.names || jam.chords?.().map(c=>c.symbol) || [];
        const lengths = !jam.pending && jam.durs?.();
        const first = jam.pending ? 0 : jam.vamp?.() ? jam.pos.chord : jam.changeBar?.(jam.startAt || 0).first || 0;
        for (let i=0, at=0; i<bars*4 && at<bars && names.length; i++) {
          const k = (first + (jam.vamp?.() ? 0 : i))%names.length;
          if (!score.labels[Math.floor(at)]) score.labels[Math.floor(at)] = names[k];
          at += lengths?.[k] || 1;
        }
        return;
      }
      if (arr === lastArr) return;
      lastArr = arr;
      const start = barStart - index*arr.barSec;
      for (const a of arr.marks) {
        const slot = a.bar - m.bar + index;
        if (a.seg || slot<0) continue;
        if (slot<bars) score.labels[slot] = a.name;
        if (trade && count>0 && (B.transport.opts?.loop || B.transport.opts?.loopSong))
          for (let i=slot+count; i<bars; i+=count) score.labels[i] = a.name;
      }
      // Pick the top note of each chord in the answering voice. The band
      // keeps accompanying during Player bars, but its line ends at the handoff.
      const end = start + arr.barSec*(trade ? bars/2 : bars);
      const voice = r?.partnerInst || arr.brain?.v2?.partnerInst;
      const notes = arr.events.filter(e=>e.t>=start && e.t<end && (e.k==='on' || e.k==='pluck') &&
        Number.isFinite(e.n) && e.v>0 && e.inst!=='drums');
      const inst = voice || ['keys','synth','gtr','gtr2','bass'].find(v=>notes.some(e=>e.inst===v));
      queue = [];
      for (const e of notes) if (e.inst===inst) {
        const prev = queue.at(-1);
        if (prev && e.t-prev.t<.026) prev.midi = Math.max(prev.midi,e.n);
        else queue.push({t:e.t, x:(e.t-start)/(bars*arr.barSec), midi:e.n, v:clamp01(e.v)});
      }
      next = 0;
      while (next<queue.length && queue[next].x <= (score.band.at(-1)?.x ?? -1)) next++;
      dirty = true;
    }
    function tick() {
      frame = 0;
      const screen = state.screen?.isConnected ? state.screen : null;
      const strip = !screen && jam.view.querySelector('.ir-livebar');
      const el = screen?.plot || (strip?.clientWidth ? strip._refs.plot : state.button?._plot);
      if (el !== target) {
        resize?.disconnect();
        target = el;
        if (el) resize?.observe(el);
        if (screen) resize?.observe(screen.stage);
        dirty = true;
      }
      if (!el?.isConnected) {
        page = score = mark = lastArr = queue = null;
        return;
      }
      const playing = previewing(jam,state) ? jam.pending.listening && B.previewing==='handoff' : jam.bandOn();
      const clock = playing && B.transport?.position();
      const live = !!clock?.mark && !clock.inCountIn;
      const at = live ? locate(clock) : 0;
      const index = Math.floor(at);
      if (!live || clock.arr!==lastArr || index!==score?.index) {
        prepare(live ? clock : null,index);
        dirty = true;
      }
      if (live) while (next<queue.length && queue[next].t <= clock.sec) {
        score.band.push(queue[next++]);
        dirty = true;
      }
      const still = reduced?.matches || jam.view.closest('.iv')?.dataset.motion === 'reduce';
      const beat = Math.floor((at-index)*score.beats);
      const dark = jam.view.closest('.iv')?.dataset.theme==='dark';
      if (dark!==score.dark || still!==score.still) dirty=true;
      const changed = dirty || beat!==score.beat || clock?.mark?.name!==score.chord;
      if (changed) {
        score.dark = dark;
        score.still = still;
        score.beat = beat;
        score.chord = clock?.mark?.name;
        score.input = listening();
        screen?.update(score,clock);
      }
      if (screen && (changed || (live && !still))) {
        form ||= studio(wake);
        form.draw(screen.stage,score,at,still,changed);
      }
      if (dirty) {
        drawTimeline(el.firstElementChild,score,!!screen,dark);
        el.toggleAttribute('data-live',live);
        el.toggleAttribute('data-player',score.trade && index>=score.bars/2);
        dirty = false;
      }
      if (live) {
        const cursor = still ? index+beat/score.beats : at;
        el.style.setProperty('--head',(100*cursor/score.bars).toFixed(3)+'%');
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
    const turn = heard?.turn;
    if (turn) {
      const turnText = turn;
      if (turnEl.textContent !== turnText) turnEl.textContent = turnText;
      turnEl.setAttribute('data-turn', turn);
    } else if (choice?.mode) {
      const modeText = names[choice.mode] || 'Improvise';
      const detail = choice.mode === 'trade' ? `${modeText} · ${pName} / You` : modeText;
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
    const prefs = window.IntervalStore?.getJSON(key);
    const saved = Object.fromEntries(Object.keys(names).map(m=>[m,settings(prefs?.[m])]));
    if (Object.hasOwn(saved,state.choice?.mode)) saved[state.choice.mode] = settings(state.choice);
    let guide = !!state.choice?.guide;
    const close = () => dialog.close();
    const button = (id,title,action,selected,kind) => {
      const raised = id.startsWith('preset-') || ['play','play-here','done','expand'].includes(id);
      const ink = id==='play-here' || (id==='play' && (expanded || jam.pending)) || (id.startsWith('preset-') && selected);
      return l('button',{type:'button',class:[kind,raised && 'iv-btn',ink && 'is-primary'].filter(Boolean).join(' '),
        'data-k':'response-'+id,'aria-pressed':selected==null ? null:String(selected),onclick:action},title);
    };
    function select(mode,patch) {
      if (state !== jam.responseState()) return close();
      const revision = state.revision = (state.revision||0)+1;
      if (mode) {
        saved[mode] = settings({...saved[mode],...patch});
        state.choice = {...saved[mode],mode,revision,...(state.study && mode==='steady' && {guide})};
        window.IntervalStore?.setJSON(key,saved);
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
    const syncListenUi = () => {
      if (listenStatusEl) listenStatusEl.textContent = listenStatusText();
      if (meterEl) {
        const rms = window.IntervalListen?.getDiagnostics?.().rms || 0;
        meterEl.style.width = Math.min(100, Math.round(rms * 420)) + '%';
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
    const setListenMode = async (nextMode) => {
      if (nextMode === 'off') {
        try { window.IntervalListen?.stop?.(); } catch (_) {}
        render();
        return;
      }
      try {
        const L = await ensureListen();
        bindListenSub();
        const bandCtx = B.transport?.ctx || null;
        const gateVal = (gatePresets.find((g) => g[0] === selectedGate) || gatePresets[1])[2];
        const micOpts = nextMode === 'mic'
          ? Object.assign({ sensitivity: gateVal }, selectedDeviceId ? { deviceId: selectedDeviceId } : {})
          : {};
        const ok = await L.connect(nextMode, bandCtx, null, micOpts);
        try { window.IntervalBandV2?.attachListen?.(); } catch (_) {}
        if (nextMode === 'mic' && L.listAudioInputs) {
          cachedInputs = await L.listAudioInputs();
        }
        if (ok && !state.choice) {
          select('responsive', { space: 1, variation: 2, turn: 2 });
          return;
        }
        render();
      } catch (_) {
        render();
      }
    };
    if (window.IntervalListen) bindListenSub();
    function render() {
      const active = document.activeElement?.dataset?.k;
      const c = state.choice || {}, mode = c.mode;
      const opt = settings(c);
      const label = (title,detail) => l('div',{class:'ir-label'},title,detail && l('span',null,detail));
      const row = (title,buttons) => l('div',{class:'ir-options',role:'group','aria-label':title},buttons);
      const field = (id,title,list) => [label(title),row(title,list.map((name,i)=>
        button(id+'-'+i,name,()=>select(mode,{[id]:i}),opt[id]===i)))];
      const draft = jam.pending?.song;
      const keys = draft?.band.keys || B.prefs.players.keys;
      const gtr = draft?.band.gtr || B.prefs.players.gtr;
      const synth = draft?.band.synth || B.prefs.players.synth;
      const meter = draft?.meter || (jam.songMode() && jam.song()?.meter) || jam.api.context.get().meter || '4/4';
      const style = draft?.style || B.prefs.style;
      const {sub,beats} = B.gridFor(style,meter);
      state.previewBeats = beats;
      const voice = state.voice || keys.voice;
      const isV2 = (B.getEngine ? B.getEngine() : 'v2') !== 'classic';
      const blocked = isV2
        ? (!keys?.on && !synth?.on && !gtr?.on ? reasons.allOff : '')
        : (meter!=='4/4' || (sub!==4 && !(style==='jazz' && sub===3)) ? reasons.meter :
          !keys.on || keys.vol===0 || !['ep','piano','moonlight','meta','p_warm'].includes(voice) ? reasons.keys : '');
      const lDiag = window.IntervalListen?.getDiagnostics?.() || null;
      const listenMode = lDiag?.active ? lDiag.mode : 'off';
      listenStatusEl = l('p', { class: 'ir-listen-status', 'data-k': 'response-listen-status' }, listenStatusText());
      meterEl = l('i', { 'aria-hidden': 'true' });
      const listenRow = l('div', { class: 'ir-listen-row' },
        l('div',{class:'ir-section-head'},l('h3',null,'Listen')),
        row('Listen', [
          button('listen-off', 'Off', () => setListenMode('off'), listenMode === 'off'),
          button('listen-mic', 'Mic', () => setListenMode('mic'), listenMode === 'mic'),
          button('listen-midi', 'MIDI', () => setListenMode('midi'), listenMode === 'midi'),
        ]),
        listenMode === 'mic' && cachedInputs.length >= 2
          ? l('select', {
              class: 'ir-device', 'data-k': 'response-listen-device', 'aria-label': 'Audio input device',
              onchange: (e) => { selectedDeviceId = e.target.value; setListenMode('mic'); },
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
      const pName = partnerNameFor(jam, B, window.IntervalBand?.position?.()?.mark?.response);
      const notes = {
        steady:'Keep the pulse, with small changes in touch and release.',
        responsive:idiom[style] || 'The band follows the changes and leaves gaps between phrases.',
        trade:`${pName} play${pName === 'Keys' ? '' : 's'} first. Take the next ${opt.turn} bars.`
      };
      const info = l('p',{class:'ir-info',role:'status'});
      const busy = () => !!(jam.bandStarting || jam.pending?.listening || jam.playing);
      const sounds = [['','Band'],['moonlight','Moonlight'],['meta','Meta'],['ep','EP']];
      const sound = row('Keys for this jam',sounds.map(([v,name])=>{
        const b=button('voice-'+(v||'band'),name,()=>{
          if (busy() || jam.responseState()!==state) return;
          state.voice=v || undefined;
          render();
        },v===(state.voice||''));
        b.title = (v?'':'Band · ')+B.KEYS_VOICES[v || keys.voice];
        if (v==='ep') b.setAttribute('aria-label','EP · Electric piano');
        return b;
      }));
      sound.classList.add('ir-voice');
      const voiceLabel=label('Keys for this jam',B.KEYS_VOICES[voice] || voice);
      const play = button('play','Play band',()=>{
        if (state!==jam.responseState()) return close();
        if (!expanded) close();
        jam.primary();
        if (expanded) {
          state.updateTransport();
          visual(jam,state).wake(true);
        }
      },null,'ir-play');
      const here = !expanded && !draft && button('play-here','Play here',()=>{
        if (state!==jam.responseState() || busy()) return;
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
          draft ? 'Play preview' : expanded ? 'Play band' : 'Play in Jam';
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
          return button('preset-'+id,[title,l('small',null,detail)],()=>select(m,{space,variation,turn}),match(p));
        }));
      const tempo = draft?.tempo || jam.api.context.get().tempo;
      const meta = l('small',null,[B.STYLES[style]?.name,tempo && tempo+' bpm',meter].filter(Boolean).join('   ·   '));
      const cue = l('span',{class:'ir-cue'});
      const readout = l('span',{class:'ir-readout'});
      const axis = l('div',{class:'ir-changes','aria-hidden':'true'});
      const stage = l('div',{class:'ir-art','aria-hidden':'true'});
      const trace = plot('ir-full');
      const legend = l('div',{class:'ir-chart'});
      const expand = button('expand',l('span',{'aria-hidden':'true'}),()=>{
        expanded = !expanded;
        dialog.scrollTop = 0;
        render();
      },null,'ir-expand');
      expand.title = expanded ? 'Show controls' : 'Expand visualizer';
      expand.setAttribute('aria-label',expand.title);
      expand.setAttribute('aria-expanded',String(expanded));
      const screen = l('div',{class:'ir-screen'},
        l('header',null,l('div',null,l('h2',{id:'ir-title'},'Improvise'),meta),
          l('div',{class:'ir-clock'},cue,readout),expand),
        stage,axis,trace,legend);
      let chartKey;
      screen.plot = trace;
      screen.stage = stage;
      screen.update = (score,clock) => {
        const {live,bars,trade,labels,index,beat,beats,chord} = score;
        const heard = clock?.mark?.response;
        const partner = trade ? heard?.partnerLabel || pName : 'Band';
        const key = [partner,trade,bars,score.input].join('/');
        if (key!==chartKey) {
          chartKey = key;
          axis.replaceChildren(...labels.map(()=>l('span')));
          legend.toggleAttribute('data-trade',trade);
          legend.replaceChildren(...[partner,'Player'].map((part,i)=>
            l('span',{'data-part':part},
              l('b',null,part,trade ? l('small',null,(bars/2)+' bars') :
                i && !score.input ? l('small',null,'Input off') : null,l('em')),
              trade && Array.from({length:bars/2},()=>l('i',{'aria-hidden':'true'})))));
        }
        Array.from(axis.children).forEach((el,i)=>{
          const current = live && index===i;
          const symbol = current && chord || labels[i];
          setText(el,symbol || '·');
          el.toggleAttribute('data-now',current);
        });
        for (const el of legend.children) {
          const here = live && heard?.turn===el.dataset.part;
          const notes = el.dataset.part==='Player' ? score.player : score.band;
          setText(el.querySelector('em'),pitchName(notes.at(-1)));
          el.toggleAttribute('data-active',here);
          el.querySelectorAll('i').forEach((bar,i)=>bar.toggleAttribute('data-now',here && heard.barInTurn===i));
        }
        const left = beats-beat;
        const upcoming = trade && live && heard.barInTurn===bars/2-1;
        const other = heard?.turn==='Player' ? partner : 'Player';
        const count = upcoming ? other+' in '+left+' beat'+(left===1 ? '' : 's') : 'Beat '+(beat+1)+' of '+beats;
        setText(cue,live ? heard?.turn || chord || 'Playing' :
          clock?.inCountIn ? 'Count-in' : jam.bandStarting ? 'Loading' : 'Preview');
        setText(readout,live ? (heard?.turn ? chord+' · ' : '')+count :
          trade ? partner+' first' : score.input ? 'Listening' : 'Chart');
        screen.toggleAttribute('data-live',live);
        screen.toggleAttribute('data-player',live && heard?.turn==='Player');
        screen.setAttribute('aria-label',live ? cue.textContent+' · '+readout.textContent :
          'Preview · '+labels.filter(Boolean).join(', '));
      };
      state.screen = screen;
      state.notify = message => {
        state.updateTransport();
        setText(info,message || (mode && blocked) || '');
      };
      const modeRow = row('Mode',Object.entries(names).map(([m,name])=>button(m,name,()=>select(m),mode===m)));
      const left = l('div',{class:'ir-section'},
        l('div',{class:'ir-section-head'},l('h3',null,'Band response'),button('original','Original',()=>select(null),!mode,'ir-original')),
        bank, label('Mode',mode && (presets.find(match)?.[1] || 'Custom')),modeRow,
        mode==='trade' && l('div',{class:'ir-setting'},label('Turn length'),
          row('Turn length',[2,4].map(n=>button('turn-'+n,n+' bars',()=>select(mode,{turn:n}),opt.turn===n)))),
        state.canGuide && mode==='steady' && l('div',{class:'ir-setting'},label('Guide line'),row('Guide line',[true,false].map(on=>
          button('guide-'+(on?'on':'off'),on?'Piano':'Off',()=>{guide=on;select(mode);},guide===on)))),
        l('p',{class:'ir-explain'},notes[mode] || 'The band plays the original arrangement.'));
      const right = l('div',{class:'ir-section'},
        listenRow, voiceLabel,sound,
        mode && l('div',{class:'ir-setting'},field('space','Space',['Close','Balanced','Open'])),
        mode && l('div',{class:'ir-setting'},field('variation','Variation',['Low','Medium','High'])));
      dialog.toggleAttribute('data-expanded',expanded);
      dialog.replaceChildren(screen,
        ...(expanded ? [] : [l('div',{class:'ir-main'},left,right)]),
        l('footer',null,!expanded && mode && button('reset','Reset',()=>select(mode,settings()),null,'ir-link'),
          info,button('done','Done',close,null,'ir-done'),play,here || null));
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
