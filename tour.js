(function(){"use strict";const P={jam:["Jam","Play with the band","#/jam"],neck:["Fretboard","Follow a scale up the neck","#/fretboard/shapes"],compare:["Compare chords","Turn major into minor","#/practice/compare?root=F&from=maj&to=min"],circle:["Circle of Fifths","Hear a phrase change key","#/fretboard/keys"]},X=[["Home","stand","stand","Tap an open string to tune by ear. Pins bring you back to a favourite song or page."],["Fretboard","fretboard","fretboard","Tap a note to hear it. Try the Circle of Fifths to hear how a new key changes a phrase."],["Library","library","library","Look up a fingering in Chord book, explore a song or take a phrase into Practice."],["Tools","practice","practice","Compare chords, measure the distance between notes or set a beat with Pulse."],["Jam","jam","jam","Start a backing track in Play. Change the chords in Write and shape the sound in Studio."]],_=`<svg aria-hidden="true" viewBox="0 0 356 132" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <g opacity=".2"><path d="M0 36H356M0 49H356M0 62H356M0 75H356M0 88H356"/></g>
    <g class="ivt-kit" stroke-width="1.8">
      <path d="M52 46v63m-18 14 18-14 18 14M52 109v15M87 83v30l-14 10m14-10 16 10"/>
      <g transform="rotate(-10 52 46)"><path d="M10 47Q15 44 42 40Q46 33 52 33T62 40Q88 44 94 47Q54 52 10 47Z" fill="var(--iv-accent)"/>
        <path d="M52 35V29M22 46Q52 48 80 46" stroke-width="1.3"/></g>
      <path d="M52 70l68 4-1 19-68-4z" fill="var(--iv-a)"/><path d="M51 74l69 4M51 85l68 4M56 74l7 11 9-10 7 11 10-10 7 11 11-10 7 11" stroke-width="1"/>
      <path d="M85 68l24-30M91 68l34-17" stroke-width="2.5"/>
    </g>
    <g class="ivt-keys" transform="rotate(-13 289 96)" stroke-width="1.5">
      <path d="M217 60H369V112H217Z" fill="var(--c-raised)"/>
      <path d="M230 60v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52"/>
      <path d="M226 60h8v31h-8zM239 60h8v31h-8zM265 60h8v31h-8zM278 60h8v31h-8zM291 60h8v31h-8zM317 60h8v31h-8zM330 60h8v31h-8z" fill="currentColor"/>
      <path d="M211 53H370V60H217V112H370V119H211Z" fill="var(--iv-b)"/>
    </g>
    <g class="ivt-bass" transform="rotate(14 165 106)" stroke-width="1.7">
      <path d="M165 115v15M147 56q-10 8-4 16q6 9-4 15c-22 15-2 37 26 37s48-22 26-37q-10-6-4-15q6-8-4-16l-13-9h-10Z" fill="var(--ivt-jade)"/>
      <path d="M161 13q-8-12 4-12t4 12l2 67h-12Z" fill="var(--c-ink)"/>
      <path d="M157 10h16m-16 6h16M151 93h28m-19 32-4-20h18l-4 20" fill="currentColor"/>
      <g stroke="var(--c-raised)" stroke-width="1.1"><path d="M164 12l-2 94m4-94 2 94M153 75q-6-3-3 9t-4 10m31-19q6-3 3 9t4 10"/></g>
    </g>
    <g class="ivt-music" stroke-width="2.7">
      <path d="M232 36V17l21-6v19"/><g fill="currentColor"><ellipse cx="227" cy="37" rx="5" ry="3"/><ellipse cx="248" cy="31" rx="5" ry="3"/></g>
      <path d="M310 27l5-6m-2 11 10-1m-11 7 7 4" stroke="var(--iv-accent)"/>
    </g>
  </svg>`,tt=(i,s)=>`<svg aria-hidden="true" focusable="false" viewBox="${i}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;function it(i){const s=(b,L,w,V,x)=>`<path transform="translate(${b} ${L})" d="${window.IntervalMarks.path(V,w)}" fill="var(--${x})" stroke="none"/>`,T={compare:'<path d="M10 8H40M10 20L40 26M10 36H40"/>'+[10,40].map(b=>s(b,8,4.4,"square","iv-b")+s(b,b===10?20:26,5,"hex","ivt-jade")+s(b,36,4,"diamond","iv-accent")).join(""),neck:'<path opacity=".42" d="M3 8H47M3 32H47M16 5V35M33 5V35"/><path d="M3 20H47"/>'+s(8,20,4,"circle","iv-ink")+s(25,20,5,"hex","ivt-jade")+s(42,20,5,"hex","ivt-jade"),circle:'<circle cx="25" cy="21" r="17"/><circle cx="25" cy="21" r="10" opacity=".6"/><path d="M25 21V4A17 17 0 0 1 40 13Z" fill="var(--iv-b)" stroke="none"/>'+s(25,21,4,"circle","iv-accent")};return tt("0 0 50 42",T[i])}const J=i=>'[data-k="'+i+'"]',et="dialog.ivj-sheet-track[open]",l=(i,s=document)=>[...s.querySelectorAll(i)].find(T=>T.getClientRects().length&&T.getBoundingClientRect().width>0&&!T.disabled),C=i=>i?.getAttribute("aria-pressed")==="true",R=i=>i.split("?")[0];let F;function m(){F?.end()}function at(){if(F)return;const{el:i,icon:s}=window.IVHost,{api:T,audio:b,context:L}=window.interval,w=document.querySelector(".iv"),V=w.querySelector(".iv-work"),x=w.querySelector("#iv-main"),j=(t,r,e,...a)=>i("button",{type:"button",class:r,"data-k":"guide-"+t,onclick:e},a),W=new Set,Y=new AbortController,k=(t,r,e,a=!1)=>t.addEventListener(r,e,{capture:a,signal:Y.signal}),d=i("dialog",{class:"ivt-guide","aria-labelledby":"ivt-title"}),E=i("div",{class:"ivt-status",role:"status"}),Q=i("p",{class:"ivt-tip","aria-live":"polite","aria-atomic":"true"}),rt=j("back","ivt-index",()=>O(!1,o.id),s("back"),"Quick guide"),B=j("next","ivt-next",()=>q()?Z(q()):m()),U=j("end","ivt-close",m,s("close"));U.setAttribute("aria-label","End tour");const S=i("aside",{class:"ivt-strip","aria-label":"Quick guide"},i("div",{class:"ivt-strip-in"},i("div",{class:"ivt-actions"},rt,B,U),Q));let o,A,I,z,p;const q=()=>Object.keys(P).find(t=>!W.has(t)),nt=()=>b.isPlaying()||window.IntervalBand?.playing||window.IntervalBand?.isLoading?.();function O(t=!1,r){$();const e=i("h2",{id:"ivt-title",tabindex:"-1"},t?"App map":"Play with the band"),a=j("close","ivt-close",m,s("close"));a.setAttribute("aria-label","Close");const h=i("header",{class:"ivt-head"},t?j("back","ivt-back",()=>O(!1,"map"),s("back"),"Quick guide"):i("span",{class:"ivt-sign"},i("i",{"aria-hidden":"true"}),i("b",null,"interval"),"Quick guide"),!t&&j("map","ivt-map",()=>O(!0),"App map"),a),u=i("nav",{class:t?"ivt-directory":"ivt-places","aria-label":"Places in Interval"},X.map(([c,M,g,f])=>i("a",{href:"#/"+M,class:"ivt-place",onclick:m,title:t?null:f,"aria-description":t?null:f},s(g),t?[i("span",null,i("b",null,c),i("small",null,f)),s("arrow")]:c)));if(t)d.replaceChildren(h,i("div",{class:"ivt-overview"},e,i("p",null,"Set your instrument, tuning and capo in the key menu. Use Find to go straight to a chord, song or tool."),u));else{const c=i("section",{class:"ivt-demo"},i("div",{class:"ivt-art",html:_}),e,i("p",null,"Try a swing trio in Jam. Switch to the bridge, then take the bass part yourself."),j("jam","ivt-open",()=>Z("jam"),"Open backing tracks",s("arrow"))),M=i("section",{class:"ivt-aside","aria-label":"More tours"},i("div",{class:"ivt-kicker"},"More to try"),Object.entries(P).filter(([g])=>g!=="jam").map(([g,[f,y]])=>j(g,"ivt-path"+(W.has(g)?" ivt-seen":""),()=>Z(g),i("span",{class:"ivt-sketch",html:it(g)}),i("span",null,i("b",null,f,W.has(g)?s("check"):null),i("small",null,y)),s("next"))));d.replaceChildren(h,i("div",{class:"ivt-page"},c,M),E,u)}E.textContent="",d.open||(w.append(d),d.showModal()),d.scrollTop=0,(r&&d.querySelector(J("guide-"+r))||e).focus({preventScroll:!r})}const v=t=>l(J(t),w),n=(t,r,e)=>({target:t,label:r,copy:e});function ot(t){if(!p){const y=v("ivs-song");if(y&&t.openTracks){t.openTracks=!1,y.click(),H();return}return y?n(y,"Backing tracks","Tap the song title to hear another band without loading a song."):n(v("jam-mode:play"),"Play","Switch to Play to see the song title.")}const r=v("ivtb-job-whole");if(r&&!C(r))return n(r,"Tracks","Switch to Tracks to hear a whole arrangement.");const e=v("ivtb-exchange");if(!e)return n(null,"Backing tracks","Browse a track with Hear it. Tapping the title loads it into Jam.");if(!C(e))return n(e,"Exchange","Choose Exchange to hear the players answer each other.");const a=[...p.querySelectorAll("[data-track-id]")].filter(y=>l(".ivtb-act",y)),h=a.find(y=>C(y.querySelector(".ivtb-act")))||a[0];if(!h)return n(l(".ivtb-clear",p)||v("ivj-tl-q"),"Track filters","Clear the filters, then choose Exchange to see the full set.");const u=h.querySelector(".ivj-tl-n").textContent,c=l(".ivtb-act",h);if(!C(c))return t.switched=!1,n(c,u,"Tap Hear it to preview the band. Your song stays in place.");const M=l(".ivtb-info",h);if(M?.getAttribute("aria-expanded")==="false")return n(M,"Inside the track","Open the arrow beside the star to switch sections or take a part.");const g=l('[data-k^="ivtb-sec-"]',h);if(g&&!t.switched)return n(g,g.textContent,"Switch sections while the band plays. Listen for the change in harmony.");const f=l('[data-k$="-own-bass"]',h)||l('[data-k$="-own-keys"]',h);return f&&!C(f)?n(f,f.textContent,"Take this part out of the mix and play it yourself. The other players carry on."):C(f)&&f.dataset.k.endsWith("own-bass")?n(c,"Your turn","The bass is yours. Try a note on beats 1 and 3 with the kick. Tap Stop when you’re done."):n(c,"Stop","Try another role or stop the preview. Tap the track title to load it into Jam.")}function st(t){if(t.id==="jam")return ot(t);if(t.id==="compare"){if(t.practice){const c=v("study-loop");return c&&!t.phase?n(c,"Play loop","A guitar strums F. Press A♭ while it plays and listen to one finger change the whole chord."):c?n(v("study-repeat"),"With the band","Take the same change to C, Am, F and Fm."):n(v("study-band"),"Play with band","Play the line over the band. Aim for G as it comes back to C.")}const u=l(".iv-cmp-voices .is-move",x);return!t.phase||!u?n(v("cmp-both"),"Hear change","Listen to both chords. Watch which notes stay put as the shapes light up."):t.phase===1?n(u,u.textContent.trim(),"Play just the moving note. That tiny shift changes the whole chord."):v("cmp-practice")?n(v("cmp-practice"),"Practice","Open Practice to follow A, A♭ and G on your instrument."):n(v("cmp-root"),"Root","Choose a new root and listen for the same change in another key.")}if(t.id==="neck"){const u=v("at-hear"),c=v("at-tab-2")||v("at-tab-0");return u?t.phase===1&&c?n(c,"Hand position","Pick a position above the neck. The scale fits under your fingers in a different place."):t.phase>=2?n(u,"Play this position","Hear the shorter run. Tap three marked notes in any order to make your own riff."):n(u,"Play","Follow the sounding notes along the neck. The little map shows where your hand is."):n(l(".iv-at-neck .udf-board",x),"Fretboard","Tap a string to hear a note. Try finding it again on a different string.")}const r=l("[data-cf-practice]",x);if(r?.getAttribute("aria-checked")!=="true")return n(r,"Practice","Open Practice under the wheel to hear a new key without changing your setup.");const e=l("[data-cf-study]",x),a=l('[data-cf-play="listen"]',x),h=l('[data-cf-play="along"]',x);return a?.textContent==="Stop"?n(null,"Listen",e?.value==="1"?"The same last note can sound settled or leave you hanging. Which ending feels like home?":"Follow the two rows. Listen for the note that goes up one fret in the second line."):h?.textContent==="Stop"?n(null,"Your turn","Play the top row, then the bottom one. Let the lower strings ring."):t.phase?t.phase===1&&e&&e.value!=="1"?n(e,"Study","Choose “What feels like home?” to hear the same line over two different chords."):t.phase<3?n(a,"Listen",e?.value==="1"?"The melody stays the same. Notice how the last note feels when the chord beneath it changes.":"Hear the new study. You can tap any beat to repeat it."):n(h,"Play along","After two clicks, sing or play the missing top part. The fret numbers use standard guitar tuning."):n(a,"Listen","Watch the wheel as the phrase plays. Follow the highlighted notes in the two rows.")}function G(t){if(!o||S.contains(t.target))return;const r=t.target.closest("button,a,select");if(!r)return;const e=r.dataset.k,a=o;if(t.type==="change"&&r.matches("[data-cf-study]")&&(a.phase=2),t.type==="click"){if(a.id==="jam"&&e?.startsWith("ivtb-sec-")&&(a.switched=!0),a.id==="compare"&&(e==="cmp-both"&&(a.phase=1),e?.startsWith("cmp-voice-")&&(a.phase=2),e==="cmp-practice"&&(a.practice=!0,a.route="#/library/practice",a.phase=0),e==="study-loop"&&(a.phase=1),e==="study-band")){m();return}a.id==="neck"&&(e==="at-hear"&&(a.phase=v("at-box-all")&&!C(v("at-box-all"))?2:1),e?.startsWith("at-tab-")&&(a.phase=2),e==="at-box-all"&&(a.phase=0)),a.id==="circle"&&(r.matches("[data-cf-practice]")&&(a.phase=0),r.matches('[data-cf-play="listen"]')&&r.textContent!=="Stop"&&(a.phase=l("[data-cf-study]",x)?.value==="1"||a.phase===2?3:1))}H()}function N(t){I!==t&&(I?.removeAttribute("data-ivt-target"),I=t,t&&t.setAttribute("data-ivt-target",""))}function ct(t){t.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"})}const D=new MutationObserver(t=>{t.some(r=>!S.contains(r.target))&&H()});function H(){!o||A||(A=requestAnimationFrame(lt))}function lt(){if(A=0,!o)return;const t=o.id==="jam"&&w.querySelector(et)||null;t!==p&&(p?.classList.remove("ivt-guided"),p=t,p?.classList.add("ivt-guided"),(p||V).append(S),z=null);const r=st(o);if(!r)return;const{target:e,label:a,copy:h}=r,u=L.prefs().sound&&L.prefs().volume!==0?h:"Sound is off. Check the volume in Settings to hear the example.",c=a+" "+u,M=z!==c;M&&(z=c,Q.replaceChildren(i("b",null,a)," ",u),S.dataset.path=o.id);const g=e&&!I;N(e),e&&(M||g)&&(ct(e),o.keyboard&&e.focus({preventScroll:!0}))}function K(){if(o)if(p?.open)l('.ivtb-act[aria-pressed="true"]',p)?.click();else{const t={compare:["Compare chords","Major to minor"],neck:["Shapes"],circle:["Circle practice"]};if(o.id==="circle"){const r=[...x.querySelectorAll("[data-cf-play]")].find(e=>e.textContent==="Stop"&&e.offsetWidth);if(r){r.click();return}}t[o.id]?.includes(b.current()?.owner)&&b.stopAll()}}function $(t=!1){o&&(D.disconnect(),cancelAnimationFrame(A),A=0,N(null),K(),o=null,S.remove(),p&&(p.classList.remove("ivt-guided"),!t&&p.open&&p.close(),p=null))}function Z(t){if(!o&&nt()){E.textContent="Your music is playing. Stop it first to try a guided demo.",E.scrollIntoView({block:"nearest"});return}$();const r=P[t][2];o={id:t,route:R(r),phase:0,openTracks:t==="jam",keyboard:document.activeElement?.matches("button:focus-visible")},W.add(t),d.open&&d.close(),d.remove(),z=null,B.replaceChildren(q()?"Next tool":"Finish",s("next")),B.title=q()?P[q()][0]:"Finish",Q.textContent=P[t][0],V.append(S),D.observe(w,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["open","hidden","aria-pressed","aria-expanded"]}),T.navigate(r),H()}k(document,"click",G,!0),k(document,"change",G,!0),k(document,"pointerdown",()=>{o&&(o.keyboard=!1)},!0),k(document,"keydown",t=>{o&&(t.key==="Enter"||t.key===" ")&&(o.keyboard=!0),!(t.key!=="Escape"||!o||t.defaultPrevented||w.querySelector("dialog[open], [aria-haspopup][aria-expanded=true]"))&&(t.preventDefault(),m())}),k(window,"hashchange",t=>{o&&(R(new URL(t.newURL).hash)!==o.route?m():H())}),k(document,"visibilitychange",()=>{document.hidden&&K()}),k(window,"pagehide",m),k(window,"resize",()=>{z=null,H()}),k(d,"cancel",m),k(d,"close",()=>{!o&&!d.open&&m()}),F={end(){const t=S.contains(document.activeElement);Y.abort(),$(!0),d.open&&d.close(),d.remove(),F=null,t&&(l('[data-k="ivj-track-close"]')||x).focus({preventScroll:!0})}},O()}document.head.appendChild(Object.assign(document.createElement("style"),{id:"ivt-style",textContent:`@layer theme.chrome {
    .iv dialog.ivt-guide {
      --ivt-jade: #147463; --ivt-pad: clamp(16px,calc(3.5*var(--iv-vw,1vw)),32px);
      --ivt-type: var(--iv-title,var(--iv-serif));
      position:fixed; inset:0; box-sizing:border-box; margin:auto; padding:0;
      width:min(52rem,calc(calc(100*var(--iv-vw,1vw)) - 24px)); max-width:none;
      max-height:calc(calc(100*var(--iv-vh,1vh)) - 32px); max-height:calc(calc(100*var(--iv-vh,1dvh)) - 32px);
      border:1px solid var(--c-line); border-radius:16px;
      font:500 var(--iv-t-m)/1.45 var(--iv-sans);
      background:var(--c-raised); color:var(--c-ink); box-shadow:0 22px 88px #0004;
      overflow-y:auto; overscroll-behavior:contain; isolation:isolate;
    }
    .iv[data-theme=dark] .ivt-guide { --ivt-jade:#76d2b3; }
    .iv .ivt-guide::backdrop { background:#100e0b70; backdrop-filter:blur(5px); }
    .iv .ivt-guide * { box-sizing:border-box; }
    .iv .ivt-guide :is(button,a) {
      display:flex; align-items:center; justify-content:center; gap:7px; min-height:44px;
      cursor:pointer; color:inherit; text-decoration:none; font:580 var(--iv-t-k)/1.25 var(--iv-sans);
      background:none; border:0; margin:0; padding:0; touch-action:manipulation;
    }
    .iv .ivt-guide :is(button,a):focus-visible { outline:2px solid var(--iv-focus); outline-offset:2px; border-radius:6px; }
    .iv .ivt-guide .iv-ico { flex:none; width:18px; height:18px; }
    .iv .ivt-guide .iv-ico svg { display:block; width:100%; height:100%; }
    .iv .ivt-head {
      display:flex; align-items:center; justify-content:space-between; gap:12px;
      position:sticky; top:0; z-index:2; padding:5px var(--ivt-pad);
      border-bottom:1px solid var(--c-rule); background:var(--c-raised);
    }
    .iv .ivt-sign { display:flex; align-items:center; gap:8px; font-size:var(--iv-t-s); color:var(--c-ink-2); }
    .iv .ivt-sign b { font:650 var(--iv-t-l)/1 var(--iv-sans); color:var(--c-ink); letter-spacing:-.03em; }
    .iv .ivt-sign b::after { content:""; display:inline-block; height:13px; width:1px; background:var(--c-line); margin-left:11px; }
    .iv .ivt-sign i { position:relative; width:29px; height:13px; border-bottom:2px solid var(--c-ink); }
    .iv .ivt-sign i::before, .iv .ivt-sign i::after { content:""; position:absolute; }
    .iv .ivt-sign i::before { background:var(--iv-accent); width:9px; height:9px; border-radius:2px; left:3px; top:7px; transform:rotate(45deg); }
    .iv .ivt-sign i::after { background:var(--iv-b); width:11px; height:11px; border-radius:50%; right:3px; top:-3px; }
    .iv .ivt-guide .ivt-map { margin-left:auto; color:var(--iv-b); font-size:var(--iv-t-s); }
    .iv .ivt-guide .ivt-close { color:var(--c-ink-2); width:44px; margin-right:-10px; flex:none; }
    .iv .ivt-page { display:grid; grid-template-columns:minmax(0,1.24fr) minmax(0,1fr); align-items:center; }
    .iv .ivt-demo { padding:var(--ivt-pad); border-right:1px solid var(--c-rule); }
    .iv .ivt-guide h2 { margin:0; font:560 var(--iv-t-h1)/1.08 var(--ivt-type); letter-spacing:-.025em; outline:none; }
    .iv .ivt-guide p { font:450 var(--iv-t-m)/1.42 var(--iv-sans); margin:10px 0 16px; color:var(--c-ink-2); text-wrap:pretty; }
    .iv .ivt-status:not(:empty) { padding:12px var(--ivt-pad); border-top:1px solid var(--c-rule); font-size:var(--iv-t-k); color:var(--c-ink); }
    .iv .ivt-aside { padding:var(--ivt-pad); min-width:0; }
    .iv .ivt-kicker { font:650 var(--iv-t-xs)/1.35 var(--iv-sans); text-transform:uppercase; letter-spacing:.09em; color:var(--c-ink-2); }
    .iv .ivt-guide .ivt-path {
      position:relative; width:100%; min-height:80px; padding:14px 0; gap:16px;
      text-align:left; justify-content:start; border-bottom:1px solid var(--c-rule);
    }
    .iv .ivt-path:last-child { border-bottom:0; }
    .iv .ivt-sketch { width:50px; flex:none; }
    .iv .ivt-sketch svg { display:block; width:100%; }
    .iv .ivt-path .iv-ico { margin-left:auto; }
    .iv .ivt-path b { font:560 var(--iv-t-l)/1.15 var(--ivt-type); }
    .iv .ivt-path small { display:block; font:450 var(--iv-t-s)/1.35 var(--iv-sans); margin-top:4px; color:var(--c-ink-2); }
    .iv .ivt-seen b .iv-ico { color:var(--ivt-jade); width:16px; height:16px; margin-left:6px; vertical-align:middle; }
    .iv .ivt-places { display:grid; grid-template-columns:repeat(5,1fr); border-top:1px solid var(--c-rule); padding:5px var(--ivt-pad); }
    .iv .ivt-guide .ivt-place { color:var(--c-ink-2); font-size:var(--iv-t-s); }
    .iv .ivt-overview { max-width:39rem; margin:auto; padding:var(--ivt-pad); }
    .iv .ivt-directory .ivt-place { padding:12px 0; gap:16px; justify-content:start; border-top:1px solid var(--c-rule); }
    .iv .ivt-directory .ivt-place b { color:var(--c-ink); font:560 var(--iv-t-l)/1.25 var(--ivt-type); }
    .iv .ivt-directory .ivt-place small { display:block; font:450 var(--iv-t-k)/1.35 var(--iv-sans); margin-top:3px; }
    .iv .ivt-directory .iv-ico:last-child { margin-left:auto; }
    .iv .ivt-directory .iv-ico:first-child { width:22px; height:22px; color:var(--iv-b); }
    @media (max-width:740px) {
      .iv dialog.ivt-guide { width:min(440px,calc(calc(100*var(--iv-vw,1vw)) - 16px)); max-height:calc(calc(100*var(--iv-vh,1dvh)) - 16px); }
      .iv .ivt-head { padding-block:1px; gap:6px; }
      .iv .ivt-page { display:block; }
      .iv .ivt-demo { border-right:none; }
      .iv .ivt-aside { border-top:1px solid var(--c-rule); padding-block:16px 6px; }
      .iv .ivt-guide .ivt-path { min-height:64px; gap:12px; padding-block:10px; }
      .iv .ivt-path small { margin-top:2px; }
      .iv .ivt-places { padding-inline:4px; grid-template-columns:1fr 1.35fr 1fr 1fr 1fr; }
      .iv .ivt-places .ivt-place { font-size:var(--iv-t-xs); flex-direction:column; gap:3px; min-height:50px; }
      .iv .ivt-directory .ivt-place { gap:10px; }
    }
    @media (max-width:359px) {
      .iv dialog.ivt-guide { --ivt-pad:12px; }
      .iv .ivt-sign { gap:6px; }
      .iv .ivt-sign i { display:none; }
      .iv .ivt-guide .ivt-path { gap:8px; }
      .iv .ivt-sketch { width:40px; }
      .iv .ivt-places { display:flex; justify-content:space-evenly; flex-wrap:wrap; gap:5px; }
      .iv .ivt-places .ivt-place { min-width:44px; }
    }
    .iv .ivt-guide .ivt-open {
      width:100%; border-radius:8px; background:var(--c-ink); color:var(--c-raised); min-height:50px;
    }
    .iv .ivt-art { margin:0 auto 20px; max-width:25rem; background:var(--c-paper); border-radius:10px; overflow:hidden; }
    .iv .ivt-art svg { width:100%; display:block; padding-block:8px; }
    .iv .ivt-strip {
      grid-row:4; grid-column:1; z-index:2; min-width:0; box-sizing:border-box;
      background:var(--c-raised); border-top:2px solid var(--iv-b); color:var(--c-ink);
      font:470 var(--iv-t-k)/1.35 var(--iv-sans); text-align:left; letter-spacing:normal;
    }
    .iv .ivt-strip-in { max-width:68rem; padding:0 14px 10px; margin:auto; }
    .iv .ivt-actions { display:flex; align-items:center; gap:5px; }
    .iv .ivt-strip button {
      display:flex; justify-content:center; align-items:center; gap:6px; min-height:44px; min-width:44px;
      color:var(--iv-b); font:620 var(--iv-t-k)/1.2 var(--iv-sans); background:none; padding:0;
      border:none; cursor:pointer; touch-action:manipulation;
    }
    .iv .ivt-strip button:focus-visible { outline:2px solid var(--iv-focus); outline-offset:-2px; border-radius:6px; }
    .iv .ivt-strip .ivt-next { margin-left:auto; padding-inline:6px; }
    .iv .ivt-strip .ivt-close { margin-right:-10px; color:var(--c-ink-2); }
    .iv .ivt-strip .iv-ico { width:17px; height:17px; display:flex; }
    .iv .ivt-strip p.ivt-tip { margin:0; font:inherit; color:inherit; min-width:0; text-align:left; text-wrap:pretty; }
    .iv .ivt-tip b { margin-right:5px; font-weight:700; }
    .iv .iv-sheet.ivt-guided[open] { display:flex; flex-direction:column; overflow:hidden; }
    .iv .iv-sheet.ivt-guided > .iv-sheet-in { min-height:0; flex:1 1 auto; overflow:auto; }
    .iv .iv-sheet.ivt-guided > .ivt-strip { flex:none; padding-bottom:env(safe-area-inset-bottom); }
    .iv [data-ivt-target] {
      outline:2px solid var(--iv-b); outline-offset:2px; scroll-margin-block:8px;
      box-shadow:0 0 0 3px var(--c-raised),0 0 0 7px color-mix(in srgb,var(--iv-b) 15%,transparent);
    }
    .iv .ivt-guided [data-ivt-target] { scroll-margin-block-start:60px; }
    .iv .iv-work:has(> .ivt-strip[data-path=circle]) .cf-play { scroll-margin-bottom:6px; }
    @media (max-width:740px) and (min-height:650px) {
      .iv .iv-work:has(> .ivt-strip[data-path=circle]) .iv-cf.is-practice .iv-cf-paper.udf-board {
        max-width:clamp(204px,calc(calc(100*var(--iv-vh,1dvh)) - 608px),320px);
      }
    }
    @media (min-width:900px),(min-width:600px) and (max-height:480px) {
      .iv .iv-work > .ivt-strip .ivt-strip-in { display:grid; align-items:center; grid-template-columns:auto 1fr auto auto; gap:14px; padding-block:6px; }
      .iv .iv-work > .ivt-strip .ivt-actions { display:contents; }
      .iv .iv-work > .ivt-strip .ivt-tip { grid-row:1; grid-column:2; padding-left:14px; border-left:1px solid var(--c-line); }
    }
    @media (max-height:480px) {
      .iv .ivt-strip-in { padding-bottom:4px; }
      .iv .ivt-strip, .iv .ivt-strip button { font-size:var(--iv-t-s); }
      .iv dialog.ivt-guide { --ivt-pad:14px; width:min(52rem,calc(calc(100*var(--iv-vw,1vw)) - 16px)); max-height:calc(calc(100*var(--iv-vh,1dvh)) - 12px); }
      .iv .ivt-head { padding-block:0; }
      .iv .ivt-page { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); }
      .iv .ivt-art { max-width:160px; margin:0 auto 6px; }
      .iv .ivt-guide h2 { font-size:var(--iv-t-xl); }
      .iv .ivt-guide p { margin:6px 0; font-size:var(--iv-t-k); }
      .iv .ivt-guide .ivt-path { min-height:54px; gap:10px; padding-block:8px; }
    }
    @media (hover:hover) {
      .iv .ivt-guide :is(a,button):hover,.iv .ivt-strip button:hover { color:var(--iv-accent); }
      .iv .ivt-guide button.ivt-open:hover { background:var(--iv-b); color:var(--c-raised); }
    }
    @media (prefers-reduced-motion:no-preference) {
      .iv:not([data-motion=reduce]) :is(.ivt-guide,.ivt-strip,.ivt-overview,.ivt-demo) { animation:ivt-enter .3s var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-path { animation:ivt-enter .38s .1s both var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-path:nth-child(3) { animation-delay:.17s; }
      .iv:not([data-motion=reduce]) .ivt-path:nth-child(4) { animation-delay:.24s; }
      .iv:not([data-motion=reduce]) .ivt-art g { animation:ivt-enter .5s var(--iv-ease) both; }
      .iv:not([data-motion=reduce]) .ivt-art .ivt-bass { animation-delay:.08s; }
      .iv:not([data-motion=reduce]) .ivt-art .ivt-keys { animation-delay:.16s; }
      .iv:not([data-motion=reduce]) .ivt-art .ivt-music { animation-delay:.28s; }
      .iv:not([data-motion=reduce]) [data-ivt-target] { animation:ivt-signal .85s var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-tip b { display:inline-block; animation:ivt-enter .26s var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-path .iv-ico { transition:translate .18s var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-path:hover .iv-ico { translate:3px; }
    }
    @keyframes ivt-enter { from { opacity:0; translate:0 9px; } }
    @keyframes ivt-signal { from { outline-offset:8px; outline-color:transparent; } 50% { outline-offset:1px; } }
  }`})),window.IVTour={start:at,finish:m,reset:m}})();
