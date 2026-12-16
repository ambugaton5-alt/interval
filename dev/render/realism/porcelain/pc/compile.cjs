'use strict';
// Adapt the current white-paper trial at build time. Fail on a changed
// source anchor rather than silently generating an incomplete prototype.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {optics}=require('../bundle.cjs');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replaceAll('\r\n','\n');
function edit(source,from,to){
  assert.equal(source.split(from).length,2,'Recheck PC integration at '+from);
  return source.replace(from,()=>to);
}
function tracer(shader){
  const change=(from,to)=>shader=edit(shader,from,to);
  // A light's ray pattern belongs to the emitting piece. Re-ranking the
  // six projected lamps must not change the sampling phase of held notes.
  change('castSample+vec2(.394,.618)*float(j)','castSample+vec2(.394,.618)*seeds[emitters[j]]');
  // Keep the correlated eight-sample correction as the ray budget varies.
  // For longer sequences only their matching first eight rays get corrected.
  change('int n=batches;','vec4 firstEight=vec4(0.); int n=batches;');
  change('sum+=path(point,sub*extent/resolution,light,coat,lampUV);',
    'sum+=path(point,sub*extent/resolution,light,coat,lampUV);\n    if(i==7)firstEight=vec4(sum,paperWeight)*.125;');
  change('if(n==2 && pass==-1){','if(pass==-1){');
  change('abs(prior.a-value.a)','abs(prior.a-firstEight.a)');
  change('abs(prior.rgb-value.rgb)/(.12+prior.rgb+value.rgb)',
    'abs(prior.rgb-firstEight.rgb)/(.12+prior.rgb+firstEight.rgb)');
  change('weight*(old.rgb-prior.rgb)','(2./float(n))*weight*(old.rgb-prior.rgb)');
  return shader;
}
function runtime(){
  let js=read('../renderer.js');
  const change=(from,to)=>js=edit(js,from,to);
  change('function porcelainPC(optics)', 'function porcelainPC(optics,pc)');
  change("s=>s.svg?.matches('.iv-at-neck .udf-neck')","pc.eligible");
  // Keep the mask and print current across quality changes, even if a
  // switch to High does not require a new board layout.
  change('control.lost||!control.enabled', "control.lost||!control.enabled||document.documentElement.dataset.qVisual!=='high'");
  change("window.addEventListener('keydown',e=>{",
    "window.addEventListener('iv-quality',e=>{if(e.detail?.kind==='visual')redraw()});\n  window.addEventListener('keydown',e=>{");
  change('!s.clay.selected.has(k)||k.splitInk||k.M*s.unit>18||k.type>2','!pc.supported(s,k)');
  // During a page transition the retiring board can be released after the
  // next one has already drawn. Keep shortcuts attached to the visible board.
  change('leave(s){if(s===surface)hide()}', 'leave(s){if(s===surface)hide();if(control.board===s)control.board=surface||null}');
  change('control.ready=true;', 'control.board=s;control.ready=true;');
  change('k.id,k.x,k.y,k.M,k.type','k.id,k.x,k.y,k.M,k.type,s.clay.selected.get(k).id');
  change("marks.map(k=>s.marks.indexOf(k))","marks.map(k=>pc.seed(s,k))");
  change("k.type===1&&!s.night?1:0","(s.jam?s.clay.selected.get(k).id===7:k.type===1&&!s.night)?1:0");
  change('if(!z&&!gain&&!dx&&!dy)return;', 'if(!z&&!gain&&Math.abs(dx)<.001&&Math.abs(dy)<.001)return;');
  change('const height=Math.max(0,z)+1.91*Math.min(1,gain/.82);','const height=pc.height(s,z,gain);');
  change('// The reference diffuser opens 1.91 units at the .82 strike.', '// Pressure narrows the opening while the voice drives the inlay.');
  // When an active transport is already requesting a new frame, it can
  // supersede the scheduled refinement. Keep a new chord converging.
  change('let width,height,signature,inkKey,mask,iteration=0,previous=[],base,objects;',
    'let width,height,signature,inkKey,mask,iteration=0,previous=[],base,objects,lastPass=0;');
  change('iteration++;control.spp=iteration*4;', 'lastPass=performance.now();iteration++;control.spp=iteration*4;');
  change('const patches=[],regions=[],states=base.slice(),pieces=objects.slice();',
    'if(s.jam&&iteration<64&&performance.now()-lastPass>8)refine(s);\n      const patches=[],regions=[],states=base.slice(),pieces=objects.slice();');
  return js;
}
module.exports=function compile(){
  const scene=optics();
  scene.shader=tracer(scene.shader);
  return '('+runtime().trim()+')('+JSON.stringify(scene)+',('+read('app.js').trim()+')());\n';
};
