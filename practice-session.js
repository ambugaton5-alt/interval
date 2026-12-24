"use strict";window.IVStudy=function({l:n,W:O,Be:kt,ivTools:Ne,ivPinButton:Ue,pt:Je,ivLate:Ct}){const Te=[["compare","Compare",2,"Play F, then Fm. Keep F and C ringing as A falls to A♭."],["repeat","Repeat",3,"Join on F. Lower A one fret for Fm, then land on G as C returns."],["improvise","Improvise",3,"Leave a little space before G and try a different rhythm each time."],["transfer","Transfer",2,"Start on A over Am. Try both endings of Clear Morning and listen for the pull back to C."]],Ee="Major to minor";function Be(t){const[e,i,o,a]=Te.find(([l])=>l===t.step)||Te[0],s=e==="transfer",c=s&&t.ending==="major",v=s?92:76,w=s?"Clear Morning":Ee,m=s?["C","G","Am",c?"F":"Fm"]:["C","Am","F","Fm"],r=s?"I V vi "+(c?"IV":"iv"):"I vi IV iv",h="step="+e+(c?"&ending=major":"");return{step:e,label:i,minutes:o,tip:a,transfer:s,original:c,tempo:v,title:w,names:m,bars:r,href:"#/practice/major-minor?"+h,band:"#/practice/major-minor?"+h+"&band=1",jam:"#/jam?study=major-minor&"+h}}function Qe(t,e){return e.step!=="improvise"?e.tip:(window.IntervalInstruments.current(t.context.get()).family==="guitar"?"Take the guitar part. ":"Play the line. ")+e.tip}const K=t=>{const{instrument:e,tuning:i,capo:o,hand:a}=t.context.get();return[e,i,o,a].join("/")},W=t=>window.IntervalInstruments.current(t.context.get()),Ve=t=>t?.dataset.midis?.split(",").map(Number)||[];function De(t,[e,i],o,a=0,s){const c=[];if(t.midi.forEach((m,r)=>{const h=Math.max(t.capo,t.starts[r]);for(let l=h;l+2<=t.frets;l++){if(s&&(l<s.lo||l+2>s.hi)||!t.playable(r,l)||!t.playable(r,l+1)||!t.playable(r,l+2))continue;const p=t.pitch(r,l);if(p%12!==(a+7)%12)continue;const d=p+2,u=o?d:p+1;c.push({s:r,g:p,fret:l-h,pitches:Number(e.includes(d))+Number(i.includes(u)),stops:+(e[r]===d)+ +(i[r]===u)})}}),c.sort((m,r)=>r.pitches-m.pitches||r.stops-m.stops||m.fret-r.fret),!c.length)return[];const{s:v,g:w}=c[0];return[w+2,o?w+2:w+1,w].map(m=>({s:v,string:t.strings-v,f:m-t.midi[v],midi:m}))}const Xe=(t,e)=>t.map((i,o)=>({...i,name:["A",e?"A":"A♭","G"][o]})),de=t=>t?"Fret "+t:"Open",Ce=t=>t.name.replace("♭"," flat")+", string "+t.string+", fret "+t.f,je=(t,e)=>t[[2,-1,0,1][e]];function rt(t,e,i){return De(W(t),e.map(o=>Ve(Ne.grip(o,0,!0))),i)}const Ge=(t,e,i,o)=>n("a",{"data-k":t,href:i,"aria-current":o?"step":null},e),Se=t=>n("div",{class:"is-heading"},n("div",null,n("h1",{class:"iv-h"},t.title),n("span",null,"C major · "+t.tempo+" bpm · 4/4")));function Oe(t,e,i,o){const a=Ne.grip(e,0,!0),s=n(o?"button":"div",{class:"is-chord",type:o?"button":null,"data-chord":e,onclick:o,"aria-label":o?"Hear "+e:null},n("div",null,n("small",null,i),n("strong",null,e)));if(a){const c=n("figure",{class:"fw-chart","data-interactive":"0","aria-hidden":"true"},a.querySelector("svg"));a.dataset.midis&&(c.dataset.midis=a.dataset.midis),s.append(c),a.dataset.midis&&(s.dataset.midis=a.dataset.midis),o&&s.setAttribute("aria-label",a.getAttribute("aria-label")),t.context.get().capo&&s.append(n("small",null,a.dataset.shape+" shape"))}return s}function xe(...t){return n("div",{class:"is-paper"},t)}function Ye(t,e,i){if(i.band==="1")return mt(t,e,i,i.step==="position");if(i.step==="modes")return vt(t,e,i);if(i.step==="position")return dt(t,e,i);const o=Be(i),a=()=>{e.audio.current()?.owner===Ee&&e.audio.stopAll(60)};let s=K(e);function c(){const m=(o.transfer?["Am",o.names[3]]:["F","Fm"]).map((g,k)=>Oe(e,g,k?"To":"From",()=>C("grip",k))),r=Xe(De(W(e),m.map(Ve),o.original),o.original),h=r.map((g,k)=>n("button",{type:"button","data-k":"note-"+k,onclick:()=>C("note",k),"aria-label":"Hear "+Ce(g)},n("b",null,g.name),n("small",null,de(g.f)))),l=O({k:"study-hear",label:"Hear change",onClick:()=>C("change")}),p=O({k:"study-line",label:"Hear line",kind:"is-quiet",onClick:()=>C("line")}),d=()=>{for(const g of[...m,...h])g.classList.remove("sounding","is-sounding"),g.querySelector(".fw-chart")?.classList.remove("is-sounding")};let u=null;function C(g,k){const S=u===g&&(g==="line"||g==="change");if(a(),S)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const f=[],I=(j,x)=>{const A=m[j].dataset.midis?.split(",")||[],T=A.filter(Boolean).map(Number);return T.length?(f.push({at:x,len:1.85,midis:T,strings:A.flatMap((ee,J)=>ee?[J]:[]),roll:.018,grip:j}),!0):!1},F=(j,x)=>f.push({at:x,len:.94,midi:r[j].midi,str:r[j].s,voice:j});if(g==="change"&&(!I(0,0)||!I(1,2))||g==="grip"&&!I(k,0))return e.receipt({text:"No matching grip in this tuning",detail:r.length?"Use Hear line to listen to the notes.":"Try Play with band."});g==="line"&&r.forEach((j,x)=>F(x,x)),g==="note"&&F(k,0),u=g;const E=(g==="line"?p:l).querySelector(".iv-btn-t"),P=E.textContent;(g==="line"||g==="change")&&(E.textContent="Stop"),e.audio.playScore(f,{owner:Ee,place:"practice",label:o.title,href:location.hash,tempo:o.tempo,exact:!0,onStep:(j,x)=>{if(d(),j.grip!=null){const A=m[j.grip];A.classList.add("sounding","is-sounding");const T=A.querySelector(".fw-chart");T&&(T.classList.add("is-sounding"),window.IntervalLight?.strumChart(T,!1,j.vel??.8,x,j.roll*1e3))}h[j.voice??j.grip]?.classList.add("sounding")},onDone:()=>{d(),u=null,E.textContent=P}})}const y=e.libraryOrigin?.(),b=y&&!y.href.startsWith("#/library/practice")&&!y.href.startsWith("#/practice")?y:{label:"Practice",href:"#/practice"},z=n("details",null,n("summary",null,"Minor iv"),n("p",null,"Play F and sing A. Keep singing as you change to Fm and let your voice slip down to A♭. That one note is the third of the chord, and it tells your ear whether the chord is major or minor."),n("p",null,"In C major, F is the fourth chord. Fm comes from C minor, so musicians call it a borrowed chord. Let A♭ fall one more fret to G and you’re already playing a note of C.")),M=n("nav",{"aria-label":"Practice steps"},Te.map(([g,k,S])=>Ge("study-"+g,[n("strong",null,k),n("small",null,S+" min")],"#/practice/major-minor?step="+g,o.step===g))),V=xe(n("div",{class:"is-pair"},m),r.length?n("div",{class:"is-voice"},n("small",null,"String "+r[0].string),h):n("p",null,"No single-string line in this tuning and range."),n("div",{class:"is-sounds"},l,r.length?p:null)),N=n("div",{class:"is-notes"},o.transfer&&n("nav",{class:"is-endings","aria-label":"Ending"},Ge("ending-major","Original · F","#/practice/major-minor?step=transfer&ending=major",o.original),Ge("ending-minor","Variation · Fm","#/practice/major-minor?step=transfer",!o.original)),n("p",{class:"is-tip"},Qe(e,o)),n("div",{class:"is-play"},O({k:"study-band",label:"Play with band",href:o.band,kind:"is-primary",icon:"play"}),n("span",null,o.names.join(" · "))),z);t.replaceChildren(n("section",{class:"iv-study","aria-label":"Practice"},n("div",{class:"is-top"},O({k:"pr-back",label:b.label,kind:"is-small is-quiet",icon:"back",href:b.href}),n("span",{class:"iv-kicker"},"Practice · 10 min"),Ue()),Se(o),M,n("div",{class:"is-work"},V,N)))}c();const v=e.context.subscribe(()=>{s!==K(e)&&(s=K(e),a(),c())});return()=>{v(),a()}}function at(t,e){const i=n("div",{class:"is-string",role:"img"}),o=n("button",{type:"button",class:"is-next","data-k":"study-next",onclick:()=>{e.response.nextNote=!a(),w()}},"Next note"),a=()=>e.response.nextNote!==!1;let s,c,v;function w(){o.setAttribute("aria-pressed",String(a())),i.hidden=!a()||!s?.length}function m(r,h,l,p){const d=K(t)+r[3];if(v!==d){v=d;const y=r[3]==="F";if(s=Xe(rt(t,r.slice(2),y),y),o.disabled=!s.length,w(),!s.length){i.replaceChildren();return}const b=s[2];c=[0,1,2].map(z=>{const M=b.f+z,V=s.find(N=>N.f===M);return n("span",{dataset:{fret:M,string:b.string,midi:b.midi+z}},n("b",null,V?.name),n("small",null,de(M)))}),i.replaceChildren(n("small",null,"String "+b.string),...t.context.get().hand==="left"?c.slice().reverse():c),i.setAttribute("aria-label",s.map((z,M)=>r[(M+2)%4]+", "+Ce(z)).join(". "))}if(!s.length)return;const u=p&&je(s,h),C=p&&l&&je(s,(h+1)%4);for(const y of c){const b=+y.dataset.fret,z=C&&u&&C.f===u.f&&b===C.f;u&&b===u.f?y.dataset.current=u.name:delete y.dataset.current,C&&b===C.f?y.dataset.next=C.name:delete y.dataset.next,y.lastChild.textContent=z?"Hold":de(b)}}return{strip:i,toggle:o,update:m}}function Ze(t){if(t.step==="position")return ct(t);const e=Be(t);return{routine:!0,step:e.step,name:e.transfer&&!e.original?"Clear Morning · Minor ending":e.title,bars:e.bars,key:"C",scale:"major",meter:"4/4",tempo:e.tempo,style:e.transfer?"pop":"neosoul",showBand(i,o,a){const s=window.IntervalBand,c=window.interval.api,v=c.libraryOrigin?.(),w=v?.href.split("?")[0]==="#/library/practice"||v?.href.split("?")[0]==="#/practice/major-minor"?v.href:e.href,m=n("div",{class:"is-track","aria-label":"Chords"},i.names.map(S=>n("span",null,S))),r=n("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(S=>n("span",null,S))),h=n("div",{class:"is-pair"}),l=at(c,i),p=n("section",{class:"ivj-lesson-preview iv-study is-band","data-k":"jam-preview","aria-label":"Practice with band"},n("div",{class:"is-top"},O({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href:w}),n("span",{class:"iv-kicker"},e.label)),Se(e),xe(m,h,l.strip,n("div",{class:"is-foot"},r,l.toggle)),n("p",{class:"is-tip"},Qe(c,e)),o||a?n("div",{class:"iv-row"},o,a?O({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:a}):null):null);let d=-1,u=-2,C,y,b,z=!1,M,V;function N(){const S=i.listening&&s.previewing==="handoff"&&s.position(),f=!!(S&&!S.counting),I=f?S.bar%e.names.length:0,F=f?S.beat:-1,D=S?.mark?.response,E=d!==I||C!==S?.mark||z!==f;if(E){d=I,C=S?.mark,z=f;const P=D?.turn;y=i.names.slice();const j=S?.mark&&s.soundingMarks();if(b=j?.length===4&&j[I]===C&&j.every((x,A)=>x.bi===A&&!x.rest&&!x.seg)&&/^(I vi IV iv|I V vi (IV|iv))$/.test(j.map(x=>s.romanOf(x.chord)).join(" ")),b&&(y[3]=j[3].chord.q==="min"?"Fm":"F"),m.lastElementChild.textContent=y[3],M=Oe(c,y[I],P?"Now · "+P:"Now"),V=Oe(c,y[(I+1)%y.length],P?"Next · "+(D.next||P):"Next"),f){M.classList.add("is-now","is-sounding"),V.classList.add("is-upcoming");const x=M.querySelector(".fw-chart");x&&(x.classList.add("is-sounding"),window.IntervalLight?.strumChart(x,!1,.82,Math.max(.4,60/e.tempo*4*.92),16))}h.replaceChildren(M,V),Array.from(m.children).forEach((x,A)=>x.classList.toggle("active",A===I))}if(E||u!==F){u=F,l.update(y,I,F===S?.beats-1&&F>0,b),i.response?.paint?.(S,m);const P=!!(f&&F===S?.beats-1&&S.beats>1);h.toggleAttribute("data-entry",!!D?.next&&F===S.beats-1),V?.classList.toggle("is-prep",P),Array.from(r.children).forEach((j,x)=>j.classList.toggle("active",x===F))}}N();let g=!1;function k(){if(!p.isConnected||!i.listening){g=!1,N();return}N(),requestAnimationFrame(k)}return p.startLoop=()=>{!g&&i.listening&&(g=!0,requestAnimationFrame(k))},i.listening&&p.startLoop(),p}}}let ne;function pt(t){if(t.pending||!t.response?.study||!t.songMode()||t.writing()||t.wmode==="studio"||t.song().sections.length!==1||t.vamp())return;const e=t.performedForm().full,i=t.key(),o=t.responseState();if(e?.join(" ")===He&&t.durs().every(p=>p===1)&&t.song().key.mode==="major")return gt(t,i,o);if(!e||!/^I (vi IV|V vi) (IV|iv)$/.test(e.join(" "))||t.durs().some(p=>p!==1)||t.song().key.mode!=="major")return;const a=o.cueMode??(t.st.preview?"note":"off"),s=i.tonicPc,c=o.manualPosition||t.st.follow,v=[K(t.api),s,e.join(" "),a,t.st.system,c&&t.st.posLo].join("/");if(ne?.state===o&&ne.signature===v)return ne;const w=e[3]==="IV",m=t.positions(),r=c&&m.find(p=>p.lo===t.st.posLo),h=s===0?t.chords().slice(2).map(p=>Ve(Ne.grip(p.symbol,0,!0))):[[],[]],l=De(W(t.api),h,w,s,r);return ne={state:o,signature:v,mode:a,hand:a==="note"&&!c&&l.length&&m.find(p=>p.lo<=l[2].f&&p.hi>=l[0].f),control:{id:"preview",label:"Preview",value:a,options:[{value:"note",label:"Next note"},{value:"chord",label:"Next chord"},{value:"off",label:"Off"}],onChange:p=>{o.cueMode=p,t.renderGuide(),t.renderBoard(!0)}},mark(p,d,u,C,y,b){if(a!=="note"||!t.songPlaying()||!l.length)return;const z=je(l,d);function M(V,N,g){if(!N)return;const k=C[V].chord,{s:S,f,midi:I}=N,F=I%12;if(!k.byPc.has(F))return;const D=b(i.spell(F).sp);let E=p.find(j=>j.s===S&&j.f===f);E||(E={id:S+":"+f,s:S,f,kind:g?"ghost":"note"},p.push(E)),E.midi=I,!E.label&&y!=="blank"&&(E.label=D),g&&(E.ring="next");const P=g&&z?.midi===I;E.title=(P?"Hold ":"")+Ce({...N,name:D})+" · "+k.symbol+(g?" next":"")}M(d,z,!1),u===(d+1)%4&&M(u,je(l,u),!0)}},ne}function We(t,e,i,o,a){if(!o.length)return[];const s=Array.from({length:12},()=>[]);if(Number.isInteger(e)&&e>=0&&e<=t.frets&&Number.isInteger(i)&&i>=0&&i+2<t.strings)for(let p=i;p<i+3;p++)for(let d=e;d<=e+4;d++){if(!t.playable(p,d))continue;const u=t.pitch(p,d);s[u%12].push({s:p,f:d,midi:u})}const c=(p,d)=>p.s===d.s&&p.f===d.f,v=p=>{const d=p.filter(u=>u.f>Math.max(t.capo||0,t.starts[u.s])).map(u=>u.f);return d.length?Math.max(...d)-Math.min(...d):0},w=o.map((p,d)=>{const u=[],C=[],y=p?.root;if(Number.isInteger(y)&&y>=0&&y<12)for(const z of s[y])for(const M of s[(y+(p.minor?3:4))%12])for(const V of s[(y+7)%12]){const N=[z,M,V].sort((g,k)=>g.midi-k.midi);z.s!==M.s&&M.s!==V.s&&V.s!==z.s&&C.push(N),N[2].midi-N[0].midi<12&&N.slice(1).every((g,k)=>Math.abs(g.s-N[k].s)<=1)&&u.push(N)}C.sort((z,M)=>v(z)-v(M));const b=!d&&a&&u.filter(z=>z.some(M=>c(M,a)));return{grips:C,options:b?.length?b:u.length?u:[[]]}}),m=(p,d)=>{if(!d)return!0;for(let u=0;u<p.length;u++)if(p[u]!==d[u])return p[u]<d[u];return!1};function r(p,d){const u=p.score.slice();return u[3]+=v(d),p.line.length&&d.forEach((C,y)=>{p.line.some(b=>c(b,C))||u[0]++,u[1]+=Math.abs(C.midi-p.line[y].midi),u[2]+=Math.abs(C.s-p.line[y].s)}),{score:u,line:d,prev:p}}let h;for(const p of w[0].options){let d=[{line:p,score:[0,0,0,0]}];for(let u=1;u<w.length;u++)d=w[u].options.map(C=>{let y;for(const b of d){const z=r(b,C);m(z.score,y?.score)&&(y=z)}return y});for(const u of d){const C=r(u,p);m(C.score,h?.score)&&(h=C)}}let l=h.prev;for(let p=w.length-1;p>=0;p--,l=l.prev)w[p]={line:l.line,grips:w[p].grips};return w}const He="I vi IV ii V iii",be=["C","Am","F","Dm","G","Em"],se={title:"Five frets",tempo:76},Ae=[["fixed","One scale"],["line","Triad line"],["shift","Shift scales"]],ze=t=>window.IntervalPitch.pcName(t),Ie=(t,e)=>t&&e&&t.s===e.s&&t.f===e.f;function ce(t,e){const i=(o,a,s,c)=>Math.max(s,Math.min(c,Number.isInteger(+o)?+o:a));return{lo:i(e.lo,5,t.capo,t.frets-4),row:i(e.row,t.strings-4,0,t.strings-3),lens:Ae.some(([o])=>o===e.lens)?e.lens:"fixed",bar:i(e.bar,0,0,5)}}const ve=t=>new URLSearchParams({step:"position",lo:t.lo,row:t.row,lens:t.lens,bar:t.bar}).toString();function lt(t,e){if(!e||typeof e.minor!="boolean")return;const i=(e.root+(e.minor?3:0))%12;if([0,5,7].includes((i-t+12)%12))return i}function Re(t,e,i=0,o){const{lo:a,row:s}=e;o||=[0,9,5,2,7,4].map((r,h)=>({root:(i+r)%12,minor:!!(h%2)}));const c=We(t,a,s,o),v=[];for(let r=s;r<s+3;r++)for(let h=a;h<=a+4;h++)t.playable(r,h)&&v.push({s:r,f:h,midi:t.pitch(r,h)});const w=r=>v.filter(h=>[0,2,4,7,9].includes((h.midi-r)%12)),m=w(i);return o.map((r,h)=>{const l=lt(i,r),p=y=>[0,r.minor?3:4,7].includes((y.midi-r.root)%12),d=l==null?v.filter(p):l===i?m:w(l),u=l===(i+5)%12?5:-5;let C;if(l!=null&&l!==i)for(const y of m){if(y.midi%12!==i)continue;const b=d.find(z=>z.s===y.s+Math.sign(u)&&z.midi===y.midi+u);if(b&&Math.abs(b.f-y.f)<=1){C={from:y,to:b};break}}return{...c[h],fixed:m,shift:d,move:C,tone:p,root:r.root,parent:l}})}function qe(t,e,i,o,a){const s=W(t),c=t.context.get().hand==="left",v=(P,j,x,A)=>n("button",{type:"button","data-k":"five-"+P,"aria-label":j,onclick:A},x),w=n("div",{class:"is-lenses",role:"group","aria-label":"Note choices"},Ae.map(([P,j])=>v(P,j,j,()=>D({lens:P})))),m=n("div",{class:"is-track","aria-label":"Chords"},be.map((P,j)=>i?n("span",null,P):v("bar-"+j,"Bar "+(j+1)+", "+P,P,()=>D({bar:j})))),r=n("div",{class:"is-five-grid",role:"img"}),h=n("div",{class:"is-five-line"}),l=n("p",{class:"is-tip"}),p=n("span"),d=n("span"),u=v("lower","One fret lower","−",()=>D({lo:e.lo-1})),C=v("higher","One fret higher","+",()=>D({lo:e.lo+1})),y=v("down","Toward higher string numbers","↓",()=>D({row:e.row-1})),b=v("up","Toward lower string numbers","↑",()=>D({row:e.row+1})),z=n("div",{class:"is-five-window"},n("div",null,u,p,C),n("div",null,y,d,b)),M=!i&&O({k:"five-hear",label:"Hear line",onClick:()=>o(S)}),V=i&&n("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(P=>n("span",null,P))),N=i&&v("hide","Hide notes","Hide notes",()=>D({hidden:!e.hidden})),g=i?n("div",{class:"is-foot"},V,N):null;let k,S,f=i?0:e.bar,I=-1,F=!0;function D(P){i||o([]);const j=P.lo!=null||P.row!=null;Object.assign(e,P),j&&(k=null),P.bar!=null&&(f=e.bar),E(),a?.()}function E(){k||=Re(s,e);const P=k[f],j=k[(f+1)%6],x=e.lens==="line",A=F&&!e.hidden?P[e.lens]:[];S=x?A:A.slice().sort((L,G)=>L.midi-G.midi).filter((L,G,X)=>!G||L.midi!==X[G-1].midi);const T=F&&A.length&&x&&I===3?j.line[0]:null,ee=e.lens==="fixed"?0:P.parent,J=e.lens==="shift"&&P.move,_=L=>ze(L.midi%12),oe=A.length?x?A.map(_).join(" → "):ze(ee)+" major pentatonic":"",H=x?"Play one note at a time.":"Filled notes belong to "+be[f]+".",Z=L=>"string "+(s.strings-L.s)+", fret "+L.f,Q=A.reduce((L,G)=>(L.at(-1)?.s===G.s?L.at(-1).names.push(_(G)):L.push({s:G.s,names:[_(G)]}),L),[]),te=T?(Ie(T,A.at(-1))?"Hold ":"Next ")+_(T):"";h.replaceChildren(n("strong",null,F?e.hidden?be[f]:oe||"No line here":"Count-in"),n("span",null,te||(F&&A.length?x?"One at a time":A.map(_).filter((L,G,X)=>X.indexOf(L)===G).length+" notes":"")));const re=["C and Am","F and Dm","G and Em"][Math.floor(f/2)],ue=f<2?"Keep C pentatonic under your hand. The filled notes belong to "+be[f]+".":f<4?"Try Shift scales. E moves up one fret to F, and the other four notes stay the same.":"Try Shift scales. C moves down one fret to B, and the other four notes stay the same.";l.textContent=F?e.hidden?"Play by ear. Show notes to bring the map back.":A.length?x?"Play "+Q.map(L=>L.names.join(" and ")+" on string "+(s.strings-L.s)).join(", then ")+". Leave beat four open.":e.lens==="fixed"?ue:re+" share this scale. "+(J?"From C on "+Z(J.from)+", find "+ze(ee)+" on "+Z(J.to)+".":H):"Try another string group or move one fret. The window stays where you put it.":"Listen for the first chord.",r.setAttribute("aria-label",be[f]+". "+oe+". "+(x?H:"")+" "+A.map(L=>_(L)+", "+Z(L)+(L.midi%12===P.root?", root":P.tone(L)?", chord tone":"")).join(". ")+(T?". Next "+_(T)+", "+Z(T):""));const Le=Array.from({length:5},(L,G)=>e.lo+(c?4-G:G)),fe=[n("span"),...Le.map(L=>n("small",null,String(L)))];for(let L=e.row+2;L>=e.row;L--){fe.push(n("small",null,s.strings-L+" "+ze(s.open[L]%12)));for(const G of Le){const X=A.find(R=>R.s===L&&R.f===G),he=Ie(T,{s:L,f:G}),ae=X||he&&T,$e=!X||!P.tone(X)?"scale":X.midi%12===P.root?"root":"tone",B=ae&&n("b",{class:"is-"+$e+(X&&ae.midi%12===0?" is-home":""),dataset:{midi:ae.midi,fret:G,string:s.strings-L},title:_(ae)+", "+Z(ae)},n("span",null,_(ae)));he&&(B.dataset.next=_(ae)),fe.push(n("div",{class:s.playable(L,G)?"is-wire":"is-missing"},B||null))}}r.replaceChildren(...fe),r.setAttribute("aria-hidden",String(!!e.hidden)),Array.from(m.children).forEach((L,G)=>{const X=G===f&&F;L.classList.toggle("active",X),i||L.setAttribute("aria-pressed",String(X))}),Array.from(w.children).forEach((L,G)=>L.setAttribute("aria-pressed",String(e.lens===Ae[G][0]))),p.textContent="Frets "+e.lo+"–"+(e.lo+4),d.textContent="Strings "+(s.strings-e.row)+"–"+(s.strings-e.row-2),u.disabled=e.lo<=s.capo,C.disabled=e.lo+4>=s.frets,y.disabled=e.row<=0,b.disabled=e.row+3>=s.strings,M&&(M.disabled=!S.length,M.querySelector(".iv-btn-t").textContent=x?"Hear line":"Hear notes"),N&&(N.textContent=e.hidden?"Show notes":"Hide notes",N.setAttribute("aria-label",N.textContent))}return E(),{choices:w,track:m,message:l,hear:M,windowRow:z,art:xe(m,h,r,g),update(P,j,x){const A=f!==P||F!==x||I===3!=(j===3);f=P,I=j,F=x,A&&E(),Array.from(V.children).forEach((T,ee)=>T.classList.toggle("active",ee===j))}}}function dt(t,e,i){let o=K(e),a;const s=ce(W(e),i),c=m=>{const r=a;if(r&&(a=null,r.label.textContent=r.before,e.audio.current()?.owner===se.title&&e.audio.stopAll(60)),!m.length||r?.notes===m)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const h=t.querySelector('[data-k="five-hear"] .iv-btn-t'),l=h.textContent,p=a={notes:m,label:h,before:l};h.textContent="Stop",e.audio.playScore(m.map(({midi:d,s:u},C)=>({at:C,len:.92,midi:d,str:u})),{owner:se.title,place:"library",label:se.title,href:location.hash,tempo:se.tempo,exact:!0,onDone:()=>{a===p&&(a=null,h.textContent=l)}})};function v(){Object.assign(s,ce(W(e),s));const m=d=>"#/practice/five-frets?"+ve(d),r=O({k:"study-band",label:"Play with band",kind:"is-primary",icon:"play",href:m(s)+"&band=1"}),h=qe(e,s,!1,c,()=>{r.href=m(s)+"&band=1",history.replaceState(history.state,"",m(s))}),l=e.libraryOrigin?.(),p=l&&!l.href.startsWith("#/library/practice")&&!l.href.startsWith("#/practice")?l:{label:"Practice",href:"#/practice"};t.replaceChildren(n("section",{class:"iv-study is-five","aria-label":"Five frets"},n("div",{class:"is-top"},O({k:"pr-back",label:p.label,icon:"back",kind:"is-small is-quiet",href:p.href}),n("span",{class:"iv-kicker"},"Three strings"),Ue()),Se(se),h.choices,h.art,h.windowRow,n("div",{class:"is-sounds"},h.hear,r),h.message,n("details",null,n("summary",null,"Three ways to play"),n("p",null,"Triad line gives you three notes of the chord, from low to high. Two notes can share a string. Play them in order and let the fourth beat breathe."),n("p",null,"One scale keeps C major pentatonic under your fingers. Shift scales changes the five notes every two bars. Each pair of chords shares a scale. The diamond moves to the new root when it’s in view."))))}v();const w=e.context.subscribe(()=>{o!==K(e)&&(o=K(e),c([]),v())});return()=>{w(),c([])}}function ct(t){return{routine:!0,step:"position",name:se.title,bars:He,key:"C",scale:"major",meter:"4/4",tempo:se.tempo,style:"neosoul",showBand(e,i,o){const a=window.IntervalBand,s=window.interval.api;e.five||(e.five=ce(W(s),t),e.response.choice={mode:"steady",guide:!1});const c=e.five;Object.assign(c,ce(W(s),c));const v=O({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href:"#/practice/five-frets?"+ve(c)}),w=qe(s,c,!0,null,()=>{v.href="#/practice/five-frets?"+ve(c)}),m=n("section",{class:"ivj-lesson-preview iv-study is-band is-five","data-k":"jam-preview","aria-label":"Five frets with band"},n("div",{class:"is-top"},v,n("span",{class:"iv-kicker"},"With band")),Se(se),w.choices,w.art,w.windowRow,w.message,i||o?n("div",{class:"iv-row"},i,o?O({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:o}):null):null);let r,h,l=!1;function p(){if(!m.isConnected||!e.listening){l=!1;return}const d=a.previewing==="handoff"&&a.position();if(r!==d?.mark||h!==d?.beat){r=d?.mark,h=d?.beat;const u=d&&!d.counting?d.bar%6:0,C=d&&!d.counting&&a.soundingMarks(),y=C?.length===6&&C[u]===r&&C.every((b,z)=>b.bi===z&&!b.rest&&!b.seg)&&C.map(b=>a.romanOf(b.chord)).join(" ")===He;w.update(u,y?d.beat:-1,y),e.response.paint?.(d,w.track)}requestAnimationFrame(p)}return m.startLoop=()=>{!l&&e.listening&&(l=!0,w.update(0,-1,!1),requestAnimationFrame(p))},e.listening&&m.startLoop(),m}}}function mt(t,e,i,o){const a=window.IntervalBand;if(!a)return Ye(t,e,{...i,band:void 0});const s=Ze(i),c=o?{title:se.title,tempo:se.tempo,step:"position",href:"#/practice/five-frets?"+ve(ce(W(e),i)),jam:"#/jam?study=major-minor&"+ve(ce(W(e),i))}:Be(i),v=s.bars.trim().split(/\s+/),w=typeof Je=="function"?Je("C").sp:"C",m=a.loopSong({tonic:w,scale:s.scale,tempo:s.tempo,meter:{n:4,d:4},bars:v,style:s.style,players:a.defaultBand(s.style),preview:!0,title:s.name});m.sections[0].bars=v.length,m.sections[0].chords=m.sections[0].chords.slice(0,v.length),m.sections[0].energy=2,Object.assign(m.band.keys,{on:!0,voice:"piano",part:"comp"}),m.spice=0,s.step==="improvise"&&(m.band.gtr.on=!1),delete m.master;const r={name:s.name,names:o?["C","C","F","F","G","F"]:c.names.slice(),bars:s.bars,tempo:s.tempo,style:s.style,song:m,listening:!1,response:o?{study:!0,choice:{mode:"steady",guide:!1},revision:0}:{study:!0,choice:{mode:"improvise",guide:!0},revision:0}};let h=null,l=K(e);const p=O({k:"study-open-jam",label:"Open in Jam ↗",kind:"is-quiet",href:c.jam}),d=()=>{h=s.showBand(r,p,null),t.replaceChildren(h)},u=()=>{r.listening=!1,a.previewing==="handoff"&&a.stop(),e.paintTransport?.()},C=async()=>{if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});if(a.stop(),r.listening=!0,e.paintTransport?.(),!await a.previewTrack({id:"handoff",song:r.song},{responseState:r.response})||!t.isConnected){r.listening=!1,e.paintTransport?.();return}h?.startLoop?.()},y=()=>{r.listening&&a.previewing==="handoff"?u():C()},b=()=>{r.response.choice.guide=!r.response.choice.guide,r.response.revision=(r.response.revision||0)+1,e.paintTransport?.(),r.listening&&a.previewing==="handoff"&&C()};e.setTransportProvider("practice",()=>[O({k:"jam-play",label:r.listening?"Stop":"Play",kind:"is-primary",onClick:y}),o?null:O({k:"study-guide",label:r.response.choice.guide?"Guide · On":"Guide · Off",kind:r.response.choice.guide?"":"is-quiet",onClick:b})].filter(Boolean)),d();const z=e.context.subscribe(()=>{l===K(e)||!t.isConnected||(l=K(e),d())});return e.context.prefs().sound&&C(),{unmount:()=>{z(),u(),e.setTransportProvider("practice",null)},primary:y}}function gt(t,e,i){const o=W(t.api),a=i.manualPosition||t.st.follow,s=ce(o,i.five||{}),c=i.fiveMode||(i.five?.hidden?"off":s.lens);a&&Number.isInteger(t.st.posLo)&&(s.lo=Math.max(o.capo,Math.min(o.frets-4,t.st.posLo)));const v=e.tonicPc,w=["five",K(t.api),v,c,s.row,s.lo,t.st.system,!!a].join("/");if(ne?.state===i&&ne.signature===w)return ne;const m=Re(o,s,v),r=t.positions().reduce((l,p)=>!l||Math.abs(p.lo-s.lo)<Math.abs(l.lo-s.lo)?p:l,null);let h;if(r&&!a&&c!=="off"&&c!=="chord"){const l=[];for(let p=s.row;p<s.row+3;p++)for(let d=s.lo;d<=s.lo+4;d++)o.playable(p,d)&&l.push({id:p+":"+d,s:p,f:d,midi:o.pitch(p,d)});h={base:r,notes:l,lo:s.lo,hi:s.lo+4,span:s.lo+"–"+(s.lo+4),name:"Strings "+(o.strings-s.row)+"–"+(o.strings-s.row-2),fingers:new Map}}return ne={state:i,signature:w,mode:c,hand:h,control:{id:"preview",label:"Five frets · while playing",value:c,options:[...Ae.map(([l,p])=>({value:l,label:p})),{value:"chord",label:"Next chord"},{value:"off",label:"Off"}],onChange:l=>{i.fiveMode=l,t.renderGuide(),t.renderBoard(!0)}},mark(l,p,d,u,C,y){const b=m[p],z=u[p]?.chord;if(!b?.[c]||!t.songPlaying()||!z||b.root!==z.rootPc||!b.line.every(k=>z.byPc.has(k.midi%12)))return;if(!b[c].length){l.length=0;return}const M=b[c].slice(),V=c==="line"&&d===(p+1)%6&&m[d].line[0],N=V&&u[d]?.chord.byPc.has(V.midi%12)&&V;N&&!M.some(k=>Ie(k,N))&&M.push(N);const g=l.splice(0);for(const k of M){const{s:S,f,midi:I}=k,F=I%12,D=S+":"+f,E=g.find(T=>T.id===D),P=y(e.spell(F).sp),j=b[c].includes(k),x=j&&b.tone(k),A=Ie(k,N);l.push({id:D,s:S,f,midi:I,kind:x?F===v?"tonic":"note":"ghost",home:x&&F===b.root&&F===v,shape:x&&F===b.root?"diamond":F===v?"square":void 0,label:C==="blank"?"":E?.label||P,sub:E?.sub,ring:A?"next":void 0,title:Ce({name:P,string:o.strings-S,f})+" · "+(A?u[d].chord.symbol+" next":z.symbol)})}}},ne}const ut=["lydian","major","mixolydian","dorian","minor","phrygian","locrian"],ft=["C","D♭","D","E♭","E","F","F♯","G","A♭","A","B♭","B"],pe="Parallel modes",ge=t=>t.replaceAll("♯"," sharp").replaceAll("♭"," flat").replaceAll("𝄪"," double sharp").replaceAll("𝄫"," double flat");function Pe(t,e,i){const o=window.IVHost,a=o.parseNote(e).sp,s=ut.slice(i,i+2).map(g=>{const k=o.scale(a,g),S=k.notes.map(f=>({pc:f.pc,semis:f.semis,degree:f.degree,name:o.spell(f.sp)}));return{id:g,name:k.scale.alt||k.scale.name,notes:S}}),[c,v]=s,w=c.notes.findIndex((g,k)=>g.pc!==v.notes[k].pc),m=w===1?2:w-1,r=Array.from({length:12},()=>[]);for(let g=0;g<t.strings;g++)for(let k=Math.max(t.capo,t.starts[g]);k<=t.frets;k++){if(!t.playable(g,k))continue;const S=t.pitch(g,k);t.voice!=="bass"&&(S<28||S>96)||r[S%12].push({s:g,string:t.strings-g,f:k,midi:S})}const h=c.notes[0].pc+(t.voice==="bass"?24:t.family==="ukulele"?48:36),l=ht(t,r[c.notes[0].pc],h);let p,d=1/0;for(const g of r[c.notes[w].pc]){if(!t.playable(g.s,g.f-1))continue;const k={...g,f:g.f-1,midi:t.pitch(g.s,g.f-1)};if(!(k.midi!==g.midi-1||k.midi%12!==v.notes[w].pc)){for(const S of r[c.notes[m].pc])if(!(Math.abs(S.midi-g.midi)>4))for(const f of r[c.notes[0].pc]){if(Math.abs(f.midi-g.midi)>12||Math.abs(f.midi-S.midi)>12)continue;const I=Math.max(f.f,g.f,S.f)-Math.min(f.f,k.f,S.f);if(f.midi===h)continue;const F=Math.max(0,I-4)*50+(S.s!==g.s?16:0)+g.f*2+Math.abs(f.midi-h-12)*3+Math.abs(f.s-g.s)+Math.abs(f.midi-g.midi)/4+(f.midi>g.midi?3:0)+I;F<d&&(p={root:f,near:S,hi:g,low:k},d=F)}}}if(!p)return{sides:s,d:w,neighbour:m,ruler:l};const{root:u,near:C,hi:y,low:b}=p,z=new Set([u.s,C.s,y.s]),M=Array.from({length:6},(g,k)=>k).filter(g=>!z.has(g)),V=M.shift(),N=new Map([...z].map(g=>[g,g<6?g:M.shift()]));for(const g of s){const k=g===c?y:b;g.phrase=[u,C,k,C,u].map((S,f)=>{const I=[0,m,w,m,0][f];return{...S,voice:N.get(S.s),index:I,name:g.notes[I].name}})}return{sides:s,d:w,neighbour:m,bed:h,bedString:V,ruler:l}}function et(t,e){if(t.bed==null)return[];const i=[],o=e==="a"?[0]:e==="b"?[1]:[0,1],a=e==="isolate",s=a?2:4,c=a?[[2,.36,1.45,.72]]:[[0,.1,.64,.57],[1,.86,.52,.64],[2,1.5,1.05,.74],[3,2.62,.42,.55],[4,3.15,.72,.61]];for(const[v,w]of o.entries()){const m=v*s;i.push({at:m,len:s-.07,end:m+s-.07,midi:t.bed,str:t.bedString,vel:.43,side:w,pedal:!0});for(const[r,h,l,p]of c){const d=m+h,u=t.sides[w].phrase[r],C=e==="gap"&&r===2;i.push({at:d,len:l,end:d+l,side:w,index:r,vel:p,...C?{gap:!0}:{midi:u.midi,str:u.voice,pos:{s:u.s,f:u.f}}})}}return i}function ht(t,e,i){let o,a=1/0;for(const s of e){if(!t.playable(s.s,s.f+12)||t.pitch(s.s,s.f+12)!==s.midi+12||s.midi+12>96)continue;const c=Math.abs(s.midi-i-12)*2+s.f;c<a&&(o=s,a=c)}return{contact:o,root:o?.midi??i+12,bed:i}}function _e(t){return[...t.notes,{...t.notes[0],degree:"8",semis:12}]}function tt(t,e,i){const{contact:o,root:a,bed:s}=t.ruler,c=o&&o.s<6?o.s:0,v=[],w=i==null?4.5:1.25;a!==s&&v.push({at:0,len:w,end:w,midi:s,str:c===0?1:0,vel:.42,side:e,pedal:!0});for(const[m,r]of _e(t.sides[e]).entries()){if(i!=null&&i!==m)continue;const h=i==null?.05+m*.5:.035,l=i!=null?1.16:m===7?.92:.46,p=o&&{s:o.s,f:o.f+r.semis};v.push({at:h,len:l,end:h+l,degree:m,side:e,str:c,pos:p,midi:a+r.semis,vel:.66})}return v}const xt="#/practice/parallel-modes",Ke=[["green-line","Green Line","E",3,0,"Groove","i i IV IV",["Em","Em","A","A"],2],["long-shadows","Long Shadows","E",3,1,"Verse","i i iv iv",["Em","Em","Am","Am"],2],["kite-string","Kite String","D",0,0,"Float","I I II/1 I",["D","D","E/D","D"],2],["porch-light","Porch Light","D",0,1,"Verse","I IV V I",["D","G","A","D"],1],["porch-light","Porch Light","D",1,0,"Verse","I IV V I",["D","G","A","D"],2],["county-line","County Line","D",1,1,"Riff","I bVII IV I",["D","C","G","D"],1]].map(([t,e,i,o,a,s,c,v,w])=>({id:t,title:e,home:i,first:o,side:a,section:s,roman:c,chords:v,bar:w})),Me=(t,e)=>xt+"&home="+encodeURIComponent(t)+"&pair="+e,it=(t,e)=>Me(t.home,t.first)+"&song="+t.id+"&bar="+(e+1),bt=["root","second","third","fourth","fifth","sixth","seventh"],nt={1:"root","♭2":"minor second",2:"major second","♭3":"minor third",3:"major third",4:"perfect fourth","♯4":"augmented fourth","♭5":"diminished fifth",5:"perfect fifth","♭6":"minor sixth",6:"major sixth","♭7":"minor seventh",7:"major seventh",8:"octave"};function vt(t,e,i){let o=/^[0-5]$/.test(i.pair)?Number(i.pair):3;const a=[...ft];/^[A-G][♭♯]$/.test(i.home)&&!a.includes(i.home)&&a.push(i.home);let s=a.includes(i.home)?i.home:"E";const c=i.from==="modes",v=Ke.find(x=>x.id===i.song&&x.first===o&&x.home===s);if(v)return yt(t,e,v,+i.bar-1);let w=K(e),m,r;const h=n("section",{class:"iv-study is-parallel","aria-label":pe});t.replaceChildren(h);const l=n("span",{class:"pm-status","aria-live":"polite"}),p=n("select",{"data-k":"mode-home","aria-label":"Home note",onchange:()=>E(p.value,o)},a.map(x=>n("option",{value:x,selected:x===s},x))),d=n("input",{type:"range",min:0,max:5,step:1,value:o,"data-k":"mode-range","aria-label":"Parallel modes from brighter to darker",oninput:()=>E(s,+d.value)}),u=(x,A)=>n("button",{type:"button","data-k":"mode-"+x.toLowerCase(),onclick:()=>E(s,o+A)},A<0?"‹ "+x:x+" ›"),C=u("Brighter",-1),y=u("Darker",1),b=n("div",{class:"pm-stage"}),z=xe(b),M=n("div",{class:"pm-details"}),V=n("div",{class:"pm-keys"}),N=[["both","Hear change"],["isolate","Isolate"],["gap","Play along"]],g=Ke.find(x=>x.id===i.cue&&x.first===o&&x.home===s&&[+i.bar-1,+i.bar-5].includes(x.bar)),k=e.libraryOrigin?.()?.href,f=!!(g||c||k?.startsWith("#/library/")&&!k.startsWith("#/library/practice"))?O({k:"pr-back",label:g?"Back to bar "+i.bar:c?"Modes":"Library",icon:"back",kind:"is-quiet",href:g?it(g,+i.bar-1):c?"#/fretboard/modes":k}):null;h.append(n("div",{class:"is-top"},f,l),n("div",{class:"pm-heading"},n("h1",{class:"iv-h"},pe),p),n("div",{class:"pm-range"},C,d,y),z,V,M);function I(){for(const x of h.querySelectorAll("[data-heard]"))x.removeAttribute("data-heard");for(const x of h.querySelectorAll("[data-rest]")){x.textContent=x.dataset.rest;const A=x.closest("[data-listen]");A&&A.setAttribute("aria-label",A.dataset.listen)}l.textContent=""}function F(){const x=m;m=null,x&&e.audio.current()?.owner===pe&&e.audio.stopAll(50),I()}function D(x,A,T,ee){const J=ee==null&&m?.kind===x;if(F(),J)return;if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});const _=T==null?et(r,x):tt(r,T,ee);if(!_.length)return;const oe=m={kind:x};A&&(A.querySelector("[data-rest]").textContent="Stop",A.dataset.listen&&A.setAttribute("aria-label","Stop")),e.audio.playScore(_,{tempo:78,owner:pe,place:"library",label:T==null?r.sides.map(H=>H.name).join(" · "):s+" "+r.sides[T].name,href:location.hash,exact:!0,onStep:H=>{if(oe!==m)return;const Z=r.sides[H.side];for(const te of b.querySelectorAll("[data-heard]"))te.removeAttribute("data-heard");const Q=b.querySelector('[data-side="'+H.side+'"]');if(Q.dataset.heard="",H.pedal&&(l.textContent=s+" "+Z.name),H.gap&&(l.textContent="Play "+ge(Z.phrase[2].name)),H.degree!=null){const te=Q.querySelector('[data-degree="'+H.degree+'"]');te.dataset.heard="";const re=_e(Z)[H.degree];ee!=null?l.textContent=re.name+" · "+nt[re.degree]:H.degree===0&&!l.textContent&&(l.textContent=s+" "+Z.name)}if(H.index!=null){const te=Z.phrase[H.index],re=Q.querySelector('[data-degree="'+te.index+'"]');H.gap||(re.dataset.heard="");const ue=b.querySelector('[data-midi="'+te.midi+'"]');ue&&(ue.dataset.heard=H.gap?"gap":"note")}},onDone:()=>{oe===m&&(m=null,I())}})}function E(x,A){A<0||A>5||(F(),s=x,o=A,history.replaceState(history.state,"",Me(s,o)+(c?"&from=modes":"")),P())}function P(){const x=W(e);r=Pe(x,s,o);const{sides:A,d:T,neighbour:ee}=r,[J,_]=A,oe=J.notes[T],H=_.notes[T],Z=!!J.phrase;d.value=String(o),d.setAttribute("aria-valuetext",J.name+" and "+_.name),C.disabled=o===0,y.disabled=o===5;const{contact:Q}=r.ruler,te=!!Q&&e.context.get().hand==="left",re=Array.from({length:13},(B,R)=>n("span",null,String((Q?.f??0)+R))),ue=n("div",{class:"pm-axis","aria-hidden":"true"},te?re.reverse():re),Le=n("div",{class:"pm-caption"},n("strong",null,Q?"String "+Q.string:"Intervals"),n("span",null,Q?"Frets "+Q.f+"–"+(Q.f+12):"Semitones from "+s)),fe=(B,R,Y)=>{const q=Y?"Hear scale":"Hear phrase",ie=q+" in "+ge(s)+" "+B.name,me=R?"b":"a";return n("button",{class:"pm-solo",type:"button",dataset:{listen:ie},"data-k":"mode-"+(Y?"scale-":"")+me,"aria-label":ie,onclick:$=>D(Y?"scale-"+me:me,$.currentTarget,Y?R:null)},n("span",{dataset:{rest:q}},q))},L=(B,R)=>{const Y=_e(B),q=Array.from({length:13},($,U)=>n("span",{"aria-hidden":"true",class:U===A[1-R].notes[T].semis?"pm-ghost":""})),ie=[];for(const[$,U]of Y.entries()){const Fe=Q?"string "+Q.string+", "+de(Q.f+U.semis):U.semis+" semitones",we=nt[U.degree],le=ge(U.name)+", "+we+", "+Fe,ye=n("button",{type:"button",tabindex:$?-1:0,dataset:{degree:$},"aria-label":le,title:U.name+" · "+we+" · "+Fe,onclick:()=>D("note-"+R+"-"+$,null,R,$),onkeydown:ke=>{const st=te?-1:1,ot={ArrowLeft:$-st,ArrowRight:$+st,Home:0,End:7}[ke.key];ot!=null&&(ke.preventDefault(),ie[ot]?.focus())},onfocus:()=>ie.forEach(ke=>ke.tabIndex=ke===ye?0:-1)},n("span",null,U.degree),n("b",{class:$===T?"pm-colour":$===0||$===7?"pm-home":""},U.name));ie.push(ye),q[U.semis]=n("span",{class:$===T?"pm-moved":""},ye)}const me=Y.slice(1).map(($,U)=>$.semis-Y[U].semis===1?"half":"whole");return n("div",{class:"pm-side",dataset:{side:R},role:"group","aria-label":ge(s)+" "+B.name,"aria-description":"Steps from home are "+me.join(", ")},n("div",{class:"pm-title"},n("strong",null,s+" "+B.name),fe(B,R,!0)),n("div",{class:"pm-scale"},te?q.reverse():q))},G=n("div",{class:"pm-move","aria-live":"polite"},n("b",{"aria-label":ge(oe.name)+" to "+ge(H.name)},oe.name+" → "+H.name),n("span",null,"Lower the "+bt[T]+" one fret")),X=n("div",{class:"pm-strip",role:"group","aria-label":"Short phrase"});if(Z){const B=J.phrase[2],R=_.phrase[2],Y=J.phrase[1],q=Y.s===B.s?[Y,B,R]:[B,R],ie=Math.min(...q.map(U=>U.f)),me=Math.max(...q.map(U=>U.f)),$=Array.from({length:me-ie+1},(U,Fe)=>{const we=ie+Fe,le=q.find(ye=>ye.f===we);return n("span",null,n("b",{dataset:le?{midi:le.midi}:null,class:le&&le!==Y?"pm-colour":""},le?n("span",null,le.name):null),n("small",null,de(we)))});e.context.get().hand==="left"&&$.reverse(),X.append(n("small",null,"String "+B.string),...$)}else X.append(n("small",null,"No matching phrase in this range. Try another home note or tuning."));b.replaceChildren(Le,L(J,0),L(_,1),ue,G,X),V.replaceChildren(...N.map(([B,R],Y)=>{const q=O({k:"mode-"+B,label:R,kind:Y?"":"is-primary",disabled:!Z,onClick:ie=>D(B,ie.currentTarget)});return q.querySelector(".iv-btn-t").dataset.rest=R,q}));const he=Ke.filter(B=>B.first===o&&B.home===s),ae=he.length?he.map(B=>O({k:"mode-song-"+B.id,label:B.title,href:it(B,B.bar),kind:"is-quiet"})):[O({k:"mode-try-e",label:"E Dorian and Aeolian",href:Me("E",3),kind:"is-quiet"})],$e=J.notes[ee].name;M.replaceChildren(n("p",{class:"is-tip"},"Keep "+s+" ringing. From "+$e+", reach for "+oe.name+" in "+J.name+" and "+H.name+" in "+_.name+"."),n("p",null,"Isolate plays just the change over "+s+". Play along leaves a space for you to fill."),n("div",{class:"pm-transfer"},n("span",null,he.length?"In a song":"Try in a song"),ae),n("details",null,n("summary",null,"Why these notes"),n("p",null,"Parallel modes share a home note. Move one step towards the darker end and just one of the seven notes drops by a semitone. Six stay the same."),n("p",null,"Each space on the ruler is one semitone. Neighbours are a half step apart. With an empty space between them, they’re a whole step apart."),Z&&A.map((B,R)=>n("div",{class:"pm-phrase"},n("span",null,n("strong",null,B.name),n("br"),B.phrase.map(Y=>Y.name).join(" · ")),fe(B,R,!1))),n("p",null,"The backing plays only "+s+", so even the lowered fifth in Locrian has room to ring.")))}P();const j=e.context.subscribe(()=>{w!==K(e)&&(w=K(e),F(),P())});return()=>{j(),F()}}function wt(t,e,i){const o=t.resolveTrack("v2:"+e.id),a=o?.kind==="v2"&&o.track;if(!a||a.id!=="v2:"+e.id||a.title!==e.title||a.key?.tonic!==e.home||a.key.mode!==i.id||a.metre!=="4/4")return null;const s=a.sections.findIndex(c=>c.name===e.section&&c.bars===8&&c.roman?.trim().split(/\s+/).join(" ")===e.roman+" "+e.roman);return s<0?null:{track:a,sectionIndex:s}}function yt(t,e,i,o){const a=window.IntervalBand,s=W(e),c=Pe(s,i.home,i.first),v=c.sides[i.side],w=v.notes[c.d].name,m=v.phrase?.[2];o!==i.bar+4&&(o=i.bar);const r=Me(i.home,i.first),h=Array.from({length:8},(f,I)=>n("span",{class:I%4===i.bar?"pm-mark":"",dataset:{bar:I+1}},n("small",null,I+1),n("strong",null,i.chords[I%4]),n("b",null,I%4===i.bar?w:""))),l=n("span",{class:"pm-status",role:"status"},""),p=O({k:"passage-play",label:"Play section",kind:"is-primary",onClick:g}),d=p.querySelector(".iv-btn-t"),u=n("div",{class:"pm-links"},[i.bar,i.bar+4].map(f=>O({k:"passage-cue-"+(f+1),label:"Bar "+(f+1)+" · "+w,kind:"is-quiet",href:r+"&cue="+i.id+"&bar="+(f+1)}))),C=w+" is the "+(i.id==="kite-string"?"third of E":i.id==="county-line"?"root of C":i.id==="porch-light"?i.bar===1?"root of G":"third of A":i.id==="green-line"?"third of A":"minor third of Am")+".",y=n("section",{class:"iv-study is-parallel pm-passage","aria-label":i.title},n("div",{class:"is-top"},O({k:"pr-back",label:pe,icon:"back",kind:"is-quiet",href:r}),l),n("div",{class:"pm-heading"},n("h1",{class:"iv-h"},i.title),n("small",null,i.home+" "+v.name)),xe(n("div",{class:"pm-section"},i.section+" · 8 bars"),n("div",{class:"pm-bars"},h)),n("div",{class:"pm-keys"},p),n("p",{class:"is-tip"},C+" Listen for "+w+" in bars "+(i.bar+1)+" and "+(i.bar+5)+"."),n("p",{class:"pm-position"},m?"String "+m.string+" · "+de(m.f):""),n("h2",null,"Compare the change"),u);t.replaceChildren(y);let b,z;function M(f){h.forEach((I,F)=>{I.classList.toggle("is-playing",F===f),I.classList.toggle("is-selected",f<0&&F===o)})}M(-1);function V(f){b===f&&(b=null,cancelAnimationFrame(z),(f.starting||a.previewing===f.id)&&a.stop(),M(-1),l.textContent="",d.textContent="Play section")}function N(){if(!b)return;const f=b;e.audio.current()?.owner===pe&&e.audio.stopAll(),V(f)}async function g(){if(b)return N();if(!e.context.prefs().sound)return e.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});if(!a||a.playing||a.isLoading()||e.audio.isPlaying()){l.textContent=a?"Stop playback first":"Band unavailable";return}const f=b={id:"v2:"+i.id};l.textContent="Loading",d.textContent="Cancel";try{let P=function(){if(b!==f)return;if(a.previewing!==f.id||e.audio.current()?.owner!==pe)return N();const j=a.position();j&&!j.counting&&j.mark&&(D!==j.mark||E!==j.beat)&&j.mark===a.soundingMarks()[j.bar]&&(D!==j.mark&&(M(j.bar),l.textContent="Bar "+(j.bar+1)+" · "+i.chords[j.bar%4]),D=j.mark,E=j.beat,e.audio.update({beat:E})),z=requestAnimationFrame(P)};if(a.unlock(!1),await a.ensureTracksV2(),b!==f)return;const I=wt(a,i,v);if(!I||a.playing||a.isLoading()||e.audio.isPlaying()||!e.context.prefs().sound)throw Error();f.starting=!0,e.audio.adopt({owner:pe,label:i.title,place:"library",beats:4,beat:-1,href:location.hash,tempo:I.track.tempo},()=>V(f));const F=await a.previewTrack(I.track,{sectionIndex:I.sectionIndex});if(b!==f)return;if(f.starting=!1,!F)throw Error();d.textContent="Stop";let D,E;P()}catch{if(b!==f)return;N(),l.textContent="Section unavailable"}}let k=K(e);const S=e.context.subscribe(()=>{if(K(e)!==k){k=K(e),N();const f=Pe(W(e),i.home,i.first).sides[i.side].phrase?.[2],I=y.querySelector(".pm-position");I.textContent=f?"String "+f.string+" · "+de(f.f):""}});return()=>{S(),N()}}return{mount:Ye,preview:Ze,view:pt,triadPath:We,fivePlan:Re,parallelPair:Pe,parallelScore:et,rulerScore:tt}};{const n=document.createElement("style");n.textContent=`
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
  & .is-pair {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding-block:6px}
  & .is-chord {position:relative;margin:0;display:grid;justify-items:center;gap:5px;font:inherit;border:1px solid transparent;border-radius:10px;padding:8px 8px 6px;background:none;color:inherit;transition:background .12s ease,border-color .12s ease,opacity .12s ease}
  & button.is-chord {cursor:pointer}
  & .is-chord>div {width:min(100%,146px);padding-inline:4px}
  & .is-chord strong {font-size:26px;letter-spacing:-.04em}
  & .is-chord.is-upcoming {opacity:.78}
  & .is-chord.is-upcoming.is-prep {opacity:1;border-color:color-mix(in srgb,currentColor 22%,transparent)}
  & .is-chord.is-sounding {opacity:1;background:color-mix(in srgb,#f2b441 11%,transparent);border-color:color-mix(in srgb,#c4842b 42%,transparent)}
  & .is-chord.is-sounding strong {color:var(--press-ink)}
  & .is-chord .fw-chart {display:block;width:min(100%,160px);padding:4px;margin:0;pointer-events:none}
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
  & button.is-next {display:flex;align-items:center;gap:7px;border:0;background:none;min-height:44px;padding:0 7px;
    font:600 14px/1.2 var(--iv-sans);color:inherit;cursor:pointer}
  & button.is-next::before {content:"";width:13px;height:13px;border-radius:50%;border:1px solid currentColor}
  & button.is-next[aria-pressed=true]::before {background:currentColor;box-shadow:inset 0 0 0 3px var(--udf-board);border-style:dashed}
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
.iv[data-theme=dark] .iv-study .is-chord.is-sounding {background:color-mix(in srgb,#ffd080 11%,transparent);border-color:color-mix(in srgb,#ffd080 42%,transparent)}
.iv[data-theme=dark] .iv-study .is-chord.is-sounding strong {color:#ffd080}
.iv[data-place=jam]:has(.iv-study.is-band) [data-k="jam-play"],
.iv[data-place=practice]:has(.iv-study.is-band) [data-k="jam-play"] {min-height:46px;min-width:118px}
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
  & .is-five-window button[data-k] {min-width:44px;font-size:22px}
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
`,document.head.append(n)}
