'use strict';
// Forward trace a radial section of the emitting bevel at 32 elevations.
// The light originates inside a translucent opal core. Snell refraction at
// the clear rounded outer wall focuses some of it into arcs on the sheet.
// Distances are normalised to a 13-unit radius. No random source jitter.
const width=256,rows=32,range=2.5;
function caustic(){
  const result=Buffer.alloc(width*rows*4),ior=1.49;
  const side=new Float64Array(width*3);
  const power=[.72,1.06,1.61];
  const transmit=[.028,.022,.016];
  for(let y=0;y<rows;y++){
    const lift=.195*y/(rows-1);
    side.fill(0);
    // Sample arclength on the foot independently from the source width.
    for(let k=0;k<384;k++){
      const tilt=(-86+97*(k+.5)/384)*Math.PI/180;
      const x=.86+.14*Math.cos(tilt), h=.146+.14*Math.sin(tilt);
      for(let i=0;i<64;i++){
        const cx=.68+.126*((i*13%64+.5)/64-.5);
        const cz=.225+.136*((i+.5)/64-.5);
        const a=Math.atan2(h-cz,x-cx)-tilt;
        const sine=ior*Math.sin(a);
        if(Math.abs(sine)>=1)continue;
        const exit=tilt+Math.asin(sine);
        if(exit>=-.001)continue;
        const along=-(h+lift)/Math.tan(exit);
        const r=x+along;
        const distance=r-1;
        if(distance<-.19||distance>range+.12)continue;
        const path=Math.hypot(x-cx,h-cz),ct=Math.sqrt(1-sine*sine),ci=Math.cos(a);
        const rs=(ior*ci-ct)/(ior*ci+ct),rp=(ior*ct-ci)/(ior*ct+ci);
        const watts=(1-.5*(rs*rs+rp*rp))*ci*x/(r*path*path);
        for(let c=0;c<3;c++){
          const intensity=watts*Math.exp(-power[c]*path);
          const sigma=transmit[c]+along*.029;
          const m=distance*width/range,sw=sigma*width/range;
          for(let j=Math.max(0,Math.floor(m-sw*3));j<Math.min(width,m+sw*3);j++){
            const t=(j+.5-m)/sw;
            side[j*3+c]+=intensity*Math.exp(-.5*t*t)/sw;
          }
        }
      }
    }
    // One common exposure for all lifts so the focus broadens naturally.
    for(let j=0;j<width;j++){
      let rgb=0;
      for(let c=0;c<3;c++){
        const linear=side[j*3+c];
        rgb+=linear;
        result[(y*width+j)*4+c]=Math.min(255,Math.round(255*Math.sqrt(linear/28000)));
      }
      result[(y*width+j)*4+3]=Math.min(255,Math.round(rgb/310));
    }
  }
  return result;
}
// Separable diffusion on the existing traced irradiance, independently per
// colour channel. Keep a direct term, a short scatter and a wider return.
// The opaque charcoal body only transmits through its opal channel.
// Keep the height field (A) byte-identical for glyph registration.
function scatter(input,spec,night){
  const {tile:n,nx,ny,span}=spec;
  const out=Buffer.from(input);
  const energy=new Float32Array(n*n),temp=energy.slice(),sum=energy.slice();
  const kernels=[.044,.158].map(f=>{
    const std=n*f/span,k=Float32Array.from({length:Math.ceil(std*3)+1},(_,i)=>Math.exp(-.5*(i/std)**2));
    const total=2*k.reduce((s,x)=>s+x)-1;
    return k.map(v=>v/total);
  });
  for(let t=0;t<ny*4;t++)for(let col=0;col<nx;col++)for(let c=0;c<3;c++){
    const offset=4*n*(t*n*nx+col)+c,slate=t%4===0&&!night;
    for(let y=0;y<n;y++)for(let x=0;x<n;x++){
      const i=y*n+x;
      energy[i]=(input[offset+4*(y*n*nx+x)]/255)**2;
      sum[i]=energy[i]*(slate?.75:.56);
    }
    for(let h=0;h<2;h++){
      const kernel=kernels[h],weight=slate?(h?.09:.16):(h?[.23,.20,.18][c]:[.21,.24,.26][c]);
      for(let i=0;i<energy.length;i++){
        const x=i%n;
        let a=kernel[0]*energy[i];
        for(let j=1;j<kernel.length;j++)
          a+=kernel[j]*((x>=j?energy[i-j]:0)+(x+j<n?energy[i+j]:0));
        temp[i]=a;
      }
      for(let i=0;i<energy.length;i++){
        let a=kernel[0]*temp[i];
        for(let j=1;j<kernel.length;j++){
          const d=j*n;
          a+=kernel[j]*((i>=d?temp[i-d]:0)+(i+d<energy.length?temp[i+d]:0));
        }
        sum[i]+=weight*a;
      }
    }
    for(let y=0;y<n;y++)for(let x=0;x<n;x++)
      out[offset+4*(y*n*nx+x)]=Math.round(255*Math.sqrt(sum[y*n+x]));
  }
  return out;
}
module.exports={caustic,scatter,width,rows,range};
