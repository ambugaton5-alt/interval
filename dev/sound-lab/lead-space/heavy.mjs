// Two original backing scores. Keep the catalogue IDs and role IDs so
// existing links still resolve. A saved performance owns its own beat data.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SRC,validate } from '../../project/library/lib.mjs';
import {riff as writeRiff,feel} from '../score-band/score.mjs';
const writer='Interval · Lead accompaniment · 16 Dec 2026';
const grid=s=>s.split('|').map(b=>{
  const row=b.replaceAll(' ','');
  assert.equal(row.length,16,row);
  return row;
});
function beat(k,s,h,g,b,cym='H'){
  const lanes={K:k,S:s,[cym]:h};
  const bars=grid(k).length;
  for(const [id,row] of Object.entries(lanes)){
    const cells=grid(row);
    assert.equal(bars%cells.length,0);
    lanes[id]={s:cells.join('').repeat(bars/cells.length)};
  }
  return {steps:16,bars,lanes,...(g?{hands:{chug:grid(g),bass:grid(b)}}:{})};
}
const sec=(name,roman,energy,beat,off=[])=>({name,bars:roman.split(' ').length,
  roman,energy,beat,fill:false,...(off.length?{mute:Object.fromEntries(off.map(x=>[x,true]))}:{})});
const repeat=(s,n=2)=>Array(n).fill(s).join(' ');
function roles(t) {
  const options=t.playerRole.options;
  const id=part=>options.find(r=>r.mutePart===part).id;
  t.playerRole.options=[
    {id:t.playerRole.default,label:'Lead',desc:'Play your own line above the rhythm section.'},
    {id:id('gtr'),label:'Rhythm guitar',desc:'Take the rhythm part. The bass and kick give you the accents.',mutePart:'gtr'},
    {id:id('bass'),label:'Bass',desc:'Take the bass part. Let a note ring under two quick picks.',mutePart:'bass'}
  ];
}
function thrash(t){
  const skank='..X. ..X. ..X. ..X.';
  const hat='x.o. x.o. x.o. x.o.';
  const one='.... .... X... ....';
  const back='.... X... .... X...';
  const gallop='i5 i5 i5 bVII5 i5 i5 bIII5 bVII5';
  const lead='i5 i5 bVI5 bVI5 bIII5 bIII5 bVII5 bVII5';
  const stomp='i5 i5 bVI5 bVII5 i5 i5 bVI5 bVII5';
  const turn='i5 i5 bVI5,bVII5 i5';
  const intro=beat('X... .... X... ....|X... ..x. X... x.x.',one,'x... x... x... x...',
    '.... .... .... ....|.... .... .... ....|A... .... .... ....|P.P. P.P. A... P.P.',
    'R... .... R... ....|R... ..R. R... R.R.');
  // Two ways out of a three-stroke figure. The fretted answer comes
  // back a sixteenth earlier the second time. Under it, the bass can
  // sustain through a double kick or stop with the hands.
  const bell='X... x... X... x...';
  const tight='x.x. X.x. x.x. X.x.';
  const a=[0,'X-11 1.3. 1.11 2.3.', 'R-R- R-R- R-R- R-R.', 'X.xx ..x. X.xx ..x.',skank,tight];
  const b=[0,'11p. 5.4. 111. 3.2.', 'R-R- R-R. R-R- R-R.', 'X.x. X.x. xxx. X...',back,bell,'R'];
  const c=[0,'1.11 1.3. 1.13 .2.1', 'R-R- R-R- R--R .R.R', 'X.xx ..x. X..x .x..',back,tight];
  const d=[10,'X--. pp1. X-.. ....', 'R--. R-R. R-.. ....', 'X... xxX. X... ....',back,bell,'R'];
  const e=[0,'X-11 1.3. 111. 2.3.', 'R-R- R-R- R-R. R-R.', 'X.xx ..x. xxx. ..x.',back,tight];
  const f=[0,'1.11 5.4. 3.2. 111.', 'R-R- R-R. R-R. R-R.', 'X.xx X... x.x. Xx..',back,bell,'R'];
  const g=[3,'X-.. 1.11 X-.. 4.3.', 'R-.. R-R- R-.. R-R.', 'X... x.xx X... x.x.',back,tight];
  const h=[10,'X--. pp1. 3.2. 1111', 'R--. R-R. R-R. R-R-', 'X... xxX. ..x. Xxxx',back,bell,'R'];
  const space=[10,'.... .... .... ....', 'R--- ---- .... ....', 'X... .... .... ..xx',back,bell,'R'];
  const first=writeRiff([a,b,c,d,e,f,g,space]);
  const drive=writeRiff([e,b,c,d,a,f,g,h]);
  // Wider harmony for a solo. Keep E in the gaps between the changes
  // and clear the fourth beat before coming around again.
  const run=writeRiff([
    [0,'X--- 1.11 1.1. 5.4.', 'R--- R-R- R--- R-R.', 'X... x.xx X... x.x.',back,bell,'R'],
    [0,'1.1. 1.1. 1.11 3.2.', 'R--- R--- R-R- R-R.', 'X... x.x. X.xx ..x.',back,tight],
    [8,'X--- p.p. X--. 1.1.', 'R--- R--- R--. R-R.', 'X... x.x. X... ..x.',back,bell,'R'],
    [8,'ppp. p.p. X--- ....', 'R-R- R--- R--- ....', 'Xxx. ..x. X... ....',back,tight],
    [3,'X--- 1.11 1.1. 4.3.', 'R--- R-R- R--- R-R.', 'X... x.xx X... x.x.',back,bell,'R'],
    [3,'p.p. p.p. 1.11 3.2.', 'R--- R--- R-R- R-R.', 'X... x.x. X.xx ..x.',back,tight],
    [10,'X--- p.p. X--. 1.1.', 'R--- R--- R--. R-R.', 'X... x.x. X... ..x.',back,bell,'R'],
    h
  ]);
  const slow=writeRiff([
    [0,'X--- --1. .... 3-2.', 'R--- --R. .... R-R.', 'X... ..x. .... X.x.',one,bell,'R'],
    [0,'1-.. ..1. .... ..5.', 'R-.. ..R. .... ..R.', 'X... ..x. .... ..x.',one,bell,'R'],
    [8,'X--- .... X--- ..1.', 'R--- .... R--- ..R.', 'X... .... X... ..x.',one,bell,'R'],
    [10,'.... .... .... ....', 'R--- --.. .... ....', 'X... .... .... ....',one,'X... .... .... ....','C']
  ]);
  const lift=beat(
    'X... ..x. x... ....|X... ..x. x... ..x.|X... .... X... ..x.|X... .... x... ....',
    back,hat,
    'A... ..P. A... ....|P.P. ..P. A... ..P.|A... .... A... ..P.|.... .... .... ....',
    'R... ..R. R... ....|R... ..R. R... ..R.|R... .... R... ..R.|R... R... R... R...');
  const finish=beat('X... .... X... ....|X... .... .... ....',one,'X... .... .... ....',
    'A... .... A... ....|A... .... .... ....','R... .... R... ....|R... .... .... ....','C');
  t.patterns={intro,drive,first,run,slow,lift,finish};
  t.sections=[
    sec('Pickup',turn,3,'intro'),
    sec('Gallop',gallop,4,'first'),
    sec('Half-time',stomp,3,'slow'),
    sec('Climb',lead,3,'lift'),
    sec('Return',gallop,4,'drive'),
    sec('Pedal and changes',repeat(lead),4,'run'),
    sec('Break',stomp,3,'lift'),
    sec('Gallop return',gallop,4,'first'),
    sec('Last pass',lead,4,'run'),
    sec('Final drive',gallop,4,'drive'),
    sec('Close',turn,3,'finish')
  ];
  feel(t,{default:[[4,4,4,4]],first:[[4,2,6,4],[4,4,4,4],[6,5,5],[6,2,8]],
    drive:[[4,2,6,4],[4,4,4,4],[6,5,5],[6,2,8]],slow:[[6,6,4],[6,8,2],[8,6,2],[8,8]]}, -14.0);
  t.seed=24107;t.previewSection=1;t.altPreviewSection=2;
  t.subtitle='E minor · A low E gallop, fretted answers and a half-time break';
  t.parts.gtr.vol=.53;t.parts.bass.vol=.63;t.parts.drums.vol=.78;
  t.invitation={template:'Hold {r0} above the gallop. Try three slow notes across the half-time section. Bring them back over the faster drums.',barRefs:[0]};
  t.mixChain.room=.17;t.mixChain.bleed=.03;
  t.mixChain.notes='The bass holds through the fastest picks. The whole band cuts off together before the next phrase.';
  t.provenance={writer,status:'original',heard:false,traits:[
    {claim:'A gallop divides one beat into an eighth and two sixteenths. The reverse starts with the short pair.',source:'published',ref:'https://www.guitarworld.com/lessons/techniques/gallop-guitar'},
    {claim:'A bar of offbeat snare gives way to two and four. In half-time the snare lands on three.',source:'inferred',ref:'dev/sound-lab/lead-space/heavy.mjs'}
  ]};
}
function djent(t){
  // Retain the tested signature riff, the response to drum edits and the
  // breakdown pulse. A long, simpler pedal follows the two-bar entrance.
  const {riff,hit,chorus,breakdown,ambient,end}=t.patterns;
  // Eight bars of pedal. First a B/C rub, then the same attack moved
  // to D, then the low G and A changes. Give the player whole beats.
  const back='.... X... .... X...', hat='x.o. x... x.o. x...';
  const verse=writeRiff([
    [0, 'p--. ..1. ..2- --..', 'R--- -.R. ..R- --..', 'X... ..x. ..X. ....',back,hat],
    [0, 'X--- -... .1.. p-..', 'R--- --.. .R.. R-..', 'X... .... .x.. X...',back,hat],
    [0, 'p--. ..1. ..3- --..', 'R--- -.R. ..R- --..', 'X... ..x. ..X. ....',back,hat],
    [1, 'X--- .... p-.. ....', 'R--- --.. R-.. ....', 'X... .... X... ....',back,hat],
    [0, 'p--. ..1. ..2- --..', 'R--- -.R. ..R- --..', 'X... ..x. ..X. ....',back,hat],
    [0, 'X--- -... .3.. 2--.', 'R--- --.. .R.. R--.', 'X... .... .x.. X...',back,hat],
    [8, 'X--- ..p. ..1- ....', 'R--- -.R. ..R- ....', 'X... ..x. ..X. ....',back,hat],
    [10,'X--- .... p-.. ....', 'R--- --.. R-.. ....', 'X... .... X... ....',back,hat]
  ],true);
  chorus.hands={keys:grid('D... .... .... ....|.... .... D... ....'),power:grid('A... ..A. A... ....|A... ..A. .... A...')};
  t.patterns={riff,verse,hit,chorus,breakdown,ambient,end};
  const dark=['keys','synth'],quiet=['synth'];
  const pedal='i5 i5 i5 bII5 i5 i5 bVI5 bVII5';
  const hook='i5 i5,bII5 i5,bIII5 i5,bII5 i5 i5,bII5 bIII5,i5 bVII5,bII5';
  const wide='bVImaj7 bVIIsus2 i7 i7 bVImaj7 bVIIsus2 bIIIadd9 bIImaj7';
  const open=name=>({...sec(name,wide,4,'chorus',quiet),parts:{gtr:'power',keys:'comp'}});
  t.sections=[
    {name:'Intro',bars:2,energy:1,roman:'bVImaj7/1 bVIIsus2/1',mute:{drums:true,gtr:true,synth:true},fill:false},
    sec('Main riff',hook,4,'riff',dark),
    sec('Pedal',pedal,3,'verse',dark),
    sec('Stop','bII5',2,'hit',dark),
    open('Wide chorus'),
    sec('Return',hook,4,'riff',dark),
    sec('Open pedal',repeat(pedal),3,'verse',dark),
    sec('Stop again','bII5',2,'hit',dark),
    open('Last chorus'),
    sec('Half-time','i5 i5 i5 bII5 i5 i5,bIII5 i5 bII5,i5',4,'breakdown',dark),
    sec('Air','bVImaj7/1 i7 bVImaj7/1 bVIIsus2/1 bVImaj7/1 i7 bIIIadd9 bIImaj7',2,'ambient',['gtr','synth']),
    sec('Final riff',hook,4,'riff',dark),
    {...sec('End','i5',4,'end',dark),loopable:false}
  ];
  feel(t,{default:[[4,4,4,4]],riff:[[6,7,3],[3,5,5,3]],verse:[[6,4,6],[9,3,4],[6,4,6],[8,8]],
    breakdown:[[6,5,5],[4,6,3,3],[6,5,3,2],[2,3,3,8]]}, -15.1);
  t.parts.synth.on=false;t.parts.keys.vol=.21;t.parts.gtr.vol=.5;
  t.subtitle='B Phrygian · Low pedal, syncopated guitar and a steady cymbal pulse';
  t.invitation={template:'Let {r2} ring across the guitar stops. When the bass rises to {r13}, move up one fret and slide back.',barRefs:[2,13]};
  t.mixChain.notes='A low pad supports the opening and the break. The long pedal keeps the upper register free.';
  t.provenance={writer,status:'original',heard:false,traits:[
    {claim:'Steady cymbal time sets off the shared kick and guitar accents.',source:'published',ref:'dev/project/library/research/djent.md'},
    {claim:'The verse leaves two long entrances over the tonic. The chord voicings preserve the minor second throughout.',source:'inferred',ref:'dev/sound-lab/lead-space/heavy.mjs'}
  ]};
}
if(import.meta.main){
  const before=fs.readFileSync(SRC,'utf8'),data=JSON.parse(before);
  for(const [id,write] of [['thrash-80s',thrash],['heavy-riff-pocket',djent]]){
    const t=data.tracks.find(x=>x.id==='v2:'+id);
    assert.ok(t && !t.provenance.heard,id);
    roles(t);write(t);assert.deepEqual(await validate(t),[],id);
  }
  const after=JSON.stringify(data,null,2)+'\n';
  assert.equal(fs.readFileSync(SRC,'utf8'),before);
  if(after!==before)fs.writeFileSync(SRC,after);
  console.log(before===after?'unchanged':'updated');
}
