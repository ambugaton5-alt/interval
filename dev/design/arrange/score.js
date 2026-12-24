// Portable score. Pitch classes are relative to the tonic, including slash basses.
// Every view, the sound engine and MIDI export read the same metrical grid.
const copy = x => JSON.parse(JSON.stringify(x));
const mod = n => (n%12+12)%12;
const clamp = (x,min,max) => Math.max(min,Math.min(max,x));
const pitches = 'C Db D Eb E F Gb G Ab A Bb B'.split(' ');
const sharps = 'C C# D D# E F F# G G# A A# B'.split(' ');
const pretty = str => str.replaceAll('#','♯').replaceAll('b','♭').replaceAll('dim','°');
function names(s){
  const major=mod(s.key+(s.minor?3:0));
  if(major===0)return 'C C# D Eb E F F# G Ab A Bb B'.split(' ');
  if(major===6)return s.minor?'C Db D Eb E F Gb G Ab A Bb Cb'.split(' '):'C C# D D# E E# F# G G# A A# B'.split(' ');
  return [1,3,5,8,10].includes(major) ? pitches : sharps;
}
// Spell the third of F minor as A-flat even if a neighbouring chord uses G-sharp.
function toneNames(s,c){
  const alphabet='CDEFGAB',natural=[0,2,4,5,7,9,11];
  const root=alphabet.indexOf(pitch(s,c.r)[0]);
  return qualities[c.q].map((offset,i)=>{
    const distance=i===0?0:i===1?({sus2:1,sus4:3,'5':4}[c.q]??2):i===2?4:i===3?({add9:8,'6':5,m6:5}[c.q]??6):8;
    const letter=(root+distance)%7,pc=mod(s.key+c.r+offset),diff=mod(pc-natural[letter]);
    return diff===0?alphabet[letter]:diff===1?alphabet[letter]+'#':diff===11?alphabet[letter]+'b':names(s)[pc];
  });
}
const pitch = (s,n) => names(s)[mod(s.key+n)];
const qualities = {
  '':[0,4,7],m:[0,3,7], '7':[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],
  '6':[0,4,7,9],m6:[0,3,7,9],sus2:[0,2,7],sus4:[0,5,7],add9:[0,4,7,14],
  '9':[0,4,7,10,14],maj9:[0,4,7,11,14],m9:[0,3,7,10,14],
  dim:[0,3,6],dim7:[0,3,6,9],m7b5:[0,3,6,10],aug:[0,4,8],'5':[0,7]
};
const qualityNames = {'':'Major',m:'Minor','5':'Power','7':'Dominant 7',maj7:'Major 7',m7:'Minor 7',dim:'Diminished',aug:'Augmented'};
const patchName=(v,i)=>v.voice==='custom'?v.patch.name:voices[i][v.voice];
const chord = (r=0,q='',b=null) => ({r,q,b});
function symbol(s,c) {
  return c===null?'–':pitch(s,c.r)+c.q+(c.b===null?'':'/'+pitch(s,c.b));
}
const label = (s,c) => pretty(symbol(s,c));
const signed = (s,c) => {
  if(c===null)return 'Rest';
  const name = n => pretty(pitch(s,n)).replace('♯',' sharp').replace('♭',' flat');
  return name(c.r)+' '+(qualityNames[c.q]||c.q)+(c.b===null?'':' over '+name(c.b));
};
function degree(c) {
  if(!c)return '–';
  let word = ['I','♭II','II','♭III','III','IV','♯IV','V','♭VI','VI','♭VII','VII'][c.r];
  if(/^(m(?!aj)|dim)/.test(c.q))word=word.toLowerCase();
  return word+(c.q.startsWith('dim')?'°':c.q==='m7b5'?'ø':'');
}
function padSet(minor) {
  const list = minor ? [[0,'m'],[2,'dim'],[3],[5,'m'],[7,'m'],[8],[10],[7,'7']]
                     : [[0],[2,'m'],[4,'m'],[5],[7],[9,'m'],[11,'dim'],[5,'m']];
  return list.map(a=>chord(...a));
}
function parse(s,token){
  if(token==='-'||token==='–')return null;
  const m=token.replaceAll('♭','b').replaceAll('♯','#').replace('°','dim').match(/^([a-gA-G][#b]?)([^/]*)(?:\/([a-gA-G][#b]?))?$/);
  const root = n => mod('C D EF G A B'.indexOf(n[0].toUpperCase())+(n[1]==='b'?-1:n[1]==='#'?1:0)-s.key);
  if(!m||!Object.hasOwn(qualities,m[2]))throw Error('Check “'+token+'”. Try Fm, D7 or G/B.');
  return chord(root(m[1]),m[2],m[3]?root(m[3]):null);
}
function sequence(s,text){
  const tokens = text.trim().replace(/\s*,\s*/g,',').split(/[\s|]+/);
  if(!text.trim()||tokens.length>64)throw Error('Enter 1–64 bars.');
  return tokens.map(t=>{
    const changes=t.split(',');
    if(changes.length>4)throw Error('Use up to four chords in a bar.');
    return changes.map(c=>parse(s,c));
  });
}
const progressions = [
 ['Open road','C G Am F'],['Turnaround','C Am Dm7 G7'],['Borrowed minor','C F Fm C'],
 ['Two–five–one','Dm7 G7 Cmaj7 Cmaj7'],['Descending bass','C G/B Am Am/G F C/E Dm7 G7'],
 ['Soul changes','Fmaj7 Em7 Am7 Dm7,G7'],['Twelve-bar blues','C7 F7 C7 C7 F7 F7 C7 C7 G7 F7 C7 G7'],
 ['Minor descent','Cm Bb Ab G7'],['Minor resolution','Dm7b5 G7 Cm7 Cm7'],['Modal vamp','Cm7 F7 Cm7 F7']
];
const patterns = progressions.map(([name,v])=>({name,chords:sequence({key:0},v)}));
const meters = {
  '4/4':{beats:4,unit:4},'3/4':{beats:3,unit:4},'6/8':{beats:2,unit:6},'5/4':{beats:5,unit:4}
};
const unit = s => meters[s.meter].unit;
const lengthOf = s => meters[s.meter].beats*unit(s);
const tail = s => unit(s)===6?6:8;
const startOf = (s,count,i) => Math.round(i*lengthOf(s)/count);
function stepAt(s,step){
  const n = Math.floor(step);
  return (step+(n%2===1?2*(s.swing/100-.5):0))/unit(s);
}
const tracks = ['Keys','Guitar','Bass','Drums'];
const voices = [
  {ep:'Electric piano',strings:'Strings',organ:'Organ',sine:'Soft bell'},
  {acoustic:'Steel string',electric:'Clean electric',pluck:'Synth pluck'},
  {bass:'Finger bass',sub:'Sub bass',pulse:'Saw bass'},
  {virtuosity:'Studio kit',lofi:'Lo-fi kit'}
];
const lanes = {H:'Hi-hat',O:'Open hat',S:'Snare',K:'Kick',T:'High tom',F:'Floor tom',C:'Crash'};
const parts = [
  {Hold:'1000000000000000',Pulse:'1000100010001000',Offbeat:'0010001000100010',Ripple:'2030403020304030',Answer:'1000001000100000'},
  {Picking:'2030403020304030',Strum:'1000102010201020',Upstroke:'0020002000200020',Chop:'0000100000001000',Ring:'1000000000000000'},
  {Anchor:'1000000010000000',Walk:'1000200030004000',Bounce:'1000003010000040',Drive:'1010101010101010',Octaves:'1040104010401040'}
];
const articulations = [
  ['Rest','Chord','Root','Third','Fifth'],['Rest','Strum','Low','Middle','High'],['Rest','Root','Third','Fifth','Octave']
];
const beats = {
  'Backbeat':{H:'2010101020101010',S:'0000200000002000',K:'2000001010000000'},
  'Half time':{H:'2010101020101010',S:'0000000020000000',K:'2000001000100000'},
  'Four on the floor':{H:'0010001000100010',S:'0000200000002000',K:'2000100020001000',O:'0000000000000010'},
  'Side step':{H:'2010101120101010',S:'0000200100002010',K:'2001000000100000'},
  'Slow burn':{H:'1000100010001000',S:'0000100000001000',K:'2000000000100000'},
  'Six eight':{H:'201010201010',S:'000000200000',K:'200000000010'}
};
const fills = {
  'Snare pick-up':{H:'10100000',K:'10000000',S:'00002011'},
  'Down the toms':{S:'21000000',T:'00110000',F:'00002012',K:'10000000'},
  'Crescendo':{S:'10101122',K:'10001000',F:'00000002'},
  'Crash & kick':{K:'10002000',C:'00002000',S:'00010000'},
  'Break':{}
};
const resize = (arr,n) => Array.from({length:n},(_,i)=>Number(arr[i%arr.length]||0));
function rhythm(s,name,fill=false) {
  const src=(fill?fills:beats)[name]||{};
  const n=fill?tail(s):lengthOf(s);
  return {name,rows:Object.fromEntries(Object.keys(lanes).map(id=>[id,resize(src[id]||'0',n)]))};
}
function part(s,i,name) {return {name,steps:resize(parts[i][name]||'0',lengthOf(s))}}
const ensembles = {
  'Home studio':[['ep','Hold'],['acoustic','Picking'],['bass','Bounce'],['virtuosity','Backbeat']],
  'Night shift':[['ep','Answer'],['electric','Chop'],['sub','Octaves'],['lofi','Side step']],
  'Wide strings':[['strings','Hold'],['acoustic','Strum'],['bass','Anchor'],['virtuosity','Slow burn']],
  'After dark':[['organ','Offbeat'],['electric','Ring'],['pulse','Drive'],['lofi','Four on the floor']]
};
function section(s,name,chords,groove='Backbeat',fill=null){
  const bars=chords.map(changes=>({chords:copy(changes),fill:null}));
  if(fill)bars.at(-1).fill=rhythm(s,fill,true);
  return {name,bars,beat:rhythm(s,groove),parts:['Hold','Picking','Bounce'].map((p,i)=>part(s,i,p)),muted:[false,false,false,false]};
}
function initial(blank=false){
  const s={title:blank?'Untitled':'Copper Street',tempo:96,key:0,minor:false,meter:'4/4',swing:50,room:17,
    band:ensembles['Home studio'].map(([voice],i)=>({voice,level:[78,68,78,68][i],tone:[78,84,67,91][i],on:true}))};
  if(blank)s.sections=[section(s,'Verse',[[null],[null],[null],[null]])];
  else {
    s.sections=[
      section(s,'Verse',sequence(s,'C F Am G'),'Backbeat','Snare pick-up'),
      section(s,'Chorus',sequence(s,'F G Em7 Am'),'Four on the floor','Down the toms'),
      section(s,'Bridge',sequence(s,'Dm7 G7 Fm Cmaj7'),'Half time')
    ];
    s.sections[1].parts[1]=part(s,1,'Strum');
    s.sections[1].parts[2]=part(s,2,'Drive');
    s.sections[2].parts[0]=part(s,0,'Answer');
  }
  return s;
}
function changeMeter(s,meter){
  if(meter===s.meter)return;
  s.meter=meter;
  for(const sec of s.sections){
    for(const p of sec.parts)p.steps=resize(p.steps,lengthOf(s));
    for(const r of [sec.beat,...sec.bars.map(b=>b.fill).filter(Boolean)]) {
      const n=r===sec.beat?lengthOf(s):tail(s);
      for(const id of Object.keys(lanes))r.rows[id]=resize(r.rows[id],n);
    }
  }
}
function hit(sec,bar,lane,step) {
  const beat=sec.beat.rows[lane],f=bar.fill?.rows[lane];
  const offset=f?step-beat.length+f.length:-1;
  return offset>=0 ? f[offset] : beat[step];
}
function linear(s) {
  return s.sections.flatMap((sec,si)=>sec.bars.map((bar,bi)=>({sec,si,bar,bi})));
}
function notes(c,i){
  const root = (i===2 ? c.b??c.r:c.r);
  return qualities[c.q].map(d=>root+d);
}
function voicing(s,c,i=0){
  const pcs=notes(c,i).map(d=>mod(s.key+d));
  if(i===2)return [24+mod(pcs[0]+8)+4];
  const floor=i===1?48:53;
  return pcs.map(d=>floor+mod(d-floor)).sort((a,b)=>a-b);
}
function planBar(s,sec,bar){
  const out=[],n=lengthOf(s),changes=bar.chords;
  const emit=(track,step,note,duration,gain,delay=0)=>out.push({track,step,note,duration,gain,delay});
  for(let step=0;step<n;step++){
    for(const lane of Object.keys(lanes)){
      const v=hit(sec,bar,lane,step);
      if(v){
        const weight=({H:.265,O:.34,C:.51,S:.80,K:.98,T:.87,F:.84})[lane];
        const lift=lane==='H'&&step%unit(s)!==0?.72:1;
        emit(3,step,lane,lane==='H'?.14:1.3,(v===2?1:.68)*weight*lift);
      }
    }
  }
  changes.forEach((c,idx)=>{
    if(!c)return;
    const from=startOf(s,changes.length,idx),to=startOf(s,changes.length,idx+1);
    sec.parts.forEach(({steps},i)=>{
      const chordNotes=voicing(s,c,i);
      const starts=[];
      for(let k=from;k<to;k++) if(steps[k])starts.push(k);
      // Permit a written rest in a custom pattern. Presets sustain through chord changes.
      if(steps.some(Boolean)&&steps[from]===0&&from>0&&sec.parts[i].name!=='Custom')starts.unshift(from);
      starts.forEach((k,j)=>{
        const v=steps[k]||1;
        const limit=starts[j+1]??to;
        const span=(stepAt(s,limit)-stepAt(s,k))*60/s.tempo;
        const duration=span*(i===2?.85:i===1?.94:.96);
        const weight=(k%unit(s)===0?1:.84);
        if(i===2){
          const bass=chordNotes[0],offset=[0,0,qualities[c.q][1],qualities[c.q][2]??7,12][v];
          const target=v===1||v===4?bass+offset:bass+mod(c.r-(c.b??c.r)+offset);
          emit(2,k,target,duration,.74*weight);
        } else if(v>1){
          const pos=v-2;
          const midi=i===1?chordNotes[pos%chordNotes.length]:48+mod(s.key+c.r)+(qualities[c.q][pos]??7);
          emit(i,k,midi,duration,(i===1?.52:.54)*weight);
        } else {
          chordNotes.forEach((m,l)=>emit(i,k,m,duration,(i===1?.56:.7)*weight/Math.sqrt(chordNotes.length),i===1?.012*l:.003*l));
        }
      });
    });
  });
  return out.sort((a,b)=>a.step-b.step||a.delay-b.delay);
}
