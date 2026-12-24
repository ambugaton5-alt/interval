// Each part lasts a whole phrase. Local sixteenth positions stay stable
// if an answer changes, the transport seeks, or the same phrase repeats.
const last=b=>b.index===b.size-1;
const open=b=>b.section==='hook'||b.section==='return';
const end=b=>b.section==='outro'&&last(b);
const sparse=b=>b.section==='intro'&&b.index<2;
const seven=b=>b.group.length===3;
const accents=b=>[0,2*b.group[0],2*(b.group[0]+b.group[1])];

// The bass asks for these same attacks before choosing which to double.
export function kicks(b){
  const {index:i,style,section}=b;
  const lift=section==='lift',out=section==='outro';
  if(sparse(b)||end(b))return [0];
  if(seven(b)){
    const [a,d,e]=accents(b);
    return i%4===2?[a,d-3,d,e]:[a,d,e];
  }
  if(section==='intro'||out)return i%2?[0,6,10]:[0,10];
  if(section==='break')return i%2?[0,7,10]:[0,8];
  if(style==='pop'){
    if(open(b))return i%4===2?[0,4,8,10,12]:[0,4,8,12];
    if(lift)return last(b)?[0,4,8]:[0,4,8,12];
    return i%2?[0,6,10]:[0,6,8];
  }
  if(style==='soul'){
    if(lift&&last(b))return [0,6,10];
    if(open(b))return i%2?[0,6,10,13]:[0,3,7,10];
    return i%2?[0,6,10,13]:[0,7,10];
  }
  return i%4===2?[0,3,6,10,12]:[0,6,12];
}

// These offsets belong to particular strokes. Keep the floor under
// the ensemble even when the snare plays behind the beat.
function offset(b,s,lane){
  const soul=b.style==='soul';
  if(lane==='K')return s===0?0:soul?(s%2?11:3):s>=12?-1:1;
  if(lane==='S')return soul?(s%2?21:17):b.style==='pop'?6:3;
  if(lane==='P')return -2;
  if(lane==='H'||lane==='O'||lane==='R'||lane==='B'){
    if(soul)return s%2?22:s%4===2?9:3;
    return s%4===2?4:1;
  }
  return s>=10?-2:1;
}

function play(b,hit){
  const {index:i,section,style,energy}=b;
  const pair=i%4;
  const strong=open(b),lift=section==='lift',outro=section==='outro';
  const answer=pair===3,fill=answer&&last(b);
  const main=55+39*energy;
  const right=(s,v,lane='H')=>hit(s,lane,'RH',v);
  const left=(s,v,lane='S')=>hit(s,lane,'LH',v);
  const foot=(s,v)=>hit(s,'P','LF',v);
  const air=(s,v)=>{right(s,v,'O');foot(s+1,43)};
  const run=(values,lane='H')=>values.forEach((v,j)=>{if(v)right(2*j,v,lane)});
  const hat=main-20;
  for(const s of kicks(b)){
    const plain=sparse(b)||section==='intro';
    const dip=s===0?0:s%4===0?4:s%2?15:9;
    hit(s,'K','RF',main-dip-(plain?13:0));
  }
  if(end(b)){right(0,main-5,style==='soul'?'R':'C0');return}
  if(sparse(b)){
    foot(4,35);foot(12,41);
    if(i===1)right(8,36,'R');
    return;
  }
  if(section==='intro'){
    run([hat,0,hat-9,0,hat,hat-15,hat-7]);
    left(8,main-12);
    if(last(b))air(14,hat-6);
    return;
  }
  if(outro){
    run([hat,0,hat-12,0,hat-5,0,hat-9],'R');
    left(8,main-5);
    if(i===b.size-2){right(14,main-12,'F');left(14,main-21,'M')}
    return;
  }

  if(seven(b)){
    // 3 + 2 + 2. The verse gives the snare the fourth eighth. In
    // the break, floor toms hand that accent to the final group.
    const [a,d,e]=accents(b);
    if(section==='break'){
      right(a,main-7,i===0?'C1':'F');
      right(2,hat-16,'R');
      right(4,hat-20,'R');
      right(d,main-14,'M');
      right(e,main-7,'F');
      left(e,main);
      foot(d,49);
      if(answer){left(8,main-25,'T');right(12,main-10,'F')}
    }else{
      left(d,main);
      run([hat,hat-22,hat-18,hat-5,hat-23,hat,answer?0:hat-19]);
      if(answer)air(12,hat);
    }
    return;
  }

  if(section==='break'){
    // A clear half-time backbeat under a quieter solo.
    run([hat-6,0,hat-15,0,hat,hat-18,hat-8],'R');
    foot(4,44);foot(12,47);
    left(8,main-10);
    if(answer)right(14,main-15,'F');
    return;
  }

  left(4,main-3);left(12,main);
  if(style==='pop'){
    // A tight verse, then the offbeat eighths open up over four
    // downstrokes of the kick. Only the last answer gets a fill.
    const down=strong?hat-11:hat,up=strong?hat+5:hat-15;
    if(strong&&pair===0)right(0,i===0?main-3:main-13,i===0?'C0':'C1');
    else right(0,down);
    for(const s of [2,4,6,8,10,12,14]){
      if(fill&&s>=12||s===14&&answer)continue;
      right(s,s%4===2?up:down);
    }
    if(fill){
      right(12,main-17,'T');
      right(14,main-8,'F');
      if(lift||strong)left(15,main-21);
    }else if(answer)air(14,hat+3);
    return;
  }
  if(style==='soul'){
    // Relax into the backbeat. Carry a soft second tap on the last
    // sixteenth of two, then echo it on the snare in the second bar.
    const liftHat=strong&&pair===0;
    if(liftHat)right(0,i===0?hat+9:hat+1,i===0?'C1':'B');
    const ride=strong&&i>=4;
    run([liftHat?0:hat,hat-18,hat-8,hat-14,hat-3,hat-21,hat-6,answer?0:hat-15],ride?'R':'H');
    if(pair%2===0)right(7,hat-25,ride?'R':'H');
    else left(7,25);
    if(pair===2)left(10,29);
    if(ride)foot(4,47);
    if(fill){right(14,main-20,'T');left(15,main-30)}
    else if(answer)air(14,hat-4);
    return;
  }

  // The accented ride expands to 3 + 3 + 2 in four, while the snare
  // restores two and four. Let a single tom pair finish the phrase.
  right(0,main-9,strong&&pair===0?'C0':'B');
  for(const s of [2,4,6,8,10,12,14]){
    if(answer&&s>=12)continue;
    const bell=s===6||s===12;
    right(s,bell?hat+5:hat-17,bell?'B':'R');
  }
  foot(4,48);foot(12,52);
  if(answer){right(12,main-13,'M');right(14,main-8,'F')}
}

export function kit(bars,clock,rate){
  const notes=[.58,.45,.51,.47].map((v,i)=>({
    bar:0,slot:4*i,lane:'H',limb:'RH',frame:clock(i),v
  }));
  for(const b of bars){
    play(b,(slot,lane,limb,level)=>{
      const frame=clock(b.beat+slot/4)+Math.round(offset(b,slot,lane)*rate/1000);
      notes.push({bar:b.bar,slot,lane,limb,frame,v:level/100});
    });
  }
  return notes.sort((a,b)=>a.frame-b.frame);
}
