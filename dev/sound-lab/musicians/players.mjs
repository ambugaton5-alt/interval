// Private Phase 21 plug-in. Call once in an isolated Jam session.
// Run at jam.finish, before the arranger pairs overlapping keys, sorts,
// fingerprints and sends the same events to playback, MIDI and WAV.
export function install({direction='exchange'}={}){
  const brain=window.IntervalBrain,stock=brain.jamResponse;
  const mod=n=>(n%12+12)%12;
  const range=(pcs,lo,hi)=>Array.from({length:hi-lo+1},(_,i)=>i+lo).filter(n=>pcs.includes(mod(n)));
  const limit=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const nearest=(xs,cost)=>xs.reduce((a,b)=>a==null||cost(b)<cost(a)?b:a,null);
  const third=r=>r.pcs.find(n=>[3,4].includes(mod(n-r.pcs[0])));
  const degree=(r,d)=>r.pcs.includes(mod(r.pcs[0]+d));
  const pivot=(a,b)=>a&&b&&a.pcs[0]===b.pcs[0]&&degree(a,4)&&!degree(a,10)&&degree(b,3);
  const answer=(a,b)=>a&&b&&mod(a.pcs[0]-b.pcs[0])===7;
  // Protect the moving third, its preparation and the resolution.
  function protectedTurn(rows,i){
    return [i,i-1,i-2].some(j=>pivot(rows[j],rows[j+1]));
  }
  // Give a player the floor only when the harmony, register and
  // previous line allow it. No random seed or mutable session history.
  function choose(rows,pass,style,band){
    const funk=style==='funk',jazz=style==='jazz';
    const cycle=pass%8,roles=[];
    const intensity=[0,.25,.45,-.4,.1,.65,1,-.2][cycle];
    const drive=direction==='build'?1.5:1;
    for(const [i,r] of rows.entries()){
      const next=rows[(i+1)%rows.length],bar=Math.floor(r.position);
      const atHome=bar===0,turn=i===rows.length-1;
      const exposed=protectedTurn(rows,i)||r.phraseEnd||r.width!==1;
      const lean=answer(r,next);
      const last=roles.at(-1)?.lead;
      const theme=(bar+(cycle>>1))%4;
      const guitar=jazz&&r.guitar&&band.gtr.vol!==0;
      let lead='hold';
      if(!exposed&&!r.rest&&r.bass&&(jazz||pass>=2)){
        const options=[
          ['space',.4+(turn?.8:0)+(cycle===3||cycle===7?1.55:0)],
          ['keys',.4+(atHome?1.5:0)+(theme===0?1:0)+(degree(r,10)&&!lean?.45:0)],
          ['bass',band.bass.busy<0?-9:.3+(lean?1.25:0)+(theme===1?1:0)+(cycle===2?.75:0)],
          ['drums',band.drums.busy<0?-9:.2+(theme===3?1:0)+(turn?.35:0)+(funk?.3:0)+intensity*.8]
        ];
        if(guitar)options.push(['guitar',.45+((bar+cycle)%4===2?2:0)+(!atHome&&cycle===5?.45:0)]);
        // A return should be recognisable. Don't always answer a cadence.
        if(cycle===7&&atHome)options.push(['hold',4]);
        lead=nearest(options,([role,score])=>-score+(role===last?2.5:0))[0];
      }
      const shape=[0,.023,.045,-.018][bar%4];
      roles.push({lead,energy:lead==='hold'&&!jazz?1:1+drive*(intensity*.077+shape),lean});
    }
    return roles;
  }

  // On a walk, solve the three intervening notes as one line with a
  // known destination. A chromatic approach is only a beat-four option.
  function walk(start,end,r,lead,pass){
    const nodes=range(r.pcs,29,48);
    const near=range([mod(end-1),mod(end+1)],29,48);
    let best,score=Infinity;
    for(const a of nodes)for(const b of nodes)for(const c of [...nodes,...near]){
      const line=[start,a,b,c,end],d=line.slice(1).map((x,i)=>x-line[i]);
      if(d.some(x=>x===0||Math.abs(x)>7)||Math.abs(d[3])>2)continue;
      const rising=(pass>>1)%2===0;
      const span=d.reduce((s,x)=>s+Math.max(0,Math.abs(x)-2)**2,0);
      const repeat=(start===b?2:0)+(a===c?2:0)+(b===end?3:0);
      const cost=span*.45+repeat+(Math.sign(d[0])===(rising?1:-1)?0:1.2)
        +(mod(a)===third(r)?-1:0)+(Math.sign(d[3])===Math.sign(d[2])?-1:0)
        +(!r.pcs.includes(mod(c))&&lead!=='bass'?2:0);
      if(cost<score){best=line;score=cost}
    }
    return best;
  }

  function low(r,role,bass,dest,style,pass,spb){
    if(!bass.length||!dest)return;
    const {lead,energy}=role,solo=lead==='bass';
    const root=bass[0].on.n,goal=dest.on.n;
    const jazz=style==='jazz',funk=style==='funk';
    const line=jazz&&bass.length===4?walk(root,goal,r,lead,pass):null;
    for(const [j,{on,off}] of bass.entries()){
      if(!off)continue;
      // Leave the written inversion, first note and any approach alone.
      let n=on.n;
      if(line)n=line[j];
      else if(!jazz&&solo&&j&&r.pcs[0]===r.bassPc&&on.t-bass[0].on.t<3*spb){
        const prev=bass[j-1].on.n;
        const target=j===1&&funk?mod(root+7):mod(goal+(root>goal?1:-1));
        const options=range(r.pcs,28,47).filter(x=>x!==prev&&Math.abs(x-prev)<=7&&x!==goal);
        n=nearest(options,x=>Math.abs(x-goal)+Math.abs(x-prev)*.42-
          (mod(x)===target?2:0)-(mod(x)===third(r)&&!funk?1.2:0))??n;
      }
      on.n=off.n=n;
      on.v=limit(on.v*energy*(j===0?1:solo?1.085:lead==='space'?.81:.94),.05,.94);
      const gate=jazz?(j===3?.94:.985):funk?(j===1?.61:solo?.83:.93):j&&solo?.76:.98;
      off.t=on.t+(off.t-on.t)*gate;
    }
  }

  function kit(hits,role,style,spb,t,pass,remove,busy){
    const {energy,lead}=role,jazz=style==='jazz',funk=style==='funk';
    const rest=lead==='space',drums=lead==='drums';
    for(const h of hits){
      const b=(h.t-t)/spb;
      const soft=h.v<.32,backbeat=Math.abs(b-1)<.12||Math.abs(b-3)<.12;
      const extra=h.p==='S'&&!backbeat||h.p==='H'&&soft&&Math.abs(b*2-Math.round(b*2))>.29;
      if(extra&&!drums&&(rest||lead==='bass'||jazz)){remove.add(h);continue}
      if(jazz&&h.p==='K')h.v*=.59;
      if(jazz&&h.p==='S'&&busy.some(x=>Math.abs(x-h.t)<spb*.21)){remove.add(h);continue}
      if(h.p==='R'||h.p==='H'){
        // Keep quiet eighths. Only a player taking a drum turn opens
        // the last upbeat, and closes the hat with the next downbeat.
        if(!jazz&&h.p==='H'&&drums&&Math.abs(b-3.5)<.1&&pass%2===0){
          h.p='O';h.v*=.74;
        }
        h.v*=rest?.79:drums&&b>2?1.13:backbeat?1.04:.94;
      }
      if(h.p==='X'||h.p==='S')h.v*=backbeat?(rest?.91:1.018):drums?1.13:.92;
      h.v=limit(h.v*(h.p==='K'?1+(energy-1)*.45:energy),.035,.92);
    }
    // A single quiet left-hand answer, away from a keyboard attack.
    if(drums&&!jazz&&hits.some(h=>h.p==='K')){
      const slot=funk?(pass%2?2.75:1.75):2.25;
      const time=t+slot*spb;
      if(!hits.some(h=>h.p==='S'&&Math.abs(time-h.t)<.12*spb)&&
         !busy.some(x=>Math.abs(time-x)<spb*.23))
        return {inst:'drums',k:'hit',p:'S',t:time,v:funk?.249:.17};
    }
  }

  function hands(notes,role,r,next,style,t,spb,kicks,remove,add,pass,previous){
    const {lead,energy}=role,funk=style==='funk',jazz=style==='jazz';
    const anchor=notes.filter(p=>p.on.t<t+spb*.24);
    const solo=lead==='keys';
    const release=({on,off})=>{remove.add(on);remove.add(off)};
    const stop=t+4*spb;
    const wait=jazz&&((lead==='space'&&previous!=='guitar')||
      (lead==='drums'&&pass%2===0)||previous==='guitar'&&pass%2===1);
    // A quiet hand can wait for the walking bass to state the change.
    // Use the comp player's own swung eighth, not the drummer's ride.
    const ratio=wait?window.IntervalBand.mods.arranger.swingCurve(60/spb,'comp'):0;
    const pickup=ratio/(1+ratio);
    const delayed=wait&&notes.every(p=>p.off&&p.off.t<=stop)&&
      !notes.some(p=>p.on.t>=t+spb*.24&&p.on.t<t+1.1*spb);
    const late=notes.filter(p=>p.on.t>=t+spb*1.1);
    for(const pair of notes){
      const {on,off}=pair;
      if(!off||off.t>stop)continue; // keep a common finger ringing
      const high=mod(on.n)===third(r);
      const response=late.includes(pair);
      if((jazz&&lead==='guitar')||(response&&!solo&&!jazz&&off.t<stop-.08*spb)){
        release(pair);
        continue;
      }
      if(jazz&&response&&(lead==='space'||lead==='drums'||lead==='bass')){release(pair);continue}
      if(delayed&&anchor.includes(pair)){
        const length=off.t-on.t;
        on.t+=spb*pickup;
        off.t0=on.t;
        off.t=on.t+Math.min(length,spb*.7);
      }
      on.v=limit(on.v*energy*(high?1.065:solo?1:lead==='space'?.79:.92),.08,.9);
      if(funk&&off.t-on.t<spb*2)off.t=on.t+Math.max(.061,(off.t-on.t)*(solo?.89:.72));
      if(!funk&&!jazz&&solo&&high&&!response)on.v=Math.min(.82,on.v*1.06);
      if(lead==='space'&&!jazz&&anchor.length>2&&!high&&pair===anchor.at(-1)&&
         on.n!==anchor[0].on.n&&!next.pcs.includes(mod(on.n)))release(pair);
    }
    if(!solo||jazz||late.length||anchor.length<2)return;
    // Re-articulate just the voice leading into the next chord. The
    // other fingers hold their original notes, including any shared tone.
    const eligible=anchor.filter(p=>p.off&&p.off.t<=stop&&p.on.n>=55&&
      !notes.some(q=>q!==p&&p.on.n===q.on.n));
    const p=nearest(eligible,p=>Math.min(...next.pcs.map(n=>Math.abs(mod(n-p.on.n+6)-6)))
      +(next.pcs.includes(mod(p.on.n))?4:0)-p.on.n*.045);
    const kick=kicks.at(-1);
    if(!p||!kick||kick.t<t+2*spb)return;
    const at=kick.t+(funk?.005:.013);
    p.off.t=Math.min(p.off.t,at-spb*(funk?.21:.12));
    const off=at+spb*(funk?.46:1.08);
    add.push({...p.on,t:at,v:p.on.v*.86},{...p.off,t:off,t0:at});
  }

  function strings(plucks,role,t,spb,remove,add,r,pass){
    // Retain actual stroke order and string assignments. Let the pianist
    // own the whole bar whenever the guitar doesn't have the call.
    const {lead,energy}=role;
    let last=-Infinity,group=[];
    const strokes=[];
    for(const e of plucks){
      if(e.t-last>.09){group=[];strokes.push(group)}
      group.push(e);last=e.t;
    }
    let sounded=0;
    for(const [i,stroke] of strokes.entries()){
      // A quiet two-string reply late in a bass bar. The piano only
      // states the change there. Leave the next downbeat clear.
      const reply=direction==='warm'&&lead==='bass'&&i===1&&pass%4!==3;
      const front=reply||lead==='guitar'&&(pass%3===1?i===1:pass%3===2?i===0||i===2:i<2);
      // Two adjacent strings of an actual grip. Favour the third
      // and seventh, above the bassist, with room between the voices.
      const dyads=stroke.slice(1).map((e,k)=>[stroke[k],e]).filter(([a,b])=>
        Math.abs(a.s-b.s)===1&&Math.min(a.n,b.n)>=50&&Math.abs(a.n-b.n)>=3);
      const worth=e=>mod(e.n)===third(r)?4:[10,11].includes(mod(e.n-r.pcs[0]))?3:0;
      const keep=front?nearest(dyads,([a,b])=>Math.abs((a.n+b.n)/2-60)*.18-worth(a)-worth(b))||[]:[];
      for(const e of stroke){
        if(!keep.includes(e))remove.add(e);
        else if(direction==='warm')e.v=limit(.35+(e.v*energy-.7)*.29+(reply?0:i?.026:.062),.29,.5);
        else e.v=limit(e.v*energy*(i?.46:.53),.1,.55);
      }
      if(keep.length){
        const end=Math.min(t+3.89*spb,keep.at(-1).t+spb*(i?.72:1.25));
        add.push({inst:'gtr',k:'damp',s:-1,t:end});
        sounded+=keep.length;
      }
    }
    return sounded;
  }

  function exchange(g,role,r,next,dest,t,spb,funk,pass,remove,add,previous){
    const b=g.bass.at(-1);
    if(!b||!dest||r.bassPc!==r.pcs[0])return;
    const time=beat=>t+beat*spb;
    if(role.lead==='space'&&b.on.t>time(2)&&b.on.t<time(3)){
      // Rest together. Keep a kick under every remaining funk chord.
      const k=g.hits.find(e=>e.p==='K'&&Math.abs(e.t-b.on.t)<.015);
      const responds=g.keys.some(p=>!remove.has(p.on)&&p.on.t>time(2));
      if(k&&!responds){
        remove.add(k);remove.add(b.on);remove.add(b.off);
        const a=g.bass.at(-2);
        if(a)a.off.t=time(funk?2.38:3.15);
      }
    }
    if(role.lead==='bass'&&role.lean&&b.on.t<time(3)&&spb>.29){
      // One connective pickup into an actual root. Keep the drummer
      // out of the approach so the next downbeat has weight.
      const to=dest.on.n;
      const lead=nearest([to-1,to+1].filter(n=>n>=28&&n<=47&&Math.abs(n-b.on.n)<=5&&
        n!==b.on.n),n=>Math.abs(n-b.on.n)+(!r.pcs.includes(mod(n))?.6:0));
      if(lead!=null){
        const at=time(3.5)+.005;
        b.off.t=Math.min(b.off.t,at-.046);
        add.push({inst:'bass',k:'on',t:at,n:lead,v:funk?.509:.468,art:'pluck'},
          {inst:'bass',k:'off',t:time(4)-.039,n:lead});
      }
    }
    // On a long Rhodes answer pick up a step to the next chord with
    // one free finger. Reject close clashes with the sustaining hand.
    if(!funk&&role.lead==='keys'&&pass%2===0&&next.width===1){
      const at=time(3.5)+.01;
      // Account for earlier ties and the fresh two-hand response as
      // well as the events that began inside this bar.
      const live=add.filter(e=>e.inst==='keys'&&e.k==='off'&&e.t>at-.08).map(e=>e.n);
      for(const p of [...previous,...g.keys])if(!remove.has(p.on)&&p.off?.t>at-.08)live.push(p.on.n);
      const melody=Math.max(...g.keys.map(p=>p.on.n));
      const options=range(r.pcs,60,74).filter(n=>Math.abs(n-melody)<=5&&n!==melody&&
        live.every(m=>Math.abs(m-n)>1)&&!next.pcs.includes(mod(n))&&
        next.pcs.some(m=>[1,2,10,11].includes(mod(n-m))));
      const n=nearest(options,n=>Math.abs(n-melody));
      if(n!=null)add.push({inst:'keys',k:'on',t:at,n,v:.478},
        {inst:'keys',k:'off',t:time(4)-.049,t0:at,n});
    }
  }

  function conduct({song,pass,spb},rows,events,t0,report){
    const style=song.style,jazz=style==='jazz';
    if(!rows?.length||rows.some(r=>r.rest||!r.bass))return;
    const roles=choose(rows,pass,style,song.band);
    const groups=rows.map(()=>({bass:[],keys:[],hits:[],plucks:[]}));
    const keyOff=new Map(),bassOff=[];
    for(const e of events){
      if(e.k==='off'&&e.inst==='keys')keyOff.set(e.n+'/'+e.t0,e);
      if(e.k==='off'&&e.inst==='bass')bassOff.push(e);
    }
    let i=0;
    const playing=events.filter(e=>['hit','on','pluck'].includes(e.k)).sort((a,b)=>a.t-b.t);
    bassOff.sort((a,b)=>a.t-b.t);
    let b=0;
    for(const e of playing){
      const beat=(e.t-t0)/spb;
      if(beat<-.14)continue;
      while(i+1<rows.length&&beat>=rows[i+1].position*4-.11)i++;
      const g=groups[i];
      if(e.inst==='keys')g.keys.push({on:e,off:keyOff.get(e.n+'/'+e.t)});
      if(e.inst==='bass')g.bass.push({on:e,off:bassOff[b++]});
      if(e.inst==='drums')g.hits.push(e);
      if(e.inst==='gtr'&&e.k==='pluck')g.plucks.push(e);
    }
    if(groups.some(g=>g.bass.some(p=>!p.off||p.off.n!==p.on.n||p.off.t<=p.on.t)))return;
    const remove=new Set(),add=[];
    for(const [i,r] of rows.entries()){
      const j=(i+1)%rows.length,g=groups[i],role=roles[i];
      const start=t0+r.position*4*spb;
      if(!jazz&&role.lead==='hold')continue;
      if(jazz){
        const n=strings(g.plucks,role,start,spb,remove,add,r,pass);
        if(role.lead==='guitar'&&!n)role.lead='keys';
      }
      low(r,role,g.bass,groups[j].bass[0],style,pass,spb);
      hands(g.keys,role,r,rows[j],style,start,spb,g.hits.filter(e=>e.p==='K'),remove,add,pass,roles[i-1]?.lead);
      if(!jazz)exchange(g,role,r,rows[j],groups[j].bass[0],start,spb,style==='funk',pass,remove,add,groups[i-1]?.keys||[]);
      const busy=[...g.keys.map(p=>p.on),...g.plucks].filter(e=>!remove.has(e)).map(e=>e.t);
      const ghost=kit(g.hits,role,style,spb,start,pass,remove,busy);
      if(ghost)add.push(ghost);
    }
    let n=0;
    for(const e of events)if(!remove.has(e))events[n++]=e;
    events.length=n;
    events.push(...add);
    report.parts=roles.map(x=>x.lead);
  }

  // Play the melody against the harmony that survived role selection.
  // Earlier piano velocities also ducked for guitar strokes since removed.
  function warmHands(events,t0,{song,spb},rows){
    const jazz=song.style==='jazz',soul=song.style==='neosoul';
    const hands=events.filter(e=>e.inst==='keys').sort((a,b)=>a.t-b.t);
    const offs=new Map(),chords=[];
    for(const note of hands){
      if(note.k==='off')offs.set(note.n+'/'+note.t0,note);
      if(note.k!=='on')continue;
      if(!chords.length||note.t-chords.at(-1)[0].t>Math.min(.082,spb*.19))chords.push([]);
      chords.at(-1).push(note);
    }
    const following=new Map();
    for(let i=chords.length-1;i>=0;i--){
      const chord=chords[i],t=chord[0].t;
      const beat=(t-t0)/spb;
      const row=rows.findLast(r=>r.position*4<=beat+.06);
      if(!row)continue;
      const start=t0+spb*row.position*4,end=start+spb*row.width*4;
      const reply=t-start>.35*spb;
      const peak=Math.max(...chord.map(e=>e.v));
      const lead=chord.find(e=>e.v===peak);
      // Shape the strength of the entire gesture first. Retain more
      // contrast in funk, while easing the recurring A7 accent in swing.
      const centre=jazz?.574:soul?.552:.565;
      const rise=(peak-(jazz?.45:.55))*(jazz?.32:soul?.51:.65);
      const solo=chord.length===1;
      const level=limit(centre+rise+(solo?.012:0)-(reply?.026:0),.434,jazz?.624:soul?.63:.669);
      for(const note of chord){
        const off=offs.get(note.n+'/'+note.t);
        const voice=note===lead,interval=peak-note.v;
        const floor=jazz?.395:soul?.373:.354;
        const support=voice?0:.053+interval*(jazz?.34:.47);
        note.v=limit(level-support,floor,.67);
        // Keep the shell under a long melody and release it first.
        // Respect the next harmony, tied fingers and repeated pitches.
        const next=following.get(note.n)??Infinity;
        if(off&&off.t<end&&next>off.t+.065){
          const reach=voice?(jazz?.39:soul?.32:.08):
            reply?0:jazz?.38:soul?.16:.045;
          const release=Math.min(off.t+spb*reach,next-.058,end-.055);
          off.t=Math.max(off.t,release);
        }
        following.set(note.n,note.t);
      }
    }
  }

  brain.jamResponse=function(choice,o){
    const original=stock(choice,o);
    const {song,voice,bars,beats,sub,pass,dir,loop}=o;
    const style=song.style,jazz=style==='jazz',band=song.band;
    const normal=choice?.mode==='responsive'&&choice.guide==null&&choice.variation!==0&&
      (choice.space??1)===1&&loop&&beats===4&&(song.meter||'4/4')==='4/4'&&bars.length>=4&&
      !dir&&!song.practice?.gaps&&band.keys.on&&band.keys.vol!==0&&band.bass.on&&band.drums.on&&
      !band.synth?.on&&bars.every(b=>!b.sec.beat&&!b.sec.parts&&!Object.values(b.sec.mute||{}).some(Boolean)&&b.sec.fill===false)&&
      band.keys.part==='comp';
    if(!normal||direction==='hold')return original;
    let jam=original;
    if(jazz){
      // Never send a 12-slot swing bar through the 16-slot trio or guide.
      if(sub!==3||voice!=='piano'||!['upright','finger'].includes(band.bass.voice)||
        bars.some(b=>b.segs.length!==1)||band.gtr.on&&(band.gtr.voice!=='clean'||band.gtr.double||
          band.gtr.part!=='strum'||window.IntervalBand.mods.theory.activeGuitarTuning().join()!=='40,45,50,55,59,64'))return original;
      jam={status:{mode:'responsive',pass,reason:null},request:{response:'responsive',
        memory:true,conversation:false,foreground:[]},guideLine:()=>null,finish(){}};
    }else if(!original?.trio||!['funk','neosoul'].includes(style)||band.gtr.on||
             (pass<2&&direction!=='warm'))return original;
    const {guideLine,finish}=jam;
    let rows;
    return {...jam,
      guideLine(rs){rows=rs;return guideLine(rs)},
      finish(events,t0){
        finish(events,t0);
        if(jazz||pass>=2)conduct(o,rows,events,t0,jam.status);
        if(direction==='warm'&&rows)warmHands(events,t0,o,rows);
      }
    };
  };
  return ()=>{brain.jamResponse=stock};
}
