// The book owns relative intervals and performance. A scene in the score
// supplies a place to return, never a future note from the guest.
const limit=(v,a,b)=>Math.min(b,Math.max(a,v));
const pc=n=>(n%12+12)%12;
const grid=t=>Math.round(t*4)/4;

export function extract(phrase,bpm,meter){
  if(!Number.isFinite(bpm)||bpm<55||bpm>190||!Number.isFinite(meter)||meter<2||meter>12)
    throw RangeError('Check pulse and metre');
  const heard=phrase.filter(n=>Number.isInteger(n.midi)&&n.midi>=0&&n.midi<=127&&
    Number.isFinite(n.t)&&Number.isFinite(n.d)&&n.d>0&&Number.isFinite(n.vel));
  if(heard.some((n,j)=>j&&n.t<=heard[j-1].t))throw RangeError('Unordered performance');
  if(!heard.length)return [];
  // Keep the closing gesture, even when the opening is a known song.
  // Leave a quarter of a beat before wrapping the final onset.
  const tail=heard.at(-1).t,spb=60/bpm;
  const line=heard.filter(n=>(tail-n.t)/spb<meter-.13).slice(-8);
  const shape=[];
  for(const n of line){
    const b=(n.t-line[0].t)/spb;
    if(shape.length&&grid(b)<=grid(shape.at(-1).b))continue;
    shape.push({b,midi:n.midi,d:n.d/spb,vel:n.vel});
  }
  if(shape.length<3||new Set(shape.map(n=>pc(n.midi))).size<2)return [];
  return shape;
}

export class Returns {
  constructor(brain){
    this.brain=brain;
    this.clear();
  }
  clear(){
    this.book=this.brain.themeMemory(8);
    this.meters=new Map();
    this.time=0;
    this.exchanges=0;
    this.lastReturn=0;
  }
  hear(phrase,{bpm,meter},at){
    if(!Number.isFinite(at)||at<this.time)throw RangeError('Observation order');
    const shape=extract(phrase,bpm,meter);
    if(!shape.length)return null;
    const id=this.book.remember(shape,at,'guitar');
    this.time=at;
    this.meters.set(id,meter);
    for(const key of this.meters.keys())if(!this.book.voice(key,{root:60}).length)this.meters.delete(key);
    return {id,length:shape.length,meter};
  }
  visit(scene,{enabled=true,occupied=false,at=scene.at}={}){
    if(!Number.isFinite(at)||at<this.time)throw RangeError('Return order');
    this.time=at;
    const untouched={...scene,recall:null};
    if(occupied||!enabled||!scene.role||!this.book.size)return untouched;
    const id=this.book.choose(at,{part:scene.role,returning:true});
    const figure=this.book.voice(id,{root:60,direction:scene.inverse?-1:1});
    const meter=this.meters.get(id);
    const events=develop(scene,figure,meter);
    this.book.played(id,at);
    return {...scene,events,recall:{id,at,meter,length:figure.length,role:scene.role}};
  }
  // A queued or interrupted answer earns no turn. Wait for two
  // completed exchanges before letting the older idea back in.
  finished(answer){
    if(!this.book.size)return;
    this.time+=2*answer.meter;
    this.exchanges++;
    if(answer.recall){
      this.lastReturn=this.exchanges;
      this.book.played(answer.recall.id,this.time);
    }
  }
  live(answer){
    const age=this.exchanges-this.lastReturn;
    if(!this.book.size||age<2||answer.type!=='reply')return answer;
    const {events,meter,bpm,style}=answer;
    const bass=events.find(e=>e.part==='bass');
    if(!bass)return answer;
    const root=answer.root??bass.midi;
    const role=['funk','prog','rock'].includes(style)?'bass':'piano';
    const id=this.book.choose(this.time,{part:role,returning:true});
    const figure=this.book.voice(id,{root:60});
    const tones=[...new Set(events.filter(e=>e.part==='piano').map(e=>pc(e.midi-root)))];
    if(!tones.includes(0))tones.push(0);
    if(!tones.includes(7))tones.push(7);
    const chord={root,tones,colours:[2,5,9]};
    // Keep the first bar and the original landing. Fit a fragment in
    // between, leaving the backbeat and ride entirely with this player.
    const begin=meter,land=meter*2-1;
    const source=figure.slice(0,4);
    const span=source.at(-1).b;
    const factor=Math.min(1,(meter-1.42)/span);
    const anchor=role==='bass'?bass.midi:66+pc(root-66);
    const cells=source.map((n,i)=>({target:anchor+n.midi-60,chord,
      strong:!i,pos:begin+grid(n.b*factor),n}));
    const min=.135*bpm/60;
    const line=[];
    for(const c of cells)if(c.pos<=land-min&&(!line.length||c.pos-line.at(-1).pos>=min))line.push(c);
    if(line.length<3)return answer;
    const pitches=melody(line,role==='bass'?[23,48]:[58,83]);
    const backing=[];
    for(const e of events){
      const kick=role==='bass'&&e.lane==='K';
      if(e.part!==role&&!kick){backing.push(e);continue;}
      if(e.b>=begin-.05&&e.b<land-.04)continue;
      const repeat=role==='bass'?begin:line[pitches.indexOf(e.midi)]?.pos;
      if(e.b<begin-.05&&e.part===role&&e.b+e.d>repeat-.02){
        const d=repeat-.02-e.b;
        if(d>=.1*bpm/60)backing.push({...e,d});
      }else backing.push(e);
    }
    for(const [i,{pos,n}] of line.entries()){
      const gap=(line[i+1]?.pos??land)-pos;
      const b=pos+.008*bpm/60,vel=limit(n.vel*.69+.18,.25,.87);
      const d=Math.min(gap-.022*bpm/60,Math.max(.11*bpm/60,n.d*factor));
      backing.push({part:role,b,d,midi:pitches[i],vel,fromTheme:true});
      if(role==='bass'&&(!i||vel>.65))backing.push({part:'drums',b:pos,d:.12,lane:'K',vel,fromTheme:true});
    }
    return {...answer,events:backing.sort((a,b)=>a.b-b.b),recall:{id,role},
      description:'The '+role+' brings your earlier ending into the second bar.'};
  }
}

