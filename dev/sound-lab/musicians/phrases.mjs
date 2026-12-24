// 21.3. Three original, chart-specific arrangements for the Jam response hook.
// Stringified once in the disposable browser and in the matching VM.
export function installPhrases({direction}){
  const brain=window.IntervalBrain,stock=brain.jamResponse,T=window.IntervalBand.mods.theory;
  // Exact relative harmony, including both halves of a split bar. Never
  // play a written line over someone else's edit or a partial selection.
  const forms={
    jazz:'2m9 713 0maj9 97 2m7 77 06 07 5maj7 1013 4m7 97 2m9 713 06 06',
    funk:'0maj9 47 9m7 29 2m9 713 0maj9 2m7+77 5maj7 5m6 0maj/4 97 2m9 713 0maj9+77 0maj9',
    neosoul:'0maj9 4m7+97 2m9 713 0maj9 07 5maj9 5m6 0maj/4 4m7+97 2m9+713 0maj9'
  };
  function supports(choice,{song,bars,beats,sub,voice,dir,loop}){
    const {style,band:b}=song,jazz=style==='jazz';
    if(!forms[style]||!loop||dir||beats!==4||sub!==(jazz?3:4)||song.key.mode!=='major'||
       song.practice?.gaps||choice?.mode!=='responsive'||choice.guide!=null||
       (choice.space??1)!==1||choice.variation===0||b.gtr.on||b.synth?.on||
       ![b.drums,b.bass,b.keys].every(p=>p.on&&p.vol!==0)||b.keys.part!=='comp'||
       voice!==(style==='neosoul'?'ep':'piano')||b.bass.voice!==(jazz?'upright':'finger')||
       b.drums.kit!=='drs'||bars.some(({sec:s})=>s.beat||s.parts||s.fill!==false||
         Object.values(s.mute||{}).some(Boolean)))return false;
    const chord=c=>c.root+c.q+(c.bass==null?'':'/'+c.bass);
    return bars.map(b=>b.segs.map(chord).join('+')).join(' ')===forms[style];
  }
  function play({song,spb,pass,bars},events,t0,report){
    const {style}=song,jazz=style==='jazz',soul=style==='neosoul';
    const unit=jazz?2:4,bar=4*unit;
    const shift=(T.tonicPc(song.key)-(style==='funk'?2:0)+18)%12-6;
    const time=(i,x)=>{
      const beat=x/unit,whole=Math.floor(beat),f=beat-whole;
      const swing=Math.max(.56,Math.min(.655,.643-(song.tempo-144)*.0008));
      const phase=jazz?f<=.5?2*f*swing:swing+(2*f-1)*(1-swing):f;
      return t0+(i*4+whole+phase)*spb;
    };
    const limit=t0+bars.length*4*spb;
    const level=n=>Math.max(.1,Math.min(.84,n));
    // Phrase A, space to play, a contrasting answer, then the tune again.
    // A later pass can be reconstructed without running the earlier passes.
    const backing=direction==='backing',second=pass%2===1;
    const section=i=>backing||second&&i<8?'space':
      i>=bars.length-4?'return':i>=bars.length-8?'answer':'theme';
    report.parts=bars.map((_,i)=>section(i));
    const notes=[],hits=[];
    function at(i){
      const space=section(i)==='space';
      function note(inst,x,n,d,v,lag){
        let pitch=n+shift;
        if(inst==='bass'){
          while(pitch<28)pitch+=12;
          while(pitch>55)pitch-=12;
        }
        const t=time(i,x)+lag;
        const end=Math.min(limit-.026,time(i,x+d)+lag);
        notes.push({inst,n:pitch,v:level(v),t,end});
      }
      function hit(p,x,v,ms=0){
        hits.push({inst:'drums',k:'hit',p,t:time(i,x)+ms/1000,v:level(v)});
      }
      function bass(x,n,d,v){
        note('bass',x,n,d,v,jazz?.001:soul?.006:.003);
      }
      // Put the swing melody behind the quarter, meet the ride on its skip.
      // The Rhodes leans back as a hand. The funk piano releases early.
      function key(x,n,d,v,offset=0){
        const lag=jazz?(x%2===0?Math.min(.018,.044*spb):.002):soul?.017:.004;
        // The upper register of the grand recedes beside the lower shells.
        const lift=!soul&&n+shift>=74&&n+shift<=76?.032:0;
        note('keys',x,n,d,v+lift,lag+offset);
      }
      function chord(x,ns,d,v){
        ns.forEach((n,j)=>key(x,n,d,v+(j===ns.length-1?.023:0),
          (soul?.006:jazz?.0035:.002)*j));
      }
      function line(seq){
        for(const [x,n,d,v] of seq)key(x,n,d,v+(jazz?.025:soul?0:.051));
      }
      return {space,hit,bass,key,chord,line};
    }
    function swingTrio(){
      // Swung eighths. A held D, a rising cell and a short answer across
      // the bar. The answer descends a step the second time through.
      const call=[[0,74,2.1,.58],[3,69,.88,.49],[4,72,.98,.555],[5,76,.96,.535],[6,77,1.65,.61]];
      const reply=[[0,76,.96,.56],[1,74,.94,.51],[2,71,2.55,.54]];
      const tune=[
        call,reply,
        [[1,67,.92,.51],[2,71,.96,.54],[3,74,.89,.53],[4,76,2.64,.60]],
        [[1,76,.9,.49],[2,73,1.72,.56],[4,69,1.25,.50],[7,73,.94,.47]],
        [...call.slice(0,3),[5,74,.98,.51],[6,77,1.63,.60]],
        [[0,76,.93,.54],[1,74,.89,.51],[2,71,1.25,.53],[5,69,.97,.46],[6,67,.93,.50],[7,65,.96,.45]],
        [[0,64,2.85,.55],[5,67,.94,.47],[6,69,1.76,.52]],
        [[0,70,3.08,.58],[5,72,.92,.51],[6,76,.91,.56],[7,79,.93,.52]],
        [[0,81,3.55,.62],[4,79,.94,.52],[5,76,.97,.51],[6,72,1.74,.54]],
        [[1,74,1.81,.54],[3,77,1.9,.59],[5,74,.98,.50],[6,68,1.57,.49]],
        [[0,67,2.75,.54],[3,71,.96,.5],[4,74,1.88,.56],[6,76,1.08,.5]],
        [[1,70,.97,.51],[2,69,1.35,.57],[5,67,.9,.47],[6,64,.99,.52],[7,61,.93,.48]],
        call,reply,
        [[1,67,.92,.51],[2,69,.95,.54],[3,72,.95,.52],[4,76,2.81,.59]],
        second?[[0,74,.94,.52],[1,72,4.7,.56]]:[[1,74,.92,.48],[2,72,2.92,.56]]
      ];
      const shells=[[53,60],[53,59],[52,59],[55,61],[53,60],[53,59],[52,57],[52,58],
        [57,64],[56,62],[55,62],[55,61],[53,60],[53,59],[52,57],[52,57]];
      const walk=[
        [38,41,45,44],[43,47,50,49],[48,47,43,44],[45,43,40,37],
        [38,40,41,42],[43,38,41,37],[36,40,43,45],[46,43,40,42],
        [41,45,48,47],[46,44,41,39],[40,43,47,46],[45,40,43,37],
        [38,41,45,44],[43,41,38,35],[36,40,43,45],[48,43,40,37]
      ];
      const alt=[[38,45,41,42],[43,47,45,43],[48,43,40,44],[45,43,41,40],
        [38,41,40,38],[43,41,38,35],[36,43,45,47],[48,46,43,40]];
      for(let i=0;i<16;i++){
        const {space,hit,bass,chord,line}=at(i);
        const end=i===15&&second,release=i===15&&!second;
        const w=second&&i<8?alt[i]:walk[i];
        const bridge=second&&i>=8&&i<=11;
        const shell=shells[i];
        const accent=[.01,-.018,-.012,.008,-.006,.019,0,-.01][i%8];
        for(let j=0;j<(end?1:4);j++){
          const x=2*j;
          if(!bridge||j%2===0)bass(x,w[j],end?5.9:bridge?3.72:[1.84,1.69,1.91,1.8][j],
            (end?.67:[.655,.547,.618,.538][j])+accent);
          hit('R',x,(end?.59:[.53,.57,.49,.59][j])+accent);
          if(j%2)hit('P',x,.51+accent,2);
          if(!bridge&&((j===1&&![2,6,9,14].includes(i))||(j===3&&![1,7,11,15].includes(i))))hit('R',x+1,.365+accent);
          if(j===0||j===2&&i%4<2)hit('K',x,j?.195:.239);
        }
        if([1,5,13].includes(i)){
          hit('S',5,.33,3);
          if(i!==5)hit('S',6,.223,5);
        }else if(i===7||i===11)hit('S',3,i===7?.35:.29,3);
        else if(space&&i===2||release)hit('S',7,.29,2);
        if(end)hit('P',2,.43);
        if(space){
          // The first eight of the second chorus belong to the player.
          chord([0,1,3,1,0,3,0,1][i%8],shell,i%2?1.6:2.55,.395);
          if(i===1||i===2||i===5||i===6)chord(5,[...shell,i%4===1?64:67],1.32,.354);
          continue;
        }
        const on=[1,3,0,0,1,3,1,0,0,3,0,3,1,3,0,0][i];
        chord(on,shell,end?5.2:i%4===0?1.68:2.45,.368+accent);
        if(i===1||i===13)chord(6,[53,59,64],1.12,.351);
        if(!bridge&&(i===8||i===10))chord(5,shell,1.58,.34);
        if(bridge)line([
          [[1,76,.94,.475],[2,77,3.6,.56],[6,72,1.62,.515]],
          [[0,74,3.62,.55],[5,72,.92,.474],[6,68,1.61,.527]],
          [[0,67,3.69,.495],[5,71,.93,.515],[6,74,.97,.55],[7,76,.91,.52]],
          tune[11]
        ][i-8]);
        else line(tune[i]);
      }
    }
    function windowSeat(){
      // Sixteenth positions. A falling vocal figure, first over C then
      // answered over D minor. Bars 5–9 stretch it into B–Bb–A–Ab–G.
      const call=[[2,76,3.78,.61],[6,74,2.79,.55],[9,71,3.6,.585],[14,67,1.74,.48]];
      const answer=[[0,72,1.8,.54],[2,76,3.75,.607],[6,72,2.79,.55],[9,69,4.58,.576]];
      const tune=[
        call,
        [[0,71,1.86,.53],[2,74,4.86,.575],[8,73,5.5,.58],[14,71,1.73,.47]],
        answer,
        [[0,71,5.71,.55],[6,74,2.75,.579],[9,71,1.75,.493],[11,69,1.7,.47],[13,67,2.78,.52]],
        call.slice(0,2).concat([[9,71,6.78,.59]]),
        [[0,70,7.67,.58],[8,67,1.79,.52],[10,64,1.72,.484],[12,67,3.78,.535]],
        [[0,69,5.74,.555],[6,72,1.74,.52],[8,76,2.67,.58],[11,72,1.76,.505],[13,69,2.78,.48]],
        [[0,68,8.57,.56],[9,65,1.84,.46],[11,67,1.78,.51],[13,68,2.74,.54]],
        [[0,67,1.86,.54],[2,76,3.69,.61],[6,74,2.75,.56],[9,72,4.6,.57]],
        [[0,71,1.76,.515],[2,74,4.79,.55],[8,73,4.7,.58],[13,76,2.63,.52]],
        [[0,72,1.77,.53],[2,69,3.76,.575],[6,72,1.76,.52],[8,71,4.72,.55],[13,67,2.78,.47]],
        [[0,64,1.83,.50],[2,67,1.73,.53],[4,71,1.81,.51],[6,72,7.5,.574]]
      ];
      // Keep the E and G below the two changes in bar two. Keep C on
      // the same key through F minor, as the upper voice drops a semitone.
      const pads=[
        [[0,[52,59,62],10.6]],
        [[0,[52,55],14.8],[0,[62],6.9],[8,[61],6.75]],
        [[0,[53,60,64],11.2]],
        [[0,[53,59,64],8.8]],
        [[0,[52,59,62],13.8]],[[0,[52,58,62],9.53]],
        [[0,[53,57,64],14.6],[0,[60],25.7]],
        [[0,[53,56,62],10.6]],
        [[0,[55,60,64],10.5]],
        [[0,[52,55],14.6],[0,[62],6.76],[8,[61],6.75]],
        [[0,[53,64],14.7],[0,[60],6.86],[8,[59],6.77]],
        [[0,[52,59,62],13.6]]
      ];
      // Choose the length and pickup with the kick. Only the bass
      // completes the small approach figures in the spaces between.
      const low=[
        [[0,36,6.65],[7,43,1.54],[10,48,3.8],[15,39,.72]],
        [[0,40,5.83],[6,43,1.41],[8,33,5.7],[14,37,1.55]],
        [[0,38,8.6],[10,45,3.95]],
        [[0,43,5.8],[7,38,1.44],[10,41,2.75],[14,35,1.7]],
        [[0,36,7.62],[10,43,2.3],[13,47,2.5]],
        [[0,36,6.47],[7,43,1.31],[10,46,2.68],[14,40,1.68]],
        [[0,41,8.2],[10,48,3.9]],
        [[0,41,8.1],[10,36,1.53],[12,38,1.55],[14,39,1.55]],
        [[0,40,6.47],[7,43,1.52],[10,48,3.66]],
        [[0,40,5.71],[6,43,1.58],[8,33,5.81],[14,37,1.65]],
        [[0,38,5.7],[6,45,1.57],[8,43,4.6],[14,35,1.64]],
        second?[[0,36,12.7]]:[[0,36,6.79],[10,43,1.68],[12,45,1.57],[14,47,1.61]]
      ];
      for(let i=0;i<12;i++){
        const {space,hit,bass,chord,line}=at(i);
        const end=second&&i===11,soft=i===7||space;
        for(const [x,ns,d] of pads[i])chord(x,ns,d,soft?.416:.447);
        if(!space)line(tune[i]);
        else if(i===0||i===4)line(call.slice(1,3).map(([x,n,d])=>[x,n-12,d,.468]));
        else if(i===2||i===6)line([[9,69,4.45,.516]]);
        for(const [x,n,d] of low[i]){
          if(space&&i%2===0&&x>10)continue;
          const anchor=x===0||x===8;
          if(anchor||x===10&&!end||x===7&&i%4===0)hit('K',x,anchor?.685:x===7?.447:.572);
          bass(x,n,d,anchor?.626:d<2?.457:.547);
        }
        for(let j=0;j<(end?4:8);j++){
          const x=2*j;
          hit('H',x,[.35,.232,.273,.25,.329,.217,.287,.211][j]*(soft?.87:1),j%2?5:2);
          if((j===3&&i%4===2)||(j===6&&i%4===1))hit('H',x+1,.171,7);
        }
        if(!end){
          hit('X',4,soft?.444:.493,14);
          hit('X',12,i%2?.517:.48,15);
          if(i===3||i===10)hit('S',15,.198,9);
          if(i===6)hit('S',7,.18,9);
        }
      }
    }
    function crosswalk(){
      // D major. The first three answers climb A–A#–B. Later the
      // borrowed minor turns the line back through B–Bb–A.
      const grips=[[54,61,64],[52,58,61],[54,57,62],[56,62,66],
        [55,62,66],[55,61,66],[54,61,64],[55,62],
        [54,59,62],[55,58,64],[57,62,66],[57,63,66],
        [55,62,66],[55,61,66],[54,61,64],[54,61,64]];
      const head=[69,70,71,68,67,66,69,71,71,70,69,66,67,66,69,69];
      const fifths=[45,49,42,47,47,40,45,47,38,38,45,42,47,40,45,45];
      const roots=[38,42,35,40,40,33,38,40,31,31,42,35,40,33,38,38];
      const pickup=[41,36,39,38,34,37,39,32,33,41,36,39,34,37,37,37];
      for(let i=0;i<16;i++){
        const {space,hit,bass,key,chord,line}=at(i);
        const g=grips[i],top=head[i],r=roots[i],f=fifths[i];
        const split=i===7||i===14,turn=i>=8&&i<=10,cut=i===3||i===11;
        const end=i===15&&second;
        const punch=(x,d,v,notes=g,n=top)=>{
          chord(x,notes.filter(p=>p!==n),d,.412+(v-.54)*.6);
          key(x,n,d+.16,v,.003);
        };
        // The bass states the downbeat. The reply starts in its gap.
        if(turn){
          punch(0,5.45,.575);
          if(!space){
            key(7,74,1.78,.556);
            key(10,top,3.84,.59);
          }
        }else if(end){
          punch(0,8.9,.605);
        }else if(split){
          punch(0,2.54,.557);
          punch(8,1.56,.566,[55,61,64],69);
          if(!space&&i===14)line([[11,67,1.35,.5],[14,64,1.6,.54]]);
        }else if(i%2===0){
          punch(2,1.27,.537);
          if(!space)key(4,top===69?73:top===71?74:71,1.42,.55);
          punch(6,1.75,.611);
          if(!space)line(i===12?[[9,71,1.55,.505],[11,74,1.76,.529],[13,76,2.58,.551]]:
            i===6?[[10,73,1.52,.52],[13,76,1.55,.553]]:
            [[11,top===69?66:top===71?69:66,1.16,.481],[14,top,1.43,.52]]);
        }else if(cut){
          punch(0,1.6,.557);
          if(!space)key(3,i===3?71:69,1.45,.514);
          punch(6,1.52,.58);
          punch(10,1.42,.599);
        }else{
          punch(0,1.62,.577);
          if(!space)line(i===1?[[3,73,1.62,.51],[6,76,2.5,.565]]:
            i===15?[[3,73,1.69,.53],[6,76,2.51,.563]]:[[3,69,1.49,.516],[6,73,2.61,.558]]);
          punch(10,1.42,.54);
        }
        const low=(x,n,d,v,k)=>{
          bass(x,n,d,v);
          if(k)hit('K',x,k);
        };
        low(0,r,end?9.55:turn?5.42:2.71,.68,.724);
        if(!end){
          if(split){
            low(6,f,1.26,.51);
            low(8,33,2.8,.655,.663);
            low(12,40,1.27,.505);
            low(14,pickup[i],1.58,.54);
          }else if(turn){
            low(6,f,1.28,.535,.55);
            low(10,r,3.55,.629,.64);
            if(i!==8)low(15,pickup[i],.72,.459);
          }else{
            low(3,r,.82,.438);
            low(6,i%2?f:r+12,1.52,.622,.612);
            low(10,r,cut?1.5:2.49,.634,.657);
            if(!cut){
              if(i%2===0)low(13,f,.91,.491);
              low(15,pickup[i],.74,.508);
            }
          }
        }
        const hats=[.43,.29,.34,.417,.393,.316,.37,.331];
        for(let j=0;j<(end?1:i===3?6:8);j++){
          const open=j===7&&(i===5||i===13);
          hit(open?'O':'H',2*j,hats[j]*(open?.84:turn?.91:1),j%2?3:1);
          if(j===1&&!turn||j===5&&i%2&&!cut)hit('H',j*2+1,.181,4);
        }
        if(!end){
          hit('S',4,turn?.528:.582,6);
          if(i!==3)hit('S',12,cut?.49:.561,6);
          if(i%4===0&&!turn)hit('S',9,.229,5);
          if(i===11){hit('S',14,.267,4);hit('S',15,.331,4)}
        }
      }
    }
    if(jazz)swingTrio();
    else if(soul)windowSeat();
    else crosswalk();
    // Clear the previous pitch before a restrike. Do not erase a count-in
    // or click. This hook runs before Jam sorts, fingerprints and dispatches.
    const next=new Map();
    notes.sort((a,b)=>b.t-a.t);
    let keep=0;
    for(const e of events)if(!['drums','bass','keys'].includes(e.inst))events[keep++]=e;
    events.length=keep;
    events.push(...hits);
    for(const {inst,n,v,t,end} of notes){
      const id=inst==='bass'?'bass':n;
      const stop=Math.min(end,(next.get(id)??Infinity)-(inst==='bass'?.016:.029));
      if(stop-t<.025)throw Error('Crowded '+style+' '+inst+' '+n+' at '+t);
      next.set(id,t);
      events.push({inst,k:'on',n,v,t,...(inst==='bass'?{art:'pluck'}:{})},
        {inst,k:'off',n,t:stop,...(inst==='keys'?{t0:t}:{})});
    }
  }
  brain.jamResponse=function(choice,o){
    if(!supports(choice,o))return stock(choice,o);
    const status={mode:'responsive',pass:o.pass,reason:null};
    return {status,request:{response:'responsive',memory:true,conversation:false,foreground:[]},
      guideLine:()=>null,finish:(events,t0)=>play(o,events,t0,status)};
  };
  return ()=>{brain.jamResponse=stock};
}
