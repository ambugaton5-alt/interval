import {Hands} from '../slipstream/hands.mjs';

// A chair can change without changing the chart or the other three
// musicians. Times within a bar are sixteenths. Placement is in ms.
const musicians={
  iris:{part:'guitar',name:'Iris',touch:'finger',partner:'piano'},
  kit:{part:'guitar',name:'Kit',touch:'pick',partner:'drums'},
  theo:{part:'bass',name:'Theo',push:3,lilt:.088,lag:6,gate:.9,partner:'piano'},
  ren:{part:'bass',name:'Ren',push:2,lilt:0,lag:1,gate:.59,partner:'drums'},
  lou:{part:'drums',name:'Lou',lilt:.099,back:24,partner:'guitar',hand:'R'},
  nia:{part:'drums',name:'Nia',lilt:.008,back:9,partner:'bass',hand:'H'},
  alma:{part:'piano',name:'Alma',lilt:.09,lag:21,roll:11,partner:'guitar',risk:'suspension'},
  sol:{part:'piano',name:'Sol',lilt:.002,lag:6,roll:4,partner:'bass',risk:'alteration'}
};
for(const [id,player] of Object.entries(musicians))Object.freeze(Object.assign(player,{id}));
export const groups=Object.freeze({
  low:Object.freeze({name:'Low Light',guitar:'iris',bass:'theo',drums:'lou',piano:'alma',
    description:'Low Light · Listen for the lilt in the ride and the piano holding two notes across the change.'}),
  high:Object.freeze({name:'High Wire',guitar:'kit',bass:'ren',drums:'nia',piano:'sol',
    description:'High Wire · Listen for the bass pushing ahead and the short piano chords answering the kick.'})
});
const roles=['bass','drums','piano','guitar'];
export function lineup(id,swap={}){
  const group=groups[id];
  if(!Object.hasOwn(groups,id)||Object.keys(swap).some(k=>!roles.includes(k)))throw RangeError('Unknown lineup');
  const players={id,name:group.name,description:group.description,perform};
  for(const role of roles){
    const player=musicians[swap[role]??group[role]];
    if(player?.part!==role)throw RangeError('Wrong chair for '+role);
    players[role]=player;
  }
  return Object.freeze(players);
}
const pc=n=>(n%12+12)%12;
const inRange=(n,low)=>low+pc(n-low);

// Count bars from one. The foot keeps its place when another player
// takes the lead. Let only the inside sixteenths swing appreciably.
const rolling=[[0,3,6,8,11],[0,6,8,14]];
const driving=[[0,4,6,8,12],[0,4,6,8,12,14]];
export function kickPattern(loose,bar){
  return (loose?rolling:driving)[(bar-1)%2];
}
function pocketLag(loose,t,step){
  return (t%2?(loose?18:4):0)*Math.min(1,step/.55);
}

// Follow a fraction of a partner's placement without moving the clock.
// Only the unaccented reply moves, even when a cue arrives very late.
function followLag(group,heard){
  const ms=(heard.b-group.position(heard.slot))*group.step*1000;
  return Math.max(-8,Math.min(8,ms*.45));
}

// An eighth leans later than the surrounding sixteenths. At a fast
// tempo reduce the displacement rather than crowding the next attack.
function delay(member,t,step){
  return (member.lilt??0)*[0,.48,1,.38][t%4]*Math.min(step,.65)*1000;
}
function perform(ctx){
  const {s,t,group,score,bar,final,chord}=ctx;
  const changes=group.changes;
  const next=changes[(bar+1)%4];
  const harmony=score?.harmony??{root:chord.root,tones:chord.tones.map(n=>group.key+n),
    next:next.root,dominant:chord.name==='V7',carry:s===26?[group.key+3,group.key+7]:[]};
  // Let the recorded call set the high point of the live reply. Shape
  // the rise across strokes, then settle into the final suspension.
  const arc=[.84,1.06,1.13,.94,.67];
  const level=score?.energy??group.level*(arc[bar]+(arc[bar+1]-arc[bar])*t/16);
  const end=final||score?.end;
  const cadence=end&&(final?t===12:t===0);
  if(end&&!cadence)return;
  const run=ctx.keys.findLast(e=>e.motif&&s-e.slot<=5);
  const environment={...ctx,harmony,level,end,run,theme:!!score?.theme,step:group.step};
  // Each chair sees the events that have sounded before this decision.
  // A note chosen in this call cannot influence its neighbour until later.
  lowLine(environment,this.bass);
  timekeeper(environment,this.drums);
  harmonyPart(environment,this.piano);
  lead(environment,this.guitar);
}

