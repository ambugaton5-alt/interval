"use strict";window.IVStudy=function({l:i,W:j,Be:ii,ivTools:U,ivPinButton:Y}){const I=[["compare","Compare",2,"Play F, then Fm. Keep F and C ringing as A falls to A♭."],["repeat","Repeat",3,"Join on F. Lower A one fret for Fm, then land on G as C returns."],["improvise","Improvise",3,"Take the guitar part. Leave a little space before G and try a different rhythm each time."],["transfer","Transfer",2,"Start on A over Am. Try both endings of Clear Morning and listen for the pull back to C."]],P="Major to minor",M=[["A",57],["A♭",56],["G",55]];function V(s){const[t,p,n,d]=I.find(([m])=>m===s.step)||I[0],a=t==="transfer",c=a&&s.ending==="major",x=a?92:76,y=a?"Clear Morning":P,o=a?["C","G","Am",c?"F":"Fm"]:["C","Am","F","Fm"],g=a?"I V vi "+(c?"IV":"iv"):"I vi IV iv",u="step="+t+(c?"&ending=major":"");return{step:t,label:p,minutes:n,tip:d,transfer:a,original:c,tempo:x,title:y,names:o,bars:g,href:"#/library/practice?"+u,jam:"#/jam?study=major-minor&"+u}}const _=s=>{const t=s.context.get();return t.instrument==="guitar"&&t.tuning==="standard"&&!t.capo},G=(s,t,p,n)=>i("a",{"data-k":s,href:p,"aria-current":n?"step":null},t),O=s=>i("div",{class:"is-heading"},i("div",null,i("h1",{class:"iv-h"},s.title),i("span",null,"C major · "+s.tempo+" bpm · 4/4")));function B(s,t,p,n){const d=U.grip(t,0,!0),a=i(n?"button":"div",{class:"is-chord",type:n?"button":null,"data-chord":t,onclick:n,"aria-label":n?"Hear "+t:null},i("div",null,i("small",null,p),i("strong",null,t)));if(d){const c=i("span",{class:"fw-chart","aria-hidden":"true"},d.querySelector("svg")),x=c.querySelectorAll(".fw-c-dot");for(const y of x){const o=y.cloneNode();o.setAttribute("class","is-relief"),o.removeAttribute("data-s"),y.after(o)}a.append(c),a.dataset.midis=d.dataset.midis,n&&a.setAttribute("aria-label",d.getAttribute("aria-label")),s.context.get().capo&&a.append(i("small",null,d.dataset.shape+" shape"))}return a}function D(...s){return i("div",{class:"is-paper"},s)}function Q(s,t,p){const n=V(p),d=()=>{t.audio.current()?.owner===P&&t.audio.stopAll(60)},a=()=>{const{instrument:o,tuning:g,capo:u,hand:m}=t.context.get();return[o,g,u,m].join("/")};let c=a();function x(){const o=n.transfer?["Am",n.names[3]]:["F","Fm"],g=o.map((e,l)=>B(t,e,l?"To":"From",()=>r("grip",l))),u=n.original?[M[0],M[0],M[2]]:M,m=_(t),A=u.map(([e,l],b)=>i("button",{type:"button","data-k":"note-"+b,onclick:()=>r("note",b),"aria-label":"Hear "+e+(m?", string 3, fret "+(l-55):"")},i("b",null,e),i("small",null,m?l===55?"Open":"Fret "+(l-55):[o[0],o[1],"C"][b]))),z=j({k:"study-hear",label:"Hear change",onClick:()=>r("change")}),S=j({k:"study-line",label:"Hear line",kind:"is-quiet",onClick:()=>r("line")}),q=()=>{for(const e of[...g,...A])e.classList.remove("sounding")};let F=null;function r(e,l){const b=F===e&&(e==="line"||e==="change");if(d(),b)return;if(!t.context.prefs().sound)return t.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const E=[],T=(f,C)=>{const J=g[f].dataset.midis?.split(",")||[],R=J.filter(Boolean).map(Number);return R.length?(E.push({at:C,len:1.85,midis:R,strings:J.flatMap(($,W)=>$?[W]:[]),roll:.018,grip:f}),!0):!1},K=(f,C)=>E.push({at:C,len:.94,midi:u[f][1],str:m?3:void 0,voice:f});if(e==="change"&&(!T(0,0)||!T(1,2))||e==="grip"&&!T(l,0))return t.receipt({text:"No matching grip in this tuning",detail:"Use Hear line to listen to the notes."});e==="line"&&u.forEach((f,C)=>K(C,C)),e==="note"&&K(l,0),F=e;const H=(e==="line"?S:z).querySelector(".iv-btn-t"),Z=H.textContent;(e==="line"||e==="change")&&(H.textContent="Stop"),t.audio.playScore(E,{owner:P,place:"library",label:n.title,href:location.hash,tempo:n.tempo,exact:!0,onStep:f=>{q(),f.grip!=null&&g[f.grip].classList.add("sounding"),A[f.voice??f.grip].classList.add("sounding")},onDone:()=>{q(),F=null,H.textContent=Z}})}const h=t.libraryOrigin?.(),w=h&&!h.href.startsWith("#/library/practice")?h:{label:"Library",href:"#/library"},L=i("details",null,i("summary",null,"Minor iv"),i("p",null,"Play F and sing A. Keep singing as you change to Fm and let your voice slip down to A♭. That one note is the third of the chord, and it tells your ear whether the chord is major or minor."),i("p",null,"In C major, F is the fourth chord. Fm comes from C minor, so musicians call it a borrowed chord. Let A♭ fall one more fret to G and you’re already playing a note of C.")),N=i("nav",{"aria-label":"Practice steps"},I.map(([e,l,b])=>G("study-"+e,[i("strong",null,l),i("small",null,b+" min")],"#/library/practice?step="+e,n.step===e))),k=D(i("div",{class:"is-pair"},g),i("div",{class:"is-voice"},i("small",null,m?"String 3":"Melody"),A),i("div",{class:"is-sounds"},z,S)),v=i("div",{class:"is-notes"},n.transfer&&i("nav",{class:"is-endings","aria-label":"Ending"},G("ending-major","Original · F","#/library/practice?step=transfer&ending=major",n.original),G("ending-minor","Variation · Fm","#/library/practice?step=transfer",!n.original)),i("p",{class:"is-tip"},n.tip),i("div",{class:"is-play"},j({k:"study-band",label:"Play with band",href:n.jam,kind:"is-primary",icon:"play"}),i("span",null,n.names.join(" · "))),L);s.replaceChildren(i("section",{class:"iv-study","aria-label":"Practice"},i("div",{class:"is-top"},j({k:"lib-back",label:w.label,kind:"is-small is-quiet",icon:"back",href:w.href}),i("span",{class:"iv-kicker"},"Practice · 10 min"),Y()),O(n),N,i("div",{class:"is-work"},k,v)))}x();const y=t.context.subscribe(()=>{c!==a()&&(c=a(),d(),x())});return()=>{y(),d()}}function X(s){const t=V(s);return{routine:!0,step:t.step,name:t.transfer&&!t.original?"Clear Morning · Minor ending":t.title,bars:t.bars,key:"C",scale:"major",meter:"4/4",tempo:t.tempo,style:t.transfer?"pop":"neosoul",showBand(p,n,d){const a=window.IntervalBand,c=window.interval.api,x=c.libraryOrigin?.(),y=x?.href.split("?")[0]==="#/library/practice"?x.href:t.href,o=i("div",{class:"is-track","aria-label":"Chords"},p.names.map(r=>i("span",null,r))),g=i("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(r=>i("span",null,r))),u=i("div",{class:"is-pair"}),m=i("section",{class:"ivj-lesson-preview iv-study is-band","data-k":"jam-preview","aria-label":"Practice with band"},i("div",{class:"is-top"},j({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href:y}),i("span",{class:"iv-kicker"},t.label)),O(t),D(o,u,g),i("p",{class:"is-tip"},t.tip),i("div",{class:"iv-row"},n,j({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:d})));let A=-1,z=-2,S;function q(){const r=p.listening&&a.previewing==="handoff"&&a.position(),h=r&&!r.counting?r.bar%t.names.length:0,w=r&&!r.counting?r.beat:-1,L=r?.mark?.response,N=A!==h||S!==r?.mark;if(N){A=h,S=r?.mark;const k=L?.turn,v=p.names.slice(),e=t.transfer&&r&&a.soundingMarks()?.find(l=>l.bi===3);e&&(v[3]=e.chord.q==="min"?"Fm":"F"),o.lastElementChild.textContent=v[3],u.replaceChildren(B(c,v[h],k?"Now · "+k:"Now"),B(c,v[(h+1)%v.length],k?"Next · "+(L.next||k):"Next")),Array.from(o.children).forEach((l,b)=>l.classList.toggle("active",b===h))}(N||z!==w)&&(z=w,p.response?.paint?.(r,o),u.toggleAttribute("data-entry",!!L?.next&&w===r.beats-1),Array.from(g.children).forEach((k,v)=>k.classList.toggle("active",v===w)))}q();function F(){!m.isConnected||!p.listening||(q(),requestAnimationFrame(F))}return p.listening&&requestAnimationFrame(F),m}}}return{mount:Q,preview:X}};{const i=document.createElement("style");i.textContent=`
.iv[data-place=library]:has(.iv-study) :is(.iv-ctx-well,.iv-ctxchip,.iv-pulsechip) {display:none}
.iv .iv-study .is-top {flex-wrap:wrap}
.iv .iv-study .is-top .iv-kicker {margin-inline:auto}
.iv .iv-lib:has(.iv-study) {padding-inline:clamp(12px,calc(3.6*var(--iv-vw,1vw)),28px)}
.iv .iv-study, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study {
  --rule:color-mix(in srgb,currentColor 21%,transparent);
  margin:0 auto; padding:0 0 20px; max-width:880px; color:var(--iv-ink);
  font:500 16px/1.4 var(--iv-sans);
  & .is-top, & .is-heading, & .is-count, & .is-play, & .is-sounds, & .is-track, & .is-chord>div {
    display:flex;align-items:center;gap:8px;justify-content:space-between
  }
  & .is-top {min-height:44px;margin-bottom:6px}
  & .is-top .iv-btn {margin:0 0 0 -10px;min-height:44px}
  & .is-heading {margin:0 0 15px}
  & h1.iv-h {margin:0 0 4px; font:560 clamp(28px,calc(4.5*var(--iv-vw,1vw)),42px)/1.02 "Newsreader",Georgia,serif;letter-spacing:-.035em}
  & .is-heading span, & small {color:var(--iv-muted);font-size:14px;font-weight:500}
  & nav {display:grid;grid-template-columns:1fr .92fr 1.14fr 1fr;border-block:1px solid var(--rule);margin-bottom:18px}
  & nav a {display:grid;text-decoration:none;color:inherit;text-align:center;font-size:15px;min-height:52px;align-content:center}
  & nav a[aria-current], & .is-track .active {box-shadow:inset 0 -3px currentColor;background:color-mix(in srgb,currentColor 5%,transparent)}
  & nav a:hover {background:color-mix(in srgb,currentColor 8%,transparent)}
  & .is-work {display:grid;grid-template-columns:1.35fr 1fr;gap:clamp(18px,calc(4*var(--iv-vw,1vw)),48px)}
  & .is-paper {background:var(--udf-board) var(--fo-sheet) center/512px; background-blend-mode:multiply; color:var(--press-ink);padding:12px 16px 6px;
    border-radius:4px;box-shadow:0 1px 1px #0003,0 5px 12px -6px #0004;min-width:0}
  & .is-pair {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding-block:6px}
  & .is-chord {margin:0;display:grid;justify-items:center;gap:5px;font:inherit;border:0;padding:0 8px;background:none;color:inherit}
  & button.is-chord {cursor:pointer}
  & .is-chord+.is-chord {border-left:1px solid var(--rule)}
  & .is-chord>div {width:min(100%,146px);padding-inline:4px}
  & .is-chord strong {font-size:26px;letter-spacing:-.04em}
  & .is-chord.sounding strong {text-decoration:underline;text-underline-offset:4px}
  & .is-chord .fw-chart {display:block;width:min(100%,160px);padding:0;margin:0;pointer-events:none}
  & .fw-c-dot {filter:drop-shadow(0 1px 1px #0007)}
  & .is-relief {fill:none;stroke:#fff3;stroke-width:1;transform:translateY(-.6px)}
  & .sounding .fw-c-dot {filter:drop-shadow(0 0 3px #ffb23b)}
  & .fw-chart-svg {display:block;width:100%;height:clamp(116px,calc(22*var(--iv-vh,1vh)),184px)}
  & .is-voice {display:grid;grid-template-columns:1.2fr repeat(3,1fr);align-items:center;padding-block:8px;border-block:1px solid var(--rule)}
  & .is-voice button {position:relative;background:none;border:0;display:grid;justify-items:center;color:inherit;gap:2px;cursor:pointer;isolation:isolate}
  & .is-voice button::before {content:"";position:absolute;top:15px;left:0;right:0;border-top:1px solid currentColor;opacity:.5;z-index:-1}
  & .is-voice b, & .is-count span {display:grid;place-items:center;border-radius:50%;width:30px;height:30px;font-size:16px;line-height:1}
  & .is-voice b,.is-count .active {background:var(--press-ink);color:var(--udf-board);box-shadow:inset 0 2px 3px #ffffff38,0 2px 3px #0004}
  & .is-voice .sounding b {background:#ffd080;color:#271a0c;box-shadow:0 0 12px #ffbd54}
  & .is-sounds, & .is-count {justify-content:center;gap:12px;padding-block:6px}
  & .is-sounds .iv-btn {min-height:44px}
  & p.is-tip {font:500 21px/1.3 "Newsreader",Georgia,serif;letter-spacing:-.01em;margin:10px 0 18px;color:inherit}
  & .is-play {align-items:flex-start;flex-direction:column;gap:10px;margin-bottom:18px}
  & .is-play a {min-height:52px}
  & .is-play span {font-size:16px;font-weight:600;white-space:nowrap}
  & details {border-top:1px solid var(--rule)}
  & summary {padding:14px 0;cursor:pointer;font-weight:600}
  & details p {margin:0 0 1em;line-height:1.55}
  & .is-endings {grid-template-columns:1fr 1fr}
  & .is-track {gap:0;border-bottom:1px solid var(--rule);margin-bottom:6px}
  & .is-track span {text-align:center;flex:1;padding-block:6px}
  & .is-count {border-top:1px solid var(--rule)}
  &.is-band {max-width:560px}
  &.is-band .is-tip {font-size:18px;margin:16px 0 8px}
}
.iv[data-theme=dark] .iv-study .is-paper {background-color:#302e2b}
.iv[data-place=jam]:has(.iv-study.is-band) [data-k="jam-play"] {min-height:52px;min-width:140px}
@media(max-width:740px) {
  .iv .iv-study, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study {
    & .is-work {display:block}
    & .is-paper {padding:5px 8px 2px}
    & .is-heading {margin-bottom:10px}
    & .is-heading>div {display:flex;gap:3px 16px;flex-wrap:wrap;align-items:baseline;justify-content:space-between;width:100%}
    & .is-heading span {font-size:13px}
    & nav {margin-bottom:12px}
    & nav a, & small {font-size:13px}
    & .is-play {flex-direction:row;align-items:center;gap:4px;flex-wrap:wrap}
    & .is-play span {font-size:14px}
    & .fw-chart-svg {height:clamp(94px,calc(16*var(--iv-vh,1vh)),142px)}
    & .is-chord {gap:1px}
    & p.is-tip {font-size:19px;margin:16px 0 12px}
    & .is-endings {margin-top:12px}
  }
}
@media(max-width:360px){
  .iv .iv-study nav a, .iv .iv-study small {font-size:12px}
  .iv .iv-study .is-heading>div {flex-direction:column}
  .iv .iv-study .is-play {justify-content:center;gap:8px}
}
`,document.head.append(i)}
