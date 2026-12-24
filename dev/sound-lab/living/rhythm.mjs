// Sessions 10. The hand keeps the pulse, the kick reads the sounding
// riff (including the holes), and a tom figure recalls its first accents.
import assert from 'node:assert/strict';
import {at,rate,tempo} from './clock.mjs';

const cuts=new Set([48,64,80,100,112,132]);
const firstCrash=new Map([[29,'C0'],[37,'C1'],[45,'C0'],[49,'C1'],[57,'C0'],
  [65,'C0'],[73,'C1'],[81,'C0'],[89,'C1'],[97,'C0'],[113,'C1'],[121,'C0'],[129,'C1']]);
const slotMs=[0,1.7,-.8,.3,0,2,.8,1.7,0,1.8,.4,1.6,.2,1.4,-.5,.5];
const down=[0,.6,-.3,-1];
const pulse=[1,.58,.78,.65,.91,.54,.8,.67];
const trim=(x,lo,hi)=>Math.max(lo,Math.min(x,hi));

// These replace the right hand's cymbal and the left hand's snare.
// At bars 28, 88 and 128, the toms recall the riff's opening 3+2.
// [first slot occupied, [slot, drum, touch, hand (right by default)]...]
const fills=new Map([
  [28,[8,[8,'T',70],[11,'M',72],[13,'F',80],[14,'S',40,'LH'],[15,'F',87]]],
  [36,[12,[12,'F',80],[14,'T',74],[15,'S',48,'LH']]],
  [44,[12,[12,'T',82],[13,'T',65,'LH'],[14,'M',80],[15,'F',89]]],
  [56,[12,[12,'S',95,'LH'],[12,'R',70],[14,'M',81],[15,'S',54,'LH']]],
  [72,[12,[12,'S',91,'LH'],[12,'B',67],[14,'O',70],[15,'P',54,'LF']]],
  [88,[8,[8,'T',69],[11,'M',72],[12,'S',88,'LH'],[13,'F',79],[15,'F',84]]],
  [96,[12,[12,'S',97,'LH'],[12,'B',74],[13,'T',67],[14,'M',77,'LH'],[15,'F',93]]],
  [120,[12,[12,'F',81],[15,'S',66,'LH']]],
  [128,[8,[8,'S',97,'LH'],[8,'F',84],[11,'T',83],[13,'M',82],[15,'F',92]]]
]);

// The first hint is on the kit alone. Bring the toms back in the quiet
// section, building over a low root before they fall away on the stop.
const distant=new Map([
  [13,[[0,'B',27]]],[15,[[0,'F',30],[8,'F',39]]],
  [16,[[0,'T',33],[3,'M',35],[5,'F',41],[12,'P',44,'LF']]],
  [105,[[8,'B',24]]],[107,[[0,'F',28],[8,'F',36]]],
  [109,[[0,'T',39],[3,'M',41],[5,'F',46]]],
  [110,[[0,'F',43],[8,'F',53]]],
  [111,[[0,'T',48],[3,'M',53],[5,'F',57],[8,'F',63],[12,'F',68]]],
  [112,[[0,'T',67],[3,'M',72],[5,'F',81]]],
  [133,[[0,'B',30]]],[135,[[8,'P',29,'LF']]]
]);

// Bass clocks the rests before the snare. In the quieter passages a
// fifth can speak above the root. Keep all pitches on the recorded bank.
function notesFor({bar,root,riff,section}){
  if(riff.length)return riff;
  if(section==='shore'&&bar<=136)return bar===133?
    [{i:0,n:root,d:6.9,v:.52},{i:8,n:root+7,d:6.8,v:.42}]:
    [{i:0,n:root,d:bar===136?12:14,v:bar===134 ? .51 : bar===135 ? .46 : .42}];
  if(section==='glass'&&bar>=105&&bar<=111)
    return [{i:0,n:root,d:bar===111?7.4:12.8,v:.38+(bar-105)*.027}];
  return [];
}

