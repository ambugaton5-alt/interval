// Capture the first three voices of F in the actual Jam view. Stop the pose
// and vary only the lamp power. Readback runs outside the performance tests.
'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path');
const {withBrowser,openNeck}=require('../changes.cjs');
const {settledNeck}=require('../../jam.cjs');

function expose(){
  const t=porcelain,s=t.board,canvas=s.under.nextElementSibling;
  const sx=canvas.width/s.W,sy=canvas.height/s.H,voices=s.voices;
  const keys=['5:1','4:1','3:2'].map(id=>s.marks.find(k=>k.id===id));
  const plate=document.createElement('canvas'),size=142;
  plate.width=size*keys.length;
  plate.height=size*4;
  const ctx=plate.getContext('2d',{willReadFrequently:true});
  const points=keys.map((k,i)=>{
    const x=k.x*sx,y=k.y*sy;
    return {x:Math.round(x)-size/2,y:Math.round(y)-size/2,i,k};
  });
  try{
    for(const [row,I] of [0,1,.52,.16].entries()){
      const act=I?keys.map(k=>({k,I,lift:0})):[];
      s.voices=new Map(act.map(a=>[a.k,a]));
      if(!t.frame(s,act)||t.lamps.length!==act.length||t.mode!=='path-traced'||t.traceError)
        throw Error('Unexpected light on F');
      for(const {x,y,i} of points)ctx.drawImage(canvas,x,y,size,size,i*size,row*size,size,size);
    }
    // Fix the pigment and lettering masks on the silent frame. The inner
    // face must light up independently of the letter and the outer shoulder.
    const data=ctx.getImageData(0,0,plate.width,plate.height).data;
    const luma=j=>.2126*data[j]+.7152*data[j+1]+.0722*data[j+2];
    const q=(a,f)=>a.sort((x,y)=>x-y)[Math.floor(f*a.length)];
    const rows=points.map(({x,y,i,k})=>{
      const body=[],edge=[],ink=[],negative=t.material(s,k).kind===4;
      for(let v=0;v<size;v++)for(let u=0;u<size;u++){
        const d=Math.hypot((u+x+.5)/sx-k.x,(v+y+.5)/sy-k.y)/k.M;
        const j=4*(v*plate.width+i*size+u),L=luma(j);
        if(d<.44){
          if(negative?L>145:L<145)body.push(j);
          if(negative?L<60:L>200)ink.push(j);
        }else if(d>.63&&d<.74)edge.push(j);
      }
      if([body,edge,ink].some(a=>a.length<64))throw Error('Incomplete masks at '+k.id);
      const levels=[0,1,2,3].map(n=>{
        const read=j=>luma(j+n*4*size*plate.width);
        // The upper quartile of clear glaze excludes the dark cut. Keep
        // its lower decile to test the edge against the same white inlay.
        return [q(body.map(read),.75),q(edge.map(read),.5),
          Math.abs(q(ink.map(read),.5)-q(body.map(read),negative?.9:.1))].map(Math.round);
      });
      return {key:k.id,label:k.lab.textContent,levels};
    });
    return {rows,bytes:plate.toDataURL().split(',')[1]};
  }finally{s.voices=voices;t.frame(s,[])}
}

// Jam at 3440 x 1440 before the first optimization. Keep the reference
// separate from the later Studio control, which had the hollow centres.
// Each pair is the upper quartile of exposed pigment at attack and sustain.
const reference={night:[[176,136],[203,172],[247,238]],day:[[177,137],[200,160],[218,181]]};
const base=process.env.STUDIO_BASE,locked=process.env.STUDIO_REFERENCE;
const save=process.argv.includes('--save');
withBrowser(async(browser,url)=>{
  const variants=[['locked',locked],['before',base],['after',null]];
  for(const [variant,dir] of variants)for(const day of [false,true]){
    if(!dir&&variant!=='after')continue;
    const options={day,still:true};
    if(dir){
      options.before=path.join(dir,'index.html');
      options.optics=path.join(dir,'optics/folio.js');
      if(fs.existsSync(path.join(dir,'jam.css')))options.stylesheet=path.join(dir,'jam.css');
    }
    const {page,errors}=await openNeck(browser,url,options);
    try{
      await page.evaluate(()=>{pc.jam.pos.chord=1;pc.jam.paintChord()});
      await page.waitForFunction(settledNeck,true,{timeout:135000});
      const {rows,bytes}=await page.evaluate(expose);
      const room=day?'day':'night',name=variant+'-'+room+'-lit';
      console.log(JSON.stringify({name,rows}));
      if(save)fs.writeFileSync(path.join(__dirname,name+'.png'),Buffer.from(bytes,'base64'));
      assert.deepEqual(errors,[]);
      assert.deepEqual(rows.map(r=>r.label),['F','C','A']);
      if(variant!=='after')continue;
      for(const [i,{levels,key}] of rows.entries()){
        const [off,peak,held,tail]=levels;
        assert(peak[0]>held[0]&&held[0]>tail[0]&&tail[0]>off[0],key+' lost envelope');
        for(const [j,[core,rim,contrast]] of [peak,held].entries()){
          assert(core>=rim,key+' has a hollow face');
          assert(Math.abs(reference[room][i][j]-core)<=10,key+' diverged from the reference exposure');
          assert(contrast>85,key+' lost the inlay');
        }
      }
    }finally{await page.close()}
  }
}).catch(e=>{console.error(e);process.exitCode=1});
