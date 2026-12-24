// Window Seat. Four groups of eight bars. Each row represents four beats.
// A bar can hold one chord or two half-bar chords. No implicit cadences.
export const chart={
  version:1,id:'window-seat',title:'Window Seat',tempo:90,
  sections:[
    {name:'Theme',phrase:'A',bars:[
      'Cmaj9','Am9','Dm9','G13','Cmaj9/E','Fmaj9',['Cmaj9/G','A7b9'],['Dm9','G13']]},
    {name:'Your melody',phrase:'A2',bars:[
      'Cmaj9','A7b9','Dm9','G13','Cmaj9/E',['Fmaj9','Fm6'],['Cmaj9/G','A7b9'],['Dm9','G13']]},
    {name:'Bridge',phrase:'B',bars:[
      'Fmaj9',['Em7','A7b9'],'Dm9','G13','Em9','Am9','Dm9','G7b9']},
    {name:'Your chords',phrase:'A3',bars:[
      'Cmaj9','Am9','Dm9','G13','Cmaj9/E',['Fmaj9','Fm6'],['Dm9','G13'],'C6/9']}
  ]
};

export const pc=n=>(n%12+12)%12;
const names='C Db D Eb E F Gb G Ab A Bb B'.split(' ');
const pitch=label=>pc('C D EF G A B'.indexOf(label[0])+(label[1]==='b'?-1:label[1]==='#'?1:0));
// First select the three piano notes that identify this chord over bass.
// No upper extensions disappear when the texture goes quiet.
const colours={
  'maj9':[4,11,14],'m9':[3,10,14],'7b9':[4,10,13],'13':[4,10,21],
  '6/9':[4,9,14],'m6':[3,7,9],'7':[4,7,10],'maj7':[4,7,11],
  'm7':[3,7,10],'m7b5':[3,6,10],'9':[4,10,14],'':[0,4,7],'m':[0,3,7]
};
export function chord(text,transpose=0){
  const match=typeof text==='string'&&/^([A-G][b#]?)(maj9|m9|7b9|13|6\/9|m6|7|maj7|m7|m7b5|9|m)?(?:\/([A-G][b#]?))?$/.exec(text);
  if(!match||!Number.isInteger(transpose))throw Error('Unsupported chord '+text);
  const [,tonic,quality='',slash]=match;
  const root=pc(pitch(tonic)+transpose),bass=slash?pc(pitch(slash)+transpose):root;
  const guide=colours[quality].map(n=>pc(n+root));
  const tones=[...new Set([root,...guide,pc(root+(quality==='m7b5'?6:7))])];
  const name=transpose?names[root]+quality+(slash?'/'+names[bass]:''):text;
  return {name,root,bass,guide,tones,quality};
}

export function changes(song=chart,transpose=0){
  if(song.version!==1||!Number.isFinite(song.tempo)||song.tempo<72||song.tempo>160)
    throw Error('Unsupported chart version or tempo');
  if(song.sections.length!==4)throw Error('Expected four sections');
  return song.sections.flatMap(({name,phrase,bars},section)=>{
    if(bars.length!==8)throw Error('Expected eight bars per section');
    return bars.flatMap((row,index)=>{
      const bar=8*section+index+1;
      const line=Array.isArray(row)?row:[row];
      if(![1,2].includes(line.length))throw Error('Unsupported chord count in bar '+bar);
      const beats=4/line.length;
      return line.map((s,j)=>({bar,index,section:name,phrase,beat:bar*4+j*beats,
        beats,part:j,...chord(s,transpose)}));
    });
  });
}
