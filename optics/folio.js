(function(A,w,e,ae,_e){"use strict";const re=new WeakMap,v=document.createElement("canvas");v.className="ivl-under pc-porcelain",v.setAttribute("aria-hidden","true");let p,se,le;const L=new Set,c=A.charts?.(w,e,A.crown);function Ae(i){!i?.under?.isConnected||v.parentNode!==i.under.parentNode||(i.under.width=v.width,i.under.height=v.height,i.uctx.drawImage(v,0,0),v.remove(),p=null)}function ge(){for(const i of L)i.ready&&i.pcTrace&&i.host.isConnected&&(i.valid=null,i.schedule(!1));L.clear(),Ie()}function ke(i){return re.has(i)||re.set(i,{}),re.get(i)}function ze(){v.remove(),p?.pcShown?.(!1),p=null,u.ready=!1,u.study=null}function Ie(){const i=u.board;i?.ready&&i.under?.isConnected&&(i.valid=null,i.schedule(!1))}function Ne(i){u.error||u.lost||(ze(),u.error=String(i),w.production?(console.warn("Folio is using standard lighting",i),queueMicrotask(()=>u.refreshSurfaces?.())):console.error("Porcelain",i))}const u=window.porcelain={enabled:!0,ready:!1,spp:0,draws:0,scenes:0,soft:!1,side:-1,fill:.6,mode:"precomputed",sourceSamples:w.spp,active:[],lamps:[],overhead:w.tiltY===0,film:!!A.crown,engraving:A.engraving,record:A.record,legend:A.legend,mask(i,d){ke(i).mask=d},print(i,d,t,h=!1){const s=ke(i),o=h&&i.nibRects?.length?i.nibRects:null;return ae(s,i,d,t,o),o||(s.dirty=!0),s.strips=s.dirty?null:s.strips?[[0,0,d.width,d.height]]:o,i.inkDirty=!1,i.sheetInk?i.printedIndices.length:0},leave(i){L.delete(i),p===i&&ze(),u.board===i&&(u.board=p),re.delete(i)},frame(i,d){const t=ke(i);if(i.grip&&c)return c(i,t,d,u);if(i.host.hasAttribute("data-question")||!A.eligible(i)||!i.clay||!t.mask||!t.ink||!i.sheetInk||i.marks.length>256||i.marks.some(h=>!A.supported(i,h)))return p===i&&ze(),i.under.width>1&&(i.under.width=1),!1;if(u.board=i,u.lost||u.error||!u.enabled)return!1;if(!se)return L.add(i),le||de(),!1;try{if(w.production&&p&&i!==p&&Ae(p),i!==p&&(ze(),p=i),!se.frame(i,t,d))return L.add(i),!1;i.under.width>1&&(i.under.width=i.under.height=1),v.previousElementSibling!==i.under&&i.under.after(v);for(const h of["top","left","width","height"])v.style[h]=i.under.style[h];return u.ready=!0,!0}catch(h){return Ne(h),!1}}};w.production||addEventListener("keydown",i=>{if(!(!i.altKey||i.repeat||i.ctrlKey||i.metaKey)){if(i.code==="KeyM")u.enabled=!u.enabled,u.refreshSurfaces?.();else if(i.code==="KeyL")u.side*=-1;else if(i.code==="KeyG")u.soft=!u.soft;else if(i.code==="KeyF")u.fill=u.fill?0:.6;else return;i.preventDefault(),Ie()}}),v.addEventListener("webglcontextlost",i=>{i.preventDefault(),ze(),se=le=null,u.lost=!0,u.refreshSurfaces?.()}),v.addEventListener("webglcontextrestored",()=>{u.lost=!1,u.error=null,u.refreshSurfaces?.()});function de(){const i=le=qe();i.then(d=>{le===i&&(se=d,ge())}).catch(d=>{le===i&&Ne(d)})}async function qe(){const i=performance.now(),d=!!u.board?.night,t=v.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1,preserveDrawingBuffer:!0});if(!t?.getExtension("EXT_color_buffer_float"))throw Error("Need WebGL2 with float color");const h=t.getExtension("WEBGL_debug_renderer_info");u.gpu=h?t.getParameter(h.UNMASKED_RENDERER_WEBGL):"unreported";const s=t.getExtension("KHR_parallel_shader_compile"),o=new Map,T=new Map;function X(a){if(T.has(a)||o.has(a))return;const[b,C]=a==="field-stop"?w.fieldStop:a==="lens"?w.lens:a==="fibre"?w.fibre:a.endsWith("light")?w.light:a.endsWith("shadow")?[w.shadow*w.nx,w.shadow*w.ny*4]:[w.tile*w.nx,w.tile*w.ny*4],he=a.endsWith("shadow")?t.RG:t.RGBA,ie=w.files?.[a],M=fetch(ie||a+".bin").then(Z=>{if(!Z.ok)throw Error("Missing "+a);return ie?new Response(Z.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer():Z.arrayBuffer()}).then(Z=>{if(Z.byteLength!==b*C*(he===t.RG?2:4))throw Error("Incomplete "+a);if(t.isContextLost())return;const fe=l(a==="fibre");t.texImage2D(t.TEXTURE_2D,0,he===t.RG?t.RG8:t.RGBA8,b,C,0,he,t.UNSIGNED_BYTE,new Uint8Array(Z)),T.set(a,fe),se&&[!1,!0].some(ve=>E(ve,u.soft).includes(a)&&E(ve,u.soft).every(yt=>T.has(yt)))&&ge()});o.set(a,M),M.catch(Z=>{t.isContextLost()||Ne(Z)})}function E(a,b){const C=a?"night-":"day-";return["fibre",C+"light",C+"shadow",C+(b?"soft":"face"),C+"aux","lens",...w.fieldStop?["field-stop"]:[]]}function l(a=!1){const b=t.createTexture();t.bindTexture(t.TEXTURE_2D,b);for(const C of[t.TEXTURE_MIN_FILTER,t.TEXTURE_MAG_FILTER])t.texParameteri(t.TEXTURE_2D,C,t.LINEAR);for(const C of[t.TEXTURE_WRAP_S,t.TEXTURE_WRAP_T])t.texParameteri(t.TEXTURE_2D,C,a?t.REPEAT:t.CLAMP_TO_EDGE);return b}E(d,!1).forEach(X);function _(a,b){const C=t.createProgram();for(const[ie,M]of[[t.VERTEX_SHADER,a],[t.FRAGMENT_SHADER,b]]){const Z=t.createShader(ie);t.shaderSource(Z,M),t.compileShader(Z),t.attachShader(C,Z),t.deleteShader(Z)}t.linkProgram(C);const he={};return{id:C,at:ie=>ie in he?he[ie]:he[ie]=t.getUniformLocation(C,ie)}}const ee=_(e.vertex,e.ground),ce=_(e.instanced,e.shade),H=_(e.instanced,A.crown?.warm||e.face),Se=A.crown?_(A.crown.vertex,A.crown.film.replaceAll("negative","plate")):_(e.vertex,e.output),Oe=_(e.instanced,e.visibility),S=_(e.instanced,A.crown?.spill||e.spill),gt=A.trace?.({gl:t,canvas:v,program:_,texture:l,parallel:s,control:u,src:A.crown,fail:Nt,current:a=>p===a&&u.enabled&&u.ready&&Je&&!u.lost}).then(a=>({fn:a}),a=>({error:a}));for(const{id:a}of[ee,ce,H,Se,Oe,S]){for(;s&&!t.isContextLost()&&!t.getProgramParameter(a,s.COMPLETION_STATUS_KHR);)await new Promise(requestAnimationFrame);if(!t.getProgramParameter(a,t.LINK_STATUS))throw Error([t.getProgramInfoLog(a),...t.getAttachedShaders(a).map(b=>t.getShaderInfoLog(b))].join(" "))}u.linkMs=performance.now()-i;const De=l(),Q=l(),Te=l(),Et=l(),pe=l(),Ze=t.createFramebuffer(),ct=t.createFramebuffer(),xt=t.createFramebuffer();t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,1,1,0,t.RGBA,t.UNSIGNED_BYTE,null);let Pt=0,Ht=0,Vt=!1;const Yt=t.createVertexArray(),hn=t.createBuffer(),Ve=24,U=new Float32Array(256*Ve),Ge=new Float32Array(24),Rt=new Float32Array(24),Fe=new Float32Array(144),Xe=new Float32Array(24),q=new Float32Array(36);function K(a,b,C){return A.crown&&!C&&a<10&&b!==0&&b!==3?-a:a}function Kt(a,b,C){Fe.fill(0);for(let he=0;he<b;he++){const ie=he*24,M=1/Math.abs(Ge[4*he+2]);for(let Z=0;Z<a.length*Ve;Z+=Ve){const fe=(U[Z]-Ge[4*he])*M,ve=(U[Z+1]-Ge[4*he+1])*M,yt=fe*fe+ve*ve;if(!(yt<.01||yt>24)){for(let xe=ie;xe<ie+24;xe+=4)if(!(Fe[xe+2]&&Fe[xe]**2+Fe[xe+1]**2<yt)){Fe.copyWithin(xe+4,xe,ie+20),A.crown&&(q.copyWithin(xe/4+1,xe/4,ie/4+5),q[xe/4]=a[Z/Ve].type),Fe[xe]=fe,Fe[xe+1]=ve,Fe[xe+2]=K(U[Z+2],U[Z+15],C)*M,Fe[xe+3]=A.crown?U[Z+6]*M:yt;break}}}}}t.bindVertexArray(Yt),t.bindBuffer(t.ARRAY_BUFFER,hn),t.bufferData(t.ARRAY_BUFFER,U.byteLength,t.DYNAMIC_DRAW);for(let a=0;a<6;a++)t.enableVertexAttribArray(a),t.vertexAttribPointer(a,4,t.FLOAT,!1,Ve*4,16*a),t.vertexAttribDivisor(a,1);t.bindVertexArray(null);let ft,dn,ne,Me,Lt=0;const Bt=new Float32Array(U.length);function un(a,b){if(!(a===v.width&&b===v.height&&ft)&&(v.width=a,v.height=b,t.viewport(0,0,a,b),t.bindTexture(t.TEXTURE_2D,De),t.texImage2D(t.TEXTURE_2D,0,t.RGBA16F,a,b,0,t.RGBA,t.HALF_FLOAT,null),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.bindFramebuffer(t.FRAMEBUFFER,Ze),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,De,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))throw Error("Invalid scene buffer")}const ht=new Map;function bt(a,b){t.bindTexture(t.TEXTURE_2D,a);const C=ht.get(a);C&&C[0]===b.width&&C[1]===b.height?t.texSubImage2D(t.TEXTURE_2D,0,0,0,t.RGBA,t.UNSIGNED_BYTE,b):(ht.set(a,[b.width,b.height]),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,t.RGBA,t.UNSIGNED_BYTE,b))}let Ue,Zt=!1,We=!1,zt,dt;function xn(a,b){We&&(Ue??=document.createElement("canvas"),Ue.width!==a.cw||Ue.height!==a.ch?(Ue.width=a.cw,Ue.height=a.ch):Ue.getContext("2d").clearRect(0,0,a.cw,a.ch),b.dry(Ue.getContext("2d")),bt(Te,Ue),zt=a,dt=a.sheetInk?.signature,We=!1)}function Ft(a,b){t.bindTexture(t.TEXTURE_2D,Et),Zt||(t.bindFramebuffer(t.READ_FRAMEBUFFER,xt),t.framebufferTexture2D(t.READ_FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,Te,0),t.copyTexImage2D(t.TEXTURE_2D,0,t.RGBA8,0,0,a.width,a.height,0),t.bindFramebuffer(t.READ_FRAMEBUFFER,null),ht.set(Et,[a.width,a.height]),Zt=!0);try{for(const[C,he,ie,M]of b)t.pixelStorei(t.UNPACK_SKIP_PIXELS,C),t.pixelStorei(t.UNPACK_SKIP_ROWS,he),t.texSubImage2D(t.TEXTURE_2D,0,C,he,ie,M,t.RGBA,t.UNSIGNED_BYTE,a)}finally{t.pixelStorei(t.UNPACK_SKIP_PIXELS,0),t.pixelStorei(t.UNPACK_SKIP_ROWS,0)}}let Je;function Nt(a){t.isContextLost()||(Je=null,ft=null,u.traceError=String(a),console.warn("Folio is using precomputed lighting",a),t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,v.width,v.height),Ie())}function Jt(a,b,C,he=_e.frame(a)){const ie=E(a.night,u.soft);if(ie.forEach(X),!ie.every(k=>T.has(k)))return!u.ready||ne!==a||ft!==b.mask?(ze(),!1):!0;const[M,Z,fe,ve,yt,xe,et]=ie.map(k=>T.get(k)),Qe=a.unit,Pe=a.W*Qe,Ye=a.H*Qe,an=he.aperture[2]>0;un(a.cw,a.ch);const rn=[u.soft,u.side,u.fill,a.night,Pe,Ye,a.cw,a.ch,he.key].join("/"),tt=ft!==b.mask||rn!==Me||ne!==a||Lt!==a.marks.length;tt&&(u.scenes++,Me=rn,ft!==b.mask&&(bt(Q,b.mask),ft=b.mask,A.crown&&(t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,t.LINEAR_MIPMAP_LINEAR),t.generateMipmap(t.TEXTURE_2D))));const nt=dn!==b.ink||b.dirty||ne!==a,it=b.strips,at=b.dry?Et:Te;nt||We&&!b.dry?(Zt=We=!!b.dry,a.jam&&We&&zt===a&&!tt&&dt===a.sheetInk?.signature&&(We=!1),b.dry||(zt=null),Je?.deferDry||xn(a,b),bt(at,b.ink),dn=b.ink,b.dirty=!1):it&&Ft(b.ink,it),b.strips=a.nibRects=null;const Qt=ne!==a;ne=a;const rt=C.filter(k=>k.I>.01&&a.clay.selected.has(k.k)).slice(0,6),$t=[];for(let k=0;k<a.marks.length;k++){const O=a.marks[k],ue=A.paint(a,O),ye=a.clay.positions.get(O),St=a.voices.get(O),Ot=O.el?.__pose,jt=Ot?.lift??St?.lift??0,Ct=Ot?.glow??St?.I??0,Gt=ye.x-O.x,pn=ye.y-O.y,Dt=jt||Ct||Math.abs(Gt)>.001||Math.abs(pn)>.001,ln=Dt||A.production?A.height(a,jt,Ct):0;Dt&&$t.push({id:O.id,z:jt,gain:Ct,dx:Gt,dy:pn,height:ln});const en=rt.length?rt.findIndex(je=>je.k===O):-1,cn=en<0?0:rt[en].I,yn=ue.type,Xt=A.crown&&ue.kind===3?0:ue.kind,vn=A.crown&&yn===0&&Xt===0?[1,.49,.185]:ue.lamp;if(en>=0){const je=4*en;Ge[je]=ye.x*Qe,Ge[je+1]=ye.y*Qe,Ge[je+2]=K(O.M*Qe,Xt,a.grip),Ge[je+3]=ln,Rt.set(vn,je),Rt[je+3]=cn,ue.secondLamp?Xe.set(ue.secondLamp,je):Xe[je+3]=0}const Be=k*Ve;U[Be]=ye.x*Qe,U[Be+1]=ye.y*Qe,U[Be+2]=O.M*Qe,U[Be+3]=yn,U[Be+4]=O.x*Qe,U[Be+5]=O.y*Qe,U[Be+6]=ln,U[Be+7]=Ct,U.set(vn,Be+8),U[Be+11]=cn,U.set(ue.rgb,Be+12),U[Be+15]=Xt,U.set(ue.other,Be+16),U[Be+19]=ue.axis,U.set(ue.ink,Be+20),U[Be+23]=ue.mini?-ue.width:ue.width}u.study=he,u.material=A.paint,u.active=$t,u.lamps=rt.map(k=>k.k.id),u.count=a.marks.length;let ot=Pe,ut=Ye,At=0,wt=0,on=tt||Qt;if(Je){Lt=a.marks.length;try{if(Je({s:a,p:b,study:he,key:rn,instances:U,mask:Q,print:Te,shown:at,strips:it,fieldStop:et,lens:xe,reprint:nt,scene:De,fb:Ze,prepare:bn,ensureDry:xn})!==!1)return!0}catch(k){return Nt(k),Jt(a,b,C,he)}}function qt(k,O){const ue=k[O+2]*(k[O+11]>0?6.2:3.2);ot=Math.min(ot,k[O]-ue),ut=Math.min(ut,k[O+1]-ue),At=Math.max(At,k[O]+ue),wt=Math.max(wt,k[O+1]+ue)}if(!tt){for(let k=0;k<a.marks.length*Ve;k+=Ve)for(let O=k;O<k+Ve;O++)if(U[O]!==Bt[O]){qt(Bt,k),qt(U,k),on=!0;break}}if(it)for(const[k,O,ue,ye]of it)ot=Math.min(ot,(k-1)*Pe/a.cw),ut=Math.min(ut,(O-1)*Ye/a.ch),At=Math.max(At,(k+ue+1)*Pe/a.cw),wt=Math.max(wt,(O+ye+1)*Ye/a.ch);const sn=tt||nt||At>ot&&wt>ut;if(!sn&&!a.printChanged)return!0;if(!tt&&!nt&&rt.length)for(let k=0;k<a.marks.length*Ve;k+=Ve)U[k+11]>0&&qt(U,k);Bt.set(U.subarray(0,a.marks.length*Ve)),Lt=a.marks.length;function _t(k,O){const{id:ue,at:ye}=k;et&&(k===ee||k===H)&&(O.fieldStop=et),t.useProgram(ue),t.uniform2f(ye("extent"),Pe,Ye),k===ee&&A.crown&&window.IntervalFolioLit?.bindPrint?.(t,a,ye),t.uniform1f(ye("side"),u.side),t.uniform1f(ye("night"),Number(a.night)),t.uniform1f(ye("fill"),u.fill),A.crown&&(k===ee||k===H)&&t.uniform1i(ye("gripChart"),a.grip?1:0),t.uniform2f(ye("pixels"),a.cw,a.ch),t.uniform4fv(ye("target"),he.aperture),an&&(t.uniform3fv(ye("source"),he.source),t.uniform2fv(ye("aim"),he.aim),t.uniform1f(ye("unit"),Qe));let St=0;for(const[Ot,jt]of Object.entries(O))t.activeTexture(t.TEXTURE0+St),t.bindTexture(t.TEXTURE_2D,jt),t.uniform1i(ye(Ot),St++)}function bn(k){if(t.bindBuffer(t.ARRAY_BUFFER,hn),t.bufferSubData(t.ARRAY_BUFFER,0,U,0,a.marks.length*Ve),k||(t.enable(t.SCISSOR_TEST),t.scissor(Math.floor(ot*a.cw/Pe),Math.floor((Ye-wt)*a.ch/Ye),Math.ceil((At-ot)*a.cw/Pe)+1,Math.ceil((wt-ut)*a.ch/Ye)+1)),!an)Vt=!1;else if(k||!Vt||on||Pt!==a.cw||Ht!==a.ch){const O=k||!Vt||Pt!==a.cw||Ht!==a.ch;if(O&&!k&&t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.FRAMEBUFFER,ct),(Pt!==a.cw||Ht!==a.ch)&&(Pt=a.cw,Ht=a.ch,t.bindTexture(t.TEXTURE_2D,pe),t.texImage2D(t.TEXTURE_2D,0,t.RGBA8,a.cw,a.ch,0,t.RGBA,t.UNSIGNED_BYTE,null),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,pe,0),t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE))throw Error("Invalid visibility buffer");t.clearColor(1,1,1,1),t.clear(t.COLOR_BUFFER_BIT),t.bindVertexArray(Yt),t.enable(t.BLEND),t.blendFunc(t.ZERO,t.SRC_COLOR),_t(Oe,{}),t.uniform1f(Oe.at("span"),6.2),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,a.marks.length),t.disable(t.BLEND),t.bindVertexArray(null),u.draws++,O&&!k&&t.enable(t.SCISSOR_TEST),Vt=!0}t.bindFramebuffer(t.FRAMEBUFFER,Ze),_t(ee,{fibre:M,illumination:Z,seen:pe,printInk:at}),u.overhead&&t.uniform1i(ee.at("directOnly"),0),t.drawArrays(t.TRIANGLES,0,3),t.bindVertexArray(Yt),t.enable(t.BLEND),t.blendFuncSeparate(t.ZERO,t.SRC_COLOR,t.ZERO,t.ONE),_t(ce,{shadows:fe}),t.uniform1f(ce.at("span"),w.reach),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,a.marks.length),u.overhead&&an&&(t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),t.bindVertexArray(null),_t(ee,{fibre:M,illumination:Z,seen:pe,printInk:at}),t.uniform1i(ee.at("directOnly"),1),t.drawArrays(t.TRIANGLES,0,3),u.draws++,t.bindVertexArray(Yt)),rt.length&&(Kt(a.marks,rt.length,a.grip),t.blendFuncSeparate(t.ONE,t.ONE,t.ZERO,t.ONE),_t(S,{lens:xe,fibre:M,printInk:at}),t.uniform1f(S.at("span"),9.7),t.uniform1i(S.at("activeOnly"),1),t.uniform1i(S.at("litCount"),rt.length),t.uniform4fv(S.at("lamps[0]"),Ge),A.crown&&(t.uniform4fv(S.at("secondLamps[0]"),Xe),t.uniform1fv(S.at("blockerTypes[0]"),q)),t.uniform4fv(S.at("blockers[0]"),Fe),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,a.marks.length),u.draws++),t.blendFuncSeparate(t.ONE,t.ONE_MINUS_SRC_ALPHA,t.ZERO,t.ONE_MINUS_SRC_ALPHA),_t(H,{skin:ve,aux:yt,glyphs:Q,illumination:Z,...A.crown?{printInk:at}:{}}),t.uniform1f(H.at("span"),w.span),u.overhead&&t.uniform1f(H.at("satin"),Number(u.soft)),t.uniform1i(H.at("litCount"),rt.length),rt.length&&(t.uniform4fv(H.at("lamps[0]"),Ge),t.uniform4fv(H.at("energy[0]"),Rt),A.crown&&(t.uniform4fv(H.at("secondLamps[0]"),Xe),t.uniform1fv(H.at("blockerTypes[0]"),q)),et&&t.uniform4fv(H.at("blockers[0]"),Fe)),t.drawArraysInstanced(t.TRIANGLE_STRIP,0,4,a.marks.length),t.disable(t.BLEND),t.bindVertexArray(null),t.disable(t.SCISSOR_TEST),t.bindFramebuffer(t.FRAMEBUFFER,null),u.draws+=3}if(bn(tt||nt||a.printChanged),_t(Se,{plate:De}),(sn||a.printChanged)&&t.generateMipmap(t.TEXTURE_2D),sn&&!tt&&!nt&&!a.printChanged){const k=u.overhead?Math.log2(Math.max(1,13*a.cw/Pe))+1.45:Math.log2(a.cw/950)+5,O=2*Math.pow(2,Math.ceil(k));t.enable(t.SCISSOR_TEST),t.scissor(Math.floor(ot*a.cw/Pe)-O,Math.floor((Ye-wt)*a.ch/Ye)-O,Math.ceil((At-ot)*a.cw/Pe)+2*O+1,Math.ceil((wt-ut)*a.ch/Ye)+2*O+1)}return t.drawArrays(t.TRIANGLES,0,3),u.draws++,t.disable(t.SCISSOR_TEST),u.mode="precomputed",u.spp=A.trace?0:w.spp,u.motionSpp=0,!0}if(await Promise.all(E(d,!1).map(a=>o.get(a))),!t.isContextLost()){const a=document.createElement("canvas");if(a.width=a.height=32,a.getContext("2d").clearRect(0,0,32,32),A.trace){Ue=document.createElement("canvas"),Ue.width=1024,Ue.height=96;const M=Ue.getContext("2d"),Z=M.createLinearGradient(0,48,1024,48);for(let ve=0;ve<36;ve++)Z.addColorStop(ve/35,"rgba(73,67,58,"+(.9+.09*Math.sin(ve))+")");const fe=new Path2D;fe.moveTo(0,48);for(let ve=1;ve<=240;ve++)fe.lineTo(ve*4,48+8*Math.sin(.1*ve));for(let ve=240;ve>=0;ve--)fe.lineTo(ve*4,50+8*Math.sin(.1*ve));fe.closePath(),M.save(),M.fillStyle=Z,M.globalAlpha=.75,M.fill(fe),M.strokeStyle=Z,M.lineJoin=M.lineCap="round",M.lineWidth=2.5,M.stroke(fe),M.beginPath(),M.moveTo(1,48),M.lineTo(1023,48),M.globalAlpha=.56,M.stroke(),M.restore()}const b={x:16,y:16,M:12,type:1},C={k:b,I:.8,lift:0};Jt({W:32,H:32,cw:32,ch:32,unit:1,night:d,host:a,marks:[b],voices:new Map([[b,C]]),clay:{positions:new Map([[b,b]]),selected:new Map([[b,{id:7,lamp:[1,.4,.1]}]])}},{mask:a,ink:Ue||a},[C],{aperture:[16,16,15,15],aim:[1,0],source:[0,-4,45],window:[16,16,16,16],key:"warm"});const ie=t.fenceSync(t.SYNC_GPU_COMMANDS_COMPLETE,0);for(t.flush();!t.isContextLost()&&t.clientWaitSync(ie,0,0)===t.TIMEOUT_EXPIRED;)await new Promise(requestAnimationFrame);if(t.deleteSync(ie),!t.isContextLost()&&t.getError()!==t.NO_ERROR)throw Error("Studio initialization failed");u.draws=u.scenes=u.spp=u.count=0,u.lamps=[],u.active=[],u.study=null}return gt?.then(({fn:a,error:b})=>{if(t.isContextLost())return;if(b)return Nt(b);Je=a;const C=u.board;a&&C?.ready&&C.study&&!C.jam&&!C.nib&&!C.inkMotion&&!C.studyMove&&!u.active.length&&(C.geoDirty=!0,C.geoSig=C.inkKey=""),Ie()}),{frame:Jt}}w.production||de()})((function(A,w){"use strict";const L=new Map([[1,0],[0,1],[2,2],[1.25,3]]),c=new WeakMap,Ae=new WeakMap,ge=([i,d,t])=>[i/255,d/255,t/255];function ke(i){if(!i.host?.isConnected||!(i.grip||i.svg?.matches("svg.udf-neck"))||i.host.closest("[hidden],[data-question],.iv-ln-fig-predict"))return!1;if(i.jam)return!!i.host.closest(".iv-jam-neck");const d=i.host.closest(".iv-place-fretboard");if(i.host.__udf?.scene?.question)return!1;if(!d)return!!A.production;const t=Ae.get(i),h=i.host.__udf?.scene;return t&&t.scene===h&&t.marks===i.marks&&t.sheet===i.sheetInk?!0:d.querySelector(".iv-ln-predict,.iv-ig-guess:not(.is-ok,.is-miss)")?!1:(Ae.set(i,{scene:h,marks:i.marks,sheet:i.sheetInk}),!0)}function ze(i,d){return!!i.sheetInk&&L.has(d.type)&&d.M>0&&!d.el?.__n?.hidden&&i.clay.selected.has(d)&&i.clay.positions?.has(d)}function Ie(i,d,t,h){return h("fw-visit")?3:h("k-target")?7:i.splitInk?5:h("p-b")||t==="other"?2:h("is-small")||t==="rest"?1:h("is-mini")||h("k-ghost")||h("is-dim")||h("fb-ghost-under-triad")?2:h("is-open")||h("is-available")||h("k-chromatic")||h("fb-custom-off")||h("fb-live-twin")||h("t-pn")&&!h("k-tonic")||!i.glass&&i.el?6:d.id===9?4:h("p-a")||h("p-ab")?0:d.id===8?d.band?2:1:0}function Ne(i,d){const t=c.get(d);if(t&&t.night===i.night)return t;const h=i.clay.selected.get(d),s=Ze=>!!d.el?.classList.contains(Ze),o=L.get(d.type),T=s("fw-visit")?"visit":s("k-target")?"target":globalThis.IntervalMarks?.roleOf(d.el?.__n)||"tone",X=Ie(d,h,T,s),E=i.night&&o===0&&X===0,l=E?4:X,_=s("is-mini")||s("is-small"),ee=i.night?[46,43,39]:[250,247,240],ce=i.night?[225,219,208]:[37,34,31],H=o===0&&i.night?[30,26,23]:[255,246,233],Se=ge(E&&(!d.fill||d.fill[0]<140)?[232,224,208]:d.fill||ee),Oe=ge(E?[26,22,19]:d.ink||(l===0?H:ce)),S=d.skc||h.edge||d.ink||ce,gt=ge(d.splitInk||S),De=d.splitInk?d.splitAxis:0,Q=Math.min(.35,Math.max(.055,(d.sw||1.5)/d.M));let Te=h.lamp,Et;if(w&&(l===0&&o===0||l===3)&&(Te=[1,.997,.985]),l===5){const Ze=gt.map(xt=>Math.pow(xt,2.2)),ct=Math.max(.025,...Ze);A.crown?Et=[...Ze.map(xt=>.14+.86*xt/ct),De]:Te=Te.map((xt,Pt)=>(xt+.14+.86*Ze[Pt]/ct)*.5)}const pe={...h,type:o,kind:l,rgb:Se,other:gt,ink:Oe,axis:De,mini:_,width:Q,lamp:Te,secondLamp:Et,role:T,night:i.night};return c.set(d,pe),pe}function u(i,d,t,h){if(i.matches(".udf-n-label,.udf-n-sub")&&i.childElementCount&&i.getStartPositionOfChar)try{const s=[];let o=0;for(const T of i.childNodes){if(T.localName!=="tspan"||T.childElementCount||h(T)!==t||T.hasAttribute("rotate")||T.getAttribute("aria-hidden")==="true")break;const X=getComputedStyle(T);if(X.fill!==d.fill||X.fillOpacity!==d.fillOpacity||X.stroke!==d.stroke)break;const E=[X.fontStyle,X.fontWeight,X.fontSize,X.fontFamily].join(" ");for(const l of T.textContent){const _=i.getStartPositionOfChar(o);s.push([l,_.x,_.y,E]),o+=l.length}}if(s.length&&o===i.getNumberOfChars())return s}catch{}}function de(i,d,t){const h=i.parentNode;if(d.die=i.getAttribute("class")||"",t&&(d.glyphs=t),h.classList.contains("udf-n-ring")&&(d.die+=" ring"),h.classList.contains("udf-ribbon")&&h.classList.contains("is-active")&&(d.die+=" active"),h.classList.contains("udf-link")&&(d.die+=" "+h.getAttribute("class"),h.__inkSpan&&i.matches(".udf-link-a,.udf-link-b"))){const[s,o]=h.__inkSpan,T=o.x-s.x,X=o.y-s.y,E=Math.hypot(T,X);if(E>0){const l=h.classList.contains("k-unison")?(i.classList.contains("udf-link-a")?2.225:-2.225)/E:0,_=ee=>ee.x-X*l+","+(ee.y+T*l);d.shape=["M"+_(s)+"L"+_(o)],d.span=E}}}function qe(i,d){const{Afterlight:t,Studio:h}=window.IntervalFolio.afterlight;if(d&&i.jam&&h.cast(null,null,i,i.unit,i.night),d&&i.clayMarks===i.marks&&i.pcNight===i.night||!d&&!i.clayMarks)return;const s=new Set(d?i.marks.map(o=>o.el):[]);for(const o of i.clayMarks||[])o.el&&!s.has(o.el)&&(o.el.classList.remove("fo-lit"),o.el.removeAttribute("data-glaze"));i.clayMarks=d?i.marks:null,i.clayDrawn=d?new Set(i.marks):null,i.pcNight=i.night;for(const o of s)o&&!o.classList.contains("fo-lit")&&o.classList.add("fo-lit");i.host.toggleAttribute("data-room",d),t.legend(i,d)}return{...A,eligible:ke,supported:ze,paint:Ne,engraving:u,record:de,legend:qe}})((function(){const Ut=(function(){"use strict";const w=matchMedia("(prefers-reduced-motion: reduce)");function e(ae,_e){return!_e||w.matches||ae.host.closest('.udf-reduced,[data-motion="reduce"]')?.6:Math.max(0,.6+_e)}return{production:!0,height:e}})();return Ut.trace=async function(w){"use strict";const{gl:e,canvas:ae,program:_e,texture:re,parallel:v,control:p,current:se,fail:le,src:L}=w,c=()=>new Promise(requestAnimationFrame),Ae=await fetch(L.room);if(!Ae.ok)throw Error("Missing studio radiance");const ge=await new Response(Ae.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();if(ge.byteLength!==1024*512*4)throw Error("Incomplete studio radiance");const ke=new AbortController;let ze=performance.now(),Ie=p.board;const Ne=()=>{ze=performance.now()};for(const n of["pointerdown","keydown","hashchange","visibilitychange"])window.addEventListener(n,Ne,{capture:!0,passive:!0,signal:ke.signal});try{do{if(await new Promise(n=>setTimeout(n,Math.max(100,1500-(performance.now()-ze)))),e.isContextLost()||p.lost||p.error)return;(Ie!==p.board||document.hidden)&&(Ie=p.board,Ne())}while(!p.ready||!ae.isConnected||performance.now()-ze<1500)}finally{ke.abort()}const u=performance.now(),de=_e(L.vertex,L.shader),qe=_e(L.vertex,L.unpack),i=_e(L.vertex,L.tooth),d=_e(L.vertex,L.expose),t=_e(L.vertex,L.film),h=null,s=new Uint8Array(ge),o=new Float32Array(s.length),T=Float32Array.from({length:256},(n,f)=>2**(f-136));for(let n=0;n<s.length;n+=4){const f=T[s[n+3]];for(let r=n;r<n+3;r++)o[r]=Math.min(3.5,s[r]*f);o[n+3]=1}for(const{id:n}of[de,qe,i,d,t]){for(;v&&!e.isContextLost()&&!e.getProgramParameter(n,v.COMPLETION_STATUS_KHR);)await c();if(!e.getProgramParameter(n,e.LINK_STATUS))throw Error([e.getProgramInfoLog(n),...e.getAttachedShaders(n).map(f=>e.getShaderInfoLog(f))].join(" "))}const X=.22,E=Math.hypot(1,X),l=de.at,_=e.createBuffer(),ee=e.getUniformBlockIndex(de.id,"Geometry");e.uniformBlockBinding(de.id,ee,0);const ce=new Float32Array(4096),H=new Float32Array(4096);e.bindBuffer(e.UNIFORM_BUFFER,_),e.bufferData(e.UNIFORM_BUFFER,ce.byteLength,e.DYNAMIC_DRAW),e.bindBufferBase(e.UNIFORM_BUFFER,0,_);const Se=new Float32Array(2048),Oe=e.createBuffer();e.uniformBlockBinding(de.id,e.getUniformBlockIndex(de.id,"Inscriptions"),1),e.bindBuffer(e.UNIFORM_BUFFER,Oe),e.bufferData(e.UNIFORM_BUFFER,Se.byteLength,e.DYNAMIC_DRAW),e.bindBufferBase(e.UNIFORM_BUFFER,1,Oe);function S(n,f){e.activeTexture(e.TEXTURE0+n),e.bindTexture(e.TEXTURE_2D,f)}const gt=new Uint8Array(1024*1024);let De=608135816;for(let n=0;n<gt.length;n++)De^=De<<13,De^=De>>>17,De^=De<<5,gt[n]=De>>>24;e.activeTexture(e.TEXTURE0+14);const Q=re(!0);e.texImage2D(e.TEXTURE_2D,0,e.R8,1024,1024,0,e.RED,e.UNSIGNED_BYTE,gt),e.activeTexture(e.TEXTURE0);const Te=re();e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.REPEAT),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,1024,512,0,e.RGBA,e.FLOAT,o),e.useProgram(de.id),e.uniform1i(l("marchSteps"),44),e.uniform1i(l("bounces"),4),e.uniform1i(l("branches"),2),e.uniform1i(l("normalAxes"),3),e.uniform1i(l("guideSteps"),10),e.uniform1i(l("reliefTaps"),5);for(const[n,f]of["previous","glyphs","printInk","probe","controlFrame","fieldStop","foot"].entries())e.uniform1i(l(f),n);e.uniform1i(l("previousShare"),7),e.uniform1i(l("controlShare"),8),e.uniform1i(l("exposurePair"),10),e.uniform1i(l("grid"),11),e.uniform1i(l("lattice"),14),e.uniform1i(l("basisDry"),12),e.uniform1i(l("basisEmit"),13),e.uniform1i(l("useGrid"),0);for(const[n,f]of Object.entries({noteStops:2.25,tiltY:X,stockDepth:1,diffuser:1}))e.uniform1f(l(n),f);const Et=new Float32Array([1,1,1,1,1,1,0,0]),pe=1024,Ze=re(),ct=e.createFramebuffer();for(const n of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,n,e.NEAREST);if(e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,pe,pe),e.bindFramebuffer(e.FRAMEBUFFER,ct),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,Ze,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("Incomplete Crown tile");e.useProgram(qe.id),e.uniform1i(qe.at("tile"),9),e.useProgram(i.id),e.uniform1i(i.at("lattice"),14),e.uniform1f(i.at("tiltY"),X),e.useProgram(d.id),e.uniform1i(d.at("printInk"),2),e.uniform1i(d.at("paperShare"),7),e.uniform1i(d.at("tooth"),14);const xt=re(),Pt=e.createFramebuffer();let Ht,Vt,Yt,hn;function Ve(n,f){const{width:r,height:R}=ae,j=r!==Yt||R!==hn;if(!(!j&&Ht===n&&Vt===f)){if(e.bindFramebuffer(e.FRAMEBUFFER,Pt),j&&(S(0,xt),e.texImage2D(e.TEXTURE_2D,0,e.R16F,r,R,0,e.RED,e.HALF_FLOAT,null),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,xt,0),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete paper relief");e.useProgram(i.id),e.uniform2f(i.at("screen"),r,R),e.uniform2f(i.at("extent"),n,f),S(14,Q),e.drawArrays(e.TRIANGLES,0,3),p.draws++,Yt=r,hn=R,Ht=n,Vt=f}}const U=Array.from({length:4},()=>re()),Ge=U.slice(0,3).map(()=>e.createFramebuffer()),Rt=new Float32Array(24),Fe=U.map(()=>re()),Xe=[e.COLOR_ATTACHMENT0,e.COLOR_ATTACHMENT1];let q,K,Kt,ft,dn,ne=0,Me=[],Lt,Bt,un,ht=!1,bt,Ue=!1,Zt=[],We=0;const zt=n=>typeof n.id=="string"&&n.id.startsWith("visit:"),dt=[],xn=e.createFramebuffer();let Ft,Je,Nt=0;p.historyHits=p.historyBytes=0;function Jt(){for(const{light:n,paper:f}of dt)e.deleteTexture(n),e.deleteTexture(f);dt.length=0,p.historyBytes=0,Je=Ft=null,Nt=Math.min(2,Math.floor(72*1024*1024/(12*q*K)))}function a(n){let f=n;if(!f&&Je&&Nt)if(dt.length===Nt)f=dt.shift();else{const r=re();e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,q,K,0,e.RGBA,e.HALF_FLOAT,null);const R=re();e.texImage2D(e.TEXTURE_2D,0,e.RGB10_A2,q,K,0,e.RGBA,e.UNSIGNED_INT_2_10_10_10_REV,null);const j=e.getError();if(j!==e.NO_ERROR){if(e.deleteTexture(r),e.deleteTexture(R),j!==e.OUT_OF_MEMORY)throw Error("Invalid Crown control");Nt=dt.length}else f={light:r,paper:R}}f&&(Je?dt.push({key:Je,light:U[3],paper:Fe[3]}):(e.deleteTexture(U[3]),e.deleteTexture(Fe[3])),U[3]=f.light,Fe[3]=f.paper,p.historyBytes=dt.length*12*q*K),Je=Ft}function b(){if(!Ft)return!1;const n=dt.findIndex(f=>f.key===Ft);if(Je!==Ft&&n<0)return!1;Je!==Ft&&a(dt.splice(n,1)[0]),e.bindFramebuffer(e.READ_FRAMEBUFFER,xn);for(const f of[U,Fe])e.framebufferTexture2D(e.READ_FRAMEBUFFER,Xe[0],e.TEXTURE_2D,f[3],0),S(0,f[1]),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,q,K);return e.framebufferTexture2D(e.READ_FRAMEBUFFER,Xe[0],e.TEXTURE_2D,null,0),ne=2,St([[0,0,q,K]]),p.historyHits++,!0}function C(n){let f=2166136261;for(const r of String(n))f=Math.imul(f^r.charCodeAt(0),16777619);return f=Math.imul(f^f>>>16,2146121005),f=Math.imul(f^f>>>15,2221713035),f^=f>>>16,[(f&65535)/65536,(f>>>16)/65536]}function he(n,f){if(!(n===q&&f===K)){q=n,K=f,Jt();for(const[r,R]of U.entries())if(S(0,R),e.texImage2D(e.TEXTURE_2D,0,e.RGBA16F,n,f,0,e.RGBA,e.HALF_FLOAT,null),S(7,Fe[r]),e.texImage2D(e.TEXTURE_2D,0,e.RGB10_A2,n,f,0,e.RGBA,e.UNSIGNED_INT_2_10_10_10_REV,null),r!==3&&(e.bindFramebuffer(e.FRAMEBUFFER,Ge[r]),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,R,0),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT1,e.TEXTURE_2D,Fe[r],0),e.drawBuffers(Xe),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE))throw Error("Incomplete Crown target");e.uniform2f(l("resolution"),n,f),p.traceSize=[n,f]}}const ie=1216,M=1088;let Z,fe,ve=!1;p.pairHits=0,p.pairCaptures=0;const yt=e.createTexture();e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,yt);for(const n of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,n,e.NEAREST);for(const n of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D,n,e.CLAMP_TO_EDGE);e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32UI,64,17);const xe=new Int32Array(64),et=new Int32Array(64),Qe={data:new Uint32Array(1088*4),bounds:[0,0,1,1],cell:[1,1],valid:0},Pe={data:new Uint32Array(1088*4),bounds:[0,0,1,1],cell:[1,1],valid:0,sig:""};let Ye="";function an(n,f,r){let R=1e9,j=1e9,D=-1e9,g=-1e9,G=!1;for(let m=0;m<r;m++){const x=4*m,F=f[x],B=f[x+1],oe=f[x+2];if(B<-1e5||oe<=0)continue;G=!0;const y=1.25*oe+1;F-y<R&&(R=F-y),F+y>D&&(D=F+y),B-y<j&&(j=B-y),B+y>g&&(g=B+y)}if(!G){n.valid=0;return}const P=Math.max(.001,(D-R)/64),$=Math.max(.001,(g-j)/16),V=1/P,I=1/$,z=n.data;for(let m=0;m<1088;m++){const x=4*m;z[x]=r,z[x+1]=0,z[x+2]=0,z[x+3]=0}xe.fill(r),et.fill(0);for(let m=0;m<r;m++){const x=4*m,F=f[x],B=f[x+1],oe=f[x+2];if(B<-1e5||oe<=0)continue;const y=1.25*oe+.02*P,$e=1.25*oe+.02*$,we=Math.max(0,Math.floor((F-y-R)*V)),J=Math.min(63,Math.floor((F+y-R)*V)),te=Math.max(0,Math.floor((B-$e-j)*I)),Le=Math.min(15,Math.floor((B+$e-j)*I));m<xe[J]&&(xe[J]=m),m+1>et[we]&&(et[we]=m+1);for(let Y=te;Y<=Le;Y++)for(let Ke=we;Ke<=J;Ke++){const W=4*((Y+1)*64+Ke);m<z[W]&&(z[W]=m),m+1>z[W+1]&&(z[W+1]=m+1)}}for(let m=62;m>=0;m--)xe[m+1]<xe[m]&&(xe[m]=xe[m+1]);for(let m=1;m<64;m++)et[m-1]>et[m]&&(et[m]=et[m-1]);for(let m=0;m<64;m++){const x=4*m;z[x]=xe[m],z[x+1]=et[m]}for(let m=64;m<1088;m++){const x=4*m;z[x]>z[x+1]&&(z[x]=0,z[x+1]=0)}n.bounds[0]=R,n.bounds[1]=j,n.bounds[2]=V,n.bounds[3]=I,n.cell[0]=D,n.cell[1]=g,n.valid=1}function rn(n,f){e.activeTexture(e.TEXTURE0+11),e.bindTexture(e.TEXTURE_2D,yt),n.valid&&Ye!==f&&(e.texSubImage2D(e.TEXTURE_2D,0,0,0,64,17,e.RGBA_INTEGER,e.UNSIGNED_INT,n.data),Ye=f),e.uniform4fv(l("gridBounds"),n.bounds),e.uniform2fv(l("gridCell"),n.cell),e.uniform1i(l("useGrid"),n.valid)}const tt=e.createTexture();e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,tt);for(const n of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D_ARRAY,n,e.NEAREST);for(const n of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D_ARRAY,n,e.CLAMP_TO_EDGE);e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA32F,1,1,6);let nt,it,at,Qt=null,rt=!1,$t=!0,ot=null,ut=!0;p.basisHits=0,p.basisCaptures=0;function At(){if(rt)return!0;if(ut||!h||v&&!e.getProgramParameter(h.id,v.COMPLETION_STATUS_KHR))return!1;if(!e.getProgramParameter(h.id,e.LINK_STATUS))return ut=!0,!1;const n=h.at;e.useProgram(h.id),e.uniformBlockBinding(h.id,e.getUniformBlockIndex(h.id,"Geometry"),0),e.uniformBlockBinding(h.id,e.getUniformBlockIndex(h.id,"Inscriptions"),1),e.uniform1i(n("marchSteps"),44),e.uniform1i(n("bounces"),4),e.uniform1i(n("branches"),2),e.uniform1i(n("normalAxes"),3),e.uniform1i(n("guideSteps"),10),e.uniform1i(n("reliefTaps"),5),e.uniform1i(n("lattice"),14);for(const[f,r]of["previous","glyphs","printInk","probe","controlFrame","fieldStop","foot"].entries())e.uniform1i(n(r),f);e.uniform1i(n("previousShare"),7),e.uniform1i(n("controlShare"),8),e.uniform1i(n("grid"),11);for(const[f,r]of Object.entries({noteStops:2.25,tiltY:X,stockDepth:1,diffuser:1}))e.uniform1f(n(f),r);return e.uniform1fv(n("bulb[0]"),Et),e.useProgram(de.id),rt=!0,$t=!0,!0}p.basisReady=()=>At();function wt(n,f,r,R,j,D,g,G,P,$,V){if(!At()||ht||g!==2||!r.length||r.length>6||r.length*4!==f||!Me.length)return 0;const I=[+G];for(let J=0;J<r.length;J++){const te=r[J],Le=1024+4*te;if(H[Le+1]!==R[J]||H[Le]!==0)return 0;I.push(te,n[4*J],n[4*J+1],n[4*J+2])}const z=G?sn(P):[],m=I.concat(n.slice(f),j,D,...Rt.subarray(0,4*r.length),z).join(",");if(m===Qt?.id)return e.uniform3i(l("pairOrigin"),Qt.x,Qt.y,M),e.uniform1i(l("wetPair"),+G),e.uniform1i(l("inkBands"),z.length/4),G&&e.uniform4fv(l("bands[0]"),z),p.basisHits++,5;let x=q,F=K,B=0,oe=0;for(const[J,te,Le,Y]of Me)x=Math.min(x,J),F=Math.min(F,te),B=Math.max(B,J+Le),oe=Math.max(oe,te+Y);if((B-x>ie||oe-F>M)&&!G)return 0;if(!at){if(e.getParameter(e.MAX_TEXTURE_SIZE)<ie)return ut=!0,0;e.activeTexture(e.TEXTURE0+12),nt=re();for(const te of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,te,e.NEAREST);e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,ie,M),it=e.createTexture(),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,it);for(const te of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D_ARRAY,te,e.NEAREST);for(const te of[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T])e.texParameteri(e.TEXTURE_2D_ARRAY,te,e.CLAMP_TO_EDGE);e.texStorage3D(e.TEXTURE_2D_ARRAY,1,e.RGBA32F,ie,M,6),at=e.createFramebuffer(),e.bindFramebuffer(e.FRAMEBUFFER,at);const J=[];for(let te=0;te<6;te++){const Le=e.COLOR_ATTACHMENT0+te;e.framebufferTextureLayer(e.FRAMEBUFFER,Le,it,0,te),J.push(Le)}if(e.drawBuffers(J),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE||e.getError()!==e.NO_ERROR)return e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(at),at=null,e.deleteTexture(nt),nt=null,e.deleteTexture(it),it=null,S(12,Te),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,tt),ut=!0,0;e.bindFramebuffer(e.FRAMEBUFFER,null)}S(12,nt),e.uniform1i(l("wetPair"),+G),e.uniform1i(l("inkBands"),z.length/4),G&&e.uniform4fv(l("bands[0]"),z),e.uniform3i(l("pairOrigin"),x,F,M),e.uniform1i(l("pairMode"),2),e.uniform1i(l("litCount"),0);for(const J of Me)qt(2,(ne-1)%2,-1,2,J,3,x,F);e.uniform1i(l("litCount"),r.length),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,tt);const y=h.at;if(e.useProgram(h.id),$t&&ot){const{s:J,study:te,W:Le,H:Y,count:Ke,zMax:W}=ot;e.uniform2f(y("resolution"),q,K),e.uniform2f(y("extent"),Le,Y),e.uniform1i(y("count"),Ke),e.uniform1f(y("night"),Number(J.night)),e.uniform1i(y("gripChart"),J.grip?1:0),e.uniform1f(y("keySide"),p.side),e.uniform1f(y("softGlaze"),Number(p.soft)),e.uniform1f(y("fillStops"),p.fill),e.uniform1f(y("unit"),J.unit),e.uniform4fv(y("target"),te.aperture),e.uniform2fv(y("aim"),te.aim),e.uniform3fv(y("source"),te.source),e.uniform1f(y("zMax"),W),$t=!1}e.uniform1f(y("reach"),$),e.uniform1f(y("lowest"),V),e.uniform1i(y("litCount"),r.length),e.uniform1iv(y("emitters[0]"),r),e.uniform3fv(y("spectra[0]"),j),e.uniform4fv(y("secondLamps[0]"),Rt),e.uniform2fv(y("lampPhase[0]"),D),e.uniform1i(y("moving"),on),e.uniform4fv(y("regions[0]"),n),e.uniform1i(y("wetPair"),+G),e.uniform1i(y("inkBands"),z.length/4),G&&e.uniform4fv(y("bands[0]"),z),e.uniform3i(y("pairOrigin"),x,F,M),e.uniform4fv(y("gridBounds"),Pe.bounds),e.uniform2fv(y("gridCell"),Pe.cell),e.uniform1i(y("useGrid"),Pe.valid),e.bindFramebuffer(e.FRAMEBUFFER,at);const $e=Math.min(ie,q-x),we=Math.min(M,K-F);e.viewport(0,0,$e,we),e.enable(e.SCISSOR_TEST);for(const[J,te,Le,Y]of Me){const Ke=Math.max(x,J),W=Math.max(F,te),Ee=Math.min(x+$e,J+Le),Re=Math.min(F+we,te+Y);Ee>Ke&&Re>W&&(e.scissor(Ke-x,W-F,Ee-Ke,Re-W),e.drawArrays(e.TRIANGLES,0,3),p.draws++)}return e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,q,K),e.useProgram(de.id),S(12,nt),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,it),e.uniform3i(l("pairOrigin"),x,F,M),e.uniform1i(l("wetPair"),+G),e.uniform1i(l("inkBands"),z.length/4),G&&e.uniform4fv(l("bands[0]"),z),Qt={id:m,x,y:F},p.basisCaptures++,5}let on=0;function qt(n,f,r,R,[j,D,g,G]=[0,0,q,K],P=0,$=0,V=0){e.uniform1i(l("pass"),r),e.uniform1i(l("batches"),R),S(0,U[f]),S(7,Fe[f]);const I=P===3?$:fe?.x,z=P===3?V:fe?.y,m=Math.min(P?I+ie:q,j+g),x=Math.min(P?z+M:K,D+G);for(let F=Math.max(0,D);F<x;F+=pe)for(let B=Math.max(0,j);B<m;B+=pe){const oe=Math.min(pe,m-B),y=Math.min(pe,x-F);if(e.bindFramebuffer(e.FRAMEBUFFER,ct),e.viewport(0,0,oe,y),e.uniform2i(l("tileOrigin"),B,F),e.drawArrays(e.TRIANGLES,0,3),P){e.activeTexture(e.TEXTURE0+(P===3?12:10)),e.copyTexSubImage2D(e.TEXTURE_2D,0,B-I,F-z+(P===2?M:0),0,0,oe,y),p.draws++;continue}e.bindFramebuffer(e.FRAMEBUFFER,Ge[n]),e.viewport(B,F,oe,y),e.useProgram(qe.id),e.uniform2i(qe.at("tileOrigin"),B,F),e.drawArrays(e.TRIANGLES,0,3),e.useProgram(de.id),p.draws+=2}}function sn(n){const f=[],r=[.5,.5,1,1];if(!n.nibPoses?.size||n.inkMotion)return r;for(const R of n.sheetInk.entries){const j=R.string&&n.nibPoses.get(R.lane);if(!j)continue;const{g:D,f:g}=j,[G,P,$,V]=R.shape,[I,z,m,x,F,B]=R.xf,oe=g?D.P(D.wire(g),D.lane(R.lane)):{x:G,y:P},y=3/n.dpr+1.6/n.unit,$e=(we,J,te,Le,Y)=>{const Ke=Math.abs(te-we)*.5+(G===$?Y:0),W=Math.abs(Le-J)*.5+(P===V?Y:0);f.push((I*(te+we)*.5+m*(Le+J)*.5+F)/n.W,(z*(te+we)*.5+x*(Le+J)*.5+B)/n.H,(Math.abs(I)*Ke+Math.abs(m)*W+y)/n.W,(Math.abs(z)*Ke+Math.abs(x)*W+y)/n.H)};g&&$e(G,P,oe.x,oe.y,R.width),$e(oe.x,oe.y,$,V,.24*D.ss+6)}return f.length&&f.length<=48&&f.every(Number.isFinite)?f:r}function _t(n,f,r,R,j,D,g,G,P){const $=R[0];if(ve||ht||g!==2||!r.length||r.length*4!==f||!Me.length)return 0;const V=[+G];for(let x=0;x<r.length;x++){const F=r[x],B=1024+4*F;if(R[x]!==$||H[B+1]!==$||H[B]!==0)return 0;V.push(F,n[4*x],n[4*x+1],n[4*x+2])}const I=G?sn(P):[],z=V.concat(n.slice(f),j,D,...Rt.subarray(0,4*r.length),I).join(",");if(z!==fe?.id){if($<.3)return 0;let x=q,F=K,B=0,oe=0;for(const[y,$e,we,J]of Me)x=Math.min(x,y),F=Math.min(F,$e),B=Math.max(B,y+we),oe=Math.max(oe,$e+J);if((B-x>ie||oe-F>M)&&!G)return 0;if(!Z){if(e.getParameter(e.MAX_TEXTURE_SIZE)<2*M)return ve=!0,0;e.activeTexture(e.TEXTURE0+10),Z=re();for(const y of[e.TEXTURE_MIN_FILTER,e.TEXTURE_MAG_FILTER])e.texParameteri(e.TEXTURE_2D,y,e.NEAREST);if(e.texStorage2D(e.TEXTURE_2D,1,e.RGBA32F,ie,2*M),e.getError()!==e.NO_ERROR)return e.deleteTexture(Z),Z=null,S(10,Te),ve=!0,0}fe={id:z,x,y:F,level:$,wet:+G,dry:!1},e.uniform1i(l("wetPair"),+G),e.uniform1i(l("inkBands"),I.length/4),G&&e.uniform4fv(l("bands[0]"),I),e.uniform3i(l("pairOrigin"),x,F,M),e.uniform1f(l("pairLevel"),$)}else{if(fe.dry)return e.uniform1i(l("wetPair"),fe.wet),e.uniform1i(l("inkBands"),I.length/4),G&&e.uniform4fv(l("bands[0]"),I),e.uniform3i(l("pairOrigin"),fe.x,fe.y,M),e.uniform1f(l("pairLevel"),fe.level),p.pairHits++,4;fe.dry=!0}const m=fe.dry?2:1;e.uniform1i(l("pairMode"),m),fe.dry&&e.uniform1i(l("litCount"),0);for(const x of Me)qt(2,(ne-1)%2,-1,2,x,m);return fe.dry&&e.uniform1i(l("litCount"),r.length),p.pairCaptures++,fe.dry?4:3}function bn(n){const f=[];for(const[D,g,G,P]of n){const $=Math.max(0,D),V=Math.max(0,g),I=Math.min(q,D+G),z=Math.min(K,g+P);$<I&&V<z&&f.push([$,V,I,z])}f.sort((D,g)=>D[1]-g[1]);const r=[...new Set(f.flatMap(([D,,g])=>[D,g]))].sort((D,g)=>D-g),R=[];let j=[];for(let D=1;D<r.length;D++){const g=r[D-1],G=r[D];let P;const $=[];for(const[V,I,z,m]of f)V>=G||z<=g||(P&&I<=P[1]+P[3]?P[3]=Math.max(P[3],m-P[1]):$.push(P=[g,I,G-g,m-I]));j=$.map(V=>{const I=j.find(z=>z[1]===V[1]&&z[3]===V[3]);return I?(I[2]+=V[2],I):(R.push(V),V)})}return R}const k=12;let O=!1,ue=0;function ye({s:n,scene:f,fb:r,shown:R,print:j,strips:D,prepare:g},G){e.viewport(0,0,ae.width,ae.height),Ve(n.W*n.unit,n.H*n.unit),ue<k&&(G=null,p.traceWeight=++ue/k,ue<k&&(g(!0),e.enable(e.BLEND),e.blendColor(0,0,0,p.traceWeight),e.blendFunc(e.CONSTANT_ALPHA,e.ONE_MINUS_CONSTANT_ALPHA))),e.bindFramebuffer(e.FRAMEBUFFER,r),S(0,U[2]),S(2,R),S(7,Fe[2]),S(14,xt),e.useProgram(d.id),e.uniform2f(d.at("screen"),ae.width,ae.height),e.uniform2f(d.at("extent"),n.W*n.unit,n.H*n.unit),e.uniform1f(d.at("night"),Number(n.night)),window.IntervalFolioLit.bindPrint(e,n,d.at),n.printChanged&&(G=null);let P=q,$=K,V=0,I=0;const z=G&&(G.length||D);if(z){for(const[x,F,B,oe]of G)P=Math.min(P,x),$=Math.min($,F),V=Math.max(V,x+B),I=Math.max(I,F+oe);if(P=Math.floor((P-2)*ae.width/q),$=Math.floor(($-2)*ae.height/K),V=Math.ceil((V+2)*ae.width/q),I=Math.ceil((I+2)*ae.height/K),D)for(const[x,F,B,oe]of D)P=Math.min(P,x-1),$=Math.min($,ae.height-F-oe-1),V=Math.max(V,x+B+1),I=Math.max(I,ae.height-F+1);e.enable(e.SCISSOR_TEST),e.scissor(P,$,V-P,I-$)}e.drawArrays(e.TRIANGLES,0,3),ue<k&&e.disable(e.BLEND),e.disable(e.SCISSOR_TEST),e.bindFramebuffer(e.FRAMEBUFFER,null);const m=ne===64&&ae.width===q&&ae.height===K&&!Me.length&&!p.active.length&&!ht&&!n.inkMotion&&!n.printChanged&&R===j;if(m&&O){e.bindFramebuffer(e.READ_FRAMEBUFFER,Ge[0]),e.blitFramebuffer(0,0,q,K,0,0,q,K,e.COLOR_BUFFER_BIT,e.NEAREST),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),S(0,U[2]),p.draws+=2;return}if(S(0,f),e.generateMipmap(e.TEXTURE_2D),e.useProgram(t.id),e.uniform2f(t.at("extent"),n.W*n.unit,n.H*n.unit),z){const x=Math.log2(Math.max(1,13*ae.width/(n.W*n.unit))),F=2**(1+Math.ceil(x+1.45));e.enable(e.SCISSOR_TEST),e.scissor(P-F,$-F,V-P+2*F,I-$+2*F)}e.drawArrays(e.TRIANGLES,0,3),e.disable(e.SCISSOR_TEST),m&&(e.bindFramebuffer(e.DRAW_FRAMEBUFFER,Ge[0]),e.drawBuffers([Xe[0]]),e.blitFramebuffer(0,0,q,K,0,0,q,K,e.COLOR_BUFFER_BIT,e.NEAREST),e.drawBuffers(Xe),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),O=!0),S(0,U[2]),p.draws+=2}function St(n){if(n.length){e.bindFramebuffer(e.READ_FRAMEBUFFER,Ge[(ne-1)%2]),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,Ge[2]);for(const f of Xe){e.readBuffer(f),e.drawBuffers(f===Xe[0]?[f]:[e.NONE,f]);for(const[r,R,j,D]of n)e.blitFramebuffer(r,R,r+j,R+D,r,R,r+j,R+D,e.COLOR_BUFFER_BIT,e.NEAREST)}e.readBuffer(Xe[0]),e.drawBuffers(Xe)}}let Ot=!1;function jt(){if(Ot=!1,e.getError()!==e.NO_ERROR)throw Error("Invalid Crown frame")}let Ct,Gt=!1;function pn(n){const f=en(n)?pe*pe:196608,r=Math.max(1,Math.floor(f/K));return Math.ceil(q/Math.ceil(q/r))}const Dt=[];function ln(){e.deleteSync(Dt.shift())}const en=n=>n.jam&&ne>0&&ne<4;function cn(){cancelAnimationFrame(Kt),Kt=0,Ct=null,Gt=!1}function yn(){const n=Ct,f=Gt;if(Kt=0,Ct=null,Gt=!1,!se(n.s)||!n.s.ready||!n.s.under.isConnected||n.s.studyMove||e.isContextLost())return;for(;Dt.length&&e.clientWaitSync(Dt[0],0,0)!==e.TIMEOUT_EXPIRED;)ln();const r=en(n.s)&&p.active.length?2:1;if(Dt.length>=r){Xt(n);return}try{if(Ot&&!Dt.length&&jt(),!f&&ne&&n.s.jam&&n.s.raf&&p.active.length&&We+pn(n.s)>=q){Gt=!0,Xt(n);return}wn(n,!0)}catch(R){le(R)}}function Xt(n){const f=Ue&&(n.s.inkMotion&&!n.s.jam||n.s.sheetInk?.signature!==bt);if(ne>=64||n.s.studyMove||f){cn();return}Ct=n,Kt||(Kt=requestAnimationFrame(yn))}function vn(n,f){if(f||!n.s.jam){if(!n.s.jam||!ne||ne===1&&!We||ne===64)for(;Dt.length;)ln();ne<64&&Dt.push(e.fenceSync(e.SYNC_GPU_COMMANDS_COMPLETE,0))}Xt(n)}let Be,je;function zn(n,f){if(n!==Be){Be=n,je=new Map;for(const[r,R]of n.entries()){const j=R.el?.dataset,D=+j?.s,g=+j?.f;!Number.isInteger(D)||!Number.isInteger(g)||R.el.classList.contains("m-was")||(je.has(D)||je.set(D,[]),je.get(D).push({index:r,f:g,k:R}))}for(const r of je.values())r.sort((R,j)=>R.f-j.f)}return je.get(f)}function wn(n,f=!1){const{s:r,p:R,study:j,key:D,instances:g,mask:G,print:P,fieldStop:$,reprint:V}=n,I=r.unit,z=r.W*I,m=r.H*I,x=1.85*Math.max(z,m),F=r===Lt&&p.mode==="path-traced",B=D!==ft||R.mask!==dn||r!==Lt;let oe=!1;if(!f&&((!r.jam||B||!ne)&&cn(),Gt&&(oe=!r.studyMove&&r.sheetInk?.signature===bt,cn()),!oe&&ne&&!B&&!V&&!Ue&&!Me.length&&!p.active.length)){(n.strips||r.printChanged)&&ye(n,[]),Xt(n);return}e.useProgram(de.id),e.bindVertexArray(null),e.disable(e.BLEND),e.disable(e.SCISSOR_TEST);const y=r.marks.map((W,Ee)=>Ee).sort((W,Ee)=>g[24*W+4]-g[24*Ee+4]);function $e(W,Ee,Re,kt,Tt,pt,st){const be=g[Re+2],Ce=r.marks[y[Ee]],N=m*.5+(Tt-m*.5)*E,Mt=pt+(!r.grip&&be<10&&g[Re+15]!==0&&g[Re+15]!==3?.096:.41)*be;W.set([kt+Mt*(.036+(z*.5-kt)/x),N+Mt*(X+(m*.5-N)/x),be,Ce.type],4*Ee),W.set([pt,st,g[Re+4],g[Re+5]],1024+4*Ee)}let we=B;if(B){const W=r.marks.some(zt),Ee=y.filter(be=>!zt(r.marks[be])).map(be=>{const Ce=24*be,N=r.marks[be];return[N.id,N.lab?.textContent,N.sub?.textContent,...g.subarray(Ce+2,Ce+6),...g.subarray(Ce+12,Ce+24)]}).join("|");we=!(W||ht)||Ee!==un||D!==ft||r!==Lt,un=Ee,ht=W,(r!==Lt||D!==ft)&&Jt(),Lt=r,ft=D,dn=R.mask;const Re=r.cw*r.ch,kt=Math.max(1.5,window.devicePixelRatio||1),Tt=r.jam&&!r.grip?Math.max(kt/r.dpr,Math.sqrt(2e6/Re)):1,pt=Math.min(1,Tt,Math.sqrt(6e6/Re));he(Math.max(1,Math.round(r.cw*pt)),Math.max(1,Math.round(r.ch*pt))),e.uniform2f(l("extent"),z,m),e.uniform1i(l("count"),y.length),e.uniform1i(l("roomLights"),j.aperture[2]>0?3:2),e.uniform1f(l("night"),Number(r.night)),e.uniform1i(l("gripChart"),r.grip?1:0),e.uniform1f(l("keySide"),p.side),e.uniform1f(l("softGlaze"),Number(p.soft)),e.uniform1f(l("fillStops"),p.fill),e.uniform1f(l("unit"),I),e.uniform4fv(l("target"),j.aperture),e.uniform2fv(l("aim"),j.aim),e.uniform3fv(l("source"),j.source);let st=0;for(const[be,Ce]of y.entries()){const N=Ce*24;$e(ce,be,N,g[N+4],g[N+5],.6,0),zt(r.marks[Ce])&&(ce[4*be+1]=-1e6),ce.set(g.subarray(N+12,N+16),2048+4*be),ce.set(g.subarray(N+16,N+20),3072+4*be),Se.set(g.subarray(N+20,N+24),4*be),Se.set(C(r.marks[Ce].id),1024+4*be),st=Math.max(st,g[N+2])}Bt=1.25*st+4,e.bindBuffer(e.UNIFORM_BUFFER,Oe),e.bufferSubData(e.UNIFORM_BUFFER,0,Se),e.uniform1f(l("zMax"),.6*st+4),an(Qe,ce,y.length),Pe.sig="",Ye="",ot={s:r,study:j,W:z,H:m,count:y.length,zMax:.6*st+4},$t=!0}if(!f&&(B||V||Ue)){const W=r.sheetInk?.signature;we&&(bt=r.inkMotion&&!r.jam?null:W),Ue=!!(r.inkMotion||p.active.length||ht),Ue||(W!==bt&&(we=!0),bt=W)}(B||we||!f&&V)&&(fe=null,Qt=null,O=!1,(B||we||!r.jam)&&(We=0)),we&&(ne=0,Me=[],Ft=r.jam&&!r.grip&&!ht&&bt&&document.fonts.status==="loaded"?JSON.stringify([D,r.unit,r.dpr,r.fontEpoch,r.geoSig,r.facePaint,un,bt]):null,Ft||Jt()),oe&&!we&&(f=!0);const J=we&&b();e.viewport(0,0,q,K),S(1,G),S(2,P);const te=!J&&(f||!ne);if(te&&n.ensureDry(r,R),S(3,Te),S(4,U[3]),S(5,$),S(14,Q),S(6,n.lens),S(8,Fe[3]),S(10,Z||Te),S(12,nt||Te),e.activeTexture(e.TEXTURE0+13),e.bindTexture(e.TEXTURE_2D_ARRAY,it||tt),S(9,Ze),e.bindBuffer(e.UNIFORM_BUFFER,_),te){e.uniform1f(l("reach"),Bt),e.bufferSubData(e.UNIFORM_BUFFER,0,ce),e.uniform1i(l("litCount"),0),rn(Qe,"base:"+ft);const W=!ne&&!ue&&(p.active.length||We),Ee=W||f&&p.active.length?pn(r):q,Re=Math.min(q-We,Ee);if(qt(ne%2,1-ne%2,ne,1,[We,0,Re,K]),We+=Re,We<q)return e.bindFramebuffer(e.FRAMEBUFFER,null),e.viewport(0,0,ae.width,ae.height),vn(n,!0),!W;We=0,ne++,ne===2&&(a(),S(4,U[3]),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,q,K),e.readBuffer(Xe[1]),S(8,Fe[3]),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,q,K),e.readBuffer(Xe[0])),St([[0,0,q,K]])}const Le=Me;Me=[];const Y=[];function Ke(W,Ee,Re,kt){Y.push(W,Ee,Re,kt);const Tt=6*Re*q/z,pt=6*Re*K/m;Me.push([Math.floor(W*q/z-Tt),Math.floor((m-Ee)*K/m-pt),Math.ceil(Tt*2)+1,Math.ceil(pt*2)+1])}if(p.motionSpp=0,p.active.length||ht){H.set(ce);const W=[],Ee=[],Re=[],kt=[];let Tt=0,pt=!1,st=.6;for(const[be,Ce]of y.entries()){const N=Ce*24,Mt=g[N],fn=g[N+1],tn=g[N+2];if(g[N+11]>0){const mt=4*W.length,nn=p.material(r,r.marks[Ce]).secondLamp;nn?Rt.set(nn,mt):Rt[mt+3]=0,W.push(be),Ee.push(g[N+8],g[N+9],g[N+10]),Re.push(g[N+11]),kt.push(...C(r.marks[Ce].id))}const lt=r.marks[Ce];if(!g[N+7]&&Math.abs(g[N+6]-.6)<1e-4&&!zt(lt)){if(Mt===g[N+4]&&fn===g[N+5])continue;const mt=r.clay.positions.get(lt);if(mt.x===Math.fround(lt.x)&&mt.y===Math.fround(lt.y))continue}$e(H,be,N,Mt,fn,g[N+6],g[N+7]),st=Math.min(st,g[N+6]);const Wt=r.clay.positions.get(lt);(Wt.x!==Math.fround(lt.x)||Wt.y!==Math.fround(lt.y))&&(pt=!0);const mn=Mt-g[N+4],me=fn-g[N+5];Tt=Math.max(Tt,Math.abs(mn));const He=zt(lt)?tn:tn+Math.hypot(mn,me)/4.9,vt=Math.max(zt(lt)?.22:0,g[N+7],Math.abs(g[N+6]-.6),Math.hypot(mn,me));Ke(Mt,fn,He,vt)}if(e.bufferSubData(e.UNIFORM_BUFFER,0,H),e.uniform1f(l("reach"),Bt+2*Tt),e.uniform1f(l("lowest"),st),e.uniform1i(l("litCount"),W.length),W.length&&(e.uniform1iv(l("emitters[0]"),W),e.uniform1fv(l("bulb[0]"),Re),e.uniform3fv(l("spectra[0]"),Ee),e.uniform4fv(l("secondLamps[0]"),Rt),e.uniform2fv(l("lampPhase[0]"),kt)),Y.length){let N=function(me){const He=Math.max(0,Math.min(me,1));return He*He*(3-2*He)};const be=Y.length;if(!r.grip&&n.shown!==P&&r.nibPoses?.size)for(const[me,He]of r.nibPoses){const vt=zn(r.marks,me),mt=vt?.find(It=>It.k.id===He.a.drive?.id)?.k,nn=vt?.find(It=>It.f>He.f);if(!mt||!nn)continue;const gn=24*nn.index,kn=g[gn],Tn=g[gn+1],En=g[gn+2];if(Math.hypot(kn-mt.x*I,Tn-mt.y*I)>12*mt.M*I)continue;let Rn=!1;for(let It=0;It<be;It+=4)Math.hypot(kn-Y[It],Tn-Y[It+1])+1.2*En<4.9*Y[It+2]&&(Rn=!0);!Rn&&Y.length<4*256&&Ke(kn,Tn,.25*En,0)}on=Me.length,e.uniform1i(l("moving"),on),Me=bn(Me),!we&&!f&&(Y.length!==Zt.length||Y.some((me,He)=>He%4!==3&&me!==Zt[He]))&&St(Le);const Ce=[];for(let me=0;me<be;me+=4){let He=0;for(let vt=0;vt<be;vt+=4){if(me===vt)continue;const mt=Math.hypot(Y[me]-Y[vt],Y[me+1]-Y[vt+1]),nn=.5*(Y[me+2]+Y[vt+2]),gn=N((16-mt/nn)/4);He+=Math.max(r.jam&&r.nib?.5:0,gn)*N(Y[vt+3]/.055)}Ce.push(N(1-He)*N((Y[me+3]-.055)/.1))}for(let me=0;me<Ce.length;me++)Y[4*me+3]=Ce[me];e.uniform4fv(l("regions[0]"),Y);const Mt=12*r.mMed*I,fn=(Math.ceil(Mt*q/z)+1)*(Math.ceil(Mt*K/m)+1),tn=Ce.some(me=>me>0)?Math.max(2,Math.min(12,Math.floor(18e5/fn))):2,lt=y.length+":"+be+":"+Y.slice(0,be).map((me,He)=>He%4===3?0:Math.round(me*100)).join(",")+":"+Math.round(st*1e3);lt!==Pe.sig&&(an(Pe,H,y.length),Pe.sig=lt),rn(Pe,"posed:"+lt),S(2,n.shown);let Wt=pt?0:_t(Y,be,W,Re,Ee,kt,tn,n.shown!==P,r);!Wt&&!pt&&(Wt=wt(Y,be,W,Re,Ee,kt,tn,n.shown!==P,r,Bt+2*Tt,st)),e.uniform1i(l("pairMode"),Wt);const mn=ne>=2?-1:r.jam&&r.nib&&!Wt?-3:-2;for(const me of Me)qt(2,(ne-1)%2,mn,tn,me);Wt&&e.uniform1i(l("pairMode"),0),p.motionSpp=4*tn}}!Y.length&&!we&&!f&&St(Le),Zt=Y,ye(n,B||we||f||V?null:Le.concat(Me)),B&&(F?Ot=!0:jt()),p.mode="path-traced",p.spp=4*ne,vn(n,te||J)}return p.traceLinkMs=performance.now()-u,wn.deferDry=!0,wn},Ut.crown={shader:`#version 300 es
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
`},Ut.charts=function(w,e,ae){"use strict";const _e=new Set,re=new Map;let v;function p(le,L){le.gripError||(le.gripError=String(L),_e.clear(),console.warn("Folio is using standard chart lighting",L),queueMicrotask(()=>le.refreshSurfaces?.()))}function se(le){const L=document.createElement("canvas"),c=L.getContext("webgl2",{alpha:!0,premultipliedAlpha:!1,depth:!1,antialias:!1});if(!c?.getExtension("EXT_color_buffer_float"))throw Error("Missing linear plate");L.addEventListener("webglcontextlost",E=>{E.preventDefault(),p(le,"Chart context lost")});function Ae(E){const l=c.createProgram();for(const[ee,ce]of[[c.VERTEX_SHADER,e.vertex],[c.FRAGMENT_SHADER,E]]){const H=c.createShader(ee);c.shaderSource(H,ce),c.compileShader(H),c.attachShader(l,H),c.deleteShader(H)}c.linkProgram(l);const _={};return{id:l,at:ee=>ee in _?_[ee]:_[ee]=c.getUniformLocation(l,ee)}}const ge=Ae(ae.dye),ke=Ae(e.chart),ze=Ae(ae.film.replace("300 es",`300 es
#define CHART`).replaceAll("negative","plate"));function Ie(E=!1){const l=c.createTexture();c.bindTexture(c.TEXTURE_2D,l),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR);for(const _ of[c.TEXTURE_WRAP_S,c.TEXTURE_WRAP_T])c.texParameteri(c.TEXTURE_2D,_,E?c.REPEAT:c.CLAMP_TO_EDGE);return l}function Ne(E,l){if(re.has(E))return re.get(E);re.set(E,null),fetch(w.files[E]).then(_=>{if(!_.ok)throw Error("Missing "+E);return new Response(_.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()}).then(_=>{if(le.gripError)return;if(_.byteLength!==l[0]*l[1]*4)throw Error("Invalid "+E);const ee=Ie(E==="fibre");c.texImage2D(c.TEXTURE_2D,0,c.RGBA8,...l,0,c.RGBA,c.UNSIGNED_BYTE,new Uint8Array(_)),re.set(E,ee);for(const ce of _e)ce.ready&&ce.pcTrace&&ce.host.isConnected&&(ce.valid=null,ce.schedule(!1));_e.clear()}).catch(_=>p(le,_))}const u=c.createFramebuffer(),de=Ie(),qe=Ie(),i=Ie(),d=Ie(),t=new Float32Array(64),h=new Float32Array(64),s=new Float32Array(32);let o,T=!1;function X(E,l,_,ee){c.activeTexture(c.TEXTURE0+_),c.bindTexture(c.TEXTURE_2D,ee),c.uniform1i(E.at(l),_)}return(E,l,_)=>{const ee=Ne("fibre",w.fibre),ce=Ne((E.night?"night":"day")+"-light",w.light);if(!ee||!ce)return _e.add(E),!1;if(!T){for(const{id:Q}of[ge,ke,ze])if(!c.getProgramParameter(Q,c.LINK_STATUS))throw Error([c.getProgramInfoLog(Q),...c.getAttachedShaders(Q).map(Te=>c.getShaderInfoLog(Te))].join(" "));T=!0}const{cw:H,ch:Se,unit:Oe,under:S}=E;if(c.bindFramebuffer(c.FRAMEBUFFER,u),L.width!==H||L.height!==Se||!o){L.width=H,L.height=Se,c.viewport(0,0,H,Se);for(const Q of[i,d])if(c.bindTexture(c.TEXTURE_2D,Q),c.texImage2D(c.TEXTURE_2D,0,c.RGBA16F,H,Se,0,c.RGBA,c.HALF_FLOAT,null),c.texParameteri(c.TEXTURE_2D,c.TEXTURE_MIN_FILTER,c.LINEAR_MIPMAP_LINEAR),c.framebufferTexture2D(c.FRAMEBUFFER,c.COLOR_ATTACHMENT0,c.TEXTURE_2D,Q,0),c.checkFramebufferStatus(c.FRAMEBUFFER)!==c.FRAMEBUFFER_COMPLETE)throw Error("Invalid chart plate")}if(o!==l.ink||l.dirty){for(const[Q,Te]of[[de,l.ink],[qe,l.mask]])c.bindTexture(c.TEXTURE_2D,Q),c.texImage2D(c.TEXTURE_2D,0,c.RGBA,c.RGBA,c.UNSIGNED_BYTE,Te);o=l.ink,l.dirty=!1}function gt(Q,Te){c.framebufferTexture2D(c.FRAMEBUFFER,c.COLOR_ATTACHMENT0,c.TEXTURE_2D,Te,0),c.useProgram(Q.id),X(Q,"fibre",1,ee),c.uniform2f(Q.at("extent"),E.W*Oe,E.H*Oe),c.uniform2f(Q.at("pixels"),H,Se),c.uniform1f(Q.at("night"),+E.night)}if(_.length){t.fill(0);for(const{k:Q,I:Te,phase:Et}of _){const pe=Number(Q.id.slice(1));if(!(pe>=0&&pe<16)||Q.type>2)continue;const Ze=window.IntervalFolioLit.chartDye(Q,E.night);for(let ct=0;ct<3;ct++)t[4*pe+ct]=Te*Ze[ct];t[4*pe+3]=E.night?1:Q.type===2?.27:.21,s[2*pe]=Q.type,s[2*pe+1]=Q.sw/(2*Q.M),h[4*pe]=Q.x*Oe,h[4*pe+1]=(E.H-Q.y)*Oe,h[4*pe+2]=Q.M*Oe,h[4*pe+3]=Et}gt(ge,d),X(ge,"separation",0,qe),c.uniform4fv(ge.at("radiance[0]"),t),c.uniform4fv(ge.at("stops[0]"),h),c.uniform2fv(ge.at("pens[0]"),s),c.drawArrays(c.TRIANGLES,0,3)}gt(ke,i),X(ke,"printInk",0,de),X(ke,"illumination",2,ce),X(ke,"typePlate",4,qe),X(ke,"emitted",3,d),_.length&&c.generateMipmap(c.TEXTURE_2D);const{at:De}=ke;return c.uniform1i(De("sounding"),_.length?1:0),c.uniform1f(De("side"),le.side),c.uniform1f(De("fill"),le.fill),c.uniform4fv(De("page"),E.vp||[0,0,E.W,E.H]),c.uniform1f(De("pageUnit"),Oe),c.drawArrays(c.TRIANGLES,0,3),c.bindFramebuffer(c.FRAMEBUFFER,null),c.useProgram(ze.id),X(ze,"plate",0,i),c.generateMipmap(c.TEXTURE_2D),c.uniform2f(ze.at("extent"),E.W*Oe,E.H*Oe),c.drawArrays(c.TRIANGLES,0,3),(S.width!==H||S.height!==Se)&&(S.width=H,S.height=Se),E.uctx.globalCompositeOperation="copy",E.uctx.drawImage(L,0,0),!0}}return(le,L,c,Ae)=>{if(!L.ink||!le.sheetInk||Ae.gripError)return!1;try{return v||=se(Ae),v(le,L,c)}catch(ge){return p(Ae,ge),!1}}},Ut})(),!0),{nx:9,ny:3,tile:112,span:2.62,shadow:72,reach:5.6,W:1130,H:284,fibre:[512,256],light:[640,160],r:13,spp:256,lens:[640,1920],tiltY:0,nightRange:6,covered:!0,fieldStop:[512,48],production:!0,files:{fibre:"optics/fibre.bin?v=93f441c467",lens:"optics/lens.bin?v=29c443a18b","field-stop":"optics/field-stop.bin?v=3fd0f62b2a","day-light":"optics/day-light.bin?v=4231d258ba","day-shadow":"optics/day-shadow.bin?v=6a15953eee","day-face":"optics/day-face.bin?v=aa3b77de31","day-aux":"optics/day-aux.bin?v=3df21831f1","night-light":"optics/night-light.bin?v=c3dd9c524c","night-shadow":"optics/night-shadow.bin?v=17039a6bf2","night-face":"optics/night-face.bin?v=237c9e7a61","night-aux":"optics/night-aux.bin?v=e10094eb64"}},{vertex:`#version 300 es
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
    if(night>.5){vec2 pq=(vec2(side<0.?uv.x:1.-uv.x,uv.y)-vec2(.36,.06))/vec2(.62,.95);float sculpt=1./(1.+.72*dot(pq,pq));float along=(side<0.?uv.x:1.-uv.x)-.42;light*=1.06*(1.-.07*uv.y)/(1.+2.*along*along)/(.52+.58*sculpt);}else light*=vec3(1.,.908,.787);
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
    float spill=min(.42,max(scatter.r,max(scatter.g,scatter.b))*mix(2.1,28.,night))
              *smoothstep(0.,3.2,min(margin.x,margin.y));
    coverage+=spill;
    float facing=dot(slope,vec2(.62,.84))*3.15;
    vec3 added=chartExposure(here.rgb*here.a,scatter,tooth,facing,night,
                             ink,plate.a,radiance);
    // By day the card is brighter than this stock. Expose bare paper up to
    // it, so spill can only add light.
    radiance*=1.+.6*(1.-night)*(1.-ink.a)*smoothstep(0.,.05,spill);
    radiance+=added;
  }
  // The chart is ink on its own card. Bare stock stays clear, so the
  // card's paper shows through.
  return vec4(radiance,smoothstep(0.,.30,coverage));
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
}`},function(A,w,e,ae,_e){"use strict";if(A.ink=e,A.dry=null,!e||!w.sheetInk){w.printedIndices=[],w.inkMs=0;return}const re=performance.now(),v=w.night,p=!!w.host?.closest?.("[data-look=plain]"),se=t=>{if(!p)return t;const[h,s,o]=[1,3,5].map(X=>parseInt(t.slice(X,X+2),16)),T=Math.round(.2126*h+.7152*s+.0722*o).toString(16).padStart(2,"0");return"#"+T+T+T},le=se(v?"#ebe5d8":"#25221f"),L=se(v?"#c6b9a5":"#49433a"),c=v?"#8aaee6":"#264e94",Ae=v?"#e8826b":"#b63721",ge=v?"screen":"multiply",ke=[w.unit,w.dpr,v,p].join("/");A.dieStamp!==ke&&(A.dieStamp=ke,A.dies=new WeakMap);function ze(t,h,s){const[o,T,X,E]=t.xf,[l,_,ee,ce]=t.shape,H=Math.hypot(o*(ee-l)+X*(ce-_),T*(ee-l)+E*(ce-_)),Se=Math.abs(o*E-T*X)*Math.hypot(ee-l,ce-_)/H;return Number.isFinite(Se)&&Se?Math.max(h/w.unit,s/w.dpr)/Se:t.width}const Ie=w.grip?v?[-2,0,6]:[-2,0,3]:v?[5,0,-4]:[-9,0,9],Ne=t=>{if(typeof t!="string")return t;let h=t[0]==="#"?[1,3,5].map(T=>parseInt(t.length<5?t[(T+1)/2].repeat(2):t.slice(T,T+2),16)):(t.match(/[\d.]+/g)||[]).slice(0,3).map(Number);if(t.startsWith("color("))h=h.map(T=>T*255);else if(t[0]!=="#"&&!t.startsWith("rgb"))return t;if(h.length<3||Math.max(...h)-Math.min(...h)>22)return t;const s=t[0]==="#"?null:t.match(/(?:\/|,[^,]+,[^,]+,)\s*([\d.]+%?)\s*\)$/)?.[1],o=.2126*h[0]+.7152*h[1]+.0722*h[2];return(s?"rgba(":"rgb(")+Ie.map(T=>Math.round(Math.max(0,Math.min(255,o+T)))).join(",")+(s?","+s:"")+")"};function u(t){if(A.dies.has(t))return A.dies.get(t);const h=de(t);return p&&(h.stroke=Ne(h.stroke),h.fill=Ne(h.fill)),h}function de(t){const h=" "+(t.die||"")+" ",s=T=>h.includes(" "+T+" "),o={...t};if(A.dies.set(t,o),t.string&&t.sa&&t.kind==="line"){const T=Math.min(2.8,Math.max(.5,t.width));return o.width=ze(t,.5+.49*T+(s("is-iso")?.38:0),1.42),o.stroke=s("is-iso")?le:se(v?"#d4caba":"#322d29"),o.sa*=s("is-iso")?1:v?w.grip?.84:.76:.95,o}if(t.kind==="line"&&t.sa&&(s("udf-fret")||s("udf-nut"))){const T=s("is-octave"),X=s("is-octave-sub");return o.width=ze(t,T?1.22:X?.6:.92,T?1.8:1.3),o.stroke=L,o.sa*=T?v?.68:.85:s("udf-nut")||w.grip?v?.54:.74:v?.46:.74,o.cap="round",o}if(s("udf-nutp")||s("udf-capo"))t.fa&&(o.fill=le),t.sa&&(o.stroke=L);else if(s("udf-fretnum"))p||(o.fill=v?"#d8cfc0":"#2e2a26"),o.sa=0,o.fa=v?.84:.92;else if(s("udf-warp-seam"))o.stroke=p?L:c,o.sa*=v?.54:.68,o.cap="round";else if(s("udf-inlay")&&!s("udf-peg"))o.fill=L,o.fa*=s("is-side")?v?.66:.88:v?.48:.67;else if(s("udf-tab"))s("t-a")||s("t-b")?(v&&s("t-b")&&(o.fill=c),o.fa*=v?.72:.88):(o.fill=v?L:se("#5a544b"),o.fa*=v?.68:.78);else if(s("udf-link")){if(s("k-unison")&&t.span)o.stroke=le,o.width=2.05,o.cap="round";else if(s("udf-link-a")&&!s("k-lane")&&!s("k-grip")&&!s("k-unison"))return o.sa=o.fa=0,o;s("udf-link-b")&&t.sa&&(o.cap="round",o.join="round",t.span&&!s("k-unison")&&!s("k-pull")&&(o.width=Math.max(2.1,t.width))),s("k-pull")&&t.sa&&(o.stroke=s("t-whole")?c:Ae,o.sa*=v?.78:.9,o.cap="round",o.join="round"),(!s("k-unison")||t.span)&&(o.overprint=ge)}else if(s("udf-n-shape")&&t.reserve&&!w.grip)o.reserve=!0,o.fa=1,o.first=!1,o.width=t.width*.9,o.sa*=v?.74:.88,v&&(o.stroke==="rgb(144, 185, 252)"?o.stroke=c:o.stroke==="rgb(186, 178, 162)"&&(o.stroke=se("#c6b9a5")));else if(s("udf-ribbon-bar")&&t.sa&&!s("active"))o.reserve=!0,o.fa=1,o.first=!1;else if(t.kind==="text"){const T=!w.grip&&(s("udf-n-label")||s("udf-n-sub")),X=s("udf-step")||s("udf-anno")||s("udf-hull-t")||s("fb-shift-tag")||s("fb-chunk-tag")||s("fb-calliper-txt");(T||X)&&(o.sa=0,o.relief=T?2.15:s("fb-shift-tag")?4.5:2.6,s("fb-shift-tag")&&(o.fill=s("is-bwarp")?c:s("is-tritone")?Ae:le),T&&v&&(o.fa*=.84,o.fill==="rgb(144, 185, 252)"?o.fill=c:o.fill==="rgb(186, 178, 162)"&&(o.fill=se("#cfc3b0"))))}else if(s("fb-calliper-pin-a")||s("fb-calliper-pin-b"))o.stroke=s("fb-calliper-pin-a")?Ae:c,o.overprint=ge;else if(s("ring")||s("udf-n-pulse")||s("udf-hull-a")||s("udf-barre")||s("udf-lane")||s("udf-region")||s("fb-triad-tie")||s("fb-inversion")||s("fb-octave-arc")||s("fb-camp-arc")||s("fb-calliper-arc")||s("fb-rs-rect")||s("fb-rs-stack")||s("fb-chunk-cap"))if(o.overprint=ge,v&&o.fa&&(s("udf-lane")||s("udf-hull-a")||s("fb-rs-stack")||s("fb-rs-rect"))&&(o.fa*=.2),v&&o.fa&&s("udf-region")&&/ t-(door|tile)/.test(h)&&(o.fa*=.34),v&&o.fa&&s("fb-chunk-cap")&&(o.fa*=.5),s("ring")){const T=s("home-cue")||s("other-cue");o.cap="round",o.join="round",o.width=t.width*(T?.78:.74),T?(v&&s("home-cue")&&(o.stroke=c),o.sa*=v?.74:.86):(o.stroke=se(v?"#d4caba":"#36312b"),o.sa*=v?.76:.84)}else s("udf-region")&&!/ t-(door|tile)/.test(h)&&t.sa?s("t-a")||s("t-b")?(v&&s("t-b")&&(o.stroke=c),o.sa*=v?.72:.86):(o.stroke=v?L:se("#5a544b"),o.sa*=v?.56:.78,o.width=Math.min(t.width,1.15)):(s("fb-octave-arc")||s("fb-triad-tie"))&&(o.cap="round");return o}const qe=w.sheetInk.entries.map(u);let i=w.inkMotion;if(i?.blot.size){const t=new Map;for(const[h,s]of i.blot)t.set(h,{...s,r:u(s.r)});i={...i,blot:t}}const d={sheetInk:{...w.sheetInk,entries:qe},inkMotion:i,nibPoses:w.nibPoses,nibRects:_e,printedIndices:w.printedIndices};(d.nibPoses?.size||w.jam&&i)&&(A.dry=t=>ae({...d,inkMotion:w.jam?null:i,nibPoses:null,nibRects:null},t,w.dpr)),ae(d,e.getContext("2d"),w.dpr),w.printedIndices=d.printedIndices,w.inkMs=performance.now()-re},(function(A){"use strict";const w=matchMedia("(forced-colors:active), (prefers-contrast:more)"),e={aperture:[0,0,0,0],source:[0,0,1],aim:[1,0],window:[0,0,0,0],unit:1,key:"off"},ae=new WeakMap;function _e(re){const v=re.study;if(!v||re.jam||w.matches)return e;const p=re.host.__udf?.scene;if(!p?.study||p.question||re.host.closest('[data-question],[data-study-light="off"]'))return e;const{unit:se,H:le}=re,L=ae.get(re);if(L&&L.beam===v&&L.unit===se&&L.H===le)return L.packet;const[c,Ae,ge,ke,ze,Ie]=v;if(!(ge>0&&ke>0&&se>0))return e;const Ne=c*se,u=(le-Ae)*se,de=Math.max(410,3.2*Math.max(ge,ke))*se,qe=[Ne,u,ge*se,ke*se],i=[ze,-Ie],d=A?[Ne+.84*de,u-.86*de,de]:[Ne-.4*de,u-.6*de,de],t=[...qe,...i,se].map(Math.fround).join(","),h={aperture:qe,source:d,aim:i,window:[0,0,0,0],unit:se,key:t};return ae.set(re,{beam:v,unit:se,H:le,packet:h}),h}return{frame:_e}})(!0));
