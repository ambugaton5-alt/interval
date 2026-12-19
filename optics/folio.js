(function(L,z,e,ae,Se){"use strict";const se=new WeakMap,m=document.createElement("canvas");m.className="ivl-under pc-porcelain",m.setAttribute("aria-hidden","true");let b,le,Y;const I=new Set,o=L.charts?.(z,e,L.crown);function Ae(n){!n?.under?.isConnected||m.parentNode!==n.under.parentNode||(n.under.width=m.width,n.under.height=m.height,n.uctx.drawImage(m,0,0),m.remove(),b=null)}function ve(){for(const n of I)n.ready&&n.pcTrace&&n.host.isConnected&&(n.valid=null,n.schedule(!1));I.clear(),xe()}function ge(n){return se.has(n)||se.set(n,{}),se.get(n)}function Ee(){m.remove(),b?.pcShown?.(!1),b=null,r.ready=!1,r.study=null}function xe(){const n=r.board;n?.ready&&n.under?.isConnected&&(n.valid=null,n.schedule(!1))}function Fe(n){r.error||r.lost||(Ee(),r.error=String(n),z.production?(console.warn("Folio is using standard lighting",n),queueMicrotask(()=>r.refreshSurfaces?.())):console.error("Porcelain",n))}const r=window.porcelain={enabled:!0,ready:!1,spp:0,draws:0,scenes:0,soft:!1,side:-1,fill:.6,mode:"precomputed",sourceSamples:z.spp,active:[],lamps:[],overhead:z.tiltY===0,film:!!L.crown,engraving:L.engraving,record:L.record,legend:L.legend,mask(n,d){ge(n).mask=d},print(n,d,t,x=!1){const V=ge(n),s=x&&n.nibRects?.length?n.nibRects:null;return ae(V,n,d,t,s),s||(V.dirty=!0),V.strips=V.dirty?null:V.strips?[[0,0,d.width,d.height]]:s,n.inkDirty=!1,n.sheetInk?n.printedIndices.length:0},leave(n){I.delete(n),b===n&&Ee(),r.board===n&&(r.board=b),se.delete(n)},frame(n,d){const t=ge(n);if(n.grip&&o)return o(n,t,d,r);if(n.host.hasAttribute("data-question")||!L.eligible(n)||!n.clay||!t.mask||!t.ink||!n.sheetInk||n.marks.length>256||n.marks.some(x=>!L.supported(n,x)))return b===n&&Ee(),n.under.width>1&&(n.under.width=1),!1;if(r.board=n,r.lost||r.error||!r.enabled)return!1;if(!le)return I.add(n),Y||Z(),!1;try{if(z.production&&b&&n!==b&&Ae(b),n!==b&&(Ee(),b=n),!le.frame(n,t,d))return I.add(n),!1;n.under.width>1&&(n.under.width=n.under.height=1),m.previousElementSibling!==n.under&&n.under.after(m);for(const x of["top","left","width","height"])m.style[x]=n.under.style[x];return r.ready=!0,!0}catch(x){return Fe(x),!1}}};z.production||addEventListener("keydown",n=>{if(!(!n.altKey||n.repeat||n.ctrlKey||n.metaKey)){if(n.code==="KeyM")r.enabled=!r.enabled,r.refreshSurfaces?.();else if(n.code==="KeyL")r.side*=-1;else if(n.code==="KeyG")r.soft=!r.soft;else if(n.code==="KeyF")r.fill=r.fill?0:.6;else return;n.preventDefault(),xe()}}),m.addEventListener("webglcontextlost",n=>{n.preventDefault(),Ee(),le=Y=null,r.lost=!0,r.refreshSurfaces?.()}),m.addEventListener("webglcontextrestored",()=>{r.lost=!1,r.error=null,r.refreshSurfaces?.()});function Z(){const n=Y=f();n.then(d=>{Y===n&&(le=d,ve())}).catch(d=>{Y===n&&Fe(d)})}async function f(){const n=performance.now(),d=!!r.board?.night,t=m.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,preserveDrawingBuffer:!0});if(!t?.getExtension("EXT_color_buffer_float"))throw Error("Need WebGL2 with float color");const x=t.getExtension("WEBGL_debug_renderer_info");r.gpu=x?t.getParameter(x.UNMASKED_RENDERER_WEBGL):"unreported";const V=t.getExtension("KHR_parallel_shader_compile"),s=new Map,re=new Map;function oe(i){if(re.has(i)||s.has(i))return;const[u,q]=i==="field-stop"?z.fieldStop:i==="lens"?z.lens:i==="fibre"?z.fibre:i.endsWith("light")?z.light:i.endsWith("shadow")?[z.shadow*z.nx,z.shadow*z.ny*4]:[z.tile*z.nx,z.tile*z.ny*4],J=i.endsWith("shadow")?t.RG:t.RGBA,de=z.files?.[i],fe=fetch(de||i+".bin").then($=>{if(!$.ok)throw Error("Missing "+i);return de?new Response($.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():$.arrayBuffer()}).then($=>{if($.byteLength!==u*q*(J===t.RG?2:4))throw Error("Incomplete "+i);if(t.isContextLost())return;const Ie=F(i==="fibre");t.texImage2D(t.TEXTURE_2D,0,J===t.RG?t.RG8:t.RGBA8,u,q,0,J,t.UNSIGNED_BYTE,new Uint8Array($)),re.set(i,Ie),le&&[!1,!0].some(pe=>w(pe,r.soft).includes(i)&&w(pe,r.soft).every(ct=>re.has(ct)))&&ve()});s.set(i,fe),fe.catch($=>{t.isContextLost()||Fe($)})}function w(i,u){const q=i?"night-":"day-";return["fibre",q+"light",q+"shadow",q+(u?"soft":"face"),q+"aux","lens",...z.fieldStop?["field-stop"]:[]]}function F(i=!1){const u=t.createTexture();t.bindTexture(t.TEXTURE_2D,u);for(const q of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,q,t.LINEAR);for(const q of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,q,i?t.REPEAT:t.CLAMP_TO_EDGE);return u}w(d,!1).forEach(oe);function U(i,u){const q=t.createProgram();for(const[de,fe]of[[t.VERTEX_SHADER,i],[t.FRAGMENT_SHADER,u]]){const $=t.createShader(de);t.shaderSource($,fe),t.compileShader($),t.attachShader(q,$),t.deleteShader($)}t.linkProgram(q);const J={};return{id:q,at:de=>de in J?J[de]:J[de]=t.getUniformLocation(q,de)}}const ie=U(e.vertex,e.ground),P=U(e.instanced,e.shade),Q=U(e.instanced,L.crown?.warm||e.face),qe=L.crown?U(L.crown.vertex,L.crown.film.replaceAll("negative","plate")):U(e.vertex,e.output),ze=U(e.instanced,e.visibility),Me=U(e.instanced,L.crown?.spill||e.spill);for(const{id:i}of[ie,P,Q,qe,ze,Me]){for(;V&&!t.isContextLost()&&!t.getProgramParameter(i,V.COMPLETION_STATUS_KHR);)await new Promise(requestAnimationFrame);if(!t.getProgramParameter(i,t.LINK_STATUS))throw Error([t.getProgramInfoLog(i),...t.getAttachedShaders(i).map(u=>t.getShaderInfoLog(u))].join(" "))}r.linkMs=performance.now()-n;const Ve=F(),be=F(),G=F(),ye=F(),Ue=F(),ce=t.createFramebuffer(),X=t.createFramebuffer(),H=t.createFramebuffer();t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,1,1,0,t.RGBA,t.UNSIGNED_BYTE,null);let Be=0,et=0,dt=!1;const Rt=t.createVertexArray(),we=t.createBuffer(),ne=24,K=new Float32Array(256*ne),Oe=new Float32Array(24),Ct=new Float32Array(24),Ce=new Float32Array(144),pt=new Float32Array(24),lt=new Float32Array(36);function _t(i,u,q){return L.crown&&!q&&i<10&&u!==0&&u!==3?-i:i}function ut(i,u,q){Ce.fill(0);for(let J=0;J<u;J++){const de=J*24,fe=1/Math.abs(Oe[4*J+2]);for(let $=0;$<i.length*ne;$+=ne){const Ie=(K[$]-Oe[4*J])*fe,pe=(K[$+1]-Oe[4*J+1])*fe,ct=Ie*Ie+pe*pe;if(!(ct<.01||ct>24)){for(let Re=de;Re<de+24;Re+=4)if(!(Ce[Re+2]&&Ce[Re]**2+Ce[Re+1]**2<ct)){Ce.copyWithin(Re+4,Re,de+20),L.crown&&(lt.copyWithin(Re/4+1,Re/4,de/4+5),lt[Re/4]=i[$/ne].type),Ce[Re]=Ie,Ce[Re+1]=pe,Ce[Re+2]=_t(K[$+2],K[$+15],q)*fe,Ce[Re+3]=L.crown?K[$+6]*fe:ct;break}}}}}t.bindVertexArray(Rt),t.bindBuffer(t.ARRAY_BUFFER,we),t.bufferData(t.ARRAY_BUFFER,K.byteLength,t.DYNAMIC_DRAW);for(let i=0;i<6;i++)t.enableVertexAttribArray(i),t.vertexAttribPointer(i,4,t.FLOAT,!1,ne*4,16*i),t.vertexAttribDivisor(i,1);t.bindVertexArray(null);let Ye,Bt,St,ot,_e=0;const vt=new Float32Array(K.length);function Pe(i,u){if(!(i===m.width&&u===m.height&&Ye)&&(m.width=i,m.height=u,t.viewport(0,0,i,u),t.bindTexture(t.TEXTURE_2D,Ve),t.texImage2D(t.TEXTURE_2D,0,t.RGBA16F,i,u,0,t.RGBA,t.HALF_FLOAT,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.bindFramebuffer(t.FRAMEBUFFER,ce),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Ve,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))throw Error("Invalid scene buffer")}const At=new Map;function It(i,u){t.bindTexture(t.TEXTURE_2D,i);const q=At.get(i);q&&q[0]===u.width&&q[1]===u.height?t.texSubImage2D(t.TEXTURE_2D,0,0,0,t.RGBA,t.UNSIGNED_BYTE,u):(At.set(i,[u.width,u.height]),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,u))}let Te,tt=!1,Ft=!1;function st(i,u){Ft&&(Te??=document.createElement("canvas"),Te.width!==i.cw||Te.height!==i.ch?(Te.width=i.cw,Te.height=i.ch):Te.getContext("2d").clearRect(0,0,i.cw,i.ch),u.dry(Te.getContext("2d")),It(G,Te),Ft=!1)}function Nt(i,u){t.bindTexture(t.TEXTURE_2D,ye),tt||(t.bindFramebuffer(t.READ_FRAMEBUFFER,H),t.framebufferTexture2D(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,G,0),t.copyTexImage2D(t.TEXTURE_2D,0,t.RGBA8,0,0,i.width,i.height,0),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),At.set(ye,[i.width,i.height]),tt=!0);try{for(const[q,J,de,fe]of u)t.pixelStorei(t.UNPACK_SKIP_PIXELS,q),t.pixelStorei(t.UNPACK_SKIP_ROWS,J),t.texSubImage2D(t.TEXTURE_2D,0,q,J,de,fe,t.RGBA,t.UNSIGNED_BYTE,i)}finally{t.pixelStorei(t.UNPACK_SKIP_PIXELS,0),t.pixelStorei(t.UNPACK_SKIP_ROWS,0)}}let mt;function Pt(i){t.isContextLost()||(mt=null,Ye=null,r.traceError=String(i),console.warn("Folio is using precomputed lighting",i),t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,m.width,m.height),xe())}function Tt(i,u,q,J=Se.frame(i)){const de=w(i.night,r.soft);if(de.forEach(oe),!de.every(h=>re.has(h)))return!r.ready||St!==i||Ye!==u.mask?(Ee(),!1):!0;const[fe,$,Ie,pe,ct,Re,gt]=de.map(h=>re.get(h)),Ge=i.unit,nt=i.W*Ge,Ke=i.H*Ge,Et=J.aperture[2]>0;Pe(i.cw,i.ch);const Lt=[r.soft,r.side,r.fill,i.night,nt,Ke,i.cw,i.ch,J.key].join("/"),Ze=Ye!==u.mask||Lt!==ot||St!==i||_e!==i.marks.length;Ze&&(r.scenes++,ot=Lt,Ye!==u.mask&&(It(be,u.mask),Ye=u.mask,L.crown&&(t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.generateMipmap(t.TEXTURE_2D))));const xt=Bt!==u.ink||u.dirty||St!==i,bt=u.strips,ft=u.dry?ye:G;xt||Ft&&!u.dry?(tt=Ft=!!u.dry,mt?.deferDry||st(i,u),It(ft,u.ink),Bt=u.ink,u.dirty=!1):bt&&Nt(u.ink,bt),u.strips=i.nibRects=null;const Gt=St!==i;St=i;const Xe=q.filter(h=>h.I>.01&&i.clay.selected.has(h.k)).slice(0,6),jt=[];for(let h=0;h<i.marks.length;h++){const l=i.marks[h],k=L.paint(i,l),y=i.clay.positions.get(l),O=i.voices.get(l),B=l.el?.__pose,M=B?.lift??O?.lift??0,R=B?.glow??O?.I??0,v=y.x-l.x,g=y.y-l.y,S=M||R||Math.abs(v)>.001||Math.abs(g)>.001,_=S||L.production?L.height(i,M,R):0;S&&jt.push({id:l.id,z:M,gain:R,dx:v,dy:g,height:_});const j=Xe.length?Xe.findIndex(A=>A.k===l):-1,E=j<0?0:Xe[j].I,ke=k.type,Le=L.crown&&k.kind===3?0:k.kind,T=L.crown&&ke===0&&Le===0?[1,.49,.185]:k.lamp;if(j>=0){const A=4*j;Oe[A]=y.x*Ge,Oe[A+1]=y.y*Ge,Oe[A+2]=_t(l.M*Ge,Le,i.grip),Oe[A+3]=_,Ct.set(T,A),Ct[A+3]=E,k.secondLamp?pt.set(k.secondLamp,A):pt[A+3]=0}const C=h*ne;K[C]=y.x*Ge,K[C+1]=y.y*Ge,K[C+2]=l.M*Ge,K[C+3]=ke,K[C+4]=l.x*Ge,K[C+5]=l.y*Ge,K[C+6]=_,K[C+7]=R,K.set(T,C+8),K[C+11]=E,K.set(k.rgb,C+12),K[C+15]=Le,K.set(k.other,C+16),K[C+19]=k.axis,K.set(k.ink,C+20),K[C+23]=k.mini?-k.width:k.width}r.study=J,r.material=L.paint,r.active=jt,r.lamps=Xe.map(h=>h.k.id),r.count=i.marks.length;let it=nt,We=Ke,yt=0,Qe=0,a=Ze||Gt;if(mt){_e=i.marks.length;try{if(mt({s:i,p:u,study:J,key:Lt,instances:K,mask:be,print:G,shown:ft,strips:bt,fieldStop:gt,lens:Re,reprint:xt,scene:Ve,fb:ce,prepare:W,ensureDry:st})!==!1)return!0}catch(h){return Pt(h),Tt(i,u,q,J)}}function p(h,l){const k=h[l+2]*(h[l+11]>0?6.2:3.2);it=Math.min(it,h[l]-k),We=Math.min(We,h[l+1]-k),yt=Math.max(yt,h[l]+k),Qe=Math.max(Qe,h[l+1]+k)}if(!Ze){for(let h=0;h<i.marks.length*ne;h+=ne)for(let l=h;l<h+ne;l++)if(K[l]!==vt[l]){p(vt,h),p(K,h),a=!0;break}}if(bt)for(const[h,l,k,y]of bt)it=Math.min(it,(h-1)*nt/i.cw),We=Math.min(We,(l-1)*Ke/i.ch),yt=Math.max(yt,(h+k+1)*nt/i.cw),Qe=Math.max(Qe,(l+y+1)*Ke/i.ch);const c=Ze||xt||yt>it&&Qe>We;if(!c&&!i.printChanged)return!0;if(!Ze&&!xt&&Xe.length)for(let h=0;h<i.marks.length*ne;h+=ne)K[h+11]>0&&p(K,h);vt.set(K.subarray(0,i.marks.length*ne)),_e=i.marks.length;function D(h,l){const{id:k,at:y}=h;gt&&(h===ie||h===Q)&&(l.fieldStop=gt),t.useProgram(k),t.uniform2f(y("extent"),nt,Ke),h===ie&&L.crown&&window.IntervalFolioLit?.bindPrint?.(t,i,y),t.uniform1f(y("side"),r.side),t.uniform1f(y("night"),Number(i.night)),t.uniform1f(y("fill"),r.fill),L.crown&&(h===ie||h===Q)&&t.uniform1i(y("gripChart"),i.grip?1:0),t.uniform2f(y("pixels"),i.cw,i.ch),t.uniform4fv(y("target"),J.aperture),Et&&(t.uniform3fv(y("source"),J.source),t.uniform2fv(y("aim"),J.aim),t.uniform1f(y("unit"),Ge));let O=0;for(const[B,M]of Object.entries(l))t.activeTexture(t.TEXTURE0+O),t.bindTexture(t.TEXTURE_2D,M),t.uniform1i(y(B),O++)}function W(h){if(t.bindBuffer(t.ARRAY_BUFFER,we),t.bufferSubData(t.ARRAY_BUFFER,0,K,0,i.marks.length*ne),h||(t.enable(t.SCISSOR_TEST),t.scissor(Math.floor(it*i.cw/nt),Math.floor((Ke-Qe)*i.ch/Ke),Math.ceil((yt-it)*i.cw/nt)+1,Math.ceil((Qe-We)*i.ch/Ke)+1)),!Et)dt=!1;else if(h||!dt||a||Be!==i.cw||et!==i.ch){const l=h||!dt||Be!==i.cw||et!==i.ch;if(l&&!h&&t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.FRAMEBUFFER,X),(Be!==i.cw||et!==i.ch)&&(Be=i.cw,et=i.ch,t.bindTexture(t.TEXTURE_2D,Ue),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,i.cw,i.ch,0,t.RGBA,t.UNSIGNED_BYTE,null),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Ue,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))throw Error("Invalid visibility buffer");t.clearColor(1,1,1,1),t.clear(t.COLOR_BUFFER_BIT),t.bindVertexArray(Rt),t.enable(t.BLEND),t.blendFunc(t.ZERO,t.SRC_COLOR),D(ze,{}),t.uniform1f(ze.at("span"),6.2),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,i.marks.length),t.disable(t.BLEND),t.bindVertexArray(null),r.draws++,l&&!h&&t.enable(t.SCISSOR_TEST),dt=!0}t.bindFramebuffer(t.FRAMEBUFFER,ce),D(ie,{fibre:fe,illumination:$,seen:Ue,printInk:ft}),r.overhead&&t.uniform1i(ie.at("directOnly"),0),t.drawArrays(t.TRIANGLES,0,3),t.bindVertexArray(Rt),t.enable(t.BLEND),t.blendFuncSeparate(t.ZERO,t.SRC_COLOR,t.ZERO,t.ONE),D(P,{shadows:Ie}),t.uniform1f(P.at("span"),z.reach),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,i.marks.length),r.overhead&&Et&&(t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),t.bindVertexArray(null),D(ie,{fibre:fe,illumination:$,seen:Ue,printInk:ft}),t.uniform1i(ie.at("directOnly"),1),t.drawArrays(t.TRIANGLES,0,3),r.draws++,t.bindVertexArray(Rt)),Xe.length&&(ut(i.marks,Xe.length,i.grip),t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),D(Me,{lens:Re,fibre:fe,printInk:ft}),t.uniform1f(Me.at("span"),9.7),t.uniform1i(Me.at("activeOnly"),1),t.uniform1i(Me.at("litCount"),Xe.length),t.uniform4fv(Me.at("lamps[0]"),Oe),L.crown&&(t.uniform4fv(Me.at("secondLamps[0]"),pt),t.uniform1fv(Me.at("blockerTypes[0]"),lt)),t.uniform4fv(Me.at("blockers[0]"),Ce),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,i.marks.length),r.draws++),t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE_MINUS_SRC_ALPHA),D(Q,{skin:pe,aux:ct,glyphs:be,illumination:$,...L.crown?{printInk:ft}:{}}),t.uniform1f(Q.at("span"),z.span),r.overhead&&t.uniform1f(Q.at("satin"),Number(r.soft)),t.uniform1i(Q.at("litCount"),Xe.length),Xe.length&&(t.uniform4fv(Q.at("lamps[0]"),Oe),t.uniform4fv(Q.at("energy[0]"),Ct),L.crown&&(t.uniform4fv(Q.at("secondLamps[0]"),pt),t.uniform1fv(Q.at("blockerTypes[0]"),lt)),gt&&t.uniform4fv(Q.at("blockers[0]"),Ce)),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,i.marks.length),t.disable(t.BLEND),t.bindVertexArray(null),t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.FRAMEBUFFER,null),r.draws+=3}if(W(Ze||xt||i.printChanged),D(qe,{plate:Ve}),(c||i.printChanged)&&t.generateMipmap(t.TEXTURE_2D),c&&!Ze&&!xt&&!i.printChanged){const h=r.overhead?Math.log2(Math.max(1,13*i.cw/nt))+1.45:Math.log2(i.cw/950)+5,l=2*Math.pow(2,Math.ceil(h));t.enable(t.SCISSOR_TEST),t.scissor(Math.floor(it*i.cw/nt)-l,Math.floor((Ke-Qe)*i.ch/Ke)-l,Math.ceil((yt-it)*i.cw/nt)+2*l+1,Math.ceil((Qe-We)*i.ch/Ke)+2*l+1)}return t.drawArrays(t.TRIANGLES,0,3),r.draws++,t.disable(t.SCISSOR_TEST),r.mode="precomputed",r.spp=L.trace?0:z.spp,r.motionSpp=0,!0}if(await Promise.all(w(d,!1).map(i=>s.get(i))),!t.isContextLost()){const i=document.createElement("canvas");if(i.width=i.height=32,i.getContext("2d").clearRect(0,0,32,32),L.trace&&!r.board?.nib){Te=document.createElement("canvas"),Te.width=1024,Te.height=96;const fe=Te.getContext("2d"),$=fe.createLinearGradient(0,48,1024,48);for(let pe=0;pe<36;pe++)$.addColorStop(pe/35,"rgba(73,67,58,"+(.9+.09*Math.sin(pe))+")");const Ie=new Path2D;Ie.moveTo(0,48);for(let pe=1;pe<=240;pe++)Ie.lineTo(pe*4,48+8*Math.sin(.1*pe));for(let pe=240;pe>=0;pe--)Ie.lineTo(pe*4,50+8*Math.sin(.1*pe));Ie.closePath(),fe.save(),fe.fillStyle=$,fe.globalAlpha=.75,fe.fill(Ie),fe.restore()}const u={x:16,y:16,M:12,type:1},q={k:u,I:.8,lift:0};Tt({W:32,H:32,cw:32,ch:32,unit:1,night:d,host:i,marks:[u],voices:new Map([[u,q]]),clay:{positions:new Map([[u,u]]),selected:new Map([[u,{id:7,lamp:[1,.4,.1]}]])}},{mask:i,ink:Te||i},[q],{aperture:[16,16,15,15],aim:[1,0],source:[0,-4,45],window:[16,16,16,16],key:"warm"});const de=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);for(t.flush();!t.isContextLost()&&t.clientWaitSync(de,0,0)===t.TIMEOUT_EXPIRED;)await new Promise(requestAnimationFrame);if(t.deleteSync(de),!t.isContextLost()&&t.getError()!==t.NO_ERROR)throw Error("Studio initialization failed");r.draws=r.scenes=r.spp=r.count=0,r.lamps=[],r.active=[],r.study=null}return L.trace&&L.trace({gl:t,canvas:m,program:U,texture:F,parallel:V,control:r,src:L.crown,fail:Pt,current:i=>b===i&&r.enabled&&r.ready&&mt&&!r.lost}).then(i=>{if(t.isContextLost())return;mt=i;const u=r.board;i&&u?.ready&&u.study&&!u.jam&&!u.nib&&!u.inkMotion&&!u.studyMove&&!r.active.length&&(u.geoDirty=!0,u.geoSig=u.inkKey=""),xe()},Pt),{frame:Tt}}z.production||Z()})((function(L,z){"use strict";const I=new Map([[1,0],[0,1],[2,2],[1.25,3]]),o=new WeakMap,Ae=new WeakMap,ve=([n,d,t])=>[n/255,d/255,t/255];function ge(n){if(!n.host?.isConnected||!(n.grip||n.svg?.matches("svg.udf-neck"))||n.host.closest("[hidden],[data-question],.iv-ln-fig-predict"))return!1;if(n.jam)return!!n.host.closest(".iv-jam-neck");const d=n.host.closest(".iv-place-fretboard");if(n.host.__udf?.scene?.question)return!1;if(!d)return!!L.production;const t=Ae.get(n),x=n.host.__udf?.scene;return t&&t.scene===x&&t.marks===n.marks&&t.sheet===n.sheetInk?!0:d.querySelector(".iv-ln-predict,.iv-ig-guess:not(.is-ok,.is-miss)")?!1:(Ae.set(n,{scene:x,marks:n.marks,sheet:n.sheetInk}),!0)}function Ee(n,d){return!!n.sheetInk&&I.has(d.type)&&d.M>0&&!d.el?.__n?.hidden&&n.clay.selected.has(d)&&n.clay.positions?.has(d)}function xe(n,d,t,x){return x("fw-visit")?3:x("k-target")?7:n.splitInk?5:x("p-b")||t==="other"?2:x("is-small")||t==="rest"?1:x("is-mini")||x("k-ghost")||x("is-dim")||x("fb-ghost-under-triad")?2:x("is-open")||x("is-available")||x("k-chromatic")||x("fb-custom-off")||x("fb-live-twin")||x("t-pn")&&!x("k-tonic")||!n.glass&&n.el?6:d.id===9?4:x("p-a")||x("p-ab")?0:d.id===8?d.band?2:1:0}function Fe(n,d){const t=o.get(d);if(t&&t.night===n.night)return t;const x=n.clay.selected.get(d),V=X=>!!d.el?.classList.contains(X),s=I.get(d.type),re=V("fw-visit")?"visit":V("k-target")?"target":globalThis.IntervalMarks?.roleOf(d.el?.__n)||"tone",oe=xe(d,x,re,V),w=n.night&&s===0&&oe===0,F=w?4:oe,U=V("is-mini")||V("is-small"),ie=n.night?[46,43,39]:[250,247,240],P=n.night?[225,219,208]:[37,34,31],Q=s===0&&n.night?[30,26,23]:[255,246,233],qe=ve(w&&(!d.fill||d.fill[0]<140)?[232,224,208]:d.fill||ie),ze=ve(w?[26,22,19]:d.ink||(F===0?Q:P)),Me=d.skc||x.edge||d.ink||P,Ve=ve(d.splitInk||Me),be=d.splitInk?d.splitAxis:0,G=Math.min(.35,Math.max(.055,(d.sw||1.5)/d.M));let ye=x.lamp,Ue;if(z&&(F===0&&s===0||F===3)&&(ye=[1,.997,.985]),F===5){const X=Ve.map(Be=>Math.pow(Be,2.2)),H=Math.max(.025,...X);L.crown?Ue=[...X.map(Be=>.14+.86*Be/H),be]:ye=ye.map((Be,et)=>(Be+.14+.86*X[et]/H)*.5)}const ce={...x,type:s,kind:F,rgb:qe,other:Ve,ink:ze,axis:be,mini:U,width:G,lamp:ye,secondLamp:Ue,role:re,night:n.night};return o.set(d,ce),ce}function r(n,d,t,x){if(n.matches(".udf-n-label,.udf-n-sub")&&n.childElementCount&&n.getStartPositionOfChar)try{const V=[];let s=0;for(const re of n.childNodes){if(re.localName!=="tspan"||re.childElementCount||x(re)!==t||re.hasAttribute("rotate")||re.getAttribute("aria-hidden")==="true")break;const oe=getComputedStyle(re);if(oe.fill!==d.fill||oe.fillOpacity!==d.fillOpacity||oe.stroke!==d.stroke)break;const w=[oe.fontStyle,oe.fontWeight,oe.fontSize,oe.fontFamily].join(" ");for(const F of re.textContent){const U=n.getStartPositionOfChar(s);V.push([F,U.x,U.y,w]),s+=F.length}}if(V.length&&s===n.getNumberOfChars())return V}catch{}}function Z(n,d,t){const x=n.parentNode;if(d.die=n.getAttribute("class")||"",t&&(d.glyphs=t),x.classList.contains("udf-n-ring")&&(d.die+=" ring"),x.classList.contains("udf-ribbon")&&x.classList.contains("is-active")&&(d.die+=" active"),x.classList.contains("udf-link")&&(d.die+=" "+x.getAttribute("class"),x.__inkSpan&&n.matches(".udf-link-a,.udf-link-b"))){const[V,s]=x.__inkSpan,re=s.x-V.x,oe=s.y-V.y,w=Math.hypot(re,oe);if(w>0){const F=x.classList.contains("k-unison")?(n.classList.contains("udf-link-a")?2.225:-2.225)/w:0,U=ie=>ie.x-oe*F+","+(ie.y+re*F);d.shape=["M"+U(V)+"L"+U(s)],d.span=w}}}function f(n,d){const{Afterlight:t,Studio:x}=window.IntervalFolio.afterlight;if(d&&n.jam&&x.cast(null,null,n,n.unit,n.night),d&&n.clayMarks===n.marks&&n.pcNight===n.night||!d&&!n.clayMarks)return;const V=new Set(d?n.marks.map(s=>s.el):[]);for(const s of n.clayMarks||[])s.el&&!V.has(s.el)&&(s.el.classList.remove("fo-lit"),s.el.removeAttribute("data-glaze"));n.clayMarks=d?n.marks:null,n.clayDrawn=d?new Set(n.marks):null,n.pcNight=n.night;for(const s of V)s&&!s.classList.contains("fo-lit")&&s.classList.add("fo-lit");n.host.toggleAttribute("data-room",d),t.legend(n,d)}return{...L,eligible:ge,supported:Ee,paint:Fe,engraving:r,record:Z,legend:f}})((function(){const wt=(function(){"use strict";const z=matchMedia("(prefers-reduced-motion: reduce)");function e(ae,Se){return!Se||z.matches||ae.host.closest('.udf-reduced,[data-motion="reduce"]')?.6:Math.max(0,.6+Se)}return{production:!0,height:e}})();return wt.trace=async function(z){"use strict";const{gl:e,canvas:ae,program:Se,texture:se,parallel:m,control:b,current:le,fail:Y,src:I}=z,o=()=>new Promise(requestAnimationFrame),Ae=await fetch(I.room);if(!Ae.ok)throw Error("Missing studio radiance");const ve=await new Response(Ae.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();if(ve.byteLength!==1024*512*4)throw Error("Incomplete studio radiance");const ge=new AbortController;let Ee=performance.now(),xe=b.board;const Fe=()=>{Ee=performance.now()};for(const a of["pointerdown","keydown","hashchange","visibilitychange"])window.addEventListener(a,Fe,{capture:!0,passive:!0,signal:ge.signal});try{do{if(await new Promise(a=>setTimeout(a,Math.max(100,1500-(performance.now()-Ee)))),e.isContextLost()||b.lost)return;(xe!==b.board||!b.ready||!ae.isConnected||document.hidden)&&(xe=b.board,Fe())}while(performance.now()-Ee<1500)}finally{ge.abort()}const r=performance.now(),Z=Se(I.vertex,I.shader),f=Se(I.vertex,I.unpack),n=Se(I.vertex,I.expose),d=Se(I.vertex,I.film),t=I.basis?Se(I.vertex,I.basis):null;for(const{id:a}of[Z,f,n,d]){for(;m&&!e.isContextLost()&&!e.getProgramParameter(a,m.COMPLETION_STATUS_KHR);)await o();if(!e.getProgramParameter(a,e.LINK_STATUS))throw Error([e.getProgramInfoLog(a),...e.getAttachedShaders(a).map(p=>e.getShaderInfoLog(p))].join(" "))}const x=.22,V=Math.hypot(1,x),s=Z.at,re=e.createBuffer(),oe=e.getUniformBlockIndex(Z.id,"Geometry");e.uniformBlockBinding(Z.id,oe,0);const w=new Float32Array(4096),F=new Float32Array(4096);e.bindBuffer(e.UNIFORM_BUFFER,re),e.bufferData(e.UNIFORM_BUFFER,w.byteLength,e.DYNAMIC_DRAW),e.bindBufferBase(e.UNIFORM_BUFFER,0,re);const U=new Float32Array(2048),ie=e.createBuffer();e.uniformBlockBinding(Z.id,e.getUniformBlockIndex(Z.id,"Inscriptions"),1),e.bindBuffer(e.UNIFORM_BUFFER,ie),e.bufferData(e.UNIFORM_BUFFER,U.byteLength,e.DYNAMIC_DRAW),e.bindBufferBase(e.UNIFORM_BUFFER,1,ie);function P(a,p){e.activeTexture(e.TEXTURE0+a),e.bindTexture(e.TEXTURE_2D,p)}const Q=se();for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,a,e.NEAREST);e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,1024,512,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(ve)),e.useProgram(Z.id),e.uniform1i(s("marchSteps"),44),e.uniform1i(s("bounces"),4),e.uniform1i(s("branches"),2),e.uniform1i(s("normalAxes"),3),e.uniform1i(s("guideSteps"),10);for(const[a,p]of["previous","glyphs","printInk","probe","controlFrame","fieldStop","foot"].entries())e.uniform1i(s(p),a);e.uniform1i(s("previousShare"),7),e.uniform1i(s("controlShare"),8),e.uniform1i(s("exposurePair"),10),e.uniform1i(s("grid"),11),e.uniform1i(s("basisDry"),12),e.uniform1i(s("basisEmit"),13),e.uniform1i(s("useGrid"),0);for(const[a,p]of Object.entries({noteStops:2.25,tiltY:x,stockDepth:1,diffuser:1}))e.uniform1f(s(a),p);const qe=new Float32Array([1,1,1,1,1,1,0,0]),ze=1024,Me=se(),Ve=e.createFramebuffer();for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,a,e.NEAREST);if(e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,ze,ze),e.bindFramebuffer(e.FRAMEBUFFER,Ve),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Me,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete Crown tile");e.useProgram(f.id),e.uniform1i(f.at("tile"),9),e.useProgram(n.id),e.uniform1i(n.at("printInk"),2),e.uniform1i(n.at("paperShare"),7),e.uniform1f(n.at("tiltY"),x);const be=Array.from({length:4},()=>se()),G=be.slice(0,3).map(()=>e.createFramebuffer()),ye=new Float32Array(24),Ue=be.map(()=>se()),ce=[e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1];let X,H,Be,et,dt,Rt,we=0,ne=[],K,Oe,Ct,Ce=!1,pt,lt=!1,_t=[],ut=0;const Ye=a=>typeof a.id=="string"&&a.id.startsWith("visit:");function Bt(a){let p=2166136261;for(const c of String(a))p=Math.imul(p^c.charCodeAt(0),16777619);return p=Math.imul(p^p>>>16,2146121005),p=Math.imul(p^p>>>15,2221713035),p^=p>>>16,[(p&65535)/65536,(p>>>16)/65536]}function St(a,p){if(!(a===X&&p===H)){X=a,H=p;for(const[c,D]of be.entries())if(P(0,D),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,a,p,0,e.RGBA,e.HALF_FLOAT,null),P(7,Ue[c]),e.texImage2D(e.TEXTURE_2D,0,e.RGB10_A2,a,p,0,e.RGBA,e.UNSIGNED_INT_2_10_10_10_REV,null),c!==3&&(e.bindFramebuffer(e.FRAMEBUFFER,G[c]),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,D,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,Ue[c],0),e.drawBuffers(ce),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete Crown target");e.uniform2f(s("resolution"),a,p),b.traceSize=[a,p]}}const ot=1216,_e=1088;let vt,Pe,At=!1;b.pairHits=0,b.pairCaptures=0;const It=e.createTexture();e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,It);for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,a,e.NEAREST);for(const a of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,a,e.CLAMP_TO_EDGE);e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32UI,64,17);const Te=new Int32Array(64),tt=new Int32Array(64),Ft={data:new Uint32Array(1088*4),bounds:[0,0,1,1],cell:[1,1],valid:0},st={data:new Uint32Array(1088*4),bounds:[0,0,1,1],cell:[1,1],valid:0,sig:""};let Nt="";function mt(a,p,c){let D=1e9,W=1e9,h=-1e9,l=-1e9,k=!1;for(let v=0;v<c;v++){const g=4*v,S=p[g],_=p[g+1],j=p[g+2];if(_<-1e5||j<=0)continue;k=!0;const E=1.25*j+1;S-E<D&&(D=S-E),S+E>h&&(h=S+E),_-E<W&&(W=_-E),_+E>l&&(l=_+E)}if(!k){a.valid=0;return}const y=Math.max(.001,(h-D)/64),O=Math.max(.001,(l-W)/16),B=1/y,M=1/O,R=a.data;for(let v=0;v<1088;v++){const g=4*v;R[g]=c,R[g+1]=0,R[g+2]=0,R[g+3]=0}Te.fill(c),tt.fill(0);for(let v=0;v<c;v++){const g=4*v,S=p[g],_=p[g+1],j=p[g+2];if(_<-1e5||j<=0)continue;const E=1.25*j+.02*y,ke=1.25*j+.02*O,Le=Math.max(0,Math.floor((S-E-D)*B)),T=Math.min(63,Math.floor((S+E-D)*B)),C=Math.max(0,Math.floor((_-ke-W)*M)),A=Math.min(15,Math.floor((_+ke-W)*M));v<Te[T]&&(Te[T]=v),v+1>tt[Le]&&(tt[Le]=v+1);for(let ee=C;ee<=A;ee++)for(let te=Le;te<=T;te++){const me=4*((ee+1)*64+te);v<R[me]&&(R[me]=v),v+1>R[me+1]&&(R[me+1]=v+1)}}for(let v=62;v>=0;v--)Te[v+1]<Te[v]&&(Te[v]=Te[v+1]);for(let v=1;v<64;v++)tt[v-1]>tt[v]&&(tt[v]=tt[v-1]);for(let v=0;v<64;v++){const g=4*v;R[g]=Te[v],R[g+1]=tt[v]}for(let v=64;v<1088;v++){const g=4*v;R[g]>R[g+1]&&(R[g]=0,R[g+1]=0)}a.bounds[0]=D,a.bounds[1]=W,a.bounds[2]=B,a.bounds[3]=M,a.cell[0]=h,a.cell[1]=l,a.valid=1}function Pt(a,p){e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,It),a.valid&&Nt!==p&&(e.texSubImage2D(e.TEXTURE_2D,0,0,0,64,17,e.RGBA_INTEGER,e.UNSIGNED_INT,a.data),Nt=p),e.uniform4fv(s("gridBounds"),a.bounds),e.uniform2fv(s("gridCell"),a.cell),e.uniform1i(s("useGrid"),a.valid)}const Tt=e.createTexture();e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,Tt);for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D_ARRAY,a,e.NEAREST);for(const a of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D_ARRAY,a,e.CLAMP_TO_EDGE);e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA32F,1,1,6);let i,u,q,J=null,de=!1,fe=!0,$=null,Ie=!0;b.basisHits=0,b.basisCaptures=0;function pe(){if(de)return!0;if(Ie||!t||m&&!e.getProgramParameter(t.id,m.COMPLETION_STATUS_KHR))return!1;if(!e.getProgramParameter(t.id,e.LINK_STATUS))return Ie=!0,!1;const a=t.at;e.useProgram(t.id),e.uniformBlockBinding(t.id,e.getUniformBlockIndex(t.id,"Geometry"),0),e.uniformBlockBinding(t.id,e.getUniformBlockIndex(t.id,"Inscriptions"),1),e.uniform1i(a("marchSteps"),44),e.uniform1i(a("bounces"),4),e.uniform1i(a("branches"),2),e.uniform1i(a("normalAxes"),3),e.uniform1i(a("guideSteps"),10);for(const[p,c]of["previous","glyphs","printInk","probe","controlFrame","fieldStop","foot"].entries())e.uniform1i(a(c),p);e.uniform1i(a("previousShare"),7),e.uniform1i(a("controlShare"),8),e.uniform1i(a("grid"),11);for(const[p,c]of Object.entries({noteStops:2.25,tiltY:x,stockDepth:1,diffuser:1}))e.uniform1f(a(p),c);return e.uniform1fv(a("bulb[0]"),qe),e.useProgram(Z.id),de=!0,fe=!0,!0}b.basisReady=()=>pe();function ct(a,p,c,D,W,h,l,k,y,O,B){if(!pe()||Ce||l!==2||!c.length||c.length>6||c.length*4!==p||!ne.length)return 0;const M=[+k];for(let T=0;T<c.length;T++){const C=c[T],A=1024+4*C;if(F[A+1]!==D[T]||F[A]!==0)return 0;M.push(C,a[4*T],a[4*T+1],a[4*T+2])}const R=k?Ge(y):[],v=M.concat(a.slice(p),W,h,...ye.subarray(0,4*c.length),R).join(",");if(v===J?.id)return e.uniform3i(s("pairOrigin"),J.x,J.y,_e),e.uniform1i(s("wetPair"),+k),e.uniform1i(s("inkBands"),R.length/4),k&&e.uniform4fv(s("bands[0]"),R),b.basisHits++,5;let g=X,S=H,_=0,j=0;for(const[T,C,A,ee]of ne)g=Math.min(g,T),S=Math.min(S,C),_=Math.max(_,T+A),j=Math.max(j,C+ee);if((_-g>ot||j-S>_e)&&!k)return 0;if(!q){if(e.getParameter(e.MAX_TEXTURE_SIZE)<ot)return Ie=!0,0;e.activeTexture(e.TEXTURE0+12),i=se();for(const C of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,C,e.NEAREST);e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,ot,_e),u=e.createTexture(),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,u);for(const C of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D_ARRAY,C,e.NEAREST);for(const C of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D_ARRAY,C,e.CLAMP_TO_EDGE);e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA32F,ot,_e,6),q=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,q);const T=[];for(let C=0;C<6;C++){const A=e.COLOR_ATTACHMENT0+C;e.framebufferTextureLayer(e.FRAMEBUFFER,A,u,0,C),T.push(A)}if(e.drawBuffers(T),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE||e.getError()!==e.NO_ERROR)return e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(q),q=null,e.deleteTexture(i),i=null,e.deleteTexture(u),u=null,P(12,Q),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,Tt),Ie=!0,0;e.bindFramebuffer(e.FRAMEBUFFER,null)}P(12,i),e.uniform1i(s("wetPair"),+k),e.uniform1i(s("inkBands"),R.length/4),k&&e.uniform4fv(s("bands[0]"),R),e.uniform3i(s("pairOrigin"),g,S,_e),e.uniform1i(s("pairMode"),2),e.uniform1i(s("litCount"),0);for(const T of ne)gt(2,(we-1)%2,-1,2,T,3,g,S);e.uniform1i(s("litCount"),c.length),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,Tt);const E=t.at;if(e.useProgram(t.id),fe&&$){const{s:T,study:C,W:A,H:ee,count:te,zMax:me}=$;e.uniform2f(E("resolution"),X,H),e.uniform2f(E("extent"),A,ee),e.uniform1i(E("count"),te),e.uniform1f(E("night"),Number(T.night)),e.uniform1i(E("gripChart"),T.grip?1:0),e.uniform1f(E("keySide"),b.side),e.uniform1f(E("softGlaze"),Number(b.soft)),e.uniform1f(E("fillStops"),b.fill),e.uniform1f(E("unit"),T.unit),e.uniform4fv(E("target"),C.aperture),e.uniform2fv(E("aim"),C.aim),e.uniform3fv(E("source"),C.source),e.uniform1f(E("zMax"),me),fe=!1}e.uniform1f(E("reach"),O),e.uniform1f(E("lowest"),B),e.uniform1i(E("litCount"),c.length),e.uniform1iv(E("emitters[0]"),c),e.uniform3fv(E("spectra[0]"),W),e.uniform4fv(E("secondLamps[0]"),ye),e.uniform2fv(E("lampPhase[0]"),h),e.uniform1i(E("moving"),Re),e.uniform4fv(E("regions[0]"),a),e.uniform1i(E("wetPair"),+k),e.uniform1i(E("inkBands"),R.length/4),k&&e.uniform4fv(E("bands[0]"),R),e.uniform3i(E("pairOrigin"),g,S,_e),e.uniform4fv(E("gridBounds"),st.bounds),e.uniform2fv(E("gridCell"),st.cell),e.uniform1i(E("useGrid"),st.valid),e.bindFramebuffer(e.FRAMEBUFFER,q);const ke=Math.min(ot,X-g),Le=Math.min(_e,H-S);e.viewport(0,0,ke,Le),e.enable(e.SCISSOR_TEST);for(const[T,C,A,ee]of ne){const te=Math.max(g,T),me=Math.max(S,C),He=Math.min(g+ke,T+A),je=Math.min(S+Le,C+ee);He>te&&je>me&&(e.scissor(te-g,me-S,He-te,je-me),e.drawArrays(e.TRIANGLES,0,3),b.draws++)}return e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,X,H),e.useProgram(Z.id),P(12,i),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,u),e.uniform3i(s("pairOrigin"),g,S,_e),e.uniform1i(s("wetPair"),+k),e.uniform1i(s("inkBands"),R.length/4),k&&e.uniform4fv(s("bands[0]"),R),J={id:v,x:g,y:S},b.basisCaptures++,5}let Re=0;function gt(a,p,c,D,[W,h,l,k]=[0,0,X,H],y=0,O=0,B=0){e.uniform1i(s("pass"),c),e.uniform1i(s("batches"),D),P(0,be[p]),P(7,Ue[p]);const M=y===3?O:Pe?.x,R=y===3?B:Pe?.y,v=Math.min(y?M+ot:X,W+l),g=Math.min(y?R+_e:H,h+k);for(let S=Math.max(0,h);S<g;S+=ze)for(let _=Math.max(0,W);_<v;_+=ze){const j=Math.min(ze,v-_),E=Math.min(ze,g-S);if(e.bindFramebuffer(e.FRAMEBUFFER,Ve),e.viewport(0,0,j,E),e.uniform2i(s("tileOrigin"),_,S),e.drawArrays(e.TRIANGLES,0,3),y){e.activeTexture(e.TEXTURE0+(y===3?12:10)),e.copyTexSubImage2D(e.TEXTURE_2D,0,_-M,S-R+(y===2?_e:0),0,0,j,E),b.draws++;continue}e.bindFramebuffer(e.FRAMEBUFFER,G[a]),e.viewport(_,S,j,E),e.useProgram(f.id),e.uniform2i(f.at("tileOrigin"),_,S),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(Z.id),b.draws+=2}}function Ge(a){const p=[],c=[.5,.5,1,1];if(!a.nibPoses?.size||a.inkMotion)return c;for(const D of a.sheetInk.entries){const W=D.string&&a.nibPoses.get(D.lane);if(!W)continue;const{g:h,f:l}=W,[k,y,O,B]=D.shape,[M,R,v,g,S,_]=D.xf,j=l?h.P(h.wire(l),h.lane(D.lane)):{x:k,y},E=3/a.dpr+1.6/a.unit,ke=(Le,T,C,A,ee)=>{const te=Math.abs(C-Le)*.5+(k===O?ee:0),me=Math.abs(A-T)*.5+(y===B?ee:0);p.push((M*(C+Le)*.5+v*(A+T)*.5+S)/a.W,(R*(C+Le)*.5+g*(A+T)*.5+_)/a.H,(Math.abs(M)*te+Math.abs(v)*me+E)/a.W,(Math.abs(R)*te+Math.abs(g)*me+E)/a.H)};l&&ke(k,y,j.x,j.y,D.width),ke(j.x,j.y,O,B,.24*h.ss+6)}return p.length&&p.length<=48&&p.every(Number.isFinite)?p:c}function nt(a,p,c,D,W,h,l,k,y){const O=D[0];if(At||Ce||l!==2||!c.length||c.length*4!==p||!ne.length)return 0;const B=[+k];for(let g=0;g<c.length;g++){const S=c[g],_=1024+4*S;if(D[g]!==O||F[_+1]!==O||F[_]!==0)return 0;B.push(S,a[4*g],a[4*g+1],a[4*g+2])}const M=k?Ge(y):[],R=B.concat(a.slice(p),W,h,...ye.subarray(0,4*c.length),M).join(",");if(R!==Pe?.id){if(O<.3)return 0;let g=X,S=H,_=0,j=0;for(const[E,ke,Le,T]of ne)g=Math.min(g,E),S=Math.min(S,ke),_=Math.max(_,E+Le),j=Math.max(j,ke+T);if((_-g>ot||j-S>_e)&&!k)return 0;if(!vt){if(e.getParameter(e.MAX_TEXTURE_SIZE)<2*_e)return At=!0,0;e.activeTexture(e.TEXTURE0+10),vt=se();for(const E of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,E,e.NEAREST);if(e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,ot,2*_e),e.getError()!==e.NO_ERROR)return e.deleteTexture(vt),vt=null,P(10,Q),At=!0,0}Pe={id:R,x:g,y:S,level:O,wet:+k,dry:!1},e.uniform1i(s("wetPair"),+k),e.uniform1i(s("inkBands"),M.length/4),k&&e.uniform4fv(s("bands[0]"),M),e.uniform3i(s("pairOrigin"),g,S,_e),e.uniform1f(s("pairLevel"),O)}else{if(Pe.dry)return e.uniform1i(s("wetPair"),Pe.wet),e.uniform1i(s("inkBands"),M.length/4),k&&e.uniform4fv(s("bands[0]"),M),e.uniform3i(s("pairOrigin"),Pe.x,Pe.y,_e),e.uniform1f(s("pairLevel"),Pe.level),b.pairHits++,4;Pe.dry=!0}const v=Pe.dry?2:1;e.uniform1i(s("pairMode"),v),Pe.dry&&e.uniform1i(s("litCount"),0);for(const g of ne)gt(2,(we-1)%2,-1,2,g,v);return Pe.dry&&e.uniform1i(s("litCount"),c.length),b.pairCaptures++,Pe.dry?4:3}function Ke(a){const p=[];for(const[h,l,k,y]of a){const O=Math.max(0,h),B=Math.max(0,l),M=Math.min(X,h+k),R=Math.min(H,l+y);O<M&&B<R&&p.push([O,B,M,R])}p.sort((h,l)=>h[1]-l[1]);const c=[...new Set(p.flatMap(([h,,l])=>[h,l]))].sort((h,l)=>h-l),D=[];let W=[];for(let h=1;h<c.length;h++){const l=c[h-1],k=c[h];let y;const O=[];for(const[B,M,R,v]of p)B>=k||R<=l||(y&&M<=y[1]+y[3]?y[3]=Math.max(y[3],v-y[1]):O.push(y=[l,M,k-l,v-M]));W=O.map(B=>{const M=W.find(R=>R[1]===B[1]&&R[3]===B[3]);return M?(M[2]+=B[2],M):(D.push(B),B)})}return D}const Et=12;let Lt=!1,Ze=0;function xt({s:a,scene:p,fb:c,shown:D,print:W,strips:h,prepare:l},k){e.viewport(0,0,ae.width,ae.height),Ze<Et&&(k=null,b.traceWeight=++Ze/Et,Ze<Et&&(l(!0),e.enable(e.BLEND),e.blendColor(0,0,0,b.traceWeight),e.blendFunc(e.CONSTANT_ALPHA,e.ONE_MINUS_CONSTANT_ALPHA))),e.bindFramebuffer(e.FRAMEBUFFER,c),P(0,be[2]),P(2,D),P(7,Ue[2]),e.useProgram(n.id),e.uniform2f(n.at("screen"),ae.width,ae.height),e.uniform2f(n.at("extent"),a.W*a.unit,a.H*a.unit),e.uniform1f(n.at("night"),Number(a.night)),window.IntervalFolioLit.bindPrint(e,a,n.at),a.printChanged&&(k=null);let y=X,O=H,B=0,M=0;const R=k&&(k.length||h);if(R){for(const[g,S,_,j]of k)y=Math.min(y,g),O=Math.min(O,S),B=Math.max(B,g+_),M=Math.max(M,S+j);if(y=Math.floor((y-2)*ae.width/X),O=Math.floor((O-2)*ae.height/H),B=Math.ceil((B+2)*ae.width/X),M=Math.ceil((M+2)*ae.height/H),h)for(const[g,S,_,j]of h)y=Math.min(y,g-1),O=Math.min(O,ae.height-S-j-1),B=Math.max(B,g+_+1),M=Math.max(M,ae.height-S+1);e.enable(e.SCISSOR_TEST),e.scissor(y,O,B-y,M-O)}e.drawArrays(e.TRIANGLES,0,3),Ze<Et&&e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null);const v=we===64&&ae.width===X&&ae.height===H&&!ne.length&&!b.active.length&&!Ce&&!a.inkMotion&&!a.printChanged&&D===W;if(v&&Lt){e.bindFramebuffer(e.READ_FRAMEBUFFER,G[0]),e.blitFramebuffer(0,0,X,H,0,0,X,H,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),P(0,be[2]),b.draws+=2;return}if(P(0,p),e.generateMipmap(e.TEXTURE_2D),e.useProgram(d.id),e.uniform2f(d.at("extent"),a.W*a.unit,a.H*a.unit),R){const g=Math.log2(Math.max(1,13*ae.width/(a.W*a.unit))),S=2**(1+Math.ceil(g+1.45));e.enable(e.SCISSOR_TEST),e.scissor(y-S,O-S,B-y+2*S,M-O+2*S)}e.drawArrays(e.TRIANGLES,0,3),e.disable(e.SCISSOR_TEST),v&&(e.bindFramebuffer(e.DRAW_FRAMEBUFFER,G[0]),e.drawBuffers([ce[0]]),e.blitFramebuffer(0,0,X,H,0,0,X,H,e.COLOR_BUFFER_BIT,e.NEAREST),e.drawBuffers(ce),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),Lt=!0),P(0,be[2]),b.draws+=2}function bt(a){if(a.length){e.bindFramebuffer(e.READ_FRAMEBUFFER,G[(we-1)%2]),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,G[2]);for(const p of ce){e.readBuffer(p),e.drawBuffers(p===ce[0]?[p]:[e.NONE,p]);for(const[c,D,W,h]of a)e.blitFramebuffer(c,D,c+W,D+h,c,D,c+W,D+h,e.COLOR_BUFFER_BIT,e.NEAREST)}e.readBuffer(ce[0]),e.drawBuffers(ce)}}let ft=!1;function Gt(){if(ft=!1,e.getError()!==e.NO_ERROR)throw Error("Invalid Crown frame")}function Xe(a){we>=64||Be||a.s.studyMove||lt&&(a.s.inkMotion||a.s.sheetInk?.signature!==pt)||(Be=requestAnimationFrame(()=>{if(Be=0,!(!le(a.s)||!a.s.ready||!a.s.under.isConnected||a.s.studyMove||e.isContextLost())){if(et&&e.clientWaitSync(et,0,0)===e.TIMEOUT_EXPIRED){Xe(a);return}try{ft&&Gt(),Qe(a,!0)}catch(p){Y(p)}}}))}function jt(a){et&&e.deleteSync(et),et=we<64?e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0):null,Xe(a)}let it,We;function yt(a,p){if(a!==it){it=a,We=new Map;for(const[c,D]of a.entries()){const W=D.el?.dataset,h=+W?.s,l=+W?.f;!Number.isInteger(h)||!Number.isInteger(l)||D.el.classList.contains("m-was")||(We.has(h)||We.set(h,[]),We.get(h).push({index:c,f:l,k:D}))}for(const c of We.values())c.sort((D,W)=>D.f-W.f)}return We.get(p)}function Qe(a,p=!1){const{s:c,p:D,study:W,key:h,instances:l,mask:k,print:y,fieldStop:O,reprint:B}=a,M=c.unit,R=c.W*M,v=c.H*M,g=1.85*Math.max(R,v),S=c===K&&b.mode==="path-traced",_=h!==dt||D.mask!==Rt||c!==K;if(!p&&(cancelAnimationFrame(Be),Be=0,we&&!_&&!B&&!lt&&!ne.length&&!b.active.length)){(a.strips||c.printChanged)&&xt(a,[]),Xe(a);return}e.useProgram(Z.id),e.bindVertexArray(null),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST);const j=c.marks.map((A,ee)=>ee).sort((A,ee)=>l[24*A+4]-l[24*ee+4]);function E(A,ee,te,me,He,je,Je){const ue=l[te+2],De=c.marks[j[ee]],N=v*.5+(He-v*.5)*V,ht=je+(!c.grip&&ue<10&&l[te+15]!==0&&l[te+15]!==3?.096:.41)*ue;A.set([me+ht*(.036+(R*.5-me)/g),N+ht*(x+(v*.5-N)/g),ue,De.type],4*ee),A.set([je,Je,l[te+4],l[te+5]],1024+4*ee)}let ke=_;if(_){const A=c.marks.some(Ye),ee=j.filter(ue=>!Ye(c.marks[ue])).map(ue=>{const De=24*ue,N=c.marks[ue];return[N.id,N.lab?.textContent,N.sub?.textContent,...l.subarray(De+2,De+6),...l.subarray(De+12,De+24)]}).join("|");ke=!(A||Ce)||ee!==Ct||h!==dt||c!==K,Ct=ee,Ce=A,K=c,dt=h,Rt=D.mask;const te=c.cw*c.ch,me=Math.max(1.5,window.devicePixelRatio||1),He=c.jam&&!c.grip?Math.max(me/c.dpr,Math.sqrt(2e6/te)):1,je=Math.min(1,He,Math.sqrt(6e6/te));St(Math.max(1,Math.round(c.cw*je)),Math.max(1,Math.round(c.ch*je))),e.uniform2f(s("extent"),R,v),e.uniform1i(s("count"),j.length),e.uniform1f(s("night"),Number(c.night)),e.uniform1i(s("gripChart"),c.grip?1:0),e.uniform1f(s("keySide"),b.side),e.uniform1f(s("softGlaze"),Number(b.soft)),e.uniform1f(s("fillStops"),b.fill),e.uniform1f(s("unit"),M),e.uniform4fv(s("target"),W.aperture),e.uniform2fv(s("aim"),W.aim),e.uniform3fv(s("source"),W.source);let Je=0;for(const[ue,De]of j.entries()){const N=De*24;E(w,ue,N,l[N+4],l[N+5],.6,0),Ye(c.marks[De])&&(w[4*ue+1]=-1e6),w.set(l.subarray(N+12,N+16),2048+4*ue),w.set(l.subarray(N+16,N+20),3072+4*ue),U.set(l.subarray(N+20,N+24),4*ue),U.set(Bt(c.marks[De].id),1024+4*ue),Je=Math.max(Je,l[N+2])}Oe=1.25*Je+4,e.bindBuffer(e.UNIFORM_BUFFER,ie),e.bufferSubData(e.UNIFORM_BUFFER,0,U),e.uniform1f(s("zMax"),.6*Je+4),mt(Ft,w,j.length),st.sig="",Nt="",$={s:c,study:W,W:R,H:v,count:j.length,zMax:.6*Je+4},fe=!0}if(!p&&(_||B||lt)){const A=c.sheetInk?.signature;ke&&(pt=c.inkMotion?null:A),lt=!!(c.inkMotion||b.active.length||Ce),lt||(A!==pt&&(ke=!0),pt=A)}if((_||ke||!p&&B)&&(Pe=null,J=null,Lt=!1,ut=0),ke&&(we=0,ne=[]),e.viewport(0,0,X,H),P(1,k),P(2,y),(p||!we)&&a.ensureDry(c,D),P(3,Q),P(4,be[3]),P(5,O),P(6,a.lens),P(8,Ue[3]),P(10,vt||Q),P(12,i||Q),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,u||Tt),P(9,Me),e.bindBuffer(e.UNIFORM_BUFFER,re),p||!we){e.uniform1f(s("reach"),Oe),e.bufferSubData(e.UNIFORM_BUFFER,0,w),e.uniform1i(s("litCount"),0),Pt(Ft,"base:"+dt);const A=!we&&!Ze&&(b.active.length||ut),ee=A||p&&b.active.length?Math.max(1,Math.floor(196608/H)):X,te=Math.min(X-ut,ee);if(gt(we%2,1-we%2,we,1,[ut,0,te,H]),ut+=te,ut<X)return e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,ae.width,ae.height),jt(a),!A;ut=0,we++,we===2&&(P(4,be[3]),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,X,H),e.readBuffer(ce[1]),P(8,Ue[3]),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,X,H),e.readBuffer(ce[0])),bt([[0,0,X,H]])}const Le=ne;ne=[];const T=[];function C(A,ee,te,me){T.push(A,ee,te,me);const He=6*te*X/R,je=6*te*H/v;ne.push([Math.floor(A*X/R-He),Math.floor((v-ee)*H/v-je),Math.ceil(He*2)+1,Math.ceil(je*2)+1])}if(b.motionSpp=0,b.active.length||Ce){F.set(w);const A=[],ee=[],te=[],me=[];let He=0,je=!1,Je=.6;for(const[ue,De]of j.entries()){const N=De*24,ht=l[N],Ut=l[N+1],Dt=l[N+2];if(l[N+11]>0){const rt=4*A.length,Mt=b.material(c,c.marks[De]).secondLamp;Mt?ye.set(Mt,rt):ye[rt+3]=0,A.push(ue),ee.push(l[N+8],l[N+9],l[N+10]),te.push(l[N+11]),me.push(...Bt(c.marks[De].id))}const $e=c.marks[De];if(!l[N+7]&&Math.abs(l[N+6]-.6)<1e-4&&!Ye($e)){if(ht===l[N+4]&&Ut===l[N+5])continue;const rt=c.clay.positions.get($e);if(rt.x===Math.fround($e.x)&&rt.y===Math.fround($e.y))continue}E(F,ue,N,ht,Ut,l[N+6],l[N+7]),Je=Math.min(Je,l[N+6]);const zt=c.clay.positions.get($e);(zt.x!==Math.fround($e.x)||zt.y!==Math.fround($e.y))&&(je=!0);const qt=ht-l[N+4],he=Ut-l[N+5];He=Math.max(He,Math.abs(qt));const Ne=Ye($e)?Dt:Dt+Math.hypot(qt,he)/4.9,at=Math.max(Ye($e)?.22:0,l[N+7],Math.abs(l[N+6]-.6),Math.hypot(qt,he));C(ht,Ut,Ne,at)}if(e.bufferSubData(e.UNIFORM_BUFFER,0,F),e.uniform1f(s("reach"),Oe+2*He),e.uniform1f(s("lowest"),Je),e.uniform1i(s("litCount"),A.length),A.length&&(e.uniform1iv(s("emitters[0]"),A),e.uniform1fv(s("bulb[0]"),te),e.uniform3fv(s("spectra[0]"),ee),e.uniform4fv(s("secondLamps[0]"),ye),e.uniform2fv(s("lampPhase[0]"),me)),T.length){let N=function(he){const Ne=Math.max(0,Math.min(he,1));return Ne*Ne*(3-2*Ne)};const ue=T.length;if(!c.grip&&a.shown!==y&&c.nibPoses?.size)for(const[he,Ne]of c.nibPoses){const at=yt(c.marks,he),rt=at?.find(kt=>kt.k.id===Ne.a.drive?.id)?.k,Mt=at?.find(kt=>kt.f>Ne.f);if(!rt||!Mt)continue;const Ot=24*Mt.index,Xt=l[Ot],Wt=l[Ot+1],Ht=l[Ot+2];if(Math.hypot(Xt-rt.x*M,Wt-rt.y*M)>12*rt.M*M)continue;let Vt=!1;for(let kt=0;kt<ue;kt+=4)Math.hypot(Xt-T[kt],Wt-T[kt+1])+1.2*Ht<4.9*T[kt+2]&&(Vt=!0);!Vt&&T.length<4*256&&C(Xt,Wt,.25*Ht,0)}Re=ne.length,e.uniform1i(s("moving"),Re),ne=Ke(ne),!ke&&!p&&(T.length!==_t.length||T.some((he,Ne)=>Ne%4!==3&&he!==_t[Ne]))&&bt(Le);const De=[];for(let he=0;he<ue;he+=4){let Ne=0;for(let at=0;at<ue;at+=4){if(he===at)continue;const rt=Math.hypot(T[he]-T[at],T[he+1]-T[at+1]),Mt=.5*(T[he+2]+T[at+2]),Ot=N((16-rt/Mt)/4);Ne+=Math.max(c.jam&&c.nib?.5:0,Ot)*N(T[at+3]/.055)}De.push(N(1-Ne)*N((T[he+3]-.055)/.1))}for(let he=0;he<De.length;he++)T[4*he+3]=De[he];e.uniform4fv(s("regions[0]"),T);const ht=12*c.mMed*M,Ut=(Math.ceil(ht*X/R)+1)*(Math.ceil(ht*H/v)+1),Dt=De.some(he=>he>0)?Math.max(2,Math.min(12,Math.floor(18e5/Ut))):2,$e=j.length+":"+ue+":"+T.slice(0,ue).map((he,Ne)=>Ne%4===3?0:Math.round(he*100)).join(",")+":"+Math.round(Je*1e3);$e!==st.sig&&(mt(st,F,j.length),st.sig=$e),Pt(st,"posed:"+$e),P(2,a.shown);let zt=je?0:nt(T,ue,A,te,ee,me,Dt,a.shown!==y,c);!zt&&!je&&(zt=ct(T,ue,A,te,ee,me,Dt,a.shown!==y,c,Oe+2*He,Je)),e.uniform1i(s("pairMode"),zt);const qt=we>=2?-1:c.jam&&c.nib&&!zt?-3:-2;for(const he of ne)gt(2,(we-1)%2,qt,Dt,he);zt&&e.uniform1i(s("pairMode"),0),b.motionSpp=4*Dt}}!T.length&&!ke&&!p&&bt(Le),_t=T,xt(a,_||ke||p||B?null:Le.concat(ne)),_&&(S?ft=!0:Gt()),b.mode="path-traced",b.spp=4*we,jt(a)}return b.traceLinkMs=performance.now()-r,Qe.deferDry=!0,Qe},wt.crown={shader:`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D previous, glyphs, printInk;
uniform vec2 resolution, extent;
uniform vec4 lightFrame; // sheet origin and page dimensions in CSS pixels

layout(std140) uniform Geometry {
  vec4 pieces[256],state[256],paint[256],other[256];
};
layout(std140) uniform Inscriptions { vec4 letters[256], kilnPhase[256]; };
uniform vec4 target;
uniform bool gripChart;
uniform vec2 aim;
uniform vec3 source;
uniform float unit, reach, zMax, night, lowest;
uniform int marchSteps, bounces, branches, normalAxes, guideSteps;
uniform highp usampler2D grid;
uniform vec4 gridBounds;
uniform vec2 gridCell;
uniform int useGrid;

uniform sampler2D fieldStop;
uniform float satin;
vec3 axis(){return normalize(source-vec3(target.xy,0.));}
vec3 pathToLamp(int i,vec3 p){
  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);
  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);
  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);
}
vec3 footprint(vec3 p,vec3 ray){
  // Project through this pupil sample onto the plane of focus. The
  // optical axis remains attached to the musical subject during scroll.
  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;
  vec2 lateral=vec2(-aim.y,aim.x);
  vec2 e=vec2(dot(aim,q),dot(lateral,q));
  vec2 throwDir=normalize(source.xy-target.xy);
  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));
  float eccentricity=min(target.z,target.w)/max(target.z,target.w);
  // Anamorphic gate for a string or diagonal. A compact cue retains
  // more foreshortening along the projected axis of the circular lens.
  e-=.102*eccentricity*localDir*dot(localDir,e);
  vec2 v=e/target.zw;
  float along=dot(v,localDir);
  float r=length(v)/max(.82,1.015-.085*eccentricity*along);
  float meridian=along/max(.08,length(v));
  if(r>=2.1)return vec3(0.);
  return 1.16*textureLod(fieldStop,vec2(r/2.1,.5+.5*meridian),0.).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
uniform int count, litCount, pass, batches;
uniform float softGlaze, fillStops;
uniform float bulb[8];
uniform vec2 lampPhase[8];
uniform sampler2D controlFrame;
uniform int moving;
uniform highp sampler2D exposurePair, basisDry;
uniform highp sampler2DArray basisEmit;
uniform ivec3 pairOrigin;
uniform int pairMode;
uniform bool wetPair;
uniform int inkBands;
uniform vec4 bands[12];
uniform float pairLevel;
// At an antialiased edge, keep separate linear light sums for paper
// and porcelain. Their ratio changes with lamp power. Store both in
// the existing RGBA32F entry, with three more fraction bits than the
// half-float history. Pure materials retain the full float range.
uvec3 compactLight(vec3 v){
  uvec3 bits=floatBitsToUint(max(v,vec3(0.)))+512u;
  return (clamp(bits,uvec3(111u<<23u),uvec3((143u<<23u)-1u))-(111u<<23u))>>10u;
}
vec3 expandedLight(uvec3 v){
  return uintBitsToFloat((v<<10u)+(111u<<23u))*sign(vec3(v));
}
// Each word carries 30 payload bits. Offset the exponent to avoid
// denormals, infinity and NaNs when crossing the float framebuffer.
const uint normalWord=1u<<23u;
vec4 storePair(vec3 body,vec3 sheet,int paperCount,int kept,int missing){
  uint header=uint((missing<<4)+paperCount);
  if(paperCount==0||paperCount==kept)
    return vec4(paperCount==0?body:sheet,uintBitsToFloat(normalWord+header));
  uvec3 a=compactLight(body),b=compactLight(sheet);
  uvec3 lo=(a&32767u)|((b&32767u)<<15u);
  uvec3 hi=(a>>15u)|((b>>15u)<<3u);
  header|=8u|(hi.r<<12u)|(hi.g<<18u)|(hi.b<<24u);
  return uintBitsToFloat(uvec4(lo,header)+normalWord);
}
void readPair(vec4 stored,out vec3 body,out vec3 sheet,out int missing,out float coverage){
  uint header=floatBitsToUint(stored.a)-normalWord;
  int code=int(header&15u);
  missing=int((header>>4u)&255u);
  if(code<=8){
    coverage=float(code);
    body=code==0?stored.rgb:vec3(0.);
    sheet=code==0?vec3(0.):stored.rgb;
  }else{
    coverage=float(code-8);
    uvec3 lo=floatBitsToUint(stored.rgb)-normalWord;
    uvec3 hi=uvec3(header>>12u,header>>18u,header>>24u);
    body=expandedLight((lo&32767u)|((hi&7u)<<15u));
    sheet=expandedLight((lo>>15u)|(((hi>>3u)&7u)<<15u));
  }
}

uniform vec4 regions[256];

layout(location=0) out vec4 outColor;
uniform ivec2 tileOrigin;
uniform highp sampler2D previousShare,controlShare;
uint seed;
float rand(){
  seed = 1664525u*seed+1013904223u;
  uint x=(seed^(seed>>16))*2246822519u;
  return float(x^(x>>13))*(1./4294967296.);
}
vec3 hemisphere(vec3 n){
  float az=rand()*6.283185, z=rand()*2.-1.;
  return normalize(n+vec3(vec2(cos(az),sin(az))*sqrt(1.-z*z),z));
}
const float profile=2., palette=1., density=1.;
uniform vec3 spectra[8];
// Linear RGB. Lengths are measured in token radii. Effective extinction
// includes loss into paths that scatter away from the eye.
vec3 extinction(float kind){
  if(kind==1.)return vec3(.76,2.24,5.26);
  if(kind==0.)return vec3(9.37,6.02,2.89);
  if(kind==2.)return vec3(2.13,6.75,9.21);
  return vec3(9.37,3.02,5.65);
}
vec3 transmitted(float kind,vec2 local,vec3 ray,float depth,float density,float facing){
  // Integrate a broad source at the back face and a short diffuse path.
  // The position below the glaze changes with both slope and optical depth.
  float pathLength=depth/max(.24,-ray.z);
  vec2 exitPoint=local+ray.xy*pathLength;
  vec2 centre=exitPoint-vec2(-.045,.104);
  float radial=dot(centre,centre);
  vec3 tau=extinction(kind)*density;
  vec3 axial=exp(-tau*pathLength);
  vec3 scatter=exp(-tau*(.255+.32*pathLength));
  float disk=exp(-3.71*radial)*(1.-smoothstep(.52,1.1,radial));
  float diffuse=exp(-1.58*dot(local,local));
  float coupling=smoothstep(.01,.69,facing);
  vec3 radiance=axial*disk*(.25+.75*coupling)+scatter*diffuse*.46;
  vec3 lamp=kind==1.?vec3(3.18,2.26,1.28):vec3(1.51,1.66,1.52);
  return lamp*radiance*(.36+.64*facing);
}

// Unit radius. The plane of the sheet stays fixed. E is the control.
float clayEdge(vec2 p,float kind,float profile){
  if(kind==1. || kind>2.5)return length(p)-1.;
  bool pillow=profile>1.5;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=pillow?.305:.217;
    float apothem=pillow?.902:.916;
    vec2 side=vec2(-.8660254,.5);
    a.x*=pillow?.911:.955;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=pillow?.918:.907;
  float r=pillow?.477:.352;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=pillow?.875:.858;
    r=pillow?.376:.264;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}
vec3 clayPigment(float kind,float palette,vec3 ivory){
  if(kind==1.)return ivory;
  if(kind==0.)return vec3(.517,.046,.018);
  if(kind==2.){
    if(palette<1.5)return vec3(.011,.157,.099);
    if(palette<2.5)return vec3(.834,.414,.052);
    return vec3(.022,.021,.024);
  }
  return vec3(.014,.061,.284);
}

float outline(vec2 p,float kind){
  if(profile>.5)return clayEdge(p,kind,profile);
  if(kind==1. || kind>2.5)return length(p)-1.;
  vec2 a=abs(p);
  if(kind==1.25) return max(a.y,dot(a,vec2(.8660254,.5)))-.95;
  if(kind==2.) a=abs(vec2(p.x+p.y,p.x-p.y)*.707107);
  vec2 b=a-vec2(kind==0.?.73:.765);
  return length(max(b,0.))+min(max(b.x,b.y),0.)-(kind==0.?.17:.125);
}
// Orthographic scene in CSS pixels, z=0 at the surface of the printed sheet.
uniform int emitters[8];
// Map to the original face at the top of the incision. The recess
// is physical, so the floor moves relative to its mouth under a tilted ray.
uniform float tiltY, stockDepth, diffuser;
uniform sampler2D probe;
float signedCut(vec2 p,vec4 k,vec4 st){
  vec2 uv=(st.zw+p*k.z)/extent;
  float px=k.z*float(textureSize(glyphs,0).x)/extent.x;
  
  float footprint=max(1.,px*.021);
  return (textureLod(glyphs,uv,log2(footprint)).b-.5)*2.*footprint/px;
}
float object(vec3 xyz,vec4 k,vec4 st,int materialID){
  vec3 p=vec3(xyz.xy-k.xy,xyz.z-st.x)/k.z;
  float edge=outline(p.xy,k.w);
  if(!gripChart&&k.z<10.&&paint[materialID].w!=0.&&paint[materialID].w!=3.){
    vec2 chip=vec2(edge,abs(p.z-.048)-.048)+.014;
    return k.z*(length(max(chip,0.))+min(max(chip.x,chip.y),0.)-.014);
  }
  float roll=smoothstep(-.437,.0,edge);
  float toe=1.-smoothstep(.015,.092,p.z);
  // Gentle convex crown, rounded sides and a short refractory foot.
  float crown=.389+.070*(1.-dot(p.xy,p.xy))-.044*roll*roll;
  float r=mix(.069,.137,smoothstep(.08,.21,p.z));
  if(edge<-.12&&p.z>.25&&abs(p.z-crown)<.032){
    float cut=signedCut(p.xy,k,st);
    crown-=.017*smoothstep(-.017,.018,cut);
  }
  vec2 d=vec2(edge+.024*toe,max(p.z-crown,-p.z))+r;
  return k.z*(length(max(d,0.))+min(max(d.x,d.y),0.)-r);
}

int intersect(vec3 ro,vec3 rd,inout float farT, bool anyHit){
  int id=-2;
  if(rd.z<-.00001 && -ro.z/rd.z<farT){farT=-ro.z/rd.z;id=-1;}
  vec3 inv=1./(rd+vec3(1.e-8));
  float z0=-ro.z*inv.z, z1=(zMax-ro.z)*inv.z;
  float tLo=clamp(min(z0,z1),0.,farT),tHi=clamp(max(z0,z1),0.,farT);
  float x0=ro.x+rd.x*tLo,x1=ro.x+rd.x*tHi;
  float y0=ro.y+rd.y*tLo,y1=ro.y+rd.y*tHi;
  float xMin=min(x0,x1),xMax=max(x0,x1);
  float yMin=min(y0,y1),yMax=max(y0,y1);
  int startI=0,endI=count;
  if(useGrid!=0){
    if(xMax<gridBounds.x||xMin>gridCell.x||yMax<gridBounds.y||yMin>gridCell.y)return id;
    int bx0=clamp(int(floor((xMin-gridBounds.x)*gridBounds.z)),0,63);
    int bx1=clamp(int(floor((xMax-gridBounds.x)*gridBounds.z)),0,63);
    int by0=clamp(int(floor((yMin-gridBounds.y)*gridBounds.w)),0,15);
    int by1=clamp(int(floor((yMax-gridBounds.y)*gridBounds.w)),0,15);
    if(bx0==bx1&&by0==by1){
      uvec4 cell=texelFetch(grid,ivec2(bx0,by0+1),0);
      startI=int(cell.x);endI=int(cell.y);
    }else{
      startI=int(texelFetch(grid,ivec2(bx0,0),0).x);
      endI=int(texelFetch(grid,ivec2(bx1,0),0).y);
    }
  }
  for(int i=startI;i<endI;i++){
    if(pieces[i].x>xMax+reach) break;
    if(pieces[min(i+7,endI-1)].x<xMin-reach){i+=7;continue;}
    vec4 k=pieces[i];
    if(k.y+1.25*k.z<yMin||k.y-1.25*k.z>yMax)continue;
    vec4 st=state[i];
    vec3 box=vec3(k.xy,st.x+.30*k.z);
    vec3 m=(box-ro)*inv, w=vec3(1.25,1.25,.30)*k.z*abs(inv);
    vec3 a=m-w,b=m+w;
    float t=max(0.,max(max(a.x,a.y),a.z)),end=min(farT,min(min(b.x,b.y),b.z));
    if(t>end)continue;
    for(int j=0;j<marchSteps;j++){
      float sd=object(ro+t*rd,k,st,i);
      if(sd<.002){
        id=i;farT=t;
        if(anyHit)return id;
        break;
      }
      t+=sd*(k.z*resolution.x/extent.x>30.?.52:(profile>.5&&k.w!=1.&&k.w<2.5)?.59:.93);
      if(t>end)break;
    }
  }
  return id;
}
vec3 surfaceNormal(vec3 p,vec4 k,vec4 st,int id){
  vec3 g=vec3(0.),h=vec3(.035,0.,0.);
  for(int j=0;j<normalAxes;j++){
    g[j]=object(p+h,k,st,id)-object(p-h,k,st,id);
    h=h.zxy;
  }
  return normalize(g);
}
float grain(vec2 p){
  vec3 v=fract(p.xyx*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z)-.5;
}

float valueNoise(vec2 p){
  vec2 base=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(grain(base),grain(base+vec2(1,0)),f.x),
             mix(grain(base+vec2(0,1)),grain(base+vec2(1)),f.x),f.y);
}
float pulp(vec2 p){
  vec2 slant=mat2(.80,-.6,.6,.8)*p;
  return .54*valueNoise(p*2.5)+.32*valueNoise(slant*vec2(1.24,6.3))
        +.28*valueNoise(slant*vec2(6.7,.98))+.24*valueNoise(p*10.2);
}
uniform float noteStops;
// One finite diffuser under the clay. The centre sees the source directly,
// the shoulder receives a broader scattered component and a grazing return.
// This runs in linear light, before the fixed film curve.
vec3 throughClay(float kind,vec2 pos,vec3 ray,float thickness,float rho,
                 float cosine,float rim,float pigmentGrain){
  bool ivory=kind==1.;
  vec2 q=pos+ray.xy*thickness/max(.36,-ray.z)-vec2(-.04,.085);
  float rr=dot(q,q);
  float radial=dot(pos,pos);
  vec3 dye=extinction(kind)*rho;
  vec3 unscattered=exp(-dye*thickness/max(.36,-ray.z));
  vec3 scattered=exp(-dye*(.31+.068*radial));
  float footprint=(1.-smoothstep(.13,1.04,rr));
  float disk=footprint*(.48+2.87*exp(-6.2*rr));
  float wrap=(.81+.14*cosine)*(1.-.80*rim);
  vec3 source=ivory?vec3(1.68,.86,.31):vec3(.60,.62,.68);
  vec3 light=(unscattered*disk+scattered*.51*exp(-1.96*radial))*source*wrap;
  float roll=smoothstep(.09,.67,rim)*(1.-smoothstep(.68,1.,rim));
  light*=mix(vec3(1.),exp(-dye*.12),smoothstep(.18,.96,radial));
  light+=exp(-dye*.33)*(.059*roll+.013*rim);
  return light*(1.+.114*pigmentGrain)*(.18+.82*cosine);
}
float gain(float x){return x*(.80+.20*x);}
vec3 filamentTint(float x){float c=1.-smoothstep(.06,.88,x);return vec3(1.+.14*c,1.-.10*c,1.-.38*c);}
vec3 noteGain(float intensity,float power){
  return exp2(power)*gain(intensity)*filamentTint(intensity);
}
vec3 inlayLight(vec2 pos){
  return vec3(1.,.832,.62)*(.37+.81*exp(-2.74*dot(pos,pos)));
}

// Studio coordinates are in board units with +y down. A rectangular
// diffuser, parallel to the page, seen by both shadows and specular rays.
const float pi=3.14159265;
uniform float keySide;
// A large finite window and a small shaded lamp share the studio probe.
// The tilt of the page and the position of the light have separate controls.
// Same daylight slopes as the live shader, opposite Y convention. Trace
// actual intersections on the luminous plane, with one opaque mullion.
// Distances in radius / 13 units. A finite reading lamp faces the board.
const float dp = 13./15.;
vec3 windowCentre(){
  if(night>.5)return vec3(extent*.5,0.)+vec3(.52*keySide,-.44,1.)*(1e5*dp);
  return vec3(extent*.5,0.)+vec3(.69225*keySide,-.85486,1.)*(1e5*dp);
}
mat3 basis(){
  vec3 axis=windowCentre()-vec3(extent*.5,0.);
  vec3 normal=normalize(axis);
  vec3 right=normalize(cross(vec3(0.,1.,0.),normal));
  return mat3(right,cross(normal,right),normal);
}
vec2 lampSize(){
  if(night>.5)return vec2(.22)*length(windowCentre()-vec3(extent*.5,0.));
  return vec2(.287,.178)*length(windowCentre()-vec3(extent*.5,0.));
}
vec3 windowRadiance(vec2 uv){
  if(night>.5)return length(uv)<=1.?12.5*vec3(1.,.794,.547):vec3(0.);
  float slope=uv.x*.287;
  if(max(abs(uv.x),abs(uv.y))>1.||(slope>-.091&&slope<-.044))return vec3(0.);
  return 9.*vec3(.94,.966,1.);
}
vec3 roomLight(vec3 p,vec3 d){
  mat3 axes=basis();
  float toward=dot(d,axes[2]);
  if(toward<.00001)return vec3(0.);
  vec3 fromCentre=p-windowCentre();
  float t=-dot(fromCentre,axes[2])/toward;
  if(t<=0.)return vec3(0.);
  return windowRadiance((transpose(axes)*(fromCentre+t*d)).xy/lampSize());
}

vec3 studio(vec3 dir){
  vec2 uv=vec2(atan(dir.y,-keySide*dir.x)/(2.*pi)+.48,acos(clamp(dir.z,-1.,1.))/pi);
  vec4 rgbe=textureLod(probe,uv,0.)*255.;
  vec3 hdr=rgbe.rgb*exp2(round(rgbe.a)-136.);
  // Flag the brightest downlights. The main source is sampled explicitly.
  vec3 light=min(hdr,vec3(3.5))*vec3(.65,.67,.72)+vec3(.035,.04,.048);
  // Cool light from the open side of the room, visible to bounced rays too.
  float flag=(1.-smoothstep(.018,.044,abs(dir.z-.219)))*
             (1.-smoothstep(.30,.46,abs(dir.y+.22)))*step(.1,-keySide*dir.x);
  
  return light*mix(vec3(1.),vec3(.31,.42,.62),night)+vec3(1.8,2.1,2.55)*flag;
}
vec3 strip(vec3 dir){
  vec3 horizon=normalize(vec3(keySide,-.89,.93));
  vec3 tangent=normalize(cross(horizon,vec3(0.,0.,1.)));
  vec2 glass=vec2(dot(dir,tangent),dot(dir,cross(tangent,horizon)));
  float pane=step(.74,dot(dir,horizon))*(1.-smoothstep(.44,.47,abs(glass.x)))*
    (1.-smoothstep(.114,.134,abs(glass.y)));
  pane*=.12+.88*smoothstep(.012,.022,abs(glass.x-.19));
  pane*=.23+.77*smoothstep(.012,.022,abs(glass.x+.17));
  return pane*mix(vec3(16.2,16.0,15.5),vec3(11.5,10.2,9.0),night);
}

vec3 microReflection(vec3 V,vec3 N,float alpha,vec2 u,float f0,out float weight){
  vec3 T=normalize(cross(abs(N.z)<.96?vec3(0,0,1):vec3(0,1,0),N));
  mat3 frame=mat3(T,cross(N,T),N);
  vec3 v=transpose(frame)*V;
  vec3 w=normalize(vec3(alpha*v.xy,max(.001,v.z)));
  vec3 a=w.z<.99999?normalize(vec3(-w.y,w.x,0.)):vec3(1,0,0);
  vec3 b=cross(w,a);
  float az=2.*pi*u.x;
  vec2 disk=sqrt(u.y)*vec2(cos(az),sin(az));
  disk.y=mix(sqrt(max(0.,1.-disk.x*disk.x)),disk.y,.5+.5*w.z);
  vec3 m=a*disk.x+b*disk.y+w*sqrt(max(0.,1.-dot(disk,disk)));
  vec3 H=frame*normalize(vec3(alpha*m.xy,max(.00001,m.z)));
  vec3 L=reflect(-V,H);
  float nv=max(.0001,v.z),nl=max(.0001,dot(N,L));
  float gv=sqrt(1.+alpha*alpha*(1./(nv*nv)-1.));
  float gl=sqrt(1.+alpha*alpha*(1./(nl*nl)-1.));
  weight=(f0+(1.-f0)*pow(clamp(1.-dot(V,H),0.,1.),5.))*(1.+gv)/(gv+gl);
  if(dot(N,L)<=0.||v.z<=0.)weight=0.;
  return L;
}
// Exact projected solid angle / pi of a disk parallel to a flat receiver.
// A stochastic visibility ray accounts for other pieces. The underside
// lives just below the moving foot, so it cannot light a resting piece.
// A second filter on the same source. w is the layout's signed axis,
// independent of the eye, key light and order in which voices started.
uniform vec4 secondLamps[6];
float acrossSplit(vec2 localPoint,float orientation){
  return orientation==2.?localPoint.y:orientation*localPoint.x;
}
vec3 exitDye(vec3 first,vec4 second,vec2 point,float blur){
  if(second.w==0.)return first;
  float fraction=smoothstep(-blur,blur,acrossSplit(point,second.w));
  return mix(first,second.rgb,fraction);
}
// Project the receiving point back onto the turned foot. The narrow
// refracted field retains a little more detail than the opal side wall.
vec3 footDye(vec3 first,vec4 second,vec2 receiver,float lift){
  return exitDye(first,second,normalize(receiver),.13+.38*lift);
}

// The same offset and .455-radius core used by the foot integration.
// An exit through a thin wall sees a larger solid angle of the core and
// a shorter path in the clay. Integrate the finite height into the width
// of the lobe. Keep the pattern in die coordinates as the eye moves.
float wallTransmission(vec2 at){
  float path=max(.18,length(at-vec2(.063,.072))-.455);
  return clamp(.349/(.088+path*path)*exp(3.38*(.55-path)),.30,1.85);
}

// A die travels .6 sheet units to its seat. The opening visible through
// the turned foot narrows as the air gap closes. Measure the distance
// from the outline so the four corners and split seam stay registered.
float seated(float clearance){
  return 1.-smoothstep(0.,.6,clearance);
}
vec2 focusedPoint(vec2 point,float gap,float seat){
  return point*(1.+.22*seat*max(0.,gap)/max(.01,length(point)));
}
// The emitting strip recedes under the lip as the die seats. Its lower
// edge is fixed relative to the foot. Never compress a thin printed chip.
float apertureScale(float clearance){
  return 1.-.24*seated(clearance);
}
// A baffled underside emits as cos²(theta). On parallel paper its kernel
// is proportional to h^4/(r²+h²)^3. Integrating over a half plane yields
// .5 + .25*s*(3-s²), s=x/sqrt(x²+h²). Approximate a finite disk by
// projecting to its rim outside the footprint and broadening with gap.
// At large distance 3*pi/16 recovers the disk's first moment (the two
// semicircle centroids are +/-4a/(3*pi)). The whole-disk power is exact.
vec3 diskDye(int j,bool paper,vec3 v,vec2 toLight,float a){
  vec4 second=secondLamps[j];
  if(second.w==0.)return spectra[j];
  if(!paper)return exitDye(spectra[j],second,(toLight-v.xy)/a,.11);
  float r=length(v.xy);
  float f=min(1.,a/max(.0001,r));
  float x=acrossSplit(-v.xy,second.w)*f;
  float gap=max(0.,r-a)*(.58905+.571*f);
  float s=x*inversesqrt(x*x+v.z*v.z+gap*gap);
  return mix(spectra[j],second.rgb,.5+.25*s*(3.-s*s));
}

vec3 castFrom(int j,int id,vec3 ro,vec3 n,vec3 albedo,float ink,vec2 u){
  int index=emitters[j];
  if(index==id)return vec3(0.);
  vec4 piece=pieces[index];
  vec2 motion=state[index].xy;
  float a=piece.z*(piece.w==1.?.85:piece.w==2.?.74:.78);
  float z=motion.x-.035;
  vec3 v=vec3(piece.xy,z)-ro;
  if(v.z<=.001||dot(v.xy,v.xy)>piece.z*piece.z*100.)return vec3(0.);
  float phi=2.*pi*u.x;
  vec3 toLight=v+vec3(a*sqrt(u.y)*vec2(cos(phi),sin(phi)),0.);
  float r=length(toLight);
  vec3 d=toLight/r;
  float limit=r-.018;
  
  if(id>=0&&dot(n,d)<=0.)return vec3(0.);
  if(z>=lowest-.01&&intersect(ro,d,limit,true)!=-2)return vec3(0.);
  float g;
  if(id<0){
    float b=dot(v,v)-a*a;
    float h2=v.z*v.z;
    float inv=inversesqrt(b*b+4.*a*a*h2);
    float uniformDisk=.5*(1.-b*inv);
    // A shallow baffle attenuates oblique light. For radiance varying
    // as cos^2(theta), the irradiance is Q/2 - h/4 dQ/dh where Q
    // is the uniform disk integral. No outline-based falloff.
    g=max(0.,.5*(uniformDisk+a*a*h2*(2.*h2-b)*inv*inv*inv));
    // First-order relief of the paper. Use the centre for the slope.
    g*=clamp(dot(n,v)/v.z,.37,1.63);
  }else{
    g=a*a*max(0.,dot(n,d))*d.z*d.z*d.z/(r*r);
  }
  vec3 color=diskDye(j,id<0,v,toLight.xy,a);
  vec3 watts=noteGain(bulb[j],noteStops)*mix(8.2,44.,night)*exp(-.40*(density-1.));
  // Printed pigment absorbs much of the underlight. Keep reflective
  // coverage continuous at the antialiased boundary of the stroke.
  vec3 stockResponse=albedo+night*.008;
  
  return color*watts*stockResponse*g;
}

// The diffuser exits through a narrow ground band above the foot. Sample
// azimuth at the receiver and height on this actual contour. Projected
// solid angle is cos(elevation) d(elevation) d(azimuth), so no inverse
// square approximation or centre-to-centre visibility test is needed.
const float guideBottom=.086, guideHeight=.153;
// The lens atlas integrates wavelength-dependent Snell refraction and
// Fresnel losses at the turned foot. Its twelve planes are linear in lift.
uniform sampler2D foot;
vec3 transmittedFoot(vec4 k,vec2 offset,float lift){
  vec2 uv=.5-offset/5.2;
  if(any(greaterThan(abs(uv-.5),vec2(.49))))return vec3(0.);
  float row=clamp(lift/.195,0.,1.)*11.;
  float col=k.w==1.?0.:k.w==0.?1.:k.w==2.?2.:3.;
  vec2 x=(uv+vec2(col,floor(row)))/vec2(4.,12.);
  vec3 a=textureLod(foot,x,0.).rgb;
  vec3 b=textureLod(foot,x+vec2(0.,1./12.),0.).rgb;
  return mix(a*a,b*b,fract(row));
}
vec3 guideLight(int j,float cosineZ,vec2 exitPoint){
  // The recessed opening has a lip. It passes light towards neighbouring
  // glaze and the page, but screens the filament from a near-normal eye.
  float aperture=(1.-smoothstep(.55,.93,abs(cosineZ)))*wallTransmission(exitPoint);
  vec3 dye=exitDye(spectra[j],secondLamps[j],exitPoint,.17);
  return dye*noteGain(bulb[j],noteStops)*mix(2.7,6.25,night)*aperture;
}
// Both the projector and neighbouring markers illuminate the same finish.
// The caller supplies the source's angular sampling width in radians.
vec3 surfaceBRDF(vec3 n,vec3 V,vec3 L,vec3 clay,float rough,float coat,float arc){
  float nl=dot(n,L);
  if(nl<=0.)return vec3(0.);
  vec3 brdf=clay/pi;
  if(coat>0.){
    // GGX with Smith masking. The view ray can be either the camera
    // or a ray that has already reflected from a different piece.
    vec3 H=normalize(V+L);
    float nv=max(.0001,dot(n,V)),nh=max(0.,dot(n,H));
    // Convolve the microfacet lobe with the angular footprint subtended
    // by a sampling interval. Keep it normalised on very glossy edges.
    float a2=rough*rough+.009*arc*arc;
    float f=1.+nh*nh*(a2-1.);
    float distribution=a2/(pi*f*f);
    float smith=.5/(nl*sqrt(a2+(1.-a2)*nv*nv)+nv*sqrt(a2+(1.-a2)*nl*nl));
    float fresnel=coat+(1.-coat)*pow(clamp(1.-dot(V,H),0.,1.),5.);
    brdf+=vec3(distribution*smith*fresnel);
  }
  return brdf;
}
vec3 sideCast(int j,int id,vec3 p,vec3 n,vec3 V,vec3 clay,float rough,float coat,vec2 u){
  int index=emitters[j];
  if(index==id)return vec3(0.);
  vec4 k=pieces[index];
  vec2 offset=(k.xy-p.xy)/k.z;
  float distanceXY=length(offset);
  if(distanceXY<.01||distanceXY>=6.)return vec3(0.);
  // The cone bounds the whole rounded silhouette, including a diamond
  // tip. March its cross-section to get the actual projected chord.
  float arc=asin(min(1.,(k.w==1.?1.:1.16)/distanceXY));
  float angle=(2.*u.x-1.)*arc;
  vec2 axis=offset/distanceXY;
  vec2 ray=axis*cos(angle)+vec2(-axis.y,axis.x)*sin(angle);
  float t=max(0.,distanceXY-1.17);
  for(int i=0;i<guideSteps;i++){
    float edge=outline(ray*t-offset,k.w);
    if(edge<.0004)break;
    t+=edge*.97;
    if(t>distanceXY)return vec3(0.);
  }
  if(t<.001||outline(ray*t-offset,k.w)>.007)return vec3(0.);
  // Thin printed chips have a .096-high wall. Aim below their top,
  // otherwise every sample of their light misses the emitter itself.
  bool chip=!gripChart&&k.z<10.&&paint[index].w!=0.&&paint[index].w!=3.;
  float band=chip?.058:guideHeight*apertureScale(state[index].x);
  float z=(state[index].x-p.z)/k.z+(chip?.019:guideBottom)+band*u.y;
  vec3 toward=vec3(ray*t,z);
  float d=length(toward);
  vec3 L=toward/d;
  float nl=dot(n,L);
  if(nl<=0.)return vec3(0.);
  // Check the nearest real surface along this particular light path.
  // Another crown can obscure part of the strip, or all of it.
  float limit=(d+.022)*k.z;
  if(intersect(p,L,limit,false)!=index)return vec3(0.);
  float omega=2.*arc*band*t*t/(d*d*d);
  // The finite aperture also has vertical extent. Convolve the polished
  // return over that angle to avoid isolated mirror hits in a short pass.
  float spread=band*t/(d*d);
  // Integrate the reflected strip over its projected width. A glossy
  // shoulder resolves a short coloured arc even at eight camera rays.
  float width=sqrt(rough*rough+.032*spread*spread+.013*arc*arc);
  vec3 brdf=surfaceBRDF(n,V,L,clay,width,coat,arc);
  // Each visible strip sample sees one point on the moving emitter.
  // A reflection can span the seam or lose just one half to a blocker.
  vec2 exitPoint=ray*t-offset;
  vec3 incident=guideLight(j,L.z,exitPoint)*(omega*nl);
  if(id<0){
    float lift=state[index].x/k.z;
    // Weight the baked irradiance by the visible fraction of the foot.
    // The near exit dominates the focused return. The angular weight
    // integrates to one over the sampled arc. Keep a small diffuse tail
    // when a blocker hides the nearest point of a split foot.
    float az=2.*u.x-1.;
    float focusWeight=1.34-1.02*az*az;
    vec2 local=mix(-offset/distanceXY,exitPoint,.36);
    vec3 tint=footDye(spectra[j],secondLamps[j],local,lift);
    float gap=max(0.,outline(-offset,k.w));
    float seat=seated(state[index].x);
    float clearance=smoothstep(.028,.184+.024*seat,gap+.57*lift);
    vec3 focus=chip?vec3(0.):transmittedFoot(k,focusedPoint(offset,gap,seat),lift)*(1.+.22*seat);
    // Retain the actual refracted RGB footprint, including the separate
    // square corners and the shift in focus as the foot lifts. The guide
    // stays broad while the clearer foot preferentially transmits dye.
    vec3 glass=mix(tint,tint*tint,.36);
    vec3 beam=focusWeight*noteGain(bulb[j],noteStops)*mix(8.4,22.,night);
    // Light from the ground side wall peaks near grazing incidence.
    // Its finite solid angle and the paper cosine still limit the tail.
    float grazing=1.-smoothstep(.08,.34,abs(L.z));
    float side=mix(1.12+.25*grazing,2.46+1.57*grazing,night);
    incident=clearance*(incident*side+focus*glass*beam);
  }else if(coat>0.){
    // A short diffuse return beneath the glaze. Restrict it to the
    // illuminated shoulder using the normal and thickness of this hit.
    vec4 receiver=pieces[id];
    float inset=-outline((p.xy-receiver.xy)/receiver.z,receiver.w);
    // The colour seen through the receiving rim follows its thickness.
    // Keep the return directional and decay it before the engraved bed.
    float inlet=smoothstep(.0,.38,nl)*(1.-smoothstep(.18,.38,inset));
    float skin=exp(-3.9*max(0.,inset))*inlet;
    // The second bounce is filtered by the receiving enamel. Use the
    // same visible path as the glint, never the luminous inlay or label.
    float facingSeat=seated(state[id].x);
    vec3 returnDye=mix(vec3(.12)+.41*sqrt(clay),.075+1.02*sqrt(clay),facingSeat);
    brdf+=returnDye*skin/pi;
    incident*=1.+inlet*mix(.48,1.65,night);
  }
  return incident*brdf;
}

// Positive y runs down the printed page. Perturb only the actual material hit.

vec3 absorption(vec4 ink,float fibre,vec3 stock){
  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));
  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);
  // The meniscus wicks along the existing paper relief. A partly
  // covered edge picks up the grain, a full stroke keeps its silhouette.
  // Use the same sheet-locked fibre for the cast, reflection and print.
  float wick=.069+.74*tooth;
  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);
  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  // Preserve hue in small, saturated strokes. Opaque light inks scatter
  // the incident colour on charcoal stock rather than bleaching the paper.
  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}
// Uncoated stock, in sheet coordinates. The coarse variation is the
// clumping of the pulp. Two finer, differently oriented fibre families
// interrupt it. The same relief drives the normal and the ink transfer.
float paperHeight(vec2 uv){
  vec2 p=mat2(.811,.585,-.585,.811)*uv;
  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;
  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));
  return .31*valueNoise(p*.62)+.37*valueNoise(v*2.85)+.40*lay+
         .26*valueNoise(p*8.4)+.14*valueNoise(uv*17.);
}
vec3 stockColour(){
  return mix(vec3(.80,.735,.643),vec3(.037,.031,.026),night);
}
vec3 printResponse(vec4 mark,float relief){
  // Ink bridges the low points imperfectly. Keep dry gaps modest even
  // for fine fret numbers. The rest of the tooth enters optical dot gain.
  float dry=smoothstep(.09,.49,-relief);
  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a)*smoothstep(.02,.32,mark.a)*.24;
  mark.a=max(0.,mark.a*(1.-.063*dry)-lift);
  return absorption(mark,.94+.26*relief,stockColour());
}

float kiln(vec2 q){
  return .55*valueNoise(q*5.)+.29*valueNoise(q*13.7)+.36*valueNoise(q*32.1)+
    .28*valueNoise(q*83.)+.21*valueNoise(q*138.);
}
// Mapped porcelain is partly transmitting. Its thin coloured skin sits
// above a dark cavity, so only a fraction of the room light returns.
// Reserve the polished reflection and the lettering for their own paths.
vec3 firedSurface(vec3 pigment,bool opaqueCut){
  return pigment*(opaqueCut?mix(.40,.175,night):.76);
}
// On outlined fretboard notes, the dark clay behind a pale letter
// absorbs both the desk lamp and the internal light. Keep the rim clear.
float outlineReturn(vec2 xy){
  return 1.-.92*night*(1.-smoothstep(.42,.70,length(xy)));
}
// The pale glaze also admits diffuse room fill through its opal backing.
// Integrate the broad field separately from the directional reflection.
// This short path takes up less dye and closes at the rounded edge.
vec3 backingFill(vec3 pigment,float roomFill,float inset){
  vec3 ambientTint=gripChart?vec3(.78,.665,.56):vec3(.54,.423,.325);
  float room=night*roomFill*(target.z>0.?.79:1.);
  return sqrt(max(pigment,vec3(0.)))*ambientTint*(.93*room)*smoothstep(.0,.42,inset);
}

// A single white opal source below the crown. The inlaid inscription is
// translucent through to that source. Surrounding fired clay filters the
// same radiance along longer paths. All distances are in marker radii.
vec3 litPorcelain(vec4 k,vec2 xy,vec3 refracted,float thickness,float inset,
                  float view,float fired,float grain,float cut,float wall,vec2 uv,
                  bool dark,bool decorated,bool reverse,vec3 pigment,bool outlineOnly){
  // Open strings have no inscription. Only the inlaid shoulder transmits
  // light, leaving the centre and the outer edge readable on white paper.
  if(gripChart&&outlineOnly){
    float band=smoothstep(.08,.25,inset)*(1.-smoothstep(.30,.49,inset));
    vec3 dye=k.w==1.?vec3(.29,.144,.044):k.w==0.?vec3(.016,.060,.81):vec3(.69,.052,.009);
    return dye*band*(.65+.35*view)*(1.-.54*wall);
  }
  // The fired cap closes over the diffuser at .126. The engraving
  // removes part of it. Use the refracted path, including at the bevel.
  float depth=max(.035,thickness-.126)/max(.24,-refracted.z);
  vec2 exitPoint=xy+refracted.xy*depth-vec2(.063,.072);
  // Solid angle of the finite diffuser as seen from the refracted hit.
  float h2=depth*depth,area=.455*.455;
  float b=dot(exitPoint,exitPoint)+h2-area;
  float disk=.5*(1.-b*inversesqrt(b*b+4.*area*h2));
  // Integrate the inscription itself over short and long diffusion paths.
  // Mip levels are linear averages of the actual glyph coverage. Small
  // offsets in four directions smooth the wider footprint under the glaze.
  vec2 texel=k.z/extent;
  float pixels=texel.x*float(textureSize(glyphs,0).x);
  float scatterLength=sqrt(depth/.31);
  float lod=log2(max(1.,pixels*(.048+.082*scatterLength)));
  float shortWalk=textureLod(glyphs,uv,lod).b;
  float tightLod=log2(max(1.,pixels*.028));
  float tightWalk=textureLod(glyphs,uv,tightLod).b;
  vec2 r=texel*(.062+.135*scatterLength);
  vec2 a=vec2(.91,.41)*r,c=vec2(-.41,.91)*r;
  float longWalk=.25*(textureLod(glyphs,uv+a,lod+1.4).b+textureLod(glyphs,uv-a,lod+1.4).b+
      textureLod(glyphs,uv+c,lod+1.4).b+textureLod(glyphs,uv-c,lod+1.4).b);
  vec3 lamp=vec3(1.,.956,.876);
  vec3 filterRGB=dark?vec3(.28,.092,.022):
    k.w==2.?vec3(.79,.030,.009):k.w==0.?vec3(.016,.060,.81):vec3(.009,.48,.095);
  if(decorated){
    // A backlit filter passes its own hue even if its diffuse reflection
    // is dark. Bound the open channel separately from the other dyes.
    float peak=max(pigment.r,max(pigment.g,pigment.b));
    vec3 dye=pigment/max(.12,peak);
    filterRGB=max(vec3(.002),reverse?.81*pow(dye,vec3(1.65)):.235*dye);
  }
  // A dense coloured skin over a scattering body. Light that travels
  // sideways through the cap crosses more pigment. A clear inlay leaks
  // into the surrounding body while an opaque engraving absorbs light.
  float rho=clamp(1.+.32*grain+.23*fired,.64,1.36);
  vec3 tau=-log(clamp(filterRGB,.001,1.))*rho;
  float radial=length(exitPoint);
  float run=max(0.,radial-.455);
  float path=length(vec2(run,depth));
  vec3 ballistic=exp(-tau*(.50+1.45*depth));
  vec3 diffuse=exp(-tau*(.67+1.26*path));
  float fill=exp(-1.54*radial*radial);
  float shortReturn=reverse?-.28:.10;
  float longReturn=reverse?-.17:.22;
  vec3 body=ballistic*(.46*disk+shortReturn*shortWalk)+
            diffuse*(.68*fill+longReturn*longWalk);
  body=max(body,vec3(0.));
  // The broader source fills the curved cap. Preserve the dark cut all
  // the way to its wall. Give the transmitting channels more light than
  // the weak ones so the two dyes remain distinct through the shoulder.
  if(reverse){
    vec3 open=filterRGB/max(.01,max(filterRGB.r,max(filterRGB.g,filterRGB.b)));
    float fillGain=1.18+.38*smoothstep(.22,.80,radial);
    // Violet and red transmit less green and need more incident light.
    float lampGain=mix(1.85,1.,smoothstep(.12,.78,open.g));
    body*=fillGain*lampGain*(vec3(.50)+(.94+.40*smoothstep(.18,.81,radial))*open);
    if(!gripChart)body*=1.-.18*smoothstep(.02,.22,shortWalk);
    // The ivory grip has an opaque centre behind the number. Leave
    // the translucent shoulder free to carry the attack.
    if(gripChart)body*=mix(.07,.65,smoothstep(.40,.93,radial));
  }else{
    float radius=length(xy);
    float rimSeat=smoothstep(.06,.48,tightWalk);
    float coreGain=mix(.82,1.12,1.-smoothstep(.15,.88,radius));
    if(decorated){
      vec3 scatter=exp(-tau*(.45+.55*path));
      float green=filterRGB.g/.235;
      body+=(.58+.42*fill)*scatter*(.26+.20*(1.-green));
      body*=coreGain*(1.-.46*rimSeat);
    }else{
      // Let the central diffuser peak at the core and deepen smoothly toward
      // the shoulder. Keep the shadow confined to the carved stroke edge.
      vec3 scatter=exp(-tau*(.45+.55*path));
      float coreScatter=(.58+.42*fill)*(dark?.55:k.w==0.?.42:k.w==2.?.24:.22);
      body+=coreScatter*scatter;
      body*=coreGain*(1.-.52*rimSeat);
    }
    // On smaller chart dies digits sit closer to the rim; keep the core
    // warm while tightening stroke contrast around the numerals.
    if(gripChart)body*=mix(.76,1.,smoothstep(.22,.82,radius))*(1.-.34*rimSeat);
  }
  // Return from the walls of the cut and from the rounded shoulder.
  // Both lose energy at grazing angles. There is no perimeter emitter.
  float escape=(.36+.64*view)*smoothstep(-.015,.225,inset);
  body*=escape*(1.-(reverse?.60:.82)*wall)*max(.45,1.+.34*fired+.10*grain);
  float inlay=exp(-.21*(depth-.31))*(1.+.075*fired+.048*grain);
  // The clear insert reaches white well before the glaze. Diffuse the
  // excess within the plug to reduce flare in the tiny letter openings.
  float clearPath=reverse?0.:(1.34+.58*disk+.18*shortWalk)*inlay*(1.-.22*wall);
  // Keep Vermilion's core bright while giving Day white inlay extra separation.
  if(!gripChart&&!decorated&&k.w==2.){
    body*=1.+.06*night;
    clearPath*=1.+.28*(1.-night);
  }
  if(outlineOnly)body*=outlineReturn(xy);
  return lamp*mix(body,vec3(clearPath),cut);
}

float paperWeight;
bool seesPrint=false;
vec3 path(vec2 point,vec2 jitter,vec2 stratum,vec2 specSample,vec2 castSample){
  vec2 tilt=vec2(.036,tiltY);
  vec2 sheet=point+jitter;
  sheet.y=extent.y*.5+(sheet.y-extent.y*.5)*length(vec2(1.,tiltY));
  
    float focus=1.85*max(extent.x,extent.y);
    vec3 eye=vec3(extent*.5+tilt*focus,focus);
    vec3 rd=normalize(vec3(sheet,0.)-eye);
    vec3 ro=vec3(sheet,0.)+rd*(90./rd.z);
vec3 throughput=vec3(1.),radiance=vec3(0.);
  vec3 specP=ro,specD=rd;
  float specW=0.;
  for(int branch=0;branch<branches;branch++){
    for(int depth=branch;depth<bounces;depth++){
      float distanceToHit=1000.;
      int id=intersect(ro,rd,distanceToHit,false);
      if(id==-2){
        vec3 light=studio(rd)+night*fillStops*vec3(.54,.423,.325);
        if(branch==1&&depth==1)light+=roomLight(ro,rd)+strip(rd);
        radiance+=throughput*light*(target.z>0.?ambient():vec3(1.));
        break;
      }
      vec3 p=ro+rd*distanceToHit;
      vec3 n=vec3(0.,0.,1.),albedo,emission=vec3(0.);
      float rough=0.,glaze=0.,ink=0.,matte=0.;
      if(id==-1){
        // Tooth varies the angle of incidence. Coverage varies where a
        // roller met a high point or failed to reach a hollow.
        vec2 pulpPoint=p.xy*.58;
        float fibre=paperHeight(pulpPoint);
        vec2 stepUV=vec2(.038,0.);
        vec2 dh=vec2(paperHeight(pulpPoint-stepUV)-paperHeight(pulpPoint+stepUV),
                     paperHeight(pulpPoint-stepUV.yx)-paperHeight(pulpPoint+stepUV.yx));
        n=normalize(vec3(dh*stockDepth*1.14,1.));
        vec2 uv=(p.xy+stockDepth*.078*dh)/extent;
        vec4 mark=depth==0?vec4(0.):textureLod(printInk,
          vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY))),0.);
        if(depth==0)paperWeight+=1.;
        else if((pairMode==1||pairMode==2)&&wetPair){
          vec2 hit=vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY)));
          for(int k=0;k<inkBands;k++){
            vec4 box=bands[k];
            if(all(lessThanEqual(abs(hit-box.xy),box.zw))){seesPrint=true;break;}
          }
        }
        albedo=stockColour()*(1.+stockDepth*.26*fibre);
        if(depth>0&&mark.a>.0001){
          mark.a*=1.-smoothstep(.49,.506,max(abs(uv.x-.5),abs(uv.y-.5)));
          albedo*=printResponse(mark,fibre);
        }
      }else{
        vec4 k=pieces[id],st=state[id];
        float kind=paint[id].w;
        bool dark=k.w==1.&&kind==0., ivory=kind>0.;
        vec2 xy=(p.xy-k.xy)/k.z;
        vec2 q=xy+7.42*kilnPhase[id].xy;
        n=surfaceNormal(p,k,st,id);
        float inset=-outline(xy,k.w);
        float sd=signedCut(xy,k,st);
        bool chip=!gripChart&&k.z<10.&&kind!=0.&&kind!=3.;
        float top=chip?smoothstep(.03,.085,(p.z-st.x)/k.z):smoothstep(.16,.28,(p.z-st.x)/k.z);
        float cut=smoothstep(-.004,.010,sd)*top;
        float wall=(1.-smoothstep(.002,.016,abs(sd)))*top;
        float lip=1.-smoothstep(.02,.27,inset);
        float fired=kiln(q);
        // Low-amplitude waviness bends the virtual image of the room.
        vec2 wave=vec2(valueNoise(q*8.8)+.36*valueNoise(q*29.),
                       valueNoise(q.yx*7.1)+.36*valueNoise(q.yx*33.1));
        n=normalize(n+vec3(wave*(dark?.023:.038),0.));
        float view=clamp(dot(-rd,n),0.,1.);
        vec3 through=refract(rd,n,1./1.51);
        float travel=(.045+.042*lip)/max(.35,dot(-through,n));
        vec2 shifted=q+through.xy*travel;
        float grainDepth=kiln(shifted);
        vec3 base=clayPigment(k.w,palette,vec3(1.));
        bool vermilion=!ivory&&k.w==2.;
        if(vermilion)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));
        else if(!ivory&&k.w!=1.)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.52),vec3(.15),night));
        
        base*=exp(-extinction(k.w)*travel*(.75+.55*grainDepth));
        base*=max(.25,1.+(ivory?.29:.81)*grainDepth+(ivory?.14:.35)*fired);
        float edgeFiring=smoothstep(.16,.92,lip)*(.13+.66*smoothstep(.05,.42,grainDepth));
        base=mix(base,vec3(.162,.083,.042),.27*edgeFiring);
        if(dark)base=vec3(.006,.0053,.005)*(1.+.53*fired);
        base*=1.-.41*lip;
        
        // Painted and split glazes share the crown, but carry the actual
        // scale inks. A visitor is a warm translucent porcelain piece.
        bool shell=kind==1.||kind==2.||kind==6.||kind==7.;
        if(ivory){
          vec4 second=other[id];
          float v=acrossSplit(xy,second.w);
          float portion=kind==5.?smoothstep(-.11,.11,v):0.;
          base=kind==3.?vec3(.82,.67,.46):mix(pow(paint[id].rgb,vec3(2.2)),pow(second.rgb,vec3(2.2)),portion);
          if(shell){
            float width=clamp(abs(letters[id].w),letters[id].w<0.?.135:.065,.17);
            float band=kind==6.&&(gripChart||k.z<10.) ? 1.-smoothstep(.28,.36,inset) :
              1.-smoothstep(.5*width,.5*width+.037,abs(inset-.136));
            if(kind==7.)band*=smoothstep(-.18,.12,cos(12.*atan(xy.y,xy.x)));
            vec3 rim=kind==1.?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):pow(second.rgb,vec3(2.2));
            if(night>.5&&dot(rim,vec3(.213,.715,.072))<.16)rim=mix(rim,vec3(.94,.81,.60),.65);
            base=mix(mix(vec3(.80,.735,.643),vec3(.093,.079,.067),night),rim,band);
          }
          // Keep the authored pigment for choosing a legible engraving.
          // Resolve the clay's small density variations only afterwards.
        }
        vec3 pigment=pow(letters[id].rgb,vec3(2.2));
        vec3 luma=vec3(.213,.715,.072);
        float Y=dot(base,luma),T=dot(pigment,luma);
        bool useInk=ivory&&!shell&&kind!=3.&&(max(Y,T)+.05)/(min(Y,T)+.05)>4.5;
        bool reverse=useInk?T<Y:(shell?night<.5:ivory&&Y>.20);
        vec3 letter=useInk?pigment:(reverse?vec3(.007,.005,.004):vermilion?vec3(.98,.935,.85):vec3(.88,.804,.67));
        letter*=1.+.23*kiln(q*2.);
        
        // The pigmented layer lies under the clear coat. Its apparent
        // thickness rises at the turned edge, especially at grazing angles.
        if(ivory){
          float pathFactor=1.+.19*grainDepth+.055*fired+.88*(travel-.045);
          base=pow(max(base,vec3(.0001)),vec3(pathFactor))*
            max(.42,1.+.33*grainDepth+.21*fired)*(1.-.24*lip);
        }
        // A slightly granular inlay sits below the mouth of the cut.
        // The charcoal infill absorbs more than the glaze. Keep its
        // blacks through the wider night cast and optical flare.
        if(reverse&&night>.5)letter*=.32;
        letter*=1.+.10*fired+.12*grainDepth;
        vec3 diffuseFace=ivory?firedSurface(base,reverse):base;
        if(kind==6.&&!gripChart)diffuseFace*=outlineReturn(xy);
        if(vermilion)diffuseFace*=1.-.23*night*(1.-smoothstep(.32,.68,length(xy)));
        if(!reverse&&(kind==4.||kind==5.))diffuseFace*=1.-.50*(1.-smoothstep(.32,.68,length(xy)));
        albedo=mix(diffuseFace,letter,cut)*(1.-.39*wall);
        if(ivory&&reverse&&!chip)
          emission=backingFill(base,fillStops,inset)*(1.-cut)*(1.-.39*wall);
        // Weak continuous backlight within the white inlay. This moves
        // with the recess even at the darker end of the reading lamp.
        if(!reverse)emission=cut*vec3(.22,.207,.181)*(1.-.24*wall);
        
    float satinFace=smoothstep(.115,.34,inset);
        float textureWidth=clamp(.5+.9*fired-.38*grainDepth,.0,1.);
        rough=mix(mix(.010,.018,textureWidth),mix(.083,.119,textureWidth),satinFace);
        rough=mix(rough,.165,softGlaze)+.033*wall;
        glaze=.041285; matte=mix((gripChart?.92:.56)*satinFace,1.,cut);
        if(chip){
          float line=(1.-smoothstep(.018,.034,abs(inset-.107)))*top;
          float grain=paperHeight(p.xy*.71);
          albedo=mix(mix(vec3(.93,.823,.716),vec3(.103,.091,.067),night),
            mix(vec3(.12,.089,.076),vec3(.94,.846,.739),night),max(cut,line))*(1.+.23*grain);
          glaze=0.;
          n=normalize(n+vec3(grain*.25,paperHeight(.71*p.xy+.2)*.25,0.));
        }
        if(st.y>0.&&pairMode!=2){
          
          vec3 power=diffuser*noteGain(st.y,noteStops);
          float height=(p.z-st.x)/k.z;
          if(depth==0&&height>=guideBottom&&height<guideBottom+guideHeight*apertureScale(st.x)){
            for(int j=0;j<litCount;j++)if(emitters[j]==id)emission+=guideLight(j,rd.z,xy);
          }
          // In the traced relief the lip of a dark engraving intercepts
          // light on the way out. The prepared plate already covers it.
          float lipExit=!gripChart&&ivory&&reverse?1.-.36*night*cut:1.;
          emission+=power*lipExit*litPorcelain(k,xy,through,(p.z-st.x)/k.z,inset,view,fired,
            grainDepth,cut,wall,(st.zw+xy*k.z)/extent,dark,ivory,reverse,base,kind==6.);
        }
      }
      // Split the camera ray at the clear coat and trace both the reflected
      // room and the diffuse substrate. Retain secondary object intersections.
      ro=p+.016*n;
      if(depth==0&&glaze>0.){
        specD=microReflection(-rd,n,rough,specSample,glaze,specW);
        specP=ro; specW*=1.-.96*matte;
        albedo*=1.-specW;
        emission*=1.-specW;
      }
      radiance+=throughput*emission;
      vec2 uv=2.*(depth==0?stratum:vec2(rand(),rand()))-1.;
      
      vec3 axisLight=normalize(vec3(keySide,-.89,.93));
      vec3 side=normalize(cross(axisLight,vec3(0.,0.,1.)));
      vec2 disk=uv*vec2(.47,.134);
      float axial=sqrt(1.-dot(disk,disk));
      vec3 toward=axisLight*axial+side*disk.x+cross(side,axisLight)*disk.y;
      float farLimit=1.e4,weight=max(0.,dot(n,toward))*(4.*.47*.134/pi)/axial;
      if(weight>0.&&intersect(ro,toward,farLimit,true)==-2)
        radiance+=throughput*albedo*weight*strip(toward)*(target.z>0.?ambient():vec3(1.));
      vec3 panel=windowCentre();
      vec2 halfSpan=lampSize(); mat3 axes=basis();
      vec3 v=panel+axes*vec3(halfSpan*uv,0.)-ro;
      float r=length(v),limit=r-.012;
      vec3 d=v/r;
      float cosine=max(0.,dot(n,d));
      if(cosine>0.&&intersect(ro,d,limit,true)==-2){
        float geom=4.*halfSpan.x*halfSpan.y*max(0.,dot(d,axes[2]))*cosine/(pi*r*r);
          radiance+=throughput*albedo*geom*windowRadiance(uv)*(target.z>0.?ambient():vec3(1.));
      }
      
      if(target.z>0.){
        // Sample the full exit pupil. The four warm-up samples lie at
        // the RMS radius of this disk. Only the room lights are dimmed.
        vec3 axisDir=axis(),across=normalize(cross(vec3(0.,1.,0.),axisDir));
        float angle=2.*pi*stratum.x;
        vec3 offset=across*cos(angle)+cross(axisDir,across)*sin(angle);
        vec3 ray=source-ro+.16*source.z*sqrt(stratum.y)*offset;
        float lengthToLamp=length(ray)-.016;
        vec3 direction=normalize(ray);
        float cosineIn=max(0.,dot(n,direction));
        if(cosineIn>0.){
          vec3 fp=footprint(ro,ray);
          if(max(fp.x,max(fp.y,fp.z))>.001 && intersect(ro,direction,lengthToLamp,true)==-2){
            vec3 direct=fp*solidAngle(ray);
            vec3 response=surfaceBRDF(n,-rd,direction,albedo,rough,glaze*(1.-matte),.16);
            // The traced night fill lifts the unlit grip more than the
            // prepared plate. Recover separation at the projector alone.
            radiance+=throughput*response*direct*keyLight()*exp2(.125*night)*cosineIn*(4.*pi);
          }
        }
      }
      for(int j=0;j<litCount;j++){
        vec2 u=fract(castSample+lampPhase[j]);
        
        radiance+=diffuser*throughput*(castFrom(j,id,ro,n,albedo,ink,u)
                     +sideCast(j,id,ro,n,-rd,albedo,rough,glaze*(1.-matte),u));
      }
      rd=hemisphere(n);
      throughput*=albedo;
      if(max(throughput.r,max(throughput.g,throughput.b))<.002)break;
    }
    if(specW<=.0002)break;
    ro=specP;rd=specD;throughput=vec3(specW);
  }
  return radiance;
}

void main(){
  ivec2 p=tileOrigin+ivec2(gl_FragCoord.xy);
  seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(pass)*26699u)|1u;
  vec3 sum=vec3(0.),sheetSum=vec3(0.);
  vec4 paired=vec4(0.);
  vec3 pairedSheet=vec3(0.);
  vec2 point=vec2(float(p.x)+.5,resolution.y-(float(p.y)+.5))*extent/resolution;
  paperWeight=0.; uint saved=seed;
  seed=(uint(p.x)*1973u+uint(p.y)*9277u)|1u;
  vec2 A=vec2(rand(),rand()),B=vec2(rand(),rand()),C=vec2(rand(),rand());
  seed=saved;
  float radius=6.,detail=0.;
  if(pass<0){
    
    for(int j=0;j<moving;j++){
      float d=length(point-regions[j].xy)/regions[j].z;
      
      detail=max(detail,(1.-smoothstep(1.05,1.6,d))*regions[j].w);
      radius=min(radius,d);
    }
    if(radius>=6.){outColor=vec4(-1.);return;}
  }
  int n=batches;
  if(pass<0&&detail==0.)n=2;
  // Keep the full estimate on each lit face and its bevel. Only the
  // outer cast can share the four samples of a fresh Jam plate.
  if(pass==-3&&pairMode==0&&radius>1.65)n=1;
  
  int rays=4*n,missing=0,paperCount=0,kept=0;
  ivec2 pos=p-pairOrigin.xy;
  if(pairMode>=3 && all(greaterThanEqual(pos,ivec2(0))) && pos.y<pairOrigin.z){
    vec4 held=vec4(-1.);
    if(pairMode==5){
      if(pos.x<textureSize(basisDry,0).x)held=texelFetch(basisDry,pos,0);
    }else if(pos.x<textureSize(exposurePair,0).x){
      held=texelFetch(exposurePair,pos,0);
    }
    if(held.a>=0.){
      readPair(held,sum,sheetSum,missing,paperWeight);
      if(pairMode==5){
        vec3 eb,es;int unused;float ucov;
        for(int j=0;j<6;j++){
          if(j>=litCount)break;
          readPair(texelFetch(basisEmit,ivec3(pos,j),0),eb,es,unused,ucov);
          vec3 k=gain(bulb[j])*filamentTint(bulb[j]);
          sum+=eb*k;
          sheetSum+=es*k;
        }
      }else if(pairMode==4){
        vec3 dry,drySheet;
        int unused;float count;
        readPair(texelFetch(exposurePair,pos+ivec2(0,pairOrigin.z),0),dry,drySheet,unused,count);
        vec3 k=(gain(bulb[0])*filamentTint(bulb[0]))/max(vec3(1.e-5),gain(pairLevel)*filamentTint(pairLevel));
        sum=max(vec3(0.),dry+(sum-dry)*k);
        sheetSum=max(vec3(0.),drySheet+(sheetSum-drySheet)*k);
      }
      sum+=sheetSum;
      rays=0;
    }
  }
  // An indirect ray can see a different drawing on the next exposure.
  // Keep its original subpixel and seed when tracing it again. Compact
  // the selected rays so neighbouring pixels take the loop together.
  int mask=missing;
  for(int j=0;j<rays||mask!=0;j++){
    int i=j;
    if(mask!=0){
      i=int(log2(float(mask & -mask))+.5);
      mask&=mask-1;
    }
    seesPrint=false;
    seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(max(pass,0)+i/4)*26699u+uint(i%4)*104729u)|1u;
    vec2 tile=vec2(i%2,(i/2)%2);
    vec2 sub=(tile+vec2(rand(),rand()))*.5-.5;
    // Pixel-scrambled, progressive two-dimensional sample sets. Keep
    // independent phases for the panel, the glaze and underlight.
    float index=float(max(pass,0)*4*batches+i);
    vec2 light=fract(A+index*vec2(.75487767,.56984029));
    vec2 coat=fract(B+index*vec2(.43015971,.75487767));
    vec2 lampUV=fract(C+index*vec2(.61803399,.41421356));
    
    float before=paperWeight;
    vec3 sampleLight=path(point,sub*extent/resolution,light,coat,lampUV);
    if(pairMode==1||pairMode==2){
      if(wetPair&&seesPrint){missing|=1<<i;continue;}
      if(paperWeight>before){
        paperCount++;
        sheetSum+=sampleLight;
      }else sum+=sampleLight;
      kept++;
      continue;
    }
    sum+=sampleLight;
    if(paperWeight>before)sheetSum+=sampleLight;
    if(i==7){
      paired=vec4(sum,paperWeight)*.125;
      pairedSheet=sheetSum*.125;
    }
  }
  if(pairMode==1||pairMode==2){
    outColor=storePair(sum,sheetSum,paperCount,kept,missing);return;
  }
  if(rays==0){
    paired=vec4(sum,paperWeight)*.125;
    pairedSheet=sheetSum*.125;
  }
  // Store the fraction of each channel coming from primary paper hits.
  // This bounded quantity fits in RGB10_A2 even for very bright sources.
  // Do all temporal and spatial averaging on radiance, never on fractions.
  float norm=.25/float(n);
  vec4 value=vec4(sum,paperWeight)*norm;
  vec3 sheet=sheetSum*norm;
  if(pass!=0){
    vec4 old=texelFetch(previous,p,0);
    vec3 oldSheet=old.rgb*texelFetch(previousShare,p,0).rgb;
    if(pass<0){
      if(pass==-1 && (n==2 || detail<1.)){
        // The control and current estimate share their first eight rays.
        // Suppress correction when a moving edge changes the material.
        vec4 prior=texelFetch(controlFrame,p,0);
        vec3 priorSheet=prior.rgb*texelFetch(controlShare,p,0).rgb;
        float agree=1.-smoothstep(.02,.24,abs(prior.a-paired.a));
        vec3 rel=abs(prior.rgb-paired.rgb)/(.12+prior.rgb+paired.rgb);
        float weight=agree*(1.-smoothstep(.08,.4,max(max(rel.r,rel.g),rel.b)));
        // Eight rays can all land on one material while the converged
        // pixel sees both. Correct coverage and light together.
        paired=max(vec4(0.),paired+weight*(old-prior));
        paired.a=min(paired.a,1.);
        pairedSheet=clamp(pairedSheet+weight*(oldSheet-priorSheet),vec3(0.),paired.rgb);
        float fine=n==2?0.:detail;
        value=mix(paired,value,fine);
        sheet=mix(pairedSheet,sheet,fine);
      }
      float keep=smoothstep(4.9,6.,radius);
      value=mix(value,old,keep);
      sheet=mix(sheet,oldSheet,keep);
    }else{
      float add=1./float(pass+1);
      value=mix(old,value,add);
      sheet=mix(oldSheet,sheet,add);
    }
  }
  // Carry each half-float radiance and 10-bit paper share in the low 26
  // bits of one normal, finite float. The history formats stay unchanged.
  vec3 share=clamp(sheet/max(value.rgb,vec3(1.e-8)),0.,1.);
  uvec3 light=uvec3(packHalf2x16(vec2(value.r,0.)),
                    packHalf2x16(vec2(value.g,0.)),
                    packHalf2x16(vec2(value.b,0.)));
  outColor=vec4(uintBitsToFloat(0x38000000u | (light<<10u) | uvec3(roundEven(share*1023.))),value.a);
}
`,basis:`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D previous, glyphs, printInk;
uniform vec2 resolution, extent;
uniform vec4 lightFrame; // sheet origin and page dimensions in CSS pixels

layout(std140) uniform Geometry {
  vec4 pieces[256],state[256],paint[256],other[256];
};
layout(std140) uniform Inscriptions { vec4 letters[256], kilnPhase[256]; };
uniform vec4 target;
uniform bool gripChart;
uniform vec2 aim;
uniform vec3 source;
uniform float unit, reach, zMax, night, lowest;
uniform int marchSteps, bounces, branches, normalAxes, guideSteps;
uniform highp usampler2D grid;
uniform vec4 gridBounds;
uniform vec2 gridCell;
uniform int useGrid;

uniform sampler2D fieldStop;
uniform float satin;
vec3 axis(){return normalize(source-vec3(target.xy,0.));}
vec3 pathToLamp(int i,vec3 p){
  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);
  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);
  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);
}
vec3 footprint(vec3 p,vec3 ray){
  // Project through this pupil sample onto the plane of focus. The
  // optical axis remains attached to the musical subject during scroll.
  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;
  vec2 lateral=vec2(-aim.y,aim.x);
  vec2 e=vec2(dot(aim,q),dot(lateral,q));
  vec2 throwDir=normalize(source.xy-target.xy);
  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));
  float eccentricity=min(target.z,target.w)/max(target.z,target.w);
  // Anamorphic gate for a string or diagonal. A compact cue retains
  // more foreshortening along the projected axis of the circular lens.
  e-=.102*eccentricity*localDir*dot(localDir,e);
  vec2 v=e/target.zw;
  float along=dot(v,localDir);
  float r=length(v)/max(.82,1.015-.085*eccentricity*along);
  float meridian=along/max(.08,length(v));
  if(r>=2.1)return vec3(0.);
  return 1.16*textureLod(fieldStop,vec2(r/2.1,.5+.5*meridian),0.).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
uniform int count, litCount, pass, batches;
uniform float softGlaze, fillStops;
uniform float bulb[8];
uniform vec2 lampPhase[8];
uniform sampler2D controlFrame;
uniform int moving;
uniform highp sampler2D exposurePair, basisDry;
uniform highp sampler2DArray basisEmit;
uniform ivec3 pairOrigin;
uniform int pairMode;
uniform bool wetPair;
uniform int inkBands;
uniform vec4 bands[12];
uniform float pairLevel;
// At an antialiased edge, keep separate linear light sums for paper
// and porcelain. Their ratio changes with lamp power. Store both in
// the existing RGBA32F entry, with three more fraction bits than the
// half-float history. Pure materials retain the full float range.
uvec3 compactLight(vec3 v){
  uvec3 bits=floatBitsToUint(max(v,vec3(0.)))+512u;
  return (clamp(bits,uvec3(111u<<23u),uvec3((143u<<23u)-1u))-(111u<<23u))>>10u;
}
vec3 expandedLight(uvec3 v){
  return uintBitsToFloat((v<<10u)+(111u<<23u))*sign(vec3(v));
}
// Each word carries 30 payload bits. Offset the exponent to avoid
// denormals, infinity and NaNs when crossing the float framebuffer.
const uint normalWord=1u<<23u;
vec4 storePair(vec3 body,vec3 sheet,int paperCount,int kept,int missing){
  uint header=uint((missing<<4)+paperCount);
  if(paperCount==0||paperCount==kept)
    return vec4(paperCount==0?body:sheet,uintBitsToFloat(normalWord+header));
  uvec3 a=compactLight(body),b=compactLight(sheet);
  uvec3 lo=(a&32767u)|((b&32767u)<<15u);
  uvec3 hi=(a>>15u)|((b>>15u)<<3u);
  header|=8u|(hi.r<<12u)|(hi.g<<18u)|(hi.b<<24u);
  return uintBitsToFloat(uvec4(lo,header)+normalWord);
}
void readPair(vec4 stored,out vec3 body,out vec3 sheet,out int missing,out float coverage){
  uint header=floatBitsToUint(stored.a)-normalWord;
  int code=int(header&15u);
  missing=int((header>>4u)&255u);
  if(code<=8){
    coverage=float(code);
    body=code==0?stored.rgb:vec3(0.);
    sheet=code==0?vec3(0.):stored.rgb;
  }else{
    coverage=float(code-8);
    uvec3 lo=floatBitsToUint(stored.rgb)-normalWord;
    uvec3 hi=uvec3(header>>12u,header>>18u,header>>24u);
    body=expandedLight((lo&32767u)|((hi&7u)<<15u));
    sheet=expandedLight((lo>>15u)|(((hi>>3u)&7u)<<15u));
  }
}

uniform vec4 regions[256];

layout(location=0) out vec4 outEmit0;
layout(location=1) out vec4 outEmit1;
layout(location=2) out vec4 outEmit2;
layout(location=3) out vec4 outEmit3;
layout(location=4) out vec4 outEmit4;
layout(location=5) out vec4 outEmit5;
vec3 rayEmit[6];
uniform ivec2 tileOrigin;
uniform highp sampler2D previousShare,controlShare;
uint seed;
float rand(){
  seed = 1664525u*seed+1013904223u;
  uint x=(seed^(seed>>16))*2246822519u;
  return float(x^(x>>13))*(1./4294967296.);
}
vec3 hemisphere(vec3 n){
  float az=rand()*6.283185, z=rand()*2.-1.;
  return normalize(n+vec3(vec2(cos(az),sin(az))*sqrt(1.-z*z),z));
}
const float profile=2., palette=1., density=1.;
uniform vec3 spectra[8];
// Linear RGB. Lengths are measured in token radii. Effective extinction
// includes loss into paths that scatter away from the eye.
vec3 extinction(float kind){
  if(kind==1.)return vec3(.76,2.24,5.26);
  if(kind==0.)return vec3(9.37,6.02,2.89);
  if(kind==2.)return vec3(2.13,6.75,9.21);
  return vec3(9.37,3.02,5.65);
}
vec3 transmitted(float kind,vec2 local,vec3 ray,float depth,float density,float facing){
  // Integrate a broad source at the back face and a short diffuse path.
  // The position below the glaze changes with both slope and optical depth.
  float pathLength=depth/max(.24,-ray.z);
  vec2 exitPoint=local+ray.xy*pathLength;
  vec2 centre=exitPoint-vec2(-.045,.104);
  float radial=dot(centre,centre);
  vec3 tau=extinction(kind)*density;
  vec3 axial=exp(-tau*pathLength);
  vec3 scatter=exp(-tau*(.255+.32*pathLength));
  float disk=exp(-3.71*radial)*(1.-smoothstep(.52,1.1,radial));
  float diffuse=exp(-1.58*dot(local,local));
  float coupling=smoothstep(.01,.69,facing);
  vec3 radiance=axial*disk*(.25+.75*coupling)+scatter*diffuse*.46;
  vec3 lamp=kind==1.?vec3(3.18,2.26,1.28):vec3(1.51,1.66,1.52);
  return lamp*radiance*(.36+.64*facing);
}

// Unit radius. The plane of the sheet stays fixed. E is the control.
float clayEdge(vec2 p,float kind,float profile){
  if(kind==1. || kind>2.5)return length(p)-1.;
  bool pillow=profile>1.5;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=pillow?.305:.217;
    float apothem=pillow?.902:.916;
    vec2 side=vec2(-.8660254,.5);
    a.x*=pillow?.911:.955;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=pillow?.918:.907;
  float r=pillow?.477:.352;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=pillow?.875:.858;
    r=pillow?.376:.264;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}
vec3 clayPigment(float kind,float palette,vec3 ivory){
  if(kind==1.)return ivory;
  if(kind==0.)return vec3(.517,.046,.018);
  if(kind==2.){
    if(palette<1.5)return vec3(.011,.157,.099);
    if(palette<2.5)return vec3(.834,.414,.052);
    return vec3(.022,.021,.024);
  }
  return vec3(.014,.061,.284);
}

float outline(vec2 p,float kind){
  if(profile>.5)return clayEdge(p,kind,profile);
  if(kind==1. || kind>2.5)return length(p)-1.;
  vec2 a=abs(p);
  if(kind==1.25) return max(a.y,dot(a,vec2(.8660254,.5)))-.95;
  if(kind==2.) a=abs(vec2(p.x+p.y,p.x-p.y)*.707107);
  vec2 b=a-vec2(kind==0.?.73:.765);
  return length(max(b,0.))+min(max(b.x,b.y),0.)-(kind==0.?.17:.125);
}
// Orthographic scene in CSS pixels, z=0 at the surface of the printed sheet.
uniform int emitters[8];
// Map to the original face at the top of the incision. The recess
// is physical, so the floor moves relative to its mouth under a tilted ray.
uniform float tiltY, stockDepth, diffuser;
uniform sampler2D probe;
float signedCut(vec2 p,vec4 k,vec4 st){
  vec2 uv=(st.zw+p*k.z)/extent;
  float px=k.z*float(textureSize(glyphs,0).x)/extent.x;
  
  float footprint=max(1.,px*.021);
  return (textureLod(glyphs,uv,log2(footprint)).b-.5)*2.*footprint/px;
}
float object(vec3 xyz,vec4 k,vec4 st,int materialID){
  vec3 p=vec3(xyz.xy-k.xy,xyz.z-st.x)/k.z;
  float edge=outline(p.xy,k.w);
  if(!gripChart&&k.z<10.&&paint[materialID].w!=0.&&paint[materialID].w!=3.){
    vec2 chip=vec2(edge,abs(p.z-.048)-.048)+.014;
    return k.z*(length(max(chip,0.))+min(max(chip.x,chip.y),0.)-.014);
  }
  float roll=smoothstep(-.437,.0,edge);
  float toe=1.-smoothstep(.015,.092,p.z);
  // Gentle convex crown, rounded sides and a short refractory foot.
  float crown=.389+.070*(1.-dot(p.xy,p.xy))-.044*roll*roll;
  float r=mix(.069,.137,smoothstep(.08,.21,p.z));
  if(edge<-.12&&p.z>.25&&abs(p.z-crown)<.032){
    float cut=signedCut(p.xy,k,st);
    crown-=.017*smoothstep(-.017,.018,cut);
  }
  vec2 d=vec2(edge+.024*toe,max(p.z-crown,-p.z))+r;
  return k.z*(length(max(d,0.))+min(max(d.x,d.y),0.)-r);
}

int intersect(vec3 ro,vec3 rd,inout float farT, bool anyHit){
  int id=-2;
  if(rd.z<-.00001 && -ro.z/rd.z<farT){farT=-ro.z/rd.z;id=-1;}
  vec3 inv=1./(rd+vec3(1.e-8));
  float z0=-ro.z*inv.z, z1=(zMax-ro.z)*inv.z;
  float tLo=clamp(min(z0,z1),0.,farT),tHi=clamp(max(z0,z1),0.,farT);
  float x0=ro.x+rd.x*tLo,x1=ro.x+rd.x*tHi;
  float y0=ro.y+rd.y*tLo,y1=ro.y+rd.y*tHi;
  float xMin=min(x0,x1),xMax=max(x0,x1);
  float yMin=min(y0,y1),yMax=max(y0,y1);
  int startI=0,endI=count;
  if(useGrid!=0){
    if(xMax<gridBounds.x||xMin>gridCell.x||yMax<gridBounds.y||yMin>gridCell.y)return id;
    int bx0=clamp(int(floor((xMin-gridBounds.x)*gridBounds.z)),0,63);
    int bx1=clamp(int(floor((xMax-gridBounds.x)*gridBounds.z)),0,63);
    int by0=clamp(int(floor((yMin-gridBounds.y)*gridBounds.w)),0,15);
    int by1=clamp(int(floor((yMax-gridBounds.y)*gridBounds.w)),0,15);
    if(bx0==bx1&&by0==by1){
      uvec4 cell=texelFetch(grid,ivec2(bx0,by0+1),0);
      startI=int(cell.x);endI=int(cell.y);
    }else{
      startI=int(texelFetch(grid,ivec2(bx0,0),0).x);
      endI=int(texelFetch(grid,ivec2(bx1,0),0).y);
    }
  }
  for(int i=startI;i<endI;i++){
    if(pieces[i].x>xMax+reach) break;
    if(pieces[min(i+7,endI-1)].x<xMin-reach){i+=7;continue;}
    vec4 k=pieces[i];
    if(k.y+1.25*k.z<yMin||k.y-1.25*k.z>yMax)continue;
    vec4 st=state[i];
    vec3 box=vec3(k.xy,st.x+.30*k.z);
    vec3 m=(box-ro)*inv, w=vec3(1.25,1.25,.30)*k.z*abs(inv);
    vec3 a=m-w,b=m+w;
    float t=max(0.,max(max(a.x,a.y),a.z)),end=min(farT,min(min(b.x,b.y),b.z));
    if(t>end)continue;
    for(int j=0;j<marchSteps;j++){
      float sd=object(ro+t*rd,k,st,i);
      if(sd<.002){
        id=i;farT=t;
        if(anyHit)return id;
        break;
      }
      t+=sd*(k.z*resolution.x/extent.x>30.?.52:(profile>.5&&k.w!=1.&&k.w<2.5)?.59:.93);
      if(t>end)break;
    }
  }
  return id;
}
vec3 surfaceNormal(vec3 p,vec4 k,vec4 st,int id){
  vec3 g=vec3(0.),h=vec3(.035,0.,0.);
  for(int j=0;j<normalAxes;j++){
    g[j]=object(p+h,k,st,id)-object(p-h,k,st,id);
    h=h.zxy;
  }
  return normalize(g);
}
float grain(vec2 p){
  vec3 v=fract(p.xyx*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z)-.5;
}

float valueNoise(vec2 p){
  vec2 base=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(grain(base),grain(base+vec2(1,0)),f.x),
             mix(grain(base+vec2(0,1)),grain(base+vec2(1)),f.x),f.y);
}
float pulp(vec2 p){
  vec2 slant=mat2(.80,-.6,.6,.8)*p;
  return .54*valueNoise(p*2.5)+.32*valueNoise(slant*vec2(1.24,6.3))
        +.28*valueNoise(slant*vec2(6.7,.98))+.24*valueNoise(p*10.2);
}
uniform float noteStops;
// One finite diffuser under the clay. The centre sees the source directly,
// the shoulder receives a broader scattered component and a grazing return.
// This runs in linear light, before the fixed film curve.
vec3 throughClay(float kind,vec2 pos,vec3 ray,float thickness,float rho,
                 float cosine,float rim,float pigmentGrain){
  bool ivory=kind==1.;
  vec2 q=pos+ray.xy*thickness/max(.36,-ray.z)-vec2(-.04,.085);
  float rr=dot(q,q);
  float radial=dot(pos,pos);
  vec3 dye=extinction(kind)*rho;
  vec3 unscattered=exp(-dye*thickness/max(.36,-ray.z));
  vec3 scattered=exp(-dye*(.31+.068*radial));
  float footprint=(1.-smoothstep(.13,1.04,rr));
  float disk=footprint*(.48+2.87*exp(-6.2*rr));
  float wrap=(.81+.14*cosine)*(1.-.80*rim);
  vec3 source=ivory?vec3(1.68,.86,.31):vec3(.60,.62,.68);
  vec3 light=(unscattered*disk+scattered*.51*exp(-1.96*radial))*source*wrap;
  float roll=smoothstep(.09,.67,rim)*(1.-smoothstep(.68,1.,rim));
  light*=mix(vec3(1.),exp(-dye*.12),smoothstep(.18,.96,radial));
  light+=exp(-dye*.33)*(.059*roll+.013*rim);
  return light*(1.+.114*pigmentGrain)*(.18+.82*cosine);
}
float gain(float x){return x*(.80+.20*x);}
vec3 filamentTint(float x){float c=1.-smoothstep(.06,.88,x);return vec3(1.+.14*c,1.-.10*c,1.-.38*c);}
vec3 noteGain(float intensity,float power){
  return exp2(power)*gain(intensity)*filamentTint(intensity);
}
vec3 inlayLight(vec2 pos){
  return vec3(1.,.832,.62)*(.37+.81*exp(-2.74*dot(pos,pos)));
}

// Studio coordinates are in board units with +y down. A rectangular
// diffuser, parallel to the page, seen by both shadows and specular rays.
const float pi=3.14159265;
uniform float keySide;
// A large finite window and a small shaded lamp share the studio probe.
// The tilt of the page and the position of the light have separate controls.
// Same daylight slopes as the live shader, opposite Y convention. Trace
// actual intersections on the luminous plane, with one opaque mullion.
// Distances in radius / 13 units. A finite reading lamp faces the board.
const float dp = 13./15.;
vec3 windowCentre(){
  if(night>.5)return vec3(extent*.5,0.)+vec3(.52*keySide,-.44,1.)*(1e5*dp);
  return vec3(extent*.5,0.)+vec3(.69225*keySide,-.85486,1.)*(1e5*dp);
}
mat3 basis(){
  vec3 axis=windowCentre()-vec3(extent*.5,0.);
  vec3 normal=normalize(axis);
  vec3 right=normalize(cross(vec3(0.,1.,0.),normal));
  return mat3(right,cross(normal,right),normal);
}
vec2 lampSize(){
  if(night>.5)return vec2(.22)*length(windowCentre()-vec3(extent*.5,0.));
  return vec2(.287,.178)*length(windowCentre()-vec3(extent*.5,0.));
}
vec3 windowRadiance(vec2 uv){
  if(night>.5)return length(uv)<=1.?12.5*vec3(1.,.794,.547):vec3(0.);
  float slope=uv.x*.287;
  if(max(abs(uv.x),abs(uv.y))>1.||(slope>-.091&&slope<-.044))return vec3(0.);
  return 9.*vec3(.94,.966,1.);
}
vec3 roomLight(vec3 p,vec3 d){
  mat3 axes=basis();
  float toward=dot(d,axes[2]);
  if(toward<.00001)return vec3(0.);
  vec3 fromCentre=p-windowCentre();
  float t=-dot(fromCentre,axes[2])/toward;
  if(t<=0.)return vec3(0.);
  return windowRadiance((transpose(axes)*(fromCentre+t*d)).xy/lampSize());
}

vec3 studio(vec3 dir){
  vec2 uv=vec2(atan(dir.y,-keySide*dir.x)/(2.*pi)+.48,acos(clamp(dir.z,-1.,1.))/pi);
  vec4 rgbe=textureLod(probe,uv,0.)*255.;
  vec3 hdr=rgbe.rgb*exp2(round(rgbe.a)-136.);
  // Flag the brightest downlights. The main source is sampled explicitly.
  vec3 light=min(hdr,vec3(3.5))*vec3(.65,.67,.72)+vec3(.035,.04,.048);
  // Cool light from the open side of the room, visible to bounced rays too.
  float flag=(1.-smoothstep(.018,.044,abs(dir.z-.219)))*
             (1.-smoothstep(.30,.46,abs(dir.y+.22)))*step(.1,-keySide*dir.x);
  
  return light*mix(vec3(1.),vec3(.31,.42,.62),night)+vec3(1.8,2.1,2.55)*flag;
}
vec3 strip(vec3 dir){
  vec3 horizon=normalize(vec3(keySide,-.89,.93));
  vec3 tangent=normalize(cross(horizon,vec3(0.,0.,1.)));
  vec2 glass=vec2(dot(dir,tangent),dot(dir,cross(tangent,horizon)));
  float pane=step(.74,dot(dir,horizon))*(1.-smoothstep(.44,.47,abs(glass.x)))*
    (1.-smoothstep(.114,.134,abs(glass.y)));
  pane*=.12+.88*smoothstep(.012,.022,abs(glass.x-.19));
  pane*=.23+.77*smoothstep(.012,.022,abs(glass.x+.17));
  return pane*mix(vec3(16.2,16.0,15.5),vec3(11.5,10.2,9.0),night);
}

vec3 microReflection(vec3 V,vec3 N,float alpha,vec2 u,float f0,out float weight){
  vec3 T=normalize(cross(abs(N.z)<.96?vec3(0,0,1):vec3(0,1,0),N));
  mat3 frame=mat3(T,cross(N,T),N);
  vec3 v=transpose(frame)*V;
  vec3 w=normalize(vec3(alpha*v.xy,max(.001,v.z)));
  vec3 a=w.z<.99999?normalize(vec3(-w.y,w.x,0.)):vec3(1,0,0);
  vec3 b=cross(w,a);
  float az=2.*pi*u.x;
  vec2 disk=sqrt(u.y)*vec2(cos(az),sin(az));
  disk.y=mix(sqrt(max(0.,1.-disk.x*disk.x)),disk.y,.5+.5*w.z);
  vec3 m=a*disk.x+b*disk.y+w*sqrt(max(0.,1.-dot(disk,disk)));
  vec3 H=frame*normalize(vec3(alpha*m.xy,max(.00001,m.z)));
  vec3 L=reflect(-V,H);
  float nv=max(.0001,v.z),nl=max(.0001,dot(N,L));
  float gv=sqrt(1.+alpha*alpha*(1./(nv*nv)-1.));
  float gl=sqrt(1.+alpha*alpha*(1./(nl*nl)-1.));
  weight=(f0+(1.-f0)*pow(clamp(1.-dot(V,H),0.,1.),5.))*(1.+gv)/(gv+gl);
  if(dot(N,L)<=0.||v.z<=0.)weight=0.;
  return L;
}
// Exact projected solid angle / pi of a disk parallel to a flat receiver.
// A stochastic visibility ray accounts for other pieces. The underside
// lives just below the moving foot, so it cannot light a resting piece.
// A second filter on the same source. w is the layout's signed axis,
// independent of the eye, key light and order in which voices started.
uniform vec4 secondLamps[6];
float acrossSplit(vec2 localPoint,float orientation){
  return orientation==2.?localPoint.y:orientation*localPoint.x;
}
vec3 exitDye(vec3 first,vec4 second,vec2 point,float blur){
  if(second.w==0.)return first;
  float fraction=smoothstep(-blur,blur,acrossSplit(point,second.w));
  return mix(first,second.rgb,fraction);
}
// Project the receiving point back onto the turned foot. The narrow
// refracted field retains a little more detail than the opal side wall.
vec3 footDye(vec3 first,vec4 second,vec2 receiver,float lift){
  return exitDye(first,second,normalize(receiver),.13+.38*lift);
}

// The same offset and .455-radius core used by the foot integration.
// An exit through a thin wall sees a larger solid angle of the core and
// a shorter path in the clay. Integrate the finite height into the width
// of the lobe. Keep the pattern in die coordinates as the eye moves.
float wallTransmission(vec2 at){
  float path=max(.18,length(at-vec2(.063,.072))-.455);
  return clamp(.349/(.088+path*path)*exp(3.38*(.55-path)),.30,1.85);
}

// A die travels .6 sheet units to its seat. The opening visible through
// the turned foot narrows as the air gap closes. Measure the distance
// from the outline so the four corners and split seam stay registered.
float seated(float clearance){
  return 1.-smoothstep(0.,.6,clearance);
}
vec2 focusedPoint(vec2 point,float gap,float seat){
  return point*(1.+.22*seat*max(0.,gap)/max(.01,length(point)));
}
// The emitting strip recedes under the lip as the die seats. Its lower
// edge is fixed relative to the foot. Never compress a thin printed chip.
float apertureScale(float clearance){
  return 1.-.24*seated(clearance);
}
// A baffled underside emits as cos²(theta). On parallel paper its kernel
// is proportional to h^4/(r²+h²)^3. Integrating over a half plane yields
// .5 + .25*s*(3-s²), s=x/sqrt(x²+h²). Approximate a finite disk by
// projecting to its rim outside the footprint and broadening with gap.
// At large distance 3*pi/16 recovers the disk's first moment (the two
// semicircle centroids are +/-4a/(3*pi)). The whole-disk power is exact.
vec3 diskDye(int j,bool paper,vec3 v,vec2 toLight,float a){
  vec4 second=secondLamps[j];
  if(second.w==0.)return spectra[j];
  if(!paper)return exitDye(spectra[j],second,(toLight-v.xy)/a,.11);
  float r=length(v.xy);
  float f=min(1.,a/max(.0001,r));
  float x=acrossSplit(-v.xy,second.w)*f;
  float gap=max(0.,r-a)*(.58905+.571*f);
  float s=x*inversesqrt(x*x+v.z*v.z+gap*gap);
  return mix(spectra[j],second.rgb,.5+.25*s*(3.-s*s));
}

vec3 castFrom(int j,int id,vec3 ro,vec3 n,vec3 albedo,float ink,vec2 u){
  int index=emitters[j];
  if(index==id)return vec3(0.);
  vec4 piece=pieces[index];
  vec2 motion=state[index].xy;
  float a=piece.z*(piece.w==1.?.85:piece.w==2.?.74:.78);
  float z=motion.x-.035;
  vec3 v=vec3(piece.xy,z)-ro;
  if(v.z<=.001||dot(v.xy,v.xy)>piece.z*piece.z*100.)return vec3(0.);
  float phi=2.*pi*u.x;
  vec3 toLight=v+vec3(a*sqrt(u.y)*vec2(cos(phi),sin(phi)),0.);
  float r=length(toLight);
  vec3 d=toLight/r;
  float limit=r-.018;
  
  if(id>=0&&dot(n,d)<=0.)return vec3(0.);
  if(z>=lowest-.01&&intersect(ro,d,limit,true)!=-2)return vec3(0.);
  float g;
  if(id<0){
    float b=dot(v,v)-a*a;
    float h2=v.z*v.z;
    float inv=inversesqrt(b*b+4.*a*a*h2);
    float uniformDisk=.5*(1.-b*inv);
    // A shallow baffle attenuates oblique light. For radiance varying
    // as cos^2(theta), the irradiance is Q/2 - h/4 dQ/dh where Q
    // is the uniform disk integral. No outline-based falloff.
    g=max(0.,.5*(uniformDisk+a*a*h2*(2.*h2-b)*inv*inv*inv));
    // First-order relief of the paper. Use the centre for the slope.
    g*=clamp(dot(n,v)/v.z,.37,1.63);
  }else{
    g=a*a*max(0.,dot(n,d))*d.z*d.z*d.z/(r*r);
  }
  vec3 color=diskDye(j,id<0,v,toLight.xy,a);
  vec3 watts=noteGain(bulb[j],noteStops)*mix(8.2,44.,night)*exp(-.40*(density-1.));
  // Printed pigment absorbs much of the underlight. Keep reflective
  // coverage continuous at the antialiased boundary of the stroke.
  vec3 stockResponse=albedo+night*.008;
  
  return color*watts*stockResponse*g;
}

// The diffuser exits through a narrow ground band above the foot. Sample
// azimuth at the receiver and height on this actual contour. Projected
// solid angle is cos(elevation) d(elevation) d(azimuth), so no inverse
// square approximation or centre-to-centre visibility test is needed.
const float guideBottom=.086, guideHeight=.153;
// The lens atlas integrates wavelength-dependent Snell refraction and
// Fresnel losses at the turned foot. Its twelve planes are linear in lift.
uniform sampler2D foot;
vec3 transmittedFoot(vec4 k,vec2 offset,float lift){
  vec2 uv=.5-offset/5.2;
  if(any(greaterThan(abs(uv-.5),vec2(.49))))return vec3(0.);
  float row=clamp(lift/.195,0.,1.)*11.;
  float col=k.w==1.?0.:k.w==0.?1.:k.w==2.?2.:3.;
  vec2 x=(uv+vec2(col,floor(row)))/vec2(4.,12.);
  vec3 a=textureLod(foot,x,0.).rgb;
  vec3 b=textureLod(foot,x+vec2(0.,1./12.),0.).rgb;
  return mix(a*a,b*b,fract(row));
}
vec3 guideLight(int j,float cosineZ,vec2 exitPoint){
  // The recessed opening has a lip. It passes light towards neighbouring
  // glaze and the page, but screens the filament from a near-normal eye.
  float aperture=(1.-smoothstep(.55,.93,abs(cosineZ)))*wallTransmission(exitPoint);
  vec3 dye=exitDye(spectra[j],secondLamps[j],exitPoint,.17);
  return dye*noteGain(bulb[j],noteStops)*mix(2.7,6.25,night)*aperture;
}
// Both the projector and neighbouring markers illuminate the same finish.
// The caller supplies the source's angular sampling width in radians.
vec3 surfaceBRDF(vec3 n,vec3 V,vec3 L,vec3 clay,float rough,float coat,float arc){
  float nl=dot(n,L);
  if(nl<=0.)return vec3(0.);
  vec3 brdf=clay/pi;
  if(coat>0.){
    // GGX with Smith masking. The view ray can be either the camera
    // or a ray that has already reflected from a different piece.
    vec3 H=normalize(V+L);
    float nv=max(.0001,dot(n,V)),nh=max(0.,dot(n,H));
    // Convolve the microfacet lobe with the angular footprint subtended
    // by a sampling interval. Keep it normalised on very glossy edges.
    float a2=rough*rough+.009*arc*arc;
    float f=1.+nh*nh*(a2-1.);
    float distribution=a2/(pi*f*f);
    float smith=.5/(nl*sqrt(a2+(1.-a2)*nv*nv)+nv*sqrt(a2+(1.-a2)*nl*nl));
    float fresnel=coat+(1.-coat)*pow(clamp(1.-dot(V,H),0.,1.),5.);
    brdf+=vec3(distribution*smith*fresnel);
  }
  return brdf;
}
vec3 sideCast(int j,int id,vec3 p,vec3 n,vec3 V,vec3 clay,float rough,float coat,vec2 u){
  int index=emitters[j];
  if(index==id)return vec3(0.);
  vec4 k=pieces[index];
  vec2 offset=(k.xy-p.xy)/k.z;
  float distanceXY=length(offset);
  if(distanceXY<.01||distanceXY>=6.)return vec3(0.);
  // The cone bounds the whole rounded silhouette, including a diamond
  // tip. March its cross-section to get the actual projected chord.
  float arc=asin(min(1.,(k.w==1.?1.:1.16)/distanceXY));
  float angle=(2.*u.x-1.)*arc;
  vec2 axis=offset/distanceXY;
  vec2 ray=axis*cos(angle)+vec2(-axis.y,axis.x)*sin(angle);
  float t=max(0.,distanceXY-1.17);
  for(int i=0;i<guideSteps;i++){
    float edge=outline(ray*t-offset,k.w);
    if(edge<.0004)break;
    t+=edge*.97;
    if(t>distanceXY)return vec3(0.);
  }
  if(t<.001||outline(ray*t-offset,k.w)>.007)return vec3(0.);
  // Thin printed chips have a .096-high wall. Aim below their top,
  // otherwise every sample of their light misses the emitter itself.
  bool chip=!gripChart&&k.z<10.&&paint[index].w!=0.&&paint[index].w!=3.;
  float band=chip?.058:guideHeight*apertureScale(state[index].x);
  float z=(state[index].x-p.z)/k.z+(chip?.019:guideBottom)+band*u.y;
  vec3 toward=vec3(ray*t,z);
  float d=length(toward);
  vec3 L=toward/d;
  float nl=dot(n,L);
  if(nl<=0.)return vec3(0.);
  // Check the nearest real surface along this particular light path.
  // Another crown can obscure part of the strip, or all of it.
  float limit=(d+.022)*k.z;
  if(intersect(p,L,limit,false)!=index)return vec3(0.);
  float omega=2.*arc*band*t*t/(d*d*d);
  // The finite aperture also has vertical extent. Convolve the polished
  // return over that angle to avoid isolated mirror hits in a short pass.
  float spread=band*t/(d*d);
  // Integrate the reflected strip over its projected width. A glossy
  // shoulder resolves a short coloured arc even at eight camera rays.
  float width=sqrt(rough*rough+.032*spread*spread+.013*arc*arc);
  vec3 brdf=surfaceBRDF(n,V,L,clay,width,coat,arc);
  // Each visible strip sample sees one point on the moving emitter.
  // A reflection can span the seam or lose just one half to a blocker.
  vec2 exitPoint=ray*t-offset;
  vec3 incident=guideLight(j,L.z,exitPoint)*(omega*nl);
  if(id<0){
    float lift=state[index].x/k.z;
    // Weight the baked irradiance by the visible fraction of the foot.
    // The near exit dominates the focused return. The angular weight
    // integrates to one over the sampled arc. Keep a small diffuse tail
    // when a blocker hides the nearest point of a split foot.
    float az=2.*u.x-1.;
    float focusWeight=1.34-1.02*az*az;
    vec2 local=mix(-offset/distanceXY,exitPoint,.36);
    vec3 tint=footDye(spectra[j],secondLamps[j],local,lift);
    float gap=max(0.,outline(-offset,k.w));
    float seat=seated(state[index].x);
    float clearance=smoothstep(.028,.184+.024*seat,gap+.57*lift);
    vec3 focus=chip?vec3(0.):transmittedFoot(k,focusedPoint(offset,gap,seat),lift)*(1.+.22*seat);
    // Retain the actual refracted RGB footprint, including the separate
    // square corners and the shift in focus as the foot lifts. The guide
    // stays broad while the clearer foot preferentially transmits dye.
    vec3 glass=mix(tint,tint*tint,.36);
    vec3 beam=focusWeight*noteGain(bulb[j],noteStops)*mix(8.4,22.,night);
    // Light from the ground side wall peaks near grazing incidence.
    // Its finite solid angle and the paper cosine still limit the tail.
    float grazing=1.-smoothstep(.08,.34,abs(L.z));
    float side=mix(1.12+.25*grazing,2.46+1.57*grazing,night);
    incident=clearance*(incident*side+focus*glass*beam);
  }else if(coat>0.){
    // A short diffuse return beneath the glaze. Restrict it to the
    // illuminated shoulder using the normal and thickness of this hit.
    vec4 receiver=pieces[id];
    float inset=-outline((p.xy-receiver.xy)/receiver.z,receiver.w);
    // The colour seen through the receiving rim follows its thickness.
    // Keep the return directional and decay it before the engraved bed.
    float inlet=smoothstep(.0,.38,nl)*(1.-smoothstep(.18,.38,inset));
    float skin=exp(-3.9*max(0.,inset))*inlet;
    // The second bounce is filtered by the receiving enamel. Use the
    // same visible path as the glint, never the luminous inlay or label.
    float facingSeat=seated(state[id].x);
    vec3 returnDye=mix(vec3(.12)+.41*sqrt(clay),.075+1.02*sqrt(clay),facingSeat);
    brdf+=returnDye*skin/pi;
    incident*=1.+inlet*mix(.48,1.65,night);
  }
  return incident*brdf;
}

// Positive y runs down the printed page. Perturb only the actual material hit.

vec3 absorption(vec4 ink,float fibre,vec3 stock){
  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));
  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);
  // The meniscus wicks along the existing paper relief. A partly
  // covered edge picks up the grain, a full stroke keeps its silhouette.
  // Use the same sheet-locked fibre for the cast, reflection and print.
  float wick=.069+.74*tooth;
  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);
  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  // Preserve hue in small, saturated strokes. Opaque light inks scatter
  // the incident colour on charcoal stock rather than bleaching the paper.
  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}
// Uncoated stock, in sheet coordinates. The coarse variation is the
// clumping of the pulp. Two finer, differently oriented fibre families
// interrupt it. The same relief drives the normal and the ink transfer.
float paperHeight(vec2 uv){
  vec2 p=mat2(.811,.585,-.585,.811)*uv;
  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;
  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));
  return .31*valueNoise(p*.62)+.37*valueNoise(v*2.85)+.40*lay+
         .26*valueNoise(p*8.4)+.14*valueNoise(uv*17.);
}
vec3 stockColour(){
  return mix(vec3(.80,.735,.643),vec3(.037,.031,.026),night);
}
vec3 printResponse(vec4 mark,float relief){
  // Ink bridges the low points imperfectly. Keep dry gaps modest even
  // for fine fret numbers. The rest of the tooth enters optical dot gain.
  float dry=smoothstep(.09,.49,-relief);
  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a)*smoothstep(.02,.32,mark.a)*.24;
  mark.a=max(0.,mark.a*(1.-.063*dry)-lift);
  return absorption(mark,.94+.26*relief,stockColour());
}

float kiln(vec2 q){
  return .55*valueNoise(q*5.)+.29*valueNoise(q*13.7)+.36*valueNoise(q*32.1)+
    .28*valueNoise(q*83.)+.21*valueNoise(q*138.);
}
// Mapped porcelain is partly transmitting. Its thin coloured skin sits
// above a dark cavity, so only a fraction of the room light returns.
// Reserve the polished reflection and the lettering for their own paths.
vec3 firedSurface(vec3 pigment,bool opaqueCut){
  return pigment*(opaqueCut?mix(.40,.175,night):.76);
}
// On outlined fretboard notes, the dark clay behind a pale letter
// absorbs both the desk lamp and the internal light. Keep the rim clear.
float outlineReturn(vec2 xy){
  return 1.-.92*night*(1.-smoothstep(.42,.70,length(xy)));
}
// The pale glaze also admits diffuse room fill through its opal backing.
// Integrate the broad field separately from the directional reflection.
// This short path takes up less dye and closes at the rounded edge.
vec3 backingFill(vec3 pigment,float roomFill,float inset){
  vec3 ambientTint=gripChart?vec3(.78,.665,.56):vec3(.54,.423,.325);
  float room=night*roomFill*(target.z>0.?.79:1.);
  return sqrt(max(pigment,vec3(0.)))*ambientTint*(.93*room)*smoothstep(.0,.42,inset);
}

// A single white opal source below the crown. The inlaid inscription is
// translucent through to that source. Surrounding fired clay filters the
// same radiance along longer paths. All distances are in marker radii.
vec3 litPorcelain(vec4 k,vec2 xy,vec3 refracted,float thickness,float inset,
                  float view,float fired,float grain,float cut,float wall,vec2 uv,
                  bool dark,bool decorated,bool reverse,vec3 pigment,bool outlineOnly){
  // Open strings have no inscription. Only the inlaid shoulder transmits
  // light, leaving the centre and the outer edge readable on white paper.
  if(gripChart&&outlineOnly){
    float band=smoothstep(.08,.25,inset)*(1.-smoothstep(.30,.49,inset));
    vec3 dye=k.w==1.?vec3(.29,.144,.044):k.w==0.?vec3(.016,.060,.81):vec3(.69,.052,.009);
    return dye*band*(.65+.35*view)*(1.-.54*wall);
  }
  // The fired cap closes over the diffuser at .126. The engraving
  // removes part of it. Use the refracted path, including at the bevel.
  float depth=max(.035,thickness-.126)/max(.24,-refracted.z);
  vec2 exitPoint=xy+refracted.xy*depth-vec2(.063,.072);
  // Solid angle of the finite diffuser as seen from the refracted hit.
  float h2=depth*depth,area=.455*.455;
  float b=dot(exitPoint,exitPoint)+h2-area;
  float disk=.5*(1.-b*inversesqrt(b*b+4.*area*h2));
  // Integrate the inscription itself over short and long diffusion paths.
  // Mip levels are linear averages of the actual glyph coverage. Small
  // offsets in four directions smooth the wider footprint under the glaze.
  vec2 texel=k.z/extent;
  float pixels=texel.x*float(textureSize(glyphs,0).x);
  float scatterLength=sqrt(depth/.31);
  float lod=log2(max(1.,pixels*(.048+.082*scatterLength)));
  float shortWalk=textureLod(glyphs,uv,lod).b;
  float tightLod=log2(max(1.,pixels*.028));
  float tightWalk=textureLod(glyphs,uv,tightLod).b;
  vec2 r=texel*(.062+.135*scatterLength);
  vec2 a=vec2(.91,.41)*r,c=vec2(-.41,.91)*r;
  float longWalk=.25*(textureLod(glyphs,uv+a,lod+1.4).b+textureLod(glyphs,uv-a,lod+1.4).b+
      textureLod(glyphs,uv+c,lod+1.4).b+textureLod(glyphs,uv-c,lod+1.4).b);
  vec3 lamp=vec3(1.,.956,.876);
  vec3 filterRGB=dark?vec3(.28,.092,.022):
    k.w==2.?vec3(.79,.030,.009):k.w==0.?vec3(.016,.060,.81):vec3(.009,.48,.095);
  if(decorated){
    // A backlit filter passes its own hue even if its diffuse reflection
    // is dark. Bound the open channel separately from the other dyes.
    float peak=max(pigment.r,max(pigment.g,pigment.b));
    vec3 dye=pigment/max(.12,peak);
    filterRGB=max(vec3(.002),reverse?.81*pow(dye,vec3(1.65)):.235*dye);
  }
  // A dense coloured skin over a scattering body. Light that travels
  // sideways through the cap crosses more pigment. A clear inlay leaks
  // into the surrounding body while an opaque engraving absorbs light.
  float rho=clamp(1.+.32*grain+.23*fired,.64,1.36);
  vec3 tau=-log(clamp(filterRGB,.001,1.))*rho;
  float radial=length(exitPoint);
  float run=max(0.,radial-.455);
  float path=length(vec2(run,depth));
  vec3 ballistic=exp(-tau*(.50+1.45*depth));
  vec3 diffuse=exp(-tau*(.67+1.26*path));
  float fill=exp(-1.54*radial*radial);
  float shortReturn=reverse?-.28:.10;
  float longReturn=reverse?-.17:.22;
  vec3 body=ballistic*(.46*disk+shortReturn*shortWalk)+
            diffuse*(.68*fill+longReturn*longWalk);
  body=max(body,vec3(0.));
  // The broader source fills the curved cap. Preserve the dark cut all
  // the way to its wall. Give the transmitting channels more light than
  // the weak ones so the two dyes remain distinct through the shoulder.
  if(reverse){
    vec3 open=filterRGB/max(.01,max(filterRGB.r,max(filterRGB.g,filterRGB.b)));
    float fillGain=1.18+.38*smoothstep(.22,.80,radial);
    // Violet and red transmit less green and need more incident light.
    float lampGain=mix(1.85,1.,smoothstep(.12,.78,open.g));
    body*=fillGain*lampGain*(vec3(.50)+(.94+.40*smoothstep(.18,.81,radial))*open);
    if(!gripChart)body*=1.-.18*smoothstep(.02,.22,shortWalk);
    // The ivory grip has an opaque centre behind the number. Leave
    // the translucent shoulder free to carry the attack.
    if(gripChart)body*=mix(.07,.65,smoothstep(.40,.93,radial));
  }else{
    float radius=length(xy);
    float rimSeat=smoothstep(.06,.48,tightWalk);
    float coreGain=mix(.82,1.12,1.-smoothstep(.15,.88,radius));
    if(decorated){
      vec3 scatter=exp(-tau*(.45+.55*path));
      float green=filterRGB.g/.235;
      body+=(.58+.42*fill)*scatter*(.26+.20*(1.-green));
      body*=coreGain*(1.-.46*rimSeat);
    }else{
      // Let the central diffuser peak at the core and deepen smoothly toward
      // the shoulder. Keep the shadow confined to the carved stroke edge.
      vec3 scatter=exp(-tau*(.45+.55*path));
      float coreScatter=(.58+.42*fill)*(dark?.55:k.w==0.?.42:k.w==2.?.24:.22);
      body+=coreScatter*scatter;
      body*=coreGain*(1.-.52*rimSeat);
    }
    // On smaller chart dies digits sit closer to the rim; keep the core
    // warm while tightening stroke contrast around the numerals.
    if(gripChart)body*=mix(.76,1.,smoothstep(.22,.82,radius))*(1.-.34*rimSeat);
  }
  // Return from the walls of the cut and from the rounded shoulder.
  // Both lose energy at grazing angles. There is no perimeter emitter.
  float escape=(.36+.64*view)*smoothstep(-.015,.225,inset);
  body*=escape*(1.-(reverse?.60:.82)*wall)*max(.45,1.+.34*fired+.10*grain);
  float inlay=exp(-.21*(depth-.31))*(1.+.075*fired+.048*grain);
  // The clear insert reaches white well before the glaze. Diffuse the
  // excess within the plug to reduce flare in the tiny letter openings.
  float clearPath=reverse?0.:(1.34+.58*disk+.18*shortWalk)*inlay*(1.-.22*wall);
  // Keep Vermilion's core bright while giving Day white inlay extra separation.
  if(!gripChart&&!decorated&&k.w==2.){
    body*=1.+.06*night;
    clearPath*=1.+.28*(1.-night);
  }
  if(outlineOnly)body*=outlineReturn(xy);
  return lamp*mix(body,vec3(clearPath),cut);
}

float paperWeight;
bool seesPrint=false;
vec3 path(vec2 point,vec2 jitter,vec2 stratum,vec2 specSample,vec2 castSample){
  vec2 tilt=vec2(.036,tiltY);
  vec2 sheet=point+jitter;
  sheet.y=extent.y*.5+(sheet.y-extent.y*.5)*length(vec2(1.,tiltY));
  
    float focus=1.85*max(extent.x,extent.y);
    vec3 eye=vec3(extent*.5+tilt*focus,focus);
    vec3 rd=normalize(vec3(sheet,0.)-eye);
    vec3 ro=vec3(sheet,0.)+rd*(90./rd.z);
vec3 throughput=vec3(1.),radiance=vec3(0.); for(int b=0;b<6;b++)rayEmit[b]=vec3(0.);
  vec3 specP=ro,specD=rd;
  float specW=0.;
  for(int branch=0;branch<branches;branch++){
    for(int depth=branch;depth<bounces;depth++){
      float distanceToHit=1000.;
      int id=intersect(ro,rd,distanceToHit,false);
      if(id==-2)break;
      vec3 p=ro+rd*distanceToHit;
      vec3 n=vec3(0.,0.,1.),albedo,emission=vec3(0.);
      float rough=0.,glaze=0.,ink=0.,matte=0.; vec3 lampEmit=vec3(0.); int lampSlot=-1;
      if(id==-1){
        // Tooth varies the angle of incidence. Coverage varies where a
        // roller met a high point or failed to reach a hollow.
        vec2 pulpPoint=p.xy*.58;
        float fibre=paperHeight(pulpPoint);
        vec2 stepUV=vec2(.038,0.);
        vec2 dh=vec2(paperHeight(pulpPoint-stepUV)-paperHeight(pulpPoint+stepUV),
                     paperHeight(pulpPoint-stepUV.yx)-paperHeight(pulpPoint+stepUV.yx));
        n=normalize(vec3(dh*stockDepth*1.14,1.));
        vec2 uv=(p.xy+stockDepth*.078*dh)/extent;
        vec4 mark=depth==0?vec4(0.):textureLod(printInk,
          vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY))),0.);
        if(depth==0)paperWeight+=1.;
        else if(wetPair){
          vec2 hit=vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY)));
          for(int k=0;k<inkBands;k++){
            vec4 box=bands[k];
            if(all(lessThanEqual(abs(hit-box.xy),box.zw))){seesPrint=true;break;}
          }
        }
        albedo=stockColour()*(1.+stockDepth*.26*fibre);
        if(depth>0&&mark.a>.0001){
          mark.a*=1.-smoothstep(.49,.506,max(abs(uv.x-.5),abs(uv.y-.5)));
          albedo*=printResponse(mark,fibre);
        }
      }else{
        vec4 k=pieces[id],st=state[id];
        float kind=paint[id].w;
        bool dark=k.w==1.&&kind==0., ivory=kind>0.;
        vec2 xy=(p.xy-k.xy)/k.z;
        vec2 q=xy+7.42*kilnPhase[id].xy;
        n=surfaceNormal(p,k,st,id);
        float inset=-outline(xy,k.w);
        float sd=signedCut(xy,k,st);
        bool chip=!gripChart&&k.z<10.&&kind!=0.&&kind!=3.;
        float top=chip?smoothstep(.03,.085,(p.z-st.x)/k.z):smoothstep(.16,.28,(p.z-st.x)/k.z);
        float cut=smoothstep(-.004,.010,sd)*top;
        float wall=(1.-smoothstep(.002,.016,abs(sd)))*top;
        float lip=1.-smoothstep(.02,.27,inset);
        float fired=kiln(q);
        // Low-amplitude waviness bends the virtual image of the room.
        vec2 wave=vec2(valueNoise(q*8.8)+.36*valueNoise(q*29.),
                       valueNoise(q.yx*7.1)+.36*valueNoise(q.yx*33.1));
        n=normalize(n+vec3(wave*(dark?.023:.038),0.));
        float view=clamp(dot(-rd,n),0.,1.);
        vec3 through=refract(rd,n,1./1.51);
        float travel=(.045+.042*lip)/max(.35,dot(-through,n));
        vec2 shifted=q+through.xy*travel;
        float grainDepth=kiln(shifted);
        vec3 base=clayPigment(k.w,palette,vec3(1.));
        bool vermilion=!ivory&&k.w==2.;
        if(vermilion)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));
        else if(!ivory&&k.w!=1.)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.52),vec3(.15),night));
        
        base*=exp(-extinction(k.w)*travel*(.75+.55*grainDepth));
        base*=max(.25,1.+(ivory?.29:.81)*grainDepth+(ivory?.14:.35)*fired);
        float edgeFiring=smoothstep(.16,.92,lip)*(.13+.66*smoothstep(.05,.42,grainDepth));
        base=mix(base,vec3(.162,.083,.042),.27*edgeFiring);
        if(dark)base=vec3(.006,.0053,.005)*(1.+.53*fired);
        base*=1.-.41*lip;
        
        // Painted and split glazes share the crown, but carry the actual
        // scale inks. A visitor is a warm translucent porcelain piece.
        bool shell=kind==1.||kind==2.||kind==6.||kind==7.;
        if(ivory){
          vec4 second=other[id];
          float v=acrossSplit(xy,second.w);
          float portion=kind==5.?smoothstep(-.11,.11,v):0.;
          base=kind==3.?vec3(.82,.67,.46):mix(pow(paint[id].rgb,vec3(2.2)),pow(second.rgb,vec3(2.2)),portion);
          if(shell){
            float width=clamp(abs(letters[id].w),letters[id].w<0.?.135:.065,.17);
            float band=kind==6.&&(gripChart||k.z<10.) ? 1.-smoothstep(.28,.36,inset) :
              1.-smoothstep(.5*width,.5*width+.037,abs(inset-.136));
            if(kind==7.)band*=smoothstep(-.18,.12,cos(12.*atan(xy.y,xy.x)));
            vec3 rim=kind==1.?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):pow(second.rgb,vec3(2.2));
            if(night>.5&&dot(rim,vec3(.213,.715,.072))<.16)rim=mix(rim,vec3(.94,.81,.60),.65);
            base=mix(mix(vec3(.80,.735,.643),vec3(.093,.079,.067),night),rim,band);
          }
          // Keep the authored pigment for choosing a legible engraving.
          // Resolve the clay's small density variations only afterwards.
        }
        vec3 pigment=pow(letters[id].rgb,vec3(2.2));
        vec3 luma=vec3(.213,.715,.072);
        float Y=dot(base,luma),T=dot(pigment,luma);
        bool useInk=ivory&&!shell&&kind!=3.&&(max(Y,T)+.05)/(min(Y,T)+.05)>4.5;
        bool reverse=useInk?T<Y:(shell?night<.5:ivory&&Y>.20);
        vec3 letter=useInk?pigment:(reverse?vec3(.007,.005,.004):vermilion?vec3(.98,.935,.85):vec3(.88,.804,.67));
        letter*=1.+.23*kiln(q*2.);
        
        // The pigmented layer lies under the clear coat. Its apparent
        // thickness rises at the turned edge, especially at grazing angles.
        if(ivory){
          float pathFactor=1.+.19*grainDepth+.055*fired+.88*(travel-.045);
          base=pow(max(base,vec3(.0001)),vec3(pathFactor))*
            max(.42,1.+.33*grainDepth+.21*fired)*(1.-.24*lip);
        }
        // A slightly granular inlay sits below the mouth of the cut.
        // The charcoal infill absorbs more than the glaze. Keep its
        // blacks through the wider night cast and optical flare.
        if(reverse&&night>.5)letter*=.32;
        letter*=1.+.10*fired+.12*grainDepth;
        vec3 diffuseFace=ivory?firedSurface(base,reverse):base;
        if(kind==6.&&!gripChart)diffuseFace*=outlineReturn(xy);
        if(vermilion)diffuseFace*=1.-.23*night*(1.-smoothstep(.32,.68,length(xy)));
        if(!reverse&&(kind==4.||kind==5.))diffuseFace*=1.-.50*(1.-smoothstep(.32,.68,length(xy)));
        albedo=mix(diffuseFace,letter,cut)*(1.-.39*wall);
        if(ivory&&reverse&&!chip)
          emission=backingFill(base,fillStops,inset)*(1.-cut)*(1.-.39*wall);
        // Weak continuous backlight within the white inlay. This moves
        // with the recess even at the darker end of the reading lamp.
        if(!reverse)emission=cut*vec3(.22,.207,.181)*(1.-.24*wall);
        
    float satinFace=smoothstep(.115,.34,inset);
        float textureWidth=clamp(.5+.9*fired-.38*grainDepth,.0,1.);
        rough=mix(mix(.010,.018,textureWidth),mix(.083,.119,textureWidth),satinFace);
        rough=mix(rough,.165,softGlaze)+.033*wall;
        glaze=.041285; matte=mix((gripChart?.92:.56)*satinFace,1.,cut);
        if(chip){
          float line=(1.-smoothstep(.018,.034,abs(inset-.107)))*top;
          float grain=paperHeight(p.xy*.71);
          albedo=mix(mix(vec3(.93,.823,.716),vec3(.103,.091,.067),night),
            mix(vec3(.12,.089,.076),vec3(.94,.846,.739),night),max(cut,line))*(1.+.23*grain);
          glaze=0.;
          n=normalize(n+vec3(grain*.25,paperHeight(.71*p.xy+.2)*.25,0.));
        }
        if(st.y>0.){
          for(int j=0;j<6;j++){if(j>=litCount)break;if(emitters[j]==id){lampSlot=j;break;}}
          if(lampSlot>=0){
            vec3 power=diffuser*noteGain(1.,noteStops);
            float height=(p.z-st.x)/k.z;
            if(depth==0&&height>=guideBottom&&height<guideBottom+guideHeight*apertureScale(st.x)){
              lampEmit+=guideLight(lampSlot,rd.z,xy);
            }
            float lipExit=!gripChart&&ivory&&reverse?1.-.36*night*cut:1.;
            lampEmit+=power*lipExit*litPorcelain(k,xy,through,(p.z-st.x)/k.z,inset,view,fired,
              grainDepth,cut,wall,(st.zw+xy*k.z)/extent,dark,ivory,reverse,base,kind==6.);
          }
        }
      }
      // Split the camera ray at the clear coat and trace both the reflected
      // room and the diffuse substrate. Retain secondary object intersections.
      ro=p+.016*n;
      if(depth==0&&glaze>0.){
        specD=microReflection(-rd,n,rough,specSample,glaze,specW);
        specP=ro; specW*=1.-.96*matte;
        albedo*=1.-specW;
        emission*=1.-specW; lampEmit*=1.-specW;
      }
      if(lampSlot>=0){
        vec3 add=throughput*lampEmit;
        if(lampSlot==0)rayEmit[0]+=add;else if(lampSlot==1)rayEmit[1]+=add;
        else if(lampSlot==2)rayEmit[2]+=add;else if(lampSlot==3)rayEmit[3]+=add;
        else if(lampSlot==4)rayEmit[4]+=add;else if(lampSlot==5)rayEmit[5]+=add;
      }
      if(depth!=0){rand();rand();}
      for(int j=0;j<6;j++){
        if(j>=litCount)break;
        vec2 u=fract(castSample+lampPhase[j]);
        rayEmit[j]+=diffuser*throughput*(castFrom(j,id,ro,n,albedo,ink,u)
                     +sideCast(j,id,ro,n,-rd,albedo,rough,glaze*(1.-matte),u));
      }
      rd=hemisphere(n);
      throughput*=albedo;
      if(max(throughput.r,max(throughput.g,throughput.b))<.002)break;
    }
    if(specW<=.0002)break;
    ro=specP;rd=specD;throughput=vec3(specW);
  }
  return radiance;
}

void main(){
  ivec2 p=pairOrigin.xy+ivec2(gl_FragCoord.xy);
  vec2 point=vec2(float(p.x)+.5,resolution.y-(float(p.y)+.5))*extent/resolution;
  float radius=6.;
  for(int j=0;j<moving;j++){
    radius=min(radius,length(point-regions[j].xy)/regions[j].z);
  }
  if(radius>=6.){
    outEmit0=vec4(0.);outEmit1=vec4(0.);outEmit2=vec4(0.);
    outEmit3=vec4(0.);outEmit4=vec4(0.);outEmit5=vec4(0.);
    return;
  }
  paperWeight=0.;
  seed=(uint(p.x)*1973u+uint(p.y)*9277u)|1u;
  rand();rand();vec2 B=vec2(rand(),rand()),C=vec2(rand(),rand());
  vec3 eBody[6],eSheet[6];
  for(int k=0;k<6;k++){eBody[k]=vec3(0.);eSheet[k]=vec3(0.);}
  int paperCount=0,kept=0;
  for(int i=0;i<8;i++){
    seesPrint=false;
    seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(i/4)*26699u+uint(i%4)*104729u)|1u;
    vec2 tile=vec2(i%2,(i/2)%2);
    vec2 sub=(tile+vec2(rand(),rand()))*.5-.5;
    float index=float(i);
    vec2 coat=fract(B+index*vec2(.43015971,.75487767));
    vec2 lampUV=fract(C+index*vec2(.61803399,.41421356));
    float before=paperWeight;
    path(point,sub*extent/resolution,vec2(0.),coat,lampUV);
    if(wetPair&&seesPrint)continue;
    if(paperWeight>before){
      paperCount++;
      for(int k=0;k<6;k++)if(k<litCount)eSheet[k]+=rayEmit[k];
    }else{
      for(int k=0;k<6;k++)if(k<litCount)eBody[k]+=rayEmit[k];
    }
    kept++;
  }
  outEmit0=storePair(eBody[0],eSheet[0],paperCount,kept,0);
  outEmit1=storePair(eBody[1],eSheet[1],paperCount,kept,0);
  outEmit2=storePair(eBody[2],eSheet[2],paperCount,kept,0);
  outEmit3=storePair(eBody[3],eSheet[3],paperCount,kept,0);
  outEmit4=storePair(eBody[4],eSheet[4],paperCount,kept,0);
  outEmit5=storePair(eBody[5],eSheet[5],paperCount,kept,0);
}`,warm:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}

