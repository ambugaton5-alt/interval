(function(A,T,e,ie,Te){"use strict";const le=new WeakMap,m=document.createElement("canvas");m.className="ivl-under pc-porcelain",m.setAttribute("aria-hidden","true");let b,Re,_;const I=new Set,s=A.charts?.(T,e,A.crown);function ze(t){!t?.under?.isConnected||m.parentNode!==t.under.parentNode||(t.under.width=m.width,t.under.height=m.height,t.uctx.drawImage(m,0,0),m.remove(),b=null)}function ye(){for(const t of I)t.ready&&t.pcTrace&&t.host.isConnected&&(t.valid=null,t.schedule(!1));I.clear(),xe()}function be(t){return le.has(t)||le.set(t,{}),le.get(t)}function ge(){m.remove(),b?.pcShown?.(!1),b=null,o.ready=!1,o.study=null}function xe(){const t=o.board;t?.ready&&t.under?.isConnected&&(t.valid=null,t.schedule(!1))}function Fe(t){o.error||o.lost||(ge(),o.error=String(t),T.production?(console.warn("Folio is using standard lighting",t),queueMicrotask(()=>o.refreshSurfaces?.())):console.error("Porcelain",t))}const o=window.porcelain={enabled:!0,ready:!1,spp:0,draws:0,scenes:0,soft:!1,side:-1,fill:.6,mode:"precomputed",sourceSamples:T.spp,active:[],lamps:[],overhead:T.tiltY===0,film:!!A.crown,engraving:A.engraving,record:A.record,legend:A.legend,mask(t,c){be(t).mask=c},print(t,c,n,g=!1){const X=be(t),l=g&&t.nibRects?.length?t.nibRects:null;return ie(X,t,c,n,l),l||(X.dirty=!0),X.strips=X.dirty?null:X.strips?[[0,0,c.width,c.height]]:l,t.inkDirty=!1,t.sheetInk?t.printedIndices.length:0},leave(t){I.delete(t),b===t&&ge(),o.board===t&&(o.board=b),le.delete(t)},frame(t,c){const n=be(t);if(t.grip&&s)return s(t,n,c,o);if(t.host.hasAttribute("data-question")||!A.eligible(t)||!t.clay||!n.mask||!n.ink||!t.sheetInk||t.marks.length>256||t.marks.some(g=>!A.supported(t,g)))return b===t&&ge(),t.under.width>1&&(t.under.width=1),!1;if(o.board=t,o.lost||o.error||!o.enabled)return!1;if(!Re)return I.add(t),_||re(),!1;try{if(T.production&&b&&t!==b&&ze(b),t!==b&&(ge(),b=t),!Re.frame(t,n,c))return I.add(t),!1;t.under.width>1&&(t.under.width=t.under.height=1),m.previousElementSibling!==t.under&&t.under.after(m);for(const g of["top","left","width","height"])m.style[g]=t.under.style[g];return o.ready=!0,!0}catch(g){return Fe(g),!1}}};T.production||addEventListener("keydown",t=>{if(!(!t.altKey||t.repeat||t.ctrlKey||t.metaKey)){if(t.code==="KeyM")o.enabled=!o.enabled,o.refreshSurfaces?.();else if(t.code==="KeyL")o.side*=-1;else if(t.code==="KeyG")o.soft=!o.soft;else if(t.code==="KeyF")o.fill=o.fill?0:.6;else return;t.preventDefault(),xe()}}),m.addEventListener("webglcontextlost",t=>{t.preventDefault(),ge(),Re=_=null,o.lost=!0,o.refreshSurfaces?.()}),m.addEventListener("webglcontextrestored",()=>{o.lost=!1,o.error=null,o.refreshSurfaces?.()});function re(){const t=_=f();t.then(c=>{_===t&&(Re=c,ye())}).catch(c=>{_===t&&Fe(c)})}async function f(){const t=performance.now(),c=!!o.board?.night,n=m.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,preserveDrawingBuffer:!0});if(!n?.getExtension("EXT_color_buffer_float"))throw Error("Need WebGL2 with float color");const g=n.getExtension("WEBGL_debug_renderer_info");o.gpu=g?n.getParameter(g.UNMASKED_RENDERER_WEBGL):"unreported";const X=n.getExtension("KHR_parallel_shader_compile"),l=new Map,k=new Map;function C(i){if(k.has(i)||l.has(i))return;const[p,O]=i==="field-stop"?T.fieldStop:i==="lens"?T.lens:i==="fibre"?T.fibre:i.endsWith("light")?T.light:i.endsWith("shadow")?[T.shadow*T.nx,T.shadow*T.ny*4]:[T.tile*T.nx,T.tile*T.ny*4],K=i.endsWith("shadow")?n.RG:n.RGBA,se=T.files?.[i],pe=fetch(se||i+".bin").then(Z=>{if(!Z.ok)throw Error("Missing "+i);return se?new Response(Z.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():Z.arrayBuffer()}).then(Z=>{if(Z.byteLength!==p*O*(K===n.RG?2:4))throw Error("Incomplete "+i);if(n.isContextLost())return;const _e=L(i==="fibre");n.texImage2D(n.TEXTURE_2D,0,K===n.RG?n.RG8:n.RGBA8,p,O,0,K,n.UNSIGNED_BYTE,new Uint8Array(Z)),k.set(i,_e),Re&&[!1,!0].some(ce=>F(ce,o.soft).includes(i)&&F(ce,o.soft).every(sn=>k.has(sn)))&&ye()});l.set(i,pe),pe.catch(Z=>{n.isContextLost()||Fe(Z)})}function F(i,p){const O=i?"night-":"day-";return["fibre",O+"light",O+"shadow",O+(p?"soft":"face"),O+"aux","lens",...T.fieldStop?["field-stop"]:[]]}function L(i=!1){const p=n.createTexture();n.bindTexture(n.TEXTURE_2D,p);for(const O of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(n.TEXTURE_2D,O,n.LINEAR);for(const O of[n.TEXTURE_WRAP_S,n.TEXTURE_WRAP_T])n.texParameteri(n.TEXTURE_2D,O,i?n.REPEAT:n.CLAMP_TO_EDGE);return p}F(c,!1).forEach(C);function ee(i,p){const O=n.createProgram();for(const[se,pe]of[[n.VERTEX_SHADER,i],[n.FRAGMENT_SHADER,p]]){const Z=n.createShader(se);n.shaderSource(Z,pe),n.compileShader(Z),n.attachShader(O,Z),n.deleteShader(Z)}n.linkProgram(O);const K={};return{id:O,at:se=>se in K?K[se]:K[se]=n.getUniformLocation(O,se)}}const oe=ee(e.vertex,e.ground),q=ee(e.instanced,e.shade),de=ee(e.instanced,A.crown?.warm||e.face),on=A.crown?ee(A.crown.vertex,A.crown.film.replaceAll("negative","plate")):ee(e.vertex,e.output),Be=ee(e.instanced,e.visibility),ke=ee(e.instanced,A.crown?.spill||e.spill);for(const{id:i}of[oe,q,de,on,Be,ke]){for(;X&&!n.isContextLost()&&!n.getProgramParameter(i,X.COMPLETION_STATUS_KHR);)await new Promise(requestAnimationFrame);if(!n.getProgramParameter(i,n.LINK_STATUS))throw Error([n.getProgramInfoLog(i),...n.getAttachedShaders(i).map(p=>n.getShaderInfoLog(p))].join(" "))}o.linkMs=performance.now()-t;const ae=L(),me=L(),Le=L(),Me=L(),Se=L(),Ce=n.createFramebuffer(),Y=n.createFramebuffer(),ne=n.createFramebuffer();n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,1,1,0,n.RGBA,n.UNSIGNED_BYTE,null);let qe=0,ln=0;const mn=n.createVertexArray(),In=n.createBuffer(),te=24,D=new Float32Array(256*te),Oe=new Float32Array(24),kn=new Float32Array(24),Ge=new Float32Array(144),$e=new Float32Array(24),gn=new Float32Array(36);function wn(i,p,O){return A.crown&&!O&&i<10&&p!==0&&p!==3?-i:i}function Un(i,p,O){Ge.fill(0);for(let K=0;K<p;K++){const se=K*24,pe=1/Math.abs(Oe[4*K+2]);for(let Z=0;Z<i.length*te;Z+=te){const _e=(D[Z]-Oe[4*K])*pe,ce=(D[Z+1]-Oe[4*K+1])*pe,sn=_e*_e+ce*ce;if(!(sn<.01||sn>24)){for(let Ae=se;Ae<se+24;Ae+=4)if(!(Ge[Ae+2]&&Ge[Ae]**2+Ge[Ae+1]**2<sn)){Ge.copyWithin(Ae+4,Ae,se+20),A.crown&&(gn.copyWithin(Ae/4+1,Ae/4,se/4+5),gn[Ae/4]=i[Z/te].type),Ge[Ae]=_e,Ge[Ae+1]=ce,Ge[Ae+2]=wn(D[Z+2],D[Z+15],O)*pe,Ge[Ae+3]=A.crown?D[Z+6]*pe:sn;break}}}}}n.bindVertexArray(mn),n.bindBuffer(n.ARRAY_BUFFER,In),n.bufferData(n.ARRAY_BUFFER,D.byteLength,n.DYNAMIC_DRAW);for(let i=0;i<6;i++)n.enableVertexAttribArray(i),n.vertexAttribPointer(i,4,n.FLOAT,!1,te*4,16*i),n.vertexAttribDivisor(i,1);n.bindVertexArray(null);let Xe,xn,Sn,Xn,en=0;const De=new Float32Array(D.length);function An(i,p){if(!(i===m.width&&p===m.height&&Xe)&&(m.width=i,m.height=p,n.viewport(0,0,i,p),n.bindTexture(n.TEXTURE_2D,ae),n.texImage2D(n.TEXTURE_2D,0,n.RGBA16F,i,p,0,n.RGBA,n.HALF_FLOAT,null),n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR_MIPMAP_LINEAR),n.bindFramebuffer(n.FRAMEBUFFER,Ce),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,ae,0),n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE))throw Error("Invalid scene buffer")}const we=new Map;function Fn(i,p){n.bindTexture(n.TEXTURE_2D,i);const O=we.get(i);O&&O[0]===p.width&&O[1]===p.height?n.texSubImage2D(n.TEXTURE_2D,0,0,0,n.RGBA,n.UNSIGNED_BYTE,p):(we.set(i,[p.width,p.height]),n.texImage2D(n.TEXTURE_2D,0,n.RGBA,n.RGBA,n.UNSIGNED_BYTE,p))}let Pe,nn=!1,Ve=!1;function Bn(i,p){Ve&&(Pe??=document.createElement("canvas"),Pe.width!==i.cw||Pe.height!==i.ch?(Pe.width=i.cw,Pe.height=i.ch):Pe.getContext("2d").clearRect(0,0,i.cw,i.ch),p.dry(Pe.getContext("2d")),Fn(Le,Pe),Ve=!1)}function cn(i,p){n.bindTexture(n.TEXTURE_2D,Me),nn||(n.bindFramebuffer(n.READ_FRAMEBUFFER,ne),n.framebufferTexture2D(n.READ_FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Le,0),n.copyTexImage2D(n.TEXTURE_2D,0,n.RGBA8,0,0,i.width,i.height,0),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),we.set(Me,[i.width,i.height]),nn=!0);try{for(const[O,K,se,pe]of p)n.pixelStorei(n.UNPACK_SKIP_PIXELS,O),n.pixelStorei(n.UNPACK_SKIP_ROWS,K),n.texSubImage2D(n.TEXTURE_2D,0,O,K,se,pe,n.RGBA,n.UNSIGNED_BYTE,i)}finally{n.pixelStorei(n.UNPACK_SKIP_PIXELS,0),n.pixelStorei(n.UNPACK_SKIP_ROWS,0)}}let fn;function _n(i){n.isContextLost()||(fn=null,Xe=null,o.traceError=String(i),console.warn("Folio is using precomputed lighting",i),n.disable(n.SCISSOR_TEST),n.bindFramebuffer(n.FRAMEBUFFER,null),n.viewport(0,0,m.width,m.height),xe())}function Cn(i,p,O,K=Te.frame(i)){const se=F(i.night,o.soft);if(se.forEach(C),!se.every(r=>k.has(r)))return!o.ready||Sn!==i||Xe!==p.mask?(ge(),!1):!0;const[pe,Z,_e,ce,sn,Ae,Tn]=se.map(r=>k.get(r)),Ne=i.unit,Ye=i.W*Ne,Ke=i.H*Ne,Nn=K.aperture[2]>0;An(i.cw,i.ch);const zn=[o.soft,o.side,o.fill,i.night,Ye,Ke,i.cw,i.ch,K.key].join("/"),hn=Xe!==p.mask||zn!==Xn||Sn!==i||en!==i.marks.length;hn&&(o.scenes++,Xn=zn,Xe!==p.mask&&(Fn(me,p.mask),Xe=p.mask,A.crown&&(n.texParameteri(n.TEXTURE_2D,n.TEXTURE_MIN_FILTER,n.LINEAR_MIPMAP_LINEAR),n.generateMipmap(n.TEXTURE_2D))));const tn=xn!==p.ink||p.dirty||Sn!==i,En=p.strips,dn=p.dry?Me:Le;tn||Ve&&!p.dry?(nn=Ve=!!p.dry,fn?.deferDry||Bn(i,p),Fn(dn,p.ink),xn=p.ink,p.dirty=!1):En&&cn(p.ink,En),p.strips=i.nibRects=null,Sn=i;const We=O.filter(r=>r.I>.01&&i.clay.selected.has(r.k)).slice(0,6),jn=[];for(let r=0;r<i.marks.length;r++){const d=i.marks[r],w=A.paint(i,d),y=i.clay.positions.get(d),v=i.voices.get(d),B=d.el?.__pose,M=B?.lift??v?.lift??0,G=B?.glow??v?.I??0,j=y.x-d.x,S=y.y-d.y,z=M||G||Math.abs(j)>.001||Math.abs(S)>.001,u=z||A.production?A.height(i,M,G):0;z&&jn.push({id:d.id,z:M,gain:G,dx:j,dy:S,height:u});const x=We.length?We.findIndex(fe=>fe.k===d):-1,P=x<0?0:We[x].I,W=w.type,H=A.crown&&w.kind===3?0:w.kind,E=A.crown&&W===0&&H===0?[1,.49,.185]:w.lamp;if(x>=0){const fe=4*x;Oe[fe]=y.x*Ne,Oe[fe+1]=y.y*Ne,Oe[fe+2]=wn(d.M*Ne,H,i.grip),Oe[fe+3]=u,kn.set(E,fe),kn[fe+3]=P,w.secondLamp?$e.set(w.secondLamp,fe):$e[fe+3]=0}const V=r*te;D[V]=y.x*Ne,D[V+1]=y.y*Ne,D[V+2]=d.M*Ne,D[V+3]=W,D[V+4]=d.x*Ne,D[V+5]=d.y*Ne,D[V+6]=u,D[V+7]=G,D.set(E,V+8),D[V+11]=P,D.set(w.rgb,V+12),D[V+15]=H,D.set(w.other,V+16),D[V+19]=w.axis,D.set(w.ink,V+20),D[V+23]=w.mini?-w.width:w.width}if(o.study=K,o.material=A.paint,o.active=jn,o.lamps=We.map(r=>r.k.id),o.count=i.marks.length,fn){en=i.marks.length;try{if(fn({s:i,p,study:K,key:zn,instances:D,mask:me,print:Le,shown:dn,strips:En,fieldStop:Tn,lens:Ae,reprint:tn,scene:ae,fb:Ce,prepare:h,ensureDry:Bn})!==!1)return!0}catch(r){return _n(r),Cn(i,p,O,K)}}let Ze=Ye,un=Ke,pn=0,Ie=0;function qn(r,d){const w=r[d+2]*(r[d+11]>0?6.2:3.2);Ze=Math.min(Ze,r[d]-w),un=Math.min(un,r[d+1]-w),pn=Math.max(pn,r[d]+w),Ie=Math.max(Ie,r[d+1]+w)}if(!hn){for(let r=0;r<i.marks.length*te;r+=te)for(let d=r;d<r+te;d++)if(D[d]!==De[d]){qn(De,r),qn(D,r);break}}if(En)for(const[r,d,w,y]of En)Ze=Math.min(Ze,(r-1)*Ye/i.cw),un=Math.min(un,(d-1)*Ke/i.ch),pn=Math.max(pn,(r+w+1)*Ye/i.cw),Ie=Math.max(Ie,(d+y+1)*Ke/i.ch);const Ln=hn||tn||pn>Ze&&Ie>un;if(!Ln)return!0;if(!hn&&!tn&&We.length)for(let r=0;r<i.marks.length*te;r+=te)D[r+11]>0&&qn(D,r);De.set(D.subarray(0,i.marks.length*te)),en=i.marks.length;function a(r,d){const{id:w,at:y}=r;Tn&&(r===oe||r===de)&&(d.fieldStop=Tn),n.useProgram(w),n.uniform2f(y("extent"),Ye,Ke),n.uniform1f(y("side"),o.side),n.uniform1f(y("night"),Number(i.night)),n.uniform1f(y("fill"),o.fill),A.crown&&(r===oe||r===de)&&n.uniform1i(y("gripChart"),i.grip?1:0),n.uniform2f(y("pixels"),i.cw,i.ch),n.uniform4fv(y("target"),K.aperture),Nn&&(n.uniform3fv(y("source"),K.source),n.uniform2fv(y("aim"),K.aim),n.uniform4fv(y("opening"),K.window),n.uniform1f(y("unit"),Ne));let v=0;for(const[B,M]of Object.entries(d))n.activeTexture(n.TEXTURE0+v),n.bindTexture(n.TEXTURE_2D,M),n.uniform1i(y(B),v++)}function h(r){if(n.bindBuffer(n.ARRAY_BUFFER,In),n.bufferSubData(n.ARRAY_BUFFER,0,D,0,i.marks.length*te),r||(n.enable(n.SCISSOR_TEST),n.scissor(Math.floor(Ze*i.cw/Ye),Math.floor((Ke-Ie)*i.ch/Ke),Math.ceil((pn-Ze)*i.cw/Ye)+1,Math.ceil((Ie-un)*i.ch/Ke)+1)),Nn){if(n.bindFramebuffer(n.FRAMEBUFFER,Y),(qe!==i.cw||ln!==i.ch)&&(qe=i.cw,ln=i.ch,n.bindTexture(n.TEXTURE_2D,Se),n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,i.cw,i.ch,0,n.RGBA,n.UNSIGNED_BYTE,null),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,Se,0),n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE))throw Error("Invalid visibility buffer");n.clearColor(1,1,1,1),n.clear(n.COLOR_BUFFER_BIT),n.bindVertexArray(mn),n.enable(n.BLEND),n.blendFunc(n.ZERO,n.SRC_COLOR),a(Be,{}),n.uniform1f(Be.at("span"),5.4),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,i.marks.length),n.disable(n.BLEND),n.bindVertexArray(null),o.draws++}n.bindFramebuffer(n.FRAMEBUFFER,Ce),a(oe,{fibre:pe,illumination:Z,seen:Se,printInk:dn}),o.overhead&&n.uniform1i(oe.at("directOnly"),0),n.drawArrays(n.TRIANGLES,0,3),n.bindVertexArray(mn),n.enable(n.BLEND),n.blendFuncSeparate(n.ZERO,n.SRC_COLOR,n.ZERO,n.ONE),a(q,{shadows:_e}),n.uniform1f(q.at("span"),T.reach),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,i.marks.length),o.overhead&&Nn&&(n.blendFuncSeparate(n.ONE,n.ONE,n.ZERO,n.ONE),n.bindVertexArray(null),a(oe,{fibre:pe,illumination:Z,seen:Se,printInk:dn}),n.uniform1i(oe.at("directOnly"),1),n.drawArrays(n.TRIANGLES,0,3),o.draws++,n.bindVertexArray(mn)),We.length&&(Un(i.marks,We.length,i.grip),n.blendFuncSeparate(n.ONE,n.ONE,n.ZERO,n.ONE),a(ke,{lens:Ae,fibre:pe,printInk:dn}),n.uniform1f(ke.at("span"),9.7),n.uniform1i(ke.at("activeOnly"),1),n.uniform1i(ke.at("litCount"),We.length),n.uniform4fv(ke.at("lamps[0]"),Oe),A.crown&&(n.uniform4fv(ke.at("secondLamps[0]"),$e),n.uniform1fv(ke.at("blockerTypes[0]"),gn)),n.uniform4fv(ke.at("blockers[0]"),Ge),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,i.marks.length),o.draws++),n.blendFuncSeparate(n.ONE,n.ONE_MINUS_SRC_ALPHA,n.ZERO,n.ONE_MINUS_SRC_ALPHA),a(de,{skin:ce,aux:sn,glyphs:me,illumination:Z,...A.crown?{printInk:dn}:{}}),n.uniform1f(de.at("span"),T.span),o.overhead&&n.uniform1f(de.at("satin"),Number(o.soft)),n.uniform1i(de.at("litCount"),We.length),We.length&&(n.uniform4fv(de.at("lamps[0]"),Oe),n.uniform4fv(de.at("energy[0]"),kn),A.crown&&(n.uniform4fv(de.at("secondLamps[0]"),$e),n.uniform1fv(de.at("blockerTypes[0]"),gn)),Tn&&n.uniform4fv(de.at("blockers[0]"),Ge)),n.drawArraysInstanced(n.TRIANGLE_STRIP,0,4,i.marks.length),n.disable(n.BLEND),n.bindVertexArray(null),n.disable(n.SCISSOR_TEST),n.bindFramebuffer(n.FRAMEBUFFER,null),o.draws+=3}if(h(hn||tn),a(on,{plate:ae}),Ln&&n.generateMipmap(n.TEXTURE_2D),Ln&&!hn&&!tn){const r=o.overhead?Math.log2(Math.max(1,13*i.cw/Ye))+1.45:Math.log2(i.cw/950)+5,d=2*Math.pow(2,Math.ceil(r));n.enable(n.SCISSOR_TEST),n.scissor(Math.floor(Ze*i.cw/Ye)-d,Math.floor((Ke-Ie)*i.ch/Ke)-d,Math.ceil((pn-Ze)*i.cw/Ye)+2*d+1,Math.ceil((Ie-un)*i.ch/Ke)+2*d+1)}return n.drawArrays(n.TRIANGLES,0,3),o.draws++,n.disable(n.SCISSOR_TEST),o.mode="precomputed",o.spp=A.trace?0:T.spp,o.motionSpp=0,!0}if(await Promise.all(F(c,!1).map(i=>l.get(i))),!n.isContextLost()){const i=document.createElement("canvas");if(i.width=i.height=32,i.getContext("2d").clearRect(0,0,32,32),A.trace&&!o.board?.nib){Pe=document.createElement("canvas"),Pe.width=1024,Pe.height=96;const pe=Pe.getContext("2d"),Z=pe.createLinearGradient(0,48,1024,48);for(let ce=0;ce<36;ce++)Z.addColorStop(ce/35,"rgba(73,67,58,"+(.9+.09*Math.sin(ce))+")");const _e=new Path2D;_e.moveTo(0,48);for(let ce=1;ce<=240;ce++)_e.lineTo(ce*4,48+8*Math.sin(.1*ce));for(let ce=240;ce>=0;ce--)_e.lineTo(ce*4,50+8*Math.sin(.1*ce));_e.closePath(),pe.save(),pe.fillStyle=Z,pe.globalAlpha=.75,pe.fill(_e),pe.restore()}const p={x:16,y:16,M:12,type:1},O={k:p,I:.8,lift:0};Cn({W:32,H:32,cw:32,ch:32,unit:1,night:c,host:i,marks:[p],voices:new Map([[p,O]]),clay:{positions:new Map([[p,p]]),selected:new Map([[p,{id:7,lamp:[1,.4,.1]}]])}},{mask:i,ink:Pe||i},[O],{aperture:[16,16,15,15],aim:[1,0],source:[0,-4,45],window:[16,16,16,16],key:"warm"});const se=n.fenceSync(n.SYNC_GPU_COMMANDS_COMPLETE,0);for(n.flush();!n.isContextLost()&&n.clientWaitSync(se,0,0)===n.TIMEOUT_EXPIRED;)await new Promise(requestAnimationFrame);if(n.deleteSync(se),!n.isContextLost()&&n.getError()!==n.NO_ERROR)throw Error("Studio initialization failed");o.draws=o.scenes=o.spp=o.count=0,o.lamps=[],o.active=[],o.study=null}return A.trace&&A.trace({gl:n,canvas:m,program:ee,texture:L,parallel:X,control:o,src:A.crown,fail:_n,current:i=>b===i&&o.enabled&&o.ready&&fn&&!o.lost}).then(i=>{if(n.isContextLost())return;fn=i;const p=o.board;i&&p?.ready&&p.study&&!p.jam&&!p.nib&&!p.inkMotion&&!p.studyMove&&!o.active.length&&(p.geoDirty=!0,p.geoSig=p.inkKey=""),xe()},_n),{frame:Cn}}T.production||re()})((function(A,T){"use strict";const I=new Map([[1,0],[0,1],[2,2],[1.25,3]]),s=new WeakMap,ze=new WeakMap,ye=([t,c,n])=>[t/255,c/255,n/255];function be(t){if(!t.host?.isConnected||!(t.grip||t.svg?.matches("svg.udf-neck"))||t.host.closest("[hidden],[data-question],.iv-ln-fig-predict"))return!1;if(t.jam)return!!t.host.closest(".iv-jam-neck");const c=t.host.closest(".iv-place-fretboard");if(t.host.__udf?.scene?.question)return!1;if(!c)return!!A.production;const n=ze.get(t),g=t.host.__udf?.scene;return n&&n.scene===g&&n.marks===t.marks&&n.sheet===t.sheetInk?!0:c.querySelector(".iv-ln-predict,.iv-ig-guess:not(.is-ok,.is-miss)")?!1:(ze.set(t,{scene:g,marks:t.marks,sheet:t.sheetInk}),!0)}function ge(t,c){return!!t.sheetInk&&I.has(c.type)&&c.M>0&&!c.el?.__n?.hidden&&t.clay.selected.has(c)&&t.clay.positions?.has(c)}function xe(t,c,n,g){return g("fw-visit")?3:g("k-target")?7:t.splitInk?5:g("p-b")||n==="other"?2:g("is-small")||n==="rest"?1:g("is-mini")||g("k-ghost")||g("is-dim")||g("fb-ghost-under-triad")?2:g("is-open")||g("is-available")||g("k-chromatic")||g("fb-custom-off")||g("fb-live-twin")||g("t-pn")&&!g("k-tonic")||!t.glass&&t.el?6:c.id===9?4:g("p-a")||g("p-ab")?0:c.id===8?c.band?2:1:0}function Fe(t,c){const n=s.get(c);if(n&&n.night===t.night)return n;const g=t.clay.selected.get(c),X=Y=>!!c.el?.classList.contains(Y),l=I.get(c.type),k=X("fw-visit")?"visit":X("k-target")?"target":globalThis.IntervalMarks?.roleOf(c.el?.__n)||"tone",C=xe(c,g,k,X),F=t.night&&l===0&&C===0,L=F?4:C,ee=X("is-mini")||X("is-small"),oe=t.night?[46,43,39]:[250,247,240],q=t.night?[225,219,208]:[37,34,31],de=l===0&&t.night?[30,26,23]:[255,246,233],on=ye(F&&(!c.fill||c.fill[0]<140)?[232,224,208]:c.fill||oe),Be=ye(F?[26,22,19]:c.ink||(L===0?de:q)),ke=c.skc||g.edge||c.ink||q,ae=ye(c.splitInk||ke),me=c.splitInk?c.splitAxis:0,Le=Math.min(.35,Math.max(.055,(c.sw||1.5)/c.M));let Me=g.lamp,Se;if(T&&(L===0&&l===0||L===3)&&(Me=[1,.997,.985]),L===5){const Y=ae.map(qe=>Math.pow(qe,2.2)),ne=Math.max(.025,...Y);A.crown?Se=[...Y.map(qe=>.14+.86*qe/ne),me]:Me=Me.map((qe,ln)=>(qe+.14+.86*Y[ln]/ne)*.5)}const Ce={...g,type:l,kind:L,rgb:on,other:ae,ink:Be,axis:me,mini:ee,width:Le,lamp:Me,secondLamp:Se,role:k,night:t.night};return s.set(c,Ce),Ce}function o(t,c,n,g){if(t.matches(".udf-n-label,.udf-n-sub")&&t.childElementCount&&t.getStartPositionOfChar)try{const X=[];let l=0;for(const k of t.childNodes){if(k.localName!=="tspan"||k.childElementCount||g(k)!==n||k.hasAttribute("rotate")||k.getAttribute("aria-hidden")==="true")break;const C=getComputedStyle(k);if(C.fill!==c.fill||C.fillOpacity!==c.fillOpacity||C.stroke!==c.stroke)break;const F=[C.fontStyle,C.fontWeight,C.fontSize,C.fontFamily].join(" ");for(const L of k.textContent){const ee=t.getStartPositionOfChar(l);X.push([L,ee.x,ee.y,F]),l+=L.length}}if(X.length&&l===t.getNumberOfChars())return X}catch{}}function re(t,c,n){const g=t.parentNode;if(c.die=t.getAttribute("class")||"",n&&(c.glyphs=n),g.classList.contains("udf-n-ring")&&(c.die+=" ring"),g.classList.contains("udf-ribbon")&&g.classList.contains("is-active")&&(c.die+=" active"),g.classList.contains("udf-link")&&(c.die+=" "+g.getAttribute("class"),g.__inkSpan&&t.matches(".udf-link-a,.udf-link-b"))){const[X,l]=g.__inkSpan,k=l.x-X.x,C=l.y-X.y,F=Math.hypot(k,C);if(F>0){const L=g.classList.contains("k-unison")?(t.classList.contains("udf-link-a")?2.225:-2.225)/F:0,ee=oe=>oe.x-C*L+","+(oe.y+k*L);c.shape=["M"+ee(X)+"L"+ee(l)],c.span=F}}}function f(t,c){const{Afterlight:n,Studio:g}=window.IntervalFolio.afterlight;if(c&&t.jam&&g.cast(null,null,t,t.unit,t.night),c&&t.clayMarks===t.marks&&t.pcNight===t.night||!c&&!t.clayMarks)return;const X=new Set(c?t.marks.map(l=>l.el):[]);for(const l of t.clayMarks||[])l.el&&!X.has(l.el)&&(l.el.classList.remove("fo-lit"),l.el.removeAttribute("data-glaze"));t.clayMarks=c?t.marks:null,t.clayDrawn=c?new Set(t.marks):null,t.pcNight=t.night;for(const l of X)l&&!l.classList.contains("fo-lit")&&l.classList.add("fo-lit");t.host.toggleAttribute("data-room",c),n.legend(t,c)}return{...A,eligible:be,supported:ge,paint:Fe,engraving:o,record:re,legend:f}})((function(){const yn=(function(){"use strict";const T=matchMedia("(prefers-reduced-motion: reduce)");function e(ie,Te){return!Te||T.matches||ie.host.closest('.udf-reduced,[data-motion="reduce"]')?.6:Math.max(0,.6+Te)}return{production:!0,height:e}})();return yn.trace=async function(T){"use strict";const{gl:e,canvas:ie,program:Te,texture:le,parallel:m,control:b,current:Re,fail:_,src:I}=T,s=()=>new Promise(requestAnimationFrame),ze=await fetch(I.room);if(!ze.ok)throw Error("Missing studio radiance");const ye=await new Response(ze.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();if(ye.byteLength!==1024*512*4)throw Error("Incomplete studio radiance");const be=new AbortController;let ge=performance.now(),xe=b.board;const Fe=()=>{ge=performance.now()};for(const a of["pointerdown","keydown","hashchange","visibilitychange"])window.addEventListener(a,Fe,{capture:!0,passive:!0,signal:be.signal});try{do{if(await new Promise(a=>setTimeout(a,Math.max(100,1500-(performance.now()-ge)))),e.isContextLost()||b.lost)return;(xe!==b.board||!b.ready||!ie.isConnected||document.hidden)&&(xe=b.board,Fe())}while(performance.now()-ge<1500)}finally{be.abort()}const o=performance.now(),re=Te(I.vertex,I.shader),f=Te(I.vertex,I.unpack),t=Te(I.vertex,I.expose),c=Te(I.vertex,I.film),n=I.basis?Te(I.vertex,I.basis):null;for(const{id:a}of[re,f,t,c]){for(;m&&!e.isContextLost()&&!e.getProgramParameter(a,m.COMPLETION_STATUS_KHR);)await s();if(!e.getProgramParameter(a,e.LINK_STATUS))throw Error([e.getProgramInfoLog(a),...e.getAttachedShaders(a).map(h=>e.getShaderInfoLog(h))].join(" "))}const g=.22,X=Math.hypot(1,g),l=re.at,k=e.createBuffer(),C=e.getUniformBlockIndex(re.id,"Geometry");e.uniformBlockBinding(re.id,C,0);const F=new Float32Array(4096),L=new Float32Array(4096);e.bindBuffer(e.UNIFORM_BUFFER,k),e.bufferData(e.UNIFORM_BUFFER,F.byteLength,e.DYNAMIC_DRAW),e.bindBufferBase(e.UNIFORM_BUFFER,0,k);const ee=new Float32Array(2048),oe=e.createBuffer();e.uniformBlockBinding(re.id,e.getUniformBlockIndex(re.id,"Inscriptions"),1),e.bindBuffer(e.UNIFORM_BUFFER,oe),e.bufferData(e.UNIFORM_BUFFER,ee.byteLength,e.DYNAMIC_DRAW),e.bindBufferBase(e.UNIFORM_BUFFER,1,oe);function q(a,h){e.activeTexture(e.TEXTURE0+a),e.bindTexture(e.TEXTURE_2D,h)}const de=le();for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,a,e.NEAREST);e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,1024,512,0,e.RGBA,e.UNSIGNED_BYTE,new Uint8Array(ye)),e.useProgram(re.id),e.uniform1i(l("marchSteps"),44),e.uniform1i(l("bounces"),4),e.uniform1i(l("branches"),2),e.uniform1i(l("normalAxes"),3),e.uniform1i(l("guideSteps"),10);for(const[a,h]of["previous","glyphs","printInk","probe","controlFrame","fieldStop","foot"].entries())e.uniform1i(l(h),a);e.uniform1i(l("previousShare"),7),e.uniform1i(l("controlShare"),8),e.uniform1i(l("exposurePair"),10),e.uniform1i(l("grid"),11),e.uniform1i(l("basisDry"),12),e.uniform1i(l("basisEmit"),13),e.uniform1i(l("useGrid"),0);for(const[a,h]of Object.entries({noteStops:2.25,tiltY:g,stockDepth:1,diffuser:1}))e.uniform1f(l(a),h);const on=new Float32Array([1,1,1,1,1,1,0,0]),Be=1024,ke=le(),ae=e.createFramebuffer();for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,a,e.NEAREST);if(e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,Be,Be),e.bindFramebuffer(e.FRAMEBUFFER,ae),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,ke,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete Crown tile");e.useProgram(f.id),e.uniform1i(f.at("tile"),9),e.useProgram(t.id),e.uniform1i(t.at("printInk"),2),e.uniform1i(t.at("paperShare"),7),e.uniform1f(t.at("tiltY"),g);const me=Array.from({length:4},()=>le()),Le=me.slice(0,3).map(()=>e.createFramebuffer()),Me=new Float32Array(24),Se=me.map(()=>le()),Ce=[e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1];let Y,ne,qe,ln,mn,In,te=0,D=[],Oe,kn,Ge,$e=!1,gn,wn=!1,Un=[],Xe=0;const xn=a=>typeof a.id=="string"&&a.id.startsWith("visit:");function Sn(a){let h=2166136261;for(const r of String(a))h=Math.imul(h^r.charCodeAt(0),16777619);return h=Math.imul(h^h>>>16,2146121005),h=Math.imul(h^h>>>15,2221713035),h^=h>>>16,[(h&65535)/65536,(h>>>16)/65536]}function Xn(a,h){if(!(a===Y&&h===ne)){Y=a,ne=h;for(const[r,d]of me.entries())if(q(0,d),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,a,h,0,e.RGBA,e.HALF_FLOAT,null),q(7,Se[r]),e.texImage2D(e.TEXTURE_2D,0,e.RGB10_A2,a,h,0,e.RGBA,e.UNSIGNED_INT_2_10_10_10_REV,null),r!==3&&(e.bindFramebuffer(e.FRAMEBUFFER,Le[r]),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,d,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,Se[r],0),e.drawBuffers(Ce),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete Crown target");e.uniform2f(l("resolution"),a,h),b.traceSize=[a,h]}}const en=1216,De=1088;let An,we,Fn=!1;b.pairHits=0,b.pairCaptures=0;const Pe=e.createTexture();e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,Pe);for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,a,e.NEAREST);for(const a of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,a,e.CLAMP_TO_EDGE);e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32UI,64,17);const nn=new Int32Array(64),Ve=new Int32Array(64),Bn={data:new Uint32Array(1088*4),bounds:[0,0,1,1],cell:[1,1],valid:0},cn={data:new Uint32Array(1088*4),bounds:[0,0,1,1],cell:[1,1],valid:0,sig:""};let fn="";function _n(a,h,r){let d=1e9,w=1e9,y=-1e9,v=-1e9,B=!1;for(let u=0;u<r;u++){const x=4*u,P=h[x],W=h[x+1],H=h[x+2];if(W<-1e5||H<=0)continue;B=!0;const E=1.25*H+1;P-E<d&&(d=P-E),P+E>y&&(y=P+E),W-E<w&&(w=W-E),W+E>v&&(v=W+E)}if(!B){a.valid=0;return}const M=Math.max(.001,(y-d)/64),G=Math.max(.001,(v-w)/16),j=1/M,S=1/G,z=a.data;for(let u=0;u<1088;u++){const x=4*u;z[x]=r,z[x+1]=0,z[x+2]=0,z[x+3]=0}nn.fill(r),Ve.fill(0);for(let u=0;u<r;u++){const x=4*u,P=h[x],W=h[x+1],H=h[x+2];if(W<-1e5||H<=0)continue;const E=1.25*H+.02*M,V=1.25*H+.02*G,fe=Math.max(0,Math.floor((P-E-d)*j)),R=Math.min(63,Math.floor((P+E-d)*j)),Q=Math.max(0,Math.floor((W-V-w)*S)),U=Math.min(15,Math.floor((W+V-w)*S));u<nn[R]&&(nn[R]=u),u+1>Ve[fe]&&(Ve[fe]=u+1);for(let J=Q;J<=U;J++)for(let $=fe;$<=R;$++){const ve=4*((J+1)*64+$);u<z[ve]&&(z[ve]=u),u+1>z[ve+1]&&(z[ve+1]=u+1)}}for(let u=62;u>=0;u--)nn[u+1]<nn[u]&&(nn[u]=nn[u+1]);for(let u=1;u<64;u++)Ve[u-1]>Ve[u]&&(Ve[u]=Ve[u-1]);for(let u=0;u<64;u++){const x=4*u;z[x]=nn[u],z[x+1]=Ve[u]}for(let u=64;u<1088;u++){const x=4*u;z[x]>z[x+1]&&(z[x]=0,z[x+1]=0)}a.bounds[0]=d,a.bounds[1]=w,a.bounds[2]=j,a.bounds[3]=S,a.cell[0]=y,a.cell[1]=v,a.valid=1}function Cn(a,h){e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,Pe),a.valid&&fn!==h&&(e.texSubImage2D(e.TEXTURE_2D,0,0,0,64,17,e.RGBA_INTEGER,e.UNSIGNED_INT,a.data),fn=h),e.uniform4fv(l("gridBounds"),a.bounds),e.uniform2fv(l("gridCell"),a.cell),e.uniform1i(l("useGrid"),a.valid)}const i=e.createTexture();e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,i);for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D_ARRAY,a,e.NEAREST);for(const a of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D_ARRAY,a,e.CLAMP_TO_EDGE);e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA32F,1,1,6);let p,O,K,se=null,pe=!1,Z=!0,_e=null,ce=!n||e.getParameter(e.MAX_DRAW_BUFFERS)<7||e.getParameter(e.MAX_COLOR_ATTACHMENTS)<7;b.basisHits=0,b.basisCaptures=0;function sn(){if(pe)return!0;if(ce||!n||m&&!e.getProgramParameter(n.id,m.COMPLETION_STATUS_KHR))return!1;if(!e.getProgramParameter(n.id,e.LINK_STATUS))return ce=!0,!1;const a=n.at;e.useProgram(n.id),e.uniformBlockBinding(n.id,e.getUniformBlockIndex(n.id,"Geometry"),0),e.uniformBlockBinding(n.id,e.getUniformBlockIndex(n.id,"Inscriptions"),1),e.uniform1i(a("marchSteps"),44),e.uniform1i(a("bounces"),4),e.uniform1i(a("branches"),2),e.uniform1i(a("normalAxes"),3),e.uniform1i(a("guideSteps"),10);for(const[h,r]of["previous","glyphs","printInk","probe","controlFrame","fieldStop","foot"].entries())e.uniform1i(a(r),h);e.uniform1i(a("previousShare"),7),e.uniform1i(a("controlShare"),8),e.uniform1i(a("grid"),11);for(const[h,r]of Object.entries({noteStops:2.25,tiltY:g,stockDepth:1,diffuser:1}))e.uniform1f(a(h),r);return e.uniform1fv(a("bulb[0]"),on),e.useProgram(re.id),pe=!0,Z=!0,!0}b.basisReady=()=>sn();function Ae(a,h,r,d,w,y,v,B,M,G,j){if(!sn()||$e||v!==2||!r.length||r.length>6||r.length*4!==h||!D.length)return 0;const S=[+B];for(let R=0;R<r.length;R++){const Q=r[R],U=1024+4*Q;if(L[U+1]!==d[R]||L[U]!==0)return 0;S.push(Q,a[4*R],a[4*R+1],a[4*R+2])}const z=B?Ye(M):[],u=S.concat(a.slice(h),w,y,...Me.subarray(0,4*r.length),z).join(",");if(u===se?.id)return e.uniform3i(l("pairOrigin"),se.x,se.y,De),e.uniform1i(l("wetPair"),+B),e.uniform1i(l("inkBands"),z.length/4),B&&e.uniform4fv(l("bands[0]"),z),b.basisHits++,5;let x=Y,P=ne,W=0,H=0;for(const[R,Q,U,J]of D)x=Math.min(x,R),P=Math.min(P,Q),W=Math.max(W,R+U),H=Math.max(H,Q+J);if((W-x>en||H-P>De)&&!B)return 0;if(!K){if(e.getParameter(e.MAX_TEXTURE_SIZE)<en)return ce=!0,0;e.activeTexture(e.TEXTURE0+12),p=le();for(const Q of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,Q,e.NEAREST);e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,en,De),O=e.createTexture(),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,O);for(const Q of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D_ARRAY,Q,e.NEAREST);for(const Q of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D_ARRAY,Q,e.CLAMP_TO_EDGE);e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA32F,en,De,6),K=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,K),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,p,0);const R=[e.COLOR_ATTACHMENT0];for(let Q=0;Q<6;Q++){const U=e.COLOR_ATTACHMENT1+Q;e.framebufferTextureLayer(e.FRAMEBUFFER,U,O,0,Q),R.push(U)}if(e.drawBuffers(R),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE||e.getError()!==e.NO_ERROR)return e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(K),K=null,e.deleteTexture(p),p=null,e.deleteTexture(O),O=null,q(12,de),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,i),ce=!0,0;e.bindFramebuffer(e.FRAMEBUFFER,null)}const E=n.at;if(e.useProgram(n.id),Z&&_e){const{s:R,study:Q,W:U,H:J,count:$,zMax:ve}=_e;e.uniform2f(E("resolution"),Y,ne),e.uniform2f(E("extent"),U,J),e.uniform1i(E("count"),$),e.uniform1f(E("night"),Number(R.night)),e.uniform1i(E("gripChart"),R.grip?1:0),e.uniform1f(E("keySide"),b.side),e.uniform1f(E("softGlaze"),Number(b.soft)),e.uniform1f(E("fillStops"),b.fill),e.uniform1f(E("unit"),R.unit),e.uniform4fv(E("target"),Q.aperture),e.uniform4fv(E("opening"),Q.window),e.uniform2fv(E("aim"),Q.aim),e.uniform3fv(E("source"),Q.source),e.uniform1f(E("zMax"),ve),Z=!1}e.uniform1f(E("reach"),G),e.uniform1f(E("lowest"),j),e.uniform1i(E("litCount"),r.length),e.uniform1iv(E("emitters[0]"),r),e.uniform3fv(E("spectra[0]"),w),e.uniform4fv(E("secondLamps[0]"),Me),e.uniform2fv(E("lampPhase[0]"),y),e.uniform1i(E("moving"),Tn),e.uniform4fv(E("regions[0]"),a),e.uniform1i(E("wetPair"),+B),e.uniform1i(E("inkBands"),z.length/4),B&&e.uniform4fv(E("bands[0]"),z),e.uniform3i(E("pairOrigin"),x,P,De),e.uniform4fv(E("gridBounds"),cn.bounds),e.uniform2fv(E("gridCell"),cn.cell),e.uniform1i(E("useGrid"),cn.valid),e.bindFramebuffer(e.FRAMEBUFFER,K);const V=Math.min(en,Y-x),fe=Math.min(De,ne-P);e.viewport(0,0,V,fe),e.enable(e.SCISSOR_TEST);for(const[R,Q,U,J]of D){const $=Math.max(x,R),ve=Math.max(P,Q),He=Math.min(x+V,R+U),je=Math.min(P+fe,Q+J);He>$&&je>ve&&(e.scissor($-x,ve-P,He-$,je-ve),e.drawArrays(e.TRIANGLES,0,3),b.draws++)}return e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,Y,ne),e.useProgram(re.id),q(12,p),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,O),e.uniform3i(l("pairOrigin"),x,P,De),e.uniform1i(l("wetPair"),+B),e.uniform1i(l("inkBands"),z.length/4),B&&e.uniform4fv(l("bands[0]"),z),se={id:u,x,y:P},b.basisCaptures++,5}let Tn=0;function Ne(a,h,r,d,[w,y,v,B]=[0,0,Y,ne],M=0){e.uniform1i(l("pass"),r),e.uniform1i(l("batches"),d),q(0,me[h]),q(7,Se[h]);const G=Math.min(M?we.x+en:Y,w+v),j=Math.min(M?we.y+De:ne,y+B);for(let S=Math.max(0,y);S<j;S+=Be)for(let z=Math.max(0,w);z<G;z+=Be){const u=Math.min(Be,G-z),x=Math.min(Be,j-S);if(e.bindFramebuffer(e.FRAMEBUFFER,ae),e.viewport(0,0,u,x),e.uniform2i(l("tileOrigin"),z,S),e.drawArrays(e.TRIANGLES,0,3),M){e.activeTexture(e.TEXTURE0+10),e.copyTexSubImage2D(e.TEXTURE_2D,0,z-we.x,S-we.y+(M-1)*De,0,0,u,x),b.draws++;continue}e.bindFramebuffer(e.FRAMEBUFFER,Le[a]),e.viewport(z,S,u,x),e.useProgram(f.id),e.uniform2i(f.at("tileOrigin"),z,S),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(re.id),b.draws+=2}}function Ye(a){const h=[],r=[.5,.5,1,1];if(!a.nibPoses?.size||a.inkMotion)return r;for(const d of a.sheetInk.entries){const w=d.string&&a.nibPoses.get(d.lane);if(!w)continue;const{g:y,f:v}=w,[B,M,G,j]=d.shape,[S,z,u,x,P,W]=d.xf,H=v?y.P(y.wire(v),y.lane(d.lane)):{x:B,y:M},E=3/a.dpr+1.6/a.unit,V=(fe,R,Q,U,J)=>{const $=Math.abs(Q-fe)*.5+(B===G?J:0),ve=Math.abs(U-R)*.5+(M===j?J:0);h.push((S*(Q+fe)*.5+u*(U+R)*.5+P)/a.W,(z*(Q+fe)*.5+x*(U+R)*.5+W)/a.H,(Math.abs(S)*$+Math.abs(u)*ve+E)/a.W,(Math.abs(z)*$+Math.abs(x)*ve+E)/a.H)};v&&V(B,M,H.x,H.y,d.width),V(H.x,H.y,G,j,.24*y.ss+6)}return h.length&&h.length<=48&&h.every(Number.isFinite)?h:r}function Ke(a,h,r,d,w,y,v,B,M){const G=d[0];if(Fn||$e||v!==2||!r.length||r.length*4!==h||!D.length)return 0;const j=[+B];for(let x=0;x<r.length;x++){const P=r[x],W=1024+4*P;if(d[x]!==G||L[W+1]!==G||L[W]!==0)return 0;j.push(P,a[4*x],a[4*x+1],a[4*x+2])}const S=B?Ye(M):[],z=j.concat(a.slice(h),w,y,...Me.subarray(0,4*r.length),S).join(",");if(z!==we?.id){if(G<.3)return 0;let x=Y,P=ne,W=0,H=0;for(const[E,V,fe,R]of D)x=Math.min(x,E),P=Math.min(P,V),W=Math.max(W,E+fe),H=Math.max(H,V+R);if((W-x>en||H-P>De)&&!B)return 0;if(!An){if(e.getParameter(e.MAX_TEXTURE_SIZE)<2*De)return Fn=!0,0;e.activeTexture(e.TEXTURE0+10),An=le();for(const E of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,E,e.NEAREST);if(e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,en,2*De),e.getError()!==e.NO_ERROR)return e.deleteTexture(An),An=null,q(10,de),Fn=!0,0}we={id:z,x,y:P,level:G,wet:+B,dry:!1},e.uniform1i(l("wetPair"),+B),e.uniform1i(l("inkBands"),S.length/4),B&&e.uniform4fv(l("bands[0]"),S),e.uniform3i(l("pairOrigin"),x,P,De),e.uniform1f(l("pairLevel"),G)}else{if(we.dry)return e.uniform1i(l("wetPair"),we.wet),e.uniform1i(l("inkBands"),S.length/4),B&&e.uniform4fv(l("bands[0]"),S),e.uniform3i(l("pairOrigin"),we.x,we.y,De),e.uniform1f(l("pairLevel"),we.level),b.pairHits++,4;we.dry=!0}const u=we.dry?2:1;e.uniform1i(l("pairMode"),u),we.dry&&e.uniform1i(l("litCount"),0);for(const x of D)Ne(2,(te-1)%2,-1,2,x,u);return we.dry&&e.uniform1i(l("litCount"),r.length),b.pairCaptures++,we.dry?4:3}function Nn(a){const h=[];for(const[y,v,B,M]of a){const G=Math.max(0,y),j=Math.max(0,v),S=Math.min(Y,y+B),z=Math.min(ne,v+M);G<S&&j<z&&h.push([G,j,S,z])}h.sort((y,v)=>y[1]-v[1]);const r=[...new Set(h.flatMap(([y,,v])=>[y,v]))].sort((y,v)=>y-v),d=[];let w=[];for(let y=1;y<r.length;y++){const v=r[y-1],B=r[y];let M;const G=[];for(const[j,S,z,u]of h)j>=B||z<=v||(M&&S<=M[1]+M[3]?M[3]=Math.max(M[3],u-M[1]):G.push(M=[v,S,B-v,u-S]));w=G.map(j=>{const S=w.find(z=>z[1]===j[1]&&z[3]===j[3]);return S?(S[2]+=j[2],S):(d.push(j),j)})}return d}const zn=12;let hn=!1,tn=0;function En({s:a,scene:h,fb:r,shown:d,print:w,strips:y,prepare:v},B){e.viewport(0,0,ie.width,ie.height),tn<zn&&(B=null,b.traceWeight=++tn/zn,tn<zn&&(v(!0),e.enable(e.BLEND),e.blendColor(0,0,0,b.traceWeight),e.blendFunc(e.CONSTANT_ALPHA,e.ONE_MINUS_CONSTANT_ALPHA))),e.bindFramebuffer(e.FRAMEBUFFER,r),q(0,me[2]),q(2,d),q(7,Se[2]),e.useProgram(t.id),e.uniform2f(t.at("screen"),ie.width,ie.height),e.uniform2f(t.at("extent"),a.W*a.unit,a.H*a.unit),e.uniform1f(t.at("night"),Number(a.night));let M=Y,G=ne,j=0,S=0;const z=B&&(B.length||y);if(z){for(const[x,P,W,H]of B)M=Math.min(M,x),G=Math.min(G,P),j=Math.max(j,x+W),S=Math.max(S,P+H);if(M=Math.floor((M-2)*ie.width/Y),G=Math.floor((G-2)*ie.height/ne),j=Math.ceil((j+2)*ie.width/Y),S=Math.ceil((S+2)*ie.height/ne),y)for(const[x,P,W,H]of y)M=Math.min(M,x-1),G=Math.min(G,ie.height-P-H-1),j=Math.max(j,x+W+1),S=Math.max(S,ie.height-P+1);e.enable(e.SCISSOR_TEST),e.scissor(M,G,j-M,S-G)}e.drawArrays(e.TRIANGLES,0,3),tn<zn&&e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null);const u=te===64&&ie.width===Y&&ie.height===ne&&!D.length&&!b.active.length&&!$e&&!a.inkMotion&&d===w;if(u&&hn){e.bindFramebuffer(e.READ_FRAMEBUFFER,Le[0]),e.blitFramebuffer(0,0,Y,ne,0,0,Y,ne,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),q(0,me[2]),b.draws+=2;return}if(q(0,h),e.generateMipmap(e.TEXTURE_2D),e.useProgram(c.id),e.uniform2f(c.at("extent"),a.W*a.unit,a.H*a.unit),z){const x=Math.log2(Math.max(1,13*ie.width/(a.W*a.unit))),P=2**(1+Math.ceil(x+1.45));e.enable(e.SCISSOR_TEST),e.scissor(M-P,G-P,j-M+2*P,S-G+2*P)}e.drawArrays(e.TRIANGLES,0,3),e.disable(e.SCISSOR_TEST),u&&(e.bindFramebuffer(e.DRAW_FRAMEBUFFER,Le[0]),e.drawBuffers([Ce[0]]),e.blitFramebuffer(0,0,Y,ne,0,0,Y,ne,e.COLOR_BUFFER_BIT,e.NEAREST),e.drawBuffers(Ce),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),hn=!0),q(0,me[2]),b.draws+=2}function dn(a){if(a.length){e.bindFramebuffer(e.READ_FRAMEBUFFER,Le[(te-1)%2]),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,Le[2]);for(const h of Ce){e.readBuffer(h),e.drawBuffers(h===Ce[0]?[h]:[e.NONE,h]);for(const[r,d,w,y]of a)e.blitFramebuffer(r,d,r+w,d+y,r,d,r+w,d+y,e.COLOR_BUFFER_BIT,e.NEAREST)}e.readBuffer(Ce[0]),e.drawBuffers(Ce)}}let We=!1;function jn(){if(We=!1,e.getError()!==e.NO_ERROR)throw Error("Invalid Crown frame")}function Ze(a){te>=64||qe||a.s.studyMove||wn&&(a.s.inkMotion||a.s.sheetInk?.signature!==gn)||(qe=requestAnimationFrame(()=>{if(qe=0,!(!Re(a.s)||!a.s.ready||!a.s.under.isConnected||a.s.studyMove||e.isContextLost())){if(ln&&e.clientWaitSync(ln,0,0)===e.TIMEOUT_EXPIRED){Ze(a);return}try{We&&jn(),Ln(a,!0)}catch(h){_(h)}}}))}function un(a){ln&&e.deleteSync(ln),ln=te<64?e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0):null,Ze(a)}let pn,Ie;function qn(a,h){if(a!==pn){pn=a,Ie=new Map;for(const[r,d]of a.entries()){const w=d.el?.dataset,y=+w?.s,v=+w?.f;!Number.isInteger(y)||!Number.isInteger(v)||d.el.classList.contains("m-was")||(Ie.has(y)||Ie.set(y,[]),Ie.get(y).push({index:r,f:v,k:d}))}for(const r of Ie.values())r.sort((d,w)=>d.f-w.f)}return Ie.get(h)}function Ln(a,h=!1){const{s:r,p:d,study:w,key:y,instances:v,mask:B,print:M,fieldStop:G,reprint:j}=a,S=r.unit,z=r.W*S,u=r.H*S,x=1.85*Math.max(z,u),P=r===Oe&&b.mode==="path-traced",W=y!==mn||d.mask!==In||r!==Oe;if(!h&&(cancelAnimationFrame(qe),qe=0,te&&!W&&!j&&!wn&&!D.length&&!b.active.length)){a.strips&&En(a,[]),Ze(a);return}e.useProgram(re.id),e.bindVertexArray(null),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST);const H=r.marks.map((U,J)=>J).sort((U,J)=>v[24*U+4]-v[24*J+4]);function E(U,J,$,ve,He,je,Qe){const ue=v[$+2],Ee=r.marks[H[J]],N=u*.5+(He-u*.5)*X,vn=je+(!r.grip&&ue<10&&v[$+15]!==0&&v[$+15]!==3?.096:.41)*ue;U.set([ve+vn*(.036+(z*.5-ve)/x),N+vn*(g+(u*.5-N)/x),ue,Ee.type],4*J),U.set([je,Qe,v[$+4],v[$+5]],1024+4*J)}let V=W;if(W){const U=r.marks.some(xn),J=H.filter(ue=>!xn(r.marks[ue])).map(ue=>{const Ee=24*ue,N=r.marks[ue];return[N.id,N.lab?.textContent,N.sub?.textContent,...v.subarray(Ee+2,Ee+6),...v.subarray(Ee+12,Ee+24)]}).join("|");V=!(U||$e)||J!==Ge||y!==mn||r!==Oe,Ge=J,$e=U,Oe=r,mn=y,In=d.mask;const $=r.cw*r.ch,ve=Math.max(1.5,window.devicePixelRatio||1),He=r.jam&&!r.grip?Math.max(ve/r.dpr,Math.sqrt(2e6/$)):1,je=Math.min(1,He,Math.sqrt(6e6/$));Xn(Math.max(1,Math.round(r.cw*je)),Math.max(1,Math.round(r.ch*je))),e.uniform2f(l("extent"),z,u),e.uniform1i(l("count"),H.length),e.uniform1f(l("night"),Number(r.night)),e.uniform1i(l("gripChart"),r.grip?1:0),e.uniform1f(l("keySide"),b.side),e.uniform1f(l("softGlaze"),Number(b.soft)),e.uniform1f(l("fillStops"),b.fill),e.uniform1f(l("unit"),S),e.uniform4fv(l("target"),w.aperture),e.uniform4fv(l("opening"),w.window),e.uniform2fv(l("aim"),w.aim),e.uniform3fv(l("source"),w.source);let Qe=0;for(const[ue,Ee]of H.entries()){const N=Ee*24;E(F,ue,N,v[N+4],v[N+5],.6,0),xn(r.marks[Ee])&&(F[4*ue+1]=-1e6),F.set(v.subarray(N+12,N+16),2048+4*ue),F.set(v.subarray(N+16,N+20),3072+4*ue),ee.set(v.subarray(N+20,N+24),4*ue),ee.set(Sn(r.marks[Ee].id),1024+4*ue),Qe=Math.max(Qe,v[N+2])}kn=1.25*Qe+4,e.bindBuffer(e.UNIFORM_BUFFER,oe),e.bufferSubData(e.UNIFORM_BUFFER,0,ee),e.uniform1f(l("zMax"),.6*Qe+4),_n(Bn,F,H.length),cn.sig="",fn="",_e={s:r,study:w,W:z,H:u,count:H.length,zMax:.6*Qe+4},Z=!0}if(!h&&(W||j||wn)){const U=r.sheetInk?.signature;V&&(gn=r.inkMotion?null:U),wn=!!(r.inkMotion||b.active.length||$e),wn||(U!==gn&&(V=!0),gn=U)}if((W||V||!h&&j)&&(we=null,se=null,hn=!1,Xe=0),V&&(te=0,D=[]),e.viewport(0,0,Y,ne),q(1,B),q(2,M),(h||!te)&&a.ensureDry(r,d),q(3,de),q(4,me[3]),q(5,G),q(6,a.lens),q(8,Se[3]),q(10,An||de),q(12,p||de),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,O||i),q(9,ke),e.bindBuffer(e.UNIFORM_BUFFER,k),h||!te){e.uniform1f(l("reach"),kn),e.bufferSubData(e.UNIFORM_BUFFER,0,F),e.uniform1i(l("litCount"),0),Cn(Bn,"base:"+mn);const U=!te&&!tn&&(b.active.length||Xe),J=U||h&&b.active.length?Math.max(1,Math.floor(196608/ne)):Y,$=Math.min(Y-Xe,J);if(Ne(te%2,1-te%2,te,1,[Xe,0,$,ne]),Xe+=$,Xe<Y)return e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,ie.width,ie.height),un(a),!U;Xe=0,te++,te===2&&(q(4,me[3]),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,Y,ne),e.readBuffer(Ce[1]),q(8,Se[3]),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,Y,ne),e.readBuffer(Ce[0])),dn([[0,0,Y,ne]])}const fe=D;D=[];const R=[];function Q(U,J,$,ve){R.push(U,J,$,ve);const He=6*$*Y/z,je=6*$*ne/u;D.push([Math.floor(U*Y/z-He),Math.floor((u-J)*ne/u-je),Math.ceil(He*2)+1,Math.ceil(je*2)+1])}if(b.motionSpp=0,b.active.length||$e){L.set(F);const U=[],J=[],$=[],ve=[];let He=0,je=!1,Qe=.6;for(const[ue,Ee]of H.entries()){const N=Ee*24,vn=v[N],Pn=v[N+1],Dn=v[N+2];if(v[N+11]>0){const rn=4*U.length,Mn=b.material(r,r.marks[Ee]).secondLamp;Mn?Me.set(Mn,rn):Me[rn+3]=0,U.push(ue),J.push(v[N+8],v[N+9],v[N+10]),$.push(v[N+11]),ve.push(...Sn(r.marks[Ee].id))}const Je=r.marks[Ee];if(!v[N+7]&&Math.abs(v[N+6]-.6)<1e-4&&!xn(Je)){if(vn===v[N+4]&&Pn===v[N+5])continue;const rn=r.clay.positions.get(Je);if(rn.x===Math.fround(Je.x)&&rn.y===Math.fround(Je.y))continue}E(L,ue,N,vn,Pn,v[N+6],v[N+7]),Qe=Math.min(Qe,v[N+6]);const Rn=r.clay.positions.get(Je);(Rn.x!==Math.fround(Je.x)||Rn.y!==Math.fround(Je.y))&&(je=!0);const On=vn-v[N+4],he=Pn-v[N+5];He=Math.max(He,Math.abs(On));const Ue=xn(Je)?Dn:Dn+Math.hypot(On,he)/4.9,an=Math.max(xn(Je)?.22:0,v[N+7],Math.abs(v[N+6]-.6),Math.hypot(On,he));Q(vn,Pn,Ue,an)}if(e.bufferSubData(e.UNIFORM_BUFFER,0,L),e.uniform1f(l("reach"),kn+2*He),e.uniform1f(l("lowest"),Qe),e.uniform1i(l("litCount"),U.length),U.length&&(e.uniform1iv(l("emitters[0]"),U),e.uniform1fv(l("bulb[0]"),$),e.uniform3fv(l("spectra[0]"),J),e.uniform4fv(l("secondLamps[0]"),Me),e.uniform2fv(l("lampPhase[0]"),ve)),R.length){let N=function(he){const Ue=Math.max(0,Math.min(he,1));return Ue*Ue*(3-2*Ue)};const ue=R.length;if(!r.grip&&a.shown!==M&&r.nibPoses?.size)for(const[he,Ue]of r.nibPoses){const an=qn(r.marks,he),rn=an?.find(bn=>bn.k.id===Ue.a.drive?.id)?.k,Mn=an?.find(bn=>bn.f>Ue.f);if(!rn||!Mn)continue;const Gn=24*Mn.index,Wn=v[Gn],Hn=v[Gn+1],Vn=v[Gn+2];if(Math.hypot(Wn-rn.x*S,Hn-rn.y*S)>12*rn.M*S)continue;let Yn=!1;for(let bn=0;bn<ue;bn+=4)Math.hypot(Wn-R[bn],Hn-R[bn+1])+1.2*Vn<4.9*R[bn+2]&&(Yn=!0);!Yn&&R.length<4*256&&Q(Wn,Hn,.25*Vn,0)}Tn=D.length,e.uniform1i(l("moving"),Tn),D=Nn(D),!V&&!h&&(R.length!==Un.length||R.some((he,Ue)=>Ue%4!==3&&he!==Un[Ue]))&&dn(fe);const Ee=[];for(let he=0;he<ue;he+=4){let Ue=0;for(let an=0;an<ue;an+=4){if(he===an)continue;const rn=Math.hypot(R[he]-R[an],R[he+1]-R[an+1]),Mn=.5*(R[he+2]+R[an+2]),Gn=N((16-rn/Mn)/4);Ue+=Math.max(r.jam&&r.nib?.5:0,Gn)*N(R[an+3]/.055)}Ee.push(N(1-Ue)*N((R[he+3]-.055)/.1))}for(let he=0;he<Ee.length;he++)R[4*he+3]=Ee[he];e.uniform4fv(l("regions[0]"),R);const vn=12*r.mMed*S,Pn=(Math.ceil(vn*Y/z)+1)*(Math.ceil(vn*ne/u)+1),Dn=Ee.some(he=>he>0)?Math.max(2,Math.min(12,Math.floor(18e5/Pn))):2,Je=H.length+":"+ue+":"+R.slice(0,ue).map((he,Ue)=>Ue%4===3?0:Math.round(he*100)).join(",")+":"+Math.round(Qe*1e3);Je!==cn.sig&&(_n(cn,L,H.length),cn.sig=Je),Cn(cn,"posed:"+Je),q(2,a.shown);let Rn=je?0:Ke(R,ue,U,$,J,ve,Dn,a.shown!==M,r);!Rn&&!je&&(Rn=Ae(R,ue,U,$,J,ve,Dn,a.shown!==M,r,kn+2*He,Qe)),e.uniform1i(l("pairMode"),Rn);const On=te>=2?-1:r.jam&&r.nib&&!Rn?-3:-2;for(const he of D)Ne(2,(te-1)%2,On,Dn,he);Rn&&e.uniform1i(l("pairMode"),0),b.motionSpp=4*Dn}}!R.length&&!V&&!h&&dn(fe),Un=R,En(a,W||V||h||j?null:fe.concat(D)),W&&(P?We=!0:jn()),b.mode="path-traced",b.spp=4*te,un(a)}return b.traceLinkMs=performance.now()-o,Ln.deferDry=!0,Ln},yn.crown={shader:`#version 300 es
precision highp float;
precision highp int;
uniform sampler2D previous, glyphs, printInk;
uniform vec2 resolution, extent;
uniform vec4 lightFrame; // sheet origin and page dimensions in CSS pixels

layout(std140) uniform Geometry {
  vec4 pieces[256],state[256],paint[256],other[256];
};
layout(std140) uniform Inscriptions { vec4 letters[256], kilnPhase[256]; };
uniform vec4 target,opening;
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
  return 1.16*textureLod(fieldStop,vec2(r/1.6,.5+.5*meridian),0.).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
float reveal(vec3 ray,vec3 p){
  float h=2.6*unit-p.z;
  if(h<=0.)return 1.;
  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;
  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));
}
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
        if(cosineIn>0.&&intersect(ro,direction,lengthToLamp,true)==-2){
          vec3 direct=footprint(ro,ray)*solidAngle(ray)*reveal(ray,ro);
          vec3 response=surfaceBRDF(n,-rd,direction,albedo,rough,glaze*(1.-matte),.16);
          // The traced night fill lifts the unlit grip more than the
          // prepared plate. Recover separation at the projector alone.
          radiance+=throughput*response*direct*keyLight()*exp2(.125*night)*cosineIn*(4.*pi);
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
uniform vec4 target,opening;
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
  return 1.16*textureLod(fieldStop,vec2(r/1.6,.5+.5*meridian),0.).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
float reveal(vec3 ray,vec3 p){
  float h=2.6*unit-p.z;
  if(h<=0.)return 1.;
  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;
  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));
}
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

layout(location=0) out vec4 outDry;
layout(location=1) out vec4 outEmit0;
layout(location=2) out vec4 outEmit1;
layout(location=3) out vec4 outEmit2;
layout(location=4) out vec4 outEmit3;
layout(location=5) out vec4 outEmit4;
layout(location=6) out vec4 outEmit5;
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
      if(id==-2){
        vec3 light=studio(rd)+night*fillStops*vec3(.54,.423,.325);
        if(branch==1&&depth==1)light+=roomLight(ro,rd)+strip(rd);
        radiance+=throughput*light*(target.z>0.?ambient():vec3(1.));
        break;
      }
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
      radiance+=throughput*emission;
      if(lampSlot>=0){
        vec3 add=throughput*lampEmit;
        if(lampSlot==0)rayEmit[0]+=add;else if(lampSlot==1)rayEmit[1]+=add;
        else if(lampSlot==2)rayEmit[2]+=add;else if(lampSlot==3)rayEmit[3]+=add;
        else if(lampSlot==4)rayEmit[4]+=add;else if(lampSlot==5)rayEmit[5]+=add;
      }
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
        if(cosineIn>0.&&intersect(ro,direction,lengthToLamp,true)==-2){
          vec3 direct=footprint(ro,ray)*solidAngle(ray)*reveal(ray,ro);
          vec3 response=surfaceBRDF(n,-rd,direction,albedo,rough,glaze*(1.-matte),.16);
          // The traced night fill lifts the unlit grip more than the
          // prepared plate. Recover separation at the projector alone.
          radiance+=throughput*response*direct*keyLight()*exp2(.125*night)*cosineIn*(4.*pi);
        }
      }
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
    outDry=vec4(-1.);
    outEmit0=vec4(0.);outEmit1=vec4(0.);outEmit2=vec4(0.);
    outEmit3=vec4(0.);outEmit4=vec4(0.);outEmit5=vec4(0.);
    return;
  }
  paperWeight=0.;
  seed=(uint(p.x)*1973u+uint(p.y)*9277u)|1u;
  vec2 A=vec2(rand(),rand()),B=vec2(rand(),rand()),C=vec2(rand(),rand());
  vec3 sum=vec3(0.),sheetSum=vec3(0.);
  vec3 eBody[6],eSheet[6];
  for(int k=0;k<6;k++){eBody[k]=vec3(0.);eSheet[k]=vec3(0.);}
  int missing=0,paperCount=0,kept=0;
  for(int i=0;i<8;i++){
    seesPrint=false;
    seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(i/4)*26699u+uint(i%4)*104729u)|1u;
    vec2 tile=vec2(i%2,(i/2)%2);
    vec2 sub=(tile+vec2(rand(),rand()))*.5-.5;
    float index=float(i);
    vec2 light=fract(A+index*vec2(.75487767,.56984029));
    vec2 coat=fract(B+index*vec2(.43015971,.75487767));
    vec2 lampUV=fract(C+index*vec2(.61803399,.41421356));
    float before=paperWeight;
    vec3 dryLight=path(point,sub*extent/resolution,light,coat,lampUV);
    if(wetPair&&seesPrint){missing|=1<<i;continue;}
    if(paperWeight>before){
      paperCount++;
      sheetSum+=dryLight;
      for(int k=0;k<6;k++)if(k<litCount)eSheet[k]+=rayEmit[k];
    }else{
      sum+=dryLight;
      for(int k=0;k<6;k++)if(k<litCount)eBody[k]+=rayEmit[k];
    }
    kept++;
  }
  outDry=storePair(sum,sheetSum,paperCount,kept,missing);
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
uniform vec4 target,opening;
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
  return 1.16*texture(fieldStop,vec2(r/1.6,.5+.5*meridian)).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
float reveal(vec3 ray,vec3 p){
  float h=2.6*unit-p.z;
  if(h<=0.)return 1.;
  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;
  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));
}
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
    for(int i=0;i<4;i++){
      vec3 ray=pathToLamp(i,point);
      vec3 L=normalize(ray);
      vec3 incomingRay=footprint(point,ray)*solidAngle(ray)*reveal(ray,point);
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
uniform vec4 target,opening;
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
  if(ink.a>.0001){
    vec2 xy=vec2(uv.x,.5+(.5-uv.y)*length(vec2(1.,tiltY)))*extent;
    vec3 dye=printResponse(ink,paperHeight(.58*xy));
    vec3 sheet=paperLight(uv,light);
    light=(light-sheet)+sheet*dye;
  }
  color=vec4(light,1.);
}
`,vertex:`#version 300 es
    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`,room:"optics/crown.bin?v=79df10b032",dye:`#version 300 es
precision highp float;
precision highp int;
uniform vec4 radiance[16];
uniform sampler2D separation;
uniform vec2 pixels;
out vec4 color;

// The press has already separated the luminous pigments by string
// and removed the numerals. Each unit of ink emits the same radiance,
// including thin strokes and the centre of a broad impression.
void main(){
  vec2 uv=gl_FragCoord.xy/pixels;
  vec4 ink=texture(separation,vec2(uv.x,1.-uv.y));
  int lane=clamp(int(round(ink.b*255./16.)),0,15);
  // Alpha carries the transmission of the daylight screen. Sideways
  // light enters the stock before it reaches this absorbing layer.
  color=vec4(ink.a*radiance[lane].rgb,radiance[lane].a);
}
`},yn.charts=function(T,e,ie){"use strict";const Te=new Set,le=new Map;let m;function b(_,I){_.gripError||(_.gripError=String(I),Te.clear(),console.warn("Folio is using standard chart lighting",I),queueMicrotask(()=>_.refreshSurfaces?.()))}function Re(_){const I=document.createElement("canvas"),s=I.getContext("webgl2",{alpha:!0,premultipliedAlpha:!1,depth:!1,antialias:!1});if(!s?.getExtension("EXT_color_buffer_float"))throw Error("Missing linear plate");I.addEventListener("webglcontextlost",k=>{k.preventDefault(),b(_,"Chart context lost")});function ze(k){const C=s.createProgram();for(const[L,ee]of[[s.VERTEX_SHADER,e.vertex],[s.FRAGMENT_SHADER,k]]){const oe=s.createShader(L);s.shaderSource(oe,ee),s.compileShader(oe),s.attachShader(C,oe),s.deleteShader(oe)}s.linkProgram(C);const F={};return{id:C,at:L=>L in F?F[L]:F[L]=s.getUniformLocation(C,L)}}const ye=ze(ie.dye),be=ze(e.chart),ge=ze(ie.film.replace("300 es",`300 es
#define CHART`).replaceAll("negative","plate"));function xe(k=!1){const C=s.createTexture();s.bindTexture(s.TEXTURE_2D,C),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR);for(const F of[s.TEXTURE_WRAP_S,s.TEXTURE_WRAP_T])s.texParameteri(s.TEXTURE_2D,F,k?s.REPEAT:s.CLAMP_TO_EDGE);return C}function Fe(k,C){if(le.has(k))return le.get(k);le.set(k,null),fetch(T.files[k]).then(F=>{if(!F.ok)throw Error("Missing "+k);return new Response(F.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()}).then(F=>{if(_.gripError)return;if(F.byteLength!==C[0]*C[1]*4)throw Error("Invalid "+k);const L=xe(k==="fibre");s.texImage2D(s.TEXTURE_2D,0,s.RGBA8,...C,0,s.RGBA,s.UNSIGNED_BYTE,new Uint8Array(F)),le.set(k,L);for(const ee of Te)ee.ready&&ee.pcTrace&&ee.host.isConnected&&(ee.valid=null,ee.schedule(!1));Te.clear()}).catch(F=>b(_,F))}const o=s.createFramebuffer(),re=xe(),f=xe(),t=xe(),c=xe(),n=new Float32Array(64);let g,X=!1;function l(k,C,F,L){s.activeTexture(s.TEXTURE0+F),s.bindTexture(s.TEXTURE_2D,L),s.uniform1i(k.at(C),F)}return(k,C,F)=>{const L=Fe("fibre",T.fibre),ee=Fe((k.night?"night":"day")+"-light",T.light);if(!L||!ee)return Te.add(k),!1;if(!X){for(const{id:ae}of[ye,be,ge])if(!s.getProgramParameter(ae,s.LINK_STATUS))throw Error([s.getProgramInfoLog(ae),...s.getAttachedShaders(ae).map(me=>s.getShaderInfoLog(me))].join(" "));X=!0}const{cw:oe,ch:q,unit:de,under:on}=k;if(s.bindFramebuffer(s.FRAMEBUFFER,o),I.width!==oe||I.height!==q||!g){I.width=oe,I.height=q,s.viewport(0,0,oe,q);for(const ae of[t,c])if(s.bindTexture(s.TEXTURE_2D,ae),s.texImage2D(s.TEXTURE_2D,0,s.RGBA16F,oe,q,0,s.RGBA,s.HALF_FLOAT,null),s.texParameteri(s.TEXTURE_2D,s.TEXTURE_MIN_FILTER,s.LINEAR_MIPMAP_LINEAR),s.framebufferTexture2D(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,ae,0),s.checkFramebufferStatus(s.FRAMEBUFFER)!==s.FRAMEBUFFER_COMPLETE)throw Error("Invalid chart plate")}if(g!==C.ink||C.dirty){for(const[ae,me]of[[re,C.ink],[f,C.mask]])s.bindTexture(s.TEXTURE_2D,ae),s.texImage2D(s.TEXTURE_2D,0,s.RGBA,s.RGBA,s.UNSIGNED_BYTE,me);g=C.ink,C.dirty=!1}function Be(ae,me){s.framebufferTexture2D(s.FRAMEBUFFER,s.COLOR_ATTACHMENT0,s.TEXTURE_2D,me,0),s.useProgram(ae.id),l(ae,"fibre",1,L),s.uniform2f(ae.at("extent"),k.W*de,k.H*de),s.uniform2f(ae.at("pixels"),oe,q),s.uniform1f(ae.at("night"),+k.night)}if(F.length){n.fill(0);for(const{k:ae,I:me}of F){const Le=Number(ae.id.slice(1));if(!(Le>=0&&Le<16)||ae.type>2)continue;const Me=window.IntervalFolioLit.chartDye(ae,k.night);for(let Se=0;Se<3;Se++)n[4*Le+Se]=me*Me[Se];n[4*Le+3]=k.night?1:ae.type===1?.52:.19}Be(ye,c),l(ye,"separation",0,f),s.uniform4fv(ye.at("radiance[0]"),n),s.drawArrays(s.TRIANGLES,0,3)}Be(be,t),l(be,"printInk",0,re),l(be,"illumination",2,ee),l(be,"emitted",3,c),F.length&&s.generateMipmap(s.TEXTURE_2D);const{at:ke}=be;return s.uniform1i(ke("sounding"),F.length?1:0),s.uniform1f(ke("side"),_.side),s.uniform1f(ke("fill"),_.fill),s.uniform4fv(ke("page"),k.vp||[0,0,k.W,k.H]),s.uniform1f(ke("pageUnit"),de),s.uniform1i(ke("inset"),+k.inset),s.drawArrays(s.TRIANGLES,0,3),s.bindFramebuffer(s.FRAMEBUFFER,null),s.useProgram(ge.id),l(ge,"plate",0,t),s.generateMipmap(s.TEXTURE_2D),s.uniform2f(ge.at("extent"),k.W*de,k.H*de),s.drawArrays(s.TRIANGLES,0,3),(on.width!==oe||on.height!==q)&&(on.width=oe,on.height=q),k.uctx.globalCompositeOperation="copy",k.uctx.drawImage(I,0,0),!0}}return(_,I,s,ze)=>{if(!I.ink||!_.sheetInk||ze.gripError)return!1;try{return m||=Re(ze),m(_,I,s)}catch(ye){return b(ze,ye),!1}}},yn})(),!0),{nx:9,ny:3,tile:112,span:2.62,shadow:72,reach:5.6,W:1130,H:284,fibre:[512,256],light:[640,160],r:13,spp:256,lens:[640,1920],tiltY:0,nightRange:6,covered:!0,fieldStop:[512,48],production:!0,files:{fibre:"optics/fibre.bin?v=93f441c467",lens:"optics/lens.bin?v=29c443a18b","field-stop":"optics/field-stop.bin?v=3c8e75eee1","day-light":"optics/day-light.bin?v=4231d258ba","day-shadow":"optics/day-shadow.bin?v=6a15953eee","day-face":"optics/day-face.bin?v=aa3b77de31","day-aux":"optics/day-aux.bin?v=3df21831f1","night-light":"optics/night-light.bin?v=c3dd9c524c","night-shadow":"optics/night-shadow.bin?v=17039a6bf2","night-face":"optics/night-face.bin?v=237c9e7a61","night-aux":"optics/night-aux.bin?v=e10094eb64"}},{vertex:`#version 300 es
    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`,instanced:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target,opening;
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
uniform vec4 target,opening;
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
  return 1.16*texture(fieldStop,vec2(r/1.6,.5+.5*meridian)).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
float reveal(vec3 ray,vec3 p){
  float h=2.6*unit-p.z;
  if(h<=0.)return 1.;
  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;
  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));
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
uniform bool gripChart;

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
    color=vec4(light*pass,1.);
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
    direct+=vis[i]*solidAngle(ray)*max(0.,dot(n,normalize(ray)))*reveal(ray,point);
  }
  vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);
  color=vec4(paper*pass*keyLight()*direct*cone*(1.+.26*(stock.a-.94)),0.);
}`,shade:`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target,opening;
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
uniform vec4 target,opening;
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
  return 1.16*texture(fieldStop,vec2(r/1.6,.5+.5*meridian)).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
