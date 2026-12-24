import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {tunes} from './score.mjs';
import {describe} from './audit.mjs';
import {matchedTake,writeRoom} from '../musicians/room.mjs';

const out='dev/sound-lab/out/composition/';
const orders=['hook','pocket','stock'];
const setup=[
 ['light','Neo-soul','Electric piano','Hum the first idea when the chords come back. Which take gives you the clearest place to answer?'],
 ['change','Funk','Meta upright','Follow the low notes. At the break, can you feel where to come back in without counting?'],
 ['rain','Swing','Moonlight grand','Listen across the bridge. Which idea do you remember when the opening changes come back?']
];
const read=f=>JSON.parse(readFileSync(f,'utf8'));
import {env} from '../../project/library/lib.mjs';
const {band:{mods:{theory:T}}}=await env();
const results=[];
const trials=setup.map(([id,tab,voice,hint],i)=>{
  const t=tunes[id], base=out+id+'-',ref=read(base+'hook.json');
  const labels=ref.song.sections.map(s=>s.name);
  const chords=ref.song.sections.flatMap(s=>s.chords).map(row=>row.map(ch=>T.chordName(ch,ref.song.key)).join(' '));
  assert.equal(labels.length*8,ref.changes.length);
  const takes=['A','B','C'].map((letter,k)=>{
    const variant=orders[(k+i)%3], file=base+variant;
    const r=read(file+'.json');
    for(const field of ['key','tempo','sections','band','room','seed'])assert.deepEqual(r.song[field],ref.song[field]);
    assert.ok(r.events.length===r.frames&&r.room);
    const shared=p=>p.events.filter(e=>e.inst!=='keys');
    if(variant==='pocket')assert.deepEqual(shared(r),shared(ref));
    const wav=readFileSync(file+'.wav');
    assert.equal(wav.length,readFileSync(base+'hook.wav').length);
    let l=0,right=0,mono=0,pk=0;
    for(let j=wav.indexOf('data')+8;j<wav.length;j+=4){
      const a=wav.readInt16LE(j),b=wav.readInt16LE(j+2);
      l+=a*a;right+=b*b;mono+=(a+b)**2;pk=Math.max(pk,Math.abs(a),Math.abs(b));
    }
    const balance=10*Math.log10(l/right),loss=10*Math.log10(2*(l+right)/mono);
    assert.ok(pk<32767 && Math.abs(balance)<1.5 && loss<1);
    results.push({id,variant,letter,events:r.frames,pk,balance,loss,...describe(r)});
    const take=matchedTake(file,t.name,letter,letter);
    writeFileSync(out+t.name+' '+letter+'.mp3',Buffer.from(take.data,'base64'));
    return {...take,labels};
  });
  return {tab,title:t.name,key:t.tonic,mode:t.mode,tempo:t.tempo,section:8,showSection:true,bars:chords,voice,hint,takes};
});
writeRoom(out+'Composition.html',trials,'22.2');
writeFileSync(out+'results.json',JSON.stringify(results,null,2));
// A quick introduction, not part of the coded preference trial.
const sampler=[['change',0,6],['light',0,8],['rain',16,12]];
const args=[],cuts=[];
let time=0;
for(const [id,first,n] of sampler){
  const t=tunes[id],start=first*240/t.tempo,d=n*240/t.tempo,i=cuts.length;
  console.log(time.toFixed(2),t.name);
  time+=d+.35;
  args.push('-i',out+id+'-hook.mp3');
  cuts.push('['+i+':a]atrim=start='+start+':duration='+d+',asetpts=PTS-STARTPTS,afade=t=in:d=0.004,afade=t=out:st='+(d-.3)+':d=0.295,apad=pad_dur=0.35[a'+i+']');
}
execFileSync(process.env.FFMPEG||'ffmpeg',['-loglevel','error','-y',...args,'-filter_complex',
  cuts.join(';')+';[a0][a1][a2]concat=n=3:v=0:a=1','-codec:a','libmp3lame','-b:a','256k','-metadata','title=Three themes',out+'Three themes.mp3'],{windowsHide:true});
