(()=>{const N={steady:"Steady",responsive:"Responsive",trade:"Trade"},Q=[["space","Room to play","Steady · Open","steady",2,0,2],["reply","Short replies","Responsive","responsive",1,2,2],["twos","Trade twos","2 bars each","trade",2,1,2],["fours","Trade fours","4 bars each","trade",1,2,4]],U="interval.response.v1",B=e=>({space:[0,1,2].includes(e?.space)?e.space:1,variation:[0,1,2].includes(e?.variation)?e.variation:1,turn:e?.turn===4?4:2}),O={keys:"Select piano or electric piano and enable Keys in Write › Band.",allOff:"Enable Keys, Synth, or Guitar in Write › Band.",meter:"Choose a straight 4/4 groove or Jazz Swing for band response.",figure:"The written break takes priority on this pass."};let R=null,J=!1,D=[],q="";const $=[["low","Low",.65],["med","Med",1],["high","High",1.55]];let K="med";const de=()=>{if(window.IntervalListen){try{window.IntervalBandV2?.attachListen?.()}catch{}return Promise.resolve(window.IntervalListen)}return R||(R=new Promise((e,i)=>{const n=document.createElement("script");n.src=new URL("listen-worklet.js",document.baseURI).href,n.onload=()=>{try{window.IntervalBandV2?.attachListen?.()}catch{}e(window.IntervalListen)},n.onerror=a=>{R=null,i(a)},document.head.appendChild(n)})),R},le=()=>{if(!/^#\/jam(?:$|[/?])/.test(location.hash))try{window.IntervalListen?.stop?.()}catch{}},W=()=>{const e=window.IntervalListen,i=e?.getDiagnostics?e.getDiagnostics():null;if(!i||!i.active)return i&&i.status==="denied"?"Input blocked — chart-led":i&&i.status==="unsupported"?"Input unavailable — chart-led":i&&i.status==="disconnected"?"MIDI unplugged — chart-led":i&&i.status==="starting"?"Opening input…":"Chart-led · input off";const n=i.mode==="midi"?"MIDI":"Mic",a=window.IntervalBandV2?.status?.()?.liveAdapt,s=a?.dynamicLevel==="soft"?" · Soft":a?.dynamicLevel==="push"?" · Push":"",r=i.mode==="mic"&&i.rms>.72?" · Clipping — lower gain":"",l=a?.partnerIntent?" · "+a.partnerIntent[0].toUpperCase()+a.partnerIntent.slice(1):"";return i.lastNoteName?`Listening (${n}) · Heard ${i.lastNoteName}${s}${r}${l}`:i.onsetsHeard>0?`Listening (${n}) · Rhythm / chords${s}${r}${l}`:`Listening (${n}) · Quiet — chart-led${r}`},pe=`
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
  .iv .iv-jam.ivj2 .ivj-head3 [data-k=jam-response] {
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
    & .ir-listen-meta {display:flex;align-items:center;gap:8px;min-height:1.35em}
    & .ir-listen-status {font:500 13px/1.3 var(--iv-sans);color:var(--iv-muted);margin:0;flex:1;min-width:0}
    & .ir-meter {width:48px;height:6px;border-radius:3px;background:color-mix(in srgb,currentColor 16%,transparent);overflow:hidden;flex:none}
    & .ir-meter i {display:block;height:100%;width:0%;background:currentColor;transition:width 80ms linear}
    & .ir-device {width:100%;min-height:36px;border:1px solid var(--iv-rule);border-radius:8px;background:var(--iv-paper);color:var(--iv-ink);font:500 13px/1.2 var(--iv-sans);padding:4px 8px}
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
  `;function ce(e,i,n,a){const s=n?.mark?.response?.turn&&window.IntervalBand.soundingMarks();if(!i||!s&&!i.hasAttribute("data-trade"))return;const r=new Set;if(s)if(!a&&e.vamp())n.mark.response.turn==="Player"&&r.add(e.pos.chord);else if(!a&&e.songMode()){const l=new Set;for(const d of s)d.si===n.mark.si&&d.response?.turn==="Player"&&l.add(d.bi*2+d.seg);e.cells().forEach(({bar:d,half:h},g)=>{l.has(d*2+h)&&r.add(g)})}else{const l=a?0:e.bandFirst||0;s.forEach((d,h)=>{d.response?.turn==="Player"&&r.add(a?d.bi:(l+h)%i.children.length)})}i.toggleAttribute("data-trade",!!s),Array.from(i.children).forEach((l,d)=>{const h=r.has(d);l.toggleAttribute("data-answer",h),l.toggleAttribute("data-start",h&&!r.has(d-1)),l.toggleAttribute("data-end",h&&!r.has(d+1));const g=a?l:l.querySelector("button");h?g?.setAttribute("aria-description","Player"):g?.getAttribute("aria-description")==="Player"&&g.removeAttribute("aria-description")})}function ue(e,i){const n=i?.mark?.response,a=e.choice,s=i&&!i.counting&&((a?.revision||0)!==(n?.revision||0)||a?.mode!==n?.mode),r=n?.turn,l=n?.next&&i.beat===i.beats-1,d=l?n.next+" next":r,h=a?.guide&&(n?.guide??e.canGuide),g=d||(s?"Queued":n?.reason?"Original":h?"Guide":N[a?.mode]||"Improvise"),p=e.button,f=s?e.looping()?"Queued for the next pass.":"Queued for the next Play.":"",b=f||O[n?.reason]||(a?.guide&&!h?"The piano guide follows the four practice chords.":"")||(r?r+" · "+n.span+" bars"+(l?" · "+d:""):"");(p.dataset.label!==g||e.message!==b)&&(p.dataset.label=g,p.querySelector(".iv-btn-t").textContent=g,p.setAttribute("aria-label","Band response · "+g+(f&&r?" · "+f:"")),p.toggleAttribute("data-turn",!!r),p.toggleAttribute("data-queued",!!s),p.title=f||O[n?.reason]||"Band response");const I=!s&&n?.mode==="trade"?n.barInTurn:null;(e.message!==b||e.turn!==r||e.current!==I)&&(e.current=I,e.turn=r,e.message=b,e.notify?.(b))}const F=(e,i)=>e.pending?.response===i;function X(e,i){const n=F(e,i)?e.pending.listening&&window.IntervalBand.previewing==="handoff":e.bandOn();i.paint(n&&window.IntervalBand.position())}function Z(e,i){if(!document.getElementById("iv-response-style")){const s=document.createElement("style");s.id="iv-response-style",s.textContent=pe,document.head.append(s)}i.looping=()=>F(e,i)||!e.songMode()||e.repeat()!=="off";let n,a;return i.paint=(s,r)=>{i.study&&(s?.mark!==n||!s)&&i.paintEnding?.();const l=F(e,i),d=r||e.view.querySelector(l?".is-band .is-track":".iv-jam-rail");(d!==a||s?.mark!==n)&&(ce(e,d,s,l),a=d,n=s?.mark),ue(i,s),i.updateTransport?.()},X(e,i),i}window.IVBandResponse=function(e,i,{l:n}){const a=window.IntervalBand,s=e.view.closest(".iv");if(!s||s.querySelector("dialog.iv-response"))return;const r=n("dialog",{class:"iv-response","aria-labelledby":"ir-title"}),l=window.IntervalStore?.getJSON(U),d=Object.fromEntries(Object.keys(N).map(o=>[o,B(l?.[o])]));Object.hasOwn(d,i.choice?.mode)&&(d[i.choice.mode]=B(i.choice));let h=!!i.choice?.guide;const g=()=>r.close(),p=(o,c,u,x,k)=>n("button",{type:"button",class:k,"data-k":"response-"+o,"aria-pressed":x==null?null:String(x),onclick:u},c);function f(o,c){if(i!==e.responseState())return g();const u=i.revision=(i.revision||0)+1;o?(d[o]=B({...d[o],...c}),i.choice={...d[o],mode:o,revision:u,...i.study&&o==="steady"&&{guide:h}},window.IntervalStore?.setJSON(U,d)):i.choice=null,X(e,i),m()}J||(J=!0,addEventListener("hashchange",le));let b=null,I=null,A=null;const j=()=>{if(A&&(A.textContent=W()),I){const o=window.IntervalListen?.getDiagnostics?.().rms||0;I.style.width=Math.min(100,Math.round(o*420))+"%"}},T=()=>{b||!window.IntervalListen?.subscribe||(b=window.IntervalListen.subscribe(o=>{r.open&&(j(),o?.type==="state"&&m())}))},y=async o=>{if(o==="off"){try{window.IntervalListen?.stop?.()}catch{}m();return}try{const c=await de();T();const u=a.transport?.ctx||null,x=($.find(S=>S[0]===K)||$[1])[2],k=o==="mic"?Object.assign({sensitivity:x},q?{deviceId:q}:{}):{};await c.connect(o,u,null,k);try{window.IntervalBandV2?.attachListen?.()}catch{}o==="mic"&&c.listAudioInputs&&(D=await c.listAudioInputs()),m()}catch{m()}};window.IntervalListen&&T();function m(){const o=document.activeElement?.dataset?.k,c=i.choice||{},u=c.mode,x=B(c),k=(t,v)=>n("div",{class:"ir-label"},t,v&&n("span",null,v)),S=(t,v)=>n("div",{class:"ir-options",role:"group","aria-label":t},v),ee=(t,v,w)=>[k(v),S(v,w.map((L,M)=>p(t+"-"+M,L,()=>f(u,{[t]:M}),x[t]===M)))],E=e.pending?.song,P=E?.band.keys||a.prefs.players.keys,ve=E?.band.gtr||a.prefs.players.gtr,he=E?.band.synth||a.prefs.players.synth,ie=E?.meter||e.song()?.meter||"4/4",_=E?.style||a.prefs.style,ne=a.gridFor(_,ie).sub,V=i.voice||P.voice,me=(a.getEngine?a.getEngine():"v2")!=="classic"?!P?.on&&!he?.on&&!ve?.on?O.allOff:"":ie!=="4/4"||ne!==4&&!(_==="jazz"&&ne===3)?O.meter:!P.on||P.vol===0||!["ep","piano","moonlight","meta","p_warm"].includes(V)?O.keys:"",te=window.IntervalListen?.getDiagnostics?.()||null,C=te?.active?te.mode:"off";A=n("p",{class:"ir-listen-status","data-k":"response-listen-status"},W()),I=n("i",{"aria-hidden":"true"});const fe=n("div",{class:"ir-listen-row"},k("Listen",C==="off"?"Off":C==="midi"?"MIDI":"Mic"),S("Listen",[p("listen-off","Off",()=>y("off"),C==="off"),p("listen-mic","Mic",()=>y("mic"),C==="mic"),p("listen-midi","MIDI",()=>y("midi"),C==="midi")]),C==="mic"&&D.length>=2?n("select",{class:"ir-device","data-k":"response-listen-device","aria-label":"Audio input device",onchange:t=>{q=t.target.value,y("mic")}},n("option",{value:"",selected:!q||null},"Default input"),D.map(t=>n("option",{value:t.deviceId,selected:q===t.deviceId||null},t.label))):null,C==="mic"?[k("Sensitivity",$.find(t=>t[0]===K)?.[1]||"Med"),S("Sensitivity",$.map(([t,v,w])=>p("listen-gate-"+t,v,()=>{K=t;try{window.IntervalListen?.setSensitivity?.(w)}catch{}m()},K===t)))]:null,n("div",{class:"ir-listen-meta"},A,C==="mic"?n("span",{class:"ir-meter","aria-hidden":"true"},I):null)),be={steady:"Keep the pulse, with small changes in touch and release.",responsive:{jazz:"The piano answers the walking bass with short, swung chords.",funk:"Bass and keys share a syncopated figure, then leave a gap.",neosoul:"The keys carry a line through the changes and leave room for a reply."}[_]||"The band follows the changes and leaves gaps between phrases.",trade:"Keys play first. Take the next "+x.turn+" bars."},re=n("p",{class:"ir-info",role:"status"}),G=()=>!!(e.bandStarting||e.pending?.listening||e.playing),H=S("Keys for this jam",[["","Band"],["moonlight","Moonlight"],["meta","Meta"],["ep","EP"]].map(([t,v])=>{const w=p("voice-"+(t||"band"),v,()=>{G()||e.responseState()!==i||(i.voice=t||void 0,m())},t===(i.voice||""));return w.title=(t?"":"Band · ")+a.KEYS_VOICES[t||P.voice],t==="ep"&&w.setAttribute("aria-label","EP · Electric piano"),w}));H.classList.add("ir-voice");const ae=k("Keys for this jam",a.KEYS_VOICES[V]||V),z=p("play","Play band",()=>{if(i!==e.responseState())return g();g(),e.primary()},null,"ir-play");i.updateTransport=()=>{const t=e.bandStarting?"Cancel start":G()?"Stop":E?"Play preview":"Play band";if(!(z.textContent===t&&z.dataset.ready)){z.textContent=t,z.dataset.ready="1";for(const v of H.children)v.disabled=G();ae.lastChild.textContent=G()?"Stop to change":a.KEYS_VOICES[V]||V}};const oe=([,,,t,v,w,L])=>t===u&&v===x.space&&w===x.variation&&(t!=="trade"||L===x.turn),xe=n("div",{class:"ir-presets",role:"group","aria-label":"Improvisation presets"},Q.map(t=>{const[v,w,L,M,we,ye,ke]=t;return p("preset-"+v,[w,n("small",null,L)],()=>f(M,{space:we,variation:ye,turn:ke}),oe(t))})),Y=u==="trade"&&n("div",{class:"ir-chart",style:"--bars:"+x.turn},["Keys","Player"].map(t=>n("span",{"data-part":t},n("b",null,t+" · "+x.turn+" bars"),Array.from({length:x.turn},()=>n("i",{"aria-hidden":"true"})))));i.notify=t=>{if(i.updateTransport(),Y)for(const v of Y.children){const w=i.current!=null&&i.turn===v.dataset.part;v.toggleAttribute("data-active",w),v.querySelectorAll("i").forEach((L,M)=>L.toggleAttribute("data-now",w&&i.current===M))}re.textContent=t||u&&me||"Following the chart"};const se=E?.tempo||e.api.context.get().tempo;r.replaceChildren(n("header",null,n("div",null,n("small",null,[a.STYLES[_]?.name,se&&se+" bpm"].filter(Boolean).join(" · ")),n("h2",{id:"ir-title"},"Improvise")),p("original","Original",()=>f(null),!u)),n("div",{class:"ir-main"},xe,fe,ae,H,k("Mode",u&&(Q.find(oe)?.[1]||"Custom")),S("Mode",Object.entries(N).map(([t,v])=>p(t,v,()=>f(t),u===t))),n("p",null,be[u]||"Play the original arrangement or choose a preset for these changes."),u==="trade"&&[k("Turn length"),S("Turn length",[2,4].map(t=>p("turn-"+t,t+" bars",()=>f(u,{turn:t}),x.turn===t))),Y],i.canGuide&&u==="steady"&&[k("Guide line"),S("Guide line",[!0,!1].map(t=>p("guide-"+(t?"on":"off"),t?"Piano":"Off",()=>{h=t,f(u)},h===t)))],u&&ee("space","Space",["Close","Balanced","Open"]),u&&ee("variation","Variation",["Low","Medium","High"]),re),n("footer",null,u&&p("reset","Reset",()=>f(u,B()),null,"ir-link"),p("done","Done",g,null,"ir-done"),z)),i.notify(i.message),o&&r.querySelector('[data-k="'+CSS.escape(o)+'"]')?.focus({preventScroll:!0})}Z(e,i),m(),r.addEventListener("click",o=>{if(o.target!==r)return;const c=r.getBoundingClientRect();(o.clientX<c.left||o.clientX>c.right||o.clientY<c.top||o.clientY>c.bottom)&&g()}),r.addEventListener("close",()=>{b&&(b(),b=null),i.notify=i.updateTransport=null,removeEventListener("hashchange",g),r.remove(),i.button.isConnected&&i.button.focus({preventScroll:!0})},{once:!0}),addEventListener("hashchange",g),s.append(r),r.showModal(),(r.querySelector("header [aria-pressed=true], .ir-presets [aria-pressed=true], .ir-options:not(.ir-voice) [aria-pressed=true]")||r.querySelector("header button")).focus({preventScroll:!0})};function ge(e,i,n,a=!1){if(!i.study)return;const s=window.IntervalBand,r=e.pending,l=r?.song||e.song(),d=l?.sections?.[0];if(e.writing()||e.wmode==="studio"||!d||l.sections.length!==1||!/^I V vi (IV|iv)$/.test(s.sectionTokens(d).join(" "))||!d.chords[3]?.[0]||(r?r.params.step!=="transfer":!e.songMode()||e.vamp()||s.getSpice()!==0))return;const h=e.phoneStage()&&!e.lying()&&innerHeight>705;if(a&&(r||h))return;const g=!a&&(r?e.view.querySelector(".is-band .is-track"):h?e.view.querySelector(".iv-jam-rail"):e.view.closest(".iv")?.querySelector(".iv-dock.is-jam .ivj-dock-cue"));if(!a&&(!g||e.view.querySelector(".ir-ending")))return;const p=d.chords[3][0].q==="min",f=r?["F","Fm"]:s.changeNames(["IV","iv"],e.api.context.get().tonic,l.key.mode),b=n("span",{role:"status"}),I=(y,m)=>{if(e.responseState()!==i||r!==e.pending||r?.saving||e.bandStarting||!r&&l!==e.song()||r?.listening&&s.previewing!=="handoff")return;const o=c=>{c.sections[0].chords[3][0].q=y,(c.title==="Clear Morning"||c.title==="Clear Morning · Minor ending")&&(c.title=y==="min"?"Clear Morning · Minor ending":"Clear Morning")};if(d.chords[3][0].q!==y){if(r)o(l),r.names[3]=f[+(y==="min")],r.listening&&s.updateLoop({song:l},!0),e.render();else if(e.editSong(o,null,!0)===!1)return}!r&&!e.playing&&e.hearToken(y==="min"?"iv":"IV"),e.view.closest(".iv")?.querySelector('[data-k="'+m.dataset.k+'"]')?.focus({preventScroll:!0})},A=f.map((y,m)=>n("button",{type:"button",disabled:!!r?.saving,"data-k":m?"jam-ending-min":"jam-ending-maj","aria-pressed":String(!!m===p),onclick:o=>I(m?"min":"maj",o.currentTarget)},y)),j=n("div",{class:"ir-ending",role:"group","aria-label":"Ending"},n("b",null,"Ending"),...A,b),T=()=>{const m=(r?r.listening&&s.previewing==="handoff":e.songPlaying())&&s.soundingMarks()?.find(u=>u.bi===3),o=!!m&&m.chord.q==="min"!==p,c=o?i.looping()?"Next pass":"Next play":f[0]==="F"?p?"A → A♭ → G":"A → A → G":"";b.textContent!==c&&(b.textContent=c),j.toggleAttribute("data-queued",o)};if(i.paintEnding=()=>{j.isConnected&&T()},T(),a)return j;r||h?g.before(j):(g.querySelector(".ir-ending")?.remove(),g.prepend(j))}window.IVBandResponse.bindState=Z,window.IVBandResponse.ending=ge})();
