// Independent development scores in 4/4. Offsets are quarter notes.
// Grips read low to high. A stroke lists the strings in playing order, 1 = high E.
const grips = {
  G:'320003', Am:'x02210', F:'xx3211', Em:'022000', D:'xx0232', Dm:'xx0231', A:'x02220', E:'022100',
  C:'x32010', 'Em7/B':'x20000', Am7:'x02010', Fmaj7:'xx3210', Dm7:'xx0211',
  Fm:'xx3111', 'C/E':'032010', G7sus4:'3x0011', G7:'3x0001',
  E5:'022xxx', G5:'355xxx', A5:'x022xx', C5:'x355xx', D5:'x577xx'
};
const shape = (beat, name) => ({beat,name,grip:grips[name]});
const stroke = (beat, strings, strength, spread=0, mute=0) =>
  ({beat,strings, strength, spread, mute});
const rest = beat => ({beat,rest:true});

// Study 1. Keep the picking and the exposed turn. The middle four bars
// were rephrased after Chris heard the first pass.
export function acousticStudy({ending=false}={}) {
  const actions=[];
  const phrase=['C','G','Am','F'];
  const bass=['5','6','5','4'];
  const pick=(beat,sequence,strengths)=>[...sequence].forEach((s,i)=>
    actions.push(stroke(beat+i/2,s,strengths[i])));
  const change=(beat,name)=>actions.push({...shape(beat,name),
    ...(beat===12 || beat===28 ? {letRing:[1],lift:[3]} : {})});
  for (const [i,name] of phrase.entries()) {
    change(i*4,name);
    pick(i*4,bass[i]+'3231323',[.414,.33,.405,.30,.41,.358,.388,.31]);
    // On the more present answering notes, use a second recording at the
    // same fret. Keep playback strength independent from the take choice.
    actions.at(-7).layer=.55;
    actions.at(-3).layer=.55;
  }
  // [beat, strings, weight, sweep ms, placement ms, release after beats].
  // A short low brush and a high reply, then a pickup. Let the G breathe
  // across beat three. Open up the Am and draw back into the held F.
  const phrases=[
    [[0,'543',.49,17,0,.89],[1,'4321',.55,24,11,.36],[1.5,'12',.36,10,24],
      [2.5,'123',.41,17,-9],[3,'321',.51,18,15,.67]],
    [[0,'65',.54,10,-5,.82],[.75,'123',.34,16,-5],[1,'4321',.58,22,10,.47],
      [1.5,'123',.40,16,26],[2.5,'12',.38,10,-14],[3,'432',.53,18,12,.72]],
    [[0,'5432',.6,21,-4,.85],[.5,'12',.36,11,19],[1,'4321',.63,18,6,.39],
      [1.5,'123',.43,18,10],[2,'54',.48,10,-8,.7],[2.5,'123',.41,17,15],
      [3,'4321',.60,23,16,.64]],
    [[0,'4321',.55,28,1,.9],[1,'321',.49,22,14],[1.5,'12',.36,14,28],
      [2,'43',.415,14,4,.86],[2.5,'123',.365,20,18]]
  ];
  for (const [i,bar] of phrases.entries()) {
    const beat=16+4*i;
    change(beat,phrase[i]);
    for (const [offset,order,v,spread,place,hold] of bar)
      actions.push({...stroke(beat+offset,order,v,spread),brush:true,place,hold,layer:v>.4 ? .57 : .36});
  }
  change(32,'F');
  actions.push(stroke(32,'4321',.41,39),stroke(34,'3',.34));
  change(36,'Fm');
  // The next full Fm begins after a long ring. Use a light contact here
  // so only the A moves before the second half of bar ten.
  actions.push(stroke(36,'3',.275),{...stroke(38,'4321',.36,44),contactMs:9});
  change(40,'C');
  actions.push(stroke(40,'54321',.52,36));
  pick(42,'1323',[.43,.32,.38,.3]);
  change(44,'G');
  pick(44,'6323',[.44,.32,.39,.29]);
  actions.push(stroke(46,'65432',.41,35),
    {...stroke(47,'5',.38),fret:0},{...stroke(47.5,'5',.43),fret:2});
  if (ending) actions.push(shape(48,'C'),stroke(48,'54321',.51,45));
  return {title:'A to A♭',bars:12,tempo:76,kind:'acoustic',ending,actions,returnGrip:grips.C,carry:[3]};
}

