const assert=require('node:assert/strict');
// Read the same fixed stroke and adjacent face samples in both versions.
// This is a local luminance check, not an accessibility or player verdict.
module.exports=({png,disk,clipped,energy})=>{
  const macro=(mode,note,theme='dark')=>png((mode==='studio'?'../studio/':'')+'frames/'+mode+'-'+theme+'-'+note);
  function compareDay(a,b){
    assert.equal(a.data.length,b.data.length);
    let change=0;
    for(let i=0;i<a.data.length;i++)change+=Math.abs(a.data[i]-b.data[i]);
    return change/(a.width*a.height*3);
  }
  const daylight=['C','G','E','Bb','rest','chord','peak'].map(note=>
    compareDay(macro('studio',note,'light'),macro('evening',note,'light')));
  function contrast(frame,stroke,face){
    const a=disk(frame,...stroke),b=disk(frame,...face);
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  }
  const base=macro('studio','rest'),rest=macro('evening','rest'),peak=macro('evening','peak');
  const oldPeak=macro('studio','peak');
  console.log('Distant change',energy(peak,rest),'white pixels',clipped(peak));
  assert(energy(peak,rest)<5&&clipped(peak)<peak.width*peak.height*.001);
  for(const [name,x,stroke,face] of [
    ['C',180,[143,238,6],[176,238,6]],
    ['G',540,[497,238,6],[528,238,6]],
    ['E',900,[871,242,5],[913,257,5]],
    ['B',1260,[1203,235,5],[1230,213,5]],
    ['flat',1260,[1298,214,2],[1312,206,2]]
  ]){
    const a=contrast(base,stroke,face),b=contrast(rest,stroke,face);
    const delta=disk(peak,x,240,96)-disk(rest,x,240,96);
    const prior=disk(oldPeak,x,240,96)-disk(base,x,240,96);
    console.log(name,'rest contrast',a,b,'change retained',delta/prior);
    assert(b>a&&delta>0);
  }
  for(const kind of ['pc','phone']){
    const get=(mode,ms,theme='dark')=>png('paired/'+mode+'/'+theme+'-'+kind+'-'+ms);
    for(const ms of [-1,180,6500])daylight.push(compareDay(get('studio',ms,'light'),get('evening',ms,'light')));
    for(const [name,x,y,stroke,face] of [
      ['jade C',302,218,[297,218,1],[302,218,1]],
      ['ivory E',176,174,[172,173,1],[183,174,1]]
    ]){
      const delta=mode=>disk(get(mode,180),x,y,14)-disk(get(mode,-1),x,y,14);
      const a=contrast(get('studio',-1),stroke,face),b=contrast(get('evening',-1),stroke,face);
      const jump=delta('evening');
      console.log(kind,name,'rest contrast',a,b,'delta',jump,'retained',jump/delta('studio'));
      assert(b>a&&jump>.25);
    }
    const a=get('evening',-1),b=get('evening',6500);
    const diff=compareDay(a,b);
    console.log(kind,'release',diff);
    assert(kind==='phone'?diff===0:diff<.002);
  }
  console.log('Maximum mean daylight difference',Math.max(...daylight));
  assert(Math.max(...daylight)<.003);
};
