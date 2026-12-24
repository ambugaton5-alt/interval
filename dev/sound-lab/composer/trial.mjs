import {rejected} from './reference.mjs';
import {loopTrial} from './loops.mjs';
import {score,takes} from './perform.mjs';
import {readLibrary} from '../../project/library/lib.mjs';
import {exchange} from './exchange.mjs';
import {book} from './book.mjs';
export const out='dev/sound-lab/out/composer/';
export function trial(T,id,mode,B){
 if(mode==='loop')return loopTrial(T,id);
 if(mode==='control')return rejected(T);
 if(['quiet','upbeats','player','player-keys','player-bass','old-keys','clock','upright','low-register','calibrate','touch','touch-keys','line','line-keys','pocket','pocket-keys'].includes(mode)){
   const feel=mode.split('-')[0];
   const a=loopTrial(T,id,['line','pocket'].includes(feel)?{feel,referencePulse:true}:mode==='quiet'?{feel:'line'}:mode==='upbeats'?{feel:'pocket'}:{});
   if(mode==='old-keys'||mode==='touch'||mode==='touch-keys'||mode==='clock'){
     if(id!=='elm')throw Error('Reference only exists for Elm');
     const ref=rejected(T);
     a.events=ref.events;
     if(mode==='clock')a.events=a.events.filter(e=>e.inst!=='keys');
     if(mode.startsWith('touch'))for(const e of a.events)if(e.inst==='keys'&&e.k==='on'){
       e.atk=.006;e.lv=.253;
     }
   }
   if(mode==='upright'||mode==='player-bass')a.events=(mode==='upright'?rejected(T):a).events.filter(e=>e.inst==='bass');
   if(mode.endsWith('keys'))a.events=a.events.filter(e=>e.inst==='keys');
   if(mode==='low-register'){
     a.events=[];
     let t=.5;
     for(const n of [31,34,36,38,41,45])for(const v of [.43,.62,.86])for(let i=0;i<4;i++){
       a.events.push({inst:'bass',k:'on',n,t,v,art:'pluck'},{inst:'bass',k:'off',n,t:t+.475});
       t+=1;
     }
   }
   if(mode==='calibrate'){
     a.events=[];
     let t=1;
     for(const n of [52,53,57,58,60,62,65,67,69])for(const lv of [.23,.33,.43]){
       a.events.push({inst:'keys',k:'on',n,t,v:.38,lv,atk:.004},{inst:'keys',k:'off',n,t:t+.42,t0:t});
       t+=1;
     }
     for(const n of [31,34,38,37,36,40,43,42,41,33,32]){
       a.events.push({inst:'bass',k:'on',n,t,v:.604,art:'pluck'},{inst:'bass',k:'off',n,t:t+.42});
       t+=1;
     }
     for(const p of ['R','P','K','S','X','H'])for(const v of [.31,.51]){
       a.events.push({inst:'drums',k:'hit',p,t,v});t+=2;
     }
   }
   return a;
 }
 if(mode==='original'||mode==='answer'){
   const t=readLibrary().tracks.find(t=>t.id==='v2:'+id);
   const song=B.buildTrackV2Song(t);
   const choice=takes.twos.choice;
   song.jamResponse.choice=choice;
   const a=mode==='original'?B.mods.arranger.arrange(song,{loop:true,ensemble:{jam:song.jamResponse,pass:0}}):exchange(B,song)(0);
   const parts=a.marks.filter(m=>!m.seg).map(m=>({owner:m.response.turn}));
   return {...song,mode,events:a.events,length:a.length,parts,choice,template:id};
 }
 const t=book[id],soul=id==='half';
 const opts={guitar:mode==='band',straight:mode==='straight',mute:mode==='keys'?['bass','drums']:mode==='rhythm'?['keys']:[],pass:mode==='second'?1:0};
 const take=score(T,id,['straight','keys','rhythm','second','band'].includes(mode)?'song':mode,opts);
 return {...take,template:t.template,mix:{
   gtr:{on:opts.guitar,part:'funk',vol:soul?.317:.354,tone:soul?-.17:-.075,pan:.26},
   bass:{vol:soul?.60:.617},drums:{vol:soul?.427:.438},keys:{vol:soul?.71:.89,rev:soul?.24:.14}
 }};
}