// The performance has its own pulse and voicings. Do not stretch or
// rearticulate individual strokes. Keep the chart marks for the four bars.
export function performedStudy(options) {
  const study=acousticStudy(options);
  const actions=study.actions.filter(a=>!a.brush);
  const start=actions.findIndex(a=>a.beat===16);
  // The B string's C stays fretted while the recorded thumb starts the bar.
  // Release that last common tone as the player brushes it again.
  actions.splice(start+1,0,{beat:16,phrase:'03_SS3-98-C_comp_mic'},rest(16.5));
  return {...study,tempo:98,actions};
}

// Gesture transcription from GuitarSet 03_SS3-98-C_comp, bars 1–3 and 13.
// Quarter position, direction/register, contact intervals from the first
// string (ms), and written accent. Ambiguous/reversed detections are resolved
// into playable sweeps. Leave the last part of bar four for the return.
const gestures=[
  [[0,'bass',[0],.42],[.47,'bass',[0,20,37,57,72],.51],
   [1.25,'up',[0,11,16],.35],[1.45,'bass',[0,24,40],.44],
   [1.96,'bass',[0,25,39,48],.56],[2.77,'up',[0,9,15],.39],
   [3,'high',[0,11],.33],[3.32,'inside',[0,14],.30],[3.51,'up',[0,9],.29]],
  [[0,'bass',[0,13],.49],[.49,'high',[0,12,30,40,48],.55],
   [1.32,'up',[0,11,15],.34],[1.50,'bass',[0,25,43],.44],
   [2.02,'inside',[0,13,26,32],.56],[2.82,'up',[0,13,22],.36],
   [3.31,'back',[0,26,43],.42],[3.58,'high',[0,12],.36]],
  [[.03,'bass',[0,22,46],.51],[.51,'high',[0,11,23,31],.59],
   [1.27,'up',[0,23],.36],[1.52,'bass',[0],.42],
   [2.02,'high',[0,28,40,50],.53],[2.80,'up',[0,12,16],.32],
   [3.30,'back',[0,19],.39],[3.48,'high',[0,15,28],.43],[3.75,'back',[0,18],.30]],
  [[.04,'bass',[0,12],.46],[.50,'high',[0,29,37,49],.50],
   [1.26,'up',[0,19,24],.35],[1.99,'bass',[0,18,47,62],.46],
   [2.77,'up',[0,17,33],.32],[3.28,'back',[0,19,27],.29]]
];
export const chordChoices=['C','G','Am','F','Em','D','Dm','A','E','Am7','Fmaj7','Dm7','Fm','G7','G7sus4','C/E','Em7/B'];

export function editableStudy({chords=['C','G','Am','F'],tempo=76,loopOnly=false,ending=false}={}) {
  if (chords.length!==4 || !chords.every(c=>chordChoices.includes(c))) throw Error('Expected four playable chords');
  const score=acousticStudy({ending});
  const actions=loopOnly?[]:score.actions.filter(a=>a.beat<16);
  for(const [bar,name] of chords.entries()) {
    const start=(loopOnly?0:16)+4*bar;
    actions.push(shape(start,name));
    const strings=[...'654321'].filter((s,i)=>grips[name][i]!=='x');
    for(const [offset,kind,times,v] of gestures[bar]) {
      const group=kind==='bass'?strings:kind==='up'?strings.slice().reverse():
        kind==='back'?strings.slice(0,-1).reverse():
        kind==='inside'?strings.slice(1):strings.slice(-times.length);
      const order=group.slice(0,times.length).join('');
      const travel=times.slice(0,order.length);
      actions.push({...stroke(start+offset,order,v),travel,layer:v>=.46 ? .56 : .36});
    }
  }
  if (!loopOnly) {
    actions.push(...score.actions.filter(a=>a.beat>=32));
    return {...score,tempo,actions};
  }
  const returnGrip=grips[chords[0]];
  const carry=[0,1,2,3,4,5].filter(s=>returnGrip[s]!=='x' && returnGrip[s]===grips[chords[3]][s]);
  return {...score,tempo,actions,bars:4,ending:false,returnGrip,carry};
}

