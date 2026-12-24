// The plan is a pure function of the score, seed, pass and clock. The event
// fields fit Transport.plan. Only the study renderer supports phrase events.
const tuning=[40,45,50,55,59,64];
function random(seed) {
  let state=seed>>>0;
  return ()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
}

export function performance(score,{tempo=score.tempo,seed=21,cycle=0,sr=48000}={}) {
  if (!(tempo>=40 && tempo<=240) || !Number.isInteger(cycle) || cycle<0 ||
      !Number.isInteger(sr) || sr<8000 || !Number.isInteger(score.bars) || score.bars<1)
    throw Error('Invalid performance clock');
  const spb=60/tempo, beats=4*score.bars;
  // Transport advances by an integer frame count. Round cumulative time once
  // so that a fractional sample in the bar length never accumulates as drift.
  const start=Math.round(cycle*beats*spb*sr);
  const time=beat=>(Math.round((cycle*beats+beat)*spb*sr)-start)/sr;
  const heavy=score.kind==='heavy';
  const events=[], marks=[], strokes=[];
  for (const [side,inst] of (heavy?['gtr','gtr2']:['gtr']).entries()) {
    const rng=random(seed+side*7919);
    const ringing=new Map();
    let grip,previous=-1;
    const lift=(s,before,ms)=>{
      if (!ringing.has(s)) return;
      const note=ringing.get(s);
      // A written short brush releases only its own strings. If another
      // stroke arrives sooner, its contact supersedes the scheduled release.
      if (note.until!=null && note.until<before) {
        before=note.until;
        ms=Math.min(105,(before-note.at)*400);
      }
      const t=before-ms/1000;
      if (t<=note.at) throw Error('Release overlaps the preceding attack');
      events.push({inst,k:'damp',s,t,relMs:ms});
      ringing.delete(s);
    };
    for (const a of score.actions) {
      if (!(a.beat>=previous && a.beat>=0 && (a.beat<beats || (score.ending && a.beat===beats)))) throw Error('Invalid beat');
      previous=a.beat;
      const t=time(a.beat);
      if (a.grip) {
        if (!/^[x0-9]{6}$/.test(a.grip)) throw Error('Invalid grip');
        grip=a.grip;
        if (!side) marks.push({t,si:0,bi:Math.floor(a.beat/4),bar:Math.floor(a.beat/4),name:a.name});
        // Keep common tones on the same string. Move the fretting hand early.
        if (!heavy) for(const s of ringing.keys()) {
          const old=ringing.get(s).fret;
          if (grip[s]==='x' && old==='0' && a.letRing?.includes(s) && !ringing.get(s).until) continue;
          else if (grip[s]!==old || a.lift?.includes(s)) lift(s,t-.012,46);
        }
        continue;
      }
      if (a.rest || heavy) for(const s of ringing.keys()) lift(s,t-.004,heavy?14:52);
      if (a.rest) continue;
      if (a.phrase) {
        if (tempo!==score.tempo) throw Error('Recorded phrase requires its native tempo');
        events.push({inst,k:'phrase',name:a.phrase,t});
        continue;
      }
      if (!grip || !/^[1-6]+$/.test(a.strings) || new Set(a.strings).size!==a.strings.length ||
          !(a.strength>0 && a.strength<=1 && a.spread>=0 && a.spread<=60 && a.mute>=0 && a.mute<=1))
        throw Error('Invalid stroke');
      const motion=heavy ? .001+side*.003+(rng()-.5)*.002 : (rng()-.45)*.009;
      const at=Math.max(0,t+motion+(a.brush ? (a.place-a.spread*.42)/1000 : 0));
      const strength=Math.min(.99,a.strength*(.965+.07*rng()));
      strokes.push({inst,t:at,beat:a.beat,strings:a.strings,strength,mute:a.mute});
      const up=Number(a.strings[0])<Number(a.strings.at(-1));
      for(const [i,digit] of [...a.strings].entries()) {
        const s=6-Number(digit);
        const fret=heavy && a.mute?'0':a.fret!=null?String(a.fret):grip[s];
        if (fret==='x') throw Error('Stroke crosses an unplayed string');
        // The upstroke accelerates. Most of the weight falls on the inside
        // strings of a brush, with a lighter exit and a restrained bass.
        const x=i/Math.max(1,a.strings.length-1);
        const arc=4*x*(1-x);
        const phase=a.brush ? x+arc*((up ? .075 : -.02)+.04*(rng()-.5)) : x;
        // A faster beat leaves less room for the pick to cross the strings.
        const travel=a.travel ? a.travel[i]*Math.min(1,98/tempo) : phase*a.spread;
        const attack=at+travel/1000;
        if ((!score.ending && attack>=time(beats)) || (ringing.has(s) && ringing.get(s).at>=attack)) throw Error('Overlapping stroke');
        // Brief pick contact before rearticulation, without silencing neighbours.
        if (!heavy && ringing.has(s)) lift(s,attack,a.contactMs ?? (a.brush ? 34 : 24));
        const v=a.travel
          ? strength*(.88+.14*arc)*(s<=2 && a.strings.length>2 ? .83 : 1)
          : a.brush
          ? strength*(.86+.16*arc)*(.90+.2*rng())*(s<=2 ? .83 : 1)
          : strength*(.92+.07*rng())*(i===0?1:.94);
        events.push({inst,k:'pluck',s,n:tuning[s]+Number(fret),v,t:attack,mute:a.mute,
          ...(heavy?{fr:Number(fret)}:{lv:a.layer??strength,str:s})});
        ringing.set(s,{fret,at:attack,until:a.hold ? at+spb*a.hold : null});
      }
    }
    // Release only changing strings. Carry the open G across the return and
    // stop it at the first contact of the next pass.
    if (!score.ending) for(const [s,note] of ringing) {
      if(score.returnGrip?.[s]!==note.fret) lift(s,time(beats)-.012,heavy?18:46);
      else if(score.carry?.includes(s) && events.some(e=>e.k==='pluck' && e.s===s && e.t<=.024))
        lift(s,time(beats),24);
    }
    if (cycle) for (const s of score.carry || []) {
      const next=events.find(e=>e.inst===inst && e.k==='pluck' && e.s===s);
      if(next && next.t>.024) events.push({inst,k:'damp',s,t:next.t-.024,relMs:24});
    }
  }
  events.sort((a,b)=>a.t-b.t || (b.k==='damp')-(a.k==='damp'));
  strokes.sort((a,b)=>a.t-b.t);
  return {events,marks,strokes,secPerBeat:spb,barSec:4*spb,beatsPerBar:4,countIn:0,
    bars:score.bars,length:time(beats)+(score.ending?6:0)};
}

