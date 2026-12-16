(()=>{const k={steady:"Steady",responsive:"Responsive",trade:"Trade"},T={steady:"Steady",responsive:"Responsive",trade:"Exchange"},B="interval.response.v1",y=e=>({space:[0,1,2].includes(e?.space)?e.space:1,variation:[0,1,2].includes(e?.variation)?e.variation:1,turn:e?.turn===4?4:2}),S={keys:"Select piano or electric piano and enable Keys in Write › Band.",meter:"Use a straight 4/4 groove for band response.",figure:"The written break takes priority on this pass."},G=`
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
    .iv .iv-jam.ivj2 .ivj-centre.is-study .ivj-chartrow {margin:0}
  }
  .iv dialog.iv-response {
    box-sizing:border-box; position:fixed; inset:0; margin:auto; padding:clamp(16px,calc(4*var(--iv-vw,1vw)),28px);
    width:min(440px,calc(calc(100*var(--iv-vw,1vw)) - 24px)); max-height:calc(calc(100*var(--iv-vh,1dvh)) - 32px);
    overscroll-behavior:contain; overflow:auto; border:1px solid var(--iv-rule); border-radius:16px;
    background:var(--iv-paper); color:var(--iv-ink); font:500 15px/1.4 var(--iv-sans);
    box-shadow:0 20px 56px #0004; text-align:left;
    &::backdrop {background:rgb(12 11 10 / .46)}
    & header, & footer, & .ir-label {display:flex;align-items:center;justify-content:space-between;gap:8px}
    & h2 {font:560 30px/1.1 Newsreader,Georgia,serif;letter-spacing:-.035em;margin:0}
    & p {font:inherit; margin:12px 0 0; color:var(--iv-muted); text-wrap:pretty}
    & .ir-label {font-weight:600;margin:16px 0 7px}
    & .ir-label span {font-size:13px;color:var(--iv-muted);font-weight:500}
    & .ir-options {display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px}
    & button {cursor:pointer;font:600 clamp(13px,calc(3.7*var(--iv-vw,1vw)),15px)/1.2 var(--iv-sans);border-radius:8px;
      color:inherit;background:transparent;min-height:44px;border:1px solid var(--iv-rule);padding:0 5px;margin:0}
    & button:hover {background:color-mix(in srgb,currentColor 7%,transparent)}
    & button:focus-visible {outline:2px solid currentColor;outline-offset:2px}
    & button[aria-pressed=true], & button.ir-done {color:var(--iv-paper);background:var(--iv-ink)}
    & button.ir-link {border-color:transparent;text-decoration:underline;text-underline-offset:4px}
    & footer {margin-top:16px;padding-top:12px;border-top:1px solid var(--iv-rule)}
    & .ir-done {padding-inline:24px;margin-left:auto}
    & .ir-info {font-size:13px;min-height:1.4em}
    & .ir-chart {display:flex;gap:4px;margin:14px 0 0}
    & .ir-chart span {flex:1;text-align:center; padding:6px 0;border-block:1px solid var(--iv-rule);font-weight:600}
    & .ir-chart span[data-active] {box-shadow:inset 0 -3px currentColor}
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
  `;function R(e,i,t,s){const n=t?.mark?.response?.turn&&window.IntervalBand.soundingMarks();if(!i||!n&&!i.hasAttribute("data-trade"))return;const r=new Set;if(n)if(!s&&e.vamp())t.mark.response.turn==="Player"&&r.add(e.pos.chord);else if(!s&&e.songMode()){const p=new Set;for(const o of n)o.si===t.mark.si&&o.response?.turn==="Player"&&p.add(o.bi*2+o.seg);e.cells().forEach(({bar:o,half:g},c)=>{p.has(o*2+g)&&r.add(c)})}else{const p=s?0:e.bandFirst||0;n.forEach((o,g)=>{o.response?.turn==="Player"&&r.add(s?o.bi:(p+g)%i.children.length)})}i.toggleAttribute("data-trade",!!n),Array.from(i.children).forEach((p,o)=>{const g=r.has(o);p.toggleAttribute("data-answer",g),p.toggleAttribute("data-start",g&&!r.has(o-1)),p.toggleAttribute("data-end",g&&!r.has(o+1));const c=s?p:p.querySelector("button");g?c?.setAttribute("aria-description","Player"):c?.getAttribute("aria-description")==="Player"&&c.removeAttribute("aria-description")})}function V(e,i){const t=i?.mark?.response,s=e.choice,n=i&&!i.counting&&((s?.revision||0)!==(t?.revision||0)||s?.mode!==t?.mode),r=t?.turn,p=t?.next&&i.beat===i.beats-1,o=p?t.next+" next":r,g=s?.guide&&(t?.guide??e.canGuide),c=o||(n?"Queued":t?.reason?"Original":g?"Guide":k[s?.mode]||"Band response"),v=e.button,b=n?e.looping()?"Queued for the next pass.":"Queued for the next Play.":"",m=b||S[t?.reason]||(s?.guide&&!g?"The piano guide follows the four practice chords.":"")||(r?r+" · "+t.span+" bars"+(p?" · "+o:""):"");(v.dataset.label!==c||e.message!==m)&&(v.dataset.label=c,v.querySelector(".iv-btn-t").textContent=c,v.setAttribute("aria-label","Band response · "+c+(b&&r?" · "+b:"")),v.toggleAttribute("data-turn",!!r),v.toggleAttribute("data-queued",!!n),v.title=b||S[t?.reason]||"Band response"),(e.message!==m||e.turn!==r)&&(e.turn=r,e.message=m,e.notify?.(m))}const C=(e,i)=>e.pending?.response===i;function E(e,i){const t=C(e,i)?e.pending.listening&&window.IntervalBand.previewing==="handoff":e.bandOn();i.paint(t&&window.IntervalBand.position())}function M(e,i){if(!document.getElementById("iv-response-style")){const n=document.createElement("style");n.id="iv-response-style",n.textContent=G,document.head.append(n)}i.looping=()=>C(e,i)||!e.songMode()||e.repeat()!=="off";let t,s;return i.paint=(n,r)=>{i.study&&(n?.mark!==t||!n)&&i.paintEnding?.();const p=C(e,i),o=r||e.view.querySelector(p?".is-band .is-track":".iv-jam-rail");(o!==s||n?.mark!==t)&&(R(e,o,n,p),s=o,t=n?.mark),V(i,n)},E(e,i),i}window.IVBandResponse=function(e,i,{l:t}){const s=window.IntervalBand,n=e.view.closest(".iv");if(!n||n.querySelector("dialog.iv-response"))return;const r=t("dialog",{class:"iv-response","aria-labelledby":"ir-title"}),p=window.IntervalStore?.getJSON(B),o=Object.fromEntries(Object.keys(k).map(d=>[d,y(p?.[d])]));Object.hasOwn(o,i.choice?.mode)&&(o[i.choice.mode]=y(i.choice));let g=!!i.choice?.guide;const c=()=>r.close(),v=(d,u,a,h,f)=>t("button",{type:"button",class:f,"data-k":"response-"+d,"aria-pressed":h==null?null:String(h),onclick:a},u);function b(d,u){if(i!==e.responseState())return c();const a=i.revision=(i.revision||0)+1;d?(o[d]=y({...o[d],...u}),i.choice={...o[d],mode:d,revision:a,...i.study&&d==="steady"&&{guide:g}},window.IntervalStore?.setJSON(B,o)):i.choice=null,E(e,i),m()}function m(){const d=document.activeElement?.dataset?.k,u=i.choice||{},a=u.mode,h=y(u),f=h.space!==1||h.variation!==1||h.turn!==2,w=(l,x)=>t("div",{class:"ir-label"},l,x&&t("span",null,x)),j=(l,x)=>t("div",{class:"ir-options",role:"group","aria-label":l},x),I=(l,x,F)=>[w(x),j(x,F.map((Q,A)=>v(l+"-"+A,Q,()=>b(a,{[l]:A}),h[l]===A)))],q=e.pending?.song?.band.keys||s.prefs.players.keys,O=e.pending?.song?.meter||e.song()?.meter,L=O&&O!=="4/4"?S.meter:!q.on||q.vol===0||!["ep","piano","p_warm"].includes(q.voice)?S.keys:"",N=e.pending?.song?.style||s.prefs.style,K={steady:"A fixed pulse with small changes in touch and release.",responsive:"The band follows the chart. Keys answer in the gaps between phrases.",trade:"A written keys call, then space for your answer. Bass and drums keep time."},P=t("p",{class:"ir-info",role:"status"});i.notify=l=>{for(const x of r.querySelectorAll(".ir-chart span"))x.toggleAttribute("data-active",i.turn===x.dataset.part);P.textContent=l||a&&L||(a&&["funk","neosoul"].includes(N)?"Piano trio on compatible charts. Guitar rests.":"No microphone needed.")},r.replaceChildren(...[t("header",null,t("h2",{id:"ir-title"},"Band response"),v("original","Original",()=>b(null),!a)),w("Mode",a&&(f?"Custom":T[a])),j("Mode",Object.entries(k).map(([l,x])=>v(l,x,()=>b(l),a===l))),t("p",null,K[a]||"Play the original arrangement or choose a response for this session."),a==="trade"&&[w("Turn length"),j("Turn length",[2,4].map(l=>v("turn-"+l,l+" bars",()=>b(a,{turn:l}),h.turn===l))),t("div",{class:"ir-chart"},t("span",{"data-part":"Keys"},"Keys · "+h.turn+" bars"),t("span",{"data-part":"Player"},"Player · "+h.turn+" bars"))],i.canGuide&&a==="steady"&&[w("Guide line"),j("Guide line",[!0,!1].map(l=>v("guide-"+(l?"on":"off"),l?"Piano":"Off",()=>{g=l,b(a)},g===l)))],a&&I("space","Space",["Close","Balanced","Open"]),a&&I("variation","Variation",["Low","Medium","High"]),P,t("footer",null,a&&v("reset","Reset "+k[a],()=>b(a,y()),null,"ir-link"),v("done","Done",c,null,"ir-done"))].flat().filter(Boolean)),i.notify(i.message),d&&r.querySelector('[data-k="'+CSS.escape(d)+'"]')?.focus({preventScroll:!0})}M(e,i),m(),r.addEventListener("click",d=>{if(d.target!==r)return;const u=r.getBoundingClientRect();(d.clientX<u.left||d.clientX>u.right||d.clientY<u.top||d.clientY>u.bottom)&&c()}),r.addEventListener("close",()=>{i.notify=null,removeEventListener("hashchange",c),r.remove(),i.button.isConnected&&i.button.focus({preventScroll:!0})},{once:!0}),addEventListener("hashchange",c),n.append(r),r.showModal(),r.querySelector("[aria-pressed=true]")?.focus({preventScroll:!0})};function z(e,i,t){const s=window.IntervalBand,n=e.pending,r=n?.song||e.song(),p=r?.sections?.[0];if(e.writing()||e.wmode==="studio"||!p||r.sections.length!==1||!i.study||!/^I V vi (IV|iv)$/.test(s.sectionTokens(p).join(" "))||!p.chords[3]?.[0]||(n?n.params.step!=="transfer":!e.songMode()||e.vamp()||s.getSpice()!==0))return;const o=n?e.view.querySelector(".is-band .is-track"):e.phoneStage()&&!e.lying()&&innerHeight>705?e.view.querySelector(".iv-jam-rail"):e.view.closest(".iv")?.querySelector(".iv-dock.is-jam .ivj-dock-cue");if(!o||e.view.querySelector(".ir-ending"))return;const g=p.chords[3][0].q==="min",c=n?["F","Fm"]:s.changeNames(["IV","iv"],e.api.context.get().tonic,r.key.mode),v=t("span",{role:"status"}),b=(u,a)=>{if(e.responseState()!==i||n!==e.pending||n?.saving||e.bandStarting||!n&&r!==e.song()||n?.listening&&s.previewing!=="handoff")return;const h=f=>{f.sections[0].chords[3][0].q=u,(f.title==="Clear Morning"||f.title==="Clear Morning · Minor ending")&&(f.title=u==="min"?"Clear Morning · Minor ending":"Clear Morning")};if(p.chords[3][0].q!==u){if(n)h(r),n.names[3]=c[+(u==="min")],n.listening&&s.updateLoop({song:r},!0),e.render();else if(e.editSong(h,null,!0)===!1)return}!n&&!e.playing&&e.hearToken(u==="min"?"iv":"IV"),e.view.closest(".iv")?.querySelector('[data-k="'+a.dataset.k+'"]')?.focus({preventScroll:!0})},m=c.map((u,a)=>t("button",{type:"button",disabled:!!n?.saving,"data-k":a?"jam-ending-min":"jam-ending-maj","aria-pressed":String(!!a===g),onclick:h=>b(a?"min":"maj",h.currentTarget)},u)),d=t("div",{class:"ir-ending",role:"group","aria-label":"Ending"},t("b",null,"Ending"),...m,v);i.paintEnding=()=>{if(!d.isConnected)return;const a=(n?n.listening&&s.previewing==="handoff":e.songPlaying())&&s.soundingMarks()?.find(w=>w.bi===3),h=!!a&&a.chord.q==="min"!==g,f=h?i.looping()?"Next pass":"Next play":c[0]==="F"?g?"A → A♭ → G":"A → A → G":"";v.textContent!==f&&(v.textContent=f),d.toggleAttribute("data-queued",h)},n||o.classList.contains("iv-jam-rail")?o.before(d):(o.querySelector(".ir-ending")?.remove(),o.prepend(d)),i.paintEnding()}window.IVBandResponse.bindState=M,window.IVBandResponse.ending=z})();