// Choose a path through the new harmony. The cost for losing the
// direction of a leap is higher than rounding it by one scale step.
function melody(cells,range){
  let paths=[{cost:0,notes:[]}];
  for(const [j,cell] of cells.entries()){
    const next=[];
    const {chord,target,strong}=cell;
    for(let n=range[0];n<=range[1];n++){
      const degree=pc(n-chord.root);
      const chordTone=chord.tones.includes(degree);
      if(!chordTone&&(strong||!chord.colours.includes(degree)))continue;
      let best;
      for(const p of paths){
        const delta=n-p.notes.at(-1),want=target-cells[j-1]?.target;
        const lost=j&&Math.sign(delta)!==Math.sign(want);
        const motion=j?Math.abs(delta-want)*.73+Math.max(0,Math.abs(delta)-8)*2:0;
        const cost=p.cost+Math.abs(n-target)+motion+(lost?3:0)+(chordTone?0:.39);
        if(!best||cost<best.cost)best={cost,notes:[...p.notes,n]};
      }
      if(best)next.push(best);
    }
    if(!next.length)throw RangeError('No playable harmony');
    paths=next;
  }
  return paths.sort((a,b)=>a.cost-b.cost)[0].notes;
}

function develop(scene,figure,meter){
  const {role,chords,bpm}=scene,span=chords.length*4;
  const piano=role==='piano',heavy=role==='riff';
  const out=[],input=scene.events;
  const beat=ms=>ms*bpm/60000;
  const add=(part,b,d,vel,n)=>out.push({part,b,d:Math.min(d,span-b-.012),
    vel:limit(vel,.09,.97),...(part==='drums'?{lane:n}:{midi:n}),fromTheme:true});
  const line=(start,stretch,indices,root,mirror=false)=>{
    const cells=[];
    for(const i of indices){
      const n=figure[i],pos=grid(stretch*n.b)+start;
      if(pos>=span-.11)break;
      const chord=chords[Math.floor(pos/4)];
      const target=root+(n.midi-60)*(mirror?-1:1);
      const drift=limit(stretch*n.b-grid(stretch*n.b),-.049,.049);
      cells.push({n,pos,chord,target,strong:pos%2===0||i===0,drift});
    }
    return cells;
  };
  const all=figure.map((_,i)=>i);
  const scale=meter>4?4/meter:1;
  if(piano){
    // Keep the original left hand and clear the melody register. The
    // second answer is only a fragment. Leave room before the cadence.
    const base=60+pc(chords[0].root);
    const root=base<65?base+12:base;
    const stretch=2*scale;
    const first=line(0,stretch,all,root);
    const fragment=line(8,scale,all.slice(0,3),root+(scene.inverse?-3:3),true);
    const cells=[...first,...fragment];
    const notes=melody(cells,[60,84]);
    for(const e of input)if(e.part!=='piano'||e.midi<60||e.b>=11.96)out.push(e);
    for(const [i,{pos,drift,n}] of cells.entries()){
      const b=pos+beat(i?11+(i%3)*5:6)+drift*.53;
      const gap=(cells[i+1]?.pos??12)-b;
      const held=i===first.length-1||i===cells.length-1;
      const duration=held?Math.min(gap-.055,2.25):Math.min(gap-.012,Math.max(.24,n.d*1.84));
      if(duration>.17)add('piano',b,duration,.24+n.vel*.45+(i===1?.06:0)-(i>=first.length?.08:0),notes[i]);
    }
  }else{
    // The bass and kick occupy the former low part. Preserve every
    // backbeat and cymbal stroke, including the count across an odd cycle.
    for(const e of input)if(e.part!=='bass'&&e.lane!=='K'&&
      !(role==='bass'&&e.part==='piano'&&e.b>=8))out.push(e);
    const cells=[];
    for(let start=0;start<span-.2;start+=heavy?meter:4){
      const chord=chords[Math.floor(start/4)];
      const cycle=heavy?meter:4;
      const selected=all.filter(i=>{
        if(!i)return true;
        if(heavy&&scene.sparse){
          // On the breakdown retain the head and strongest internal
          // accent. Answer the longer rest every other cycle.
          const loud=all.slice(1).sort((a,b)=>figure[b].vel-figure[a].vel)[0];
          return i===loud||i===all.length-1&&Math.round(start/cycle)%2===0;
        }
        if(i===all.length-1)return true;
        const accent=figure[i].vel>=.62||i===1;
        return heavy?accent||Math.abs(figure[i].midi-60)>2:accent&&i%2===1;
      });
      const root=heavy?36+pc(chord.root):36+pc(chord.root+5)-5;
      const part=line(start,heavy?1:scale,selected,root,!heavy&&start===8);
      for(const c of part){
        if(c.pos>=start+cycle-.09||c.pos>=span-(scene.sparse?2:.2))continue;
        if(heavy){
          const delta=pc(c.target-root);
          // Move the hand back to the low string for an octave. Let
          // the pedal answer wide leaps with a nearby chord tone.
          c.target=c.n===figure[0]?root:delta===0?(scene.sparse?37:36):36+(delta>7?delta-7:delta);
          c.strong=c.pos%4===0;
          if(c.strong)c.target=36+pc(c.chord.root);
        }
        if(!cells.length||c.pos-cells.at(-1).pos>=.25)cells.push(c);
      }
    }
    if(heavy&&!cells.some(c=>c.pos>=span-1)){
      cells.push({pos:span-(scene.sparse?2:1),chord:chords.at(-1),target:36+pc(chords.at(-1).root),
        strong:true,n:figure[0],drift:0});
    }
    const pitches=melody(cells,heavy?[36,43]:[26,51]);
    for(const [i,c] of cells.entries()){
      const {pos,drift,n}=c;
      const dur=(cells[i+1]?.pos??span)-pos;
      const strike=pos+beat(heavy?2:8)+Math.max(-.003,drift*.23);
      const down=pos%4===0, head=n===figure[0];
      const power=.39+.44*n.vel+(head?.10:0)+(down?.05:0);
      const d=Math.min(dur-.045,heavy?scene.sparse?head?1.28:.51:head?.84:.41:limit(n.d,.32,1.17));
      const midi=heavy?pitches[i]-12:pitches[i];
      add('bass',strike,d,heavy?power:power*.91,midi);
      if(heavy||head||down||n.vel>.67)add('drums',pos,.14,heavy?power:power*.88,'K');
    }
    if(!heavy){
      // An electric piano moves into the holes left by the bass.
      for(const [index,chord] of chords.entries()){
        if(index<2)continue;
        const hits=cells.filter(c=>Math.floor(c.pos/4)===index);
        const gap=hits.map((h,j)=>({pos:h.pos,space:(hits[j+1]?.pos??(index+1)*4)-h.pos}))
          .sort((a,b)=>b.space-a.space)[0];
        if(!gap||gap.space<.65)continue;
        const at=gap.pos+grid(gap.space*.46)+beat(13);
        const tones=chord.tones.slice(1).map(n=>54+pc(chord.root+n-54)).sort((a,b)=>a-b);
        if(tones.length<3)tones.push(66+pc(chord.root-66));
        for(const [i,midi] of tones.slice(-3).entries())
          add('piano',at+beat(i*6),.39,.5+i*.043,midi);
      }
    }
  }
  return out.sort((a,b)=>a.b-b.b);
}
