// The Seventh Fault. One bar of piano, eight turns across seven bars,
// eight bars of open chords, a duet, a breakdown and a changed return.
// Positions are absolute quarter notes. Only the studio needs the two
// performances of the guitar part, so the score has no audio dependencies.
export function metal(){
  const bpm=112,events=[],riff=[];
  const ms=n=>n*bpm/60000;
  const guitar=(b,midi,d,vel,art,right)=>riff.push({b,midi,d,vel,art,...right&&{right}});
  const drum=(b,lane,vel)=>events.push({part:'drums',b,lane,vel,d:.14});
  const kick=(b,vel)=>drum(b,'K',vel);
  const bass=(b,midi,d,vel,push=3)=>events.push({part:'bass',b:b+ms(push),midi,d,vel});
  function keys(b,pitches,d,vel){
    // Let the line above the chord speak. The lower hand usually arrives
    // first and lifts sooner, leaving the melody across its release.
    for(const [j,midi] of pitches.entries()){
      const top=j===pitches.length-1;
      events.push({part:'piano',b:b+ms(5+j*6),midi,
        d:top?d:d*.82,vel:vel*(top?1:j?.76:.86)});
    }
  }
  function backbeat(b,velocity,half){
    const lift=[7,11,5,9][(b/4)%4];
    if(half)drum(b+2+ms(lift),'S',velocity);
    else{
      drum(b+1+ms(lift),'S',velocity*.94);
      drum(b+3+ms(lift+2),'S',velocity);
    }
  }

  // C, G, F sharp, E flat, D. On the low string two extra attacks
  // on open C break up the line.
  keys(0,[48,60],.73,.48);
  keys(.75,[67],.72,.63);
  keys(1.5,[66],.79,.54);
  keys(2.5,[63],.43,.47);
  keys(3,[62],.68,.43);
  drum(3.5,'P',.42);

  function turn(start,index,returning){
    const tail=index%2?37:38;
    const strong=index%2===0;
    const accent=returning?.98:strong?.93:.87;
    // 3 + 2 + 2 eighths. Keep the head of the figure recognisable
    // even when the bass holds through the muted strokes underneath it.
    guitar(start,36,.38,accent,returning||index===0?'chord':'palm');
    guitar(start+.5,36,.17,strong?.52:.61,'pickup');
    guitar(start+.75,43,.62,accent-.04,'chord',{art:strong?'open':'chord',d:.54});
    guitar(start+1.5,42,.36,.73,'open');
    guitar(start+2,36,.34,returning?.8:.69,'palm');
    guitar(start+2.5,39,.39,.88,'chord',{art:'open'});
    guitar(start+3,tail,.36,strong?.61:.74,'open');
    kick(start,accent);
    if(strong||returning)kick(start+.75,.83);
    if(!strong)kick(start+1.5,.72);
    if(index%4!==1)kick(start+2,.69);
    kick(start+2.5,.84);
    if(returning&&strong)kick(start+3,.56);
    bass(start,24,strong?.68:1.4,accent-.03,strong?1:5);
    if(strong)bass(start+.75,31,.64,.8,4);
    bass(start+1.5,30,.38,.67,6);
    bass(start+2,24,.41,.72,2);
    bass(start+2.5,27,strong?.82:.4,.8,4);
    if(!strong)bass(start+3,tail-12,.36,.67,0);
  }
  for(let i=0;i<8;i++)turn(4+i*3.5,i,false);

  // The drummer never resets the backbeat at the beginning of a turn.
  // In the last bar the right hand leaves the cymbal for the floor tom.
  function ride(start,returning){
    for(let j=0;j<7;j++){
      const b=start+j*4;
      const crash=j===0||j===4;
      const half=returning?j>=4:j<4;
      backbeat(b,half?.91:.85,half);
      for(let q=0;q<4;q++){
        if(j===6&&q===3)break;
        const lane=!q&&crash?j?'C1':'C0':j<4&&!returning?'H':'R';
        drum(b+q+ms(q%2?4:0),lane,lane[0]==='C'?.88:q%2?.57:.7);
        if((j===3||returning&&j===1)&&q>=2)drum(b+q+.5+ms(6),lane,.43);
      }
      if(j===6){
        drum(b+2.5,'T',.62);
        drum(b+3,'M',.76);
        drum(b+3.5,'F',.83);
      }
    }
  }
  ride(4,false);

  // Lift the tritone to G over A flat. The second line climbs where
  // the first one fell. The two hands trade the anticipated chord.
  const lift=[
    [44,[60,67,75],[79,77,75]],
    [46,[62,65,74],[77,75,74]],
    [36,[60,67,72],[74,75,79]],
    [39,[62,67,77],[75,74,70]],
    [44,[60,67,72],[75,79,82]],
    [41,[60,68,80],[79,77,75]],
    [43,[60,65,74],[79,77,74]],
    [43,[59,65,71],[74,72,71]]
  ];
  for(const [i,[root,voicing,line]] of lift.entries()){
    const b=32+4*i,low=root-12,short=i===7;
    const head=i===0||i===4;
    const swap=i%2===1;
    guitar(b,root,swap?1.85:1.31,.91,'chord',{d:swap?1.37:1.86});
    guitar(b+(swap?2:1.5),root,.41,.69,'palm',{b:b+(swap?1.5:2)});
    guitar(b+2.5,root,short?.52:1.23,.84,'chord');
    keys(b,voicing,1.31,.62);
    keys(b+1.5,[line[0]],.79,.75);
    keys(b+2.5,[line[1]],.4,.63);
    keys(b+3,[line[2]],short?.47:.83,.58);
    bass(b,low,1.41,.88);
    bass(b+1.5,low+7,.77,.68,6);
    bass(b+2.5,low,short?.5:.91,.82);
    if(!short){
      // Lead into the next sounding root. Use the upper C on the
      // descent from B flat instead of jumping to the bottom string.
      const goal=lift[i+1][0]-12;
      bass(b+3.5,goal===24?35:goal+(low<goal?-1:1),.39,.58,-2);
    }
    kick(b,.94);
    if(i%2===0)kick(b+1.5,.69);
    kick(b+2.5,.82);
    backbeat(b,.87,false);
    for(let j=0;j<(short?6:8);j++){
      const lane=head&&!j?i?'C1':'C0':'R';
      drum(b+j*.5+ms(j%2?7:0),lane,lane[0]==='C'?.86:j%2?.4:j%4?.58:.68);
    }
  }

  // Two instruments for four bars. The bassist now plays the whole
  // contour, while the piano holds the ninth until the last possible C.
  bass(64,36,.68,.64);
  bass(64.75,43,.61,.72,6);
  bass(65.5,42,.9,.61,4);
  bass(66.5,39,.42,.59);
  bass(67,38,.77,.52,8);
  keys(64,[55,63,74],3.26,.47);
  keys(67.5,[72],.37,.54);
  bass(68,32,2.31,.62);
  bass(70.5,39,.4,.55);
  bass(71,34,.91,.51);
  keys(68,[60,67,75],1.4,.48);
  keys(69.5,[79],.87,.56);
  keys(70.5,[77],.38,.49);
  keys(71,[74],.68,.52);
  bass(72,29,1.89,.65);
  bass(74,36,.78,.55);
  bass(75,32,.76,.59);
  keys(72,[60,65,68],2.34,.49);
  keys(74.5,[67],.42,.53);
  keys(75,[65],.88,.46);
  bass(76,31,2.16,.69);
  keys(76,[59,65,74],1.36,.55);
  keys(77.5,[73],.78,.48);

  // The empty downbeat after the D flat matters. Leave the low strings
  // together, then thin to bass, kick and floor tom before the return.
  const breaks=[
    [[0,36,1.17],[1.5,36,.34],[2.5,37,.67]],
    [[.75,36,.32],[1.5,36,.37],[2,42,1.42]],
    [[0,39,.65],[1,38,.41],[1.5,36,.36],[2,37,1.21]],
    [[0,36,.33],[.75,36,.34],[1.5,36,.41]]
  ];
  for(const [j,hits] of breaks.entries()){
    const b=80+4*j;
    for(const [i,n,d] of hits){
      const cut=d<.5;
      guitar(b+i,n,d,cut?.82:.99,cut?'palm':'chord');
      bass(b+i,n-12,d,cut?.78:.93,1);
      kick(b+i,cut?.77:.97);
    }
    if(j===3){
      bass(b+2,31,.43,.77);
      kick(b+2,.86);
      drum(b+2,'F',.8);
    }else{
      backbeat(b,.94,true);
      drum(b+(j===1?.75:0),j===1?'H':j?'C1':'C0',j===1?.62:.91);
      drum(b+2+ms(3),'R',.68);
    }
  }

  // The hook returns in both registers. The right hand of the piano
  // stretches the first five pitches across a different number of beats.
  for(let i=0;i<8;i++)turn(96+i*3.5,i,true);
  ride(96,true);
  for(const [b,n,d,v] of [[96,72,2.7,.68],[99,79,2.61,.76],[102,78,3.61,.68],
    [106,75,1.61,.71],[108,74,2.67,.68],[111,72,.85,.6],
    [112,84,2.47,.73],[115,79,1.64,.71],[117,78,2.47,.68],
    [120,75,1.48,.7],[122,73,1.31,.68]])keys(b,[n],d,v);
  guitar(124,36,3.21,.99,'chord',{d:3.06});
  bass(124,24,3.19,.93,1);
  kick(124,.98);
  drum(124,'C0',.88);
  keys(124,[60,67,74],1.42,.63);
  keys(125.5,[72],1.75,.49);
  return {id:'metal',title:'The Seventh Fault',bpm,bars:32,meter:4,riff,
    events:events.sort((a,b)=>a.b-b.b)};
}
