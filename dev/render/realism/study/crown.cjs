// Independent optical check. Compare two finishes on the same rolled die
// under a true finite source, without the live atlas or reflection shader.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const {host,hash,delta}=require('./replay.cjs');
const {plate,capture,describe,section,plateSpec}=require('./density.cjs');
const room=fs.readFileSync(path.join(__dirname,'window.glsl'),'utf8').replaceAll('\r\n','\n');
const {width,height,px,keys}=plateSpec;
const filenames=['day-rest','day-reverse-rest','day-lit','night-rest','night-lit'];
const widths={satin:'mix(.038,.285,smoothstep(.115,.33,inset))',soft:'.382'};
function replace(src,a,b){
  assert.equal(src.split(a).length,2,'Changed Porcelain 02 source at '+a);
  return src.replace(a,()=>b);
}
function rigFor(finish){
  const initial=host.split('const source=')[1].split(';\n  const boards')[0];
  let gl=section(JSON.parse(initial),'vec2 halfSize()', 'vec3 studio(',room);
  gl=replace(gl,'vec2 halfSpan=halfSize()*panel.z;', 'vec2 halfSpan=lampSize(); mat3 axes=basis();');
  gl=replace(gl,'vec3 v=panel+vec3(halfSpan*uv,0.)-ro;', 'vec3 v=panel+axes*vec3(halfSpan*uv,0.)-ro;');
  gl=replace(gl,'halfSpan.y*d.z*cosine','halfSpan.y*max(0.,dot(d,axes[2]))*cosine');
  // Cast toward the intersection on the sheet from a finite observer.
  // Start 90 units up as the original intersection budget is 1000.
  gl=section(gl,'vec3 ro=vec3(sheet','vec3 throughput=',`
    float focus=1.85*max(extent.x,extent.y);
    vec3 eye=vec3(extent*.5+tilt*focus,focus);
    vec3 rd=normalize(vec3(sheet,0.)-eye);
    vec3 ro=vec3(sheet,0.)+rd*(90./rd.z);`);
  // Smoothstep's derivative has stdev width/sqrt(5) in reflected
  // slope. Halve for an approximate microfacet normal slope scale.
  // The GGX lobe has heavier tails, so this is a design comparison.
  gl=section(gl,'rough=clamp((dark?', 'glaze=.041;',`
    rough=max(.0015,${widths[finish]}/(2.*sqrt(5.))+.004*fired+.015*wall);`);
  const trace=replace(host,initial,JSON.stringify(gl));
  const spec=replace(plate,'const marks=keys.map(k=>({...k}));',
    'const marks=keys.map(k=>({...k,black:k.black&&!night}));');
  return {host:trace,plate:spec,names:filenames,measure,
    source:{...describe(),adaptedPlate:hash(spec),trace:hash(trace),room:hash(room),
    camera:'1.85 × width, same centre and tilt',finish,reflectedHalfWidth:widths[finish],
    conversion:'GGX alpha = reflectedHalfWidth / (2 × sqrt(5)) before grain and cut',
    day:'Window plane, half-slopes .287 and .178, one mullion, charcoal',
    night:'70 px disc at (.24 W, .16 H, 150 px), ivory'}};
}
function measure(folder){
  const image=n=>PNG.sync.read(fs.readFileSync(path.join(folder,n+'.png')));
  const rest=image('day-rest'),reverse=image('day-reverse-rest');
  // Exclude the inlay and background. Compare the two halves of the
  // shoulder of each charcoal piece under the mirrored daylight source.
  function rim(frame){
    const each=keys.filter(k=>k.black).map(k=>{
      const x=k.x/px*2, y=((k.y/px-height/2)/Math.hypot(1,.296)+height/2)*2-3;
      let area=0,moment=0;
      for(let i=Math.floor(x-30);i<x+30;i++)for(let j=Math.floor(y-30);j<y+30;j++){
        const radius=Math.hypot(i-x,j-y);
        if(radius<20||radius>=28)continue;
        const q=(j*frame.width+i)*4;
        const v=Math.max(0,frame.data[q+1]-90);
        area+=v;moment+=v*(i-x);
      }
      return area?moment/area/2:null;
    });
    const valid=each.filter(x=>x!==null);
    return {count:valid.length,centroid:valid.reduce((a,b)=>a+b,0)/valid.length};
  }
  const box=[width-30,height-30,60,60];
  return {forward:rim(rest),reverse:rim(reverse),
    dayStrike:delta(rest,image('day-lit'),box),
    nightStrike:delta(image('night-rest'),image('night-lit'),box)};
}
async function main(){
  const name=process.argv[2]||'crown';
  assert(/^[a-z0-9-]+$/.test(name));
  const parent=path.join(__dirname,name);
  const verify=process.argv.includes('--verify');
  if(!verify)fs.mkdirSync(parent);
  for(const finish of Object.keys(widths)){
    const folder=path.join(parent,finish),recipe=rigFor(finish);
    if(!verify){
      fs.mkdirSync(folder);
      await capture(folder,recipe);
    }
    const report=JSON.parse(fs.readFileSync(path.join(folder,'report.json')));
    assert.deepEqual(report.source,recipe.source);
    for(const n of filenames){
      const f=report.frames[n];
      assert.equal(f.visible,84);
      assert.equal(f.spp,256);
      assert.deepEqual(f.faces,n.endsWith('rest')?[]:[{label:'E',I:.82,lift:1.91}]);
      assert.equal(hash(fs.readFileSync(path.join(folder,n+'.png'))),f.sha256);
      assert.equal(hash(fs.readFileSync(path.join(folder,n+'-size.png'))),f.sizeSHA);
    }
    const signal=measure(folder);
    assert.deepEqual(signal,report.signals);
    console.log(finish,signal);
    assert(signal.forward.centroid<0&&signal.reverse.centroid>0,finish+' window did not reverse');
    assert(signal.dayStrike.mean>10&&signal.nightStrike.mean>10,finish+' strike missing');
  }
}
module.exports={rigFor};
if(require.main===module)main().catch(e=>{console.error(e);process.exitCode=1});
