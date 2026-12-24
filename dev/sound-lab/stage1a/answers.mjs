// Optional call and answer. Keep the harmony and time running. Both the
// event list and the printed mix must yield, including the room return.
export function withAnswers(score,gap){
  if(!gap) return score;
  const {play,rest}=gap;
  if(![play,rest].every(x=>Number.isInteger(x)&&x>0)||12%(play+rest)!==0)
    throw Error('Call and answer must divide a 12-bar chorus');
  const chart=structuredClone(score.chart);
  for(const b of chart.bars)
    b.answer=b.sectionRole!=='ending'&&b.sectionBarIdx%(play+rest)>=play;
  const keep=events=>events.filter(e=>!chart.bars[e.barIdx].answer).map(e=>{
    const b=chart.bars[e.barIdx];
    if(!chart.bars[e.barIdx-1]?.answer) return e;
    // Move the ensemble together if the returning downbeat anticipates
    // the bar line. Preserve the drummer's offsets within that beat.
    const early=Math.min(...score.drums.events.filter(x=>x.barIdx===e.barIdx).map(x=>x.t));
    const dt=Math.max(0,b.tStart+0.004-early);
    if(e.t>=b.tStart+chart.spb*0.25) return e;
    return {...e,t:e.t+dt,...(e.at==null?{}:{at:e.at+dt,off:e.off+dt})};
  }).sort((a,b)=>a.t-b.t);
  return {...score,chart,gap,drums:{...score.drums,events:keep(score.drums.events)},
    bass:{...score.bass,notes:keep(score.bass.notes)},guitar:{...score.guitar,events:keep(score.guitar.events)}};
}

export function silenceReturns(channels,chart,rate){
  const fade=Math.round(rate*0.025);
  for(const b of chart.bars.filter(b=>b.answer)){
    const start=Math.round(b.tStart*rate),end=Math.round(b.tEnd*rate);
    for(const samples of channels){
      if(!chart.bars[b.barIdx-1]?.answer)
        for(let i=0;i<fade;i++) samples[start-1-i]*=0.5-0.5*Math.cos(Math.PI*i/fade);
      samples.fill(0,start,end);
    }
  }
}
