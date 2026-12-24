const by=id=>document.getElementById(id);
const bank=decode(JSON.parse(by('data').textContent));
by('data').remove();
by('bpm').value=bank.bpm;
by('ghost').textContent=bank.recordedGhost
  ? 'The bass part includes recorded ghost notes.'
  : 'Short, damped soft plucks supply the bass ghost notes.';
const northbound=!!bank.electric;
for(let i=0;!northbound && i<15;i++){
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',`M0 ${98+i*3} C116 ${-40+i*7} 172 ${203-i*7} 335 ${73-i*6}`);
  by('wind').append(path);
}

const turn={name:northbound?'Home':'Turn',first:42,last:46};
const regions=[{first:0,last:bank.bars.length},...bank.sections,turn];
const turnId=regions.length-1;
regions.slice(1).forEach(({name,first,last},i)=>{
  const label=i===turnId-1?(northbound?'Ending':'Bass'):name;
  by('loop').add(new Option(`Loop ${first+1}–${last} · ${label}`,String(i+1)));
});
const cells=bank.bars.map(({name},i)=>{
  const cell=document.createElement('button'),number=document.createElement('span');
  cell.className='cell';
  number.textContent=i+1;
  cell.append(number,name.replaceAll('#','♯'));
  cell.onclick=()=>change(i);
  by('chart').append(cell);
  return cell;
});
const pulses=Array.from(by('pulse').children);
const pressed=id=>by(id).getAttribute('aria-pressed')==='true';
let ctx,ready,graph,revision=0,active=null,running=false,loading=false;
let startBar,shown,here,lastVariant,repeat=false;
let edits=0,shownEdits;
const editable=northbound?bank.bars.flatMap((bar,i)=>Number.isInteger(bar.edit)?[i]:[]):[];
const editKeys=editable.map(i=>{
  const key=document.createElement('button'), bit=1<<bank.bars[i].edit;
  key.id='edit'+(i+1);
  key.innerHTML='<span>Bar '+(i+1)+'</span><strong></strong>';
  key.setAttribute('aria-label','Keep G6 at bar '+(i+1));
  key.onclick=()=>{edits^=bit;updateEdits();change();};
  by('edits').append(key);
  return key;
});
function updateEdits(){
  by('variant').value=edits===15?'1':edits===0?'0':'mixed';
  editKeys.forEach((key,j)=>{
    const bar=bank.bars[editable[j]],alt=!!(edits&(1<<bar.edit));
    key.setAttribute('aria-pressed',String(alt));
    key.lastChild.textContent=alt?bar.alternate:bar.name;
  });
}
if(northbound)updateEdits();
function fingering(bar,variant){
  const b=bank.bars[bar],alt=variant && Number.isInteger(b.edit);
  const name=alt?b.alternate:b.name,shape=alt?b.alternateShape:b.shape;
  const first=Math.max(1,Math.max(...Array.from(shape,n=>Number(n)||0))-4);
  by('chord').textContent=name.replaceAll('#','♯');
  by('grip').setAttribute('aria-label',name+' frets from low E to high E, '+
    Array.from(shape,n=>n==='x'?'muted':n==='0'?'open':n).join(', '));
  by('frets').textContent=first;
  by('neck').classList.toggle('nut',first===1);
  Array.from(by('neck').children).forEach((s,i)=>{
    const n=shape[i],open=n==='0',silent=n==='x';
    s.className=silent?'silent':open?'open':'';
    s.firstChild.textContent=silent?'×':open?'○':n;
    s.firstChild.style.top=(silent||open?-13:(Number(n)-first+.5)*20)+'%';
  });
}
const settings=()=>{
  const loop=Number(by('loop').value),{first,last}=regions[loop];
  return {first,last,bpm:Number(by('bpm').value),variant:Number(by('variant').value)||0,
    ...(northbound?{edits}:{}),
    revision,once:loop===0 && !repeat};
};
function paint(bar,beat,variant,applied=edits){
  const region=active??settings();
  const section=region.first===turn.first && region.last===turn.last
    ? turn : bank.sections.find(s=>bar>=s.first && bar<s.last);
  if(section!==shown){
    shown=section;
    by('section').textContent=section.name;
    by('chart').classList.toggle('short',section.last-section.first===4);
    cells.forEach((cell,i)=>{cell.hidden=i<section.first || i>=section.last;});
  }
  if(northbound){
    // Keep the sounding chord separate from the requested switches until
    // the audio clock acknowledges the bar boundary.
    const current=bank.bars[bar].edit;
    const audible=running?variant:Number.isInteger(current)?(applied>>current)&1:0;
    if(shownEdits!==applied || here!==bar || audible!==lastVariant){
      shownEdits=applied;
      lastVariant=audible;
      editable.forEach((i,j)=>{
        const b=bank.bars[i],alt=i===bar?audible:applied&(1<<b.edit);
        cells[i].lastChild.textContent=alt?b.alternate:b.name;
        editKeys[j].classList.toggle('sounding',i===bar && running);
      });
      fingering(bar,audible);
    }
  }else if(variant!==lastVariant){
    lastVariant=variant;
    cells[44].lastChild.textContent=variant?'Em7/B':'Em7/G';
    by('approach').textContent=variant?'A – A♯ → B':'A – F♯ → G';
  }
  if(here!==bar){
    if(here!==undefined){
      cells[here].classList.remove('here');
      cells[here].removeAttribute('aria-current');
    }
    here=bar;
    cells[bar].classList.add('here');
    cells[bar].setAttribute('aria-current','true');
    by('position').textContent='Bar '+(bar+1)+' of '+bank.bars.length;
  }
  cells[bar].style.setProperty('--played',running?Math.min(100,beat*25)+'%':'0%');
  pulses.forEach((c,i)=>c.classList.toggle('on',running && i===Math.min(3,Math.floor(beat))));
}
function setRange(id,suffix){
  const el=by(id);
  const fill=100*(el.value-el.min)/((el.max||100)-el.min);
  el.style.setProperty('--value',fill+'%');
  document.querySelector('output[for="'+id+'"]').textContent=el.value+suffix;
}
function change(seek){
  const loop=Number(by('loop').value);
  by('repeat').disabled=loop!==0;
  by('repeat').textContent=loop?'Loop on':repeat?'Repeat on':'Repeat';
  by('repeat').setAttribute('aria-pressed',String(loop!==0||repeat));
  by('turn').textContent=loop===turnId?'Exit loop':'Loop bars 43–46';
  by('turn').setAttribute('aria-pressed',String(loop===turnId));
  setRange('bpm',' bpm');
  const next=settings();
  if(seek!==undefined && (seek<next.first || seek>=next.last))return;
  if(!graph){
    if(seek!==undefined)startBar=seek;
    paint(startBar??next.first,0,next.variant);
    if(!loading)by('pending').textContent=startBar===undefined?'':'Play from bar '+(startBar+1);
    return;
  }
  next.revision=++revision;
  if(seek!==undefined)next.seek=seek;
  graph.post({type:'change',...next});
  by('pending').textContent=!northbound && here===43 && next.variant!==lastVariant && seek===undefined
    ? 'Bass change queued for the next pass' : 'Change queued for the next bar';
}
function mix(instant=false){
  const mute={bass:'muteBass',kit:'muteKit',guitar:'muteGuitar'};
  for(const id of ['bass','kit','guitar','volume','click']){
    if(id!=='click')setRange(id,'%');
    if(!graph)continue;
    const v=id==='click'?Number(pressed('click')):
      mute[id] && pressed(mute[id])?0:by(id).value/100;
    const g=graph[id].gain;
    if(instant)g.value=v;
    else g.setTargetAtTime(v,ctx.currentTime,.008);
  }
}
function stop(message=''){
  const prior=graph,context=ctx;
  revision++;
  graph=null;running=loading=false;active=null;startBar=undefined;
  shownEdits=undefined;
  if(prior){
    const g=prior.volume.gain,t=context.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0,t,.003);
  }
  setTimeout(()=>{
    prior?.stop();
    if(!running && !loading && context?.state==='running')context.suspend().catch(()=>{});
  },45);
  by('play').className='';
  by('play').textContent='Play';
  by('pending').textContent=message;
  const next=settings();
  paint(next.first,0,next.variant);
}
async function play(){
  if(running || loading){stop();return;}
  loading=true;
  by('play').textContent='Cancel';
  by('play').className='running';
  by('pending').textContent='Preparing the band…';
  const request=++revision;
  let amp;
  try{
    if(!ctx || ctx.state==='closed'){
      ctx=new AudioContext({sampleRate:bank.rate,latencyHint:'interactive'});
      ready=loadReader(ctx,source).catch(()=>false);
    }
    await ctx.resume();
    const supported=await ready;
    if(request!==revision)return;
    if(!supported && !ctx.createScriptProcessor)throw Error('No local audio engine');
    amp=await prepareAmp(ctx,supported);
    if(request!==revision){amp.dispose?.();return;}
    const current=createGraph(ctx,bank,trim,supported,null,state=>{
      if(graph!==current)return;
      if(state.done){stop('Song finished.');return;}
      if(!state.playing)return;
      if(state.revision===revision){
        if(active.revision!==revision)active=settings();
        const pending=northbound || state.variant===active.variant?'':'Bass change queued for the next pass';
        if(by('pending').textContent!==pending)by('pending').textContent=pending;
      }
      paint(state.bar,state.beat,state.variant,state.edits);
    },()=>{if(graph===current)stop('Playback stopped. Tap Play to restart.');},amp);
    graph=current;
    by('amp').textContent='Clean electric · '+amp.mode;
    mix(true);
    active=settings();
    loading=false;running=true;
    by('play').textContent='Stop';
    const start={type:'start',...active};
    if(startBar!==undefined)start.seek=startBar;
    graph.post(start);
  }catch(e){
    if(request!==revision)return;
    if(!graph)amp?.dispose?.();
    stop('Open the downloaded file in Chrome, or play the audio recording.');
    console.error(e);
  }
}
for(const id of ['muteBass','muteKit','muteGuitar','click']){
  const el=by(id);
  el.onclick=()=>{
    const on=!pressed(id);
    el.setAttribute('aria-pressed',String(on));
    el.textContent=id==='click'?(on?'Click on':'Click off'):(on?'Muted':'Mute');
    mix();
  };
}
for(const id of ['kit','bass','guitar','volume'])by(id).oninput=()=>mix();
by('loop').onchange=()=>{startBar=undefined;change();};
by('turn').onclick=()=>{
  by('loop').value=pressed('turn')?'0':String(turnId);
  by('loop').onchange();
};
by('repeat').onclick=()=>{repeat=!repeat;change();};
by('variant').onchange=()=>{
  if(northbound){edits=by('variant').value==='1'?15:0;updateEdits();}
  change();
};
by('bpm').oninput=()=>change();
by('play').onclick=play;
by('play').disabled=false;
window.addEventListener('pagehide',()=>stop());
change();mix();
