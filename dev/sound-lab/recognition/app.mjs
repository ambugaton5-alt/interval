import {loadPlayer} from './player.mjs';
import {Rehearsal} from './session.mjs';
import {Returns,extract} from './memory.mjs';
let theme=new Returns(globalThis.IntervalBrain),score,clock,chosen;
const el=id=>document.getElementById(id),set=(id,s)=>{if(el(id).textContent!==s)el(id).textContent=s;};
const guide={
  water:['Low strings','4 bars'],stone:['Seven eighths','Raised a minor third'],
  arc:['Short and syncopated','Funk'],rain:['Waltz','Down a whole step'],stranger:['A new ending','Outside the book']
};
const canvas=el('chart'),pen=canvas.getContext('2d');
const options={style:'auto',bpm:112};
let ctx,player,loading,band,source,monitor,node,stream,generation=0,current,latest,trail=[],answer,offset=0;
let strokes=[];
let groupId='',lineup;
const togetherHint='Play ten notes and let the last one ring for two beats. Listen for the bass.';
const harmonyHint='Let a familiar note ring for three beats. Listen for a bass change under the piano.';
const pocketHint='Leave a little space. Listen for the drummer keeping time as the piano comes in.';
const tradeHint='Let a falling triad settle. Listen for the drummer to pick up the bass rhythm.';
// The original timing can cut a studio take into two calls. Keep all
// attacks visible across that interruption without changing live memory.
const phrase=()=>current==='turn'&&band.line.length?[...band.previous,...band.phrase]:band.phrase;

