// The grip is a left hand, not a list of notes to sound at every attack.
// These are verified low-to-high standard-tuning shapes. The slash bass is
// played by the bassist. The top four notes of Bm7 and D6 can be identical.
const tuning=[40,45,50,55,59,64];
const changes=[16,30,40,45];
const shapes={
  Bm7:['xx7777','xx4435'],G6:['xx5757','xx5453'],Gm6:['xx5756'],
  Dmaj7:['xx7779','xx0222'],A7:['xx5655','xx2223'],Em7:['xx5757','xx2433'],
  'F#m7':['xx4655'],'D/F#':['xx7775'],D6:['x57777']
};
export function fingers(bars,shift=0){
  return bars.map(({name},i)=>{
    const low=[5,6,7,8,13,19,20,33,34,35,36,37].includes(i+1);
    const shape=shapes[name]?.[+low];
    if(!shape)throw Error('Unknown shape '+name);
    const frets=Array.from(shape,x=>x==='x'?null:Number(x)+shift);
    const played=frets.filter(x=>x!==null);
    if(!Number.isInteger(shift)||Math.min(...played)<0||Math.max(...played)>22||
       Math.max(...played)-Math.min(...played)>4)throw Error('Unplayable grip '+name);
    return {shape,frets};
  });
}

export function chart(bars){
  const grip=fingers(bars);
  return bars.map((b,i)=>{
    const edit=changes.indexOf(i+1);
    return {...b,shape:grip[i].shape,...(edit<0?{}:{edit,alternate:'G6',alternateShape:shapes.G6[0]})};
  });
}

