(function(z,y,e,re,Se){"use strict";const se=new WeakMap,m=document.createElement("canvas");m.className="ivl-under pc-porcelain",m.setAttribute("aria-hidden","true");let g,he,K;const L=new Set,l=z.charts?.(y,e,z.crown);function De(n){!n?.under?.isConnected||m.parentNode!==n.under.parentNode||(n.under.width=m.width,n.under.height=m.height,n.uctx.drawImage(m,0,0),m.remove(),g=null)}function ge(){for(const n of L)n.ready&&n.pcTrace&&n.host.isConnected&&(n.valid=null,n.schedule(!1));L.clear(),xe()}function ke(n){return se.has(n)||se.set(n,{}),se.get(n)}function ze(){m.remove(),g?.pcShown?.(!1),g=null,o.ready=!1,o.study=null}function xe(){const n=o.board;n?.ready&&n.under?.isConnected&&(n.valid=null,n.schedule(!1))}function Me(n){o.error||o.lost||(ze(),o.error=String(n),y.production?(console.warn("Folio is using standard lighting",n),queueMicrotask(()=>o.refreshSurfaces?.())):console.error("Porcelain",n))}const o=window.porcelain={enabled:!0,ready:!1,spp:0,draws:0,scenes:0,soft:!1,side:-1,fill:.6,mode:"precomputed",sourceSamples:y.spp,active:[],lamps:[],overhead:y.tiltY===0,film:!!z.crown,engraving:z.engraving,record:z.record,legend:z.legend,mask(n,c){ke(n).mask=c},print(n,c,t,u=!1){const q=ke(n),I=u&&n.nibRects?.length?n.nibRects:null;return re(q,n,c,t,I),I||(q.dirty=!0),q.strips=q.dirty?null:q.strips?[[0,0,c.width,c.height]]:I,n.inkDirty=!1,n.sheetInk?n.printedIndices.length:0},leave(n){L.delete(n),g===n&&ze(),o.board===n&&(o.board=g),se.delete(n)},frame(n,c){const t=ke(n);if(n.grip&&l)return l(n,t,c,o);if(n.host.hasAttribute("data-question")||!z.eligible(n)||!n.clay||!t.mask||!t.ink||!n.sheetInk||n.marks.length>256||n.marks.some(u=>!z.supported(n,u)))return g===n&&ze(),n.under.width>1&&(n.under.width=1),!1;if(o.board=n,o.lost||o.error||!o.enabled)return!1;if(!he)return L.add(n),K||Q(),!1;try{if(y.production&&g&&n!==g&&De(g),n!==g&&(ze(),g=n),!he.frame(n,t,c))return L.add(n),!1;n.under.width>1&&(n.under.width=n.under.height=1),m.previousElementSibling!==n.under&&n.under.after(m);for(const u of["top","left","width","height"])m.style[u]=n.under.style[u];return o.ready=!0,!0}catch(u){return Me(u),!1}}};y.production||addEventListener("keydown",n=>{if(!(!n.altKey||n.repeat||n.ctrlKey||n.metaKey)){if(n.code==="KeyM")o.enabled=!o.enabled,o.refreshSurfaces?.();else if(n.code==="KeyL")o.side*=-1;else if(n.code==="KeyG")o.soft=!o.soft;else if(n.code==="KeyF")o.fill=o.fill?0:.6;else return;n.preventDefault(),xe()}}),m.addEventListener("webglcontextlost",n=>{n.preventDefault(),ze(),he=K=null,o.lost=!0,o.refreshSurfaces?.()}),m.addEventListener("webglcontextrestored",()=>{o.lost=!1,o.error=null,o.refreshSurfaces?.()});function Q(){const n=K=f();n.then(c=>{K===n&&(he=c,ge())}).catch(c=>{K===n&&Me(c)})}async function f(){const n=performance.now(),c=!!o.board?.night,t=m.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,preserveDrawingBuffer:!0});if(!t?.getExtension("EXT_color_buffer_float"))throw Error("Need WebGL2 with float color");const u=t.getExtension("WEBGL_debug_renderer_info");o.gpu=u?t.getParameter(u.UNMASKED_RENDERER_WEBGL):"unreported";const q=t.getExtension("KHR_parallel_shader_compile"),I=new Map,fe=new Map;function $(i){if(fe.has(i)||I.has(i))return;const[p,H]=i==="field-stop"?y.fieldStop:i==="lens"?y.lens:i==="fibre"?y.fibre:i.endsWith("light")?y.light:i.endsWith("shadow")?[y.shadow*y.nx,y.shadow*y.ny*4]:[y.tile*y.nx,y.tile*y.ny*4],V=i.endsWith("shadow")?t.RG:t.RGBA,ae=y.files?.[i],J=fetch(ae||i+".bin").then(j=>{if(!j.ok)throw Error("Missing "+i);return ae?new Response(j.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():j.arrayBuffer()}).then(j=>{if(j.byteLength!==p*H*(V===t.RG?2:4))throw Error("Incomplete "+i);if(t.isContextLost())return;const qe=r(i==="fibre");t.texImage2D(t.TEXTURE_2D,0,V===t.RG?t.RG8:t.RGBA8,p,H,0,V,t.UNSIGNED_BYTE,new Uint8Array(j)),fe.set(i,qe),he&&[!1,!0].some(ve=>T(ve,o.soft).includes(i)&&T(ve,o.soft).every(vt=>fe.has(vt)))&&ge()});I.set(i,J),J.catch(j=>{t.isContextLost()||Me(j)})}function T(i,p){const H=i?"night-":"day-";return["fibre",H+"light",H+"shadow",H+(p?"soft":"face"),H+"aux","lens",...y.fieldStop?["field-stop"]:[]]}function r(i=!1){const p=t.createTexture();t.bindTexture(t.TEXTURE_2D,p);for(const H of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,H,t.LINEAR);for(const H of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,H,i?t.REPEAT:t.CLAMP_TO_EDGE);return p}T(c,!1).forEach($);function P(i,p){const H=t.createProgram();for(const[ae,J]of[[t.VERTEX_SHADER,i],[t.FRAGMENT_SHADER,p]]){const j=t.createShader(ae);t.shaderSource(j,J),t.compileShader(j),t.attachShader(H,j),t.deleteShader(j)}t.linkProgram(H);const V={};return{id:H,at:ae=>ae in V?V[ae]:V[ae]=t.getUniformLocation(H,ae)}}const le=P(e.vertex,e.ground),pe=P(e.instanced,e.shade),W=P(e.instanced,z.crown?.warm||e.face),je=z.crown?P(z.crown.vertex,z.crown.film.replaceAll("negative","plate")):P(e.vertex,e.output),Pe=P(e.instanced,e.visibility),S=P(e.instanced,z.crown?.spill||e.spill);for(const{id:i}of[le,pe,W,je,Pe,S]){for(;q&&!t.isContextLost()&&!t.getProgramParameter(i,q.COMPLETION_STATUS_KHR);)await new Promise(requestAnimationFrame);if(!t.getProgramParameter(i,t.LINK_STATUS))throw Error([t.getProgramInfoLog(i),...t.getAttachedShaders(i).map(p=>t.getShaderInfoLog(p))].join(" "))}o.linkMs=performance.now()-n;const Ze=r(),Fe=r(),Z=r(),Te=r(),dt=r(),ye=t.createFramebuffer(),it=t.createFramebuffer(),at=t.createFramebuffer();t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,1,1,0,t.RGBA,t.UNSIGNED_BYTE,null);let Je=0,Mt=0,qt=!1;const jt=t.createVertexArray(),en=t.createBuffer(),We=24,ie=new Float32Array(256*We),Ce=new Float32Array(24),yt=new Float32Array(24),Be=new Float32Array(144),ut=new Float32Array(24),Qe=new Float32Array(36);function oe(i,p,H){return z.crown&&!H&&i<10&&p!==0&&p!==3?-i:i}function ce(i,p,H){Be.fill(0);for(let V=0;V<p;V++){const ae=V*24,J=1/Math.abs(Ce[4*V+2]);for(let j=0;j<i.length*We;j+=We){const qe=(ie[j]-Ce[4*V])*J,ve=(ie[j+1]-Ce[4*V+1])*J,vt=qe*qe+ve*ve;if(!(vt<.01||vt>24)){for(let Re=ae;Re<ae+24;Re+=4)if(!(Be[Re+2]&&Be[Re]**2+Be[Re+1]**2<vt)){Be.copyWithin(Re+4,Re,ae+20),z.crown&&(Qe.copyWithin(Re/4+1,Re/4,ae/4+5),Qe[Re/4]=i[j/We].type),Be[Re]=qe,Be[Re+1]=ve,Be[Re+2]=oe(ie[j+2],ie[j+15],H)*J,Be[Re+3]=z.crown?ie[j+6]*J:vt;break}}}}}t.bindVertexArray(jt),t.bindBuffer(t.ARRAY_BUFFER,en),t.bufferData(t.ARRAY_BUFFER,ie.byteLength,t.DYNAMIC_DRAW);for(let i=0;i<6;i++)t.enableVertexAttribArray(i),t.vertexAttribPointer(i,4,t.FLOAT,!1,We*4,16*i),t.vertexAttribDivisor(i,1);t.bindVertexArray(null);let rt,Ot,Lt,de,Ee=0;const _t=new Float32Array(ie.length);function Yt(i,p){if(!(i===m.width&&p===m.height&&rt)&&(m.width=i,m.height=p,t.viewport(0,0,i,p),t.bindTexture(t.TEXTURE_2D,Ze),t.texImage2D(t.TEXTURE_2D,0,t.RGBA16F,i,p,0,t.RGBA,t.HALF_FLOAT,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.bindFramebuffer(t.FRAMEBUFFER,ye),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Ze,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))throw Error("Invalid scene buffer")}const Kt=new Map;function pt(i,p){t.bindTexture(t.TEXTURE_2D,i);const H=Kt.get(i);H&&H[0]===p.width&&H[1]===p.height?t.texSubImage2D(t.TEXTURE_2D,0,0,0,t.RGBA,t.UNSIGNED_BYTE,p):(Kt.set(i,[p.width,p.height]),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,p))}let Ne,Tt=!1,wt=!1,ot,Et;function tn(i,p){wt&&(Ne??=document.createElement("canvas"),Ne.width!==i.cw||Ne.height!==i.ch?(Ne.width=i.cw,Ne.height=i.ch):Ne.getContext("2d").clearRect(0,0,i.cw,i.ch),p.dry(Ne.getContext("2d")),pt(Z,Ne),ot=i,Et=i.sheetInk?.signature,wt=!1)}function fn(i,p){t.bindTexture(t.TEXTURE_2D,Te),Tt||(t.bindFramebuffer(t.READ_FRAMEBUFFER,at),t.framebufferTexture2D(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Z,0),t.copyTexImage2D(t.TEXTURE_2D,0,t.RGBA8,0,0,i.width,i.height,0),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),Kt.set(Te,[i.width,i.height]),Tt=!0);try{for(const[H,V,ae,J]of p)t.pixelStorei(t.UNPACK_SKIP_PIXELS,H),t.pixelStorei(t.UNPACK_SKIP_ROWS,V),t.texSubImage2D(t.TEXTURE_2D,0,H,V,ae,J,t.RGBA,t.UNSIGNED_BYTE,i)}finally{t.pixelStorei(t.UNPACK_SKIP_PIXELS,0),t.pixelStorei(t.UNPACK_SKIP_ROWS,0)}}let Ye;function Ie(i){t.isContextLost()||(Ye=null,rt=null,o.traceError=String(i),console.warn("Folio is using precomputed lighting",i),t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,m.width,m.height),xe())}function Rt(i,p,H,V=Se.frame(i)){const ae=T(i.night,o.soft);if(ae.forEach($),!ae.every(w=>fe.has(w)))return!o.ready||Lt!==i||rt!==p.mask?(ze(),!1):!0;const[J,j,qe,ve,vt,Re,mt]=ae.map(w=>fe.get(w)),Ue=i.unit,Oe=i.W*Ue,Ge=i.H*Ue,Zt=V.aperture[2]>0;Yt(i.cw,i.ch);const Ct=[o.soft,o.side,o.fill,i.night,Oe,Ge,i.cw,i.ch,V.key].join("/"),st=rt!==p.mask||Ct!==de||Lt!==i||Ee!==i.marks.length;st&&(o.scenes++,de=Ct,rt!==p.mask&&(pt(Fe,p.mask),rt=p.mask,z.crown&&(t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.generateMipmap(t.TEXTURE_2D))));const gt=Ot!==p.ink||p.dirty||Lt!==i,It=p.strips,Ut=p.dry?Te:Z;gt||wt&&!p.dry?(Tt=wt=!!p.dry,i.jam&&wt&&ot===i&&!st&&Et===i.sheetInk?.signature&&(wt=!1),p.dry||(ot=null),Ye?.deferDry||tn(i,p),pt(Ut,p.ink),Ot=p.ink,p.dirty=!1):It&&fn(p.ink,It),p.strips=i.nibRects=null;const nn=Lt!==i;Lt=i;const Ke=H.filter(w=>w.I>.01&&i.clay.selected.has(w.k)).slice(0,6),an=[];for(let w=0;w<i.marks.length;w++){const D=i.marks[w],be=z.paint(i,D),we=i.clay.positions.get(D),Bt=i.voices.get(D),Qt=D.el?.__pose,Ft=Qt?.lift??Bt?.lift??0,Xt=Qt?.glow??Bt?.I??0,on=we.x-D.x,At=we.y-D.y,cn=Ft||Xt||Math.abs(on)>.001||Math.abs(At)>.001,Wt=cn||z.production?z.height(i,Ft,Xt):0;cn&&an.push({id:D.id,z:Ft,gain:Xt,dx:on,dy:At,height:Wt});const a=Ke.length?Ke.findIndex(d=>d.k===D):-1,h=a<0?0:Ke[a].I,s=be.type,R=z.crown&&be.kind===3?0:be.kind,B=z.crown&&s===0&&R===0?[1,.49,.185]:be.lamp;if(a>=0){const d=4*a;Ce[d]=we.x*Ue,Ce[d+1]=we.y*Ue,Ce[d+2]=oe(D.M*Ue,R,i.grip),Ce[d+3]=Wt,yt.set(B,d),yt[d+3]=h,be.secondLamp?ut.set(be.secondLamp,d):ut[d+3]=0}const b=w*We;ie[b]=we.x*Ue,ie[b+1]=we.y*Ue,ie[b+2]=D.M*Ue,ie[b+3]=s,ie[b+4]=D.x*Ue,ie[b+5]=D.y*Ue,ie[b+6]=Wt,ie[b+7]=Xt,ie.set(B,b+8),ie[b+11]=h,ie.set(be.rgb,b+12),ie[b+15]=R,ie.set(be.other,b+16),ie[b+19]=be.axis,ie.set(be.ink,b+20),ie[b+23]=be.mini?-be.width:be.width}o.study=V,o.material=z.paint,o.active=an,o.lamps=Ke.map(w=>w.k.id),o.count=i.marks.length;let xt=Oe,zt=Ge,lt=0,et=0,Pt=st||nn;if(Ye){Ee=i.marks.length;try{if(Ye({s:i,p,study:V,key:Ct,instances:ie,mask:Fe,print:Z,shown:Ut,strips:It,fieldStop:mt,lens:Re,reprint:gt,scene:Ze,fb:ye,prepare:rn,ensureDry:tn})!==!1)return!0}catch(w){return Ie(w),Rt(i,p,H,V)}}function Jt(w,D){const be=w[D+2]*(w[D+11]>0?6.2:3.2);xt=Math.min(xt,w[D]-be),zt=Math.min(zt,w[D+1]-be),lt=Math.max(lt,w[D]+be),et=Math.max(et,w[D+1]+be)}if(!st){for(let w=0;w<i.marks.length*We;w+=We)for(let D=w;D<w+We;D++)if(ie[D]!==_t[D]){Jt(_t,w),Jt(ie,w),Pt=!0;break}}if(It)for(const[w,D,be,we]of It)xt=Math.min(xt,(w-1)*Oe/i.cw),zt=Math.min(zt,(D-1)*Ge/i.ch),lt=Math.max(lt,(w+be+1)*Oe/i.cw),et=Math.max(et,(D+we+1)*Ge/i.ch);const Gt=st||gt||lt>xt&&et>zt;if(!Gt&&!i.printChanged)return!0;if(!st&&!gt&&Ke.length)for(let w=0;w<i.marks.length*We;w+=We)ie[w+11]>0&&Jt(ie,w);_t.set(ie.subarray(0,i.marks.length*We)),Ee=i.marks.length;function bt(w,D){const{id:be,at:we}=w;mt&&(w===le||w===W)&&(D.fieldStop=mt),t.useProgram(be),t.uniform2f(we("extent"),Oe,Ge),w===le&&z.crown&&window.IntervalFolioLit?.bindPrint?.(t,i,we),t.uniform1f(we("side"),o.side),t.uniform1f(we("night"),Number(i.night)),t.uniform1f(we("fill"),o.fill),z.crown&&(w===le||w===W)&&t.uniform1i(we("gripChart"),i.grip?1:0),t.uniform2f(we("pixels"),i.cw,i.ch),t.uniform4fv(we("target"),V.aperture),Zt&&(t.uniform3fv(we("source"),V.source),t.uniform2fv(we("aim"),V.aim),t.uniform1f(we("unit"),Ue));let Bt=0;for(const[Qt,Ft]of Object.entries(D))t.activeTexture(t.TEXTURE0+Bt),t.bindTexture(t.TEXTURE_2D,Ft),t.uniform1i(we(Qt),Bt++)}function rn(w){if(t.bindBuffer(t.ARRAY_BUFFER,en),t.bufferSubData(t.ARRAY_BUFFER,0,ie,0,i.marks.length*We),w||(t.enable(t.SCISSOR_TEST),t.scissor(Math.floor(xt*i.cw/Oe),Math.floor((Ge-et)*i.ch/Ge),Math.ceil((lt-xt)*i.cw/Oe)+1,Math.ceil((et-zt)*i.ch/Ge)+1)),!Zt)qt=!1;else if(w||!qt||Pt||Je!==i.cw||Mt!==i.ch){const D=w||!qt||Je!==i.cw||Mt!==i.ch;if(D&&!w&&t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.FRAMEBUFFER,it),(Je!==i.cw||Mt!==i.ch)&&(Je=i.cw,Mt=i.ch,t.bindTexture(t.TEXTURE_2D,dt),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,i.cw,i.ch,0,t.RGBA,t.UNSIGNED_BYTE,null),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,dt,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))throw Error("Invalid visibility buffer");t.clearColor(1,1,1,1),t.clear(t.COLOR_BUFFER_BIT),t.bindVertexArray(jt),t.enable(t.BLEND),t.blendFunc(t.ZERO,t.SRC_COLOR),bt(Pe,{}),t.uniform1f(Pe.at("span"),6.2),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,i.marks.length),t.disable(t.BLEND),t.bindVertexArray(null),o.draws++,D&&!w&&t.enable(t.SCISSOR_TEST),qt=!0}t.bindFramebuffer(t.FRAMEBUFFER,ye),bt(le,{fibre:J,illumination:j,seen:dt,printInk:Ut}),o.overhead&&t.uniform1i(le.at("directOnly"),0),t.drawArrays(t.TRIANGLES,0,3),t.bindVertexArray(jt),t.enable(t.BLEND),t.blendFuncSeparate(t.ZERO,t.SRC_COLOR,t.ZERO,t.ONE),bt(pe,{shadows:qe}),t.uniform1f(pe.at("span"),y.reach),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,i.marks.length),o.overhead&&Zt&&(t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),t.bindVertexArray(null),bt(le,{fibre:J,illumination:j,seen:dt,printInk:Ut}),t.uniform1i(le.at("directOnly"),1),t.drawArrays(t.TRIANGLES,0,3),o.draws++,t.bindVertexArray(jt)),Ke.length&&(ce(i.marks,Ke.length,i.grip),t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),bt(S,{lens:Re,fibre:J,printInk:Ut}),t.uniform1f(S.at("span"),9.7),t.uniform1i(S.at("activeOnly"),1),t.uniform1i(S.at("litCount"),Ke.length),t.uniform4fv(S.at("lamps[0]"),Ce),z.crown&&(t.uniform4fv(S.at("secondLamps[0]"),ut),t.uniform1fv(S.at("blockerTypes[0]"),Qe)),t.uniform4fv(S.at("blockers[0]"),Be),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,i.marks.length),o.draws++),t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE_MINUS_SRC_ALPHA),bt(W,{skin:ve,aux:vt,glyphs:Fe,illumination:j,...z.crown?{printInk:Ut}:{}}),t.uniform1f(W.at("span"),y.span),o.overhead&&t.uniform1f(W.at("satin"),Number(o.soft)),t.uniform1i(W.at("litCount"),Ke.length),Ke.length&&(t.uniform4fv(W.at("lamps[0]"),Ce),t.uniform4fv(W.at("energy[0]"),yt),z.crown&&(t.uniform4fv(W.at("secondLamps[0]"),ut),t.uniform1fv(W.at("blockerTypes[0]"),Qe)),mt&&t.uniform4fv(W.at("blockers[0]"),Be)),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,i.marks.length),t.disable(t.BLEND),t.bindVertexArray(null),t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.FRAMEBUFFER,null),o.draws+=3}if(rn(st||gt||i.printChanged),bt(je,{plate:Ze}),(Gt||i.printChanged)&&t.generateMipmap(t.TEXTURE_2D),Gt&&!st&&!gt&&!i.printChanged){const w=o.overhead?Math.log2(Math.max(1,13*i.cw/Oe))+1.45:Math.log2(i.cw/950)+5,D=2*Math.pow(2,Math.ceil(w));t.enable(t.SCISSOR_TEST),t.scissor(Math.floor(xt*i.cw/Oe)-D,Math.floor((Ge-et)*i.ch/Ge)-D,Math.ceil((lt-xt)*i.cw/Oe)+2*D+1,Math.ceil((et-zt)*i.ch/Ge)+2*D+1)}return t.drawArrays(t.TRIANGLES,0,3),o.draws++,t.disable(t.SCISSOR_TEST),o.mode="precomputed",o.spp=z.trace?0:y.spp,o.motionSpp=0,!0}if(await Promise.all(T(c,!1).map(i=>I.get(i))),!t.isContextLost()){const i=document.createElement("canvas");if(i.width=i.height=32,i.getContext("2d").clearRect(0,0,32,32),z.trace){Ne=document.createElement("canvas"),Ne.width=1024,Ne.height=96;const J=Ne.getContext("2d"),j=J.createLinearGradient(0,48,1024,48);for(let ve=0;ve<36;ve++)j.addColorStop(ve/35,"rgba(73,67,58,"+(.9+.09*Math.sin(ve))+")");const qe=new Path2D;qe.moveTo(0,48);for(let ve=1;ve<=240;ve++)qe.lineTo(ve*4,48+8*Math.sin(.1*ve));for(let ve=240;ve>=0;ve--)qe.lineTo(ve*4,50+8*Math.sin(.1*ve));qe.closePath(),J.save(),J.fillStyle=j,J.globalAlpha=.75,J.fill(qe),J.strokeStyle=j,J.lineJoin=J.lineCap="round",J.lineWidth=2.5,J.stroke(qe),J.beginPath(),J.moveTo(1,48),J.lineTo(1023,48),J.globalAlpha=.56,J.stroke(),J.restore()}const p={x:16,y:16,M:12,type:1},H={k:p,I:.8,lift:0};Rt({W:32,H:32,cw:32,ch:32,unit:1,night:c,host:i,marks:[p],voices:new Map([[p,H]]),clay:{positions:new Map([[p,p]]),selected:new Map([[p,{id:7,lamp:[1,.4,.1]}]])}},{mask:i,ink:Ne||i},[H],{aperture:[16,16,15,15],aim:[1,0],source:[0,-4,45],window:[16,16,16,16],key:"warm"});const ae=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);for(t.flush();!t.isContextLost()&&t.clientWaitSync(ae,0,0)===t.TIMEOUT_EXPIRED;)await new Promise(requestAnimationFrame);if(t.deleteSync(ae),!t.isContextLost()&&t.getError()!==t.NO_ERROR)throw Error("Studio initialization failed");o.draws=o.scenes=o.spp=o.count=0,o.lamps=[],o.active=[],o.study=null}return z.trace&&z.trace({gl:t,canvas:m,program:P,texture:r,parallel:q,control:o,src:z.crown,fail:Ie,current:i=>g===i&&o.enabled&&o.ready&&Ye&&!o.lost}).then(i=>{if(t.isContextLost())return;Ye=i;const p=o.board;i&&p?.ready&&p.study&&!p.jam&&!p.nib&&!p.inkMotion&&!p.studyMove&&!o.active.length&&(p.geoDirty=!0,p.geoSig=p.inkKey=""),xe()},Ie),{frame:Rt}}y.production||Q()})((function(z,y){"use strict";const L=new Map([[1,0],[0,1],[2,2],[1.25,3]]),l=new WeakMap,De=new WeakMap,ge=([n,c,t])=>[n/255,c/255,t/255];function ke(n){if(!n.host?.isConnected||!(n.grip||n.svg?.matches("svg.udf-neck"))||n.host.closest("[hidden],[data-question],.iv-ln-fig-predict"))return!1;if(n.jam)return!!n.host.closest(".iv-jam-neck");const c=n.host.closest(".iv-place-fretboard");if(n.host.__udf?.scene?.question)return!1;if(!c)return!!z.production;const t=De.get(n),u=n.host.__udf?.scene;return t&&t.scene===u&&t.marks===n.marks&&t.sheet===n.sheetInk?!0:c.querySelector(".iv-ln-predict,.iv-ig-guess:not(.is-ok,.is-miss)")?!1:(De.set(n,{scene:u,marks:n.marks,sheet:n.sheetInk}),!0)}function ze(n,c){return!!n.sheetInk&&L.has(c.type)&&c.M>0&&!c.el?.__n?.hidden&&n.clay.selected.has(c)&&n.clay.positions?.has(c)}function xe(n,c,t,u){return u("fw-visit")?3:u("k-target")?7:n.splitInk?5:u("p-b")||t==="other"?2:u("is-small")||t==="rest"?1:u("is-mini")||u("k-ghost")||u("is-dim")||u("fb-ghost-under-triad")?2:u("is-open")||u("is-available")||u("k-chromatic")||u("fb-custom-off")||u("fb-live-twin")||u("t-pn")&&!u("k-tonic")||!n.glass&&n.el?6:c.id===9?4:u("p-a")||u("p-ab")?0:c.id===8?c.band?2:1:0}function Me(n,c){const t=l.get(c);if(t&&t.night===n.night)return t;const u=n.clay.selected.get(c),q=it=>!!c.el?.classList.contains(it),I=L.get(c.type),fe=q("fw-visit")?"visit":q("k-target")?"target":globalThis.IntervalMarks?.roleOf(c.el?.__n)||"tone",$=xe(c,u,fe,q),T=n.night&&I===0&&$===0,r=T?4:$,P=q("is-mini")||q("is-small"),le=n.night?[46,43,39]:[250,247,240],pe=n.night?[225,219,208]:[37,34,31],W=I===0&&n.night?[30,26,23]:[255,246,233],je=ge(T&&(!c.fill||c.fill[0]<140)?[232,224,208]:c.fill||le),Pe=ge(T?[26,22,19]:c.ink||(r===0?W:pe)),S=c.skc||u.edge||c.ink||pe,Ze=ge(c.splitInk||S),Fe=c.splitInk?c.splitAxis:0,Z=Math.min(.35,Math.max(.055,(c.sw||1.5)/c.M));let Te=u.lamp,dt;if(y&&(r===0&&I===0||r===3)&&(Te=[1,.997,.985]),r===5){const it=Ze.map(Je=>Math.pow(Je,2.2)),at=Math.max(.025,...it);z.crown?dt=[...it.map(Je=>.14+.86*Je/at),Fe]:Te=Te.map((Je,Mt)=>(Je+.14+.86*it[Mt]/at)*.5)}const ye={...u,type:I,kind:r,rgb:je,other:Ze,ink:Pe,axis:Fe,mini:P,width:Z,lamp:Te,secondLamp:dt,role:fe,night:n.night};return l.set(c,ye),ye}function o(n,c,t,u){if(n.matches(".udf-n-label,.udf-n-sub")&&n.childElementCount&&n.getStartPositionOfChar)try{const q=[];let I=0;for(const fe of n.childNodes){if(fe.localName!=="tspan"||fe.childElementCount||u(fe)!==t||fe.hasAttribute("rotate")||fe.getAttribute("aria-hidden")==="true")break;const $=getComputedStyle(fe);if($.fill!==c.fill||$.fillOpacity!==c.fillOpacity||$.stroke!==c.stroke)break;const T=[$.fontStyle,$.fontWeight,$.fontSize,$.fontFamily].join(" ");for(const r of fe.textContent){const P=n.getStartPositionOfChar(I);q.push([r,P.x,P.y,T]),I+=r.length}}if(q.length&&I===n.getNumberOfChars())return q}catch{}}function Q(n,c,t){const u=n.parentNode;if(c.die=n.getAttribute("class")||"",t&&(c.glyphs=t),u.classList.contains("udf-n-ring")&&(c.die+=" ring"),u.classList.contains("udf-ribbon")&&u.classList.contains("is-active")&&(c.die+=" active"),u.classList.contains("udf-link")&&(c.die+=" "+u.getAttribute("class"),u.__inkSpan&&n.matches(".udf-link-a,.udf-link-b"))){const[q,I]=u.__inkSpan,fe=I.x-q.x,$=I.y-q.y,T=Math.hypot(fe,$);if(T>0){const r=u.classList.contains("k-unison")?(n.classList.contains("udf-link-a")?2.225:-2.225)/T:0,P=le=>le.x-$*r+","+(le.y+fe*r);c.shape=["M"+P(q)+"L"+P(I)],c.span=T}}}function f(n,c){const{Afterlight:t,Studio:u}=window.IntervalFolio.afterlight;if(c&&n.jam&&u.cast(null,null,n,n.unit,n.night),c&&n.clayMarks===n.marks&&n.pcNight===n.night||!c&&!n.clayMarks)return;const q=new Set(c?n.marks.map(I=>I.el):[]);for(const I of n.clayMarks||[])I.el&&!q.has(I.el)&&(I.el.classList.remove("fo-lit"),I.el.removeAttribute("data-glaze"));n.clayMarks=c?n.marks:null,n.clayDrawn=c?new Set(n.marks):null,n.pcNight=n.night;for(const I of q)I&&!I.classList.contains("fo-lit")&&I.classList.add("fo-lit");n.host.toggleAttribute("data-room",c),t.legend(n,c)}return{...z,eligible:ke,supported:ze,paint:Me,engraving:o,record:Q,legend:f}})((function(){const Dt=(function(){"use strict";const y=matchMedia("(prefers-reduced-motion: reduce)");function e(re,Se){return!Se||y.matches||re.host.closest('.udf-reduced,[data-motion="reduce"]')?.6:Math.max(0,.6+Se)}return{production:!0,height:e}})();return Dt.trace=async function(y){"use strict";const{gl:e,canvas:re,program:Se,texture:se,parallel:m,control:g,current:he,fail:K,src:L}=y,l=()=>new Promise(requestAnimationFrame),De=await fetch(L.room);if(!De.ok)throw Error("Missing studio radiance");const ge=await new Response(De.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();if(ge.byteLength!==1024*512*4)throw Error("Incomplete studio radiance");const ke=new AbortController;let ze=performance.now(),xe=g.board;const Me=()=>{ze=performance.now()};for(const a of["pointerdown","keydown","hashchange","visibilitychange"])window.addEventListener(a,Me,{capture:!0,passive:!0,signal:ke.signal});try{do{if(await new Promise(a=>setTimeout(a,Math.max(100,1500-(performance.now()-ze)))),e.isContextLost()||g.lost)return;(xe!==g.board||!g.ready||!re.isConnected||document.hidden)&&(xe=g.board,Me())}while(performance.now()-ze<1500)}finally{ke.abort()}const o=performance.now(),Q=Se(L.vertex,L.shader),f=Se(L.vertex,L.unpack),n=Se(L.vertex,L.tooth),c=Se(L.vertex,L.expose),t=Se(L.vertex,L.film),u=null,q=new Uint8Array(ge),I=new Float32Array(q.length),fe=Float32Array.from({length:256},(a,h)=>2**(h-136));for(let a=0;a<q.length;a+=4){const h=fe[q[a+3]];for(let s=a;s<a+3;s++)I[s]=Math.min(3.5,q[s]*h);I[a+3]=1}for(const{id:a}of[Q,f,n,c,t]){for(;m&&!e.isContextLost()&&!e.getProgramParameter(a,m.COMPLETION_STATUS_KHR);)await l();if(!e.getProgramParameter(a,e.LINK_STATUS))throw Error([e.getProgramInfoLog(a),...e.getAttachedShaders(a).map(h=>e.getShaderInfoLog(h))].join(" "))}const $=.22,T=Math.hypot(1,$),r=Q.at,P=e.createBuffer(),le=e.getUniformBlockIndex(Q.id,"Geometry");e.uniformBlockBinding(Q.id,le,0);const pe=new Float32Array(4096),W=new Float32Array(4096);e.bindBuffer(e.UNIFORM_BUFFER,P),e.bufferData(e.UNIFORM_BUFFER,pe.byteLength,e.DYNAMIC_DRAW),e.bindBufferBase(e.UNIFORM_BUFFER,0,P);const je=new Float32Array(2048),Pe=e.createBuffer();e.uniformBlockBinding(Q.id,e.getUniformBlockIndex(Q.id,"Inscriptions"),1),e.bindBuffer(e.UNIFORM_BUFFER,Pe),e.bufferData(e.UNIFORM_BUFFER,je.byteLength,e.DYNAMIC_DRAW),e.bindBufferBase(e.UNIFORM_BUFFER,1,Pe);function S(a,h){e.activeTexture(e.TEXTURE0+a),e.bindTexture(e.TEXTURE_2D,h)}const Ze=new Uint8Array(1024*1024);let Fe=608135816;for(let a=0;a<Ze.length;a++)Fe^=Fe<<13,Fe^=Fe>>>17,Fe^=Fe<<5,Ze[a]=Fe>>>24;e.activeTexture(e.TEXTURE0+14);const Z=se(!0);e.texImage2D(e.TEXTURE_2D,0,e.R8,1024,1024,0,e.RED,e.UNSIGNED_BYTE,Ze),e.activeTexture(e.TEXTURE0);const Te=se();e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,1024,512,0,e.RGBA,e.FLOAT,I),e.useProgram(Q.id),e.uniform1i(r("marchSteps"),44),e.uniform1i(r("bounces"),4),e.uniform1i(r("branches"),2),e.uniform1i(r("normalAxes"),3),e.uniform1i(r("guideSteps"),10),e.uniform1i(r("reliefTaps"),5);for(const[a,h]of["previous","glyphs","printInk","probe","controlFrame","fieldStop","foot"].entries())e.uniform1i(r(h),a);e.uniform1i(r("previousShare"),7),e.uniform1i(r("controlShare"),8),e.uniform1i(r("exposurePair"),10),e.uniform1i(r("grid"),11),e.uniform1i(r("lattice"),14),e.uniform1i(r("basisDry"),12),e.uniform1i(r("basisEmit"),13),e.uniform1i(r("useGrid"),0);for(const[a,h]of Object.entries({noteStops:2.25,tiltY:$,stockDepth:1,diffuser:1}))e.uniform1f(r(a),h);const dt=new Float32Array([1,1,1,1,1,1,0,0]),ye=1024,it=se(),at=e.createFramebuffer();for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,a,e.NEAREST);if(e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,ye,ye),e.bindFramebuffer(e.FRAMEBUFFER,at),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,it,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete Crown tile");e.useProgram(f.id),e.uniform1i(f.at("tile"),9),e.useProgram(n.id),e.uniform1i(n.at("lattice"),14),e.uniform1f(n.at("tiltY"),$),e.useProgram(c.id),e.uniform1i(c.at("printInk"),2),e.uniform1i(c.at("paperShare"),7),e.uniform1i(c.at("tooth"),14);const Je=se(),Mt=e.createFramebuffer();let qt,jt,en,We;function ie(a,h){const{width:s,height:R}=re,B=s!==en||R!==We;if(!(!B&&qt===a&&jt===h)){if(e.bindFramebuffer(e.FRAMEBUFFER,Mt),B&&(S(0,Je),e.texImage2D(e.TEXTURE_2D,0,e.R16F,s,R,0,e.RED,e.HALF_FLOAT,null),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Je,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete paper relief");e.useProgram(n.id),e.uniform2f(n.at("screen"),s,R),e.uniform2f(n.at("extent"),a,h),S(14,Z),e.drawArrays(e.TRIANGLES,0,3),g.draws++,en=s,We=R,qt=a,jt=h}}const Ce=Array.from({length:4},()=>se()),yt=Ce.slice(0,3).map(()=>e.createFramebuffer()),Be=new Float32Array(24),ut=Ce.map(()=>se()),Qe=[e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1];let oe,ce,rt,Ot,Lt,de=0,Ee=[],_t,Yt,Kt,pt=!1,Ne,Tt=!1,wt=[],ot=0;const Et=a=>typeof a.id=="string"&&a.id.startsWith("visit:");function tn(a){let h=2166136261;for(const s of String(a))h=Math.imul(h^s.charCodeAt(0),16777619);return h=Math.imul(h^h>>>16,2146121005),h=Math.imul(h^h>>>15,2221713035),h^=h>>>16,[(h&65535)/65536,(h>>>16)/65536]}function fn(a,h){if(!(a===oe&&h===ce)){oe=a,ce=h;for(const[s,R]of Ce.entries())if(S(0,R),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,a,h,0,e.RGBA,e.HALF_FLOAT,null),S(7,ut[s]),e.texImage2D(e.TEXTURE_2D,0,e.RGB10_A2,a,h,0,e.RGBA,e.UNSIGNED_INT_2_10_10_10_REV,null),s!==3&&(e.bindFramebuffer(e.FRAMEBUFFER,yt[s]),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,R,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,ut[s],0),e.drawBuffers(Qe),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete Crown target");e.uniform2f(r("resolution"),a,h),g.traceSize=[a,h]}}const Ye=1216,Ie=1088;let Rt,i,p=!1;g.pairHits=0,g.pairCaptures=0;const H=e.createTexture();e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,H);for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,a,e.NEAREST);for(const a of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,a,e.CLAMP_TO_EDGE);e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32UI,64,17);const V=new Int32Array(64),ae=new Int32Array(64),J={data:new Uint32Array(1088*4),bounds:[0,0,1,1],cell:[1,1],valid:0},j={data:new Uint32Array(1088*4),bounds:[0,0,1,1],cell:[1,1],valid:0,sig:""};let qe="";function ve(a,h,s){let R=1e9,B=1e9,b=-1e9,d=-1e9,N=!1;for(let v=0;v<s;v++){const x=4*v,A=h[x],C=h[x+1],X=h[x+2];if(C<-1e5||X<=0)continue;N=!0;const k=1.25*X+1;A-k<R&&(R=A-k),A+k>b&&(b=A+k),C-k<B&&(B=C-k),C+k>d&&(d=C+k)}if(!N){a.valid=0;return}const _=Math.max(.001,(b-R)/64),ee=Math.max(.001,(d-B)/16),G=1/_,M=1/ee,F=a.data;for(let v=0;v<1088;v++){const x=4*v;F[x]=s,F[x+1]=0,F[x+2]=0,F[x+3]=0}V.fill(s),ae.fill(0);for(let v=0;v<s;v++){const x=4*v,A=h[x],C=h[x+1],X=h[x+2];if(C<-1e5||X<=0)continue;const k=1.25*X+.02*_,Ae=1.25*X+.02*ee,He=Math.max(0,Math.floor((A-k-R)*G)),Y=Math.min(63,Math.floor((A+k-R)*G)),E=Math.max(0,Math.floor((C-Ae-B)*M)),Le=Math.min(15,Math.floor((C+Ae-B)*M));v<V[Y]&&(V[Y]=v),v+1>ae[He]&&(ae[He]=v+1);for(let O=E;O<=Le;O++)for(let te=He;te<=Y;te++){const ne=4*((O+1)*64+te);v<F[ne]&&(F[ne]=v),v+1>F[ne+1]&&(F[ne+1]=v+1)}}for(let v=62;v>=0;v--)V[v+1]<V[v]&&(V[v]=V[v+1]);for(let v=1;v<64;v++)ae[v-1]>ae[v]&&(ae[v]=ae[v-1]);for(let v=0;v<64;v++){const x=4*v;F[x]=V[v],F[x+1]=ae[v]}for(let v=64;v<1088;v++){const x=4*v;F[x]>F[x+1]&&(F[x]=0,F[x+1]=0)}a.bounds[0]=R,a.bounds[1]=B,a.bounds[2]=G,a.bounds[3]=M,a.cell[0]=b,a.cell[1]=d,a.valid=1}function vt(a,h){e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,H),a.valid&&qe!==h&&(e.texSubImage2D(e.TEXTURE_2D,0,0,0,64,17,e.RGBA_INTEGER,e.UNSIGNED_INT,a.data),qe=h),e.uniform4fv(r("gridBounds"),a.bounds),e.uniform2fv(r("gridCell"),a.cell),e.uniform1i(r("useGrid"),a.valid)}const Re=e.createTexture();e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,Re);for(const a of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D_ARRAY,a,e.NEAREST);for(const a of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D_ARRAY,a,e.CLAMP_TO_EDGE);e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA32F,1,1,6);let mt,Ue,Oe,Ge=null,Zt=!1,Ct=!0,st=null,gt=!0;g.basisHits=0,g.basisCaptures=0;function It(){if(Zt)return!0;if(gt||!u||m&&!e.getProgramParameter(u.id,m.COMPLETION_STATUS_KHR))return!1;if(!e.getProgramParameter(u.id,e.LINK_STATUS))return gt=!0,!1;const a=u.at;e.useProgram(u.id),e.uniformBlockBinding(u.id,e.getUniformBlockIndex(u.id,"Geometry"),0),e.uniformBlockBinding(u.id,e.getUniformBlockIndex(u.id,"Inscriptions"),1),e.uniform1i(a("marchSteps"),44),e.uniform1i(a("bounces"),4),e.uniform1i(a("branches"),2),e.uniform1i(a("normalAxes"),3),e.uniform1i(a("guideSteps"),10),e.uniform1i(a("reliefTaps"),5),e.uniform1i(a("lattice"),14);for(const[h,s]of["previous","glyphs","printInk","probe","controlFrame","fieldStop","foot"].entries())e.uniform1i(a(s),h);e.uniform1i(a("previousShare"),7),e.uniform1i(a("controlShare"),8),e.uniform1i(a("grid"),11);for(const[h,s]of Object.entries({noteStops:2.25,tiltY:$,stockDepth:1,diffuser:1}))e.uniform1f(a(h),s);return e.uniform1fv(a("bulb[0]"),dt),e.useProgram(Q.id),Zt=!0,Ct=!0,!0}g.basisReady=()=>It();function Ut(a,h,s,R,B,b,d,N,_,ee,G){if(!It()||pt||d!==2||!s.length||s.length>6||s.length*4!==h||!Ee.length)return 0;const M=[+N];for(let Y=0;Y<s.length;Y++){const E=s[Y],Le=1024+4*E;if(W[Le+1]!==R[Y]||W[Le]!==0)return 0;M.push(E,a[4*Y],a[4*Y+1],a[4*Y+2])}const F=N?an(_):[],v=M.concat(a.slice(h),B,b,...Be.subarray(0,4*s.length),F).join(",");if(v===Ge?.id)return e.uniform3i(r("pairOrigin"),Ge.x,Ge.y,Ie),e.uniform1i(r("wetPair"),+N),e.uniform1i(r("inkBands"),F.length/4),N&&e.uniform4fv(r("bands[0]"),F),g.basisHits++,5;let x=oe,A=ce,C=0,X=0;for(const[Y,E,Le,O]of Ee)x=Math.min(x,Y),A=Math.min(A,E),C=Math.max(C,Y+Le),X=Math.max(X,E+O);if((C-x>Ye||X-A>Ie)&&!N)return 0;if(!Oe){if(e.getParameter(e.MAX_TEXTURE_SIZE)<Ye)return gt=!0,0;e.activeTexture(e.TEXTURE0+12),mt=se();for(const E of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,E,e.NEAREST);e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,Ye,Ie),Ue=e.createTexture(),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,Ue);for(const E of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D_ARRAY,E,e.NEAREST);for(const E of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D_ARRAY,E,e.CLAMP_TO_EDGE);e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA32F,Ye,Ie,6),Oe=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,Oe);const Y=[];for(let E=0;E<6;E++){const Le=e.COLOR_ATTACHMENT0+E;e.framebufferTextureLayer(e.FRAMEBUFFER,Le,Ue,0,E),Y.push(Le)}if(e.drawBuffers(Y),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE||e.getError()!==e.NO_ERROR)return e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(Oe),Oe=null,e.deleteTexture(mt),mt=null,e.deleteTexture(Ue),Ue=null,S(12,Te),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,Re),gt=!0,0;e.bindFramebuffer(e.FRAMEBUFFER,null)}S(12,mt),e.uniform1i(r("wetPair"),+N),e.uniform1i(r("inkBands"),F.length/4),N&&e.uniform4fv(r("bands[0]"),F),e.uniform3i(r("pairOrigin"),x,A,Ie),e.uniform1i(r("pairMode"),2),e.uniform1i(r("litCount"),0);for(const Y of Ee)Ke(2,(de-1)%2,-1,2,Y,3,x,A);e.uniform1i(r("litCount"),s.length),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,Re);const k=u.at;if(e.useProgram(u.id),Ct&&st){const{s:Y,study:E,W:Le,H:O,count:te,zMax:ne}=st;e.uniform2f(k("resolution"),oe,ce),e.uniform2f(k("extent"),Le,O),e.uniform1i(k("count"),te),e.uniform1f(k("night"),Number(Y.night)),e.uniform1i(k("gripChart"),Y.grip?1:0),e.uniform1f(k("keySide"),g.side),e.uniform1f(k("softGlaze"),Number(g.soft)),e.uniform1f(k("fillStops"),g.fill),e.uniform1f(k("unit"),Y.unit),e.uniform4fv(k("target"),E.aperture),e.uniform2fv(k("aim"),E.aim),e.uniform3fv(k("source"),E.source),e.uniform1f(k("zMax"),ne),Ct=!1}e.uniform1f(k("reach"),ee),e.uniform1f(k("lowest"),G),e.uniform1i(k("litCount"),s.length),e.uniform1iv(k("emitters[0]"),s),e.uniform3fv(k("spectra[0]"),B),e.uniform4fv(k("secondLamps[0]"),Be),e.uniform2fv(k("lampPhase[0]"),b),e.uniform1i(k("moving"),nn),e.uniform4fv(k("regions[0]"),a),e.uniform1i(k("wetPair"),+N),e.uniform1i(k("inkBands"),F.length/4),N&&e.uniform4fv(k("bands[0]"),F),e.uniform3i(k("pairOrigin"),x,A,Ie),e.uniform4fv(k("gridBounds"),j.bounds),e.uniform2fv(k("gridCell"),j.cell),e.uniform1i(k("useGrid"),j.valid),e.bindFramebuffer(e.FRAMEBUFFER,Oe);const Ae=Math.min(Ye,oe-x),He=Math.min(Ie,ce-A);e.viewport(0,0,Ae,He),e.enable(e.SCISSOR_TEST);for(const[Y,E,Le,O]of Ee){const te=Math.max(x,Y),ne=Math.max(A,E),Xe=Math.min(x+Ae,Y+Le),$e=Math.min(A+He,E+O);Xe>te&&$e>ne&&(e.scissor(te-x,ne-A,Xe-te,$e-ne),e.drawArrays(e.TRIANGLES,0,3),g.draws++)}return e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,oe,ce),e.useProgram(Q.id),S(12,mt),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,Ue),e.uniform3i(r("pairOrigin"),x,A,Ie),e.uniform1i(r("wetPair"),+N),e.uniform1i(r("inkBands"),F.length/4),N&&e.uniform4fv(r("bands[0]"),F),Ge={id:v,x,y:A},g.basisCaptures++,5}let nn=0;function Ke(a,h,s,R,[B,b,d,N]=[0,0,oe,ce],_=0,ee=0,G=0){e.uniform1i(r("pass"),s),e.uniform1i(r("batches"),R),S(0,Ce[h]),S(7,ut[h]);const M=_===3?ee:i?.x,F=_===3?G:i?.y,v=Math.min(_?M+Ye:oe,B+d),x=Math.min(_?F+Ie:ce,b+N);for(let A=Math.max(0,b);A<x;A+=ye)for(let C=Math.max(0,B);C<v;C+=ye){const X=Math.min(ye,v-C),k=Math.min(ye,x-A);if(e.bindFramebuffer(e.FRAMEBUFFER,at),e.viewport(0,0,X,k),e.uniform2i(r("tileOrigin"),C,A),e.drawArrays(e.TRIANGLES,0,3),_){e.activeTexture(e.TEXTURE0+(_===3?12:10)),e.copyTexSubImage2D(e.TEXTURE_2D,0,C-M,A-F+(_===2?Ie:0),0,0,X,k),g.draws++;continue}e.bindFramebuffer(e.FRAMEBUFFER,yt[a]),e.viewport(C,A,X,k),e.useProgram(f.id),e.uniform2i(f.at("tileOrigin"),C,A),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(Q.id),g.draws+=2}}function an(a){const h=[],s=[.5,.5,1,1];if(!a.nibPoses?.size||a.inkMotion)return s;for(const R of a.sheetInk.entries){const B=R.string&&a.nibPoses.get(R.lane);if(!B)continue;const{g:b,f:d}=B,[N,_,ee,G]=R.shape,[M,F,v,x,A,C]=R.xf,X=d?b.P(b.wire(d),b.lane(R.lane)):{x:N,y:_},k=3/a.dpr+1.6/a.unit,Ae=(He,Y,E,Le,O)=>{const te=Math.abs(E-He)*.5+(N===ee?O:0),ne=Math.abs(Le-Y)*.5+(_===G?O:0);h.push((M*(E+He)*.5+v*(Le+Y)*.5+A)/a.W,(F*(E+He)*.5+x*(Le+Y)*.5+C)/a.H,(Math.abs(M)*te+Math.abs(v)*ne+k)/a.W,(Math.abs(F)*te+Math.abs(x)*ne+k)/a.H)};d&&Ae(N,_,X.x,X.y,R.width),Ae(X.x,X.y,ee,G,.24*b.ss+6)}return h.length&&h.length<=48&&h.every(Number.isFinite)?h:s}function xt(a,h,s,R,B,b,d,N,_){const ee=R[0];if(p||pt||d!==2||!s.length||s.length*4!==h||!Ee.length)return 0;const G=[+N];for(let x=0;x<s.length;x++){const A=s[x],C=1024+4*A;if(R[x]!==ee||W[C+1]!==ee||W[C]!==0)return 0;G.push(A,a[4*x],a[4*x+1],a[4*x+2])}const M=N?an(_):[],F=G.concat(a.slice(h),B,b,...Be.subarray(0,4*s.length),M).join(",");if(F!==i?.id){if(ee<.3)return 0;let x=oe,A=ce,C=0,X=0;for(const[k,Ae,He,Y]of Ee)x=Math.min(x,k),A=Math.min(A,Ae),C=Math.max(C,k+He),X=Math.max(X,Ae+Y);if((C-x>Ye||X-A>Ie)&&!N)return 0;if(!Rt){if(e.getParameter(e.MAX_TEXTURE_SIZE)<2*Ie)return p=!0,0;e.activeTexture(e.TEXTURE0+10),Rt=se();for(const k of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,k,e.NEAREST);if(e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,Ye,2*Ie),e.getError()!==e.NO_ERROR)return e.deleteTexture(Rt),Rt=null,S(10,Te),p=!0,0}i={id:F,x,y:A,level:ee,wet:+N,dry:!1},e.uniform1i(r("wetPair"),+N),e.uniform1i(r("inkBands"),M.length/4),N&&e.uniform4fv(r("bands[0]"),M),e.uniform3i(r("pairOrigin"),x,A,Ie),e.uniform1f(r("pairLevel"),ee)}else{if(i.dry)return e.uniform1i(r("wetPair"),i.wet),e.uniform1i(r("inkBands"),M.length/4),N&&e.uniform4fv(r("bands[0]"),M),e.uniform3i(r("pairOrigin"),i.x,i.y,Ie),e.uniform1f(r("pairLevel"),i.level),g.pairHits++,4;i.dry=!0}const v=i.dry?2:1;e.uniform1i(r("pairMode"),v),i.dry&&e.uniform1i(r("litCount"),0);for(const x of Ee)Ke(2,(de-1)%2,-1,2,x,v);return i.dry&&e.uniform1i(r("litCount"),s.length),g.pairCaptures++,i.dry?4:3}function zt(a){const h=[];for(const[b,d,N,_]of a){const ee=Math.max(0,b),G=Math.max(0,d),M=Math.min(oe,b+N),F=Math.min(ce,d+_);ee<M&&G<F&&h.push([ee,G,M,F])}h.sort((b,d)=>b[1]-d[1]);const s=[...new Set(h.flatMap(([b,,d])=>[b,d]))].sort((b,d)=>b-d),R=[];let B=[];for(let b=1;b<s.length;b++){const d=s[b-1],N=s[b];let _;const ee=[];for(const[G,M,F,v]of h)G>=N||F<=d||(_&&M<=_[1]+_[3]?_[3]=Math.max(_[3],v-_[1]):ee.push(_=[d,M,N-d,v-M]));B=ee.map(G=>{const M=B.find(F=>F[1]===G[1]&&F[3]===G[3]);return M?(M[2]+=G[2],M):(R.push(G),G)})}return R}const lt=12;let et=!1,Pt=0;function Jt({s:a,scene:h,fb:s,shown:R,print:B,strips:b,prepare:d},N){e.viewport(0,0,re.width,re.height),ie(a.W*a.unit,a.H*a.unit),Pt<lt&&(N=null,g.traceWeight=++Pt/lt,Pt<lt&&(d(!0),e.enable(e.BLEND),e.blendColor(0,0,0,g.traceWeight),e.blendFunc(e.CONSTANT_ALPHA,e.ONE_MINUS_CONSTANT_ALPHA))),e.bindFramebuffer(e.FRAMEBUFFER,s),S(0,Ce[2]),S(2,R),S(7,ut[2]),S(14,Je),e.useProgram(c.id),e.uniform2f(c.at("screen"),re.width,re.height),e.uniform2f(c.at("extent"),a.W*a.unit,a.H*a.unit),e.uniform1f(c.at("night"),Number(a.night)),window.IntervalFolioLit.bindPrint(e,a,c.at),a.printChanged&&(N=null);let _=oe,ee=ce,G=0,M=0;const F=N&&(N.length||b);if(F){for(const[x,A,C,X]of N)_=Math.min(_,x),ee=Math.min(ee,A),G=Math.max(G,x+C),M=Math.max(M,A+X);if(_=Math.floor((_-2)*re.width/oe),ee=Math.floor((ee-2)*re.height/ce),G=Math.ceil((G+2)*re.width/oe),M=Math.ceil((M+2)*re.height/ce),b)for(const[x,A,C,X]of b)_=Math.min(_,x-1),ee=Math.min(ee,re.height-A-X-1),G=Math.max(G,x+C+1),M=Math.max(M,re.height-A+1);e.enable(e.SCISSOR_TEST),e.scissor(_,ee,G-_,M-ee)}e.drawArrays(e.TRIANGLES,0,3),Pt<lt&&e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null);const v=de===64&&re.width===oe&&re.height===ce&&!Ee.length&&!g.active.length&&!pt&&!a.inkMotion&&!a.printChanged&&R===B;if(v&&et){e.bindFramebuffer(e.READ_FRAMEBUFFER,yt[0]),e.blitFramebuffer(0,0,oe,ce,0,0,oe,ce,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),S(0,Ce[2]),g.draws+=2;return}if(S(0,h),e.generateMipmap(e.TEXTURE_2D),e.useProgram(t.id),e.uniform2f(t.at("extent"),a.W*a.unit,a.H*a.unit),F){const x=Math.log2(Math.max(1,13*re.width/(a.W*a.unit))),A=2**(1+Math.ceil(x+1.45));e.enable(e.SCISSOR_TEST),e.scissor(_-A,ee-A,G-_+2*A,M-ee+2*A)}e.drawArrays(e.TRIANGLES,0,3),e.disable(e.SCISSOR_TEST),v&&(e.bindFramebuffer(e.DRAW_FRAMEBUFFER,yt[0]),e.drawBuffers([Qe[0]]),e.blitFramebuffer(0,0,oe,ce,0,0,oe,ce,e.COLOR_BUFFER_BIT,e.NEAREST),e.drawBuffers(Qe),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),et=!0),S(0,Ce[2]),g.draws+=2}function Gt(a){if(a.length){e.bindFramebuffer(e.READ_FRAMEBUFFER,yt[(de-1)%2]),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,yt[2]);for(const h of Qe){e.readBuffer(h),e.drawBuffers(h===Qe[0]?[h]:[e.NONE,h]);for(const[s,R,B,b]of a)e.blitFramebuffer(s,R,s+B,R+b,s,R,s+B,R+b,e.COLOR_BUFFER_BIT,e.NEAREST)}e.readBuffer(Qe[0]),e.drawBuffers(Qe)}}let bt=!1;function rn(){if(bt=!1,e.getError()!==e.NO_ERROR)throw Error("Invalid Crown frame")}let w;const D=[];function be(){e.deleteSync(D.shift())}const we=a=>a.jam&&de>0&&de<4;function Bt(){cancelAnimationFrame(rt),rt=0,w=null}function Qt(){const a=w;if(rt=0,w=null,!he(a.s)||!a.s.ready||!a.s.under.isConnected||a.s.studyMove||e.isContextLost())return;for(;D.length&&e.clientWaitSync(D[0],0,0)!==e.TIMEOUT_EXPIRED;)be();const h=we(a.s)&&g.active.length?2:1;if(D.length>=h){Ft(a);return}try{bt&&!D.length&&rn(),Wt(a,!0)}catch(s){K(s)}}function Ft(a){const h=Tt&&(a.s.inkMotion&&!a.s.jam||a.s.sheetInk?.signature!==Ne);if(de>=64||a.s.studyMove||h){Bt();return}w=a,rt||(rt=requestAnimationFrame(Qt))}function Xt(a,h){if(h||!a.s.jam){if(!a.s.jam||!de||de===1&&!ot||de===64)for(;D.length;)be();de<64&&D.push(e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0))}Ft(a)}let on,At;function cn(a,h){if(a!==on){on=a,At=new Map;for(const[s,R]of a.entries()){const B=R.el?.dataset,b=+B?.s,d=+B?.f;!Number.isInteger(b)||!Number.isInteger(d)||R.el.classList.contains("m-was")||(At.has(b)||At.set(b,[]),At.get(b).push({index:s,f:d,k:R}))}for(const s of At.values())s.sort((R,B)=>R.f-B.f)}return At.get(h)}function Wt(a,h=!1){const{s,p:R,study:B,key:b,instances:d,mask:N,print:_,fieldStop:ee,reprint:G}=a,M=s.unit,F=s.W*M,v=s.H*M,x=1.85*Math.max(F,v),A=s===_t&&g.mode==="path-traced",C=b!==Ot||R.mask!==Lt||s!==_t;if(!h&&((!s.jam||C||!de)&&Bt(),de&&!C&&!G&&!Tt&&!Ee.length&&!g.active.length)){(a.strips||s.printChanged)&&Jt(a,[]),Ft(a);return}e.useProgram(Q.id),e.bindVertexArray(null),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST);const X=s.marks.map((O,te)=>te).sort((O,te)=>d[24*O+4]-d[24*te+4]);function k(O,te,ne,Xe,$e,ct,tt){const me=d[ne+2],_e=s.marks[X[te]],U=v*.5+($e-v*.5)*T,kt=ct+(!s.grip&&me<10&&d[ne+15]!==0&&d[ne+15]!==3?.096:.41)*me;O.set([Xe+kt*(.036+(F*.5-Xe)/x),U+kt*($+(v*.5-U)/x),me,_e.type],4*te),O.set([ct,tt,d[ne+4],d[ne+5]],1024+4*te)}let Ae=C;if(C){const O=s.marks.some(Et),te=X.filter(me=>!Et(s.marks[me])).map(me=>{const _e=24*me,U=s.marks[me];return[U.id,U.lab?.textContent,U.sub?.textContent,...d.subarray(_e+2,_e+6),...d.subarray(_e+12,_e+24)]}).join("|");Ae=!(O||pt)||te!==Kt||b!==Ot||s!==_t,Kt=te,pt=O,_t=s,Ot=b,Lt=R.mask;const ne=s.cw*s.ch,Xe=Math.max(1.5,window.devicePixelRatio||1),$e=s.jam&&!s.grip?Math.max(Xe/s.dpr,Math.sqrt(2e6/ne)):1,ct=Math.min(1,$e,Math.sqrt(6e6/ne));fn(Math.max(1,Math.round(s.cw*ct)),Math.max(1,Math.round(s.ch*ct))),e.uniform2f(r("extent"),F,v),e.uniform1i(r("count"),X.length),e.uniform1i(r("roomLights"),B.aperture[2]>0?3:2),e.uniform1f(r("night"),Number(s.night)),e.uniform1i(r("gripChart"),s.grip?1:0),e.uniform1f(r("keySide"),g.side),e.uniform1f(r("softGlaze"),Number(g.soft)),e.uniform1f(r("fillStops"),g.fill),e.uniform1f(r("unit"),M),e.uniform4fv(r("target"),B.aperture),e.uniform2fv(r("aim"),B.aim),e.uniform3fv(r("source"),B.source);let tt=0;for(const[me,_e]of X.entries()){const U=_e*24;k(pe,me,U,d[U+4],d[U+5],.6,0),Et(s.marks[_e])&&(pe[4*me+1]=-1e6),pe.set(d.subarray(U+12,U+16),2048+4*me),pe.set(d.subarray(U+16,U+20),3072+4*me),je.set(d.subarray(U+20,U+24),4*me),je.set(tn(s.marks[_e].id),1024+4*me),tt=Math.max(tt,d[U+2])}Yt=1.25*tt+4,e.bindBuffer(e.UNIFORM_BUFFER,Pe),e.bufferSubData(e.UNIFORM_BUFFER,0,je),e.uniform1f(r("zMax"),.6*tt+4),ve(J,pe,X.length),j.sig="",qe="",st={s,study:B,W:F,H:v,count:X.length,zMax:.6*tt+4},Ct=!0}if(!h&&(C||G||Tt)){const O=s.sheetInk?.signature;Ae&&(Ne=s.inkMotion&&!s.jam?null:O),Tt=!!(s.inkMotion||g.active.length||pt),Tt||(O!==Ne&&(Ae=!0),Ne=O)}(C||Ae||!h&&G)&&(i=null,Ge=null,et=!1,(C||Ae||!s.jam)&&(ot=0)),Ae&&(de=0,Ee=[]),e.viewport(0,0,oe,ce),S(1,N),S(2,_);const He=h||!de;if(He&&a.ensureDry(s,R),S(3,Te),S(4,Ce[3]),S(5,ee),S(14,Z),S(6,a.lens),S(8,ut[3]),S(10,Rt||Te),S(12,mt||Te),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,Ue||Re),S(9,it),e.bindBuffer(e.UNIFORM_BUFFER,P),He){e.uniform1f(r("reach"),Yt),e.bufferSubData(e.UNIFORM_BUFFER,0,pe),e.uniform1i(r("litCount"),0),vt(J,"base:"+Ot);const O=!de&&!Pt&&(g.active.length||ot),te=we(s)?524288:196608,ne=O||h&&g.active.length?Math.max(1,Math.floor(te/ce)):oe,Xe=Math.min(oe-ot,ne);if(Ke(de%2,1-de%2,de,1,[ot,0,Xe,ce]),ot+=Xe,ot<oe)return e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,re.width,re.height),Xt(a,!0),!O;ot=0,de++,de===2&&(S(4,Ce[3]),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,oe,ce),e.readBuffer(Qe[1]),S(8,ut[3]),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,oe,ce),e.readBuffer(Qe[0])),Gt([[0,0,oe,ce]])}const Y=Ee;Ee=[];const E=[];function Le(O,te,ne,Xe){E.push(O,te,ne,Xe);const $e=6*ne*oe/F,ct=6*ne*ce/v;Ee.push([Math.floor(O*oe/F-$e),Math.floor((v-te)*ce/v-ct),Math.ceil($e*2)+1,Math.ceil(ct*2)+1])}if(g.motionSpp=0,g.active.length||pt){W.set(pe);const O=[],te=[],ne=[],Xe=[];let $e=0,ct=!1,tt=.6;for(const[me,_e]of X.entries()){const U=_e*24,kt=d[U],$t=d[U+1],Ht=d[U+2];if(d[U+11]>0){const ht=4*O.length,Vt=g.material(s,s.marks[_e]).secondLamp;Vt?Be.set(Vt,ht):Be[ht+3]=0,O.push(me),te.push(d[U+8],d[U+9],d[U+10]),ne.push(d[U+11]),Xe.push(...tn(s.marks[_e].id))}const nt=s.marks[_e];if(!d[U+7]&&Math.abs(d[U+6]-.6)<1e-4&&!Et(nt)){if(kt===d[U+4]&&$t===d[U+5])continue;const ht=s.clay.positions.get(nt);if(ht.x===Math.fround(nt.x)&&ht.y===Math.fround(nt.y))continue}k(W,me,U,kt,$t,d[U+6],d[U+7]),tt=Math.min(tt,d[U+6]);const Nt=s.clay.positions.get(nt);(Nt.x!==Math.fround(nt.x)||Nt.y!==Math.fround(nt.y))&&(ct=!0);const sn=kt-d[U+4],ue=$t-d[U+5];$e=Math.max($e,Math.abs(sn));const Ve=Et(nt)?Ht:Ht+Math.hypot(sn,ue)/4.9,ft=Math.max(Et(nt)?.22:0,d[U+7],Math.abs(d[U+6]-.6),Math.hypot(sn,ue));Le(kt,$t,Ve,ft)}if(e.bufferSubData(e.UNIFORM_BUFFER,0,W),e.uniform1f(r("reach"),Yt+2*$e),e.uniform1f(r("lowest"),tt),e.uniform1i(r("litCount"),O.length),O.length&&(e.uniform1iv(r("emitters[0]"),O),e.uniform1fv(r("bulb[0]"),ne),e.uniform3fv(r("spectra[0]"),te),e.uniform4fv(r("secondLamps[0]"),Be),e.uniform2fv(r("lampPhase[0]"),Xe)),E.length){let U=function(ue){const Ve=Math.max(0,Math.min(ue,1));return Ve*Ve*(3-2*Ve)};const me=E.length;if(!s.grip&&a.shown!==_&&s.nibPoses?.size)for(const[ue,Ve]of s.nibPoses){const ft=cn(s.marks,ue),ht=ft?.find(St=>St.k.id===Ve.a.drive?.id)?.k,Vt=ft?.find(St=>St.f>Ve.f);if(!ht||!Vt)continue;const ln=24*Vt.index,hn=d[ln],dn=d[ln+1],un=d[ln+2];if(Math.hypot(hn-ht.x*M,dn-ht.y*M)>12*ht.M*M)continue;let pn=!1;for(let St=0;St<me;St+=4)Math.hypot(hn-E[St],dn-E[St+1])+1.2*un<4.9*E[St+2]&&(pn=!0);!pn&&E.length<4*256&&Le(hn,dn,.25*un,0)}nn=Ee.length,e.uniform1i(r("moving"),nn),Ee=zt(Ee),!Ae&&!h&&(E.length!==wt.length||E.some((ue,Ve)=>Ve%4!==3&&ue!==wt[Ve]))&&Gt(Y);const _e=[];for(let ue=0;ue<me;ue+=4){let Ve=0;for(let ft=0;ft<me;ft+=4){if(ue===ft)continue;const ht=Math.hypot(E[ue]-E[ft],E[ue+1]-E[ft+1]),Vt=.5*(E[ue+2]+E[ft+2]),ln=U((16-ht/Vt)/4);Ve+=Math.max(s.jam&&s.nib?.5:0,ln)*U(E[ft+3]/.055)}_e.push(U(1-Ve)*U((E[ue+3]-.055)/.1))}for(let ue=0;ue<_e.length;ue++)E[4*ue+3]=_e[ue];e.uniform4fv(r("regions[0]"),E);const kt=12*s.mMed*M,$t=(Math.ceil(kt*oe/F)+1)*(Math.ceil(kt*ce/v)+1),Ht=_e.some(ue=>ue>0)?Math.max(2,Math.min(12,Math.floor(18e5/$t))):2,nt=X.length+":"+me+":"+E.slice(0,me).map((ue,Ve)=>Ve%4===3?0:Math.round(ue*100)).join(",")+":"+Math.round(tt*1e3);nt!==j.sig&&(ve(j,W,X.length),j.sig=nt),vt(j,"posed:"+nt),S(2,a.shown);let Nt=ct?0:xt(E,me,O,ne,te,Xe,Ht,a.shown!==_,s);!Nt&&!ct&&(Nt=Ut(E,me,O,ne,te,Xe,Ht,a.shown!==_,s,Yt+2*$e,tt)),e.uniform1i(r("pairMode"),Nt);const sn=de>=2?-1:s.jam&&s.nib&&!Nt?-3:-2;for(const ue of Ee)Ke(2,(de-1)%2,sn,Ht,ue);Nt&&e.uniform1i(r("pairMode"),0),g.motionSpp=4*Ht}}!E.length&&!Ae&&!h&&Gt(Y),wt=E,Jt(a,C||Ae||h||G?null:Y.concat(Ee)),C&&(A?bt=!0:rn()),g.mode="path-traced",g.spp=4*de,Xt(a,He)}return g.traceLinkMs=performance.now()-o,Wt.deferDry=!0,Wt},Dt.crown={shader:`#version 300 es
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
uniform int marchSteps, bounces, branches, normalAxes, guideSteps, reliefTaps, roomLights;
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
vec3 hemisphere(vec3 n,bool primary,vec2 skySample){
  vec2 h=vec2(rand(),rand());
  if(primary)h=skySample;
  float az=h.x*6.283185,z=h.y*2.-1.;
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
uniform highp sampler2D probe;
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
// Preserve the cubic interpolation. Sampling between texel centres
// lets the hardware do the four-corner lookup in one operation.
uniform highp sampler2D lattice;
float valueNoise(vec2 p){
  vec2 f=fract(p);
  vec2 uv=(floor(p)+f*f*(3.-2.*f)+.5)/1024.;
  return textureLod(lattice,uv,0.).r-.5;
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
  if(night>.5){float span=max(extent.x,760.);return vec3(extent*vec2(.5+.14*keySide,.02),.78*span*dp);}
  return vec3(extent*.5,0.)+vec3(.69225*keySide,-.85486,1.)*(1e5*dp);
}
mat3 basis(){
  vec3 axis=windowCentre()-vec3(extent*.5,0.);
  vec3 normal=normalize(axis);
  vec3 right=normalize(cross(vec3(0.,1.,0.),normal));
  return mat3(right,cross(normal,right),normal);
}
vec2 lampSize(){
  if(night>.5)return vec2(.32*windowCentre().z);
  return vec2(.287,.206)*length(windowCentre()-vec3(extent*.5,0.));
}
// One sample per quarter on each axis. Rotate the whole set between
// batches, never between frames. A retraced ray keeps its original index.
vec2 quartet(vec2 phase,float index,vec2 stepUV){
  float batch=floor(index*.25);
  float i=index-4.*batch;
  // Reflect the jitter every other quarter. Every batch integrates a
  // linear slope exactly, even when the next batch is several beats away.
  vec2 r=4.*fract(phase+batch*stepUV);
  vec2 cell=mod(vec2(i,2.*i+floor(i*.5))+floor(r),4.);
  vec2 j=fract(r);
  return (cell+mix(j,1.-j,mod(cell,2.)))*.25;
}

// The opposite sample is the reflection through the pixel centre.
// Rotate the other pair through 90 degrees to cover all four quadrants.
vec2 cameraSample(vec2 phase,vec2 tile,int batch){
  vec2 offset=fract(phase+float(batch)*vec2(.75487767,.56984029));
  if(tile.x!=tile.y)offset=offset.yx;
  return (tile-.5)*offset;
}

// Both mappings have constant area density. The weight is relative to
// the old bounding rectangle, including its dark corners or mullion.
const float mullion=.047/.287;
float panelFraction(){
  return night>.5?pi*.25:1.-.5*mullion;
}
vec2 panelSample(vec2 uv,out float fraction){
  fraction=panelFraction();
  if(night>.5){
    float angle=pi*(uv.x+1.);
    return sqrt(.5*(uv.y+1.))*vec2(cos(angle),sin(angle));
  }
  const float left=-.091/.287;
  float x=(uv.x+1.)*fraction-1.;
  return vec2(x+mullion*step(left,x),uv.y);
}

// Invert the cumulative transmission on either side of a louvre.
// A .012 half-width core transmits t. The next .010 opens linearly.
float slat(float area,float t){
  float a=abs(area)-.012*t;
  float x=a<0.?abs(area)/t:.012+2.*a/(t+sqrt(t*t+200.*(1.-t)*max(a,0.)));
  return sign(area)*x;
}
const float stripArea=.8539*.248;
vec2 stripSample(vec2 uv){
  // Integrated width is .91 minus .034 of attenuation on each divider.
  float x=.8539*(.5+.5*uv.x);
  float across;
  if(x<.015)across=sqrt(.060*x)-.47;
  else if(x<.263)across=x-.455;
  else if(x<.28082)across=-.17+slat(x-.27191,.23);
  else if(x<.59682)across=x-.42882;
  else if(x<.61090)across=.19+slat(x-.60386,.12);
  else if(x<.83890)across=x-.39890;
  else across=.47-sqrt(max(0.,.060*(.8539-x)));
  float y=.124*abs(uv.y);
  return vec2(across,sign(uv.y)*(y<=.114?y:.134-sqrt(max(0.,.040*(.124-y)))));
}
vec3 stripColour(){
  return mix(vec3(16.2,16.0,15.5),vec3(14.0,12.8,11.4),night);
}
// Reflections see the same linear ramps that stripSample integrates.
vec3 strip(vec3 dir){
  vec3 horizon=normalize(vec3(keySide,-.89,.93));
  vec3 tangent=normalize(cross(horizon,vec3(0.,0.,1.)));
  vec2 glass=vec2(dot(dir,tangent),dot(dir,cross(tangent,horizon)));
  vec2 edge=clamp((vec2(.47,.134)-abs(glass))/vec2(.03,.020),0.,1.);
  float pane=step(.74,dot(dir,horizon))*edge.x*edge.y;
  pane*=.12+.88*clamp((abs(glass.x-.19)-.012)/.010,0.,1.);
  pane*=.23+.77*clamp((abs(glass.x+.17)-.012)/.010,0.,1.);
  return pane*stripColour();
}

vec3 windowRadiance(vec2 uv){
  if(night>.5)return length(uv)<=1.?(21.*.30*.30/(.32*.32))*vec3(1.,.935,.865):vec3(0.);
  float slope=uv.x*.287;
  if(max(abs(uv.x),abs(uv.y))>1.||(slope>-.091&&slope<-.044))return vec3(0.);
  return (9.*.178/.206)*vec3(.94,.966,1.);
}
// The camera samples a visible GGX normal. The window and strip sample
// directions on their own emitting areas. Evaluate both densities per
// solid angle, so a bright spot reached either way only contributes once.
float coatResponse(vec3 V,vec3 N,vec3 L,vec3 H,float alpha,float f0,out float pdf){
  float nv=dot(N,V),nl=dot(N,L);
  pdf=0.;
  if(nv<=0.||nl<=0.)return 0.;
  nv=max(nv,.0001);
  nl=max(nl,.0001);
  float a=alpha*alpha,nh=clamp(dot(N,H),0.,1.);
  float q=1.-nh*nh*(1.-a);
  float gv=sqrt(1.+a*(1./(nv*nv)-1.));
  float gl=sqrt(1.+a*(1./(nl*nl)-1.));
  pdf=a/(2.*pi*q*q*nv*(1.+gv));
  return (f0+(1.-f0)*pow(clamp(1.-dot(V,H),0.,1.),5.))*(1.+gv)/(gv+gl);
}

// Balance heuristic. Express the fraction for the coat sample here.
// For the light sample the BRDF times cosine includes that same coat
// density, so both estimators use the ratio below with coatResponse.
float coatShare(float coatPDF,float lightPDF){
  return coatPDF/max(1.e-8,coatPDF+lightPDF);
}
float stripDensity(float axial,vec3 radiance){
  return axial*(radiance.r/stripColour().r)/stripArea;
}
vec3 reflectedStrip(vec3 d,float pdf){
  vec3 light=strip(d);
  float axial=max(0.,dot(d,normalize(vec3(keySide,-.89,.93))));
  return light*coatShare(pdf,stripDensity(axial,light));
}

vec3 roomLight(vec3 p,vec3 d,float pdf){
  mat3 axes=basis();
  float toward=dot(d,axes[2]);
  if(toward<.00001)return vec3(0.);
  vec3 fromCentre=p-windowCentre();
  float t=-dot(fromCentre,axes[2])/toward;
  if(t<=0.)return vec3(0.);
  
  vec2 span=lampSize();
  float density=t*t/(4.*panelFraction()*span.x*span.y*toward);
  return windowRadiance((transpose(axes)*(fromCentre+t*d)).xy/span)*coatShare(pdf,density);
}

vec3 studio(vec3 dir){
  vec2 uv=vec2(atan(dir.y,-keySide*dir.x)/(2.*pi)+.48,acos(clamp(dir.z,-1.,1.))/pi);
  vec3 hdr=textureLod(probe,uv,0.).rgb;
  
  // Flag the brightest downlights. The main source is sampled explicitly.
  vec3 light=min(hdr,vec3(3.5))*vec3(.65,.67,.72)+vec3(.035,.04,.048);
  // Cool light from the open side of the room, visible to bounced rays too.
  float flag=(1.-smoothstep(.018,.044,abs(dir.z-.219)))*
             (1.-smoothstep(.30,.46,abs(dir.y+.22)))*step(.1,-keySide*dir.x);
  return light*mix(vec3(1.),vec3(.24,.28,.36),night)+vec3(1.8,2.1,2.55)*flag;
}

vec3 microReflection(vec3 V,vec3 N,float alpha,vec2 u,float f0,out float weight,out float pdf){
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
  weight=coatResponse(V,N,L,H,alpha,f0,pdf);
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

vec3 castFrom(int j,int id,vec3 ro,vec3 n,vec3 albedo,float ink,vec2 u,out vec4 shadow){
  shadow=vec4(0.);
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
  if(z>=lowest-.01)shadow=vec4(d,limit);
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
vec3 sideCast(int j,int id,vec3 p,vec3 n,vec3 V,vec3 clay,float rough,float coat,vec2 u,out vec4 shadow){
  shadow=vec4(0.);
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
  // The direct lighting loop tests the nearest surface along this path.
  shadow=vec4(L,(d+.022)*k.z);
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
    // A ground shoulder scatters strongest around the seat. Keep the
    // outer pool softer without narrowing the rays that reach other clay.
    float side=mix(1.12+.25*grazing,2.46+1.57*grazing,night)
              *mix(1.08,.78,smoothstep(.20,1.30,gap));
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
// Uncoated stock, in sheet coordinates. The coarse variation is the
// clumping of the pulp. Two finer, differently oriented fibre families
// interrupt it. The same relief drives the normal and the ink transfer.
float paperHeight(vec2 uv){
  vec2 p=mat2(.811,.585,-.585,.811)*uv;
  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;
  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));
  return .18*valueNoise(p*vec2(.079,.125))+.31*valueNoise(p*.62)+
         .35*valueNoise(v*2.85)+.41*lay+.23*valueNoise(p*8.4)+.10*valueNoise(uv*17.);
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
  // On charcoal, clamping R, G and B separately turns cobalt into cyan
  // and clips vermilion. Limit the whole pigment by its strongest band.
  // Keep the established white point of neutral lettering and rules.
  vec3 ratio=dye/stock;
  float colour=night*smoothstep(.14,.30,saturation);
  float ceiling=24.+8.*colour;
  float peak=max(ratio.r,max(ratio.g,ratio.b));
  ratio*=mix(1.,min(1.,ceiling/max(peak,.001)),colour);
  vec3 density=-log(clamp(ratio,vec3(.002),vec3(ceiling)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}
vec3 stockColour(){
  return mix(vec3(.80,.735,.643),vec3(.0145,.0140,.0132),night);
}
vec3 printResponse(vec4 mark,float relief){
  // Ink bridges the low points imperfectly. Keep dry gaps modest even
  // for fine fret numbers. The rest of the tooth enters optical dot gain.
  float dry=smoothstep(.09,.49,-relief);
  // A fibre can lift only a fraction of the ink at its own location.
  // Subtracting a fixed amount punched holes in thin rules and serifs.
  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a);
  mark.a*=1.-.055*dry-.21*lift;
  return absorption(mark,.94+.26*relief,mix(vec3(.80,.735,.643),vec3(.021,.020,.019),night));
}

float kiln(vec2 q){
  return .55*valueNoise(q*5.)+.29*valueNoise(q*13.7)+.36*valueNoise(q*32.1)+
    .28*valueNoise(q*83.)+.21*valueNoise(q*138.);
}
// Mapped porcelain is partly transmitting. Its thin coloured skin sits
// above a dark cavity, so only a fraction of the room light returns.
// Reserve the polished reflection and the lettering for their own paths.
vec3 firedSurface(vec3 pigment,bool opaqueCut){
  return pigment*(opaqueCut?mix(.40,.33,night):.76);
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
  vec3 ambientTint=gripChart?vec3(.52,.46,.40):vec3(.18,.165,.15);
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
    // Chart numerals sit closer to the edge and keep their own exposure.
    if(gripChart)body*=mix(.76,1.,smoothstep(.22,.82,radius))*(1.-.34*rimSeat);
    else{
      // The seat follows the engraving. Leave the clear openings between
      // strokes exposed to the full diffuser, including the centre.
      float transmission=mix(1.,.012,smoothstep(.012,.158,shortWalk));
      if(decorated||k.w==1.25){
        // Pale mapped glazes and green transmit more visible light. Sample
        // the wider seat in four directions to keep fine strokes distinct
        // on either side of a split, independent of the glyph's mip grid.
        vec2 dx=vec2(.13*texel.x,0.),dy=vec2(0.,.13*texel.y);
        float coverage=.25*(textureLod(glyphs,uv+dx,lod).b+textureLod(glyphs,uv-dx,lod).b+
                            textureLod(glyphs,uv+dy,lod).b+textureLod(glyphs,uv-dy,lod).b);
        transmission=mix(1.,.006,smoothstep(.004,.094,coverage));
      }
      float strength=decorated&&!outlineOnly?mix(1.82,1.32,night):1.32;
      // Blue absorbs more of the warm centre as the filament cools.
      if(!decorated&&k.w==0.)strength*=1.+.22*(1.-smoothstep(.2,.66,radius));
      body*=strength*transmission;
    }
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
vec3 path(vec2 point,vec2 jitter,vec2 stratum,vec2 specSample,vec2 castSample,vec2 skySample){
  vec2 tilt=vec2(.036,tiltY);
  vec2 sheet=point+jitter;
  sheet.y=extent.y*.5+(sheet.y-extent.y*.5)*length(vec2(1.,tiltY));
  
    float focus=1.85*max(extent.x,extent.y);
    vec3 eye=vec3(extent*.5+tilt*focus,focus);
    vec3 rd=normalize(vec3(sheet,0.)-eye);
    vec3 ro=vec3(sheet,0.)+rd*(90./rd.z);
vec3 throughput=vec3(1.),radiance=vec3(0.);
  vec3 specP=ro,specD=rd;
  float specW=0.,specPDF=0.;
  for(int branch=0;branch<branches;branch++){
    for(int depth=branch;depth<bounces;depth++){
      float distanceToHit=1000.;
      int id=intersect(ro,rd,distanceToHit,false);
      if(id==-2){
        vec3 light=mix(studio(rd),vec3(.251,.204,.192),.68*(1.-night))+night*fillStops*vec3(.28,.265,.25);
        if(branch==1&&depth==1)light+=roomLight(ro,rd,specPDF)+reflectedStrip(rd,specPDF);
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
        float fibre=0.;
        vec2 dh=vec2(0.);
        // Centre and four taps of the same fibre relief.
        for(int tap=0;tap<reliefTaps;tap++){
          vec2 shift=tap==0?vec2(0.):(tap<3?vec2(1.,0.):vec2(0.,1.))*(tap%2==1?1.:-1.);
          float level=paperHeight(pulpPoint-.038*shift);
          if(tap==0)fibre=level;
          else dh+=shift*level;
        }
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
        if(vermilion)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.30,.252,.237),vec3(.233,.064,.050),night));
        else if(!ivory&&k.w!=1.)base=(pow(paint[id].rgb,vec3(2.2))*mix(vec3(.42,.47,.50),vec3(.164,.188,.232),night));
        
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
        if(reverse&&night>.5)letter*=.24;
        letter*=1.+.10*fired+.12*grainDepth;
        vec3 diffuseFace=ivory?firedSurface(base,reverse):base;
        if(kind==6.&&!gripChart)diffuseFace*=outlineReturn(xy);
        // Keep a denser layer of blue and green slip under the engraving
        // where the overhead softbox otherwise desaturates the centre.
        if(!ivory&&!dark)diffuseFace*=1.-(vermilion?.14:.42)*night*(1.-smoothstep(.32,.68,length(xy)));
        if(!reverse&&(kind==4.||kind==5.))diffuseFace*=1.-.50*(1.-smoothstep(.32,.68,length(xy)));
        albedo=mix(diffuseFace,letter,cut)*(1.-.39*wall);
        if(ivory&&reverse&&!chip)
          emission=backingFill(base,fillStops,inset)*(1.-cut)*(1.-.39*wall);
        // Weak continuous backlight within the white inlay. This moves
        // with the recess even at the darker end of the reading lamp.
        if(!reverse)emission=cut*vec3(.29,.278,.256)*(1.-.24*wall);
        
    float satinFace=smoothstep(.090,.275,inset);
        float textureWidth=clamp(.5+.9*fired-.38*grainDepth,.0,1.);
        rough=mix(mix(.011,.018,textureWidth),mix(.110,.148,textureWidth),satinFace);
        rough=mix(rough,.165,softGlaze)+.033*wall;
        glaze=.041285; matte=mix((gripChart?.92:.84)*satinFace,1.,cut);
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
        specD=microReflection(-rd,n,rough,specSample,glaze,specW,specPDF);
        specP=ro; specW*=1.-.96*matte;
        albedo*=1.-specW;
        emission*=1.-specW;
      }
      radiance+=throughput*emission;
      vec2 uv=2.*(depth==0?stratum:vec2(rand(),rand()))-1.;
      // Share a single visibility query in the compiled program. Still
      // trace every source, including the projector in guided studies.
      vec3 roomGain=target.z>0.?ambient():vec3(1.);
      for(int light=0;light<roomLights+2*litCount;light++){
        vec3 d,incident,lightValue;
        float limit,lightPDF;
        // A disk samples free space. A side ray must meet its own guide
        // first. Carry that distinction through the common intersection.
        int expected=-2;
        if(light>=roomLights){
          int j=(light-roomLights)/2;
          vec2 u=fract(castSample+lampPhase[j]);
          vec4 shadow;
          if((light-roomLights)%2==0){
            incident=castFrom(j,id,ro,n,albedo,ink,u,shadow);
          }else{
            incident=sideCast(j,id,ro,n,-rd,albedo,rough,glaze*(1.-matte),u,shadow);
            expected=emitters[j];
          }
          if(!any(greaterThan(incident,vec3(0.))))continue;
          incident*=diffuser;
          limit=shadow.w;
          d=shadow.xyz;
        }else if(light==0){
          vec3 axisLight=normalize(vec3(keySide,-.89,.93));
          vec3 side=normalize(cross(axisLight,vec3(0.,0.,1.)));
          vec2 disk=stripSample(uv);
          float axial=sqrt(1.-dot(disk,disk));
          d=axisLight*axial+side*disk.x+cross(side,axisLight)*disk.y;
          limit=1.e4;
          lightValue=strip(d);
          lightPDF=stripDensity(axial,lightValue);
          incident=albedo*stripColour()*(stripArea/(pi*axial));
        }else if(light==1){
          float fraction;
          vec2 pt=panelSample(uv,fraction);
          vec2 halfSpan=lampSize();
          mat3 axes=basis();
          vec3 v=windowCentre()+axes*vec3(halfSpan*pt,0.)-ro;
          float r=length(v);
          limit=r-.012;
          d=v/r;
          float geom=4.*fraction*halfSpan.x*halfSpan.y*max(0.,dot(d,axes[2]))/(pi*r*r);
          lightValue=windowRadiance(pt);
          lightPDF=1./max(1.e-8,pi*geom);
          incident=albedo*geom*lightValue;
        }else{
          vec3 axisDir=axis(),across=normalize(cross(vec3(0.,1.,0.),axisDir));
          float angle=2.*pi*stratum.x;
          vec3 offset=across*cos(angle)+cross(axisDir,across)*sin(angle);
          vec3 ray=source-ro+.16*source.z*sqrt(stratum.y)*offset;
          vec3 fp=footprint(ro,ray);
          if(max(fp.x,max(fp.y,fp.z))<=.001)continue;
          limit=length(ray)-.016;
          d=normalize(ray);
          vec3 response=surfaceBRDF(n,-rd,d,albedo,rough,glaze*(1.-matte),.16);
          // The prepared projector was calibrated on lighter charcoal.
          // Match its paper luminance at the centre of the study, including
          // ink under the beam. Leave daylight and the glaze key alone.
          float paperGain=id<0?mix(1.,2.45,night):1.;
          incident=response*fp*paperGain*solidAngle(ray)*keyLight()*exp2(.125*night)*(4.*pi);
        }
        if(light<roomLights){
          float cosine=dot(n,d);
          if(cosine<=0.)continue;
          incident*=cosine;
          if(light<2){
            if(depth==0&&glaze>0.){
              float pdf;
              float weight=coatResponse(-rd,n,d,normalize(d-rd),rough,glaze,pdf);
              incident+=lightValue*((1.-.96*matte)*weight*coatShare(pdf,lightPDF));
            }
            incident*=roomGain;
          }
        }
        // A disk below every piece has no possible blocker (limit zero).
        if(limit==0.||intersect(ro,d,limit,expected==-2)==expected)
          radiance+=throughput*incident;
      }
      rd=hemisphere(n,depth==0,skySample);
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
  seed=(uint(p.x)*1973u+uint(p.y)*9277u+31337u)|1u;
  vec2 A=vec2(rand(),rand()),B=vec2(rand(),rand()),C=vec2(rand(),rand()),D=vec2(rand(),rand()),E=vec2(rand(),rand());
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
    rand();rand(); vec2 sub=cameraSample(E,tile,max(pass,0)+i/4);
    // Pixel-scrambled, progressive two-dimensional sample sets. Keep
    // independent phases for the panel, the glaze and underlight.
    float index=float(max(pass,0)*4*batches+i);
    
    vec2 light=quartet(A,index,vec2(.75487767,.56984029));
    
    vec2 coat=quartet(B,index,vec2(.43015971,.75487767));
    vec2 lampUV=fract(C+index*vec2(.61803399,.41421356));
    
    float before=paperWeight;
    vec3 sampleLight=path(point,sub*extent/resolution,light,coat,lampUV,quartet(D,index,vec2(.56984029,.24512233)));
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
  return pigment*(opaqueCut?mix(.40,.33,night):.76);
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
  vec3 ambientTint=gripChart?vec3(.52,.46,.40):vec3(.18,.165,.15);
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
    // Chart numerals sit closer to the edge and keep their own exposure.
    if(gripChart)body*=mix(.76,1.,smoothstep(.22,.82,radius))*(1.-.34*rimSeat);
    else{
      // The seat follows the engraving. Leave the clear openings between
      // strokes exposed to the full diffuser, including the centre.
      float transmission=mix(1.,.012,smoothstep(.012,.158,shortWalk));
      if(decorated||k.w==1.25){
        // Pale mapped glazes and green transmit more visible light. Sample
        // the wider seat in four directions to keep fine strokes distinct
        // on either side of a split, independent of the glyph's mip grid.
        vec2 dx=vec2(.13*texel.x,0.),dy=vec2(0.,.13*texel.y);
        float coverage=.25*(textureLod(glyphs,uv+dx,lod).b+textureLod(glyphs,uv-dx,lod).b+
                            textureLod(glyphs,uv+dy,lod).b+textureLod(glyphs,uv-dy,lod).b);
        transmission=mix(1.,.006,smoothstep(.004,.094,coverage));
      }
      float strength=decorated&&!outlineOnly?mix(1.82,1.32,night):1.32;
      // Blue absorbs more of the warm centre as the filament cools.
      if(!decorated&&k.w==0.)strength*=1.+.22*(1.-smoothstep(.2,.66,radius));
      body*=strength*transmission;
    }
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
  vec4 paint=fieldAt(skin,tex,night>.5?vec2(5.,2.):view);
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
    vec2 pq=(pos-vec2(.36,.06))/vec2(.62,.95);float sculpt=1./(1.+.72*dot(pq,pq));
    incoming=vec3(.58,.55,.51)*(.66+.42*sculpt)-(.6-fill)*vec3(.24,.22,.20);
    incoming=max(vec3(.12),incoming);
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
      vec3 L=normalize(vec3(.45*side,-.58,.86));
      reflection+=.82*glazeBRDF(N,V,L,.11);
      shade*=.60+.52*max(0.,dot(N,L));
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
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.30,.252,.237),vec3(.233,.064,.050),night));
    base=max(vec3(0.),base+body*(surface-vec3(.37,.017,.015))/.353);
    // Match the continuous fill behind Crown's clear inserts.
    inscription=vec3(.98,.935,.85)+vec3(.12,.112,.098)/max(incoming,vec3(.23));
  }else if(kind==0&&(stone.w==1.||stone.w==3.)){
    // Recover the diffuse dye from the baked red square (stone.w==1) or blue hexagon (stone.w==3).
    vec3 oldDye=stone.w==1.?vec3(.37,.017,.015):vec3(.014,.061,.284);
    float diffuse=stone.w==1.?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.42,.47,.50),vec3(.164,.188,.232),night));
    base=max(vec3(0.),base+diffuse*(surface-oldDye));
  }
  if(night>.5 && kind==0 && stone.w!=0.){
    // Separate the diffuse return from the baked specular peak. Give the
    // rounded edges the same softbox as slate, even outside the key light.
    vec3 L=normalize(vec3(.45*side,-.58,.86));
    float falloff=.68+.42*max(0.,dot(N,L));
    vec3 diffuse=surface*shade*falloff*(.52+.58*incoming);
    base=.16*base+.84*diffuse+.92*glazeBRDF(N,V,L,mix(.095,.22,satin));
    base+=surface*.26*exp(-abs(edgeDepth-.083)*38.);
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
  if(kind==0&&night>.5&&!negative){
    name=max(name,vec3(.86,.818,.72)*(1.-.11*lip));
    if(stone.w==1.||stone.w==3.)base*=1.-.42*(1.-smoothstep(.32,.68,length(xy)));
  }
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
  // On charcoal, clamping R, G and B separately turns cobalt into cyan
  // and clips vermilion. Limit the whole pigment by its strongest band.
  // Keep the established white point of neutral lettering and rules.
  vec3 ratio=dye/stock;
  float colour=night*smoothstep(.14,.30,saturation);
  float ceiling=24.+8.*colour;
  float peak=max(ratio.r,max(ratio.g,ratio.b));
  ratio*=mix(1.,min(1.,ceiling/max(peak,.001)),colour);
  vec3 density=-log(clamp(ratio,vec3(.002),vec3(ceiling)));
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
`,tooth:`#version 300 es
precision highp float;
uniform vec2 screen,extent;
uniform float tiltY;
out float height;
// Preserve the cubic interpolation. Sampling between texel centres
// lets the hardware do the four-corner lookup in one operation.
uniform highp sampler2D lattice;
float valueNoise(vec2 p){
  vec2 f=fract(p);
  vec2 uv=(floor(p)+f*f*(3.-2.*f)+.5)/1024.;
  return textureLod(lattice,uv,0.).r-.5;
}
// Uncoated stock, in sheet coordinates. The coarse variation is the
// clumping of the pulp. Two finer, differently oriented fibre families
// interrupt it. The same relief drives the normal and the ink transfer.
float paperHeight(vec2 uv){
  vec2 p=mat2(.811,.585,-.585,.811)*uv;
  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;
  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));
  return .18*valueNoise(p*vec2(.079,.125))+.31*valueNoise(p*.62)+
         .35*valueNoise(v*2.85)+.41*lay+.23*valueNoise(p*8.4)+.10*valueNoise(uv*17.);
}

