(()=>{const xt={steady:"Steady",responsive:"Short replies",trade:"Trade"},Bt=[["reply","Short replies","Band answers your gaps","responsive",1,2,2],["twos","Trade twos","2 bars band · 2 bars you","trade",2,1,2],["fours","Trade fours","4 bars band · 4 bars you","trade",1,2,4],["space","Room to play","Steady · open backing","steady",2,0,2]],Qt="interval.response.v1",Je=e=>({space:[0,1,2].includes(e?.space)?e.space:1,variation:[0,1,2].includes(e?.variation)?e.variation:1,turn:e?.turn===4?4:2}),pt={keys:"Select piano or electric piano and enable Keys in Write › Band.",allOff:"Enable Keys, Synth, or Guitar in Write › Band.",meter:"Choose a straight 4/4 groove or Jazz Swing for band response.",figure:"The written break takes priority on this pass."};let yt=null,ei=!1,Ot=[],Qe="";const bt=[["low","Low",.65],["med","Med",1],["high","High",1.55]];let wt="med";const Ai=()=>{if(window.IntervalListen){try{window.IntervalBandV2?.attachListen?.()}catch{}return Promise.resolve(window.IntervalListen)}return yt||(yt=new Promise((e,t)=>{const a=document.createElement("script");a.src=new URL("listen-worklet.js",document.baseURI).href,a.onload=()=>{try{window.IntervalBandV2?.attachListen?.()}catch{}e(window.IntervalListen)},a.onerror=n=>{yt=null,t(n)},document.head.appendChild(a)})),yt},zi=()=>{if(!/^#\/jam(?:$|[/?])/.test(location.hash))try{window.IntervalListen?.stop?.()}catch{}},Ft=(e,t,a,n=!1)=>{if(a?.partnerLabel)return a.partnerLabel;const i=e.pending?.song||e.song?.(),s=String(i?.style||t?.prefs?.style||"pop").toLowerCase(),o=/metal|heavy|thrash|djent|thall|nwobhm|death|prog|punk|hardcore|stoner|doom/.test(s),r=i?.band||t?.prefs?.players||{},l=r.keys,x=r.gtr,v=r.synth;return!n&&!e.responseState?.()?.voice&&t?.mods?.arranger?.guitarStudy(i)?.lead||o&&x?.on!==!1&&x?.voice!=="uke"&&x?.voice!=="baritone"?"Guitar":l?.on!==!1&&l?.voice!=="strings"?i?.trackV2Id==="v2:low-tide"?"Piano":"Keys":v?.on?"Synth":x?.on!==!1&&x?.voice!=="uke"&&x?.voice!=="baritone"?"Guitar":"Keys"},Mi=()=>{const e=window.IntervalListen,t=e?.getDiagnostics?e.getDiagnostics():null;if(!t||!t.active)return t&&t.status==="denied"?"Input blocked — allow access in your browser, or play chart-led":t&&t.status==="unsupported"?"Input unavailable in this browser — chart-led":t&&t.status==="disconnected"?"Input disconnected · Chart-led":t&&t.status==="starting"?"Opening input…":"Chart-led · Input off. Choose a microphone or audio interface to play live.";const a=t.deviceLabel||"Audio",n=window.IntervalBandV2?.status?.()?.liveAdapt,i=n?.dynamicLevel==="soft"?" · Soft":n?.dynamicLevel==="push"?" · Push":"",s=t.mode==="mic"&&t.rms>.72?" · Clipping — lower gain":"",o=n?.partnerIntent&&n.partnerIntent!=="listen"?" · "+n.partnerIntent[0].toUpperCase()+n.partnerIntent.slice(1):"";return t.lastNoteName?`Listening (${a}) · Heard ${t.lastNoteName}${i}${s}${o}`:t.onsetsHeard>0?`Listening (${a}) · Rhythm / chords${i}${s}${o}`:`Listening (${a}) · Play to cue the band${s}`},ti=()=>{const e=window.IntervalListen,t=e?.getDiagnostics?e.getDiagnostics():null;if(!t||!t.active)return"Input off";const a="Audio";return t.lastNoteName?`${a} · Heard ${t.lastNoteName}`:t.onsetsHeard>0?`${a} · Rhythm / chords`:`${a} · Play to cue`},Si=`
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
  `;function Ei(e,t,a,n){const i=a?.mark?.response?.turn&&window.IntervalBand.soundingMarks();if(!t||!i&&!t.hasAttribute("data-trade"))return;const s=new Set;if(i)if(!n&&e.vamp())a.mark.response.turn==="Player"&&s.add(e.pos.chord);else if(!n&&e.songMode()){const o=new Set;for(const r of i)r.si===a.mark.si&&r.response?.turn==="Player"&&o.add(r.bi*2+r.seg);e.cells().forEach(({bar:r,half:l},x)=>{o.has(r*2+l)&&s.add(x)})}else{const o=n?0:e.bandFirst||0;i.forEach((r,l)=>{r.response?.turn==="Player"&&s.add(n?r.bi:(o+l)%t.children.length)})}t.toggleAttribute("data-trade",!!i),Array.from(t.children).forEach((o,r)=>{const l=s.has(r);o.toggleAttribute("data-answer",l),o.toggleAttribute("data-start",l&&!s.has(r-1)),o.toggleAttribute("data-end",l&&!s.has(r+1));const x=n?o:o.querySelector("button");l?x?.setAttribute("aria-description","Player"):x?.getAttribute("aria-description")==="Player"&&x.removeAttribute("aria-description")})}function Ti(e,t){const a=t?.mark?.response,n=e.choice,i=t&&!t.counting&&((n?.revision||0)!==(a?.revision||0)||n?.mode!==a?.mode),s=a?.turn,o=a?.next&&t.beat===t.beats-1,r=o?a.next+" next":s,l=n?.guide&&(a?.guide??e.canGuide),x=r||(i?"Queued":a?.reason?"Original":l?"Guide":e.lesson?"Improvise":xt[n?.mode]||"Improvise"),v=e.button,p=i?e.looping()?"Queued for the next pass.":"Queued for the next Play.":"",O=p||pt[a?.reason]||(n?.guide&&!l?"The piano guide follows the four practice chords.":"")||(s?s+" · "+a.span+" bars"+(o?" · "+r:""):"");(v.dataset.label!==x||e.message!==O)&&(v.dataset.label=x,v.querySelector(".iv-btn-t").textContent=x,v.setAttribute("aria-label","Band response · "+x+(p&&s?" · "+p:"")),v.toggleAttribute("data-turn",!!s),v.toggleAttribute("data-queued",!!i),v.title=p||pt[a?.reason]||"Band response"),v.toggleAttribute("data-active",!!(n?.mode&&!a?.reason)),v.toggleAttribute("data-listening",!!window.IntervalListen?.getDiagnostics?.().active);const y=!i&&a?.mode==="trade"?a.barInTurn:null;(e.message!==O||e.turn!==s||e.current!==y)&&(e.current=y,e.turn=s,e.message=O,e.notify?.(O))}const ft=(e,t)=>e.pending?.response===t;function Ct(e,t){const a=ft(e,t)?e.pending.listening&&window.IntervalBand.previewing==="handoff":e.bandOn();t.paint(a&&window.IntervalBand.position())}function Ce(e,t,...a){const n=document.createElement(e);if(t)for(const[i,s]of Object.entries(t))s==null||s===!1||(i==="class"?n.className=s:i.startsWith("on")&&typeof s=="function"?n.addEventListener(i.slice(2),s):n.setAttribute(i,s===!0?"":String(s)));for(const i of a.flat())i==null||i===!1||n.append(i instanceof Node?i:document.createTextNode(String(i)));return n}const ye=(e,t)=>{e.textContent!==t&&(e.textContent=t)},ke=e=>Math.max(0,Math.min(1,e)),qt=e=>e*e*(3-2*e),ji=e=>e==null?.52:.51-.36*Math.tanh((e-62)/14),kt=e=>{if(!e)return"";if(e.midi==null)return"Attack";const t=Math.round(e.midi);return["C","C♯","D","E♭","E","F","F♯","G","A♭","A","B♭","B"][t%12]+(Math.floor(t/12)-1)};function Rt(e){return Ce("span",{class:"ir-plot "+e,"aria-hidden":"true"},Ce("canvas"),Ce("i"))}const Bi=`#version 300 es
    out vec2 uv;
    void main(){
      uv=vec2(gl_VertexID==1 ? 2. : 0.,gl_VertexID==2 ? 2. : 0.);
      gl_Position=vec4(uv*2.-1.,0.,1.);
    }`,Oi=`#version 300 es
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
  `,Lt=`
    float nu(float rho){
      float f=rho/(.48+rho);
      return .000016+.00118*f*f;
    }
  `,Re=36,ii=`
    const vec2 tiles=vec2(6.,${Re/6}.);
    vec2 plane(vec2 xy,float i){
      vec2 tile=vec2(mod(i,tiles.x),floor(i/tiles.x));
      return (tile+clamp(xy,.5/cells.xy,1.-.5/cells.xy))/tiles;
    }
  `,Be=ii+`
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
  `,We=Be+`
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
  `,At=`
    const vec2 sight=vec2(-.113,.342);
    const float bottom=.84;
    const float clearDepth=.181;
    vec3 incidentEye(){
      vec2 k=1.333*normalize(vec3(sight,1.)).xy;
      return vec3(k,-sqrt(1.-dot(k,k)));
    }
    vec2 slopeOf(vec3 ray){return ray.xy/max(.18,-ray.z);}
  `,It=At+`
    vec3 direction(int layer,vec2 point){
      // Integrate the finite overhead reflector with a fan of directions.
      // Reproject from the same patch for the bed and submerged receivers.
      vec2 slope=layer==0?vec2(0.):layer==1?vec2(.201,-.108):
                 layer==2?vec2(-.331,.189):layer==3?vec2(-.053,-.19):vec2(.082,.35);
      if(layer>0)slope+=vec2(.29,.34)*(point-.5);
      return normalize(vec3(slope,1.));
    }
  `,Fi=We+It+`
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
      for(int j=0;j<${Re/3};j++){
        float ds;
        vec2 mid=p+1.5*k/sqrt(max(.25,water*water-dot(k,k)));
        vec4 m=texture(B,plane(mid/cells.xy,cells.z-2.-3.*float(j)));
        if(any(lessThan(mid,vec2(0.)))||any(greaterThan(mid,cells.xy)))m=vec4(0.);
        p+=travel(k,m,3.,ds);
        column+=ds*m.rg;
        // Retain the actual intersection and transmittance halfway
        // through the pigment. A roll can bend or screen part of a ray.
        if(j==${Re/6-1})bend=vec4(p/cells.xy-start,exp(-thickness(column).rb));
      }
      float height=bottom+h;
      float dz=bottom-clearDepth-cells.z/cells.y;
      vec2 heading=k/sqrt(max(.25,water*water-dot(k,k)));
      vec2 hit=p/cells.xy+shape*(dz*heading-(bottom-centre)*sight);
      vec3 absorb=thickness(column)+vec3(.38,.17,.08)*height*length(vec3(heading,1.));
      frag=vec4(hit-start,flux*exp(-absorb.rb));
      launch=vec4(q-start,flux,h);
    }`,Dt=At+`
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
  `,ri=`
    vec4 currents(vec2 p){
      vec4 v=texture(B,p);
      return vec4(.87*v.xy+.62*v.zw,.46*v.xy-.31*v.zw)*dt/grid.xyxy;
    }
    vec4 trace(vec4 path){
      return uv.xyxy-vec4(currents(uv-.5*path.xy).xy,currents(uv-.5*path.zw).zw);
    }
  `,Ci={origin:`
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
    }`,waterCarry:ri+`
    void main(){
      vec4 from=trace(currents(uv));
      frag=vec4(texture(A,from.xy).r,texture(A,from.zw).g,0.,1.);
    }`,waterCorrect:ri+`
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
    }`,viscous:Lt+`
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
    }`,ripple:Be+Lt+`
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
    }`,drift:Be+Lt+`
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
    }`,medium:We+`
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
    }`,illuminate:We+`
    void main(){
      vec3 target=cell();
      vec2 xy=target.xy-target.z*slant;
      vec2 k=water*normalize(vec3(slant,1.)).xy;
      vec2 column=vec2(0.);
      for(int j=0;j<${Re};j++){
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
    }`,focus:We+`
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
    }`,scatter:We+At+`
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
    }`,interlight:We+`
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
    }`,shape:Be+At+`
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
    }`,escaping:We+`
    void main(){
      vec3 light=vec3(0.),through=vec3(1.);
      for(int z=0;z<${Re};z++){
        vec2 p=plane(uv,float(z));
        vec4 s=texture(C,p);
        vec3 transmission=exp(-thickness(texture(D,p).rg));
        if(z>=${Re/2})through*=transmission;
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
    }`,paths:Fi,caustics:`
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
    }`,rest:Dt+`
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
    }`,liquid:We+Dt+`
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
      for(int j=${Re-1};j>=0;j--){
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
        if(j==${Re*3/4})entry=p/cells.xy;
        if(j==${Re/4})exitPoint=p/cells.xy;
        if(j==${Re/2}){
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
    }`,display:Dt+`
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
    }`},qi=`#version 300 es
    precision highp float;
    uniform highp sampler2D A;
    uniform vec3 cells;
    flat out vec2 tile;
    out vec2 uv, mass;
    ${ii}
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
    }`,Ri=`#version 300 es
    precision highp float;
    uniform highp sampler2D A,B,C,D,E;
    uniform vec2 grid;
    uniform vec3 cells;
    out vec2 uv;
    flat out vec3 power;
    flat out vec2 tile;
    flat out float halfLength;
    ${It}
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
    }`,Li=`#version 300 es
    precision highp float;
    uniform highp sampler2D A;
    uniform vec2 grid;
    uniform vec3 cells;
    out vec2 uv;
    out vec3 transmission;
    flat out int layer;
    ${It}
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
    }`,Ii=`#version 300 es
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
    }`;function ai(e,t,a,n){const i=e.getContext("webgl2",{antialias:!1,alpha:!0,depth:!1,powerPreference:"high-performance",premultipliedAlpha:!1});if(!i?.getExtension("EXT_color_buffer_float"))return null;const s=[],o=[],r=[],l=()=>{i.useProgram(null),s.forEach(M=>i.deleteProgram(M)),o.forEach(M=>i.deleteFramebuffer(M)),r.forEach(M=>i.deleteTexture(M))};function x(M,te){const ce=i.createProgram();s.push(ce);const re=M==="scatterBeam"?Ri:M==="returned"?Li:M==="caustics"?Ii:M==="focus"?qi:Bi,ae=Oi+(t?`#define COMPACT
