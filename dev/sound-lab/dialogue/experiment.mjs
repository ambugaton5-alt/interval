import {jam} from './jam.mjs';
import {edges,replay} from './director.mjs';
import {harmony} from '../tidal/chart.mjs';

export function jamBars(score){
  return score.marks.map(({bar,beat,name,pass})=>({
    bar,beat,group:[2,2,2,2],style:'soul',energy:.65,section:'verse',
    chord:harmony(name),pass,...(bar%2?{}:{listenFrom:beat-4})
  }));
}

// The first three pitches and their attacks match the Partner control.
// Turn 2 holds into the reply. Turn 3 re-enters just after its first attack.
// 5–8 cross two calls with their own answers and one another's.
export const phrases=[
  [[0,64,1.5],[3,67,1.7],[8,69,1.5]],
  [[0,64,1.5],[3,67,1.7],[8,69,17.5]],
  [[0,64,1.5],[3,67,1.7],[8,69,1.5],[18,71,3],[22,69,2.5],[25,67,5]],
  [[0,64,1.5],[3,67,1.7],[8,62,1.5]],
  [[0,64,2.8],[4,67,2.6],[8,71,3.6]],
  [[0,71,2.8],[4,67,2.6],[8,64,3.6]]
];
const order=[0,1,2,3,4,5,4,5];
export async function listening(){
  const score=await jam({passes:2});
  const bars=jamBars(score);
  const calls=[],answers=[];
  for(const [turn,index] of order.entries()){
    const pair=bars.slice(turn*2,turn*2+2);
    const call=phrases[index].map(([slot,n,d],i)=>({
      id:'question/'+turn+'/'+i,role:'piano',bar:turn*2+1+Math.floor(slot/16),slot:slot%16,
      beat:pair[0].beat+slot/4,n,d,v:[.72,.62,.79,.74,.67,.7][i]
    }));
    // Reset each trial and use the same known next chord so the
    // independent variable is the incoming line, including on trial 8.
    const {events}=replay(pair,edges(call),{nextBar:bars[0]});
    calls.push(call);
    answers.push(events);
  }
  // Blind pairs in the second half use identical takes. First pair
  // crossed, second pair matched. Only the response assignment changes.
  const played=answers.map((_,turn)=>{
    const from=turn===4?5:turn===5?4:turn;
    return answers[from].map(e=>({...e,bar:2+turn*2,beat:e.beat+8*(turn-from)}));
  });
  return {score,bars,calls,answers,played};
}
