// Fixed C F G C passage at 120 bpm. Keep traced costs separate from frame gaps.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const files=process.argv.slice(2);
assert(files.length,'Supply full JAM_FRAMES captures');
let reference;
const playback=[], traces=[];
for(const file of files){
  const d=JSON.parse(fs.readFileSync(file,'utf8'));
  const {audio,visual,theme,seconds,detail,warm}=d.config;
  assert.equal(seconds,8.25);
  assert.deepEqual(d.marks.slice(0,4),['C','F','G','C']);
  const setup=[d.gpu,d.chrome,d.sr,d.view,d.dpr,audio,visual,theme,d.queue,d.app['optics/folio.js']];
  reference??=setup;
  assert.deepEqual(setup,reference,'Score, optics or environment changed');
  const page=d.app['index.html'];
  const cues=[1500,3500,5500];
  if(!detail){
    const late=d.ticks.filter(([,gap])=>gap>16.7).map(([ms,gap])=>{
      const i=cues.findIndex(at=>ms>=at-100&&ms<at+250);
      const j=cues.findIndex(at=>ms>=at+400&&ms<at+750);
      const phase=i>=0?'before':j>=0?'change':'other';
      return {ms,gap,phase,chord:phase!=='other'?d.marks[1+Math.max(i,j)]:null};
    });
    playback.push({page,warm:!!warm,late});
    continue;
  }
  const rows=cues.map((cue,i)=>{
    const updates=d.activity.filter(([,name,,ms])=>name==='renderBoard'&&Math.abs(ms-cue)<100);
    assert.equal(updates.length,1,'Check lookahead timing');
    const [start,,board,ms]=updates[0];
    const task=d.tasks.find(([at,l,n,len])=>l==='CrRendererMain'&&n.endsWith('::RunTask')&&at<=start+.1&&at+len>start);
    assert(task,'Capture with --tasks');
    const measure=d.activity.find(([at,name])=>at>=start&&at<task[0]+task[3]&&name==='ink.measureAll');
    return {chord:d.marks[i+1],ms,board,task:task[3],measure:measure?.[2]??null};
  });
  traces.push({page,rows});
}
console.log(JSON.stringify({playback,traces},null,2));