in vec2 local;
flat in vec4 data,stone,bulb,glaze,other,label;
out vec4 color;
const vec2 grid=vec2(9.,3.);
const float stretch=1.;vec2 slope(){return vec2(0.);}
vec2 viewCell(){
  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;
  return clamp(uv,0.,1.)*(grid-1.);
}
vec4 fieldAt(sampler2D field,vec2 point,vec2 view){
  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);
  vec2 scale=1./vec2(grid.x,grid.y*4.);
  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;
  scale.y*=4.;
  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),
    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);
}
float gain(float x){return x*(.80+.20*x);}
float clayEdge(vec2 p,float kind,float profile){
  if(kind==1. || kind>2.5)return length(p)-1.;
  bool pillow=profile>1.5;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=pillow?.305:.217;
    float apothem=pillow?.902:.916;
    vec2 side=vec2(-.8660254,.5);
    a.x*=pillow?.911:.955;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=pillow?.918:.907;
  float r=pillow?.477:.352;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=pillow?.875:.858;
    r=pillow?.376:.264;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}

float shape(vec2 xy){
  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);
}

uniform sampler2D fieldStop;
uniform float satin;
vec3 axis(){return normalize(source-vec3(target.xy,0.));}
vec3 pathToLamp(int i,vec3 p){
  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);
  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);
  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);
}
vec3 footprint(vec3 p,vec3 ray){
  // Project through this pupil sample onto the plane of focus. The
  // optical axis remains attached to the musical subject during scroll.
  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;
  vec2 lateral=vec2(-aim.y,aim.x);
  vec2 e=vec2(dot(aim,q),dot(lateral,q));
  vec2 throwDir=normalize(source.xy-target.xy);
  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));
  float eccentricity=min(target.z,target.w)/max(target.z,target.w);
  // Anamorphic gate for a string or diagonal. A compact cue retains
  // more foreshortening along the projected axis of the circular lens.
  e-=.102*eccentricity*localDir*dot(localDir,e);
  vec2 v=e/target.zw;
  float along=dot(v,localDir);
  float r=length(v)/max(.82,1.015-.085*eccentricity*along);
  float meridian=along/max(.08,length(v));
  if(r>=2.1)return vec3(0.);
  return 1.16*texture(fieldStop,vec2(r/2.1,.5+.5*meridian)).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
