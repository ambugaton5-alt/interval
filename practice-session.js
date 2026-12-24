"use strict";window.IVStudy=function({l:t,W:B,Be:Ae,ivTools:De,ivPinButton:Qe}){const Ve=[["compare","Compare",2,"Play F, then Fm. Keep F and C ringing as A falls to A♭."],["repeat","Repeat",3,"Join on F. Lower A one fret for Fm, then land on G as C returns."],["improvise","Improvise",3,"Leave a little space before G and try a different rhythm each time."],["transfer","Transfer",2,"Start on A over Am. Try both endings of Clear Morning and listen for the pull back to C."]],Be="Major to minor";function Ue(i){const[e,n,o,l]=Ve.find(([d])=>d===i.step)||Ve[0],s=e==="transfer",c=s&&i.ending==="major",b=s?92:76,x=s?"Clear Morning":Be,f=s?["C","G","Am",c?"F":"Fm"]:["C","Am","F","Fm"],p=s?"I V vi "+(c?"IV":"iv"):"I vi IV iv",v="step="+e+(c?"&ending=major":"");return{step:e,label:n,minutes:o,tip:l,transfer:s,original:c,tempo:b,title:x,names:f,bars:p,href:"#/library/practice?"+v,jam:"#/jam?study=major-minor&"+v}}function Je(i,e){return e.step!=="improvise"?e.tip:(window.IntervalInstruments.current(i.context.get()).family==="guitar"?"Take the guitar part. ":"Play the line. ")+e.tip}const Y=i=>{const{instrument:e,tuning:n,capo:o,hand:l}=i.context.get();return[e,n,o,l].join("/")},W=i=>window.IntervalInstruments.current(i.context.get()),He=i=>i?.dataset.midis?.split(",").map(Number)||[];function Oe(i,[e,n],o,l=0,s){const c=[];if(i.midi.forEach((f,p)=>{const v=Math.max(i.capo,i.starts[p]);for(let d=v;d+2<=i.frets;d++){if(s&&(d<s.lo||d+2>s.hi)||!i.playable(p,d)||!i.playable(p,d+1)||!i.playable(p,d+2))continue;const a=i.pitch(p,d);if(a%12!==(l+7)%12)continue;const m=a+2,u=o?m:a+1;c.push({s:p,g:a,fret:d-v,pitches:Number(e.includes(m))+Number(n.includes(u)),stops:+(e[p]===m)+ +(n[p]===u)})}}),c.sort((f,p)=>p.pitches-f.pitches||p.stops-f.stops||f.fret-p.fret),!c.length)return[];const{s:b,g:x}=c[0];return[x+2,o?x+2:x+1,x].map(f=>({s:b,string:i.strings-b,f:f-i.midi[b],midi:f}))}const Xe=(i,e)=>i.map((n,o)=>({...n,name:["A",e?"A":"A♭","G"][o]})),le=i=>i?"Fret "+i:"Open",Se=i=>i.name.replace("♭"," flat")+", string "+i.string+", fret "+i.f,je=(i,e)=>i[[2,-1,0,1][e]];function rt(i,e,n){return Oe(W(i),e.map(o=>He(De.grip(o,0,!0))),n)}const ge=(i,e,n,o)=>t("a",{"data-k":i,href:n,"aria-current":o?"step":null},e),ze=i=>t("div",{class:"is-heading"},t("div",null,t("h1",{class:"iv-h"},i.title),t("span",null,"C major · "+i.tempo+" bpm · 4/4")));function he(i,e,n,o,l=0){const s=De.grip(e,l,!0),c=t(o?"button":"div",{class:"is-chord",type:o?"button":null,"data-chord":e,onclick:o,"aria-label":o?"Hear "+e:null},t("div",null,t("small",null,n),t("strong",null,e)));if(s){const b=t("span",{class:"fw-chart","aria-hidden":"true"},s.querySelector("svg"));o&&(b.dataset.midis=s.dataset.midis),c.append(b),c.dataset.midis=s.dataset.midis,o&&c.setAttribute("aria-label",s.getAttribute("aria-label")),i.context.get().capo&&c.append(t("small",null,s.dataset.shape+" shape"))}return c}function ce(...i){return t("div",{class:"is-paper"},i)}const Ie=[["ear","Ear",2,"Sing C through the change from A7 to D7. Then try C♯ over A7. Which pitch can you keep singing as D7 arrives?","C rubs against the C♯ in A7. On D7, C is the seventh. Start with just that one note."],["neck","Neck",2,"Find A and C in two octaves. Play the call in each. Then trace C♯ down to C and G down to F♯ as the chords change.","Try frets 5 and 8 on the thin E. For the lower pair, play fret 7 on string 4 and fret 5 on string 3. On A7 the third and seventh are C♯ and G. On D7 they are F♯ and C."],["time","Time",2,"Mute the strings and pick the rhythm. Leave beat four empty. Try it again with the last A ringing into the next bar.","Count one-trip-let, two-trip-let. The C comes on the last syllable of two, just before the A on three."],["music","Music",3,"Play A–C–A over A7. Leave the next bar open. Repeat with a held A. Try Short replies with input on when you want the guitar to answer.","Listen for F♯ over D7. If the band loses you, leave a bar empty and come back on D7 in bar five."],["transfer","Transfer",1,"Take the phrase to Long V Blues. Without a cue, find the first D7. What changes at the end of the chorus?","D7 waits until bar five. E7 lasts through bars nine and ten. Try again with just the C on each change."]];function Ye(i){const e=Math.max(0,Ie.findIndex(v=>v[0]===i.part)),[n,o,l,s,c]=Ie[e],b=n==="transfer",x=Number(i.tempo)===84?84:114,f=(v=n,d=x)=>"#/library/practice?step=shuffle&part="+v+"&tempo="+d,p="#/jam?study=shuffle&part="+n+"&tempo="+x;return{part:n,index:e,label:o,minutes:l,tip:s,hint:c,tempo:x,transfer:b,href:f,jam:p,track:b?"v2:long-v-blues":"v2:blues-shuffle",section:b?"opening":"easy"}}function at(i,e,n){const o=Ye(n),l="Quick change",s=()=>{e.audio.current()?.owner===l&&e.audio.stopAll(60)},c=()=>!e.audio.current()?.carryJam||window.confirm("Stop the band and switch to Quick change?"),b=t("nav",{class:"shuffle-steps","aria-label":"Practice steps"},Ie.map(([r,w,M])=>ge("shuffle-"+r,[t("strong",null,w),t("small",null,M+" min")],o.href(r),r===o.part))),x=t("nav",{class:"is-endings","aria-label":"Tempo"},[84,114].map(r=>ge("shuffle-bpm-"+r,r+" bpm",o.href(o.part,r),r===o.tempo))),f=Ie[o.index+1],p=e.context.get(),v=W(e).family==="guitar"&&p.tuning==="standard"&&!p.capo,d=o.part==="neck"&&!v?"Find A on your instrument. C is three frets higher on the same string. Find the pair on another string.":o.hint,a=t("details",null,t("summary",null,o.transfer?"Check answer":"Hint"),t("p",null,d)),m=["1","2","3","4"].map(r=>t("div",null,t("small",null,r))),u=[[0,.75,69,"A"],[5/3,.28,72,"C"],[2,.8,69,"A"]];for(const[r,,,w]of u)m[Math.floor(r)].append(t("strong",{class:r%1?"pickup":""},w));m[3].append(t("span",null,"Rest"));const C=t("div",{class:"shuffle-count","aria-label":"A on one, C on the last triplet of two, A on three, rest on four"},m),y=B({k:"shuffle-hear",label:"Hear call",icon:"play",kind:"is-ink",onClick:()=>F("call")}),k=B({k:"shuffle-change",label:"Hear change",onClick:()=>F("change")});let S;function F(r){const w=S===r;if(s(),w)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});if(!c())return;const g=(r==="call"?y:k).querySelector(".iv-btn-t"),A=g.textContent,P=r==="call"?[...u.map(([E,D,N])=>({at:E,len:D,midi:N})),{at:3,len:1}]:[[45,52,55,61],[50,57,60,66]].map((E,D)=>({at:D*4,len:3.8,midis:E,roll:.018}));S=r,g.textContent="Stop",e.audio.playScore(P,{tempo:o.tempo,owner:l,place:"library",label:o.label,href:location.hash,exact:!0,countIn:r==="call"?4:0,onStep:E=>m.forEach((D,N)=>D.classList.toggle("active",r==="call"&&N===Math.floor(E.at))),onDone:()=>{S=null,g.textContent=A,m.forEach(E=>E.classList.remove("active"))}})}const I=o.transfer?ce(t("h2",null,"Long V Blues"),t("p",null,"One chorus · 12 bars"),x):ce(t("div",{class:"is-pair"},he(e,"A7","Bar 1",null,9),he(e,"D7","Bar 2",null,9)),C,t("div",{class:"is-sounds"},y,k),x),z=t("div",{class:"is-notes"},t("p",{class:"is-tip"},o.tip),t("div",{class:"is-play"},B({k:"study-band",label:"Play with band",href:o.jam,kind:"is-primary",icon:"play",onClick:r=>{!r.button&&!r.ctrlKey&&!r.shiftKey&&!r.metaKey&&!r.altKey&&!c()&&r.preventDefault()}}),t("small",null,(o.transfer?"Long V Blues":"Texas Shuffle")+" · 12 bars · input optional")),a,t("div",{class:"iv-row"},B({k:"shuffle-next",label:f?"Next · "+f[1]:"Finish",href:f?o.href(f[0]):"#/library/practice"}),B({k:"shuffle-lesson",label:"Back to lesson",href:"#/library/FS02?s=quick-change",kind:"is-quiet"})));return i.replaceChildren(t("section",{class:"iv-study is-shuffle","aria-label":"Practice"},t("div",{class:"is-top"},B({k:"lib-back",label:"Practice",icon:"back",kind:"is-small is-quiet",href:"#/library/practice"}),t("span",{class:"iv-kicker"},"Practice · 10 min"),Qe()),t("div",{class:"is-heading"},t("div",null,t("h1",{class:"iv-h"},l),t("span",null,"A · "+o.tempo+" bpm · 4/4"))),b,t("div",{class:"is-work"},I,z))),s}function pt(i,e,n){if(n.step==="shuffle")return at(i,e,n);if(n.step==="modes")return yt(i,e,n);if(n.step==="position")return ut(i,e,n);const o=Ue(n),l=()=>{e.audio.current()?.owner===Be&&e.audio.stopAll(60)};let s=Y(e);function c(){const f=(o.transfer?["Am",o.names[3]]:["F","Fm"]).map((r,w)=>he(e,r,w?"To":"From",()=>C("grip",w))),p=Xe(Oe(W(e),f.map(He),o.original),o.original),v=p.map((r,w)=>t("button",{type:"button","data-k":"note-"+w,onclick:()=>C("note",w),"aria-label":"Hear "+Se(r)},t("b",null,r.name),t("small",null,le(r.f)))),d=B({k:"study-hear",label:"Hear change",onClick:()=>C("change")}),a=B({k:"study-line",label:"Hear line",kind:"is-quiet",onClick:()=>C("line")}),m=()=>{for(const r of[...f,...v])r.classList.remove("sounding")};let u=null;function C(r,w){const M=u===r&&(r==="line"||r==="change");if(l(),M)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const g=[],A=(h,j)=>{const L=f[h].dataset.midis?.split(",")||[],O=L.filter(Boolean).map(Number);return O.length?(g.push({at:j,len:1.85,midis:O,strings:L.flatMap((Q,Z)=>Q?[Z]:[]),roll:.018,grip:h}),!0):!1},P=(h,j)=>g.push({at:j,len:.94,midi:p[h].midi,str:p[h].s,voice:h});if(r==="change"&&(!A(0,0)||!A(1,2))||r==="grip"&&!A(w,0))return e.receipt({text:"No matching grip in this tuning",detail:p.length?"Use Hear line to listen to the notes.":"Try Play with band."});r==="line"&&p.forEach((h,j)=>P(j,j)),r==="note"&&P(w,0),u=r;const D=(r==="line"?a:d).querySelector(".iv-btn-t"),N=D.textContent;(r==="line"||r==="change")&&(D.textContent="Stop"),e.audio.playScore(g,{owner:Be,place:"library",label:o.title,href:location.hash,tempo:o.tempo,exact:!0,onStep:(h,j)=>{if(m(),h.grip!=null){const L=f[h.grip];L.classList.add("sounding");const O=L.querySelector(".fw-chart");O&&window.IntervalLight?.strumChart(O,!1,h.vel??.8,j,h.roll*1e3)}v[h.voice??h.grip]?.classList.add("sounding")},onDone:()=>{m(),u=null,D.textContent=N}})}const y=e.libraryOrigin?.(),k=y&&!y.href.startsWith("#/library/practice")?y:{label:"Library",href:"#/library"},S=t("details",null,t("summary",null,"Minor iv"),t("p",null,"Play F and sing A. Keep singing as you change to Fm and let your voice slip down to A♭. That one note is the third of the chord, and it tells your ear whether the chord is major or minor."),t("p",null,"In C major, F is the fourth chord. Fm comes from C minor, so musicians call it a borrowed chord. Let A♭ fall one more fret to G and you’re already playing a note of C.")),F=t("nav",{"aria-label":"Practice steps"},Ve.map(([r,w,M])=>ge("study-"+r,[t("strong",null,w),t("small",null,M+" min")],"#/library/practice?step="+r,o.step===r))),I=ce(t("div",{class:"is-pair"},f),p.length?t("div",{class:"is-voice"},t("small",null,"String "+p[0].string),v):t("p",null,"No single-string line in this tuning and range."),t("div",{class:"is-sounds"},d,p.length?a:null)),z=t("div",{class:"is-notes"},o.transfer&&t("nav",{class:"is-endings","aria-label":"Ending"},ge("ending-major","Original · F","#/library/practice?step=transfer&ending=major",o.original),ge("ending-minor","Variation · Fm","#/library/practice?step=transfer",!o.original)),t("p",{class:"is-tip"},Je(e,o)),t("div",{class:"is-play"},B({k:"study-band",label:"Play with band",href:o.jam,kind:"is-primary",icon:"play"}),t("span",null,o.names.join(" · "))),S,t("div",{class:"iv-row"},B({k:"study-shuffle",label:"Quick change",href:"#/library/practice?step=shuffle",kind:"is-quiet"}),B({k:"study-position",label:"Five frets",href:"#/library/practice?step=position",kind:"is-quiet"}),B({k:"study-modes",label:se,href:tt,kind:"is-quiet"})));i.replaceChildren(t("section",{class:"iv-study","aria-label":"Practice"},t("div",{class:"is-top"},B({k:"lib-back",label:k.label,kind:"is-small is-quiet",icon:"back",href:k.href}),t("span",{class:"iv-kicker"},"Practice · 10 min"),Qe()),ze(o),F,t("div",{class:"is-work"},I,z)))}c();const b=e.context.subscribe(()=>{s!==Y(e)&&(s=Y(e),l(),c())});return()=>{b(),l()}}function lt(i,e){const n=t("div",{class:"is-string",role:"img"}),o=t("button",{type:"button",class:"is-next","data-k":"study-next",onclick:()=>{e.response.nextNote=!l(),x()}},"Next note"),l=()=>e.response.nextNote!==!1;let s,c,b;function x(){o.setAttribute("aria-pressed",String(l())),n.hidden=!l()||!s?.length}function f(p,v,d,a){const m=Y(i)+p[3];if(b!==m){b=m;const y=p[3]==="F";if(s=Xe(rt(i,p.slice(2),y),y),o.disabled=!s.length,x(),!s.length){n.replaceChildren();return}const k=s[2];c=[0,1,2].map(S=>{const F=k.f+S,I=s.find(z=>z.f===F);return t("span",{dataset:{fret:F,string:k.string,midi:k.midi+S}},t("b",null,I?.name),t("small",null,le(F)))}),n.replaceChildren(t("small",null,"String "+k.string),...i.context.get().hand==="left"?c.slice().reverse():c),n.setAttribute("aria-label",s.map((S,F)=>p[(F+2)%4]+", "+Se(S)).join(". "))}if(!s.length)return;const u=a&&je(s,v),C=a&&d&&je(s,(v+1)%4);for(const y of c){const k=+y.dataset.fret,S=C&&u&&C.f===u.f&&k===C.f;u&&k===u.f?y.dataset.current=u.name:delete y.dataset.current,C&&k===C.f?y.dataset.next=C.name:delete y.dataset.next,y.lastChild.textContent=S?"Hold":le(k)}}return{strip:n,toggle:o,update:f}}function ct(i){if(i.step==="shuffle"){const n=Ye(i);return{track:n.track,section:n.section,tempo:n.tempo,key:"A",from:"library",ret:"practice",practiceHref:n.href(),cue:n.tip}}if(i.step==="position")return ft(i);const e=Ue(i);return{routine:!0,step:e.step,name:e.transfer&&!e.original?"Clear Morning · Minor ending":e.title,bars:e.bars,key:"C",scale:"major",meter:"4/4",tempo:e.tempo,style:e.transfer?"pop":"neosoul",showBand(n,o,l){const s=window.IntervalBand,c=window.interval.api,b=c.libraryOrigin?.(),x=b?.href.split("?")[0]==="#/library/practice"?b.href:e.href,f=t("div",{class:"is-track","aria-label":"Chords"},n.names.map(I=>t("span",null,I))),p=t("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(I=>t("span",null,I))),v=t("div",{class:"is-pair"}),d=lt(c,n),a=t("section",{class:"ivj-lesson-preview iv-study is-band","data-k":"jam-preview","aria-label":"Practice with band"},t("div",{class:"is-top"},B({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href:x}),t("span",{class:"iv-kicker"},e.label)),ze(e),ce(f,v,d.strip,t("div",{class:"is-foot"},p,d.toggle)),t("p",{class:"is-tip"},Je(c,e)),t("div",{class:"iv-row"},o,B({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:l})));let m=-1,u=-2,C,y,k;function S(){const I=n.listening&&s.previewing==="handoff"&&s.position(),z=I&&!I.counting?I.bar%e.names.length:0,r=I&&!I.counting?I.beat:-1,w=I?.mark?.response,M=m!==z||C!==I?.mark;if(M){m=z,C=I?.mark;const g=w?.turn;y=n.names.slice();const A=I?.mark&&s.soundingMarks();k=A?.length===4&&A[z]===C&&A.every((P,E)=>P.bi===E&&!P.rest&&!P.seg)&&/^(I vi IV iv|I V vi (IV|iv))$/.test(A.map(P=>s.romanOf(P.chord)).join(" ")),k&&(y[3]=A[3].chord.q==="min"?"Fm":"F"),f.lastElementChild.textContent=y[3],v.replaceChildren(he(c,y[z],g?"Now · "+g:"Now"),he(c,y[(z+1)%y.length],g?"Next · "+(w.next||g):"Next")),Array.from(f.children).forEach((P,E)=>P.classList.toggle("active",E===z))}(M||u!==r)&&(u=r,d.update(y,z,r===I?.beats-1&&r>0,k),n.response?.paint?.(I,f),v.toggleAttribute("data-entry",!!w?.next&&r===I.beats-1),Array.from(p.children).forEach((g,A)=>g.classList.toggle("active",A===r)))}S();function F(){!a.isConnected||!n.listening||(S(),requestAnimationFrame(F))}return n.listening&&requestAnimationFrame(F),a}}}let ne;function dt(i){if(i.pending||!i.response?.study||!i.songMode()||i.writing()||i.wmode==="studio"||i.song().sections.length!==1||i.vamp())return;const e=i.performedForm().full,n=i.key(),o=i.responseState();if(e?.join(" ")===Ge&&i.durs().every(a=>a===1)&&i.song().key.mode==="major")return gt(i,n,o);if(!e||!/^I (vi IV|V vi) (IV|iv)$/.test(e.join(" "))||i.durs().some(a=>a!==1)||i.song().key.mode!=="major")return;const l=o.cueMode??(i.st.preview?"note":"off"),s=n.tonicPc,c=o.manualPosition||i.st.follow,b=[Y(i.api),s,e.join(" "),l,i.st.system,c&&i.st.posLo].join("/");if(ne?.state===o&&ne.signature===b)return ne;const x=e[3]==="IV",f=i.positions(),p=c&&f.find(a=>a.lo===i.st.posLo),v=s===0?i.chords().slice(2).map(a=>He(De.grip(a.symbol,0,!0))):[[],[]],d=Oe(W(i.api),v,x,s,p);return ne={state:o,signature:b,mode:l,hand:l==="note"&&!c&&d.length&&f.find(a=>a.lo<=d[2].f&&a.hi>=d[0].f),control:{id:"preview",label:"Preview",value:l,options:[{value:"note",label:"Next note"},{value:"chord",label:"Next chord"},{value:"off",label:"Off"}],onChange:a=>{o.cueMode=a,i.renderGuide(),i.renderBoard(!0)}},mark(a,m,u,C,y,k){if(l!=="note"||!i.songPlaying()||!d.length)return;const S=je(d,m);function F(I,z,r){if(!z)return;const w=C[I].chord,{s:M,f:g,midi:A}=z,P=A%12;if(!w.byPc.has(P))return;const E=k(n.spell(P).sp);let D=a.find(h=>h.s===M&&h.f===g);D||(D={id:M+":"+g,s:M,f:g,kind:r?"ghost":"note"},a.push(D)),D.midi=A,!D.label&&y!=="blank"&&(D.label=E),r&&(D.ring="next");const N=r&&S?.midi===A;D.title=(N?"Hold ":"")+Se({...z,name:E})+" · "+w.symbol+(r?" next":"")}F(m,S,!1),u===(m+1)%4&&F(u,je(d,u),!0)}},ne}function Ze(i,e,n,o,l){if(!o.length)return[];const s=Array.from({length:12},()=>[]);if(Number.isInteger(e)&&e>=0&&e<=i.frets&&Number.isInteger(n)&&n>=0&&n+2<i.strings)for(let a=n;a<n+3;a++)for(let m=e;m<=e+4;m++){if(!i.playable(a,m))continue;const u=i.pitch(a,m);s[u%12].push({s:a,f:m,midi:u})}const c=(a,m)=>a.s===m.s&&a.f===m.f,b=a=>{const m=a.filter(u=>u.f>Math.max(i.capo||0,i.starts[u.s])).map(u=>u.f);return m.length?Math.max(...m)-Math.min(...m):0},x=o.map((a,m)=>{const u=[],C=[],y=a?.root;if(Number.isInteger(y)&&y>=0&&y<12)for(const S of s[y])for(const F of s[(y+(a.minor?3:4))%12])for(const I of s[(y+7)%12]){const z=[S,F,I].sort((r,w)=>r.midi-w.midi);S.s!==F.s&&F.s!==I.s&&I.s!==S.s&&C.push(z),z[2].midi-z[0].midi<12&&z.slice(1).every((r,w)=>Math.abs(r.s-z[w].s)<=1)&&u.push(z)}C.sort((S,F)=>b(S)-b(F));const k=!m&&l&&u.filter(S=>S.some(F=>c(F,l)));return{grips:C,options:k?.length?k:u.length?u:[[]]}}),f=(a,m)=>{if(!m)return!0;for(let u=0;u<a.length;u++)if(a[u]!==m[u])return a[u]<m[u];return!1};function p(a,m){const u=a.score.slice();return u[3]+=b(m),a.line.length&&m.forEach((C,y)=>{a.line.some(k=>c(k,C))||u[0]++,u[1]+=Math.abs(C.midi-a.line[y].midi),u[2]+=Math.abs(C.s-a.line[y].s)}),{score:u,line:m,prev:a}}let v;for(const a of x[0].options){let m=[{line:a,score:[0,0,0,0]}];for(let u=1;u<x.length;u++)m=x[u].options.map(C=>{let y;for(const k of m){const S=p(k,C);f(S.score,y?.score)&&(y=S)}return y});for(const u of m){const C=p(u,a);f(C.score,v?.score)&&(v=C)}}let d=v.prev;for(let a=x.length-1;a>=0;a--,d=d.prev)x[a]={line:d.line,grips:x[a].grips};return x}const Ge="I vi IV ii V iii",xe=["C","Am","F","Dm","G","Em"],ae={title:"Five frets",tempo:76},Fe=[["fixed","One scale"],["line","Triad line"],["shift","Shift scales"]],Pe=i=>window.IntervalPitch.pcName(i),Me=(i,e)=>i&&e&&i.s===e.s&&i.f===e.f;function be(i,e){const n=(o,l,s,c)=>Math.max(s,Math.min(c,Number.isInteger(+o)?+o:l));return{lo:n(e.lo,5,i.capo,i.frets-4),row:n(e.row,i.strings-4,0,i.strings-3),lens:Fe.some(([o])=>o===e.lens)?e.lens:"fixed",bar:n(e.bar,0,0,5)}}const ve=i=>new URLSearchParams({step:"position",lo:i.lo,row:i.row,lens:i.lens,bar:i.bar}).toString();function mt(i,e){if(!e||typeof e.minor!="boolean")return;const n=(e.root+(e.minor?3:0))%12;if([0,5,7].includes((n-i+12)%12))return n}function Re(i,e,n=0,o){const{lo:l,row:s}=e;o||=[0,9,5,2,7,4].map((p,v)=>({root:(n+p)%12,minor:!!(v%2)}));const c=Ze(i,l,s,o),b=[];for(let p=s;p<s+3;p++)for(let v=l;v<=l+4;v++)i.playable(p,v)&&b.push({s:p,f:v,midi:i.pitch(p,v)});const x=p=>b.filter(v=>[0,2,4,7,9].includes((v.midi-p)%12)),f=x(n);return o.map((p,v)=>{const d=mt(n,p),a=y=>[0,p.minor?3:4,7].includes((y.midi-p.root)%12),m=d==null?b.filter(a):d===n?f:x(d),u=d===(n+5)%12?5:-5;let C;if(d!=null&&d!==n)for(const y of f){if(y.midi%12!==n)continue;const k=m.find(S=>S.s===y.s+Math.sign(u)&&S.midi===y.midi+u);if(k&&Math.abs(k.f-y.f)<=1){C={from:y,to:k};break}}return{...c[v],fixed:f,shift:m,move:C,tone:a,root:p.root,parent:d}})}function qe(i,e,n,o,l){const s=W(i),c=i.context.get().hand==="left",b=(N,h,j,L)=>t("button",{type:"button","data-k":"five-"+N,"aria-label":h,onclick:L},j),x=t("div",{class:"is-lenses",role:"group","aria-label":"Note choices"},Fe.map(([N,h])=>b(N,h,h,()=>E({lens:N})))),f=t("div",{class:"is-track","aria-label":"Chords"},xe.map((N,h)=>n?t("span",null,N):b("bar-"+h,"Bar "+(h+1)+", "+N,N,()=>E({bar:h})))),p=t("div",{class:"is-five-grid",role:"img"}),v=t("div",{class:"is-five-line"}),d=t("p",{class:"is-tip"}),a=t("span"),m=t("span"),u=b("lower","One fret lower",Ae("minus"),()=>E({lo:e.lo-1})),C=b("higher","One fret higher",Ae("plus"),()=>E({lo:e.lo+1})),y=b("down","Toward higher string numbers",Ae("down"),()=>E({row:e.row-1})),k=b("up","Toward lower string numbers",Ae("up"),()=>E({row:e.row+1})),S=t("div",{class:"is-five-window"},t("div",null,u,a,C),t("div",null,y,m,k)),F=!n&&B({k:"five-hear",label:"Hear line",onClick:()=>o(M)}),I=n&&t("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(N=>t("span",null,N))),z=n&&b("hide","Hide notes","Hide notes",()=>E({hidden:!e.hidden})),r=n?t("div",{class:"is-foot"},I,z):null;let w,M,g=n?0:e.bar,A=-1,P=!0;function E(N){n||o([]);const h=N.lo!=null||N.row!=null;Object.assign(e,N),h&&(w=null),N.bar!=null&&(g=e.bar),D(),l?.()}function D(){w||=Re(s,e);const N=w[g],h=w[(g+1)%6],j=e.lens==="line",L=P&&!e.hidden?N[e.lens]:[];M=j?L:L.slice().sort((T,H)=>T.midi-H.midi).filter((T,H,X)=>!H||T.midi!==X[H-1].midi);const O=P&&L.length&&j&&A===3?h.line[0]:null,Q=e.lens==="fixed"?0:N.parent,Z=e.lens==="shift"&&N.move,U=T=>Pe(T.midi%12),G=L.length?j?L.map(U).join(" → "):Pe(Q)+" major pentatonic":"",ee=j?"Play one note at a time.":"Filled notes belong to "+xe[g]+".",K=T=>"string "+(s.strings-T.s)+", fret "+T.f,te=L.reduce((T,H)=>(T.at(-1)?.s===H.s?T.at(-1).names.push(U(H)):T.push({s:H.s,names:[U(H)]}),T),[]),oe=O?(Me(O,L.at(-1))?"Hold ":"Next ")+U(O):"";v.replaceChildren(t("strong",null,P?e.hidden?xe[g]:G||"No line here":"Count-in"),t("span",null,oe||(P&&L.length?j?"One at a time":L.map(U).filter((T,H,X)=>X.indexOf(T)===H).length+" notes":"")));const ue=["C and Am","F and Dm","G and Em"][Math.floor(g/2)],$e=g<2?"Keep C pentatonic under your hand. The filled notes belong to "+xe[g]+".":g<4?"Try Shift scales. E moves up one fret to F, and the other four notes stay the same.":"Try Shift scales. C moves down one fret to B, and the other four notes stay the same.";d.textContent=P?e.hidden?"Play by ear. Show notes to bring the map back.":L.length?j?"Play "+te.map(T=>T.names.join(" and ")+" on string "+(s.strings-T.s)).join(", then ")+". Leave beat four open.":e.lens==="fixed"?$e:ue+" share this scale. "+(Z?"From C on "+K(Z.from)+", find "+Pe(Q)+" on "+K(Z.to)+".":ee):"Try another string group or move one fret. The window stays where you put it.":"Listen for the first chord.",p.setAttribute("aria-label",xe[g]+". "+G+". "+(j?ee:"")+" "+L.map(T=>U(T)+", "+K(T)+(T.midi%12===N.root?", root":N.tone(T)?", chord tone":"")).join(". ")+(O?". Next "+U(O)+", "+K(O):""));const ye=Array.from({length:5},(T,H)=>e.lo+(c?4-H:H)),fe=[t("span"),...ye.map(T=>t("small",null,String(T)))];for(let T=e.row+2;T>=e.row;T--){fe.push(t("small",null,s.strings-T+" "+Pe(s.open[T]%12)));for(const H of ye){const X=L.find(_=>_.s===T&&_.f===H),Le=Me(O,{s:T,f:H}),re=X||Le&&O,V=!X||!N.tone(X)?"scale":X.midi%12===N.root?"root":"tone",R=re&&t("b",{class:"is-"+V+(X&&re.midi%12===0?" is-home":""),dataset:{midi:re.midi,fret:H,string:s.strings-T},title:U(re)+", "+K(re)},t("span",null,U(re)));Le&&(R.dataset.next=U(re)),fe.push(t("div",{class:s.playable(T,H)?"is-wire":"is-missing"},R||null))}}p.replaceChildren(...fe),p.setAttribute("aria-hidden",String(!!e.hidden)),Array.from(f.children).forEach((T,H)=>{const X=H===g&&P;T.classList.toggle("active",X),n||T.setAttribute("aria-pressed",String(X))}),Array.from(x.children).forEach((T,H)=>T.setAttribute("aria-pressed",String(e.lens===Fe[H][0]))),a.textContent="Frets "+e.lo+"–"+(e.lo+4),m.textContent="Strings "+(s.strings-e.row)+"–"+(s.strings-e.row-2),u.disabled=e.lo<=s.capo,C.disabled=e.lo+4>=s.frets,y.disabled=e.row<=0,k.disabled=e.row+3>=s.strings,F&&(F.disabled=!M.length,F.querySelector(".iv-btn-t").textContent=j?"Hear line":"Hear notes"),z&&(z.textContent=e.hidden?"Show notes":"Hide notes",z.setAttribute("aria-label",z.textContent))}return D(),{choices:x,track:f,message:d,hear:F,windowRow:S,art:ce(f,v,p,r),update(N,h,j){const L=g!==N||P!==j||A===3!=(h===3);g=N,A=h,P=j,L&&D(),Array.from(I.children).forEach((O,Q)=>O.classList.toggle("active",Q===h))}}}function ut(i,e,n){let o=Y(e),l;const s=be(W(e),n),c=f=>{const p=l;if(p&&(l=null,p.label.textContent=p.before,e.audio.current()?.owner===ae.title&&e.audio.stopAll(60)),!f.length||p?.notes===f)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const v=i.querySelector('[data-k="five-hear"] .iv-btn-t'),d=v.textContent,a=l={notes:f,label:v,before:d};v.textContent="Stop",e.audio.playScore(f.map(({midi:m,s:u},C)=>({at:C,len:.92,midi:m,str:u})),{owner:ae.title,place:"library",label:ae.title,href:location.hash,tempo:ae.tempo,exact:!0,onDone:()=>{l===a&&(l=null,v.textContent=d)}})};function b(){Object.assign(s,be(W(e),s));const f=B({k:"study-band",label:"Play with band",kind:"is-primary",icon:"play",href:"#/jam?study=major-minor&"+ve(s)}),p=qe(e,s,!1,c,()=>{f.href="#/jam?study=major-minor&"+ve(s),history.replaceState(history.state,"","#/library/practice?"+ve(s))});i.replaceChildren(t("section",{class:"iv-study is-five","aria-label":"Five frets"},t("div",{class:"is-top"},B({k:"lib-back",label:"Practice",icon:"back",kind:"is-quiet",href:"#/library/practice"}),t("span",{class:"iv-kicker"},"Three strings")),ze(ae),p.choices,p.art,p.windowRow,t("div",{class:"is-sounds"},p.hear,f),p.message,t("details",null,t("summary",null,"Three ways to play"),t("p",null,"Triad line gives you three notes of the chord, from low to high. Two notes can share a string. Play them in order and let the fourth beat breathe."),t("p",null,"One scale keeps C major pentatonic under your fingers. Shift scales changes the five notes every two bars. Each pair of chords shares a scale. The diamond moves to the new root when it’s in view."))))}b();const x=e.context.subscribe(()=>{o!==Y(e)&&(o=Y(e),c([]),b())});return()=>{x(),c([])}}function ft(i){return{routine:!0,step:"position",name:ae.title,bars:Ge,key:"C",scale:"major",meter:"4/4",tempo:ae.tempo,style:"neosoul",showBand(e,n,o){const l=window.IntervalBand,s=window.interval.api;e.five||(e.five=be(W(s),i),e.response.choice={mode:"steady",guide:!1});const c=e.five;Object.assign(c,be(W(s),c));const b=B({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href:"#/library/practice?"+ve(c)}),x=qe(s,c,!0,null,()=>{b.href="#/library/practice?"+ve(c)}),f=t("section",{class:"ivj-lesson-preview iv-study is-band is-five","data-k":"jam-preview","aria-label":"Five frets with band"},t("div",{class:"is-top"},b,t("span",{class:"iv-kicker"},"With band")),ze(ae),x.choices,x.art,x.windowRow,x.message,t("div",{class:"iv-row"},n,B({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:o})));let p,v;function d(){if(!f.isConnected||!e.listening)return;const a=l.previewing==="handoff"&&l.position();if(p!==a?.mark||v!==a?.beat){p=a?.mark,v=a?.beat;const m=a&&!a.counting?a.bar%6:0,u=a&&!a.counting&&l.soundingMarks(),C=u?.length===6&&u[m]===p&&u.every((y,k)=>y.bi===k&&!y.rest&&!y.seg)&&u.map(y=>l.romanOf(y.chord)).join(" ")===Ge;x.update(m,C?a.beat:-1,C),e.response.paint?.(a,x.track)}requestAnimationFrame(d)}return e.listening&&(x.update(0,-1,!1),requestAnimationFrame(d)),f}}}function gt(i,e,n){const o=W(i.api),l=n.manualPosition||i.st.follow,s=be(o,n.five||{}),c=n.fiveMode||(n.five?.hidden?"off":s.lens);l&&Number.isInteger(i.st.posLo)&&(s.lo=Math.max(o.capo,Math.min(o.frets-4,i.st.posLo)));const b=e.tonicPc,x=["five",Y(i.api),b,c,s.row,s.lo,i.st.system,!!l].join("/");if(ne?.state===n&&ne.signature===x)return ne;const f=Re(o,s,b),p=i.positions().reduce((d,a)=>!d||Math.abs(a.lo-s.lo)<Math.abs(d.lo-s.lo)?a:d,null);let v;if(p&&!l&&c!=="off"&&c!=="chord"){const d=[];for(let a=s.row;a<s.row+3;a++)for(let m=s.lo;m<=s.lo+4;m++)o.playable(a,m)&&d.push({id:a+":"+m,s:a,f:m,midi:o.pitch(a,m)});v={base:p,notes:d,lo:s.lo,hi:s.lo+4,span:s.lo+"–"+(s.lo+4),name:"Strings "+(o.strings-s.row)+"–"+(o.strings-s.row-2),fingers:new Map}}return ne={state:n,signature:x,mode:c,hand:v,control:{id:"preview",label:"Five frets · while playing",value:c,options:[...Fe.map(([d,a])=>({value:d,label:a})),{value:"chord",label:"Next chord"},{value:"off",label:"Off"}],onChange:d=>{n.fiveMode=d,i.renderGuide(),i.renderBoard(!0)}},mark(d,a,m,u,C,y){const k=f[a],S=u[a]?.chord;if(!k?.[c]||!i.songPlaying()||!S||k.root!==S.rootPc||!k.line.every(w=>S.byPc.has(w.midi%12)))return;if(!k[c].length){d.length=0;return}const F=k[c].slice(),I=c==="line"&&m===(a+1)%6&&f[m].line[0],z=I&&u[m]?.chord.byPc.has(I.midi%12)&&I;z&&!F.some(w=>Me(w,z))&&F.push(z);const r=d.splice(0);for(const w of F){const{s:M,f:g,midi:A}=w,P=A%12,E=M+":"+g,D=r.find(O=>O.id===E),N=y(e.spell(P).sp),h=k[c].includes(w),j=h&&k.tone(w),L=Me(w,z);d.push({id:E,s:M,f:g,midi:A,kind:j?P===b?"tonic":"note":"ghost",home:j&&P===k.root&&P===b,shape:j&&P===k.root?"diamond":P===b?"square":void 0,label:C==="blank"?"":D?.label||N,sub:D?.sub,ring:L?"next":void 0,title:Se({name:N,string:o.strings-M,f:g})+" · "+(L?u[m].chord.symbol+" next":S.symbol)})}}},ne}const ht=["lydian","major","mixolydian","dorian","minor","phrygian","locrian"],xt=["C","D♭","D","E♭","E","F","F♯","G","A♭","A","B♭","B"],se="Parallel modes",me=i=>i.replaceAll("♯"," sharp").replaceAll("♭"," flat").replaceAll("𝄪"," double sharp").replaceAll("𝄫"," double flat");function Ne(i,e,n){const o=window.IVHost,l=o.parseNote(e).sp,s=ht.slice(n,n+2).map(r=>{const w=o.scale(l,r),M=w.notes.map(g=>({pc:g.pc,semis:g.semis,degree:g.degree,name:o.spell(g.sp)}));return{id:r,name:w.scale.alt||w.scale.name,notes:M}}),[c,b]=s,x=c.notes.findIndex((r,w)=>r.pc!==b.notes[w].pc),f=x===1?2:x-1,p=Array.from({length:12},()=>[]);for(let r=0;r<i.strings;r++)for(let w=Math.max(i.capo,i.starts[r]);w<=i.frets;w++){if(!i.playable(r,w))continue;const M=i.pitch(r,w);i.voice!=="bass"&&(M<28||M>96)||p[M%12].push({s:r,string:i.strings-r,f:w,midi:M})}const v=c.notes[0].pc+(i.voice==="bass"?24:i.family==="ukulele"?48:36),d=bt(i,p[c.notes[0].pc],v);let a,m=1/0;for(const r of p[c.notes[x].pc]){if(!i.playable(r.s,r.f-1))continue;const w={...r,f:r.f-1,midi:i.pitch(r.s,r.f-1)};if(!(w.midi!==r.midi-1||w.midi%12!==b.notes[x].pc)){for(const M of p[c.notes[f].pc])if(!(Math.abs(M.midi-r.midi)>4))for(const g of p[c.notes[0].pc]){if(Math.abs(g.midi-r.midi)>12||Math.abs(g.midi-M.midi)>12)continue;const A=Math.max(g.f,r.f,M.f)-Math.min(g.f,w.f,M.f);if(g.midi===v)continue;const P=Math.max(0,A-4)*50+(M.s!==r.s?16:0)+r.f*2+Math.abs(g.midi-v-12)*3+Math.abs(g.s-r.s)+Math.abs(g.midi-r.midi)/4+(g.midi>r.midi?3:0)+A;P<m&&(a={root:g,near:M,hi:r,low:w},m=P)}}}if(!a)return{sides:s,d:x,neighbour:f,ruler:d};const{root:u,near:C,hi:y,low:k}=a,S=new Set([u.s,C.s,y.s]),F=Array.from({length:6},(r,w)=>w).filter(r=>!S.has(r)),I=F.shift(),z=new Map([...S].map(r=>[r,r<6?r:F.shift()]));for(const r of s){const w=r===c?y:k;r.phrase=[u,C,w,C,u].map((M,g)=>{const A=[0,f,x,f,0][g];return{...M,voice:z.get(M.s),index:A,name:r.notes[A].name}})}return{sides:s,d:x,neighbour:f,bed:v,bedString:I,ruler:d}}function We(i,e){if(i.bed==null)return[];const n=[],o=e==="a"?[0]:e==="b"?[1]:[0,1],l=e==="isolate",s=l?2:4,c=l?[[2,.36,1.45,.72]]:[[0,.1,.64,.57],[1,.86,.52,.64],[2,1.5,1.05,.74],[3,2.62,.42,.55],[4,3.15,.72,.61]];for(const[b,x]of o.entries()){const f=b*s;n.push({at:f,len:s-.07,end:f+s-.07,midi:i.bed,str:i.bedString,vel:.43,side:x,pedal:!0});for(const[p,v,d,a]of c){const m=f+v,u=i.sides[x].phrase[p],C=e==="gap"&&p===2;n.push({at:m,len:d,end:m+d,side:x,index:p,vel:a,...C?{gap:!0}:{midi:u.midi,str:u.voice,pos:{s:u.s,f:u.f}}})}}return n}function bt(i,e,n){let o,l=1/0;for(const s of e){if(!i.playable(s.s,s.f+12)||i.pitch(s.s,s.f+12)!==s.midi+12||s.midi+12>96)continue;const c=Math.abs(s.midi-n-12)*2+s.f;c<l&&(o=s,l=c)}return{contact:o,root:o?.midi??n+12,bed:n}}function Ke(i){return[...i.notes,{...i.notes[0],degree:"8",semis:12}]}function et(i,e,n){const{contact:o,root:l,bed:s}=i.ruler,c=o&&o.s<6?o.s:0,b=[],x=n==null?4.5:1.25;l!==s&&b.push({at:0,len:x,end:x,midi:s,str:c===0?1:0,vel:.42,side:e,pedal:!0});for(const[f,p]of Ke(i.sides[e]).entries()){if(n!=null&&n!==f)continue;const v=n==null?.05+f*.5:.035,d=n!=null?1.16:f===7?.92:.46,a=o&&{s:o.s,f:o.f+p.semis};b.push({at:v,len:d,end:v+d,degree:f,side:e,str:c,pos:a,midi:l+p.semis,vel:.66})}return b}const tt="#/library/practice?step=modes",_e=[["green-line","Green Line","E",3,0,"Groove","i i IV IV",["Em","Em","A","A"],2],["long-shadows","Long Shadows","E",3,1,"Verse","i i iv iv",["Em","Em","Am","Am"],2],["kite-string","Kite String","D",0,0,"Float","I I II/1 I",["D","D","E/D","D"],2],["porch-light","Porch Light","D",0,1,"Verse","I IV V I",["D","G","A","D"],1],["porch-light","Porch Light","D",1,0,"Verse","I IV V I",["D","G","A","D"],2],["county-line","County Line","D",1,1,"Riff","I bVII IV I",["D","C","G","D"],1]].map(([i,e,n,o,l,s,c,b,x])=>({id:i,title:e,home:n,first:o,side:l,section:s,roman:c,chords:b,bar:x})),Te=(i,e)=>tt+"&home="+encodeURIComponent(i)+"&pair="+e,it=(i,e)=>Te(i.home,i.first)+"&song="+i.id+"&bar="+(e+1),vt=["root","second","third","fourth","fifth","sixth","seventh"],nt={1:"root","♭2":"minor second",2:"major second","♭3":"minor third",3:"major third",4:"perfect fourth","♯4":"augmented fourth","♭5":"diminished fifth",5:"perfect fifth","♭6":"minor sixth",6:"major sixth","♭7":"minor seventh",7:"major seventh",8:"octave"};function yt(i,e,n){let o=/^[0-5]$/.test(n.pair)?Number(n.pair):3;const l=[...xt];/^[A-G][♭♯]$/.test(n.home)&&!l.includes(n.home)&&l.push(n.home);let s=l.includes(n.home)?n.home:"E";const c=n.from==="modes",b=_e.find(h=>h.id===n.song&&h.first===o&&h.home===s);if(b)return kt(i,e,b,+n.bar-1);let x=Y(e),f,p;const v=t("section",{class:"iv-study is-parallel","aria-label":se});i.replaceChildren(v);const d=t("span",{class:"pm-status","aria-live":"polite"}),a=t("select",{"data-k":"mode-home","aria-label":"Home note",onchange:()=>E(a.value,o)},l.map(h=>t("option",{value:h,selected:h===s},h))),m=t("input",{type:"range",min:0,max:5,step:1,value:o,"data-k":"mode-range","aria-label":"Parallel modes from brighter to darker",oninput:()=>E(s,+m.value)}),u=(h,j)=>t("button",{type:"button","data-k":"mode-"+h.toLowerCase(),onclick:()=>E(s,o+j)},j<0?"‹ "+h:h+" ›"),C=u("Brighter",-1),y=u("Darker",1),k=t("div",{class:"pm-stage"}),S=ce(k),F=t("div",{class:"pm-details"}),I=t("div",{class:"pm-keys"}),z=[["both","Hear change"],["isolate","Isolate"],["gap","Play along"]],r=_e.find(h=>h.id===n.cue&&h.first===o&&h.home===s&&[+n.bar-1,+n.bar-5].includes(h.bar)),w=e.libraryOrigin?.()?.href,M=B({k:"pr-back",label:r?"Back to bar "+n.bar:c?"Modes":"Practice",icon:"back",kind:"is-quiet",href:r?it(r,+n.bar-1):c?"#/fretboard/modes":w?.startsWith("#/library/practice")?w:"#/library/practice"});v.append(t("div",{class:"is-top"},M,d),t("div",{class:"pm-heading"},t("h1",{class:"iv-h"},se),a),t("div",{class:"pm-range"},C,m,y),S,I,F);function g(){for(const h of v.querySelectorAll("[data-heard]"))h.removeAttribute("data-heard");for(const h of v.querySelectorAll("[data-rest]")){h.textContent=h.dataset.rest;const j=h.closest("[data-listen]");j&&j.setAttribute("aria-label",j.dataset.listen)}d.textContent=""}function A(){const h=f;f=null,h&&e.audio.current()?.owner===se&&e.audio.stopAll(50),g()}function P(h,j,L,O){const Q=O==null&&f?.kind===h;if(A(),Q)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const Z=L==null?We(p,h):et(p,L,O);if(!Z.length)return;const U=f={kind:h};j&&(j.querySelector("[data-rest]").textContent="Stop",j.dataset.listen&&j.setAttribute("aria-label","Stop")),e.audio.playScore(Z,{tempo:78,owner:se,place:"library",label:L==null?p.sides.map(G=>G.name).join(" · "):s+" "+p.sides[L].name,href:location.hash,exact:!0,onStep:G=>{if(U!==f)return;const ee=p.sides[G.side];for(const te of k.querySelectorAll("[data-heard]"))te.removeAttribute("data-heard");const K=k.querySelector('[data-side="'+G.side+'"]');if(K.dataset.heard="",G.pedal&&(d.textContent=s+" "+ee.name),G.gap&&(d.textContent="Play "+me(ee.phrase[2].name)),G.degree!=null){const te=K.querySelector('[data-degree="'+G.degree+'"]');te.dataset.heard="";const oe=Ke(ee)[G.degree];O!=null?d.textContent=oe.name+" · "+nt[oe.degree]:G.degree===0&&!d.textContent&&(d.textContent=s+" "+ee.name)}if(G.index!=null){const te=ee.phrase[G.index],oe=K.querySelector('[data-degree="'+te.index+'"]');G.gap||(oe.dataset.heard="");const ue=k.querySelector('[data-midi="'+te.midi+'"]');ue&&(ue.dataset.heard=G.gap?"gap":"note")}},onDone:()=>{U===f&&(f=null,g())}})}function E(h,j){j<0||j>5||(A(),s=h,o=j,history.replaceState(history.state,"",Te(s,o)+(c?"&from=modes":"")),D())}function D(){const h=W(e);p=Ne(h,s,o);const{sides:j,d:L,neighbour:O}=p,[Q,Z]=j,U=Q.notes[L],G=Z.notes[L],ee=!!Q.phrase;m.value=String(o),m.setAttribute("aria-valuetext",Q.name+" and "+Z.name),C.disabled=o===0,y.disabled=o===5;const{contact:K}=p.ruler,te=!!K&&e.context.get().hand==="left",oe=Array.from({length:13},(V,R)=>t("span",null,String((K?.f??0)+R))),ue=t("div",{class:"pm-axis","aria-hidden":"true"},te?oe.reverse():oe),$e=t("div",{class:"pm-caption"},t("strong",null,K?"String "+K.string:"Intervals"),t("span",null,K?"Frets "+K.f+"–"+(K.f+12):"Semitones from "+s)),ye=(V,R,_)=>{const q=_?"Hear scale":"Hear phrase",ie=q+" in "+me(s)+" "+V.name,de=R?"b":"a";return t("button",{class:"pm-solo",type:"button",dataset:{listen:ie},"data-k":"mode-"+(_?"scale-":"")+de,"aria-label":ie,onclick:$=>P(_?"scale-"+de:de,$.currentTarget,_?R:null)},t("span",{dataset:{rest:q}},q))},fe=(V,R)=>{const _=Ke(V),q=Array.from({length:13},($,J)=>t("span",{"aria-hidden":"true",class:J===j[1-R].notes[L].semis?"pm-ghost":""})),ie=[];for(const[$,J]of _.entries()){const Ee=K?"string "+K.string+", "+le(K.f+J.semis):J.semis+" semitones",we=nt[J.degree],pe=me(J.name)+", "+we+", "+Ee,ke=t("button",{type:"button",tabindex:$?-1:0,dataset:{degree:$},"aria-label":pe,title:J.name+" · "+we+" · "+Ee,onclick:()=>P("note-"+R+"-"+$,null,R,$),onkeydown:Ce=>{const st=te?-1:1,ot={ArrowLeft:$-st,ArrowRight:$+st,Home:0,End:7}[Ce.key];ot!=null&&(Ce.preventDefault(),ie[ot]?.focus())},onfocus:()=>ie.forEach(Ce=>Ce.tabIndex=Ce===ke?0:-1)},t("span",null,J.degree),t("b",{class:$===L?"pm-colour":$===0||$===7?"pm-home":""},J.name));ie.push(ke),q[J.semis]=t("span",{class:$===L?"pm-moved":""},ke)}const de=_.slice(1).map(($,J)=>$.semis-_[J].semis===1?"half":"whole");return t("div",{class:"pm-side",dataset:{side:R},role:"group","aria-label":me(s)+" "+V.name,"aria-description":"Steps from home are "+de.join(", ")},t("div",{class:"pm-title"},t("strong",null,s+" "+V.name),ye(V,R,!0)),t("div",{class:"pm-scale"},te?q.reverse():q))},T=t("div",{class:"pm-move","aria-live":"polite"},t("b",{"aria-label":me(U.name)+" to "+me(G.name)},U.name+" → "+G.name),t("span",null,"Lower the "+vt[L]+" one fret")),H=t("div",{class:"pm-strip",role:"group","aria-label":"Short phrase"});if(ee){const V=Q.phrase[2],R=Z.phrase[2],_=Q.phrase[1],q=_.s===V.s?[_,V,R]:[V,R],ie=Math.min(...q.map(J=>J.f)),de=Math.max(...q.map(J=>J.f)),$=Array.from({length:de-ie+1},(J,Ee)=>{const we=ie+Ee,pe=q.find(ke=>ke.f===we);return t("span",null,t("b",{dataset:pe?{midi:pe.midi}:null,class:pe&&pe!==_?"pm-colour":""},pe?t("span",null,pe.name):null),t("small",null,le(we)))});e.context.get().hand==="left"&&$.reverse(),H.append(t("small",null,"String "+V.string),...$)}else H.append(t("small",null,"No matching phrase in this range. Try another home note or tuning."));k.replaceChildren($e,fe(Q,0),fe(Z,1),ue,T,H),I.replaceChildren(...z.map(([V,R],_)=>{const q=B({k:"mode-"+V,label:R,kind:_?"":"is-primary",disabled:!ee,onClick:ie=>P(V,ie.currentTarget)});return q.querySelector(".iv-btn-t").dataset.rest=R,q}));const X=_e.filter(V=>V.first===o&&V.home===s),Le=X.length?X.map(V=>B({k:"mode-song-"+V.id,label:V.title,href:it(V,V.bar),kind:"is-quiet"})):[B({k:"mode-try-e",label:"E Dorian and Aeolian",href:Te("E",3),kind:"is-quiet"})],re=Q.notes[O].name;F.replaceChildren(t("p",{class:"is-tip"},"Keep "+s+" ringing. From "+re+", reach for "+U.name+" in "+Q.name+" and "+G.name+" in "+Z.name+"."),t("p",null,"Isolate plays just the change over "+s+". Play along leaves a space for you to fill."),t("div",{class:"pm-transfer"},t("span",null,X.length?"In a song":"Try in a song"),Le),t("details",null,t("summary",null,"Why these notes"),t("p",null,"Parallel modes share a home note. Move one step towards the darker end and just one of the seven notes drops by a semitone. Six stay the same."),t("p",null,"Each space on the ruler is one semitone. Neighbours are a half step apart. With an empty space between them, they’re a whole step apart."),ee&&j.map((V,R)=>t("div",{class:"pm-phrase"},t("span",null,t("strong",null,V.name),t("br"),V.phrase.map(_=>_.name).join(" · ")),ye(V,R,!1))),t("p",null,"The backing plays only "+s+", so even the lowered fifth in Locrian has room to ring.")))}D();const N=e.context.subscribe(()=>{x!==Y(e)&&(x=Y(e),A(),D())});return()=>{N(),A()}}function wt(i,e,n){const o=i.resolveTrack("v2:"+e.id),l=o?.kind==="v2"&&o.track;if(!l||l.id!=="v2:"+e.id||l.title!==e.title||l.key?.tonic!==e.home||l.key.mode!==n.id||l.metre!=="4/4")return null;const s=l.sections.findIndex(c=>c.name===e.section&&c.bars===8&&c.roman?.trim().split(/\s+/).join(" ")===e.roman+" "+e.roman);return s<0?null:{track:l,sectionIndex:s}}function kt(i,e,n,o){const l=window.IntervalBand,s=W(e),c=Ne(s,n.home,n.first),b=c.sides[n.side],x=b.notes[c.d].name,f=b.phrase?.[2];o!==n.bar+4&&(o=n.bar);const p=Te(n.home,n.first),v=Array.from({length:8},(g,A)=>t("span",{class:A%4===n.bar?"pm-mark":"",dataset:{bar:A+1}},t("small",null,A+1),t("strong",null,n.chords[A%4]),t("b",null,A%4===n.bar?x:""))),d=t("span",{class:"pm-status",role:"status"},""),a=B({k:"passage-play",label:"Play section",kind:"is-primary",onClick:r}),m=a.querySelector(".iv-btn-t"),u=t("div",{class:"pm-links"},[n.bar,n.bar+4].map(g=>B({k:"passage-cue-"+(g+1),label:"Bar "+(g+1)+" · "+x,kind:"is-quiet",href:p+"&cue="+n.id+"&bar="+(g+1)}))),C=x+" is the "+(n.id==="kite-string"?"third of E":n.id==="county-line"?"root of C":n.id==="porch-light"?n.bar===1?"root of G":"third of A":n.id==="green-line"?"third of A":"minor third of Am")+".",y=t("section",{class:"iv-study is-parallel pm-passage","aria-label":n.title},t("div",{class:"is-top"},B({k:"pr-back",label:se,icon:"back",kind:"is-quiet",href:p}),d),t("div",{class:"pm-heading"},t("h1",{class:"iv-h"},n.title),t("small",null,n.home+" "+b.name)),ce(t("div",{class:"pm-section"},n.section+" · 8 bars"),t("div",{class:"pm-bars"},v)),t("div",{class:"pm-keys"},a),t("p",{class:"is-tip"},C+" Listen for "+x+" in bars "+(n.bar+1)+" and "+(n.bar+5)+"."),t("p",{class:"pm-position"},f?"String "+f.string+" · "+le(f.f):""),t("h2",null,"Compare the change"),u);i.replaceChildren(y);let k,S;function F(g){v.forEach((A,P)=>{A.classList.toggle("is-playing",P===g),A.classList.toggle("is-selected",g<0&&P===o)})}F(-1);function I(g){k===g&&(k=null,cancelAnimationFrame(S),(g.starting||l.previewing===g.id)&&l.stop(),F(-1),d.textContent="",m.textContent="Play section")}function z(){if(!k)return;const g=k;e.audio.current()?.owner===se&&e.audio.stopAll(),I(g)}async function r(){if(k)return z();if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});if(!l||l.playing||l.isLoading()||e.audio.isPlaying()){d.textContent=l?"Stop playback first":"Band unavailable";return}const g=k={id:"v2:"+n.id};d.textContent="Loading",m.textContent="Cancel";try{let N=function(){if(k!==g)return;if(l.previewing!==g.id||e.audio.current()?.owner!==se)return z();const h=l.position();h&&!h.counting&&h.mark&&(E!==h.mark||D!==h.beat)&&h.mark===l.soundingMarks()[h.bar]&&(E!==h.mark&&(F(h.bar),d.textContent="Bar "+(h.bar+1)+" · "+n.chords[h.bar%4]),E=h.mark,D=h.beat,e.audio.update({beat:D})),S=requestAnimationFrame(N)};if(l.unlock(!1),await l.ensureTracksV2(),k!==g)return;const A=wt(l,n,b);if(!A||l.playing||l.isLoading()||e.audio.isPlaying()||!e.context.prefs().sound)throw Error();g.starting=!0,e.audio.adopt({owner:se,label:n.title,place:"library",beats:4,beat:-1,href:location.hash,tempo:A.track.tempo},()=>I(g));const P=await l.previewTrack(A.track,{sectionIndex:A.sectionIndex});if(k!==g)return;if(g.starting=!1,!P)throw Error();m.textContent="Stop";let E,D;N()}catch{if(k!==g)return;z(),d.textContent="Section unavailable"}}let w=Y(e);const M=e.context.subscribe(()=>{if(Y(e)!==w){w=Y(e),z();const g=Ne(W(e),n.home,n.first).sides[n.side].phrase?.[2],A=y.querySelector(".pm-position");A.textContent=g?"String "+g.string+" · "+le(g.f):""}});return()=>{M(),z()}}return{mount:pt,preview:ct,view:dt,triadPath:Ze,fivePlan:Re,parallelPair:Ne,parallelScore:We,rulerScore:et}};{const t=document.createElement("style");t.textContent=`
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
  &.is-shuffle {
    & nav.shuffle-steps {grid-template-columns:repeat(5,minmax(0,1fr))}
    & nav.shuffle-steps a {font-size:clamp(12px,calc(3.5*var(--iv-vw,1vw)),15px)}
    & .shuffle-count {display:grid;grid-template-columns:repeat(4,1fr);border-block:1px solid var(--rule)}
    & .shuffle-count>div {display:grid;gap:3px;padding:6px 10px;min-height:54px}
    & .shuffle-count .active {background:color-mix(in srgb,currentColor 10%,transparent)}
    & .shuffle-count .pickup {justify-self:end}
    & .is-sounds, & .iv-row {display:flex;flex-wrap:wrap;gap:6px}
    & .is-endings {margin:4px 0;border-bottom:0}
    & .is-endings a {min-height:44px}
    & .is-paper small {color:inherit}
    @media(max-width:520px) {
      & .fw-chart-svg {height:105px}
      & .is-work {grid-template-columns:1fr;gap:6px}
      & .is-paper {padding:6px 8px}
      & .is-sounds .iv-btn {padding-inline:9px}
      & .shuffle-steps {margin-bottom:10px}
    }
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
  & .is-foot {border-top:1px solid var(--rule);display:flex;align-items:center;justify-content:space-between;gap:4px}
  & .is-count {gap:clamp(2px,calc(2.2*var(--iv-vw,1vw)),12px)}
  & .is-next {display:flex;align-items:center;gap:7px;border:0;background:none;min-height:44px;padding:0 7px;
    font:600 14px/1.2 var(--iv-sans);color:inherit;cursor:pointer}
  & .is-next::before {content:"";width:13px;height:13px;border-radius:50%;border:1px solid currentColor}
  & .is-next[aria-pressed=true]::before {background:currentColor;box-shadow:inset 0 0 0 3px var(--udf-board);border-style:dashed}
  & .is-string:not([hidden]) {display:grid;grid-template-columns:1.1fr repeat(3,1fr);align-items:center;
    border-top:1px solid var(--rule);text-align:center;padding-block:8px 4px}
  & .is-string small {color:inherit;font-size:13px}
  & .is-string span {display:grid;justify-items:center;gap:4px;position:relative;isolation:isolate}
  & .is-string span::before {content:"";position:absolute;top:14px;left:0;right:0;border-top:1px solid currentColor;opacity:.55;z-index:-1}
  & .is-string b {display:grid;place-items:center;border-radius:50%;width:29px;height:29px;
    font:600 16px/1 var(--iv-sans);border:1px solid currentColor;background:var(--udf-board)}
  & .is-string b:empty {visibility:hidden}
  & .is-string [data-current] b {color:var(--udf-board);background:var(--press-ink);border-color:var(--press-ink)}
  & .is-string [data-next] b {outline:2px dashed var(--press-ink);outline-offset:3px}
  & .is-string [data-next] small {font-weight:750}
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
@media(max-height:710px) and (max-width:740px) {
  .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-band {
    & .is-top {margin:0}
    & .is-heading {margin:0 0 5px}
    & .is-heading>div {flex-direction:row}
    & h1.iv-h {font-size:23px}
    & .is-track {margin:0}
    & .is-pair {padding-block:1px}
    & .fw-chart-svg {height:clamp(74px,calc(13*var(--iv-vh,1vh)),92px)}
    & .is-string {padding-block:6px 2px}
  }
}
@media(max-height:520px) and (min-width:600px) {
  .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-band {
    display:grid;grid-template-columns:minmax(175px,2fr) minmax(318px,3fr);
    max-width:880px;gap:0 12px;align-items:start;
    & .is-paper {grid-column:2;grid-row:1/5;padding:0 8px}
    & .iv-row {grid-column:1;grid-row:4;margin:0}
    & .is-paper:has(.ir-ending) .is-pair .fw-chart {display:none}
    & .is-paper:has(.ir-ending) .is-pair {padding:0}
    & .is-track {margin:0}
    & .is-track span {padding-block:2px}
    & .is-heading, & .is-top {margin:0}
    & h1.iv-h {font-size:23px}
    & .is-tip {margin:5px 0;font-size:15px}
    & .is-pair {padding:0}
    & .is-chord {gap:0}
    & .is-chord strong {font-size:19px}
    & .fw-chart-svg {height:clamp(56px,calc(calc(100*var(--iv-vh,1svh)) - 276px),114px)}
    & .is-string {padding-block:5px 1px}
    & .is-foot {min-height:44px}
  }
}
.iv .iv-study.is-five, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-five {
  max-width:550px;
  & button[data-k^=five-]:not(.iv-btn) {font:600 15px/1.14 var(--iv-sans);color:inherit;background:none;border:0;min-height:44px;cursor:pointer;padding:3px}
  & button[data-k^=five-]:not(.iv-btn):disabled {opacity:.36;cursor:default}
  & .is-lenses {display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--rule);margin-bottom:12px}
  & .is-lenses [aria-pressed=true],& .is-track button.active {box-shadow:inset 0 -3px currentColor}
  & .is-track>* {flex:1;min-width:0;text-align:center}
  & .is-track button[data-k] {font-weight:500;font-size:18px}
  & .is-track .active {font-weight:750;background:color-mix(in srgb,currentColor 6%,transparent)}
  & .is-five-line,& .is-five-window,& .is-five-window>div {display:flex;align-items:center;justify-content:space-between}
  & .is-five-line {padding:6px 5px 3px;gap:4px;font-size:14px}
  & .is-five-line strong {font:600 23px/1.15 "Newsreader",Georgia,serif}
  & .is-five-grid:not([hidden]) {display:grid;grid-template-columns:38px repeat(5,1fr);align-items:center;padding:5px 3px 10px}
  & .is-five-grid small {font-size:14px;text-align:center;color:inherit;font-variant-numeric:tabular-nums;padding-bottom:3px}
  & .is-five-grid div {height:clamp(40px,calc(6*var(--iv-vh,1vh)),50px);position:relative;display:grid;place-items:center;border-right:1px solid var(--rule)}
  & .is-five-grid .is-wire::before {content:"";position:absolute;left:0;right:0;border-top:1px solid currentColor;opacity:.56}
  & .is-five-grid b {display:grid;place-items:center;position:relative;border-radius:50%;width:30px;height:30px;font:650 16px/1 var(--iv-sans);
    background:var(--press-ink);color:var(--udf-board);box-shadow:0 1px 2px #0002}
  & .is-five-grid b.is-scale {border:1px solid currentColor;color:var(--press-ink);background:var(--udf-board)}
  & .is-five-grid b.is-home {border-radius:4px;background:#174d94;color:white}
  & .is-five-grid .is-home.is-scale {color:var(--press-ink);border:2px solid #4684ce;background:var(--udf-board)}
  & .is-five-grid .is-root {border-radius:3px;transform:rotate(45deg);background:var(--press-red,#bc3020);color:white;width:26px;height:26px}
  & .is-five-grid .is-root.is-home {background:var(--press-red,#bc3020)}
  & .is-five-grid .is-root.is-home span {border-bottom:2px solid #99c9ff}
  & .is-five-grid .is-root span {transform:rotate(-45deg)}
  & .is-five-grid b[data-next]::after {position:absolute;content:"";width:36px;height:36px;border:2px dashed var(--press-ink);border-radius:50%}
  & .is-five-window {margin:12px 0 8px;gap:6px}
  & .is-five-window span {text-wrap:balance}
  & .is-five-window>div {flex:1;gap:1px;font-size:14px;font-weight:600;text-align:center;border-block:1px solid var(--rule)}
  & .is-five-window button[data-k] {min-width:44px;display:grid;place-items:center}
  & .is-sounds .iv-btn {min-height:50px}
  & .is-tip {font-size:19px;margin:13px 0 10px}
  & details p {max-width:44ch}
  @media(max-width:380px){
    & .is-five-line strong {font-size:20px}
    & .is-five-line, & .is-five-window>div {font-size:13px}
    & .is-lenses button[data-k] {font-size:14px}
    & .is-five-grid:not([hidden]) {grid-template-columns:31px repeat(5,1fr)}
  }
  @media(max-height:700px){
    & .is-heading>div {flex-direction:row}
    & .is-heading {margin-bottom:5px}
    & .is-top {margin:0}
    & h1.iv-h {font-size:23px}
    & .is-five-window {margin:5px 0}
    & .is-five-grid div {height:38px}
    & .is-sounds {padding-block:0}
    & .is-sounds .iv-btn {min-height:44px}
    & .is-lenses {margin-bottom:5px}
  }
}
@media(max-height:520px) and (min-width:600px){
  .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-band.is-five {
    max-width:900px;grid-template-columns:minmax(290px,4fr) minmax(280px,5fr);gap:0 16px;
    & .is-paper {grid-column:2;grid-row:1/8}
    & .iv-row {grid-column:1}
    & .is-tip {margin:6px 0}
    & .is-five-window>div, & .is-lenses button[data-k] {font-size:13px}
    & .is-five-line {padding-block:2px}
    & .is-five-grid:not([hidden]) {padding-block:1px}
    & .is-five-grid small {font-size:13px;padding-bottom:1px}
    & .is-foot .is-count {padding:0}
    & .iv-row .iv-btn {min-height:44px;padding-block:4px}
    & .is-five-window {margin:0}
    & h1.iv-h {margin:0}
    & .is-heading {padding:0}
    & .is-top .iv-kicker {display:none}
    & .is-top {grid-row:1;grid-column:1}
    & .is-heading {grid-row:1;grid-column:1;align-self:center;margin:0 0 0 115px}
    & .is-heading>div>span {display:none}
    & .is-lenses {grid-row:2;grid-column:1}
    & .is-five-window {grid-row:3;grid-column:1}
    & .iv-row {grid-row:4}
    & .is-tip {grid-row:5}
    & .is-paper {align-self:start}
    & .is-lenses {margin:0}
    & .is-heading>div {flex-wrap:nowrap}
    & .is-five-grid div {height:29px}
    & .is-five-grid b {width:24px;height:24px;font-size:14px}
    & .is-five-grid .is-root {width:21px;height:21px}
    & .is-five-grid b[data-next]::after {width:28px;height:28px}
    & .is-five-line strong {font-size:20px}
    & .is-five-window>div {font-size:12px}
    & .is-foot {min-height:44px}
    & .is-top {flex-wrap:nowrap}
    & .is-heading>div {display:flex;align-items:baseline;gap:10px}
    & .is-track {padding:0}
  }
}
.iv .iv-study.is-parallel {
  --jade:var(--pm-jade,#12644f);max-width:524px;
  &:not(.pm-passage) .is-paper {padding:5px 9px}
  & .is-top {min-height:40px;margin-bottom:2px}
  & .pm-heading,& .pm-range,& .pm-title,& .pm-keys,& .pm-move,& .pm-transfer {display:flex;align-items:center;justify-content:space-between;gap:8px}
  & .pm-heading {flex-wrap:wrap}
  & .pm-heading select {font:600 17px var(--iv-sans);color:inherit;border:1px solid var(--rule);background:var(--c-paper);border-radius:8px;min-width:64px;min-height:44px;padding:0 6px}
  & .pm-range {margin:4px 0 7px;border-block:1px solid var(--rule)}
  & .pm-range button {font:600 15px/1.25 var(--iv-sans);background:none;border:0;color:inherit;min-height:44px;padding:0;cursor:pointer}
  & .pm-range input {min-width:60px;width:100%;min-height:44px;flex:1;accent-color:currentColor;cursor:pointer}
  & .pm-range button {white-space:nowrap}
  & button:disabled {opacity:.5;cursor:default}
  & .pm-side {padding:2px 0 7px;border-bottom:1px solid var(--rule)}
  & .pm-side[data-heard] {box-shadow:inset 3px 0 var(--jade);background:color-mix(in srgb,currentColor 4%,transparent)}
  & .pm-title {margin:0 4px}
  & .pm-title strong {font:570 23px/1.15 "Newsreader",Georgia,serif;letter-spacing:-.03em}
  & .pm-solo {font:550 15px var(--iv-sans);min-height:44px;min-width:76px;text-align:right;padding:0 1px;color:inherit;
    cursor:pointer;border:0;background:none;text-decoration:underline;text-underline-offset:3px}
  & .pm-caption,& .pm-phrase {display:flex;align-items:center;justify-content:space-between;gap:4px;padding:5px 4px;font-size:14px;border-bottom:1px solid var(--rule)}
  & .pm-phrase {font-size:15px}
  & .pm-scale,& .pm-axis {display:grid;grid-template-columns:repeat(13,minmax(0,1fr));isolation:isolate}
  & .pm-scale>span {position:relative;min-height:44px}
  & .pm-scale>span:before {content:"";position:absolute;top:32px;width:100%;border-top:1px solid currentColor;opacity:.55;z-index:-1}
  & .pm-scale>span:not(:last-child):after {content:"";position:absolute;right:0;top:20px;height:24px;border-right:1px solid currentColor;opacity:.34;z-index:-1}
  & .pm-scale .pm-ghost {background:color-mix(in srgb,var(--jade) 9%,transparent);background-clip:content-box;padding-top:20px}
  & .pm-scale button {display:grid;grid-template-rows:20px 24px;justify-items:center;align-items:center;position:relative;
    min-width:0;width:100%;padding:0;border:0;cursor:pointer;background:none;color:inherit;font:570 14px/1 var(--iv-sans)}
  & .pm-scale button:focus-visible {outline:2px solid currentColor;outline-offset:0;z-index:1}
  /* An empty fret lends half its width to each neighbouring touch target. */
  & .pm-scale button:after {position:absolute;content:"";inset:0}
  & .pm-scale>span:empty+span button:after {left:-48%}
  & .pm-scale>span:has(+span:empty) button:after {right:-48%}
  & .pm-scale b {display:grid;place-items:center;background:var(--udf-board);height:24px;min-width:min(100%,23px);max-width:100%;font-size:15px;font-weight:620;letter-spacing:-.03em;border-radius:50%}
  & .pm-scale .pm-home {background:#b9301d;color:white;border-radius:4px}
  & .pm-moved button>span {font-weight:750;color:var(--jade)}
  & .pm-axis {border-bottom:1px solid var(--rule);padding:3px 0 6px;font:520 13px/1 var(--iv-sans);text-align:center}
  & .pm-axis span:before {content:"";display:block;width:1px;height:4px;margin:0 auto 3px;background:currentColor}
  & .pm-strip b {display:grid;place-items:center;position:relative;width:32px;height:32px;border-radius:50%;font:600 16px/1 var(--iv-sans);box-shadow:inset 0 0 0 1px currentColor}
  & .pm-strip .pm-colour {width:37px}
  & .pm-scale .pm-colour {width:100%;max-width:30px}
  & .pm-scale .pm-colour,& .pm-strip .pm-colour {background:var(--jade);color:var(--udf-board);border-radius:0;box-shadow:none;
    clip-path:polygon(16% 0,84% 0,100% 50%,84% 100%,16% 100%,0 50%)}
  & .pm-scale button[data-heard] b,& .pm-strip b[data-heard=note] {background:#f6c069;color:#291907;box-shadow:none}
  & .pm-stage {container-type:inline-size}
  @container (max-width:310px) {
    & .pm-scale b {font-size:13px;letter-spacing:-.06em}
    & .pm-scale button {font-size:13px}
  }
  & .pm-strip b[data-heard=gap] {box-shadow:inset 0 0 0 2px currentColor;color:inherit;background:var(--udf-board);clip-path:none;border-radius:50%}
  & .pm-move {padding:10px 9px 5px;font-size:15px}
  & .pm-move b {font:650 21px/1.2 var(--iv-sans);color:var(--jade)}
  & .pm-strip {display:flex;align-items:center;text-align:center;padding:7px 4px 8px}
  & .pm-strip small {color:inherit;font-size:14px}
  & .pm-strip>small {padding-right:10px}
  & .pm-strip>span {display:grid;position:relative;justify-items:center;gap:5px;flex:1;isolation:isolate}
  & .pm-strip>span:before {content:"";position:absolute;left:0;right:0;top:16px;border-top:1px solid currentColor;opacity:.65;z-index:-1}
  & .pm-strip b {background:var(--udf-board)}
  & .pm-strip b:empty {visibility:hidden}
  & .pm-keys {margin-top:15px}
  & .pm-keys .iv-btn {min-width:0}
  & .pm-keys .iv-btn[data-k="mode-both"] {flex:1.3}
  & .pm-keys .iv-btn[data-k="mode-isolate"] {flex:.8}
  & .pm-keys .iv-btn[data-k="mode-gap"] {flex:1.2}
  & .pm-keys .iv-btn {min-height:48px;padding-inline:8px;flex:auto}
  & .is-tip {margin:16px 0 8px}
  & .pm-details p:not(.is-tip) {font-size:15px;margin:8px 0 12px}
  & .pm-transfer {border-top:1px solid var(--rule);padding:6px 0;justify-content:flex-start;gap:4px;flex-wrap:wrap}
  & .pm-transfer>span {font-size:14px;margin-right:auto}
  & .pm-transfer a {padding:0 7px;font-size:15px;min-height:44px}
  & summary {min-height:44px;cursor:pointer;padding:10px 0}
  & .pm-status {font-size:14px;color:var(--iv-muted)}
}
.iv[data-theme=dark] .iv-study.is-parallel {--pm-jade:#83dcbe}
@media(max-width:365px),(max-height:660px) {
  .iv .iv-study.is-parallel {
    & h1.iv-h {font-size:24px}
    & .pm-heading label {font-size:14px}
    & .pm-range {margin:1px 0 5px}
    & .pm-side {padding:0 0 2px}
    & .pm-title {margin:-4px 3px}
    & .pm-caption {padding:1px 3px}
    & .pm-axis {padding:2px 0 3px}
    & .pm-solo {font-size:14px}
    & .pm-title strong {font-size:21px}
    & .pm-strip b {font-size:14px;width:28px;height:28px}
    & .pm-strip>span:before {top:14px}
    & .pm-strip .pm-colour {width:34px}
    & .pm-move {font-size:14px;padding:7px 4px 3px}
    & .pm-move b {font-size:18px}
    & .pm-strip {padding:4px 2px}
    & .pm-strip small {font-size:13px}
    & .pm-keys {gap:4px;margin-top:6px}
    & .pm-keys .iv-btn {padding-inline:5px;font-size:14px}
  }
}
.iv .pm-passage {
  & .pm-heading {margin-bottom:14px}
  & .pm-section {padding:5px;font-weight:600}
  & .pm-bars {display:grid;grid-template-columns:repeat(4,1fr);padding:0 0 7px}
  & .pm-bars>span {display:grid;justify-items:center;gap:3px;padding:6px 0;border-top:1px solid var(--rule)}
  & .pm-bars small {font-size:13px;color:inherit}
  & .pm-bars strong {font:600 25px/1.15 "Newsreader",Georgia,serif}
  & .pm-bars b {height:26px;color:var(--jade);font-size:17px}
  & .pm-bars .pm-mark {background:color-mix(in srgb,var(--jade) 10%,transparent)}
  & .pm-bars .is-selected {box-shadow:inset 0 -3px var(--jade)}
  & .pm-bars .is-playing {background:var(--press-ink);color:var(--udf-board)}
  & .pm-bars .is-playing b {color:inherit}
  & .pm-position {margin:0 0 18px}
  & h2 {border-top:1px solid var(--rule);font-size:18px;padding-top:12px}
  & .pm-links {display:flex;gap:8px}
  & .pm-links a {min-height:46px;flex:1}
}
@media(min-width:680px) and (max-height:520px) {
  .iv .iv-study.is-parallel {
    display:grid;grid-template-columns:minmax(0,1fr) minmax(288px,1.17fr);
    max-width:900px;column-gap:16px;align-items:center;
    & .is-top {grid-column:1;grid-row:1;margin:0}
    & .is-paper {grid-column:2;grid-row:1/5;padding:3px 8px;align-self:start}
    & .pm-heading {grid-column:1;grid-row:2;margin:0}
    & .pm-heading .iv-mbtn {min-height:44px;height:44px;padding-block:0}
    & h1.iv-h {font-size:24px;margin:0}
    & .pm-range {grid-column:1;grid-row:3;margin:0;border:0;gap:5px}
    & .pm-keys {grid-column:1;grid-row:4;margin:0;gap:5px}
    & .pm-keys .iv-btn {font-size:14px;min-height:44px;padding-inline:4px}
    & .pm-details {grid-column:1/-1;display:grid;grid-template-columns:1fr 1.17fr;column-gap:20px}
    & .pm-details .is-tip {font-size:18px;margin-top:8px}
    &:not(.pm-passage) .is-paper {padding:1px 8px}
    & .pm-side {padding:0}
    & .pm-title {height:25px;margin:0 4px}
    & .pm-title strong {font-size:19px}
    & .pm-caption {padding:0 3px;font-size:13px}
    & .pm-axis {padding:1px 0}
    & .pm-axis span:before {display:none}
    & .pm-solo {min-height:25px;font-size:14px}
    & .pm-strip b {width:24px;height:24px;font-size:14px}
    & .pm-strip .pm-colour {width:32px}
    & .pm-move {padding:3px 5px 0}
    & .pm-strip {padding:2px}
    & .pm-strip>span {gap:1px}
    & .pm-strip>span:before {top:12px}
    & .pm-bars>span {padding:3px 0;gap:0}
    & .pm-bars strong {font-size:21px}
    & .pm-bars b {height:21px}
    & .pm-bars {padding:0}
    & .pm-section {padding:0}
    &.pm-passage .pm-keys {grid-row:3}
    &.pm-passage .is-tip {grid-row:4;grid-column:1;font-size:17px;margin:2px 0}
  }
}

@media(max-height:680px) and (max-width:679px), (max-height:380px) {
  .iv .iv-study.is-parallel:not(.pm-passage) {
    & .pm-heading .iv-mbtn {min-height:44px;height:44px;padding-block:0}
    & .pm-title {height:25px;margin:0 3px}
    & .pm-solo {min-height:25px}
    & .pm-caption {padding:0 3px;font-size:13px}
    & .pm-axis span:before {display:none}
    & .pm-axis {padding:1px 0}
    & .pm-stage {display:grid;grid-template-columns:auto minmax(0,1fr)}
    & .pm-stage>:is(.pm-caption,.pm-side,.pm-axis) {grid-column:1/-1}
    & .pm-move {display:grid;text-align:center;padding:0 5px 0 0;gap:0;align-content:center}
    & .pm-move span {line-height:1.1;font-size:12px;max-width:81px}
    & .pm-move b {font-size:15px}
    & .pm-range {margin:0}
    & .pm-side {padding:0}
    & .pm-keys {margin-top:4px}
    & .pm-strip {padding:1px 0}
    & .pm-strip small {font-size:12px}
    & .pm-strip>span small {white-space:nowrap}
    & .pm-strip>span {gap:1px}
    & .pm-strip>small {padding-right:3px}
    & .pm-strip b {width:24px;height:24px;font-size:14px}
    & .pm-strip .pm-colour {width:30px}
    & .pm-strip>span:before {top:12px}
    & .pm-keys .iv-btn {min-height:44px}
    & .is-paper {padding:2px 7px}
  }
}
@media(min-width:680px) and (max-height:380px) {
  .iv .iv-study.is-parallel:not(.pm-passage) {
    & .pm-title {height:24px}
    & .pm-solo {min-height:24px}
    & .is-paper {margin-top:-6px}
  }
}
`,document.head.append(t)}