float reveal(vec3 ray,vec3 p){
  float h=2.6*unit-p.z;
  if(h<=0.)return 1.;
  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;
  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));
}
void main(){
  vec2 q=local*vec2(1.,stretch)-slope()*data.z/stone.z;
  if(dot(q,q)>6.8)discard;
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
uniform vec4 target,opening;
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
uniform vec4 target,opening;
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
  return 1.16*texture(fieldStop,vec2(r/1.6,.5+.5*meridian)).rgb;
}
float solidAngle(vec3 ray){
  float rr=dot(ray,ray);
  return .637*source.z*source.z*max(0.,dot(axis(),ray))*inversesqrt(rr)/rr;
}
vec3 ambient(){return mix(vec3(.382,.398,.422),vec3(.79,.795,.81),night);}
vec3 keyLight(){return exp2(mix(.18,.10,night))*vec3(1.028,1.,.96)*mix(1.36,2.55,night);}
float reveal(vec3 ray,vec3 p){
  float h=2.6*unit-p.z;
  if(h<=0.)return 1.;
  vec2 q=abs(p.xy+h*ray.xy/ray.z-opening.xy)-opening.zw+12.*unit;
  return 1.-smoothstep(11.5*unit,12.5*unit,length(max(q,0.)));
}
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
    for(int i=0;i<4;i++){
      vec3 ray=pathToLamp(i,point);
      vec3 L=normalize(ray);
      vec3 incomingRay=footprint(point,ray)*solidAngle(ray)*reveal(ray,point);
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
uniform vec4 target,opening;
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
uniform vec4 target,opening;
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
// Linear light emitted by the registered impression, before development.
uniform highp sampler2D emitted;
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
  if(sounding){
    vec2 uv=gl_FragCoord.xy/pixels;
    vec4 here=texelFetch(emitted,ivec2(gl_FragCoord.xy),0);
    // Integrate light from the actual printed neighbours. The short
    // path follows the fibre slope. A longer red return diffuses farther
    // into bare stock. The opaque numbers and rules screen both.
    // A small diagram still scatters into the same grade of paper.
    // Keep the long paths readable at the size of the Jam strip.
    float reach=clamp(pageUnit,1.,1.68);
    float scale=log2(max(1.,reach*pixels.x/extent.x));
    vec2 tip=uv+clamp(vec2(-slope.x,slope.y)*1.25,vec2(-.36),vec2(.36))/extent;
    vec3 nearInk=diffuseInk(tip,vec2(.52,.19)*reach,scale-.82);
    vec3 middle=diffuseInk(tip,vec2(.44,1.88)*reach,scale+.24);
    vec3 farInk=diffuseInk(uv,vec2(3.95,1.72)*reach,scale+1.18);
    vec3 dayTint=vec3(1.24,.82,.38);
    vec3 nearW=mix(vec3(.44,.34,.20)*dayTint,vec3(.34,.29,.24),night);
    vec3 midW=mix(vec3(.24,.155,.072)*dayTint,vec3(.17,.13,.092),night);
    vec3 farW=mix(vec3(.10,.054,.018)*dayTint,vec3(.076,.048,.025),night);
    vec3 scatter=nearInk*nearW+middle*midW+farInk*farW;
    // The warm, long-path component stays in the sheet. Film adds
    // small-angle halation and rolls off highlights after this exposure.
    scatter+=textureLod(emitted,uv,scale+2.85).rgb*mix(vec3(.048,.022,.006),vec3(.026,.014,.007),night);
    // At a tight crop, blend the bare stock back into the desk. Ink
    // remains fully registered even at the tips of the outer diamonds.
    vec2 margin=min(p,extent-p)/pageUnit;
    coverage+=min(.42,max(scatter.r,max(scatter.g,scatter.b))*38.)
              *smoothstep(0.,3.2,min(margin.x,margin.y));
    // The daylight print uses a denser screen for white type. Lateral
    // transmission enters the unprinted stock below that screen.
    // The emitter stays uniform. Fibre density has little effect through
    // the thin binder and a stronger effect on light travelling sideways.
    float fibrePath=clamp(tooth+.30*dot(slope,vec2(.6,.8)),-.7,.7);
    radiance+=here.rgb*here.a*(1.+.16*fibrePath)
             +scatter*(1.-ink.a)*mix(26.,2.95,night)*(1.+.72*fibrePath);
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
}`},function(A,T,e,ie,Te){"use strict";if(A.ink=e,A.dry=null,!e||!T.sheetInk){T.printedIndices=[],T.inkMs=0;return}const le=performance.now(),m=T.night,b=m?"#ebe5d8":"#25221f",Re=m?"#c6b9a5":"#49433a",_=m?"#8aaee6":"#264e94",I=m?"#e8826b":"#b63721",s=m?"screen":"multiply",ze=[T.unit,T.dpr,m].join("/");A.dieStamp!==ze&&(A.dieStamp=ze,A.dies=new WeakMap);function ye(o,re,f){const[t,c,n,g]=o.xf,[X,l,k,C]=o.shape,F=Math.hypot(t*(k-X)+n*(C-l),c*(k-X)+g*(C-l)),L=Math.abs(t*g-c*n)*Math.hypot(k-X,C-l)/F;return Number.isFinite(L)&&L?Math.max(re/T.unit,f/T.dpr)/L:o.width}function be(o){if(A.dies.has(o))return A.dies.get(o);const re=" "+(o.die||"")+" ",f=c=>re.includes(" "+c+" "),t={...o};if(A.dies.set(o,t),o.string&&o.sa&&o.kind==="line"){const c=Math.min(2.8,Math.max(.5,o.width));return t.width=ye(o,.5+.49*c+(f("is-iso")?.38:0),1.42),t.stroke=f("is-iso")?b:m?"#d4caba":"#322d29",t.sa*=f("is-iso")?1:m?T.grip?.84:.76:.95,t}if(o.kind==="line"&&o.sa&&(f("udf-fret")||f("udf-nut"))){const c=f("is-octave"),n=f("is-octave-sub");return t.width=ye(o,c?1.22:n?.6:.92,c?1.8:1.3),t.stroke=Re,t.sa*=c?m?.68:.85:m?T.grip?.54:.46:.74,t.cap="round",t}if(f("udf-nutp")||f("udf-capo"))o.fa&&(t.fill=b),o.sa&&(t.stroke=Re);else if(f("udf-fretnum"))t.fill=m?"#d8cfc0":"#2e2a26",t.sa=0,t.fa=m?.84:.92;else if(f("udf-warp-seam"))t.stroke=_,t.sa*=m?.54:.68,t.cap="round";else if(f("udf-inlay")&&!f("udf-peg"))t.fill=Re,t.fa*=f("is-side")?m?.66:.88:m?.48:.67;else if(f("udf-tab"))f("t-a")||f("t-b")?(m&&f("t-b")&&(t.fill=_),t.fa*=m?.72:.88):(t.fill=m?Re:"#5a544b",t.fa*=m?.68:.78);else if(f("udf-link")){if(f("k-unison")&&o.span)t.stroke=b,t.width=2.05,t.cap="round";else if(f("udf-link-a")&&!f("k-lane")&&!f("k-grip")&&!f("k-unison"))return t.sa=t.fa=0,t;f("udf-link-b")&&o.sa&&(t.cap="round",t.join="round",o.span&&!f("k-unison")&&!f("k-pull")&&(t.width=Math.max(2.1,o.width))),f("k-pull")&&o.sa&&(t.stroke=f("t-whole")?_:I,t.sa*=m?.78:.9,t.cap="round",t.join="round"),(!f("k-unison")||o.span)&&(t.overprint=s)}else if(f("udf-n-shape")&&o.reserve&&!T.grip)t.reserve=!0,t.fa=1,t.first=!1,t.width=o.width*.9,t.sa*=m?.74:.88,m&&(t.stroke==="rgb(144, 185, 252)"?t.stroke=_:t.stroke==="rgb(186, 178, 162)"&&(t.stroke="#c6b9a5"));else if(f("udf-ribbon-bar")&&o.sa&&!f("active"))t.reserve=!0,t.fa=1,t.first=!1;else if(o.kind==="text"){const c=!T.grip&&(f("udf-n-label")||f("udf-n-sub")),n=f("udf-step")||f("udf-anno")||f("udf-hull-t")||f("fb-shift-tag")||f("fb-chunk-tag")||f("fb-calliper-txt");(c||n)&&(t.sa=0,t.relief=c?2.15:f("fb-shift-tag")?4.5:2.6,f("fb-shift-tag")&&(t.fill=f("is-bwarp")?_:f("is-tritone")?I:b),c&&m&&(t.fa*=.84,t.fill==="rgb(144, 185, 252)"?t.fill=_:t.fill==="rgb(186, 178, 162)"&&(t.fill="#cfc3b0")))}else if(f("fb-calliper-pin-a")||f("fb-calliper-pin-b"))t.stroke=f("fb-calliper-pin-a")?I:_,t.overprint=s;else if(f("ring")||f("udf-n-pulse")||f("udf-hull-a")||f("udf-barre")||f("udf-lane")||f("udf-region")||f("fb-triad-tie")||f("fb-inversion")||f("fb-octave-arc")||f("fb-camp-arc")||f("fb-calliper-arc")||f("fb-rs-rect")||f("fb-rs-stack")||f("fb-chunk-cap"))if(t.overprint=s,m&&t.fa&&(f("udf-lane")||f("udf-hull-a")||f("fb-rs-stack")||f("fb-rs-rect"))&&(t.fa*=.2),m&&t.fa&&f("udf-region")&&/ t-(door|tile)/.test(re)&&(t.fa*=.34),m&&t.fa&&f("fb-chunk-cap")&&(t.fa*=.5),f("ring")){const c=f("home-cue")||f("other-cue");t.cap="round",t.join="round",t.width=o.width*(c?.78:.74),c?(m&&f("home-cue")&&(t.stroke=_),t.sa*=m?.74:.86):(t.stroke=m?"#d4caba":"#36312b",t.sa*=m?.76:.84)}else f("udf-region")&&!/ t-(door|tile)/.test(re)&&o.sa?f("t-a")||f("t-b")?(m&&f("t-b")&&(t.stroke=_),t.sa*=m?.72:.86):(t.stroke=m?Re:"#5a544b",t.sa*=m?.56:.78,t.width=Math.min(o.width,1.15)):(f("fb-octave-arc")||f("fb-triad-tie"))&&(t.cap="round");return t}const ge=T.sheetInk.entries.map(be);let xe=T.inkMotion;if(xe?.blot.size){const o=new Map;for(const[re,f]of xe.blot)o.set(re,{...f,r:be(f.r)});xe={...xe,blot:o}}const Fe={sheetInk:{...T.sheetInk,entries:ge},inkMotion:xe,nibPoses:T.nibPoses,nibRects:Te,printedIndices:T.printedIndices};Fe.nibPoses?.size&&(A.dry=o=>ie({...Fe,nibPoses:null,nibRects:null},o,T.dpr)),ie(Fe,e.getContext("2d"),T.dpr),T.printedIndices=Fe.printedIndices,T.inkMs=performance.now()-le},(function(A){"use strict";const T=matchMedia("(forced-colors:active), (prefers-contrast:more)"),e={aperture:[0,0,0,0],source:[0,0,1],aim:[1,0],window:[0,0,0,0],unit:1,key:"off"},ie=new WeakMap;function Te(le){const m=le.study,b=le.studyWindow;if(!m||!b||le.jam||T.matches)return e;const Re=le.host.__udf?.scene;if(!Re?.study||Re.question||le.host.closest('[data-question],[data-study-light="off"]'))return e;const{unit:_,H:I}=le,s=ie.get(le);if(s&&s.beam===m&&s.cut===b&&s.unit===_&&s.H===I)return s.packet;const[ze,ye,be,ge,xe,Fe]=m,[o,re,f,t]=b;if(!(be>0&&ge>0&&f>0&&t>0&&_>0))return e;const c=ze*_,n=(I-ye)*_,g=Math.max(410,3.2*Math.max(be,ge))*_,X=[c,n,be*_,ge*_],l=[xe,-Fe],k=A?[c+.84*g,n-.86*g,g]:[c-.4*g,n-.6*g,g],C=[o*_,(I-re)*_,f*_,t*_],F=[...X,...l,...C,_].map(Math.fround).join(","),L={aperture:X,source:k,aim:l,window:C,unit:_,key:F};return ie.set(le,{beam:m,cut:b,unit:_,H:I,packet:L}),L}return{frame:Te}})(!0));