const motion=matchMedia('(prefers-reduced-motion: no-preference)');
let cursor=0;
function paint(){
  const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(devicePixelRatio||1,2);
  canvas.width=w*d;canvas.height=h*d;
  pen.scale(d,d);
  const grid=(x,y,xx,yy,color)=>{
    pen.strokeStyle=color;pen.beginPath();pen.moveTo(x,y);pen.lineTo(xx,yy);pen.stroke();
  };
  const notes=trail.slice(current==='turn'||current==='take'?-36:-32);
  const when=notes[0]?.t??0;
  const end=answer?.end??Math.max((notes.at(-1)?.t??0)+1.4,(strokes.at(-1)?.at??0)+.14);
  const len=Math.max(3,end-when);
  const time=t=>9+(t-when)/len*(w-19);
  const bass=strokes.filter(a=>a.at>=when&&a.at<end&&a.events.some(e=>e.part==='bass'));
  el('bass').hidden=!bass.length;
  if(bass.length)set('bass-count',bass.length===1?'1 bass entry':bass.length+' bass entries');
  const pitches=notes.map(e=>e.midi).filter(Number.isFinite);
  const lo=Math.min(...pitches,48)-3,hi=Math.max(...pitches,59)+3;
  const y=m=>12+(hi-(m??lo))/(hi-lo)*(h-(bass.length?45:34));
  for(let j=0;j<=8;j++)grid(0,h*j/8,w,h*j/8,'#ffffff19');
  for(let j=0;j<32;j++)grid(9+j*(w-19)/32,0,9+j*(w-19)/32,h,j%4?'#ffffff0b':'#ffffff1c');
  if(!notes.length&&!answer){
    for(let j=0;j<w;j+=3)grid(j,h/2-1,j,h/2+1,'#9cadab');
    return;
  }
  if(answer?.chords){
    // Leave the music visible through the whole four-bar window. Pitch
    // moves vertically, with separate lanes for each of the drum limbs.
    const names={i9:'Cm9',i:'Cm',iv9:'Fm9',iv:'Fm',bII:'D♭',bIImaj7:'D♭maj7',bIII:'E♭',
      bIIImaj7:'E♭maj7',bVI:'A♭',bVImaj7:'A♭maj7',bVII:'B♭',V:'G',V7:'G7',
      V7b9:'G7♭9',V7sus4:'G7sus4',Imaj9:'Cmaj9'};
    const spb=60/answer.bpm;
    pen.font='12px Text, sans-serif';
    for(const [i,c] of answer.chords.entries()){
      const bar=time(i*4*spb);
      grid(bar,0,bar,h,'#c8e0e355');
      pen.fillStyle='#c8e0e3';pen.fillText(names[c.token]??c.token,bar+5,15);
    }
    const pitched=answer.events.filter(e=>e.midi).map(e=>e.midi);
    const bottom=Math.min(42,...pitched),ceiling=Math.max(46,...pitched);
    const room=answer.events.some(e=>e.lane)?35:8;
    for(const e of answer.events){
      const top=e.lane?h-(e.lane==='K'?5:e.lane==='S'?13:21):
        24+(ceiling-e.midi)/(ceiling-bottom)*(h-room-24);
      pen.fillStyle=e.fromTheme?'#ff9d64':e.lane?'#609ead':'#80ccf0';
      pen.fillRect(time(e.b*spb),top,Math.max(2,(w-19)*e.d/16-1),e.fromTheme?5:3);
    }
    if(motion.matches&&cursor<answer.end)grid(time(cursor),0,time(cursor),h,'#fff9e4cb');
    return;
  }
  if(answer){
    grid(time(answer.at),0,time(answer.at),h,'#80ccf06e');
    const spb=60/answer.bpm;
    for(let b=answer.pickup||answer.meter;b<(answer.end-answer.at)/spb-.01;b+=answer.meter){
      const middle=time(answer.at+spb*b);
      grid(middle,0,middle,h,'#80ccf052');
    }
    for(const a of answer.events){
      const py=a.part==='drums'?h-6:a.part==='bass'?h*.76:Math.max(8,h*(.48-(a.midi-60)*.015));
      pen.fillStyle=a.part==='drums'?'#558d9c':'#80ccf0';
      pen.fillRect(time(answer.at+a.b*spb),py,Math.max(2,a.d*spb*(w-19)/len-1),4);
    }
    if(current&&motion.matches&&cursor>=answer.at&&cursor<answer.end){
      grid(time(cursor),0,time(cursor),h,'#fff9e4cb');
    }
  }
  for(const a of strokes){
    if(a.at<when||a.at>end)continue;
    pen.fillStyle=a.building?'#80ccf0':'#5997ae';
    pen.fillRect(time(a.at),h-9,3,a.building?8:4);
    for(const e of a.events)if(e.part==='piano'){
      pen.fillStyle='#80ccf0';
      const t=a.at+e.b*60/a.bpm;
      pen.fillRect(time(t),y(e.midi),Math.max(2,time(Math.min(end,t+e.d*60/a.bpm))-time(t)),3);
    }
  }
  for(const a of bass){
    const e=a.events.find(e=>e.part==='bass'),spb=60/a.bpm;
    pen.fillStyle='#93e6ba';
    pen.fillRect(time(a.at+e.b*spb),h-20,Math.max(3,e.d*spb*(w-19)/len),5);
  }
  for(const note of notes){
    const x=time(note.t),cy=y(note.midi);
    grid(x,cy,x,h,'#ffa3603d');
    pen.fillStyle='#ff9d64';
    pen.fillRect(x,cy-2,Math.max(3,(note.d??.08)/len*(w-19)-2),4);
    pen.beginPath();pen.arc(x,cy,2+note.vel*2,0,Math.PI*2);pen.fill();
  }
}
new ResizeObserver(paint).observe(canvas);
function detail(status,info){
  set('state',status);
  const m=latest;
  set('title',current==='take'&&band.settings.timing==='ensemble'?
    groupId?el('ensemble-'+groupId).textContent:'Trade places':
    current==='turn'?'Room to Breathe':current==='take'?
    el('sustain').querySelector('[aria-current]')?.textContent:m?.title??(info?'Open improvisation':m?.alternatives>1?'Several possibilities':'Listening for a phrase'));
  const leader=band.conductor;
  const meter=info?.meter??leader?.meter??m?.meter, tempo=info?.bpm??leader?.clock.bpm??m?.bpm;
  const facts=[m?.section,m?.bar?'Bar '+m.bar:'',m?.shift?(m.shift>0?'+':'')+m.shift+' st':'',
    meter===3.5?'7/8':meter?meter+'/4':'',tempo?Math.round(tempo)+' bpm':'',
    info&&el('style').querySelector('option[value="'+info.style+'"]')?.textContent,
    current==='live'&&info?.rolling&&groupId&&el('group').selectedOptions[0].textContent].filter(Boolean);
  set('facts',facts.join('  ·  ')||'Listening locally');
  set('count',trail.length?trail.length+' attacks':'Waiting for a phrase');
  el('remember').disabled=!band.canRemember;
  el('carry').disabled=!answer||current==='form'||!extract(trail,answer.bpm,answer.meter).length;
  paint();
}
function memory(){
  el('forget').disabled=!band.saved.length&&!trail.length&&!chosen;
  el('develop').disabled=!score||!chosen;
  el('plain').disabled=!score;
  if(!chosen)set('theme','Play a phrase, then choose its ending as the theme.');
  set('saved',band.saved.length?'In this tab · '+band.saved.map(r=>r.title).join(', '):
    'Remembered phrases stay in this tab until you clear them or close the page.');
}
function halt(){
  generation++;
  set('copper','Guitar');
  canvas.setAttribute('aria-label','Copper marks your phrase. Blue marks the band. Green marks a bass note under the guitar.');
  clearInterval(clock);
  if(current==='form')answer=null;
  stream?.getTracks().forEach(t=>t.stop());stream=null;
  if(node){node.port.onmessage=null;node.port.postMessage('close');node.disconnect();node.port.close();node=null;}
  source?.disconnect();source=null;
  monitor?.disconnect();monitor=null;
  player?.stop();
  current=null;cursor=0;paint();el('stop').disabled=true;
  document.querySelectorAll('.take,.pair button').forEach(b=>b.removeAttribute('aria-current'));
  el('timing').disabled=el('group').disabled=false;el('cue').disabled=true;
  set('meter','Input off');set('state','Stopped');
}
function fail(err){
  halt();set('state','Stopped');
  set('caption',err.name==='NotAllowedError'?'Microphone access is off. Studio takes are still available.':
    'Could not start this take. '+err.message);
}
function listen({data},token){
  if(token!==generation)return;
  try{
    const {t,wall,events,pending,peak}=data;
    offset=wall-t;
    if(current==='live')set('meter',peak<.0001?'Input quiet':'Input '+Math.round(20*Math.log10(peak))+' dB');
    const floor=ctx.currentTime-offset+.025;
    const adaptive=['harmony','pocket','ensemble'].includes(band.settings.timing);
    if(adaptive&&(pending||events.length)){
      if(pending||events.some(e=>e.k==='on'))player.withdraw();
      else player.cancelQueued();
      for(const a of strokes)if(a.at+.05>=t)
        a.events=a.events.filter(e=>!e.midi||a.at+e.b*60/a.bpm<t);
    }
    const actions=band.advance(t,events,pending,floor);
    const leader=band.conductor;
    el('cue').disabled=current!=='live'||!leader||leader.cued||!!band.playing||pending||band.line.length<5;
    if(events.length){
      latest=band.match;trail=phrase();answer=null;
      detail('Listening');memory();
      if(leader&&!leader.cued){
        set('caption',band.settings.timing==='ensemble'?tradeHint:leader.pocket?pocketHint:adaptive?current==='live'?harmonyHint:'Listen for the guitar’s last D. Green marks the bass and blue marks the piano and drums.':
          leader.touch?current==='turn'?'Listen for the bass. A green line marks where it joins the guitar.':togetherHint:
          leader.building?'The drummer is picking up the intensity.':
          band.settings.timing==='cue'?'Choose Take the lead to bring in the piano and bass.':
          'The drummer follows your time. Leave a gap for the piano and bass.');
      }
    }
    for(const a of actions){
      if(a.type==='groove'){
        if(a.at>=floor){
          if(adaptive){
            player.play(a.events.filter(e=>e.part==='drums'),a.bpm,offset+a.at,{append:true});
            const support=a.events.filter(e=>e.part!=='drums');
            if(support.length)player.play(support,a.bpm,offset+a.at,{append:true,support:true});
          }else player.play(a.events,a.bpm,offset+a.at,{append:true});
          strokes.push(a);
          if(strokes.length>48)strokes.shift();
          paint();
        }
        continue;
      }
      if(a.type==='stop'){
        player.stop();answer=null;el('carry').disabled=true;
        set('state','Listening');set('caption','The band has left space for your new phrase.');
        continue;
      }
      if(a.type==='slice'){
        if(answer?.rolling&&a.at>=floor){
          player.play(a.events,a.bpm,offset+a.at,{append:true});
          answer.events.push(...a.events.map(e=>({...e,b:e.b+(a.at-answer.at)*a.bpm/60})));
          paint();
        }
        continue;
      }
      answer=a.rolling?{...a,events:[]}:current==='live'?theme.live(a):a;latest=a.match;trail=phrase();
      if(!a.rolling)player.play(answer.events,a.bpm,Math.max(ctx.currentTime+.025,offset+a.at),{append:adaptive});
      set('caption',answer.description);
      detail('Ready to answer',answer);
    }
    if(answer&&t>=answer.at&&t<answer.end&&t-cursor>.03){
      cursor=t;
      if(el('state').textContent!=='Band playing')detail('Band playing',answer);
      else if(motion.matches)paint();
    }
    if(answer&&t>=answer.end&&cursor<answer.end){
      cursor=answer.end;
      if(current==='live'&&!answer.rolling)theme.finished(answer);
      detail(current==='live'?'Your turn':'Take complete',answer);
      if(current!=='live') {
        // Allow the room and cymbal tails to decay naturally.
        node.port.postMessage('close');node.port.onmessage=null;node.disconnect();node.port.close();node=null;
        document.querySelectorAll('.take,.pair button').forEach(b=>b.removeAttribute('aria-current'));
      }
    }
    if(current!=='live'&&!answer&&t>source.buffer.duration+5){
      halt();set('caption','No clear release. Play another take to start again.');
    }
  }catch(e){fail(e);}
}

