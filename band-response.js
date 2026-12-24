(()=>{const H={steady:"Steady",responsive:"Responsive",trade:"Trade"},W=[["reply","Short replies","Band answers your gaps","responsive",1,2,2],["twos","Trade twos","2 bars band · 2 bars you","trade",2,1,2],["fours","Trade fours","4 bars band · 4 bars you","trade",1,2,4],["space","Room to play","Steady · open backing","steady",2,0,2]],X="interval.response.v1",T=e=>({space:[0,1,2].includes(e?.space)?e.space:1,variation:[0,1,2].includes(e?.variation)?e.variation:1,turn:e?.turn===4?4:2}),O={keys:"Select piano or electric piano and enable Keys in Write › Band.",allOff:"Enable Keys, Synth, or Guitar in Write › Band.",meter:"Choose a straight 4/4 groove or Jazz Swing for band response.",figure:"The written break takes priority on this pass."};let K=null,Z=!1,Y=[],E="";const R=[["low","Low",.65],["med","Med",1],["high","High",1.55]];let G="med";const ce=()=>{if(window.IntervalListen){try{window.IntervalBandV2?.attachListen?.()}catch{}return Promise.resolve(window.IntervalListen)}return K||(K=new Promise((e,n)=>{const t=document.createElement("script");t.src=new URL("listen-worklet.js",document.baseURI).href,t.onload=()=>{try{window.IntervalBandV2?.attachListen?.()}catch{}e(window.IntervalListen)},t.onerror=a=>{K=null,n(a)},document.head.appendChild(t)})),K},ue=()=>{if(!/^#\/jam(?:$|[/?])/.test(location.hash))try{window.IntervalListen?.stop?.()}catch{}},ge=(e,n,t)=>{if(t?.partnerLabel)return t.partnerLabel;const a=e.pending?.song||e.song?.(),o=String(a?.style||n?.prefs?.style||"pop").toLowerCase(),i=/metal|heavy|thrash|djent|thall|nwobhm|death|prog|punk|hardcore|stoner|doom/.test(o),l=a?.band||n?.prefs?.players||{},s=l.keys,c=l.gtr,g=l.synth;return i&&c?.on!==!1&&c?.voice!=="uke"&&c?.voice!=="baritone"?"Guitar":s?.on!==!1&&s?.voice!=="strings"?"Keys":g?.on?"Synth":c?.on!==!1&&c?.voice!=="uke"&&c?.voice!=="baritone"?"Guitar":"Keys"},ee=()=>{const e=window.IntervalListen,n=e?.getDiagnostics?e.getDiagnostics():null;if(!n||!n.active)return n&&n.status==="denied"?"Input blocked — allow access in your browser, or play chart-led":n&&n.status==="unsupported"?"Input unavailable in this browser — chart-led":n&&n.status==="disconnected"?"Input disconnected · Chart-led":n&&n.status==="starting"?"Opening input…":"Chart-led · Input off. Choose a microphone or audio interface to play live.";const t=n.deviceLabel||"Audio",a=window.IntervalBandV2?.status?.()?.liveAdapt,o=a?.dynamicLevel==="soft"?" · Soft":a?.dynamicLevel==="push"?" · Push":"",i=n.mode==="mic"&&n.rms>.72?" · Clipping — lower gain":"",l=a?.partnerIntent?" · "+a.partnerIntent[0].toUpperCase()+a.partnerIntent.slice(1):"";return n.lastNoteName?`Listening (${t}) · Heard ${n.lastNoteName}${o}${i}${l}`:n.onsetsHeard>0?`Listening (${t}) · Rhythm / chords${o}${i}${l}`:`Listening (${t}) · Play to cue the band${i}`},ve=`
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
  .iv dialog.iv-response {
    --side:clamp(12px,calc(4*var(--iv-vw,1vw)),24px);
    box-sizing:border-box; position:fixed; inset:0; margin:auto; padding:0;
    width:min(474px,calc(calc(100*var(--iv-vw,1vw)) - 20px)); max-width:none; max-height:calc(calc(100*var(--iv-vh,1dvh)) - 24px);
    overscroll-behavior:contain; overflow:auto; border:1px solid var(--iv-rule); border-radius:16px;
    background:var(--iv-paper); color:var(--iv-ink); font:500 14px/1.35 var(--iv-sans);
    box-shadow:0 20px 56px #0004; text-align:left; scroll-padding-block:8px 86px;
    &::backdrop {background:rgb(12 11 10 / .48)}
    & header, & footer, & .ir-label {display:flex;align-items:center;justify-content:space-between;gap:8px}
    & header {padding:var(--side) var(--side) 12px}
    & h2 {font:550 32px/1.1 Newsreader,Georgia,serif;letter-spacing:-.035em;margin:0}
    & small, & .ir-label span, & .ir-info {font:500 13px/1.35 var(--iv-sans); color:var(--iv-muted)}
    & .ir-main {padding-inline:var(--side)}
    & p {font:inherit;margin:10px 0 0;text-wrap:pretty}
    & .ir-label {font-weight:620;margin:10px 0 4px}
    & .ir-options {display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px}
    & button {box-sizing:border-box; cursor:pointer;font:600 clamp(13px,calc(3.65*var(--iv-vw,1vw)),15px)/1.2 var(--iv-sans);
      color:inherit;background:transparent;min-height:44px;border:1px solid var(--iv-rule);padding:3px 6px;margin:0;
      border-radius:8px;overflow-wrap:anywhere}
    & button:hover {background:color-mix(in srgb,currentColor 7%,transparent)}
    & button:focus-visible {outline:2px solid var(--iv-ink);outline-offset:2px}
    & button[aria-pressed=true], & button.ir-play {color:var(--iv-paper);background:var(--iv-ink)}
    & button.ir-link {padding-inline:2px;border-color:transparent;text-decoration:underline;text-underline-offset:4px;font-size:13px}
    & .ir-presets {display:grid;grid-template-columns:1fr 1fr;gap:6px}
    & .ir-presets button {text-align:left;padding:9px 12px;font-size:16px;letter-spacing:-.015em}
    & .ir-presets small {display:block;margin-top:3px;letter-spacing:0}
    & button[aria-pressed=true] small {color:inherit}
    & .ir-voice {grid-template-columns:1fr 1.65fr 1fr .85fr; grid-auto-flow:row}
    & .ir-voice button:disabled {opacity:.72;cursor:default}
    & .ir-voice button[aria-pressed=true] {opacity:1}
    & footer {position:sticky;bottom:0;margin-top:12px;background:var(--iv-paper);border-top:1px solid var(--iv-rule);
      padding:10px var(--side) max(10px,env(safe-area-inset-bottom))}
    & .ir-play {padding-inline:18px}
    & .ir-done {padding-inline:14px;margin-left:auto}
    & .ir-info {min-height:1.35em}
    & .ir-chart {display:flex;gap:8px;margin:10px 0 0}
    & .ir-chart span {flex:1;text-align:center;font-weight:600;display:grid;grid-template-columns:repeat(var(--bars),1fr);gap:3px}
    & .ir-chart b {grid-column:1/-1;font:inherit}
    & .ir-chart i {grid-row:2;height:9px;border:1px solid currentColor;border-radius:2px;opacity:.45}
    & .ir-chart [data-active] i {opacity:1}
    & .ir-chart i[data-now] {background:currentColor}
    & .ir-listen-row {display:grid;gap:4px;margin-top:4px}
    & .ir-step-kicker {font:650 11px/1.2 var(--iv-sans);letter-spacing:.06em;text-transform:uppercase;color:var(--iv-muted);margin:14px 0 6px;padding-top:10px;border-top:1px solid var(--iv-rule)}
    & .ir-step-kicker:first-child {margin-top:0;padding-top:0;border-top:0}
    & .ir-listen-meta {display:flex;align-items:center;gap:8px;min-height:1.35em}
    & .ir-listen-status {font:500 13px/1.3 var(--iv-sans);color:var(--iv-muted);margin:0;flex:1;min-width:0}
    & .ir-meter {width:48px;height:6px;border-radius:3px;background:color-mix(in srgb,currentColor 16%,transparent);overflow:hidden;flex:none}
    & .ir-meter i {display:block;height:100%;width:0%;background:currentColor;transition:width 80ms linear}
    & .ir-device {width:100%;min-height:44px;border:1px solid var(--iv-rule);border-radius:8px;background:var(--iv-paper);color:var(--iv-ink);font:500 13px/1.2 var(--iv-sans);padding:4px 8px}
    @media (max-width:365px) {
      & .ir-options button {font-size:12px;padding-inline:1px}
      & .ir-presets button {font-size:15px;padding:7px}
      & footer button {padding-inline:6px}
    }
    @media (max-height:400px) { & footer {position:static} }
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
  @media(max-width:360px){.iv dialog.iv-response{padding:13px} .iv dialog.iv-response button{padding:0 2px}}
  @media(max-height:690px){
    .iv dialog.iv-response {
      padding:12px 14px;
      & .ir-label {margin:8px 0 4px}
      & .ir-chart, & p {margin-top:7px}
      & .ir-chart span {padding:3px 0}
      & footer {position:sticky;bottom:-12px;margin-top:8px;background:var(--iv-paper);padding:6px 0}
      & h2 {font-size:26px}
      & button {scroll-margin-bottom:60px}
    }
  }
  `;function he(e,n,t,a){const o=t?.mark?.response?.turn&&window.IntervalBand.soundingMarks();if(!n||!o&&!n.hasAttribute("data-trade"))return;const i=new Set;if(o)if(!a&&e.vamp())t.mark.response.turn==="Player"&&i.add(e.pos.chord);else if(!a&&e.songMode()){const l=new Set;for(const s of o)s.si===t.mark.si&&s.response?.turn==="Player"&&l.add(s.bi*2+s.seg);e.cells().forEach(({bar:s,half:c},g)=>{l.has(s*2+c)&&i.add(g)})}else{const l=a?0:e.bandFirst||0;o.forEach((s,c)=>{s.response?.turn==="Player"&&i.add(a?s.bi:(l+c)%n.children.length)})}n.toggleAttribute("data-trade",!!o),Array.from(n.children).forEach((l,s)=>{const c=i.has(s);l.toggleAttribute("data-answer",c),l.toggleAttribute("data-start",c&&!i.has(s-1)),l.toggleAttribute("data-end",c&&!i.has(s+1));const g=a?l:l.querySelector("button");c?g?.setAttribute("aria-description","Player"):g?.getAttribute("aria-description")==="Player"&&g.removeAttribute("aria-description")})}function fe(e,n){const t=n?.mark?.response,a=e.choice,o=n&&!n.counting&&((a?.revision||0)!==(t?.revision||0)||a?.mode!==t?.mode),i=t?.turn,l=t?.next&&n.beat===n.beats-1,s=l?t.next+" next":i,c=a?.guide&&(t?.guide??e.canGuide),g=s||(o?"Queued":t?.reason?"Original":c?"Guide":H[a?.mode]||"Improvise"),p=e.button,h=o?e.looping()?"Queued for the next pass.":"Queued for the next Play.":"",m=h||O[t?.reason]||(a?.guide&&!c?"The piano guide follows the four practice chords.":"")||(i?i+" · "+t.span+" bars"+(l?" · "+s:""):"");(p.dataset.label!==g||e.message!==m)&&(p.dataset.label=g,p.querySelector(".iv-btn-t").textContent=g,p.setAttribute("aria-label","Band response · "+g+(h&&i?" · "+h:"")),p.toggleAttribute("data-turn",!!i),p.toggleAttribute("data-queued",!!o),p.title=h||O[t?.reason]||"Band response"),p.toggleAttribute("data-active",!!(a?.mode&&!t?.reason)),p.toggleAttribute("data-listening",!!window.IntervalListen?.getDiagnostics?.().active);const L=!o&&t?.mode==="trade"?t.barInTurn:null;(e.message!==m||e.turn!==i||e.current!==L)&&(e.current=L,e.turn=i,e.message=m,e.notify?.(m))}const D=(e,n)=>e.pending?.response===n;function ne(e,n){const t=D(e,n)?e.pending.listening&&window.IntervalBand.previewing==="handoff":e.bandOn();n.paint(t&&window.IntervalBand.position())}function te(e,n){if(!document.getElementById("iv-response-style")){const o=document.createElement("style");o.id="iv-response-style",o.textContent=ve,document.head.append(o)}n.looping=()=>D(e,n)||!e.songMode()||e.repeat()!=="off";let t,a;return n.paint=(o,i)=>{n.study&&(o?.mark!==t||!o)&&n.paintEnding?.();const l=D(e,n),s=i||e.view.querySelector(l?".is-band .is-track":".iv-jam-rail");(s!==a||o?.mark!==t)&&(he(e,s,o,l),a=s,t=o?.mark),fe(n,o),n.updateTransport?.()},ne(e,n),n}window.IVBandResponse=function(e,n,{l:t}){const a=window.IntervalBand,o=e.view.closest(".iv");if(!o||o.querySelector("dialog.iv-response"))return;const i=t("dialog",{class:"iv-response","aria-labelledby":"ir-title"}),l=window.IntervalStore?.getJSON(X),s=Object.fromEntries(Object.keys(H).map(d=>[d,T(l?.[d])]));Object.hasOwn(s,n.choice?.mode)&&(s[n.choice.mode]=T(n.choice));let c=!!n.choice?.guide;const g=()=>i.close(),p=(d,b,u,x,S)=>t("button",{type:"button",class:S,"data-k":"response-"+d,"aria-pressed":x==null?null:String(x),onclick:u},b);function h(d,b){if(n!==e.responseState())return g();const u=n.revision=(n.revision||0)+1;d?(s[d]=T({...s[d],...b}),n.choice={...s[d],mode:d,revision:u,...n.study&&d==="steady"&&{guide:c}},window.IntervalStore?.setJSON(X,s)):n.choice=null,ne(e,n),f()}Z||(Z=!0,addEventListener("hashchange",ue));let m=null,L=null,B=null;const A=()=>{if(B&&(B.textContent=ee()),L){const d=window.IntervalListen?.getDiagnostics?.().rms||0;L.style.width=Math.min(100,Math.round(d*420))+"%"}},P=()=>{m||!window.IntervalListen?.subscribe||(m=window.IntervalListen.subscribe(d=>{i.open&&(A(),d?.type==="state"&&f())}))};E=window.IntervalListen?.getInput?.()||"";let y=0;const k=async d=>{const b=++y;if(d==="off"){try{window.IntervalListen?.stop?.()}catch{}f();return}try{const[u]=await Promise.all([ce(),a.ensureBandV2?.()]);if(b!==y||!i.open||document.hidden)return;P();const x=a.transport?.ctx||null,S=(R.find(I=>I[0]===G)||R[1])[2];await u.connect("mic",x,null,{sensitivity:S,deviceId:E});try{window.IntervalBandV2?.attachListen?.()}catch{}d==="mic"&&u.listAudioInputs&&(Y=await u.listAudioInputs()),f()}catch{f()}};window.IntervalListen&&P();function f(){const d=document.activeElement?.dataset?.k,b=n.choice||{},u=b.mode,x=T(b),S=(r,v)=>t("div",{class:"ir-label"},r,v&&t("span",null,v)),I=(r,v)=>t("div",{class:"ir-options",role:"group","aria-label":r},v),ie=(r,v,w)=>[S(v),I(v,w.map((C,j)=>p(r+"-"+j,C,()=>h(u,{[r]:j}),x[r]===j)))],q=e.pending?.song||e.song?.(),V=q?.band.keys||a.prefs.players.keys,me=q?.band.gtr||a.prefs.players.gtr,xe=q?.band.synth||a.prefs.players.synth,re=q?.meter||e.song()?.meter||"4/4",N=q?.style||a.prefs.style,ae=a.gridFor(N,re).sub,z=n.voice||V.voice,oe=(a.getEngine?a.getEngine():"v2")!=="classic",we=oe?!V?.on&&!xe?.on&&!me?.on?O.allOff:"":re!=="4/4"||ae!==4&&!(N==="jazz"&&ae===3)?O.meter:!V.on||V.vol===0||!["ep","piano","moonlight","meta","p_warm"].includes(z)?O.keys:"",U=window.IntervalListen?.getDiagnostics?.()||null,M=U?.active?U.mode:"off";B=t("p",{class:"ir-listen-status","data-k":"response-listen-status"},ee()),L=t("i",{"aria-hidden":"true"});const ye=t("div",{class:"ir-listen-row"},S("Listen",M==="off"?"Off":U.deviceLabel||"Audio"),I("Listen",[p("listen-off","Off",()=>k("off"),M==="off"),p("listen-mic","Audio input / mic",()=>k("mic"),M==="mic")]),Y.length||E?t("select",{class:"ir-device","data-k":"response-listen-device","aria-label":"Audio input device",onchange:r=>{E=r.target.value,window.IntervalListen?.setInput?.(E),M==="mic"&&k("mic")}},t("option",{value:"",selected:!E||null},"Default input"),Y.map(r=>t("option",{value:r.deviceId,selected:E===r.deviceId||null},r.label))):null,M==="mic"?[S("Sensitivity",R.find(r=>r[0]===G)?.[1]||"Med"),I("Sensitivity",R.map(([r,v,w])=>p("listen-gate-"+r,v,()=>{G=r;try{window.IntervalListen?.setSensitivity?.(w)}catch{}f()},G===r)))]:null,t("div",{class:"ir-listen-meta"},B,M==="mic"?t("span",{class:"ir-meter","aria-hidden":"true"},L):null)),ke={jazz:"The piano answers the walking bass with short, swung chords.",funk:"Bass and keys share a syncopated figure, then leave a gap.",neosoul:"The keys carry a line through the changes and leave room for a reply."},_=ge(e,a,window.IntervalBand?.position?.()?.mark?.response),Se={steady:"Keep the pulse, with small changes in touch and release.",responsive:ke[N]||"The band follows the changes and leaves gaps between phrases.",trade:`${_} play${_==="Keys"?"":"s"} first. Take the next ${x.turn} bars.`},se=t("p",{class:"ir-info",role:"status"}),F=()=>!!(e.bandStarting||e.pending?.listening||e.playing),Q=I("Keys for this jam",[["","Band"],["moonlight","Moonlight"],["meta","Meta"],["ep","EP"]].map(([r,v])=>{const w=p("voice-"+(r||"band"),v,()=>{F()||e.responseState()!==n||(n.voice=r||void 0,f())},r===(n.voice||""));return w.title=(r?"":"Band · ")+a.KEYS_VOICES[r||V.voice],r==="ep"&&w.setAttribute("aria-label","EP · Electric piano"),w}));Q.classList.add("ir-voice");const de=S("Keys for this jam",a.KEYS_VOICES[z]||z),$=p("play","Play band",()=>{if(n!==e.responseState())return g();g(),e.primary()},null,"ir-play");n.updateTransport=()=>{const r=e.bandStarting?"Cancel start":F()?"Stop":e.pending?"Play preview":"Play band";if(!($.textContent===r&&$.dataset.ready)){$.textContent=r,$.dataset.ready="1";for(const v of Q.children)v.disabled=F();de.lastChild.textContent=F()?"Stop to change":a.KEYS_VOICES[z]||z}};const le=([,,,r,v,w,C])=>r===u&&v===x.space&&w===x.variation&&(r!=="trade"||C===x.turn),Ie=t("div",{class:"ir-presets",role:"group","aria-label":"Improvisation presets"},W.map(r=>{const[v,w,C,j,Le,Ce,Ee]=r;return p("preset-"+v,[w,t("small",null,C)],()=>h(j,{space:Le,variation:Ce,turn:Ee}),le(r))})),J=u==="trade"&&t("div",{class:"ir-chart",style:"--bars:"+x.turn},[_,"Player"].map(r=>t("span",{"data-part":r},t("b",null,r+" · "+x.turn+" bars"),Array.from({length:x.turn},()=>t("i",{"aria-hidden":"true"})))));n.notify=r=>{if(n.updateTransport(),J)for(const v of J.children){const w=n.current!=null&&n.turn===v.dataset.part;v.toggleAttribute("data-active",w),v.querySelectorAll("i").forEach((C,j)=>C.toggleAttribute("data-now",w&&n.current===j))}se.textContent=r||u&&we||"Following the chart"};const pe=q?.tempo||e.api.context.get().tempo;i.replaceChildren(t("header",null,t("div",null,t("small",null,[a.STYLES[N]?.name,pe&&pe+" bpm"].filter(Boolean).join(" · ")),t("h2",{id:"ir-title"},"Improvise")),p("original","Original",()=>h(null),!u)),t("div",{class:"ir-main"},t("div",{class:"ir-step-kicker"},"1 · How the band responds"),Ie,t("div",{class:"ir-step-kicker"},"2 · Your instrument"),ye,t("div",{class:"ir-step-kicker"},"Fine-tune"),!oe||_==="Keys"?[de,Q]:null,S("Mode",u&&(W.find(le)?.[1]||"Custom")),I("Mode",Object.entries(H).map(([r,v])=>p(r,v,()=>h(r),u===r))),t("p",null,Se[u]||"Play the original arrangement or pick a response above."),u==="trade"&&[S("Turn length"),I("Turn length",[2,4].map(r=>p("turn-"+r,r+" bars",()=>h(u,{turn:r}),x.turn===r))),J],n.canGuide&&u==="steady"&&[S("Guide line"),I("Guide line",[!0,!1].map(r=>p("guide-"+(r?"on":"off"),r?"Piano":"Off",()=>{c=r,h(u)},c===r)))],u&&ie("space","Space",["Close","Balanced","Open"]),u&&ie("variation","Variation",["Low","Medium","High"]),se),t("footer",null,u&&p("reset","Reset",()=>h(u,T()),null,"ir-link"),p("done","Done",g,null,"ir-done"),$)),n.notify(n.message),d&&i.querySelector('[data-k="'+CSS.escape(d)+'"]')?.focus({preventScroll:!0})}te(e,n),f(),i.addEventListener("click",d=>{if(d.target!==i)return;const b=i.getBoundingClientRect();(d.clientX<b.left||d.clientX>b.right||d.clientY<b.top||d.clientY>b.bottom)&&g()}),i.addEventListener("close",()=>{y++,window.IntervalListen?.getState?.().status==="starting"&&window.IntervalListen.stop(),m&&(m(),m=null),n.notify=n.updateTransport=null,removeEventListener("hashchange",g),i.remove(),n.button.isConnected&&n.button.focus({preventScroll:!0})},{once:!0}),addEventListener("hashchange",g),o.append(i),i.showModal(),(i.querySelector("header [aria-pressed=true], .ir-presets [aria-pressed=true], .ir-options:not(.ir-voice) [aria-pressed=true]")||i.querySelector("header button")).focus({preventScroll:!0})};function be(e,n,t,a=!1){if(!n.study)return;const o=window.IntervalBand,i=e.pending,l=i?.song||e.song(),s=l?.sections?.[0];if(e.writing()||e.wmode==="studio"||!s||l.sections.length!==1||!/^I V vi (IV|iv)$/.test(o.sectionTokens(s).join(" "))||!s.chords[3]?.[0]||(i?i.params.step!=="transfer":!e.songMode()||e.vamp()||o.getSpice()!==0))return;const c=e.phoneStage()&&!e.lying()&&innerHeight>705;if(a&&(i||c))return;const g=!a&&(i?e.view.querySelector(".is-band .is-track"):c?e.view.querySelector(".iv-jam-rail"):e.view.closest(".iv")?.querySelector(".iv-dock.is-jam .ivj-dock-cue"));if(!a&&(!g||e.view.querySelector(".ir-ending")))return;const p=s.chords[3][0].q==="min",h=i?["F","Fm"]:o.changeNames(["IV","iv"],e.api.context.get().tonic,l.key.mode),m=t("span",{role:"status"}),L=(y,k)=>{if(e.responseState()!==n||i!==e.pending||i?.saving||e.bandStarting||!i&&l!==e.song()||i?.listening&&o.previewing!=="handoff")return;const f=d=>{d.sections[0].chords[3][0].q=y,(d.title==="Clear Morning"||d.title==="Clear Morning · Minor ending")&&(d.title=y==="min"?"Clear Morning · Minor ending":"Clear Morning")};if(s.chords[3][0].q!==y){if(i)f(l),i.names[3]=h[+(y==="min")],i.listening&&o.updateLoop({song:l},!0),e.render();else if(e.editSong(f,null,!0)===!1)return}!i&&!e.playing&&e.hearToken(y==="min"?"iv":"IV"),e.view.closest(".iv")?.querySelector('[data-k="'+k.dataset.k+'"]')?.focus({preventScroll:!0})},B=h.map((y,k)=>t("button",{type:"button",disabled:!!i?.saving,"data-k":k?"jam-ending-min":"jam-ending-maj","aria-pressed":String(!!k===p),onclick:f=>L(k?"min":"maj",f.currentTarget)},y)),A=t("div",{class:"ir-ending",role:"group","aria-label":"Ending"},t("b",null,"Ending"),...B,m),P=()=>{const k=(i?i.listening&&o.previewing==="handoff":e.songPlaying())&&o.soundingMarks()?.find(b=>b.bi===3),f=!!k&&k.chord.q==="min"!==p,d=f?n.looping()?"Next pass":"Next play":h[0]==="F"?p?"A → A♭ → G":"A → A → G":"";m.textContent!==d&&(m.textContent=d),A.toggleAttribute("data-queued",f)};if(n.paintEnding=()=>{A.isConnected&&P()},P(),a)return A;i||c?g.before(A):(g.querySelector(".ir-ending")?.remove(),g.prepend(A))}window.IVBandResponse.bindState=te,window.IVBandResponse.ending=be})();
