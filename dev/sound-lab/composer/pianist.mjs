// One player for the practice session and its Studio print. A gesture is
// made of fingers with independent releases. Position and length below are
// in sixteenths on the drummer's clock. A note can outlive the bar if the
// next harmony still contains it. No MIDI or audio input is required.
export function fingers({time,shift,emit,voice,end}){
 const held=new Map();
 return (at,notes)=>{
   for(const [pitch,duration,velocity,ms=0,colour=velocity] of notes){
     const n=pitch+shift, t=time(at)+ms*.001;
     const prev=held.get(n);
     const off={inst:'keys',k:'off',n,t0:t,t:Math.min(time(at+duration),end-.03)};
     if(prev)prev.t=Math.min(prev.t,t-.024);
     const on={inst:'keys',k:'on',n,t,v:velocity};
     // InstVoice forwards the layer selector when attack time is present.
     // Strength follows velocity while the recorded layer sets the colour.
     if(voice==='moonlight'||voice==='meta'){
       on.lv=colour;
       on.atk=velocity<.325?.009:velocity<.39?.006:.004;
     }
     emit(on);emit(off);held.set(n,off);
   }
 };
}

// Let the band decide the attack windows. The player shapes individual
// notes, sustaining a pivot when two changes share it. Durations end on
// the same clock used for the ride, kick, and guitar.
export function accompany(play,id,pass){
  const alt=pass%2, level=[1,.962,.981,1.018,.951,1.008,.993,.974][pass%8];
  const phrase=(when,...notes)=>play(when,notes.map(([n,len,v,lag,layer])=>
     [n,len,v*level,lag,layer??(v>.39?.353:.261)]));
  if(id==='linen'){
    // Hand G from Fmaj9 to Em7 without a second hammer. Answer the
    // falling bass with a descending third and hold E into the tonic.
    phrase(0,[53,10.1,.329,22],[57,13.7,.377,15],[67,22,.432,10]);
    phrase(alt?6:10,[64,8.4,.375,14]);
    phrase(18,[52,8.4,.349,20],[59,11.4,.39,15]);
    if(pass%4!==3)phrase(alt?24:26,[62,4.7,.339,13]);
    phrase(32,[53,13.5,.362,11],[60,18.1,.379,20],[64,22,.44,15]);
    if(!alt)phrase(39,[57,5.7,.333,18]);
    phrase(48,[52,10,.331,15],[59,11.6,.35,20],[62,8.2,.396,10]);
    if(pass%8===5){phrase(58,[64,1.91,.363,14]);phrase(60,[67,3,.398,12])}
  }else if(id==='latch'){
    // A small C–E answer between the guitar and bass. Save the fuller
    // voicing for beat two's pickup. Match its release to the next kick.
    phrase(3,[55,1.55,.314,4],[60,1.46,.382,1],[64,1.73,.408,6]);
    if(pass%4!==3)phrase(9,[60,.89,.304,4],[64,.99,.328,1]);
    phrase(23,[55,1.94,.331,3],[60,2.24,.376,0]);
    phrase(35,[54,1.53,.382,0],[60,1.64,.334,4],[64,1.39,.312,8]);
    if(!alt)phrase(41,[54,.93,.307,4],[60,1.03,.337,0]);
    phrase(55,[54,1.79,.316,6],[60,2.12,.386,0]);
    if(pass%8===5){phrase(60,[60,1.1,.342,0]);phrase(62,[64,1.1,.313,3])}
  }else if(id==='stove'){
    // The right hand answers only the second shuffle of a pair.
    // Let the fifth and sixth in the bass have their own beat.
    const shape=[[55,61,64],[54,60,62],[56,62,64]];
    for(let i=0;i<12;i++){
      const b=i*16;
      const [lo,guide,top]=shape[i===8||i===11?2:i===4||i===5||i===9?1:0];
      if(i%2===0){
        phrase(b+(i===2&&alt?2:0),[lo,4.4,.336,7],[guide,6,.378,3]);
        if(i!==6)phrase(b+6,[top,3.16,.335,1]);
      }else{
        phrase(b+2,[lo,2.02,.31,5],[guide,2.47,.349,1]);
        if(i!==11)phrase(b+8,[lo,4.18,.321,9],[guide,4.71,.374,4],[top,2.29,.351,15]);
        if(i===3||i===7&&alt)phrase(b+14,[guide,1.73,.304,0]);
      }
    }
    if(pass%4===2)phrase(190,[56,1.5,.343,6],[64,1.49,.376,1]);
  }
}

