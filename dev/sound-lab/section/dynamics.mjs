// Exercise the same sample chooser the worklet and offline worker use.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import vm from 'node:vm';

const root=process.argv[2]||'.';
const read=name=>readFileSync(resolve(root,name),'utf8');
const engine=read('dev/src/audio/band-engine.js').replace('/*@@ROOM_DSP@@*/',read('dev/src/audio/room-dsp.js'));
const Processor=vm.runInNewContext(engine+'\nwindow.__makeBandProcessor(48000)',{window:{}});
for(const file of ['ep-hd','ep','piano-hd']){
  const p=new Processor(),id=file.split('-')[0];
  const {zones,sr,layers}=JSON.parse(read('inst/'+file+'.json'));
  p.onMessage({type:'inst',id,zones,sr,layers,pcm:new Int16Array(1)});
  const bank=p.insts[id];
  let checked=0,gaps=0;
  for(const [k,list] of bank.byKey.entries()){
    if(!list.length)continue;
    let last=-1;
    for(let i=1;i<=127;i++){
      const v=i/127;
      const got=p.playInst(bank,k,v).z;
      const hit=list.find(z=>v>=z.vlo&&v<z.vhi);
      if(hit||layers===1)assert.equal(got,hit||list[0]);
      else{
        gaps++;
        const dist=z=>Math.min(Math.abs(z.vlo-v),Math.abs(z.vhi-v));
        assert.equal(dist(got),Math.min(...list.map(dist)),'wrong range at '+k+' velocity '+i);
      }
      assert.ok((got.vlo??0)>=last,'velocity went backwards at note '+k+' velocity '+i);
      last=got.vlo??0;
      checked++;
    }
  }
  assert.ok(checked>10000);
  console.log(file,checked,'note/velocity pairs,',gaps,'missing ranges handled');
}