// Pick order uses string numbers 0–5 from low E. A slot is a sixteenth,
// length is in beats, and a sweep has a physical duration at every tempo.
export function electric(score,pass=0,shift=0){
  const positions=fingers(score.bars,shift),events=[];
  const last=new Map();
  for(let i=0;i<positions.length;i++){
    const bar=i+1,hand=positions[i].frets;
    const laid=bar<=2 || bar>=13&&bar<=20 || bar>=29&&bar<=32;
    const rising=bar>=21&&bar<=28 || bar>=41&&bar<=47;
    const arc=[-.5,.08,.72,-.27][(i+2*pass)%4];
    function play(slot,strings,strength,length,art='ring',link){
      const up=strings.length===1?slot%2===1:strings[0]>strings.at(-1);
      const relax=laid?.017:rising?-.003:.007;
      const beat=i*4+slot/4+(slot===0?0:relax+(slot%2?.012:0)+arc*.004);
      // A soft rake is wider. The hand catches the middle strings more
      // lightly on the way up. The left hand does not lift all at once.
      const span=(length>.65?9.5:up?3.6:5.1)*(1.62-strength/100)*(1-arc*.13);
      let offsetMs=0;
      for(let k=0;k<strings.length;k++){
        const str=Number(strings[k]),fr=hand[str],n=tuning[str]+fr;
        if(fr==null)throw Error('Silent string '+str+' in '+bar);
        if(k)offsetMs+=span*(k===1?.94:k===2?1.1:1);
        const v=strength/100*(1+arc*.044)*(str===5?1.015:1-k*(up?.078:.047));
        const prior=last.get(str);
        const tie=link==='tie',carry=link==='carry';
        if(tie && (!prior?.carry||prior.n!==n))throw Error('Broken tie in bar '+bar);
        const duration=carry?(i+1)*4-beat:
          length*(length<.5?1+arc*.09:1)+(str-3.6)*(up?-.008:.012);
        const e={id:'g'+bar+'.'+slot+'.'+str,beat,offsetMs,inst:'guitar',str,fr,n,art,
          dir:up?'up':'down',depth:strings.length,laid,v,duration,carry,tie};
        if(tie)prior.extend=duration;
        // Leave room to move a finger before contacting a new fret. In
        // particular, the old B must be gone when B-flat starts sounding.
        if(prior&&!tie){
          const travel=Math.abs(prior.fr-fr);
          const margin=travel?.092+Math.min(.055,travel*.014):.024;
          prior.duration=Math.min(prior.duration,beat-prior.beat-margin);
          if(prior.duration<=.04)throw Error('Impossible reach '+prior.id);
          if(travel && beat-prior.beat-prior.duration<.44)prior.move=travel;
        }
        last.set(str,e);events.push(e);
      }
    }
    const p=play;
    if(changes.includes(bar+1)){
      // Leave three fingers down. Only the little finger and bass player
      // answer on the next downbeat. The top string lifts ahead of it.
      if(bar===29){
        p(0,'2',58,1.31);p(2,'3',63,.87);p(4,'4',62,.59);p(5,'5',69,1.09,'vib');
      }else{
        p(0,'2345',bar===15?65:76,.66);
        if(bar!==15)p(5,'543',58,.19);
      }
      p(10,'234',bar===29?61:68,1.5,'ring','carry');
      p(12,'5',bar===29?62:67,.76);
    }else if(changes.includes(bar)){
      p(0,'234',54,bar===30?1.65:1.27,'ring','tie');
      p(0,'5',bar===30?67:72,bar===30?1.57:1.12);
      if(bar===30){p(7,'4',57,.38);p(9,'3',59,.4);p(11,'2',62,.94,'vib');}
      else if(bar===16){p(6,'43',48,.23);p(10,'543',62,.75);}
      else if(bar===40){p(7,'43',54,.19);p(10,'2345',73,.34);}
      else {p(6,'543',61,.29);p(11,'234',70,.41);p(14,'54',58,.27);}
    }else if(bar===1 || bar===9 || bar===25 || bar===41){
      // A two-note pickup becomes the hook. Let its high note break free
      // from the lower voices, then answer on the inside strings.
      const lift=bar>20?6:0;
      p(0,'23',61+lift,bar===1?1.54:1.08);p(2,'4',66+lift,bar===1?1.27:.82);
      p(3,'5',72+lift,bar===1?1.34:1.03,'vib');p(8,'43',57,.18);
      p(10,'2',52,.16,'palm');p(12,'345',71+lift,bar===1?.69:.38);
      if(pass || bar===1)p(15,'54',51,.145);
    }else if(bar===2 || bar===10){
      p(0,'234',63,1.29);p(3,'5',69,.67);
      p(6,'543',62,.33);p(9,'32',49,.16,'palm');
      p(11,'4',66,.84,'vib');p(14,'3',55,.31);
    }else if(bar===3 || bar===11){
      p(0,'2345',69,1.32);p(6,'543',59,.26);
      p(9,'43',51,.17);p(11,'234',69,.32);
      if(pass || bar===11)p(14,'54',61,.24);
    }else if(bar===4 || bar===12 || bar===20 || bar===32){
      p(0,'23',62,.39);p(3,'54',65,.25);p(6,'2345',73,.34);
      if(bar===32 || bar===12)p(8,'543',62,.26);
      else {p(9,'3',53,.16,'palm');p(11,'54',64,.32);}
    }else if(bar<=8 || bar>=33&&bar<=36){
      const returning=bar>=33;
      if(bar%2){
        if(returning)p(0,'234',68,.31);
        if((bar===7 || bar===35)!==!!pass)p(3,'54',54,.21);
        p(6,'23',57,.18,'palm');p(9,'43',56,.17);
        p(12,'2345',returning?79:73,.33);
        if(bar===5 || pass)p(15,'54',52,.16);
      }else{
        p(2,'543',66,.28);p(5,'43',49,.19);p(7,'234',68,.37);
        if(bar===8 || bar===36)p(10,'543',64,.63);
        else {p(11,'5432',70,.35);if(returning || pass)p(14,'32',49,.17,'palm');}
      }
    }else if(bar<=19 || bar===37 || bar===38 || bar===31 || bar===46){
      p(0,'23',59,2.01);p(2,'4',63,1.65);p(4,'5',68,1.27,'vib');
      if((i+pass)%2 || bar===31){
        p(10,'5',63,.29);p(12,'4',60,.23);p(13,'3',55,.41);
      }else {p(10,'543',63,.76);p(14,'2',46,.17,'palm');}
    }else if(bar===48){
      p(0,'12345',71,2.83);
    }else{
      const stop=bar===28||bar===47;
      if(bar%2 || stop)p(0,'2345',78,stop?.32:.75);
      else p(2,'543',67,.21);
      if(!stop && (bar+pass)%3)p(4,'23',52,.17,'palm');
      p(6,'5432',72,.27);
      if(stop){p(8,'2345',81,.29);continue;}
      if((i+pass)%2)p(9,'43',56,.18);
      p(11,'345',bar===24?71:77,bar%2?.39:.64);
      if(bar%2 && (bar+pass)%3!==1)p(14,'543',62,.25);
    }
  }
  return {events,positions};
}