export function rhythm(bars){
  const drums=[],bass=[];
  for(const row of bars){
    const {section,bar}=row;
    if(bar>=137)continue;
    const end=cuts.has(bar)?8:16;
    const pocket=section==='pocket', drift=section==='drift';
    const half=section==='weight'||section==='fault';
    const distantHits=distant.get(bar);
    const quiet=section==='water'||section==='shore'||section==='glass';
    const sing=section==='flight'&&bar<89;
    const loud=section==='fault'||bar>=93&&bar<=100;
    const answers=notesFor(row);
    const placement=i=>i===0?Math.max(0,down[bar%4]):slotMs[i]+down[bar%4];
    function hit(i,lane,touch,limb='RH',ms=0){
      if(i>=end)return;
      drums.push({bar,i,lane,limb,frame:at(bar,i,placement(i)+ms),v:trim(touch/100,.08,1)});
    }
    function figure(hits){
      for(const [i,lane,touch,hand] of hits)hit(i,lane,touch,hand);
    }

    for(const e of answers){
      const {i,n,v,d,art}=e;
      if(i>=end)continue;
      const pickup=art==='pickup';
      const weight=i===0 ? 1 : i===8 ? .98 : pickup ? .89 : .96;
      const strength=quiet?v:(.32+.68*v)*weight*(pocket ? .87 : sing ? .91 : loud?1.03:1);
      if(!quiet){
        const kick=(.33+.67*v)*weight*(pocket ? .72 : sing ? .87 : loud?1.06:1);
        hit(i,'K',kick*100,'RF');
      }
      const lag=pocket?9+(i%2?2:0):quiet?11:pickup?1.1:drift?2.3:3.6;
      const frame=at(bar,i,placement(i)+lag);
      const gate=quiet ? 1 : pocket ? .94 : pickup ? .81 : art==='palm' ? .96 : .99;
      // The recorded attack and release need at least 4,608 frames.
      const duration=Math.max(.096,d*15/tempo*gate);
      const endFrame=Math.min(at(bar,end,-2),frame+Math.round(rate*duration));
      const pitch=n-12;
      assert.ok(Number.isInteger(pitch)&&pitch>=23&&pitch<=64,'Bass range at bar '+bar+', slot '+i);
      bass.push({bar,i,frame,endFrame,n:pitch,v:trim(strength,.26,.99),
        role:'bass',id:'bass/'+bar+'/'+i});
    }
    if(quiet){
      if(distantHits)figure(distantHits);
      continue;
    }

    const fill=fills.get(bar);
    const limit=fill?fill[0]:end;
    const crash=firstCrash.get(bar);
    // A clear 4/4 above the travelling pattern. The right hand marks
    // quarters through the displacement and through the last breakdown.
    const quarters=drift||section==='fault'||(half&&bar<=32);
    const ride=drift||section==='rise'||(section==='flight'&&bar<93)||
      section==='weight'&&bar>=37;
    const openHats=[20,24,84,92].includes(bar);
    const lightBackbeat=pocket?76:sing?84:95;
    for(const i of half?[8]:[4,12]){
      if(i<limit)hit(i,'S',lightBackbeat+(i===4?-3:bar%2?1:3),'LH',pocket?13:half?8:5);
    }
    // Grace strokes leave an empty hand on each real backbeat.
    if(pocket&&bar%2===1)hit(7,'S',25,'LH',-1.6);
    if((pocket||sing)&&bar%4===2)hit(10,'S',30,'LH',3);
    if([34,42,54,70,78,94,118,126].includes(bar))hit(15,'S',29,'LH',-1);
    for(let i=0;i<limit;i+=quarters?4:2){
      if(i===0&&crash){hit(0,crash,loud?96:89);continue;}
      if(openHats&&i===14){
        hit(14,'O',pocket?47:67);
        hit(15,'P',pocket?38:52,'LF');
        continue;
      }
      const bell=ride&&i%8===0&&(!sing||bar%2===1);
      const floor=section==='fault'&&bar>=121&&bar<125;
      const lane=floor?'F':bell?'B':ride?'R':'H';
      const touch=(pocket?54:sing?63:quarters?78:72)*pulse[i/2]+(bar%2?1:-1.2);
      hit(i,lane,touch,'RH',i%4===0?1.4:pocket?9:3.1);
    }
    if(fill)figure(fill.slice(1));
  }

  drums.sort((a,b)=>a.frame-b.frame);
  bass.sort((a,b)=>a.frame-b.frame);
  for(let i=1;i<bass.length;i++){
    const note=bass[i-1];
    note.endFrame=Math.min(note.endFrame,bass[i].frame-Math.round(rate*.003));
  }
  return {drums,bass};
}
