// A call is an ordered list of [sixteenth, concert MIDI note]. This is
// score input. The planner has no audio input or dependency on a wall clock.
const pc=n=>(n%12+12)%12;
const abs=Math.abs;
const pitchPool=Array.from({length:19},(_,i)=>i+65);
const shape=x=>x.map((n,i)=>i?Math.sign(n-x[i-1]):0).slice(1).join();
// Continuations use the last interval as a pickup. The slots after the
// fifth attack can be empty, a cadence, or a second breath.
const tails={
 neosoul:[[22,25],[19,21,22,26],[23],[18,19,22,25,27],[21,22,26],[22,23,25,27]],
 funk:[[19,22,23],[19,22],[22,23,26],[18,19,21,22,26],[19],[19,21,22,26]]
};
const contour=[[0,-3,-5,-7,-5],[0,2,4,2,0],[0,-2,0,-4,-5],[0,-2,-4,-5,-7],[0,2,5,2,0],[0,-4,-2,-4,-6]];
function melody(slots,passingScale,peak,initial){
 let prev=[{cost:0,ns:[],n:initial}];
 for(const [i,x] of slots.entries()){
   const {at,pcs,target}=x;
   const end=i===slots.length-1, delta=i?target-slots[i-1].target:0;
   const next=[];
   for(const n of pitchPool){
     const degree=pcs.indexOf(pc(n));
     // Permit a weak passing note only when the next step can resolve it.
     const passing=degree<0;
     if(passing&&(end||!i||at%4===0||slots[i+1].at-at>2||x.at>=23))continue;
     if(passing&&!passingScale.includes(pc(n)))continue;
     const local=.54*abs(n-target)+1.1*Math.max(0,n-peak)+
       (passing?1.1:0)+(end?(degree===1||degree===3?0:degree===0?.32:1.1):0);
     let best;
     for(const p of prev){
       const step=n-(p.n??n), gap=abs(step);
       if(p.passing&&(passing||gap<1||gap>2))continue;
       if(passing&&gap>3)continue;
       const drift=i?(Math.sign(step)===Math.sign(delta)?0:gap===0?3:3.7):0;
       const cost=p.cost+local+drift+(i?.62*abs(step-delta):.16*gap)+Math.max(0,gap-5)**2*.92+
         (gap===0&&i?1.7:0)+(end&&initial===n?.95:0);
       if(!best||cost<best.cost)best={cost,ns:p.ns.concat(n),n,passing};
     }
     if(best)next.push(best);
   }
   prev=next;
 }
 return prev.sort((a,b)=>a.cost-b.cost)[0];
}
export function answer({call,style,chords,bar,stage,pass=0,prior,low=[],brief=false,stop=false,passingScale}){
 if(!tails[style]||call.length<3||call.some(([s,p],i)=>!Number.isFinite(s)||!Number.isInteger(p)||p<21||p>108||i&&s<=call[i-1][0]))throw Error('Bad call');
 const soul=style==='neosoul', busy=stage>=4;
 passingScale??=soul?[0,2,3,5,7,9,10]:[2,4,6,7,9,10,11];
 const seed=call.slice(-5), steps=seed.map(([s])=>s-seed[0][0]);
 const rise=seed.map(([,n])=>n-seed[0][1]);
 const candidates=[];
 // The second breath answers the previous two bars. Keep the actual
 // intervals of its last three notes, in order or in mirror image.
 const echo=prior?.notes.slice(-3).map(a=>a.pitches[0]);
 const earlier=echo?.map(n=>n-echo[0]);
 const peak=(soul?[79,78,81,77,80,82,83,78]:[79,77,80,78,80,82,83,79])[stage%8];
 const edit=(stage+pass)%4;
 // Develop a question, reverse its contour, reduce it, then restate it.
 const direction=edit===1||edit===3?-1:1;
 const anchor=peak-(direction===1?Math.max(...rise):0)-1;
 const entry=soul?[3,6,2,7,3,1,3,6]:[9,5,3,6,3,5,1,9];
 for(const offset of [0,soul?2:1,-2]){
   const start=entry[stage%8]+offset;
   if(start<1)continue;
   const rhythm=steps.map(x=>start+x*Math.min(1,14/steps.at(-1)));
   let pitches=rise.slice(0,rhythm.length).map(d=>anchor+direction*d);
   // Separate statements, fragments and developments. Keep a literal
   // start before trying to vary it, and make the final answer shorter.
   if(edit===1&&earlier){
     const dest=peak-3;
     pitches=[dest,dest-earlier[1],dest-earlier[2],dest-4];
     rhythm.splice(0,rhythm.length,...(soul?[2,5,7,15]:[2,5,6,11]).map(t=>t+offset));
   }else if(edit===2){
     pitches=pitches.slice(0,3);
     rhythm.splice(0,rhythm.length,...(soul?[3,9,11]:[3,6,7]).map(t=>t+offset));
   }else if(edit===3&&earlier){
     pitches=[anchor,anchor-3,anchor-3+earlier[1],anchor-3+earlier[2]];
     rhythm.splice(0,rhythm.length,...(soul?[6,9,10,17]:[6,7,10,15]).map(t=>t+offset));
   }
   if(busy&&!brief&&stage===6){
     // Break the longer note into an accented approach and a resolution.
     const target=pitches[2];
     pitches.splice(2,0,target-1);
     rhythm.splice(2,0,rhythm[2]-.65);
   }
   for(let k=0;k<6;k++){
     const tail=tails[style][k].filter(t=>t-rhythm.at(-1)>=1.5&&(!stop||t<=24));
     if((brief||stage%4===3)&&tail.length>2)continue;
     if(!brief&&busy&&stage%4!==3&&tail.length<3&&!stop)continue;
     if(!tail.length)continue;
     const times=rhythm.concat(tail);
     const slots=times.map((at,i)=>{
       const row=chords[bar+Math.floor(at/16)];
       const pcs=row[+(at%16>=8&&row.length>1)];
       const target=pitches[i]??(pitches.at(-1)+contour[k][i-pitches.length+1]);
       return {at,pcs,target};
     });
     const result=melody(slots,passingScale,peak,prior?.notes.at(-1).pitches[0]);
     if(!result)continue;
     const {ns,cost}=result;
     // Avoid reusing a complete cadence in adjacent calls. Reward space
     // after the bass answers. Reserve room before the player's first beat.
     const repeat=prior&&(k===prior.tail||shape(ns)===shape(prior.notes.map(x=>x.pitches[0])));
     const crowd=tail.filter(t=>low.includes(t)).length;
     const score=cost/ns.length+1.3*Number(!!repeat)+.38*crowd+.31*abs(offset)+
       .21*((k+6-((stage+pass)%6))%6)+.28*abs(tail.length-(brief?1:busy?4:2));
     candidates.push({score,ns,times,k,slots});
   }
 }
 const best=candidates.sort((a,b)=>a.score-b.score)[0];
 if(!best)throw Error('No phrase at '+bar);
 const {times,ns,slots}=best;
 const notes=ns.map((n,i)=>{
   const at=times[i],gap=(times[i+1]??30)-at;
   const cap=soul?(i===ns.length-1?4.5:6.1):(i===ns.length-1?1.85:2.65);
   const v=i===ns.length-1?.86:n===Math.max(...ns)?1.04:i===0?.95:gap<=1?.82:.99;
   return {at,pitches:[n],len:Math.min(gap,cap,stop?26-at:30-at),v,passing:!slots[i].pcs.includes(pc(n))};
 });
 return {bar,notes,tail:best.k,candidates:candidates.length,cost:best.score};
}
