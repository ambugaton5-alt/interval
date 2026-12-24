const {load}=require('./load.cjs');const {II,CH}=load();const fs=require('fs');
const mod=(a,n)=>((a%n)+n)%n;
// independent quality formulas (semitones)
const F={'':[0,4,7],m:[0,3,7],'5':[0,7],dim:[0,3,6],aug:[0,4,8],sus2:[0,2,7],sus4:[0,5,7],'7sus4':[0,5,7,10],'7':[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],m7b5:[0,3,6,10],dim7:[0,3,6,9],mmaj7:[0,3,7,11],'7#5':[0,4,8,10],'6':[0,4,7,9],m6:[0,3,7,9],add9:[0,4,7,2],madd9:[0,3,7,2],'6/9':[0,4,7,9,2],'9':[0,4,7,10,2],maj9:[0,4,7,11,2],m9:[0,3,7,10,2],'11':[0,7,10,2,5],m11:[0,3,7,10,2,5],'13':[0,4,7,10,2,9],'7b9':[0,4,7,10,1],'7#9':[0,4,7,10,3]};
// required: third/sus-defining tone, seventh, colour tone; 5th omittable; root required
const REQ={'':[0,4],m:[0,3],'5':[0,7],dim:[0,3,6],aug:[0,4,8],sus2:[0,2],sus4:[0,5],'7sus4':[0,5,10],'7':[0,4,10],maj7:[0,4,11],m7:[0,3,10],m7b5:[0,3,6,10],dim7:[0,3,6,9],mmaj7:[0,3,11],'7#5':[0,4,8,10],'6':[0,4,9],m6:[0,3,9],add9:[0,4,2],madd9:[0,3,2],'6/9':[0,4,9,2],'9':[0,4,10,2],maj9:[0,4,11,2],m9:[0,3,10,2],'11':[0,10,5],m11:[0,3,10,5],'13':[0,4,10,9],'7b9':[0,4,10,1],'7#9':[0,4,10,3]};
const out=[];const counts={};let total=0;
const tunings=II.TUNINGS.map(t=>t.id);
for(const tid of tunings){
  const t=II.TUNINGS.find(x=>x.id===tid);
  const I=II.current({instrument:t.instrument,tuning:tid});
  const syms=new Set();
  for(const q of CH.QUALS)for(let pc=0;pc<12;pc++){const c=CH.make(CH.rootFor(pc,q),q);syms.add(c.ascii);}
  for(const s of ['D/F#','G/B','C/G','C/E','Am/G','F/C','D/A','A/C#'])syms.add(s);
  for(const sym of syms){
    const v=CH.voicings(sym,I);if(!v)continue;const c=v.chord;
    const want=new Set(F[c.q.id].map(x=>mod(c.root.pc+x,12)));
    for(const f of v.fams)for(const r of f.rows)for(const g of r.grips){
      total++;counts[tid]=(counts[tid]||0)+1;
      const issues=[];
      const mid=g.frets.map((fr,s)=>{ if(fr===null)return null; if(fr>0&&fr<I.starts[s]){issues.push(`fret ${fr} on short string ${I.strings-s} does not exist`);return null;} return fr===0?I.open[s]:I.midi[s]+fr;});
      mid.forEach((m,s)=>{if(m!==null&&m!==g.midis[s])issues.push(`midi mismatch s${s}`)});
      const snd=mid.filter(m=>m!==null);const pcs=new Set(snd.map(m=>mod(m,12)));
      const bass=Math.min(...snd),bpc=mod(bass,12);
      for(const p of pcs)if(!want.has(p)&&!(c.bass&&p===c.bass.pc))issues.push(`non-chord tone pc ${p}`);
      const fam=f.id; const isPart=['triad','shell','power','double','arp','drop2','drop3'].includes(fam);
      for(const x of REQ[c.q.id]){ if(!pcs.has(mod(c.root.pc+x,12))) { if(fam==='shell'&&x===0)continue; if(fam==='double')continue; issues.push(`missing ${x}`);} }
      if(c.bass&&bpc!==c.bass.pc)issues.push('slash bass not lowest');
      const inv=CH.invName(c,g);
      if(bpc!==c.root.pc&&inv==='Root position')issues.push('labelled root position but bass not root');
      if(bpc===c.root.pc&&inv!=='Root position'&&!c.bass)issues.push('root in bass but labelled '+inv);
      if(!I.reentrant&&/Root on string (\d)/.test(g.label)){const n=+g.label.match(/string (\d)/)[1];const s=I.strings-n;if(mod(mid[s],12)!==c.root.pc||mid[s]!==bass)issues.push('label root string wrong');}
      const fr=g.frets.map((x,s)=>x!==null&&x>0?x:null).filter(x=>x!==null);
      const span=fr.length?Math.max(...fr)-Math.min(...fr):0; if(span>4)issues.push('span '+span);
      // fingers
      if(g.fingers){const byF={};g.frets.forEach((x,s)=>{if(x===null||x===0)return;const fg=g.fingers[s];if(!fg){issues.push(`no finger on string ${I.strings-s}`);return;}(byF[fg]=byF[fg]||new Set()).add(x);});
        for(const [k,set] of Object.entries(byF))if(set.size>1)issues.push(`finger ${k} on frets ${[...set]}`);
        const fl=Object.entries(byF).filter(([k])=>k!=='T').map(([k,s])=>[+k,[...s][0]]);
        for(const [a,fa] of fl)for(const [b,fb] of fl)if(a<b&&fa>fb)issues.push(`finger ${a}@${fa} above finger ${b}@${fb} (crossed)`);
        // barre/open string under same finger
        for(const [k,set] of Object.entries(byF)){ if(k==='T')continue; const ss=g.frets.map((x,s)=>g.fingers[s]==k&&x>0?s:-1).filter(s=>s>=0); if(ss.length>1){for(let s=Math.min(...ss);s<=Math.max(...ss);s++)if(g.frets[s]===0)issues.push(`open string ${I.strings-s} under finger-${k} barre`);}}
        const distinct=Object.keys(byF).filter(k=>k!=='T');if(distinct.length>4)issues.push('more than 4 fingers');
      }
      if(issues.length)out.push({tuning:tid,sym:c.ascii,fam,label:g.label,frets:g.k,fingers:(g.fingers||[]).join(''),notes:mid.map(m=>m===null?'x':m).join(','),issues});
    }
  }
}
fs.writeFileSync('chordbook-issues.json',JSON.stringify(out,null,1));
console.log('grips',total,'issues',out.length);console.log(counts);
const agg={};for(const o of out)for(const i of o.issues){const k=o.tuning.replace(/\d.*/,'')+' | '+i.replace(/\d+/g,'#');agg[k]=(agg[k]||0)+1;}console.log(agg);
