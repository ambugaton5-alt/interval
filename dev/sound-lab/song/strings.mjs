// Grips read low to high. The recorded banks use zero-based strings from low E.
// All these shapes are checked with dev/corpus/cli.mjs voicing standard.
const tuning=[40,45,50,55,59,64];
const grips={
  Em7:['xx2433','xx5757'], A7:['xx2223','xx5655'],
  Gmaj7:['xx5432','xx5777'], 'F#m7':['xx4655','xx4655'],
  Bm7:['xx0202','xx7777'], Dmaj7:['xx0222','xx7779'],
  Cmaj7:['xx5557'], Am7:['xx5555']
};

// [sixteenth, low-to-high string indexes in pick order, touch, gate in beats].
// Sweep times stay in milliseconds. One left-hand lift can stop several
// strings together, a new contact on one string cannot silence its neighbours.
export function electric(score,pass=0,shift=0){
  const events=[];
  const positions=[];
  const {bars}=score;
  const held=new Map();
  let previous=null;
  for(let i=0;i<bars.length;i++){
    const bar=i+1, chord=bars[i].name.split('/')[0];
    const high=(bar>=21 && bar<=28)||(bar>=37 && bar<=40);
    const shape=bar===48 && chord==='Em7'?'020000':
      (bar===3||bar===31) && chord==='Em7'?'xx0000':
      bar===4 && chord==='A7'?'x02020':grips[chord]?.[+high];
    if(!shape) throw Error('No clean voicing for '+chord);
    const position=Array.from(shape,f=>f==='x'?null:Number(f)+shift);
    const used=position.filter(n=>n!==null);
    if(!Number.isInteger(shift)||Math.min(...used)<0||Math.max(...used)>22||
       Math.max(...used)-Math.min(...used)>4)throw Error('Unplayable guitar position');
    positions.push(position);
    const laid=(bar>=13&&bar<=20)||(bar>=29&&bar<=32);
    function stroke(slot,order,touch,gate,art='ring'){
      const up=order[0]>order.at(-1);
      // The second half of a question leans back. On the reply the pick
      // travels faster and the first string carries a little more weight.
      const arc=[-.32,.34,.82,-.73][(i+pass*2)%4];
      const sweep=order.length===1?0:(gate>1?8.8:up?3.8:5.3)*(1+arc*.21);
      const beat=i*4+slot/4+(slot===0?0:laid?.021:up?.012:.004);
      const dir=order.length>1?(up?'up':'down'):(slot%2?'up':'down');
      for(let k=0;k<order.length;k++){
        const str=Number(order[k]),fr=position[str];
        if(fr===null) throw Error('Unfretted contact in bar '+bar);
        const n=tuning[str]+fr;
        const offsetMs=sweep*k;
        const v=(touch/100)*(str===5?1:1-.055*k)*(str===0?.73:1)*(1-arc*(k?.022:.054));
        const last=held.get(str);
        // Keep a physically shared note through the two-bar break. Preceding
        // attacks on other strings are lifted before the hand changes shape.
        if(last && last.beat+last.duration>beat && last.n!==n)
          last.duration=Math.max(.05,beat-last.beat-.045);
        const note={beat,offsetMs,inst:'guitar',str,fr,n,art,dir,depth:order.length,
          v,duration:gate*(gate<.5?1+arc*.19:1),laid,id:'g'+bar+'.'+slot+'.'+str};
        if(art==='run'){
          note.approach=previous ? Math.sign(n-previous.n) : 0;
          note.same=previous?.str===str;
        }
        held.set(str,note);
        events.push(note);
        previous=note;
      }
    }
    const s=stroke;
    if(bar<=2)continue;
    if(bar===3){s(10,'23',53,.95);s(13,'4',60,.57);s(15,'5',55,.21);continue;}
    if(bar===4){s(0,'12345',59,1.45);s(10,'543',65,.27);continue;}
    if(bar<=12 || (bar>=33 && bar<=36)){
      // The question hangs in the space left by the octave bass figure.
      const returning=bar>=33;
      if(bar%2){
        if(returning)s(0,'2345',72,.32);
        if(bar===7||bar===35||pass)s(5,'432',52,.17);
        s(10,'23',59,.19,'palm');
        s(12,'2345',returning?76:69,.38);
        if((bar===5||bar===9)!==!!pass)s(15,'54',56,.18);
      }else{
        s(2,'543',66,.25);
        s(6,'234',71,.34);
        if(bar!==12 && bar!==36){
          if((bar===8)!==!!pass)s(9,'43',55,.19);
          s(11,'5432',62,.43);
        }else s(8,'2345',73,.32);
      }
    }else if(bar<=20 || (bar>=37 && bar<=40)){
      // Let the side stick breathe. Answer the held top voice with a single
      // line from actual scale attacks, then lift in time for the fill.
      const answer=(bar+pass)%2;
      s(0,'23',60,1.72);
      s(2,'4',65,1.23);
      s(3,'5',72,answer?1.08:1.52);
      if(bar!==20 && bar!==40){
        if(answer){
          s(9,'5',60,.32,'run');
          s(11,'4',67,.33,position[4]===0?'ring':'run');
          s(13,'3',61,.36,'run');
        }
        else{s(10,'543',63,.77);s(14,'2',52,.24,'palm');}
      }else s(8,'2345',68,.51);
    }else if(bar<=28){
      s(0,'2345',73,bar%2?.86:.38);
      if(!(bar%2))s(3,'543',62,.24);
      s(6,'5432',69,.32);
      if(bar===28)s(8,'2345',74,.32);
      else{
        s(9,'23',54,.22,'palm');
        s(11,'543',74,.47);
        if((bar+pass)%3===0)s(14,'43',59,.21);
      }
    }else if(bar===29){
      s(0,'2',64,2.54);s(2,'3',59,2.53);s(4,'4',62,1.99);
      s(6,'5',71,2.02);s(12,'234',65,1.83); // G C E stay down into Am7
    }else if(bar===30){
      s(0,'5',67,1.65);s(6,'4',55,.87);s(9,'3',62,.67);s(12,'2',55,.44);
    }else if(bar===31){
      s(0,'2345',65,1.68);s(10,'54',59,.73);
    }else if(bar===32){
      s(0,'2345',67,.62);s(6,'432',61,.27);
    }else if(bar===47){
      s(0,'2345',76,.34);
    }else if(bar===48){
      s(0,'012345',69,2.49);
    }else if(bar===44){
      s(0,'2345',67,.65);s(7,'543',59,.24);
    }else if(bar===45){
      s(0,'2345',70,1.31);s(10,'543',58,.4);
    }else{
      s(2,'543',66,.34);s(6,'234',62,.23);
      if((bar+pass)%2)s(9,'32',51,.19,'palm');
      s(12,'2345',68,.42);
    }
  }
  return {positions,events};
}
