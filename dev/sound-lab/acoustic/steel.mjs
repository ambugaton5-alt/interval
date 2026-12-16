// Standard tuning. String 0 is low E. The movements specify contacts,
// not MIDI chords. The hand keeps a string until it has to move again.
const tuning=[40,45,50,55,59,64];

// Low-to-high sweeps grow from C to Am. On F the last upstroke vanishes.
// One dynamic per stroke. Each tuple is a sixteenth slot, strings in pick
// order, touch, sweep in milliseconds, and optionally a particular layer.
const opening=[
  [[0,'1234',48,22],[4,'2345',51,20],[6,'543',42,13],[10,'432',39,15],[12,'12345',54,27],[14,'54',38,9]],
  [[0,'012',54,18],[4,'12345',56,21],[6,'5432',45,18],[10,'543',44,15],[12,'012345',56,25],[14,'432',42,13]],
  [[0,'12345',58,24],[4,'12345',62,19,2],[6,'5432',49,16],[10,'5432',46,17],[12,'12345',61,20],[14,'5432',48,16]],
  [[0,'2345',54,25],[4,'234',49,20],[6,'543',40,14],[10,'54',36,11],[12,'234',43,26]]
];

export function steel(bars,pass=0){
  if(bars.length!==36||!Number.isSafeInteger(pass)||pass<0)throw Error('Unknown steel form');
  const reply=pass%2, notes=[],byBar=Array.from({length:36},()=>new Map());
  for(let i=0;i<36;i++){
    const bar=i+1,shape=bars[i].shape;
    if(!/^[x0-9]{6}$/.test(shape))throw Error('Unknown grip at '+bar);
    const arc=[-.42,.19,.74,-.59][(i+reply*2)%4];
    const breathe=bar<=4||bar>=29;
    function play(slot,order,touch,span=0,layer=touch>=47?1:0,fret){
      const up=order.length===1?slot%4!==0:order[0]>order.at(-1);
      const place=slot===0?0:slot===8&&[9,10,29,30].includes(bar)?0:
        (slot%4===0?.003:slot%4===2?.018:.026)+(breathe?.008:0)+arc*.006;
      const beat=i*4+slot/4+place;
      const id='s'+bar+'.'+slot;
      for(let k=0;k<order.length;k++){
        const str=Number(order[k]),fr=fret??Number(shape[str]);
        if(!Number.isInteger(fr))throw Error('Mute under the pick at '+id);
        const fraction=span?k/(order.length-1):0;
        const offsetMs=span*(fraction+.045*Math.sin(Math.PI*fraction))*(1-.12*arc);
        const v=touch/100*(1+.051*arc)*(1-.12*fraction)*(k===0?1:.97);
        const e={id:id+'.'+str,beat,str,fr,n:tuning[str]+fr,offsetMs,v,layer,dir:up?'up':'down'};
        if(span)e.stroke=id;
        const strings=byBar[i];
        if(!strings.has(str))strings.set(str,[]);
        strings.get(str).push(e);
        notes.push(e);
      }
    }
    const p=play;
    if(bar<=4){
      // The ear keeps finding the G string between the changing top notes.
      // Different contacts at the same fret, even in this quiet register.
      const bass=['1','0','1','2'][i];
      p(0,bass,46,0,1);
      p(2,'3',reply?34:36,0,1); p(4,'4',39); p(6,'3',30);
      p(8,'5',43); p(10,'3',reply?37:34,0,1); p(12,'4',37); p(14,'3',31);
    }else if(bar<=8){
      for(const [slot,order,touch,span,layer] of opening[bar-5]){
        const thinner=reply&&slot===6&&order.length>2;
        p(slot,thinner?order.slice(0,-1):order,touch,span,layer);
      }
    }else if(bar===9||bar===29){
      p(0,'2345',bar===9?40:42,46);
      p(8,'3',bar===9?34:37,0,1);
    }else if(bar===10||bar===30){
      p(0,'3',bar===10?28:31);
      p(8,'2345',bar===10?34:37,51);
    }else if(bar===11){
      p(0,'12345',47,38);
      p(8,'5',42); p(10,'3',33,0,1); p(12,'4',38); p(14,'3',30);
    }else if(bar===12){
      p(0,'0',45); p(2,'3',33,0,1); p(4,'4',39); p(6,'3',30);
      p(8,'012345',41,45);
      p(12,'1',37,0,0,0); p(14,'1',43,0,1); // A–B to the next C in the study
    }else if(bar<=16){
      // The bass has the tune here. Shadow its long tones with just the
      // inner voices. Let the last high string arrive a little behind them.
      if(bar===13){p(3,'45',42,13); p(10,'432',37,16);}
      if(bar===14){p(3,'34',43,14); p(9,'5',38); if(reply)p(14,'43',33,8);}
      if(bar===15){p(0,'234',45,30); p(7,'54',39,12); p(12,'3',36);}
      if(bar===16){p(2,'345',44,23); p(10,'4',39); p(13,'3',34); p(14,'2',37);}
    }else if(bar<=20){
      // A short low–high answer, then two notes anticipating the backbeat.
      // The borrowed B-flat opens the whole shape. G7 gets a beat of air.
      if(bar===17){p(0,'23',48,11); p(3,'54',39,9); p(6,'345',49,16); p(11,'43',40,10); p(14,'54',36,12);}
      if(bar===18){p(0,'12',50,13); p(3,'543',42,14); p(6,'2345',54,21); p(11,'4',43); p(13,'3',36); p(14,'2',41);}
      if(bar===19){p(0,'12345',57,34); p(6,'543',44,14); if(!reply)p(9,'43',38,9); p(11,'2345',56,18); p(14,'54',40,9);}
      if(bar===20){p(0,'0123',55,19); p(3,'54',43,11); p(6,'2345',57,22); p(10,'543',45,16);}
    }else if(bar<=24){
      // The original low note and the high answer have traded places.
      // Bright offbeats above the descending C–B–A–F line.
      const low=['12','12','12','23'][bar-21];
      p(0,low,53,12); p(2,'5',45); p(4,'3',38);
      if(bar%2){p(6,'543',48,16); p(9,'4',41); p(11,'34',45,12); p(14,'54',40,8);}
      else {p(6,'43',41,11); p(8,'345',51,21); p(12,'3',39); if(bar===22||reply)p(14,'54',40,10);}
    }else if(bar<=28){
      // Keep the syncopation from the bass answer under the growing sweeps.
      if(bar===25){p(0,'0123',56,25); p(3,'543',46,13); p(6,'2345',54,20); p(10,'5432',46,17); p(12,'1234',56,23); p(14,'54',42,10);}
      if(bar===26){p(0,'01234',58,24); p(4,'2345',55,20); p(6,'543',47,12); p(9,'43',40,10); p(11,'12345',57,20); p(14,'543',46,14);}
      if(bar===27){p(0,'12345',61,22,2); p(3,'5432',51,16); p(6,'12345',60,24); p(10,'543',47,15); p(12,'2345',56,21); if(!reply)p(14,'54',43,8);}
      if(bar===28){p(0,'2345',52,26); p(4,'34',42,12); p(6,'543',39,16); p(10,'234',43,25);}
    }else if(bar===31){
      p(0,'0123',44,35); p(3,'4',39); p(6,'5',42); p(10,'43',38,13); p(14,'3',32);
    }else if(bar===32){
      p(0,'01234',50,30); p(4,'5',44); p(6,'3',35); p(8,'4',40); p(11,'3',33); p(14,'2',37);
    }else if(bar===33){
      p(0,'2345',43,49); p(8,'3',36,0,1); p(12,'5',34);
    }else if(bar===34){
      p(0,'3',32); p(2,'5',36); p(8,'2345',42,44);
    }else if(bar===35){
      p(0,'0123',47,32); p(4,'4',40); p(6,'5',43); p(8,'3',35); p(11,'4',38);
    }else p(0,'12345',49,67);
  }

  // End each attack at the next touch on that string. Reserve a little
  // contact for a returning pick and more time to clear a changed fret.
  for(const [i,strings] of byBar.entries())for(const [str,list] of strings){
    const bar=i+1,edge=4*bar;
    for(const [k,e] of list.entries()){
      const next=list[k+1];
      if(next){
        e.duration=next.beat-e.beat-(next.fr===e.fr?.014:.13);
        continue;
      }
      const after=byBar[i+1]?.get(str)?.[0];
      const stays=bars[i+1]?.shape[str]===String(e.fr);
      const letA=(bar===3||bar===7)&&str===1;
      const turn=[9,29,33].includes(bar);
      const shared=turn && (str===2||str===4||str===5&&bar!==33);
      const holdG=[1,5,11,12].includes(bar)&&str===3;
      const holdC=bar===3&&str===4;
      const carry=shared||holdG||holdC||letA;
      const release=bar===36?.05:turn&&str===3?.15:
        bar===20?.84:bar===28?.58:stays||e.fr===0?.012:.13;
      e.duration=edge-e.beat-(carry?0:release);
      if(!carry)continue;
      e.carry=true;
      // The open A is deliberately allowed to decay under the F.
      const length=letA?Math.min(1.31,5.45-e.duration):after?.beat-edge-.014;
      if(!letA&&(!stays||!after||length<=0))throw Error('Missing continuation '+e.id);
      const tie=duration=>({id:e.id+'t',beat:edge,offsetMs:0,n:e.n,fr:e.fr,str,
        v:e.v,layer:e.layer,dir:e.dir,tie:true,duration});
      notes.push(tie(length));
      if(bar===12)notes.push({...tie(byBar[0].get(3)[0].beat-.014),id:e.id+'loop',beat:0,loop:true});
    }
  }
  return notes.sort((a,b)=>a.beat-b.beat||a.offsetMs-b.offsetMs);
}
