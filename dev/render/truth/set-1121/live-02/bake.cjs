// Preintegrate the room, crown and glaze of the porcelain-02 study. The
// runtime supplies the actual glyph, rim, moving lights, relief and paper.
// Only this offline tool needs WebGL2, the HDR probe and float targets.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const trace = require('../porcelain-02/scene.cjs');
const family = process.argv.includes('--family');
const output = path.resolve(__dirname,'../../../../src/folio',family?'porcelain-v3':'porcelain-v2','glaze.webp');

function shader() {
  const host = trace();
  const quoted = host.split('const source=')[1].split(';\n  const boards')[0];
  let f = JSON.parse(quoted);
  function change(from,to){
    assert.equal(f.split(from).length,2,from);
    f=f.replace(from,()=>to);
  }
  // Parameterize the first hit by local xy, so a vertical guitar grid can
  // use the inclined study's view direction without shifting the labels.
  // Retain the original intersection code for all secondary rays.
  change('int id=intersect(ro,rd,distanceToHit,false);',`
      int id;
      if(depth==0){
        id=int(floor(point.x/32.))+4*int(floor(point.y/32.));
        vec4 k=pieces[id];
        vec2 xy=(point+jitter-k.xy)/k.z;
        float d=outline(xy,k.w);
        if(d>.12)return vec3(0.);
        // Continue the foot into a gutter for the mip filters.
        for(int j=0;j<3;j++)
          xy/=1.+max(0.,outline(xy,k.w)+.009);
        float low=.125,high=.5;
        for(int j=0;j<11;j++){
          float t=.5*(low+high);
          if(object(vec3(k.xy+xy*k.z,t*k.z),k,state[id])<0.)low=t;
          else high=t;
        }
        distanceToHit=0.;
        ro=vec3(k.xy+xy*k.z,low*k.z);
      }else id=intersect(ro,rd,distanceToHit,false);`);
  change('if(dark)albedo=mix(albedo,vec3(.039,.032,.025),slit);','');
  // No sounding pieces in this scene. The diffuser selects a second pair of
  // blanks under exactly the same HDR window, camera, paper and room.
  if(family) change('base*=1.-.41*lip;',`base*=1.-.41*lip;
        if(diffuser>.5){
          vec3 feldspar=mix(vec3(.61,.647,.67),vec3(.079,.093,.104),night);
          vec3 body=dark?vec3(.53):feldspar;
          float cloud=.32*grainDepth+.135*fired;
          vec3 undertone=mix(vec3(.32,.26,.185),vec3(.14,.245,.31),smoothstep(-.16,.19,grainDepth));
          base=body*exp(cloud);
          if(!dark)base=mix(base,undertone,.23*smoothstep(.1,.86,lip));
          float foot=smoothstep(.57,.98,lip);
          base=mix(base*(1.-.42*lip),vec3(.039,.037,.035),.89*foot);
        }`);
  // Provide a continuous light across the four nearby material samples.
  // The black and coloured rows must see the same light.
  // Fragment coordinates are bottom-up.
  change('return vec3(extent*.5+h*', 'return vec3(vec2(extent.x*.5,48.-32.*floor(gl_FragCoord.y/128.)) + h*');
  return host.replace(quoted,()=>JSON.stringify(f));
}
async function main(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage({offline:true});
    p.on('pageerror',e=>console.error(e.message));
    await p.setContent('<div id="stage"></div>');
    await p.addScriptTag({content:shader()});
    await p.evaluate(family=>{
      window.eligible1121=()=>true;
      const cv=document.querySelector('#stage'),mask=document.createElement('canvas');
      mask.width=512;mask.height=256;
      const marks=Array.from({length:8},(_,i)=>({
        type:[0,2,1,1.25][i%4],M:13,x:(i%4)*32+16,y:i<4?16:48,black:i>=4,
        glass:true,fill:true
      }));
      const atlas=document.createElement('canvas');
      atlas.width=512;atlas.height=family?1024:512;
      window.atlas=atlas;
      window.scene={host:{matches:()=>true},cv,glass:{after:c=>{scene.canvas=c;cv.append(c)}},
        unit:1,marks,W:128,H:64,dpr:4,cw:512,ch:256,samples:512,tilt:.296,
        stockDepth:1,diffuser:0,keySide:-1,mask1121:mask,print1121:mask,faces:[]};
    },family);
    for(const pass of family?[0,1,2,3]:[0,1]){
      const night=!!(pass%2);
      await p.evaluate(i=>trace1121(Object.assign(scene,{cvSig:i+1,night:!!(i%2),diffuser:i>1?1:0,exposure1121:i%2?-.09:.06})),pass);
      await p.waitForFunction(()=>window.traceError||scene.traceReport?.done,null,{timeout:180000});
      const stats=await p.evaluate(()=>{
        if(window.traceError)throw Error(window.traceError);
        atlas.getContext('2d').drawImage(scene.canvas,0,(scene.cvSig-1)*256);
        return scene.traceReport;
      });
      assert.equal(stats.spp,512);
      console.log(night?'night':'day',stats.spp,stats.elapsedMs,stats.gpu);
    }
    const src=await p.evaluate(()=>atlas.toDataURL('image/webp',.975));
    assert(src.startsWith('data:image/webp;base64,'));
    const bytes=Buffer.from(src.split(',')[1],'base64');
    assert(bytes.length>15000);
    fs.mkdirSync(path.dirname(output),{recursive:true});
    fs.writeFileSync(output,bytes);
    console.log(output,bytes.length);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});

