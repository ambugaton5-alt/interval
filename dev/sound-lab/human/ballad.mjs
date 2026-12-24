// Orchard Road, D major. The pickup climbs a fourth and two steps.
// In the middle eight, the piano completes the climb the guitar leaves open.
export function ballad(){
  const bpm=72, bars=20, events=[], pedals=[];
  const ms=x=>x*bpm/60000;
  // Bar numbers start at one. A line reads beat, pitch, length, touch,
  // displacement in milliseconds, then an optional left-hand connection.
  function line(part,bar,notes){
    for(const [beat,midi,d,touch,delay=0,art] of notes){
      const b=(bar-1)*4+beat+ms(delay);
      events.push({part,b,midi,d,vel:touch/100,...(art?{art}:{})});
    }
  }
  const lead=(bar,notes)=>line('guitar',bar,notes);
  const treble=(bar,notes)=>line('piano',bar,notes);

  // A. The first high A is short. Hold the E past the change underneath.
  const opening=[
    [.5,57,.39,52,12],[1,62,.43,67,4],[1.5,64,.41,55,13],[2,66,.65,71,-4],
    [2.75,69,.52,65,6],[3.5,64,.93,57,12]
  ];
  lead(1,opening);
  lead(2,[[.5,66,.41,55,7],[1,64,.67,63,8],[1.75,61,.91,57,12],[3,59,.72,48,24]]);
  lead(3,[[.5,57,.42,48,11],[1,59,.39,60,1],[1.5,62,.42,57,13],
    [2,66,.89,69,4],[3,64,.43,58,14],[3.5,62,1.08,53,23]]);
  treble(4,[[.75,69,.43,49,12],[1.25,71,.59,56,14],[2,69,.39,58,9],
    [2.5,64,.46,48,21],[3,61,.71,46,26]]);
  lead(5,[[.5,62,.4,53,12],[1,66,.43,66,2],[1.5,69,.45,67,10],
    [2,71,.67,78,5,'join'],[2.75,69,.58,70,14],[3.5,66,1.03,62,9]]);
  treble(6,[[.75,71,.42,59,14],[1.25,74,.59,64,9],[2,73,.44,57,17],
    [2.5,71,.42,53,10],[3,69,.73,48,19]]);
  lead(7,[[0,67,.8,68,8],[1,66,.43,56,3],[1.5,64,.86,60,18],
    [2.5,59,.4,49,15],[3,62,1.44,64,7]]);
  lead(8,[[.5,61,.39,51,18],[1,59,.45,49,4],[1.5,57,.89,51,16,'join']]);
  treble(8,[[2.5,64,.41,45,23],[3,67,.45,54,16],[3.5,69,.38,62,6]]);

  // B. Bass climbs out of the low register. The high E is reached once.
  lead(9,[[0,71,1.24,78,-3],[1.5,69,.41,65,11],[2,66,.62,70,1],[2.75,62,.64,58,13]]);
  treble(9,[[3.5,61,.4,49,12]]);
  treble(10,[[0,64,.86,56,12],[1,66,.47,62,7],[1.5,69,1.16,65,9],[2.75,64,.58,51,25]]);
  lead(10,[[3.5,64,.4,59,16]]);
  lead(11,[[0,69,.66,73,4],[.75,71,.43,68,10],[1.25,74,1.18,82,8],
    [2.5,73,.45,67,17],[3,71,.71,62,10,'join']]);
  lead(12,[[0,69,.8,67,8],[1,66,.86,61,15]]);
  treble(12,[[2,62,.4,48,10],[2.5,66,.46,55,16],[3,69,.43,64,8],[3.5,74,.94,70,9]]);
  lead(13,[[.5,71,.4,67,9],[1,74,.44,76,3],[1.5,76,1.35,85,11,'join'],
    [3,74,.43,68,19],[3.5,71,.74,64,12]]);
  lead(14,[[.5,69,.41,61,18],[1,66,.71,65,8],[1.75,62,1,57,15]]);
  treble(14,[[3,69,.43,55,13],[3.5,67,.43,52,22]]);
  // The borrowed G minor has B flat in both the bass and the melody.
  lead(15,[[0,70,1.31,64,19],[1.5,69,.41,56,23],[2,67,1.25,61,15]]);
  lead(16,[[0,64,.9,57,15],[1,62,.44,49,20],[1.5,61,.74,47,25,'join']]);
  treble(16,[[2.5,59,.41,43,21],[3,57,.64,42,30]]);

  // A'. Give the old pickup back to the guitar, half a beat after the piano.
  lead(17,opening.map(([b,n,d,v,t])=>[b,n,d,v-4,t+4]));
  lead(18,[[.5,66,.43,53,11],[1,64,.67,58,13],[1.75,61,.87,54,17],[3,59,.71,48,28]]);
  lead(19,[[0,62,.88,58,13],[1,66,.74,61,10],[2,67,.44,57,19],[2.5,64,1.07,52,24]]);
  lead(20,[[0,62,2.48,56,19]]);
  treble(20,[[1,69,.49,44,18],[1.5,71,.48,42,28],[2,76,1.35,38,39]]);

  // The left hand releases early. The pedal catches it, then clears
  // before the next bass. Rolls narrow as the band gathers momentum.
  function keys(bar,beat,names,length,touch,spread=17){
    const start=4*(bar-1)+beat;
    pedals.push({b:start+.08,d:length-.09});
    for(const [i,midi] of names.entries()){
      const b=start+ms(6+spread*i);
      const d=length*(i===0?.47:i===names.length-1?.93:.75)-(b-start);
      events.push({part:'piano',midi,b,d,vel:(touch+[0,-7,-4,1,-2][i])/100});
    }
  }
  keys(1,0,[50,57,64,66],2.76,51,30);
  keys(2,0,[52,57,59,61],2.85,45);
  keys(3,0,[47,54,57,62],3.65,47,23);
  keys(4,0,[43,50,59,66],1.85,46);
  keys(4,2,[45,52,55,59],1.69,42);
  keys(5,0,[50,57,62,64],3.54,50,19);
  keys(6,0,[50,55,59,64],3.61,49,22);
  keys(7,0,[47,55,62,66],3.58,53);
  keys(8,0,[45,52,55,62],1.38,45);
  keys(8,1.5,[52,55,61],1.02,43,11);
  keys(9,0,[47,54,57,62],3.18,58,12);
  keys(10,0,[49,54,57],3.08,52);
  keys(11,0,[50,55,59,66],3.54,61,13);
  keys(12,0,[50,57,64],1.92,53);
  keys(13,0,[47,55,62,66],3.6,65,11);
  keys(14,0,[47,54,57,62],2.8,55);
  keys(15,0,[50,55,58,64],3.65,52,29);
  keys(16,0,[45,52,55],1.35,45);
  keys(16,1.5,[52,55,61],.84,41);
  keys(17,0,[50,57,64,66],3.12,48,31);
  keys(18,0,[52,57,59,61],2.61,43,23);
  keys(19,0,[50,55,59,66],1.89,45,23);
  keys(19,2,[50,55,58,64],1.82,41,19);
  keys(20,0,[50,57,64,66],3.68,45,39);

  // Finger bass answers the piano's long notes with short approaches.
  const bass=[
    [[0,38,2.74,54],[3.5,33,.37,42]],
    [[0,37,2.32,54],[2.5,40,.78,48],[3.5,37,.41,43]],
    [[0,35,2.36,59],[2.5,42,.81,51],[3.5,33,.41,48]],
    [[0,31,1.61,57],[2,33,1.3,57],[3.5,37,.38,47]],
    [[0,30,1.95,61],[2.5,38,1.26,53]],
    [[0,31,2.14,62],[2.5,38,.87,57],[3.5,42,.39,45]],
    [[0,40,2.38,62],[2.5,35,.38,53],[3,31,.89,56]],
    [[0,33,2.18,60],[2.5,40,.4,53],[3,43,.4,55],[3.5,37,.39,49]],
    [[0,35,1.42,72],[1.5,42,.79,57],[2.75,47,.56,62],[3.5,44,.4,52]],
    [[0,42,1.39,66],[1.5,37,.99,54],[3,33,.83,53]],
    [[0,31,1.28,73],[1.5,38,.8,61],[2.5,43,1.26,65]],
    [[0,42,1.38,68],[1.5,38,1.29,60],[3,37,.39,50],[3.5,35,.39,56]],
    [[0,40,1.39,75],[1.5,47,.86,63],[2.5,43,.89,60],[3.5,40,.36,55]],
    [[0,38,1.91,65],[2.5,35,1.24,53]],
    [[0,34,2.85,58],[3.5,38,.34,44]],
    [[0,33,2.17,52]],
    [[0,38,2.73,52],[3.5,33,.39,45]],
    [[0,37,2.39,52],[2.5,33,1.22,44]],
    [[0,31,1.71,51],[2,34,1.27,47],[3.5,33,.37,42]],
    [[0,38,3.35,50]]
  ];
  bass.forEach((bar,i)=>line('bass',i+1,bar.map(([b,n,d,v],j)=>[b,n,d,v,j?14:7])));

  // Foot hat first. Let the stick enter in bar five, fall into half-time,
  // then give the last phrase almost entirely to strings and hammers.
  function hit(bar,beat,lane,vel,lag=0){
    events.push({part:'drums',lane,b:4*(bar-1)+beat+ms(lag),d:.16,vel:vel/100});
  }
  for(let bar=3;bar<=18;bar++){
    if(bar===16)continue;
    const bridge=bar>=9&&bar<=14;
    hit(bar,0,'K',bridge?64:46);
    if(bridge||bar===5||bar===7)hit(bar,bar%2?1.5:2.5,'K',bridge?48:37,7);
    if(bar<5||bar>=15){
      hit(bar,1,'P',39,19);
      if(bar!==15)hit(bar,3,'P',32,23);
      continue;
    }
    const time=bridge?[57,26,38,31,48,28,39,24]:[39,0,32,26,38,0,31,23];
    time.forEach((v,j)=>{
      if(!v||((bar===8||bar===14)&&j>=5))return;
      const crash=(bar===9||bar===13)&&j===0;
      hit(bar,j/2,crash?'C0':bridge?'R':'H',v+(bar%2?0:-3),j%2?16:3);
    });
    hit(bar,2,'S',bridge?57:39,25);
    if(bar===8||bar===14){
      hit(bar,2.75,'T',36,15);
      hit(bar,3,'M',44,8);
      hit(bar,3.5,'F',bar===8?56:39,17);
    }
  }
  return {id:'ballad',title:'Orchard Road',bpm,bars,meter:4,
    events:events.sort((a,b)=>a.b-b.b),pedals};
}