// A descending thumb line under a high E, a borrowed minor iv, and a suspended
// dominant. Leave the last half beat for the player on the way back to C.
export function porchLight({ending=false,answer=false}={}) {
  const actions=[];
  const bar = (i,name,...notes) => {
    const start=(i-1)*4;
    actions.push(shape(start,name));
    for (const note of notes) {
      const a=Array.isArray(note)?stroke(...note):note;
      actions.push({...a,beat:start+a.beat});
    }
  };
  bar(1,'C',[0,'51',.59,3],[.5,'3',.38],[1,'2',.48],[1.5,'1',.54],
    [2,'4',.49],[2.5,'32',.45,9],[3.5,'12',.39,12]);
  bar(2,'Em7/B',[0,'5',.55],[.5,'4',.37],[1,'321',.54,20],
    [2,'4',.47],[2.5,'2',.42],...(answer?[[3,'1',.47],[3.5,'3',.35]]:[]));
  bar(3,'Am7',[0,'53',.63,4],[.5,'2',.41],[1,'1',.56],[1.75,'3',.38],
    [2,'4',.51],[2.5,'123',.48,25],[3.5,'2',.38]);
  bar(4,'Fmaj7',[0,'4321',.62,28],[1.5,'3',.51],[2,'4',.49],
    ...(answer?[[2.5,'2',.49],[3,'1',.57]]:[[2.5,'12',.43,12]]),rest(3.65));
  bar(5,'Dm7',[0,'41',.68,4],[.5,'3',.46],[1,'2',.55],[1.5,'1',.57],
    [2,'4321',answer ? .82 : .73,18],[2.75,'12',.5,12],[3.5,'3',.58]);
  bar(6,'Fm',[0,'43',.7,13],[.5,'2',.46],[1,'1',.58],[1.5,'3',.56],
    [2,'432',.58,24],[3,'2',.39]);
  bar(7,'C/E',[0,'63',.56,6],[.5,'2',.43],[1,'1',.52],[1.5,'3',.35],
    [2,'5',.48],[2.5,'321',.46,23],[3.5,'2',.38]);
  bar(8,'G7sus4',[0,'62',.52,5],[.5,'4',.38],[1,'321',.5,20],
    shape(2,'G7'),[2,'2',.51],[2.5,'3',.37],
    ...(ending?[shape(3,'C'),[3,'54321',.52,38]]:[[3,'6',.43],[3.5,'4',.34]]));
  return {title:'Porch Light', bars:8,tempo:82,kind:'acoustic',ending,actions};
}

// Fable's study 5. A hold occupies time without striking the chord again.
export function heavyRiff({ending=false}={}) {
  const a='E5 m m m G5 m m m', b='E5 m m A5 - m G5 -';
  const lines=[a,b,a,'C5 - - - D5 - - r',a,b,'E5 m m m','C5 r D5 r E5 - - -'];
  const actions=[];
  for (const [bar,line] of lines.entries()) {
    for(const [slot,symbol] of line.split(' ').entries()) {
      const beat=bar*4+slot/2;
      if (symbol==='-') continue;
      if (symbol==='r') { actions.push(rest(beat)); continue; }
      if (symbol==='m') {
        actions.push(stroke(beat,'6',slot%2 ? .66 : .76,0,slot%2 ? .91 : .88));
      } else {
        actions.push(shape(beat,symbol),stroke(beat,grips[symbol][0]==='x'?'543':'654',.9,4));
      }
    }
    if(bar===6) for(let i=0;i<8;i++) actions.push(stroke(26+i/4,'6',.72+i*.013-(i%2)*.09,0,.97-i*.023));
  }
  return {title:'Heavy riff', bars:8,tempo:100,kind:'heavy',ending,actions};
}
