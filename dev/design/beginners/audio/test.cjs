'use strict';
const {chromium}=require('playwright');
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const src=['bank.js','pick.js'].map(f=>fs.readFileSync(path.join(__dirname,f),'utf8')).join('\n');
async function main(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    const p=await browser.newPage({viewport:{width:360,height:640},offline:true});
    const errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.setContent('<button>Play</button><script>'+src+'</script>');
    await p.evaluate(()=>{
      document.querySelector('button').onclick=async()=>{
        const ok=await Pick.unlock(),at=Pick.now()+.030;
        window.results=[ok,Pick.play('guitar',0,0,at,.5,.6),Pick.play('uke',0,0,at,.5,.6),Pick.click(at+.2,true)];
        Pick.stop();
      };
    });
    await p.click('button');await p.waitForFunction(()=>window.results);
    assert.deepEqual(await p.evaluate(()=>results),[true,true,true,true]);
    for(const sr of [44100,48000]){
      const page=await browser.newPage({offline:true});
      await page.setContent('<script>window.AudioContext=function(){window.off=new OfflineAudioContext(2,'+sr*17+','+sr+');Object.defineProperty(off,"resume",{value:()=>Promise.resolve()});return off}</script><script>'+src+'</script>');
      const res=await page.evaluate(async()=>{
        await Pick.unlock();
        const notes=[];
        for(const [name,strings] of [['guitar',[40,45,50,55,59,64]],['uke',[67,60,64,69]]]){
          for(let s=0;s<strings.length;s++){
            const limit=name==='guitar'&&s>=3?5:4;
            for(let f=0;f<=limit;f++){
              const row=IntervalDemoBank[name][s][f];
              const t=1+notes.length*.17;
              const ok=Pick.play(name,s,f,t,.15,.75);
              notes.push({ok,t,m:strings[s]+f,duration:atob(row[1]).length*2/IntervalDemoBank.sr});
            }
          }
        }
        // Cancel every future contact, then book the same time range for the actual test.
        Pick.click(.5,true);Pick.stop();
        let n=0;
        for(const [name,count] of [['guitar',6],['uke',4]])for(let i=0;i<count;i++)for(let j=0;j<IntervalDemoBank[name][i].length;j++){
          Pick.play(name,i,j,notes[n++].t,.15,.75);
        }
        const grips=[['guitar',[3,2,0,0,0,3]],['guitar',[-1,3,2,0,1,0]],['uke',[0,0,0,3]],['uke',[2,0,1,0]],
          ['guitar',[-1,-1,-1,5,5,3]],['guitar',[-1,-1,-1,5,4,3]]];
        grips.forEach(([inst,shape],k)=>{
          Pick.click(10+k,k===0);
          shape.forEach((f,j)=>{if(f>=0)Pick.play(inst,j,f,10+k+(k===0?0:j*.022),1.1,1)});
        });
        const buf=await off.startRendering(),sr=off.sampleRate;
        const wave=buf.getChannelData(0),right=buf.getChannelData(1);
        const peak=x=>x.reduce((max,v)=>Math.max(max,Math.abs(v)),0);
        const loud=(a,b)=>peak(wave.subarray(Math.round(a*sr),Math.round(b*sr)));
        // The last two grips retain C and G, with E moving down one semitone.
        function energy(t,midi){
          const d=2*Math.PI*440*2**((midi-69)/12)/sr;
          let a=0,b=0;
          for(let i=0;i<sr*.4;i++){
            const y=wave[Math.round(t*sr)+i]*Math.sin(Math.PI*i/(sr*.4))**2;
            a+=y*Math.cos(i*d);b+=y*Math.sin(i*d);
          }
          return Math.hypot(a,b)/(sr*.4);
        }
        const tones=[14.2,15.2].map(t=>[60,63,64,67].map(m=>energy(t,m)));
        return {sr,notes:notes.length,invalid:notes.filter(x=>!x.ok||x.duration<1.8||loud(x.t+.005,x.t+.13)<.04),
          before:loud(0,.95),peak:Math.max(peak(wave),peak(right)),end:loud(16.5,17),chord:loud(10,11),tones};
      });
      console.log(res);
      assert.equal(res.notes,53);assert.equal(res.before,0);assert.equal(res.end,0);
      const [major,minor]=res.tones;
      assert(major[2]>major[1]*3&&minor[1]>minor[2]*3);
      assert(res.tones.every(row=>row[0]>.0001&&row[3]>.0001));
      assert.equal(res.invalid.length,0);assert(res.peak<1&&res.chord>.12);
      await page.close();
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