function lowLine({group,s,t,bar,b,kit,keys,guitar,heardHead,harmony,put,log,theme,step,level,end,final,run},player){
  const root=inRange(harmony.root,29),fifth=inRange(root+7,34);
  const third=harmony.tones.find(n=>[3,4].includes(pc(n-root)));
  const high=keys.findLast(e=>e.slot>=s-t-5&&e.slot<s-t&&e.midi>=group.low+14&&!e.reply);
  const accent=kit.findLast(e=>e.slot>=s-t-5&&e.slot<s-t&&e.lane==='S'&&e.vel>.47&&!e.reply);
  const lyric=player.partner==='piano';
  const cue=lyric?high:accent;
  const placement=group.resolve?pocketLag(lyric,t,step)+Math.max(0,player.lag+[2,1,-1,2][bar]-(t%4?3:0)):
    player.lag+delay(player,t,step);
  // Listen for the backbeat before the last pickup. Theo rounds off
  // the fifth. Ren puts a little more edge on the chromatic approach.
  const back=group.resolve&&!run&&!end&&t===(lyric?13:14)&&
    kit.findLast(e=>e.slot===s-t+12&&e.lane==='S'&&e.vel>.38&&!e.reply&&!e.ghost);
  const pressure=back?Math.min(1,(back.vel-.38)/.4):0;
  const lag=back?Math.max(0,placement+followLag(group,back)):placement;
  const pluck=(midi,slots,v,extra={})=>{
    // Beat four belongs to the returning tonic in a live answer.
    const length=(group.resolve&&bar===3&&!end?Math.min(slots,12-t):slots)/4;
    const gap=lag/1000/step+.028;
    if(group.history.some(e=>e.part==='bass'&&e.b+e.d>b+lag/1000/step-.019))return false;
    const gate=end?.94:player.gate-pressure*(lyric?.22:.15);
    const d=extra.art==='ghost'?.17:Math.min(length-gap,Math.max(.18,length*gate));
    if(d<.12)return false;
    const touch=1+pressure*(lyric?-.14:.13);
    put('bass',lag,d,v*(.71+.46*level)*touch,{midi,...extra,...(back?{reply:true}:{})});
    if(back)log('bass',lyric?'ease the fifth after four':'clip the approach after four',[back]);
    return true;
  };
  if(end){pluck(root,final?7:12,.56);return;}
  if(run){
    if(!t||t===8){
      if(pluck(root,group.resolve&&!t?5:lyric?7:4,.57,{reply:true}))log('bass','anchor the piano run',[run]);
    }else if(group.resolve&&t===6){
      pluck(fifth,2,.5,{reply:true});
    }else if(t===14&&harmony.root!==harmony.next)pluck(inRange(harmony.next-1,29),2,.44);
    return;
  }
  if(!theme&&bar<2){
    // On a partner's late accent, reverse the short and long pickups.
    const push=cue?5-player.push:player.push;
    if(!t)pluck(root,push,.69);
    if(t===push&&heardHead.length===1&&pluck(fifth,6-push,lyric?.49:.56))
      log('bass',cue?'turn the pickup around':'offer the pickup',cue?[cue]:[]);
    if(t===6)pluck(inRange(third??root,34),group.resolve?2:lyric?6:3,.71);
    if(group.resolve&&t===8)pluck(root,lyric?5:3,.66);
  }else{
    if(!t)pluck(root,lyric?6:3,.67);
    const responding=kit.findLast(e=>e.slot>=s-6&&e.lane==='K'&&e.reply);
    if(t===3&&!lyric)pluck(fifth,2,.5);
    if(t===6){
      const note=responding?inRange(root,29):lyric?fifth:inRange(root,39);
      if(pluck(note,2,.53)&&responding)log('bass','keep the pickup low',[responding]);
    }
    if(t===8)pluck(!theme&&bar===2?inRange(group.key+8,33):root,lyric?5:2,.65);
    if(t===10&&!lyric&&[28,30,31,33,35].includes(root))pluck(root,1,.41,{art:'ghost'});
  }
  const lastKick=kit.findLast(e=>e.lane==='K'&&s-e.slot<=5&&!e.reply);
  const recent=guitar.findLast(e=>e.slot>=s-6&&e.vel>.55);
  if(!lyric&&t===11&&lastKick&&pluck(fifth,2,.56,{reply:true}))
    log('bass','bounce back from the kick',[lastKick]);
  if(lyric&&t===13&&!recent&&pluck(fifth,2,.45)&&!back)log('bass','connect the change');
  if(!lyric&&t===14)pluck(inRange(harmony.next-1,29),2,.55);
  if(lyric&&t===15&&step>=.56&&harmony.next!==harmony.root)
    pluck(inRange(harmony.next-1,29),1,.46);
}

