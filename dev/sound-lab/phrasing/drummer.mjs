// Written ensemble hits and a shape for each bar. A backbeat can
// move between the snare and the left foot when the band thins out.
const shapes=[
  [[],[],[]],
  [[0,8],[0,4,6,8,10,12,14],[12]],
  [[0,7,10],[0,2,4,6,8,10,12,14],[4,12]],
  [[0,6,11],[0,2,4,6,8,12,14],[4,12]],
  [[0,3,8,14],[0,2,4,6,8,10,12,14],[4,12]],
  [[0,6,8],[0,2,4,6,8,10,12],[4,12]],
  [[0,10],[0,4,6,8,12,14],[4,12]],
  [[0,7,12],[0,2,4,6,8,10,12],[4,12]],
  [[0,6,11],[0,2,4,6,8,12,14],[4,12]],
  [[0,7,10],[0,4,6,8,10,12,14],[4,12]],
  [[0,6,10,14],[0,2,4,6,8,10,12,14],[4,12]],
  [[0,8,11],[0,2,4,6,8,10],[4]],
  [[0,6,10],[0,2,4,6,8,10,12,14],[4,12]],
  [[0,9,13],[0,2,4,6,8,10,12,14],[4,12]],
  [[0,6,12],[0,2,4,6,8,10,12],[4,12]],
  [[0,6],[0,6],[6]],
  [[0,7,11],[0,2,4,6,8,10,12,14],[4,12]],
  [[0,5,8,13],[0,2,4,6,8,10,12,14],[4,12]],
  [[0,8,11],[0,2,4,6,8,10,12,14],[4,12]],
  [[0,6,10,14],[0,2,4,6,8,10,12],[4,12]],
  [[0,8,13],[0,2,4,6,8,12,14],[4,12]],
  [[0,7,10],[0,4,6,8,10,12],[4,12]],
  [[0,11],[0,4,6,8,12],[4]],
  [[0],[0],[]]
];
const energy=[.5,.57,.76,.8,.88,.83,.63,.65,.74,.79,.83,.91,.84,.93,1,.85,.98,.91,.88,.86,.8,.69,.56,.5];
const weight=[.85,.42,.73,.49,.78,.33,.67,.48];
export function drummer(id,heard,decisions){
  const laid=id==='low',out=[];
  for(let i=0;i<shapes.length;i++){
    const bar=i+1,base=i*4,v=energy[i];
    const [foot,hand,snare]=shapes[i];
    const beat=heard.filter(e=>e.b>=base-4&&e.b<base-.09);
    const line=beat.filter(e=>e.part==='bass'&&e.art!=='ghost');
    const keys=beat.filter(e=>e.part==='piano'&&e.midi>=63);
    const solo=keys.length>=4;
    const push=beat.filter(e=>e.part==='guitar'&&e.vel>.58);
    const ride=bar>=17&&bar<=21||laid&&bar>=7&&bar<=11;
    const kicks=new Set(foot);
    // Let the bass offer the short pickup across beat two. Lou and
    // Nia borrow it once, leaving a bar free before the next answer.
    if(bar===14&&line.length>=3&&line[2].vel>line[1].vel){
      const pickup=Math.round((line[1].b-base+4)*4);
      if([2,3].includes(pickup)){
        kicks.add(pickup);kicks.add(6);kicks.delete(9);
        decisions.push({part:'drums',b:base+pickup/4,choice:'answer the displaced bass note',from:line[1].b});
      }
    }
    if(bar>=7&&bar<=11&&solo&&kicks.size>2){
      kicks.delete(laid?foot.at(-1):foot[1]);
      decisions.push({part:'drums',b:base,choice:'leave out the extra kick',from:keys.at(-1).b});
    }
    if(!laid&&[3,8,13,18,22].includes(bar))kicks.add(14);
    if(!laid&&[4,11,19].includes(bar))kicks.add(3);
    const hit=(t,lane,vel,ms=0)=>out.push({b:base+t/4,d:.12,part:'drums',lane,vel,ms});
    if(bar===1){
      hit(12,'P',.34);hit(14,'H',.24,5);continue;
    }
    for(const t of kicks){
      const intensity=t===0?.45+.4*v:.29+.43*v-(t%2?.075:0);
      hit(t,'K',intensity+(bar===16?.07:0),t===0?0:[2,-3,4,0][(t+bar)%4]);
    }
    for(const t of hand){
      if(solo&&laid&&[2,10].includes(t))continue;
      const splash=bar===17&&!t||bar===16&&t===6;
      const open=(bar===6&&t===10||bar===15&&t===12||!laid&&bar===5&&t===14);
      const bell=ride&&!t&&[10,19].includes(bar);
      const lane=splash?'C1':open?'O':bell?'B':bar===24?'R':ride?'R':'H';
      const index=(t/2+(i%2?0:4))%8;
      const level=splash?.45:open?.52:(weight[index]+(t===0?.095:0))*v;
      hit(t,lane,level,3+(t%4===2?5:0)+[1,-2,0,3][(i+t/2)%4]);
    }
    if(ride||bar===2||bar===23){
      for(const t of [4,12])hit(t,'P',.32+.17*v,2);
    }
    if(!laid)for(const t of [3,11]){
      if([3,5,9,13,14].includes(bar))hit(t,'H',.27*v,-1);
    }
    for(const t of snare){
      const strong=push.length&&t===4;
      const weight=.19+.56*v+(t===4?-.058:.013)+(strong?.045:0);
      const lag=(laid?24:13)+(solo?5:0)-(strong?6:0)+(t===4?-2:1)+(i%3-1)*2;
      hit(t,'S',weight*(laid?.91:1),lag);
    }
    if([4,6,10,14,18,21].includes(bar)&&!solo)hit(7,'S',.19+v*.07,6);
    if([3,5,8,11,13,17,19].includes(bar)&&!solo)hit(9,'S',.135+.08*v,3);
    if(!laid&&[4,8,14,17,19].includes(bar))hit(15,'S',.17+v*.074,4);
    if(bar===12){
      hit(11,'S',.32,-4);hit(12,'T',.52);hit(14,'F',.55,5);hit(15,'S',.28,4);
    }
    if(bar===15){hit(14,'T',.38,1);hit(15,'F',.48,5);}
    if(bar===20){hit(13,'T',.32);hit(15,'F',.42,2);}
  }
  return out.sort((a,b)=>a.b-b.b);
}
