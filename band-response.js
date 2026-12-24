(()=>{const z={steady:"Steady",responsive:"Responsive",trade:"Trade"},V=[["space","Room to play","Steady · Open","steady",2,0,2],["reply","Short replies","Responsive","responsive",1,2,2],["twos","Trade twos","2 bars each","trade",2,1,2],["fours","Trade fours","4 bars each","trade",1,2,4]],R="interval.response.v1",q=e=>({space:[0,1,2].includes(e?.space)?e.space:1,variation:[0,1,2].includes(e?.variation)?e.variation:1,turn:e?.turn===4?4:2}),T={keys:"Select piano or electric piano and enable Keys in Write › Band.",meter:"Choose a straight 4/4 groove or Jazz Swing for band response.",figure:"The written break takes priority on this pass."},H=`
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
  `;function X(e,i,t,s){const o=t?.mark?.response?.turn&&window.IntervalBand.soundingMarks();if(!i||!o&&!i.hasAttribute("data-trade"))return;const n=new Set;if(o)if(!s&&e.vamp())t.mark.response.turn==="Player"&&n.add(e.pos.chord);else if(!s&&e.songMode()){const p=new Set;for(const a of o)a.si===t.mark.si&&a.response?.turn==="Player"&&p.add(a.bi*2+a.seg);e.cells().forEach(({bar:a,half:v},c)=>{p.has(a*2+v)&&n.add(c)})}else{const p=s?0:e.bandFirst||0;o.forEach((a,v)=>{a.response?.turn==="Player"&&n.add(s?a.bi:(p+v)%i.children.length)})}i.toggleAttribute("data-trade",!!o),Array.from(i.children).forEach((p,a)=>{const v=n.has(a);p.toggleAttribute("data-answer",v),p.toggleAttribute("data-start",v&&!n.has(a-1)),p.toggleAttribute("data-end",v&&!n.has(a+1));const c=s?p:p.querySelector("button");v?c?.setAttribute("aria-description","Player"):c?.getAttribute("aria-description")==="Player"&&c.removeAttribute("aria-description")})}function W(e,i){const t=i?.mark?.response,s=e.choice,o=i&&!i.counting&&((s?.revision||0)!==(t?.revision||0)||s?.mode!==t?.mode),n=t?.turn,p=t?.next&&i.beat===i.beats-1,a=p?t.next+" next":n,v=s?.guide&&(t?.guide??e.canGuide),c=a||(o?"Queued":t?.reason?"Original":v?"Guide":z[s?.mode]||"Improvise"),u=e.button,h=o?e.looping()?"Queued for the next pass.":"Queued for the next Play.":"",w=h||T[t?.reason]||(s?.guide&&!v?"The piano guide follows the four practice chords.":"")||(n?n+" · "+t.span+" bars"+(p?" · "+a:""):"");(u.dataset.label!==c||e.message!==w)&&(u.dataset.label=c,u.querySelector(".iv-btn-t").textContent=c,u.setAttribute("aria-label","Band response · "+c+(h&&n?" · "+h:"")),u.toggleAttribute("data-turn",!!n),u.toggleAttribute("data-queued",!!o),u.title=h||T[t?.reason]||"Band response");const l=!o&&t?.mode==="trade"?t.barInTurn:null;(e.message!==w||e.turn!==n||e.current!==l)&&(e.current=l,e.turn=n,e.message=w,e.notify?.(w))}const O=(e,i)=>e.pending?.response===i;function L(e,i){const t=O(e,i)?e.pending.listening&&window.IntervalBand.previewing==="handoff":e.bandOn();i.paint(t&&window.IntervalBand.position())}function G(e,i){if(!document.getElementById("iv-response-style")){const o=document.createElement("style");o.id="iv-response-style",o.textContent=H,document.head.append(o)}i.looping=()=>O(e,i)||!e.songMode()||e.repeat()!=="off";let t,s;return i.paint=(o,n)=>{i.study&&(o?.mark!==t||!o)&&i.paintEnding?.();const p=O(e,i),a=n||e.view.querySelector(p?".is-band .is-track":".iv-jam-rail");(a!==s||o?.mark!==t)&&(X(e,a,o,p),s=a,t=o?.mark),W(i,o),i.updateTransport?.()},L(e,i),i}window.IVBandResponse=function(e,i,{l:t}){const s=window.IntervalBand,o=e.view.closest(".iv");if(!o||o.querySelector("dialog.iv-response"))return;const n=t("dialog",{class:"iv-response","aria-labelledby":"ir-title"}),p=window.IntervalStore?.getJSON(R),a=Object.fromEntries(Object.keys(z).map(l=>[l,q(p?.[l])]));Object.hasOwn(a,i.choice?.mode)&&(a[i.choice.mode]=q(i.choice));let v=!!i.choice?.guide;const c=()=>n.close(),u=(l,f,d,x,b)=>t("button",{type:"button",class:b,"data-k":"response-"+l,"aria-pressed":x==null?null:String(x),onclick:d},f);function h(l,f){if(i!==e.responseState())return c();const d=i.revision=(i.revision||0)+1;l?(a[l]=q({...a[l],...f}),i.choice={...a[l],mode:l,revision:d,...i.study&&l==="steady"&&{guide:v}},window.IntervalStore?.setJSON(R,a)):i.choice=null,L(e,i),w()}function w(){const l=document.activeElement?.dataset?.k,f=i.choice||{},d=f.mode,x=q(f),b=(r,g)=>t("div",{class:"ir-label"},r,g&&t("span",null,g)),m=(r,g)=>t("div",{class:"ir-options",role:"group","aria-label":r},g),S=(r,g,k)=>[b(g),m(g,k.map((C,j)=>u(r+"-"+j,C,()=>h(d,{[r]:j}),x[r]===j)))],y=e.pending?.song,E=y?.band.keys||s.prefs.players.keys,F=y?.meter||e.song()?.meter||"4/4",B=y?.style||s.prefs.style,N=s.gridFor(B,F).sub,A=i.voice||E.voice,U=F!=="4/4"||N!==4&&!(B==="jazz"&&N===3)?T.meter:!E.on||E.vol===0||!["ep","piano","moonlight","meta","p_warm"].includes(A)?T.keys:"",Z={steady:"Keep the pulse, with small changes in touch and release.",responsive:{jazz:"The piano answers the walking bass with short, swung chords.",funk:"Bass and keys share a syncopated figure, then leave a gap.",neosoul:"The keys carry a line through the changes and leave room for a reply."}[B]||"The band follows the changes and leaves gaps between phrases.",trade:"Keys play first. Take the next "+x.turn+" bars."},Y=t("p",{class:"ir-info",role:"status"}),M=()=>!!(e.bandStarting||e.pending?.listening||e.playing),P=m("Keys for this jam",[["","Band"],["moonlight","Moonlight"],["meta","Meta"],["ep","EP"]].map(([r,g])=>{const k=u("voice-"+(r||"band"),g,()=>{M()||e.responseState()!==i||(i.voice=r||void 0,w())},r===(i.voice||""));return k.title=(r?"":"Band · ")+s.KEYS_VOICES[r||E.voice],r==="ep"&&k.setAttribute("aria-label","EP · Electric piano"),k}));P.classList.add("ir-voice");const Q=b("Keys for this jam",s.KEYS_VOICES[A]||A),I=u("play","Play band",()=>{if(i!==e.responseState())return c();c(),e.primary()},null,"ir-play");i.updateTransport=()=>{const r=e.bandStarting?"Cancel start":M()?"Stop":y?"Play preview":"Play band";if(!(I.textContent===r&&I.dataset.ready)){I.textContent=r,I.dataset.ready="1";for(const g of P.children)g.disabled=M();Q.lastChild.textContent=M()?"Stop to change":s.KEYS_VOICES[A]||A}};const _=([,,,r,g,k,C])=>r===d&&g===x.space&&k===x.variation&&(r!=="trade"||C===x.turn),D=t("div",{class:"ir-presets",role:"group","aria-label":"Improvisation presets"},V.map(r=>{const[g,k,C,j,ee,ie,ne]=r;return u("preset-"+g,[k,t("small",null,C)],()=>h(j,{space:ee,variation:ie,turn:ne}),_(r))})),K=d==="trade"&&t("div",{class:"ir-chart",style:"--bars:"+x.turn},["Keys","Player"].map(r=>t("span",{"data-part":r},t("b",null,r+" · "+x.turn+" bars"),Array.from({length:x.turn},()=>t("i",{"aria-hidden":"true"})))));i.notify=r=>{if(i.updateTransport(),K)for(const g of K.children){const k=i.current!=null&&i.turn===g.dataset.part;g.toggleAttribute("data-active",k),g.querySelectorAll("i").forEach((C,j)=>C.toggleAttribute("data-now",k&&i.current===j))}Y.textContent=r||d&&U||"Following the chart"};const J=y?.tempo||e.api.context.get().tempo;n.replaceChildren(t("header",null,t("div",null,t("small",null,[s.STYLES[B]?.name,J&&J+" bpm"].filter(Boolean).join(" · ")),t("h2",{id:"ir-title"},"Improvise")),u("original","Original",()=>h(null),!d)),t("div",{class:"ir-main"},D,Q,P,b("Mode",d&&(V.find(_)?.[1]||"Custom")),m("Mode",Object.entries(z).map(([r,g])=>u(r,g,()=>h(r),d===r))),t("p",null,Z[d]||"Play the original arrangement or choose a preset for these changes."),d==="trade"&&[b("Turn length"),m("Turn length",[2,4].map(r=>u("turn-"+r,r+" bars",()=>h(d,{turn:r}),x.turn===r))),K],i.canGuide&&d==="steady"&&[b("Guide line"),m("Guide line",[!0,!1].map(r=>u("guide-"+(r?"on":"off"),r?"Piano":"Off",()=>{v=r,h(d)},v===r)))],d&&S("space","Space",["Close","Balanced","Open"]),d&&S("variation","Variation",["Low","Medium","High"]),Y),t("footer",null,d&&u("reset","Reset",()=>h(d,q()),null,"ir-link"),u("done","Done",c,null,"ir-done"),I)),i.notify(i.message),l&&n.querySelector('[data-k="'+CSS.escape(l)+'"]')?.focus({preventScroll:!0})}G(e,i),w(),n.addEventListener("click",l=>{if(l.target!==n)return;const f=n.getBoundingClientRect();(l.clientX<f.left||l.clientX>f.right||l.clientY<f.top||l.clientY>f.bottom)&&c()}),n.addEventListener("close",()=>{i.notify=i.updateTransport=null,removeEventListener("hashchange",c),n.remove(),i.button.isConnected&&i.button.focus({preventScroll:!0})},{once:!0}),addEventListener("hashchange",c),o.append(n),n.showModal(),(n.querySelector("header [aria-pressed=true], .ir-presets [aria-pressed=true], .ir-options:not(.ir-voice) [aria-pressed=true]")||n.querySelector("header button")).focus({preventScroll:!0})};function $(e,i,t,s=!1){if(!i.study)return;const o=window.IntervalBand,n=e.pending,p=n?.song||e.song(),a=p?.sections?.[0];if(e.writing()||e.wmode==="studio"||!a||p.sections.length!==1||!/^I V vi (IV|iv)$/.test(o.sectionTokens(a).join(" "))||!a.chords[3]?.[0]||(n?n.params.step!=="transfer":!e.songMode()||e.vamp()||o.getSpice()!==0))return;const v=e.phoneStage()&&!e.lying()&&innerHeight>705;if(s&&(n||v))return;const c=!s&&(n?e.view.querySelector(".is-band .is-track"):v?e.view.querySelector(".iv-jam-rail"):e.view.closest(".iv")?.querySelector(".iv-dock.is-jam .ivj-dock-cue"));if(!s&&(!c||e.view.querySelector(".ir-ending")))return;const u=a.chords[3][0].q==="min",h=n?["F","Fm"]:o.changeNames(["IV","iv"],e.api.context.get().tonic,p.key.mode),w=t("span",{role:"status"}),l=(b,m)=>{if(e.responseState()!==i||n!==e.pending||n?.saving||e.bandStarting||!n&&p!==e.song()||n?.listening&&o.previewing!=="handoff")return;const S=y=>{y.sections[0].chords[3][0].q=b,(y.title==="Clear Morning"||y.title==="Clear Morning · Minor ending")&&(y.title=b==="min"?"Clear Morning · Minor ending":"Clear Morning")};if(a.chords[3][0].q!==b){if(n)S(p),n.names[3]=h[+(b==="min")],n.listening&&o.updateLoop({song:p},!0),e.render();else if(e.editSong(S,null,!0)===!1)return}!n&&!e.playing&&e.hearToken(b==="min"?"iv":"IV"),e.view.closest(".iv")?.querySelector('[data-k="'+m.dataset.k+'"]')?.focus({preventScroll:!0})},f=h.map((b,m)=>t("button",{type:"button",disabled:!!n?.saving,"data-k":m?"jam-ending-min":"jam-ending-maj","aria-pressed":String(!!m===u),onclick:S=>l(m?"min":"maj",S.currentTarget)},b)),d=t("div",{class:"ir-ending",role:"group","aria-label":"Ending"},t("b",null,"Ending"),...f,w),x=()=>{const m=(n?n.listening&&o.previewing==="handoff":e.songPlaying())&&o.soundingMarks()?.find(E=>E.bi===3),S=!!m&&m.chord.q==="min"!==u,y=S?i.looping()?"Next pass":"Next play":h[0]==="F"?u?"A → A♭ → G":"A → A → G":"";w.textContent!==y&&(w.textContent=y),d.toggleAttribute("data-queued",S)};if(i.paintEnding=()=>{d.isConnected&&x()},x(),s)return d;n||v?c.before(d):(c.querySelector(".ir-ending")?.remove(),c.prepend(d))}window.IVBandResponse.bindState=G,window.IVBandResponse.ending=$})();
