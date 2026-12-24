// One line, two right hands. The incoming score already contains small
// timing offsets. Read its sixteenths before placing the new performance.
const slot=e=>Math.round(4*e.b);
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));

export function interpretGuitar(notes,player,bpm){
  if(!['iris','kit'].includes(player.id))throw RangeError('Unknown guitarist');
  if(!Number.isFinite(bpm)||bpm<=0)throw RangeError('Invalid tempo');
  const iris=player.id==='iris',ms=t=>t*bpm/60000;
  const line=notes.map((note,i)=>{
    const prev=notes[i-1],next=notes[i+1],s=slot(note);
    const head=!prev||note.b-prev.b-prev.d>.2;
    const end=!next||next.b-note.b-note.d>.2;
    const rising=prev&&note.midi>prev.midi;
    const peak=rising&&next&&next.midi<note.midi;
    const {art,...e}=note;
    // Keep bar lines together. Iris settles later after a breath and
    // leans into a high note. Kit puts the upstroke just ahead of time.
    const lilt=s%2?.04:s%4===2?.1:0;
    const placement=iris?lilt+ms(peak?8:head?18:rising?11:14):ms(s%2?-10:head?-4:-6);
    e.b=s/4+(s%16?placement:0);
    const accent=peak||head||s%4===3&&next&&slot(next)-s>=2;
    const weight=iris?.88*note.vel+(peak?.07:rising?.025:0):
      1.12*note.vel+(accent?.105:s%4===2?.045:-.03);
    e.vel=clamp(weight,.26,.92);
    if(iris&&(!accent||art==='finger'||end))e.art='finger';
    return e;
  });

  for(const [i,e] of line.entries()){
    const note=notes[i],prev=line[i-1],next=line[i+1];
    const distance=prev?Math.abs(e.midi-prev.midi):0;
    const adjacent=prev&&note.b-notes[i-1].b-notes[i-1].d<.13;
    // Keep a fresh attack on the long resolving note. Iris carries
    // small steps across a change. Kit saves slurs for quick ornaments.
    if(adjacent&&prev.art!=='join'&&distance>0&&distance<=4&&note.d<1.5){
      const turn=note.art==='join';
      const link=iris?turn||distance<=2&&e.b-prev.b<.8:
        turn&&distance<=2&&slot(note)-slot(notes[i-1])===1;
      if(link)e.art='join';
    }
    const release=note.b+note.d;
    const span=next?next.b-e.b:release-e.b;
    if(!next||notes[i+1].b-release>.2||note.d>=1.5){
      // Let the rhythm section hear the original rests and cadences.
      e.d=next?Math.min(release-e.b,span-ms(20)):span;
    }else if(iris){
      e.d=span-ms(e.art==='finger'?15:23);
    }else{
      // The short upstroke and the longer accent make a pair. Let the
      // previous string go before the next pick reaches the pickup.
      e.d=span*(e.vel>.7?.67:slot(note)%2?.46:.56);
    }
    e.d=clamp(e.d,Math.min(ms(100),span*.9),span);
    if(e.art==='join')prev.d=e.b-prev.b;
  }
  return line;
}