uniform sampler2D skin,aux,glyphs,illumination;
uniform int litCount;
uniform vec4 lamps[6],energy[6];
// A second filter on the same source. w is the layout's signed axis,
// independent of the eye, key light and order in which voices started.
uniform vec4 secondLamps[6];
float acrossSplit(vec2 localPoint,float orientation){
  return orientation==2.?localPoint.y:orientation*localPoint.x;
}
vec3 exitDye(vec3 first,vec4 second,vec2 point,float blur){
  if(second.w==0.)return first;
  float fraction=smoothstep(-blur,blur,acrossSplit(point,second.w));
  return mix(first,second.rgb,fraction);
}
// Project the receiving point back onto the turned foot. The narrow
// refracted field retains a little more detail than the opal side wall.
vec3 footDye(vec3 first,vec4 second,vec2 receiver,float lift){
  return exitDye(first,second,normalize(receiver),.13+.38*lift);
}

// The same offset and .455-radius core used by the foot integration.
// An exit through a thin wall sees a larger solid angle of the core and
// a shorter path in the clay. Integrate the finite height into the width
// of the lobe. Keep the pattern in die coordinates as the eye moves.
float wallTransmission(vec2 at){
  float path=max(.18,length(at-vec2(.063,.072))-.455);
  return clamp(.349/(.088+path*path)*exp(3.38*(.55-path)),.30,1.85);
}

