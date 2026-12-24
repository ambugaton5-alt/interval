// Compare full --wide --detail --tasks traces, separate from real frame gaps.
'use strict';
const assert=require('node:assert/strict');
const files=process.argv.slice(2);
assert(files.length>=2,'Pass baseline followed by one or more candidate traces');
let reference;
const reports=files.map((file,index)=>{
  const d=JSON.parse(require('node:fs').readFileSync(file,'utf8'));
  assert(d.config.detail && d.config.seconds===8.25 && d.tasks?.length);
  assert.deepEqual(d.marks.slice(0,4),['C','F','G','C']);
  const setup=[d.app['optics/folio.js'],d.config,d.chrome,d.gpu,d.dpr,d.view,d.sr,d.queue];
  reference??=setup;
  assert.deepEqual(setup,reference,'Setup or score changed');
  const changes=d.activity.filter(a=>a[1]==='onChordChange');
  assert.equal(changes.length,3);
  const rows=changes.map(([t,,,ms],i)=>{
    assert(Math.abs(ms-2000*(i+1))<100);
    const task=d.tasks.find(([a,l,n,len])=>l==='CrRendererMain' && n.endsWith('::RunTask') && a<=t+.1 && a+len>t);
    assert(task,'Missing renderer task');
    const inTask=([at])=>at>=task[0]-.1 && at<task[0]+task[3]-.05;
    const events=d.activity.filter(inTask);
    const cost=name=>events.find(a=>a[1]===name)?.[2];
    const frame=events.find(a=>a[1]==='ink.frame');
    assert(frame && cost('neck.update') && cost('railFollow') && cost('ink.measureAll'));
    const prints=events.filter(([at,name])=>name==='gpu.print' && at>=frame[0] && at<frame[0]+frame[2]).length;
    if(index)assert.equal(prints,1,'Expected one measured texture impression at '+ms);
    const layouts=d.tasks.filter(a=>inTask(a) && a[1]==='CrRendererMain' && a[2]==='Layout').map(a=>a[3]);
    return {chord:d.marks[i+1],ms,task:task[3],layouts,bandTick:cost('bandTick'),neck:cost('neck.update'),
      rail:cost('railFollow'),inkFrame:frame[2],measure:cost('ink.measureAll'),prints};
  });
  // Trace captures spans >= 4 ms only. Keep these on the click clock,
  // separate from the audio-clock time of the musical changes above.
  const output=d.tasks.filter(([at,l,n])=>at<1500 && l==='AudioOutputDevice' &&
    n==='AudioOutputDevice::FireRenderCallback').map(([at,,,duration])=>[at,duration]);
  return {page:d.app['index.html'],rows,summary:d.summary,ink:d.ink,
    startup:{output,worklet:d.startup.worklet,observations:d.startup.underruns}};
});
console.log(JSON.stringify(reports,null,2));
