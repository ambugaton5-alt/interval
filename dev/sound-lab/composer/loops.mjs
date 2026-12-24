import {fingers,swing,accompany} from './pianist.mjs';
// One repeat is a fixed chart. All choices are functions of its absolute
// pass and location. No melodic solo is scheduled over the player.
export const presets={
 linen:{title:'Linen',genre:'Neo-soul',template:'window-seat',key:{tonic:'C',mode:'major'},tempo:80,
   repeat:8,plays:3,ratio:.565,seed:321,
   mix:{keys:{voice:'ep',vol:.749,rev:.24},bass:{vol:.605},drums:{vol:.4},gtr:{on:false}},
   chords:['Fmaj9','Em7','Dm9','Cmaj9'],
   low:[[29,36,41,38],[40,35,38,35],[38,33,36,33],[36,31,35,36]]},
 latch:{title:'Latch',genre:'Funk',template:'crosswalk',key:{tonic:'A',mode:'dorian'},tempo:100,
   repeat:8,plays:4,ratio:.514,seed:92,
   mix:{keys:{voice:'meta',vol:.844,rev:.11},bass:{vol:.642},drums:{vol:.44},
     gtr:{on:true,voice:'clean',part:'funk',pan:.26,vol:.267,tone:-.1}},
   chords:['Am7','Am7','D9','D9'],
   low:[[33,36,40,43],[33,40,43,45],[38,42,45,48],[38,45,48,45]]},
 elm:{title:'Elm',genre:'Jazz',template:'late-lunch',key:{tonic:'F',mode:'major'},tempo:120,
   repeat:8,plays:5,ratio:.621,seed:413,
   mix:{keys:{voice:'moonlight',vol:.98,pan:-.12,rev:.18},bass:{voice:'upright',vol:.36},drums:{vol:.337},gtr:{on:false}},
   chords:['Gm9','C13','Fmaj9','Dm7'],
   low:[[31,34,38,37],[36,40,43,42],[41,40,36,37],[38,36,33,32]]},
 stove:{title:'Blue Stove',genre:'Blues',template:'blues-shuffle',key:{tonic:'A',mode:'major'},tempo:96,
   repeat:4,plays:3,ratio:.662,seed:76,
   mix:{keys:{on:true,voice:'meta',part:'comp',vol:.79,pan:-.12,rev:.19},
     bass:{voice:'finger',vol:.552},drums:{kit:'drs',vol:.387},gtr:{on:false}},
   chords:['A7','A7','A7','A7','D7','D7','A7','A7','E7','D7','A7','E7'],
   low:{A7:[33,40,42,40],D7:[38,36,35,33],E7:[40,38,37,35]}}
};
function chance(seed,bar,salt){
 let x=(seed+Math.imul(bar+19,0x9e3779b1)+Math.imul(salt+7,0x27d4eb2d))|0;
 x=Math.imul(x^(x>>>16),0x7feb352d);x=Math.imul(x^(x>>>15),0x846ca68b);
 return ((x^(x>>>16))>>>0)/4294967296;
}
export function cycle(T,id,pass=0,opts={}){
 const p=presets[id],{tempo=p.tempo,seed=p.seed,steady=false,shift=0,mute=[]}=opts;
 if(!Number.isInteger(pass)||pass<0||tempo<54||tempo>180||shift< -5||shift>6)throw Error('Practice range');
 const key={...p.key};
 if(shift)key.tonic=T.pcName((T.tonicPc(key)+shift+12)%12,key);
 const adjusted=!opts.referencePulse;
 const jazz=id==='elm',blues=id==='stove',funk=id==='latch',soul=id==='linen';
 const size=p.chords.length, events=[], fills=[],beat=60/tempo;
 const section={id:'v'+pass,name:p.title,bars:size,energy:3,fill:false,mute:{},
   chords:p.chords.map(c=>[T.parseChord(c,p.key)])};
 const time=s=>{
   const d=s%(jazz||blues?4:2),mid=jazz||blues?2:1;
   return (s+Math.min(d,2*mid-d)*(2*p.ratio-1))*beat/4;
 };
 const emit=e=>{if(!mute.includes(e.inst))events.push(e)};
 const play=fingers({emit,time,shift,voice:p.mix.keys.voice,end:size*4*beat});
 const phrase=steady?0:pass;
 if(!jazz)accompany(play,id,phrase);
 else{
   const feel=opts.feel??([1,4,6].includes(phrase%8)?'pocket':'line');
   swing(play,phrase,feel);
 }
 for(const [i,symbol] of p.chords.entries()){
   const b=i*16,bar=(steady?0:pass)*size+i,step=bar%4;
   const coin=k=>chance(seed,bar,k),last=i===size-1;
   const end=last&&!steady&&(blues||pass%2===1);
   let fill=end?(blues?pass:Math.floor(pass/2))%4:-1;
   if(fill>=0)fills.push({bar,owner:['bass','drums','keys','drums'][fill]});
   const shade=steady?1:.965+coin(1)*.067;
   const touch=(s,k)=>shade*(1+(coin(s*2+k)-.5)*.092);
   const low=p.low[i]??p.low[symbol];
   const push=(inst,n,s,d,v,ms=0,art)=>{
     const pos=b+s;
     let pitch=n+shift;
     if(inst==='bass'){if(pitch<28)pitch+=12;if(pitch>52)pitch-=12}
     const t=time(pos)+ms/1000,off=Math.min(time(pos+d)+ms/1000,time(b+16)-.022);
     let strength=v*touch(s,inst==='bass'?9:7);
     // Round robins on the Studio upright differ markedly around A1–C2.
     // Shape the note in its sounding register, after transposition.
     if(jazz&&adjusted&&inst==='bass'&&s!==15){
       const nominal=pitch>=33&&pitch<=36?(pitch===36?.763:.734):
         pitch>=37&&pitch<=39?.407:pitch>=40&&pitch<=43?.438:
         pitch>=44&&pitch<=46?.431:.576;
       strength=nominal*(1+.41*(strength/.616-1));
       if(nominal>.7)strength=Math.min(.806,strength);
       if(nominal<.46)strength=Math.min(.462,strength);
     }
     emit({inst,k:'on',n:pitch,t,v:strength,...(art?{art}:{})});
     emit({inst,k:'off',n:pitch,t:off,...(inst==='keys'?{t0:t}:{})});
   };
   const bass=(s,n,d,v=.58,ghost=false)=>push('bass',n,s,d,v,soul?9:funk?1:2,ghost?'ghost':'pluck');
   const hit=(s,p,v,ms=0)=>emit({inst:'drums',k:'hit',p,t:time(b+s)+ms/1000,v:v*touch(s,3)});
   const [r,f,x,y]=low;
   const variation=!steady&&pass>0&&coin(4)<.43;
   if(soul){
     // Two quiet offbeat answers between longer chords. Hold the top G
     // through F to E. Let the bass play the pickup alone on its turn.
     bass(0,r,i===0?9.46:6.8,.644);
     bass(i===0?10:7,f,2.5,.51);
     if(!last&&i!==0&&variation)bass(11,x,2.2,.467);
     if(!last){if(i!==2)bass(14,y,1.57,.437)}
     else if(fill===0){bass(11,36,1.45,.52);bass(13,34,1.38,.446);bass(15,31,.79,.47)}
     else bass(12,31,2.96,.489);
     for(const s of (i===0?[0,10]:i===3?[0,7,12]:[0,7]))hit(s,'K',s?.493:.652);
     hit(4,'X',.487,12);hit(12,'X',.514,12);
     for(let s=0;s<16;s+=2)hit(s,s===14&&fill===1?'O':'H',[.332,.218,.31,.224][s/2%4],s%4?0:4);
     if(!last&&variation)hit(11,'S',.105,8);
     if(fill===3){hit(13,'S',.146,5);hit(15,'S',.227,2)}
   }else if(funk){
     const odd=i%2;
     bass(0,r,3,.697);
     if(!odd){bass(5,f,.81,.45);bass(6,x,1.69,.59);bass(10,y,1.93,.566);bass(14,x,1.44,.501)}
     else{
       if(variation)bass(3,r,.43,.29,true);
       bass(6,f,1.6,.545);bass(10,r,2.18,.626);
       if(fill===0){bass(13,40,.72,.422);bass(14,38,.9,.485);bass(15,36,.71,.512)}
       else if(i===1)bass(14,36,1.35,.495);
     }
     for(const s of [0,6,10])hit(s,'K',s===0?.729:s===6?.53:.637);
     hit(4,'S',.627,2);hit(12,'S',.59,2);
     for(let s=0;s<16;s+=2)hit(s,s===14&&fill===1?'O':'H',[.391,.221,.345,.249][s/2%4],1);
     if(!odd)hit(11,'S',.132);
     if(fill===3){hit(13,'S',.176);hit(15,'S',.295)}
     // G C E -> F# C E. A single finger changes the grip’s lowest note.
     const grip=i<2?[55,60,64]:[54,60,64];
     for(const s of (odd?[2,5]:variation?[11]:[11,13])){
       const up=s%2,gu=up?[2,1,0]:[0,1,2];
       for(const [j,k] of gu.entries()){
         const n=grip[k]+(shift< -3?shift+12:shift);
         emit({inst:'gtr',k:'pluck',t:time(b+s)+.003+.005*j,s:k+2,n,v:(s===2?.42:.361)*shade,mute:.253});
         emit({inst:'gtr',k:'damp',t:time(b+s+.83),s:k+2,fast:true,relMs:37});
       }
     }
   }else if(jazz){
     const line=variation?[[31,33,34,35],[36,34,33,31],[41,43,45,40],[38,36,33,32]][i]:low;
     line.forEach((n,j)=>bass(j*4,n,j===3?(fill===0?2.77:3.73):3.9,j===0?.691:j%2?.587:.613));
     if(fill===0)bass(15,30,.74,.399);
     for(const s of [0,4,8,12]){
       const ride=adjusted?[[.418,.511,.392,.535],[.389,.498,.421,.556],
          [.464,.543,.402,.525],[.373,.517,.39,.496]][i][s/4]:s%8?.556:.434;
       hit(s,'R',ride);
       if(s%8)hit(s,'P',.57,2);
       hit(s,'K',adjusted?(s===0?.253:s===8?.174:.125):s?.199:.334);
     }
     hit(6,'R',adjusted?(i%2?.262:.31):.321);hit(14,'R',adjusted?(i===2?.251:.335):.367);
     if(i===1&&variation)hit(10,'S',.21,6);
     if(fill===1)hit(10,'S',.304);
     if(fill===3){hit(10,'S',.211);hit(12,'S',.255);hit(14,'S',.311)}
   }else{
     // A slow-change twelve-bar shuffle. The backbeat does not move
     // during the turnaround. E7 always occupies the entire last bar.
     const walk=symbol==='A7'&&i%2===1?[33,37,40,i===3?39:37]:low;
     for(const [j,n] of walk.entries()){
       const skip=(j===0||j===2&&i%2===0)&&!last;
       bass(j*4,n,skip?1.91:j===3&&fill===0?1.9:3.62,j===0?.669:.576);
       if(skip)bass(j*4+2,n,1.36,.339);
     }
     if(fill===0)bass(14,32,1.63,.49);
     for(const s of [0,4,8,12]){
       hit(s,'K',s===0?.658:s===8?.58:.307);
       hit(s,'H',s%8?.324:.397,2);hit(s+2,'H',.235,1);
       if(s%8)hit(s,'S',.537,5);
     }
     if(fill===1)hit(14,'S',.278);
     if(fill===3){hit(10,'S',.227);hit(14,'S',.336)}
   }
 }
 events.sort((a,b)=>a.t-b.t);
 return {events,section,key,tempo,fills,length:size*4*beat};
}
// Isolated Jam adapter. The stock arranger owns chart marks and timing.
// Create a fresh session for a change of key, tempo or player selection.
export function practice(B,template,id,opts={}){
 const p=presets[id];
 if(template.id!=='v2:'+p.template)throw Error('Unexpected instrument template');
 const config=structuredClone(opts),T=B.mods.theory,first=cycle(T,id,0,config);
 const song=B.buildTrackV2Song(template);
 for(const [name,settings] of Object.entries(p.mix))Object.assign(song.band[name],settings);
 for(const name of config.mute??[])song.band[name].on=false;
 delete song.jamResponse;
 delete song.trackV2Id;
 delete song.trackVersion;
 delete song.preset;
 delete song.invitation;
 Object.assign(song,{title:p.title,key:first.key,tempo:first.tempo,sections:[first.section]});
 const base=B.mods.arranger.arrange(song,{loop:true,ending:false});
 if(Math.abs(base.length-first.length)>.000001)throw Error('Practice form changed');
 const plan=(pass=0)=>{
   const a=cycle(T,id,pass,config);
   return {...structuredClone(base),events:a.events};
 };
 return {song,plan};
}
// Print a pickup cycle and another cycle after the last bar. This lets
// the loop editor preserve ambience across both ends of the phrase.
export function loopTrial(T,id,opts={}){
 const p=presets[id],parts=Array.from({length:p.repeat+2},(_,k)=>cycle(T,id,(k+p.repeat-1)%p.repeat,opts));
 return {title:p.title,template:p.template,mix:p.mix,mode:'loop',key:p.key,tempo:p.tempo,
    sections:parts.map((a,i)=>({...a.section,id:'p'+i})),
    length:parts.length*parts[0].length,
    events:parts.flatMap((a,i)=>a.events.map(e=>({...e,t:e.t+i*a.length,...(e.t0==null?{}:{t0:e.t0+i*a.length})})))};
}
