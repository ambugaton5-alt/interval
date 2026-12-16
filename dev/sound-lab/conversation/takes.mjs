import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {study} from '../pianist/book.mjs';
import {scoreOf} from '../pianist/session.mjs';

const ctx=vm.createContext({});
ctx.window=ctx;
for (const file of ['music-brain.js','partner.js']) vm.runInContext(readFileSync(file,'utf8'),ctx);
const B=ctx.IVPartner.Brain;
export const names=['Leave the Light On','Window Seat','The Last Launch','After the Sign','Violet Hour','Seven Steps Back'];
// Text of the question only. Positions and sounding durations in beats,
// velocities in hundredths. The answer has no pitch or rhythm data here.
const calls=[
  ['.5/64/.42/58 1.25/67/.23/75 1.5/69/.8/68 3/71/.41/79 4.5/69/.32/57 5/67/.66/71 6/64/.32/55 6.5/67/.31/73'],
  ['.5/69/.38/57 1/72/1.19/75 2.5/76/.39/55 3/74/.88/68 4/72/1.37/62',
   '.5/67/.4/61 1/70/1.17/66 2.5/74/.42/71 3/72/1.5/69 5/69/.45/49',
   '0/74/1.5/77 1.5/77/.38/66 2/81/.68/71 3/80/1.4/63 4.5/77/.43/55 5/73/.71/61',
   '0/70/1.24/71 1.5/69/.38/56 2/67/.83/65 3.5/64/.36/53 4/67/.73/72 5/70/1.55/57'],
  ['.75/69/.62/66 1.5/72/.73/75 2.5/76/1.28/68 4.5/72/.7/55 5.25/74/.38/63 5.75/72/1.62/65',
   '.75/70/.6/59 1.5/74/.74/70 2.5/77/1.15/68 4/76/.72/67 4.75/73/.4/55 5.5/70/.52/68 6.5/68/1.92/61',
   '.5/74/1.42/74 2/77/.43/63 2.5/81/.74/72 3.25/79/1.57/65 5/77/.48/56 5.5/75/.33/58 6/73/.97/65',
   '.75/70/.63/62 1.5/74/.64/72 2.5/77/1.14/65 4.5/76/.59/67 5.25/74/.36/55 5.75/72/1.49/69'],
  ['.667/64/.26/55 1/67/.6/74 1.667/69/1.67/75 4/66/.52/65 4.667/64/.27/58 5/62/.66/78 5.667/60/.28/62 6/57/.94/71',
   '.667/64/.26/57 1/66/.51/74 1.667/69/1.73/82 4.667/72/.26/66 5/69/.59/72 5.667/66/.25/57 6/64/1.18/67',
   '0/71/.45/68 .667/74/.29/62 1/76/1.45/80 3/74/.57/72 3.667/72/.29/55 4/69/.88/74 5/66/.6/71 5.667/64/.27/59 6/62/.97/67',
   '.667/64/.26/57 1/67/.51/72 1.667/69/1.75/82 4/72/.57/77 4.667/69/.26/60 5/66/.85/70 6.667/64/1.92/64',
   '0/69/.55/74 .667/72/.25/63 1/74/.91/79 2/76/.46/77 2.667/77/.3/66 3/76/1.43/76 5/74/.56/66 5.667/72/.28/57 6/69/1.27/73',
   '.667/68/.21/59 1/71/.51/74 1.667/74/1.42/79 3.667/71/.22/57 4/69/.85/76 5/66/.56/64 5.667/64/.26/61 6/62/1.34/71'],
  ['.5/69/.4/54 1/72/1.18/65 2.5/74/1.12/72 4.25/73/1.06/69 5.5/72/.37/53 6/70/.99/62',
   '.5/69/.41/54 1/72/1.05/67 2.5/77/1.51/75 4.25/73/1.04/68 5.5/72/.43/56 6/70/2.73/63',
   '1/65/1.19/65 2.5/69/.89/69 3.5/72/.55/68 4.5/71/.37/59 5/69/.89/62 6/65/1.18/56',
   '.5/74/.41/60 1/77/1.22/72 2.5/79/1.52/76 4.25/80/1.04/66 5.5/77/.36/54 6/73/.85/63',
   '1/69/1.24/62 2.5/72/1.08/69 4/74/.89/62 5.5/72/.37/53 6/69/1.08/57'],
  ['0/62/1.55/74 2/69/1.56/63 4/65/2.35/69 7/64/1.7/66 9/67/1.65/74 11/64/2.2/61',
   '0/62/1.59/72 2/69/1.57/61 4/72/2.42/71 7/71/1.81/65 9/67/.92/61 10/69/.91/77 11/67/1.82/68',
   '0/70/2.66/74 3/69/.85/67 4/65/2.12/62 7/64/1.67/72 9/67/1.47/66 11/72/2.21/77',
   '0/67/1.58/66 2/74/1.57/72 4/70/2.28/65 7/69/1.67/75 9/65/1.71/65 11/62/1.8/64',
   '0/74/1.72/79 2/76/1.62/72 4/77/2.5/78 7/81/1.81/77 9/79/1.39/66 11/77/2.47/69',
   '0/74/1.55/72 2/69/1.52/65 4/65/2.21/69 7/64/1.72/66 9/67/1.62/73 11/64/3.82/62']
];

