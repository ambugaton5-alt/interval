// Compare aligned performance events, including gaps between keys before each
// change. These values describe gate timing, not a score for musical taste.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {changes} from '../crosswalk/chart.mjs';
import session from './session.cjs';
import {out,compare} from '../relay/compare.mjs';

// All non-keyboard events in the two 19.6 reference performances, including
// the ending. Compare velocity, pitch, timing and articulation, not just count.
const backing={
  'funk-responsive-keep':'ef133a248f74103e9cbc125e26ca4abbccc38424d78d70689a85fc80b502e441',
  'neosoul-responsive-window':'8c531d83de13d64bedf82a3f1e9f9948ee574590f2582bfa3c3ddd1250b74f81'
};
function report(stem,bpm,chart){
  const {events,hash}=JSON.parse(readFileSync(out+stem+'.json','utf8'));
  const bar=240/bpm,until=chart.length*bar;
  const within=events.filter(e=>e.t<until-1e-5);
  const ms=x=>Math.round(x*1000);
  const changes=chart.flatMap((row,i)=>row.includes(' ')?[i*bar,(i+.5)*bar]:[i*bar]);
  const attacks=inst=>within.filter(e=>e.inst===inst&&e.k==='on');
  const piano=attacks('keys'),bass=attacks('bass');
  const kick=within.filter(e=>e.p==='K');
  const delay=changes.map(t=>piano.find(e=>e.t>=t-1e-5).t-t);
  const tied=kick.filter(k=>bass.some(e=>Math.abs(e.t-k.t)<.015));
  const spans=[];
  for(const e of piano){
    const off=events.find(r=>r.inst==='keys'&&r.k==='off'&&r.n===e.n&&r.t0===e.t);
    assert.ok(off&&off.t>e.t);
    if(spans.length&&e.t<=spans.at(-1).end)spans.at(-1).end=Math.max(off.t,spans.at(-1).end);
    else spans.push({start:e.t,end:off.t});
  }
  const held=spans.reduce((n,x)=>n+x.end-x.start,0);
  const rest=Math.max(...spans.map((x,i)=>(spans[i+1]?.start??until)-x.end));
  const touch=stem.startsWith('touch-');
  const hands=touch||stem.startsWith('hands-');
  const phrasing=hands||stem.startsWith('phrasing-');
  if(phrasing||stem.startsWith('together-')){
    const rhythm=events.filter(e=>e.inst!=='keys');
    const digest=createHash('sha256').update(JSON.stringify(rhythm)).digest('hex');
    assert.equal(digest,backing[stem.slice(stem.indexOf('-')+1)],'19.6 backing changed');
    // Keep the opening separate from the later kick accents.
    const reach=hands?bar*.215:.08;
    const grips=changes.map(t=>piano.filter(e=>e.t>=t-1e-5&&e.t<t+reach));
    const high=grips.map(g=>Math.max(...g.map(e=>e.n)));
    const inner=grips.filter((g,i)=>g.reduce((a,b)=>a.v>b.v?a:b).n!==high[i]).length;
    const repeats=piano.filter(e=>changes.every(t=>e.t<t-1e-5||e.t>=t+reach));
    if(touch&&stem.includes('-funk-')){
      const distances=piano.map(e=>Math.min(...kick.map(k=>Math.abs(k.t-e.t))));
      console.log('Farthest piano attack from a kick (ms)',ms(Math.max(...distances)));
      assert.ok(distances.every(d=>d<.015));
    }else if(hands){
      const split=grips.filter(g=>g.at(-1).t-g[0].t>bar*.1);
      assert.ok(split.length>=2&&split.length<grips.length/2);
      console.log('Split hands',split.length);
    }
    if(touch&&stem.includes('-neosoul-')){
      const ties=changes.filter(t=>piano.some(n=>n.t<t-.05&&
        events.some(e=>e.inst==='keys'&&e.n===n.n&&e.k==='off'&&e.t0===n.t&&e.t>t+.05)));
      console.log('Changes with sustained common note',ties.length);
      assert.ok(ties.length>=5&&ties.some(t=>Math.abs(t/bar%1-.5)<.01));
    }
    const slots=new Set(repeats.map(e=>Math.round(e.t/bar*16)%16));
    console.log({rhythm:rhythm.length,high,inner,replySlots:[...slots],replyNotes:repeats.length});
    if(phrasing){
      assert.ok(inner>0&&inner<grips.length,'the accent should move between voices');
      assert.ok(slots.size>=2,'replies stuck on the same subdivision');
      assert.ok(new Set(high.slice(0,7)).size>=3,'stationary soprano');
    }
    assert.equal(kick.length,tied.length);
    assert.ok(delay.every(x=>x<.021));
    assert.ok(!events.some(e=>e.inst.startsWith('gtr')||e.p==='C'));
    // The clipped funk voicings can breathe for up to a little over half
    // a beat. Keep the original 19.6 continuity constraint on those prints.
    assert.ok(rest<(phrasing?bar*.15:.18),'empty keyboard break '+ms(rest));
    const {live,export:wav,residual}=compare(stem);
    assert.ok(Math.abs(live[0]-wav[0])<.05,'monitor / WAV loudness');
    for(const ch of residual)assert.ok(ch.correlation>.999&&ch.errorDB<-30,
      stem+' monitor / WAV drift '+JSON.stringify(ch));
  }
  console.log(stem,hash,{changes:delay.length,keysOnChange:delay.filter(x=>x<.021).length,
    longestPianoRestMs:ms(rest),pianoGatePercent:Math.round(100*held/until),
    bassWithKick:tied.length,kicks:kick.length});
}
if(process.argv.includes('--history')){
  report('funk-responsive-keep',101,changes);
  report('final-neosoul-responsive-window',86,session.takes.window.changes);
}
const takes=[['touch','hands','phrasing'].find(id=>process.argv.includes('--'+id))||'together'];
if(process.argv.includes('--history')&&!takes.includes('together'))takes.unshift('together');
for(const take of takes){
  report(take+'-funk-responsive-keep',101,changes);
  report(take+'-neosoul-responsive-window',86,session.takes.window.changes);
}