void main(){
  // Map the display pixel to the same fixed point on the inclined sheet
  // used by paper hits in the path tracer. Plate coordinates run down.
  vec2 uv=gl_FragCoord.xy/screen;
  vec2 xy=vec2(uv.x,.5+(.5-uv.y)*length(vec2(1.,tiltY)))*extent;
  height=paperHeight(.58*xy);
}
`,expose:`#version 300 es
precision highp float;
uniform highp sampler2D frame, printInk, paperShare, tooth;
uniform vec2 screen,extent;
uniform float night;
out vec4 color;

vec3 absorption(vec4 ink,float fibre,vec3 stock){
  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));
  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);
  // The meniscus wicks along the existing paper relief. A partly
  // covered edge picks up the grain, a full stroke keeps its silhouette.
  // Use the same sheet-locked fibre for the cast, reflection and print.
  float wick=.069+.74*tooth;
  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);
  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  // On charcoal, clamping R, G and B separately turns cobalt into cyan
  // and clips vermilion. Limit the whole pigment by its strongest band.
  // Keep the established white point of neutral lettering and rules.
  vec3 ratio=dye/stock;
  float colour=night*smoothstep(.14,.30,saturation);
  float ceiling=24.+8.*colour;
  float peak=max(ratio.r,max(ratio.g,ratio.b));
  ratio*=mix(1.,min(1.,ceiling/max(peak,.001)),colour);
  vec3 density=-log(clamp(ratio,vec3(.002),vec3(ceiling)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}
vec3 stockColour(){
  return mix(vec3(.80,.735,.643),vec3(.0145,.0140,.0132),night);
}
vec3 printResponse(vec4 mark,float relief){
  // Ink bridges the low points imperfectly. Keep dry gaps modest even
  // for fine fret numbers. The rest of the tooth enters optical dot gain.
  float dry=smoothstep(.09,.49,-relief);
  // A fibre can lift only a fraction of the ink at its own location.
  // Subtracting a fixed amount punched holes in thin rules and serifs.
  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a);
  mark.a*=1.-.055*dry-.21*lift;
  return absorption(mark,.94+.26*relief,mix(vec3(.80,.735,.643),vec3(.021,.020,.019),night));
}