// A four-bar question, answer and cadence. F and Bb establish Gm7. E
// takes over from F under the Bb on C7. Keep E through the change to F,
// then release Bb and let A answer. Save the ninth for the right hand.
export function swing(play,pass,feel){
 const p=pass%8;
 // Distinct emphasis and lengths on returns, no independent clock drift.
 const weights=[1,.958,.979,1.025,.948,1.015,.985,.958];
 const say=(slot,...notes)=>play(slot,notes.map(([n,d,v,t,lv])=>[n,d,v*weights[p],t,lv??(v>.385?.326:.244)]));
 const active=feel==='pocket';
 if(!active){
   if(p===0||p===4){
     say(0,[53,10.6,.341,12],[58,21.6,.381,6]);
     say(6,[62,3.25,.317,2]);
     say(18,[52,21.1,.356,3],[69,7.4,.328,0]);
     say(32,[57,10.7,.389,6]);
     say(38,[67,4.6,.33,1]);
     say(54,[53,5.4,.307,3],[60,7.3,.354,1]);
   }else if(p===1||p===7){
     say(2,[53,6,.332,5],[58,8.6,.371,1]);
     say(12,[57,8.6,.305,8],[62,4,.32,4]);
     say(22,[52,15.2,.353,3],[58,8.6,.374,0]);
     say(34,[57,7.6,.343,3],[60,9,.394,0]);
     // The drummer or bassist has the turnaround. Leave the piano out.
   }else if(p===2||p===6){
     say(4,[53,11.8,.35,9],[58,9.2,.367,4],[69,4.3,.301,14]);
     say(20,[52,19,.357,9],[58,10.7,.337,6]);
     say(26,[62,3.2,.302,0]);
     say(32,[57,12.4,.403,5],[67,6.2,.345,12]);
     say(50,[53,6.8,.318,4],[60,8.6,.36,1]);
   }else{
     say(0,[53,6,.333,10],[58,10,.385,5]);
     say(10,[62,4.1,.32,2]);
     say(22,[52,16.7,.376,0],[58,9.2,.334,4]);
     say(36,[57,9.4,.364,6],[60,11.2,.383,11]);
     if(p===5){
       say(50,[53,5.2,.31,5],[60,6.1,.338,1]);
       say(56,[65,2.4,.364,8]);
       say(58,[60,3,.317,2]);
     }
   }
 }else{
   // More rhythmic punctuation. Keep a short answer on the swung
   // upbeat. Move the question by one quarter, then let the bass close.
   if(p%2===0){
     say(0,[53,3.68,.337,10],[58,4.74,.388,6]);
     say(6,[57,2.6,.301,4],[62,3.55,.329,1]);
     say(20,[52,16.5,.343,9],[58,8.6,.382,4]);
     say(26,[69,3.42,.298,1]);
     say(32,[57,5.1,.41,7],[60,7.6,.344,12]);
     if(p!==4)say(42,[52,2.6,.305,4],[57,3.3,.338,1]);
     say(54,[53,4.2,.33,3],[60,4.88,.355,0]);
   }else{
     say(4,[53,5.57,.347,7],[58,8.2,.376,12]);
     say(10,[62,2.6,.316,2]);
     say(18,[52,6,.355,2],[58,4.8,.344,5],[69,7.5,.338,0]);
     say(28,[58,3.7,.327,5],[62,3.36,.302,12]);
     say(34,[52,7.7,.36,4],[57,11.5,.39,1]);
     if(p===5){say(52,[53,4.46,.347,9],[60,4.8,.373,5]);say(58,[65,2.83,.328,1])}
   }
 }
}
