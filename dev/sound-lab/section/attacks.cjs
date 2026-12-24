// Inspect the recorded keyboard attacks actually used by a Jam capture.
// 10% of each zone's early peak is a signal landmark, not perceptual time.
const {readFileSync:read}=require('node:fs');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
const vm=require('node:vm');
const root=process.argv[2]||'.', prefix=process.argv[3]||'hands';
const load=p=>JSON.parse(read(p,'utf8'));
async function main(){
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
  try{
    for(const [id,take,bpm] of [['piano','funk-responsive-keep',101],['ep','neosoul-responsive-window',86]]){
      const bank=load(resolve(root,'inst/'+id+'-hd.json'));
      const {events}=load('dev/sound-lab/out/relay/'+prefix+'-'+take+'.json');
      const keys=events.filter(e=>e.inst==='keys'&&e.k==='on');
      const source=name=>read(resolve(root,'dev/src/audio/'+name+'.js'),'utf8');
      const code=source('band-engine').replace('/*@@ROOM_DSP@@*/',source('room-dsp'));
      const Processor=vm.runInNewContext(code+'\nwindow.__makeBandProcessor(48000)',{window:{}});
      const p=new Processor();
      p.onMessage({type:'inst',id,sr:bank.sr,zones:bank.zones,pcm:new Int16Array(1)});
      const pick=e=>p.playInst(p.insts[id],e.n,e.v).z;
      const zones=[...new Set(keys.map(pick))];
      const page=await browser.newPage();
      for(const part of new Set(zones.map(z=>z.part))){
        const file=bank.parts[part].file,selected=zones.filter(z=>z.part===part);
        await page.route('https://local.test/**',r=>r.fulfill({path:resolve(root,'inst/'+file),contentType:'audio/mpeg',headers:{'Access-Control-Allow-Origin':'*'}}));
        const times=await page.evaluate(async({sr,selected,mark})=>{
          const ctx=new OfflineAudioContext(2,128,sr);
          const buf=await ctx.decodeAudioData(await (await fetch('https://local.test/audio')).arrayBuffer());
          const channel=buf.getChannelData(0);
          let peak=0,shift=0;
          if(mark)for(let i=Math.max(0,mark-3000);i<Math.min(channel.length,mark+3000);i++){
            if(Math.abs(channel[i])>peak){peak=Math.abs(channel[i]);shift=i-mark}
          }
          return selected.map(z=>{
            const a=channel.subarray(z.start+shift,z.start+shift+Math.floor(.08*sr));
            const max=a.reduce((m,v)=>Math.max(m,Math.abs(v)),0);
            return a.findIndex(v=>Math.abs(v)>=.1*max)*1000/sr;
          });
        },{sr:bank.sr,selected,mark:bank.mark});
        selected.forEach((z,i)=>z.delay=times[i]);
        await page.unroute('https://local.test/**');
      }
      const delay=keys.map(e=>pick(e).delay*2**((pick(e).root-e.n)/12)).sort((a,b)=>a-b);
      const kicks=events.filter(e=>e.inst==='drums'&&e.p==='K');
      const offsets=keys.map(e=>1000*Math.min(...kicks.map(k=>Math.abs(k.t-e.t))));
      console.log(take,keys.length,'attacks, sample ms min/median/max',
        [delay[0],delay[delay.length>>1],delay.at(-1)].map(v=>v.toFixed(2)),
        'notes over one half-sixteenth from kick',offsets.filter(x=>x>7500/bpm).length);
      await page.close();
    }
  }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1});
