// In-memory response changes for the isolated --offset experiment only.
const assert = require('node:assert/strict');

// A marker can stand in for an octave outside the fretboard. Prefer an exact
// pitch when possible and give a repeated diagram position the same onset.
function starts(ids, board, stroke) {
  if (!stroke?.frames) return;
  const clock = window.IntervalBand.transport;
  const base = performance.now() - (clock.nowFrame()-stroke.f)*1000/clock.sr;
  return ids.map(id=>{
    const midi = board.pitchOf(id);
    let i = stroke.midis.indexOf(midi);
    if (i<0) i = stroke.midis.findIndex(n=>n%12===midi%12);
    if (i>=0) return base + (stroke.frames[i]-stroke.f)*1000/clock.sr;
  });
}

function trial(snapshot) {
  const out = new Map(snapshot);
  function patch(file,from,to) {
    const text = out.get(file).toString();
    assert.equal(text.split(from).length,2,'Expected one anchor in '+file+': '+from);
    out.set(file,Buffer.from(text.replace(from,()=>to)));
  }
  const moments = (from,to)=>patch('moments.js',from,to);
  moments('g.midis.push(e.n);',`g.midis.push(e.n);
      if (e.inst==='gtr') {
        g.gen=t.gen;
        (g.frames ||= []).push(e.f);
      }`);
  const page = (from,to)=>patch('index.html',from,to);
  page('e.pluck(t.midis,t.vel||.6,t.dur||1)','e.pluck(t.midis,t.vel||.6,t.dur||1,0,t.src==="band"?t:null)');
  page('pluck(t,e,i,s=0){if(!this.marks)return;',
       'pluck(t,e,i,s=0,stroke){if(!this.marks || (stroke?.frames && stroke.gen!==window.IntervalBand.transport.gen))return;');
  page('this.pluck(t,e,i,s+1)','this.pluck(t,e,i,s+1,stroke)');
  page('this.strike(p.map(f=>f.id),{amp:',`const ids=p.map(f=>f.id);this.strike(ids,{starts:(${starts})(ids,this,stroke),amp:`);
  page('strike(t,{amp:e=.85,tau:i=.7,gap:s=14,tap:n=!1}', 'strike(t,{starts,amp:e=.85,tau:i=.7,gap:s=14,tap:n=!1}');
  page('this.t0.set(r,o+l*s)','this.t0.set(r,starts?.[l]??o+l*s)');
  return out;
}

module.exports = {trial};
