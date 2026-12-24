(()=>{const At=[["reply","Band answers your gaps","responsive",1,2,2],["twos","2 bars band · 2 bars you","trade",2,1,2],["fours","4 bars band · 4 bars you","trade",1,2,4],["space","Steady · open backing","steady",2,0,2]],zt=e=>({space:[0,1,2].includes(e?.space)?e.space:1,variation:[0,1,2].includes(e?.variation)?e.variation:1,turn:e?.turn===4?4:2}),ot={keys:"Select piano or electric piano and enable Keys in Write › Band.",allOff:"Enable Keys, Synth, or Guitar in Write › Band.",meter:"Choose a straight 4/4 groove or Jazz Swing for band response.",figure:"The written break takes priority on this pass."};let ft=null,$t=!1,Mt=[],He="";const ut=[["low","Low",.65],["med","Med",1],["high","High",1.55]];let vt="med";const mi=()=>{if(window.IntervalListen){try{window.IntervalBandV2?.attachListen?.()}catch{}return Promise.resolve(window.IntervalListen)}return ft||(ft=new Promise((e,t)=>{const a=document.createElement("script");a.src=new URL("listen-worklet.js",document.baseURI).href,a.onload=()=>{try{window.IntervalBandV2?.attachListen?.()}catch{}e(window.IntervalListen)},a.onerror=n=>{ft=null,t(n)},document.head.appendChild(a)})),ft},xi=()=>{if(!/^#\/jam(?:$|[/?])/.test(location.hash))try{window.IntervalListen?.stop?.()}catch{}},St=(e,t,a,n=!1)=>{if(a?.partnerLabel)return a.partnerLabel;const i=e.pending?.song||e.song?.(),s=String(i?.style||t?.prefs?.style||"pop").toLowerCase(),o=/metal|heavy|thrash|djent|thall|nwobhm|death|prog|punk|hardcore|stoner|doom/.test(s),r=i?.band||t?.prefs?.players||{},l=r.keys,x=r.gtr,u=r.synth;return!n&&!e.responseState?.()?.voice&&t?.mods?.arranger?.guitarStudy(i)?.lead||o&&x?.on!==!1&&x?.voice!=="uke"&&x?.voice!=="baritone"?"Guitar":l?.on!==!1&&l?.voice!=="strings"?i?.trackV2Id==="v2:low-tide"?"Piano":"Keys":u?.on?"Synth":x?.on!==!1&&x?.voice!=="uke"&&x?.voice!=="baritone"?"Guitar":"Keys"},yi=()=>{const e=window.IntervalListen,t=e?.getDiagnostics?e.getDiagnostics():null;if(!t||!t.active)return t&&t.status==="denied"?"Input blocked — allow access in your browser, or play chart-led":t&&t.status==="unsupported"?"Input unavailable in this browser — chart-led":t&&t.status==="disconnected"?"Input disconnected · Chart-led":t&&t.status==="starting"?"Opening input…":"Chart-led · Input off. Choose a microphone or audio interface to play live.";const a=t.deviceLabel||"Audio",n=window.IntervalBandV2?.status?.()?.liveAdapt,i=n?.dynamicLevel==="soft"?" · Soft":n?.dynamicLevel==="push"?" · Push":"",s=t.mode==="mic"&&t.rms>.72?" · Clipping — lower gain":"",o=n?.partnerIntent&&n.partnerIntent!=="listen"?" · "+n.partnerIntent[0].toUpperCase()+n.partnerIntent.slice(1):"";return t.lastNoteName?`Listening (${a}) · Heard ${t.lastNoteName}${i}${s}${o}`:t.onsetsHeard>0?`Listening (${a}) · Rhythm / chords${i}${s}${o}`:`Listening (${a}) · Play to cue the band${s}`},Kt=()=>{const e=window.IntervalListen,t=e?.getDiagnostics?e.getDiagnostics():null;if(!t||!t.active)return"Input off";const a="Audio";return t.lastNoteName?`${a} · Heard ${t.lastNoteName}`:t.onsetsHeard>0?`${a} · Rhythm / chords`:`${a} · Play to cue`},bi=`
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
    & .ir-tone strong {font-size:clamp(18px,calc(1.8*var(--iv-vw,1vw)),25px);letter-spacing:-.035em;font-weight:630}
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
      & .ir-tone strong {font-size:16px}
      & .ir-screen[data-match] .ir-chart b:has(.ir-tone[data-on]) small {display:none}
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
    & .ir-presets {display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:7px}
    & .ir-presets button.iv-btn {text-align:left;display:block;white-space:normal;padding:7px 12px;font-size:var(--iv-t-m);
      letter-spacing:-.01em;min-height:62px;border-radius:10px}
    & .ir-presets button.iv-btn:last-child {grid-column:1/-1;min-height:44px}
    & .ir-presets button:last-child small {display:inline;margin-left:10px}
    & .ir-presets small {display:block;margin-top:3px;letter-spacing:0;font-weight:450}
    & .ir-presets button[aria-pressed=true] {background:var(--iv-ink);color:var(--iv-paper);border-color:var(--iv-ink)}
    & .ir-presets button[aria-pressed=true] small {color:inherit}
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
        /* a long song title takes a second line before it reaches the beat */
        & header > :first-child {max-width:calc(50% - clamp(56px,14.5%,100px) - 10px)}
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
    /* the page's own height, which a zoomed ultrawide shares with a laptop */
    @media (min-width:791px) {
      .iv[data-low] &[open]:not([data-expanded]) {
        & .ir-main {padding-block:4px 11px}
        & .ir-section+.ir-section {margin-top:9px;padding-top:0}
        & .ir-label {margin-block:9px 4px}
        & .ir-setting .ir-label {margin:0}
        & .ir-setting {margin-top:7px}
        & .ir-section-head {margin:0;min-height:34px}
        & .ir-explain {margin-top:5px}
      }
      /* the lowest page is a zoomed ultrawide: the two halves stand side by side, so nothing scrolls */
      .iv[data-shortest] &[open]:not([data-expanded]) {
        width:min(1440px,100 * var(--iv-vw,1vw) - 22px);height:min(544px,100 * var(--iv-vh,1dvh) - 24px);
        grid-template-columns:minmax(0,1fr) clamp(357px,100 * var(--iv-vw,1vw) - 700px,860px);
        & .ir-main {display:grid;grid-template-columns:repeat(auto-fit,minmax(357px,1fr));align-content:start;padding-top:14px}
        & .ir-section+.ir-section {margin:0;border:0;border-left:1px solid var(--iv-rule)}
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
      --chart:61%;--bars:3;--guide:4;--neck:5;--detail:6;--section:2;
      --breath:clamp(5px,calc(1*var(--iv-vh,1vh)),12px);
      --monitor:clamp(166px,calc(calc(100*var(--iv-vh,1dvh)) - 590px),clamp(244px,calc(16*var(--iv-vw,1vw)),312px));
      display:grid;align-items:center;align-content:start;row-gap:var(--breath);
      & .ivj-subrow {display:contents}
      & .ivj-tabline {
        grid-area:var(--section)/1/auto/-1;display:flex;align-items:center;gap:14px;min-width:0;
        & .ivj-secnav {flex:0 1 auto;min-width:0;margin:0;overflow-x:auto}
        & .ivj-invite {flex:0 20 auto;min-width:min(100%,24px + var(--ch) * 2px);margin:0 0 0 auto}
      }
      /* Jam's own chart fits every bar of the section in this width. */
      & .iv-jam-rail {
        grid-area:var(--bars)/1/auto/-1;justify-self:start;align-self:start;
        min-width:0;width:var(--chart);margin:0;
      }
      & .iv-jg-read {
        grid-area:var(--guide)/1/auto/-1;width:var(--chart);align-self:start;justify-self:start;contain:none;container-type:normal;
        margin:0;min-width:0;padding:0 4px;gap:2px;border:0;
      }
      & .iv-jg-next {font-size:var(--iv-t-s)}
      /* Large charts: the section over the pair, in the same column. */
      & .ivj-pair {grid-area:var(--guide)/1/auto/-1;width:var(--chart);align-self:start}
      &[data-jam-shapes=large] .iv-jam-rail {grid-row:var(--bars);margin:0;border-radius:10px}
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
      :where(.iv[data-stack]) & {
        --bars:4;--guide:5;--neck:6;--detail:7;--section:3;
        --breath:5px;
        --monitor:clamp(166px,calc(calc(100*var(--iv-vh,1dvh)) - 568px),215px);
      }
      @media (max-width:1199px) {
        --chart:48%;
        grid-template-columns:minmax(0,1fr) auto;grid-template-rows:repeat(7,auto);
        & :is(.ivj-centre,.iv-jam-stage,.iv-jam-pin,.iv-jg) {display:contents}
        & .ivj-toprow {grid-area:1/1;margin:0 12px 0 0;min-width:0}
        & .ivj-trackbar {min-height:48px;background:transparent;border:none;box-shadow:none;padding:0;min-width:0}
        & .ivj-trackbar-n {font-size:18px}
        & .ivj-trackbar-m,& .ivj-trackbar-go {display:none}
        & .ivj-head3 {grid-area:1/2;margin:0}
        & .iv-jg-bar {grid-area:2/1/3/3;margin:0;padding:0;display:flex;justify-content:space-between}
        & .iv-jam-rail {padding:2px}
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
      @media (max-height:805px) {
        /* Fit the section picker between the two neck controls. */
        :where(.iv[data-stack]) &:has(> .ivj-subrow .ivj-secnav):not(:has(.ivj-invite)) {
          --bars:3;--guide:4;--neck:5;--detail:6;
          grid-template-columns:max-content minmax(0,1fr) max-content;
          grid-template-rows:repeat(6,auto);column-gap:12px;
          & .ivj-toprow {grid-area:1/1/2/3}
          & .ivj-head3 {grid-area:1/3;justify-self:end}
          & .iv-jg-bar {display:contents}
          & .iv-jg-bar > :first-child {grid-area:2/1}
          & .iv-jg-where {grid-area:2/3;justify-self:end}
          & .ivj-tabline {grid-area:2/2;justify-self:center;min-width:0;max-width:100%}
        }
      }
      @media (max-height:750px) {
        --breath:4px;
        & .iv-jam-neck .fw-neckmap {margin-top:2px}
        & .iv-jg-read {font-size:13px}
      }
      @media (max-width:1099px) and (max-height:805px), (max-height:653px) {
        --monitor:135px;
        & .ivj-subrow > .ir-livebar[data-aligned] .ir-fluid {margin-top:0}
        & .iv-jg-read {grid-area:7/1/8/-1;width:100%;margin-top:12px}
        & .iv-jg-detail {grid-area:8/1/9/-1}
        & .iv-jam-rail {grid-row:var(--bars)/var(--neck)}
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
  `;function wi(e,t,a,n){const i=a?.mark?.response?.turn&&window.IntervalBand.soundingMarks();if(!t||!i&&!t.hasAttribute("data-trade"))return;const s=new Set;if(i)if(!n&&e.vamp())a.mark.response.turn==="Player"&&s.add(e.pos.chord);else if(!n&&e.songMode()){const o=new Set;for(const r of i)r.si===a.mark.si&&r.response?.turn==="Player"&&o.add(r.bi*2+r.seg);e.cells().forEach(({bar:r,half:l},x)=>{o.has(r*2+l)&&s.add(x)})}else{const o=n?0:e.bandFirst||0;i.forEach((r,l)=>{r.response?.turn==="Player"&&s.add(n?r.bi:(o+l)%t.children.length)})}t.toggleAttribute("data-trade",!!i),Array.from(t.children).forEach((o,r)=>{const l=s.has(r);o.toggleAttribute("data-answer",l),o.toggleAttribute("data-start",l&&!s.has(r-1)),o.toggleAttribute("data-end",l&&!s.has(r+1));const x=n?o:o.querySelector("button");l?x?.setAttribute("aria-description","Player"):x?.getAttribute("aria-description")==="Player"&&x.removeAttribute("aria-description")})}function ki(e,t){const a=t?.mark?.response,n=e.choice,i=t&&!t.counting&&((n?.revision||0)!==(a?.revision||0)||n&&n.mode!==a?.mode),s=a?.turn,o=a?.next&&t.beat===t.beats-1,r=o?a.next+" next":s,l=n?.guide&&(a?.guide??e.canGuide),x=window.IVRoom?.on?r||(i?"Queued":"Band"):r||(i?"Queued":a?.reason?"Original":l?"Guide":e.lesson?"Improvise":window.ivReplyName(n)||"Improvise"),u=e.button,f=i?e.looping()?"Queued for the next pass.":"Queued for the next Play.":"",O=f||ot[a?.reason]||(n?.guide&&!l?"The piano guide follows the four practice chords.":"")||(s?s+" · "+a.span+" bars"+(o?" · "+r:""):"");(u.dataset.label!==x||e.message!==O)&&(u.dataset.label=x,u.querySelector(".iv-btn-t").textContent=x,u.setAttribute("aria-label","Band response · "+x+(f&&s?" · "+f:"")),u.toggleAttribute("data-turn",!!s),u.toggleAttribute("data-queued",!!i),u.title=f||ot[a?.reason]||"Band response"),u.toggleAttribute("data-active",!!(n?.mode&&!a?.reason)),u.toggleAttribute("data-listening",!!window.IntervalListen?.getDiagnostics?.().active);const b=!i&&a?.mode==="trade"?a.barInTurn:null;(e.message!==O||e.turn!==s||e.current!==b)&&(e.current=b,e.turn=s,e.message=O,e.notify?.(O))}const st=(e,t)=>e.pending?.response===t;function Et(e,t){const a=st(e,t)?e.pending.listening&&window.IntervalBand.previewing==="handoff":e.bandOn();t.paint(a&&window.IntervalBand.position())}function qe(e,t,...a){const n=document.createElement(e);if(t)for(const[i,s]of Object.entries(t))s==null||s===!1||(i==="class"?n.className=s:i.startsWith("on")&&typeof s=="function"?n.addEventListener(i.slice(2),s):n.setAttribute(i,s===!0?"":String(s)));for(const i of a.flat())i==null||i===!1||n.append(i instanceof Node?i:document.createTextNode(String(i)));return n}const ge=(e,t)=>{e.textContent!==t&&(e.textContent=t)},ke=e=>Math.max(0,Math.min(1,e)),Tt=e=>e*e*(3-2*e),Ai=e=>e==null?.52:.51-.36*Math.tanh((e-62)/14),ht=e=>{if(!e)return"";if(e.midi==null)return"Attack";const t=Math.round(e.midi);return["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"][t%12]+(Math.floor(t/12)-1)};function Bt(e){return qe("span",{class:"ir-plot "+e,"aria-hidden":"true"},qe("canvas"),qe("i"))}const zi=`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1 ? 2. : 0.,gl_VertexID==2 ? 2. : 0.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`,Mi=`#version 300 es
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
  `,Ft=`
    float nu(float rho){
      float f=rho/(.48+rho);
      return .000016+.00118*f*f;
    }
  `,Ie=36,Zt=`
    const vec2 tiles=vec2(6.,${Ie/6}.);
    vec2 plane(vec2 xy,float i){
      vec2 tile=vec2(mod(i,tiles.x),floor(i/tiles.x));
      return (tile+clamp(xy,.5/cells.xy,1.-.5/cells.xy))/tiles;
    }
  `,Be=Zt+`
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
  `,Ye=Be+`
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
  `,gt=`
    const vec2 sight=vec2(-.113,.342);
    const float bottom=.84;
    const float clearDepth=.181;
    vec3 incidentEye(){
      vec2 k=1.333*normalize(vec3(sight,1.)).xy;
      return vec3(k,-sqrt(1.-dot(k,k)));
    }
    vec2 slopeOf(vec3 ray){return ray.xy/max(.18,-ray.z);}
  `,Ot=gt+`
    vec3 direction(int layer,vec2 point){
      // Integrate the finite overhead reflector with a fan of directions.
      // Reproject from the same patch for the bed and submerged receivers.
      vec2 slope=layer==0?vec2(0.):layer==1?vec2(.201,-.108):
                 layer==2?vec2(-.331,.189):layer==3?vec2(-.053,-.19):vec2(.082,.35);
      if(layer>0)slope+=vec2(.29,.34)*(point-.5);
      return normalize(vec3(slope,1.));
    }
  `,Si=Ye+Ot+`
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
      for(int j=0;j<${Ie/3};j++){
        float ds;
        vec2 mid=p+1.5*k/sqrt(max(.25,water*water-dot(k,k)));
        vec4 m=texture(B,plane(mid/cells.xy,cells.z-2.-3.*float(j)));
        if(any(lessThan(mid,vec2(0.)))||any(greaterThan(mid,cells.xy)))m=vec4(0.);
        p+=travel(k,m,3.,ds);
        column+=ds*m.rg;
        // Retain the actual intersection and transmittance halfway
        // through the pigment. A roll can bend or screen part of a ray.
        if(j==${Ie/6-1})bend=vec4(p/cells.xy-start,exp(-thickness(column).rb));
      }
      float height=bottom+h;
      float dz=bottom-clearDepth-cells.z/cells.y;
      vec2 heading=k/sqrt(max(.25,water*water-dot(k,k)));
      vec2 hit=p/cells.xy+shape*(dz*heading-(bottom-centre)*sight);
      vec3 absorb=thickness(column)+vec3(.38,.17,.08)*height*length(vec3(heading,1.));
      frag=vec4(hit-start,flux*exp(-absorb.rb));
      launch=vec4(q-start,flux,h);
    }`,Ct=gt+`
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
  `,Ht=`
    vec4 currents(vec2 p){
      vec4 v=texture(B,p);
      return vec4(.87*v.xy+.62*v.zw,.46*v.xy-.31*v.zw)*dt/grid.xyxy;
    }
    vec4 trace(vec4 path){
      return uv.xyxy-vec4(currents(uv-.5*path.xy).xy,currents(uv-.5*path.zw).zw);
    }
  `,Ei={origin:`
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
    }`,current:`
    void main(){
      vec4 mean=vec4(0.);
      for(int i=-1;i<=1;i++) for(int j=-1;j<=1;j++){
        vec2 q=uv+1.54*vec2(i,j)/grid;
        float w=(2.-abs(float(i)))*(2.-abs(float(j)));
        mean+=w*vec4(texture(A,q).xy,texture(B,q).ba);
      }
      frag=mean*.0625;
    }`,waterCarry:Ht+`
    void main(){
      vec4 from=trace(currents(uv));
      frag=vec4(texture(A,from.xy).r,texture(A,from.zw).g,0.,1.);
    }`,waterCorrect:Ht+`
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
    }`,swell:`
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
    }`,curl:`
    void main(){
      float w=textureOffset(A,uv,ivec2(1,0)).y-textureOffset(A,uv,ivec2(-1,0)).y
        -textureOffset(A,uv,ivec2(0,1)).x+textureOffset(A,uv,ivec2(0,-1)).x;
      frag=vec4(.5*w,0.,0.,1.);
    }`,predict:`
    void main(){
      vec2 v=texture(A,uv).xy;
      vec2 mid=texture(A,uv-v*.5*dt/grid).xy;
      frag=vec4(texture(A,uv-mid*dt/grid).xy,0.,1.);
    }`,move:Be+`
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
    }`,viscous:Ft+`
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
      vec2 drift=texture(C,uv).ba*.64;
      vec2 path=(texture(B,uv).xy+drift)*dt/grid;
      frag=texture(A,uv-(texture(B,uv-path*.5).xy+drift)*dt/grid);
    }`,pigment:`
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
    }`,surfaceFlow:`
    void main(){
      vec2 d=texture(B,uv).xy;
      vec2 u=.23*d/(1.+length(d)/(.74*grid.y))+.46*texture(A,uv).ba;
      vec2 mid=uv-.5*dt*u/grid;
      d=texture(B,mid).xy;
      u=.23*d/(1.+length(d)/(.74*grid.y))+.46*texture(A,mid).ba;
      frag=texture(A,uv-dt*u/grid);
    }`,ripple:Be+Ft+`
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
    }`,curl3:Be+`
    void main(){
      vec3 p=cell();
      vec3 x=voxel(A,p+X).xyz-voxel(A,p-X).xyz;
      vec3 y=voxel(A,p+Y).xyz-voxel(A,p-Y).xyz;
      vec3 z=voxel(A,p+Z).xyz-voxel(A,p-Z).xyz;
      vec3 spin=.5*vec3(y.z-z.y,z.x-x.z,x.y-y.x);
      frag=vec4(spin,length(spin));
    }`,drift:Be+Ft+`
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
    }`,viscous3:Be+`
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
    }`,flux:Be+`
    void main(){
      vec3 p=cell(),v=texture(A,uv).xyz;
      float l=p.x<1.?0.:voxel(A,p-X).x;
      float b=p.y<1.?0.:voxel(A,p-Y).y;
      float k=p.z<1.?0.:voxel(A,p-Z).z;
      frag=vec4(v.x-l+v.y-b+v.z-k,0.,0.,1.);
    }`,pressure3:Be+`
    void main(){
      vec3 p=cell();
      float sum=voxel(A,p+X).r+voxel(A,p-X).r+voxel(A,p+Y).r+
        voxel(A,p-Y).r+voxel(A,p+Z).r+voxel(A,p-Z).r;
      frag=vec4((sum-texture(B,uv).r)/6.,0.,0.,1.);
    }`,project3:Be+`
    void main(){
      vec3 p=cell();
      vec3 grad=vec3(voxel(B,p+X).r,voxel(B,p+Y).r,voxel(B,p+Z).r)-texture(B,uv).r;
      frag=vec4(texture(A,uv).xyz-grad,0.);
    }`,advect3:Be+`
    void main(){
      vec3 p=cell();
      vec3 mid=sample3(B,p-.5*dt*texture(B,uv).xyz).xyz;
      frag=sample3(A,p-dt*mid);
    }`,suspend:Be+`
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
    }`,pigment3:Be+`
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
    }`,ancestry:Be+`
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
    }`,fibres:Be+`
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
    }`,medium:Ye+`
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
    }`,illuminate:Ye+`
    void main(){
      vec3 target=cell();
      vec2 xy=target.xy-target.z*slant;
      vec2 k=water*normalize(vec3(slant,1.)).xy;
      vec2 column=vec2(0.);
      for(int j=0;j<${Ie};j++){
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
    }`,focus:Ye+`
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
    }`,scatter:Ye+gt+`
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
    }`,interlight:Ye+`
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
    }`,diffuse:Be+`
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
    }`,shape:Be+gt+`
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
    }`,radiance:Be+`
    void main(){
      vec3 direct=texture(A,uv).rgb;
      vec3 indirect=texture(B,uv).rgb;
      vec4 dye=texture(C,uv);
      frag=vec4(mix(direct,indirect,.34),.46*dye.b+.91*dye.a);
    }`,escaping:Ye+`
    void main(){
      vec3 light=vec3(0.),through=vec3(1.);
      for(int z=0;z<${Ie};z++){
        vec2 p=plane(uv,float(z));
        vec4 s=texture(C,p);
        vec3 transmission=exp(-thickness(texture(D,p).rg));
        if(z>=${Ie/2})through*=transmission;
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
    }`,incident:`
    vec3 cone(sampler2D field){
      vec2 px=1./vec2(textureSize(field,0));
      vec2 a=px*vec2(.81,.33),b=px*vec2(-.33,.81);
      return .24*texture(field,uv).rgb+.19*(texture(field,uv+a).rgb+texture(field,uv-a).rgb+
                                           texture(field,uv+b).rgb+texture(field,uv-b).rgb);
    }
    void main(){
      vec3 light=.09*cone(A)+.145*cone(B)+.245*cone(C)+.29*cone(D)+.23*cone(E);
      frag=vec4(light,1.);
    }`,surface:`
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
    }`,paths:Si,caustics:`
    void main(){
      vec2 a=dFdx(uv)*grid*4., b=dFdy(uv)*grid*4.;
      frag=vec4(min(7.,abs(a.x*b.y-b.x*a.y)),0.,0.,0.);
    }`,returned:`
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
    }`,rest:Ct+`
    void main(){
      vec3 n=waterNormal(A);
      vec3 ray=refract(incidentEye(),n,1./1.333);
      vec2 hit=uv+(slopeOf(ray)-sight)*aspectScale()*bottom;
      frag=vec4((1.-interfaceFresnel(n))*floorLight(hit,causticAt(B,hit).x)+skyLight(n),0.);
    }`,scatterBeam:`
    flat in vec3 power;
    flat in vec2 tile;
    flat in float halfLength;
    void main(){
      vec2 pos=gl_FragCoord.xy/(2.*grid);
      if(any(notEqual(floor(pos),tile)))discard;
      vec2 d=vec2(max(0.,abs(uv.x)-halfLength),uv.y);
      float kernel=.40*exp(-.514*dot(d,d));
      frag=vec4(power*kernel,0.);
    }`,liquid:Ye+Ct+`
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
      for(int j=${Ie-1};j>=0;j--){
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
        if(j==${Ie*3/4})entry=p/cells.xy;
        if(j==${Ie/4})exitPoint=p/cells.xy;
        if(j==${Ie/2}){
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
    }`,luminous:`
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
    }`,shrink:`
    void main(){
      vec2 d=.76/vec2(textureSize(A,0));
      vec3 c=texture(A,uv).rgb*4.;
      c+=texture(A,uv+d).rgb+texture(A,uv-d).rgb;
      c+=texture(A,uv+vec2(d.x,-d.y)).rgb+texture(A,uv+vec2(-d.x,d.y)).rgb;
      frag=vec4(c*.125,texture(A,uv).a);
    }`,spread:`
    void main(){
      vec2 unit=.73/vec2(textureSize(B,0));
      vec3 light=vec3(0.);
      for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        float w=(2.-abs(float(i)))*(2.-abs(float(j)));
        light+=w*texture(B,uv+vec2(i,j)*unit).rgb;
      }
      frag=vec4(.215*texture(A,uv).rgb+.785*light*.0625,1.);
    }`,resolve:`
    void main(){
      vec3 core=texture(A,uv).rgb;
      vec3 halo=texture(B,uv).rgb;
      // Only the lens halo belongs here. The water has already
      // reflected, coloured and focused the light before exposure.
      vec3 c=develop(core,halo*mix(.61,1.23,night));
      float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))-.5;
      vec3 black=vec3(.009,.008,.007);
      frag=vec4(black+(1.-black)*c+.005*noise,1.);
    }`,display:Ct+`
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
    }`},Ti=`#version 300 es
    precision highp float;
    uniform highp sampler2D A;
    uniform vec3 cells;
    flat out vec2 tile;
    out vec2 uv, mass;
    ${Zt}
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
    }`,Bi=`#version 300 es
    precision highp float;
    uniform highp sampler2D A,B,C,D,E;
    uniform vec2 grid;
    uniform vec3 cells;
    out vec2 uv;
    flat out vec3 power;
    flat out vec2 tile;
    flat out float halfLength;
    ${Ot}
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
    }`,Fi=`#version 300 es
    precision highp float;
    uniform highp sampler2D A;
    uniform vec2 grid;
    uniform vec3 cells;
    out vec2 uv;
    out vec3 transmission;
    flat out int layer;
    ${Ot}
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
    }`,Oi=`#version 300 es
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
    }`;function Jt(e,t,a,n){const i=e.getContext("webgl2",{antialias:!1,alpha:!0,depth:!1,powerPreference:"high-performance",premultipliedAlpha:!1});if(!i?.getExtension("EXT_color_buffer_float"))return null;const s=[],o=[],r=[],l=()=>{i.useProgram(null),s.forEach(M=>i.deleteProgram(M)),o.forEach(M=>i.deleteFramebuffer(M)),r.forEach(M=>i.deleteTexture(M))};function x(M,be){const oe=i.createProgram();s.push(oe);const ne=M==="scatterBeam"?Bi:M==="returned"?Fi:M==="caustics"?Oi:M==="focus"?Ti:zi,p=Mi+(t?`#define COMPACT
