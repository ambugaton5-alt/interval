(()=>{const Ce={steady:"Steady",responsive:"Responsive",trade:"Trade"},Ye=[["reply","Short replies","Band fills the gaps","responsive",1,2,2],["twos","Trade twos","2 bars each","trade",2,1,2],["fours","Trade fours","4 bars each","trade",1,2,4],["space","Room to play","Open backing","steady",2,0,2]],Je="interval.response.v1",ve=e=>({space:[0,1,2].includes(e?.space)?e.space:1,variation:[0,1,2].includes(e?.variation)?e.variation:1,turn:e?.turn===4?4:2}),be={keys:"Select piano or electric piano and enable Keys in Write › Band.",allOff:"Enable Keys, Synth, or Guitar in Write › Band.",meter:"Choose a straight 4/4 groove or Jazz Swing for band response.",figure:"The written break takes priority on this pass."};let Ie=null,Qe=!1,Fe=[],we="";const Te=[["low","Low",.65],["med","Med",1],["high","High",1.55]];let ze="med";const xt=()=>{if(window.IntervalListen){try{window.IntervalBandV2?.attachListen?.()}catch{}return Promise.resolve(window.IntervalListen)}return Ie||(Ie=new Promise((e,t)=>{const n=document.createElement("script");n.src=new URL("listen-worklet.js",document.baseURI).href,n.onload=()=>{try{window.IntervalBandV2?.attachListen?.()}catch{}e(window.IntervalListen)},n.onerror=i=>{Ie=null,t(i)},document.head.appendChild(n)})),Ie},bt=()=>{if(!/^#\/jam(?:$|[/?])/.test(location.hash))try{window.IntervalListen?.stop?.()}catch{}},Oe=(e,t,n)=>{if(n?.partnerLabel)return n.partnerLabel;const i=e.pending?.song,s=String(i?.style||t?.prefs?.style||"pop").toLowerCase(),o=/metal|heavy|thrash|djent|thall|nwobhm|death|prog|punk|hardcore|stoner|doom/.test(s),a=i?.band||t?.prefs?.players||{},r=a.keys,l=a.gtr,u=a.synth;return o&&l?.on!==!1&&l?.voice!=="uke"&&l?.voice!=="baritone"?"Guitar":r?.on!==!1&&r?.voice!=="strings"?"Keys":u?.on?"Synth":l?.on!==!1&&l?.voice!=="uke"&&l?.voice!=="baritone"?"Guitar":"Keys"},Ze=()=>{const e=window.IntervalListen,t=e?.getDiagnostics?e.getDiagnostics():null;if(!t||!t.active)return t&&t.status==="denied"?"Input blocked — allow access in your browser, or play chart-led":t&&t.status==="unsupported"?"Input unavailable in this browser — chart-led":t&&t.status==="disconnected"?"No MIDI device detected — connect one and tap MIDI":t&&t.status==="starting"?"Opening input…":"Following the chart";const n=t.mode==="midi"?"MIDI":"Mic",i=window.IntervalBandV2?.status?.()?.liveAdapt,s=i?.dynamicLevel==="soft"?" · Soft":i?.dynamicLevel==="push"?" · Push":"",o=t.mode==="mic"&&t.rms>.72?" · Clipping — lower gain":"",a=i?.partnerIntent&&i.partnerIntent!=="listen"?" · "+i.partnerIntent[0].toUpperCase()+i.partnerIntent.slice(1):"";return t.lastNoteName?`Listening (${n}) · Heard ${t.lastNoteName}${s}${o}${a}`:t.onsetsHeard>0?`Listening (${n}) · Rhythm / chords${s}${o}${a}`:`Listening (${n}) · Play to cue the band${o}`},et=()=>{const e=window.IntervalListen,t=e?.getDiagnostics?e.getDiagnostics():null;if(!t||!t.active)return"Input off";const n=t.mode==="midi"?"MIDI":"Mic";return t.lastNoteName?`${n} · Heard ${t.lastNoteName}`:t.onsetsHeard>0?`${n} · Rhythm / chords`:`${n} · Play to cue`},wt=`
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
    .iv .iv-jam.ivj2 .ivj-centre:has(.ir-ending) .ivj-pair {--print:clamp(80px,calc(13*var(--iv-vh,1svh)),118px)}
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
        & .ivj-grip .fw-chart-svg {max-height:clamp(88px,calc(15*var(--iv-vh,1svh)),147px);max-width:144px}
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
    &:is([data-live],[data-review]) i {
      display:block;position:absolute;left:var(--head,0);top:0;bottom:0;width:1px;
      background:var(--iv-ink);box-shadow:1px 0 color-mix(in srgb,var(--iv-paper) 72%,transparent);
      &::after {content:'';position:absolute;top:0;left:-4px;width:9px;height:7px;
        clip-path:polygon(0 0,100% 0,50% 100%);background:var(--iv-ink)}
    }
  }
  .iv dialog.iv-response {
    --side:clamp(14px,calc(3*var(--iv-vw,1vw)),26px);
    box-sizing:border-box;position:fixed;inset:0;margin:auto;padding:0;
    width:min(914px,calc(calc(100*var(--iv-vw,1vw)) - 24px));max-width:96%;max-height:calc(100 * var(--iv-vh,1dvh) - 24px);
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
    & .ir-expand svg {display:block}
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
      & b {color:var(--metal)}
      & span {color:var(--sky);font:inherit}
      & span:not(:empty)::before {content:'·';color:var(--iv-ink-2)}
    }
    & .ir-pips {display:flex;gap:4px}
    & .ir-pips i {
      height:5px;background:var(--iv-rule);border-radius:3px;flex:1;overflow:hidden;
    }
    & .ir-pips i[data-past] {background:var(--iv-line)}
    & .ir-pips i[data-current] {background:var(--iv-ink)}
    & .ir-staff {position:relative}
    & .ir-water {position:absolute;inset:0}
    & .ir-tone {
      display:none;position:absolute;left:0;top:50%;transform:translateY(-50%);
      pointer-events:none;text-align:center;min-width:2.5em;font-variant-numeric:tabular-nums;
      font-weight:620;color:var(--metal);line-height:1.2;
    }
    & .ir-tone:last-child {right:0;left:auto;color:var(--sky)}
    & .ir-tone strong {display:block;font-size:clamp(23px,calc(2.6*var(--iv-vw,1vw)),37px);letter-spacing:-.035em;font-weight:630}
    & .ir-tone:not([data-on]) strong {color:var(--iv-ink-2);opacity:.42}
    & .ir-tone span {font-size:var(--iv-t-s)}
    & .ir-screen[data-match] .ir-tone {display:block}
    & .ir-screen[data-match] .ir-water {inset-inline:5%}
    & .ir-scrub {
      position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:ew-resize;
      appearance:none;margin:0;padding:0;touch-action:pan-y;z-index:2
    }
    & .ir-scrub::-webkit-slider-thumb {appearance:none;width:1px;height:100%}
    & .ir-scrub:focus-visible {outline:none}
    & .ir-full:has(.ir-scrub:focus-visible) {outline:2px solid var(--iv-focus)}
    & .ir-scrub[hidden], & .ir-pulse[hidden] {display:none}
    & .ir-screen[data-review] .ir-pips i[data-current] {background:var(--sky)}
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
      & .ir-chart b, & .ir-changes span {font-size:clamp(17px,calc(1.55*var(--iv-vw,1vw)),20px)}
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
      & .ir-screen[data-match] .ir-water {inset-inline:8%}
      & .ir-tone strong {font-size:19px}
      & .ir-tone span {font-size:12px}
      & .ir-tone {min-width:0}
      & .ir-screen[data-aligned], &[data-expanded] .ir-screen[data-aligned] {
        --caption:28px;--row:clamp(62px,calc(10*var(--iv-vh,1vh)),84px);--bar-top:20px;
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
      &[data-expanded] .ir-screen[data-aligned] .ir-art {height:clamp(70px,calc(100*var(--iv-vh,1dvh)) - 213px - 2 * var(--row),calc(98*var(--iv-vw,1vw)))}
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
    &[data-expanded] {width:min(1180px,calc(calc(100*var(--iv-vw,1vw)) - 24px))}
    &[data-expanded] .ir-art {height:clamp(124px,100 * var(--iv-vh,1dvh) - 405px,570px)}
    &[data-expanded] .ir-full {height:clamp(40px,9 * var(--iv-vh,1dvh),84px)}
    &[data-expanded] .ir-changes span {font-size:clamp(19px,calc(3*var(--iv-vw,1vw)),32px)}
    &[data-expanded] .ir-screen {padding-block:var(--side)}
    &[data-expanded] .ir-cue {font-size:clamp(19px,calc(2.5*var(--iv-vw,1vw)),30px)}
    &[data-expanded] .ir-chart b {font-size:var(--iv-t-m)}
    &[data-expanded] .ir-chart span {row-gap:10px}
    @media (min-width:791px) {
      &[open]:not([data-expanded]) {
        width:min(1096px,calc(calc(100*var(--iv-vw,1vw)) - 22px));display:grid;
        grid-template-columns:minmax(0,1fr) clamp(357px,calc(39*var(--iv-vw,1vw)),435px);
        grid-template-rows:minmax(0,1fr) auto;
        & .ir-screen {
          border-right:1px solid var(--iv-line);border-bottom:0;display:grid;
          grid-template-rows:auto minmax(0,1fr) auto;padding-block:22px;
        }
        & .ir-art {height:auto;min-height:0}
        & .ir-changes {margin-top:2px}
        & .ir-screen:not([data-aligned]) .ir-full {height:58px}
        & .ir-main {min-height:0;overflow:auto;display:block;scroll-padding:5px;padding-block:10px 18px}
        & .ir-section {padding-inline:clamp(14px,calc(1.6*var(--iv-vw,1vw)),24px)}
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
      &, &[data-expanded] {width:min(476px,calc(calc(100*var(--iv-vw,1vw)) - 16px));max-height:calc(calc(100*var(--iv-vh,1dvh)) - 16px);--side:clamp(12px,calc(4*var(--iv-vw,1vw)),22px)}
      & .ir-screen {padding-block:14px}
      & .ir-full {height:36px}
      &[data-expanded] .ir-art {height:clamp(111px,calc(100*var(--iv-vh,1dvh)) - 313px,calc(102*var(--iv-vw,1vw)))}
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
      --breath:clamp(5px,calc(1*var(--iv-vh,1vh)),12px);
      --monitor:clamp(166px,calc(calc(100*var(--iv-vh,1dvh)) - 590px),clamp(244px,calc(16*var(--iv-vw,1vw)),312px));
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
        display:flex;width:var(--chart);overflow-x:auto;gap:7px;scrollbar-width:thin;
        & .iv-jam-bar {flex:0 0 max(105px,calc(25% - 6px))}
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
          & .ir-fluid {grid-area:1/1/2/3;top:0}
          & .ir-fluid canvas {left:-5%;top:-6%;width:110%;height:112%}
          & .ir-parts {
            display:grid;grid-area:2/1/3/3;grid-template-columns:1fr 1fr;
            font-size:14px;font-weight:610;line-height:1.2;color:var(--metal);
            & > span {display:flex;gap:7px;align-items:center;padding-left:5px}
            & > span::before {content:'';width:7px;height:7px;background:currentColor;border-radius:50%}
            & > span+span {color:var(--sky)}
            & > span+span::before {border-radius:1px;transform:rotate(45deg)}
            & b {font-size:clamp(16px,calc(1.36*var(--iv-vw,1vw)),21px);font-weight:620;font-variant-numeric:tabular-nums}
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
        --monitor:clamp(166px,calc(calc(100*var(--iv-vh,1dvh)) - 568px),215px);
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
      @media (max-height:750px) {
        --breath:4px;
        & .iv-jam-rail.ivj-gripped .iv-jam-sym {padding-right:0}
        & .iv-jam-rail.ivj-gripped .iv-jam-bar-n {top:2px}
        & .iv-jam-neck .fw-neckmap {margin-top:2px}
        & .iv-jg-read {font-size:13px}
      }
      @media (max-width:1100px) and (max-height:755px), (max-height:685px) {
        --monitor:135px;
        & .iv-jg-read {grid-area:7/1/8/-1;width:100%}
        & .iv-jg-detail {grid-area:8/1/9/-1}
        & .iv-jam-rail {align-self:center;grid-row:var(--bars)/var(--neck)}
        & .iv-jam-rail .ivj-grip .fw-chart-svg {max-height:50px}
      }
    }
  }
  .iv .ir-plot i.ir-parallel {display:none}
  .iv [data-aligned] .ir-plot:is([data-live],[data-review]) {
    & i {left:calc(var(--phase) / 2);display:block}
    & i.ir-parallel {left:calc(50% + var(--phase) / 2)}
    & i:first-of-type, & i:first-of-type::after {background:var(--metal)}
    & i.ir-parallel, & i.ir-parallel::after {background:var(--sky)}
  }
  .iv .ir-pocket {display:none}
  `;function yt(e,t,n,i){const s=n?.mark?.response?.turn&&window.IntervalBand.soundingMarks();if(!t||!s&&!t.hasAttribute("data-trade"))return;const o=new Set;if(s)if(!i&&e.vamp())n.mark.response.turn==="Player"&&o.add(e.pos.chord);else if(!i&&e.songMode()){const a=new Set;for(const r of s)r.si===n.mark.si&&r.response?.turn==="Player"&&a.add(r.bi*2+r.seg);e.cells().forEach(({bar:r,half:l},u)=>{a.has(r*2+l)&&o.add(u)})}else{const a=i?0:e.bandFirst||0;s.forEach((r,l)=>{r.response?.turn==="Player"&&o.add(i?r.bi:(a+l)%t.children.length)})}t.toggleAttribute("data-trade",!!s),Array.from(t.children).forEach((a,r)=>{const l=o.has(r);a.toggleAttribute("data-answer",l),a.toggleAttribute("data-start",l&&!o.has(r-1)),a.toggleAttribute("data-end",l&&!o.has(r+1));const u=i?a:a.querySelector("button");l?u?.setAttribute("aria-description","Player"):u?.getAttribute("aria-description")==="Player"&&u.removeAttribute("aria-description")})}function kt(e,t){const n=t?.mark?.response,i=e.choice,s=t&&!t.counting&&((i?.revision||0)!==(n?.revision||0)||i?.mode!==n?.mode),o=n?.turn,a=n?.next&&t.beat===t.beats-1,r=a?n.next+" next":o,l=i?.guide&&(n?.guide??e.canGuide),u=r||(s?"Queued":n?.reason?"Original":l?"Guide":Ce[i?.mode]||"Improvise"),d=e.button,x=s?e.looping()?"Queued for the next pass.":"Queued for the next Play.":"",f=x||be[n?.reason]||(i?.guide&&!l?"The piano guide follows the four practice chords.":"")||(o?o+" · "+n.span+" bars"+(a?" · "+r:""):"");(d.dataset.label!==u||e.message!==f)&&(d.dataset.label=u,d.querySelector(".iv-btn-t").textContent=u,d.setAttribute("aria-label","Band response · "+u+(x&&o?" · "+x:"")),d.toggleAttribute("data-turn",!!o),d.toggleAttribute("data-queued",!!s),d.title=x||be[n?.reason]||"Band response"),d.toggleAttribute("data-active",!!(i?.mode&&!n?.reason)),d.toggleAttribute("data-listening",!!window.IntervalListen?.getDiagnostics?.().active);const v=!s&&n?.mode==="trade"?n.barInTurn:null;(e.message!==f||e.turn!==o||e.current!==v)&&(e.current=v,e.turn=o,e.message=f,e.notify?.(f))}const ye=(e,t)=>e.pending?.response===t;function qe(e,t){const n=ye(e,t)?e.pending.listening&&window.IntervalBand.previewing==="handoff":e.bandOn();t.paint(n&&window.IntervalBand.position())}function J(e,t,...n){const i=document.createElement(e);if(t)for(const[s,o]of Object.entries(t))o==null||o===!1||(s==="class"?i.className=o:s.startsWith("on")&&typeof o=="function"?i.addEventListener(s.slice(2),o):i.setAttribute(s,o===!0?"":String(o)));for(const s of n.flat())s==null||s===!1||i.append(s instanceof Node?s:document.createTextNode(String(s)));return i}const W=(e,t)=>{e.textContent!==t&&(e.textContent=t)},de=e=>Math.max(0,Math.min(1,e)),tt=e=>e*e*(3-2*e),it=e=>e==null?.52:.51-.36*Math.tanh((e-62)/14),Le=e=>{if(!e)return"";if(e.midi==null)return"Attack";const t=Math.round(e.midi);return["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"][t%12]+(Math.floor(t/12)-1)};function _e(e){return J("span",{class:"ir-plot "+e,"aria-hidden":"true"},J("canvas"),J("i"),e!=="ir-pocket"&&J("i",{class:"ir-parallel"}))}function At(e,t,n){const{band:i,player:s,beats:o,bars:a,trade:r,live:l}=e,u=r?n?+(t>=a/2):tt(de((t-a/2)*o+.6))-tt(de((t-a)*o+.6)):0;if(!l||n)return[0,0,u,0,0];let d=0,x=0,f=0,v=0;for(const S of[i,s])for(let I=S.length-1;I>=0;I--){const A=S[I],b=Math.max(0,(t-A.x*a)*o);if(b>3)break;const w=(.24+.76*A.v)*(1-Math.exp(-b*24)),c=w*Math.exp(-b*2.88);if(S===s&&(v+=c),f+=c,A.midi!=null){const g=w*Math.exp(-b*1.55);d+=g*Math.tanh((A.midi-62)/13),x+=g}}const L=t*o;return[d/(.16+x),Math.tanh(f*1.6),u,Math.tanh(v*2),L]}const St=`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1 ? 2. : 0.,gl_VertexID==2 ? 2. : 0.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`,Et=`#version 300 es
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
  `,Mt={seed:`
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
      bool wide=grid.x>4.*grid.y;
      vec2 p=(pos-.5)*vec2(wide ? 5.35 : 2.7,1.);
      vec2 orig=p;
      float t=.54;
      p.y+=.13*cos(4.*p.x+t)+.08*sin(2.4*p.x+t*.58);
      p.x+=.09*sin(4.*p.y+.4*t);
      for (int i=0;i<12;i++){
        if (!wide && i>=6) break;
        float k=float(i);
        vec2 core=vec2((wide ? 2.18 : 1.02)-.39*k,.154*sin(1.9*k+t*.7));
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
      if (wide) {
        // Shallow connected lobes across the long stage. Seed directly in
        // simulation units so ripples and beads have the same local scale.
        q=(uv-.5)*vec2(5.,1.);
        q.y+=.071*sin(q.x*3.6+.2)+.037*sin(6.*q.x-.2);
        q.x+=.044*cos(10.*q.y+1.8*q.x);
        s=3.;
        for(int i=0;i<7;i++){
          float k=float(i)-3.;
          vec2 d=q-vec2(k*.601,.057*sin(4.1*k+.6));
          float size=.254-.078*cos(2.64*k+.45)-.095*smoothstep(1.,3.,abs(k));
          float edge=length(d*vec2(.78,1.))-size;
          s=min(s,edge)-pow(max(0.,.365-abs(s-edge)),2.)/1.46;
        }
      }
      s+=.052*(noise(orig*3.+2.)-.5)+.019*(noise(orig*6.+9.)-.5);
      float alpha=1.-smoothstep(-.19,.064,s);
      // Small separate beads travel in the same field as the pool.
      vec2 cells=(uv-.5)*vec2(wide ? 45. : 18.,9.);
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
    }`,curl:`
    void main(){
      float w=textureOffset(A,uv,ivec2(1,0)).y-textureOffset(A,uv,ivec2(-1,0)).y
        -textureOffset(A,uv,ivec2(0,1)).x+textureOffset(A,uv,ivec2(0,-1)).x;
      frag=vec4(.5*w,0.,0.,1.);
    }`,move:`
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
    }`,divergence:`
    void main(){
      vec2 v=texture(A,uv).xy;
      float l=gl_FragCoord.x<1. ? 0. : textureOffset(A,uv,ivec2(-1,0)).x;
      float b=gl_FragCoord.y<1. ? 0. : textureOffset(A,uv,ivec2(0,-1)).y;
      frag=vec4(v.x-l+v.y-b,0.,0.,1.);
    }`,jacobi:`
    void main(){
      float sum=textureOffset(A,uv,ivec2(-1,0)).x+textureOffset(A,uv,ivec2(1,0)).x+
        textureOffset(A,uv,ivec2(0,-1)).x+textureOffset(A,uv,ivec2(0,1)).x;
      frag=vec4(.25*(sum-texture(B,uv).x),0.,0.,1.);
    }`,project:`
    void main(){
      vec2 grad=vec2(textureOffset(B,uv,ivec2(1,0)).r,textureOffset(B,uv,ivec2(0,1)).r)
        -texture(B,uv).r;
      frag=vec4(texture(A,uv).xy-grad,0.,1.);
    }`,carry:`
    void main(){
      vec2 path=texture(B,uv).xy*dt/grid;
      frag=texture(A,uv-texture(B,uv-path*.5).xy*dt/grid);
    }`,pigment:`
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
    }`,ripple:`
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
    }`,surface:`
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
    }`,liquid:`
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
    }`,display:`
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
    }`};function Ct(e,t,n){const i=e.getContext("webgl2",{antialias:!1,alpha:!0,depth:!1,powerPreference:"high-performance",premultipliedAlpha:!1});if(!i?.getExtension("EXT_color_buffer_float"))return null;const s=[],o=[],a=[],r=()=>{i.useProgram(null),s.forEach(T=>i.deleteProgram(T)),o.forEach(T=>i.deleteFramebuffer(T)),a.forEach(T=>i.deleteTexture(T))};function l(T){const m=i.createProgram();s.push(m);for(const[k,z]of[[i.VERTEX_SHADER,St],[i.FRAGMENT_SHADER,Et+T]]){const R=i.createShader(k);i.shaderSource(R,z),i.compileShader(R),i.attachShader(m,R),i.deleteShader(R)}return i.linkProgram(m),m}function u(T,m,k){const z=i.createTexture(),R=i.createFramebuffer();a.push(z),o.push(R),i.bindTexture(i.TEXTURE_2D,z),i.texStorage2D(i.TEXTURE_2D,1,k,T,m);const q=k===i.R16F?i.NEAREST:i.LINEAR;if(i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,q),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,q),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.bindFramebuffer(i.FRAMEBUFFER,R),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,z,0),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw Error("Fluid texture unavailable");return{tex:z,fb:R,w:T,h:m}}const d={},x=t?96:n?128:192,f=n?x*5:x*2,v=()=>u(f,x,i.RG16F),L=()=>u(f,x,i.R16F),S=()=>u(f*4,x*4,i.RGBA16F);let I,A,b,w,c,g,E,j,V,U,O,M;try{const T=Object.entries(Mt).filter(([m])=>t?!["surface","ripple","liquid"].includes(m):m!=="display").map(([m,k])=>[m,l(k)]);for(const[m,k]of T){if(!i.getProgramParameter(k,i.LINK_STATUS))throw Error(m+" "+i.getProgramInfoLog(k));const z=R=>i.getUniformLocation(k,R);i.useProgram(k),["A","B","C","D"].forEach((R,q)=>i.uniform1i(z(R),q)),i.uniform2f(z("grid"),f,x),d[m]={prog:k,dt:z("dt"),count:z("count"),notes:z("notes[0]"),grid:z("grid"),night:z("night")}}I=v(),A=v(),b=L(),w=L(),c=L(),g=S(),E=S(),j=S(),V=S(),t||(U=v(),O=v(),M=u(f*2,x*2,i.RGBA16F))}catch(T){return console.warn("Improvise",T.message),r(),null}let B,C,P,h=!1;function y(T,m,...k){i.useProgram(T.prog),i.bindFramebuffer(i.FRAMEBUFFER,m?.fb||null),i.viewport(0,0,m?.w||e.width,m?.h||e.height);for(let z=0;z<k.length;z++)i.activeTexture(i.TEXTURE0+z),i.bindTexture(i.TEXTURE_2D,k[z].tex);m||i.uniform2f(T.grid,e.width,e.height),T.night&&i.uniform1f(T.night,+P),T.dt&&i.uniform1f(T.dt,B),T.count&&(i.uniform1i(T.count,C.length/4),C.length&&i.uniform4fv(T.notes,C)),i.drawArrays(i.TRIANGLES,0,3)}return{wide:n,draw(T,m,k,z,R){if(m!==P||!T&&h&&!R){P=m,y(d.seed,g);for(const $ of t?[I,b]:[I,b,U])i.bindFramebuffer(i.FRAMEBUFFER,$.fb),i.clear(i.COLOR_BUFFER_BIT);h=!1}if(T&&(k||z.length)){B=k,C=z,y(d.curl,c,I),y(d.move,A,I,c),y(d.divergence,c,A);for(let X=0;X<(t?12:24);X++)y(d.jacobi,w,b,c),[b,w]=[w,b];y(d.project,I,A,b);const $=h?E:g;if(y(d.carry,V,$,I),y(d.pigment,j,$,I,V,g),[E,j]=[j,E],!t){const X=Math.max(1,Math.ceil(k*x*.265/.58));B=k/X;for(let G=0;G<X;G++)y(d.ripple,O,U),[U,O]=[O,U],C=[]}h=!0}const q=h?E:g;t?y(d.display,null,q):(y(d.surface,M,q,U),y(d.liquid,null,q,M))},dispose:r}}function It(e,t,n){const i=[];for(const s of[e.band,e.player]){const o=s===e.band?1:-1;for(let a=s.length-1;a>=0;a--){const r=s[a];if(n.has(r)||(t-r.x*e.bars)*e.beats>.7)break;n.add(r);const l=s[a-1],u=r.midi==null||l?.midi==null?0:Math.tanh((r.midi-l.midi)/6),d=r.x*(e.trade?2:1)%1,x=(o>0?.075:.515)+.41*d,f=1-it(r.midi);i.length<48&&i.push(x,f,o*(.23+.77*r.v),u)}}return i}function De(e,t){const n=Math.round(e.clientWidth*t),i=Math.round(e.clientHeight*t);e.width!==n&&(e.width=n),e.height!==i&&(e.height=i)}function Tt(e){const t=document.createElement("canvas"),n=document.createElement("canvas");let i,s=!1,o=0,a=new WeakSet;const r=u=>{u.preventDefault(),s=!0,e(!0)},l=()=>{s=!1,i=void 0,a=new WeakSet,e(!0)};return t.addEventListener("webglcontextlost",r),t.addEventListener("webglcontextrestored",l),{draw(u,d,x,f,v){const L=u.clientWidth,S=u.clientHeight;if(!L||!S)return;const I=u.classList.contains("ir-fluid");i&&!s&&i.wide!==I&&(i.dispose(),i=void 0,o=0),i===void 0&&(i=Ct(t,window.innerWidth<760,I));const A=i&&!s?t:n;A.parentNode!==u&&u.replaceChildren(A);const b=Math.min(u.classList.contains("ir-fluid")?3:Math.min(2,Math.max(1.5,window.devicePixelRatio||1)),Math.sqrt(18e5/(L*S)));De(A,b);const w=performance.now(),c=o&&!f?Math.min(.046,(w-o)*.001):0;if(o=d.live&&!f?w:0,A===t){const g=d.live&&!f?It(d,x,a):[];i.draw(d.live&&!f,d.dark,c,g,d.review)}else v&&zt(A,At(d,x,f),d.dark)},dispose(){t.removeEventListener("webglcontextlost",r),t.removeEventListener("webglcontextrestored",l),i?.dispose()}}}function zt(e,[t,n,i,s,o],a){const r=e.getContext("2d");if(!r)return;const{width:l,height:u}=e;r.clearRect(0,0,l,u);const d=.54+.94*Math.sin(o*Math.PI/16),x=.61-i*.26-s*.12,f=["#941f0b","#d83912","#f78d0b","#f3be73","#fff1c3"],v=["#091739","#0c3d66","#256998","#4a9bb6","#bbe4e2"];for(let L=0;L<120;L++){const S=L/119-.5,I=Math.round(4*(.5+.33*Math.sin(16*S+d)+.16*Math.cos(61*S))),A=r.createLinearGradient(0,0,l,0);A.addColorStop(0,"transparent"),A.addColorStop(.14,f[I]),A.addColorStop(x-.07,f[I]),A.addColorStop(x+.07,v[I]),A.addColorStop(.84,v[I]),A.addColorStop(1,"transparent"),r.beginPath();for(let b=0;b<=144;b++){const w=b/144,c=.5-t*.096+Math.sin(10*w+d+S*2)*.14+Math.sin(21*w+d*.5+S*1.1)*.084;r.lineTo(l*(w+Math.sin(c*5+S*3)*.071),u*(c+S*(.36+.13*n+.087*Math.sin(17*w))))}r.lineWidth=u*.014,r.globalAlpha=de(1-4*S*S)*(a?.64:.5),r.strokeStyle=A,r.stroke()}r.globalAlpha=1}function Lt(e,t,n,i){const s=e.clientWidth,o=e.clientHeight;if(!s||!o)return;const a=e.getContext("2d");if(!a)return;De(e,Math.min(3,Math.max(2,window.devicePixelRatio||1))),a.setTransform(e.width/s,0,0,e.height/o,0,0),a.clearRect(0,0,s,o);const{bars:r,beats:l,band:u,player:d,trade:x}=t,f=getComputedStyle(e),v=f.getPropertyValue("--press-ochre").trim()||(i?"#e8b465":"#885618"),L=f.getPropertyValue("--press-blue").trim()||(i?"#90b9fc":"#264e94"),S=f.color;for(let b=0;b<r*l;b++){const w=Math.floor(s*b/(r*l)),c=b%l===0;!c&&s<r*l*7||(a.fillStyle=S,a.globalAlpha=c?.24:.14,a.fillRect(w,c?0:o*.28,1,c?o:o*.44),a.globalAlpha=.52,a.fillRect(w,o-(c?6:3),1,c?6:3))}!n&&x&&(a.globalAlpha=.48,a.fillStyle=v,a.fillRect(0,o-2,s*.5-2,2),a.fillStyle=L,a.fillRect(s*.5+2,o-2,s*.5-2,2)),a.globalAlpha=1,a.font="550 12px "+f.fontFamily,a.textBaseline="middle";let I=-1;const A=[...u,...d].sort((b,w)=>b.x-w.x);for(let b=0;b<A.length;b++){const w=A[b],c=w.t==null,g=(n?2.7:1.3)+w.v*(n?2.3:1),E=Math.max(g,Math.min(s-g,w.x*s)),j=it(w.midi)*o;if(a.beginPath(),w.midi==null?a.rect(E-1,j-g*1.4,2,2.8*g):c?(a.moveTo(E,j-g*1.25),a.lineTo(E+g*1.25,j),a.lineTo(E,j+g*1.25),a.lineTo(E-g*1.25,j)):a.arc(E,j,g,0,2*Math.PI),a.fillStyle=c?L:v,a.fill(),n&&w.midi!=null&&s>560&&E>I){const V=Le(w),U=E+g+4+a.measureText(V).width;U+8<(A[b+1]?.x??1)*s&&(a.fillText(V,E+g+4,j),I=U)}}}function Ne(e,t,n,i){const s=e.held?n:e.end??e.x+.2/(i.beats*i.bars);return e.x<=t&&t<=Math.min(n,s)}function rt(e,t,n,i,s=!1){const o=e.clientWidth,a=e.clientHeight;if(!o||!a)return;const r=e.getContext("2d");if(!r)return;De(e,Math.min(3,Math.max(2,window.devicePixelRatio||1))),r.setTransform(e.width/o,0,0,e.height/a,0,0),r.clearRect(0,0,o,a);const l=getComputedStyle(e),u=O=>l.getPropertyValue(O).trim(),d=u("--press-ochre")||"#ae6c22",x=u("--press-blue")||"#3866a2",f=a,v=o/2,L=s?f<56?3:17:parseFloat(u("--bar-top"))||20,S=t.trade?2:1,I=t.bars/S,A=I*t.beats,b=v/A,w=f>=86&&b>41,c=w?15:8,g=Math.max(4,f-L-c*2),E=O=>O==null?.5:.5-.5*Math.tanh((O-64)/8.5);r.font="500 12px "+l.fontFamily,r.textBaseline="middle";const j=(O,M,B,C,P,h)=>{r.globalAlpha=h,r.fillStyle=P,r.fillRect(O,M,B,C)};for(let O=0;O<2;O++){const M=O*v;if(s)for(let B=0;B<I;B++){const C=t.trade?B+O*I:B,P=M+B*b*t.beats;j(P,0,1,f,l.color,.24),!(L<16||b*t.beats<30)&&(r.globalAlpha=t.live&&C===t.index?1:.73,r.fillText(t.labels[C]||"·",P+5,9,b*t.beats-9))}if(t.live||t.review){const B=Math.min(A-1,Math.floor(i*A));j(M+B*b,0,b,f,O?x:d,.083)}for(let B=1;B<A;B++){if(B%t.beats===0)continue;const C=Math.round(M+B*b);j(C,L,1,f-L,l.color,.1),j(C,f-5,1,5,l.color,.35),b>=60&&L>20&&(r.globalAlpha=.58,r.fillText(String(1+B%t.beats),C+6,L/2))}if(g>=28){const B=L+c+g*E(60);j(M,Math.floor(B),v,1,l.color,.068)}}r.font="580 "+(w?14:12)+"px "+l.fontFamily;const V=[];for(const O of[t.band,t.player])for(const M of O){const B=O===t.player,C=+(t.trade&&M.x>=.5),P=B?v:0;if(t.trade&&B&&n>=.5&&!C)continue;const h=P+v*(M.x*S-C),y=L+c+g*E(M.midi),T=M.held?n:M.end??M.x,m=Math.max(h,P+v*Math.min(1,Math.min(n,T)*S-C)),k=B?x:d,z=(w?4.2:2.7)+M.v*(w?2.3:1.75),R=(t.live||t.review)&&Ne(M,(i+C)/S,n,t);if(V.push({x:h,y,end:m,r:z,ink:k,human:B,active:R,p:M,origin:P}),m-h<2||M.midi==null)continue;const q=w?10:7;r.fillStyle=k,r.globalAlpha=R?.68:.32,r.beginPath(),r.roundRect(h,y-q/2,m-h,q,Math.min(q/2,(m-h)/2)),r.fill(),j(h,y-1,m-h,2,k,.74)}const U=[];for(const{x:O,y:M,r:B,ink:C,human:P,active:h,p:y,origin:T}of V){const m=Math.max(T+B+1,Math.min(T+v-B-1,O));if(h&&(r.globalAlpha=.18,r.fillStyle=C,r.beginPath(),r.arc(m,M,B+5,0,2*Math.PI),r.fill()),r.globalAlpha=1,r.beginPath(),y.midi==null?r.rect(m-1.4,M-6,2.8,12):P?(r.moveTo(m,M-B*1.24),r.lineTo(m+B*1.24,M),r.lineTo(m,M+B*1.24),r.lineTo(m-B*1.24,M),r.closePath()):r.arc(m,M,B,0,2*Math.PI),r.fillStyle=C,r.fill(),y.midi==null||f<55)continue;const k=Le(y),z=r.measureText(k).width,R=Math.max(T+1,Math.min(T+v-z-1,m-z/2)),q=R+z,$=w?[M-16,M+16]:[M-14,M+14];for(const X of $)if(!(X<L+5||X>f-6)&&!(V.some(G=>G.p!==y&&Math.max(G.x+G.r,G.end)>R-2&&G.x-G.r<q+2&&Math.abs(X-G.y)<14)||U.some(G=>G.right>R-2&&G.left<q+2&&Math.abs(G.y-X)<14))){U.push({left:R,right:q,y:X,name:k,ink:C});break}}for(const{left:O,y:M,name:B,ink:C}of U)r.lineWidth=3,r.strokeStyle=u("--iv-raised")||u("--iv-paper"),r.strokeText(B,O,M),r.fillStyle=C,r.fillText(B,O,M)}function nt(e,t,n){if(!e.trade)return[e.band,e.player].map(s=>s.findLast(o=>Ne(o,n,t,e)));const i=(s,o)=>s.findLast(a=>a.x>=o&&a.x<o+.5&&Ne(a,o+n/2,t,e));return[i(e.band,0),i(e.player,t>=.5?.5:0)]}function at(e,t,n){const i=J("input",{type:"range",min:0,max:1e4,step:1,value:0,class:"ir-scrub","aria-label":"Compare phrases",hidden:!0});n.plot.append(i),n.scrub=i;let s;const o=a=>{s?.id===a.pointerId&&(i.value=String(Math.round(1e4*de((a.clientX-s.left)/s.width))),pe(e,t).wake(!0))};return i.addEventListener("pointerdown",a=>{if(a.button!==0||!a.isPrimary)return;a.preventDefault();const r=i.getBoundingClientRect(),l=r.width/2;s={id:a.pointerId,width:l,left:r.left+(a.clientX>=r.left+l?l:0)},i.focus({preventScroll:!0}),i.setPointerCapture(a.pointerId),o(a)}),i.addEventListener("pointermove",o),i.addEventListener("touchstart",a=>a.preventDefault(),{passive:!1}),i.addEventListener("lostpointercapture",()=>{s=null}),i.addEventListener("input",()=>pe(e,t).wake(!0)),i.addEventListener("keydown",a=>{if(!["ArrowLeft","ArrowRight"].includes(a.key)||!n.reply)return;a.preventDefault();const{band:r,player:l}=n.reply.score,u=[...r,...l.filter(d=>d.x>=.5)].map(d=>Math.ceil(d.x*2%1*1e4)).sort((d,x)=>d-x);i.value=String(a.key==="ArrowLeft"?u.findLast(d=>d<+i.value)??0:u.find(d=>d>+i.value)??1e4),pe(e,t).wake(!0)}),i}function ot(e,t,n){const{beats:i,beat:s,bars:o,trade:a}=e;if(!a)return"Beat "+(s+1)+" of "+i;if(t.barInTurn!==o/2-1)return"Bar "+(t.barInTurn+1)+" · Beat "+(s+1);const r=i-s;return(t.turn==="Player"?n:"Player")+" in "+r+" beat"+(r===1?"":"s")}function st(e,t){const n=t*e.bars/2,i=Math.floor(n),s=Math.floor(n*e.beats)%e.beats;return{bar:i,beat:s,label:"Bar "+(i+1)+" · Beat "+(s+1)}}const lt=e=>e?e.midi==null?"Hit":Le(e):"–";let ae;function pe(e,t){if(ae?.state===t)return ae;ae?.dispose();const n=window.IntervalBand,i=window.matchMedia?.("(prefers-reduced-motion: reduce)");let s,o=0,a,r,l,u,d,x,f,v=!0,L,S=0,I,A=!1,b;const w=window.ResizeObserver&&new ResizeObserver(()=>j(!0)),c=()=>{w?.disconnect(),L?.dispose(),o&&cancelAnimationFrame(o),o=0,removeEventListener("iv:listen",U),removeEventListener("hashchange",g),ae?.state===t&&(ae=null)},g=()=>{(!e.view.isConnected||!e.jamShown?.())&&c()},E=()=>!!window.IntervalListen?.getDiagnostics?.().active;function j(C=!1){v||=C,!o&&window.requestAnimationFrame&&(o=requestAnimationFrame(M))}function V(C){(f!==C.mark||l!==C.arr)&&(f=C.mark,x=C.arr.marks.find(y=>y.bar===f.bar).t);const P=f.response;return(P?.turn?P.barInTurn+(P.turn==="Player"?P.span:0):f.bar%4)+Math.min(.999999,de((C.sec-x)/C.arr.barSec))}function U({detail:C}){const P=window.IntervalListen?.getDiagnostics?.();if(!P||!t.button?.isConnected)return;t.button.toggleAttribute("data-listening",P.active);const h=e.view.querySelector(".ir-livebar")?._refs;if(h&&(W(h.inText,et()),h.meterWrap.hidden=!P.active,P.active&&(h.meterFill.style.width=Math.min(100,Math.round(P.rms*420))+"%")),C?.type==="state")r&&(r.player.length=0),I=null,t.screen&&(t.screen.reply=null),qe(e,t),j(!0);else if(P.active&&(C?.type==="onset"||C?.type==="noteOn"||C?.type==="noteOff")){const y=n.transport?.position();if(!y?.mark||y.inCountIn||!e.bandOn())return;const T=V(y),m=Math.floor(T);(y.arr!==l||m!==r?.index)&&O(y,m);let k=T/r.bars;const z=r.player;if(C.type==="noteOff"){const q=z.findLast($=>$.held&&$.midi===C.midi);q&&(q.end=Math.max(q.x,k),q.held=!1,j(!0));return}const R=C.type==="noteOn"&&Number.isFinite(C.midi)?C.midi:null;if(R!=null&&z.length&&z.at(-1).midi==null&&(k-z.at(-1).x)*r.bars*y.arr.barSec<.085&&(k=z.pop().x),R!=null){const q=z.findLast($=>$.held&&$.midi===R);q&&(q.held=!1,q.end=k)}z.push({x:k,midi:R,v:de(C.vel??.65),held:R!=null}),z.length>128&&z.shift(),j(!0)}}function O(C,P){const h=C?.arr,y=C?.mark,T=y?.response,m=y?!!T?.turn:t.choice?.mode==="trade",k=m?2*(T?.span||ve(t.choice).turn):4,z=h?.beatsPerBar||t.previewBeats||4,R=h?h.bars||h.marks.at(-1).bar+1:0,q=T?.pass??(n.transport?.cycle||0)-(h&&h===n.transport?.prevArr?1:0),$=y?[T?.revision,q*R+y.bar-P,k,m].join("/"):null;if((!y||$!==a)&&(a=$,r={bars:k,beats:z,trade:m,live:!!y,band:[],player:[],labels:Array(k).fill("")},l=null,v=!0),r.index=P,!y){const F=e.pending?.names||e.chords?.().map(ce=>ce.symbol)||[],_=!e.pending&&e.durs?.(),Z=e.pending?0:e.vamp?.()?e.pos.chord:e.changeBar?.(e.startAt||0).first||0;for(let ce=0,ge=0;ce<k*4&&ge<k&&F.length;ce++){const ke=(Z+(e.vamp?.()?0:ce))%F.length;r.labels[Math.floor(ge)]||(r.labels[Math.floor(ge)]=F[ke]),ge+=_?.[ke]||1}return}if(h===l)return;l=h;const X=x-P*h.barSec;for(const F of h.marks){const _=F.bar-y.bar+P;if(!(F.seg||_<0)&&(_<k&&(r.labels[_]=F.name),m&&R>0&&(n.transport.opts?.loop||n.transport.opts?.loopSong)))for(let Z=_+R;Z<k;Z+=R)r.labels[Z]=F.name}const G=X+h.barSec*(m?k/2:k),ne=T?.partnerInst||h.brain?.v2?.partnerInst,he=h.events.filter(F=>F.t>=X&&F.t<G&&(F.k==="on"||F.k==="pluck")&&Number.isFinite(F.n)&&F.v>0&&F.inst!=="drums"),te=ne||["keys","synth","gtr","gtr2","bass"].find(F=>he.some(_=>_.inst===F)),H=new Map,oe=new Map;let ie=1/0;for(let F=h.events.length-1;F>=0;F--){const _=h.events[F];if(_.t<X)break;if(!(_.inst!==te||_.t>G)){if(_.k==="off")_.n===-1?ie=_.t:H.set(_.n,_.t);else if(_.k==="on"){const Z=Math.min(ie,H.get(_.n)??1/0);Number.isFinite(Z)&&oe.set(_,(Z-X)/(h.barSec*k)),H.set(_.n,_.t)}}}u=[];for(const F of he)if(F.inst===te){const _=u.at(-1);_&&F.t-_.t<.026?F.n>_.midi&&Object.assign(_,{midi:F.n,end:oe.get(F),v:de(F.v)}):u.push({t:F.t,x:(F.t-X)/(k*h.barSec),midi:F.n,v:de(F.v),end:oe.get(F)})}for(d=0;d<u.length&&u[d].x<=(r.band.at(-1)?.x??-1);)d++;v=!0}function M(){o=0;const C=t.screen?.isConnected?t.screen:null,P=!C&&e.view.querySelector(".ir-livebar"),h=C||(P?.stage?.clientWidth?P:null),y=h?.plot||(P?.clientWidth?P._refs.plot:t.button?._plot);if((y!==s||h!==b)&&(w?.disconnect(),s=y,b=h,y&&w?.observe(y),(h||P)&&w?.observe((h||P).stage),v=!0),!y?.isConnected){a=r=f=l=u=null;return}const T=ye(e,t)?e.pending.listening&&n.previewing==="handoff":e.bandOn(),m=T&&n.transport?.position(),k=!!m?.mark&&!m.inCountIn;if((T&&!A||e.bandStarting||I&&(!E()||t.choice?.mode!=="trade"||I.revision!==t.choice?.revision||!h))&&(I=null),A=T,h&&(h.reply=I),!T&&I&&h?.expanded){const{score:H,head:oe}=I,ie={...H,live:!1,review:!0};if(h.scrub.hidden){const _=H.player.find(Z=>Z.x>=.5);h.scrub.value=String(Math.ceil((_.x*2-1)*1e4))}const F=Math.min(.999999,Number(h.scrub.value)/1e4);h.update(ie,null),h.compare(ie,oe,F),v&&L&&L.draw(h.stage,ie,0,!0,!0),v=!1,y.removeAttribute("data-live"),y.toggleAttribute("data-review",!0),y.style.setProperty("--phase",F*100+"%"),rt(y.firstElementChild,ie,oe,F,h===P),a=r=f=l=u=null;return}const z=k?V(m):0,R=Math.floor(z);if((!k||m.arr!==l||R!==r?.index)&&(O(k?m:null,R),v=!0),k)for(;d<u.length&&u[d].t<=m.sec;)r.band.push(u[d++]),v=!0;const q=i?.matches||e.view.closest(".iv")?.dataset.motion==="reduce",$=m?.inCountIn?Math.floor(Math.max(0,m.countInElapsed??m.sec)/m.arr.secPerBeat)%r.beats:Math.floor((z-R)*r.beats),X=e.view.closest(".iv")?.dataset.theme==="dark";(X!==r.dark||q!==r.still)&&(v=!0);const G=v||$!==r.beat||m?.mark?.name!==r.chord;if(G){if(r.dark=X,r.still=q,r.beat=$,r.chord=m?.mark?.name,k){const H=m.arr.marks,oe=n.transport.opts?.loop||n.transport.opts?.loopSong;r.following=(H[H.indexOf(m.mark)+1]||oe&&H[0])?.name}r.input=E(),h?.update(r,m)}h&&(G||k&&!q)&&(L||=Tt(j),L.draw(h.stage,r,z,q,G));const ne=q?R+$/r.beats:z,he=h&&k,te=ne*(r.trade?2:1)/r.bars%1;he&&h.expanded&&(r.trade&&r.input&&r.player.some(H=>H.x>=.5)&&(I?.score!==r&&(h.reply=I={score:r,revision:t.choice?.revision},t.notify?.(t.message)),I.head=z/r.bars),h.compare(r,z/r.bars,te)),(v||he&&(q?G:performance.now()-S>28))&&(h?rt(y.firstElementChild,r,ne/r.bars,te,h===P):Lt(y.firstElementChild,r,!!h,X),S=performance.now(),y.removeAttribute("data-review"),y.toggleAttribute("data-live",k),y.toggleAttribute("data-player",r.trade&&R>=r.bars/2),v=!1),k&&(y.style.setProperty("--head",(100*ne/r.bars).toFixed(3)+"%"),h&&y.style.setProperty("--phase",(100*te).toFixed(3)+"%"),q||j())}addEventListener("iv:listen",U),addEventListener("hashchange",g);function B(){window.requestAnimationFrame&&(o&&cancelAnimationFrame(o),v=!0,M())}return ae={state:t,wake:j,mount:B,dispose:c},ae}function Bt(e,t,n){const i=J,{plot:s,turnEl:o}=e._refs,a=v=>i("span",null,i("span",null,v),i("b",null,"–")),r=a("Band"),l=a("Player"),u=i("span",{class:"ir-counter"}),d=i("div",{class:"ir-fluid","aria-hidden":"true"}),x=i("div",{class:"ir-parts"},r,l);e.append(u,d,x),e.stage=d,e.plot=s,e.expanded=!0;const f=at(t,n,e);e.update=(v,L)=>{const S=L?.mark?.response,I=S?.partnerLabel||v.partner||Oe(t,window.IntervalBand,S);v.partner=I,e.toggleAttribute("data-aligned",!0),e.toggleAttribute("data-review",!!v.review),f.hidden=!v.review,s.setAttribute("aria-hidden",String(!v.review)),W(r.firstElementChild,I);const A=v.live?ot(v,S,I):L?.inCountIn?"Count-in · "+(v.beat+1):"";e.toggleAttribute("data-count",!!L?.inCountIn),W(u,v.review?"":A),l.lastElementChild.toggleAttribute("data-off",!v.input),!v.live&&!v.review&&(W(r.lastElementChild,"–"),W(l.lastElementChild,v.input?"–":"Input off")),v.review&&W(o,"Drag to compare")},e.compare=(v,L,S)=>{const[I,A]=nt(v,L,S).map(lt);if(W(r.lastElementChild,I),W(l.lastElementChild,v.input?A:"Input off"),v.review){const{label:b}=st(v,S);W(u,""),f.setAttribute("aria-valuetext",b+" · "+v.partner+" "+I+" · Player "+A)}}}function jt(e,t,n,i){const s=t.choice,o=!!window.IntervalListen?.getDiagnostics?.().active,a=!ye(e,t)&&!t.study&&!e.writing?.()&&e.wmode!=="studio"&&!e.pending&&!!i&&(!!s?.mode||n?.mark?.response?.turn||o),r=e.view.querySelector(".ir-livebar");if(a&&!t.button._plot&&(t.button._plot=_e("ir-pocket"),t.button.append(t.button._plot)),!a){t.button._plot?.remove(),t.button._plot=null,r&&r.remove();return}let l=r;if(!l){const g=J("i",{"aria-hidden":"true"}),E=J("span",{class:"ir-live-turn"}),j=J("span",{class:"ir-live-pips","aria-hidden":"true"}),V=J("span",{class:"ir-live-text"}),U=J("span",{class:"ir-meter","aria-hidden":"true"},g),O=J("button",{type:"button",class:"ir-live-setup","data-k":"response-live-open",onclick:()=>{t.open?t.open():window.IVBandResponse(e,t,{l:J})}},"Improvise"),M=_e("ir-strip");l=J("div",{class:"ir-livebar"},E,j,M,J("span",{class:"ir-live-in"},U,V),O),E.setAttribute("role","status"),l._refs={turnEl:E,pipsEl:j,inText:V,meterFill:g,meterWrap:U,plot:M},Bt(l,e,t)}const u=e.view.querySelector(".ivj-subrow");if(u){const g=u.querySelector(".ivj-invite");(l.parentNode!==u||g&&l.nextElementSibling!==g)&&(g?g.before(l):u.append(l))}else(l.parentNode!==i.parentNode||l.nextElementSibling!==i)&&i.before(l);const{turnEl:d,pipsEl:x,inText:f,meterFill:v,meterWrap:L}=l._refs,S=n?.mark?.response,I=Oe(e,window.IntervalBand,S),A=S?.turn;if(!n&&l.hasAttribute?.("data-review"))W(d,"Drag to compare");else if(A){const g=A;d.textContent!==g&&(d.textContent=g),d.setAttribute("data-turn",A)}else if(s?.mode){const g=Ce[s.mode]||"Improvise",E=s.mode==="trade"?l.stage?.clientWidth?ve(s).turn===4?"Trade fours":"Trade twos":`${g} · ${I} / You`:g;d.textContent!==E&&(d.textContent=E),d.removeAttribute("data-turn")}else d.textContent!=="Listening"&&(d.textContent="Listening"),d.removeAttribute("data-turn");const b=S?.mode==="trade"&&S.span?S.span:0;b>0?(x.children.length!==b&&x.replaceChildren(...Array.from({length:b},()=>J("i"))),Array.from(x.children).forEach((g,E)=>g.toggleAttribute("data-now",S.barInTurn===E)),x.hidden=!1):x.hidden=!0;const w=et();f.textContent!==w&&(f.textContent=w);const c=window.IntervalListen?.getDiagnostics?.()||null;L.hidden=!c?.active,c?.active&&(v.style.width=Math.min(100,Math.round((c.rms||0)*420))+"%")}function dt(e,t){if(!document.getElementById("iv-response-style")){const s=document.createElement("style");s.id="iv-response-style",s.textContent=wt,document.head.append(s)}t.looping=()=>ye(e,t)||!e.songMode()||e.repeat()!=="off";let n,i;return t.paint=(s,o)=>{t.study&&(s?.mark!==n||!s)&&t.paintEnding?.();const a=ye(e,t),r=o||e.view.querySelector(a?".is-band .is-track":".iv-jam-rail");(r!==i||s?.mark!==n)&&(yt(e,r,s,a),i=r,n=s?.mark),kt(t,s),jt(e,t,s,r),pe(e,t).wake(),t.updateTransport?.()},qe(e,t),t}window.IVBandResponse=function(e,t,{l:n}){const i=window.IntervalBand,s=e.view.closest(".iv");if(!s||s.querySelector("dialog.iv-response"))return;const o=n("dialog",{class:"iv-response","aria-labelledby":"ir-title"});let a=!1;const r=window.IntervalStore?.getJSON(Je),l=Object.fromEntries(Object.keys(Ce).map(c=>[c,ve(r?.[c])]));Object.hasOwn(l,t.choice?.mode)&&(l[t.choice.mode]=ve(t.choice));let u=!!t.choice?.guide;const d=()=>o.close(),x=(c,g,E,j,V)=>{const U=c.startsWith("preset-")||["play","play-here","done","expand"].includes(c),O=(c==="play-here"||c==="play")&&e.view.querySelector(".ir-fluid")?.clientWidth,M=c==="play-here"&&!O||c==="play"&&(O||a||e.pending)||c.startsWith("preset-")&&j;return n("button",{type:"button",class:[V,U&&"iv-btn",M&&"is-primary"].filter(Boolean).join(" "),"data-k":"response-"+c,"aria-pressed":j==null?null:String(j),onclick:E},g)};function f(c,g){if(t!==e.responseState())return d();const E=t.revision=(t.revision||0)+1;c?(l[c]=ve({...l[c],...g}),t.choice={...l[c],mode:c,revision:E,...t.study&&c==="steady"&&{guide:u}},window.IntervalStore?.setJSON(Je,l)):t.choice=null,qe(e,t),w()}Qe||(Qe=!0,addEventListener("hashchange",bt));let v=null,L=null,S=null;const I=()=>{if(S&&(S.textContent=Ze()),L){const c=window.IntervalListen?.getDiagnostics?.().rms||0;L.style.width=Math.min(100,Math.round(c*420))+"%"}},A=()=>{v||!window.IntervalListen?.subscribe||(v=window.IntervalListen.subscribe(c=>{o.open&&(I(),c?.type==="state"&&w())}))},b=async c=>{if(c==="off"){try{window.IntervalListen?.stop?.()}catch{}w();return}try{const g=await xt();A();const E=i.transport?.ctx||null,j=(Te.find(O=>O[0]===ze)||Te[1])[2],V=c==="mic"?Object.assign({sensitivity:j},we?{deviceId:we}:{}):{},U=await g.connect(c,E,null,V);try{window.IntervalBandV2?.attachListen?.()}catch{}if(c==="mic"&&g.listAudioInputs&&(Fe=await g.listAudioInputs()),U&&!t.choice){f("responsive",{space:1,variation:2,turn:2});return}w()}catch{w()}};window.IntervalListen&&A();function w(){const c=document.activeElement?.dataset?.k,g=t.choice||{},E=g.mode,j=ve(g),V=(p,N)=>n("div",{class:"ir-label"},p,N&&n("span",null,N)),U=(p,N)=>n("div",{class:"ir-options",role:"group","aria-label":p},N),O=(p,N,D)=>[V(N),U(N,D.map((Y,Q)=>x(p+"-"+Q,Y,()=>f(E,{[p]:Q}),j[p]===Q)))],M=e.pending?.song,B=M?.band.keys||i.prefs.players.keys,C=M?.band.gtr||i.prefs.players.gtr,P=M?.band.synth||i.prefs.players.synth,h=M?.meter||e.songMode()&&e.song()?.meter||e.api.context.get().meter||"4/4",y=M?.style||i.prefs.style,{sub:T,beats:m}=i.gridFor(y,h);t.previewBeats=m;const k=t.voice||B.voice,R=(i.getEngine?i.getEngine():"v2")!=="classic"?!B?.on&&!P?.on&&!C?.on?be.allOff:"":h!=="4/4"||T!==4&&!(y==="jazz"&&T===3)?be.meter:!B.on||B.vol===0||!["ep","piano","moonlight","meta","p_warm"].includes(k)?be.keys:"",q=window.IntervalListen?.getDiagnostics?.()||null,$=q?.active?q.mode:"off";S=n("p",{class:"ir-listen-status","data-k":"response-listen-status"},Ze()),L=n("i",{"aria-hidden":"true"});const X=n("div",{class:"ir-listen-row"},n("div",{class:"ir-section-head"},n("h3",null,"Listen")),U("Listen",[x("listen-off","Off",()=>b("off"),$==="off"),x("listen-mic","Mic",()=>b("mic"),$==="mic"),x("listen-midi","MIDI",()=>b("midi"),$==="midi")]),$==="mic"&&Fe.length>=2?n("select",{class:"ir-device","data-k":"response-listen-device","aria-label":"Audio input device",onchange:p=>{we=p.target.value,b("mic")}},n("option",{value:"",selected:!we||null},"Default input"),Fe.map(p=>n("option",{value:p.deviceId,selected:we===p.deviceId||null},p.label))):null,$==="mic"?[V("Sensitivity",Te.find(p=>p[0]===ze)?.[1]||"Med"),U("Sensitivity",Te.map(([p,N,D])=>x("listen-gate-"+p,N,()=>{ze=p;try{window.IntervalListen?.setSensitivity?.(D)}catch{}w()},ze===p)))]:null,n("div",{class:"ir-listen-meta"},S,$==="mic"?n("span",{class:"ir-meter","aria-hidden":"true"},L):null)),G={jazz:"The piano answers the walking bass with short, swung chords.",funk:"Bass and keys share a syncopated figure, then leave a gap.",neosoul:"The keys carry a line through the changes and leave room for a reply."},ne=Oe(e,i,window.IntervalBand?.position?.()?.mark?.response),he={steady:"Keep the pulse, with small changes in touch and release.",responsive:G[y]||"The band follows the changes and leaves gaps between phrases.",trade:`${ne} play${ne==="Keys"?"":"s"} first. Take the next ${j.turn} bars.`},te=n("p",{class:"ir-info",role:"status"}),H=()=>!!(e.bandStarting||e.pending?.listening||e.playing),ie=U("Keys for this jam",[["","Band"],["moonlight","Moonlight"],["meta","Meta"],["ep","EP"]].map(([p,N])=>{const D=x("voice-"+(p||"band"),N,()=>{H()||e.responseState()!==t||(t.voice=p||void 0,w())},p===(t.voice||""));return D.title=(p?"":"Band · ")+i.KEYS_VOICES[p||B.voice],p==="ep"&&D.setAttribute("aria-label","EP · Electric piano"),D}));ie.classList.add("ir-voice");const F=V("Keys for this jam",i.KEYS_VOICES[k]||k),_=x("play","Play band",()=>{if(t!==e.responseState())return d();a?K.reply&&!H()&&(K.reply=null,K.removeAttribute("data-review"),W(te,"")):d(),e.primary(),a&&(t.updateTransport(),pe(e,t).wake(!0))},null,"ir-play"),Z=!a&&!M&&x("play-here","Play here",()=>{t!==e.responseState()||H()||(a=!0,o.scrollTop=0,w(),o.querySelector('[data-k="response-play"]')?.focus({preventScroll:!0}),e.primary(),t.updateTransport?.(),pe(e,t).wake(!0))},null,"ir-play ir-play-here");t.updateTransport=()=>{const p=e.bandStarting?"Cancel start":H()?"Stop":M?"Play preview":a?"Play band":"Play in Jam";if(!(_.textContent===p&&_.dataset.ready)){Z&&(Z.hidden=H()),_.textContent=p,_.toggleAttribute("data-stop",H()),_.dataset.ready="1";for(const N of ie.children)N.disabled=H();F.lastChild.textContent=H()?"Stop to change":i.KEYS_VOICES[k]||k}};const ce=([,,,p,N,D,Y])=>p===E&&N===j.space&&D===j.variation&&(p!=="trade"||Y===j.turn),ge=n("div",{class:"ir-presets",role:"group","aria-label":"Improvisation presets"},Ye.map(p=>{const[N,D,Y,Q,se,Se,fe]=p;return x("preset-"+N,[D,n("small",null,Y)],()=>f(Q,{space:se,variation:Se,turn:fe}),ce(p))})),ke=M?.tempo||e.api.context.get().tempo,Rt=n("small",null,[i.STYLES[y]?.name,ke&&ke+" bpm",h].filter(Boolean).join("   ·   ")),Ue=n("span",{class:"ir-cue"}),Be=n("span",{class:"ir-readout"}),Ve=n("b"),We=n("span"),je=n("div",{class:"ir-pips","aria-hidden":"true"}),Ft=n("div",{class:"ir-pulse"},n("div",{class:"ir-pair"},Ve,We),je),$e=n("div",{class:"ir-changes","aria-hidden":"true"}),pt=()=>n("div",{class:"ir-tone"},n("span"),n("strong")),ct=pt(),ut=pt(),vt=n("div",{class:"ir-water"}),Ge=_e("ir-full"),Pe=n("div",{class:"ir-chart"}),ht=(p,N)=>n("span",{"aria-hidden":"true",html:window.IntervalIcons?.render(p,N)||""}),Ae=x("expand",ht(a?"collapse":"fit",22),()=>{a=!a,o.scrollTop=0,w()},null,"ir-expand");Ae.title=a?"Show controls":"Expand visualizer",Ae.setAttribute("aria-label",Ae.title),Ae.setAttribute("aria-expanded",String(a));const K=n("div",{class:"ir-screen"},n("header",null,n("div",null,n("h2",{id:"ir-title"},"Improvise"),Rt),Ft,n("div",{class:"ir-clock"},Ue,Be),Ae),n("div",{class:"ir-art","aria-hidden":"true"},vt,ct,ut),n("div",{class:"ir-staff"},$e,Ge,Pe));let ft;K.plot=Ge,K.stage=vt,K.expanded=a;const Xe=a&&at(e,t,K),gt=(p,N,D)=>{W(p.firstElementChild,N);const Y=lt(D);return W(p.lastElementChild,Y),p.toggleAttribute("data-on",!!D),Y};K.compare=(p,N,D)=>{const[Y,Q]=nt(p,N,D),se=p.partner||ne,Se=gt(ct,p.trade?"Call":se,Y),fe=gt(ut,p.trade&&N>=.5?"Reply":"Player",Q);if(p.review){const{bar:me,beat:xe,label:le}=st(p,D);W(te,"Drag to compare"),W(Be,le),W(Ve,p.labels[me]||""),W(We,p.labels[me+p.bars/2]||""),Array.from(je.children).forEach((ue,Ee)=>{ue.toggleAttribute("data-current",Ee===xe),ue.toggleAttribute("data-past",Ee<xe)}),Xe.setAttribute("aria-valuetext",le+" · "+se+" "+Se+" · Player "+fe)}},K.update=(p,N)=>{const{live:D,bars:Y,trade:Q,labels:se,index:Se,beat:fe,beats:me,chord:xe}=p,le=N?.mark?.response,ue=Q?le?.partnerLabel||p.partner||ne:"Band";p.partner=ue,K.toggleAttribute("data-match",a&&(D||p.review)),K.toggleAttribute("data-review",!!p.review),Xe&&(Xe.hidden=!p.review),Ge.setAttribute("aria-hidden",String(!p.review));const Ee=[ue,Q,Y,me,D,p.input,!!p.review].join("/");Ee!==ft&&(ft=Ee,K.toggleAttribute("data-aligned",!0),K.style?.setProperty?.("--span",Q?Y/2:Y),je.replaceChildren(...Array.from({length:me},()=>n("i"))),$e.replaceChildren(...Array.from({length:Q?Y:2*Y},()=>n("span"))),Pe.toggleAttribute("data-trade",Q),Pe.replaceChildren(...[ue,"Player"].map((ee,re)=>n("span",{"data-part":ee},n("b",null,ee,Q?n("small",null,re&&D&&!p.input?"Input off":Y/2+" bars"):re&&!p.input?n("small",null,"Input off"):null,n("em")),Q&&Array.from({length:Y/2},()=>n("i",{"aria-hidden":"true"})))))),Array.from($e.children).forEach((ee,re)=>{const Re=D&&Se===re%Y,Ke=Re&&xe||se[re%Y];W(ee,Ke||"·"),ee.toggleAttribute("data-now",Re)});for(const ee of Pe.children){const re=D&&le?.turn===ee.dataset.part,Re=ee.dataset.part==="Player"?p.player:p.band;W(ee.querySelector("em"),Le(Re.at(-1))),ee.toggleAttribute("data-active",re),ee.querySelectorAll("i").forEach((Ke,Dt)=>Ke.toggleAttribute("data-now",re&&le.barInTurn===Dt))}const Me=!!N?.inCountIn,mt=D?xe:se[0],He=D?p.following:se[1];W(Ve,mt||""),W(We,He&&He!==mt?He:"");for(const[ee,re]of Array.from(je.children).entries())re.toggleAttribute("data-current",(D||Me)&&ee===fe),re.toggleAttribute("data-past",(D||Me)&&ee<fe);W(Ue,p.review?"Last reply":D?le?.turn||"Band":Me?"Count-in":e.bandStarting?"Loading":"Preview"),W(Be,D?ot(p,le,ue):Me?"Beat "+(fe+1)+" of "+me:Q?ue+" first":p.input?"Listening":"Chart"),K.toggleAttribute("data-count",Me),K.toggleAttribute("data-live",D),K.toggleAttribute("data-player",D&&le?.turn==="Player"),K.setAttribute("aria-label",p.review?"Last reply":D?Ue.textContent+" · "+xe+" · "+Be.textContent:"Preview · "+se.filter(Boolean).join(", "))},t.screen=K,t.notify=p=>{if(t.updateTransport(),K.hasAttribute("data-review"))W(te,"Drag to compare");else if(a&&E==="trade"&&t.turn&&p?.startsWith(t.turn+" · ")){const N=window.IntervalListen?.getDiagnostics?.(),D=N?.active?N.mode==="midi"?"MIDI":"Mic":"Input off";W(te,D+" · "+(K.reply?"Stop to compare":j.turn+" bars each"))}else W(te,p||E&&R||"")};const Ot=U("Mode",Object.entries(Ce).map(([p,N])=>x(p,N,()=>f(p),E===p))),qt=n("div",{class:"ir-section"},n("div",{class:"ir-section-head"},n("h3",null,"Band response"),x("original",n("span",null,E?null:ht("check",16),"Original"),()=>f(null),!E,"ir-original")),ge,V("Mode",E&&(Ye.find(ce)?.[1]||"Custom")),Ot,E==="trade"&&n("div",{class:"ir-setting"},V("Turn length"),U("Turn length",[2,4].map(p=>x("turn-"+p,p+" bars",()=>f(E,{turn:p}),j.turn===p)))),t.canGuide&&E==="steady"&&n("div",{class:"ir-setting"},V("Guide line"),U("Guide line",[!0,!1].map(p=>x("guide-"+(p?"on":"off"),p?"Piano":"Off",()=>{u=p,f(E)},u===p)))),n("p",{class:"ir-explain"},he[E]||"The band plays the original arrangement.")),_t=n("div",{class:"ir-section"},X,F,ie,E&&n("div",{class:"ir-setting"},O("space","Space",["Close","Balanced","Open"])),E&&n("div",{class:"ir-setting"},O("variation","Variation",["Low","Medium","High"])));o.toggleAttribute("data-expanded",a),o.replaceChildren(K,...a?[]:[n("div",{class:"ir-main"},qt,_t)],n("footer",null,!a&&E&&x("reset","Reset",()=>f(E,ve()),null,"ir-link"),te,x("done","Done",d,null,"ir-done"),_,Z||null)),o.open&&pe(e,t).mount(),t.notify(t.message),c&&o.querySelector('[data-k="'+CSS.escape(c)+'"]')?.focus({preventScroll:!0})}dt(e,t),w(),o.addEventListener("click",c=>{if(c.target!==o)return;const g=o.getBoundingClientRect();(c.clientX<g.left||c.clientX>g.right||c.clientY<g.top||c.clientY>g.bottom)&&d()}),o.addEventListener("close",()=>{v&&(v(),v=null),t.notify=t.updateTransport=t.screen=null,ae?.state===t&&ae.wake(!0),removeEventListener("hashchange",d),o.remove(),t.button.isConnected&&t.button.focus({preventScroll:!0})},{once:!0}),addEventListener("hashchange",d),s.append(o),o.showModal(),pe(e,t).mount(),(o.querySelector(".ir-original[aria-pressed=true], .ir-presets [aria-pressed=true], .ir-options:not(.ir-voice) [aria-pressed=true]")||o.querySelector("header button")).focus({preventScroll:!0})};function Pt(e,t,n,i=!1){if(!t.study)return;const s=window.IntervalBand,o=e.pending,a=o?.song||e.song(),r=a?.sections?.[0];if(e.writing()||e.wmode==="studio"||!r||a.sections.length!==1||!/^I V vi (IV|iv)$/.test(s.sectionTokens(r).join(" "))||!r.chords[3]?.[0]||(o?o.params.step!=="transfer":!e.songMode()||e.vamp()||s.getSpice()!==0))return;const l=e.phoneStage()&&!e.lying()&&innerHeight>705;if(i&&(o||l))return;const u=!i&&(o?e.view.querySelector(".is-band .is-track"):l?e.view.querySelector(".iv-jam-rail"):e.view.closest(".iv")?.querySelector(".iv-dock.is-jam .ivj-dock-cue"));if(!i&&(!u||e.view.querySelector(".ir-ending")))return;const d=r.chords[3][0].q==="min",x=o?["F","Fm"]:s.changeNames(["IV","iv"],e.api.context.get().tonic,a.key.mode),f=n("span",{role:"status"}),v=(A,b)=>{if(e.responseState()!==t||o!==e.pending||o?.saving||e.bandStarting||!o&&a!==e.song()||o?.listening&&s.previewing!=="handoff")return;const w=c=>{c.sections[0].chords[3][0].q=A,(c.title==="Clear Morning"||c.title==="Clear Morning · Minor ending")&&(c.title=A==="min"?"Clear Morning · Minor ending":"Clear Morning")};if(r.chords[3][0].q!==A){if(o)w(a),o.names[3]=x[+(A==="min")],o.listening&&s.updateLoop({song:a},!0),e.render();else if(e.editSong(w,null,!0)===!1)return}!o&&!e.playing&&e.hearToken(A==="min"?"iv":"IV"),e.view.closest(".iv")?.querySelector('[data-k="'+b.dataset.k+'"]')?.focus({preventScroll:!0})},L=x.map((A,b)=>n("button",{type:"button",disabled:!!o?.saving,"data-k":b?"jam-ending-min":"jam-ending-maj","aria-pressed":String(!!b===d),onclick:w=>v(b?"min":"maj",w.currentTarget)},A)),S=n("div",{class:"ir-ending",role:"group","aria-label":"Ending"},n("b",null,"Ending"),...L,f),I=()=>{const b=(o?o.listening&&s.previewing==="handoff":e.songPlaying())&&s.soundingMarks()?.find(g=>g.bi===3),w=!!b&&b.chord.q==="min"!==d,c=w?t.looping()?"Next pass":"Next play":x[0]==="F"?d?"A → A♭ → G":"A → A → G":"";f.textContent!==c&&(f.textContent=c),S.toggleAttribute("data-queued",w)};if(t.paintEnding=()=>{S.isConnected&&I()},I(),i)return S;o||l?u.before(S):(u.querySelector(".ir-ending")?.remove(),u.prepend(S))}window.IVBandResponse.bindState=dt,window.IVBandResponse.ending=Pt})();