async function clip(id,kind){
  const response=await fetch('/demo/'+id+'-'+kind+'.f32');
  if(!response.ok)throw Error('Demo is missing.');
  const samples=new Float32Array(await response.arrayBuffer());
  const b=ctx.createBuffer(1,samples.length,48000);b.copyToChannel(samples,0);
  const s=ctx.createBufferSource();s.buffer=b;
  return s;
}
async function audio(token){
  ctx??=new AudioContext({sampleRate:48000,latencyHint:'interactive'});
  await ctx.resume();
  if(token!==generation)return;
  loading??=Promise.all([loadPlayer(ctx),ctx.audioWorklet.addModule('/input.mjs')]).catch(e=>{loading=null;throw e;});
  const [ready]=await loading;
  if(token===generation)player=ready;
}

// The performer controls the comparison. A four-bar passage is decided
// only as its boundary approaches. A new take cancels the entire pass.
async function perform(enabled){
  halt();const token=generation;current='form';
  band.clear();latest=answer=null;trail=[];strokes=[];memory();paint();
  el('stop').disabled=false;el('carry').disabled=el('remember').disabled=true;
  const value=el('scene').value,all=value==='all';
  const list=score.filter(s=>all||s.bar===Number(value));
  set('copper','Theme');
  canvas.setAttribute('aria-label','Four bars. Copper marks the returning theme and blue marks the supporting parts.');
  if(canvas.getBoundingClientRect().top<0)el('stop').scrollIntoView({block:'center',behavior:motion.matches?'smooth':'instant'});
  set('state','Preparing');set('title','The long way home');set('count','Trio');
  set('facts','Piano · bass · drums');set('caption','Loading the players.');
  try{
    await audio(token);
    if(token!==generation)return;
    const start=ctx.currentTime+.13,period=16*60/list[0].bpm,base=theme.time;
    let next=0,shown=-1,upcoming;
    const labels={water:'Still water',pocket:'Dance groove',weight:'Heavy riff',rise:'The ascent',
      glass:'After the swell',fault:'Breakdown',shore:'Home'};
    function tick(){
      if(token!==generation)return;
      try{
        const t=ctx.currentTime-start;
        if(t>=period*list.length){
          clearInterval(clock);cursor=period;paint();
          set('state','Take complete');return;
        }
        const bar=Math.max(0,Math.floor(t/period));
        if(next<bar)next=bar;
        if(next<list.length&&t>=next*period-.32){
          const item=list[next];
          const s=theme.visit(item,{enabled,at:base+item.at});
          const events=s.events.map(e=>e.lane==='O'?{...e,lane:'H',vel:.92}:e);
          const late=Math.max(0,t-next*period);
          const remaining=events.filter(e=>e.b*60/s.bpm>=late).map(e=>({...e,b:e.b-late*s.bpm/60}));
          player.play(remaining,s.bpm,start+next*period);
          upcoming={...s,events,at:0,end:period};
          next++;
        }
        if(shown!==bar){
          shown=bar;answer=upcoming;
          set('state',enabled?'With theme':'As written');
          set('title',labels[answer.section]);
          set('count','Trio');
          const first=all?bar*4+1:score.indexOf(list[0])*4+1;
          set('facts','Bars '+first+'–'+(first+3)+'  ·  4/4  ·  '+answer.bpm+' bpm');
          set('caption',!answer.recall?(enabled?'The band leaves the theme aside here.':'The band plays the original passage.'):
            answer.role==='riff'?'The kick and bass carry the accents against a steady four.':
            answer.role==='bass'?'The bass takes the rhythm. The piano answers in the gaps.':
            answer.inverse?'The pianist turns the intervals upside down.':'The piano stretches your ending over the chord changes.');
          cursor=0;paint();
        }
        cursor=t-bar*period;
        if(motion.matches)paint();
      }catch(e){fail(e);}
    }
    clock=setInterval(tick,35);tick();
  }catch(err){if(token===generation)fail(err);}
}
async function start(id,button,timing='original',harmony='auto'){
  halt();const token=generation;current=id;
  el('timing').disabled=el('group').disabled=id==='live';
  groupId=id==='live'?el('group').value:button?.value||'';
  band.settings=id==='turn'||id==='take'?{style:'soul',bpm:108,timing,harmony}:options;
  options.timing=id==='live'?el('timing').value:'original';
  el('stop').disabled=false;el('remember').disabled=true;el('carry').disabled=true;
  button?.setAttribute('aria-current','true');
  trail=[];strokes=[];answer=null;latest=null;band.clear();memory();paint();
  set('state','Preparing');set('facts','On this device');set('count','Waiting for a phrase');
  set('title',id==='live'?'Guitar input':'Loading the players');
  set('caption',id==='live'?'Use a dry signal and headphones. '+(options.timing==='ensemble'?tradeHint:options.timing==='pocket'?pocketHint:options.timing==='harmony'?harmonyHint:options.timing==='together'?togetherHint:'Play, then leave space for two bars.'):
    'The band hears the dry signal. You hear the guitar through the amp.');
  try{
    await audio(token);
    if(token!==generation)return;
    if(id==='live'){
      const mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,autoGainControl:false,noiseSuppression:false}});
      if(token!==generation){mic.getTracks().forEach(t=>t.stop());return;}
      stream=mic;
      stream.getAudioTracks()[0].onended=()=>{if(generation===token)halt();};
      source=ctx.createMediaStreamSource(stream);
      const splitter=ctx.createChannelSplitter(2);
      source.connect(splitter);source=splitter;
    }else{
      const pair=await Promise.all([clip(id,'dry'),clip(id,'amp')]);
      if(token!==generation)return;
      [source,monitor]=pair;
    }
    node=new AudioWorkletNode(ctx,'interval-dry-input',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[1],
      processorOptions:{softPicks:band.settings.timing!=='original'}});
    node.port.onmessage=message=>listen(message,token);
    node.onprocessorerror=()=>{if(generation===token)fail(Error('The listener stopped.'));};
    node.connect(ctx.destination);
    source.connect(node,0,0);
    if(monitor){
      const at=ctx.currentTime+.065;
      source.start(at);monitor.connect(ctx.destination);monitor.start(at);
    }
    set('meter',monitor?'Studio take':'Input on');
    detail('Listening');
  }catch(err){if(token===generation)fail(err);}
}
el('stop').onclick=()=>{halt();set('caption','Input closed. Choose another take or listen again.');};
el('start').onclick=()=>start('live');
el('cue').onclick=()=>{
  if(current==='live'&&band.cue()){
    el('cue').disabled=true;
    set('caption',band.active?'Release the string when you’re ready.':'The band will come in on the pulse.');
  }
};
el('timing').onchange=()=>{
  el('group-label').hidden=el('timing').value!=='ensemble'||!lineup;
  if(current&&current!=='live')return;
  set('caption',el('timing').value==='ensemble'?tradeHint:el('timing').value==='pocket'?pocketHint:el('timing').value==='harmony'?harmonyHint:el('timing').value==='together'?togetherHint:
    el('timing').value==='cue'?'Play at least five notes. Choose Take the lead when you want an answer.':
    el('timing').value==='follow'?'Set a tempo hint near your opening beat. The drummer joins in as you play.':
    'Play a phrase and leave a little space for the band.');
};
el('style').onchange=e=>options.style=e.target.value;
el('tempo').onchange=e=>{options.bpm=Math.min(190,Math.max(55,+e.target.value||112));e.target.value=options.bpm;};
el('remember').onclick=()=>{
  try{
    const ref=band.remember();memory();el('remember').disabled=true;
    set('caption',ref.title+' saved in this tab. Play it again to hear the band respond.');
  }catch(e){set('caption',e.message);}
};
el('forget').onclick=()=>{
  halt();band.forget();theme.clear();chosen=null;latest=answer=null;trail=[];strokes=[];memory();detail('Ready');
  set('title','The floor is yours');set('caption','Session phrases cleared.');
};
window.addEventListener('pagehide',()=>{
  halt();band?.forget();player?.dispose();ctx?.close();ctx=player=loading=null;
  chosen=null;theme.clear();
  latest=answer=null;trail=[];strokes=[];
  if(band){memory();detail('Ready');set('caption','Choose a take or listen to your input.');}
});
try{
  const [{refs,available,comparison,sustain,ensemble,personalities},form]=await Promise.all(['/book.json','/form.json'].map(async url=>(await fetch(url)).json()));
  score=form;
  // Older local servers still offer the preceding set of takes.
  const exchange=ensemble?(await import('/ensemble/live.mjs')).exchange:null;
  lineup=personalities?(await import('/personality/band.mjs')).lineup:null;
  band=new Rehearsal(refs,options,lineup?
    args=>exchange(groupId?{...args,players:lineup(groupId)}:args):exchange);
  if(exchange){
    el('timing').add(new Option('Trade places','ensemble'));
    el('exchange-help').hidden=false;
    el('ensemble').hidden=false;
    el('ensemble').onclick=()=>start('take',el('ensemble'),'ensemble');
    if(lineup){
      el('group').onchange=()=>{
        if(!current)set('caption',el('group').value?lineup(el('group').value).description:tradeHint);
      };
      if(sustain){
        el('quartets').hidden=false;
        el('quartets').querySelector('.pair').prepend(el('ensemble'));
        set('ensemble','Original');
        for(const button of el('quartets').querySelectorAll('button[value]'))
          button.onclick=()=>start('take',button,'ensemble');
      }
    }
  }
  set('titles',[...new Set(refs.map(r=>r.title))].join(' · '));
  memory();
  el('carry').onclick=()=>{
    if(!answer||current==='form')return;
    theme.clear();
    chosen=theme.hear(trail,answer,0);
    if(!chosen)return;
    memory();
    const meter=chosen.meter===3.5?'7/8':chosen.meter+'/4';
    set('theme',(latest?.title??'Your phrase')+' · '+chosen.length+' notes in '+meter+'. The band can recall this ending after two more live exchanges.');
    el('carry').disabled=true;
  };
  el('plain').onclick=()=>perform(false);
  el('develop').onclick=()=>perform(true);
  el('start').disabled=false;
  if(comparison){
    el('comparison').hidden=false;
    el('reprise').onclick=()=>start('turn',el('reprise'),'harmony');
    for(const id of ['original','follow','together']){
      const button=el(id);
      button.onclick=()=>start('turn',button,id);
    }
  }
  if(sustain){
    el('sustain').hidden=false;
    el('pocket').onclick=()=>start('take',el('pocket'),'pocket');
    for(const [id,choice] of [['open','open'],['support','support'],['turning','auto']])
      el(id).onclick=()=>start('take',el(id),'harmony',choice);
  }
  for(const id of available){
    const b=document.createElement('button');b.className='take';b.id=id;
    b.innerHTML='<span>'+guide[id][0]+'</span><small>'+guide[id][1]+'</small>';
    b.onclick=()=>current===id&&node?el('stop').click():start(id,b);
    el('takes').append(b);
  }
  if(!available.length)set('takes','Run the clip preparation command in the studio notes to add examples.');
}catch(e){fail(e);}