// A die travels .6 sheet units to its seat. The opening visible through
// the turned foot narrows as the air gap closes. Measure the distance
// from the outline so the four corners and split seam stay registered.
float seated(float clearance){
  return 1.-smoothstep(0.,.6,clearance);
}
vec2 focusedPoint(vec2 point,float gap,float seat){
  return point*(1.+.22*seat*max(0.,gap)/max(.01,length(point)));
}
// The emitting strip recedes under the lip as the die seats. Its lower
// edge is fixed relative to the foot. Never compress a thin printed chip.
float apertureScale(float clearance){
  return 1.-.24*seated(clearance);
}
uniform vec4 blockers[36];
uniform sampler2D printInk;
// Approximate the six nearby silhouettes between a point on the
// emitting band and a receiver. All distances are in emitter radii.
// The blocker base moves with its spring. A ray can now pass below it.
// The sign of each radius distinguishes a thin chip from a full die.
uniform float blockerTypes[36];
float bandHeight(int index){
  return lamps[index].z<0.?.048:.086+.0765*apertureScale(lamps[index].w);
}
float transmission(int index,vec2 from,vec2 to,float height,vec2 receiver){
  vec2 ray=to-from;
  float length2=max(.0001,dot(ray,ray)),vis=1.;
  for(int j=0;j<6;j++){
    vec4 b=blockers[6*index+j];
    if(b.z==0.)break;
    if(length(b.xy-receiver)<.02)continue;
    float t=dot(b.xy-from,ray)/length2;
    if(t<=0.||t>=1.)continue;
    float spread=.17*(1.-t)*apertureScale(lamps[index].w)+.035;
    float z=mix(lamps[index].w/abs(lamps[index].z)+bandHeight(index),height,t)-b.w;
    float radius=abs(b.z);
    vec2 top=(b.z<0.?vec2(.064,.106):vec2(.26,.46))*radius;
    float wall=smoothstep(-.046,.04,z)*(1.-smoothstep(top.x,top.y,z));
    // Use the same signed outline as the caster. Round, square, diamond
    // and hexagonal shoulders screen different parts of the aperture.
    float gap=radius*clayEdge((b.xy-from-t*ray)/radius,blockerTypes[6*index+j],2.);
    vis*=1.-wall*(1.-smoothstep(-spread,spread,gap));
  }
  return vis;
}