// Refuse a missing take instead of silently repitching a neighbouring fret.
// Index the actual source zone rather than assuming chromatic coverage.
export function coverage(plan,banks) {
  const notes=[],missing=[],last=new Map();
  for (const e of plan.events) {
    if (e.k==='phrase' && !banks.phrases?.includes(e.name)) missing.push(e);
    if (e.k!=='pluck') continue;
    const bank=banks[e.inst];
    const zones=bank?.zones || [];
    const candidates=[];
    for(const [i,z] of zones.entries()) {
      if(z.root!==e.n || z.str!==e.s) continue;
      if(e.fr!=null ? (z.fret!==e.fr || !!z.pm!==(e.mute>=.7)) : !(e.lv>=z.vlo && e.lv<z.vhi)) continue;
      candidates.push(i);
    }
    if (!candidates.length) { missing.push(e); continue; }
    const key=[e.inst,e.n,e.s,!!e.mute].join('/');
    const prior=last.get(key), zone=candidates.find(i=>i!==prior) ?? candidates[0];
    last.set(key,zone);
    notes.push({event:e,zone,bank:bank.name,reused:zone===prior});
  }
  // A second decode of the same sample pack is still the same performance.
  const shared=banks.gtr2 && banks.gtr2.name===banks.gtr?.name;
  return {notes,missing,shared:!!shared,ready:notes.length>0 && !missing.length && !shared};
}

export function frames(plans,sr,offset=0) {
  const list=[];
  for(const plan of plans) {
    for(const e of plan.events) list.push({...e,f:offset+Math.round(e.t*sr)});
    offset+=Math.round(plan.length*sr);
  }
  return {list,end:offset};
}