function timekeeper({s,t,b,bar,group,step,kit,keys,guitar,bass,high,solo,pushed,head,put,log,level,end,score,run,muted,cutoff},player){
  if(group.resolve&&muted.includes('drums'))return;
  const swing=player.hand==='R';
  const v=.56+.72*level;
  const ms=group.resolve?pocketLag(swing,t,step):delay(player,t,step);
  const back=(swing?11:5)+[1,-1,0,2][bar];
  function hit(lane,weight,lag=0,reply=false,ghost=false){
    const fields={lane,...(reply?{reply:true}:{})};
    let vel=weight*v;
    if(group.resolve){
      if(muted.includes(lane))return false;
      // b is the slot's actual beat on the exchange clock. A muted
      // stroke cannot use a limb or change the next stroke's rebound.
      const hands=group.hands??=new Hands();
      const strike=hands.play({lane,at:b*step+lag/1000,vel,optional:ghost});
      if(!strike)return false;
      vel=strike.vel;
      fields.limb=strike.limb;
      if(ghost)fields.ghost=true;
    }
    put('drums',lag,.105,vel,fields);
    return true;
  }
  if(end){hit('K',.56);hit(swing?'R':'B',.56,7);return;}
  if(run&&!group.resolve){
    if(!t)hit('K',.6);
    if(t===4||t===12){
      hit(swing?'P':'S',swing?.47:.51,player.back);
      log('drums','give the piano the offbeats',[run]);
    }
    if(t%4===0)hit(swing?'R':'H',.37,4);
    return;
  }
  const lift=guitar.findLast(e=>s-e.slot<12&&e.vel>=.6&&e.midi>=group.low+15);
  const space=keys.findLast(e=>s-e.slot<5&&e.midi>group.low+16);
  if(!t){
    group.ride=swing?!lift||level>.58:!!lift&&level>.64;
    if(lift&&group.ride)log('drums','open the ride for the high line',[lift]);
  }
  // Give a borrowed accent one clear answer. A second bar of it
  // leaves the next development to the piano.
  const recentlyQuoted=group.resolve&&kit.some(e=>e.lane==='K'&&e.reply&&e.slot>=s-t-16&&e.slot<s-t);
  const foot=pushed&&!recentlyQuoted&&head.slice(1).some(e=>e.slot%16===t)&&
    !(group.resolve&&!swing&&t===3&&step<.45);
  const kick=group.resolve?kickPattern(swing,bar+1):
    swing?[0,10]:[0,7,10,14];
  if(foot){
    if(hit('K',swing?.49:.65,ms+3,true))log('drums','quote the bass',[...head]);
  }else if(group.resolve&&kick.includes(t)){
    const anchor=t===0||t===6||t===8||!swing&&t%4===0;
    if(anchor||!run)hit('K',t===0?.74:anchor?.62:.49,ms);
  }else if(kick.includes(t)&&!(t===7&&pushed)&&!(t===10&&swing&&space)){
    hit('K',t===0?.71:t===7?.46:.55,ms);
  }
  // Lou lets the cymbal do the work on two and four. Nia keeps the
  // backbeat close and slips a quiet left hand between guitar attacks.
  const fill=bar===3&&t>=12&&score?.transition&&!solo;
  // Lou waits for the bass on three. Nia catches the early offbeat.
  // Keep the next backbeat clear, even at the fastest rehearsal tempo.
  if(group.resolve&&!run&&!high&&(swing?t===11&&bar!==3:t===3)&&
    !kit.some(e=>e.ghost&&s-e.slot<=32)){
    const cue=bass.findLast(e=>e.slot===s-(swing?3:1)&&e.art!=='ghost'&&!e.reply&&e.vel>=(swing?.55:.46));
    const lag=ms+3;
    const gap=(group.position(s+1)-b)*step+(back-lag)/1000;
    if(cue&&gap>=.105&&hit('S',swing?.16:.19,lag,true,true))
      log('drums','feather the backbeat after the bass',[cue]);
  }
  if(t===4||t===12){
    if(swing)hit('P',.43,3);
    if(group.resolve){
      const played=hit('S',(swing?.62:.7)+(t===12?.045:0)-(run?.09:0),back);
      if(run&&played)log('drums','give the piano the offbeats',[run]);
    }else hit('S',swing?(t===4?.37:.48):.69,player.back);
  }
  if(fill&&step>.5){
    if(swing&&t===14)hit('F',.44,ms);
    if(!swing&&t===13)hit('T',.49,3);
    if(!swing&&t===14)hit('F',.54,4);
    if(t>12)return;
  }
  const extra=kit.findLast(e=>e.lane==='K'&&e.reply&&s-e.slot<=6);
  if(!swing&&t===9&&extra&&!high){
    if(hit('S',.22,13,true))log('drums','ghost after the borrowed kick',[extra]);
  }
  if(!swing&&t===15&&step>=.52&&!fill&&level>.5)hit('S',.23,7);
  if(t%2===0){
    const skip=swing&&t===2&&!lift||swing&&t===10&&solo;
    if(group.resolve){
      const weight=swing?[.56,.41,.49,.59,.54,.4,.49,.61]:[.43,.61,.41,.64,.43,.6,.41,.67];
      // On the and of three, give a ringing bass room. A short pluck
      // leaves a gap for the cymbal. Test release at listening time.
      const pluck=t===10&&!run&&bass.findLast(e=>e.slot===s-2&&!e.reply&&e.art!=='ghost'&&e.vel>.45);
      const ringing=pluck&&pluck.b+pluck.d>cutoff;
      const touch=pluck?(ringing?.8:1.12):1;
      const lag=pluck?Math.max(0,ms+3+followLag(group,pluck)):ms+3;
      if(hit(group.ride?'R':'H',weight[t/2]*(run?.77:1)*touch,lag,!!pluck)&&pluck)
        log('drums',ringing?'leave the bass ringing':'fill the released bass note',[pluck]);
    }else if(!skip)hit(group.ride?'R':'H',t%4?(swing?.34:.43):(swing?.46:.57),ms+4);
  }else if(!swing&&step>=.51&&[3,11].includes(t)&&(!solo||t===3)){
    hit('H',.24,6);
  }
}

