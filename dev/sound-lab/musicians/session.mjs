import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {resolve} from 'node:path';
import {chart,study,score,prefs,choice} from './charts.mjs';
import {installPhrases} from './phrases.mjs';
import {install} from './players.mjs';

export function setup(root,direction,groove=true){
  const read=f=>readFileSync(resolve(root,f),'utf8');
  const renders=[],store=new Map();
  const w={URL,Blob,TextEncoder,performance,structuredClone,crypto,navigator:{},
    addEventListener(){},setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},
    IntervalStore:{get:key=>key==='interval.quality.samples'?'model':store.get(key),
      setJSON(k,v){store.set(k,JSON.stringify(v));return true},
      async saveBlob(){return 'requested'}},
    Worker:class{postMessage(data){
      renders.push(structuredClone(data));
      this.onmessage({data:{done:true,L:[0],R:[0]}});
    }terminate(){}}
  };
  w.window=w;
  if(groove){
    vm.runInNewContext(read('groove.js'),w);
    w.IntervalGroove.setFeel(JSON.parse(read('feel.json')));
  }
  vm.runInNewContext(read('music-brain.js'),w);
  vm.runInNewContext(read('dev/src/page/blocks/09-iv-band.js'),w);
  const B=w.IntervalBand,A=B.mods.arranger;
  // Mirror the optional fourth-bar drum turnaround loaded by ensureTurns.
  for(const [style,pat] of Object.entries(JSON.parse(read('turns.json')))){
    const s=B.mods.styles.STYLES[style];
    if(s&&!s.drumsB)s.drumsB=pat;
  }
  B.mods.styles.ensureTurns=async()=>{};
  B.mods.styles.turnsReady=()=>true;
  const phrase=['theme','backing'].includes(direction);
  const performer=phrase?installPhrases:install;
  if(direction)vm.runInNewContext('('+performer.toString()+')({direction:'+JSON.stringify(direction)+'})',w);
  function song(style,bars){
    const s=score(B,phrase?study(style,direction):chart(style,bars),direction);
    prefs(B,s);
    return s;
  }
  function plan(s,pass,params={},opts={}){
    return A.arrange(s,{only:0,loop:true,ensemble:{jam:{choice:{...choice,...params}},pass},...opts});
  }
  return {B,A,song,plan,renders};
}