const vec3 luma=vec3(.2126,.7152,.0722);
vec3 linear(vec3 v){return pow(clamp(v,0.,1.),vec3(2.2));}
// Dielectric glaze. The emitter subtends a nonzero angle even under a
// mirror finish. Integrate its footprint into the apparent lobe width.
float glazeBRDF(vec3 n,vec3 v,vec3 l,float rough){
  vec3 h=normalize(l+v);
  float a2=rough*rough+.005;
  float nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h));
  float nl=max(.0,dot(n,l)),nv=max(.0,dot(n,v));
  float f=.041+.959*pow(1.-min(1.,vh),5.);
  float d=nh*nh*(a2-1.)+1.;
  float g=(nl+sqrt(a2+(1.-a2)*nl*nl))*(nv+sqrt(a2+(1.-a2)*nv*nv));
  return min(3.,a2*f*nl/max(.00001,d*d*g));
}
uniform bool gripChart;
float outline(vec2 xy,float k){return shape(xy);}
vec3 filamentTint(float x){float c=1.-smoothstep(.06,.88,x);return vec3(1.+.14*c,1.-.10*c,1.-.38*c);}
// Mapped porcelain is partly transmitting. Its thin coloured skin sits
// above a dark cavity, so only a fraction of the room light returns.
// Reserve the polished reflection and the lettering for their own paths.
vec3 firedSurface(vec3 pigment,bool opaqueCut){
  return pigment*(opaqueCut?mix(.40,.175,night):.76);
}
// On outlined fretboard notes, the dark clay behind a pale letter
// absorbs both the desk lamp and the internal light. Keep the rim clear.
float outlineReturn(vec2 xy){
  return 1.-.92*night*(1.-smoothstep(.42,.70,length(xy)));
}
// The pale glaze also admits diffuse room fill through its opal backing.
// Integrate the broad field separately from the directional reflection.
// This short path takes up less dye and closes at the rounded edge.
vec3 backingFill(vec3 pigment,float roomFill,float inset){
  vec3 ambientTint=gripChart?vec3(.78,.665,.56):vec3(.54,.423,.325);
  float room=night*roomFill*(target.z>0.?.79:1.);
  return sqrt(max(pigment,vec3(0.)))*ambientTint*(.93*room)*smoothstep(.0,.42,inset);
}