function harmonyPart({s,t,bar,group,step,level,b,harmony,kit,bass,guitar,solo,heardHead,theme,end,final,voice,put,log,cutoff},player){
  const open=player.risk==='suspension';
  const kick=kit.findLast(e=>e.reply&&e.lane==='K'&&s-e.slot<=3);
  const guitarCue=guitar.findLast(e=>s-e.slot<7&&e.vel>=.54);
  const bassCue=bass.findLast(e=>s-e.slot<=3&&!e.reply&&e.vel>.45);
  const lag=player.lag+delay(player,t,step);
  const notes=voice(harmony.tones,group.prior,group.low+3,solo?66:70);
  function key(midi,d,v,j=0,reply=false,motif=false){
    const start=lag+player.roll*j;
    if(group.history.some(e=>e.part==='piano'&&e.midi===midi&&e.b+e.d>b+start/1000/step-.035))return;
    put('piano',start,d,v*(.83+level*.28),{midi,...(reply?{reply:true}:{}),...(motif?{motif}:{})});
  }
  function comp(len,weight,answer=false){
    let voicing=notes;
    if(solo&&!end){
      const guide=notes.filter(n=>[3,4,10,11].includes(pc(n-harmony.root)));
      voicing=guide.length>=2?guide:notes.slice(0,2);
    }else if(!open&&!end){
      voicing=notes.filter(n=>pc(n-harmony.root)!==7);
      if(harmony.dominant){
        const ninth=inRange(harmony.root+1,58);
        voicing=[...voicing.filter(n=>pc(n-harmony.root)!==2),ninth].sort((a,b)=>a-b);
      }
    }
    group.prior=notes;
    voicing.forEach((n,i)=>{
      const carry=open&&harmony.carry?.some(m=>pc(m-n)===0);
      key(n,carry?2.52:len-i*.017,weight*(i===voicing.length-1?1:.79),i,answer);
    });
  }
  if(end){comp(final?1.8:3.12,.45);return;}
  // A full live phrase requires both a heard cadence and its rhythmic
  // answer. No queued piano event or intended kick can start the run.
  if(group.resolve&&s===25&&group.cadence){
    const foot=kit.findLast(e=>e.lane==='K'&&e.reply&&e.slot>=18&&e.slot<=22);
    if(foot){
      group.solo=true;
      log('piano','develop the kick across the chord change',[foot]);
    }
  }
  if(group.solo&&s<48){
    // The 13th of IV lifts to its major third, then falls a semitone
    // as IV becomes iv. Allow the left hand to keep common tones.
    const answer=open?
      [[25,17,.6,.43],[28,19,.72,.47],[31,21,.51,.54],[34,20,.84,.48],
       [38,17,.57,.49],[41,14,.34,.4],[43,12,1.02,.42]]:
      [[25,21,.29,.57],[27,19,.28,.5],[29,17,.46,.52],[32,20,.61,.61],
       [35,17,.33,.49],[37,14,.49,.48],[40,12,.27,.54],[42,9,.61,.43]];
    const note=answer.find(n=>n[0]===s);
    if(note)key(group.low+note[1],note[2],note[3],0,true,true);
    if(s===26||s===34)for(const [j,interval] of [3,7].entries())
      key(group.low+interval,open?2.37:.46,.32,j,true);
    return;
  }
  // A released 5–3–1 over the dominant invites a short solo. The
  // pianist can keep the descent or turn it upward through the ninth.
  // A fresh guitar attack cancels every unplayed note of the response.
  const tail=guitar.slice(-3),last=tail.at(-1);
  if(group.answer&&(last!==group.answer.last||s-group.answer.start>22))group.answer=null;
  if(t===5&&harmony.name==='Asus'&&tail.length===3&&last.b+last.d<=cutoff&&
    cutoff-last.b-last.d<1.65&&tail[0].midi-last.midi===7&&tail[1].midi-last.midi===3){
    group.answer={start:s,last};
    log('piano',open?'turn the descent upward':'displace the falling triad',tail);
  }
  if(group.answer){
    const {start,last}=group.answer;
    const phrase=open?
      [[0,0,.43,.41],[2,2,.57,.46],[5,5,.68,.5],[8,7,.84,.55],
       [12,10,.58,.49],[15,7,.45,.46],[17,3,.48,.43],[19,2,.93,.39]]:
      [[0,7,.25,.64],[2,3,.31,.52],[4,0,.27,.58],[6,-1,.37,.48],[9,2,.3,.58],
       [10,3,.46,.63],[13,7,.32,.54],[16,10,.34,.59],[18,7,.21,.52],[20,5,.27,.54],[21,3,.49,.51]];
    const note=phrase.find(([offset])=>s-start===offset);
    if(note)key(last.midi+note[1],note[2],note[3],0,true,true);
    return;
  }
  if(!theme&&bar===0&&t===4&&heardHead.length>=2){
    log('piano','let the bassist finish',heardHead);
    return;
  }
  if(!theme&&bar===0&&t===9)comp(open?1.89:.36,open?.47:.62);
  if(!theme&&bar===0&&!solo){
    // Recall the player's falling third if it was heard. Otherwise
    // leave a different pickup for the bassist to recognise.
    const fall=guitar.slice(-3);
    const echo=fall.length===3&&fall.every((e,i)=>pc(e.midi-group.key)===[7,group.changes[0].tones[0],0][i]);
    if(t===12){
      if(echo){
        log('piano','recall the descending triad',fall);
        if(group.resolve)group.cadence=true;
      }
      key(group.low+19,open?.51:.29,.51);
    }
    if(t===14&&echo)key(group.low+12+group.changes[0].tones[0],.26,.42);
    if(t===15&&echo)key(group.low+12,.45,.44);
    if(t===14&&!echo&&open)key(group.low+17,.78,.43);
    if(t===15&&!echo&&!open)key(group.low+14,.31,.57);
  }
  if(!theme&&bar>0&&t===7&&kick&&bar!==3){
    if(solo)log('piano','yield to the guitar',[guitar.at(-1)]);
    else{
      if(open)key(group.low+(bar===1?21:17),.92,.52,0,true);
      else comp(.36,.63,true);
      log('piano','answer the borrowed kick',[kick]);
    }
  }
  if(!theme&&bar===0)return;
  if(open){
    if(!t&&(!guitarCue||theme||bar===2||bar===3))comp(theme?1.56:1.86,.43);
    if(t===3&&!theme&&bar===1&&guitarCue&&!solo)comp(.94,.42);
    if(t===10&&bar!==3||theme&&t===8){
      if(theme&&t===10)return;
      if(!solo||!theme)comp(theme?1.49:1.35,.48);
      else log('piano','leave the melody exposed',[guitar.at(-1)]);
    }
    if(!theme&&bar===2&&t===13&&!solo)key(group.low+12,.91,.45);
    if(!theme&&bar===3&&t===7)comp(1.65,.45);
    if(theme&&t===14&&!solo&&!guitarCue&&!harmony.dominant)
      key(inRange(harmony.tones.at(-1),61),.52,.42);
  }else{
    if(t===2&&!(theme&&solo&&guitarCue))comp(.47,.56);
    if(t===6&&theme&&bassCue&&!solo){
      comp(.32,.48,true);log('piano','clip the bass accent',[bassCue]);
    }
    if(t===9&&(!theme||!solo||harmony.dominant))comp(.57,.54);
    if(t===13&&!guitarCue&&bassCue){
      comp(.29,.59,true);log('piano','answer the bassist',[bassCue]);
    }
  }
}

function lead({score,step,s,kit,keys,put,log,b},player){
  if(!score?.guitar)return;
  const e=score.guitar;
  const soft=player.partner==='piano';
  const cue=soft?keys.findLast(n=>n.slot>=s-4&&n.b+n.d>b-.1&&n.midi>=60):
    kit.findLast(n=>n.slot>=s-3&&n.lane==='S'&&n.vel>.42);
  const contact=e.art!=='join'&&cue;
  if(contact)log('guitar',soft?'soften against the piano':'lean into the snare',[cue]);
  const {part,b:at,d,vel,...fields}=e;
  put('guitar',(at-b)*step*1000,d,contact?vel*(soft?.83:1.1):vel,fields);
}
