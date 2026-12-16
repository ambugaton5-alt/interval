(function(x,m,n,J,Me){"use strict";const le=new WeakMap,z=document.createElement("canvas");z.className="ivl-under pc-porcelain",z.setAttribute("aria-hidden","true");let u,Ee,$;const ne=new Set;function pe(t){!t?.under?.isConnected||z.parentNode!==t.under.parentNode||(t.under.width=z.width,t.under.height=z.height,t.uctx.drawImage(z,0,0),z.remove(),u=null)}function Pe(){for(const t of ne)t.ready&&t.pcTrace&&t.host.isConnected&&(t.valid=null,t.schedule(!1));ne.clear(),ze()}function Fe(t){return le.has(t)||le.set(t,{}),le.get(t)}function ue(){z.remove(),u?.pcShown?.(!1),u=null,s.ready=!1,s.study=null}function ze(){const t=s.board;t?.ready&&t.under?.isConnected&&(t.valid=null,t.schedule(!1))}function Te(t){s.error||s.lost||(ue(),s.error=String(t),m.production?(console.warn("Folio is using standard lighting",t),queueMicrotask(()=>s.refreshSurfaces?.())):console.error("Porcelain",t))}const s=window.porcelain={enabled:!0,ready:!1,spp:0,draws:0,scenes:0,soft:!1,side:-1,fill:.6,mode:"precomputed",sourceSamples:m.spp,active:[],lamps:[],overhead:m.tiltY===0,film:!!x.crown,engraving:x.engraving,record:x.record,legend:x.legend,mask(t,a){Fe(t).mask=a},print(t,a,e,b=!1){const p=Fe(t),l=b&&t.nibRects?.length?t.nibRects:null;return J(p,t,a,e,l),l||(p.dirty=!0),p.strips=p.dirty?null:p.strips?[[0,0,a.width,a.height]]:l,t.inkDirty=!1,t.sheetInk?t.printedIndices.length:0},leave(t){ne.delete(t),u===t&&ue(),s.board===t&&(s.board=u),le.delete(t)},frame(t,a){const e=Fe(t);if(t.host.hasAttribute("data-question")||!x.eligible(t)||!t.clay||!e.mask||!e.ink||!t.sheetInk||t.marks.length>256||t.marks.some(b=>!x.supported(t,b)))return u===t&&ue(),t.under.width>1&&(t.under.width=1),!1;if(s.board=t,s.lost||s.error||!s.enabled)return!1;if(!Ee)return ne.add(t),$||T(),!1;try{if(m.production&&u&&t!==u&&pe(u),t!==u&&(ue(),u=t),!Ee.frame(t,e,a))return ne.add(t),!1;t.under.width>1&&(t.under.width=t.under.height=1),z.previousElementSibling!==t.under&&t.under.after(z);for(const b of["top","left","width","height"])z.style[b]=t.under.style[b];return s.ready=!0,!0}catch(b){return Te(b),!1}}};m.production||addEventListener("keydown",t=>{if(!(!t.altKey||t.repeat||t.ctrlKey||t.metaKey)){if(t.code==="KeyM")s.enabled=!s.enabled,s.refreshSurfaces?.();else if(t.code==="KeyL")s.side*=-1;else if(t.code==="KeyG")s.soft=!s.soft;else if(t.code==="KeyF")s.fill=s.fill?0:.6;else return;t.preventDefault(),ze()}}),z.addEventListener("webglcontextlost",t=>{t.preventDefault(),ue(),Ee=$=null,s.lost=!0,s.refreshSurfaces?.()}),z.addEventListener("webglcontextrestored",()=>{s.lost=!1,s.error=null,s.refreshSurfaces?.()});function T(){const t=$=ce();t.then(a=>{$===t&&(Ee=a,Pe())}).catch(a=>{$===t&&Te(a)})}async function ce(){const t=performance.now(),a=!!s.board?.night,e=z.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,preserveDrawingBuffer:!0});if(!e?.getExtension("EXT_color_buffer_float"))throw Error("Need WebGL2 with float color");const b=e.getExtension("WEBGL_debug_renderer_info");s.gpu=b?e.getParameter(b.UNMASKED_RENDERER_WEBGL):"unreported";const p=e.getExtension("KHR_parallel_shader_compile"),l=new Map,R=new Map;function oe(i){if(R.has(i)||l.has(i))return;const[d,L]=i==="field-stop"?m.fieldStop:i==="lens"?m.lens:i==="fibre"?m.fibre:i.endsWith("light")?m.light:i.endsWith("shadow")?[m.shadow*m.nx,m.shadow*m.ny*4]:[m.tile*m.nx,m.tile*m.ny*4],W=i.endsWith("shadow")?e.RG:e.RGBA,te=m.files?.[i],X=fetch(te||i+".bin").then(V=>{if(!V.ok)throw Error("Missing "+i);return te?new Response(V.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():V.arrayBuffer()}).then(V=>{if(V.byteLength!==d*L*(W===e.RG?2:4))throw Error("Incomplete "+i);if(e.isContextLost())return;const ye=H(i==="fibre");e.texImage2D(e.TEXTURE_2D,0,W===e.RG?e.RG8:e.RGBA8,d,L,0,W,e.UNSIGNED_BYTE,new Uint8Array(V)),R.set(i,ye),Ee&&[!1,!0].some(o=>B(o,s.soft).includes(i)&&B(o,s.soft).every(h=>R.has(h)))&&Pe()});l.set(i,X),X.catch(V=>{e.isContextLost()||Te(V)})}function B(i,d){const L=i?"night-":"day-";return["fibre",L+"light",L+"shadow",L+(d?"soft":"face"),L+"aux","lens",...m.fieldStop?["field-stop"]:[]]}function H(i=!1){const d=e.createTexture();e.bindTexture(e.TEXTURE_2D,d);for(const L of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,L,e.LINEAR);for(const L of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,L,i?e.REPEAT:e.CLAMP_TO_EDGE);return d}B(a,!1).forEach(oe);function K(i,d){const L=e.createProgram();for(const[te,X]of[[e.VERTEX_SHADER,i],[e.FRAGMENT_SHADER,d]]){const V=e.createShader(te);e.shaderSource(V,X),e.compileShader(V),e.attachShader(L,V),e.deleteShader(V)}e.linkProgram(L);const W={};return{id:L,at:te=>te in W?W[te]:W[te]=e.getUniformLocation(L,te)}}const de=K(n.vertex,n.ground),U=K(n.instanced,n.shade),ve=K(n.instanced,x.crown?.warm||n.face),qe=x.crown?K(x.crown.vertex,x.crown.film.replaceAll("negative","plate")):K(n.vertex,n.output),en=K(n.instanced,n.visibility),De=K(n.instanced,x.crown?.spill||n.spill);for(const{id:i}of[de,U,ve,qe,en,De]){for(;p&&!e.isContextLost()&&!e.getProgramParameter(i,p.COMPLETION_STATUS_KHR);)await new Promise(requestAnimationFrame);if(!e.getProgramParameter(i,e.LINK_STATUS))throw Error([e.getProgramInfoLog(i),...e.getAttachedShaders(i).map(d=>e.getShaderInfoLog(d))].join(" "))}s.linkMs=performance.now()-t;const xe=H(),Ne=H(),Oe=H(),Se=H(),be=H(),O=e.createFramebuffer(),G=e.createFramebuffer(),Ve=e.createFramebuffer();e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,1,1,0,e.RGBA,e.UNSIGNED_BYTE,null);let Ce=0,nn=0;const ln=e.createVertexArray(),fe=e.createBuffer(),Z=24,P=new Float32Array(256*Z),Be=new Float32Array(24),pn=new Float32Array(24),me=new Float32Array(144),Ke=new Float32Array(24),He=new Float32Array(36);function un(i,d,L){return x.crown&&!L&&i<10&&d!==0&&d!==3?-i:i}function Ze(i,d,L){me.fill(0);for(let W=0;W<d;W++){const te=W*24,X=1/Math.abs(Be[4*W+2]);for(let V=0;V<i.length*Z;V+=Z){const ye=(P[V]-Be[4*W])*X,o=(P[V+1]-Be[4*W+1])*X,h=ye*ye+o*o;if(!(h<.01||h>24)){for(let r=te;r<te+24;r+=4)if(!(me[r+2]&&me[r]**2+me[r+1]**2<h)){me.copyWithin(r+4,r,te+20),x.crown&&(He.copyWithin(r/4+1,r/4,te/4+5),He[r/4]=i[V/Z].type),me[r]=ye,me[r+1]=o,me[r+2]=un(P[V+2],P[V+15],L)*X,me[r+3]=x.crown?P[V+6]*X:h;break}}}}}e.bindVertexArray(ln),e.bindBuffer(e.ARRAY_BUFFER,fe),e.bufferData(e.ARRAY_BUFFER,P.byteLength,e.DYNAMIC_DRAW);for(let i=0;i<6;i++)e.enableVertexAttribArray(i),e.vertexAttribPointer(i,4,e.FLOAT,!1,Z*4,16*i),e.vertexAttribDivisor(i,1);e.bindVertexArray(null);let Ge,bn,vn,mn,Xe=0;const Qe=new Float32Array(P.length);function Ae(i,d){if(!(i===z.width&&d===z.height&&Ge)&&(z.width=i,z.height=d,e.viewport(0,0,i,d),e.bindTexture(e.TEXTURE_2D,xe),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,i,d,0,e.RGBA,e.HALF_FLOAT,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.bindFramebuffer(e.FRAMEBUFFER,O),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,xe,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Invalid scene buffer")}const cn=new Map;function fn(i,d){e.bindTexture(e.TEXTURE_2D,i);const L=cn.get(i);L&&L[0]===d.width&&L[1]===d.height?e.texSubImage2D(e.TEXTURE_2D,0,0,0,e.RGBA,e.UNSIGNED_BYTE,d):(cn.set(i,[d.width,d.height]),e.texImage2D(e.TEXTURE_2D,0,e.RGBA,e.RGBA,e.UNSIGNED_BYTE,d))}let Le,yn=!1,gn=!1;function hn(i,d){gn&&(Le??=document.createElement("canvas"),Le.width!==i.cw||Le.height!==i.ch?(Le.width=i.cw,Le.height=i.ch):Le.getContext("2d").clearRect(0,0,i.cw,i.ch),d.dry(Le.getContext("2d")),fn(Oe,Le),gn=!1)}function wn(i,d){e.bindTexture(e.TEXTURE_2D,Se),yn||(e.bindFramebuffer(e.READ_FRAMEBUFFER,Ve),e.framebufferTexture2D(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Oe,0),e.copyTexImage2D(e.TEXTURE_2D,0,e.RGBA8,0,0,i.width,i.height,0),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),cn.set(Se,[i.width,i.height]),yn=!0);try{for(const[L,W,te,X]of d)e.pixelStorei(e.UNPACK_SKIP_PIXELS,L),e.pixelStorei(e.UNPACK_SKIP_ROWS,W),e.texSubImage2D(e.TEXTURE_2D,0,L,W,te,X,e.RGBA,e.UNSIGNED_BYTE,i)}finally{e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0)}}let je;function xn(i){e.isContextLost()||(je=null,Ge=null,s.traceError=String(i),console.warn("Folio is using precomputed lighting",i),e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,z.width,z.height),ze())}function dn(i,d,L,W=Me.frame(i)){const te=B(i.night,s.soft);if(te.forEach(oe),!te.every(c=>R.has(c)))return!s.ready||vn!==i||Ge!==d.mask?(ue(),!1):!0;const[X,V,ye,o,h,r,E]=te.map(c=>R.get(c)),M=i.unit,g=i.W*M,f=i.H*M,ee=W.aperture[2]>0;Ae(i.cw,i.ch);const S=[s.soft,s.side,s.fill,i.night,g,f,i.cw,i.ch,W.key].join("/"),D=Ge!==d.mask||S!==mn||vn!==i||Xe!==i.marks.length;D&&(s.scenes++,mn=S,Ge!==d.mask&&(fn(Ne,d.mask),Ge=d.mask,x.crown&&(e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.generateMipmap(e.TEXTURE_2D))));const F=bn!==d.ink||d.dirty||vn!==i,y=d.strips,A=d.dry?Se:Oe;F||gn&&!d.dry?(yn=gn=!!d.dry,je?.deferDry||hn(i,d),fn(A,d.ink),bn=d.ink,d.dirty=!1):y&&wn(d.ink,y),d.strips=i.nibRects=null,vn=i;const C=L.filter(c=>c.I>.01&&i.clay.selected.has(c.k)).slice(0,6),_=[];for(let c=0;c<i.marks.length;c++){const v=i.marks[c],k=x.paint(i,v),N=i.clay.positions.get(v),Re=i.voices.get(v),we=Re?.lift||0,ke=Re?.I||0,ae=N.x-v.x,re=N.y-v.y,w=we||ke||Math.abs(ae)>.001||Math.abs(re)>.001,_e=w||x.production?x.height(i,we,ke):0;w&&_.push({id:v.id,z:we,gain:ke,dx:ae,dy:re,height:_e});const We=C.length?C.findIndex(se=>se.k===v):-1,tn=We<0?0:C[We].I,Ie=k.type,an=x.crown&&k.kind===3?0:k.kind,Y=x.crown&&Ie===0&&an===0?[1,.49,.185]:k.lamp;if(We>=0){const se=4*We;Be[se]=N.x*M,Be[se+1]=N.y*M,Be[se+2]=un(v.M*M,an,i.grip),Be[se+3]=_e,pn.set(Y,se),pn[se+3]=tn,k.secondLamp?Ke.set(k.secondLamp,se):Ke[se+3]=0}const q=c*Z;P[q]=N.x*M,P[q+1]=N.y*M,P[q+2]=v.M*M,P[q+3]=Ie,P[q+4]=v.x*M,P[q+5]=v.y*M,P[q+6]=_e,P[q+7]=ke,P.set(Y,q+8),P[q+11]=tn,P.set(k.rgb,q+12),P[q+15]=an,P.set(k.other,q+16),P[q+19]=k.axis,P.set(k.ink,q+20),P[q+23]=k.mini?-k.width:k.width}if(s.study=W,s.material=x.paint,s.active=_,s.lamps=C.map(c=>c.k.id),s.count=i.marks.length,je){Xe=i.marks.length;try{if(je({s:i,p:d,study:W,key:S,instances:P,mask:Ne,print:Oe,shown:A,strips:y,fieldStop:E,lens:r,reprint:F,scene:xe,fb:O,prepare:Je,ensureDry:hn})!==!1)return!0}catch(c){return xn(c),dn(i,d,L,W)}}let j=g,Q=f,ie=0,he=0;function ge(c,v){const k=c[v+2]*(c[v+11]>0?6.2:3.2);j=Math.min(j,c[v]-k),Q=Math.min(Q,c[v+1]-k),ie=Math.max(ie,c[v]+k),he=Math.max(he,c[v+1]+k)}if(!D){for(let c=0;c<i.marks.length*Z;c+=Z)for(let v=c;v<c+Z;v++)if(P[v]!==Qe[v]){ge(Qe,c),ge(P,c);break}}if(y)for(const[c,v,k,N]of y)j=Math.min(j,(c-1)*g/i.cw),Q=Math.min(Q,(v-1)*f/i.ch),ie=Math.max(ie,(c+k+1)*g/i.cw),he=Math.max(he,(v+N+1)*f/i.ch);const Ue=D||F||ie>j&&he>Q;if(!Ue)return!0;if(!D&&!F&&C.length)for(let c=0;c<i.marks.length*Z;c+=Z)P[c+11]>0&&ge(P,c);Qe.set(P.subarray(0,i.marks.length*Z)),Xe=i.marks.length;function I(c,v){const{id:k,at:N}=c;E&&(c===de||c===ve)&&(v.fieldStop=E),e.useProgram(k),e.uniform2f(N("extent"),g,f),e.uniform1f(N("side"),s.side),e.uniform1f(N("night"),Number(i.night)),e.uniform1f(N("fill"),s.fill),x.crown&&(c===de||c===ve)&&e.uniform1i(N("gripChart"),i.grip?1:0),e.uniform2f(N("pixels"),i.cw,i.ch),e.uniform4fv(N("target"),W.aperture),ee&&(e.uniform3fv(N("source"),W.source),e.uniform2fv(N("aim"),W.aim),e.uniform4fv(N("opening"),W.window),e.uniform1f(N("unit"),M));let Re=0;for(const[we,ke]of Object.entries(v))e.activeTexture(e.TEXTURE0+Re),e.bindTexture(e.TEXTURE_2D,ke),e.uniform1i(N(we),Re++)}function Je(c){if(e.bindBuffer(e.ARRAY_BUFFER,fe),e.bufferSubData(e.ARRAY_BUFFER,0,P,0,i.marks.length*Z),c||(e.enable(e.SCISSOR_TEST),e.scissor(Math.floor(j*i.cw/g),Math.floor((f-he)*i.ch/f),Math.ceil((ie-j)*i.cw/g)+1,Math.ceil((he-Q)*i.ch/f)+1)),ee){if(e.bindFramebuffer(e.FRAMEBUFFER,G),(Ce!==i.cw||nn!==i.ch)&&(Ce=i.cw,nn=i.ch,e.bindTexture(e.TEXTURE_2D,be),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,i.cw,i.ch,0,e.RGBA,e.UNSIGNED_BYTE,null),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,be,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Invalid visibility buffer");e.clearColor(1,1,1,1),e.clear(e.COLOR_BUFFER_BIT),e.bindVertexArray(ln),e.enable(e.BLEND),e.blendFunc(e.ZERO,e.SRC_COLOR),I(en,{}),e.uniform1f(en.at("span"),5.4),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,i.marks.length),e.disable(e.BLEND),e.bindVertexArray(null),s.draws++}e.bindFramebuffer(e.FRAMEBUFFER,O),I(de,{fibre:X,illumination:V,seen:be,printInk:A}),s.overhead&&e.uniform1i(de.at("directOnly"),0),e.drawArrays(e.TRIANGLES,0,3),e.bindVertexArray(ln),e.enable(e.BLEND),e.blendFuncSeparate(e.ZERO,e.SRC_COLOR,e.ZERO,e.ONE),I(U,{shadows:ye}),e.uniform1f(U.at("span"),m.reach),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,i.marks.length),s.overhead&&ee&&(e.blendFuncSeparate(e.ONE,e.ONE,e.ZERO,e.ONE),e.bindVertexArray(null),I(de,{fibre:X,illumination:V,seen:be,printInk:A}),e.uniform1i(de.at("directOnly"),1),e.drawArrays(e.TRIANGLES,0,3),s.draws++,e.bindVertexArray(ln)),C.length&&(Ze(i.marks,C.length,i.grip),e.blendFuncSeparate(e.ONE,e.ONE,e.ZERO,e.ONE),I(De,{lens:r,fibre:X,printInk:A}),e.uniform1f(De.at("span"),9.7),e.uniform1i(De.at("activeOnly"),1),e.uniform1i(De.at("litCount"),C.length),e.uniform4fv(De.at("lamps[0]"),Be),x.crown&&(e.uniform4fv(De.at("secondLamps[0]"),Ke),e.uniform1fv(De.at("blockerTypes[0]"),He)),e.uniform4fv(De.at("blockers[0]"),me),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,i.marks.length),s.draws++),e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE_MINUS_SRC_ALPHA),I(ve,{skin:o,aux:h,glyphs:Ne,illumination:V,...x.crown?{printInk:A}:{}}),e.uniform1f(ve.at("span"),m.span),s.overhead&&e.uniform1f(ve.at("satin"),Number(s.soft)),e.uniform1i(ve.at("litCount"),C.length),C.length&&(e.uniform4fv(ve.at("lamps[0]"),Be),e.uniform4fv(ve.at("energy[0]"),pn),x.crown&&(e.uniform4fv(ve.at("secondLamps[0]"),Ke),e.uniform1fv(ve.at("blockerTypes[0]"),He)),E&&e.uniform4fv(ve.at("blockers[0]"),me)),e.drawArraysInstanced(e.TRIANGLE_STRIP,0,4,i.marks.length),e.disable(e.BLEND),e.bindVertexArray(null),e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),s.draws+=3}if(Je(D||F),I(qe,{plate:xe}),Ue&&e.generateMipmap(e.TEXTURE_2D),Ue&&!D&&!F){const c=s.overhead?Math.log2(Math.max(1,13*i.cw/g))+1.45:Math.log2(i.cw/950)+5,v=2*Math.pow(2,Math.ceil(c));e.enable(e.SCISSOR_TEST),e.scissor(Math.floor(j*i.cw/g)-v,Math.floor((f-he)*i.ch/f)-v,Math.ceil((ie-j)*i.cw/g)+2*v+1,Math.ceil((he-Q)*i.ch/f)+2*v+1)}return e.drawArrays(e.TRIANGLES,0,3),s.draws++,e.disable(e.SCISSOR_TEST),s.mode="precomputed",s.spp=x.trace?0:m.spp,s.motionSpp=0,!0}if(await Promise.all(B(a,!1).map(i=>l.get(i))),!e.isContextLost()){const i=document.createElement("canvas");if(i.width=i.height=32,i.getContext("2d").clearRect(0,0,32,32),x.trace&&!s.board?.nib){Le=document.createElement("canvas"),Le.width=1024,Le.height=96;const X=Le.getContext("2d"),V=X.createLinearGradient(0,48,1024,48);for(let o=0;o<36;o++)V.addColorStop(o/35,"rgba(73,67,58,"+(.9+.09*Math.sin(o))+")");const ye=new Path2D;ye.moveTo(0,48);for(let o=1;o<=240;o++)ye.lineTo(o*4,48+8*Math.sin(.1*o));for(let o=240;o>=0;o--)ye.lineTo(o*4,50+8*Math.sin(.1*o));ye.closePath(),X.save(),X.fillStyle=V,X.globalAlpha=.75,X.fill(ye),X.restore()}const d={x:16,y:16,M:12,type:1},L={k:d,I:.8,lift:0};dn({W:32,H:32,cw:32,ch:32,unit:1,night:a,host:i,marks:[d],voices:new Map([[d,L]]),clay:{positions:new Map([[d,d]]),selected:new Map([[d,{id:7,lamp:[1,.4,.1]}]])}},{mask:i,ink:Le||i},[L],{aperture:[16,16,15,15],aim:[1,0],source:[0,-4,45],window:[16,16,16,16],key:"warm"});const te=e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0);for(e.flush();!e.isContextLost()&&e.clientWaitSync(te,0,0)===e.TIMEOUT_EXPIRED;)await new Promise(requestAnimationFrame);if(e.deleteSync(te),!e.isContextLost()&&e.getError()!==e.NO_ERROR)throw Error("Studio initialization failed");s.draws=s.scenes=s.spp=s.count=0,s.lamps=[],s.active=[],s.study=null}return x.trace&&x.trace({gl:e,canvas:z,program:K,texture:H,parallel:p,control:s,src:x.crown,fail:xn,current:i=>u===i&&s.enabled&&s.ready&&je&&!s.lost}).then(i=>{if(e.isContextLost())return;je=i;const d=s.board;i&&d?.ready&&d.study&&!d.jam&&!d.nib&&!d.inkMotion&&!d.studyMove&&!s.active.length&&(d.geoDirty=!0,d.geoSig=d.inkKey=""),ze()},xn),{frame:dn}}m.production||T()})((function(x,m){"use strict";const ne=new Map([[1,0],[0,1],[2,2],[1.25,3]]),pe=new WeakMap,Pe=new WeakMap,Fe=([a,e,b])=>[a/255,e/255,b/255];function ue(a){if(!a.host?.isConnected||!(a.grip||a.svg?.matches("svg.udf-neck"))||a.host.closest("[hidden],[data-question],.iv-ln-fig-predict"))return!1;if(a.jam)return!!a.host.closest(".iv-jam-neck");const e=a.host.closest(".iv-place-fretboard");if(a.host.__udf?.scene?.question)return!1;if(!e)return!!x.production;const b=Pe.get(a),p=a.host.__udf?.scene;return b&&b.scene===p&&b.marks===a.marks&&b.sheet===a.sheetInk?!0:e.querySelector(".iv-ln-predict,.iv-ig-guess:not(.is-ok,.is-miss)")?!1:(Pe.set(a,{scene:p,marks:a.marks,sheet:a.sheetInk}),!0)}function ze(a,e){return!!a.sheetInk&&ne.has(e.type)&&e.M>0&&!e.el?.__n?.hidden&&a.clay.selected.has(e)&&a.clay.positions?.has(e)}function Te(a,e,b,p){return p("fw-visit")?3:p("k-target")?7:a.splitInk?5:p("p-b")||b==="other"?2:p("is-small")||b==="rest"?1:p("is-mini")||p("k-ghost")||p("is-dim")||p("fb-ghost-under-triad")?2:p("is-open")||p("is-available")||p("k-chromatic")||p("fb-custom-off")||p("fb-live-twin")||p("t-pn")&&!p("k-tonic")||!a.glass&&a.el?6:e.id===9?4:p("p-a")||p("p-ab")?0:e.id===8?e.band?2:1:0}function s(a,e){const b=pe.get(e);if(b&&b.night===a.night)return b;const p=a.clay.selected.get(e),l=G=>!!e.el?.classList.contains(G),R=ne.get(e.type),oe=l("fw-visit")?"visit":l("k-target")?"target":globalThis.IntervalMarks?.roleOf(e.el?.__n)||"tone",B=Te(e,p,oe,l),H=a.grip&&a.night&&R===0&&B===0?4:B,K=l("is-mini")||l("is-small"),de=a.night?[46,43,39]:[250,247,240],U=a.night?[225,219,208]:[37,34,31],ve=R===0&&a.night?[30,26,23]:[255,246,233],qe=Fe(e.fill||de),en=Fe(e.ink||(H===0?ve:U)),De=e.skc||p.edge||e.ink||U,xe=Fe(e.splitInk||De),Ne=e.splitInk?e.splitAxis:0,Oe=Math.min(.35,Math.max(.055,(e.sw||1.5)/e.M));let Se=p.lamp,be;if(m&&(H===0&&R===0||H===3)&&(Se=[1,.997,.985]),H===5){const G=xe.map(Ce=>Math.pow(Ce,2.2)),Ve=Math.max(.025,...G);x.crown?be=[...G.map(Ce=>.14+.86*Ce/Ve),Ne]:Se=Se.map((Ce,nn)=>(Ce+.14+.86*G[nn]/Ve)*.5)}const O={...p,type:R,kind:H,rgb:qe,other:xe,ink:en,axis:Ne,mini:K,width:Oe,lamp:Se,secondLamp:be,role:oe,night:a.night};return pe.set(e,O),O}function T(a,e,b,p){if(a.matches(".udf-n-label,.udf-n-sub")&&a.childElementCount&&a.getStartPositionOfChar)try{const l=[];let R=0;for(const oe of a.childNodes){if(oe.localName!=="tspan"||oe.childElementCount||p(oe)!==b||oe.hasAttribute("rotate")||oe.getAttribute("aria-hidden")==="true")break;const B=getComputedStyle(oe);if(B.fill!==e.fill||B.fillOpacity!==e.fillOpacity||B.stroke!==e.stroke)break;const H=[B.fontStyle,B.fontWeight,B.fontSize,B.fontFamily].join(" ");for(const K of oe.textContent){const de=a.getStartPositionOfChar(R);l.push([K,de.x,de.y,H]),R+=K.length}}if(l.length&&R===a.getNumberOfChars())return l}catch{}}function ce(a,e,b){const p=a.parentNode;if(e.die=a.getAttribute("class")||"",b&&(e.glyphs=b),p.classList.contains("udf-n-ring")&&(e.die+=" ring"),p.classList.contains("udf-ribbon")&&p.classList.contains("is-active")&&(e.die+=" active"),p.classList.contains("udf-link")&&(e.die+=" "+p.getAttribute("class"),p.__inkSpan&&a.matches(".udf-link-a,.udf-link-b"))){const[l,R]=p.__inkSpan,oe=R.x-l.x,B=R.y-l.y,H=Math.hypot(oe,B);if(H>0){const K=p.classList.contains("k-unison")?(a.classList.contains("udf-link-a")?2.225:-2.225)/H:0,de=U=>U.x-B*K+","+(U.y+oe*K);e.shape=["M"+de(l)+"L"+de(R)],e.span=H}}}function t(a,e){const{Afterlight:b,Studio:p}=window.IntervalFolio.afterlight;if(e&&a.jam&&p.cast(null,null,a,a.unit,a.night),e&&a.clayMarks===a.marks&&a.pcNight===a.night||!e&&!a.clayMarks)return;const l=new Set(e?a.marks.map(R=>R.el):[]);for(const R of a.clayMarks||[])R.el&&!l.has(R.el)&&(R.el.classList.remove("fo-lit"),R.el.removeAttribute("data-glaze"));a.clayMarks=e?a.marks:null,a.clayDrawn=e?new Set(a.marks):null,a.pcNight=a.night;for(const R of l)R&&!R.classList.contains("fo-lit")&&R.classList.add("fo-lit");a.host.toggleAttribute("data-room",e),b.legend(a,e)}return{...x,eligible:ue,supported:ze,paint:s,engraving:T,record:ce,legend:t}})((function(){const sn=(function(){"use strict";const m=matchMedia("(prefers-reduced-motion: reduce)");function n(J,Me){return!Me||m.matches||J.host.closest('.udf-reduced,[data-motion="reduce"]')?.6:Math.max(0,.6+Me)}return{production:!0,height:n}})();return sn.trace=async function(m){"use strict";const{gl:n,canvas:J,program:Me,texture:le,parallel:z,control:u,current:Ee,fail:$,src:ne}=m,pe=()=>new Promise(requestAnimationFrame),Pe=await fetch(ne.room);if(!Pe.ok)throw Error("Missing studio radiance");const Fe=await new Response(Pe.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();if(Fe.byteLength!==1024*512*4)throw Error("Incomplete studio radiance");const ue=new AbortController;let ze=performance.now(),Te=u.board;const s=()=>{ze=performance.now()};for(const o of["pointerdown","keydown","hashchange","visibilitychange"])window.addEventListener(o,s,{capture:!0,passive:!0,signal:ue.signal});try{do{if(await new Promise(o=>setTimeout(o,Math.max(100,1500-(performance.now()-ze)))),n.isContextLost()||u.lost)return;(Te!==u.board||!u.ready||!J.isConnected||document.hidden)&&(Te=u.board,s())}while(performance.now()-ze<1500)}finally{ue.abort()}const T=performance.now(),ce=Me(ne.vertex,ne.shader),t=Me(ne.vertex,ne.unpack),a=Me(ne.vertex,ne.expose),e=Me(ne.vertex,ne.film);for(const{id:o}of[ce,t,a,e]){for(;z&&!n.isContextLost()&&!n.getProgramParameter(o,z.COMPLETION_STATUS_KHR);)await pe();if(!n.getProgramParameter(o,n.LINK_STATUS))throw Error([n.getProgramInfoLog(o),...n.getAttachedShaders(o).map(h=>n.getShaderInfoLog(h))].join(" "))}const b=.22,p=Math.hypot(1,b),l=ce.at,R=n.createBuffer(),oe=n.getUniformBlockIndex(ce.id,"Geometry");n.uniformBlockBinding(ce.id,oe,0);const B=new Float32Array(4096),H=new Float32Array(4096);n.bindBuffer(n.UNIFORM_BUFFER,R),n.bufferData(n.UNIFORM_BUFFER,B.byteLength,n.DYNAMIC_DRAW),n.bindBufferBase(n.UNIFORM_BUFFER,0,R);const K=new Float32Array(2048),de=n.createBuffer();n.uniformBlockBinding(ce.id,n.getUniformBlockIndex(ce.id,"Inscriptions"),1),n.bindBuffer(n.UNIFORM_BUFFER,de),n.bufferData(n.UNIFORM_BUFFER,K.byteLength,n.DYNAMIC_DRAW),n.bindBufferBase(n.UNIFORM_BUFFER,1,de);function U(o,h){n.activeTexture(n.TEXTURE0+o),n.bindTexture(n.TEXTURE_2D,h)}const ve=le();for(const o of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(n.TEXTURE_2D,o,n.NEAREST);n.texImage2D(n.TEXTURE_2D,0,n.RGBA8,1024,512,0,n.RGBA,n.UNSIGNED_BYTE,new Uint8Array(Fe)),n.useProgram(ce.id),n.uniform1i(l("marchSteps"),44),n.uniform1i(l("bounces"),4),n.uniform1i(l("branches"),2),n.uniform1i(l("normalAxes"),3),n.uniform1i(l("guideSteps"),10);for(const[o,h]of["previous","glyphs","printInk","probe","controlFrame","fieldStop","foot"].entries())n.uniform1i(l(h),o);n.uniform1i(l("previousShare"),7),n.uniform1i(l("controlShare"),8),n.uniform1i(l("exposurePair"),10);for(const[o,h]of Object.entries({noteStops:2.25,tiltY:b,stockDepth:1,diffuser:1}))n.uniform1f(l(o),h);const qe=1024,en=le(),De=n.createFramebuffer();for(const o of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(n.TEXTURE_2D,o,n.NEAREST);if(n.texStorage2D(n.TEXTURE_2D,1,n.RGBA32F,qe,qe),n.bindFramebuffer(n.FRAMEBUFFER,De),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,en,0),n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE)throw Error("Incomplete Crown tile");n.useProgram(t.id),n.uniform1i(t.at("tile"),9),n.useProgram(a.id),n.uniform1i(a.at("printInk"),2),n.uniform1i(a.at("paperShare"),7),n.uniform1f(a.at("tiltY"),b);const xe=Array.from({length:4},()=>le()),Ne=xe.slice(0,3).map(()=>n.createFramebuffer()),Oe=new Float32Array(24),Se=xe.map(()=>le()),be=[n.COLOR_ATTACHMENT0,n.COLOR_ATTACHMENT1];let O,G,Ve,Ce,nn,ln,fe=0,Z=[],P,Be,pn,me=!1,Ke,He=!1,un=[],Ze=0;const Ge=o=>typeof o.id=="string"&&o.id.startsWith("visit:");function bn(o){let h=2166136261;for(const r of String(o))h=Math.imul(h^r.charCodeAt(0),16777619);return h=Math.imul(h^h>>>16,2146121005),h=Math.imul(h^h>>>15,2221713035),h^=h>>>16,[(h&65535)/65536,(h>>>16)/65536]}function vn(o,h){if(!(o===O&&h===G)){O=o,G=h;for(const[r,E]of xe.entries())if(U(0,E),n.texImage2D(n.TEXTURE_2D,0,n.RGBA16F,o,h,0,n.RGBA,n.HALF_FLOAT,null),U(7,Se[r]),n.texImage2D(n.TEXTURE_2D,0,n.RGB10_A2,o,h,0,n.RGBA,n.UNSIGNED_INT_2_10_10_10_REV,null),r!==3&&(n.bindFramebuffer(n.FRAMEBUFFER,Ne[r]),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT0,n.TEXTURE_2D,E,0),n.framebufferTexture2D(n.FRAMEBUFFER,n.COLOR_ATTACHMENT1,n.TEXTURE_2D,Se[r],0),n.drawBuffers(be),n.checkFramebufferStatus(n.FRAMEBUFFER)!==n.FRAMEBUFFER_COMPLETE))throw Error("Incomplete Crown target");n.uniform2f(l("resolution"),o,h),u.traceSize=[o,h]}}const mn=1216,Xe=1088;let Qe,Ae,cn=!1;u.pairHits=0,u.pairCaptures=0;function fn(o,h,r,E,[M,g,f,ee]=[0,0,O,G],S=0){n.uniform1i(l("pass"),r),n.uniform1i(l("batches"),E),U(0,xe[h]),U(7,Se[h]);const D=Math.min(S?Ae.x+mn:O,M+f),F=Math.min(S?Ae.y+Xe:G,g+ee);for(let y=Math.max(0,g);y<F;y+=qe)for(let A=Math.max(0,M);A<D;A+=qe){const C=Math.min(qe,D-A),_=Math.min(qe,F-y);if(n.bindFramebuffer(n.FRAMEBUFFER,De),n.viewport(0,0,C,_),n.uniform2i(l("tileOrigin"),A,y),n.drawArrays(n.TRIANGLES,0,3),S){n.activeTexture(n.TEXTURE0+10),n.copyTexSubImage2D(n.TEXTURE_2D,0,A-Ae.x,y-Ae.y+(S-1)*Xe,0,0,C,_),u.draws++;continue}n.bindFramebuffer(n.FRAMEBUFFER,Ne[o]),n.viewport(A,y,C,_),n.useProgram(t.id),n.uniform2i(t.at("tileOrigin"),A,y),n.drawArrays(n.TRIANGLES,0,3),n.useProgram(ce.id),u.draws+=2}}function Le(o){const h=[],r=[.5,.5,1,1];if(!o.nibPoses?.size||o.inkMotion)return r;for(const E of o.sheetInk.entries){const M=E.string&&o.nibPoses.get(E.lane);if(!M)continue;const{g,f}=M,[ee,S,D,F]=E.shape,[y,A,C,_,j,Q]=E.xf,ie=f?g.P(g.wire(f),g.lane(E.lane)):{x:ee,y:S},he=3/o.dpr+1.6/o.unit,ge=(Ue,I,Je,c,v)=>{const k=Math.abs(Je-Ue)*.5+(ee===D?v:0),N=Math.abs(c-I)*.5+(S===F?v:0);h.push((y*(Je+Ue)*.5+C*(c+I)*.5+j)/o.W,(A*(Je+Ue)*.5+_*(c+I)*.5+Q)/o.H,(Math.abs(y)*k+Math.abs(C)*N+he)/o.W,(Math.abs(A)*k+Math.abs(_)*N+he)/o.H)};f&&ge(ee,S,ie.x,ie.y,E.width),ge(ie.x,ie.y,D,F,.46*g.ss+3)}return h.length&&h.length<=48&&h.every(Number.isFinite)?h:r}function yn(o,h,r,E,M,g,f,ee,S){const D=E[0];if(cn||me||f!==2||!r.length||r.length*4!==h||!Z.length)return 0;const F=[+ee];for(let _=0;_<r.length;_++){const j=r[_],Q=1024+4*j;if(E[_]!==D||H[Q+1]!==D||H[Q]!==0)return 0;F.push(j,o[4*_],o[4*_+1],o[4*_+2])}const y=ee?Le(S):[],A=F.concat(o.slice(h),M,g,...Oe.subarray(0,4*r.length),y).join(",");if(A!==Ae?.id){if(D<.3)return 0;let _=O,j=G,Q=0,ie=0;for(const[he,ge,Ue,I]of Z)_=Math.min(_,he),j=Math.min(j,ge),Q=Math.max(Q,he+Ue),ie=Math.max(ie,ge+I);if((Q-_>mn||ie-j>Xe)&&!ee)return 0;if(!Qe){if(n.getParameter(n.MAX_TEXTURE_SIZE)<2*Xe)return cn=!0,0;n.activeTexture(n.TEXTURE0+10),Qe=le();for(const he of[n.TEXTURE_MIN_FILTER,n.TEXTURE_MAG_FILTER])n.texParameteri(n.TEXTURE_2D,he,n.NEAREST);if(n.texStorage2D(n.TEXTURE_2D,1,n.RGBA32F,mn,2*Xe),n.getError()!==n.NO_ERROR)return n.deleteTexture(Qe),Qe=null,U(10,ve),cn=!0,0}Ae={id:A,x:_,y:j,level:D,dry:!1},n.uniform1i(l("wetPair"),+ee),n.uniform1i(l("inkBands"),y.length/4),ee&&n.uniform4fv(l("bands[0]"),y),n.uniform3i(l("pairOrigin"),_,j,Xe),n.uniform1f(l("pairLevel"),D)}else{if(Ae.dry)return u.pairHits++,4;Ae.dry=!0}const C=Ae.dry?2:1;n.uniform1i(l("pairMode"),C),Ae.dry&&n.uniform1i(l("litCount"),0);for(const _ of Z)fn(2,(fe-1)%2,-1,2,_,C);return Ae.dry&&n.uniform1i(l("litCount"),r.length),u.pairCaptures++,Ae.dry?4:3}function gn(o){const h=[];for(const[g,f,ee,S]of o){const D=Math.max(0,g),F=Math.max(0,f),y=Math.min(O,g+ee),A=Math.min(G,f+S);D<y&&F<A&&h.push([D,F,y,A])}h.sort((g,f)=>g[1]-f[1]);const r=[...new Set(h.flatMap(([g,,f])=>[g,f]))].sort((g,f)=>g-f),E=[];let M=[];for(let g=1;g<r.length;g++){const f=r[g-1],ee=r[g];let S;const D=[];for(const[F,y,A,C]of h)F>=ee||A<=f||(S&&y<=S[1]+S[3]?S[3]=Math.max(S[3],C-S[1]):D.push(S=[f,y,ee-f,C-y]));M=D.map(F=>{const y=M.find(A=>A[1]===F[1]&&A[3]===F[3]);return y?(y[2]+=F[2],y):(E.push(F),F)})}return E}const hn=12;let wn=!1,je=0;function xn({s:o,scene:h,fb:r,shown:E,print:M,strips:g,prepare:f},ee){n.viewport(0,0,J.width,J.height),je<hn&&(ee=null,u.traceWeight=++je/hn,je<hn&&(f(!0),n.enable(n.BLEND),n.blendColor(0,0,0,u.traceWeight),n.blendFunc(n.CONSTANT_ALPHA,n.ONE_MINUS_CONSTANT_ALPHA))),n.bindFramebuffer(n.FRAMEBUFFER,r),U(0,xe[2]),U(2,E),U(7,Se[2]),n.useProgram(a.id),n.uniform2f(a.at("screen"),J.width,J.height),n.uniform2f(a.at("extent"),o.W*o.unit,o.H*o.unit),n.uniform1f(a.at("night"),Number(o.night));let S=O,D=G,F=0,y=0;const A=ee&&(ee.length||g);if(A){for(const[_,j,Q,ie]of ee)S=Math.min(S,_),D=Math.min(D,j),F=Math.max(F,_+Q),y=Math.max(y,j+ie);if(S=Math.floor((S-2)*J.width/O),D=Math.floor((D-2)*J.height/G),F=Math.ceil((F+2)*J.width/O),y=Math.ceil((y+2)*J.height/G),g)for(const[_,j,Q,ie]of g)S=Math.min(S,_-1),D=Math.min(D,J.height-j-ie-1),F=Math.max(F,_+Q+1),y=Math.max(y,J.height-j+1);n.enable(n.SCISSOR_TEST),n.scissor(S,D,F-S,y-D)}n.drawArrays(n.TRIANGLES,0,3),je<hn&&n.disable(n.BLEND),n.disable(n.SCISSOR_TEST),n.bindFramebuffer(n.FRAMEBUFFER,null),U(0,h),n.generateMipmap(n.TEXTURE_2D);const C=fe===64&&J.width===O&&J.height===G&&!Z.length&&!u.active.length&&!me&&!o.inkMotion&&E===M;if(C&&wn){n.bindFramebuffer(n.READ_FRAMEBUFFER,Ne[0]),n.blitFramebuffer(0,0,O,G,0,0,O,G,n.COLOR_BUFFER_BIT,n.NEAREST),n.bindFramebuffer(n.READ_FRAMEBUFFER,null),U(0,xe[2]),u.draws+=2;return}if(n.useProgram(e.id),n.uniform2f(e.at("extent"),o.W*o.unit,o.H*o.unit),A){const _=Math.log2(Math.max(1,13*J.width/(o.W*o.unit))),j=2**(1+Math.ceil(_+1.45));n.enable(n.SCISSOR_TEST),n.scissor(S-j,D-j,F-S+2*j,y-D+2*j)}n.drawArrays(n.TRIANGLES,0,3),n.disable(n.SCISSOR_TEST),C&&(n.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne[0]),n.drawBuffers([be[0]]),n.blitFramebuffer(0,0,O,G,0,0,O,G,n.COLOR_BUFFER_BIT,n.NEAREST),n.drawBuffers(be),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,null),wn=!0),U(0,xe[2]),u.draws+=2}function dn(o){if(o.length){n.bindFramebuffer(n.READ_FRAMEBUFFER,Ne[(fe-1)%2]),n.bindFramebuffer(n.DRAW_FRAMEBUFFER,Ne[2]);for(const h of be){n.readBuffer(h),n.drawBuffers(h===be[0]?[h]:[n.NONE,h]);for(const[r,E,M,g]of o)n.blitFramebuffer(r,E,r+M,E+g,r,E,r+M,E+g,n.COLOR_BUFFER_BIT,n.NEAREST)}n.readBuffer(be[0]),n.drawBuffers(be)}}let i=!1;function d(){if(i=!1,n.getError()!==n.NO_ERROR)throw Error("Invalid Crown frame")}function L(o){fe>=64||Ve||o.s.studyMove||He&&(o.s.inkMotion||o.s.sheetInk?.signature!==Ke)||(Ve=requestAnimationFrame(()=>{if(Ve=0,!(!Ee(o.s)||!o.s.ready||!o.s.under.isConnected||o.s.studyMove||n.isContextLost())){if(Ce&&n.clientWaitSync(Ce,0,0)===n.TIMEOUT_EXPIRED){L(o);return}try{i&&d(),ye(o,!0)}catch(h){$(h)}}}))}function W(o){Ce&&n.deleteSync(Ce),Ce=fe<64?n.fenceSync(n.SYNC_GPU_COMMANDS_COMPLETE,0):null,L(o)}let te,X;function V(o,h){if(o!==te){te=o,X=new Map;for(const[r,E]of o.entries()){const M=E.el?.dataset,g=+M?.s,f=+M?.f;!Number.isInteger(g)||!Number.isInteger(f)||E.el.classList.contains("m-was")||(X.has(g)||X.set(g,[]),X.get(g).push({index:r,f,k:E}))}for(const r of X.values())r.sort((E,M)=>E.f-M.f)}return X.get(h)}function ye(o,h=!1){const{s:r,p:E,study:M,key:g,instances:f,mask:ee,print:S,fieldStop:D,reprint:F}=o,y=r.unit,A=r.W*y,C=r.H*y,_=1.85*Math.max(A,C),j=r===P&&u.mode==="path-traced",Q=g!==nn||E.mask!==ln||r!==P;if(!h&&(cancelAnimationFrame(Ve),Ve=0,fe&&!Q&&!F&&!He&&!Z.length&&!u.active.length)){o.strips&&xn(o,[]),L(o);return}n.useProgram(ce.id),n.bindVertexArray(null),n.disable(n.BLEND),n.disable(n.SCISSOR_TEST);const ie=r.marks.map((c,v)=>v).sort((c,v)=>f[24*c+4]-f[24*v+4]);function he(c,v,k,N,Re,we,ke){const ae=f[k+2],re=r.marks[ie[v]],w=C*.5+(Re-C*.5)*p,_e=we+(!r.grip&&ae<10&&f[k+15]!==0&&f[k+15]!==3?.096:.41)*ae;c.set([N+_e*(.036+(A*.5-N)/_),w+_e*(b+(C*.5-w)/_),ae,re.type],4*v),c.set([we,ke,f[k+4],f[k+5]],1024+4*v)}let ge=Q;if(Q){const c=r.marks.some(Ge),v=ie.filter(ae=>!Ge(r.marks[ae])).map(ae=>{const re=24*ae,w=r.marks[ae];return[w.id,w.lab?.textContent,w.sub?.textContent,...f.subarray(re+2,re+6),...f.subarray(re+12,re+24)]}).join("|");ge=!(c||me)||v!==pn||g!==nn||r!==P,pn=v,me=c,P=r,nn=g,ln=E.mask;const k=r.cw*r.ch,N=Math.max(1.5,window.devicePixelRatio||1),Re=r.jam&&!r.grip?Math.max(N/r.dpr,Math.sqrt(2e6/k)):1,we=Math.min(1,Re,Math.sqrt(6e6/k));vn(Math.max(1,Math.round(r.cw*we)),Math.max(1,Math.round(r.ch*we))),n.uniform2f(l("extent"),A,C),n.uniform1i(l("count"),ie.length),n.uniform1f(l("night"),Number(r.night)),n.uniform1i(l("gripChart"),r.grip?1:0),n.uniform1f(l("keySide"),u.side),n.uniform1f(l("softGlaze"),Number(u.soft)),n.uniform1f(l("fillStops"),u.fill),n.uniform1f(l("unit"),y),n.uniform4fv(l("target"),M.aperture),n.uniform4fv(l("opening"),M.window),n.uniform2fv(l("aim"),M.aim),n.uniform3fv(l("source"),M.source);let ke=0;for(const[ae,re]of ie.entries()){const w=re*24;he(B,ae,w,f[w+4],f[w+5],.6,0),Ge(r.marks[re])&&(B[4*ae+1]=-1e6),B.set(f.subarray(w+12,w+16),2048+4*ae),B.set(f.subarray(w+16,w+20),3072+4*ae),K.set(f.subarray(w+20,w+24),4*ae),K.set(bn(r.marks[re].id),1024+4*ae),ke=Math.max(ke,f[w+2])}Be=1.25*ke+4,n.bindBuffer(n.UNIFORM_BUFFER,de),n.bufferSubData(n.UNIFORM_BUFFER,0,K),n.uniform1f(l("zMax"),.6*ke+4)}if(!h&&(Q||F||He)){const c=r.sheetInk?.signature;ge&&(Ke=r.inkMotion?null:c),He=!!(r.inkMotion||u.active.length||me),He||(c!==Ke&&(ge=!0),Ke=c)}if((Q||ge||!h&&F)&&(Ae=null,wn=!1,Ze=0),ge&&(fe=0,Z=[]),n.viewport(0,0,O,G),U(1,ee),U(2,S),(h||!fe)&&o.ensureDry(r,E),U(3,ve),U(4,xe[3]),U(5,D),U(6,o.lens),U(8,Se[3]),U(10,Qe||ve),U(9,en),n.bindBuffer(n.UNIFORM_BUFFER,R),h||!fe){n.uniform1f(l("reach"),Be),n.bufferSubData(n.UNIFORM_BUFFER,0,B),n.uniform1i(l("litCount"),0);const c=!fe&&!je&&(u.active.length||Ze),v=c||h&&u.active.length?Math.max(1,Math.floor(196608/G)):O,k=Math.min(O-Ze,v);if(fn(fe%2,1-fe%2,fe,1,[Ze,0,k,G]),Ze+=k,Ze<O)return n.bindFramebuffer(n.FRAMEBUFFER,null),n.viewport(0,0,J.width,J.height),W(o),!c;Ze=0,fe++,fe===2&&(U(4,xe[3]),n.copyTexSubImage2D(n.TEXTURE_2D,0,0,0,0,0,O,G),n.readBuffer(be[1]),U(8,Se[3]),n.copyTexSubImage2D(n.TEXTURE_2D,0,0,0,0,0,O,G),n.readBuffer(be[0])),dn([[0,0,O,G]])}const Ue=Z;Z=[];const I=[];function Je(c,v,k,N){I.push(c,v,k,N);const Re=6*k*O/A,we=6*k*G/C;Z.push([Math.floor(c*O/A-Re),Math.floor((C-v)*G/C-we),Math.ceil(Re*2)+1,Math.ceil(we*2)+1])}if(u.motionSpp=0,u.active.length||me){H.set(B);const c=[],v=[],k=[],N=[];let Re=0,we=!1,ke=.6;for(const[ae,re]of ie.entries()){const w=re*24,_e=f[w],We=f[w+1],tn=f[w+2];if(f[w+11]>0){const Ye=4*c.length,rn=u.material(r,r.marks[re]).secondLamp;rn?Oe.set(rn,Ye):Oe[Ye+3]=0,c.push(ae),v.push(f[w+8],f[w+9],f[w+10]),k.push(f[w+11]),N.push(...bn(r.marks[re].id))}const Ie=r.marks[re];if(!f[w+7]&&Math.abs(f[w+6]-.6)<1e-4&&!Ge(Ie)){if(_e===f[w+4]&&We===f[w+5])continue;const Ye=r.clay.positions.get(Ie);if(Ye.x===Math.fround(Ie.x)&&Ye.y===Math.fround(Ie.y))continue}he(H,ae,w,_e,We,f[w+6],f[w+7]),ke=Math.min(ke,f[w+6]);const an=r.clay.positions.get(Ie);(an.x!==Math.fround(Ie.x)||an.y!==Math.fround(Ie.y))&&(we=!0);const Y=_e-f[w+4],q=We-f[w+5];Re=Math.max(Re,Math.abs(Y));const se=tn+Math.hypot(Y,q)/4.9,on=Math.max(f[w+7],Math.abs(f[w+6]-.6),Math.hypot(Y,q));Je(_e,We,se,on)}if(n.bufferSubData(n.UNIFORM_BUFFER,0,H),n.uniform1f(l("reach"),Be+2*Re),n.uniform1f(l("lowest"),ke),n.uniform1i(l("litCount"),c.length),c.length&&(n.uniform1iv(l("emitters[0]"),c),n.uniform1fv(l("bulb[0]"),k),n.uniform3fv(l("spectra[0]"),v),n.uniform4fv(l("secondLamps[0]"),Oe),n.uniform2fv(l("lampPhase[0]"),N)),I.length){let w=function(Y){const q=Math.max(0,Math.min(Y,1));return q*q*(3-2*q)};const ae=I.length;if(!r.grip&&o.shown!==S&&r.nibPoses?.size)for(const[Y,q]of r.nibPoses){const se=V(r.marks,Y),on=se?.find($e=>$e.k.id===q.a.drive?.id)?.k,Ye=se?.find($e=>$e.f>q.f);if(!on||!Ye)continue;const rn=24*Ye.index,kn=f[rn],zn=f[rn+1],Tn=f[rn+2];if(Math.hypot(kn-on.x*y,zn-on.y*y)>12*on.M*y)continue;let Rn=!1;for(let $e=0;$e<ae;$e+=4)Math.hypot(kn-I[$e],zn-I[$e+1])+1.2*Tn<4.9*I[$e+2]&&(Rn=!0);!Rn&&I.length<4*256&&Je(kn,zn,.25*Tn,0)}n.uniform1i(l("moving"),Z.length),Z=gn(Z),!ge&&!h&&(I.length!==un.length||I.some((Y,q)=>q%4!==3&&Y!==un[q]))&&dn(Ue);const re=[];for(let Y=0;Y<ae;Y+=4){let q=0;for(let se=0;se<ae;se+=4){if(Y===se)continue;const on=Math.hypot(I[Y]-I[se],I[Y+1]-I[se+1]),Ye=.5*(I[Y+2]+I[se+2]),rn=w((16-on/Ye)/4);q+=Math.max(r.jam&&r.nib?.5:0,rn)*w(I[se+3]/.055)}re.push(w(1-q)*w((I[Y+3]-.055)/.1))}for(let Y=0;Y<re.length;Y++)I[4*Y+3]=re[Y];n.uniform4fv(l("regions[0]"),I);const _e=12*r.mMed*y,We=(Math.ceil(_e*O/A)+1)*(Math.ceil(_e*G/C)+1),tn=re.some(Y=>Y>0)?Math.max(2,Math.min(12,Math.floor(18e5/We))):2;U(2,o.shown);const Ie=we?0:yn(I,ae,c,k,v,N,tn,o.shown!==S,r);n.uniform1i(l("pairMode"),Ie);const an=fe>=2?-1:r.jam&&r.nib&&!Ie?-3:-2;for(const Y of Z)fn(2,(fe-1)%2,an,tn,Y);Ie&&n.uniform1i(l("pairMode"),0),u.motionSpp=4*tn}}!I.length&&!ge&&!h&&dn(Ue),un=I,xn(o,Q||ge||h||F?null:Ue.concat(Z)),Q&&(j?r.studyMove||r.jam&&r.nib?i=!0:i||d():d()),u.mode="path-traced",u.spp=4*fe,W(o)}return u.traceLinkMs=performance.now()-T,ye.deferDry=!0,ye},sn.crown={shader:`#version 300 es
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
uniform highp sampler2D exposurePair;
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
  if(edge<-.12&&p.z>.25){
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
  // Test inexpensive bounding boxes before marching the curved edges.
  float z0=-ro.z*inv.z, z1=(zMax-ro.z)*inv.z;
  float x0=ro.x+rd.x*clamp(min(z0,z1),0.,farT);
  float x1=ro.x+rd.x*clamp(max(z0,z1),0.,farT);
  for(int i=0;i<count;i++){
    if(pieces[i].x>max(x0,x1)+reach) break;
    if(pieces[min(i+7,count-1)].x<min(x0,x1)-reach){i+=7;continue;}
    vec4 k=pieces[i],st=state[i];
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
float noteGain(float intensity,float power){
  return exp2(power)*gain(intensity);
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
  if(night>.5)return vec3(extent*vec2(.5+.26*keySide,.16),(gripChart?365.:150.)*dp);
  return vec3(extent*.5,0.)+vec3(.69225*keySide,-.85486,1.)*(1e5*dp);
}
mat3 basis(){
  vec3 axis=windowCentre()-vec3(extent*.5,0.);
  vec3 normal=normalize(axis);
  vec3 right=normalize(cross(vec3(0.,1.,0.),normal));
  return mat3(right,cross(normal,right),normal);
}
vec2 lampSize(){
  if(night>.5)return vec2(70.*dp);
  return vec2(.287,.178)*length(windowCentre()-vec3(extent*.5,0.));
}
vec3 windowRadiance(vec2 uv){
  if(night>.5)return length(uv)<=1.?19.*vec3(1.,.794,.547):vec3(0.);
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
  float watts=noteGain(bulb[j],noteStops)*mix(8.2,44.,night)*exp(-.40*(density-1.));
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
  float width=sqrt(rough*rough+.046*spread*spread+.018*arc*arc);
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
    vec3 glass=mix(tint,tint*tint,.32);
    float beam=focusWeight*noteGain(bulb[j],noteStops)*mix(6.3,22.,night);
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
  mark.a*=1.-.063*dry;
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
  vec2 r=texel*(.062+.135*scatterLength);
  vec2 a=vec2(.91,.41)*r,c=vec2(-.41,.91)*r;
  float longWalk=.25*(textureLod(glyphs,uv+a,lod+1.4).b+textureLod(glyphs,uv-a,lod+1.4).b+
      textureLod(glyphs,uv+c,lod+1.4).b+textureLod(glyphs,uv-c,lod+1.4).b);
  vec3 lamp=vec3(1.,.956,.876);
  vec3 filterRGB=dark?vec3(.22,.061,.014):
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
  float shortReturn=reverse?-.28:.52;
  float longReturn=reverse?-.17:.97;
  vec3 body=ballistic*(.46*disk+shortReturn*shortWalk)+
            diffuse*(.68*fill+longReturn*longWalk);
  body=max(body,vec3(0.));
  // The broader source fills the curved cap. Preserve the dark cut all
  // the way to its wall. Give the transmitting channels more light than
  // the weak ones so the two dyes remain distinct through the shoulder.
  if(reverse){
    vec3 open=filterRGB/max(.01,max(filterRGB.r,max(filterRGB.g,filterRGB.b)));
    float fillGain=1.23+.26*smoothstep(.10,.73,radial);
    // Violet and red transmit less green and need more incident light.
    float lampGain=mix(1.85,1.,smoothstep(.12,.78,open.g));
    body*=fillGain*lampGain*(vec3(.50)+(.94+.40*smoothstep(.18,.81,radial))*open);
    // The ivory grip has an opaque centre behind the number. Leave
    // the translucent shoulder free to carry the attack.
    if(gripChart)body*=mix(.07,.65,smoothstep(.40,.93,radial));
  }else{
    // Close to the clear inlay its dense seat absorbs stray light. Both
    // distances are measured from the actual engraving, including accents.
    float clear=(1.-smoothstep(.018,.26,shortWalk))*(1.-.72*smoothstep(.05,.30,longWalk));
    float radius=length(xy);
    if(decorated){
      float scatter=smoothstep(.10,.73,radial);
      float seat=1.-smoothstep(.012,.33,shortWalk);
      float bed=1.-.58*smoothstep(.025,.235,longWalk);
      body*=mix(.23,1.02+.57*scatter,seat)*bed;
      float areaLight=clear*(.14+.86*smoothstep(.25,.70,radius));
      float green=filterRGB.g/.235;
      body*=1.+areaLight*(1.76+1.70*(1.-green))-.38*smoothstep(.025,.20,longWalk);
    }else{
      // Shorter paths from the wide diffuser reach the primary glazes.
      vec3 scatter=exp(-tau*(.56+.56*path));
      float lateral=clear*smoothstep(.36,.79,radius);
      body*=1.-.21*smoothstep(.055,.25,longWalk);
      body+=lateral*scatter*(dark?.58:k.w==0.?.65:k.w==2.?.33:.49);
    }
    // The opal inlay sits in a denser plug of fired clay. Keep its floor
    // dark even inside a counter. Its foot follows the engraving beyond
    // the centre, including the tiny strokes of a flat or sharp. Let the
    // longer paths escape through the shoulder as the clay thins. Keep
    // the light linear in lamp power so a held chord can reuse its plate.
    float bed=1.-smoothstep(.35,.64,radius);
    float seat=smoothstep(.025,.25,shortWalk);
    // The opaque bed under a clear letter absorbs stray light in the
    // counter. Ease back to the original transmission before the shoulder
    // so that the edge still identifies the sounding note.
    float floorLight=mix(.092,.036,seat)*mix(.24,1.,smoothstep(.38,.53,radius));
    float shoulder=smoothstep(.45,.89,radius);
    float crown=1.07+shoulder*(.29+.22*(1.-view));
    body*=mix(crown,floorLight,max(bed,.84*seat));
    // On the smaller chart dies the digits extend almost to the shoulder.
    // Continue the opaque seat out to the stems of the outermost strokes.
    if(gripChart)body*=mix(.17,.78,smoothstep(.50,.94,radius))*(1.-.62*seat);
  }
  // Return from the walls of the cut and from the rounded shoulder.
  // Both lose energy at grazing angles. There is no perimeter emitter.
  float escape=(.36+.64*view)*smoothstep(-.015,.225,inset);
  body*=escape*(1.-.60*wall)*max(.45,1.+.34*fired+.10*grain);
  float inlay=exp(-.21*(depth-.31))*(1.+.075*fired+.048*grain);
  // The clear insert reaches white well before the glaze. Diffuse the
  // excess within the plug to reduce flare in the tiny letter openings.
  float clearPath=reverse?0.:(1.16+.54*disk+.22*shortWalk)*inlay*(1.-.24*wall);
  // The brighter red glaze reflects more room light at rest. Let more
  // of the diffuser through its shoulder and clear inlay while keeping
  // the clay inside the letter relatively opaque, including during fade.
  if(!gripChart&&!decorated&&k.w==2.){
    float shoulder=smoothstep(.42,.57,length(xy));
    body*=mix(.36,1.08+.055*night,shoulder);
    clearPath*=1.+.38*(1.-night);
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
          
          float power=diffuser*noteGain(st.y,noteStops);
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
  if(pairMode>=3 && all(greaterThanEqual(pos,ivec2(0))) &&
      pos.x<textureSize(exposurePair,0).x && pos.y<pairOrigin.z){
    vec4 held=texelFetch(exposurePair,pos,0);
    if(held.a>=0.){
      readPair(held,sum,sheetSum,missing,paperWeight);
      if(pairMode==4){
        vec3 dry,drySheet;
        int unused;float count;
        readPair(texelFetch(exposurePair,pos+ivec2(0,pairOrigin.z),0),dry,drySheet,unused,count);
        float k=gain(bulb[0])/gain(pairLevel);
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
`,warm:`#version 300 es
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
  vec2 r=texel*(.062+.135*scatterLength);
  vec2 a=vec2(.91,.41)*r,c=vec2(-.41,.91)*r;
  float longWalk=.25*(textureLod(glyphs,uv+a,lod+1.4).b+textureLod(glyphs,uv-a,lod+1.4).b+
      textureLod(glyphs,uv+c,lod+1.4).b+textureLod(glyphs,uv-c,lod+1.4).b);
  vec3 lamp=vec3(1.,.956,.876);
  vec3 filterRGB=dark?vec3(.22,.061,.014):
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
  float shortReturn=reverse?-.28:.52;
  float longReturn=reverse?-.17:.97;
  vec3 body=ballistic*(.46*disk+shortReturn*shortWalk)+
            diffuse*(.68*fill+longReturn*longWalk);
  body=max(body,vec3(0.));
  // The broader source fills the curved cap. Preserve the dark cut all
  // the way to its wall. Give the transmitting channels more light than
  // the weak ones so the two dyes remain distinct through the shoulder.
  if(reverse){
    vec3 open=filterRGB/max(.01,max(filterRGB.r,max(filterRGB.g,filterRGB.b)));
    float fillGain=1.23+.26*smoothstep(.10,.73,radial);
    // Violet and red transmit less green and need more incident light.
    float lampGain=mix(1.85,1.,smoothstep(.12,.78,open.g));
    body*=fillGain*lampGain*(vec3(.50)+(.94+.40*smoothstep(.18,.81,radial))*open);
    // The ivory grip has an opaque centre behind the number. Leave
    // the translucent shoulder free to carry the attack.
    if(gripChart)body*=mix(.07,.65,smoothstep(.40,.93,radial));
  }else{
    // Close to the clear inlay its dense seat absorbs stray light. Both
    // distances are measured from the actual engraving, including accents.
    float clear=(1.-smoothstep(.018,.26,shortWalk))*(1.-.72*smoothstep(.05,.30,longWalk));
    float radius=length(xy);
    if(decorated){
      float scatter=smoothstep(.10,.73,radial);
      float seat=1.-smoothstep(.012,.33,shortWalk);
      float bed=1.-.58*smoothstep(.025,.235,longWalk);
      body*=mix(.23,1.02+.57*scatter,seat)*bed;
      float areaLight=clear*(.14+.86*smoothstep(.25,.70,radius));
      float green=filterRGB.g/.235;
      body*=1.+areaLight*(1.76+1.70*(1.-green))-.38*smoothstep(.025,.20,longWalk);
    }else{
      // Shorter paths from the wide diffuser reach the primary glazes.
      vec3 scatter=exp(-tau*(.56+.56*path));
      float lateral=clear*smoothstep(.36,.79,radius);
      body*=1.-.21*smoothstep(.055,.25,longWalk);
      body+=lateral*scatter*(dark?.58:k.w==0.?.65:k.w==2.?.33:.49);
    }
    // The opal inlay sits in a denser plug of fired clay. Keep its floor
    // dark even inside a counter. Its foot follows the engraving beyond
    // the centre, including the tiny strokes of a flat or sharp. Let the
    // longer paths escape through the shoulder as the clay thins. Keep
    // the light linear in lamp power so a held chord can reuse its plate.
    float bed=1.-smoothstep(.35,.64,radius);
    float seat=smoothstep(.025,.25,shortWalk);
    // The opaque bed under a clear letter absorbs stray light in the
    // counter. Ease back to the original transmission before the shoulder
    // so that the edge still identifies the sounding note.
    float floorLight=mix(.092,.036,seat)*mix(.24,1.,smoothstep(.38,.53,radius));
    float shoulder=smoothstep(.45,.89,radius);
    float crown=1.07+shoulder*(.29+.22*(1.-view));
    body*=mix(crown,floorLight,max(bed,.84*seat));
    // On the smaller chart dies the digits extend almost to the shoulder.
    // Continue the opaque seat out to the stems of the outermost strokes.
    if(gripChart)body*=mix(.17,.78,smoothstep(.50,.94,radius))*(1.-.62*seat);
  }
  // Return from the walls of the cut and from the rounded shoulder.
  // Both lose energy at grazing angles. There is no perimeter emitter.
  float escape=(.36+.64*view)*smoothstep(-.015,.225,inset);
  body*=escape*(1.-.60*wall)*max(.45,1.+.34*fired+.10*grain);
  float inlay=exp(-.21*(depth-.31))*(1.+.075*fired+.048*grain);
  // The clear insert reaches white well before the glaze. Diffuse the
  // excess within the plug to reduce flare in the tiny letter openings.
  float clearPath=reverse?0.:(1.16+.54*disk+.22*shortWalk)*inlay*(1.-.24*wall);
  // The brighter red glaze reflects more room light at rest. Let more
  // of the diffuser through its shoulder and clear inlay while keeping
  // the clay inside the letter relatively opaque, including during fade.
  if(!gripChart&&!decorated&&k.w==2.){
    float shoulder=smoothstep(.42,.57,length(xy));
    body*=mix(.36,1.08+.055*night,shoulder);
    clearPath*=1.+.38*(1.-night);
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
    pool=sqrt(.36*pool*pool+.205*vec3(.041,.036,.031));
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
  
  if(kind==0&&stone.w==1.){
    float body=max(0.,base.r-base.g);
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));
    base=max(vec3(0.),base+body*(surface-vec3(.37,.017,.015))/.353);
    // Match the continuous fill behind Crown's clear inserts.
    inscription=vec3(.98,.935,.85)+vec3(.12,.112,.098)/max(incoming,vec3(.23));
  }else if(kind==0&&(stone.w==2.||stone.w==3.)){
    // Recover the diffuse dye from the baked red square or blue hexagon.
    vec3 oldDye=stone.w==2.?vec3(.37,.017,.015):vec3(.014,.061,.284);
    float diffuse=stone.w==2.?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;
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
  if(kind==0&&stone.w==1.)base*=1.-.16*night*(1.-smoothstep(.32,.68,length(xy)));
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
  base+=sum*band*gain(energy[i].a)*(1.-smoothstep(3.5,4.68,r));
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
    vec3 exitLight=flux*exp2(2.25)*intensity;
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
  vec3 focus=chip?vec3(0.):mix(pigment,pigment*pigment,.32)*caustic*(1.+.22*seat);
  // Project to the closest contour. A thin wall directs more light
  // outwards and the grazed paper picks up more of its fibre relief.
  float facing=wallTransmission(xy*(1.-g/length(xy)));
  float power=gain(bulb.a)*vis*(1.-smoothstep(2.22,3.5,g));
  vec3 wall=milk*facing*(belt*.166+.052/(1.+g*(3.2+6.6*g)))*(chip?.38:1.);
  if(!chip)wall*=apertureScale(data.z);
  // Match the night exposure of the traced foot and the softer wall.
  float grazing=1.-smoothstep(.08,.34,height*inversesqrt(q));
  vec3 exposure=focus*mix(3.14,1.58,night)+wall*mix(2.31+.53*grazing,.716+.45*grazing,night);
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
  h=mix(h,vec3(Y),.20*Y*Y/(1.85+Y*Y));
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
  color=vec4(display,1.);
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
  mark.a*=1.-.063*dry;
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
    void main(){vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(v*2.-1.,0.,1.);}`,room:"optics/crown.bin?v=79df10b032"},sn})(),!0),{nx:9,ny:3,tile:112,span:2.62,shadow:72,reach:5.6,W:1130,H:284,fibre:[512,256],light:[640,160],r:13,spp:256,lens:[640,1920],tiltY:0,nightRange:6,covered:!0,fieldStop:[512,48],production:!0,files:{fibre:"optics/fibre.bin?v=93f441c467",lens:"optics/lens.bin?v=29c443a18b","field-stop":"optics/field-stop.bin?v=3c8e75eee1","day-light":"optics/day-light.bin?v=4231d258ba","day-shadow":"optics/day-shadow.bin?v=6a15953eee","day-face":"optics/day-face.bin?v=aa3b77de31","day-aux":"optics/day-aux.bin?v=3df21831f1","night-light":"optics/night-light.bin?v=c3dd9c524c","night-shadow":"optics/night-shadow.bin?v=17039a6bf2","night-face":"optics/night-face.bin?v=237c9e7a61","night-aux":"optics/night-aux.bin?v=e10094eb64"}},{vertex:`#version 300 es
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
      pool=sqrt(.36*pool*pool+.205*vec3(.041,.036,.031));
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
    pool=sqrt(.36*pool*pool+.205*vec3(.041,.036,.031));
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
  
  if(kind==0&&stone.w==1.){
    float body=max(0.,base.r-base.g);
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.314),vec3(.192,.074,.073),night));
    base=max(vec3(0.),base+body*(surface-vec3(.37,.017,.015))/.353);
    // Match the continuous fill behind Crown's clear inserts.
    inscription=vec3(.98,.935,.85)+vec3(.12,.112,.098)/max(incoming,vec3(.23));
  }else if(kind==0&&(stone.w==2.||stone.w==3.)){
    // Recover the diffuse dye from the baked red square or blue hexagon.
    vec3 oldDye=stone.w==2.?vec3(.37,.017,.015):vec3(.014,.061,.284);
    float diffuse=stone.w==2.?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;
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
  if(kind==0&&stone.w==1.)base*=1.-.16*night*(1.-smoothstep(.32,.68,length(xy)));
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
}`},function(x,m,n,J,Me){"use strict";if(x.ink=n,x.dry=null,!n||!m.sheetInk){m.printedIndices=[],m.inkMs=0;return}const le=performance.now(),z=m.night,u=z?"#ebe5d8":"#25221f",Ee=z?"#c6b9a5":"#49433a",$=z?"#90b9fc":"#264e94",ne=z?"#ff8066":"#b63721",pe=z?"screen":"multiply",Pe=[m.unit,m.dpr,z].join("/");x.dieStamp!==Pe&&(x.dieStamp=Pe,x.dies=new WeakMap);function Fe(T,ce,t){const[a,e,b,p]=T.xf,[l,R,oe,B]=T.shape,H=Math.hypot(a*(oe-l)+b*(B-R),e*(oe-l)+p*(B-R)),K=Math.abs(a*p-e*b)*Math.hypot(oe-l,B-R)/H;return Number.isFinite(K)&&K?Math.max(ce/m.unit,t/m.dpr)/K:T.width}function ue(T){if(x.dies.has(T))return x.dies.get(T);const ce=" "+(T.die||"")+" ",t=e=>ce.includes(" "+e+" "),a={...T};if(x.dies.set(T,a),T.string&&T.sa&&T.kind==="line"){const e=Math.min(2.8,Math.max(.5,T.width));return a.width=Fe(T,.5+.49*e+(t("is-iso")?.38:0),1.42),a.stroke=t("is-iso")?u:z?"#d4caba":"#322d29",a.sa*=t("is-iso")?1:z?m.grip?.94:.76:.95,a}if(T.kind==="line"&&T.sa&&(t("udf-fret")||t("udf-nut"))){const e=t("is-octave"),b=t("is-octave-sub");return a.width=Fe(T,e?1.22:b?.6:.92,e?1.8:1.3),a.stroke=Ee,a.sa*=e?z?.68:.85:z?m.grip?.62:.46:.74,a.cap="round",a}if(t("udf-nutp")||t("udf-capo"))T.fa&&(a.fill=u),T.sa&&(a.stroke=Ee);else if(t("udf-fretnum"))a.fill=u,a.sa=0,a.fa=1;else if(t("udf-warp-seam"))a.stroke=$,a.sa*=.89,a.cap="round";else if(t("udf-inlay")&&!t("udf-peg"))a.fill=Ee,a.fa*=t("is-side")?.88:.67;else if(t("udf-link")){if(t("k-unison")&&T.span)a.stroke=u,a.width=2.05,a.cap="round";else if(t("udf-link-a")&&!t("k-lane")&&!t("k-grip")&&!t("k-unison"))return a.sa=a.fa=0,a;t("udf-link-b")&&T.sa&&(a.cap="round",a.join="round",T.span&&!t("k-unison")&&(a.width=Math.max(2.1,T.width))),(!t("k-unison")||T.span)&&(a.overprint=pe)}else if(t("udf-n-shape")&&T.reserve)a.reserve=!1,a.fa=0,a.overprint=pe;else if(t("udf-ribbon-bar")&&T.sa&&!t("active"))a.reserve=!0,a.fa=1,a.first=!1;else if(T.kind==="text"){const e=t("udf-n-label")||t("udf-n-sub"),b=t("udf-step")||t("udf-anno")||t("udf-hull-t")||t("fb-shift-tag")||t("fb-chunk-tag")||t("fb-calliper-txt");(e||b)&&(a.sa=0,a.relief=e?2.15:t("fb-shift-tag")?4.5:2.6,t("fb-shift-tag")&&(a.fill=t("is-bwarp")?$:t("is-tritone")?ne:u))}else t("fb-calliper-pin-a")||t("fb-calliper-pin-b")?(a.stroke=t("fb-calliper-pin-a")?ne:$,a.overprint=pe):(t("ring")||t("udf-n-pulse")||t("udf-hull-a")||t("udf-barre")||t("udf-lane")||t("udf-region")||t("fb-triad-tie")||t("fb-inversion")||t("fb-octave-arc")||t("fb-camp-arc")||t("fb-calliper-arc")||t("fb-rs-rect")||t("fb-rs-stack")||t("fb-chunk-cap"))&&(a.overprint=pe,z&&a.fa&&(t("udf-lane")||t("udf-hull-a")||t("fb-rs-stack")||t("fb-rs-rect"))&&(a.fa*=.2),z&&a.fa&&t("udf-region")&&/ t-(door|tile)/.test(ce)&&(a.fa*=.34),z&&a.fa&&t("fb-chunk-cap")&&(a.fa*=.5),(t("ring")||t("fb-octave-arc")||t("fb-triad-tie"))&&(a.cap="round"));return a}const ze=m.sheetInk.entries.map(ue);let Te=m.inkMotion;if(Te?.blot.size){const T=new Map;for(const[ce,t]of Te.blot)T.set(ce,{...t,r:ue(t.r)});Te={...Te,blot:T}}const s={sheetInk:{...m.sheetInk,entries:ze},inkMotion:Te,nibPoses:m.nibPoses,nibRects:Me,printedIndices:m.printedIndices};s.nibPoses?.size&&(x.dry=T=>J({...s,nibPoses:null,nibRects:null},T,m.dpr)),J(s,n.getContext("2d"),m.dpr),m.printedIndices=s.printedIndices,m.inkMs=performance.now()-le},(function(x){"use strict";const m=matchMedia("(forced-colors:active), (prefers-contrast:more)"),n={aperture:[0,0,0,0],source:[0,0,1],aim:[1,0],window:[0,0,0,0],unit:1,key:"off"},J=new WeakMap;function Me(le){const z=le.study,u=le.studyWindow;if(!z||!u||le.jam||m.matches)return n;const Ee=le.host.__udf?.scene;if(!Ee?.study||Ee.question||le.host.closest('[data-question],[data-study-light="off"]'))return n;const{unit:$,H:ne}=le,pe=J.get(le);if(pe&&pe.beam===z&&pe.cut===u&&pe.unit===$&&pe.H===ne)return pe.packet;const[Pe,Fe,ue,ze,Te,s]=z,[T,ce,t,a]=u;if(!(ue>0&&ze>0&&t>0&&a>0&&$>0))return n;const e=Pe*$,b=(ne-Fe)*$,p=Math.max(410,3.2*Math.max(ue,ze))*$,l=[e,b,ue*$,ze*$],R=[Te,-s],oe=x?[e+.84*p,b-.86*p,p]:[e-.4*p,b-.6*p,p],B=[T*$,(ne-ce)*$,t*$,a*$],H=[...l,...R,...B,$].map(Math.fround).join(","),K={aperture:l,source:oe,aim:R,window:B,unit:$,key:H};return J.set(le,{beam:z,cut:u,unit:$,H:ne,packet:K}),K}return{frame:Me}})(!0));