// A single white opal source below the crown. The inlaid inscription is
// translucent through to that source. Surrounding fired clay filters the
// same radiance along longer paths. All distances are in marker radii.
vec3 litPorcelain(vec4 k,vec2 xy,vec3 refracted,float thickness,float inset,
                  float view,float fired,float grain,float cut,float wall,vec2 uv,
                  bool dark,bool decorated,bool reverse,vec3 pigment,bool outlineOnly){
  // Open strings have no inscription. Only the inlaid shoulder transmits
  // light, leaving the centre and the outer edge readable on white paper.
  if(gripChart&&outlineOnly){
    float band=smoothstep(.08,.25,inset)*(1.-smoothstep(.30,.49,inset));
    vec3 dye=k.w==1.?vec3(.29,.144,.044):k.w==0.?vec3(.016,.060,.81):vec3(.69,.052,.009);
    return dye*band*(.65+.35*view)*(1.-.54*wall);
  }
  // The fired cap closes over the diffuser at .126. The engraving
  // removes part of it. Use the refracted path, including at the bevel.
  float depth=max(.035,thickness-.126)/max(.24,-refracted.z);
  vec2 exitPoint=xy+refracted.xy*depth-vec2(.063,.072);
  // Solid angle of the finite diffuser as seen from the refracted hit.
  float h2=depth*depth,area=.455*.455;
  float b=dot(exitPoint,exitPoint)+h2-area;
  float disk=.5*(1.-b*inversesqrt(b*b+4.*area*h2));
  // Integrate the inscription itself over short and long diffusion paths.
  // Mip levels are linear averages of the actual glyph coverage. Small
  // offsets in four directions smooth the wider footprint under the glaze.
  vec2 texel=k.z/extent;
  float pixels=texel.x*float(textureSize(glyphs,0).x);
  float scatterLength=sqrt(depth/.31);
  float lod=log2(max(1.,pixels*(.048+.082*scatterLength)));
  float shortWalk=textureLod(glyphs,uv,lod).b;
  float tightLod=log2(max(1.,pixels*.028));
  float tightWalk=textureLod(glyphs,uv,tightLod).b;
  vec2 r=texel*(.062+.135*scatterLength);
  vec2 a=vec2(.91,.41)*r,c=vec2(-.41,.91)*r;
  float longWalk=.25*(textureLod(glyphs,uv+a,lod+1.4).b+textureLod(glyphs,uv-a,lod+1.4).b+
      textureLod(glyphs,uv+c,lod+1.4).b+textureLod(glyphs,uv-c,lod+1.4).b);
  vec3 lamp=vec3(1.,.956,.876);
  vec3 filterRGB=dark?vec3(.28,.092,.022):
    k.w==2.?vec3(.79,.030,.009):k.w==0.?vec3(.016,.060,.81):vec3(.009,.48,.095);
  if(decorated){
    // A backlit filter passes its own hue even if its diffuse reflection
    // is dark. Bound the open channel separately from the other dyes.
    float peak=max(pigment.r,max(pigment.g,pigment.b));
    vec3 dye=pigment/max(.12,peak);
    filterRGB=max(vec3(.002),reverse?.81*pow(dye,vec3(1.65)):.235*dye);
  }
  // A dense coloured skin over a scattering body. Light that travels
  // sideways through the cap crosses more pigment. A clear inlay leaks
  // into the surrounding body while an opaque engraving absorbs light.
  float rho=clamp(1.+.32*grain+.23*fired,.64,1.36);
  vec3 tau=-log(clamp(filterRGB,.001,1.))*rho;
  float radial=length(exitPoint);
  float run=max(0.,radial-.455);
  float path=length(vec2(run,depth));
  vec3 ballistic=exp(-tau*(.50+1.45*depth));
  vec3 diffuse=exp(-tau*(.67+1.26*path));
  float fill=exp(-1.54*radial*radial);
  float shortReturn=reverse?-.28:.10;
  float longReturn=reverse?-.17:.22;
  vec3 body=ballistic*(.46*disk+shortReturn*shortWalk)+
            diffuse*(.68*fill+longReturn*longWalk);
  body=max(body,vec3(0.));
  // The broader source fills the curved cap. Preserve the dark cut all
  // the way to its wall. Give the transmitting channels more light than
  // the weak ones so the two dyes remain distinct through the shoulder.
  if(reverse){
    vec3 open=filterRGB/max(.01,max(filterRGB.r,max(filterRGB.g,filterRGB.b)));
    float fillGain=1.18+.38*smoothstep(.22,.80,radial);
    // Violet and red transmit less green and need more incident light.
    float lampGain=mix(1.85,1.,smoothstep(.12,.78,open.g));
    body*=fillGain*lampGain*(vec3(.50)+(.94+.40*smoothstep(.18,.81,radial))*open);
    if(!gripChart)body*=1.-.18*smoothstep(.02,.22,shortWalk);
    // The ivory grip has an opaque centre behind the number. Leave
    // the translucent shoulder free to carry the attack.
    if(gripChart)body*=mix(.07,.65,smoothstep(.40,.93,radial));
  }else{
    float radius=length(xy);
    float rimSeat=smoothstep(.06,.48,tightWalk);
    float coreGain=mix(.82,1.12,1.-smoothstep(.15,.88,radius));
    if(decorated){
      vec3 scatter=exp(-tau*(.45+.55*path));
      float green=filterRGB.g/.235;
      body+=(.58+.42*fill)*scatter*(.26+.20*(1.-green));
      body*=coreGain*(1.-.46*rimSeat);
    }else{
      // Let the central diffuser peak at the core and deepen smoothly toward
      // the shoulder. Keep the shadow confined to the carved stroke edge.
      vec3 scatter=exp(-tau*(.45+.55*path));
      float coreScatter=(.58+.42*fill)*(dark?.55:k.w==0.?.42:k.w==2.?.24:.22);
      body+=coreScatter*scatter;
      body*=coreGain*(1.-.52*rimSeat);
    }
    // On smaller chart dies digits sit closer to the rim; keep the core
    // warm while tightening stroke contrast around the numerals.
    if(gripChart)body*=mix(.76,1.,smoothstep(.22,.82,radius))*(1.-.34*rimSeat);
  }
  // Return from the walls of the cut and from the rounded shoulder.
  // Both lose energy at grazing angles. There is no perimeter emitter.
  float escape=(.36+.64*view)*smoothstep(-.015,.225,inset);
  body*=escape*(1.-(reverse?.60:.82)*wall)*max(.45,1.+.34*fired+.10*grain);
  float inlay=exp(-.21*(depth-.31))*(1.+.075*fired+.048*grain);
  // The clear insert reaches white well before the glaze. Diffuse the
  // excess within the plug to reduce flare in the tiny letter openings.
  float clearPath=reverse?0.:(1.34+.58*disk+.18*shortWalk)*inlay*(1.-.22*wall);
  // Keep Vermilion's core bright while giving Day white inlay extra separation.
  if(!gripChart&&!decorated&&k.w==2.){
    body*=1.+.06*night;
    clearPath*=1.+.28*(1.-night);
  }
  if(outlineOnly)body*=outlineReturn(xy);
  return lamp*mix(body,vec3(clearPath),cut);
}

void main(){
  if(max(abs(local.x),abs(local.y))>1.24)discard;
  vec2 view=viewCell();
  
  vec2 tex=local*vec2(-side,1.)/2.62;
  vec4 paint=fieldAt(skin,tex,view);
  vec4 map=fieldAt(aux,tex,view);
  float z=map.a*.5/max(.003,paint.a);
  vec2 xy=local*vec2(1.,stretch)+slope()*z;
  float edgeDepth=-shape(xy);
  float aa=clamp(fwidth(edgeDepth),.012,.16);
  // Surface slopes come from the same preintegrated depth that registers
  // the engraving. Divide by optical pixel span for a zoom-independent normal.
  
  vec2 grad=vec2(dFdx(edgeDepth),-dFdy(edgeDepth))*pixels/extent*stone.z;
  float r=clamp(1.-edgeDepth/.59,0.,1.);
  float rim=max(0.,.137-max(0.,edgeDepth));
  float bevel=rim*inversesqrt(max(.00012,.137*.137-rim*rim));
  float crown=.104*smoothstep(0.,1.,r)*6.*r*(1.-r)/.59;
  vec2 dz=-.188*xy+grad*(crown+bevel);

  if(paint.a<.003)discard;
  vec3 N=normalize(vec3(-dz,1.)),V=normalize(vec3(slope(),1.));
  vec2 uv=(data.xy+xy*stone.z)/extent;
  float cut=texture(glyphs,uv).b*smoothstep(.13,.25,z);
  float letter=smoothstep(.01,.78,cut),lip=4.*cut*(1.-cut);
  int kind=int(round(glaze.w));
  bool slate=stone.w==0. && night<.5;
  bool ivory=stone.w==0. && !slate;
  bool shell=kind==1||kind==2||kind==6||kind==7;
  bool mini=label.w<0.;
  vec3 body=paint.rgb/paint.a;vec3 raw=body*body*mix(2.,6.,night);
  vec3 incoming=vec3(.927,.915,.91);
  if(night>.5){
    vec2 pos=stone.xy/extent;
    if(side>0.)pos.x=1.-pos.x;
    vec3 pool=texture(illumination,gripChart?vec2(.38,.12)+vec2(.24,.76)*pos:pos).rgb;
    pool=mix(vec3(.167,.136,.109),sqrt(.36*pool*pool+.205*vec3(.041,.036,.031)),.01);
    incoming=max(vec3(.08),pool*pool*2./vec3(.041,.036,.031)-(.6-fill)*vec3(.54,.423,.325));
    raw*=clamp(1.-(.6-fill)*vec3(.54,.423,.325)/(incoming+.28),.1,1.);
  }
  float roll=1.-smoothstep(.01,.31,edgeDepth);
  float depth=smoothstep(.02,.405,z);
  float area=clamp(dot(N,V),0.,1.);
  vec3 paper=mix(vec3(.91,.867,.775),vec3(.088,.076,.067),night);
  vec3 bone=vec3(.941,.809,.598),ink=vec3(.014,.010,.008);
  vec3 base=raw;
  vec3 inscription=slate?vec3(.765,.694,.585):ivory?ink:bone;
  vec3 surface=slate?vec3(.008,.007,.006):ivory?vec3(.94,.87,.77):
    stone.w==1.?vec3(.41,.031,.014):stone.w==2.?vec3(.016,.117,.063):vec3(.016,.054,.26);
  // The gloss roll is the physical ceramic underneath every dyed variant.
  float reflection=max(0.,min(raw.r,min(raw.g,raw.b))-.105*dot(raw,luma));
  if(ivory)reflection=max(0.,dot(raw,luma)-dot(incoming,luma)*.88);
  float shade=(.29+.71*depth)*(.68+.32*area)*(1.-.44*roll);
  if(kind==0){
    // Finer pigmentation in the fired pieces. Preserve the white window.
    if(stone.w==1.)surface=vec3(.37,.017,.015);
    if(stone.w==2.){
    surface=vec3(.37,.017,.015);
    float diffuse=max(0.,raw.g-raw.r);
    base=raw+diffuse*vec3(3.1,-.92,-.21);
}
    if(stone.w==3.)base*=vec3(.97,1.05,1.12);
  }else{
    vec3 enamel=linear(glaze.xyz),stripe=linear(other.xyz);
    if(kind==5){
      float axis=other.w==2.?xy.y:xy.x*other.w;
      enamel=mix(enamel,stripe,smoothstep(-aa*.75,aa*.75,axis));
    }
    if(shell){
      float w=clamp(abs(label.w),.065,.17);
      if(mini)w=max(w,.135);
      float band=gripChart&&kind==6?1.-smoothstep(.32-aa*.5,.32+aa*.5,edgeDepth):1.-smoothstep(.5*w,.5*w+aa,abs(edgeDepth-.136));
      if(kind==7){
        float theta=atan(xy.y,xy.x);
        band*=smoothstep(-.18,.12,cos(12.*theta));
      }
      vec3 rim=kind==1?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):stripe;
      if(night>.5&&dot(rim,luma)<.16)rim=mix(rim,bone,.65);
      enamel=mix(paper,rim,band);
    }
    if(kind==3)enamel=vec3(.815,.637,.431);
    surface=enamel;
    vec3 lightTint=incoming/max(.28,dot(incoming,luma));
    vec3 tintLight=mix(incoming,lightTint,night*.44);
    if(ivory){
      vec3 L=normalize(vec3(.51*side,-.65,.76));
      reflection+=.53*glazeBRDF(N,V,L,.17);
      shade*=.76+.31*max(0.,dot(N,L));
    }
    base=firedSurface(enamel,shell?night<.5:dot(enamel,luma)>.20)*shade*tintLight+reflection*(shell?.32:.76)*vec3(.97,.99,1.);
    // Use the authored countercolour when it gives enough separation.
    vec3 authored=linear(label.rgb);
    float Y=dot(enamel,luma),T=dot(authored,luma);
    inscription=(max(Y,T)+.05)/(min(Y,T)+.05)>4.1?authored:Y>.20?ink:bone;
    if(shell)inscription=mix(ink,bone,night);
    if(kind==3)inscription=ink;
    if(kind==5){
      // A hairline key follows the letter across both halves of the glaze.
      vec2 dx=vec2(1./pixels.x,0.),dy=vec2(0.,1./pixels.y);
      float under=max(max(texture(glyphs,uv+dx).b,texture(glyphs,uv-dx).b),
        max(texture(glyphs,uv+dy).b,texture(glyphs,uv-dy).b));
      base=mix(base,dot(inscription,luma)<.2?bone:ink,.65*under);
    }
  }
  
  if(kind==0&&stone.w==2.){
    float body=max(0.,base.r-base.g);
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));
    base=max(vec3(0.),base+body*(surface-vec3(.37,.017,.015))/.353);
    // Match the continuous fill behind Crown's clear inserts.
    inscription=vec3(.98,.935,.85)+vec3(.12,.112,.098)/max(incoming,vec3(.23));
  }else if(kind==0&&(stone.w==1.||stone.w==3.)){
    // Recover the diffuse dye from the baked red square (stone.w==1) or blue hexagon (stone.w==3).
    vec3 oldDye=stone.w==1.?vec3(.37,.017,.015):vec3(.014,.061,.284);
    float diffuse=stone.w==1.?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.52),vec3(.15),night));
    base=max(vec3(0.),base+diffuse*(surface-oldDye));
  }
  if(night>.5 && kind==0 && stone.w!=0.){
    // Separate the diffuse return from the baked specular peak. Give the
    // rounded edges the same softbox as slate, even outside the key light.
    vec3 L=normalize(vec3(.62*side,-.66,.82));
    float falloff=.72+.34*max(0.,dot(N,L));
    vec3 diffuse=surface*shade*falloff*(.58+.34*incoming);
    base=.24*base+.78*diffuse+.86*glazeBRDF(N,V,L,mix(.103,.23,satin));
    base+=surface*.28*exp(-abs(edgeDepth-.083)*38.);
  }
  if(kind==0&&stone.w==0.){
    inscription=vec3(.69,.653,.59);
    if(night>.5){
      surface=vec3(.012,.015,.021);
      vec3 L=normalize(vec3(.62*side,-.66,.82));
      vec3 H=normalize(V+L);
      float key=glazeBRDF(N,V,L,mix(.086,.224,satin));
      vec3 tangent=normalize(cross(H,vec3(0.,0.,1.)));
      vec2 offset=vec2(dot(N,tangent),dot(N,cross(H,tangent)));
      float softbox=exp(-dot(offset*vec2(14.,36.),offset));
      vec3 rim=mix(vec3(.024,.023,.022),vec3(.155,.143,.118),max(0.,dot(N,L)));
      vec3 room=clamp(incoming,vec3(.31),vec3(2.3));
      base=surface*(.58+.62*max(0.,dot(N,L)))*room+
        (1.18*key+softbox*.115)*sqrt(room)+rim*pow(roll,3.);
      base+=vec3(.19,.181,.16)*exp(-abs(edgeDepth-.072)*43.);
      inscription=vec3(.72,.697,.655)/max(.42,dot(incoming,luma));
    }
  }
  if(kind==0&&stone.w==2.)base*=1.-.16*night*(1.-smoothstep(.32,.68,length(xy)));
  if((kind==4||kind==5)&&dot(inscription,luma)>.2)base*=1.-.24*(1.-smoothstep(.32,.68,length(xy)));

  vec2 pos=stone.xy+local*stone.z;
  vec3 point=vec3(pos+(data.z+z*stone.z)*slope(),data.z+z*stone.z);
  
  if(target.z>0.){
    vec3 irradiance=vec3(0.),shine=vec3(0.);
    vec3 centerCone=footprint(point,source-point);
    if(max(centerCone.x,max(centerCone.y,centerCone.z))>1e-4)for(int i=0;i<4;i++){
      vec3 ray=pathToLamp(i,point);
      vec3 L=normalize(ray);
      vec3 incomingRay=footprint(point,ray)*solidAngle(ray);
      irradiance+=incomingRay*max(0.,dot(N,L));
      shine+=incomingRay*glazeBRDF(N,V,L,mix(mix(.116,.048,roll),.225,satin));
    }
    base=base*ambient()+keyLight()*(surface*irradiance+shine*(shell?.42:1.19));
    incoming=incoming*ambient()+keyLight()*irradiance;
  }
  // Direct view of other luminous shoulders and their reflected return.
  // Apply before inlay and voice light. Silent neighbours stay identifiable.
  // Intersect the reflected view with the actual sheet. Only the turned
