import assert from 'node:assert/strict';
import {mkdirSync,writeFileSync} from 'node:fs';
import {book,styles} from './books.mjs';
import {out,arrange} from './band.mjs';
import {playBass,instrument} from '../tidal/players.mjs';
import {piano} from '../trio/piano.mjs';
import {tines} from '../tidal/tines.mjs';
import {renderKit} from '../pressure/drums.mjs';
import {eq} from '../pressure/amp.mjs';
import {clean} from '../connected/studio.mjs';
import {drive} from '../gain/drive.mjs';
import {rate,inputHashes,lu} from '../pressure/common.mjs';
import {mono,pan,level,mix,save} from './studio.mjs';

const style=process.argv[2];
if(!styles.includes(style))throw Error('Choose pop, soul or prog');
const {bars,clock}=book(style);
const band=arrange(style),guest=arrange(style,{mode:'play'});
const {title,tempo,cues,frames}=band;
assert.deepEqual(band.drums,guest.drums);
const dir=out+style+'/';
mkdirSync(dir,{recursive:true});
const log=(key,x)=>writeFileSync(dir+key+'.json',JSON.stringify(x,null,2));
log('guide',{title,style,tempo,rate,cues,frames});
const trim={},soul=style==='soul',prog=style==='prog';
const drumLog=[];
const kit=level(renderKit(band.drums,frames,e=>drumLog.push(e)),soul?-27.7:-26.7,trim,'kit');
const bass=playBass(band);
const low=level(mono(bass.pcm),soul?-26.3:-27.1,trim,'bass');
const player=instrument(band,'lead');
const amp=prog?await drive(player.di,'lead',-10.5):await drive(player.di,'blues',soul?-4.5:-3.2);
const dry=eq(amp,['hp',103,.72],['peak',2200,.85,-1.27],['high',3400,.74,-1.8]);
const common=[[kit,.32],[low,.11]];
if(!soul){
  const rhythm=instrument(band,'rhythm');
  const y=prog?await drive(rhythm.di,'rock',-9):await clean(rhythm.di);
  const chime=eq(y,['hp',86,.75],['peak',345,.85,-1.4],['high',3600,.7,.9]);
  common.push([level(pan(chime,-.33,[.5,.75],tempo),prog?-27.9:-30.7,trim,'comp'),.5]);
  log('rhythm',rhythm.notes);
}
log('players',{guitar:player.notes,kit:drumLog,bass:bass.log});

for(const score of [band,guest]){
  const play=score===guest;
  const roles=(s,r)=>s.events.filter(e=>e.role===r);
  for(const role of ['bass','rhythm'])assert.deepEqual(roles(band,role),roles(guest,role));
  const signal=dry.slice();
  if(play){
    for(const [i,b] of bars.entries()){
      if(!b.guest||b.index%4!==0)continue;
      const from=clock(b.beat),to=clock(bars[i+2].beat);
      const before=player.notes.findLast(e=>e.bar<b.bar);
      const first=player.notes.find(e=>e.bar===b.bar);
      const a=Math.max(before.end,Math.min(from-256,first.start));
      assert.ok(a<=first.at&&before.off<a+1);
      for(let j=a-196;j<to+1200;j++)signal[j]*=Math.min(1,Math.max(0,(a-j)/196,(j-to)/1200));
    }
  }
  const lead=level(pan(signal,.08,[.75,1],tempo),-23.65,trim,'lead');
  const pf=piano(score),ep=tines(score);
  const grand=level(pf.pcm.map((ch,c)=>eq(ch.map((v,i)=>.77*v+.23*pf.pcm[1-c][i]),
    ['hp',76,.75],['peak',313,.8,-1.45],['high',3280,.7,-1.3])),soul?-27.5:-24.65,trim,'grand');
  const keys=level(ep.pcm.map((ch,c)=>eq(ch,['hp',92,.74],['peak',366,.72,-1.8],
    ['high',2400,.7,1]).map(v=>v*(c?1.12:.86))),soul?-24.1:-29.6,trim,'keys');
  const tracks=[...common,[grand,.75],[keys,.59],[lead,.82]];
  const pcm=await mix(tracks,trim);
  const stats=save(dir+(play?'Play-Along':'Band'),title+(play?' (Play Along)':''),pcm);
  const sections=bars.filter(b=>!b.index).map(b=>{
    const start=clock(b.beat),end=clock(bars[b.bar+b.size-1]?.beat??b.beat+4*b.size);
    const level=x=>lu(x.map(ch=>ch.subarray(start,end)));
    return {name:b.section,from:start/rate,level:level(pcm),parts:tracks.map(([p])=>level(p))};
  });
  console.log(sections.map(s=>s.name+' '+s.level.toFixed(1)).join(', '));
  log(score.mode,{score,trim,sections,inputs:inputHashes,piano:pf.log,tines:ep.log,...stats});
}
