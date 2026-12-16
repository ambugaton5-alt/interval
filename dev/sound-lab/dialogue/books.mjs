import {harmony} from '../tidal/chart.mjs';
import {frameClock} from '../openings/score.mjs';

// Each four-bar sentence contains a written proposal and a landing.
// The intervening bar belongs to the improviser. Texts use scientific
// pitch notation, then onset and length in sixteenths, then touch.
const titles={pop:'Out of Frame',soul:'Late Checkout',prog:'Parallax'};
const bpm={pop:112,soul:84,prog:120};
const books={
  pop:[
    ['intro','Fadd9 C/E Dm7 Bbmaj7','A4.0.5.73 C5.6.3.66 G4.10.5.69 | G4.0.6.66 E4.6.6.62 | D4.5.2.57 F4.8.6.69'],
    ['verse','Dm7 Bbmaj7 F C/E','F4.2.3.62 A4.5.4.68 G4.10.5.64 | F4.0.5.64 D4.6.6.58 | C4.6.3.54 E4.10.5.66'],
    ['verse','Dm7 Bbmaj7 F/A C','F4.2.3.64 A4.5.4.7 G4.10.4.62 | F4.0.3.68 A4.4.3.69 D5.8.5.78 | C5.4.4.69 G4.9.5.63'],
    ['lift','Gm7 Am7 Bbmaj7 C','D4.0.3.62 F4.4.2.58 G4.6.6.76 | E4.0.3.68 G4.4.2.64 A4.6.7.77 | G4.0.4.69 E4.5.3.54 G4.13.2.69'],
    ['hook','Fadd9 C/E Dm7 Bbmaj7','A4.0.5.88 C5.6.3.81 G4.10.6.79 | G4.0.3.74 E4.4.6.79 D4.11.2.58 | D4.2.3.63 F4.6.8.79'],
    ['hook','F/A C Dm7 Bbadd9','A4.0.5.86 C5.6.3.78 G4.10.5.73 | C5.0.3.76 D5.4.2.68 E5.6.6.85 | D5.0.5.78 C5.6.3.72 F4.10.5.75'],
    ['break','Gm9 Dm7 Bbmaj7 Bbm6','A4.2.4.51 G4.6.5.64 D4.12.3.49 | F4.0.9.6 | Db4.4.4.58 F4.9.5.62'],
    ['return','Fadd9 C/E Dm7 Bbmaj7','A4.0.5.9 C5.6.3.79 G4.10.5.77 | G4.0.3.79 E4.4.6.8 D4.11.2.61 | D4.2.3.63 F4.6.7.79'],
    ['return','F/A A7 Dm7 Bbadd9','A4.0.5.88 C5.6.3.79 F5.10.5.86 | E5.0.5.86 C#5.6.6.79 | D5.0.4.78 C5.5.3.66 F4.10.5.72'],
    ['outro','Gm7 Bbm6 F/C Fadd9','D4.0.5.7 F4.6.3.61 A4.10.4.66 | Db4.0.5.67 F4.6.5.6 | F4.0.13.71']
  ],
  soul:[
    ['intro','Dm9 G13 Cmaj9 A7b9','A4.3.2.61 C5.5.4.68 E5.11.4.73 | D5.1.3.68 B4.6.6.61 | Bb4.6.2.57 A4.9.4.66'],
    ['verse','Dm9 G13 Cmaj9 Am9','F4.3.3.65 A4.7.2.56 C5.10.4.71 | B4.1.3.56 A4.5.2.54 G4.7.5.69 | E4.7.2.53 G4.10.4.6'],
    ['verse','Dm9 G13 Em7 A7b9','F4.3.3.68 A4.7.2.56 C5.10.4.7 | B4.1.3.6 D5.5.2.57 E5.7.6.74 | C#5.3.3.64 Bb4.7.3.54 A4.11.3.67'],
    ['lift','Gm9 C13 Fmaj9 E7b9','Bb4.0.5.68 A4.7.3.63 G4.11.3.58 | E4.0.4.68 G4.6.2.58 A4.9.4.71 | G#4.1.5.63 B4.8.4.68'],
    ['hook','Am9 D9 Gm9 C13','C5.0.4.81 E5.5.2.7 B4.8.6.79 | A4.1.4.73 F#4.6.5.62 | E4.3.2.57 G4.6.2.6 A4.9.5.72'],
    ['hook','Fmaj9 Em7 A7b9 Dm9','A4.0.4.74 C5.5.2.65 E5.8.6.84 | D5.1.3.72 B4.5.2.6 G4.9.4.64 | F4.3.3.63 E4.7.2.55 D4.10.5.64'],
    ['break','Bbmaj9 Am7 Gm9 A7b9','D5.2.5.64 C5.8.3.61 A4.12.3.58 | G4.2.7.57 | Bb4.3.3.63 A4.7.5.62'],
    ['return','Am9 D9 Gm9 C13','C5.0.4.82 E5.5.2.7 B4.8.5.8 | A4.1.4.74 F#4.6.5.65 | E4.3.2.59 G4.6.2.63 A4.9.5.75'],
    ['return','Fmaj9 Em7b5 A7b9 Dm9','A4.0.4.76 C5.5.2.68 E5.8.6.87 | D5.1.3.72 Bb4.5.2.59 G4.9.4.66 | F4.3.3.59 E4.7.2.56 D4.10.5.7'],
    ['outro','G13 Gm9 C13 Fmaj9','B4.3.2.64 D5.5.4.7 E5.11.3.75 | Bb4.3.3.64 D5.7.5.71 | A4.0.11.7']
  ],
  prog:[
    ['intro','Em9 Cmaj7 Gadd9 D/F#','E4.0.3.68 B4.4.5.72 F#4.11.3.63 | G4.0.5.65 E4.6.5.58 | A4.6.4.62 F#4.11.4.58'],
    ['verse','Em7 D/E Cmaj7 B7','E4.0.3.79 B4.4.4.83 F#4.10.3.7 | A4.0.5.73 F#4.6.4.66 | D#4.0.5.68 F#4.6.3.61 B3.10.3.67'],
    ['verse','Em7 D/E Am9 Cmaj7','E4.0.3.81 B4.4.4.86 F#4.10.3.7 | A4.0.3.74 D5.4.3.83 A4.8.3.64 | G4.0.5.66 B4.6.3.69 E4.10.3.71'],
    ['lift','Am9 Bm7 Cmaj7 D','C4.0.3.68 E4.4.2.57 B4.6.7.79 | D4.0.3.71 F#4.4.2.6 A4.6.6.8 | D5.0.5.78 A4.6.4.72 F#4.12.3.67'],
    ['hook','Gadd9 D/F# Em9 Cmaj7','B4.0.5.87 D5.6.5.81 A4.12.4.76 | F#4.0.3.7 A4.4.2.63 D5.6.7.82 | C5.0.4.72 B4.6.3.67 G4.10.5.69'],
    ['hook','G/B D Em7 B7','B4.0.5.87 D5.6.5.82 G5.12.3.9 | F#5.0.4.85 D5.6.5.74 | D#5.0.5.71 F#5.6.4.74 B4.12.3.69'],
    ['break','Em7 Fmaj7 Em7 D/E','E3.0.3.81 B3.4.4.85 F#3.10.3.64 | F3.0.3.8 C4.4.4.87 G3.10.2.68 | F#3.0.3.69 A3.4.4.71 D4.10.3.82'],
    ['break','Cmaj7 D Em7 B7','E3.0.3.79 G3.4.4.73 B3.10.3.81 | F#3.0.3.76 A3.4.4.78 D4.10.2.71 | D#4.0.4.78 F#4.6.3.74 B4.10.3.83'],
    ['lift','Cmaj7 D Em7 D/F#','E4.0.3.58 G4.4.3.61 B4.10.5.69 | A4.0.4.68 D5.6.6.79 | F#4.0.3.66 A4.4.2.62 D5.6.7.86'],
    ['return','Gadd9 D/F# Em9 Cmaj7','B4.0.5.88 D5.6.5.84 A4.12.4.78 | F#4.0.3.74 A4.4.2.68 D5.6.7.84 | C5.0.4.78 B4.6.3.69 G4.10.5.73'],
    ['return','G/B D Cmaj7 Cmadd9','B4.0.5.89 D5.6.5.83 G5.12.3.91 | F#5.0.4.82 A5.6.5.92 | Eb5.0.5.8 D5.6.3.71 G4.10.5.7'],
    ['outro','G/D D/F# Cmaj7 Em9','G4.0.4.69 B4.6.4.74 D5.12.3.76 | A4.0.4.68 F#4.6.4.62 | E4.0.11.64']
  ]
};