`:"")+te;for(const[xe,H]of[[i.VERTEX_SHADER,re],[i.FRAGMENT_SHADER,ae]]){const Ae=i.createShader(xe);i.shaderSource(Ae,H),i.compileShader(Ae),i.attachShader(ce,Ae),i.deleteShader(Ae)}return i.linkProgram(ce),ce}function v(M,te,ce){const re=i.createTexture(),ae=i.createFramebuffer();r.push(re),o.push(ae),i.bindTexture(i.TEXTURE_2D,re),i.texStorage2D(i.TEXTURE_2D,1,ce,M,te);const xe=ce===i.R16F?i.NEAREST:i.LINEAR;if(i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,xe),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MAG_FILTER,xe),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE),i.bindFramebuffer(i.FRAMEBUFFER,ae),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,re,0),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw Error("Fluid texture unavailable");return{tex:re,fb:ae,w:M,h:te}}const p={},O=t?72:a?120:Math.min(192,Math.round(Math.sqrt(56600/n))),y=Math.round(O*n),N=()=>v(y,O,i.RG16F),C=()=>v(y,O,i.R16F),X=t?3:a?4:5,S=()=>v(y*X,O*X,i.RGBA16F),m=a?78:Math.min(130,Math.round(Math.sqrt(33700/n))),Z=Math.round(m*n),D=(M=i.RGBA16F)=>v(Z*6,m*(Re/6),M);let P,j,B,k,A,F,L,$,z,d,K,c,b,u,w,T,f,E,g,I,_,U,G,J,Y=0,Q=[.58,.09,0],ne,fe,ee,ue,ie,de,pe,ge,Te,Se,he,Me,Ee,R,V,le;const ve=[],we=[];try{const M=["origin","current","waterCarry","waterCorrect","swell","surfaceFlow","ripple","curl","move","viscous","divergence","jacobi","project","carry","pigment"],te=Object.entries(Ci).filter(([ae])=>t?M.includes(ae)||ae==="display":ae!=="display").map(([ae,xe])=>[ae,x(ae,xe)]);for(const[ae,xe]of te){if(!i.getProgramParameter(xe,i.LINK_STATUS)){const Ae=i.getAttachedShaders(xe)?.map(h=>i.getShaderInfoLog(h)).join(" ");throw Error(ae+" "+i.getProgramInfoLog(xe)+" "+Ae)}const H=Ae=>i.getUniformLocation(xe,Ae);i.useProgram(xe),["A","B","C","D","E","tones","bed","surfaceLight"].forEach((Ae,h)=>i.uniform1i(H(Ae),h)),ae==="move"&&i.uniform1i(H("predictor"),5),ae==="liquid"&&(i.uniform1i(H("shafts"),8),i.uniform1i(H("concentration"),9),i.uniform1i(H("reflection"),10)),i.uniform2f(H("grid"),y,O),i.uniform3f(H("cells"),Z,m,Re),p[ae]={prog:xe,mood:H("mood"),roles:H("roles"),strikes:H("strikes[0]"),lights:H("lights[0]"),dt:H("dt"),count:H("count"),notes:H("notes[0]"),grid:H("grid"),playing:H("playing"),night:H("night"),brush:H("brush"),rings:H("rings"),voices:H("voices[0]"),shape:H("strokeShape[0]"),motion:H("stringMotion[0]"),excitation:H("excitation[0]"),inflection:H("inflection[0]"),sweep:H("sweep[0]"),exchange:H("exchange"),elapsed:H("elapsed")}}P=N(),j=N(),B=N(),k=C(),A=C(),F=C(),L=S(),$=S(),z=S(),b=S();const ce=t?2:4,re=()=>v(y*ce,O*ce,i.RG16F);if(w=re(),T=re(),f=re(),E=re(),d=v(y,O,i.RGBA16F),K=v(y,O,i.RGBA16F),!t){if(u=v(y*4,O*4,i.RGBA16F),_=v(y*2+1,5*(O*2+1),i.RGBA16F),U=v(_.w,_.h,i.RGBA16F),G=v(_.w,_.h,i.RGBA16F),i.bindFramebuffer(i.FRAMEBUFFER,_.fb),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT1,i.TEXTURE_2D,U.tex,0),i.framebufferTexture2D(i.FRAMEBUFFER,i.COLOR_ATTACHMENT2,i.TEXTURE_2D,G.tex,0),i.drawBuffers([i.COLOR_ATTACHMENT0,i.COLOR_ATTACHMENT1,i.COLOR_ATTACHMENT2]),i.checkFramebufferStatus(i.FRAMEBUFFER)!==i.FRAMEBUFFER_COMPLETE)throw Error("Fluid light paths unavailable");J=v(y*4,O*6,i.RGBA16F),c=v(y*2,O*2,i.RG16F),ee=D(),ue=D(),ie=D(i.R16F),ne=[D(),D()],fe=D(),de=D(i.R16F),pe=D(i.R16F);const ae=Z*12<=i.getParameter(i.MAX_TEXTURE_SIZE)?2:1,xe=()=>v(Z*6*ae,m*(Re/6)*ae,i.RGBA16F);ge=xe(),Te=xe(),Se=xe(),he=D(),Me=D(),Ee=D(),R=D(),V=D(),g=D(),I=D(),le=v(y*4,O*4,i.RGBA16F);for(let H=1;H<=7;H++){const Ae=Math.max(2,le.w>>H),h=Math.max(2,le.h>>H);ve.push(v(Ae,h,i.RGBA16F)),H<7&&we.push(v(Ae,h,i.RGBA16F))}}}catch(M){return console.warn("Improvise",M.message),l(),null}let be,je,$e,Ke=!1,ze,Le=!1,Ue=0,Ie=5;function De(M){i.bindFramebuffer(i.FRAMEBUFFER,M.fb),i.clear(i.COLOR_BUFFER_BIT)}function W(M,te,...ce){i.useProgram(M.prog),i.bindFramebuffer(i.FRAMEBUFFER,te?.fb||null);const re=M===p.paths?(O*2+1)*Ie:te?.h;i.viewport(0,0,te?.w||e.width,re||e.height);for(let ae=0;ae<ce.length;ae++)i.activeTexture(i.TEXTURE0+ae),i.bindTexture(i.TEXTURE_2D,ce[ae].tex);te||i.uniform2f(M.grid,e.width,e.height),M.night&&i.uniform1f(M.night,+$e),M.playing&&i.uniform1f(M.playing,ze.playing?1:0),M.dt&&i.uniform1f(M.dt,be),M.elapsed&&i.uniform1f(M.elapsed,Ue),M.brush&&i.uniform4f(M.brush,...ze.brush||[0,0,0,0]),M.count&&(i.uniform1i(M.count,je.length/4),je.length&&i.uniform4fv(M.notes,je),M.shape&&je.length&&i.uniform2fv(M.shape,ze.shape)),M.rings&&(i.uniform1i(M.rings,ze.lit.length/3),ze.lit.length&&(i.uniform3fv(M.voices,ze.lit),M.inflection&&i.uniform2fv(M.inflection,ze.bends),M.sweep&&i.uniform2fv(M.sweep,ze.sweep),M.motion&&i.uniform2fv(M.motion,ze.motion),M.excitation&&i.uniform2fv(M.excitation,ze.excitation))),M.mood&&i.uniform3f(M.mood,...Q),M.roles&&i.uniform1i(M.roles,Y),M.strikes&&je.length&&i.uniform1fv(M.strikes,ze.strikes),M.lights&&ze.lit.length&&i.uniform1fv(M.lights,ze.lights),M.exchange&&i.uniform3f(M.exchange,ze.handoff,ze.tension,+Le),M===p.focus||M===p.caustics||M===p.returned||M===p.scatterBeam?(M!==p.returned&&i.clear(i.COLOR_BUFFER_BIT),i.enable(i.BLEND),i.blendFunc(i.ONE,i.ONE),M===p.scatterBeam?i.drawArraysInstanced(i.TRIANGLES,0,6,y*O*6*(Ie===5?2:1)):M!==p.focus?i.drawArraysInstanced(i.TRIANGLES,0,6,y*O*4*(M===p.returned?Ie:1)):i.drawArrays(i.TRIANGLES,0,Z*m*Re*6),i.disable(i.BLEND)):i.drawArrays(i.TRIANGLES,0,3)}function Ze(M,te){W(p.divergence,F,te);for(let ce=0;ce<M;ce++)W(p.jacobi,A,k,F),[k,A]=[A,k];W(p.project,P,te,k)}function nt(M,te){W(p.curl,F,P),t||W(p.predict,B,P),W(p.move,j,P,F,t?d:ee,d,T,B);let ce=j;if(!te)for(let re=0;re<(t?2:4);re++){const ae=re%2?B:P;W(p.viscous,ae,j,ce,L),ce=ae}Ze(M,ce),W(p.current,K,P,d),W(p.waterCarry,f,T,K),W(p.waterCorrect,E,T,K,f,w),[T,E]=[E,T],!te&&(W(p.carry,z,L,P,d),W(p.pigment,$,L,P,z,d,T),[L,$]=[$,L],Y=1,W(p.carry,z,b,P,d),W(p.pigment,$,b,P,z,d,T),[b,$]=[$,b],Y=0)}const qe=[],_e=Math.min(170,Math.round(Math.sqrt(56e3/n))),Ne=Math.min(500,i.getParameter(i.MAX_TEXTURE_SIZE)>>3,Math.round(_e*n)),ot=48;let st=[],vt=!1;function lt(){for(const{pic:M}of qe)i.deleteFramebuffer(M.fb),i.deleteTexture(M.tex),o.splice(o.indexOf(M.fb),1),r.splice(r.indexOf(M.tex),1);qe.length=0,st=[]}function ct(M,te,ce){if(vt)return;let re=qe.at(-1);if(re?.key!==M){if(qe.length===4){const Ae=qe.findIndex(h=>!st.includes(h.key));re=qe.splice(Ae,1)[0]}else try{re={pic:v(Ne*8,_e*6,i.RGBA8)}}catch{vt=!0,lt(),i.bindFramebuffer(i.FRAMEBUFFER,null);return}re.key=M,re.times=[],qe.push(re)}const ae=Math.min(ot-1,Math.floor(ke(te)*ot));if(re.times[ae]!=null&&!ce)return;re.times[ae]=te;const xe=ae%8*Ne,H=Math.floor(ae/8)*_e;i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,re.pic.fb),i.blitFramebuffer(0,0,e.width,e.height,xe,H,xe+Ne,H+_e,i.COLOR_BUFFER_BIT,i.LINEAR),i.bindFramebuffer(i.FRAMEBUFFER,null)}function Tt(M,te){const ce=qe.find(Ae=>Ae.key===M);if(!ce)return!1;let re=-1,ae=1;if(ce.times.forEach((Ae,h)=>{const se=Math.abs(te-Ae);se<ae&&(ae=se,re=h)}),ae>2/ot)return!1;const xe=re%8*Ne,H=Math.floor(re/8)*_e;return i.bindFramebuffer(i.READ_FRAMEBUFFER,ce.pic.fb),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.blitFramebuffer(xe,H,xe+Ne,H+_e,0,0,e.width,e.height,i.COLOR_BUFFER_BIT,i.LINEAR),i.bindFramebuffer(i.FRAMEBUFFER,null),!0}return{wide:a,compact:t,aspect:n,forget:lt,retain(M){st=M},draw(M,te,ce,re,ae,xe){const H=re.snapshot;if(H?.review&&Tt(H.key,H.phase))return;Le=$e===void 0,Ue=Le?0:Ue+ce,$e=te,be=ce,ze=re,je=re.hits;const Ae=re.mood;if(Le)Q=Ae.slice();else if(!ae||M)for(let q=0;q<3;q++){const oe=q===0?2.6:q===1&&Ae[q]>Q[q]?6.5:2.25;Q[q]+=(Ae[q]-Q[q])*(1-Math.exp(-ce*oe))}if(Le&&(W(p.origin,w),W(p.origin,T),W(p.swell,d,T),De(P),De(k)),Le||Ke&&!re.playing&&!ae){for(const q of t?[L,b]:[L,b,ee,de,ge,g,...ne])De(q);Ke=!1}const h=M&&(ce||je.length||ze.brush),se=!re.playing&&!ae;if(h){const q=se||t||xe||ze.brush?1:Math.min(2,Math.ceil(ce/.024)||1);be=ce/q;for(let oe=0;oe<q;oe++)nt(se?10:t||xe?12:q>1?16:22,se),je=[];be=ce,je=re.hits}if(h&&!se){if(!t){W(p.curl3,he,ee),W(p.drift,ue,ee,P,ge,d,he),W(p.viscous3,he,ue),W(p.viscous3,ue,he),W(p.flux,ie,ue);for(let q=0;q<(xe?6:12);q++)W(p.pressure3,pe,de,ie),[de,pe]=[pe,de];W(p.project3,ee,ue,de);for(let q=0;q<2;q++)Y=q,W(p.ancestry,fe,ne[q],ee),[ne[q],fe]=[fe,ne[q]];Y=0}Ke=!0}if(!t&&!se&&(Le||h||!Ke)&&(W(p.advect3,Se,ge,ee),W(p.suspend,Te,ge,ee,L,Se),[ge,Te]=[Te,ge],W(p.pigment3,I,g,ee,b,ge),[g,I]=[I,g],W(p.fibres,Se,ge,ee,L,...ne),W(p.medium,Me,Se,T),W(p.illuminate,ue,Me)),h){W(p.surfaceFlow,K,d,P),[d,K]=[K,d];const q=Math.max(1,Math.ceil(ce*O*.266/.43));be=ce/q;for(let oe=0;oe<q;oe++)W(p.ripple,K,d,t?P:ee,L,P),[d,K]=[K,d],je=[]}if(t)W(p.display,null,L,d,b,T);else{if(W(p.surface,c,L,d),W(p.caustics,u,c),se)W(p.rest,le,c,u);else{W(p.focus,Ee,ue),W(p.scatter,R,Se,Ee,g,u),W(p.interlight,I,R,Me);let oe=I;for(let me=0;me<(xe?2:4);me++){const Pe=me%2?he:V;W(p.diffuse,Pe,I,oe),oe=Pe}W(p.radiance,V,I,oe,Se),W(p.shape,Te,Se,V,Me),W(p.escaping,ve[1],L,b,V,Me);for(let me=2;me<ve.length;me++)W(p.shrink,ve[me],ve[me-1]);W(p.incident,we[1],ve[2],ve[3],ve[4],ve[5],ve[6]),Ie=xe?3:5,W(p.paths,_,c,Me),W(p.returned,u,_,we[1],ve[2],ve[4]),W(p.scatterBeam,J,_,U,ve[1],we[1],G),W(p.liquid,le,L,c,Me,Te,Ee,b,u,we[1],J,Se,ve[1])}let q=le;for(const oe of ve)W(q===le?p.luminous:p.shrink,oe,q),q=oe;for(let oe=we.length-1;oe>=0;oe--)W(p.spread,we[oe],ve[oe],q),q=we[oe];W(p.resolve,null,le,q),H&&!H.review&&ct(H.key,H.phase,re.hits.length>0)}},dispose:l}}const zt=e=>e==null?.5:.5-.5*Math.tanh((e-62)/11.5),Pt=(e,t)=>e*(t.trade?2:1)%1;function _t(e,t,a){const n=Math.min(.045,6.5/Math.max(1,t.viewWidth));return(a?.5:0)+Math.min(.5-n,Math.max(n,.5*Pt(e.x,t)))}const Di=["Root","Minor second","Second","Minor third","Major third","Fourth","Tritone","Fifth","Minor sixth","Sixth","Minor seventh","Major seventh"],Mt=[["#935500","#ffca66"],["#b42a52","#ff8c9e"],["#006e80","#52deea"],["#7440ae","#c8a2ff"]];function ni(e,t){const a=e?.name||"",n=/^([A-G])([#♯b♭]?)/.exec(a);if(!n)return{x:t,name:a};const i=({C:0,D:2,E:4,F:5,G:7,A:9,B:11}[n[1]]+({"♯":1,"#":1,"♭":-1,b:-1}[n[2]]||0)+12)%12,s=e[Symbol.for("interval.visual.chord")],o=a.slice(n[0].length).split("/")[0],r=s?.length?s.includes((i+3)%12)&&!s.includes((i+4)%12):/^(m(?!aj)|min|dim|ø|°|−|-)/.test(o),l=/sus|^5$/.test(o),x=l?-1:r?3:4,v=/dim|ø|°|[b♭]5/.test(o)?6:/aug|\+|[#♯]5/.test(o)?8:7,p=r?0:l?.49:1,O=v!==7?.94:l?.56:/^7|^9|^13/.test(o)?.43:.06;return{x:t,name:a,root:i,third:x,fifth:v,pcs:s,colour:p,strain:O}}function it(e,t){return e?.findLast(a=>a.x<=t+1e-8)}function Nt(e,t){if(e?.midi==null||t?.root==null)return-1;const a=(Math.round(e.midi)+12-t.root)%12;return a===0?0:a===t.third?1:a===t.fifth?2:3}function St(e,t,a){const n=Nt(e,it(e.track||t.track,a));return Mt[n]?.[+!!t.dark]||(t.dark?"#c5cdd4":"#505963")}function oi(e,t,a){const n=e.bars||e.marks.at(-1).bar+1,i=[];let s;for(const o of e.marks){o.seg||(s=o.t);const r=(o.t-s)/e.barSec;let l=(o.bar-Math.floor(t)+n)%n;for(;l<a+t%1;l+=n){const x=(l+r-t%1)/a;x<1&&i.push(ni(o,x))}}return i.sort((o,r)=>o.x-r.x)}function Pi(e,t,a,n){const i=new Float32Array(a*n*2);for(const s of e.events){if(s.t<t)continue;const o=Math.floor((s.t-t)*n*2/e.barSec+1e-6);if(o>=i.length)break;s.v>0&&(s.k==="on"||s.k==="pluck"||s.k==="hit"||s.k==="drum")&&(i[o]+=Math.min(1,s.v)**2)}return i}const rt=e=>e.bars*e.beats*(e.check?.start!=null?.5:60/(e.tempo||92)),si=e=>.5+(.5-zt(e))*.68;function Et(e,t,a){if(Number.isFinite(e.attack)&&Number.isFinite(t?.attack)&&(a=e.attack-t.attack),e.midi==null||t?.midi==null||t.memory||a<0||a>.52)return;const n=e.midi-t.midi;if(!n&&a<=.205)e.repeat=t.repeat===1?-1:1,e.rate=ke((.225-a)/.145);else if(n){const i=Math.sign(n)===Math.sign(t.direction),s=1-.68*qt(ke((a-.17)/.35));e.direction=Math.tanh(n/4)*s,i&&(e.direction=Math.tanh(e.direction+t.direction*.74))}}function li(e,t,a){const n=e.at(-1);if(n&&!n.memory&&!n.tie&&n.midi!=null&&t.midi!=null&&(t.x-(n.unison??n.x))*a<.026&&t.x>=n.x){const i=n.unison??n.x;let s=e.length-1;for(;s>0&&e[s-1].unison===i;)s--;const o=e.slice(s);if(o.some(r=>r.midi===t.midi))return;o.push(t),o.sort((r,l)=>r.midi-l.midi),o.forEach((r,l)=>{r.unison=i,r.voices=o.length,r.fan=2*l/(o.length-1)-1,r.direction=r.repeat=r.rate=0})}else Et(t,n,n?(t.x-n.x)*a:1/0);e.push(t)}function ci(){const e=[];let t,a,n=-30,i=17;function s(o){if(e.length===32&&e.shift(),e.push(o),e.length<4)return;const r=e.slice().sort((O,y)=>O-y),l=Math.max(1,Math.floor(r.length*.2)),x=r[l],v=r[r.length-1-l],p=Math.max(9,Math.min(22,.62*(v-x)));n+=Math.max(-3,Math.min(3,((x+v)*.5-n)*.35)),i+=(p-i)*.35}return(o,r,l)=>{const x=r.t??performance.now()*.001;if(r.type==="frame"){if(o!==t||x-a>.065||r.silenceSec>0)return}else o!==t&&(t?.attackDb!=null&&(t.midi!=null||t.tones)&&s(t.attackDb),t=o,a=x);const v=r.attackRms??r.rms;if(!(v>0)||!Number.isFinite(v)||v<=(o.attackPeak||0))return;const p=Number.isFinite(l)?Math.max(0,l):0;v<2*p||(o.attackPeak=v,o.attackDb=10*Math.log10(Math.max(1e-10,v*v-p*p)),o.intensity=.5+.5*Math.tanh(1.19*(o.attackDb-n)/i))}}const Ut=e=>e.intensity??e.v;function di(e,t){if(!(t.rms>0)||!Number.isFinite(t.rms)||t.silenceSec>0)return;const a=e.attackPeak?Math.sqrt(t.rms/e.attackPeak):1.9*Math.sqrt(t.rms)/Math.max(.18,e.v),n=Math.min(1.48,Math.max(.14,a)),i=e.gain??1;e.gain=i+(n-i)*(n>i?.46:.28)}function Vt(e,t,a,n){if(!e||e.midi==null||t.poly||!(t.conf>.68)||t.silenceSec>0||!Number.isFinite(t.bendSemis)||Math.abs(t.bendSemis)>24||a<e.x)return;const s=e.path?.at(-1)?.[0]??e.x;if(a<s)return;const o=e.bend||0,r=e.shift||0;let l=t.bendSemis+r;if(t.t!=null&&(e.sampleTime=t.t,e.level=t.rms,e.trust=t.conf),Math.abs(l-o)>Math.min(7,Math.max(3.5,75*(a-Math.max(s,e.steadyAt??s))*n))&&!(e.pendingPitch!=null&&Math.abs(e.pendingPitch-l)<1.5)){e.pendingPitch=l;return}if(e.pendingPitch=null,Math.abs(l)<(o?.055:.1)&&(l=0),Math.abs(l-o)<.042){e.steadyAt=a;return}const x=e.path||=[[e.x,0]],v=Math.max(s,e.steadyAt??s,a-.05/n);v>s&&x.push([v,o]),x.length>=192&&x.splice(1,96,...x.slice(1,97).filter((O,y)=>y%2)),x.push([a,l]),e.bend=l;const p=Math.sign(l-o);e.slope&&p!==e.slope&&Math.abs(l-o)>.065&&(e.turn=a),Math.abs(l-o)>.065&&(e.slope=p)}function _i(e,t,a,n,i){if(!e||t.t==null||t.t!==e.offTime||!Number.isFinite(t.exactMidi)||!(e.trust>.91&&t.t-e.sampleTime<.052&&e.level>0)||a&&(a.attack!==t.t||!(a.conf>.91)))return!1;const s=t.exactMidi-e.origin-(e.shift||0),o=(e.bend||0)-(e.shift||0),r=s-o,l=t.vel/Math.min(1,1.9*Math.sqrt(e.level));return Math.abs(o)>.19&&Math.abs(s)<3&&Math.abs(s)>.5&&s*o>0&&Math.abs(r)<1.75&&Math.sign(s)*r>-.15&&l>=.72&&l<1.12?(e.lock=t.midi,e.shift=t.exactMidi-e.origin,e.held=!0,e.end=e.offTime=void 0,Vt(e,{bendSemis:0,conf:1},n,i),!0):!1}function et(e,t){const a=e.path;if(!a?.length)return e.bend||0;let n=a.length-1;for(;n>0&&a[n][0]>t;)n--;const[i,s]=a[n],o=a[n+1];return!o||i>=t?s:s+(o[1]-s)*(t-i)/(o[0]-i)}function pi(e,t,a,n){if(!e||e.midi!=null||t.silenceSec>0||!t.chroma||a<e.x||(a-(e.ringing??e.x))*n>.18)return;const i=t.chroma,s=Math.max(...i);if(!(s>.12)||i.length!==12)return;const o=[];for(let l=0;l<12;l++)i[l]>=s*.47&&i[l]>=i[(l+11)%12]&&i[l]>i[(l+1)%12]&&o.push(l);const r=o.filter(l=>e.peaks?.includes(l));e.peaks=o,!(!t.poly||r.length<2)&&((!e.tones||(a-e.x)*n<.18&&r.length>e.tones.length)&&(e.tones=r.sort((l,x)=>i[x]-i[l]).slice(0,4).sort((l,x)=>l-x)),e.rms=t.rms,e.ringing=a,e.end=a+.06/n)}function Ni(e,t,a,n,i){return!t?.held||e.midi!=null||e.tones||a.poly||a.silenceSec>0||!((n-e.x)*i<.084&&(e.x-t.x)*i<.204&&e.hint===t.midi&&Math.abs(a.midi-t.midi)<.26&&e.conf>.76&&a.conf>.93&&a.rms>e.level*1.22&&a.t-e.attack>.027)?!1:(t.held=!1,t.end=e.x,e.midi=t.midi,e.v=ke(Math.sqrt(a.rms)*1.9),e.held=!0,e.origin=a.midi,e.inferred=!0,Et(e,t,(e.x-t.x)*i),!0)}function fi(e,t,a,n){return e?.tones&&t.poly&&(a-e.ringing)*n<.105&&t.rms<=e.rms*1.34}function Xt(e,t,a){return Nt(a&&Math.abs(a)>.62?{midi:e.midi+a}:e,t)}function Ui(e,t,a,n){const i=[],s=[],o=[],r=[],l=[],x=[],v=[],p=[],O=[],y=e.bars*e.beats,N=e.check,C=N?N.x+(performance.now()-N.start)*.002/y:t/e.bars,X=(.5-C)*y,S=e.trade&&e.live?X>0?-qt(ke(1-X/2)):qt(ke(1-(1-C)*y/2)):0;let m=0,Z=0;const D=rt(e),P=e.playerSide?[e.player,e.band]:[e.band,e.player];for(let A=0;A<2;A++)for(const F of P){const L=F===e.player,$=L?-1:1;for(let z=F.length-1;z>=0;z--){const d=F[z],K=(C-d.x)*y;if((K<0||d.memory)&&!e.review)continue;const c=N?N.release==null?C:d.x+(N.release-N.start)*.002/y:d.held?C:d.end??d.x+.16/y,b=Math.max(0,(C-c)*y);if(e.review){if(A||L!==e.playerSide||!Wt(d,(n+(e.trade&&d.x>=.5?1:0))/(e.trade?2:1),d.memory?1:C,e))continue}else if(b>0!=!!A||b>1.4)continue;const u=_t(d,e,L),w=e.review?(n+(e.trade&&d.x>=.5?1:0))/(e.trade?2:1):c>=C?C:Math.max(d.x,c-1e-7),T=it(d.track||e.track,w),f=e.trade&&d.x<.5?.5:1,E=N?u:_t({x:Math.min(w,f-1e-7)},e,L),g=et(d,w),I=d.path?.length?g-et(d,Math.max(d.x,w-.042/D)):0,_=Math.tanh(1.9*I),U=d.turn!=null&&w>=d.turn?Math.exp(-(w-d.turn)*D*27):0,G=d.rate||0,J=(d.repeat||0)*G,Y=K*D/y,Q=d.bright==null?0:ke((d.bright-.04)*4),ne=ke(G*.83+Q*.25+(d.mute||0)*.43),fe=d.path?.[0]?.[1]||0,ee=d.direction||(fe?-Math.tanh(fe/4):0),ue=it(d.track||e.track,d.x),ie=d.tones,de=ie?.length||d.voices||1,pe=Ut(d),ge=(.12+1.02*pe)*(.82+.24*pe)*(d.midi==null&&!ie?.length?.44:1)*(1-.32*G)/Math.sqrt(de),Te=d.midi==null&&!ie&&Y<(d.peaks?.length?.09:.052),Se=!a.has(d)&&(e.live||N)&&!e.still&&!d.tie&&K<.7&&!Te;Se&&a.add(d);const he=e.review?.55:(d.gain??1)*(.43+.29*pe-.24*G+(d.tie?0:(.26+.33*pe+.39*G+.16*Q)*Math.exp(-Y*(13+24*G)))+.19*Math.abs(_)+.12*U)*Math.exp(-b*D/y*(9.6+19*G)),Me=b*D/y,Ee=Math.max(0,Y-Me)*(1+1.35*G+.55*(d.mute||0)),R=e.review||e.still,V=R||d.tie||Te?0:.28+.75*pe+.17*Q,le=Math.exp(-Ee*22),ve=V*le,we=V*2.34*(Math.exp(-Ee*6.8)-le),be=R?.55:.25+.23*pe-.12*G+.21*Math.abs(_)+.15*U,je=ge*(R?1:d.gain??1),$e=je*(ve+.32*be)*Math.exp(-Me*(32+22*G)),Ke=je*(.88*we+.68*be)*Math.exp(-Me*(10+21*G)),ze=ie?.length||1;for(let Le=0;Le<ze;Le++){const Ue=ie?Le*2/(ze-1)-1:d.fan||0,Ie=de>1?(ie?-.91:.91)*Ue:ee,De=ie?{midi:ie[Le]}:d,W=ie?.5-.15*Ue:si(d.midi==null?null:d.midi+fe),Ze=d.midi==null?W:si(d.midi+g);if(Se&&i.length<48&&(i.push(u,W,$*ge,Ie),p.push(Xt(De,ue,fe)),l.push(Math.max(ne,de>1?.36:0),J)),s.length>=24||he<.016)continue;O.push(Xt(De,T,g)),Z+=ge*he,s.push(E,Ze,$*ge*he),v.push($e,Ke),o.push(Math.tanh(g/2)*2,d.recalled?1:0),x.push(_,U);const nt=d.tie||e.review?0:ke(Y/(.32-.2*G)),qe=Math.sin(nt*Math.PI)*(.048+.28*ge)*(1-.62*ne),_e=Ie||(J?.55*J:.64*Math.cos(d.x*18+nt*4));r.push((qe*(1-.42*Math.abs(Ie))+.049*_)*(E>.93?-1:1),qe*_e+.092*_);const Ne=T?.pcs||d.chord;De.midi!=null&&Ne?.length&&!Ne.includes((Math.round(De.midi+g)+12)%12)&&(m=Math.max(m,he))}}}const j=it(e.track,C),B=e.levels?.[Math.floor(C*y*2)]||0,k=e.live?ke(.09+.19*ke(((e.tempo||92)-56)/105)+.35*(1-Math.exp(-B))+.37*ke(Z)):.09;return{hits:i,lit:s,bends:o,sweep:r,shape:l,motion:x,excitation:v,strikes:p,lights:O,handoff:S,tension:m,playing:e.live||e.review||!!N,mood:[j?.colour??.58,k,ke(.59*(j?.strain||0)+.71*m)]}}function Gt(e,t){const a=Math.round(e.clientWidth*t),n=Math.round(e.clientHeight*t);e.width!==a&&(e.width=a),e.height!==n&&(e.height=n)}function ui(e){const t=2*e.firstBar;return[t,e.trade?t+1:2*Math.floor(e.sourceBar??e.firstBar)]}function Vi(e){const t=document.createElement("canvas"),a=document.createElement("canvas");let n,i=!1,s=0,o=new WeakSet,r=0,l=0,x=0,v=!1,p=0,O,y,N=!1,C,X,S=0;const m=j=>{if(!N||!j.isPrimary)return;const B=j.type==="pointerdown";if(B?j.button!==0:C?.id!==j.pointerId)return;B&&j.currentTarget.setPointerCapture(j.pointerId);const{left:k,top:A,width:F,height:L}=j.currentTarget.getBoundingClientRect();if(!F||!L)return;const $=ke((j.clientX-k)/F),z=1-ke((j.clientY-A)/L),d=B?$<.5?1:-1:($-C.x)*F/L,K=B?.4:z-C.y,c=B?2.5:Math.min(23,4.8/Math.max(.001,Math.hypot(d,K)));X=[$,z,d*c,K*c],C={x:$,y:z,id:j.pointerId},S=performance.now()+3100,e(!0)},Z=()=>{C=null};for(const j of[t,a])j.addEventListener("pointerdown",m),j.addEventListener("pointermove",m),j.addEventListener("lostpointercapture",Z);const D=j=>{j.preventDefault(),i=!0,e(!0)},P=()=>{i=!1,n=void 0,o=new WeakSet,e(!0)};return t.addEventListener("webglcontextlost",D),t.addEventListener("webglcontextrestored",P),{forget(){n?.forget()},retain(j){n?.retain(ui(j))},draw(j,B,k,A,F,L=0){const $=j.clientWidth,z=j.clientHeight;if(!$||!z)return;const d=j.classList.contains("ir-fluid"),K=window.innerWidth<760||v,c=d?6:Math.max(.8,Math.min(6,Math.round(4*$/z)/4));n&&!i&&(n.wide!==d||n.compact!==K||c/n.aspect>1.6||n.aspect/c>1.6)&&(n.dispose(),n=void 0,s=0),n===void 0&&(n=ai(t,K,d,c),!n&&!K&&!i&&(v=!0,n=ai(t,!0,d,c)));const b=n&&!i?t:a;b.parentNode!==j&&j.replaceChildren(b);const u=!B.live&&!B.review&&!A;if(u!==N){N=u;for(const G of[t,a])G.style.cursor=u?"crosshair":"",G.style.touchAction=u?"none":"";C=X=null,S=0}B.viewWidth=$;const w=performance.now(),T=N&&w<S,f=s?w-s:0;f>0&&f<100&&B.live&&!A&&(l=f>22?l+1:Math.max(0,l-1),x=f<18.7?x+1:0,l>14&&r<3&&(r++,l=0,x=0),l>50&&!K&&(v=!0,l=0,r=1),x>300&&r&&(r--,x=0));const E=Math.min(d?2.5:Math.min(2,Math.max(1.5,window.devicePixelRatio||1)),Math.sqrt(155e4/($*z)));Gt(b,E*[1,.8,.6,.45][r]);const g=s&&!A?Math.min(.046,f*.001):0,I=B.live&&!A||T||u&&(b===t||!!B.check),_=B.review||T;if(u&&!T&&I&&(e(),!B.check&&!F&&s&&f<40))return;s=I?w:0;const U=Ui(B,k,o,L);if(T&&(U.brush=X,X=null,e(!0)),b===t){if(!K&&B.input&&(B.trade||B.gap)&&!B.still){const G=k/B.bars;if(B.review){const J=+B.playerSide,Y=J&&B.gap?B.sourceBar%1:0;Number.isFinite(Y)&&L+Y<1&&(U.snapshot={review:!0,key:ui(B)[J],phase:L+Y})}else if(B.live){const J=B.trade&&G>=.5?1:0;U.snapshot={key:2*B.firstBar+J,phase:Pt(G,B)}}}n.draw(I,B.dark,g,U,_,r>=2)}else(F||U.hits.length||w-p>50)&&((!O||y!==d)&&(y=d,O=Xi(d)),O(b,I,_,Math.min(.06,(w-p)*.001),U,B.dark),p=w)},dispose(){for(const j of[t,a])j.removeEventListener("pointerdown",m),j.removeEventListener("pointermove",m),j.removeEventListener("lostpointercapture",Z);t.removeEventListener("webglcontextlost",D),t.removeEventListener("webglcontextrestored",P),n?.dispose()}}}function Xi(e){const t=e?312:172,a=e?56:96,n=t*a,i=document.createElement("canvas");i.width=t,i.height=a;const s=i.getContext("2d"),o=s.createImageData(t,a),r=()=>new Float32Array(n);let l=r(),x=r(),v=Array.from({length:7},r),p=v.map(r);const O=[[213,204,186],[255,174,30],[255,67,102],[20,210,248],[168,83,255]],y=r(),N=r();let C=0,X=.58;const S=r();function m(j,B,k,A,F,L,$=-1){const[z,d]=v,K=v[3+$],c=j*t,b=B*a,u=k*a;for(let w=Math.max(1,Math.floor(b-3*u));w<=Math.min(a-2,b+3*u);w++)for(let T=Math.max(1,Math.floor(c-3*u));T<=Math.min(t-2,c+3*u);T++){const f=(T-c)/u,E=(w-b)/u,g=T+w*t,I=Math.exp(-f*f-E*E);z[g]+=I*a*(A-.55*E),d[g]+=I*a*(F+.55*f),K[g]+=I*Math.abs(L),N[g]+=I*L*.9}}function Z(j){const[B,k]=v;for(let A=t+1;A<n-t-1;A++)S[A]=B[A]-B[A-1]+k[A]-k[A-t];for(let A=0;A<9;A++){for(let F=t+1;F<n-t-1;F++)x[F]=.25*(l[F-1]+l[F+1]+l[F-t]+l[F+t]-S[F]);[l,x]=[x,l]}for(let A=t+1;A<n-t-1;A++)B[A]-=l[A+1]-l[A],k[A]-=l[A+t]-l[A];for(let A=1;A<a-1;A++)for(let F=1;F<t-1;F++){const L=F+A*t,$=Math.max(0,Math.min(t-1.01,F-j*B[L])),z=Math.max(0,Math.min(a-1.01,A-j*k[L])),d=$-($|0),K=z-(z|0),c=($|0)+(z|0)*t;for(let b=0;b<v.length;b++){const u=v[b];p[b][L]=((u[c]*(1-d)+u[c+1]*d)*(1-K)+(u[c+t]*(1-d)+u[c+t+1]*d)*K)*(1-j*(b<2?.48:.69))}}[v,p]=[p,v]}let D=!1;function P(){for(const j of[...v,...p,l,x])j.fill(0);for(let j=0;j<n;j++)y[j]=.18*Math.sin(j%t*.16)+.12*Math.cos(Math.floor(j/t)*.2);N.fill(0)}return P(),(j,B,k,A,{hits:F,lit:L,excitation:$,brush:z,shape:d,motion:K,strikes:c,lights:b,mood:u},w)=>{const T=j.getContext("2d");if(T){if(!B&&D&&!k&&P(),D=B,B){for(let f=0;f<F.length;f+=4){const E=F[f],g=F[f+2],I=Math.abs(g),_=(.035+.098*I)*(1-.32*d[f/2]);m(E,F[f+1],_,(E>.93?-1:1)*(.65+2.25*I),(F[f+3]*2+d[f/2+1])*I,3*I,c[f/4])}z&&m(z[0],z[1],.095,z[2],z[3],1);for(let f=0;f<L.length;f+=3){const E=Math.abs(L[f+2]);m(L[f],L[f+1],.046+.068*Math.min(1,E),.24,.18+K[f/3*2]*2,E*A*8,b[f/3])}Z(Math.min(.04,A)),X+=(u[0]-X)*A*2.6,C+=A;for(let f=t+1;f<n-t-1;f++){const E=y[f-1]+y[f+1]+y[f-t]+y[f+t]-4*y[f],g=.28*Math.sin(f%t*.14-C*1.6+Math.floor(f/t)*.16);N[f]=(N[f]+A*((61+41*u[1])*E+g))*(1-A*.94)}for(let f=t+1;f<n-t-1;f++)y[f]+=A*N[f]}for(let f=0;f<n;f++){const E=4*f,g=1+Math.min(.95,Math.abs(y[f]))*(w?1:.41),I=w?22:139;let _=I+X*6,U=I+2,G=I-(w?1:5);for(let J=0;J<O.length;J++){const Y=v[J+2][f];if(Y<.001)continue;const Q=ke(Y*1.3);_+=Q*(O[J][0]-_),U+=Q*(O[J][1]-U),G+=Q*(O[J][2]-G)}o.data[E]=_*g,o.data[E+1]=U*g,o.data[E+2]=G*g,o.data[E+3]=255}s.putImageData(o,0,0),T.setTransform(1,0,0,-1,0,j.height),T.drawImage(i,0,0,j.width,j.height);for(let f=0;f<L.length;f+=3){const E=$[f/3*2],g=$[f/3*2+1],I=L[f]*j.width,_=L[f+1]*j.height,U=j.height*(.096+.139*g/(.018+E+g)),G=T.createRadialGradient(I,_,0,I,_,U),J=O[1+b[f/3]],Y=ke(E*1.4),Q=J.map(ne=>Math.round(ne+(255-ne)*Y));G.addColorStop(0,"rgba("+Q+",1)"),G.addColorStop(.17,"rgba("+J+",.94)"),G.addColorStop(1,"rgba("+J+",0)"),T.globalAlpha=ke(E+.76*g),T.fillStyle=G,T.fillRect(I-U,_-U,2*U,2*U)}T.globalAlpha=1}}}function Gi(e,t,a,n){const i=e.clientWidth,s=e.clientHeight;if(!i||!s)return;const o=e.getContext("2d");if(!o)return;Gt(e,Math.min(3,Math.max(2,window.devicePixelRatio||1))),o.setTransform(e.width/i,0,0,e.height/s,0,0),o.clearRect(0,0,i,s);const{bars:r,beats:l,band:x,player:v,trade:p}=t,O=getComputedStyle(e),y=O.color;for(let X=0;X<r*l;X++){const S=Math.floor(i*X/(r*l)),m=X%l===0;!m&&i<r*l*7||(o.fillStyle=y,o.globalAlpha=m?.24:.14,o.fillRect(S,m?0:s*.28,1,m?s:s*.44),o.globalAlpha=.52,o.fillRect(S,s-(m?6:3),1,m?6:3))}!a&&p&&(o.globalAlpha=.48,o.fillStyle=y,o.fillRect(0,s-2,i*.5-2,2),o.fillRect(i*.5+2,s-2,i*.5-2,2)),o.globalAlpha=1,o.font="550 12px "+O.fontFamily,o.textBaseline="middle";let N=-1;const C=[...x,...v].sort((X,S)=>X.x-S.x);for(let X=0;X<C.length;X++){const S=C[X],m=S.t==null,Z=(a?2.7:1.3)+Ut(S)*(a?2.3:1),D=Math.max(Z,Math.min(i-Z,S.x*i)),P=ji(S.midi)*s;if(o.beginPath(),S.midi==null?o.rect(D-1,P-Z*1.4,2,2.8*Z):m?(o.moveTo(D,P-Z*1.25),o.lineTo(D+Z*1.25,P),o.lineTo(D,P+Z*1.25),o.lineTo(D-Z*1.25,P)):o.arc(D,P,Z,0,2*Math.PI),o.fillStyle=St(S,t,S.x),o.fill(),a&&S.midi!=null&&i>560&&D>N){const j=kt(S),B=D+Z+4+o.measureText(j).width;B+8<(C[X+1]?.x??1)*i&&(o.fillText(j,D+Z+4,P),N=B)}}}function Wt(e,t,a,n){const i=e.held?a:e.end??e.x+.2/(n.beats*n.bars);return e.x<=t&&t<=Math.min(a,i)}function vi(e,t,a,n,i=!1){const s=e.clientWidth,o=e.clientHeight;if(!s||!o)return;const r=e.getContext("2d");if(!r)return;Gt(e,Math.min(3,Math.max(2,window.devicePixelRatio||1))),r.setTransform(e.width/s,0,0,e.height/o,0,0),r.clearRect(0,0,s,o);const l=getComputedStyle(e),x=B=>l.getPropertyValue(B).trim(),v=o,p=s/2,O=i?v<56?3:17:parseFloat(x("--bar-top"))||20,y=t.trade?2:1,N=t.bars/y,C=N*t.beats,X=p/C,S=v>=86&&X>41,m=S?15:8,Z=Math.max(4,v-O-m*2);t.viewWidth=s,r.font="500 12px "+l.fontFamily,r.textBaseline="middle";const D=(B,k,A,F,L,$)=>{r.globalAlpha=$,r.fillStyle=L,r.fillRect(B,k,A,F)};for(let B=0;B<2;B++){const k=B*p;if(i)for(let A=0;A<N;A++){const F=t.trade?A+B*N:A,L=k+A*X*t.beats;D(L,0,1,v,l.color,.24),!(O<16||X*t.beats<30)&&(r.globalAlpha=t.live&&F===t.index&&B===+at(t)?1:.73,r.fillText(t.pairNames?.[B]||t.labels[F]||"·",L+5,9,X*t.beats-9))}if((t.live||t.review)&&B===+at(t)){const A=Math.min(C-1,Math.floor(n*C));D(k+A*X,0,X,v,l.color,.055)}for(let A=1;A<C;A++){if(A%t.beats===0)continue;const F=Math.round(k+A*X);D(F,O,1,v-O,l.color,.1),D(F,v-5,1,5,l.color,.35),X>=60&&O>20&&(r.globalAlpha=.58,r.fillText(String(1+A%t.beats),F+6,O/2))}if(Z>=28){const A=O+m+Z*zt(60);D(k,Math.floor(A),p,1,l.color,.068)}}r.font="580 "+(S?14:12)+"px "+l.fontFamily;const P=[];for(const B of[t.band,t.player])for(const k of B){const A=B===t.player,F=+(t.trade&&k.x>=.5),L=A?p:0;if(t.trade&&A&&a>=.5&&!F)continue;const $=k.path?.[0]?.[1]||0,z=_t(k,t,A)*s,d=O+m+Z*zt($?k.midi+$:k.midi),K=k.held?a:k.end??k.x,c=Math.max(z,L+p*Math.min(1,Math.min(k.memory?1:a,K)*y-F)),b=St($?{midi:k.midi+$,track:k.track}:k,t,k.x),u=k.voices>1?.68:1-(k.rate||0)*.36,w=u*((S?4.2:2.7)+Ut(k)*(S?2.3:1.75)),T=(t.live||t.review)&&A===t.playerSide&&(!k.memory||t.reference||t.review)&&Wt(k,(n+F)/y,k.memory?1:a,t);if(P.push({x:z,y:d,end:c,r:w,ink:b,human:A,active:T,p:k,origin:L}),c-z<2||k.midi==null)continue;const f=(S?10:7)*u,E=k.track||t.track||[];if(k.path?.length>1&&c-z>2){const U=Math.min(k.memory?1:a,K),G=de=>Math.min(c,Math.max(z,L+p*(de*y-F))),J=de=>O+m+Z*zt(k.midi+de);let Y=z,Q=d,ne=b;const fe=P.at(-1);fe.lo=fe.hi=d,r.save(),r.lineJoin=r.lineCap="round";const ee=()=>{r.strokeStyle=ne,r.globalAlpha=k.memory?.14:T?.34:.22,r.lineWidth=f,r.stroke(),r.globalAlpha=k.memory?.61:.94,r.lineWidth=S?2.35:1.7,r.stroke(),r.beginPath(),r.moveTo(Y,Q)};r.beginPath(),r.moveTo(Y,Q);const ue=(de,pe,ge=!1)=>{const Te=Xt(k,it(E,de),pe),Se=Mt[Te]?.[+!!t.dark]||b,he=G(de),Me=J(pe);Se!==ne&&(Y=ge?he:(Y+he)*.5,Q=ge?Me:(Q+Me)*.5,r.lineTo(Y,Q),ee(),ne=Se),r.lineTo(he,Me),Y=he,Q=Me,fe.lo=Math.min(fe.lo,Q),fe.hi=Math.max(fe.hi,Q)};let ie=0;for(const[de,pe]of k.path){if(de>U)break;for(;ie<E.length&&E[ie].x<=de;){const ge=E[ie++].x;ge>k.x&&ue(ge,et(k,ge),!0)}ue(de,pe)}for(;ie<E.length&&E[ie].x<=U;){const de=E[ie++].x;de>k.x&&ue(de,et(k,de),!0)}ue(U,et(k,U)),ee(),T&&!t.review&&!k.memory&&(r.fillStyle=ne,r.beginPath(),r.arc(Y,Q,S?3.6:2.45,0,2*Math.PI),r.fill()),r.restore();continue}r.save(),r.beginPath(),r.roundRect(z,d-f/2,c-z,f,Math.min(f/2,(c-z)/2)),r.clip();let g=z,I=b;const _=U=>{D(g,d-f/2,U-g,f,I,T?.68:k.memory?.21:.32),D(g,d-1,U-g,2,I,k.memory?.47:.74)};for(const U of E||[]){const G=L+p*(U.x*y-F);if(!(G<=g||U.x<=k.x)){if(G>=c)break;_(G),g=G,I=St(k,t,U.x)}}_(c),r.restore()}const j=[];for(const{x:B,y:k,end:A,r:F,ink:L,human:$,active:z,p:d,origin:K}of P){const c=Math.max(K+F+1,Math.min(K+p-F-1,B));if(d.tones){const E=S?6:4;for(let g=0;g<d.tones.length;g++){const I=k+(g-(d.tones.length-1)*.5)*E,_=St({midi:d.tones[g],track:d.track},t,d.x);D(c,I-1,Math.max(2,A-c),2,_,z?.79:.48),D(c-F*.64,I-1.6,F*1.28,3.2,_,d.memory?.66:1)}continue}if(z&&(r.globalAlpha=.18,r.fillStyle=L,r.beginPath(),r.arc(c,k,F+5,0,2*Math.PI),r.fill()),r.globalAlpha=d.memory&&!z?.63:1,r.beginPath(),d.tie?r.roundRect(c-F,k-1.6,F*2,3.2,1):d.midi==null?r.rect(c-1.4,k-6,2.8,12):$?(r.moveTo(c,k-F*1.24),r.lineTo(c+F*1.24,k),r.lineTo(c,k+F*1.24),r.lineTo(c-F*1.24,k),r.closePath()):r.arc(c,k,F,0,2*Math.PI),r.fillStyle=L,r.fill(),d.midi==null||d.repeat||v<55)continue;const b=kt(d),u=r.measureText(b).width,w=Math.max(K+1,Math.min(K+p-u-1,c-u/2)),T=w+u,f=S?[k-16,k+16]:[k-14,k+14];for(const E of f)if(!(E<O+5||E>v-6)&&!(P.some(g=>g.p!==d&&Math.max(g.x+g.r,g.end)>w-2&&g.x-g.r<T+2&&E>(g.lo??g.y)-14&&E<(g.hi??g.y)+14)||j.some(g=>g.right>w-2&&g.left<T+2&&Math.abs(g.y-E)<14))){j.push({left:w,right:T,y:E,name:b,ink:L,alpha:r.globalAlpha});break}}for(const{left:B,y:k,name:A,ink:F,alpha:L}of j)r.globalAlpha=L,r.lineWidth=3,r.strokeStyle=x("--iv-raised")||x("--iv-paper"),r.strokeText(A,B,k),r.fillStyle=F,r.fillText(A,B,k)}function ut(e,t,a,n,i=!1){const s=i?e.lastElementChild:e.firstElementChild,o=i?s.previousElementSibling:e.lastElementChild,r=a.trade?(n+(t?.x>=.5?1:0))*.5:n,l=it(t?.track||a.track,r),x=Nt(t,l),v=Mt[x]?.[+!!a.dark]||"",p=x<0?"":Di[(Math.round(t.midi)+12-l.root)%12],O=p?p+" over "+l.name:"";ye(o,i?p:O),s.title!==O&&(s.title=O),e.dataset.ink!==v&&(e.dataset.ink=v,s.style.color=o.style.color=v)}function hi(e,t,a){const n=(s,o,r)=>{const l=s.findLast(v=>v.x>=r&&(!v.memory||e.reference||e.review)&&Wt(v,o,v.memory?1:t,e));if(!l?.path?.length)return l;const x=et(l,o);return Math.abs(x)>.62?{...l,midi:l.midi+Math.round(x)}:l};if(!e.trade)return[n(e.band,a,0),n(e.player,a,0)];const i=t>=.5?.5:0;return[n(e.band,a/2,0),n(e.player,i+a/2,i)]}function gi(e,t,a){const n=Ce("input",{type:"range",min:0,max:1e4,step:1,value:0,class:"ir-scrub","aria-label":"Compare phrases",hidden:!0});a.plot.append(n),a.scrub=n;let i;const s=o=>{i?.id===o.pointerId&&(n.value=String(Math.round(1e4*ke((o.clientX-i.left)/i.width))),Ye(e,t).wake(!0))};return n.addEventListener("pointerdown",o=>{if(o.button!==0||!o.isPrimary)return;o.preventDefault();const{left:r,width:l}=n.getBoundingClientRect();i={id:o.pointerId,width:l,left:r},n.focus({preventScroll:!0}),n.setPointerCapture(o.pointerId),s(o)}),n.addEventListener("pointermove",s),n.addEventListener("touchstart",o=>o.preventDefault(),{passive:!1}),n.addEventListener("lostpointercapture",()=>{i=null}),n.addEventListener("input",()=>Ye(e,t).wake(!0)),n.addEventListener("keydown",o=>{if(!["ArrowLeft","ArrowRight"].includes(o.key)||!a.reply)return;o.preventDefault();const r=a.reply.score,l=[...r.band.map(x=>Yt(x,r,!1)),...r.player.filter(x=>!r.trade||x.x>=.5).map(x=>Yt(x,r,!0))].sort((x,v)=>x-v);n.value=String(o.key==="ArrowLeft"?l.findLast(x=>x<+n.value)??0:l.find(x=>x>+n.value)??1e4),Ye(e,t).wake(!0)}),n}const Yt=(e,t,a)=>(a?5e3:0)+Math.min(4999,Math.ceil(Pt(e.x,t)*5e3)),$t=e=>!!e?.arr?.scheduledReplies||e?.mark?.response?.mode==="responsive",at=e=>e.live&&e.responsive?e.firstBar%2===1:e.playerSide;function mi(e,t){if(e.trade)return t>=.5;if(e.input&&e.steady)return!0;const a=e.player.findLast(i=>!i.memory),n=e.band.findLast(i=>!i.memory);return n?!!a&&(a.held||a.x>=n.x):!!a||!!(e.gap&&e.input)}function xi(e,t,a){return t?.turn?t.turn:e.input&&(e.gap||e.steady)?e.playerSide?"Player":a:null}function yi(e,t,a){const{beats:n,beat:i,bars:s,trade:o}=e;if(!o)return"Beat "+(i+1)+" of "+n;if(t.barInTurn!==s/2-1)return"Bar "+(t.barInTurn+1)+" · Beat "+(i+1);const r=n-i;return(t.turn==="Player"?a:"Player")+" in "+r+" beat"+(r===1?"":"s")}function bi(e,t){const a=t*e.bars/(e.trade?2:1),n=Math.floor(a),i=Math.floor(a*e.beats)%e.beats;return{bar:n,beat:i,label:"Bar "+(n+1)+" · Beat "+(i+1)}}const Kt=e=>e?e.tones?"Strum":e.midi==null?"Hit":kt(e):"–";let Ve;function Ye(e,t){if(Ve?.state===t)return Ve;Ve?.dispose();const a=window.IntervalBand,n=window.matchMedia?.("(prefers-reduced-motion: reduce)");let i,s=0,o,r,l,x,v,p,O,y=ci(),N=!0,C,X=0,S,m,Z=!1,D;const P=window.ResizeObserver&&new ResizeObserver(()=>A(!0)),j=()=>{P?.disconnect(),C?.dispose(),s&&cancelAnimationFrame(s),s=0,removeEventListener("iv:listen",L),removeEventListener("hashchange",B),Ve?.state===t&&(Ve=null)},B=()=>{(!e.view.isConnected||!e.jamShown?.())&&j()},k=()=>!!window.IntervalListen?.getDiagnostics?.().active;function A(c=!1){N||=c,!s&&window.requestAnimationFrame&&(s=requestAnimationFrame(d))}function F(c){(O!==c.mark||l!==c.arr)&&(O=c.mark,p=c.arr.marks.find(w=>w.bar===O.bar).t);const b=O.response;return(b?.turn?b.barInTurn+(b.turn==="Player"?b.span:0):$t(c)?0:O.bar%4)+Math.min(.999999,ke((c.sec-p)/c.arr.barSec))}function L({detail:c}){const b=window.IntervalListen?.getDiagnostics?.();if(!b||!t.button?.isConnected)return;t.button.toggleAttribute("data-listening",b.active);const u=e.view.querySelector(".ir-livebar")?._refs;if(u&&(ye(u.inText,ti()),u.meterWrap.hidden=!b.active,b.active&&(u.meterFill.style.width=Math.min(100,Math.round(b.rms*420))+"%")),c?.type==="state")y=ci(),m=null,r&&(r.player.length=0,r.reference=null,r.recalled=!1),S=null,C?.forget(),t.screen&&(t.screen.reply=null),Ct(e,t),A(!0);else if(b.active&&c?.type==="frame"){if(m&&r?.check===m&&!e.bandOn()){const g=rt(r),I=m.x+(performance.now()-m.start)*.001/g;(m.midi==null||m.release==null)&&(y(m,c,b.noiseFloor),di(m,c)),m.midi==null?(pi(m,c,I,g),m.ringing===I&&(m.release=performance.now()+60)):m.release==null&&Vt(m,c,I,g);return}if(!r?.live||!r.player.length)return;const w=a.transport?.position();if(!w?.mark||w.arr!==l||w.mark!==O)return;const T=r.player.at(-1);if(T.memory||!T.held&&T.midi!=null)return;const f=F(w)/r.bars,E=rt(r);y(T,c,b.noiseFloor),di(T,c),T.midi==null?Ni(T,r.player.at(-2),c,f,E)||pi(T,c,f,E):Vt(T,c,f,E)}else if(b.active&&(c?.type==="onset"||c?.type==="noteOn"||c?.type==="noteOff")){if(!e.bandOn()&&!e.bandStarting&&!e.pending?.listening&&!S){const Y=performance.now();if(c.type==="noteOff")m?.midi===c.midi&&(m.release=Y);else{const Q=c.type==="noteOn"&&m&&m.midi==null&&Y-m.start<85;if(c.type==="onset"&&m?.tones&&r?.check===m&&fi(m,c,m.x+(Y-m.start)*.001/rt(r),rt(r)))return;const ne=Q?m.previous:m;Q||(m={start:Y,attack:c.t}),m.midi=c.type==="noteOn"?c.midi:null,m.v=ke(c.vel??.65),m.bright=c.bright,y(m,c,b.noiseFloor),m.release=m.midi==null?Y+80:null,m.midi==null?m.previous=ne?.midi!=null?ne:void 0:(m.previous=null,m.tones=null,ne&&Et(m,ne,(m.start-ne.start)*.001))}A(!0);return}const w=a.transport?.position();if(!w?.mark||w.inCountIn||!e.bandOn())return;const T=F(w),f=Math.floor(T);(w.arr!==l||f!==r?.index||w.mark.bar!==r?.bar)&&$(w,f);let E=T/r.bars,g=r.player;if(c.type==="noteOff"){const Y=g.findLast(Q=>Q.held&&(Q.lock??Q.midi)===c.midi);Y&&(Y.end=Math.max(Y.x,E),Y.held=!1,Y.offTime=c.t,A(!0));return}const I=c.type==="noteOn"&&Number.isFinite(c.midi)?c.midi:null;r.gap&&g[0]?.memory&&(S?.score===r&&(S.score={...r,pairNames:r.pairNames.slice(),band:r.band.slice()}),g=r.player=[],r.reference=null,r.recalled=!1,r.pairNames[1]=w.mark.name);const _=rt(r);if(c.type==="onset"&&fi(g.at(-1),c,E,_))return;const U=I!=null&&g.length&&(g.at(-1).midi==null||g.at(-1).inferred)&&!g.at(-1).tones&&(E-g.at(-1).x)*_<.085?g.pop():null;if(U&&(E=U.x),I!=null){if(_i(g.at(-1),c,U,E,_))return;const Y=g.findLast(Q=>Q.held&&(Q.lock??Q.midi)===I);Y&&(Y.held=!1,Y.end=E)}const G=Object.assign(U||{},{x:E,midi:I,v:ke(c.vel??.65),held:I!=null,attack:c.t,hint:c.midi,level:c.rms,conf:c.conf,origin:c.exactMidi,bright:c.bright??U?.bright,chord:w.mark[Symbol.for("interval.visual.chord")]});I!=null&&U&&(G.inferred=!1,G.end=void 0),y(G,c,b.noiseFloor);const J=g.at(-1);J&&Et(G,J,(E-J.x)*_),g.push(G),g.length>128&&g.shift(),A(!0)}}function $(c,b){const u=c?.arr,w=c?.mark,T=w?.response,f=w?!!T?.turn:t.choice?.mode==="trade",E=!!u?.scheduledReplies,g=f?2*(T?.span||Je(t.choice).turn):$t(c)?1:4,I=u?.beatsPerBar||t.previewBeats||4,_=u?u.bars||u.marks.at(-1).bar+1:0,U=T?.pass??(a.transport?.cycle||0)-(u&&u===a.transport?.prevArr?1:0),G=w?[T?.revision,U*_+w.bar-b,g,f].join("/"):null;if(!w||G!==o){o=G;const R=r;if(r={bars:g,beats:I,trade:f,gap:E,steady:T?.mode==="steady",live:!!w,firstBar:w?U*_+w.bar-b:0,responsive:$t(c),band:[],player:[],labels:Array(g).fill("")},E){if(r.pairNames=[w.name,w.name],R?.gap&&k()){const V=R.player.filter(le=>le.held);if(V.length)r.player=V.map(le=>({...le,x:0,tie:!0,path:le.bend?[[0,le.bend]]:[],turn:null,steadyAt:0}));else for(const[le,ve]of["band","player"].entries()){const we=R[ve].filter(be=>!be.memory);we.length&&(r[ve]=we.map(be=>({...be,track:R.track,memory:!0})),r.pairNames[le]=R.pairNames[le])}}}else f&&R?.trade&&k()&&(r.player=R.player.filter(V=>V.held).map(V=>({...V,x:0,tie:!0,path:V.bend?[[0,V.bend]]:[],turn:null,steadyAt:0})));l=null,N=!0}if(r.index=b,r.bar=w?.bar,!w){const R=e.pending?.names||e.chords?.().map(ve=>ve.symbol)||[],V=!e.pending&&e.durs?.(),le=e.pending?0:e.vamp?.()?e.pos.chord:e.changeBar?.(e.startAt||0).first||0;for(let ve=0,we=0;ve<g*4&&we<g&&R.length;ve++){const be=(le+(e.vamp?.()?0:ve))%R.length;r.labels[Math.floor(we)]||(r.labels[Math.floor(we)]=R[be]),we+=V?.[be]||1}r.track=[ni({name:r.labels[0]},0)],m&&(m.x=f?.25:.5,r.check=m,r.player.push(m));return}if(u===l)return;l=u;const J=p-b*u.barSec,Y=b/g,Q=oi(u,w.bar-b,g),ne=Pi(u,J,g,I);r.track&&b>0?(r.track=r.track.filter(R=>R.x<Y).concat(Q.filter(R=>R.x>=Y)),ne.set(r.levels.subarray(0,b*I*2))):r.track=Q,r.levels=ne,r.tempo=60/u.secPerBeat;for(const R of u.marks){const V=R.bar-w.bar+b;if(!(R.seg||V<0)&&(V<g&&(r.labels[V]=R.name),f&&_>0&&(a.transport.opts?.loop||a.transport.opts?.loopSong)))for(let le=V+_;le<g;le+=_)r.labels[le]=R.name}const fe=J+u.barSec*(f?g/2:g);if(u.scheduledReplies){if(x===u.scheduledReplies&&r.origin===J)return;for(x=u.scheduledReplies,r.origin=J,v=0;v<x.length&&x[v].t<J-1e-4;)v++;return}const ee=T?.partnerInst||u.brain?.v2?.partnerInst,ue=u.events.some(R=>R.partner),ie=u.events.filter(R=>(!f&&!ue||R.partner)&&R.t>=J&&R.t<fe&&(R.k==="on"||R.k==="pluck")&&Number.isFinite(R.n)&&R.v>0&&R.inst!=="drums"),de=ee||["keys","synth","gtr","gtr2","bass"].find(R=>ie.some(V=>V.inst===R)),pe=new Map,ge=new Map,Te=new Map,Se=new Map,he=new Map;let Me=1/0;for(let R=u.events.length-1;R>=0;R--){const V=u.events[R];if(V.t<J)break;if(!(V.inst!==de||V.t>fe)){if(V.k==="damp")ge.set(V.s,V.t),he.delete(V.s);else if(V.k==="bend"&&Number.isFinite(V.semi??V.semitones))he.has(V.s)||he.set(V.s,[]),he.get(V.s).unshift(V);else if(V.k==="pluck"){he.has(V.s)&&Se.set(V,he.get(V.s)),he.delete(V.s);const le=ge.get(V.s);le!=null&&Te.set(V,(le-J)/(u.barSec*g)),ge.set(V.s,V.t)}else if(V.k==="off")V.n===-1?Me=V.t:pe.set(V.n,V.t);else if(V.k==="on"){const le=Math.min(Me,pe.get(V.n)??1/0);Number.isFinite(le)&&Te.set(V,(le-J)/(u.barSec*g)),pe.set(V.n,V.t)}}}x=[];const Ee=g*u.barSec;for(const R of ie)if(R.inst===de){const V=(R.t-J)/Ee,le={t:R.t,x:V,midi:R.n,v:ke(R.v),end:Te.get(R),mute:R.mute};if(R.preBendSemi||Se.has(R)){const ve=le.path=[[V,R.preBendSemi||0]];R.preBendSemi&&ve.push([V+(R.bendMs||85)*.001/Ee,0]);for(const we of Se.get(R)||[]){const be=(we.t-J)/Ee,je=et(le,be);for(;ve.at(-1)?.[0]>be;)ve.pop();ve.push([be,je],[be+(we.glide??95)*.001/Ee,we.semi??we.semitones])}}li(x,le,Ee)}for(v=0;v<x.length&&x[v].x<=(r.band.at(-1)?.x??-1);)v++;N=!0}function z(c,b){const u=b.arr.barSec,w=c.t-r.origin;if(w<-1e-4||w>=u-1e-4)return;const T=w<1e-4?0:w/u;r.band[0]?.memory&&(r.band=[]),r.pairNames[0]=b.mark.name;const f=c.reference;if(f?.notes.length&&k()&&r.reference!==f.id&&!r.player.some(_=>!_.memory&&_.x>=T&&!_.tie)){r.reference=f.id,r.recalled=c.intent==="recall";const _=f.notes[0].beat,U=f.notes.at(-1).beat,G=Math.floor(_/r.beats),J=U<(G+1)*r.beats?G*r.beats:_,Y=b.arr.bars||b.arr.marks.at(-1).bar+1,Q=b.arr.marks.find(ee=>ee.bar===G%Y);r.sourceBar=J/r.beats,r.pairNames[1]=Q?.name||r.pairNames[1];const ne=oi(b.arr,r.sourceBar,1),fe=r.player;r.player=f.notes.map(ee=>{const ue=(ee.beat-J)/r.beats;let ie;if(!r.recalled)for(const pe of fe)pe.midi===ee.midi&&Math.abs(pe.x-ue)*u<.085&&(!ie||Math.abs(pe.x-ue)<Math.abs(ie.x-ue))&&(ie=pe);const de=ie?.path?.map(([pe,ge])=>[pe-ie.x+ue,ge]);return{x:ue,end:Math.min(1,ue+ee.dur/r.beats),midi:ee.midi,v:ke(ee.v??.65),intensity:ie?.intensity,bend:de?.length?ie.bend:ee.bend,path:de,track:ne,memory:!0}})}const E=r.origin,g=c[Symbol.for("interval.visual.touch")],I={t:c.t,x:T,midi:c.n,get end(){return(c.end-E)/u},v:ke(c.v),mute:g?.mute,recalled:c.intent==="recall",chord:b.mark[Symbol.for("interval.visual.chord")]};if(c.bend||g?.slide){const _=[[T,g?.slide||0]];if(g?.slide&&_.push([T+g.slideTime/u,0]),c.bend){const G=T+(g?.delay??.04)/u;_.push([G,0],[G+(g?.glide??.095)/u,c.bend])}const U=_.slice(0,g?.slide?2:1);Object.defineProperty(I,"path",{get:()=>c.bend?_:U})}li(r.band,I,u)}function d(){s=0;const c=t.screen?.isConnected?t.screen:null,b=!c&&e.view.querySelector(".ir-livebar"),u=c||(b?.stage?.clientWidth?b:null),w=u?.plot||(b?.clientWidth?b._refs.plot:t.button?._plot);if((w!==i||u!==D)&&(P?.disconnect(),i=w,D=u,w&&P?.observe(w),(u||b)&&P?.observe((u||b).stage),N=!0),!w?.isConnected){o=r=O=l=x=null;return}const T=ft(e,t)?e.pending.listening&&a.previewing==="handoff":e.bandOn();m&&(T||e.bandStarting||m.release!=null&&performance.now()-m.release>900)&&(m=null,N=!0);const f=T&&a.transport?.position(),E=!!f?.mark&&!f.inCountIn;if((T&&!Z||e.bandStarting||S&&(!k()||t.choice?.mode!==(S.score.gap?"responsive":"trade")||S.revision!==t.choice?.revision||!u))&&(S=null),T&&!Z&&C?.forget(),Z=T,u&&(u.reply=S),!T&&S&&u?.expanded){const{score:ee,head:ue}=S,ie={...ee,live:!1,review:!0};if(u.scrub.hidden){const ge=ee.player.find(Te=>ee.gap||Te.x>=.5);u.scrub.value=String(ge?Yt(ge,ee,!0):0)}const de=Math.min(.999999,Number(u.scrub.value)/1e4);ie.playerSide=de>=.5;const pe=de*2%1;u.update(ie,null),u.compare(ie,ue,pe),N&&C&&C.draw(u.stage,ie,ue*ie.bars,!0,!0,pe),N=!1,w.removeAttribute("data-live"),w.toggleAttribute("data-review",!0),w.toggleAttribute("data-player",ie.playerSide),w.style.setProperty("--head",de*100+"%"),vi(w.firstElementChild,ie,ue,pe,u===b),o=r=O=l=x=null;return}const g=e.view.closest(".iv")?.dataset.theme==="dark";if(!T&&u&&r&&!r.live&&!N&&!r.still&&C&&r.dark===g){C.draw(u.stage,r,0,!1,!1);return}const I=E?F(f):0,_=Math.floor(I);if((!E||f.arr!==l||_!==r?.index||f.mark.bar!==r?.bar)&&($(E?f:null,_),N=!0),E)for(;v<x.length&&x[v].t<=f.sec;){const ee=x[v++];x===f.arr.scheduledReplies?z(ee,f):(ee.chord=f.mark[Symbol.for("interval.visual.chord")],r.band.push(ee)),N=!0}const U=n?.matches||e.view.closest(".iv")?.dataset.motion==="reduce",G=f?.inCountIn?Math.floor(Math.max(0,f.countInElapsed??f.sec)/f.arr.secPerBeat)%r.beats:Math.floor((I-_)*r.beats);(g!==r.dark||U!==r.still)&&(N=!0);const J=E&&mi(r,I/r.bars),Y=N||G!==r.beat||f?.mark?.name!==r.chord||J!==r.playerSide;if(Y){if(r.dark=g,r.still=U,r.beat=G,r.chord=f?.mark?.name,E){const ee=f.arr.marks,ue=a.transport.opts?.loop||a.transport.opts?.loopSong;r.following=(ee[ee.indexOf(f.mark)+1]||ue&&ee[0])?.name}r.input=k(),r.playerSide=E&&mi(r,I/r.bars),u?.update(r,f)}u&&(Y||E&&!U)&&(C||=Vi(A),C.draw(u.stage,r,I,U,Y));const Q=U?_+G/r.beats:I,ne=u&&E,fe=Q*(r.trade?2:1)/r.bars%1;if(ne&&u.expanded&&(r.input&&(r.trade&&r.player.some(ee=>ee.x>=.5)||r.gap&&r.reference&&r.band.length)&&(S?.score!==r&&(u.reply=S={score:r,revision:t.choice?.revision},C?.retain(r),t.notify?.(t.message)),S.head=I/r.bars),u.compare(r,I/r.bars,fe)),(N||ne&&(U?Y:performance.now()-X>28))&&(u?vi(w.firstElementChild,r,Q/r.bars,fe,u===b):Gi(w.firstElementChild,r,!!u,g),X=performance.now(),w.removeAttribute("data-review"),w.toggleAttribute("data-live",E),w.toggleAttribute("data-player",!!at(r)),N=!1),E){const ee=u&&!r.trade?(fe+(at(r)?1:0))*.5:Q/r.bars;w.style.setProperty("--head",(100*ee).toFixed(3)+"%"),U||A()}}addEventListener("iv:listen",L),addEventListener("hashchange",B);function K(){window.requestAnimationFrame&&(s&&cancelAnimationFrame(s),N=!0,d())}return Ve={state:t,wake:A,mount:K,dispose:j},Ve}function Wi(e,t,a){const n=Ce,{plot:i,turnEl:s}=e._refs,o=y=>n("span",null,n("span",null,y),n("span",{class:"ir-role"}),n("b",null,"–")),r=o("Band"),l=o("Player"),x=n("span",{class:"ir-counter"}),v=n("div",{class:"ir-fluid","aria-hidden":"true"}),p=n("div",{class:"ir-parts"},r,l);e.append(x,v,p),e.stage=v,e.plot=i,e.expanded=!0;const O=gi(t,a,e);e.update=(y,N)=>{const C=N?.mark?.response,X=C?.partnerLabel||y.partner||Ft(t,window.IntervalBand,C);y.partner=X,e.toggleAttribute("data-aligned",!0),e.toggleAttribute("data-review",!!y.review),O.hidden=!y.review,i.setAttribute("aria-hidden",String(!y.review)),ye(r.firstElementChild,X);const S=y.live?(y.recalled?"Recall · ":"")+yi(y,C,X):N?.inCountIn?"Count-in · "+(y.beat+1):"";e.toggleAttribute("data-count",!!N?.inCountIn),ye(x,y.review?"":S),l.lastElementChild.toggleAttribute("data-off",!y.input),!y.live&&!y.review&&(ut(r,null,y,0,!0),ut(l,null,y,0,!0),ye(r.lastElementChild,"–"),ye(l.lastElementChild,y.input?Kt(y.check):"Input off")),e.liveTurn=y.live&&xi(y,C,X),r.toggleAttribute("data-active",e.liveTurn===X),l.toggleAttribute("data-active",e.liveTurn==="Player"),y.review?ye(s,"Drag to compare"):e.liveTurn&&(ye(s,e.liveTurn),s.setAttribute("data-turn",e.liveTurn))},e.compare=(y,N,C)=>{const X=hi(y,N,C);ut(r,X[0],y,C,!0),ut(l,y.input&&X[1],y,C,!0);const[S,m]=X.map(Kt);if(ye(r.lastElementChild,S),ye(l.lastElementChild,y.input?m:"Input off"),y.review){const{label:Z}=bi(y,C);ye(x,""),O.setAttribute("aria-valuetext",(y.playerSide?"Player":y.partner)+" · "+Z+" · "+y.partner+" "+S+" · Player "+m)}}}function Yi(e,t,a,n){const i=t.choice,s=!!window.IntervalListen?.getDiagnostics?.().active,o=!ft(e,t)&&!t.study&&!e.writing?.()&&e.wmode!=="studio"&&!e.pending&&!!n&&(!!i?.mode||a?.mark?.response?.turn||s),r=e.view.querySelector(".ir-livebar");if(o&&!t.button._plot&&(t.button._plot=Rt("ir-pocket"),t.button.append(t.button._plot)),!o){t.button._plot?.remove(),t.button._plot=null,r&&r.remove();return}let l=r;if(!l){const P=Ce("i",{"aria-hidden":"true"}),j=Ce("span",{class:"ir-live-turn"}),B=Ce("span",{class:"ir-live-pips","aria-hidden":"true"}),k=Ce("span",{class:"ir-live-text"}),A=Ce("span",{class:"ir-meter","aria-hidden":"true"},P),F=Ce("button",{type:"button",class:"ir-live-setup","data-k":"response-live-open",onclick:()=>{t.open?t.open():window.IVBandResponse(e,t,{l:Ce})}},"Improvise"),L=Rt("ir-strip");l=Ce("div",{class:"ir-livebar"},j,B,L,Ce("span",{class:"ir-live-in"},A,k),F),j.setAttribute("role","status"),l._refs={turnEl:j,pipsEl:B,inText:k,meterFill:P,meterWrap:A,plot:L},Wi(l,e,t)}const x=e.view.querySelector(".ivj-subrow");if(x){const P=x.querySelector(".ivj-invite");(l.parentNode!==x||P&&l.nextElementSibling!==P)&&(P?P.before(l):x.append(l))}else(l.parentNode!==n.parentNode||l.nextElementSibling!==n)&&n.before(l);const{turnEl:v,pipsEl:p,inText:O,meterFill:y,meterWrap:N}=l._refs,C=a?.mark?.response,X=Ft(e,window.IntervalBand,C),S=C?.turn||a&&!a.inCountIn&&s&&l.stage?.clientWidth&&l.hasAttribute("data-aligned")&&l.liveTurn;if(!a&&l.hasAttribute?.("data-review"))ye(v,"Drag to compare");else if(S){const P=S;v.textContent!==P&&(v.textContent=P),v.setAttribute("data-turn",S)}else if(i?.mode){const P=xt[i.mode]||"Improvise",j=i.mode==="trade"?l.stage?.clientWidth?Je(i).turn===4?"Trade fours":"Trade twos":`${P} · ${X} / You`:P;v.textContent!==j&&(v.textContent=j),v.removeAttribute("data-turn")}else v.textContent!=="Listening"&&(v.textContent="Listening"),v.removeAttribute("data-turn");const m=C?.mode==="trade"&&C.span?C.span:0;m>0?(p.children.length!==m&&p.replaceChildren(...Array.from({length:m},()=>Ce("i"))),Array.from(p.children).forEach((P,j)=>P.toggleAttribute("data-now",C.barInTurn===j)),p.hidden=!1):p.hidden=!0;const Z=ti();O.textContent!==Z&&(O.textContent=Z);const D=window.IntervalListen?.getDiagnostics?.()||null;N.hidden=!D?.active,D?.active&&(y.style.width=Math.min(100,Math.round((D.rms||0)*420))+"%")}function wi(e,t){if(!document.getElementById("iv-response-style")){const i=document.createElement("style");i.id="iv-response-style",i.textContent=Si,document.head.append(i)}t.looping=()=>ft(e,t)||!e.songMode()||e.repeat()!=="off";let a,n;return t.paint=(i,s)=>{t.study&&(i?.mark!==a||!i)&&t.paintEnding?.();const o=ft(e,t),r=s||e.view.querySelector(o?".is-band .is-track":".iv-jam-rail");(r!==n||i?.mark!==a)&&(Ei(e,r,i,o),n=r,a=i?.mark),Ti(t,i),Yi(e,t,i,r),Ye(e,t).wake(),t.updateTransport?.()},Ct(e,t),t}window.IVBandResponse=function(e,t,{l:a}){const n=window.IntervalBand,i=e.view.closest(".iv");if(!i||i.querySelector("dialog.iv-response"))return;const s=a("dialog",{class:"iv-response","aria-labelledby":"ir-title"});let o=!1;const[,,,r,l,x,v]=Bt.find(z=>z[0]==="reply"),p={mode:r,space:l,variation:x,turn:v},O=!Object.hasOwn(t,"choice")&&!t.study&&!e.pending&&!e.playing&&!e.bandStarting,y=window.IntervalStore?.getJSON(Qt),N=Object.fromEntries(Object.keys(xt).map(z=>[z,Je(y?.[z])]));Object.hasOwn(N,t.choice?.mode)&&(N[t.choice.mode]=Je(t.choice));let C=!!t.choice?.guide;const X=()=>s.close(),S=(z,d,K,c,b)=>{const u=z.startsWith("preset-")||["play","play-here","done","expand"].includes(z),w=(z==="play-here"||z==="play")&&e.view.querySelector(".ir-fluid")?.clientWidth,T=z==="play-here"&&!w||z==="play"&&(w||o||e.pending)||z.startsWith("preset-")&&c;return a("button",{type:"button",class:[b,u&&"iv-btn",T&&"is-primary"].filter(Boolean).join(" "),"data-k":"response-"+z,"aria-pressed":c==null?null:String(c),onclick:K},d)};function m(z,d,K=!0){if(t!==e.responseState())return X();const c=t.revision=(t.revision||0)+1;z==="responsive"||z==="trade"?t.fullBand??=!!t.lesson:t.lesson||delete t.fullBand,z?(N[z]=Je({...N[z],...d}),t.choice={...N[z],mode:z,revision:c,...t.study&&z==="steady"&&{guide:C}},K&&window.IntervalStore?.setJSON(Qt,N)):t.choice=null,Ct(e,t),$()}ei||(ei=!0,addEventListener("hashchange",zi));let Z=null,D=null,P=null;const j=()=>{const z=window.IntervalListen?.getDiagnostics?.();return P?.dataset.duet==="true"&&!z?.active&&z?.status!=="starting"?z?.status==="denied"?"Input blocked. Allow microphone access to play a duet.":z?.status==="disconnected"?"Input disconnected. Reconnect to resume.":z?.status==="unsupported"||z?.error?"Input unavailable. Check the audio interface.":"Choose Audio input / mic to hear replies.":Mi()},B=()=>{if(P){const z=j();P.textContent!==z&&(P.textContent=z)}if(D){const z=window.IntervalListen?.getDiagnostics?.().rms||0,d=Math.min(100,Math.round(z*420))+"%";D.style.width!==d&&(D.style.width=d)}},k=()=>{Z||!window.IntervalListen?.subscribe||(Z=window.IntervalListen.subscribe(z=>{s.open&&(B(),z?.type==="state"&&$())}))};Qe=window.IntervalListen?.getInput?.()||"";let A=0,F=!1;const L=async z=>{const d=++A;if(F=!1,z==="off"){try{window.IntervalListen?.stop?.()}catch{}$();return}try{const[K]=await Promise.all([Ai(),n.ensureBandV2?.()]);if(d!==A||!s.open||document.hidden)return;k();const c=n.transport?.ctx||null,b=(bt.find(f=>f[0]===wt)||bt[1])[2],u=!K.getDiagnostics().active&&!t.choice?.mode,w=t.revision,T=await K.connect("mic",c,null,{sensitivity:b,deviceId:Qe});if(d!==A||!s.open||t!==e.responseState())return;T&&u&&w===t.revision&&!t.choice?.mode&&m(r,p,!1),T&&["responsive","trade"].includes(t.choice?.mode)&&(t.fullBand??=!1);try{window.IntervalBandV2?.attachListen?.()}catch{}z==="mic"&&K.listAudioInputs&&(Ot=await K.listAudioInputs()),$()}catch{$()}};window.IntervalListen&&k();function $(){const z=document.activeElement?.dataset?.k,d=O&&t.choice===void 0,K=d?p:t.choice||{},c=K.mode,b=Je(K),u=(h,se)=>a("div",{class:"ir-label"},h,se&&a("span",null,se)),w=(h,se)=>a("div",{class:"ir-options",role:"group","aria-label":h},se),T=(h,se,q)=>[u(se),w(se,q.map((oe,me)=>S(h+"-"+me,oe,()=>m(c,{[h]:me}),b[h]===me)))],f=e.pending?.song||e.song?.(),E=f?.band.keys||n.prefs.players.keys,g=f?.band.gtr||n.prefs.players.gtr,I=f?.band.synth||n.prefs.players.synth,_=f?.meter||e.song()?.meter||"4/4",U=f?.style||n.prefs.style,{sub:G,beats:J}=n.gridFor(U,_);t.previewBeats=J;const Y=window.IntervalListen?.getDiagnostics?.()||null,Q=c==="responsive"||c==="trade",ne=Q&&!(t.fullBand??(t.study&&!Y?.active)),fe=f?.trackV2Id==="v2:low-tide",ee=fe||ne||(n.getEngine?n.getEngine():"v2")!=="classic",ue=ne&&E.voice==="p_warm"&&!E.pack,ie=t.voice||(ue?"piano":E.voice),de=ee?!E?.on&&!I?.on&&!g?.on?pt.allOff:"":_!=="4/4"||G!==4&&!(U==="jazz"&&G===3)?pt.meter:!E.on||E.vol===0||!["ep","piano","moonlight","meta","p_warm"].includes(ie)?pt.keys:"",pe=Y?.active?Y.mode:"off",ge=ne&&c==="responsive"&&!Y?.active;P=a("p",{class:"ir-listen-status","data-k":"response-listen-status","data-duet":String(ne&&c==="responsive")}),P.textContent=j(),D=a("i",{"aria-hidden":"true"});const Te=a("div",{class:"ir-listen-row"},a("div",{class:"ir-section-head"},a("h3",null,"Listen")),w("Listen",[S("listen-off","Off",()=>L("off"),pe==="off"),S("listen-mic","Audio input / mic",()=>L("mic"),pe==="mic")]),Ot.length||Qe?a("select",{class:"ir-device","data-k":"response-listen-device","aria-label":"Audio input device",onchange:h=>{Qe=h.target.value,window.IntervalListen?.setInput?.(Qe),pe==="mic"&&L("mic")}},a("option",{value:"",selected:!Qe||null},"Default input"),Ot.map(h=>a("option",{value:h.deviceId,selected:Qe===h.deviceId||null},h.label))):null,pe==="mic"?[u("Sensitivity",bt.find(h=>h[0]===wt)?.[1]||"Med"),w("Sensitivity",bt.map(([h,se,q])=>S("listen-gate-"+h,se,()=>{wt=h;try{window.IntervalListen?.setSensitivity?.(q)}catch{}$()},wt===h)))]:null,a("div",{class:"ir-listen-meta"},P,pe==="mic"?a("span",{class:"ir-meter","aria-hidden":"true"},D):null)),Se={jazz:"The piano answers the walking bass with short, swung chords.",funk:"Bass and keys share a syncopated figure, then leave a gap.",neosoul:"The keys carry a line through the changes and leave room for a reply."},he=Ft(e,n,window.IntervalBand?.position?.()?.mark?.response,ne),Me={steady:"Keep the pulse, with small changes in touch and release.",responsive:ne?"Play a phrase. Listen for a solo reply in the gap.":fe?"Play over the rolling chords. Leave a gap for the piano to answer.":he==="Guitar"&&U==="funk"?"Play a short pickup. Leave a gap for a clipped guitar answer.":he==="Guitar"&&U==="slowblues"?"Let a note ring, then leave room for the guitar to answer over the change.":Se[U]||"The band follows the changes and leaves gaps between phrases.",trade:`${he} play${he==="Keys"?"":"s"} first. Take the next ${b.turn} bars.`},Ee=a("p",{class:"ir-info",role:"status"}),R=()=>!!(e.bandStarting||e.pending?.listening||e.playing),le=w("Keys for this jam",[fe?["piano","Grand"]:["",ue?"Piano":"Band"],["moonlight","Moonlight"],["meta","Upright piano"],["ep","EP"]].map(([h,se])=>{const q=S("voice-"+(h||"band"),se,()=>{R()||e.responseState()!==t||(t.voice=h||void 0,$())},h===(t.voice||(fe?E.voice:"")));return q.title=(h||ue?"":"Band · ")+n.KEYS_VOICES[h||(ue?"piano":E.voice)],h==="ep"&&q.setAttribute("aria-label","EP · Electric piano"),q}));le.classList.add("ir-voice");const ve=u("Keys for this jam",n.KEYS_VOICES[ie]||ie),we=()=>{if(t!==e.responseState())return X(),!1;if(R()||!ne)return!0;if(c==="responsive"&&!window.IntervalListen?.getDiagnostics?.().active){F=!0,o=!1,$();const h=s.querySelector('[data-k="response-listen-mic"]');return h?.focus(),h?.scrollIntoView({block:"nearest"}),!1}return t.fullBand=!1,d&&m(r,p,!1),!0},be=S("play","Play band",()=>{we()&&(o?te.reply&&!R()&&(te.reply=null,te.removeAttribute("data-review"),ye(Ee,"")):X(),e.primary(),o&&(t.updateTransport(),Ye(e,t).wake(!0)))},null,"ir-play"),je=!o&&!e.pending&&S("play-here","Play here",()=>{R()||!we()||(o=!0,s.scrollTop=0,$(),s.querySelector('[data-k="response-play"]')?.focus({preventScroll:!0}),e.primary(),t.updateTransport?.(),Ye(e,t).wake(!0))},null,"ir-play ir-play-here");t.updateTransport=()=>{const h=e.bandStarting?"Cancel start":R()?"Stop":e.pending?"Play preview":o?"Play band":"Play in Jam";if(!(be.textContent===h&&be.dataset.ready)){je&&(je.hidden=R()),be.textContent=h,be.toggleAttribute("data-stop",R()),be.dataset.ready="1";for(const se of le.children)se.disabled=R();ve.lastChild.textContent=R()?"Stop to change":n.KEYS_VOICES[ie]||ie}};const $e=([,,,h,se,q,oe])=>h===c&&se===b.space&&q===b.variation&&(h!=="trade"||oe===b.turn),Ke=a("div",{class:"ir-presets",role:"group","aria-label":"Improvisation presets"},Bt.map(h=>{const[se,q,oe,me,Pe,ht,Xe]=h,He=fe&&me==="responsive"?"Piano answers your gaps":fe&&me==="trade"?Xe+" bars each":!ne||me==="steady"?oe:me==="trade"?Xe+" bars each":"Solo in your gaps";return S("preset-"+se,[q,a("small",null,He)],()=>m(me,{space:Pe,variation:ht,turn:Xe}),$e(h))})),ze=f?.tempo||e.api.context.get().tempo,Le=a("small",null,[fe?f.title:n.STYLES[U]?.name,ze&&ze+" bpm",_].filter(Boolean).join("   ·   ")),Ue=a("span",{class:"ir-cue"}),Ie=a("span",{class:"ir-readout"}),De=a("b"),W=a("span"),Ze=a("div",{class:"ir-pips","aria-hidden":"true"}),nt=a("div",{class:"ir-pulse"},a("div",{class:"ir-pair"},De,W),Ze),qe=a("div",{class:"ir-changes","aria-hidden":"true"}),_e=()=>a("output",{class:"ir-tone","aria-live":"off"},a("strong"),a("samp",{class:"ir-role"})),Ne=a("div",{class:"ir-palette","aria-label":"Note colours"},["Root","Third","Fifth","Other"].map(h=>a("span",null,h))),ot=_e(),st=_e(),vt=a("div",{class:"ir-water"}),lt=Rt("ir-full"),ct=a("div",{class:"ir-chart"}),Tt=(h,se)=>a("span",{"aria-hidden":"true",html:window.IntervalIcons?.render(h,se)||""}),M=S("expand",Tt(o?"collapse":"fit",22),()=>{o=!o,s.scrollTop=0,$()},null,"ir-expand");M.title=o?"Show controls":"Expand visualizer",M.setAttribute("aria-label",M.title),M.setAttribute("aria-expanded",String(o));const te=a("div",{class:"ir-screen"},a("header",null,a("div",null,a("h2",{id:"ir-title"},"Improvise"),Le),nt,a("div",{class:"ir-clock"},Ue,Ie),M),a("div",{class:"ir-art","aria-hidden":"true"},vt),a("div",{class:"ir-staff"},qe,lt,ct));let ce;te.plot=lt,te.stage=vt,te.expanded=o;const re=o&&gi(e,t,te),ae=(h,se,q,oe)=>{const me=Kt(se);return ut(h,se,q,oe),ye(h.firstElementChild,me),h.toggleAttribute("data-on",!!se),me};te.compare=(h,se,q)=>{const[oe,me]=hi(h,se,q),Pe=h.partner||he,ht=ae(ot,oe,h,q),Xe=ae(st,me,h,q);if(h.review){const{bar:He,beat:dt,label:tt}=bi(h,q);ye(Ee,"Drag to compare"),ye(Ie,tt),ye(De,h.pairNames?.[0]||h.labels[He]||""),ye(W,h.pairNames?.[1]||h.labels[He+h.bars/2]||""),Array.from(Ze.children).forEach((Ge,gt)=>{Ge.toggleAttribute("data-current",gt===dt),Ge.toggleAttribute("data-past",gt<dt)}),re.setAttribute("aria-valuetext",(h.playerSide?"Player":Pe)+" · "+tt+" · "+Pe+" "+ht+" · Player "+Xe)}},te.update=(h,se)=>{o&&Array.from(Ne.children).forEach((Oe,Fe)=>{Oe.style.color=Mt[Fe][+!!h.dark]});const{live:q,bars:oe,trade:me,labels:Pe,index:ht,beat:Xe,beats:He,chord:dt}=h,tt=se?.mark?.response,Ge=me||h.gap?tt?.partnerLabel||h.partner||he:ne||fe?he:"Band";h.partner=Ge,te.toggleAttribute("data-match",o&&(q||h.review)),te.toggleAttribute("data-review",!!h.review),re&&(re.hidden=!h.review),lt.setAttribute("aria-hidden",String(!h.review));const gt=[Ge,me,oe,He,q,h.input,!!h.review].join("/");gt!==ce&&(ce=gt,te.toggleAttribute("data-aligned",!0),te.style?.setProperty?.("--span",me?oe/2:oe),Ze.replaceChildren(...Array.from({length:He},()=>a("i"))),qe.replaceChildren(...Array.from({length:me?oe:2*oe},()=>a("span"))),ct.toggleAttribute("data-trade",me),ct.replaceChildren(...[Ge,"Player"].map((Oe,Fe)=>a("span",{"data-part":Oe},a("b",null,Oe,Fe?st:ot,me?a("small",null,Fe&&q&&!h.input?"Input off":oe/2+" bars"):Fe&&!h.input?a("small",null,"Input off"):null,a("em")),me&&Array.from({length:oe/2},()=>a("i",{"aria-hidden":"true"})))))),Array.from(qe.children).forEach((Oe,Fe)=>{const jt=q&&ht===Fe%oe&&(me||Fe>=oe===at(h)),Jt=h.pairNames?.[Fe]||jt&&dt||Pe[Fe%oe];ye(Oe,Jt||"·"),Oe.toggleAttribute("data-now",jt)});const Zt=xi(h,tt,Ge);for(const Oe of ct.children){const Fe=q&&Zt===Oe.dataset.part,jt=Oe.dataset.part==="Player"?h.player:h.band;ye(Oe.querySelector("em"),kt(jt.at(-1))),Oe.toggleAttribute("data-active",Fe),Oe.querySelectorAll("i").forEach((Jt,Ki)=>Jt.toggleAttribute("data-now",Fe&&tt.barInTurn===Ki))}const mt=!!se?.inCountIn,ki=q?dt:Pe[0],Ht=q?h.following:Pe[1];ye(De,ki||""),ye(W,Ht&&Ht!==ki?Ht:"");for(const[Oe,Fe]of Array.from(Ze.children).entries())Fe.toggleAttribute("data-current",(q||mt)&&Oe===Xe),Fe.toggleAttribute("data-past",(q||mt)&&Oe<Xe);ye(Ue,h.review?"Last reply":q?Zt||"Band":mt?"Count-in":e.bandStarting?"Loading":"Preview"),ye(Ie,q?yi(h,tt,Ge):mt?"Beat "+(Xe+1)+" of "+He:me?Ge+" first":h.input?"Listening":"Chart"),te.toggleAttribute("data-count",mt),te.toggleAttribute("data-live",q),te.toggleAttribute("data-player",q&&(h.responsive?at(h):Zt==="Player")),te.setAttribute("aria-label",h.review?"Last reply":q?Ue.textContent+" · "+dt+" · "+Ie.textContent:"Preview · "+Pe.filter(Boolean).join(", "))},t.screen=te,t.notify=h=>{if(t.updateTransport(),te.hasAttribute("data-review"))ye(Ee,"Drag to compare");else if(o&&c==="trade"&&t.turn&&h?.startsWith(t.turn+" · ")){const q=window.IntervalListen?.getDiagnostics?.()?.active?"Audio":"Input off";ye(Ee,q+" · "+(te.reply?"Stop to compare":b.turn+" bars each"))}else F&&ge&&!R()?ye(Ee,"Select Audio input / mic to start."):ye(Ee,h||c&&de||"")};const xe=w("Mode",Object.entries(xt).map(([h,se])=>S(h,se,()=>m(h),c===h))),H=a("div",{class:"ir-section"},a("div",{class:"ir-section-head"},a("h3",null,"Band response"),S("original",a("span",null,c?null:Tt("check",16),"Original"),()=>m(null),!c,"ir-original")),a("div",{class:"ir-setting"},u("Backing"),w("Backing",[S("duet","Duet",()=>{t.fullBand=!1,d||!Q?m(r,p,!1):$()},ne),S("full-band",fe?"Soft piano":"Full band",()=>{t.fullBand=!0,d?m(r,p,!1):$()},!ne)])),Ke,u("Mode",c&&(Bt.find($e)?.[1]||"Custom")),xe,c==="trade"&&a("div",{class:"ir-setting"},u("Turn length"),w("Turn length",[2,4].map(h=>S("turn-"+h,h+" bars",()=>m(c,{turn:h}),b.turn===h)))),t.canGuide&&c==="steady"&&a("div",{class:"ir-setting"},u("Guide line"),w("Guide line",[!0,!1].map(h=>S("guide-"+(h?"on":"off"),h?"Piano":"Off",()=>{C=h,m(c)},C===h)))),a("p",{class:"ir-explain"},Me[c]||"The band plays the original arrangement.")),Ae=a("div",{class:"ir-section"},Te,!ee||he==="Keys"||he==="Piano"?[ve,le]:null,c&&a("div",{class:"ir-setting"},T("space","Space",["Close","Balanced","Open"])),c&&a("div",{class:"ir-setting"},T("variation","Variation",["Low","Medium","High"])));s.toggleAttribute("data-expanded",o),s.replaceChildren(te,...o?[]:[a("div",{class:"ir-main"},H,Ae)],a("footer",null,!o&&c&&S("reset","Reset",()=>m(c,Je()),null,"ir-link"),Ee,S("done","Done",X,null,"ir-done"),be,je||null,o&&Ne)),s.open&&Ye(e,t).mount(),t.notify(t.message),z&&s.querySelector('[data-k="'+CSS.escape(z)+'"]')?.focus({preventScroll:!0})}wi(e,t),$(),s.addEventListener("click",z=>{if(z.target!==s)return;const d=s.getBoundingClientRect();(z.clientX<d.left||z.clientX>d.right||z.clientY<d.top||z.clientY>d.bottom)&&X()}),s.addEventListener("close",()=>{A++,window.IntervalListen?.getState?.().status==="starting"&&window.IntervalListen.stop(),Z&&(Z(),Z=null),t.notify=t.updateTransport=t.screen=null,Ve?.state===t&&Ve.wake(!0),removeEventListener("hashchange",X),s.remove(),t.button.isConnected&&t.button.focus({preventScroll:!0})},{once:!0}),addEventListener("hashchange",X),i.append(s),s.showModal(),Ye(e,t).mount(),(s.querySelector(".ir-original[aria-pressed=true], .ir-presets [aria-pressed=true], .ir-options:not(.ir-voice) [aria-pressed=true]")||s.querySelector("header button")).focus({preventScroll:!0})};function $i(e,t,a,n=!1){if(!t.study)return;const i=window.IntervalBand,s=e.pending,o=s?.song||e.song(),r=o?.sections?.[0];if(e.writing()||e.wmode==="studio"||!r||o.sections.length!==1||!/^I V vi (IV|iv)$/.test(i.sectionTokens(r).join(" "))||!r.chords[3]?.[0]||(s?s.params.step!=="transfer":!e.songMode()||e.vamp()||i.getSpice()!==0))return;const l=e.phoneStage()&&!e.lying()&&innerHeight>705;if(n&&(s||l))return;const x=!n&&(s?e.view.querySelector(".is-band .is-track"):l?e.view.querySelector(".iv-jam-rail"):e.view.closest(".iv")?.querySelector(".iv-dock.is-jam .ivj-dock-cue"));if(!n&&(!x||e.view.querySelector(".ir-ending")))return;const v=r.chords[3][0].q==="min",p=s?["F","Fm"]:i.changeNames(["IV","iv"],e.api.context.get().tonic,o.key.mode),O=a("span",{role:"status"}),y=(S,m)=>{if(e.responseState()!==t||s!==e.pending||s?.saving||e.bandStarting||!s&&o!==e.song()||s?.listening&&i.previewing!=="handoff")return;const Z=D=>{D.sections[0].chords[3][0].q=S,(D.title==="Clear Morning"||D.title==="Clear Morning · Minor ending")&&(D.title=S==="min"?"Clear Morning · Minor ending":"Clear Morning")};if(r.chords[3][0].q!==S){if(s)Z(o),s.names[3]=p[+(S==="min")],s.listening&&i.updateLoop({song:o},!0),e.render();else if(e.editSong(Z,null,!0)===!1)return}!s&&!e.playing&&e.hearToken(S==="min"?"iv":"IV"),e.view.closest(".iv")?.querySelector('[data-k="'+m.dataset.k+'"]')?.focus({preventScroll:!0})},N=p.map((S,m)=>a("button",{type:"button",disabled:!!s?.saving,"data-k":m?"jam-ending-min":"jam-ending-maj","aria-pressed":String(!!m===v),onclick:Z=>y(m?"min":"maj",Z.currentTarget)},S)),C=a("div",{class:"ir-ending",role:"group","aria-label":"Ending"},a("b",null,"Ending"),...N,O),X=()=>{const m=(s?s.listening&&i.previewing==="handoff":e.songPlaying())&&i.soundingMarks()?.find(P=>P.bi===3),Z=!!m&&m.chord.q==="min"!==v,D=Z?t.looping()?"Next pass":"Next play":p[0]==="F"?v?"A → A♭ → G":"A → A → G":"";O.textContent!==D&&(O.textContent=D),C.toggleAttribute("data-queued",Z)};if(t.paintEnding=()=>{C.isConnected&&X()},X(),n)return C;s||l?x.before(C):(x.querySelector(".ir-ending")?.remove(),x.prepend(C))}window.IVBandResponse.bindState=wi,window.IVBandResponse.ending=$i})();