// shoulder can see it. Keep the print sample outside the emitter loop.
vec3 reflected=reflect(-V,N);
vec3 paperReturn=vec3(0.);
if(litCount>0 && !gripChart && edgeDepth<.26 && reflected.z<-.082){
  vec2 hit=(point.xy-reflected.xy*(point.z/reflected.z))/extent;
  if(all(greaterThan(hit,vec2(0.))) && all(lessThan(hit,vec2(1.)))){
    vec4 pigment=textureLod(printInk,hit,0.);
    paperReturn=pigment.a*(linear(pigment.rgb)-mix(vec3(.80,.735,.643),vec3(.037,.031,.026),night))
      *smoothstep(.082,.35,-reflected.z)*(1.-smoothstep(.12,.26,edgeDepth));
  }
}
// The three-point angular approximation used while the tracer links.
// Sample each exit separately so a lifted blocker can uncover just one
// side of a split marker. Face, glaze and letter share the same visibility.
for(int i=0;i<litCount;i++){
  vec4 emitter=lamps[i];
  float band=emitter.z<0.?.38:apertureScale(emitter.w);
  emitter.z=abs(emitter.z);
  vec2 centre=(stone.xy-emitter.xy)/emitter.z;
  float sep=length(centre);
  if(sep<.01||sep>5.75)continue;
  vec2 p=(point.xy-emitter.xy)/emitter.z;
  float r=length(p);
  if(r>4.68||r<.2)continue;
  vec2 axis=p/r,lateral=vec2(-axis.y,axis.x);
  float sideView=max(0.,-dot(axis,normalize(xy+vec2(.0001))));
  if(sideView<=0.)continue;
  float height=point.z/emitter.z;
  float dz=(emitter.w-point.z)/emitter.z+bandHeight(i);
  float rough=mix(.11,.245,satin)+min(.14,.86*aa);
  vec3 sum=vec3(0.);
  for(int j=-1;j<=1;j++){
    float t=float(j);
    vec2 exitPoint=axis*(1.-.18*abs(t))+lateral*(.57*t);
    vec3 ray=vec3(exitPoint-p,dz);
    float rr=dot(ray,ray);
    vec3 L=ray*inversesqrt(max(rr,.0001));
    float visibility=transmission(i,exitPoint,p,height,centre);
    float weight=visibility*(j==0?.48:.26)*wallTransmission(exitPoint)/(.59+rr);
    vec3 dye=exitDye(energy[i].rgb,secondLamps[i],exitPoint,.17);
    float nl=max(0.,dot(N,L));
    vec3 broad=nl*(surface*.65+.043);
    vec3 spec=vec3(.94*glazeBRDF(N,V,L,rough));
    float inlet=sideView*(1.-smoothstep(.18,.38,edgeDepth));
    float scatter=exp(-6.1*max(edgeDepth,0.))*sideView*inlet;
    vec3 under=scatter*(vec3(.044)+.20*surface)+sideView*roll*(.024+.046*surface);
    under+=scatter*seated(data.z)*(.18*surface+.028);
    vec3 response=max(vec3(0.),broad+spec+under+paperReturn*sideView*mix(.065,.19,night));
    sum+=weight*dye*response*(1.+inlet*mix(.46,1.44,night));
  }
  base+=sum*band*gain(energy[i].a)*filamentTint(energy[i].a)*(1.-smoothstep(3.5,4.68,r));
}

  // The illuminated core is separated from its glazed skin and matte
  // engraving. The auxiliary table is the traced through-light convolved
  // at two different mean free paths, with wavelength-dependent weights.
  bool negative=dot(inscription,luma)<.16;
  vec3 name=inscription*incoming*(1.-.14*lip);
  if(!negative)name=max(name,vec3(.35,.31,.25));
  float intensity=gain(data.w);
  
  if(kind==6&&!gripChart)base*=outlineReturn(xy);
  if(gripChart&&night>.5){
    // Keep the polish on the rim. The recessed centre should read
    // as an opening even when a window is directly behind the eye.
    if(kind==6)base=mix(base,surface*incoming*.45,smoothstep(.32,.44,edgeDepth));
    if(kind==4){
      vec3 L=normalize(vec3(.62*side,-.66,.82));
      float edge=1.-smoothstep(.10,.38,edgeDepth);
      base+=edge*glazeBRDF(N,V,L,.092)*vec3(1.04,.97,.87);
    }
  }
  if(negative&&night>.5)name*=.32;
  if(kind!=0&&negative&&(gripChart||stone.z>=10.))base+=backingFill(surface,fill,edgeDepth);
  if(data.w>0.){
    float type=stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25;
    vec3 flux=litPorcelain(vec4(stone.xyz,type),xy,refract(-V,N,1./1.51),z,edgeDepth,
      clamp(dot(V,N),0.,1.),0.,0.,letter,lip,uv,kind==0&&type==1.,kind!=0,negative,surface,kind==6);
    vec3 exitLight=flux*exp2(2.25)*intensity*filamentTint(data.w);
    base+=exitLight;
    name+=exitLight;
  }
  vec3 radiance=mix(base,name,letter);
  color=vec4(radiance*paint.a,paint.a);
}`,spill:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}

in vec2 local;
flat in vec4 data,stone,bulb,glaze,other,label;
out vec4 color;
const vec2 grid=vec2(9.,3.);
const float stretch=1.;vec2 slope(){return vec2(0.);}
vec2 viewCell(){
  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;
  return clamp(uv,0.,1.)*(grid-1.);
}
vec4 fieldAt(sampler2D field,vec2 point,vec2 view){
  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);
  vec2 scale=1./vec2(grid.x,grid.y*4.);
  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;
  scale.y*=4.;
  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),
    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);
}
float gain(float x){return x*(.80+.20*x);}
float clayEdge(vec2 p,float kind,float profile){
  if(kind==1. || kind>2.5)return length(p)-1.;
  bool pillow=profile>1.5;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=pillow?.305:.217;
    float apothem=pillow?.902:.916;
    vec2 side=vec2(-.8660254,.5);
    a.x*=pillow?.911:.955;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=pillow?.918:.907;
  float r=pillow?.477:.352;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=pillow?.875:.858;
    r=pillow?.376:.264;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}

float shape(vec2 xy){
  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);
}

uniform sampler2D printInk;

vec3 absorption(vec4 ink,float fibre,vec3 stock){
  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));
  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);
  // The meniscus wicks along the existing paper relief. A partly
  // covered edge picks up the grain, a full stroke keeps its silhouette.
  // Use the same sheet-locked fibre for the cast, reflection and print.
  float wick=.069+.74*tooth;
  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);
  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  // Preserve hue in small, saturated strokes. Opaque light inks scatter
  // the incident colour on charcoal stock rather than bleaching the paper.
  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}

vec3 absorption(vec4 ink,float fibre){
  return absorption(ink,fibre,mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night));
}

uniform sampler2D lens,fibre;
uniform vec4 blockers[36];
uniform vec4 lamps[6];
uniform int litCount;
// A second filter on the same source. w is the layout's signed axis,
// independent of the eye, key light and order in which voices started.
uniform vec4 secondLamps[6];
float acrossSplit(vec2 localPoint,float orientation){
  return orientation==2.?localPoint.y:orientation*localPoint.x;
}
vec3 exitDye(vec3 first,vec4 second,vec2 point,float blur){
  if(second.w==0.)return first;
  float fraction=smoothstep(-blur,blur,acrossSplit(point,second.w));
  return mix(first,second.rgb,fraction);
}
// Project the receiving point back onto the turned foot. The narrow
// refracted field retains a little more detail than the opal side wall.
vec3 footDye(vec3 first,vec4 second,vec2 receiver,float lift){
  return exitDye(first,second,normalize(receiver),.13+.38*lift);
}

// The same offset and .455-radius core used by the foot integration.
// An exit through a thin wall sees a larger solid angle of the core and
// a shorter path in the clay. Integrate the finite height into the width
// of the lobe. Keep the pattern in die coordinates as the eye moves.
float wallTransmission(vec2 at){
  float path=max(.18,length(at-vec2(.063,.072))-.455);
  return clamp(.349/(.088+path*path)*exp(3.38*(.55-path)),.30,1.85);
}

// A die travels .6 sheet units to its seat. The opening visible through
// the turned foot narrows as the air gap closes. Measure the distance
// from the outline so the four corners and split seam stay registered.
float seated(float clearance){
  return 1.-smoothstep(0.,.6,clearance);
}
vec2 focusedPoint(vec2 point,float gap,float seat){
  return point*(1.+.22*seat*max(0.,gap)/max(.01,length(point)));
}
// The emitting strip recedes under the lip as the die seats. Its lower
// edge is fixed relative to the foot. Never compress a thin printed chip.
float apertureScale(float clearance){
  return 1.-.24*seated(clearance);
}
// Approximate the six nearby silhouettes between a point on the
// emitting band and a receiver. All distances are in emitter radii.
// The blocker base moves with its spring. A ray can now pass below it.
// The sign of each radius distinguishes a thin chip from a full die.
uniform float blockerTypes[36];
float bandHeight(int index){
  return lamps[index].z<0.?.048:.086+.0765*apertureScale(lamps[index].w);
}
float transmission(int index,vec2 from,vec2 to,float height,vec2 receiver){
  vec2 ray=to-from;
  float length2=max(.0001,dot(ray,ray)),vis=1.;
  for(int j=0;j<6;j++){
    vec4 b=blockers[6*index+j];
    if(b.z==0.)break;
    if(length(b.xy-receiver)<.02)continue;
    float t=dot(b.xy-from,ray)/length2;
    if(t<=0.||t>=1.)continue;
    float spread=.17*(1.-t)*apertureScale(lamps[index].w)+.035;
    float z=mix(lamps[index].w/abs(lamps[index].z)+bandHeight(index),height,t)-b.w;
    float radius=abs(b.z);
    vec2 top=(b.z<0.?vec2(.064,.106):vec2(.26,.46))*radius;
    float wall=smoothstep(-.046,.04,z)*(1.-smoothstep(top.x,top.y,z));
    // Use the same signed outline as the caster. Round, square, diamond
    // and hexagonal shoulders screen different parts of the aperture.
    float gap=radius*clayEdge((b.xy-from-t*ray)/radius,blockerTypes[6*index+j],2.);
    vis*=1.-wall*(1.-smoothstep(-spread,spread,gap));
  }
  return vis;
}

vec3 filamentTint(float x){float c=1.-smoothstep(.06,.88,x);return vec3(1.+.14*c,1.-.10*c,1.-.38*c);}
void main(){
  vec2 xy=local*vec2(1.,stretch)-slope()*data.z/stone.z;
  float d=length(xy);
  if(d<.52||d>4.65)discard;
  float gap=shape(xy);
  if(gap<-.26)discard;
  // Visibility from the emitting rim to the paper. Blockers are selected
  // from this note's six nearest neighbours once per pose on the CPU.
  int row=0;
  for(int j=0;j<litCount;j++)if(distance(stone.xy,lamps[j].xy)<.01)row=j;

  vec2 direction=normalize(xy),across=vec2(-direction.y,direction.x);
  float vis=0.;
  for(int j=-1;j<=1;j++){
    float side=float(j);
    vec2 from=direction*(1.-.18*abs(side))+across*(.57*side);
    vis+=(j==0?.48:.26)*transmission(row,from,xy,0.,vec2(99.));
  }
  float h=data.z/stone.z;
  
  vec2 uv=pageUV();
  vec4 paper=texture(fibre,uv*extent*2.4/vec2(textureSize(fibre,0)));
  vec4 ink=texture(printInk,uv);
  vec3 response=ink.a>.0001?absorption(ink,paper.a):vec3(1.);
  // The focused lobe comes from the refracted finite bevel. The wider
  // Lambertian component comes from the exposed side of the ceramic.
  
  vec2 sub=clamp(focusedPoint(xy,gap,seated(data.z))/5.2+.5,vec2(.5/160.),vec2(1.-.5/160.));
  float plane=clamp(h/.195,0.,1.)*11.;
  vec2 origin=(vec2(stone.w,floor(plane))+sub)/vec2(4.,12.);
  vec3 lower=texture(lens,origin).rgb;
  vec3 upper=texture(lens,origin+vec2(0.,step(plane,11.-.0001)/12.)).rgb;
  vec3 caustic=mix(lower*lower,upper*upper,fract(plane));
    // Evaluate the two exits separately. The thin chip has a low edge
  // and no turned foot. The lens field already includes the offset core.
  bool chip=lamps[row].z<0.;
  float g=max(gap,0.),height=bandHeight(row)+h;
  float x=g+.027;
  float q=x*x+height*height;
  float belt=x*height/(q*sqrt(q))*inversesqrt(1.+2.4*q);
  // The prepared silhouette is centred on the die, with no parallax
  // at the shoulder. Leave room for the shadow under the closest edge.
  float seat=seated(data.z);
  float contact=smoothstep(.047,.245+.024*seat,g+.57*h);
  vec4 second=secondLamps[row];
  vec3 pigment=footDye(bulb.rgb,second,xy,h);
  vec3 dye=exitDye(bulb.rgb,second,normalize(xy),.17+.48*sqrt(g/(1.+g)));
  vec3 milk=mix(dye,vec3(dot(dye,vec3(.213,.715,.072))),.105);
  vec3 focus=chip?vec3(0.):mix(pigment,pigment*pigment,.36)*caustic*(1.+.22*seat);
  // Project to the closest contour. A thin wall directs more light
  // outwards and the grazed paper picks up more of its fibre relief.
  float facing=wallTransmission(xy*(1.-g/length(xy)));
  vec3 power=gain(bulb.a)*filamentTint(bulb.a)*vis*(1.-smoothstep(2.22,3.5,g));
  vec3 wall=milk*facing*(belt*.166+.052/(1.+g*(3.2+6.6*g)))*(chip?.38:1.);
  if(!chip)wall*=apertureScale(data.z);
  // Match the night exposure of the traced foot and the softer wall.
  float grazing=1.-smoothstep(.08,.34,height*inversesqrt(q));
  vec3 exposure=focus*mix(4.18,1.58,night)+wall*mix(2.31+.53*grazing,.716+.45*grazing,night);
  vec3 reflected=mix(response,min(vec3(2.24),sqrt(response)),night);
  color=vec4(power*exposure*contact*reflected*(.05+paper.a),0.);

}`,unpack:`#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D tile;
uniform ivec2 tileOrigin;
layout(location=0) out vec4 outColor;
layout(location=1) out vec4 outShare;

void main(){
  vec4 sampleValue=texelFetch(tile,ivec2(gl_FragCoord.xy)-tileOrigin,0);
  // Outside every active radius the resting history stays in place.
  if(sampleValue.a<0.)discard;
  uvec3 code=floatBitsToUint(sampleValue.rgb);
  uvec3 light=(code>>10u)&65535u;
  outColor=vec4(unpackHalf2x16(light.r).x,unpackHalf2x16(light.g).x,
                unpackHalf2x16(light.b).x,sampleValue.a);
  outShare=vec4(vec3(code&1023u)/1023.,1.);
}
`,film:`#version 300 es
precision highp float;
uniform highp sampler2D negative;
uniform vec2 extent;
out vec4 color;

// Each lobe integrates a rotated footprint on the linear image pyramid.
// Work in physical sheet units so turning the neck or changing the number
// of frets does not change the spread relative to the engraving.
vec3 spread(vec2 uv,vec2 pixel,float lod,vec2 axis){
  lod=max(0.,lod);
  vec2 d=exp2(lod)*pixel;
  vec2 x=d*axis,y=d*vec2(-axis.y,axis.x);
  return .25*(textureLod(negative,uv+x,lod).rgb+textureLod(negative,uv-x,lod).rgb+
              textureLod(negative,uv+y,lod).rgb+textureLod(negative,uv-y,lod).rgb);
}
vec3 throughLens(vec2 uv,vec2 pixel){
  float stop=log2(max(1.,13./(pixel.x*extent.x)));
  vec3 ray=textureLod(negative,uv,0.).rgb;
  vec3 fine=spread(uv,pixel,stop-3.65,vec2(.41,.17));
  vec3 close=spread(uv,pixel,stop-2.18,vec2(.17,.41));
  vec3 wide=spread(uv,pixel,stop-.61,vec2(.41,-.17));
  // Keep within the prepared pass's two-texel border at stop + 1.45.
  vec3 veil=spread(uv,pixel,stop+.95,vec2(.17,-.41));
  // Every ray, including the print, contributes to small-angle flare.
  // Reallocate a share from the direct image, preserving a flat field.
  vec3 lens=ray+.012*(fine-ray)+.007*(close-ray)+.007*(wide-ray)+.005*(veil-ray);
  // A weak return through the base exposes the red layer over a longer
  // path. Most of the blue is absorbed close to the original ray.
  vec3 back=mix(fine,close,vec3(.78,.54,.30));
  back=mix(back,wide,vec3(.32,.16,.06));
  return mix(lens,back,vec3(.008,.0029,.0011));
}
vec3 printDensity(vec3 exposure){
  // Couple the layers before compression. A hot white inlay can lose
  // chroma gradually while a thin saturated reflection retains its hue.
  vec3 h=max(vec3(0.),exposure);
  float Y=dot(h,vec3(.2126,.7152,.0722));
  h=mix(h,vec3(Y),.16*Y*Y/(3.40+Y*Y));
  // Leave the first few steps above black open. Give the transition
  // from contact shadow to textured stock a little more separation.
  // One density for all layers keeps a coloured glint in the shadow.
  float peak=max(h.r,max(h.g,h.b));
  float toe=smoothstep(.001,.008,peak)*(1.-smoothstep(.008,.036,peak));
  h*=1.-.19*toe;
  // A gentle toe, steeper midtones and a shoulder with no hard white
  // clip. Preserve black exactly.
  vec3 slope=4.5*h;
  return h*(slope+.16)/(h*(slope+1.06)+.416);
}
void main(){
  vec2 pixel=1./vec2(textureSize(negative,0)),uv=gl_FragCoord.xy*pixel;
  vec2 q=uv-.5;
  float falloff=1./(1.+.118*dot(q,q));
  vec3 linear=printDensity(throughLens(uv,pixel)*(.765*falloff*falloff));
  vec3 display=mix(12.92*linear,1.055*pow(linear,vec3(1./2.4))-.055,step(vec3(.0031308),linear));
#ifdef CHART
  color=vec4(display,texelFetch(negative,ivec2(gl_FragCoord.xy),0).a);
#else
  color=vec4(display,1.);
#endif
}
`,expose:`#version 300 es
precision highp float;
uniform highp sampler2D frame, printInk, paperShare;
uniform vec2 screen,extent;
uniform float night,tiltY;
out vec4 color;
float grain(vec2 p){
  vec3 v=fract(p.xyx*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z)-.5;
}

float valueNoise(vec2 p){
  vec2 base=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(grain(base),grain(base+vec2(1,0)),f.x),
             mix(grain(base+vec2(0,1)),grain(base+vec2(1)),f.x),f.y);
}

vec3 absorption(vec4 ink,float fibre,vec3 stock){
  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));
  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);
  // The meniscus wicks along the existing paper relief. A partly
  // covered edge picks up the grain, a full stroke keeps its silhouette.
  // Use the same sheet-locked fibre for the cast, reflection and print.
  float wick=.069+.74*tooth;
  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);
  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  // Preserve hue in small, saturated strokes. Opaque light inks scatter
  // the incident colour on charcoal stock rather than bleaching the paper.
  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}
// Uncoated stock, in sheet coordinates. The coarse variation is the
// clumping of the pulp. Two finer, differently oriented fibre families
// interrupt it. The same relief drives the normal and the ink transfer.
float paperHeight(vec2 uv){
  vec2 p=mat2(.811,.585,-.585,.811)*uv;
  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;
  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));
  return .31*valueNoise(p*.62)+.37*valueNoise(v*2.85)+.40*lay+
         .26*valueNoise(p*8.4)+.14*valueNoise(uv*17.);
}
vec3 stockColour(){
  return mix(vec3(.80,.735,.643),vec3(.037,.031,.026),night);
}
vec3 printResponse(vec4 mark,float relief){
  // Ink bridges the low points imperfectly. Keep dry gaps modest even
  // for fine fret numbers. The rest of the tooth enters optical dot gain.
  float dry=smoothstep(.09,.49,-relief);
  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a)*smoothstep(.02,.32,mark.a)*.24;
  mark.a=max(0.,mark.a*(1.-.063*dry)-lift);
  return absorption(mark,.94+.26*relief,stockColour());
}


vec3 wetDye(vec2 q,float phase,vec3 dye,float neutral,out float edge){
  vec2 cell=floor(q*22.);
  vec3 h=fract(cell.xyx*vec3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+19.19);
  float grain=fract((h.x+h.y)*h.z);
  float settle=smoothstep(.04,.94,phase);
  vec2 spot=q-vec2(-.48+.43*settle,.77);
  spot=vec2(dot(spot,vec2(.86,.51)),dot(spot,vec2(-.51,.86)));
  edge=exp(-dot(spot*vec2(3.6,22.),spot))*(1.-settle)*(.86+.28*grain);
  // Keep the musical colour. Clear binder reads a little cooler while
  // wet, then the warm neutral pigment shows through.
  vec3 body=dye*mix(vec3(.96,1.025,1.08),vec3(1.,.96,.91),settle);
  vec3 sheen=mix(vec3(.25,.088,.046),vec3(.22,.20,.16),neutral);
  return body*(.94+.045*grain)+max(dye.r,max(dye.g,dye.b))*edge*sheen;
}
uniform int wetCount;
uniform vec4 wetStop[8],wetColour[8];
uniform vec2 wetGauge[8];
// Change in sheet radiance. The dry impression already includes paper
// between the fibres, so exchange only the part occupied by the dye.
vec3 wetPaper(vec2 p,float coverage,vec3 dry,float night,float fibre,
              sampler2D plate,vec2 uv,vec2 pitch){
  vec3 sum=vec3(0.);
  for(int i=0;i<8;i++){
    if(i>=wetCount)break;
    vec4 stop=wetStop[i], paint=wetColour[i];
    float r=abs(stop.z);
    vec2 q=(p-stop.xy)/r;
    if(max(abs(q.x),abs(q.y))>2.2)continue;
    float edge;
    vec3 dye=wetDye(vec2(q.x,-q.y),stop.w,paint.rgb,paint.a==1.?1.:0.,edge);
    vec2 a=abs(q);
    float d=length(q);
    if(paint.a==2.)d=(a.x+a.y)*.707107;
    if(paint.a==0.)d=max(a.x,a.y);
    if(paint.a==1.25)d=max(a.y,dot(a,vec2(.866,.5)));
    // The press knocks out the grid under a named mark. Inside the
    // outer pen edge the plate contains both the letter and the stroke.
    vec2 gauge=wetGauge[i];
    float limit=1.-smoothstep(gauge.x,gauge.x+gauge.y,(d-1.)*r);
    float cover=coverage*limit;
    float gap=stop.z<0.?max(d-1.,0.):abs(d-1.);
    float spread=exp(-gap*4.7)*(1.-smoothstep(.64,1.,gap));
    // Gather light from the actual letterforms, including accidentals.
    // Keep the counters open and stop before sampling a passing string.
    if(stop.z>0. && d<.78){
      vec2 dx=vec2(.12*r*pitch.x,0.),dy=vec2(0.,.12*r*pitch.y);
      float nearInk=texture(plate,uv+dx).a+texture(plate,uv-dx).a
                   +texture(plate,uv+dy).a+texture(plate,uv-dy).a;
      spread+=.22*nearInk*(1.-smoothstep(.54,.78,d));
    }
    float scatter=(1.-coverage)*spread*clamp(1.+.38*fibre,.62,1.38);
    // At noon a pale lamp alone clips against the stock. Fluorescence
    // absorbs short wavelengths and returns light in the dye's band.
    float power=max(paint.r,max(paint.g,paint.b));
    float activeDye=power/(.38+.68*power);
    vec3 hue=dye/max(.001,power);
    vec3 day=hue*(paint.a==1.?vec3(1.02,.27,.064):hue);
    day+=edge*vec3(.16,.075,.035);
    vec3 source=mix(day,1.55*hue,night);
    vec3 loss=dry*mix(vec3(.78),vec3(.24),night);
    vec3 bounce=mix(day*.94-dry*(1.-min(day,vec3(1.)))*.36,hue*.37,night);
    sum+=activeDye*((source-loss)*cover+bounce*scatter);
  }
  return sum;
}
vec3 paperAt(ivec2 p,ivec2 size){
  p=clamp(p,ivec2(0),size-1);
  return texelFetch(frame,p,0).rgb*texelFetch(paperShare,p,0).rgb;
}
vec3 paperLight(vec2 uv,vec3 total){
  ivec2 size=textureSize(frame,0);
  if(all(equal(size,ivec2(screen))))
    return total*texelFetch(paperShare,ivec2(gl_FragCoord.xy),0).rgb;
  // Above the trace pixel ceiling, filter the premultiplied paper
  // contributions separately. Interpolating the fractions loses light.
  vec2 xy=uv*vec2(size)-.5,f=fract(xy);
  ivec2 p=ivec2(floor(xy));
  vec3 a=mix(paperAt(p,size),paperAt(p+ivec2(1,0),size),f.x);
  vec3 b=mix(paperAt(p+ivec2(0,1),size),paperAt(p+ivec2(1),size),f.x);
  return min(total,mix(a,b,f.y));
}
void main(){
  vec2 uv=gl_FragCoord.xy/screen;
  vec4 traced=textureLod(frame,uv,0.);
  vec4 ink=textureLod(printInk,vec2(uv.x,1.-uv.y),0.);
  vec3 light=traced.rgb;
  vec3 paper=traced.rgb;
  if(ink.a>.0001){
    vec2 xy=vec2(uv.x,.5+(.5-uv.y)*length(vec2(1.,tiltY)))*extent;
    vec3 dye=printResponse(ink,paperHeight(.58*xy));
    vec3 sheet=paperLight(uv,light);
    light=(light-sheet)+sheet*dye;
    paper*=dye;
  }
  if(wetCount>0){
    vec2 p=vec2(uv.x,1.-uv.y)*extent;
    vec3 visible=paperLight(uv,traced.rgb)/max(traced.rgb,vec3(.00001));
    light+=visible*wetPaper(p,ink.a,paper,night,paperHeight(.58*p),printInk,p/extent,1./extent);
  }
  color=vec4(light,1.);
}
`,vertex:`#version 300 es
    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`,room:"optics/crown.bin?v=79df10b032",dye:`#version 300 es
precision highp float;
precision highp int;
uniform vec4 radiance[16];
uniform vec4 stops[16];
uniform vec2 pens[16];
uniform float night;
uniform vec2 extent;

vec3 chartSource(vec2 q,float phase,vec3 dye,float kind,float pen,float night){
  float wet=1.-smoothstep(.18,1.,phase);
  float neutral=kind==1.?1.:0.;
  // Optical path to the outside of this impression. The plate still
  // provides the exact edge, rounded corners and finger-number cuts.
  vec2 a=abs(q);
  float depth=kind==1.?1.-length(q):kind==2.?.89-.707107*(a.x+a.y):.90-max(a.x,a.y);
  float inset=depth+pen;
  float lip=1.-smoothstep(.035,.22,inset);
  float window=dot(q,vec2(-.48,.877));
  float flank=dot(q,vec2(.877,.48))-.48*(.62-wet);
  float band=(window-.49-.32*wet)*5.;
  float satin=exp(-band*band-flank*flank*1.65)*wet;
  // Light escapes most freely at the thin edge. A dense centre
  // preserves a dark field behind the number as the shoulder lights.
  float bed=.98+.16*window;
  float rim=lip*(.5+.5*window)*mix(1.4,2.7,neutral)*(.55+.45*wet);
  if(pen>0.)rim*=.20;
  float peak=max(dye.r,max(dye.g,dye.b));
  float catchLight=mix(.78*satin,4.2*satin*satin,neutral);
  return dye*(bed+(rim+catchLight)*mix(1.,.52,night))
       +vec3(.084*peak*satin*(1.-neutral));
}
// Use the local paper normal and fibre height for the light leaving the
// dye and for the longer, more strongly filtered path through the sheet.
vec3 chartExposure(vec3 direct,vec3 flux,float grain,float slope,float night,
                   vec4 ink,float printed,vec3 reflected){
  float tooth=clamp(grain,-.72,.72);
  float facing=clamp(slope,-.8,.8);
  vec3 body=direct*(1.+.46*tooth+.37*facing);
  float paper=1.-ink.a;
  // Graphite takes up part of the return. Pale rules at night reflect
  // more than the dark rules by day. Reverse type remains legible.
  float rule=ink.a*(1.-printed)*mix(1.-smoothstep(.38,.76,ink.r),smoothstep(.24,.66,ink.r),night);
  float path=clamp(1.+.64*tooth+.42*facing,.42,1.62);
  vec3 bleed=flux*path;
  // The local field already contains reflected room light. Use its
  // colour for the return through daylight stock. Leave the camera's
  // shoulder to develop the combined exposure once.
  vec3 returnLight=bleed/(1.+bleed*mix(.24,.45,night));
  vec3 stock=mix(clamp(reflected,vec3(.62),vec3(1.12)),vec3(1.),night);
  return body+returnLight*(paper*stock+rule*mix(.155,.53,night));
}
uniform sampler2D separation;
uniform vec2 pixels;
out vec4 color;

// The press records the numeral and the string in the same separation.
// Take the glyph coverage out of the emitting area before diffusion.
void main(){
  vec2 uv=gl_FragCoord.xy/pixels;
  vec4 ink=texture(separation,vec2(uv.x,1.-uv.y));
  ink.a*=1.-ink.g;
  int lane=clamp(int(round(ink.b*255./16.)),0,15);
  // Alpha carries the transmission of the daylight screen. Sideways
  // light enters the stock before it reaches this absorbing layer.
  if(ink.a==0.||radiance[lane].a==0.){color=vec4(0.);return;}
  vec4 stop=stops[lane];
  vec3 dye=chartSource((uv*extent-stop.xy)/max(1.,stop.z),stop.w,
                       radiance[lane].rgb,pens[lane].x,pens[lane].y,night);
  // The concentrated return through the wet edge is directional.
  // Only the diffuse portion travels sideways through the paper.
  float gain=max(dye.r,max(dye.g,dye.b));
  vec3 base=radiance[lane].rgb;
  float exitance=max(base.r,max(base.g,base.b));
  float transmission=max(1.,gain/max(.001,exitance*1.25));
  color=vec4(ink.a*dye/transmission,radiance[lane].a*transmission);
}
`},wt.charts=function(z,e,ae){"use strict";const Se=new Set,se=new Map;let m;function b(Y,I){Y.gripError||(Y.gripError=String(I),Se.clear(),console.warn("Folio is using standard chart lighting",I),queueMicrotask(()=>Y.refreshSurfaces?.()))}function le(Y){const I=document.createElement("canvas"),o=I.getContext("webgl2",{alpha:!0,premultipliedAlpha:!1,depth:!1,antialias:!1});if(!o?.getExtension("EXT_color_buffer_float"))throw Error("Missing linear plate");I.addEventListener("webglcontextlost",w=>{w.preventDefault(),b(Y,"Chart context lost")});function Ae(w){const F=o.createProgram();for(const[ie,P]of[[o.VERTEX_SHADER,e.vertex],[o.FRAGMENT_SHADER,w]]){const Q=o.createShader(ie);o.shaderSource(Q,P),o.compileShader(Q),o.attachShader(F,Q),o.deleteShader(Q)}o.linkProgram(F);const U={};return{id:F,at:ie=>ie in U?U[ie]:U[ie]=o.getUniformLocation(F,ie)}}const ve=Ae(ae.dye),ge=Ae(e.chart),Ee=Ae(ae.film.replace("300 es",`300 es
#define CHART`).replaceAll("negative","plate"));function xe(w=!1){const F=o.createTexture();o.bindTexture(o.TEXTURE_2D,F),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR);for(const U of[o.TEXTURE_WRAP_S,o.TEXTURE_WRAP_T])o.texParameteri(o.TEXTURE_2D,U,w?o.REPEAT:o.CLAMP_TO_EDGE);return F}function Fe(w,F){if(se.has(w))return se.get(w);se.set(w,null),fetch(z.files[w]).then(U=>{if(!U.ok)throw Error("Missing "+w);return new Response(U.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()}).then(U=>{if(Y.gripError)return;if(U.byteLength!==F[0]*F[1]*4)throw Error("Invalid "+w);const ie=xe(w==="fibre");o.texImage2D(o.TEXTURE_2D,0,o.RGBA8,...F,0,o.RGBA,o.UNSIGNED_BYTE,new Uint8Array(U)),se.set(w,ie);for(const P of Se)P.ready&&P.pcTrace&&P.host.isConnected&&(P.valid=null,P.schedule(!1));Se.clear()}).catch(U=>b(Y,U))}const r=o.createFramebuffer(),Z=xe(),f=xe(),n=xe(),d=xe(),t=new Float32Array(64),x=new Float32Array(64),V=new Float32Array(32);let s,re=!1;function oe(w,F,U,ie){o.activeTexture(o.TEXTURE0+U),o.bindTexture(o.TEXTURE_2D,ie),o.uniform1i(w.at(F),U)}return(w,F,U)=>{const ie=Fe("fibre",z.fibre),P=Fe((w.night?"night":"day")+"-light",z.light);if(!ie||!P)return Se.add(w),!1;if(!re){for(const{id:G}of[ve,ge,Ee])if(!o.getProgramParameter(G,o.LINK_STATUS))throw Error([o.getProgramInfoLog(G),...o.getAttachedShaders(G).map(ye=>o.getShaderInfoLog(ye))].join(" "));re=!0}const{cw:Q,ch:qe,unit:ze,under:Me}=w;if(o.bindFramebuffer(o.FRAMEBUFFER,r),I.width!==Q||I.height!==qe||!s){I.width=Q,I.height=qe,o.viewport(0,0,Q,qe);for(const G of[n,d])if(o.bindTexture(o.TEXTURE_2D,G),o.texImage2D(o.TEXTURE_2D,0,o.RGBA16F,Q,qe,0,o.RGBA,o.HALF_FLOAT,null),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR_MIPMAP_LINEAR),o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,G,0),o.checkFramebufferStatus(o.FRAMEBUFFER)!==o.FRAMEBUFFER_COMPLETE)throw Error("Invalid chart plate")}if(s!==F.ink||F.dirty){for(const[G,ye]of[[Z,F.ink],[f,F.mask]])o.bindTexture(o.TEXTURE_2D,G),o.texImage2D(o.TEXTURE_2D,0,o.RGBA,o.RGBA,o.UNSIGNED_BYTE,ye);s=F.ink,F.dirty=!1}function Ve(G,ye){o.framebufferTexture2D(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,ye,0),o.useProgram(G.id),oe(G,"fibre",1,ie),o.uniform2f(G.at("extent"),w.W*ze,w.H*ze),o.uniform2f(G.at("pixels"),Q,qe),o.uniform1f(G.at("night"),+w.night)}if(U.length){t.fill(0);for(const{k:G,I:ye,phase:Ue}of U){const ce=Number(G.id.slice(1));if(!(ce>=0&&ce<16)||G.type>2)continue;const X=window.IntervalFolioLit.chartDye(G,w.night);for(let H=0;H<3;H++)t[4*ce+H]=ye*X[H];t[4*ce+3]=w.night?1:G.type===2?.27:.21,V[2*ce]=G.type,V[2*ce+1]=G.sw/(2*G.M),x[4*ce]=G.x*ze,x[4*ce+1]=(w.H-G.y)*ze,x[4*ce+2]=G.M*ze,x[4*ce+3]=Ue}Ve(ve,d),oe(ve,"separation",0,f),o.uniform4fv(ve.at("radiance[0]"),t),o.uniform4fv(ve.at("stops[0]"),x),o.uniform2fv(ve.at("pens[0]"),V),o.drawArrays(o.TRIANGLES,0,3)}Ve(ge,n),oe(ge,"printInk",0,Z),oe(ge,"illumination",2,P),oe(ge,"typePlate",4,f),oe(ge,"emitted",3,d),U.length&&o.generateMipmap(o.TEXTURE_2D);const{at:be}=ge;return o.uniform1i(be("sounding"),U.length?1:0),o.uniform1f(be("side"),Y.side),o.uniform1f(be("fill"),Y.fill),o.uniform4fv(be("page"),w.vp||[0,0,w.W,w.H]),o.uniform1f(be("pageUnit"),ze),o.uniform1i(be("inset"),+w.inset),o.drawArrays(o.TRIANGLES,0,3),o.bindFramebuffer(o.FRAMEBUFFER,null),o.useProgram(Ee.id),oe(Ee,"plate",0,n),o.generateMipmap(o.TEXTURE_2D),o.uniform2f(Ee.at("extent"),w.W*ze,w.H*ze),o.drawArrays(o.TRIANGLES,0,3),(Me.width!==Q||Me.height!==qe)&&(Me.width=Q,Me.height=qe),w.uctx.globalCompositeOperation="copy",w.uctx.drawImage(I,0,0),!0}}return(Y,I,o,Ae)=>{if(!I.ink||!Y.sheetInk||Ae.gripError)return!1;try{return m||=le(Ae),m(Y,I,o)}catch(ve){return b(Ae,ve),!1}}},wt})(),!0),{nx:9,ny:3,tile:112,span:2.62,shadow:72,reach:5.6,W:1130,H:284,fibre:[512,256],light:[640,160],r:13,spp:256,lens:[640,1920],tiltY:0,nightRange:6,covered:!0,fieldStop:[512,48],production:!0,files:{fibre:"optics/fibre.bin?v=93f441c467",lens:"optics/lens.bin?v=29c443a18b","field-stop":"optics/field-stop.bin?v=3fd0f62b2a","day-light":"optics/day-light.bin?v=4231d258ba","day-shadow":"optics/day-shadow.bin?v=6a15953eee","day-face":"optics/day-face.bin?v=aa3b77de31","day-aux":"optics/day-aux.bin?v=3df21831f1","night-light":"optics/night-light.bin?v=c3dd9c524c","night-shadow":"optics/night-shadow.bin?v=17039a6bf2","night-face":"optics/night-face.bin?v=237c9e7a61","night-aux":"optics/night-aux.bin?v=e10094eb64"}},{vertex:`#version 300 es
    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`,instanced:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;

layout(location=0) in vec4 position;
layout(location=1) in vec4 pose;
layout(location=2) in vec4 lamp;
layout(location=3) in vec4 pigment;
layout(location=4) in vec4 second;
layout(location=5) in vec4 engraved;
out vec2 local;
flat out vec4 data,stone,bulb,glaze,other,label;
uniform float span;
uniform int activeOnly;
void main(){
  vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1);
  local=(v-.5)*span;
  vec2 uv=(position.xy+local*position.z)/extent;
  gl_Position=vec4(2.*uv.x-1.,1.-2.*uv.y,0.,1.);
  if(activeOnly==1&&lamp.w<=0.)gl_Position=vec4(-2.,0.,0.,1.);
  stone=position;data=pose;bulb=lamp;glaze=pigment;other=second;label=engraved;
}`,ground:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}

uniform sampler2D fieldStop;
uniform float satin;
vec3 axis(){return normalize(source-vec3(target.xy,0.));}
vec3 pathToLamp(int i,vec3 p){
  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);
  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);
  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);
}
vec3 footprint(vec3 p,vec3 ray){
  // Project through this pupil sample onto the plane of focus. The
  // optical axis remains attached to the musical subject during scroll.
  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;
  vec2 lateral=vec2(-aim.y,aim.x);
  vec2 e=vec2(dot(aim,q),dot(lateral,q));
  vec2 throwDir=normalize(source.xy-target.xy);
  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));
  float eccentricity=min(target.z,target.w)/max(target.z,target.w);
  // Anamorphic gate for a string or diagonal. A compact cue retains
  // more foreshortening along the projected axis of the circular lens.
  e-=.102*eccentricity*localDir*dot(localDir,e);
  vec2 v=e/target.zw;
  float along=dot(v,localDir);
  float r=length(v)/max(.82,1.015-.085*eccentricity*along);
  float meridian=along/max(.08,length(v));
  if(r>=2.1)return vec3(0.);
  return 1.16*texture(fieldStop,vec2(r/2.1,.5+.5*meridian)).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
uniform sampler2D printInk;

vec3 absorption(vec4 ink,float fibre,vec3 stock){
  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));
  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);
  // The meniscus wicks along the existing paper relief. A partly
  // covered edge picks up the grain, a full stroke keeps its silhouette.
  // Use the same sheet-locked fibre for the cast, reflection and print.
  float wick=.069+.74*tooth;
  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);
  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  // Preserve hue in small, saturated strokes. Opaque light inks scatter
  // the incident colour on charcoal stock rather than bleaching the paper.
  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}

vec3 absorption(vec4 ink,float fibre){
  return absorption(ink,fibre,mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night));
}

vec3 wetDye(vec2 q,float phase,vec3 dye,float neutral,out float edge){
  vec2 cell=floor(q*22.);
  vec3 h=fract(cell.xyx*vec3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+19.19);
  float grain=fract((h.x+h.y)*h.z);
  float settle=smoothstep(.04,.94,phase);
  vec2 spot=q-vec2(-.48+.43*settle,.77);
  spot=vec2(dot(spot,vec2(.86,.51)),dot(spot,vec2(-.51,.86)));
  edge=exp(-dot(spot*vec2(3.6,22.),spot))*(1.-settle)*(.86+.28*grain);
  // Keep the musical colour. Clear binder reads a little cooler while
  // wet, then the warm neutral pigment shows through.
  vec3 body=dye*mix(vec3(.96,1.025,1.08),vec3(1.,.96,.91),settle);
  vec3 sheen=mix(vec3(.25,.088,.046),vec3(.22,.20,.16),neutral);
  return body*(.94+.045*grain)+max(dye.r,max(dye.g,dye.b))*edge*sheen;
}
uniform int wetCount;
uniform vec4 wetStop[8],wetColour[8];
uniform vec2 wetGauge[8];
// Change in sheet radiance. The dry impression already includes paper
// between the fibres, so exchange only the part occupied by the dye.
vec3 wetPaper(vec2 p,float coverage,vec3 dry,float night,float fibre,
              sampler2D plate,vec2 uv,vec2 pitch){
  vec3 sum=vec3(0.);
  for(int i=0;i<8;i++){
    if(i>=wetCount)break;
    vec4 stop=wetStop[i], paint=wetColour[i];
    float r=abs(stop.z);
    vec2 q=(p-stop.xy)/r;
    if(max(abs(q.x),abs(q.y))>2.2)continue;
    float edge;
    vec3 dye=wetDye(vec2(q.x,-q.y),stop.w,paint.rgb,paint.a==1.?1.:0.,edge);
    vec2 a=abs(q);
    float d=length(q);
    if(paint.a==2.)d=(a.x+a.y)*.707107;
    if(paint.a==0.)d=max(a.x,a.y);
    if(paint.a==1.25)d=max(a.y,dot(a,vec2(.866,.5)));
    // The press knocks out the grid under a named mark. Inside the
    // outer pen edge the plate contains both the letter and the stroke.
    vec2 gauge=wetGauge[i];
    float limit=1.-smoothstep(gauge.x,gauge.x+gauge.y,(d-1.)*r);
    float cover=coverage*limit;
    float gap=stop.z<0.?max(d-1.,0.):abs(d-1.);
    float spread=exp(-gap*4.7)*(1.-smoothstep(.64,1.,gap));
    // Gather light from the actual letterforms, including accidentals.
    // Keep the counters open and stop before sampling a passing string.
    if(stop.z>0. && d<.78){
      vec2 dx=vec2(.12*r*pitch.x,0.),dy=vec2(0.,.12*r*pitch.y);
      float nearInk=texture(plate,uv+dx).a+texture(plate,uv-dx).a
                   +texture(plate,uv+dy).a+texture(plate,uv-dy).a;
      spread+=.22*nearInk*(1.-smoothstep(.54,.78,d));
    }
    float scatter=(1.-coverage)*spread*clamp(1.+.38*fibre,.62,1.38);
    // At noon a pale lamp alone clips against the stock. Fluorescence
    // absorbs short wavelengths and returns light in the dye's band.
    float power=max(paint.r,max(paint.g,paint.b));
    float activeDye=power/(.38+.68*power);
    vec3 hue=dye/max(.001,power);
    vec3 day=hue*(paint.a==1.?vec3(1.02,.27,.064):hue);
    day+=edge*vec3(.16,.075,.035);
    vec3 source=mix(day,1.55*hue,night);
    vec3 loss=dry*mix(vec3(.78),vec3(.24),night);
    vec3 bounce=mix(day*.94-dry*(1.-min(day,vec3(1.)))*.36,hue*.37,night);
    sum+=activeDye*((source-loss)*cover+bounce*scatter);
  }
  return sum;
}uniform bool gripChart;

uniform sampler2D fibre,illumination,seen;
uniform int directOnly;
out vec4 color;
void main(){
  vec2 uv=pageUV(),p=uv*extent;
  vec4 stock=texture(fibre,p*2.4/vec2(textureSize(fibre,0)));
  vec3 light=stock.rgb*stock.rgb*2.;
  vec4 ink=texture(printInk,uv);
  vec3 pass=ink.a>.0001?absorption(ink,stock.a):vec3(1.);
  if(directOnly==0){
    if(night>.5){
      vec3 pool=texture(illumination,gripChart?vec2(.38,.12)+vec2(.24,.76)*vec2(side<0.?uv.x:1.-uv.x,uv.y):vec2(side<0.?uv.x:1.-uv.x,uv.y)).rgb;
      pool=mix(vec3(.167,.136,.109),sqrt(.36*pool*pool+.205*vec3(.041,.036,.031)),.01);
      light=pool*pool*2.*light/vec3(.927,.898,.887);
      light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));
    }
    if(target.z>0.)light*=ambient();
    color=vec4(light*pass+wetPaper(p,ink.a,light*pass,night,(stock.a-.94)*6.,printInk,uv,1./extent),1.);
    return;
  }
  vec2 relief=vec2(dFdx(stock.a),-dFdy(stock.a));
  vec3 point=vec3(p,0.);
  vec3 cone=footprint(point,point+vec3(0.,0.,1.));
  if(max(cone.x,max(cone.y,cone.z))<.001)discard;
  vec3 n=normalize(vec3(-1.22*relief,1.));
  vec4 vis=texelFetch(seen,ivec2(gl_FragCoord.xy),0);
  float direct=0.;
  for(int i=0;i<4;i++){
    vec3 ray=pathToLamp(i,point);
    direct+=vis[i]*solidAngle(ray)*max(0.,dot(n,normalize(ray)));
  }
  vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);
  color=vec4(paper*pass*keyLight()*direct*cone*(1.+.26*(stock.a-.94)),0.);
}`,shade:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}

in vec2 local;
flat in vec4 data,stone,bulb,glaze,other,label;
out vec4 color;
const vec2 grid=vec2(9.,3.);
const float stretch=1.;vec2 slope(){return vec2(0.);}
vec2 viewCell(){
  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;
  return clamp(uv,0.,1.)*(grid-1.);
}
vec4 fieldAt(sampler2D field,vec2 point,vec2 view){
  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);
  vec2 scale=1./vec2(grid.x,grid.y*4.);
  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;
  scale.y*=4.;
  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),
    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);
}
float gain(float x){return 1.72*x/(.72+x);}

uniform sampler2D shadows;
void main(){
  vec2 coord=local*vec2(1.,stretch)-slope()*(data.z/stone.z);
  vec2 p=coord*vec2(-side,1./stretch)/5.6;
  if(max(abs(p.x),abs(p.y))>.47)discard;
  vec2 pair=fieldAt(shadows,p,viewCell()).rg*(255./224.);
  float attenuation=mix(pair.x,pair.y,clamp(data.z/1.5,0.,1.));
  attenuation=mix(attenuation,1.,smoothstep(1.5,2.47,length(coord)));
  
  if(glaze.w==6.||glaze.w==7.)attenuation=mix(attenuation,1.,.55);
  color=vec4(vec3(attenuation),1.);
}`,visibility:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}

in vec2 local;
flat in vec4 data,stone,bulb,glaze,other,label;
out vec4 color;
const vec2 grid=vec2(9.,3.);
const float stretch=1.;vec2 slope(){return vec2(0.);}
vec2 viewCell(){
  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;
  return clamp(uv,0.,1.)*(grid-1.);
}
vec4 fieldAt(sampler2D field,vec2 point,vec2 view){
  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);
  vec2 scale=1./vec2(grid.x,grid.y*4.);
  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;
  scale.y*=4.;
  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),
    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);
}
float gain(float x){return 1.72*x/(.72+x);}
float clayEdge(vec2 p,float kind,float profile){
  if(kind==1. || kind>2.5)return length(p)-1.;
  bool pillow=profile>1.5;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=pillow?.305:.217;
    float apothem=pillow?.902:.916;
    vec2 side=vec2(-.8660254,.5);
    a.x*=pillow?.911:.955;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=pillow?.918:.907;
  float r=pillow?.477:.352;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=pillow?.875:.858;
    r=pillow?.376:.264;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}

float shape(vec2 xy){
  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);
}

uniform sampler2D fieldStop;
uniform float satin;
vec3 axis(){return normalize(source-vec3(target.xy,0.));}
vec3 pathToLamp(int i,vec3 p){
  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);
  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);
  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);
}
vec3 footprint(vec3 p,vec3 ray){
  // Project through this pupil sample onto the plane of focus. The
  // optical axis remains attached to the musical subject during scroll.
  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;
  vec2 lateral=vec2(-aim.y,aim.x);
  vec2 e=vec2(dot(aim,q),dot(lateral,q));
  vec2 throwDir=normalize(source.xy-target.xy);
  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));
  float eccentricity=min(target.z,target.w)/max(target.z,target.w);
  // Anamorphic gate for a string or diagonal. A compact cue retains
  // more foreshortening along the projected axis of the circular lens.
  e-=.102*eccentricity*localDir*dot(localDir,e);
  vec2 v=e/target.zw;
  float along=dot(v,localDir);
  float r=length(v)/max(.82,1.015-.085*eccentricity*along);
  float meridian=along/max(.08,length(v));
  if(r>=2.1)return vec3(0.);
  return 1.16*texture(fieldStop,vec2(r/2.1,.5+.5*meridian)).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
void main(){
  vec2 q=local*vec2(1.,stretch)-slope()*data.z/stone.z;
  if(dot(q,q)>9.2)discard;
  vec3 p=vec3(stone.xy+local*stone.z,0.);
  float lift=data.z/stone.z;
  vec4 visible;
  for(int i=0;i<4;i++){
    vec3 ray=pathToLamp(i,p);
    vec2 v=ray.xy/ray.z*vec2(1.,stretch);
    vec2 foot=q+v*lift;
    float sd=min(shape(foot+.055*v)+.016,
      min(shape(foot+.235*v),shape(foot+.354*v)+.076));
    sd=min(sd,shape(foot+.438*v)+.43);
    float penumbra=.027+.046*lift+.013*length(v);
    visible[i]=smoothstep(-penumbra,penumbra,sd);
  }
  color=visible;
}`,spill:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}

in vec2 local;
flat in vec4 data,stone,bulb,glaze,other,label;
out vec4 color;
const vec2 grid=vec2(9.,3.);
const float stretch=1.;vec2 slope(){return vec2(0.);}
vec2 viewCell(){
  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;
  return clamp(uv,0.,1.)*(grid-1.);
}
vec4 fieldAt(sampler2D field,vec2 point,vec2 view){
  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);
  vec2 scale=1./vec2(grid.x,grid.y*4.);
  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;
  scale.y*=4.;
  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),
    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);
}
float gain(float x){return 1.72*x/(.72+x);}
float clayEdge(vec2 p,float kind,float profile){
  if(kind==1. || kind>2.5)return length(p)-1.;
  bool pillow=profile>1.5;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=pillow?.305:.217;
    float apothem=pillow?.902:.916;
    vec2 side=vec2(-.8660254,.5);
    a.x*=pillow?.911:.955;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=pillow?.918:.907;
  float r=pillow?.477:.352;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=pillow?.875:.858;
    r=pillow?.376:.264;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}

float shape(vec2 xy){
  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);
}

uniform sampler2D printInk;

vec3 absorption(vec4 ink,float fibre,vec3 stock){
  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));
  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);
  // The meniscus wicks along the existing paper relief. A partly
  // covered edge picks up the grain, a full stroke keeps its silhouette.
  // Use the same sheet-locked fibre for the cast, reflection and print.
  float wick=.069+.74*tooth;
  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);
  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  // Preserve hue in small, saturated strokes. Opaque light inks scatter
  // the incident colour on charcoal stock rather than bleaching the paper.
  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}

vec3 absorption(vec4 ink,float fibre){
  return absorption(ink,fibre,mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night));
}

