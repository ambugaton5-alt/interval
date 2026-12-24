"use strict";window.IVStudy=function({l:i,W:R,Be:ke,ivTools:Le,ivPinButton:nt}){const Ee=[["compare","Compare",2,"Play F, then Fm. Keep F and C ringing as A falls to A♭."],["repeat","Repeat",3,"Join on F. Lower A one fret for Fm, then land on G as C returns."],["improvise","Improvise",3,"Leave a little space before G and try a different rhythm each time."],["transfer","Transfer",2,"Start on A over Am. Try both endings of Clear Morning and listen for the pull back to C."]],Te="Major to minor";function $e(t){const[e,n,o,p]=Ee.find(([c])=>c===t.step)||Ee[0],s=e==="transfer",d=s&&t.ending==="major",w=s?92:76,x=s?"Clear Morning":Te,h=s?["C","G","Am",d?"F":"Fm"]:["C","Am","F","Fm"],a=s?"I V vi "+(d?"IV":"iv"):"I vi IV iv",b="step="+e+(d?"&ending=major":"");return{step:e,label:n,minutes:o,tip:p,transfer:s,original:d,tempo:w,title:x,names:h,bars:a,href:"#/library/practice?"+b,jam:"#/jam?study=major-minor&"+b}}function Ue(t,e){return e.step!=="improvise"?e.tip:(window.IntervalInstruments.current(t.context.get()).family==="guitar"?"Take the guitar part. ":"Play the line. ")+e.tip}const Y=t=>{const{instrument:e,tuning:n,capo:o,hand:p}=t.context.get();return[e,n,o,p].join("/")},q=t=>window.IntervalInstruments.current(t.context.get()),Ve=t=>t?.dataset.midis?.split(",").map(Number)||[];function De(t,[e,n],o,p=0,s){const d=[];if(t.midi.forEach((h,a)=>{const b=Math.max(t.capo,t.starts[a]);for(let c=b;c+2<=t.frets;c++){if(s&&(c<s.lo||c+2>s.hi)||!t.playable(a,c)||!t.playable(a,c+1)||!t.playable(a,c+2))continue;const r=t.pitch(a,c);if(r%12!==(p+7)%12)continue;const u=r+2,g=o?u:r+1;d.push({s:a,g:r,fret:c-b,pitches:Number(e.includes(u))+Number(n.includes(g)),stops:+(e[a]===u)+ +(n[a]===g)})}}),d.sort((h,a)=>a.pitches-h.pitches||a.stops-h.stops||h.fret-a.fret),!d.length)return[];const{s:w,g:x}=d[0];return[x+2,o?x+2:x+1,x].map(h=>({s:w,string:t.strings-w,f:h-t.midi[w],midi:h}))}const Je=(t,e)=>t.map((n,o)=>({...n,name:["A",e?"A":"A♭","G"][o]})),le=t=>t?"Fret "+t:"Open",Ce=t=>t.name.replace("♭"," flat")+", string "+t.string+", fret "+t.f,Ae=(t,e)=>t[[2,-1,0,1][e]];function st(t,e,n){return De(q(t),e.map(o=>Ve(Le.grip(o,0,!0))),n)}const Ge=(t,e,n,o)=>i("a",{"data-k":t,href:n,"aria-current":o?"step":null},e),ze=t=>i("div",{class:"is-heading"},i("div",null,i("h1",{class:"iv-h"},t.title),i("span",null,"C major · "+t.tempo+" bpm · 4/4")));function He(t,e,n,o){const p=Le.grip(e,0,!0),s=i(o?"button":"div",{class:"is-chord",type:o?"button":null,"data-chord":e,onclick:o,"aria-label":o?"Hear "+e:null},i("div",null,i("small",null,n),i("strong",null,e)));if(p){const d=i("span",{class:"fw-chart","aria-hidden":"true"},p.querySelector("svg"));o&&(d.dataset.midis=p.dataset.midis),s.append(d),s.dataset.midis=p.dataset.midis,o&&s.setAttribute("aria-label",p.getAttribute("aria-label")),t.context.get().capo&&s.append(i("small",null,p.dataset.shape+" shape"))}return s}function ue(...t){return i("div",{class:"is-paper"},t)}function ot(t,e,n){if(n.step==="modes")return xt(t,e,n);if(n.step==="position")return dt(t,e,n);const o=$e(n),p=()=>{e.audio.current()?.owner===Te&&e.audio.stopAll(60)};let s=Y(e);function d(){const h=(o.transfer?["Am",o.names[3]]:["F","Fm"]).map((l,k)=>He(e,l,k?"To":"From",()=>C("grip",k))),a=Je(De(q(e),h.map(Ve),o.original),o.original),b=a.map((l,k)=>i("button",{type:"button","data-k":"note-"+k,onclick:()=>C("note",k),"aria-label":"Hear "+Ce(l)},i("b",null,l.name),i("small",null,le(l.f)))),c=R({k:"study-hear",label:"Hear change",onClick:()=>C("change")}),r=R({k:"study-line",label:"Hear line",kind:"is-quiet",onClick:()=>C("line")}),u=()=>{for(const l of[...h,...b])l.classList.remove("sounding")};let g=null;function C(l,k){const N=g===l&&(l==="line"||l==="change");if(p(),N)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const f=[],A=(m,z)=>{const E=h[m].dataset.midis?.split(",")||[],H=E.filter(Boolean).map(Number);return H.length?(f.push({at:z,len:1.85,midis:H,strings:E.flatMap((U,Z)=>U?[Z]:[]),roll:.018,grip:m}),!0):!1},P=(m,z)=>f.push({at:z,len:.94,midi:a[m].midi,str:a[m].s,voice:m});if(l==="change"&&(!A(0,0)||!A(1,2))||l==="grip"&&!A(k,0))return e.receipt({text:"No matching grip in this tuning",detail:a.length?"Use Hear line to listen to the notes.":"Try Play with band."});l==="line"&&a.forEach((m,z)=>P(z,z)),l==="note"&&P(k,0),g=l;const V=(l==="line"?r:c).querySelector(".iv-btn-t"),L=V.textContent;(l==="line"||l==="change")&&(V.textContent="Stop"),e.audio.playScore(f,{owner:Te,place:"library",label:o.title,href:location.hash,tempo:o.tempo,exact:!0,onStep:(m,z)=>{if(u(),m.grip!=null){const E=h[m.grip];E.classList.add("sounding");const H=E.querySelector(".fw-chart");H&&window.IntervalLight?.strumChart(H,!1,m.vel??.8,z,m.roll*1e3)}b[m.voice??m.grip]?.classList.add("sounding")},onDone:()=>{u(),g=null,V.textContent=L}})}const v=e.libraryOrigin?.(),y=v&&!v.href.startsWith("#/library/practice")?v:{label:"Library",href:"#/library"},S=i("details",null,i("summary",null,"Minor iv"),i("p",null,"Play F and sing A. Keep singing as you change to Fm and let your voice slip down to A♭. That one note is the third of the chord, and it tells your ear whether the chord is major or minor."),i("p",null,"In C major, F is the fourth chord. Fm comes from C minor, so musicians call it a borrowed chord. Let A♭ fall one more fret to G and you’re already playing a note of C.")),F=i("nav",{"aria-label":"Practice steps"},Ee.map(([l,k,N])=>Ge("study-"+l,[i("strong",null,k),i("small",null,N+" min")],"#/library/practice?step="+l,o.step===l))),I=ue(i("div",{class:"is-pair"},h),a.length?i("div",{class:"is-voice"},i("small",null,"String "+a[0].string),b):i("p",null,"No single-string line in this tuning and range."),i("div",{class:"is-sounds"},c,a.length?r:null)),j=i("div",{class:"is-notes"},o.transfer&&i("nav",{class:"is-endings","aria-label":"Ending"},Ge("ending-major","Original · F","#/library/practice?step=transfer&ending=major",o.original),Ge("ending-minor","Variation · Fm","#/library/practice?step=transfer",!o.original)),i("p",{class:"is-tip"},Ue(e,o)),i("div",{class:"is-play"},R({k:"study-band",label:"Play with band",href:o.jam,kind:"is-primary",icon:"play"}),i("span",null,o.names.join(" · "))),S,i("div",{class:"iv-row"},R({k:"study-position",label:"Five frets",href:"#/library/practice?step=position",kind:"is-quiet"}),R({k:"study-modes",label:se,href:We,kind:"is-quiet"})));t.replaceChildren(i("section",{class:"iv-study","aria-label":"Practice"},i("div",{class:"is-top"},R({k:"lib-back",label:y.label,kind:"is-small is-quiet",icon:"back",href:y.href}),i("span",{class:"iv-kicker"},"Practice · 10 min"),nt()),ze(o),F,i("div",{class:"is-work"},I,j)))}d();const w=e.context.subscribe(()=>{s!==Y(e)&&(s=Y(e),p(),d())});return()=>{w(),p()}}function rt(t,e){const n=i("div",{class:"is-string",role:"img"}),o=i("button",{type:"button",class:"is-next","data-k":"study-next",onclick:()=>{e.response.nextNote=!p(),x()}},"Next note"),p=()=>e.response.nextNote!==!1;let s,d,w;function x(){o.setAttribute("aria-pressed",String(p())),n.hidden=!p()||!s?.length}function h(a,b,c,r){const u=Y(t)+a[3];if(w!==u){w=u;const v=a[3]==="F";if(s=Je(st(t,a.slice(2),v),v),o.disabled=!s.length,x(),!s.length){n.replaceChildren();return}const y=s[2];d=[0,1,2].map(S=>{const F=y.f+S,I=s.find(j=>j.f===F);return i("span",{dataset:{fret:F,string:y.string,midi:y.midi+S}},i("b",null,I?.name),i("small",null,le(F)))}),n.replaceChildren(i("small",null,"String "+y.string),...t.context.get().hand==="left"?d.slice().reverse():d),n.setAttribute("aria-label",s.map((S,F)=>a[(F+2)%4]+", "+Ce(S)).join(". "))}if(!s.length)return;const g=r&&Ae(s,b),C=r&&c&&Ae(s,(b+1)%4);for(const v of d){const y=+v.dataset.fret,S=C&&g&&C.f===g.f&&y===C.f;g&&y===g.f?v.dataset.current=g.name:delete v.dataset.current,C&&y===C.f?v.dataset.next=C.name:delete v.dataset.next,v.lastChild.textContent=S?"Hold":le(y)}}return{strip:n,toggle:o,update:h}}function at(t){if(t.step==="position")return ct(t);const e=$e(t);return{routine:!0,step:e.step,name:e.transfer&&!e.original?"Clear Morning · Minor ending":e.title,bars:e.bars,key:"C",scale:"major",meter:"4/4",tempo:e.tempo,style:e.transfer?"pop":"neosoul",showBand(n,o,p){const s=window.IntervalBand,d=window.interval.api,w=d.libraryOrigin?.(),x=w?.href.split("?")[0]==="#/library/practice"?w.href:e.href,h=i("div",{class:"is-track","aria-label":"Chords"},n.names.map(I=>i("span",null,I))),a=i("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(I=>i("span",null,I))),b=i("div",{class:"is-pair"}),c=rt(d,n),r=i("section",{class:"ivj-lesson-preview iv-study is-band","data-k":"jam-preview","aria-label":"Practice with band"},i("div",{class:"is-top"},R({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href:x}),i("span",{class:"iv-kicker"},e.label)),ze(e),ue(h,b,c.strip,i("div",{class:"is-foot"},a,c.toggle)),i("p",{class:"is-tip"},Ue(d,e)),i("div",{class:"iv-row"},o,R({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:p})));let u=-1,g=-2,C,v,y;function S(){const I=n.listening&&s.previewing==="handoff"&&s.position(),j=I&&!I.counting?I.bar%e.names.length:0,l=I&&!I.counting?I.beat:-1,k=I?.mark?.response,N=u!==j||C!==I?.mark;if(N){u=j,C=I?.mark;const f=k?.turn;v=n.names.slice();const A=I?.mark&&s.soundingMarks();y=A?.length===4&&A[j]===C&&A.every((P,G)=>P.bi===G&&!P.rest&&!P.seg)&&/^(I vi IV iv|I V vi (IV|iv))$/.test(A.map(P=>s.romanOf(P.chord)).join(" ")),y&&(v[3]=A[3].chord.q==="min"?"Fm":"F"),h.lastElementChild.textContent=v[3],b.replaceChildren(He(d,v[j],f?"Now · "+f:"Now"),He(d,v[(j+1)%v.length],f?"Next · "+(k.next||f):"Next")),Array.from(h.children).forEach((P,G)=>P.classList.toggle("active",G===j))}(N||g!==l)&&(g=l,c.update(v,j,l===I?.beats-1&&l>0,y),n.response?.paint?.(I,h),b.toggleAttribute("data-entry",!!k?.next&&l===I.beats-1),Array.from(a.children).forEach((f,A)=>f.classList.toggle("active",A===l)))}S();function F(){!r.isConnected||!n.listening||(S(),requestAnimationFrame(F))}return n.listening&&requestAnimationFrame(F),r}}}let ne;function pt(t){if(t.pending||!t.response?.study||!t.songMode()||t.writing()||t.wmode==="studio"||t.song().sections.length!==1||t.vamp())return;const e=t.performedForm().full,n=t.key(),o=t.responseState();if(e?.join(" ")===Be&&t.durs().every(r=>r===1)&&t.song().key.mode==="major")return mt(t,n,o);if(!e||!/^I (vi IV|V vi) (IV|iv)$/.test(e.join(" "))||t.durs().some(r=>r!==1)||t.song().key.mode!=="major")return;const p=o.cueMode??(t.st.preview?"note":"off"),s=n.tonicPc,d=o.manualPosition||t.st.follow,w=[Y(t.api),s,e.join(" "),p,t.st.system,d&&t.st.posLo].join("/");if(ne?.state===o&&ne.signature===w)return ne;const x=e[3]==="IV",h=t.positions(),a=d&&h.find(r=>r.lo===t.st.posLo),b=s===0?t.chords().slice(2).map(r=>Ve(Le.grip(r.symbol,0,!0))):[[],[]],c=De(q(t.api),b,x,s,a);return ne={state:o,signature:w,mode:p,hand:p==="note"&&!d&&c.length&&h.find(r=>r.lo<=c[2].f&&r.hi>=c[0].f),control:{id:"preview",label:"Preview",value:p,options:[{value:"note",label:"Next note"},{value:"chord",label:"Next chord"},{value:"off",label:"Off"}],onChange:r=>{o.cueMode=r,t.renderGuide(),t.renderBoard(!0)}},mark(r,u,g,C,v,y){if(p!=="note"||!t.songPlaying()||!c.length)return;const S=Ae(c,u);function F(I,j,l){if(!j)return;const k=C[I].chord,{s:N,f,midi:A}=j,P=A%12;if(!k.byPc.has(P))return;const G=y(n.spell(P).sp);let V=r.find(m=>m.s===N&&m.f===f);V||(V={id:N+":"+f,s:N,f,kind:l?"ghost":"note"},r.push(V)),V.midi=A,!V.label&&v!=="blank"&&(V.label=G),l&&(V.ring="next");const L=l&&S?.midi===A;V.title=(L?"Hold ":"")+Ce({...j,name:G})+" · "+k.symbol+(l?" next":"")}F(u,S,!1),g===(u+1)%4&&F(g,Ae(c,g),!0)}},ne}function Qe(t,e,n,o,p){if(!o.length)return[];const s=Array.from({length:12},()=>[]);if(Number.isInteger(e)&&e>=0&&e<=t.frets&&Number.isInteger(n)&&n>=0&&n+2<t.strings)for(let r=n;r<n+3;r++)for(let u=e;u<=e+4;u++){if(!t.playable(r,u))continue;const g=t.pitch(r,u);s[g%12].push({s:r,f:u,midi:g})}const d=(r,u)=>r.s===u.s&&r.f===u.f,w=r=>{const u=r.filter(g=>g.f>Math.max(t.capo||0,t.starts[g.s])).map(g=>g.f);return u.length?Math.max(...u)-Math.min(...u):0},x=o.map((r,u)=>{const g=[],C=[],v=r?.root;if(Number.isInteger(v)&&v>=0&&v<12)for(const S of s[v])for(const F of s[(v+(r.minor?3:4))%12])for(const I of s[(v+7)%12]){const j=[S,F,I].sort((l,k)=>l.midi-k.midi);S.s!==F.s&&F.s!==I.s&&I.s!==S.s&&C.push(j),j[2].midi-j[0].midi<12&&j.slice(1).every((l,k)=>Math.abs(l.s-j[k].s)<=1)&&g.push(j)}C.sort((S,F)=>w(S)-w(F));const y=!u&&p&&g.filter(S=>S.some(F=>d(F,p)));return{grips:C,options:y?.length?y:g.length?g:[[]]}}),h=(r,u)=>{if(!u)return!0;for(let g=0;g<r.length;g++)if(r[g]!==u[g])return r[g]<u[g];return!1};function a(r,u){const g=r.score.slice();return g[3]+=w(u),r.line.length&&u.forEach((C,v)=>{r.line.some(y=>d(y,C))||g[0]++,g[1]+=Math.abs(C.midi-r.line[v].midi),g[2]+=Math.abs(C.s-r.line[v].s)}),{score:g,line:u,prev:r}}let b;for(const r of x[0].options){let u=[{line:r,score:[0,0,0,0]}];for(let g=1;g<x.length;g++)u=x[g].options.map(C=>{let v;for(const y of u){const S=a(y,C);h(S.score,v?.score)&&(v=S)}return v});for(const g of u){const C=a(g,r);h(C.score,b?.score)&&(b=C)}}let c=b.prev;for(let r=x.length-1;r>=0;r--,c=c.prev)x[r]={line:c.line,grips:x[r].grips};return x}const Be="I vi IV ii V iii",fe=["C","Am","F","Dm","G","Em"],ae={title:"Five frets",tempo:76},Se=[["fixed","One scale"],["line","Triad line"],["shift","Shift scales"]],je=t=>window.IntervalPitch.pcName(t),Ie=(t,e)=>t&&e&&t.s===e.s&&t.f===e.f;function he(t,e){const n=(o,p,s,d)=>Math.max(s,Math.min(d,Number.isInteger(+o)?+o:p));return{lo:n(e.lo,5,t.capo,t.frets-4),row:n(e.row,t.strings-4,0,t.strings-3),lens:Se.some(([o])=>o===e.lens)?e.lens:"fixed",bar:n(e.bar,0,0,5)}}const xe=t=>new URLSearchParams({step:"position",lo:t.lo,row:t.row,lens:t.lens,bar:t.bar}).toString();function lt(t,e){if(!e||typeof e.minor!="boolean")return;const n=(e.root+(e.minor?3:0))%12;if([0,5,7].includes((n-t+12)%12))return n}function Oe(t,e,n=0,o){const{lo:p,row:s}=e;o||=[0,9,5,2,7,4].map((a,b)=>({root:(n+a)%12,minor:!!(b%2)}));const d=Qe(t,p,s,o),w=[];for(let a=s;a<s+3;a++)for(let b=p;b<=p+4;b++)t.playable(a,b)&&w.push({s:a,f:b,midi:t.pitch(a,b)});const x=a=>w.filter(b=>[0,2,4,7,9].includes((b.midi-a)%12)),h=x(n);return o.map((a,b)=>{const c=lt(n,a),r=v=>[0,a.minor?3:4,7].includes((v.midi-a.root)%12),u=c==null?w.filter(r):c===n?h:x(c),g=c===(n+5)%12?5:-5;let C;if(c!=null&&c!==n)for(const v of h){if(v.midi%12!==n)continue;const y=u.find(S=>S.s===v.s+Math.sign(g)&&S.midi===v.midi+g);if(y&&Math.abs(y.f-v.f)<=1){C={from:v,to:y};break}}return{...d[b],fixed:h,shift:u,move:C,tone:r,root:a.root,parent:c}})}function Xe(t,e,n,o,p){const s=q(t),d=t.context.get().hand==="left",w=(L,m,z,E)=>i("button",{type:"button","data-k":"five-"+L,"aria-label":m,onclick:E},z),x=i("div",{class:"is-lenses",role:"group","aria-label":"Note choices"},Se.map(([L,m])=>w(L,m,m,()=>G({lens:L})))),h=i("div",{class:"is-track","aria-label":"Chords"},fe.map((L,m)=>n?i("span",null,L):w("bar-"+m,"Bar "+(m+1)+", "+L,L,()=>G({bar:m})))),a=i("div",{class:"is-five-grid",role:"img"}),b=i("div",{class:"is-five-line"}),c=i("p",{class:"is-tip"}),r=i("span"),u=i("span"),g=w("lower","One fret lower",ke("minus"),()=>G({lo:e.lo-1})),C=w("higher","One fret higher",ke("plus"),()=>G({lo:e.lo+1})),v=w("down","Toward higher string numbers",ke("down"),()=>G({row:e.row-1})),y=w("up","Toward lower string numbers",ke("up"),()=>G({row:e.row+1})),S=i("div",{class:"is-five-window"},i("div",null,g,r,C),i("div",null,v,u,y)),F=!n&&R({k:"five-hear",label:"Hear line",onClick:()=>o(N)}),I=n&&i("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(L=>i("span",null,L))),j=n&&w("hide","Hide notes","Hide notes",()=>G({hidden:!e.hidden})),l=n?i("div",{class:"is-foot"},I,j):null;let k,N,f=n?0:e.bar,A=-1,P=!0;function G(L){n||o([]);const m=L.lo!=null||L.row!=null;Object.assign(e,L),m&&(k=null),L.bar!=null&&(f=e.bar),V(),p?.()}function V(){k||=Oe(s,e);const L=k[f],m=k[(f+1)%6],z=e.lens==="line",E=P&&!e.hidden?L[e.lens]:[];N=z?E:E.slice().sort((M,D)=>M.midi-D.midi).filter((M,D,X)=>!D||M.midi!==X[D-1].midi);const H=P&&E.length&&z&&A===3?m.line[0]:null,U=e.lens==="fixed"?0:L.parent,Z=e.lens==="shift"&&L.move,J=M=>je(M.midi%12),B=E.length?z?E.map(J).join(" → "):je(U)+" major pentatonic":"",ee=z?"Play one note at a time.":"Filled notes belong to "+fe[f]+".",_=M=>"string "+(s.strings-M.s)+", fret "+M.f,te=E.reduce((M,D)=>(M.at(-1)?.s===D.s?M.at(-1).names.push(J(D)):M.push({s:D.s,names:[J(D)]}),M),[]),oe=H?(Ie(H,E.at(-1))?"Hold ":"Next ")+J(H):"";b.replaceChildren(i("strong",null,P?e.hidden?fe[f]:B||"No line here":"Count-in"),i("span",null,oe||(P&&E.length?z?"One at a time":E.map(J).filter((M,D,X)=>X.indexOf(M)===D).length+" notes":"")));const me=["C and Am","F and Dm","G and Em"][Math.floor(f/2)],Ke=f<2?"Keep C pentatonic under your hand. The filled notes belong to "+fe[f]+".":f<4?"Try Shift scales. E moves up one fret to F, and the other four notes stay the same.":"Try Shift scales. C moves down one fret to B, and the other four notes stay the same.";c.textContent=P?e.hidden?"Play by ear. Show notes to bring the map back.":E.length?z?"Play "+te.map(M=>M.names.join(" and ")+" on string "+(s.strings-M.s)).join(", then ")+". Leave beat four open.":e.lens==="fixed"?Ke:me+" share this scale. "+(Z?"From C on "+_(Z.from)+", find "+je(U)+" on "+_(Z.to)+".":ee):"Try another string group or move one fret. The window stays where you put it.":"Listen for the first chord.",a.setAttribute("aria-label",fe[f]+". "+B+". "+(z?ee:"")+" "+E.map(M=>J(M)+", "+_(M)+(M.midi%12===L.root?", root":L.tone(M)?", chord tone":"")).join(". ")+(H?". Next "+J(H)+", "+_(H):""));const be=Array.from({length:5},(M,D)=>e.lo+(d?4-D:D)),ge=[i("span"),...be.map(M=>i("small",null,String(M)))];for(let M=e.row+2;M>=e.row;M--){ge.push(i("small",null,s.strings-M+" "+je(s.open[M]%12)));for(const D of be){const X=E.find(K=>K.s===M&&K.f===D),Fe=Ie(H,{s:M,f:D}),re=X||Fe&&H,T=!X||!L.tone(X)?"scale":X.midi%12===L.root?"root":"tone",O=re&&i("b",{class:"is-"+T+(X&&re.midi%12===0?" is-home":""),dataset:{midi:re.midi,fret:D,string:s.strings-M},title:J(re)+", "+_(re)},i("span",null,J(re)));Fe&&(O.dataset.next=J(re)),ge.push(i("div",{class:s.playable(M,D)?"is-wire":"is-missing"},O||null))}}a.replaceChildren(...ge),a.setAttribute("aria-hidden",String(!!e.hidden)),Array.from(h.children).forEach((M,D)=>{const X=D===f&&P;M.classList.toggle("active",X),n||M.setAttribute("aria-pressed",String(X))}),Array.from(x.children).forEach((M,D)=>M.setAttribute("aria-pressed",String(e.lens===Se[D][0]))),r.textContent="Frets "+e.lo+"–"+(e.lo+4),u.textContent="Strings "+(s.strings-e.row)+"–"+(s.strings-e.row-2),g.disabled=e.lo<=s.capo,C.disabled=e.lo+4>=s.frets,v.disabled=e.row<=0,y.disabled=e.row+3>=s.strings,F&&(F.disabled=!N.length,F.querySelector(".iv-btn-t").textContent=z?"Hear line":"Hear notes"),j&&(j.textContent=e.hidden?"Show notes":"Hide notes",j.setAttribute("aria-label",j.textContent))}return V(),{choices:x,track:h,message:c,hear:F,windowRow:S,art:ue(h,b,a,l),update(L,m,z){const E=f!==L||P!==z||A===3!=(m===3);f=L,A=m,P=z,E&&V(),Array.from(I.children).forEach((H,U)=>H.classList.toggle("active",U===m))}}}function dt(t,e,n){let o=Y(e),p;const s=he(q(e),n),d=h=>{const a=p;if(a&&(p=null,a.label.textContent=a.before,e.audio.current()?.owner===ae.title&&e.audio.stopAll(60)),!h.length||a?.notes===h)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const b=t.querySelector('[data-k="five-hear"] .iv-btn-t'),c=b.textContent,r=p={notes:h,label:b,before:c};b.textContent="Stop",e.audio.playScore(h.map(({midi:u,s:g},C)=>({at:C,len:.92,midi:u,str:g})),{owner:ae.title,place:"library",label:ae.title,href:location.hash,tempo:ae.tempo,exact:!0,onDone:()=>{p===r&&(p=null,b.textContent=c)}})};function w(){Object.assign(s,he(q(e),s));const h=R({k:"study-band",label:"Play with band",kind:"is-primary",icon:"play",href:"#/jam?study=major-minor&"+xe(s)}),a=Xe(e,s,!1,d,()=>{h.href="#/jam?study=major-minor&"+xe(s),history.replaceState(history.state,"","#/library/practice?"+xe(s))});t.replaceChildren(i("section",{class:"iv-study is-five","aria-label":"Five frets"},i("div",{class:"is-top"},R({k:"lib-back",label:"Practice",icon:"back",kind:"is-quiet",href:"#/library/practice"}),i("span",{class:"iv-kicker"},"Three strings")),ze(ae),a.choices,a.art,a.windowRow,i("div",{class:"is-sounds"},a.hear,h),a.message,i("details",null,i("summary",null,"Three ways to play"),i("p",null,"Triad line gives you three notes of the chord, from low to high. Two notes can share a string. Play them in order and let the fourth beat breathe."),i("p",null,"One scale keeps C major pentatonic under your fingers. Shift scales changes the five notes every two bars. Each pair of chords shares a scale. The diamond moves to the new root when it’s in view."))))}w();const x=e.context.subscribe(()=>{o!==Y(e)&&(o=Y(e),d([]),w())});return()=>{x(),d([])}}function ct(t){return{routine:!0,step:"position",name:ae.title,bars:Be,key:"C",scale:"major",meter:"4/4",tempo:ae.tempo,style:"neosoul",showBand(e,n,o){const p=window.IntervalBand,s=window.interval.api;e.five||(e.five=he(q(s),t),e.response.choice={mode:"steady",guide:!1});const d=e.five;Object.assign(d,he(q(s),d));const w=R({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href:"#/library/practice?"+xe(d)}),x=Xe(s,d,!0,null,()=>{w.href="#/library/practice?"+xe(d)}),h=i("section",{class:"ivj-lesson-preview iv-study is-band is-five","data-k":"jam-preview","aria-label":"Five frets with band"},i("div",{class:"is-top"},w,i("span",{class:"iv-kicker"},"With band")),ze(ae),x.choices,x.art,x.windowRow,x.message,i("div",{class:"iv-row"},n,R({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:o})));let a,b;function c(){if(!h.isConnected||!e.listening)return;const r=p.previewing==="handoff"&&p.position();if(a!==r?.mark||b!==r?.beat){a=r?.mark,b=r?.beat;const u=r&&!r.counting?r.bar%6:0,g=r&&!r.counting&&p.soundingMarks(),C=g?.length===6&&g[u]===a&&g.every((v,y)=>v.bi===y&&!v.rest&&!v.seg)&&g.map(v=>p.romanOf(v.chord)).join(" ")===Be;x.update(u,C?r.beat:-1,C),e.response.paint?.(r,x.track)}requestAnimationFrame(c)}return e.listening&&(x.update(0,-1,!1),requestAnimationFrame(c)),h}}}function mt(t,e,n){const o=q(t.api),p=n.manualPosition||t.st.follow,s=he(o,n.five||{}),d=n.fiveMode||(n.five?.hidden?"off":s.lens);p&&Number.isInteger(t.st.posLo)&&(s.lo=Math.max(o.capo,Math.min(o.frets-4,t.st.posLo)));const w=e.tonicPc,x=["five",Y(t.api),w,d,s.row,s.lo,t.st.system,!!p].join("/");if(ne?.state===n&&ne.signature===x)return ne;const h=Oe(o,s,w),a=t.positions().reduce((c,r)=>!c||Math.abs(r.lo-s.lo)<Math.abs(c.lo-s.lo)?r:c,null);let b;if(a&&!p&&d!=="off"&&d!=="chord"){const c=[];for(let r=s.row;r<s.row+3;r++)for(let u=s.lo;u<=s.lo+4;u++)o.playable(r,u)&&c.push({id:r+":"+u,s:r,f:u,midi:o.pitch(r,u)});b={base:a,notes:c,lo:s.lo,hi:s.lo+4,span:s.lo+"–"+(s.lo+4),name:"Strings "+(o.strings-s.row)+"–"+(o.strings-s.row-2),fingers:new Map}}return ne={state:n,signature:x,mode:d,hand:b,control:{id:"preview",label:"Five frets · while playing",value:d,options:[...Se.map(([c,r])=>({value:c,label:r})),{value:"chord",label:"Next chord"},{value:"off",label:"Off"}],onChange:c=>{n.fiveMode=c,t.renderGuide(),t.renderBoard(!0)}},mark(c,r,u,g,C,v){const y=h[r],S=g[r]?.chord;if(!y?.[d]||!t.songPlaying()||!S||y.root!==S.rootPc||!y.line.every(k=>S.byPc.has(k.midi%12)))return;if(!y[d].length){c.length=0;return}const F=y[d].slice(),I=d==="line"&&u===(r+1)%6&&h[u].line[0],j=I&&g[u]?.chord.byPc.has(I.midi%12)&&I;j&&!F.some(k=>Ie(k,j))&&F.push(j);const l=c.splice(0);for(const k of F){const{s:N,f,midi:A}=k,P=A%12,G=N+":"+f,V=l.find(H=>H.id===G),L=v(e.spell(P).sp),m=y[d].includes(k),z=m&&y.tone(k),E=Ie(k,j);c.push({id:G,s:N,f,midi:A,kind:z?P===w?"tonic":"note":"ghost",home:z&&P===y.root&&P===w,shape:z&&P===y.root?"diamond":P===w?"square":void 0,label:C==="blank"?"":V?.label||L,sub:V?.sub,ring:E?"next":void 0,title:Ce({name:L,string:o.strings-N,f})+" · "+(E?g[u].chord.symbol+" next":S.symbol)})}}},ne}const gt=["lydian","major","mixolydian","dorian","minor","phrygian","locrian"],ut=["C","D♭","D","E♭","E","F","F♯","G","A♭","A","B♭","B"],se="Parallel modes",ce=t=>t.replaceAll("♯"," sharp").replaceAll("♭"," flat").replaceAll("𝄪"," double sharp").replaceAll("𝄫"," double flat");function Me(t,e,n){const o=window.IVHost,p=o.parseNote(e).sp,s=gt.slice(n,n+2).map(l=>{const k=o.scale(p,l),N=k.notes.map(f=>({pc:f.pc,semis:f.semis,degree:f.degree,name:o.spell(f.sp)}));return{id:l,name:k.scale.alt||k.scale.name,notes:N}}),[d,w]=s,x=d.notes.findIndex((l,k)=>l.pc!==w.notes[k].pc),h=x===1?2:x-1,a=Array.from({length:12},()=>[]);for(let l=0;l<t.strings;l++)for(let k=Math.max(t.capo,t.starts[l]);k<=t.frets;k++){if(!t.playable(l,k))continue;const N=t.pitch(l,k);t.voice!=="bass"&&(N<28||N>96)||a[N%12].push({s:l,string:t.strings-l,f:k,midi:N})}const b=d.notes[0].pc+(t.voice==="bass"?24:t.family==="ukulele"?48:36),c=ft(t,a[d.notes[0].pc],b);let r,u=1/0;for(const l of a[d.notes[x].pc]){if(!t.playable(l.s,l.f-1))continue;const k={...l,f:l.f-1,midi:t.pitch(l.s,l.f-1)};if(!(k.midi!==l.midi-1||k.midi%12!==w.notes[x].pc)){for(const N of a[d.notes[h].pc])if(!(Math.abs(N.midi-l.midi)>4))for(const f of a[d.notes[0].pc]){if(Math.abs(f.midi-l.midi)>12||Math.abs(f.midi-N.midi)>12)continue;const A=Math.max(f.f,l.f,N.f)-Math.min(f.f,k.f,N.f);if(f.midi===b)continue;const P=Math.max(0,A-4)*50+(N.s!==l.s?16:0)+l.f*2+Math.abs(f.midi-b-12)*3+Math.abs(f.s-l.s)+Math.abs(f.midi-l.midi)/4+(f.midi>l.midi?3:0)+A;P<u&&(r={root:f,near:N,hi:l,low:k},u=P)}}}if(!r)return{sides:s,d:x,neighbour:h,ruler:c};const{root:g,near:C,hi:v,low:y}=r,S=new Set([g.s,C.s,v.s]),F=Array.from({length:6},(l,k)=>k).filter(l=>!S.has(l)),I=F.shift(),j=new Map([...S].map(l=>[l,l<6?l:F.shift()]));for(const l of s){const k=l===d?v:y;l.phrase=[g,C,k,C,g].map((N,f)=>{const A=[0,h,x,h,0][f];return{...N,voice:j.get(N.s),index:A,name:l.notes[A].name}})}return{sides:s,d:x,neighbour:h,bed:b,bedString:I,ruler:c}}function Ye(t,e){if(t.bed==null)return[];const n=[],o=e==="a"?[0]:e==="b"?[1]:[0,1],p=e==="isolate",s=p?2:4,d=p?[[2,.36,1.45,.72]]:[[0,.1,.64,.57],[1,.86,.52,.64],[2,1.5,1.05,.74],[3,2.62,.42,.55],[4,3.15,.72,.61]];for(const[w,x]of o.entries()){const h=w*s;n.push({at:h,len:s-.07,end:h+s-.07,midi:t.bed,str:t.bedString,vel:.43,side:x,pedal:!0});for(const[a,b,c,r]of d){const u=h+b,g=t.sides[x].phrase[a],C=e==="gap"&&a===2;n.push({at:u,len:c,end:u+c,side:x,index:a,vel:r,...C?{gap:!0}:{midi:g.midi,str:g.voice,pos:{s:g.s,f:g.f}}})}}return n}function ft(t,e,n){let o,p=1/0;for(const s of e){if(!t.playable(s.s,s.f+12)||t.pitch(s.s,s.f+12)!==s.midi+12||s.midi+12>96)continue;const d=Math.abs(s.midi-n-12)*2+s.f;d<p&&(o=s,p=d)}return{contact:o,root:o?.midi??n+12,bed:n}}function Re(t){return[...t.notes,{...t.notes[0],degree:"8",semis:12}]}function Ze(t,e,n){const{contact:o,root:p,bed:s}=t.ruler,d=o&&o.s<6?o.s:0,w=[],x=n==null?4.5:1.25;p!==s&&w.push({at:0,len:x,end:x,midi:s,str:d===0?1:0,vel:.42,side:e,pedal:!0});for(const[h,a]of Re(t.sides[e]).entries()){if(n!=null&&n!==h)continue;const b=n==null?.05+h*.5:.035,c=n!=null?1.16:h===7?.92:.46,r=o&&{s:o.s,f:o.f+a.semis};w.push({at:b,len:c,end:b+c,degree:h,side:e,str:d,pos:r,midi:p+a.semis,vel:.66})}return w}const We="#/library/practice?step=modes",_e=[["green-line","Green Line","E",3,0,"Groove","i i IV IV",["Em","Em","A","A"],2],["long-shadows","Long Shadows","E",3,1,"Verse","i i iv iv",["Em","Em","Am","Am"],2],["kite-string","Kite String","D",0,0,"Float","I I II/1 I",["D","D","E/D","D"],2],["porch-light","Porch Light","D",0,1,"Verse","I IV V I",["D","G","A","D"],1],["porch-light","Porch Light","D",1,0,"Verse","I IV V I",["D","G","A","D"],2],["county-line","County Line","D",1,1,"Riff","I bVII IV I",["D","C","G","D"],1]].map(([t,e,n,o,p,s,d,w,x])=>({id:t,title:e,home:n,first:o,side:p,section:s,roman:d,chords:w,bar:x})),Pe=(t,e)=>We+"&home="+encodeURIComponent(t)+"&pair="+e,qe=(t,e)=>Pe(t.home,t.first)+"&song="+t.id+"&bar="+(e+1),ht=["root","second","third","fourth","fifth","sixth","seventh"],et={1:"root","♭2":"minor second",2:"major second","♭3":"minor third",3:"major third",4:"perfect fourth","♯4":"augmented fourth","♭5":"diminished fifth",5:"perfect fifth","♭6":"minor sixth",6:"major sixth","♭7":"minor seventh",7:"major seventh",8:"octave"};function xt(t,e,n){let o=/^[0-5]$/.test(n.pair)?Number(n.pair):3;const p=[...ut];/^[A-G][♭♯]$/.test(n.home)&&!p.includes(n.home)&&p.push(n.home);let s=p.includes(n.home)?n.home:"E";const d=n.from==="modes",w=_e.find(m=>m.id===n.song&&m.first===o&&m.home===s);if(w)return vt(t,e,w,+n.bar-1);let x=Y(e),h,a;const b=i("section",{class:"iv-study is-parallel","aria-label":se});t.replaceChildren(b);const c=i("span",{class:"pm-status","aria-live":"polite"}),r=i("select",{"data-k":"mode-home","aria-label":"Home note",onchange:()=>G(r.value,o)},p.map(m=>i("option",{value:m,selected:m===s},m))),u=i("input",{type:"range",min:0,max:5,step:1,value:o,"data-k":"mode-range","aria-label":"Parallel modes from brighter to darker",oninput:()=>G(s,+u.value)}),g=(m,z)=>i("button",{type:"button","data-k":"mode-"+m.toLowerCase(),onclick:()=>G(s,o+z)},z<0?"‹ "+m:m+" ›"),C=g("Brighter",-1),v=g("Darker",1),y=i("div",{class:"pm-stage"}),S=ue(y),F=i("div",{class:"pm-details"}),I=i("div",{class:"pm-keys"}),j=[["both","Hear change"],["isolate","Isolate"],["gap","Play along"]],l=_e.find(m=>m.id===n.cue&&m.first===o&&m.home===s&&[+n.bar-1,+n.bar-5].includes(m.bar)),k=e.libraryOrigin?.()?.href,N=R({k:"pr-back",label:l?"Back to bar "+n.bar:d?"Modes":"Practice",icon:"back",kind:"is-quiet",href:l?qe(l,+n.bar-1):d?"#/fretboard/modes":k?.startsWith("#/library/practice")?k:"#/library/practice"});b.append(i("div",{class:"is-top"},N,c),i("div",{class:"pm-heading"},i("h1",{class:"iv-h"},se),r),i("div",{class:"pm-range"},C,u,v),S,I,F);function f(){for(const m of b.querySelectorAll("[data-heard]"))m.removeAttribute("data-heard");for(const m of b.querySelectorAll("[data-rest]")){m.textContent=m.dataset.rest;const z=m.closest("[data-listen]");z&&z.setAttribute("aria-label",z.dataset.listen)}c.textContent=""}function A(){const m=h;h=null,m&&e.audio.current()?.owner===se&&e.audio.stopAll(50),f()}function P(m,z,E,H){const U=H==null&&h?.kind===m;if(A(),U)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const Z=E==null?Ye(a,m):Ze(a,E,H);if(!Z.length)return;const J=h={kind:m};z&&(z.querySelector("[data-rest]").textContent="Stop",z.dataset.listen&&z.setAttribute("aria-label","Stop")),e.audio.playScore(Z,{tempo:78,owner:se,place:"library",label:E==null?a.sides.map(B=>B.name).join(" · "):s+" "+a.sides[E].name,href:location.hash,exact:!0,onStep:B=>{if(J!==h)return;const ee=a.sides[B.side];for(const te of y.querySelectorAll("[data-heard]"))te.removeAttribute("data-heard");const _=y.querySelector('[data-side="'+B.side+'"]');if(_.dataset.heard="",B.pedal&&(c.textContent=s+" "+ee.name),B.gap&&(c.textContent="Play "+ce(ee.phrase[2].name)),B.degree!=null){const te=_.querySelector('[data-degree="'+B.degree+'"]');te.dataset.heard="";const oe=Re(ee)[B.degree];H!=null?c.textContent=oe.name+" · "+et[oe.degree]:B.degree===0&&!c.textContent&&(c.textContent=s+" "+ee.name)}if(B.index!=null){const te=ee.phrase[B.index],oe=_.querySelector('[data-degree="'+te.index+'"]');B.gap||(oe.dataset.heard="");const me=y.querySelector('[data-midi="'+te.midi+'"]');me&&(me.dataset.heard=B.gap?"gap":"note")}},onDone:()=>{J===h&&(h=null,f())}})}function G(m,z){z<0||z>5||(A(),s=m,o=z,history.replaceState(history.state,"",Pe(s,o)+(d?"&from=modes":"")),V())}function V(){const m=q(e);a=Me(m,s,o);const{sides:z,d:E,neighbour:H}=a,[U,Z]=z,J=U.notes[E],B=Z.notes[E],ee=!!U.phrase;u.value=String(o),u.setAttribute("aria-valuetext",U.name+" and "+Z.name),C.disabled=o===0,v.disabled=o===5;const{contact:_}=a.ruler,te=!!_&&e.context.get().hand==="left",oe=Array.from({length:13},(T,O)=>i("span",null,String((_?.f??0)+O))),me=i("div",{class:"pm-axis","aria-hidden":"true"},te?oe.reverse():oe),Ke=i("div",{class:"pm-caption"},i("strong",null,_?"String "+_.string:"Intervals"),i("span",null,_?"Frets "+_.f+"–"+(_.f+12):"Semitones from "+s)),be=(T,O,K)=>{const W=K?"Hear scale":"Hear phrase",ie=W+" in "+ce(s)+" "+T.name,de=O?"b":"a";return i("button",{class:"pm-solo",type:"button",dataset:{listen:ie},"data-k":"mode-"+(K?"scale-":"")+de,"aria-label":ie,onclick:$=>P(K?"scale-"+de:de,$.currentTarget,K?O:null)},i("span",{dataset:{rest:W}},W))},ge=(T,O)=>{const K=Re(T),W=Array.from({length:13},($,Q)=>i("span",{"aria-hidden":"true",class:Q===z[1-O].notes[E].semis?"pm-ghost":""})),ie=[];for(const[$,Q]of K.entries()){const Ne=_?"string "+_.string+", "+le(_.f+Q.semis):Q.semis+" semitones",ve=et[Q.degree],pe=ce(Q.name)+", "+ve+", "+Ne,we=i("button",{type:"button",tabindex:$?-1:0,dataset:{degree:$},"aria-label":pe,title:Q.name+" · "+ve+" · "+Ne,onclick:()=>P("note-"+O+"-"+$,null,O,$),onkeydown:ye=>{const tt=te?-1:1,it={ArrowLeft:$-tt,ArrowRight:$+tt,Home:0,End:7}[ye.key];it!=null&&(ye.preventDefault(),ie[it]?.focus())},onfocus:()=>ie.forEach(ye=>ye.tabIndex=ye===we?0:-1)},i("span",null,Q.degree),i("b",{class:$===E?"pm-colour":$===0||$===7?"pm-home":""},Q.name));ie.push(we),W[Q.semis]=i("span",{class:$===E?"pm-moved":""},we)}const de=K.slice(1).map(($,Q)=>$.semis-K[Q].semis===1?"half":"whole");return i("div",{class:"pm-side",dataset:{side:O},role:"group","aria-label":ce(s)+" "+T.name,"aria-description":"Steps from home are "+de.join(", ")},i("div",{class:"pm-title"},i("strong",null,s+" "+T.name),be(T,O,!0)),i("div",{class:"pm-scale"},te?W.reverse():W))},M=i("div",{class:"pm-move","aria-live":"polite"},i("b",{"aria-label":ce(J.name)+" to "+ce(B.name)},J.name+" → "+B.name),i("span",null,"Lower the "+ht[E]+" one fret")),D=i("div",{class:"pm-strip",role:"group","aria-label":"Short phrase"});if(ee){const T=U.phrase[2],O=Z.phrase[2],K=U.phrase[1],W=K.s===T.s?[K,T,O]:[T,O],ie=Math.min(...W.map(Q=>Q.f)),de=Math.max(...W.map(Q=>Q.f)),$=Array.from({length:de-ie+1},(Q,Ne)=>{const ve=ie+Ne,pe=W.find(we=>we.f===ve);return i("span",null,i("b",{dataset:pe?{midi:pe.midi}:null,class:pe&&pe!==K?"pm-colour":""},pe?i("span",null,pe.name):null),i("small",null,le(ve)))});e.context.get().hand==="left"&&$.reverse(),D.append(i("small",null,"String "+T.string),...$)}else D.append(i("small",null,"No matching phrase in this range. Try another home note or tuning."));y.replaceChildren(Ke,ge(U,0),ge(Z,1),me,M,D),I.replaceChildren(...j.map(([T,O],K)=>{const W=R({k:"mode-"+T,label:O,kind:K?"":"is-primary",disabled:!ee,onClick:ie=>P(T,ie.currentTarget)});return W.querySelector(".iv-btn-t").dataset.rest=O,W}));const X=_e.filter(T=>T.first===o&&T.home===s),Fe=X.length?X.map(T=>R({k:"mode-song-"+T.id,label:T.title,href:qe(T,T.bar),kind:"is-quiet"})):[R({k:"mode-try-e",label:"E Dorian and Aeolian",href:Pe("E",3),kind:"is-quiet"})],re=U.notes[H].name;F.replaceChildren(i("p",{class:"is-tip"},"Keep "+s+" ringing. From "+re+", reach for "+J.name+" in "+U.name+" and "+B.name+" in "+Z.name+"."),i("p",null,"Isolate plays just the change over "+s+". Play along leaves a space for you to fill."),i("div",{class:"pm-transfer"},i("span",null,X.length?"In a song":"Try in a song"),Fe),i("details",null,i("summary",null,"Why these notes"),i("p",null,"Parallel modes share a home note. Move one step towards the darker end and just one of the seven notes drops by a semitone. Six stay the same."),i("p",null,"Each space on the ruler is one semitone. Neighbours are a half step apart. With an empty space between them, they’re a whole step apart."),ee&&z.map((T,O)=>i("div",{class:"pm-phrase"},i("span",null,i("strong",null,T.name),i("br"),T.phrase.map(K=>K.name).join(" · ")),be(T,O,!1))),i("p",null,"The backing plays only "+s+", so even the lowered fifth in Locrian has room to ring.")))}V();const L=e.context.subscribe(()=>{x!==Y(e)&&(x=Y(e),A(),V())});return()=>{L(),A()}}function bt(t,e,n){const o=t.resolveTrack("v2:"+e.id),p=o?.kind==="v2"&&o.track;if(!p||p.id!=="v2:"+e.id||p.title!==e.title||p.key?.tonic!==e.home||p.key.mode!==n.id||p.metre!=="4/4")return null;const s=p.sections.findIndex(d=>d.name===e.section&&d.bars===8&&d.roman?.trim().split(/\s+/).join(" ")===e.roman+" "+e.roman);return s<0?null:{track:p,sectionIndex:s}}function vt(t,e,n,o){const p=window.IntervalBand,s=q(e),d=Me(s,n.home,n.first),w=d.sides[n.side],x=w.notes[d.d].name,h=w.phrase?.[2];o!==n.bar+4&&(o=n.bar);const a=Pe(n.home,n.first),b=Array.from({length:8},(f,A)=>i("span",{class:A%4===n.bar?"pm-mark":"",dataset:{bar:A+1}},i("small",null,A+1),i("strong",null,n.chords[A%4]),i("b",null,A%4===n.bar?x:""))),c=i("span",{class:"pm-status",role:"status"},""),r=R({k:"passage-play",label:"Play section",kind:"is-primary",onClick:l}),u=r.querySelector(".iv-btn-t"),g=i("div",{class:"pm-links"},[n.bar,n.bar+4].map(f=>R({k:"passage-cue-"+(f+1),label:"Bar "+(f+1)+" · "+x,kind:"is-quiet",href:a+"&cue="+n.id+"&bar="+(f+1)}))),C=x+" is the "+(n.id==="kite-string"?"third of E":n.id==="county-line"?"root of C":n.id==="porch-light"?n.bar===1?"root of G":"third of A":n.id==="green-line"?"third of A":"minor third of Am")+".",v=i("section",{class:"iv-study is-parallel pm-passage","aria-label":n.title},i("div",{class:"is-top"},R({k:"pr-back",label:se,icon:"back",kind:"is-quiet",href:a}),c),i("div",{class:"pm-heading"},i("h1",{class:"iv-h"},n.title),i("small",null,n.home+" "+w.name)),ue(i("div",{class:"pm-section"},n.section+" · 8 bars"),i("div",{class:"pm-bars"},b)),i("div",{class:"pm-keys"},r),i("p",{class:"is-tip"},C+" Listen for "+x+" in bars "+(n.bar+1)+" and "+(n.bar+5)+"."),i("p",{class:"pm-position"},h?"String "+h.string+" · "+le(h.f):""),i("h2",null,"Compare the change"),g);t.replaceChildren(v);let y,S;function F(f){b.forEach((A,P)=>{A.classList.toggle("is-playing",P===f),A.classList.toggle("is-selected",f<0&&P===o)})}F(-1);function I(f){y===f&&(y=null,cancelAnimationFrame(S),(f.starting||p.previewing===f.id)&&p.stop(),F(-1),c.textContent="",u.textContent="Play section")}function j(){if(!y)return;const f=y;e.audio.current()?.owner===se&&e.audio.stopAll(),I(f)}async function l(){if(y)return j();if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});if(!p||p.playing||p.isLoading()||e.audio.isPlaying()){c.textContent=p?"Stop playback first":"Band unavailable";return}const f=y={id:"v2:"+n.id};c.textContent="Loading",u.textContent="Cancel";try{let L=function(){if(y!==f)return;if(p.previewing!==f.id||e.audio.current()?.owner!==se)return j();const m=p.position();m&&!m.counting&&m.mark&&(G!==m.mark||V!==m.beat)&&m.mark===p.soundingMarks()[m.bar]&&(G!==m.mark&&(F(m.bar),c.textContent="Bar "+(m.bar+1)+" · "+n.chords[m.bar%4]),G=m.mark,V=m.beat,e.audio.update({beat:V})),S=requestAnimationFrame(L)};if(p.unlock(!1),await p.ensureTracksV2(),y!==f)return;const A=bt(p,n,w);if(!A||p.playing||p.isLoading()||e.audio.isPlaying()||!e.context.prefs().sound)throw Error();f.starting=!0,e.audio.adopt({owner:se,label:n.title,place:"library",beats:4,beat:-1,href:location.hash,tempo:A.track.tempo},()=>I(f));const P=await p.previewTrack(A.track,{sectionIndex:A.sectionIndex});if(y!==f)return;if(f.starting=!1,!P)throw Error();u.textContent="Stop";let G,V;L()}catch{if(y!==f)return;j(),c.textContent="Section unavailable"}}let k=Y(e);const N=e.context.subscribe(()=>{if(Y(e)!==k){k=Y(e),j();const f=Me(q(e),n.home,n.first).sides[n.side].phrase?.[2],A=v.querySelector(".pm-position");A.textContent=f?"String "+f.string+" · "+le(f.f):""}});return()=>{N(),j()}}return{mount:ot,preview:at,view:pt,triadPath:Qe,fivePlan:Oe,parallelPair:Me,parallelScore:Ye,rulerScore:Ze}};{const i=document.createElement("style");i.textContent=`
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
`,document.head.append(i)}
