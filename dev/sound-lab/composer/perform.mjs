import {book,read} from './book.mjs';
import {brush} from './guitar.mjs';
import {answer} from './phrase.mjs';

export const takes={
 song:{label:'Song',choice:{mode:'responsive',space:1,variation:2,turn:2}},
 space:{label:'Short replies',choice:{mode:'responsive',space:1,variation:2,turn:2}},
 twos:{label:'Trade twos',choice:{mode:'trade',space:2,variation:1,turn:2}},
 fours:{label:'Trade fours',choice:{mode:'trade',space:1,variation:2,turn:4}},
 bed:{label:'Backing',choice:{mode:'steady',space:2,variation:0,turn:2}}
};
export function score(T,id,mode='song',options={}){
 const t=book[id], {pass=0,shift=0,tempo=t.tempo,straight=false,calls={},mute=[]}=options;
 const {choice}=takes[mode],soul=t.style==='neosoul',trading=choice.mode==='trade';
 const rows=t.parts.flat(), beat=60/tempo;
 const key={...t.key};
 if(shift)key.tonic=T.pcName((T.tonicPc(key)+shift+12)%12,key);
 const sections=t.parts.map((set,i)=>({
   id:'p'+i,name:['Theme','Answer','Bridge','Solo','Return'][i],
   energy:[3,2,4,3,3][i],bars:set.length,mute:{},fill:false,
   chords:set.map(([s])=>s.split(',').map(x=>T.parseChord(x,t.key)))
 }));
 const chords=sections.flatMap(s=>s.chords.map(row=>row.map(c=>T.chordPcs(c,t.key))));
 const actions=[],events=[],lines=[],parts=[];
 const clock=x=>{
   const f=x%2;
   return beat*.25*(x+(straight?0:(soul?.142:.034))*Math.min(f,2-f));
 };
 const player=i=>trading&&Math.floor((pass*rows.length+i)/choice.turn)%2===1;
 const note=(role,start,pitch,len,v,late,art)=>{
   const inst=role==='bass'?'bass':'keys';
   let n=pitch+shift;
   if(inst==='bass'){while(n<28)n+=12;while(n>52)n-=12}
   const on=clock(start)+(straight?0:late),off=on+clock(start+len)-clock(start);
   actions.push({role,inst,start,on,off,n,v,art});
 };
 const low=rows.map(r=>read(r[1]));
 let prior;
 for(let bar=0;bar<rows.length;bar+=2){
   if(player(bar))continue;
   const generate=trading||((mode==='song'||mode==='space')&&(bar>>3===1||bar>>3===3));
   if(!generate||mode==='space'&&bar%4===2)continue;
   const stage=trading?Math.floor(bar/choice.turn/2)+(bar%choice.turn)/2:
     (bar>=24?4:0)+(bar%8)/2;
   const call=calls[bar]??t.cell;
   // A newly supplied call takes precedence over the previous coda.
   if(calls[bar])prior=undefined;
   const room=low[bar].map(x=>x.at).concat(low[bar+1].map(x=>16+x.at));
   const line=answer({call,style:t.style,chords,bar,stage:stage%8,pass:pass+Math.floor(stage/8),
      prior,stop:bar===22,low:room,brief:mode!=='song'});
   lines.push(line);
   prior=line;
 }
 for(let bar=0;bar<rows.length;bar++){
   const [, ,support,tune,kicks]=rows[bar], b=16*bar, section=bar>>3, i=bar%8;
   const bridge=section===2, stop=bar===23, final=bar===39;
   const env=[.98,.925,1.025,1.03,.975][section]*[1,.97,.958,.97,1.028,.998,1.02,.978][i];
   const last=soul&&final;
   const kit=(s,p,v,ms=0)=>{
     if(mute.includes('drums'))return;
     events.push({inst:'drums',k:'hit',p,t:clock(b+s)+(straight?0:ms*.001),v:v*env});
   };
   if(options.guitar&&!mute.includes('gtr')&&!player(bar))brush(id,bar,rows[bar][0],clock,events,shift);
   const anchors=kicks.split(' ').map(Number);
   const cut=stop?9:final?(soul?1:11):16;
   for(const s of anchors)kit(s,'K',(soul?.69:.735)*(s===0?1:s===7?.72:s===8?.94:.856));
   if(last)kit(0,'R',.36);
   else{
     const rim=soul&&!bridge&&section!==3;
     for(const s of [4,12])if(s<cut)kit(s,rim?'X':'S',(s===4?.975:1)*(soul?(rim?.535:.429):.62),soul?12:2);
     const light=soul&&((i===0&&section===1)||bar===32);
     const drop=soul&&(bar===0||bar===16);
     const open=[7,15,21,31,37].includes(bar)&&!stop;
     const accents=soul?[.34,.213,.283,.22,.345,.23,.277,.211]:[.402,.24,.338,.235,.426,.267,.33,.269];
     for(let s=0;s<cut;s+=light?4:2){
       if(drop&&s===0)continue;
       const v=accents[s/2]*(i%2?.945:1)*([1,3].includes(i)&&s===6?1.16:1);
       if(s===14&&open)kit(s,'O',soul?.208:.289);
       else kit(s,bridge&&soul?'R':'H',v,(soul?[3,1,4,0]:[1,0,2,1])[s/2%4]);
     }
     if(drop)kit(0,'C',bar?.272:.173);
     if(cut===16){
       if(!soul){
         if(i%2===0)kit(9,'S',.142);
         else if(i!==7)kit(2,'S',.129);
         if(i===3||i===5){kit(5,'H',.152);kit(11,'H',.165)}
         if(i===7){kit(13,'S',.173);kit(15,'S',.299)}
       }else{
         if(i===2||i===5)kit(11,'S',.118,9);
         if(i===1||i===6)kit(15,'H',.144);
         if(bar===15||bar===31)kit(13,'S',.157,7);
       }
     }
   }
   for(const a of low[bar]){
     const ghost=a.v<0;
     const touch=(ghost?.283:(soul?.643:.675)*(a.at===0?1:a.len<1.2?.736:a.at%4?.866:.945))*env;
     const delay=soul?(anchors.includes(a.at)?.009:.013):(anchors.includes(a.at)?.001:.003);
     note('bass',b+a.at,a.pitches[0],a.len*(soul?.97:.914),touch*(ghost?1:a.v),delay,ghost?'ghost':'pluck');
   }
   const sparse=player(bar);
   for(const [ix,a] of read(support).entries()){
     if(sparse&&ix>0)continue;
     const weights=soul?[.88,.91,1]:[.91,1,.965];
     for(const [j,n] of a.pitches.entries()){
       if(sparse&&n>=65)continue;
       const v=(soul?.429:.407)*env*weights[j]*a.v*(ix?.896:1)*(sparse?.85:1);
       const lay=soul?.012+.005*j+(i%2?.003:0):.001+.002*j;
       note('support',b+a.at,n,a.len*(soul?1.004:.977),v,lay);
     }
   }
   const reply=lines.find(x=>x.bar===bar);
   const written=!trading&&mode!=='bed'&&![1,3].includes(section)&&
       (mode==='song'||(section===2?i>=4:i<=(soul?1:3)||bar>=38));
   const line=reply?.notes??(written?read(tune):[]);
   const high=Math.max(...line.map(a=>a.pitches[0]));
   for(const [j,a] of line.entries()){
     const n=a.pitches[0],first=j===0,peak=n===high;
     const v=(soul?.513:.515)*(peak?1.03:first?.962:.938)*env*(n>77?.94:1)*a.v;
     const lay=soul?.015+(first?.009:0)+(peak?0:.004):.003+(first?.002:0);
     const sustain=soul?1.045:.948;
     note(reply?'reply':'theme',b+a.at,n,a.len*sustain,v,lay);
     // The thumb can take a second tone below a long sung note, while
     // an exposed passing note stays light.
     if(soul&&n>=72&&a.len>=3.7&&(!reply||peak)){
       const pos=b+a.at,row=chords[Math.floor(pos/16)];
       const pcs=row[+(pos%16>=8&&row.length>1)];
       const lower=[4,3,7,5,8,9].map(d=>n-d).find(p=>p>=68&&pcs.includes(p%12));
       if(lower)note('inner',pos,lower,Math.min(a.len*.893,16-pos%16),v*.756,lay-.009);
     }
   }
   parts.push({bar,owner:player(bar)?'Player':trading?'Keys':'Band'});
 }
 actions.sort((a,b)=>a.on-b.on);
 const live=new Map();
 for(const a of actions){
   const k=a.inst==='bass'?a.inst:a.inst+a.n, old=live.get(k);
   if(old)old.off=Math.min(old.off,a.on-.011);
   live.set(k,a);
   if(trading&&a.role==='support')a.off=Math.min(a.off,clock((Math.floor(a.start/16)+1)*16)-.03);
 }
 for(const {inst,on,off,n,v,art} of actions){
   if(off<=on+.025||off>=40*4*beat)throw Error('Release '+JSON.stringify({id,mode,inst,on,off,n}));
   if(mute.includes(inst))continue;
   events.push({inst,t:on,k:'on',n,v,...(art?{art}:{})},
     {inst,t:off,k:'off',n,...(inst==='keys'?{t0:on}:{})});
 }
 events.sort((a,b)=>a.t-b.t);
 return {title:t.title,key,tempo,sections,events,mode,length:rows.length*4*beat,lines,parts,actions,choice};
}
