'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {runInNewContext}=require('node:vm');
const source=readFileSync(require.resolve('../src/folio/folio-lit.js'),'utf8');

// Drive the production retargeting logic at exact display times. The
// mounted phone and High renderer are exercised in neck_motion.cjs.
function scene(vert){
  const timeline={currentTime:0}, doc={timeline,hidden:false};
  const {aimStudy,advanceStudy}=runInNewContext(
    source.slice(source.indexOf('function stillStudy('),source.indexOf('window.IntervalFolioLit ='))+
    '\n({aimStudy,advanceStudy})',{document:doc,matchMedia:()=>({matches:false})});
  const s={visible:true,liveOn:true,H:500,box:{clientWidth:500,clientHeight:500,scrollLeft:0,scrollTop:0},
    host:{closest:()=>null,toggleAttribute(){},__udf:{geometry:{vert,ss:40}}}};
  const aim=lane=>aimStudy(s,'lane',vert?[lane,250,15,200]:[250,lane,200,15]);
  const step=at=>{timeline.currentTime=at;advanceStudy(s);return s.study[vert?0:1]};
  return {aim,step,s,doc};
}

for(const vert of [false,true])test('short return from a partial lane move, '+(vert?'vertical':'horizontal'),()=>{
  const {aim,step,s,doc}=scene(vert);
  aim(200);aim(240);
  const start=step(36);
  assert.equal(start,206.25);
  aim(200);
  assert.equal(step(36),start);
  const half=step(72);
  assert(half>200 && half<start);
  assert.equal(step(108),200);
  assert(!s.studyMove);
  aim(240);
  for(let t=144;t<252;t+=36)assert(step(t)<240);
  assert.equal(step(252),240);
  aim(200);step(275);aim(160);
  assert.equal(step(275),160,'skip across an unrelated lane');
  aim(200);step(300);doc.hidden=true;
  assert.equal(step(301),200);
  assert(!s.studyMove);
});
