// The glass that says where you are on the Circle of Fifths. It is the original app's own lens (dev/src/fretboard/circle.js, dev/design/circle-glass), taken out and brought here whole: a low dome of heavy glass with two cut edges, traced once. It bends what is printed under it, throws its own shadow, and gathers the light into the far side of that shadow.
// lens(host) puts one over host. at(x, y, d, night) lays it down, in window pixels. Nothing here knows any music.
function optics() {
  // The clear aperture meets a flat, annular land through a short
  // polished bevel. The second cut breaks the outer edge of the glass.
  const H=.54, R=3.45, foot=.044, ior=1.70;
  const aperture=.815, land=.872, edge=.964;
  const slope=1.32, cutScale=1/Math.sqrt(1+slope*slope);
  const cap=H-R+Math.sqrt(R*R-aperture*aperture);
  const seat=cap-(land-aperture)*slope;
  const sat=x=>Math.max(0,Math.min(1,x));
  function distance(x,y,z) {
    const r=Math.sqrt(x*x+y*y);
    const top=Math.sqrt(r*r+(z-H+R)**2)-R;
    const cut=((r-land)*slope+z-seat)*cutScale;
    const bevel=(r-edge+z-seat)*Math.SQRT1_2;
    const body=z<foot && r>1-foot ? Math.sqrt((r-1+foot)**2+(z-foot)**2)-foot : Math.max(r-1,-z);
    return Math.max(body,bevel,Math.min(z-seat,Math.max(top,cut)));
  }
  // Follow the transmitted ray and the internal reflections separately.
  // Fresnel weights include total internal reflection at the cut edge.
  function trace(px,py,sx,sy,record) {
    const norm=1/Math.sqrt(1+sx*sx+sy*sy);
    let x=px+H*sx,y=py+H*sy,z=H;
    let u=-sx*norm,v=-sy*norm,w=-norm, power=1, length=0;
    for (let k=0;k<8 && power>.009;k++) {
      const sign=k?-1:1;
      let d;
      for(let i=0;i<35;i++) {
        d=sign*distance(x,y,z);
        if(d<.00008) break;
        x+=d*u; y+=d*v; z+=d*w;
        if(z<-.0002) return k>0;
        length+=k?d:0;
      }
      if(d>.001) return k>0;
      // Gradient of the same surface used by the light and camera rays.
      const e=.00005;
      let nx=distance(x+e,y,z)-distance(x-e,y,z);
      let ny=distance(x,y+e,z)-distance(x,y-e,z);
      let nz=distance(x,y,z+e)-distance(x,y,z-e);
      const a=sign/Math.max(.000001,Math.sqrt(nx*nx+ny*ny+nz*nz));
      nx*=a;ny*=a;nz*=a;
      const cos=sat(-(nx*u+ny*v+nz*w));
      const eta=k?ior:1/ior;
      const next=Math.sqrt(Math.max(0,1-eta*eta*(1-cos*cos)));
      const f=next ? .5*(((eta*cos-next)/(eta*cos+next))**2+((cos-eta*next)/(cos+eta*next))**2) : 1;
      const m=eta*cos-next;
      const tx=eta*u+m*nx,ty=eta*v+m*ny,tz=eta*w+m*nz;
      const rx=u+2*cos*nx,ry=v+2*cos*ny,rz=w+2*cos*nz;
      if (!k) {
        record(x,y,z,rx,ry,rz,f,0);
        u=tx;v=ty;w=tz;power=1-f;
      } else {
        if(f<1) record(x,y,z,tx,ty,tz,power*(1-f),length);
        u=rx;v=ry;w=rz;power*=f;
      }
      x+=.001*u; y+=.001*v; z+=.001*w;
    }
    return true;
  }

  // Send light back through the same solid to the paper. Each ray
  // removes its direct illumination and deposits the flux where it lands.
  // Axial symmetry lets one field turn with the lamp.
  const extent=1.9, scale=44, n=256;
  const light=new Float32Array(n*n).fill(1);
  const deposit=(x,y,flux)=>{
    const ix=Math.round(x*scale+n/2), iy=Math.round(y*scale+n/2);
    if(ix>=0 && ix<n && iy>=0 && iy<n) light[iy*n+ix]+=flux;
  };
  const spill=(x,y,z,u,v,w,p,l)=>{
    if(w<-.01) deposit(x-z*u/w,y-z*v/w,p*Math.exp(-.075*l));
  };
  for(let i=-46;i<=46;i++) for(let j=-46;j<101;j++) {
    const x=i/scale, y=j/scale;
    if(trace(x,y,0,-1.10,spill)) deposit(x,y,-1);
  }
  // Finite source and diffuse stock soften the penumbra and caustic.
  const temp=new Float32Array(n*n).fill(1);
  for (let pass=0;pass<12;pass++) {
    const src=pass%2?temp:light, dst=pass%2?light:temp, step=pass%2?n:1;
    for (let i=4*n;i<src.length-4*n;i++)
      dst[i]=(src[i]*4+3*(src[i-step]+src[i+step])+2*(src[i-2*step]+src[i+2*step])+src[i-3*step]+src[i+3*step])/16;
  }
  // The underlay uses the page itself as the refracted texture. Keep
  // the dominant paper ray, plus the reflected room rays for relighting.
  const size=256, half=size/2, pitch=extent/half;
  const map=document.createElement('canvas');
  map.width=map.height=size;
  const ctx=map.getContext('2d');
  if(!ctx) return null;
  const offset=ctx.createImageData(size,size);
  const paper=new Float32Array(size*size*4), sky=[];
  let p=0, best, coverage;
  const receive=(x,y,z,u,v,w,weight,length)=>{
    if(w<-.015) {
      const qx=x-z*u/w,qy=y-z*v/w;
      if(weight>best) {
        best=weight; paper[p]=qx;paper[p+1]=qy;paper[p+2]=length;
      }
      paper[p+3]+=weight*coverage;
    } else if(weight>.006) {
      sky.push(p/4,u,v,w,coverage*weight*Math.exp(-.1*length));
    }
  };
  function sample(x,y) {
    if(!trace(x,y,.065,.32,receive)) receive(x,y,0,0,0,-1,1,0);
  }
  for(let j=0;j<size;j++) for(let i=0;i<size;i++,p+=4) {
    const x=(i+.5-half)*pitch,y=(j+.5-half)*pitch;
    // Resolve partial coverage of the two cuts once, using a rotated
    // four-point grid. The clear centre retains its single sharp ray.
    const rr=x*x+y*y;
    best=0;
    if (rr>.66**2 && rr<1.14**2) {
      const a=pitch/8,b=3*a;
      coverage=.25;
      sample(x-a,y-b); sample(x+b,y-a);
      sample(x+a,y+b); sample(x-b,y+a);
    } else { coverage=1; sample(x,y); }
    offset.data[p]=127.5+255*(paper[p]-x)/(extent*2*.94);
    offset.data[p+1]=127.5+255*(paper[p+1]-y)/(extent*2*.94);
    offset.data[p+3]=255;
  }
  ctx.putImageData(offset,0,0);
  const defs=document.createElementNS('http://www.w3.org/2000/svg','svg');
  defs.setAttribute('width','0');
  defs.setAttribute('height','0');
  defs.setAttribute('aria-hidden','true');
  defs.style.position='absolute';
  defs.innerHTML=`<defs><filter id="glass-optics" primitiveUnits="objectBoundingBox"
      x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
    <feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" href="${map.toDataURL()}" result="ray"/>
    <feDisplacementMap in="SourceGraphic" in2="ray" scale=".94" xChannelSelector="R" yChannelSelector="G"/>
  </filter></defs>`;
  document.body.appendChild(defs);
  const rgb=new Float32Array(size*size*3);
  const coat=ctx.createImageData(size,size);
  const paths=Float32Array.from(sky);
  function render(layer,night,lx,ly,lz,viewX,viewY) {
    const side=-1;
    if(!night){lx=.692*side;ly=-.855;lz=1}
    const len=Math.sqrt(lx*lx+ly*ly+lz*lz), horiz=Math.max(.001,Math.sqrt(lx*lx+ly*ly));
    const ax=lx/horiz,ay=ly/horiz;
    const kx=lx/len,ky=ly/len,kz=lz/len;
    const lampRadius=.466*kz;
    const ex=1/Math.sqrt(1+(lx/lz)**2),ez=-ex*lx/lz;
    rgb.fill(0);
    for(let i=0;i<paths.length;i+=5){
      // First-order change in the viewing direction across the sheet.
      // The sky moves in the polished face even under the distant day light.
      const j=paths[i]*3, power=paths[i+4];
      const dx=paths[i+1]-viewX,dy=paths[i+2]-viewY,dz=paths[i+3];
      const inv=1/Math.sqrt(dx*dx+dy*dy+dz*dz);
      const u=dx*inv,v=dy*inv,w=dz*inv;
      // Folio's divided window, lamp and overhead strip. Directions use
      // the same x-right, y-down, z-up frame as the existing room.
      let lamp=0;
      const front=u*kx+v*ky+w*kz;
      if(front>.60){
        const a=(ex*u+ez*w)/front,b=(ky*ez*u+(kz*ex-kx*ez)*v-ky*ex*w)/front;
        lamp=night ? sat((lampRadius-Math.sqrt(a*a+b*b))*40+.5) :
          sat((.294-Math.abs(a))*65)*sat((.186-Math.abs(b))*65)*sat((Math.abs(a+.067)-.015)*85);
      }
      const a=-.665*u-.747*side*v,b=-.426*side*u+.38*v+.822*w;
      const strip=(side*u-.89*v+.93*w>1.21) ? sat((.47-Math.abs(a))*36)*sat((.134-Math.abs(b))*50)*
         (.12+.88*sat((Math.abs(a-.19)-.012)*100))*(.23+.77*sat((Math.abs(a+.17)-.012)*100)) : 0;
      const flag=side*u<-.1 ? sat((.044-Math.abs(w-.219))*40)*sat((.46-Math.abs(v+.22))*6) : 0;
      // Near the horizon, the opposite wall and the open side of the room
      // return light into the lower bevel by total internal reflection.
      const wall=(.085+.31*(1-w*w)**3) * (1+2*sat((-u*side*.82+v*.57-.915)*13));
      rgb[j]+=power*(wall*(night?.19:1)+1.8*flag+strip*(night?11.5:16.2)+lamp*(night?19:8.46));
      rgb[j+1]+=power*(wall*(night?.26:.92)+2.1*flag+strip*(night?10.2:16)+lamp*(night?15.1:8.7));
      rgb[j+2]+=power*(wall*(night?.39:.86)+2.55*flag+strip*(night?9:15.5)+lamp*(night?10.4:9));
    }
    const out=coat.data;
    for(let j=0,p=0;j<size*size;j++,p+=4) {
      const x=paper[p],y=paper[p+1],l=paper[p+2],thru=paper[p+3];
      const r=Math.sqrt(x*x+y*y);
      const sx=Math.round((ay*x-ax*y)*scale+n/2);
      const sy=Math.round(-(ax*x+ay*y)*scale+n/2);
      const field=sy*n+sx;
      let flux=1;
      if(sx>10 && sy>10 && sx<n-11 && sy<n-11){
        const indirect=(light[field-8]+light[field+8]+light[field-8*n]+light[field+8*n])*.25;
        const fade=sat((extent-Math.max(Math.abs(x),Math.abs(y)))*4);
        flux=1+fade*(light[field]*.59+indirect*.41-1);
      }
      const contact=sat(1-Math.abs(r-.954)*13);
      const edge=sat((r-.63)*4);
      const visibility=(1-(.16+.34*edge)*(1-Math.min(1,flux)))*(1-.71*contact);
      // A narrow return at the rounded heel sits inside the wider penumbra.
      const away=sat(-(ax*x+ay*y)/Math.max(.01,r));
      const heel=r>.95 && r<1.5 ? away**3*Math.exp(-(((r-1.014-.085*away)/.048)**2)) : 0;
      const caustic=sat((flux-1)*.26+heel*.65);
      const base=Math.sqrt(thru*visibility);
      const r0=rgb[j*3],g0=rgb[j*3+1],b0=rgb[j*3+2];
      const spec=Math.min(.96,1.76*g0/(1+1.66*g0));
      const transmission=base*(1-spec)*(1-.22*caustic);
      const alpha=1-transmission*Math.exp(-.102*l);
      out[p+3]=255*alpha;
      if(alpha<.001)continue;
      // Put only the reflected radiance and edge tint over the live
      // transmission. Long paths through the sides absorb red first.
      const energy=255/alpha, tint=transmission*l*(night?.23:1);
      const gain=night?.73:1;
      out[p]=energy*(1.76*r0/(1+1.80*r0)+caustic*.60*gain+tint*.009);
      out[p+1]=energy*(1.84*g0/(1+1.83*g0)+caustic*.53*gain+tint*.069);
      out[p+2]=energy*(1.89*b0/(1+1.86*b0)+caustic*.39*gain+tint*.065);
    }
    if(layer.width!==size)layer.width=layer.height=size;
    layer.getContext('2d').putImageData(coat,0,0);
  }
  return render;
}

