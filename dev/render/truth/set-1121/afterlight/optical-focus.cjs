// Conditional caustic test for the existing frosted underside source.
// Units and lower-foot dimensions come from porcelain-02/{geometry,
// scene}. The emitter sits 0.035 board units *below* the foot. A clear
// version of the foot cannot redirect an escaping downward ray unless
// their paths actually intersect. A raised emitter is a positive control.
'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const {sha}=require('./bake.cjs');
const out=process.argv[2]?path.resolve(process.argv[2]):path.join(__dirname,'assets');
const R=13,r=.069*R,centerInset=.024*R+r,index=1.51;
const levels=[0,3.5191,7.0382,10.5573,14.0764];
const width=64,scale=20/(2*R),rays=1<<20;
const source=require('./optical-shader.cjs').reference;
assert(source.includes('float z=motion.x-.035;'));
assert(source.includes('piece.w==1.?.85:piece.w==2.?.74'));
assert(source.includes('float r=mix(.069,.137'));
const report={samples:rays,seed:3317,diameter:20,profile:'cos² disk radiance',
  heights:levels,withheld:[levels[1],levels[3]],width,limitInDisplayLevels:1,
  geometry:{index,radius:R,rounding:r,centerInset,emitterOffset:-.035},
  shader:sha(source),observations:[]};