vec3 wetDye(vec2 q,float phase,vec3 dye,float grain,out float edge){
  float settle=smoothstep(.04,.94,phase);
  vec2 spot=q-vec2(-.48+.39*settle,.77+.026*grain);
  spot=vec2(dot(spot,vec2(.86,.51)),dot(spot,vec2(-.51,.86)));
  edge=exp(-dot(spot*vec2(3.6,22.),spot))*(1.-settle)*(1.+.18*grain);
  // Keep the musical colour. Clear binder reads a little cooler while
  // wet, then the warm neutral pigment shows through.
  vec3 body=dye*mix(vec3(.96,1.025,1.08),vec3(1.,.96,.91),settle);
  return body*(.964+.034*grain);
}
uniform int wetCount;
uniform vec4 wetStop[8],wetColour[8];
uniform vec2 wetGauge[8];
// Change in sheet radiance. The dry impression already includes paper
// between the fibres, so exchange only the part occupied by the dye.
vec3 wetPaper(vec2 p,float coverage,vec3 dry,float night,float fibre,float whiteGain,
              sampler2D plate,vec2 uv,vec2 pitch){
  vec3 sum=vec3(0.);
  for(int i=0;i<8;i++){
    if(i>=wetCount)break;
    vec4 stop=wetStop[i], paint=wetColour[i];
    float r=abs(stop.z);
    vec2 q=(p-stop.xy)/r;
    if(max(abs(q.x),abs(q.y))>2.2)continue;
    float edge;
    // Wet and dry deposits follow the same sheet. The binder gathers
    // in hollows and breaks up at the tips of the raised fibres.
    float grain=clamp(fibre*1.6,-1.,1.);
    vec3 dye=wetDye(vec2(q.x,-q.y),stop.w,paint.rgb,grain,edge);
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
    float scatter=(1.-coverage)*spread*(1.+.24*grain);
    // At noon a pale lamp alone clips against the stock. Fluorescence
    // absorbs short wavelengths and returns light in the dye's band.
    float power=max(paint.r,max(paint.g,paint.b));
    float activeDye=power/(.38+.68*power);
    vec3 hue=dye/max(.001,power);
    vec3 day=hue*(paint.a==1.?vec3(1.02,.27,.064):hue);
    // A thin, clear shoulder reflects the light already reaching the
    // stroke. Keep this glint off the surrounding paper and counters.
    vec3 sheen=vec3(.10,.093,.084)+.21*clamp(dry,0.,1.);
    vec3 source=mix(day,1.55*hue,night)+edge*sheen;
    vec3 loss=dry*mix(vec3(.78),vec3(.24),night);
    vec3 bounce=mix(day*.94-dry*(1.-min(day,vec3(1.)))*.36,hue*.37,night);
    // The traced white ink starts brighter on charcoal. Give the solid
    // letter and its outline matching headroom without raising the halo.
    float charge=paint.a==1.&&stop.z>0.?whiteGain*cover:0.;
    sum+=activeDye*((source-loss)*cover*(1.+charge)+bounce*scatter);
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
  vec2 plate=vec2(uv.x,1.-uv.y),p=plate*extent;
  vec4 ink=textureLod(printInk,plate,0.);
  vec3 light=traced.rgb;
  // Bare paper only needs a material lookup near an active ink mark.
  bool wet=false;
  for(int i=0;i<8;i++){
    if(i>=wetCount)break;
    vec2 d=abs(p-wetStop[i].xy);
    if(max(d.x,d.y)<=2.2*abs(wetStop[i].z)){wet=true;break;}
  }
  if(ink.a>.0001 || wet){
    float relief=texelFetch(tooth,ivec2(gl_FragCoord.xy),0).r;
    vec3 dye=ink.a>.0001?printResponse(ink,relief):vec3(1.);
    vec3 sheet=paperLight(uv,light);
    light=(light-sheet)+sheet*dye;
    if(wet){
      vec3 visible=sheet/max(traced.rgb,vec3(.00001));
      light+=visible*wetPaper(p,ink.a,traced.rgb*dye,night,relief,1.65*night,printInk,plate,1./extent);
    }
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
`},Dt.charts=function(y,e,re){"use strict";const Se=new Set,se=new Map;let m;function g(K,L){K.gripError||(K.gripError=String(L),Se.clear(),console.warn("Folio is using standard chart lighting",L),queueMicrotask(()=>K.refreshSurfaces?.()))}function he(K){const L=document.createElement("canvas"),l=L.getContext("webgl2",{alpha:!0,premultipliedAlpha:!1,depth:!1,antialias:!1});if(!l?.getExtension("EXT_color_buffer_float"))throw Error("Missing linear plate");L.addEventListener("webglcontextlost",T=>{T.preventDefault(),g(K,"Chart context lost")});function De(T){const r=l.createProgram();for(const[le,pe]of[[l.VERTEX_SHADER,e.vertex],[l.FRAGMENT_SHADER,T]]){const W=l.createShader(le);l.shaderSource(W,pe),l.compileShader(W),l.attachShader(r,W),l.deleteShader(W)}l.linkProgram(r);const P={};return{id:r,at:le=>le in P?P[le]:P[le]=l.getUniformLocation(r,le)}}const ge=De(re.dye),ke=De(e.chart),ze=De(re.film.replace("300 es",`300 es
#define CHART`).replaceAll("negative","plate"));function xe(T=!1){const r=l.createTexture();l.bindTexture(l.TEXTURE_2D,r),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR);for(const P of[l.TEXTURE_WRAP_S,l.TEXTURE_WRAP_T])l.texParameteri(l.TEXTURE_2D,P,T?l.REPEAT:l.CLAMP_TO_EDGE);return r}function Me(T,r){if(se.has(T))return se.get(T);se.set(T,null),fetch(y.files[T]).then(P=>{if(!P.ok)throw Error("Missing "+T);return new Response(P.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()}).then(P=>{if(K.gripError)return;if(P.byteLength!==r[0]*r[1]*4)throw Error("Invalid "+T);const le=xe(T==="fibre");l.texImage2D(l.TEXTURE_2D,0,l.RGBA8,...r,0,l.RGBA,l.UNSIGNED_BYTE,new Uint8Array(P)),se.set(T,le);for(const pe of Se)pe.ready&&pe.pcTrace&&pe.host.isConnected&&(pe.valid=null,pe.schedule(!1));Se.clear()}).catch(P=>g(K,P))}const o=l.createFramebuffer(),Q=xe(),f=xe(),n=xe(),c=xe(),t=new Float32Array(64),u=new Float32Array(64),q=new Float32Array(32);let I,fe=!1;function $(T,r,P,le){l.activeTexture(l.TEXTURE0+P),l.bindTexture(l.TEXTURE_2D,le),l.uniform1i(T.at(r),P)}return(T,r,P)=>{const le=Me("fibre",y.fibre),pe=Me((T.night?"night":"day")+"-light",y.light);if(!le||!pe)return Se.add(T),!1;if(!fe){for(const{id:Z}of[ge,ke,ze])if(!l.getProgramParameter(Z,l.LINK_STATUS))throw Error([l.getProgramInfoLog(Z),...l.getAttachedShaders(Z).map(Te=>l.getShaderInfoLog(Te))].join(" "));fe=!0}const{cw:W,ch:je,unit:Pe,under:S}=T;if(l.bindFramebuffer(l.FRAMEBUFFER,o),L.width!==W||L.height!==je||!I){L.width=W,L.height=je,l.viewport(0,0,W,je);for(const Z of[n,c])if(l.bindTexture(l.TEXTURE_2D,Z),l.texImage2D(l.TEXTURE_2D,0,l.RGBA16F,W,je,0,l.RGBA,l.HALF_FLOAT,null),l.texParameteri(l.TEXTURE_2D,l.TEXTURE_MIN_FILTER,l.LINEAR_MIPMAP_LINEAR),l.framebufferTexture2D(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,Z,0),l.checkFramebufferStatus(l.FRAMEBUFFER)!==l.FRAMEBUFFER_COMPLETE)throw Error("Invalid chart plate")}if(I!==r.ink||r.dirty){for(const[Z,Te]of[[Q,r.ink],[f,r.mask]])l.bindTexture(l.TEXTURE_2D,Z),l.texImage2D(l.TEXTURE_2D,0,l.RGBA,l.RGBA,l.UNSIGNED_BYTE,Te);I=r.ink,r.dirty=!1}function Ze(Z,Te){l.framebufferTexture2D(l.FRAMEBUFFER,l.COLOR_ATTACHMENT0,l.TEXTURE_2D,Te,0),l.useProgram(Z.id),$(Z,"fibre",1,le),l.uniform2f(Z.at("extent"),T.W*Pe,T.H*Pe),l.uniform2f(Z.at("pixels"),W,je),l.uniform1f(Z.at("night"),+T.night)}if(P.length){t.fill(0);for(const{k:Z,I:Te,phase:dt}of P){const ye=Number(Z.id.slice(1));if(!(ye>=0&&ye<16)||Z.type>2)continue;const it=window.IntervalFolioLit.chartDye(Z,T.night);for(let at=0;at<3;at++)t[4*ye+at]=Te*it[at];t[4*ye+3]=T.night?1:Z.type===2?.27:.21,q[2*ye]=Z.type,q[2*ye+1]=Z.sw/(2*Z.M),u[4*ye]=Z.x*Pe,u[4*ye+1]=(T.H-Z.y)*Pe,u[4*ye+2]=Z.M*Pe,u[4*ye+3]=dt}Ze(ge,c),$(ge,"separation",0,f),l.uniform4fv(ge.at("radiance[0]"),t),l.uniform4fv(ge.at("stops[0]"),u),l.uniform2fv(ge.at("pens[0]"),q),l.drawArrays(l.TRIANGLES,0,3)}Ze(ke,n),$(ke,"printInk",0,Q),$(ke,"illumination",2,pe),$(ke,"typePlate",4,f),$(ke,"emitted",3,c),P.length&&l.generateMipmap(l.TEXTURE_2D);const{at:Fe}=ke;return l.uniform1i(Fe("sounding"),P.length?1:0),l.uniform1f(Fe("side"),K.side),l.uniform1f(Fe("fill"),K.fill),l.uniform4fv(Fe("page"),T.vp||[0,0,T.W,T.H]),l.uniform1f(Fe("pageUnit"),Pe),l.uniform1i(Fe("inset"),+T.inset),l.drawArrays(l.TRIANGLES,0,3),l.bindFramebuffer(l.FRAMEBUFFER,null),l.useProgram(ze.id),$(ze,"plate",0,n),l.generateMipmap(l.TEXTURE_2D),l.uniform2f(ze.at("extent"),T.W*Pe,T.H*Pe),l.drawArrays(l.TRIANGLES,0,3),(S.width!==W||S.height!==je)&&(S.width=W,S.height=je),T.uctx.globalCompositeOperation="copy",T.uctx.drawImage(L,0,0),!0}}return(K,L,l,De)=>{if(!L.ink||!K.sheetInk||De.gripError)return!1;try{return m||=he(De),m(K,L,l)}catch(ge){return g(De,ge),!1}}},Dt})(),!0),{nx:9,ny:3,tile:112,span:2.62,shadow:72,reach:5.6,W:1130,H:284,fibre:[512,256],light:[640,160],r:13,spp:256,lens:[640,1920],tiltY:0,nightRange:6,covered:!0,fieldStop:[512,48],production:!0,files:{fibre:"optics/fibre.bin?v=93f441c467",lens:"optics/lens.bin?v=29c443a18b","field-stop":"optics/field-stop.bin?v=3fd0f62b2a","day-light":"optics/day-light.bin?v=4231d258ba","day-shadow":"optics/day-shadow.bin?v=6a15953eee","day-face":"optics/day-face.bin?v=aa3b77de31","day-aux":"optics/day-aux.bin?v=3df21831f1","night-light":"optics/night-light.bin?v=c3dd9c524c","night-shadow":"optics/night-shadow.bin?v=17039a6bf2","night-face":"optics/night-face.bin?v=237c9e7a61","night-aux":"optics/night-aux.bin?v=e10094eb64"}},{vertex:`#version 300 es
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
  // On charcoal, clamping R, G and B separately turns cobalt into cyan
  // and clips vermilion. Limit the whole pigment by its strongest band.
  // Keep the established white point of neutral lettering and rules.
  vec3 ratio=dye/stock;
  float colour=night*smoothstep(.14,.30,saturation);
  float ceiling=24.+8.*colour;
  float peak=max(ratio.r,max(ratio.g,ratio.b));
  ratio*=mix(1.,min(1.,ceiling/max(peak,.001)),colour);
  vec3 density=-log(clamp(ratio,vec3(.002),vec3(ceiling)));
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

vec3 wetDye(vec2 q,float phase,vec3 dye,float grain,out float edge){
  float settle=smoothstep(.04,.94,phase);
  vec2 spot=q-vec2(-.48+.39*settle,.77+.026*grain);
  spot=vec2(dot(spot,vec2(.86,.51)),dot(spot,vec2(-.51,.86)));
  edge=exp(-dot(spot*vec2(3.6,22.),spot))*(1.-settle)*(1.+.18*grain);
  // Keep the musical colour. Clear binder reads a little cooler while
  // wet, then the warm neutral pigment shows through.
  vec3 body=dye*mix(vec3(.96,1.025,1.08),vec3(1.,.96,.91),settle);
  return body*(.964+.034*grain);
}
uniform int wetCount;
uniform vec4 wetStop[8],wetColour[8];
uniform vec2 wetGauge[8];
// Change in sheet radiance. The dry impression already includes paper
// between the fibres, so exchange only the part occupied by the dye.
vec3 wetPaper(vec2 p,float coverage,vec3 dry,float night,float fibre,float whiteGain,
              sampler2D plate,vec2 uv,vec2 pitch){
  vec3 sum=vec3(0.);
  for(int i=0;i<8;i++){
    if(i>=wetCount)break;
    vec4 stop=wetStop[i], paint=wetColour[i];
    float r=abs(stop.z);
    vec2 q=(p-stop.xy)/r;
    if(max(abs(q.x),abs(q.y))>2.2)continue;
    float edge;
    // Wet and dry deposits follow the same sheet. The binder gathers
    // in hollows and breaks up at the tips of the raised fibres.
    float grain=clamp(fibre*1.6,-1.,1.);
    vec3 dye=wetDye(vec2(q.x,-q.y),stop.w,paint.rgb,grain,edge);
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
    float scatter=(1.-coverage)*spread*(1.+.24*grain);
    // At noon a pale lamp alone clips against the stock. Fluorescence
    // absorbs short wavelengths and returns light in the dye's band.
    float power=max(paint.r,max(paint.g,paint.b));
    float activeDye=power/(.38+.68*power);
    vec3 hue=dye/max(.001,power);
    vec3 day=hue*(paint.a==1.?vec3(1.02,.27,.064):hue);
    // A thin, clear shoulder reflects the light already reaching the
    // stroke. Keep this glint off the surrounding paper and counters.
    vec3 sheen=vec3(.10,.093,.084)+.21*clamp(dry,0.,1.);
    vec3 source=mix(day,1.55*hue,night)+edge*sheen;
    vec3 loss=dry*mix(vec3(.78),vec3(.24),night);
    vec3 bounce=mix(day*.94-dry*(1.-min(day,vec3(1.)))*.36,hue*.37,night);
    // The traced white ink starts brighter on charcoal. Give the solid
    // letter and its outline matching headroom without raising the halo.
    float charge=paint.a==1.&&stop.z>0.?whiteGain*cover:0.;
    sum+=activeDye*((source-loss)*cover*(1.+charge)+bounce*scatter);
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
      vec2 pq=(vec2(side<0.?uv.x:1.-uv.x,uv.y)-vec2(.36,.06))/vec2(.62,.95);float sculpt=1./(1.+.72*dot(pq,pq));vec3 pool=vec3(.126,.120,.112)*sqrt(.52+.58*sculpt);
      light=pool*pool*2.*light/vec3(.927,.898,.887);
      light=max(light-(.6-fill)*vec3(.014,.012,.010),vec3(.0002));
    }
    if(target.z>0.)light*=ambient();
    color=vec4(light*pass+wetPaper(p,ink.a,light*pass,night,(stock.a-.94)*6.,0.,printInk,uv,1./extent),1.);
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
  vec2 pair=fieldAt(shadows,p,night>.5?vec2(5.,2.):viewCell()).rg*(255./224.);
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
  // On charcoal, clamping R, G and B separately turns cobalt into cyan
  // and clips vermilion. Limit the whole pigment by its strongest band.
  // Keep the established white point of neutral lettering and rules.
  vec3 ratio=dye/stock;
  float colour=night*smoothstep(.14,.30,saturation);
  float ceiling=24.+8.*colour;
  float peak=max(ratio.r,max(ratio.g,ratio.b));
  ratio*=mix(1.,min(1.,ceiling/max(peak,.001)),colour);
  vec3 density=-log(clamp(ratio,vec3(.002),vec3(ceiling)));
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
  vec4 paint=fieldAt(skin,tex,night>.5?vec2(5.,2.):view);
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
    vec2 pq=(pos-vec2(.36,.06))/vec2(.62,.95);float sculpt=1./(1.+.72*dot(pq,pq));
    incoming=vec3(.58,.55,.51)*(.66+.42*sculpt)-(.6-fill)*vec3(.24,.22,.20);
    incoming=max(vec3(.12),incoming);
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
      vec3 L=normalize(vec3(.45*side,-.58,.86));
      reflection+=.82*glazeBRDF(N,V,L,.11);
      shade*=.60+.52*max(0.,dot(N,L));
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
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.30,.252,.237),vec3(.233,.064,.050),night));
    base=max(vec3(0.),base+body*(surface-vec3(.37,.017,.015))/.353);
    // Match the continuous fill behind Crown's clear inserts.
    inscription=vec3(.98,.935,.85)+vec3(.12,.112,.098)/max(incoming,vec3(.23));
  }else if(kind==0&&(stone.w==1.||stone.w==3.)){
    // Recover the diffuse dye from the baked red square (stone.w==1) or blue hexagon (stone.w==3).
    vec3 oldDye=stone.w==1.?vec3(.37,.017,.015):vec3(.014,.061,.284);
    float diffuse=stone.w==1.?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;
    surface=2.34*(pow(glaze.rgb,vec3(2.2))*mix(vec3(.42,.47,.50),vec3(.164,.188,.232),night));
    base=max(vec3(0.),base+diffuse*(surface-oldDye));
  }
  if(night>.5 && kind==0 && stone.w!=0.){
    // Separate the diffuse return from the baked specular peak. Give the
    // rounded edges the same softbox as slate, even outside the key light.
    vec3 L=normalize(vec3(.45*side,-.58,.86));
    float falloff=.68+.42*max(0.,dot(N,L));
    vec3 diffuse=surface*shade*falloff*(.52+.58*incoming);
    base=.16*base+.84*diffuse+.92*glazeBRDF(N,V,L,mix(.095,.22,satin));
    base+=surface*.26*exp(-abs(edgeDepth-.083)*38.);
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
  // On charcoal, clamping R, G and B separately turns cobalt into cyan
  // and clips vermilion. Limit the whole pigment by its strongest band.
  // Keep the established white point of neutral lettering and rules.
  vec3 ratio=dye/stock;
  float colour=night*smoothstep(.14,.30,saturation);
  float ceiling=24.+8.*colour;
  float peak=max(ratio.r,max(ratio.g,ratio.b));
  ratio*=mix(1.,min(1.,ceiling/max(peak,.001)),colour);
  vec3 density=-log(clamp(ratio,vec3(.002),vec3(ceiling)));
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
      vec2 pq=(windowUV(desk/page.zw)-vec2(.36,.06))/vec2(.62,.95);float sculpt=1./(1.+.72*dot(pq,pq));vec3 pool=vec3(.126,.120,.112)*sqrt(.52+.58*sculpt);
      light=pool*pool*2.*light/vec3(.927,.898,.887);
      light=max(light-(.6-fill)*vec3(.014,.012,.010),vec3(.0002));
    }
    color=exposeInk(p,stock,ink,light,pass);
  }
}`},function(z,y,e,re,Se){"use strict";if(z.ink=e,z.dry=null,!e||!y.sheetInk){y.printedIndices=[],y.inkMs=0;return}const se=performance.now(),m=y.night,g=m?"#ebe5d8":"#25221f",he=m?"#c6b9a5":"#49433a",K=m?"#8aaee6":"#264e94",L=m?"#e8826b":"#b63721",l=m?"screen":"multiply",De=[y.unit,y.dpr,m].join("/");z.dieStamp!==De&&(z.dieStamp=De,z.dies=new WeakMap);function ge(o,Q,f){const[n,c,t,u]=o.xf,[q,I,fe,$]=o.shape,T=Math.hypot(n*(fe-q)+t*($-I),c*(fe-q)+u*($-I)),r=Math.abs(n*u-c*t)*Math.hypot(fe-q,$-I)/T;return Number.isFinite(r)&&r?Math.max(Q/y.unit,f/y.dpr)/r:o.width}function ke(o){if(z.dies.has(o))return z.dies.get(o);const Q=" "+(o.die||"")+" ",f=c=>Q.includes(" "+c+" "),n={...o};if(z.dies.set(o,n),o.string&&o.sa&&o.kind==="line"){const c=Math.min(2.8,Math.max(.5,o.width));return n.width=ge(o,.5+.49*c+(f("is-iso")?.38:0),1.42),n.stroke=f("is-iso")?g:m?"#d4caba":"#322d29",n.sa*=f("is-iso")?1:m?y.grip?.84:.76:.95,n}if(o.kind==="line"&&o.sa&&(f("udf-fret")||f("udf-nut"))){const c=f("is-octave"),t=f("is-octave-sub");return n.width=ge(o,c?1.22:t?.6:.92,c?1.8:1.3),n.stroke=he,n.sa*=c?m?.68:.85:f("udf-nut")||y.grip?m?.54:.74:m?.46:.74,n.cap="round",n}if(f("udf-nutp")||f("udf-capo"))o.fa&&(n.fill=g),o.sa&&(n.stroke=he);else if(f("udf-fretnum"))n.fill=m?"#d8cfc0":"#2e2a26",n.sa=0,n.fa=m?.84:.92;else if(f("udf-warp-seam"))n.stroke=K,n.sa*=m?.54:.68,n.cap="round";else if(f("udf-inlay")&&!f("udf-peg"))n.fill=he,n.fa*=f("is-side")?m?.66:.88:m?.48:.67;else if(f("udf-tab"))f("t-a")||f("t-b")?(m&&f("t-b")&&(n.fill=K),n.fa*=m?.72:.88):(n.fill=m?he:"#5a544b",n.fa*=m?.68:.78);else if(f("udf-link")){if(f("k-unison")&&o.span)n.stroke=g,n.width=2.05,n.cap="round";else if(f("udf-link-a")&&!f("k-lane")&&!f("k-grip")&&!f("k-unison"))return n.sa=n.fa=0,n;f("udf-link-b")&&o.sa&&(n.cap="round",n.join="round",o.span&&!f("k-unison")&&!f("k-pull")&&(n.width=Math.max(2.1,o.width))),f("k-pull")&&o.sa&&(n.stroke=f("t-whole")?K:L,n.sa*=m?.78:.9,n.cap="round",n.join="round"),(!f("k-unison")||o.span)&&(n.overprint=l)}else if(f("udf-n-shape")&&o.reserve&&!y.grip)n.reserve=!0,n.fa=1,n.first=!1,n.width=o.width*.9,n.sa*=m?.74:.88,m&&(n.stroke==="rgb(144, 185, 252)"?n.stroke=K:n.stroke==="rgb(186, 178, 162)"&&(n.stroke="#c6b9a5"));else if(f("udf-ribbon-bar")&&o.sa&&!f("active"))n.reserve=!0,n.fa=1,n.first=!1;else if(o.kind==="text"){const c=!y.grip&&(f("udf-n-label")||f("udf-n-sub")),t=f("udf-step")||f("udf-anno")||f("udf-hull-t")||f("fb-shift-tag")||f("fb-chunk-tag")||f("fb-calliper-txt");(c||t)&&(n.sa=0,n.relief=c?2.15:f("fb-shift-tag")?4.5:2.6,f("fb-shift-tag")&&(n.fill=f("is-bwarp")?K:f("is-tritone")?L:g),c&&m&&(n.fa*=.84,n.fill==="rgb(144, 185, 252)"?n.fill=K:n.fill==="rgb(186, 178, 162)"&&(n.fill="#cfc3b0")))}else if(f("fb-calliper-pin-a")||f("fb-calliper-pin-b"))n.stroke=f("fb-calliper-pin-a")?L:K,n.overprint=l;else if(f("ring")||f("udf-n-pulse")||f("udf-hull-a")||f("udf-barre")||f("udf-lane")||f("udf-region")||f("fb-triad-tie")||f("fb-inversion")||f("fb-octave-arc")||f("fb-camp-arc")||f("fb-calliper-arc")||f("fb-rs-rect")||f("fb-rs-stack")||f("fb-chunk-cap"))if(n.overprint=l,m&&n.fa&&(f("udf-lane")||f("udf-hull-a")||f("fb-rs-stack")||f("fb-rs-rect"))&&(n.fa*=.2),m&&n.fa&&f("udf-region")&&/ t-(door|tile)/.test(Q)&&(n.fa*=.34),m&&n.fa&&f("fb-chunk-cap")&&(n.fa*=.5),f("ring")){const c=f("home-cue")||f("other-cue");n.cap="round",n.join="round",n.width=o.width*(c?.78:.74),c?(m&&f("home-cue")&&(n.stroke=K),n.sa*=m?.74:.86):(n.stroke=m?"#d4caba":"#36312b",n.sa*=m?.76:.84)}else f("udf-region")&&!/ t-(door|tile)/.test(Q)&&o.sa?f("t-a")||f("t-b")?(m&&f("t-b")&&(n.stroke=K),n.sa*=m?.72:.86):(n.stroke=m?he:"#5a544b",n.sa*=m?.56:.78,n.width=Math.min(o.width,1.15)):(f("fb-octave-arc")||f("fb-triad-tie"))&&(n.cap="round");return n}const ze=y.sheetInk.entries.map(ke);let xe=y.inkMotion;if(xe?.blot.size){const o=new Map;for(const[Q,f]of xe.blot)o.set(Q,{...f,r:ke(f.r)});xe={...xe,blot:o}}const Me={sheetInk:{...y.sheetInk,entries:ze},inkMotion:xe,nibPoses:y.nibPoses,nibRects:Se,printedIndices:y.printedIndices};(Me.nibPoses?.size||y.jam&&xe)&&(z.dry=o=>re({...Me,inkMotion:y.jam?null:xe,nibPoses:null,nibRects:null},o,y.dpr)),re(Me,e.getContext("2d"),y.dpr),y.printedIndices=Me.printedIndices,y.inkMs=performance.now()-se},(function(z){"use strict";const y=matchMedia("(forced-colors:active), (prefers-contrast:more)"),e={aperture:[0,0,0,0],source:[0,0,1],aim:[1,0],window:[0,0,0,0],unit:1,key:"off"},re=new WeakMap;function Se(se){const m=se.study;if(!m||se.jam||y.matches)return e;const g=se.host.__udf?.scene;if(!g?.study||g.question||se.host.closest('[data-question],[data-study-light="off"]'))return e;const{unit:he,H:K}=se,L=re.get(se);if(L&&L.beam===m&&L.unit===he&&L.H===K)return L.packet;const[l,De,ge,ke,ze,xe]=m;if(!(ge>0&&ke>0&&he>0))return e;const Me=l*he,o=(K-De)*he,Q=Math.max(410,3.2*Math.max(ge,ke))*he,f=[Me,o,ge*he,ke*he],n=[ze,-xe],c=z?[Me+.84*Q,o-.86*Q,Q]:[Me-.4*Q,o-.6*Q,Q],t=[...f,...n,he].map(Math.fround).join(","),u={aperture:f,source:c,aim:n,window:[0,0,0,0],unit:he,key:t};return re.set(se,{beam:m,unit:he,H:K,packet:u}),u}return{frame:Se}})(!0));