let shine = null;
export function lens(host) {
  const node = document.createElement('div'), bend = document.createElement('i'), coat = document.createElement('canvas'); node.className = 'glass_'; node.setAttribute('aria-hidden', 'true'); node.append(bend, coat); host.append(node); let lit = '', ready = false, last = null, frame = 0;
  // The window stands up and to the left of the page, as it does over the clay. It turns a little as the glass goes round, and never so far that it hides the letter.
  const light = (x, y, night) => { shine ??= optics(); if (!shine) return; const lx = -150 - x / innerWidth * 90, ly = -185 - y / innerHeight * 60, k = `${night}:${Math.round(lx / 5)},${Math.round(ly / 5)}`; if (k === lit) return; lit = k; shine(coat, night, lx, ly, 150, (innerWidth / 2 - x) / 12000, (innerHeight / 2 - y) / 12000); };
  const me = {
    node, get where() { return last; },
    at(x, y, d, night) { last = { x, y, d }; node.style.transform = `translate(${(x - d / 2).toFixed(2)}px,${(y - d / 2).toFixed(2)}px)`; node.style.width = node.style.height = d.toFixed(2) + 'px'; if (!ready) { ready = true; requestIdleCallback?.(() => light(last.x, last.y, night)) ?? light(x, y, night); } else light(x, y, night); },
    // Along the ring, never across it. A slow start, a long quiet end and no overshoot.
    go(path, ms, done) { cancelAnimationFrame(frame); const t0 = performance.now(), step = now => { const t = Math.min(1, (now - t0) / Math.max(1, ms)), e = t * t * t * (20 + t * (-45 + t * (36 - 10 * t))); path(e); if (t < 1) frame = requestAnimationFrame(step); else done?.(); }; step(t0); },
    halt() { cancelAnimationFrame(frame); }, end() { cancelAnimationFrame(frame); node.remove(); } };
  return me;
}
// Glass set down on paper: a dry rub, then two very short, high rings. Seconds of sound, ready to play at the moment it lands.
export function touchdown(ctx) {
  const rate=ctx.sampleRate, contact=Math.ceil(.03*rate);
const cue=ctx.createBuffer(1,contact+Math.ceil(.054*rate),rate);
  const samples=cue.getChannelData(0);
  let seed=179, fast=0, slow=0;
  const high=1-Math.exp(-2*Math.PI*3200/rate), low=1-Math.exp(-2*Math.PI*620/rate);
  for (let i=contact-Math.floor(.026*rate); i<samples.length; i++) {
    seed=Math.imul(seed,1664525)+1013904223|0;
    fast+=high*(seed/2147483648-fast);
    slow+=low*(fast-slow);
    const t=(i-contact)/rate;
    const rub=(fast-slow)*(t<0?(1+t/.026)**2:Math.exp(-t*180));
    const phase=2*Math.PI*t;
    const touch=t<0?0:Math.exp(-t*130)*(.35*Math.sin(phase*1870)+.14*Math.sin(phase*3263))
      +.52*Math.exp(-t*270)*Math.sin(phase*355);
    samples[i]=.009*(rub+touch);
  }
  return cue;
}
