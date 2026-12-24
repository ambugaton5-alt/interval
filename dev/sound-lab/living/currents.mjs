import assert from 'node:assert/strict';
import {study} from '../pianist/book.mjs';
import {scoreOf} from '../pianist/session.mjs';
import {B,Brain,exchange} from './exchange.mjs';
import {theme} from './form.mjs';

// One book through three changes of metre, harmony and player.
// Eight bars and a final tag in each room. Absolute offsets are
// multiples of the new chart length so the changes and replies agree.
const rooms=[
  [1,'jazz','Fmaj9 Dm9 Bbmaj9 C13 Fmaj9 Bbm6 C13 F6/9',1.5,.11,31],
  [2,'latin','F6/9 Dm9 Gm9 C13 Am7 D7b9 Gb7 Fmaj9',2,-.45,72],
  [4,'soul','Fm9 Dbmaj7 Bbm9 C7b9 Fm9 Dbmaj7 C7b9 Fm9',1.75,.36,216]
];

export function currents(band) {
  const book=Brain.themeMemory(8),head=book.remember(theme,0,'clean');
  return rooms.map(([i,per,names,stretch,lean,seed],section)=>{
    const {song:s}=study(band,i);
    const neo=i===4, bpb=i===1?3:4, base=section*32;
    const {tempo,style}=s,spb=60/tempo;
    if(neo)s.key.mode='minor';
    const theory=band.mods.theory;
    const chords=names.split(' ').map(n=>[theory.parseChord(n,s.key)]);
    const tokens=chords.map(([c])=>theory.romanName(c).replace('6/9','69'));
    const chart=B.buildChart({tokens,tonicPc:theory.tonicPc(s.key),bpb,mode:s.key.mode});
    const caller=neo?'piano':'ep',voice=neo?'ep':'piano';
    for(const k of ['gtr','synth','gtr2'])if(s.band[k])s.band[k].on=false;
    Object.assign(s.band.keys,{on:true,voice,part:'comp'});
    s.sections=[{...s.sections[0],chords,bars:8,mute:{},fill:false}];
    s.seed=seed;
    const voices=[],turns=[];
    for(const j of [0,1]){
      const first=base+j*4*bpb,from=first+2*bpb,until=from+2*bpb;
      const call=book.voice(head,{root:i===2&&j?69:65,offset:first,stretch:i===2&&j?1.5:stretch,accent:j?.93:1});
      for(const [k,n] of call.entries()){
        if(!neo && k===2)n.midi++;
        if(i===2&&j&&k===2)n.midi--; // minor third over Am
        n.b+=i===2?.54:0;
        n.b+=lean+[.012,-.005,.037,-.016,.029][k];
        if(j===1){
          // Change the destination under the same first leap.
          if(k===3)n.midi=[68,69,63][section];
          if(k===4)n.midi=[65,66,65][section];
        }
        if(k===4)n.d=from-n.b-(neo&&j?-.49:.39);
        if(i===2&&k===1)n.d*=.65;
      }
      const {line}=exchange({chart,tempo,book,call,from,until,style,per,voice,seed:seed+j,
        returning:!j,sub:band.mods.styles.STYLES[style].sub});
      assert.ok(line.length>1,style);
      turns.push({call,line,from,until});
      for(const n of call)voices.push({...n,b:n.b-base,voice:caller});
      for(const n of line)voices.push({...n,b:n.b-base,voice});
    }
    const a=band.mods.arranger.arrange(s,{ensemble:{memory:true,conversation:true,foreground:voices},ending:true});
    assert.equal(a.bars,8);
    for(const m of a.marks){
      const c=chart.at(m.t/spb+1e-5);
      assert.equal(c.root,m.chord.root);
      assert.equal(c.q,m.chord.q);
    }
    const score=scoreOf(a,i===4?2:i),frame=b=>Math.round(b*spb*score.rate);
    // Keep the lower voices of the comp while the same musician solos.
    score.events=score.events.filter(e=>e.role!=='piano'||e.n<60||
      !turns.some(t=>e.endFrame>frame(t.from-base-.05)&&e.frame<frame(t.until-base)));
    if(neo){
      for(const e of score.events)if(e.role==='piano')e.role='tines';
      score.pedals=[];
    }
    for(const [k,n] of voices.entries()){
      const role=n.voice==='piano'?'piano':'tines';
      const start=frame(n.b),end=frame(n.b+n.d);
      score.events=score.events.filter(e=>e.role!==role||e.n!==n.midi||
        e.frame>=end||e.endFrame<=start);
      score.events.push({role,frame:start,endFrame:end,n:n.midi,v:n.vel,id:'line'+k,voice:n.voice});
    }
    score.events.sort((a,b)=>a.frame-b.frame);
    if(score.drums.findLast(e=>['O','P','H'].includes(e.lane))?.lane==='O')
      score.drums.push({lane:'P',v:.37,frame:score.drums.at(-1).frame});
    return {score,turns,style,voice,caller,tempo,hash:a.hash};
  });
}