export function take(band,i,hold=false,seed=[25,13,58,17,41,32][i]){
  const {song:s}=i>0&&i<5?study(band,i):{song:band.buildTrackV2Song(
    band.resolveTrack(i?'v2:prog-78':'v2:funk-pocket').track)};
  delete s.trackV2Id;delete s.trackVersion;delete s.preset;
  if (!i) {
    s.sections=s.sections.slice(0,1);
    s.sections[0].bars=4;s.sections[0].chords=s.sections[0].chords.slice(0,4);
    s.sections[0].fill=false;
  }
  s.seed=86;
  if(i===5)s.tempo=119;
  for (const k of ['gtr','synth','gtr2']) if(s.band[k])s.band[k].on=false;
  Object.assign(s.band.keys,{on:!!i,voice:i===4?'ep':'piano',part:i===5?'pad':'comp'});
  const tokens=s.sections.flatMap(x=>x.chords.map(cs=>cs.map(c=>band.mods.theory.romanName(c)
    .replace('6/9','69')).join(',')));
  const {style}=s, bpb=i===1?3:i===5?7:4;
  const tempo=s.tempo*(i===5?2:1),spb=60/tempo;
  const tonicPc=band.mods.theory.tonicPc(s.key);
  const chart=B.buildChart({tokens,tonicPc,bpb,mode:s.key.mode});
  const per=B.PERSONAS[['funk','jazz','latin','blues','soul','rock'][i]];
  const inst=['ep','sax','clean','sax','piano','lead'][i];
  const caller=['clean','clean','ep','crunch','sax','ep'][i];
  const p=B.Partner({chart,seed,roles:'answer',turnBars:2,per,inst:B.INSTRUMENTS[inst],
    style,bandStyle:band.mods.styles.STYLES[style],tempo,candidates:5,conversation:true,
    set:{complexity:i===1?4:3,busy:2,register:'mid',dynamics:'expressive',feel:'natural',swing:'match'}});
  const voices=[],answers=[];
  for(const [j,text] of calls[i].entries()){
    const first=j*4*bpb, turn=p.turnAt(first);
    const taps=text.split(' ').map((tok,k)=>{
      const [b,midi,d,v]=tok.split('/').map(Number);
      const lean=(i===4?.019:i===5?-.002:i===3?.005:.009)+(k%2?.004:-.003);
      const beat=b+Math.max(-b,lean/spb);
      return {beat,midi,d:!i&&hold&&k===7?3.29:d,vel:v/100};
    });
    for(const [k,t] of taps.entries()){
      if(taps[k+1])t.d=Math.min(t.d,taps[k+1].beat-t.beat-.012/spb);
      voices.push({...t,b:t.beat+first,voice:caller});
    }
    const t=p.turnAt(first+2*bpb);
    const reply=p.plan(t,p.hear(taps,turn));
    answers.push({start:t.start,relation:reply.meta.rel,wait:reply.meta.wait,notes:reply.notes});
    for (const n of reply.notes) voices.push({voice:inst,b:t.start+n.warpB+n.dt/spb,
      midi:n.midi,d:n.len,vel:n.vel,orn:n.orn,answer:true});
  }
  const a=band.mods.arranger.arrange(s,{ensemble:{memory:true,conversation:true,foreground:i?voices:[]},ending:true});
  assert.ok(Math.abs(a.secPerBeat-spb)<1e-8);
  assert.equal(a.bars,4*calls[i].length);
  for (const mark of a.marks){
    const ch=chart.at(mark.t/spb+1e-5);
    assert.equal(ch.root,mark.chord.root,mark.name);
    assert.equal(ch.q,mark.chord.q,mark.name);
  }
  const score=scoreOf(a,i===4?2:i);
  if(i===4){
    for(const e of score.events)if(e.role==='piano')e.role='tines';
    score.pedals=[];
  }
  // The app kit chokes the open hat. Print the drummer's foot at
  // the final hit for the studio kit, which needs an explicit closure.
  if (score.drums.findLast(e=>['O','P','H'].includes(e.lane))?.lane==='O')
    score.drums.push({lane:'P',v:.37,frame:score.drums.at(-1).frame});
  const frame=b=>Math.round(b*spb*score.rate);
  for (const [j,v] of voices.entries()) {
    const {midi:n,b,d,vel,voice,orn}=v;
    score.events.push({id:'line'+j,role:voice==='piano'?'piano':voice==='ep'?'tines':voice==='sax'?'alto':'electric',
      voice,frame:frame(b),endFrame:frame(b+d),n,v:vel,slot:Math.round(b*4),d:4*d,orn});
  }
  score.events.sort((x,y)=>x.frame-y.frame);
  return {score,answers,hash:a.hash,report:a.brain.ensemble.conversation,style,seed,caller,inst};
}