function outline(x,y,diamond){
  if(!diamond)return Math.sqrt(x*x+y*y)-R;
  const tip=Math.SQRT2*(.875-.376)+.376;
  const u=x*tip/1.115,v=y*tip;
  const a=Math.abs(u+v)*Math.SQRT1_2-(.875-.376)*R;
  const b=Math.abs(u-v)*Math.SQRT1_2-(.875-.376)*R;
  return Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(Math.max(a,b),0)-.376*R;
}
// A hypothetical transparent cross-section within the rolled toe. The
// broad reference keeps every other path identical. The positive control
// recesses the same frosted source to the midpoint of the curved glass.
function bead(x,y,z,d){
  const u=outline(x,y,d)+centerInset;
  return Math.sqrt(u*u+(z-r)*(z-r))-r;
}
function trace(x,y,z,dx,dy,dz,diamond){
  // Exact rejection against the z slab enclosing the entire clear lip.
  if(z<=0&&dz<0)return null;
  let inside=bead(x,y,z,diamond)<0,contacts=0;
  for(let i=0;i<96;i++){
    if(z<0&&dz<0)break;
    if(z>2*r&&dz>0)return false;
    const step=Math.abs(bead(x,y,z,diamond))*.75;
    if(step>.0001){
      x+=dx*step;y+=dy*step;z+=dz*step;
      continue;
    }
    const e=.0001;
    let nx=bead(x+e,y,z,diamond)-bead(x-e,y,z,diamond);
    let ny=bead(x,y+e,z,diamond)-bead(x,y-e,z,diamond);
    let nz=bead(x,y,z+e,diamond)-bead(x,y,z-e,diamond);
    const length=Math.hypot(nx,ny,nz)*(inside?-1:1);
    nx/=length;ny/=length;nz/=length;
    const eta=inside?index:1/index;
    const cosine=-(nx*dx+ny*dy+nz*dz);
    const disc=1-eta*eta*(1-cosine*cosine);
    if(disc<0){
      dx+=2*cosine*nx;dy+=2*cosine*ny;dz+=2*cosine*nz;
    }else{
      const phase=eta*cosine-Math.sqrt(disc);
      dx=eta*dx+phase*nx;dy=eta*dy+phase*ny;dz=eta*dz+phase*nz;
      inside=!inside;
    }
    contacts++;
    x+=dx*.002;y+=dy*.002;z+=dz*.002;
  }
  if(!contacts)return null;
  if(inside||dz>=0)return false;
  return {x,y,z,dx,dy,dz};
}
function raster(a,x,y){
  const u=Math.floor(width/2+x*scale),v=Math.floor(width/2+y*scale);
  if(u>=0&&v>=0&&u<width&&v<width)a[v*width+u]++;
}
function test(diamond,offset,heights){
  let seed=report.seed;
  function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0;
    return seed/4294967296;
  }
  const fields=heights.map(height=>({height,broad:new Uint32Array(width**2),clear:new Uint32Array(width**2)}));
  const aperture=(diamond?.74:.85)*R;
  let intercepted=0,missedPaper=0;
  for(let sample=0;sample<rays;sample++){
    const a=2*Math.PI*random(),b=2*Math.PI*random();
    const t=aperture*Math.sqrt(random());
    const x=t*Math.cos(a),y=t*Math.sin(a);
    // Radiance times projected area times solid angle gives 4 cos³θ d(cos θ).
    const dz=-Math.sqrt(Math.sqrt(random()));
    const u=Math.sqrt(1-dz*dz),dx=u*Math.cos(b),dy=u*Math.sin(b);
    const hit=trace(x,y,offset,dx,dy,dz,diamond);
    if(hit!==null)intercepted++;
    if(hit===false)missedPaper++;
    for(const {height,broad,clear} of fields){
      if(height+offset<=0)continue;
      const time=-(height+offset)/dz;
      const X=x+dx*time,Y=y+dy*time;
      raster(broad,X,Y);
      if(hit===null)raster(clear,X,Y);
      else if(hit){
        const delay=-(height+hit.z)/hit.dz;
        raster(clear,hit.x+hit.dx*delay,hit.y+hit.dy*delay);
      }
    }
  }
  const result={shape:diamond?'diamond':'circle',offset,aperture,intercepted,missedPaper,samples:[]};
  const image=new PNG({width:width*heights.length,height:width*3});
  for(const [column,{height,broad,clear}] of fields.entries()){
    const sum=field=>field.reduce((a,b)=>a+b,0);
    const incident=sum(broad),received=sum(clear);
    const normalization=received?incident/received:1;
    const display=n=>Math.round(255*(1-Math.exp(-.75*n*width**2/rays)));
    let max=0,peak=0,total=0,visible=0;
    for(let i=0;i<width**2;i++){
      const x=i%width,y=Math.floor(i/width);
      const delta=Math.abs(display(broad[i])-display(clear[i]*normalization));
      const outside=outline((x+.5-width/2)/scale,(y+.5-width/2)/scale,diamond)>.5;
      if(outside){max=Math.max(max,delta);total+=delta;visible++}
      peak=Math.max(peak,delta);
      for(const [row,v] of [display(broad[i]),display(clear[i]*normalization),delta].entries()){
        const k=4*((row*width+y)*image.width+column*width+x);
        image.data[k]=image.data[k+1]=image.data[k+2]=v;
        image.data[k+3]=255;
      }
    }
    result.samples.push({height,incident,received,normalization,maxOutside:max,meanOutside:total/visible,max:peak});
  }
  const file='focus-'+result.shape+(offset>0?'-recessed':'')+'.png';
  const bytes=PNG.sync.write(image);
  fs.writeFileSync(path.join(out,file),bytes);
  result.image={file,sha256:sha(bytes)};
  return result;
}
fs.mkdirSync(out,{recursive:true});
for(const diamond of [false,true]){
  const current=test(diamond,-.035,levels);
  const diagnostic=test(diamond,r,[levels[4]]);
  console.log(current.shape,'lip strikes',current.intercepted,'recessed',diagnostic.intercepted,
    'recessed outside peak',diagnostic.samples[0].maxOutside);
  assert.equal(current.samples[0].incident,0);
  assert(current.samples.slice(1).every(s=>s.incident>0));
  assert(diagnostic.intercepted>0&&diagnostic.samples[0].maxOutside>1,'Blind detector');
  assert(current.samples.every(s=>s.maxOutside<report.limitInDisplayLevels),'Evaluate a focus texture before adoption');
  report.observations.push({current,diagnostic});
}
report.decision='drop';
report.reason='All rays from the baffled source leave below the rounded foot. A clear toe redirects none. Only the recessed positive control produces a change.';
report.scope='Direct underside disk only. Side emission, internal scattering and the passive reflected studio remain independent. No fitted runtime texture.';
fs.writeFileSync(path.join(out,'focus.json'),JSON.stringify(report,null,2)+'\n');
