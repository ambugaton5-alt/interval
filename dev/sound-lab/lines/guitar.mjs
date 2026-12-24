import assert from 'node:assert/strict';
import {path} from '../tidal/parts.mjs';
import {lines} from './songs.mjs';

const tuning=[40,45,50,55,59,64];
const bends={551:79,554:67,560:70};
const abs=Math.abs;

export function tune({style,bars,tempo,clock}){
  const rows=lines[style].flat();
  assert.equal(rows.length,bars.length);
  const notes=[];
  for(const [i,b] of bars.entries()){
    for(const token of rows[i].split(' ').filter(Boolean)){
      const match=/^(\d+)([A-G])([#b]?)(\d):(\d+)([!psf-]*)(?:b(\d+))?$/.exec(token);
      assert.ok(match,token);
      const [,pos,name,acc,oct,len,flags,take]=match;
      const slot=+pos,bar=b.bar;
      const n=12*(+oct+1)+'C D EF G A B'.indexOf(name)+(acc==='#'?1:acc==='b'?-1:0);
      const join=flags.includes('s'),finger=flags.includes('f'),palm=flags.includes('p');
      const accent=flags.includes('!'),soft=flags.includes('-');
      const ms=(style==='soul'?(slot%2?22:12):style==='prog'?(slot%2?1:-3):slot%2?7:1)
        +(soft?4:accent?-3:join?2:0);
      const beat=b.beat+slot/4+ms*tempo/60000;
      const v=.512+.286*b.energy+(accent?.105:soft?-.135:0)+(slot%4===0?.032:0)
        +(palm?.086:0)-(join?.039:0);
      const bendIndex=take?+take:undefined;
      const target=take?bends[take]:n;
      assert.ok(slot<b.width&&target,token);
      const dot=(b.beat*4)+slot;
      const prev=notes.at(-1);
      if(prev)assert.ok(prev.stop<=dot,style+' '+bar+' '+token);
      if(join)assert.ok(prev.stop===dot&&!prev.bendIndex&&abs(prev.n-n)<=4,token);
      notes.push({bar,slot,n,beat,ms,join,finger,palm,v,bendIndex,target,stop:dot+(+len),
        frame:clock(beat),short:soft||palm,id:'melody/'+bar+'/'+slot});
    }
  }
  for(const [i,e] of notes.entries()){
    const next=notes[i+1];
    const edge=e.stop/4;
    const limit=next?.beat??Infinity;
    const tight=next&&!e.short&&Math.abs(limit-edge)<.085;
    const gap=e.palm?.42:e.short?.26:.115;
    const until=tight?limit-.014:Math.min(edge-gap/4,limit-.019);
    e.endFrame=clock(until);
    e.d=4*(until-e.beat);
    assert.ok(e.d>.35,e.id);
  }
  return notes;
}

// Choose a string for a whole slur. One recorded attack, one release,
// with the travel time centred just before the destination beat.
export function contacts(notes,rate){
  const groups=[];
  for(const note of notes){
    if(!note.join)groups.push([]);
    groups.at(-1).push(note);
  }
  const choices=groups.map(g=>tuning.flatMap((root,s)=>{
    const frets=g.map(e=>e.n-root);
    if(Math.min(...frets)<1||Math.max(...frets)>21)return [];
    return [{s,f:frets[0],end:frets.at(-1),g}];
  }));
  const hand=path(choices,({f,s,g})=>.18*abs(f-9)+.35*abs(s-4)+(g[0].bendIndex&&s<4?3:0),
    (a,b)=>{
      const shift=abs(a.end-b.f);
      const rest=(b.g[0].frame-a.g.at(-1).endFrame)/rate;
      return (rest>.17?.2:1)*(.34*shift+1.6*Math.max(0,shift-4)+.75*abs(a.s-b.s));
    });
  return hand.map(({s,f,g})=>{
    const e=g[0];
    const at=e.frame/rate,off=g.at(-1).endFrame/rate;
    const move=g.slice(1).map((x,j)=>{
      // A short hammer or pull should not sound like a bottleneck.
      // Save audible slides for the longer approach into a held pitch.
      const quick=x.d<3.4||g[j].d<1.45||g.length>2;
      const length=quick?(x.n>g[j].n?.012:.016):.052;
      const end=x.frame/rate+(quick?.005:.008);
      return {at:end-length,end,to:x.n-tuning[s]};
    });
    return {...e,s,f,at,off,move,up:!!(e.slot%4)&&e.v<.79,
      warm:e.finger,vibrato:!move.length&&!e.bendIndex&&off-at>.55};
  });
}