uniform sampler2D lens,fibre;
uniform vec4 blockers[36];
uniform vec4 lamps[6];
uniform int litCount;
void main(){
  vec2 xy=local*vec2(1.,stretch)-slope()*data.z/stone.z;
  float d=length(xy);
  if(d<.52||d>4.65)discard;
  float gap=shape(xy);
  if(gap<-.26)discard;
  // Visibility from the emitting rim to the paper. Blockers are selected
  // from this note's six nearest neighbours once per pose on the CPU.
  int row=0;
  for(int j=0;j<litCount;j++)if(distance(stone.xy,lamps[j].xy)<.01)row=j;
  vec2 v=normalize(local+vec2(.0001));
  float vis=1.;
  for(int j=0;j<6;j++){
    vec4 b=blockers[row*6+j];
    if(b.z<=0.)break;
    float a=dot(b.xy,v);
    if(a<=.35||a>=length(local))continue;
    float f=length(b.xy-v*a)/b.z;
    vis*=mix(.035,1.,smoothstep(.66,1.14+.09*(a-1.),f));
  }
  float h=data.z/stone.z;
  
  vec2 uv=pageUV();
  vec4 paper=texture(fibre,uv*extent*2.4/vec2(textureSize(fibre,0)));
  vec4 ink=texture(printInk,uv);
  vec3 response=ink.a>.0001?absorption(ink,paper.a):vec3(1.);
  // The focused lobe comes from the refracted finite bevel. The wider
  // Lambertian component comes from the exposed side of the ceramic.
  
  vec2 sub=clamp(xy/5.2+.5,vec2(.5/160.),vec2(1.-.5/160.));
  float plane=clamp(h/.195,0.,1.)*11.;
  vec2 origin=(vec2(stone.w,floor(plane))+sub)/vec2(4.,12.);
  vec3 lower=texture(lens,origin).rgb;
  vec3 upper=texture(lens,origin+vec2(0.,step(plane,11.-.0001)/12.)).rgb;
  vec3 caustic=mix(lower*lower,upper*upper,fract(plane));
  
  float g=max(gap,0.),height=.171+h;
  float x=g+.027;
  float q=x*x+height*height;
  float belt=x*height/(q*sqrt(q))*inversesqrt(1.+2.4*q);
  float contact=smoothstep(.008,.105,g+.29*h);
  vec3 pigment=bulb.rgb;
  float Y=dot(pigment,vec3(.213,.715,.072));
  vec3 milk=mix(pigment,vec3(Y),.105);
  vec3 focused=mix(pigment,pigment*pigment,.46)*caustic;
  float facing=.92+.22*dot(normalize(xy),vec2(.59,.81));
  float power=gain(bulb.a)*vis*(1.-smoothstep(2.22,3.5,g));
  vec3 wall=milk*(belt*contact*.215+.066/(1.+g*(3.2+6.6*g)));
  vec3 exposure=focused*mix(3.12,.98,night)+wall*mix(1.85,.29,night);
  vec3 reflected=mix(response,min(vec3(2.24),sqrt(response)),night);
  color=vec4(power*exposure*facing*reflected*(.38+.65*paper.a),0.);
}`,face:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}

in vec2 local;
flat in vec4 data,stone,bulb,glaze,other,label;
out vec4 color;
const vec2 grid=vec2(9.,3.);
const float stretch=1.;vec2 slope(){return vec2(0.);}
vec2 viewCell(){
  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;
  return clamp(uv,0.,1.)*(grid-1.);
}
vec4 fieldAt(sampler2D field,vec2 point,vec2 view){
  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);
  vec2 scale=1./vec2(grid.x,grid.y*4.);
  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;
  scale.y*=4.;
  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),
    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);
}
float gain(float x){return 1.72*x/(.72+x);}
float clayEdge(vec2 p,float kind,float profile){
  if(kind==1. || kind>2.5)return length(p)-1.;
  bool pillow=profile>1.5;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=pillow?.305:.217;
    float apothem=pillow?.902:.916;
    vec2 side=vec2(-.8660254,.5);
    a.x*=pillow?.911:.955;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=pillow?.918:.907;
  float r=pillow?.477:.352;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=pillow?.875:.858;
    r=pillow?.376:.264;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(pillow?1.115:1.103,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(pillow&&!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}

float shape(vec2 xy){
  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);
}

uniform sampler2D fieldStop;
uniform float satin;
vec3 axis(){return normalize(source-vec3(target.xy,0.));}
vec3 pathToLamp(int i,vec3 p){
  vec3 a=axis(),b=normalize(cross(vec3(0.,1.,0.),a)),c=cross(a,b);
  vec2 xy=i<2?vec2(.103,.048):vec2(-.048,.103);
  return source-p+((i&1)==0?1.:-1.)*source.z*(b*xy.x+c*xy.y);
}
vec3 footprint(vec3 p,vec3 ray){
  // Project through this pupil sample onto the plane of focus. The
  // optical axis remains attached to the musical subject during scroll.
  vec2 q=p.xy-p.z*ray.xy/ray.z-target.xy;
  vec2 lateral=vec2(-aim.y,aim.x);
  vec2 e=vec2(dot(aim,q),dot(lateral,q));
  vec2 throwDir=normalize(source.xy-target.xy);
  vec2 localDir=vec2(dot(throwDir,aim),dot(throwDir,lateral));
  float eccentricity=min(target.z,target.w)/max(target.z,target.w);
  // Anamorphic gate for a string or diagonal. A compact cue retains
  // more foreshortening along the projected axis of the circular lens.
  e-=.102*eccentricity*localDir*dot(localDir,e);
  vec2 v=e/target.zw;
  float along=dot(v,localDir);
  float r=length(v)/max(.82,1.015-.085*eccentricity*along);
  float meridian=along/max(.08,length(v));
  if(r>=2.1)return vec3(0.);
  return 1.16*texture(fieldStop,vec2(r/2.1,.5+.5*meridian)).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
uniform sampler2D skin,aux,glyphs,illumination;
uniform int litCount;
uniform vec4 lamps[6],energy[6];

uniform vec4 blockers[36];
float unoccluded(int index,vec2 p,vec2 receiver,float z){
  float d=length(p),v=1.;
  vec2 axis=p/max(.0001,d);
  for(int j=0;j<6;j++){
    vec4 obj=blockers[6*index+j];
    if(obj.z==0.)break;
    if(length(obj.xy-receiver)<.02)continue;
    float t=dot(obj.xy,axis);
    if(t<.25||t>=d)continue;
    float width=.69*(1.-t/d)+.03;
    float height=mix(.29,z,t/d);
    float silhouette=length(obj.xy-axis*t)-obj.z;
    float shadow=(1.-smoothstep(-width,width,silhouette))*
      (1.-smoothstep(.29*obj.z,.48*obj.z,height));
    v*=1.-shadow;
  }
  return v;
}
float etched(vec2 t,vec2 d){
  return (texture(glyphs,t+d).b+texture(glyphs,t-d).b+
          texture(glyphs,t+vec2(d.y,-d.x)).b+texture(glyphs,t-vec2(d.y,-d.x)).b)*.25;
}

const vec3 luma=vec3(.2126,.7152,.0722);
vec3 linear(vec3 v){return pow(clamp(v,0.,1.),vec3(2.2));}
// Dielectric glaze. The emitter subtends a nonzero angle even under a
// mirror finish. Integrate its footprint into the apparent lobe width.
float glazeBRDF(vec3 n,vec3 v,vec3 l,float rough){
  vec3 h=normalize(l+v);
  float a2=rough*rough+.005;
  float nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h));
  float nl=max(.0,dot(n,l)),nv=max(.0,dot(n,v));
  float f=.041+.959*pow(1.-min(1.,vh),5.);
  float d=nh*nh*(a2-1.)+1.;
  float g=(nl+sqrt(a2+(1.-a2)*nl*nl))*(nv+sqrt(a2+(1.-a2)*nv*nv));
  return min(3.,a2*f*nl/max(.00001,d*d*g));
}
void main(){
  if(max(abs(local.x),abs(local.y))>1.24)discard;
  vec2 view=viewCell();
  
  vec2 tex=local*vec2(-side,1.)/2.62;
  vec4 paint=fieldAt(skin,tex,view);
  vec4 map=fieldAt(aux,tex,view);
  float z=map.a*.5/max(.003,paint.a);
  vec2 xy=local*vec2(1.,stretch)+slope()*z;
  float edgeDepth=-shape(xy);
  float aa=clamp(fwidth(edgeDepth),.012,.16);
  // Surface slopes come from the same preintegrated depth that registers
  // the engraving. Divide by optical pixel span for a zoom-independent normal.
  
  vec2 grad=vec2(dFdx(edgeDepth),-dFdy(edgeDepth))*pixels/extent*stone.z;
  float r=clamp(1.-edgeDepth/.59,0.,1.);
  float rim=max(0.,.137-max(0.,edgeDepth));
  float bevel=rim*inversesqrt(max(.00012,.137*.137-rim*rim));
  float crown=.104*smoothstep(0.,1.,r)*6.*r*(1.-r)/.59;
  vec2 dz=-.188*xy+grad*(crown+bevel);

  if(paint.a<.003)discard;
  vec3 N=normalize(vec3(-dz,1.)),V=normalize(vec3(slope(),1.));
  vec2 uv=(data.xy+xy*stone.z)/extent;
  float cut=texture(glyphs,uv).b*smoothstep(.13,.25,z);
  float letter=smoothstep(.01,.78,cut),lip=4.*cut*(1.-cut);
  int kind=int(round(glaze.w));
  bool slate=stone.w==0. && night<.5;
  bool ivory=stone.w==0. && !slate;
  bool shell=kind==1||kind==2||kind==6||kind==7;
  bool mini=label.w<0.;
  vec3 body=paint.rgb/paint.a;vec3 raw=body*body*mix(2.,6.,night);
  vec3 incoming=vec3(.927,.915,.91);
  if(night>.5){
    vec2 pos=stone.xy/extent;
    if(side>0.)pos.x=1.-pos.x;
    vec3 pool=texture(illumination,pos).rgb;
    pool=mix(vec3(.167,.136,.109),sqrt(.36*pool*pool+.205*vec3(.041,.036,.031)),.01);
    incoming=max(vec3(.08),pool*pool*2./vec3(.041,.036,.031)-(.6-fill)*vec3(.54,.423,.325));
    raw*=clamp(1.-(.6-fill)*vec3(.54,.423,.325)/(incoming+.28),.1,1.);
  }
  float roll=1.-smoothstep(.01,.31,edgeDepth);
  float depth=smoothstep(.02,.405,z);
  float area=clamp(dot(N,V),0.,1.);
  vec3 paper=mix(vec3(.91,.867,.775),vec3(.088,.076,.067),night);
  vec3 bone=vec3(.941,.809,.598),ink=vec3(.014,.010,.008);
  vec3 base=raw;
  vec3 inscription=slate?vec3(.765,.694,.585):ivory?ink:bone;
  vec3 surface=slate?vec3(.008,.007,.006):ivory?vec3(.94,.87,.77):
    stone.w==1.?vec3(.41,.031,.014):stone.w==2.?vec3(.016,.117,.063):vec3(.016,.054,.26);
  // The gloss roll is the physical ceramic underneath every dyed variant.
  float reflection=max(0.,min(raw.r,min(raw.g,raw.b))-.105*dot(raw,luma));
  if(ivory)reflection=max(0.,dot(raw,luma)-dot(incoming,luma)*.88);
  float shade=(.29+.71*depth)*(.68+.32*area)*(1.-.44*roll);
  if(kind==0){
    // Finer pigmentation in the fired pieces. Preserve the white window.
    if(stone.w==1.)surface=vec3(.37,.017,.015);
    if(stone.w==2.){
    surface=vec3(.37,.017,.015);
    float diffuse=max(0.,raw.g-raw.r);
    base=raw+diffuse*vec3(3.1,-.92,-.21);
}
    if(stone.w==3.)base*=vec3(.97,1.05,1.12);
  }else{
    vec3 enamel=linear(glaze.xyz),stripe=linear(other.xyz);
    if(kind==5){
      float axis=other.w==2.?xy.y:xy.x*other.w;
      enamel=mix(enamel,stripe,smoothstep(-aa*.75,aa*.75,axis));
    }
    if(shell){
      float w=clamp(abs(label.w),.065,.17);
      if(mini)w=max(w,.135);
      float band=1.-smoothstep(.5*w,.5*w+aa,abs(edgeDepth-.136));
      if(kind==7){
        float theta=atan(xy.y,xy.x);
        band*=smoothstep(-.18,.12,cos(12.*theta));
      }
      vec3 rim=kind==1?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):stripe;
      if(night>.5&&dot(rim,luma)<.16)rim=mix(rim,bone,.65);
      enamel=mix(paper,rim,band);
    }
    if(kind==3)enamel=vec3(.815,.637,.431);
    surface=enamel;
    vec3 lightTint=incoming/max(.28,dot(incoming,luma));
    vec3 tintLight=mix(incoming,lightTint,night*.44);
    if(ivory){
      vec3 L=normalize(vec3(.51*side,-.65,.76));
      reflection+=.53*glazeBRDF(N,V,L,.17);
      shade*=.76+.31*max(0.,dot(N,L));
    }
    base=enamel*shade*tintLight+reflection*(shell?.32:.76)*vec3(.97,.99,1.);
    // Use the authored countercolour when it gives enough separation.
    vec3 authored=linear(label.rgb);
    float Y=dot(enamel,luma),T=dot(authored,luma);
    inscription=(max(Y,T)+.05)/(min(Y,T)+.05)>4.1?authored:Y>.20?ink:bone;
    if(shell)inscription=mix(ink,bone,night);
    if(kind==3)inscription=ink;
    if(kind==5){
      // A hairline key follows the letter across both halves of the glaze.
      vec2 dx=vec2(1./pixels.x,0.),dy=vec2(0.,1./pixels.y);
      float under=max(max(texture(glyphs,uv+dx).b,texture(glyphs,uv-dx).b),
        max(texture(glyphs,uv+dy).b,texture(glyphs,uv-dy).b));
      base=mix(base,dot(inscription,luma)<.2?bone:ink,.65*under);
    }
  }
  
  if(kind==0&&stone.w==2.){
    float body=max(0.,base.r-base.g);
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));
    base=max(vec3(0.),base+body*(surface-vec3(.37,.017,.015))/.353);
    // Match the continuous fill behind Crown's clear inserts.
    inscription=vec3(.98,.935,.85)+vec3(.12,.112,.098)/max(incoming,vec3(.23));
  }else if(kind==0&&(stone.w==1.||stone.w==3.)){
    // Recover the diffuse dye from the baked red square (stone.w==1) or blue hexagon (stone.w==3).
    vec3 oldDye=stone.w==1.?vec3(.37,.017,.015):vec3(.014,.061,.284);
    float diffuse=stone.w==1.?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.52),vec3(.15),night));
    base=max(vec3(0.),base+diffuse*(surface-oldDye));
  }
  if(night>.5 && kind==0 && stone.w!=0.){
    // Separate the diffuse return from the baked specular peak. Give the
    // rounded edges the same softbox as slate, even outside the key light.
    vec3 L=normalize(vec3(.62*side,-.66,.82));
    float falloff=.72+.34*max(0.,dot(N,L));
    vec3 diffuse=surface*shade*falloff*(.58+.34*incoming);
    base=.24*base+.78*diffuse+.86*glazeBRDF(N,V,L,mix(.103,.23,satin));
    base+=surface*.28*exp(-abs(edgeDepth-.083)*38.);
  }
  if(kind==0&&stone.w==0.){
    inscription=vec3(.69,.653,.59);
    if(night>.5){
      surface=vec3(.012,.015,.021);
      vec3 L=normalize(vec3(.62*side,-.66,.82));
      vec3 H=normalize(V+L);
      float key=glazeBRDF(N,V,L,mix(.086,.224,satin));
      vec3 tangent=normalize(cross(H,vec3(0.,0.,1.)));
      vec2 offset=vec2(dot(N,tangent),dot(N,cross(H,tangent)));
      float softbox=exp(-dot(offset*vec2(14.,36.),offset));
      vec3 rim=mix(vec3(.024,.023,.022),vec3(.155,.143,.118),max(0.,dot(N,L)));
      vec3 room=clamp(incoming,vec3(.31),vec3(2.3));
      base=surface*(.58+.62*max(0.,dot(N,L)))*room+
        (1.18*key+softbox*.115)*sqrt(room)+rim*pow(roll,3.);
      base+=vec3(.19,.181,.16)*exp(-abs(edgeDepth-.072)*43.);
      inscription=vec3(.72,.697,.655)/max(.42,dot(incoming,luma));
    }
  }
  if(kind==0&&stone.w==2.)base*=1.-.16*night*(1.-smoothstep(.32,.68,length(xy)));
  if((kind==4||kind==5)&&dot(inscription,luma)>.2)base*=1.-.24*(1.-smoothstep(.32,.68,length(xy)));

  vec2 pos=stone.xy+local*stone.z;
  vec3 point=vec3(pos+(data.z+z*stone.z)*slope(),data.z+z*stone.z);
  
  if(target.z>0.){
    vec3 irradiance=vec3(0.),shine=vec3(0.);
    vec3 centerCone=footprint(point,source-point);
    if(max(centerCone.x,max(centerCone.y,centerCone.z))>1e-4)for(int i=0;i<4;i++){
      vec3 ray=pathToLamp(i,point);
      vec3 L=normalize(ray);
      vec3 incomingRay=footprint(point,ray)*solidAngle(ray);
      irradiance+=incomingRay*max(0.,dot(N,L));
      shine+=incomingRay*glazeBRDF(N,V,L,mix(mix(.116,.048,roll),.225,satin));
    }
    base=base*ambient()+keyLight()*(surface*irradiance+shine*(shell?.42:1.19));
    incoming=incoming*ambient()+keyLight()*irradiance;
  }
  // Direct view of other luminous shoulders and their reflected return.
  // Apply before inlay and voice light. Silent neighbours stay identifiable.
  
  for(int i=0;i<litCount;i++){
    vec4 emitter=lamps[i];
    vec2 toCentre=(emitter.xy-stone.xy)/emitter.z;
    float sep=length(toCentre);
    if(sep<.01||sep>5.75)continue;
    vec2 d=(emitter.xy-point.xy)/emitter.z;
    float r=length(d);
    if(r>4.68||r<.20)continue;
    vec2 axis=d/r;
    float facing=dot(axis,normalize(xy+vec2(.0001)));
    if(facing<=-.16)continue;
    float open=unoccluded(i,-d,-toCentre,(point.z-emitter.w)/emitter.z);
    if(open<=.001)continue;
    // The exposed opal side lies below the crown. Integrate a finite
    // horizontal arc across the polish, including the fall in solid angle.
    vec2 lateral=vec2(-axis.y,axis.x);
    float dz=(emitter.w-point.z)/emitter.z+.225;
    float broad=0.,spec=0.;
    float rough=mix(.11,.245,satin)+min(.14,.86*aa);
    for(int j=-1;j<=1;j++){
      float t=float(j);
      vec3 ray=vec3(d-axis*(.91-.196*abs(t))+lateral*(.57*t),dz);
      float rr=dot(ray,ray);
      vec3 L=ray*inversesqrt(rr);
      float cover=(j==0?.48:.26)/(.59+rr);
      broad+=cover*max(0.,dot(N,L));
      spec+=cover*glazeBRDF(N,V,L,rough);
    }
    vec3 flux=energy[i].rgb*gain(energy[i].a)*open*(1.-smoothstep(3.5,4.68,r));
    // Diffusion just below the glaze and a weaker return from the local
    // patch of lit paper. Neither can trigger the receiver's inscription.
    float sideView=max(0.,facing);
    float diffusion=exp(-7.5*max(edgeDepth,0.))*sideView*sideView;
    float bounce=sideView*roll/(.41+(r-.86)*(r-.86));
    vec3 reception=vec3(.027)+.41*surface;
    base+=flux*(broad*(surface*1.4+.085)+spec*2.23+
      diffusion*reception/(.39+(r-.72)*(r-.72))+bounce*(.048+.086*surface));
  }
  // The illuminated core is separated from its glazed skin and matte
  // engraving. The auxiliary table is the traced through-light convolved
  // at two different mean free paths, with wavelength-dependent weights.
  bool negative=dot(inscription,luma)<.16;
  vec3 name=inscription*incoming*(1.-.14*lip);
  if(!negative)name=max(name,vec3(.35,.31,.25));
  float intensity=gain(data.w);
  
  // The pale fill needs enough reflected light even on the far side of
  // the night pool. Small accidentals lose their counters there first.
  if(night>.5&&!negative)name=max(name,vec3(.86,.818,.72)*(1.-.11*lip));
  if(intensity>.00001){
    vec3 pigment=bulb.rgb;
    vec2 texel=stone.z/extent;
    float shortPath=.5*(etched(uv,texel*vec2(.036,.012))+etched(uv,texel*vec2(.022,.046)));
    float longPath=.5*(etched(uv,texel*vec2(.097,.038))+etched(uv,texel*vec2(.062,.112)));
    float cover=smoothstep(.135,.32,z);
    float pitch=length(extent/pixels)*.707107/stone.z;
    // Integrate the luminous channel over the pixel footprint. Follow the
    // profile of each actual die, including split tones and rounded tips.
    bool neutral=stone.w==0.&&kind==0;
    bool cutChannel=kind==0||kind==4||kind==5;
    float delta=edgeDepth-(neutral?.19:.118);
    float width=neutral?.018:.011;
    float sigma=sqrt(width*width+.094*pitch*pitch);
    float core=exp(-.5*delta*delta/(sigma*sigma))*width/sigma;
    float fringe=exp(-abs(delta)*36.);
    float seat=1.-smoothstep(.019,.074,abs(delta));
    float cap=clamp(1.-.28*dot(xy,vec2(-.48,.52))-.17*(1.-area),.65,1.26);
    vec3 white=vec3(.99,.997,1.);
    vec3 bead=neutral?white:mix(pigment,white,.11);
    if(cutChannel){
      base*=1.-(negative?.74:.28)*seat*min(1.,intensity);
      float refraction=neutral?1.:.62+.47*max(0.,dot(N,normalize(vec3(-.68,-.5,.54))));
      base+=intensity*cover*cap*bead*(core*refraction*(neutral?3.7:2.29)+fringe*(neutral?.061:.16));
    }
    if(neutral){
      base+=intensity*white*cover*(.027*shortPath+.0025*longPath);
    }else{
      // Near-field transmission is strongest through the thin turned
      // shoulder. Its path bends into the enamel around the lettering.
      vec3 flux=map.rgb*map.rgb*mix(2.,6.,night)/paint.a;
      float through=(1.-smoothstep(.075,.345,edgeDepth))*smoothstep(.06,.27,z);
      float facing=.46+.54*smoothstep(.16,.87,area);
      vec3 scatter=flux*2.84;
      scatter/=1.+dot(scatter,luma)/(negative?.165:.084);
      vec3 localGlow=negative?surface*.25:pigment*(.152*shortPath+.055*longPath);
      base+=intensity*facing*(pigment*(through*(shell?.58:.37)+.013*cover)+
        cover*localGlow+(kind==0?scatter:vec3(0.)));
    }
    if(!negative){
      name+=intensity*mix(white,pigment,.092)*(4.6+.54*shortPath+.51*longPath);
      base*=1.-.45*lip*min(1.,intensity);
    }else{
      // A negative inscription remains a deep opaque cut in a lit face.
      name*=.44;
    }
  }
  vec3 radiance=mix(base,name,letter);
  color=vec4(radiance*paint.a,paint.a);
}`,output:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}
vec3 develop(vec3 light,float stops){
  vec3 c=max(light,vec3(0.))*exp2(stops);
  c*=1.034*(c+.014)/(c+.024);
  const float knee=.51;
  vec3 high=max(c-knee,vec3(0.));
  vec3 channels=min(c,vec3(knee))+high*inversesqrt(1.+high*high/((1.-knee)*(1.-knee)));
  float peak=max(max(c.r,c.g),max(.0001,c.b));
  float over=max(0.,peak-knee);
  float white=min(peak,knee)+over*inversesqrt(1.+over*over/((1.-knee)*(1.-knee)));
  vec3 ratio=c*white/peak;
  vec3 positive=mix(ratio,channels,.32+.59*smoothstep(1.1,5.9,peak));
  return pow(positive,vec3(1./2.2));
}

    
uniform sampler2D plate;
out vec4 color;
vec3 blur(vec2 uv,float lod,vec2 size){
  vec2 a=vec2(.45,.16)*exp2(lod)/size;
  vec2 b=vec2(-.16,.45)*exp2(lod)/size;
  return .25*(textureLod(plate,uv+a,lod).rgb+textureLod(plate,uv-a,lod).rgb+
              textureLod(plate,uv+b,lod).rgb+textureLod(plate,uv-b,lod).rgb);
}
void main(){
  vec2 size=vec2(textureSize(plate,0)),uv=gl_FragCoord.xy/size;
  vec4 hit=texelFetch(plate,ivec2(gl_FragCoord.xy),0);
  float level=log2(max(1.,13.*size.x/extent.x));
  vec3 inner=blur(uv,max(0.,level-3.18),size);
  vec3 near=blur(uv,max(0.,level-1.53),size);
  vec3 mid=textureLod(plate,uv,level+.26).rgb;
  vec3 far=textureLod(plate,uv,level+1.45).rgb;
  vec3 optical=hit.rgb*.978+inner*.014+near*.003+mid*.0015+far*.0035;
  vec3 flare=.021*max(vec3(0.),inner-1.11)+.003*max(vec3(0.),near-1.10);
  color=vec4(develop(optical+flare,mix(.06,-.09,night)),1.);
}`,chart:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}

uniform sampler2D printInk;

vec3 absorption(vec4 ink,float fibre,vec3 stock){
  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));
  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);
  // The meniscus wicks along the existing paper relief. A partly
  // covered edge picks up the grain, a full stroke keeps its silhouette.
  // Use the same sheet-locked fibre for the cast, reflection and print.
  float wick=.069+.74*tooth;
  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);
  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  // Preserve hue in small, saturated strokes. Opaque light inks scatter
  // the incident colour on charcoal stock rather than bleaching the paper.
  vec3 density=-log(clamp(dye/stock,vec3(.002),vec3(24.)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}

vec3 absorption(vec4 ink,float fibre){
  return absorption(ink,fibre,mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night));
}

vec3 chartSource(vec2 q,float phase,vec3 dye,float kind,float pen,float night){
  float wet=1.-smoothstep(.18,1.,phase);
  float neutral=kind==1.?1.:0.;
  // Optical path to the outside of this impression. The plate still
  // provides the exact edge, rounded corners and finger-number cuts.
  vec2 a=abs(q);
  float depth=kind==1.?1.-length(q):kind==2.?.89-.707107*(a.x+a.y):.90-max(a.x,a.y);
  float inset=depth+pen;
  float lip=1.-smoothstep(.035,.22,inset);
  float window=dot(q,vec2(-.48,.877));
  float flank=dot(q,vec2(.877,.48))-.48*(.62-wet);
  float band=(window-.49-.32*wet)*5.;
  float satin=exp(-band*band-flank*flank*1.65)*wet;
  // Light escapes most freely at the thin edge. A dense centre
  // preserves a dark field behind the number as the shoulder lights.
  float bed=.98+.16*window;
  float rim=lip*(.5+.5*window)*mix(1.4,2.7,neutral)*(.55+.45*wet);
  if(pen>0.)rim*=.20;
  float peak=max(dye.r,max(dye.g,dye.b));
  float catchLight=mix(.78*satin,4.2*satin*satin,neutral);
  return dye*(bed+(rim+catchLight)*mix(1.,.52,night))
       +vec3(.084*peak*satin*(1.-neutral));
}
// Use the local paper normal and fibre height for the light leaving the
// dye and for the longer, more strongly filtered path through the sheet.
vec3 chartExposure(vec3 direct,vec3 flux,float grain,float slope,float night,
                   vec4 ink,float printed,vec3 reflected){
  float tooth=clamp(grain,-.72,.72);
  float facing=clamp(slope,-.8,.8);
  vec3 body=direct*(1.+.46*tooth+.37*facing);
  float paper=1.-ink.a;
  // Graphite takes up part of the return. Pale rules at night reflect
  // more than the dark rules by day. Reverse type remains legible.
  float rule=ink.a*(1.-printed)*mix(1.-smoothstep(.38,.76,ink.r),smoothstep(.24,.66,ink.r),night);
  float path=clamp(1.+.64*tooth+.42*facing,.42,1.62);
  vec3 bleed=flux*path;
  // The local field already contains reflected room light. Use its
  // colour for the return through daylight stock. Leave the camera's
  // shoulder to develop the combined exposure once.
  vec3 returnLight=bleed/(1.+bleed*mix(.24,.45,night));
  vec3 stock=mix(clamp(reflected,vec3(.62),vec3(1.12)),vec3(1.),night);
  return body+returnLight*(paper*stock+rule*mix(.155,.53,night));
}// Linear light emitted by the registered impression, before development.
uniform highp sampler2D emitted;
uniform sampler2D typePlate;
uniform bool sounding;
uniform vec4 page;
uniform float pageUnit;
uniform bool inset;
vec2 windowUV(vec2 q){
  return vec2(side<0.?q.x:1.-q.x,q.y);
}

// Integrate the luminous print over a disk. Fill the inner footprint too,
// so even the point of a diamond gives a continuous falloff in the stock.
vec3 diffuseInk(vec2 uv,vec2 ray,float level){
  vec3 sum=textureLod(emitted,uv,max(0.,level)).rgb*2.;
  for(int i=0;i<8;i++){
    float radius=(i%2==0)?.54:1.;
    sum+=textureLod(emitted,uv+radius*ray/extent,max(0.,level)).rgb;
    ray=vec2(ray.x-ray.y,ray.x+ray.y)*.70710678;
  }
  return sum*.1;
}

vec4 exposeInk(vec2 p,vec4 stock,vec4 ink,vec3 light,vec3 pass){
  // A thin film of binder catches the window on the high points of
  // the print. The relief and light transport use the same fibre sample.
  vec2 slope=vec2(dFdx(stock.a),-dFdy(stock.a))*pixels/extent;
  float tooth=clamp((stock.a-.94)*6.,-1.,1.);
  float sheen=pow(clamp(.80+dot(slope,vec2(.23,.36)),0.,1.),8.);
  // A more opaque impression on the small coloured marks. The white
  // ground gets a deeper dye, the charcoal sheet a reflecting base.
  float pigment=ink.a*smoothstep(.19,.50,max(ink.r,ink.b)-min(ink.r,ink.g));
  float coverage=ink.a;
  // The opaque bed reflects the fill light and screens most of the
  // raking window. The same dye stays red at both ends of a wide grip.
  vec3 bed=vec3(.033,.029,.025);
  light=mix(light,bed+.12*max(light-bed,vec3(0.)),pigment*night);
  float red=smoothstep(.34,.57,ink.r-ink.g);
  vec3 radiance=light*(pass*mix(1.,mix(.56,1.16-.14*red,night),pigment)+ink.a*.026*sheen);
  // White reverse type has its own reflecting base. Keep that exposure
  // through the entire attack, including partially covered pixels.
  vec2 uv=gl_FragCoord.xy/pixels;
  vec4 plate=texture(typePlate,vec2(uv.x,1.-uv.y));
  float typeInk=plate.g*plate.a;
  radiance=radiance*(1.-.50*night*typeInk)+light*1.3*(1.-night)*typeInk;
  if(sounding){
    vec4 here=texelFetch(emitted,ivec2(gl_FragCoord.xy),0);
    // Integrate light from the actual printed neighbours. The short
    // path follows the fibre slope. A longer red return diffuses farther
    // into bare stock. The rules reflect part of the scattered light.
    // A small diagram still scatters into the same grade of paper.
    // Keep the long paths readable at the size of the Jam strip.
    float reach=clamp(pageUnit,1.,1.68);
    float scale=log2(max(1.,reach*pixels.x/extent.x));
    vec2 tip=uv+clamp(vec2(-slope.x,slope.y)*1.25,vec2(-.36),vec2(.36))/extent;
    vec3 nearInk=diffuseInk(tip,vec2(.52,.19)*reach,scale-.82);
    vec3 middle=diffuseInk(tip,vec2(.52,2.12)*reach,scale+.68);
    vec3 farInk=diffuseInk(uv,vec2(5.64,2.60)*reach,scale+2.04);
    // Carry the source colour through each path. A graphite impression
    // stays neutral until its light meets the actual stock or another dye.
    vec3 scatter=.54*nearInk+.36*middle+.10*farInk;
    scatter*=mix(15.,.95,night);
    // At a tight crop, blend the bare stock back into the desk. Ink
    // remains fully registered even at the tips of the outer diamonds.
    vec2 margin=min(p,extent-p)/pageUnit;
    coverage+=min(.42,max(scatter.r,max(scatter.g,scatter.b))*mix(2.1,28.,night))
              *smoothstep(0.,3.2,min(margin.x,margin.y));
    float facing=dot(slope,vec2(.62,.84))*3.15;
    radiance+=chartExposure(here.rgb*here.a,scatter,tooth,facing,night,
                            ink,plate.a,radiance);
  }
  return vec4(radiance,inset?smoothstep(0.,.30,coverage):1.);
}
uniform bool gripChart;

uniform sampler2D fibre,illumination,seen;
uniform int directOnly;
out vec4 color;
void main(){
  vec2 uv=pageUV(),p=uv*extent,desk=page.xy+p/pageUnit;
  vec4 stock=texture(fibre,desk*2.4/vec2(textureSize(fibre,0)));
  vec3 light=stock.rgb*stock.rgb*2.;
  vec4 ink=texture(printInk,uv);
  vec3 pass=ink.a>.0001?absorption(ink,stock.a):vec3(1.);
  if(directOnly==0){
    if(night>.5){
      vec3 pool=texture(illumination,windowUV(desk/page.zw)).rgb;
      pool=mix(vec3(.167,.136,.109),sqrt(.36*pool*pool+.205*vec3(.041,.036,.031)),.01);
      light=pool*pool*2.*light/vec3(.927,.898,.887);
      light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));
    }
    color=exposeInk(p,stock,ink,light,pass);
  }
}`},function(L,z,e,ae,Se){"use strict";if(L.ink=e,L.dry=null,!e||!z.sheetInk){z.printedIndices=[],z.inkMs=0;return}const se=performance.now(),m=z.night,b=m?"#ebe5d8":"#25221f",le=m?"#c6b9a5":"#49433a",Y=m?"#8aaee6":"#264e94",I=m?"#e8826b":"#b63721",o=m?"screen":"multiply",Ae=[z.unit,z.dpr,m].join("/");L.dieStamp!==Ae&&(L.dieStamp=Ae,L.dies=new WeakMap);function ve(r,Z,f){const[n,d,t,x]=r.xf,[V,s,re,oe]=r.shape,w=Math.hypot(n*(re-V)+t*(oe-s),d*(re-V)+x*(oe-s)),F=Math.abs(n*x-d*t)*Math.hypot(re-V,oe-s)/w;return Number.isFinite(F)&&F?Math.max(Z/z.unit,f/z.dpr)/F:r.width}function ge(r){if(L.dies.has(r))return L.dies.get(r);const Z=" "+(r.die||"")+" ",f=d=>Z.includes(" "+d+" "),n={...r};if(L.dies.set(r,n),r.string&&r.sa&&r.kind==="line"){const d=Math.min(2.8,Math.max(.5,r.width));return n.width=ve(r,.5+.49*d+(f("is-iso")?.38:0),1.42),n.stroke=f("is-iso")?b:m?"#d4caba":"#322d29",n.sa*=f("is-iso")?1:m?z.grip?.84:.76:.95,n}if(r.kind==="line"&&r.sa&&(f("udf-fret")||f("udf-nut"))){const d=f("is-octave"),t=f("is-octave-sub");return n.width=ve(r,d?1.22:t?.6:.92,d?1.8:1.3),n.stroke=le,n.sa*=d?m?.68:.85:m?z.grip?.54:.46:.74,n.cap="round",n}if(f("udf-nutp")||f("udf-capo"))r.fa&&(n.fill=b),r.sa&&(n.stroke=le);else if(f("udf-fretnum"))n.fill=m?"#d8cfc0":"#2e2a26",n.sa=0,n.fa=m?.84:.92;else if(f("udf-warp-seam"))n.stroke=Y,n.sa*=m?.54:.68,n.cap="round";else if(f("udf-inlay")&&!f("udf-peg"))n.fill=le,n.fa*=f("is-side")?m?.66:.88:m?.48:.67;else if(f("udf-tab"))f("t-a")||f("t-b")?(m&&f("t-b")&&(n.fill=Y),n.fa*=m?.72:.88):(n.fill=m?le:"#5a544b",n.fa*=m?.68:.78);else if(f("udf-link")){if(f("k-unison")&&r.span)n.stroke=b,n.width=2.05,n.cap="round";else if(f("udf-link-a")&&!f("k-lane")&&!f("k-grip")&&!f("k-unison"))return n.sa=n.fa=0,n;f("udf-link-b")&&r.sa&&(n.cap="round",n.join="round",r.span&&!f("k-unison")&&!f("k-pull")&&(n.width=Math.max(2.1,r.width))),f("k-pull")&&r.sa&&(n.stroke=f("t-whole")?Y:I,n.sa*=m?.78:.9,n.cap="round",n.join="round"),(!f("k-unison")||r.span)&&(n.overprint=o)}else if(f("udf-n-shape")&&r.reserve&&!z.grip)n.reserve=!0,n.fa=1,n.first=!1,n.width=r.width*.9,n.sa*=m?.74:.88,m&&(n.stroke==="rgb(144, 185, 252)"?n.stroke=Y:n.stroke==="rgb(186, 178, 162)"&&(n.stroke="#c6b9a5"));else if(f("udf-ribbon-bar")&&r.sa&&!f("active"))n.reserve=!0,n.fa=1,n.first=!1;else if(r.kind==="text"){const d=!z.grip&&(f("udf-n-label")||f("udf-n-sub")),t=f("udf-step")||f("udf-anno")||f("udf-hull-t")||f("fb-shift-tag")||f("fb-chunk-tag")||f("fb-calliper-txt");(d||t)&&(n.sa=0,n.relief=d?2.15:f("fb-shift-tag")?4.5:2.6,f("fb-shift-tag")&&(n.fill=f("is-bwarp")?Y:f("is-tritone")?I:b),d&&m&&(n.fa*=.84,n.fill==="rgb(144, 185, 252)"?n.fill=Y:n.fill==="rgb(186, 178, 162)"&&(n.fill="#cfc3b0")))}else if(f("fb-calliper-pin-a")||f("fb-calliper-pin-b"))n.stroke=f("fb-calliper-pin-a")?I:Y,n.overprint=o;else if(f("ring")||f("udf-n-pulse")||f("udf-hull-a")||f("udf-barre")||f("udf-lane")||f("udf-region")||f("fb-triad-tie")||f("fb-inversion")||f("fb-octave-arc")||f("fb-camp-arc")||f("fb-calliper-arc")||f("fb-rs-rect")||f("fb-rs-stack")||f("fb-chunk-cap"))if(n.overprint=o,m&&n.fa&&(f("udf-lane")||f("udf-hull-a")||f("fb-rs-stack")||f("fb-rs-rect"))&&(n.fa*=.2),m&&n.fa&&f("udf-region")&&/ t-(door|tile)/.test(Z)&&(n.fa*=.34),m&&n.fa&&f("fb-chunk-cap")&&(n.fa*=.5),f("ring")){const d=f("home-cue")||f("other-cue");n.cap="round",n.join="round",n.width=r.width*(d?.78:.74),d?(m&&f("home-cue")&&(n.stroke=Y),n.sa*=m?.74:.86):(n.stroke=m?"#d4caba":"#36312b",n.sa*=m?.76:.84)}else f("udf-region")&&!/ t-(door|tile)/.test(Z)&&r.sa?f("t-a")||f("t-b")?(m&&f("t-b")&&(n.stroke=Y),n.sa*=m?.72:.86):(n.stroke=m?le:"#5a544b",n.sa*=m?.56:.78,n.width=Math.min(r.width,1.15)):(f("fb-octave-arc")||f("fb-triad-tie"))&&(n.cap="round");return n}const Ee=z.sheetInk.entries.map(ge);let xe=z.inkMotion;if(xe?.blot.size){const r=new Map;for(const[Z,f]of xe.blot)r.set(Z,{...f,r:ge(f.r)});xe={...xe,blot:r}}const Fe={sheetInk:{...z.sheetInk,entries:Ee},inkMotion:xe,nibPoses:z.nibPoses,nibRects:Se,printedIndices:z.printedIndices};Fe.nibPoses?.size&&(L.dry=r=>ae({...Fe,nibPoses:null,nibRects:null},r,z.dpr)),ae(Fe,e.getContext("2d"),z.dpr),z.printedIndices=Fe.printedIndices,z.inkMs=performance.now()-se},(function(L){"use strict";const z=matchMedia("(forced-colors:active), (prefers-contrast:more)"),e={aperture:[0,0,0,0],source:[0,0,1],aim:[1,0],window:[0,0,0,0],unit:1,key:"off"},ae=new WeakMap;function Se(se){const m=se.study;if(!m||se.jam||z.matches)return e;const b=se.host.__udf?.scene;if(!b?.study||b.question||se.host.closest('[data-question],[data-study-light="off"]'))return e;const{unit:le,H:Y}=se,I=ae.get(se);if(I&&I.beam===m&&I.unit===le&&I.H===Y)return I.packet;const[o,Ae,ve,ge,Ee,xe]=m;if(!(ve>0&&ge>0&&le>0))return e;const Fe=o*le,r=(Y-Ae)*le,Z=Math.max(410,3.2*Math.max(ve,ge))*le,f=[Fe,r,ve*le,ge*le],n=[Ee,-xe],d=L?[Fe+.84*Z,r-.86*Z,Z]:[Fe-.4*Z,r-.6*Z,Z],t=[...f,...n,le].map(Math.fround).join(","),x={aperture:f,source:d,aim:n,window:[0,0,0,0],unit:le,key:t};return ae.set(se,{beam:m,unit:le,H:Y,packet:x}),x}return{frame:Se}})(!0));