`:"")+be;for(const[$,C]of[[i.VERTEX_SHADER,ne],[i.FRAGMENT_SHADER,p]]){const te=i.createShader($);i.shaderSource(te,C),i.compileShader(te),i.attachShader(oe,te),i.deleteShader(te)}return i.linkProgram(oe),oe}function u(M,be,oe){const ne=i.createTexture(),p=i.createFramebuffer();r.push(ne),o.push(p),i.bindTexture(i.TEXTURE_2D,ne),i.texStorage2D(i.TEXTURE_2D,1,oe,M,be);const $=oe===i.R16F?i.NEAREST:i.LINEAR;if(i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,$),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,$),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.bindFramebuffer(i.FRAMEBUFFER,p),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,ne,0),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw Error("Fluid texture unavailable");return{tex:ne,fb:p,w:M,h:be}}const f={},O=t?72:a?120:Math.min(192,Math.round(Math.sqrt(56600/n))),b=Math.round(O*n),j=()=>u(b,O,i.RG16F),E=()=>u(b,O,i.R16F),G=t?3:a?4:5,R=()=>u(b*G,O*G,i.RGBA16F),y=a?78:Math.min(130,Math.round(Math.sqrt(33700/n))),K=Math.round(y*n),D=(M=i.RGBA16F)=>u(K*6,y*(Ie/6),M);let Z,q,B,k,T,z,m,N,U,c,Q,d,A,v,w,S,h,F,g,L,P,W,V,ee,_=0,H=[.58,.09,0],de,me,J,ue,ie,se,pe,fe,ye,Se,ve,he,Fe,X,I,ae;const le=[],Ae=[];try{const M=["origin","current","waterCarry","waterCorrect","swell","surfaceFlow","ripple","curl","move","viscous","divergence","jacobi","project","carry","pigment"],be=Object.entries(Ei).filter(([p])=>t?M.includes(p)||p==="display":p!=="display").map(([p,$])=>[p,x(p,$)]);for(const[p,$]of be){if(!i.getProgramParameter($,i.LINK_STATUS)){const te=i.getAttachedShaders($)?.map(ce=>i.getShaderInfoLog(ce)).join(" ");throw Error(p+" "+i.getProgramInfoLog($)+" "+te)}const C=te=>i.getUniformLocation($,te);i.useProgram($),["A","B","C","D","E","tones","bed","surfaceLight"].forEach((te,ce)=>i.uniform1i(C(te),ce)),p==="move"&&i.uniform1i(C("predictor"),5),p==="liquid"&&(i.uniform1i(C("shafts"),8),i.uniform1i(C("concentration"),9),i.uniform1i(C("reflection"),10)),i.uniform2f(C("grid"),b,O),i.uniform3f(C("cells"),K,y,Ie),f[p]={prog:$,mood:C("mood"),roles:C("roles"),strikes:C("strikes[0]"),lights:C("lights[0]"),dt:C("dt"),count:C("count"),notes:C("notes[0]"),grid:C("grid"),playing:C("playing"),night:C("night"),brush:C("brush"),rings:C("rings"),voices:C("voices[0]"),shape:C("strokeShape[0]"),motion:C("stringMotion[0]"),excitation:C("excitation[0]"),inflection:C("inflection[0]"),sweep:C("sweep[0]"),exchange:C("exchange"),elapsed:C("elapsed")}}Z=j(),q=j(),B=j(),k=E(),T=E(),z=E(),m=R(),N=R(),U=R(),A=R();const oe=t?2:4,ne=()=>u(b*oe,O*oe,i.RG16F);if(w=ne(),S=ne(),h=ne(),F=ne(),c=u(b,O,i.RGBA16F),Q=u(b,O,i.RGBA16F),!t){if(v=u(b*4,O*4,i.RGBA16F),P=u(b*2+1,5*(O*2+1),i.RGBA16F),W=u(P.w,P.h,i.RGBA16F),V=u(P.w,P.h,i.RGBA16F),i.bindFramebuffer(i.FRAMEBUFFER,P.fb),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT1,i.TEXTURE_2D,W.tex,0),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT2,i.TEXTURE_2D,V.tex,0),i.drawBuffers([i.COLOR_ATTACHMENT0,i.COLOR_ATTACHMENT1,i.COLOR_ATTACHMENT2]),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw Error("Fluid light paths unavailable");ee=u(b*4,O*6,i.RGBA16F),d=u(b*2,O*2,i.RG16F),J=D(),ue=D(),ie=D(i.R16F),de=[D(),D()],me=D(),se=D(i.R16F),pe=D(i.R16F);const p=K*12<=i.getParameter(i.MAX_TEXTURE_SIZE)?2:1,$=()=>u(K*6*p,y*(Ie/6)*p,i.RGBA16F);fe=$(),ye=$(),Se=$(),ve=D(),he=D(),Fe=D(),X=D(),I=D(),g=D(),L=D(),ae=u(b*4,O*4,i.RGBA16F);for(let C=1;C<=7;C++){const te=Math.max(2,ae.w>>C),ce=Math.max(2,ae.h>>C);le.push(u(te,ce,i.RGBA16F)),C<7&&Ae.push(u(te,ce,i.RGBA16F))}}}catch(M){return console.warn("Improvise",M.message),l(),null}let Me,Te,Qe,Ne=!1,we,Oe=!1,Ue=0,De=5;function Ve(M){i.bindFramebuffer(i.FRAMEBUFFER,M.fb),i.clear(i.COLOR_BUFFER_BIT)}function Y(M,be,...oe){i.useProgram(M.prog),i.bindFramebuffer(i.FRAMEBUFFER,be?.fb||null);const ne=M===f.paths?(O*2+1)*De:be?.h;i.viewport(0,0,be?.w||e.width,ne||e.height);for(let p=0;p<oe.length;p++)i.activeTexture(i.TEXTURE0+p),i.bindTexture(i.TEXTURE_2D,oe[p].tex);be||i.uniform2f(M.grid,e.width,e.height),M.night&&i.uniform1f(M.night,+Qe),M.playing&&i.uniform1f(M.playing,we.playing?1:0),M.dt&&i.uniform1f(M.dt,Me),M.elapsed&&i.uniform1f(M.elapsed,Ue),M.brush&&i.uniform4f(M.brush,...we.brush||[0,0,0,0]),M.count&&(i.uniform1i(M.count,Te.length/4),Te.length&&i.uniform4fv(M.notes,Te),M.shape&&Te.length&&i.uniform2fv(M.shape,we.shape)),M.rings&&(i.uniform1i(M.rings,we.lit.length/3),we.lit.length&&(i.uniform3fv(M.voices,we.lit),M.inflection&&i.uniform2fv(M.inflection,we.bends),M.sweep&&i.uniform2fv(M.sweep,we.sweep),M.motion&&i.uniform2fv(M.motion,we.motion),M.excitation&&i.uniform2fv(M.excitation,we.excitation))),M.mood&&i.uniform3f(M.mood,...H),M.roles&&i.uniform1i(M.roles,_),M.strikes&&Te.length&&i.uniform1fv(M.strikes,we.strikes),M.lights&&we.lit.length&&i.uniform1fv(M.lights,we.lights),M.exchange&&i.uniform3f(M.exchange,we.handoff,we.tension,+Oe),M===f.focus||M===f.caustics||M===f.returned||M===f.scatterBeam?(M!==f.returned&&i.clear(i.COLOR_BUFFER_BIT),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE),M===f.scatterBeam?i.drawArraysInstanced(i.TRIANGLES,0,6,b*O*6*(De===5?2:1)):M!==f.focus?i.drawArraysInstanced(i.TRIANGLES,0,6,b*O*4*(M===f.returned?De:1)):i.drawArrays(i.TRIANGLES,0,K*y*Ie*6),i.disable(i.BLEND)):i.drawArrays(i.TRIANGLES,0,3)}function nt(M,be){Y(f.divergence,z,be);for(let oe=0;oe<M;oe++)Y(f.jacobi,T,k,z),[k,T]=[T,k];Y(f.project,Z,be,k)}function et(M,be){Y(f.curl,z,Z),t||Y(f.predict,B,Z),Y(f.move,q,Z,z,t?c:J,c,S,B);let oe=q;if(!be)for(let ne=0;ne<(t?2:4);ne++){const p=ne%2?B:Z;Y(f.viscous,p,q,oe,m),oe=p}nt(M,oe),Y(f.current,Q,Z,c),Y(f.waterCarry,h,S,Q),Y(f.waterCorrect,F,S,Q,h,w),[S,F]=[F,S],!be&&(Y(f.carry,U,m,Z,c),Y(f.pigment,N,m,Z,U,c,S),[m,N]=[N,m],_=1,Y(f.carry,U,A,Z,c),Y(f.pigment,N,A,Z,U,c,S),[A,N]=[N,A],_=0)}const je=[],Pe=Math.min(170,Math.round(Math.sqrt(56e3/n))),_e=Math.min(500,i.getParameter(i.MAX_TEXTURE_SIZE)>>3,Math.round(Pe*n)),tt=48;let Ke=[],Xt=!1;function Ze(){for(const{pic:M}of je)i.deleteFramebuffer(M.fb),i.deleteTexture(M.tex),o.splice(o.indexOf(M.fb),1),r.splice(r.indexOf(M.tex),1);je.length=0,Ke=[]}function ze(M,be,oe){if(Xt)return;let ne=je.at(-1);if(ne?.key!==M){if(je.length===4){const te=je.findIndex(ce=>!Ke.includes(ce.key));ne=je.splice(te,1)[0]}else try{ne={pic:u(_e*8,Pe*6,i.RGBA8)}}catch{Xt=!0,Ze(),i.bindFramebuffer(i.FRAMEBUFFER,null);return}ne.key=M,ne.times=[],je.push(ne)}const p=Math.min(tt-1,Math.floor(ke(be)*tt));if(ne.times[p]!=null&&!oe)return;ne.times[p]=be;const $=p%8*_e,C=Math.floor(p/8)*Pe;i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,ne.pic.fb),i.blitFramebuffer(0,0,e.width,e.height,$,C,$+_e,C+Pe,i.COLOR_BUFFER_BIT,i.LINEAR),i.bindFramebuffer(i.FRAMEBUFFER,null)}function wt(M,be){const oe=je.find(te=>te.key===M);if(!oe)return!1;let ne=-1,p=1;if(oe.times.forEach((te,ce)=>{const Ee=Math.abs(be-te);Ee<p&&(p=Ee,ne=ce)}),p>2/tt)return!1;const $=ne%8*_e,C=Math.floor(ne/8)*Pe;return i.bindFramebuffer(i.READ_FRAMEBUFFER,oe.pic.fb),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.blitFramebuffer($,C,$+_e,C+Pe,0,0,e.width,e.height,i.COLOR_BUFFER_BIT,i.LINEAR),i.bindFramebuffer(i.FRAMEBUFFER,null),!0}return{wide:a,compact:t,aspect:n,forget:Ze,retain(M){Ke=M},draw(M,be,oe,ne,p,$){const C=ne.snapshot;if(C?.review&&wt(C.key,C.phase))return;Oe=Qe===void 0,Ue=Oe?0:Ue+oe,Qe=be,Me=oe,we=ne,Te=ne.hits;const te=ne.mood;if(Oe)H=te.slice();else if(!p||M)for(let re=0;re<3;re++){const xe=re===0?2.6:re===1&&te[re]>H[re]?6.5:2.25;H[re]+=(te[re]-H[re])*(1-Math.exp(-oe*xe))}if(Oe&&(Y(f.origin,w),Y(f.origin,S),Y(f.swell,c,S),Ve(Z),Ve(k)),Oe||Ne&&!ne.playing&&!p){for(const re of t?[m,A]:[m,A,J,se,fe,g,...de])Ve(re);Ne=!1}const ce=M&&(oe||Te.length||we.brush),Ee=!ne.playing&&!p;if(ce){const re=Ee||t||$||we.brush?1:Math.min(2,Math.ceil(oe/.024)||1);Me=oe/re;for(let xe=0;xe<re;xe++)et(Ee?10:t||$?12:re>1?16:22,Ee),Te=[];Me=oe,Te=ne.hits}if(ce&&!Ee){if(!t){Y(f.curl3,ve,J),Y(f.drift,ue,J,Z,fe,c,ve),Y(f.viscous3,ve,ue),Y(f.viscous3,ue,ve),Y(f.flux,ie,ue);for(let re=0;re<($?6:12);re++)Y(f.pressure3,pe,se,ie),[se,pe]=[pe,se];Y(f.project3,J,ue,se);for(let re=0;re<2;re++)_=re,Y(f.ancestry,me,de[re],J),[de[re],me]=[me,de[re]];_=0}Ne=!0}if(!t&&!Ee&&(Oe||ce||!Ne)&&(Y(f.advect3,Se,fe,J),Y(f.suspend,ye,fe,J,m,Se),[fe,ye]=[ye,fe],Y(f.pigment3,L,g,J,A,fe),[g,L]=[L,g],Y(f.fibres,Se,fe,J,m,...de),Y(f.medium,he,Se,S),Y(f.illuminate,ue,he)),ce){Y(f.surfaceFlow,Q,c,Z),[c,Q]=[Q,c];const re=Math.max(1,Math.ceil(oe*O*.266/.43));Me=oe/re;for(let xe=0;xe<re;xe++)Y(f.ripple,Q,c,t?Z:J,m,Z),[c,Q]=[Q,c],Te=[]}if(t)Y(f.display,null,m,c,A,S);else{if(Y(f.surface,d,m,c),Y(f.caustics,v,d),Ee)Y(f.rest,ae,d,v);else{Y(f.focus,Fe,ue),Y(f.scatter,X,Se,Fe,g,v),Y(f.interlight,L,X,he);let xe=L;for(let Le=0;Le<($?2:4);Le++){const Ge=Le%2?ve:I;Y(f.diffuse,Ge,L,xe),xe=Ge}Y(f.radiance,I,L,xe,Se),Y(f.shape,ye,Se,I,he),Y(f.escaping,le[1],m,A,I,he);for(let Le=2;Le<le.length;Le++)Y(f.shrink,le[Le],le[Le-1]);Y(f.incident,Ae[1],le[2],le[3],le[4],le[5],le[6]),De=$?3:5,Y(f.paths,P,d,he),Y(f.returned,v,P,Ae[1],le[2],le[4]),Y(f.scatterBeam,ee,P,W,le[1],Ae[1],V),Y(f.liquid,ae,m,d,he,ye,Fe,A,v,Ae[1],ee,Se,le[1])}let re=ae;for(const xe of le)Y(re===ae?f.luminous:f.shrink,xe,re),re=xe;for(let xe=Ae.length-1;xe>=0;xe--)Y(f.spread,Ae[xe],le[xe],re),re=Ae[xe];Y(f.resolve,null,ae,re),C&&!C.review&&ze(C.key,C.phase,ne.hits.length>0)}},dispose:l}}const mt=e=>e==null?.5:.5-.5*Math.tanh((e-62)/11.5),Rt=(e,t)=>e*(t.trade?2:1)%1;function qt(e,t,a){const n=Math.min(.045,6.5/Math.max(1,t.viewWidth));return(a?.5:0)+Math.min(.5-n,Math.max(n,.5*Rt(e.x,t)))}const Ci=["Root","Minor second","Second","Minor third","Major third","Fourth","Tritone","Fifth","Minor sixth","Sixth","Minor seventh","Major seventh"],xt=[["#935500","#ffca66"],["#b42a52","#ff8c9e"],["#006e80","#52deea"],["#7440ae","#c8a2ff"]];function Qt(e,t){const a=e?.name||"",n=/^([A-G])([#♯b♭]?)/.exec(a);if(!n)return{x:t,name:a};const i=({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[n[1]]+({"♯":1,"#":1,"♭":-1,b:-1}[n[2]]||0)+12)%12,s=e[Symbol.for("interval.visual.chord")],o=a.slice(n[0].length).split("/")[0],r=s?.length?s.includes((i+3)%12)&&!s.includes((i+4)%12):/^(m(?!aj)|min|dim|ø|°|−|-)/.test(o),l=/sus|^5$/.test(o),x=l?-1:r?3:4,u=/dim|ø|°|[b♭]5/.test(o)?6:/aug|\+|[#♯]5/.test(o)?8:7,f=r?0:l?.49:1,O=u!==7?.94:l?.56:/^7|^9|^13/.test(o)?.43:.06;return{x:t,name:a,root:i,third:x,fifth:u,pcs:s,colour:f,strain:O}}function rt(e,t){return e?.findLast(a=>a.x<=t+1e-8)}function Lt(e,t){if(e?.midi==null||t?.root==null)return-1;const a=(Math.round(e.midi)+12-t.root)%12;return a===0?0:a===t.third?1:a===t.fifth?2:3}function yt(e,t,a){const n=Lt(e,rt(e.track||t.track,a));return xt[n]?.[+!!t.dark]||(t.dark?"#c5cdd4":"#505963")}function ei(e,t,a){const n=e.bars||e.marks.at(-1).bar+1,i=[];let s;for(const o of e.marks){o.seg||(s=o.t);const r=(o.t-s)/e.barSec;let l=(o.bar-Math.floor(t)+n)%n;for(;l<a+t%1;l+=n){const x=(l+r-t%1)/a;x<1&&i.push(Qt(o,x))}}return i.sort((o,r)=>o.x-r.x)}function Ri(e,t,a,n){const i=new Float32Array(a*n*2);for(const s of e.events){if(s.t<t)continue;const o=Math.floor((s.t-t)*n*2/e.barSec+1e-6);if(o>=i.length)break;s.v>0&&(s.k==="on"||s.k==="pluck"||s.k==="hit"||s.k==="drum")&&(i[o]+=Math.min(1,s.v)**2)}return i}const at=e=>e.bars*e.beats*(e.check?.start!=null?.5:60/(e.tempo||92)),ti=e=>.5+(.5-mt(e))*.68;function bt(e,t,a){if(Number.isFinite(e.attack)&&Number.isFinite(t?.attack)&&(a=e.attack-t.attack),e.midi==null||t?.midi==null||t.memory||a<0||a>.52)return;const n=e.midi-t.midi;if(!n&&a<=.205)e.repeat=t.repeat===1?-1:1,e.rate=ke((.225-a)/.145);else if(n){const i=Math.sign(n)===Math.sign(t.direction),s=1-.68*Tt(ke((a-.17)/.35));e.direction=Math.tanh(n/4)*s,i&&(e.direction=Math.tanh(e.direction+t.direction*.74))}}function ii(e,t,a){const n=e.at(-1);if(n&&!n.memory&&!n.tie&&n.midi!=null&&t.midi!=null&&(t.x-(n.unison??n.x))*a<.026&&t.x>=n.x){const i=n.unison??n.x;let s=e.length-1;for(;s>0&&e[s-1].unison===i;)s--;const o=e.slice(s);if(o.some(r=>r.midi===t.midi))return;o.push(t),o.sort((r,l)=>r.midi-l.midi),o.forEach((r,l)=>{r.unison=i,r.voices=o.length,r.fan=2*l/(o.length-1)-1,r.direction=r.repeat=r.rate=0})}else bt(t,n,n?(t.x-n.x)*a:1/0);e.push(t)}function ri(){const e=[];let t,a,n=-30,i=17;function s(o){if(e.length===32&&e.shift(),e.push(o),e.length<4)return;const r=e.slice().sort((O,b)=>O-b),l=Math.max(1,Math.floor(r.length*.2)),x=r[l],u=r[r.length-1-l],f=Math.max(9,Math.min(22,.62*(u-x)));n+=Math.max(-3,Math.min(3,((x+u)*.5-n)*.35)),i+=(f-i)*.35}return(o,r,l)=>{const x=r.t??performance.now()*.001;if(r.type==="frame"){if(o!==t||x-a>.065||r.silenceSec>0)return}else o!==t&&(t?.attackDb!=null&&(t.midi!=null||t.tones)&&s(t.attackDb),t=o,a=x);const u=r.attackRms??r.rms;if(!(u>0)||!Number.isFinite(u)||u<=(o.attackPeak||0))return;const f=Number.isFinite(l)?Math.max(0,l):0;u<2*f||(o.attackPeak=u,o.attackDb=10*Math.log10(Math.max(1e-10,u*u-f*f)),o.intensity=.5+.5*Math.tanh(1.19*(o.attackDb-n)/i))}}const It=e=>e.intensity??e.v;function ai(e,t){if(!(t.rms>0)||!Number.isFinite(t.rms)||t.silenceSec>0)return;const a=e.attackPeak?Math.sqrt(t.rms/e.attackPeak):1.9*Math.sqrt(t.rms)/Math.max(.18,e.v),n=Math.min(1.48,Math.max(.14,a)),i=e.gain??1;e.gain=i+(n-i)*(n>i?.46:.28)}function jt(e,t,a,n){if(!e||e.midi==null||t.poly||!(t.conf>.68)||t.silenceSec>0||!Number.isFinite(t.bendSemis)||Math.abs(t.bendSemis)>24||a<e.x)return;const s=e.path?.at(-1)?.[0]??e.x;if(a<s)return;const o=e.bend||0,r=e.shift||0;let l=t.bendSemis+r;if(t.t!=null&&(e.sampleTime=t.t,e.level=t.rms,e.trust=t.conf),Math.abs(l-o)>Math.min(7,Math.max(3.5,75*(a-Math.max(s,e.steadyAt??s))*n))&&!(e.pendingPitch!=null&&Math.abs(e.pendingPitch-l)<1.5)){e.pendingPitch=l;return}if(e.pendingPitch=null,Math.abs(l)<(o?.055:.1)&&(l=0),Math.abs(l-o)<.042){e.steadyAt=a;return}const x=e.path||=[[e.x,0]],u=Math.max(s,e.steadyAt??s,a-.05/n);u>s&&x.push([u,o]),x.length>=192&&x.splice(1,96,...x.slice(1,97).filter((O,b)=>b%2)),x.push([a,l]),e.bend=l;const f=Math.sign(l-o);e.slope&&f!==e.slope&&Math.abs(l-o)>.065&&(e.turn=a),Math.abs(l-o)>.065&&(e.slope=f)}function qi(e,t,a,n,i){if(!e||t.t==null||t.t!==e.offTime||!Number.isFinite(t.exactMidi)||!(e.trust>.91&&t.t-e.sampleTime<.052&&e.level>0)||a&&(a.attack!==t.t||!(a.conf>.91)))return!1;const s=t.exactMidi-e.origin-(e.shift||0),o=(e.bend||0)-(e.shift||0),r=s-o,l=t.vel/Math.min(1,1.9*Math.sqrt(e.level));return Math.abs(o)>.19&&Math.abs(s)<3&&Math.abs(s)>.5&&s*o>0&&Math.abs(r)<1.75&&Math.sign(s)*r>-.15&&l>=.72&&l<1.12?(e.lock=t.midi,e.shift=t.exactMidi-e.origin,e.held=!0,e.end=e.offTime=void 0,jt(e,{bendSemis:0,conf:1},n,i),!0):!1}function Je(e,t){const a=e.path;if(!a?.length)return e.bend||0;let n=a.length-1;for(;n>0&&a[n][0]>t;)n--;const[i,s]=a[n],o=a[n+1];return!o||i>=t?s:s+(o[1]-s)*(t-i)/(o[0]-i)}function ni(e,t,a,n){if(!e||e.midi!=null||t.silenceSec>0||!t.chroma||a<e.x||(a-(e.ringing??e.x))*n>.18)return;const i=t.chroma,s=Math.max(...i);if(!(s>.12)||i.length!==12)return;const o=[];for(let l=0;l<12;l++)i[l]>=s*.47&&i[l]>=i[(l+11)%12]&&i[l]>i[(l+1)%12]&&o.push(l);const r=o.filter(l=>e.peaks?.includes(l));e.peaks=o,!(!t.poly||r.length<2)&&((!e.tones||(a-e.x)*n<.18&&r.length>e.tones.length)&&(e.tones=r.sort((l,x)=>i[x]-i[l]).slice(0,4).sort((l,x)=>l-x)),e.rms=t.rms,e.ringing=a,e.end=a+.06/n)}function Li(e,t,a,n,i){return!t?.held||e.midi!=null||e.tones||a.poly||a.silenceSec>0||!((n-e.x)*i<.084&&(e.x-t.x)*i<.204&&e.hint===t.midi&&Math.abs(a.midi-t.midi)<.26&&e.conf>.76&&a.conf>.93&&a.rms>e.level*1.22&&a.t-e.attack>.027)?!1:(t.held=!1,t.end=e.x,e.midi=t.midi,e.v=ke(Math.sqrt(a.rms)*1.9),e.held=!0,e.origin=a.midi,e.inferred=!0,bt(e,t,(e.x-t.x)*i),!0)}function oi(e,t,a,n){return e?.tones&&t.poly&&(a-e.ringing)*n<.105&&t.rms<=e.rms*1.34}function Dt(e,t,a){return Lt(a&&Math.abs(a)>.62?{midi:e.midi+a}:e,t)}function Ii(e,t,a,n){const i=[],s=[],o=[],r=[],l=[],x=[],u=[],f=[],O=[],b=e.bars*e.beats,j=e.check,E=j?j.x+(performance.now()-j.start)*.002/b:t/e.bars,G=(.5-E)*b,R=e.trade&&e.live?G>0?-Tt(ke(1-G/2)):Tt(ke(1-(1-E)*b/2)):0;let y=0,K=0;const D=at(e),Z=e.playerSide?[e.player,e.band]:[e.band,e.player];for(let T=0;T<2;T++)for(const z of Z){const m=z===e.player,N=m?-1:1;for(let U=z.length-1;U>=0;U--){const c=z[U],Q=(E-c.x)*b;if((Q<0||c.memory)&&!e.review)continue;const d=j?j.release==null?E:c.x+(j.release-j.start)*.002/b:c.held?E:c.end??c.x+.16/b,A=Math.max(0,(E-d)*b);if(e.review){if(T||m!==e.playerSide||!_t(c,(n+(e.trade&&c.x>=.5?1:0))/(e.trade?2:1),c.memory?1:E,e))continue}else if(A>0!=!!T||A>1.4)continue;const v=qt(c,e,m),w=e.review?(n+(e.trade&&c.x>=.5?1:0))/(e.trade?2:1):d>=E?E:Math.max(c.x,d-1e-7),S=rt(c.track||e.track,w),h=e.trade&&c.x<.5?.5:1,F=j?v:qt({x:Math.min(w,h-1e-7)},e,m),g=Je(c,w),L=c.path?.length?g-Je(c,Math.max(c.x,w-.042/D)):0,P=Math.tanh(1.9*L),W=c.turn!=null&&w>=c.turn?Math.exp(-(w-c.turn)*D*27):0,V=c.rate||0,ee=(c.repeat||0)*V,_=Q*D/b,H=c.bright==null?0:ke((c.bright-.04)*4),de=ke(V*.83+H*.25+(c.mute||0)*.43),me=c.path?.[0]?.[1]||0,J=c.direction||(me?-Math.tanh(me/4):0),ue=rt(c.track||e.track,c.x),ie=c.tones,se=ie?.length||c.voices||1,pe=It(c),fe=(.12+1.02*pe)*(.82+.24*pe)*(c.midi==null&&!ie?.length?.44:1)*(1-.32*V)/Math.sqrt(se),ye=c.midi==null&&!ie&&_<(c.peaks?.length?.09:.052),Se=!a.has(c)&&(e.live||j)&&!e.still&&!c.tie&&Q<.7&&!ye;Se&&a.add(c);const ve=e.review?.55:(c.gain??1)*(.43+.29*pe-.24*V+(c.tie?0:(.26+.33*pe+.39*V+.16*H)*Math.exp(-_*(13+24*V)))+.19*Math.abs(P)+.12*W)*Math.exp(-A*D/b*(9.6+19*V)),he=A*D/b,Fe=Math.max(0,_-he)*(1+1.35*V+.55*(c.mute||0)),X=e.review||e.still,I=X||c.tie||ye?0:.28+.75*pe+.17*H,ae=Math.exp(-Fe*22),le=I*ae,Ae=I*2.34*(Math.exp(-Fe*6.8)-ae),Me=X?.55:.25+.23*pe-.12*V+.21*Math.abs(P)+.15*W,Te=fe*(X?1:c.gain??1),Qe=Te*(le+.32*Me)*Math.exp(-he*(32+22*V)),Ne=Te*(.88*Ae+.68*Me)*Math.exp(-he*(10+21*V)),we=ie?.length||1;for(let Oe=0;Oe<we;Oe++){const Ue=ie?Oe*2/(we-1)-1:c.fan||0,De=se>1?(ie?-.91:.91)*Ue:J,Ve=ie?{midi:ie[Oe]}:c,Y=ie?.5-.15*Ue:ti(c.midi==null?null:c.midi+me),nt=c.midi==null?Y:ti(c.midi+g);if(Se&&i.length<48&&(i.push(v,Y,N*fe,De),f.push(Dt(Ve,ue,me)),l.push(Math.max(de,se>1?.36:0),ee)),s.length>=24||ve<.016)continue;O.push(Dt(Ve,S,g)),K+=fe*ve,s.push(F,nt,N*fe*ve),u.push(Qe,Ne),o.push(Math.tanh(g/2)*2,c.recalled?1:0),x.push(P,W);const et=c.tie||e.review?0:ke(_/(.32-.2*V)),je=Math.sin(et*Math.PI)*(.048+.28*fe)*(1-.62*de),Pe=De||(ee?.55*ee:.64*Math.cos(c.x*18+et*4));r.push((je*(1-.42*Math.abs(De))+.049*P)*(F>.93?-1:1),je*Pe+.092*P);const _e=S?.pcs||c.chord;Ve.midi!=null&&_e?.length&&!_e.includes((Math.round(Ve.midi+g)+12)%12)&&(y=Math.max(y,ve))}}}const q=rt(e.track,E),B=e.levels?.[Math.floor(E*b*2)]||0,k=e.live?ke(.09+.19*ke(((e.tempo||92)-56)/105)+.35*(1-Math.exp(-B))+.37*ke(K)):.09;return{hits:i,lit:s,bends:o,sweep:r,shape:l,motion:x,excitation:u,strikes:f,lights:O,handoff:R,tension:y,playing:e.live||e.review||!!j,mood:[q?.colour??.58,k,ke(.59*(q?.strain||0)+.71*y)]}}function Pt(e,t){const a=Math.round(e.clientWidth*t),n=Math.round(e.clientHeight*t);e.width!==a&&(e.width=a),e.height!==n&&(e.height=n)}function si(e){const t=2*e.firstBar;return[t,e.trade?t+1:2*Math.floor(e.sourceBar??e.firstBar)]}function ji(e){const t=document.createElement("canvas"),a=document.createElement("canvas");let n,i=!1,s=0,o=new WeakSet,r=0,l=0,x=0,u=!1,f=0,O,b,j=!1,E,G,R=0;const y=q=>{if(!j||!q.isPrimary)return;const B=q.type==="pointerdown";if(B?q.button!==0:E?.id!==q.pointerId)return;B&&q.currentTarget.setPointerCapture(q.pointerId);const{left:k,top:T,width:z,height:m}=q.currentTarget.getBoundingClientRect();if(!z||!m)return;const N=ke((q.clientX-k)/z),U=1-ke((q.clientY-T)/m),c=B?N<.5?1:-1:(N-E.x)*z/m,Q=B?.4:U-E.y,d=B?2.5:Math.min(23,4.8/Math.max(.001,Math.hypot(c,Q)));G=[N,U,c*d,Q*d],E={x:N,y:U,id:q.pointerId},R=performance.now()+3100,e(!0)},K=()=>{E=null};for(const q of[t,a])q.addEventListener("pointerdown",y),q.addEventListener("pointermove",y),q.addEventListener("lostpointercapture",K);const D=q=>{q.preventDefault(),i=!0,e(!0)},Z=()=>{i=!1,n=void 0,o=new WeakSet,e(!0)};return t.addEventListener("webglcontextlost",D),t.addEventListener("webglcontextrestored",Z),{forget(){n?.forget()},retain(q){n?.retain(si(q))},draw(q,B,k,T,z,m=0){const N=q.clientWidth,U=q.clientHeight;if(!N||!U)return;const c=q.classList.contains("ir-fluid"),Q=window.innerWidth<760||u,d=c?6:Math.max(.8,Math.min(6,Math.round(4*N/U)/4));n&&!i&&(n.wide!==c||n.compact!==Q||d/n.aspect>1.6||n.aspect/d>1.6)&&(n.dispose(),n=void 0,s=0),n===void 0&&(n=Jt(t,Q,c,d),!n&&!Q&&!i&&(u=!0,n=Jt(t,!0,c,d)));const A=n&&!i?t:a;A.parentNode!==q&&q.replaceChildren(A);const v=!B.live&&!B.review&&!T;if(v!==j){j=v;for(const V of[t,a])V.style.cursor=v?"crosshair":"",V.style.touchAction=v?"none":"";E=G=null,R=0}B.viewWidth=N;const w=performance.now(),S=j&&w<R,h=s?w-s:0;h>0&&h<100&&B.live&&!T&&(l=h>22?l+1:Math.max(0,l-1),x=h<18.7?x+1:0,l>14&&r<3&&(r++,l=0,x=0),l>50&&!Q&&(u=!0,l=0,r=1),x>300&&r&&(r--,x=0));const F=Math.min(c?2.5:Math.min(2,Math.max(1.5,window.devicePixelRatio||1)),Math.sqrt(155e4/(N*U)));Pt(A,F*[1,.8,.6,.45][r]);const g=s&&!T?Math.min(.046,h*.001):0,L=B.live&&!T||S||v&&(A===t||!!B.check),P=B.review||S;if(v&&!S&&L&&(e(),!B.check&&!z&&s&&h<40))return;s=L?w:0;const W=Ii(B,k,o,m);if(S&&(W.brush=G,G=null,e(!0)),A===t){if(!Q&&B.input&&(B.trade||B.gap)&&!B.still){const V=k/B.bars;if(B.review){const ee=+B.playerSide,_=ee&&B.gap?B.sourceBar%1:0;Number.isFinite(_)&&m+_<1&&(W.snapshot={review:!0,key:si(B)[ee],phase:m+_})}else if(B.live){const ee=B.trade&&V>=.5?1:0;W.snapshot={key:2*B.firstBar+ee,phase:Rt(V,B)}}}n.draw(L,B.dark,g,W,P,r>=2)}else(z||W.hits.length||w-f>50)&&((!O||b!==c)&&(b=c,O=Di(c)),O(A,L,P,Math.min(.06,(w-f)*.001),W,B.dark),f=w)},dispose(){for(const q of[t,a])q.removeEventListener("pointerdown",y),q.removeEventListener("pointermove",y),q.removeEventListener("lostpointercapture",K);t.removeEventListener("webglcontextlost",D),t.removeEventListener("webglcontextrestored",Z),n?.dispose()}}}function Di(e){const t=e?312:172,a=e?56:96,n=t*a,i=document.createElement("canvas");i.width=t,i.height=a;const s=i.getContext("2d"),o=s.createImageData(t,a),r=()=>new Float32Array(n);let l=r(),x=r(),u=Array.from({length:7},r),f=u.map(r);const O=[[213,204,186],[255,174,30],[255,67,102],[20,210,248],[168,83,255]],b=r(),j=r();let E=0,G=.58;const R=r();function y(q,B,k,T,z,m,N=-1){const[U,c]=u,Q=u[3+N],d=q*t,A=B*a,v=k*a;for(let w=Math.max(1,Math.floor(A-3*v));w<=Math.min(a-2,A+3*v);w++)for(let S=Math.max(1,Math.floor(d-3*v));S<=Math.min(t-2,d+3*v);S++){const h=(S-d)/v,F=(w-A)/v,g=S+w*t,L=Math.exp(-h*h-F*F);U[g]+=L*a*(T-.55*F),c[g]+=L*a*(z+.55*h),Q[g]+=L*Math.abs(m),j[g]+=L*m*.9}}function K(q){const[B,k]=u;for(let T=t+1;T<n-t-1;T++)R[T]=B[T]-B[T-1]+k[T]-k[T-t];for(let T=0;T<9;T++){for(let z=t+1;z<n-t-1;z++)x[z]=.25*(l[z-1]+l[z+1]+l[z-t]+l[z+t]-R[z]);[l,x]=[x,l]}for(let T=t+1;T<n-t-1;T++)B[T]-=l[T+1]-l[T],k[T]-=l[T+t]-l[T];for(let T=1;T<a-1;T++)for(let z=1;z<t-1;z++){const m=z+T*t,N=Math.max(0,Math.min(t-1.01,z-q*B[m])),U=Math.max(0,Math.min(a-1.01,T-q*k[m])),c=N-(N|0),Q=U-(U|0),d=(N|0)+(U|0)*t;for(let A=0;A<u.length;A++){const v=u[A];f[A][m]=((v[d]*(1-c)+v[d+1]*c)*(1-Q)+(v[d+t]*(1-c)+v[d+t+1]*c)*Q)*(1-q*(A<2?.48:.69))}}[u,f]=[f,u]}let D=!1;function Z(){for(const q of[...u,...f,l,x])q.fill(0);for(let q=0;q<n;q++)b[q]=.18*Math.sin(q%t*.16)+.12*Math.cos(Math.floor(q/t)*.2);j.fill(0)}return Z(),(q,B,k,T,{hits:z,lit:m,excitation:N,brush:U,shape:c,motion:Q,strikes:d,lights:A,mood:v},w)=>{const S=q.getContext("2d");if(S){if(!B&&D&&!k&&Z(),D=B,B){for(let h=0;h<z.length;h+=4){const F=z[h],g=z[h+2],L=Math.abs(g),P=(.035+.098*L)*(1-.32*c[h/2]);y(F,z[h+1],P,(F>.93?-1:1)*(.65+2.25*L),(z[h+3]*2+c[h/2+1])*L,3*L,d[h/4])}U&&y(U[0],U[1],.095,U[2],U[3],1);for(let h=0;h<m.length;h+=3){const F=Math.abs(m[h+2]);y(m[h],m[h+1],.046+.068*Math.min(1,F),.24,.18+Q[h/3*2]*2,F*T*8,A[h/3])}K(Math.min(.04,T)),G+=(v[0]-G)*T*2.6,E+=T;for(let h=t+1;h<n-t-1;h++){const F=b[h-1]+b[h+1]+b[h-t]+b[h+t]-4*b[h],g=.28*Math.sin(h%t*.14-E*1.6+Math.floor(h/t)*.16);j[h]=(j[h]+T*((61+41*v[1])*F+g))*(1-T*.94)}for(let h=t+1;h<n-t-1;h++)b[h]+=T*j[h]}for(let h=0;h<n;h++){const F=4*h,g=1+Math.min(.95,Math.abs(b[h]))*(w?1:.41),L=w?22:139;let P=L+G*6,W=L+2,V=L-(w?1:5);for(let ee=0;ee<O.length;ee++){const _=u[ee+2][h];if(_<.001)continue;const H=ke(_*1.3);P+=H*(O[ee][0]-P),W+=H*(O[ee][1]-W),V+=H*(O[ee][2]-V)}o.data[F]=P*g,o.data[F+1]=W*g,o.data[F+2]=V*g,o.data[F+3]=255}s.putImageData(o,0,0),S.setTransform(1,0,0,-1,0,q.height),S.drawImage(i,0,0,q.width,q.height);for(let h=0;h<m.length;h+=3){const F=N[h/3*2],g=N[h/3*2+1],L=m[h]*q.width,P=m[h+1]*q.height,W=q.height*(.096+.139*g/(.018+F+g)),V=S.createRadialGradient(L,P,0,L,P,W),ee=O[1+A[h/3]],_=ke(F*1.4),H=ee.map(de=>Math.round(de+(255-de)*_));V.addColorStop(0,"rgba("+H+",1)"),V.addColorStop(.17,"rgba("+ee+",.94)"),V.addColorStop(1,"rgba("+ee+",0)"),S.globalAlpha=ke(F+.76*g),S.fillStyle=V,S.fillRect(L-W,P-W,2*W,2*W)}S.globalAlpha=1}}}function Pi(e,t,a,n){const i=e.clientWidth,s=e.clientHeight;if(!i||!s)return;const o=e.getContext("2d");if(!o)return;Pt(e,Math.min(3,Math.max(2,window.devicePixelRatio||1))),o.setTransform(e.width/i,0,0,e.height/s,0,0),o.clearRect(0,0,i,s);const{bars:r,beats:l,band:x,player:u,trade:f}=t,O=getComputedStyle(e),b=O.color;for(let G=0;G<r*l;G++){const R=Math.floor(i*G/(r*l)),y=G%l===0;!y&&i<r*l*7||(o.fillStyle=b,o.globalAlpha=y?.24:.14,o.fillRect(R,y?0:s*.28,1,y?s:s*.44),o.globalAlpha=.52,o.fillRect(R,s-(y?6:3),1,y?6:3))}!a&&f&&(o.globalAlpha=.48,o.fillStyle=b,o.fillRect(0,s-2,i*.5-2,2),o.fillRect(i*.5+2,s-2,i*.5-2,2)),o.globalAlpha=1,o.font="550 12px "+O.fontFamily,o.textBaseline="middle";let j=-1;const E=[...x,...u].sort((G,R)=>G.x-R.x);for(let G=0;G<E.length;G++){const R=E[G],y=R.t==null,K=(a?2.7:1.3)+It(R)*(a?2.3:1),D=Math.max(K,Math.min(i-K,R.x*i)),Z=Ai(R.midi)*s;if(o.beginPath(),R.midi==null?o.rect(D-1,Z-K*1.4,2,2.8*K):y?(o.moveTo(D,Z-K*1.25),o.lineTo(D+K*1.25,Z),o.lineTo(D,Z+K*1.25),o.lineTo(D-K*1.25,Z)):o.arc(D,Z,K,0,2*Math.PI),o.fillStyle=yt(R,t,R.x),o.fill(),a&&R.midi!=null&&i>560&&D>j){const q=ht(R),B=D+K+4+o.measureText(q).width;B+8<(E[G+1]?.x??1)*i&&(o.fillText(q,D+K+4,Z),j=B)}}}function _t(e,t,a,n){const i=e.held?a:e.end??e.x+.2/(n.beats*n.bars);return e.x<=t&&t<=Math.min(a,i)}function li(e,t,a,n,i=!1){const s=e.clientWidth,o=e.clientHeight;if(!s||!o)return;const r=e.getContext("2d");if(!r)return;Pt(e,Math.min(3,Math.max(2,window.devicePixelRatio||1))),r.setTransform(e.width/s,0,0,e.height/o,0,0),r.clearRect(0,0,s,o);const l=getComputedStyle(e),x=B=>l.getPropertyValue(B).trim(),u=o,f=s/2,O=i?u<56?3:17:parseFloat(x("--bar-top"))||20,b=t.trade?2:1,j=t.bars/b,E=j*t.beats,G=f/E,R=u>=86&&G>41,y=R?15:8,K=Math.max(4,u-O-y*2);t.viewWidth=s,r.font="500 12px "+l.fontFamily,r.textBaseline="middle";const D=(B,k,T,z,m,N)=>{r.globalAlpha=N,r.fillStyle=m,r.fillRect(B,k,T,z)};for(let B=0;B<2;B++){const k=B*f,T=B===+ct(t);if(i)for(let z=0;z<j;z++){const m=t.trade?z+B*j:z,N=k+z*G*t.beats;if(D(N,0,1,u,l.color,.24),O<16||G*t.beats<30||!(T||t.trade))continue;const U=t.live&&T&&m===t.index;r.globalAlpha=U?1:.73,r.fillText((U?t.chord:t.pairNames?.[B])||t.labels[m]||"·",N+5,9,G*t.beats-9)}if((t.live||t.review)&&T){const z=Math.min(E-1,Math.floor(n*E));D(k+z*G,0,G,u,l.color,.055)}for(let z=1;z<E;z++){if(z%t.beats===0)continue;const m=Math.round(k+z*G);D(m,O,1,u-O,l.color,.1),D(m,u-5,1,5,l.color,.35),G>=60&&O>20&&(r.globalAlpha=.58,r.fillText(String(1+z%t.beats),m+6,O/2))}if(K>=28){const z=O+y+K*mt(60);D(k,Math.floor(z),f,1,l.color,.068)}}r.font="580 "+(R?14:12)+"px "+l.fontFamily;const Z=[];for(const B of[t.band,t.player])for(const k of B){const T=B===t.player,z=+(t.trade&&k.x>=.5),m=T?f:0;if(t.trade&&T&&a>=.5&&!z)continue;const N=k.path?.[0]?.[1]||0,U=qt(k,t,T)*s,c=O+y+K*mt(N?k.midi+N:k.midi),Q=k.held?a:k.end??k.x,d=Math.max(U,m+f*Math.min(1,Math.min(k.memory?1:a,Q)*b-z)),A=yt(N?{midi:k.midi+N,track:k.track}:k,t,k.x),v=k.voices>1?.68:1-(k.rate||0)*.36,w=v*((R?4.2:2.7)+It(k)*(R?2.3:1.75)),S=(t.live||t.review)&&T===t.playerSide&&(!k.memory||t.reference||t.review)&&_t(k,(n+z)/b,k.memory?1:a,t);if(Z.push({x:U,y:c,end:d,r:w,ink:A,human:T,active:S,p:k,origin:m}),d-U<2||k.midi==null)continue;const h=(R?10:7)*v,F=k.track||t.track||[];if(k.path?.length>1&&d-U>2){const W=Math.min(k.memory?1:a,Q),V=se=>Math.min(d,Math.max(U,m+f*(se*b-z))),ee=se=>O+y+K*mt(k.midi+se);let _=U,H=c,de=A;const me=Z.at(-1);me.lo=me.hi=c,r.save(),r.lineJoin=r.lineCap="round";const J=()=>{r.strokeStyle=de,r.globalAlpha=k.memory?.14:S?.34:.22,r.lineWidth=h,r.stroke(),r.globalAlpha=k.memory?.61:.94,r.lineWidth=R?2.35:1.7,r.stroke(),r.beginPath(),r.moveTo(_,H)};r.beginPath(),r.moveTo(_,H);const ue=(se,pe,fe=!1)=>{const ye=Dt(k,rt(F,se),pe),Se=xt[ye]?.[+!!t.dark]||A,ve=V(se),he=ee(pe);Se!==de&&(_=fe?ve:(_+ve)*.5,H=fe?he:(H+he)*.5,r.lineTo(_,H),J(),de=Se),r.lineTo(ve,he),_=ve,H=he,me.lo=Math.min(me.lo,H),me.hi=Math.max(me.hi,H)};let ie=0;for(const[se,pe]of k.path){if(se>W)break;for(;ie<F.length&&F[ie].x<=se;){const fe=F[ie++].x;fe>k.x&&ue(fe,Je(k,fe),!0)}ue(se,pe)}for(;ie<F.length&&F[ie].x<=W;){const se=F[ie++].x;se>k.x&&ue(se,Je(k,se),!0)}ue(W,Je(k,W)),J(),S&&!t.review&&!k.memory&&(r.fillStyle=de,r.beginPath(),r.arc(_,H,R?3.6:2.45,0,2*Math.PI),r.fill()),r.restore();continue}r.save(),r.beginPath(),r.roundRect(U,c-h/2,d-U,h,Math.min(h/2,(d-U)/2)),r.clip();let g=U,L=A;const P=W=>{D(g,c-h/2,W-g,h,L,S?.68:k.memory?.21:.32),D(g,c-1,W-g,2,L,k.memory?.47:.74)};for(const W of F||[]){const V=m+f*(W.x*b-z);if(!(V<=g||W.x<=k.x)){if(V>=d)break;P(V),g=V,L=yt(k,t,W.x)}}P(d),r.restore()}const q=[];for(const{x:B,y:k,end:T,r:z,ink:m,human:N,active:U,p:c,origin:Q}of Z){const d=Math.max(Q+z+1,Math.min(Q+f-z-1,B));if(c.tones){const F=R?6:4;for(let g=0;g<c.tones.length;g++){const L=k+(g-(c.tones.length-1)*.5)*F,P=yt({midi:c.tones[g],track:c.track},t,c.x);D(d,L-1,Math.max(2,T-d),2,P,U?.79:.48),D(d-z*.64,L-1.6,z*1.28,3.2,P,c.memory?.66:1)}continue}if(U&&(r.globalAlpha=.18,r.fillStyle=m,r.beginPath(),r.arc(d,k,z+5,0,2*Math.PI),r.fill()),r.globalAlpha=c.memory&&!U?.63:1,r.beginPath(),c.tie?r.roundRect(d-z,k-1.6,z*2,3.2,1):c.midi==null?r.rect(d-1.4,k-6,2.8,12):N?(r.moveTo(d,k-z*1.24),r.lineTo(d+z*1.24,k),r.lineTo(d,k+z*1.24),r.lineTo(d-z*1.24,k),r.closePath()):r.arc(d,k,z,0,2*Math.PI),r.fillStyle=m,r.fill(),c.midi==null||c.repeat||u<55)continue;const A=ht(c),v=r.measureText(A).width,w=Math.max(Q+1,Math.min(Q+f-v-1,d-v/2)),S=w+v,h=R?[k-16,k+16]:[k-14,k+14];for(const F of h)if(!(F<O+5||F>u-6)&&!(Z.some(g=>g.p!==c&&Math.max(g.x+g.r,g.end)>w-2&&g.x-g.r<S+2&&F>(g.lo??g.y)-14&&F<(g.hi??g.y)+14)||q.some(g=>g.right>w-2&&g.left<S+2&&Math.abs(g.y-F)<14))){q.push({left:w,right:S,y:F,name:A,ink:m,alpha:r.globalAlpha});break}}for(const{left:B,y:k,name:T,ink:z,alpha:m}of q)r.globalAlpha=m,r.lineWidth=3,r.strokeStyle=x("--iv-raised")||x("--iv-paper"),r.strokeText(T,B,k),r.fillStyle=z,r.fillText(T,B,k)}function lt(e,t,a,n,i=!1){const s=i?e.lastElementChild:e.firstElementChild,o=i?s.previousElementSibling:e.lastElementChild,r=a.trade?(n+(t?.x>=.5?1:0))*.5:n,l=rt(t?.track||a.track,r),x=Lt(t,l),u=xt[x]?.[+!!a.dark]||"",f=x<0?"":Ci[(Math.round(t.midi)+12-l.root)%12],O=f?f+" over "+l.name:"";ge(o,i?f:O),s.title!==O&&(s.title=O),e.dataset.ink!==u&&(e.dataset.ink=u,s.style.color=o.style.color=u)}function ci(e,t,a){const n=(s,o,r)=>{const l=s.findLast(u=>u.x>=r&&(!u.memory||e.reference||e.review)&&_t(u,o,u.memory?1:t,e));if(!l?.path?.length)return l;const x=Je(l,o);return Math.abs(x)>.62?{...l,midi:l.midi+Math.round(x)}:l};if(!e.trade)return[n(e.band,a,0),n(e.player,a,0)];const i=t>=.5?.5:0;return[n(e.band,a/2,0),n(e.player,i+a/2,i)]}function di(e,t,a){const n=qe("input",{type:"range",min:0,max:1e4,step:1,value:0,class:"ir-scrub","aria-label":"Compare phrases",hidden:!0});a.plot.append(n),a.scrub=n;let i;const s=o=>{i?.id===o.pointerId&&(n.value=String(Math.round(1e4*ke((o.clientX-i.left)/i.width))),$e(e,t).wake(!0))};return n.addEventListener("pointerdown",o=>{if(o.button!==0||!o.isPrimary)return;o.preventDefault();const{left:r,width:l}=n.getBoundingClientRect();i={id:o.pointerId,width:l,left:r},n.focus({preventScroll:!0}),n.setPointerCapture(o.pointerId),s(o)}),n.addEventListener("pointermove",s),n.addEventListener("touchstart",o=>o.preventDefault(),{passive:!1}),n.addEventListener("lostpointercapture",()=>{i=null}),n.addEventListener("input",()=>$e(e,t).wake(!0)),n.addEventListener("keydown",o=>{if(!["ArrowLeft","ArrowRight"].includes(o.key)||!a.reply)return;o.preventDefault();const r=a.reply.score,l=[...r.band.map(x=>Nt(x,r,!1)),...r.player.filter(x=>!r.trade||x.x>=.5).map(x=>Nt(x,r,!0))].sort((x,u)=>x-u);n.value=String(o.key==="ArrowLeft"?l.findLast(x=>x<+n.value)??0:l.find(x=>x>+n.value)??1e4),$e(e,t).wake(!0)}),n}const Nt=(e,t,a)=>(a?5e3:0)+Math.min(4999,Math.ceil(Rt(e.x,t)*5e3)),Ut=e=>!!e?.arr?.scheduledReplies||e?.mark?.response?.mode==="responsive",ct=e=>e.live&&e.responsive?e.firstBar%2===1:e.playerSide;function pi(e,t){if(e.trade)return t>=.5;if(e.input&&e.steady)return!0;const a=e.player.findLast(i=>!i.memory),n=e.band.findLast(i=>!i.memory);return n?!!a&&(a.held||a.x>=n.x):!!a||!!(e.gap&&e.input)}function fi(e,t,a){return t?.turn?t.turn:e.input&&(e.gap||e.steady)?e.playerSide?"Player":a:null}function ui(e,t,a){const{beats:n,beat:i,bars:s,trade:o}=e;if(!o)return"Beat "+(i+1)+" of "+n;if(t.barInTurn!==s/2-1)return"Bar "+(t.barInTurn+1)+" · Beat "+(i+1);const r=n-i;return(t.turn==="Player"?a:"Player")+" in "+r+" beat"+(r===1?"":"s")}function vi(e,t){const a=t*e.bars/(e.trade?2:1),n=Math.floor(a),i=Math.floor(a*e.beats)%e.beats;return{bar:n,beat:i,label:"Bar "+(n+1)+" · Beat "+(i+1)}}const Vt=e=>e?e.tones?"Strum":e.midi==null?"Hit":ht(e):"–";let Xe;function $e(e,t){if(Xe?.state===t)return Xe;Xe?.dispose();const a=window.IntervalBand,n=window.matchMedia?.("(prefers-reduced-motion: reduce)");let i,s=0,o,r,l,x,u,f,O,b=ri(),j=!0,E,G=0,R,y,K=!1,D;const Z=window.ResizeObserver&&new ResizeObserver(()=>T(!0)),q=()=>{Z?.disconnect(),E?.dispose(),s&&cancelAnimationFrame(s),s=0,removeEventListener("iv:listen",m),removeEventListener("hashchange",B),Xe?.state===t&&(Xe=null)},B=()=>{(!e.view.isConnected||!e.jamShown?.())&&q()},k=()=>!!window.IntervalListen?.getDiagnostics?.().active;function T(d=!1){j||=d,!s&&window.requestAnimationFrame&&(s=requestAnimationFrame(c))}function z(d){(O!==d.mark||l!==d.arr)&&(O=d.mark,f=d.arr.marks.find(w=>w.bar===O.bar).t);const A=O.response;return(A?.turn?A.barInTurn+(A.turn==="Player"?A.span:0):Ut(d)?0:O.bar%4)+Math.min(.999999,ke((d.sec-f)/d.arr.barSec))}function m({detail:d}){const A=window.IntervalListen?.getDiagnostics?.();if(!A||!t.button?.isConnected)return;t.button.toggleAttribute("data-listening",A.active);const v=e.view.querySelector(".ir-livebar")?._refs;if(v&&(ge(v.inText,Kt()),v.meterWrap.hidden=!A.active,A.active&&(v.meterFill.style.width=Math.min(100,Math.round(A.rms*420))+"%")),d?.type==="state")b=ri(),y=null,r&&(r.player.length=0,r.reference=null,r.recalled=!1),R=null,E?.forget(),t.screen&&(t.screen.reply=null),Et(e,t),T(!0);else if(A.active&&d?.type==="frame"){if(y&&r?.check===y&&!e.bandOn()){const g=at(r),L=y.x+(performance.now()-y.start)*.001/g;(y.midi==null||y.release==null)&&(b(y,d,A.noiseFloor),ai(y,d)),y.midi==null?(ni(y,d,L,g),y.ringing===L&&(y.release=performance.now()+60)):y.release==null&&jt(y,d,L,g);return}if(!r?.live||!r.player.length)return;const w=a.transport?.position();if(!w?.mark||w.arr!==l||w.mark!==O)return;const S=r.player.at(-1);if(S.memory||!S.held&&S.midi!=null)return;const h=z(w)/r.bars,F=at(r);b(S,d,A.noiseFloor),ai(S,d),S.midi==null?Li(S,r.player.at(-2),d,h,F)||ni(S,d,h,F):jt(S,d,h,F)}else if(A.active&&(d?.type==="onset"||d?.type==="noteOn"||d?.type==="noteOff")){if(!e.bandOn()&&!e.bandStarting&&!e.pending?.listening&&!R){const _=performance.now();if(d.type==="noteOff")y?.midi===d.midi&&(y.release=_);else{const H=d.type==="noteOn"&&y&&y.midi==null&&_-y.start<85;if(d.type==="onset"&&y?.tones&&r?.check===y&&oi(y,d,y.x+(_-y.start)*.001/at(r),at(r)))return;const de=H?y.previous:y;H||(y={start:_,attack:d.t}),y.midi=d.type==="noteOn"?d.midi:null,y.v=ke(d.vel??.65),y.bright=d.bright,b(y,d,A.noiseFloor),y.release=y.midi==null?_+80:null,y.midi==null?y.previous=de?.midi!=null?de:void 0:(y.previous=null,y.tones=null,de&&bt(y,de,(y.start-de.start)*.001))}T(!0);return}const w=a.transport?.position();if(!w?.mark||w.inCountIn||!e.bandOn())return;const S=z(w),h=Math.floor(S);(w.arr!==l||h!==r?.index||w.mark.bar!==r?.bar)&&N(w,h);let F=S/r.bars,g=r.player;if(d.type==="noteOff"){const _=g.findLast(H=>H.held&&(H.lock??H.midi)===d.midi);_&&(_.end=Math.max(_.x,F),_.held=!1,_.offTime=d.t,T(!0));return}const L=d.type==="noteOn"&&Number.isFinite(d.midi)?d.midi:null;r.gap&&g[0]?.memory&&(R?.score===r&&(R.score={...r,pairNames:r.pairNames.slice(),band:r.band.slice()}),g=r.player=[],r.reference=null,r.recalled=!1,r.pairNames[1]=w.mark.name);const P=at(r);if(d.type==="onset"&&oi(g.at(-1),d,F,P))return;const W=L!=null&&g.length&&(g.at(-1).midi==null||g.at(-1).inferred)&&!g.at(-1).tones&&(F-g.at(-1).x)*P<.085?g.pop():null;if(W&&(F=W.x),L!=null){if(qi(g.at(-1),d,W,F,P))return;const _=g.findLast(H=>H.held&&(H.lock??H.midi)===L);_&&(_.held=!1,_.end=F)}const V=Object.assign(W||{},{x:F,midi:L,v:ke(d.vel??.65),held:L!=null,attack:d.t,hint:d.midi,level:d.rms,conf:d.conf,origin:d.exactMidi,bright:d.bright??W?.bright,chord:w.mark[Symbol.for("interval.visual.chord")]});L!=null&&W&&(V.inferred=!1,V.end=void 0),b(V,d,A.noiseFloor);const ee=g.at(-1);ee&&bt(V,ee,(F-ee.x)*P),g.push(V),g.length>128&&g.shift(),T(!0)}}function N(d,A){const v=d?.arr,w=d?.mark,S=w?.response,h=w?!!S?.turn:t.choice?.mode==="trade",F=!!v?.scheduledReplies,g=h?2*(S?.span||zt(t.choice).turn):Ut(d)?1:4,L=v?.beatsPerBar||t.previewBeats||4,P=v?v.bars||v.marks.at(-1).bar+1:0,W=S?.pass??(a.transport?.cycle||0)-(v&&v===a.transport?.prevArr?1:0),V=w?[S?.revision,W*P+w.bar-A,g,h].join("/"):null;if(!w||V!==o){o=V;const X=r;if(r={bars:g,beats:L,trade:h,gap:F,steady:S?.mode==="steady",live:!!w,firstBar:w?W*P+w.bar-A:0,responsive:Ut(d),band:[],player:[],labels:Array(g).fill("")},F){if(r.pairNames=[w.name,w.name],X?.gap&&k()){const I=X.player.filter(ae=>ae.held);if(I.length)r.player=I.map(ae=>({...ae,x:0,tie:!0,path:ae.bend?[[0,ae.bend]]:[],turn:null,steadyAt:0}));else for(const[ae,le]of["band","player"].entries()){const Ae=X[le].filter(Me=>!Me.memory);Ae.length&&(r[le]=Ae.map(Me=>({...Me,track:X.track,memory:!0})),r.pairNames[ae]=X.pairNames[ae])}}}else h&&X?.trade&&k()&&(r.player=X.player.filter(I=>I.held).map(I=>({...I,x:0,tie:!0,path:I.bend?[[0,I.bend]]:[],turn:null,steadyAt:0})));l=null,j=!0}if(r.index=A,r.bar=w?.bar,!w){const X=e.pending?.names||e.chords?.().map(le=>le.symbol)||[],I=!e.pending&&e.durs?.(),ae=e.pending?0:e.vamp?.()?e.pos.chord:e.changeBar?.(e.startAt||0).first||0;for(let le=0,Ae=0;le<g*4&&Ae<g&&X.length;le++){const Me=(ae+(e.vamp?.()?0:le))%X.length;r.labels[Math.floor(Ae)]||(r.labels[Math.floor(Ae)]=X[Me]),Ae+=I?.[Me]||1}r.track=[Qt({name:r.labels[0]},0)],y&&(y.x=h?.25:.5,r.check=y,r.player.push(y));return}if(v===l)return;l=v;const ee=f-A*v.barSec,_=A/g,H=ei(v,w.bar-A,g),de=Ri(v,ee,g,L);r.track&&A>0?(r.track=r.track.filter(X=>X.x<_).concat(H.filter(X=>X.x>=_)),de.set(r.levels.subarray(0,A*L*2))):r.track=H,r.levels=de,r.tempo=60/v.secPerBeat;for(const X of v.marks){const I=X.bar-w.bar+A;if(!(X.seg||I<0)&&(I<g&&(r.labels[I]=X.name),h&&P>0&&(a.transport.opts?.loop||a.transport.opts?.loopSong)))for(let ae=I+P;ae<g;ae+=P)r.labels[ae]=X.name}const me=ee+v.barSec*(h?g/2:g);if(v.scheduledReplies){if(x===v.scheduledReplies&&r.origin===ee)return;for(x=v.scheduledReplies,r.origin=ee,u=0;u<x.length&&x[u].t<ee-1e-4;)u++;return}const J=S?.partnerInst||v.brain?.v2?.partnerInst,ue=v.events.some(X=>X.partner),ie=v.events.filter(X=>(!h&&!ue||X.partner)&&X.t>=ee&&X.t<me&&(X.k==="on"||X.k==="pluck")&&Number.isFinite(X.n)&&X.v>0&&X.inst!=="drums"),se=J||["keys","synth","gtr","gtr2","bass"].find(X=>ie.some(I=>I.inst===X)),pe=new Map,fe=new Map,ye=new Map,Se=new Map,ve=new Map;let he=1/0;for(let X=v.events.length-1;X>=0;X--){const I=v.events[X];if(I.t<ee)break;if(!(I.inst!==se||I.t>me)){if(I.k==="damp")fe.set(I.s,I.t),ve.delete(I.s);else if(I.k==="bend"&&Number.isFinite(I.semi??I.semitones))ve.has(I.s)||ve.set(I.s,[]),ve.get(I.s).unshift(I);else if(I.k==="pluck"){ve.has(I.s)&&Se.set(I,ve.get(I.s)),ve.delete(I.s);const ae=fe.get(I.s);ae!=null&&ye.set(I,(ae-ee)/(v.barSec*g)),fe.set(I.s,I.t)}else if(I.k==="off")I.n===-1?he=I.t:pe.set(I.n,I.t);else if(I.k==="on"){const ae=Math.min(he,pe.get(I.n)??1/0);Number.isFinite(ae)&&ye.set(I,(ae-ee)/(v.barSec*g)),pe.set(I.n,I.t)}}}x=[];const Fe=g*v.barSec;for(const X of ie)if(X.inst===se){const I=(X.t-ee)/Fe,ae={t:X.t,x:I,midi:X.n,v:ke(X.v),end:ye.get(X),mute:X.mute};if(X.preBendSemi||Se.has(X)){const le=ae.path=[[I,X.preBendSemi||0]];X.preBendSemi&&le.push([I+(X.bendMs||85)*.001/Fe,0]);for(const Ae of Se.get(X)||[]){const Me=(Ae.t-ee)/Fe,Te=Je(ae,Me);for(;le.at(-1)?.[0]>Me;)le.pop();le.push([Me,Te],[Me+(Ae.glide??95)*.001/Fe,Ae.semi??Ae.semitones])}}ii(x,ae,Fe)}for(u=0;u<x.length&&x[u].x<=(r.band.at(-1)?.x??-1);)u++;j=!0}function U(d,A){const v=A.arr.barSec,w=d.t-r.origin;if(w<-1e-4||w>=v-1e-4)return;const S=w<1e-4?0:w/v;r.band[0]?.memory&&(r.band=[]),r.pairNames[0]=A.mark.name;const h=d.reference;if(h?.notes.length&&k()&&r.reference!==h.id&&!r.player.some(P=>!P.memory&&P.x>=S&&!P.tie)){r.reference=h.id,r.recalled=d.intent==="recall";const P=h.notes[0].beat,W=h.notes.at(-1).beat,V=Math.floor(P/r.beats),ee=W<(V+1)*r.beats?V*r.beats:P,_=A.arr.bars||A.arr.marks.at(-1).bar+1,H=A.arr.marks.find(J=>J.bar===V%_);r.sourceBar=ee/r.beats,r.pairNames[1]=H?.name||r.pairNames[1];const de=ei(A.arr,r.sourceBar,1),me=r.player;r.player=h.notes.map(J=>{const ue=(J.beat-ee)/r.beats;let ie;if(!r.recalled)for(const pe of me)pe.midi===J.midi&&Math.abs(pe.x-ue)*v<.085&&(!ie||Math.abs(pe.x-ue)<Math.abs(ie.x-ue))&&(ie=pe);const se=ie?.path?.map(([pe,fe])=>[pe-ie.x+ue,fe]);return{x:ue,end:Math.min(1,ue+J.dur/r.beats),midi:J.midi,v:ke(J.v??.65),intensity:ie?.intensity,bend:se?.length?ie.bend:J.bend,path:se,track:de,memory:!0}})}const F=r.origin,g=d[Symbol.for("interval.visual.touch")],L={t:d.t,x:S,midi:d.n,get end(){return(d.end-F)/v},v:ke(d.v),mute:g?.mute,recalled:d.intent==="recall",chord:A.mark[Symbol.for("interval.visual.chord")]};if(d.bend||g?.slide){const P=[[S,g?.slide||0]];if(g?.slide&&P.push([S+g.slideTime/v,0]),d.bend){const V=S+(g?.delay??.04)/v;P.push([V,0],[V+(g?.glide??.095)/v,d.bend])}const W=P.slice(0,g?.slide?2:1);Object.defineProperty(L,"path",{get:()=>d.bend?P:W})}ii(r.band,L,v)}function c(){s=0;const d=t.screen?.isConnected?t.screen:null,A=!d&&e.view.querySelector(".ir-livebar"),v=d||(A?.stage?.clientWidth?A:null),w=v?.plot||(A?.clientWidth?A._refs.plot:t.button?._plot);if((w!==i||v!==D)&&(Z?.disconnect(),i=w,D=v,w&&Z?.observe(w),(v||A)&&Z?.observe((v||A).stage),j=!0),!w?.isConnected){o=r=O=l=x=null;return}const S=st(e,t)?e.pending.listening&&a.previewing==="handoff":e.bandOn();y&&(S||e.bandStarting||y.release!=null&&performance.now()-y.release>900)&&(y=null,j=!0);const h=S&&a.transport?.position(),F=!!h?.mark&&!h.inCountIn;if((S&&!K||e.bandStarting||R&&(!k()||t.choice?.mode!==(R.score.gap?"responsive":"trade")||R.revision!==t.choice?.revision||!v))&&(R=null),S&&!K&&E?.forget(),K=S,v&&(v.reply=R),!S&&R&&v?.expanded){const{score:J,head:ue}=R,ie={...J,live:!1,review:!0};if(v.scrub.hidden){const fe=J.player.find(ye=>J.gap||ye.x>=.5);v.scrub.value=String(fe?Nt(fe,J,!0):0)}const se=Math.min(.999999,Number(v.scrub.value)/1e4);ie.playerSide=se>=.5;const pe=se*2%1;v.update(ie,null),v.compare(ie,ue,pe),j&&E&&E.draw(v.stage,ie,ue*ie.bars,!0,!0,pe),j=!1,w.removeAttribute("data-live"),w.toggleAttribute("data-review",!0),w.toggleAttribute("data-player",ie.playerSide),w.style.setProperty("--head",se*100+"%"),li(w.firstElementChild,ie,ue,pe,v===A),o=r=O=l=x=null;return}const g=e.view.closest(".iv")?.dataset.theme==="dark";if(!S&&v&&r&&!r.live&&!j&&!r.still&&E&&r.dark===g){E.draw(v.stage,r,0,!1,!1);return}const L=F?z(h):0,P=Math.floor(L);if((!F||h.arr!==l||P!==r?.index||h.mark.bar!==r?.bar)&&(N(F?h:null,P),j=!0),F)for(;u<x.length&&x[u].t<=h.sec;){const J=x[u++];x===h.arr.scheduledReplies?U(J,h):(J.chord=h.mark[Symbol.for("interval.visual.chord")],r.band.push(J)),j=!0}const W=n?.matches||e.view.closest(".iv")?.dataset.motion==="reduce",V=h?.inCountIn?Math.floor(Math.max(0,h.countInElapsed??h.sec)/h.arr.secPerBeat)%r.beats:Math.floor((L-P)*r.beats);(g!==r.dark||W!==r.still)&&(j=!0);const ee=F&&pi(r,L/r.bars),_=j||V!==r.beat||h?.mark?.name!==r.chord||ee!==r.playerSide;if(_){if(r.dark=g,r.still=W,r.beat=V,r.chord=h?.mark?.name,F){const J=h.arr.marks,ue=a.transport.opts?.loop||a.transport.opts?.loopSong;r.following=(J[J.indexOf(h.mark)+1]||ue&&J[0])?.name}r.input=k(),r.playerSide=F&&pi(r,L/r.bars),v?.update(r,h)}v&&(_||F&&!W)&&(E||=ji(T),E.draw(v.stage,r,L,W,_));const H=W?P+V/r.beats:L,de=v&&F,me=H*(r.trade?2:1)/r.bars%1;if(de&&v.expanded&&(r.input&&(r.trade&&r.player.some(J=>J.x>=.5)||r.gap&&r.reference&&r.band.length)&&(R?.score!==r&&(v.reply=R={score:r,revision:t.choice?.revision},E?.retain(r),t.notify?.(t.message)),R.head=L/r.bars),v.compare(r,L/r.bars,me)),(j||de&&(W?_:performance.now()-G>28))&&(v?li(w.firstElementChild,r,H/r.bars,me,v===A):Pi(w.firstElementChild,r,!!v,g),G=performance.now(),w.removeAttribute("data-review"),w.toggleAttribute("data-live",F),w.toggleAttribute("data-player",!!ct(r)),j=!1),F){const J=v&&!r.trade?(me+(ct(r)?1:0))*.5:H/r.bars;w.style.setProperty("--head",(100*J).toFixed(3)+"%"),W||T()}}addEventListener("iv:listen",m),addEventListener("hashchange",B);function Q(){window.requestAnimationFrame&&(s&&cancelAnimationFrame(s),j=!0,c())}return Xe={state:t,wake:T,mount:Q,dispose:q},Xe}function _i(e,t,a){const n=qe,{plot:i,turnEl:s}=e._refs,o=b=>n("span",null,n("span",null,b),n("span",{class:"ir-role"}),n("b",null,"–")),r=o("Band"),l=o("Player"),x=n("span",{class:"ir-counter"}),u=n("div",{class:"ir-fluid","aria-hidden":"true"}),f=n("div",{class:"ir-parts"},r,l);e.append(x,u,f),e.stage=u,e.plot=i,e.expanded=!0;const O=di(t,a,e);e.update=(b,j)=>{const E=j?.mark?.response,G=E?.partnerLabel||b.partner||St(t,window.IntervalBand,E);b.partner=G,e.toggleAttribute("data-aligned",!0),e.toggleAttribute("data-review",!!b.review),O.hidden=!b.review,i.setAttribute("aria-hidden",String(!b.review)),ge(r.firstElementChild,G);const R=b.live?(b.recalled?"Recall · ":"")+ui(b,E,G):j?.inCountIn?"Count-in · "+(b.beat+1):"";e.toggleAttribute("data-count",!!j?.inCountIn),ge(x,b.review?"":R),l.lastElementChild.toggleAttribute("data-off",!b.input),!b.live&&!b.review&&(lt(r,null,b,0,!0),lt(l,null,b,0,!0),ge(r.lastElementChild,"–"),ge(l.lastElementChild,b.input?Vt(b.check):"Input off")),e.liveTurn=b.live&&fi(b,E,G),r.toggleAttribute("data-active",e.liveTurn===G),l.toggleAttribute("data-active",e.liveTurn==="Player"),b.review?ge(s,"Drag to compare"):e.liveTurn&&(ge(s,e.liveTurn),s.setAttribute("data-turn",e.liveTurn))},e.compare=(b,j,E)=>{const G=ci(b,j,E);lt(r,G[0],b,E,!0),lt(l,b.input&&G[1],b,E,!0);const[R,y]=G.map(Vt);if(ge(r.lastElementChild,R),ge(l.lastElementChild,b.input?y:"Input off"),b.review){const{label:K}=vi(b,E);ge(x,""),O.setAttribute("aria-valuetext",(b.playerSide?"Player":b.partner)+" · "+K+" · "+b.partner+" "+R+" · Player "+y)}}}function Ni(e,t,a,n){const i=t.choice,s=!!window.IntervalListen?.getDiagnostics?.().active,o=!st(e,t)&&!t.study&&!e.writing?.()&&e.wmode!=="studio"&&!e.pending&&!!n&&(!!i?.mode||a?.mark?.response?.turn||s),r=e.view.querySelector(".ir-livebar");if(o&&!t.button._plot&&(t.button._plot=Bt("ir-pocket"),t.button.append(t.button._plot)),!o){t.button._plot?.remove(),t.button._plot=null,r&&(r.remove(),e.refitStage?.());return}let l=r;if(!l){const Z=qe("i",{"aria-hidden":"true"}),q=qe("span",{class:"ir-live-turn"}),B=qe("span",{class:"ir-live-pips","aria-hidden":"true"}),k=qe("span",{class:"ir-live-text"}),T=qe("span",{class:"ir-meter","aria-hidden":"true"},Z),z=qe("button",{type:"button",class:"ir-live-setup","data-k":"response-live-open",onclick:()=>{t.open?t.open():window.IVBandResponse(e,t,{l:qe})}},"Improvise"),m=Bt("ir-strip");l=qe("div",{class:"ir-livebar"},q,B,m,qe("span",{class:"ir-live-in"},T,k),z),q.setAttribute("role","status"),l._refs={turnEl:q,pipsEl:B,inText:k,meterFill:Z,meterWrap:T,plot:m},_i(l,e,t)}const x=e.view.querySelector(".ivj-subrow");x?l.parentNode!==x&&(x.append(l),e.refitStage?.()):(l.parentNode!==n.parentNode||l.nextElementSibling!==n)&&n.before(l);const{turnEl:u,pipsEl:f,inText:O,meterFill:b,meterWrap:j}=l._refs,E=a?.mark?.response,G=St(e,window.IntervalBand,E),R=E?.turn||a&&!a.inCountIn&&s&&l.stage?.clientWidth&&l.hasAttribute("data-aligned")&&l.liveTurn;if(!a&&l.hasAttribute?.("data-review"))ge(u,"Drag to compare");else if(R){const Z=R;u.textContent!==Z&&(u.textContent=Z),u.setAttribute("data-turn",R)}else i?.mode?(ge(u,window.ivReplyName(i)),u.removeAttribute("data-turn")):(u.textContent!=="Listening"&&(u.textContent="Listening"),u.removeAttribute("data-turn"));const y=E?.mode==="trade"&&E.span?E.span:0;y>0?(f.children.length!==y&&f.replaceChildren(...Array.from({length:y},()=>qe("i"))),Array.from(f.children).forEach((Z,q)=>Z.toggleAttribute("data-now",E.barInTurn===q)),f.hidden=!1):f.hidden=!0;const K=Kt();O.textContent!==K&&(O.textContent=K);const D=window.IntervalListen?.getDiagnostics?.()||null;j.hidden=!D?.active,D?.active&&(b.style.width=Math.min(100,Math.round((D.rms||0)*420))+"%")}function hi(e,t){if(!document.getElementById("iv-response-style")){const i=document.createElement("style");i.id="iv-response-style",i.textContent=bi,document.head.append(i)}t.looping=()=>st(e,t)||!e.songMode()||e.repeat()!=="off";let a,n;return t.paint=(i,s)=>{t.study&&(i?.mark!==a||!i)&&t.paintEnding?.();const o=st(e,t),r=s||e.view.querySelector(o?".is-band .is-track":".iv-jam-rail");(r!==n||i?.mark!==a)&&(wi(e,r,i,o),n=r,a=i?.mark),ki(t,i),Ni(e,t,i,r),$e(e,t).wake(),t.updateTransport?.()},Et(e,t),t}window.IVBandResponse=function(e,t,{l:a}){const n=window.IntervalBand,i=e.view.closest(".iv");if(!i||i.querySelector("dialog.iv-response"))return;const s=a("dialog",{class:"iv-response","aria-labelledby":"ir-title"});let o=!1;const[,,r,l,x,u]=At.find(m=>m[0]==="reply"),f={mode:r,space:l,variation:x,turn:u},O=!Object.hasOwn(t,"choice")&&!t.study&&!e.pending&&!e.playing&&!e.bandStarting;let b=!!t.choice?.guide;const j=()=>s.close(),E=(m,N,U,c,Q)=>{const d=m.startsWith("preset-")||m==="original",A=d||["play","play-here","done","expand"].includes(m),v=(m==="play-here"||m==="play")&&e.view.querySelector(".ir-fluid")?.clientWidth,w=m==="play-here"&&!v||m==="play"&&(v||o||e.pending)||d&&c;return a("button",{type:"button",class:[Q,A&&"iv-btn",w&&"is-primary"].filter(Boolean).join(" "),"data-k":"response-"+m,"aria-pressed":c==null?null:String(c),onclick:U},N)};function G(m,N){if(t!==e.responseState())return j();const U=t.revision=(t.revision||0)+1;m==="responsive"||m==="trade"?t.fullBand??=!!t.lesson:t.lesson||delete t.fullBand,m?t.choice={...zt({...t.choice||f,...N}),mode:m,revision:U,...t.study&&m==="steady"&&{guide:b}}:t.choice=null,Et(e,t),z()}$t||($t=!0,addEventListener("hashchange",xi));let R=null,y=null,K=null;const D=()=>{const m=window.IntervalListen?.getDiagnostics?.();return K?.dataset.duet==="true"&&!m?.active&&m?.status!=="starting"?m?.status==="denied"?"Input blocked. Allow microphone access to play a duet.":m?.status==="disconnected"?"Input disconnected. Reconnect to resume.":m?.status==="unsupported"||m?.error?"Input unavailable. Check the audio interface.":"Choose Audio input / mic to hear replies.":yi()},Z=()=>{if(K){const m=D();K.textContent!==m&&(K.textContent=m)}if(y){const m=window.IntervalListen?.getDiagnostics?.().rms||0,N=Math.min(100,Math.round(m*420))+"%";y.style.width!==N&&(y.style.width=N)}},q=()=>{R||!window.IntervalListen?.subscribe||(R=window.IntervalListen.subscribe(m=>{s.open&&(Z(),m?.type==="state"&&z())}))};He=window.IntervalListen?.getInput?.()||"";let B=0,k=!1;const T=async m=>{const N=++B;if(k=!1,m==="off"){try{window.IntervalListen?.stop?.()}catch{}z();return}try{const[U]=await Promise.all([mi(),n.ensureBandV2?.()]);if(N!==B||!s.open||document.hidden)return;q();const c=n.transport?.ctx||null,Q=(ut.find(w=>w[0]===vt)||ut[1])[2],d=!U.getDiagnostics().active&&!t.choice?.mode,A=t.revision,v=await U.connect("mic",c,null,{sensitivity:Q,deviceId:He});if(N!==B||!s.open||t!==e.responseState())return;v&&d&&A===t.revision&&!t.choice?.mode&&G(r,f),v&&["responsive","trade"].includes(t.choice?.mode)&&(t.fullBand??=!1);try{window.IntervalBandV2?.attachListen?.()}catch{}m==="mic"&&U.listAudioInputs&&(Mt=await U.listAudioInputs()),z()}catch{z()}};window.IntervalListen&&q();function z(){const m=document.activeElement?.dataset?.k,N=O&&t.choice===void 0,U=N?f:t.choice||{},c=U.mode,Q=zt(U),d=(p,$)=>a("div",{class:"ir-label"},p,$&&a("span",null,$)),A=(p,$)=>a("div",{class:"ir-options",role:"group","aria-label":p},$),v=(p,$,C)=>[d($),A($,C.map((te,ce)=>E(p+"-"+ce,te,()=>G(c,{[p]:ce}),Q[p]===ce)))],w=e.pending?.song||e.song?.(),S=w?.band.keys||n.prefs.players.keys,h=w?.band.gtr||n.prefs.players.gtr,F=w?.band.synth||n.prefs.players.synth,g=w?.meter||e.song()?.meter||"4/4",L=w?.style||n.prefs.style,{sub:P,beats:W}=n.gridFor(L,g);t.previewBeats=W;const V=window.IntervalListen?.getDiagnostics?.()||null,ee=c==="responsive"||c==="trade",_=ee&&!(t.fullBand??(t.study&&!V?.active)),H=w?.trackV2Id==="v2:low-tide",de=H||_||(n.getEngine?n.getEngine():"v2")!=="classic",me=_&&S.voice==="p_warm"&&!S.pack,J=t.voice||(me?"piano":S.voice),ue=de?!S?.on&&!F?.on&&!h?.on?ot.allOff:"":g!=="4/4"||P!==4&&!(L==="jazz"&&P===3)?ot.meter:!S.on||S.vol===0||!["ep","piano","moonlight","meta","p_warm"].includes(J)?ot.keys:"",ie=V?.active?V.mode:"off",se=_&&c==="responsive"&&!V?.active;K=a("p",{class:"ir-listen-status","data-k":"response-listen-status","data-duet":String(_&&c==="responsive")}),K.textContent=D(),y=a("i",{"aria-hidden":"true"});const pe=a("div",{class:"ir-listen-row"},a("div",{class:"ir-section-head"},a("h3",null,"Listen")),A("Listen",[E("listen-off","Off",()=>T("off"),ie==="off"),E("listen-mic","Audio input / mic",()=>T("mic"),ie==="mic")]),Mt.length||He?a("select",{class:"ir-device","data-k":"response-listen-device","aria-label":"Audio input device",onchange:p=>{He=p.target.value,window.IntervalListen?.setInput?.(He),ie==="mic"&&T("mic")}},a("option",{value:"",selected:!He||null},"Default input"),Mt.map(p=>a("option",{value:p.deviceId,selected:He===p.deviceId||null},p.label))):null,ie==="mic"?[d("Sensitivity",ut.find(p=>p[0]===vt)?.[1]||"Med"),A("Sensitivity",ut.map(([p,$,C])=>E("listen-gate-"+p,$,()=>{vt=p;try{window.IntervalListen?.setSensitivity?.(C)}catch{}z()},vt===p)))]:null,a("div",{class:"ir-listen-meta"},K,ie==="mic"?a("span",{class:"ir-meter","aria-hidden":"true"},y):null)),fe={jazz:"The piano answers the walking bass with short, swung chords.",funk:"Bass and keys share a syncopated figure, then leave a gap.",neosoul:"The keys carry a line through the changes and leave room for a reply."},ye=St(e,n,window.IntervalBand?.position?.()?.mark?.response,_),Se={steady:"Keep the pulse, with small changes in touch and release.",responsive:_?"Play a phrase. Listen for a solo reply in the gap.":H?"Play over the rolling chords. Leave a gap for the piano to answer.":ye==="Guitar"&&L==="funk"?"Play a short pickup. Leave a gap for a clipped guitar answer.":ye==="Guitar"&&L==="slowblues"?"Let a note ring, then leave room for the guitar to answer over the change.":fe[L]||"The band follows the changes and leaves gaps between phrases.",trade:`${ye} play${ye==="Keys"?"":"s"} first. Take the next ${Q.turn} bars.`},ve=a("p",{class:"ir-info",role:"status"}),he=()=>!!(e.bandStarting||e.pending?.listening||e.playing),Fe=A("Keys for this jam",[H?"piano":"","moonlight","meta","ep"].map(p=>{const $=E("voice-"+(p||"band"),p||me?n.KEYS_VOICES[p||"piano"]:"Band",()=>{he()||e.responseState()!==t||(t.voice=p||void 0,z())},p===(t.voice||(H?S.voice:"")));return!p&&!me&&($.title="Band · "+n.KEYS_VOICES[S.voice]),$}));Fe.classList.add("ir-voice");const X=d("Keys for this jam",n.KEYS_VOICES[J]||J),I=()=>{if(t!==e.responseState())return j(),!1;if(he()||!_)return!0;if(c==="responsive"&&!window.IntervalListen?.getDiagnostics?.().active){k=!0,o=!1,z();const p=s.querySelector('[data-k="response-listen-mic"]');return p?.focus(),p?.scrollIntoView({block:"nearest"}),!1}return t.fullBand=!1,N&&G(r,f),!0},ae=E("play","Play band",()=>{I()&&(o?ze.reply&&!he()&&(ze.reply=null,ze.removeAttribute("data-review"),ge(ve,"")):j(),e.primary(),o&&(t.updateTransport(),$e(e,t).wake(!0)))},null,"ir-play"),le=!o&&!e.pending&&E("play-here","Play here",()=>{he()||!I()||(o=!0,s.scrollTop=0,z(),s.querySelector('[data-k="response-play"]')?.focus({preventScroll:!0}),e.primary(),t.updateTransport?.(),$e(e,t).wake(!0))},null,"ir-play ir-play-here");t.updateTransport=()=>{const p=e.bandStarting?"Cancel start":he()?"Stop":e.pending?"Play preview":o?"Play band":"Play in Jam";if(!(ae.textContent===p&&ae.dataset.ready)){le&&(le.hidden=he()),ae.textContent=p,ae.toggleAttribute("data-stop",he()),ae.dataset.ready="1";for(const $ of Fe.children)$.disabled=he();X.lastChild.textContent=he()?"Stop to change":n.KEYS_VOICES[J]||J}};const Ae=At.find(([,,p,,,$])=>p===c&&(p!=="trade"||$===Q.turn)),Me=a("div",{class:"ir-presets",role:"group","aria-label":"Band response"},At.map(p=>{const[$,C,te,ce,Ee,re]=p,xe=H&&te==="responsive"?"Piano answers your gaps":H&&te==="trade"?re+" bars each":!_||te==="steady"?C:te==="trade"?re+" bars each":"Solo in your gaps";return E("preset-"+$,[window.ivReplyName({mode:te,turn:re}),a("small",null,xe)],()=>G(te,{space:ce,variation:Ee,turn:re}),p===Ae)}),E("original",["Original",a("small",null,"The arrangement as written")],()=>G(null),!c)),Te=w?.tempo||e.api.context.get().tempo,Qe=a("small",null,[w?.title||e.form().name,Te&&Te+" bpm",g].filter(Boolean).join(" · ")),Ne=a("span",{class:"ir-cue"}),we=a("span",{class:"ir-readout"}),Oe=a("b"),Ue=a("span"),De=a("div",{class:"ir-pips","aria-hidden":"true"}),Ve=a("div",{class:"ir-pulse"},a("div",{class:"ir-pair"},Oe,Ue),De),Y=a("div",{class:"ir-changes","aria-hidden":"true"}),nt=()=>a("output",{class:"ir-tone","aria-live":"off"},a("strong"),a("samp",{class:"ir-role"})),et=a("div",{class:"ir-palette","aria-label":"Note colors"},["Root","Third","Fifth","Other"].map(p=>a("span",null,p))),je=nt(),Pe=nt(),_e=a("div",{class:"ir-water"}),tt=Bt("ir-full"),Ke=a("div",{class:"ir-chart"}),Ze=E("expand",((p,$)=>a("span",{"aria-hidden":"true",html:window.IntervalIcons?.render(p,$)||""}))(o?"collapse":"fit",22),()=>{o=!o,s.scrollTop=0,z()},null,"ir-expand");Ze.title=o?"Show controls":"Expand visualizer",Ze.setAttribute("aria-label",Ze.title),Ze.setAttribute("aria-expanded",String(o));const ze=a("div",{class:"ir-screen"},a("header",null,a("div",null,a("h2",{id:"ir-title"},"Improvise"),Qe),Ve,a("div",{class:"ir-clock"},Ne,we),Ze),a("div",{class:"ir-art","aria-hidden":"true"},_e),a("div",{class:"ir-staff"},Y,tt,Ke));let wt;ze.plot=tt,ze.stage=_e,ze.expanded=o;const M=o&&di(e,t,ze),be=(p,$,C,te)=>{const ce=Vt($);return lt(p,$,C,te),ge(p.firstElementChild,ce),p.toggleAttribute("data-on",!!$),ce};ze.compare=(p,$,C)=>{const[te,ce]=ci(p,$,C),Ee=p.partner||ye,re=be(je,te,p,C),xe=be(Pe,ce,p,C);if(p.review){const{bar:Le,beat:Ge,label:it}=vi(p,C);ge(ve,"Drag to compare"),ge(we,it),ge(Oe,p.pairNames?.[0]||p.labels[Le]||""),ge(Ue,p.pairNames?.[1]||p.labels[Le+p.bars/2]||""),Array.from(De.children).forEach((We,dt)=>{We.toggleAttribute("data-current",dt===Ge),We.toggleAttribute("data-past",dt<Ge)}),M.setAttribute("aria-valuetext",(p.playerSide?"Player":Ee)+" · "+it+" · "+Ee+" "+re+" · Player "+xe)}},ze.update=(p,$)=>{o&&Array.from(et.children).forEach((Ce,Re)=>{Ce.style.color=xt[Re][+!!p.dark]});const{live:C,bars:te,trade:ce,labels:Ee,index:re,beat:xe,beats:Le,chord:Ge}=p,it=$?.mark?.response,We=ce||p.gap?it?.partnerLabel||p.partner||ye:_||H?ye:"Band";p.partner=We,ze.toggleAttribute("data-match",o&&(C||p.review)),ze.toggleAttribute("data-review",!!p.review),M&&(M.hidden=!p.review),tt.setAttribute("aria-hidden",String(!p.review));const dt=[We,ce,te,Le,C,p.input,!!p.review].join("/");dt!==wt&&(wt=dt,ze.toggleAttribute("data-aligned",!0),ze.style?.setProperty?.("--span",ce?te/2:te),De.replaceChildren(...Array.from({length:Le},()=>a("i"))),Y.replaceChildren(...Array.from({length:ce?te:2*te},()=>a("span"))),Ke.toggleAttribute("data-trade",ce),Ke.replaceChildren(...[We,"Player"].map((Ce,Re)=>a("span",{"data-part":Ce},a("b",null,Ce,Re?Pe:je,ce?a("small",null,Re&&C&&!p.input?"Input off":te/2+" bars"):Re&&!p.input?a("small",null,"Input off"):null,a("em")),ce&&Array.from({length:te/2},()=>a("i",{"aria-hidden":"true"})))))),Array.from(Y.children).forEach((Ce,Re)=>{const kt=C&&re===Re%te&&(ce||Re>=te===ct(p)),Yt=p.pairNames?.[Re]||kt&&Ge||Ee[Re%te];ge(Ce,Yt||"·"),Ce.toggleAttribute("data-now",kt)});const Gt=fi(p,it,We);for(const Ce of Ke.children){const Re=C&&Gt===Ce.dataset.part,kt=Ce.dataset.part==="Player"?p.player:p.band;ge(Ce.querySelector("em"),ht(kt.at(-1))),Ce.toggleAttribute("data-active",Re),Ce.querySelectorAll("i").forEach((Yt,Vi)=>Yt.toggleAttribute("data-now",Re&&it.barInTurn===Vi))}const pt=!!$?.inCountIn,gi=C?Ge:Ee[0],Wt=C?p.following:Ee[1];ge(Oe,gi||""),ge(Ue,Wt&&Wt!==gi?Wt:"");for(const[Ce,Re]of Array.from(De.children).entries())Re.toggleAttribute("data-current",(C||pt)&&Ce===xe),Re.toggleAttribute("data-past",(C||pt)&&Ce<xe);ge(Ne,p.review?"Last reply":C?Gt||"Band":pt?"Count-in":e.bandStarting?"Loading":"Preview"),ge(we,C?ui(p,it,We):pt?"Beat "+(xe+1)+" of "+Le:ce?We+" first":p.input?"Listening":"Chart"),ze.toggleAttribute("data-count",pt),ze.toggleAttribute("data-live",C),ze.toggleAttribute("data-player",C&&(p.responsive?ct(p):Gt==="Player")),ze.setAttribute("aria-label",p.review?"Last reply":C?Ne.textContent+" · "+Ge+" · "+we.textContent:"Preview · "+Ee.filter(Boolean).join(", "))},t.screen=ze,t.notify=p=>{if(t.updateTransport(),ze.hasAttribute("data-review"))ge(ve,"Drag to compare");else if(o&&c==="trade"&&t.turn&&p?.startsWith(t.turn+" · ")){const C=window.IntervalListen?.getDiagnostics?.()?.active?"Audio":"Input off";ge(ve,C+" · "+(ze.reply?"Stop to compare":Q.turn+" bars each"))}else k&&se&&!he()?ge(ve,"Select Audio input / mic to start."):ge(ve,p||c&&ue||"")};const oe=a("div",{class:"ir-section"},a("div",{class:"ir-section-head"},a("h3",null,"Band response")),a("div",{class:"ir-setting"},d("Backing"),A("Backing",[E("duet","Duet",()=>{t.fullBand=!1,N||!ee?G(r,f):z()},_),E("full-band",H?"Soft piano":"Full band",()=>{t.fullBand=!0,N?G(r,f):z()},!_)])),Me,t.canGuide&&c==="steady"&&a("div",{class:"ir-setting"},d("Guide line"),A("Guide line",[!0,!1].map(p=>E("guide-"+(p?"on":"off"),p?"Piano":"Off",()=>{b=p,G(c)},b===p)))),a("p",{class:"ir-explain"},Se[c]||"The band plays the original arrangement.")),ne=a("div",{class:"ir-section"},pe,!de||ye==="Keys"||ye==="Piano"?[X,Fe]:null,c&&a("div",{class:"ir-setting"},v("space","Space",["Close","Balanced","Open"])),c&&a("div",{class:"ir-setting"},v("variation","Variation",["Low","Medium","High"])));s.toggleAttribute("data-expanded",o),s.replaceChildren(...window.IVRoom?.on&&e.wmode==="band"?e.bandHead():[],ze,...o?[]:[a("div",{class:"ir-main"},oe,ne)],a("footer",null,!o&&c&&E("reset","Reset",()=>s.querySelector(".ir-presets [aria-pressed=true]").click(),null,"ir-link"),ve,E("done","Done",j,null,"ir-done"),ae,le||null,o&&et)),s.open&&$e(e,t).mount(),t.notify(t.message),m&&s.querySelector('[data-k="'+CSS.escape(m)+'"]')?.focus({preventScroll:!0})}hi(e,t),z(),s.addEventListener("click",m=>{if(m.target!==s)return;const N=s.getBoundingClientRect();(m.clientX<N.left||m.clientX>N.right||m.clientY<N.top||m.clientY>N.bottom)&&j()}),s.addEventListener("close",()=>{B++,window.IntervalListen?.getState?.().status==="starting"&&window.IntervalListen.stop(),R&&(R(),R=null),t.notify=t.updateTransport=t.screen=null,Xe?.state===t&&Xe.wake(!0),removeEventListener("hashchange",j),s.remove(),t.button.isConnected&&t.button.focus({preventScroll:!0}),e.repliesClosed?.()},{once:!0}),addEventListener("hashchange",j),i.append(s),window.IVRoom?.dock(s,"replies")||s.showModal(),$e(e,t).mount(),s.querySelector(".ir-presets [aria-pressed=true]").focus({preventScroll:!0})};function Ui(e,t,a,n=!1){if(!t.study)return;const i=window.IntervalBand,s=e.pending,o=s?.song||e.song(),r=o?.sections?.[0];if(e.writing()||e.wmode==="studio"||!r||o.sections.length!==1||!/^I V vi (IV|iv)$/.test(i.sectionTokens(r).join(" "))||!r.chords[3]?.[0]||(s?s.params.step!=="transfer":!e.songMode()||e.vamp()||i.getSpice()!==0))return;const l=e.phoneStage()&&(e.api.room?.form||!e.lying()&&innerHeight>705);if(n&&(s||l))return;const x=!n&&(s?e.view.querySelector(".is-band .is-track"):l?e.view.querySelector(".iv-jam-rail"):e.view.closest(".iv")?.querySelector(".iv-dock.is-jam .ivj-dock-cue"));if(!n&&(!x||e.view.querySelector(".ir-ending")))return;const u=r.chords[3][0].q==="min",f=s?["F","Fm"]:i.changeNames(["IV","iv"],e.api.context.get().tonic,o.key.mode),O=a("span",{role:"status"}),b=(R,y)=>{if(e.responseState()!==t||s!==e.pending||s?.saving||e.bandStarting||!s&&o!==e.song()||s?.listening&&i.previewing!=="handoff")return;const K=D=>{D.sections[0].chords[3][0].q=R,(D.title==="Clear Morning"||D.title==="Clear Morning · Minor ending")&&(D.title=R==="min"?"Clear Morning · Minor ending":"Clear Morning")};if(r.chords[3][0].q!==R){if(s)K(o),s.names[3]=f[+(R==="min")],s.listening&&i.updateLoop({song:o},!0),e.render();else if(e.editSong(K,null,!0)===!1)return}!s&&!e.playing&&e.hearToken(R==="min"?"iv":"IV"),e.view.closest(".iv")?.querySelector('[data-k="'+y.dataset.k+'"]')?.focus({preventScroll:!0})},j=f.map((R,y)=>a("button",{type:"button",disabled:!!s?.saving,"data-k":y?"jam-ending-min":"jam-ending-maj","aria-pressed":String(!!y===u),onclick:K=>b(y?"min":"maj",K.currentTarget)},R)),E=a("div",{class:"ir-ending",role:"group","aria-label":"Ending"},a("b",null,"Ending"),...j,O),G=()=>{const y=(s?s.listening&&i.previewing==="handoff":e.songPlaying())&&i.soundingMarks()?.find(Z=>Z.bi===3),K=!!y&&y.chord.q==="min"!==u,D=K?t.looping()?"Next pass":"Next play":f[0]==="F"?u?"A → A♭ → G":"A → A → G":"";O.textContent!==D&&(O.textContent=D),E.toggleAttribute("data-queued",K)};if(t.paintEnding=()=>{E.isConnected&&G()},G(),n)return E;s||l?x.before(E):(x.querySelector(".ir-ending")?.remove(),x.prepend(E))}window.IVBandResponse.bindState=hi,window.IVBandResponse.ending=Ui})();