export const styles=Object.keys(books);
const arc={intro:.34,verse:.49,lift:.68,hook:.81,break:.39,return:.94,outro:.51};
const pitch=t=>12*(+t.at(-1)+1)+'C D EF G A B'.indexOf(t[0])+(t.includes('#')?1:t.includes('b')?-1:0);

export function book(style,{rate=48000,transpose=0}={}){
  const tempo=bpm[style],title=titles[style],rows=books[style];
  if(!styles.includes(style))throw Error('Unknown book');
  const clock=frameClock([{beat:0,bpm:tempo}],rate);
  const bars=[],calls=[];
  let beat=4;
  for(const [phrase,[section,symbols,line]] of rows.entries()){
    const seven=style==='prog'&&['verse','break'].includes(section);
    const group=seven?[3,2,2]:[2,2,2,2],width=seven?14:16;
    const start=beat;
    const guest=phrase===2||phrase===5||section==='return'||section==='break'&&phrase===6;
    const parts=line.split(' | ');
    for(const [j,name] of symbols.split(' ').entries()){
      const bar=bars.length+1;
      const index=j+(rows[phrase-1]?.[0]===section?4:0);
      const size=index>=4||rows[phrase+1]?.[0]===section?8:4;
      const energy=section==='break'&&seven?.73:arc[section]+(index>=4?.04:0);
      const b={bar,style,beat,group,width,section,index,size,energy,phrase,
        chord:harmony(name,transpose),guest:guest&&j<=1};
      if(j===2)b.listenFrom=start;
      bars.push(b);
      if(j!==2)for(const text of parts[j===3?2:j].split(' ')){
        const [note,s,len,velocity]=text.split('.');
        const slot=Number(s),d=Number(len)-.26,v=Number('0.'+velocity);
        const ms=style==='soul'?(slot%2?24:13):slot%4===0?1:6;
        if(slot+d>width||!Number.isFinite(v))throw Error(text);
        calls.push({id:'call/'+bar+'/'+slot,bar,slot,d,v,role:'lead',kind:'call',
          beat:beat+slot/4+ms*tempo/60000,n:pitch(note)+transpose,art:d>=5?'sing':'picked'});
      }
      beat+=width/4;
    }
  }
  const frames=clock(beat)+2*rate;
  const cues=bars.map((b,i)=>{
    const next=bars[i+1];
    const direction=!next?'Let the last chord ring.':b.guest?
      (b.index%4===0?'Your turn. Play a two-bar idea.':'Finish your phrase here.'):
      next.guest?'Take the lead next bar.':b.index%4===2?
      (bars[i-1].guest?'Leave a bar of space.':style==='soul'?'Listen for the electric piano.':'Listen for the piano.') :
      next.width!==b.width?next.width===14?'Count 3 + 2 + 2 next bar.':'Back to four next bar.':
      'Follow the guitar.';
    return {bar:b.bar,frame:clock(b.beat),endFrame:next?clock(next.beat):frames,
      name:b.chord.name,section:b.section,direction,groups:b.group,offset:0};
  });
  return {title,style,bars,tempo,rate,clock,calls,cues,frames};
}
