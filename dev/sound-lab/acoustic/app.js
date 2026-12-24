const by=id=>document.getElementById(id);
const bank=decode(JSON.parse(by('data').textContent));
by('data').remove();
const regions=[{first:0,last:bank.bars.length},...bank.sections,{name:'Steel study',first:0,last:12}];
regions.forEach(({first,last,name},i)=>by('loop').add(new Option(i?'Loop '+(first+1)+'–'+last+' · '+name:'Whole song',i)));
by('bpm').value=bank.bpm;
const parts={lead:'Nylon',guitar:'Steel',bass:'Bass',kit:'Drums'};
const mute=id=>'mute'+id[0].toUpperCase()+id.slice(1);
const pressed=id=>by(id).getAttribute('aria-pressed')==='true';
const mark=(id,value)=>by(id).setAttribute('aria-pressed',String(value));
for(const [id,name] of Object.entries(parts)){
  const row=document.createElement('div');
  row.className='track';
  row.innerHTML='<label for="'+id+'">'+name+(id==='lead'?'<small>Melody</small>':id==='guitar'?'<small>Chords</small>':'')+'</label>'+
    '<input type="range" value="100" id="'+id+'"><output for="'+id+'"></output>'+
    '<button id="'+mute(id)+'" aria-pressed="false" aria-label="Mute '+name.toLowerCase()+'">Mute</button>';
  by('tracks').append(row);
}
const cells=bank.bars.map((b,i)=>{
  const el=document.createElement('button');
  el.className='cell';
  const num=document.createElement('span');
  num.textContent=i+1;
  el.append(num,b.name);
  el.onclick=()=>change(i);
  by('chart').append(el);
  return el;
});
const staff=by('tab').firstElementChild;
for(const [i,name] of Array.from('eBGDAE').entries()){
  const line=document.createElement('div');
  line.className='string';
  line.style.setProperty('--row',i);
  line.innerHTML='<small>'+name+'</small>';
  staff.prepend(line);
}
const beats=Array.from({length:5},(_,i)=>{
  const line=document.createElement('div');
  line.className='beat';
  line.style.left=i*25+'%';
  if(i<4)line.innerHTML='<span>'+(i+1)+'</span>';
  staff.prepend(line);
  return line;
});
let ctx,ready,graph,revision=0,active=null,running=false,loading=false;
let startBar,shown,here,lastVariant,repeat=false,notes=[],solo=null;
function settings(){
  const i=Number(by('loop').value),{first,last}=regions[i];
  return {first,last,trade:pressed('trade'),bpm:Number(by('bpm').value),variant:Number(by('variant').value),revision,once:i===0&&!repeat};
}
function draw(bar,variant){
  by('notes').replaceChildren();
  const names=[];
  notes=bank.tab[variant][bar].map(({str,fr,at,duration})=>{
    const el=document.createElement('span');
    el.className='note';
    el.style.top=(10+(5-str)*18)+'px';
    el.style.left=Math.min(98,Math.max(0,at*25))+'%';
    el.textContent=fr;
    names.push('beat '+(1+Math.round(at*100)/100)+', string '+(6-str)+', fret '+fr);
    by('notes').append(el);
    return {el,at,end:at+duration};
  });
  by('rest').hidden=!!notes.length;
  by('tab').setAttribute('aria-label','Melody in bar '+(bar+1)+'. '+(notes.length?names.join('. '):'Rest'));
}
function paint(bar,beat,variant){
  const region=active??settings();
  const section=bank.sections.find(s=>bar>=s.first&&bar<s.last);
  if(shown!==section){
    shown=section;
    by('section').textContent=section.name;
    cells.forEach((el,i)=>{el.hidden=i<section.first||i>=section.last;});
  }
  const name=i=>{
    const b=bank.bars[i];
    return (variant&&b.alternate||b.name).replace('Bb','B♭');
  };
  if(variant!==lastVariant)cells.forEach((el,i)=>el.lastChild.textContent=name(i));
  if(bar!==here||variant!==lastVariant){
    if(here!==undefined){
      cells[here].classList.remove('here');
      cells[here].removeAttribute('aria-current');
    }
    here=bar;lastVariant=variant;
    cells[here].classList.add('here');
    cells[here].setAttribute('aria-current','true');
    by('position').textContent='Bar '+(bar+1)+' of '+bank.bars.length;
    by('chord').textContent=name(bar);
    draw(bar,variant);
  }
  const next=bar+1<region.last?bar+1:region.once?null:region.first;
  by('peek').hidden=next==null;
  if(next!=null&&by('next').textContent!==name(next))by('next').textContent=name(next);
  const pos=Math.min(100,Math.max(0,beat*25))+'%';
  cells[bar].style.setProperty('--played',running?pos:'0%');
  by('cursor').hidden=!running;
  by('cursor').style.left=pos;
  beats.forEach((b,i)=>b.classList.toggle('on',running&&i===Math.min(3,Math.floor(beat))));
  for(const n of notes)n.el.classList.toggle('on',running&&beat>=n.at&&beat<n.end);
}
function setRange(id){
  const el=by(id);
  el.style.setProperty('--fill',100*(el.value-el.min)/((el.max||100)-el.min)+'%');
  document.querySelector('output[for="'+id+'"]').textContent=el.value+(id==='bpm'?' bpm':'%');
}
function change(seek){
  const loop=Number(by('loop').value);
  by('repeat').disabled=loop!==0;
  by('repeat').textContent=loop?'Loop on':repeat?'Repeat on':'Repeat';
  mark('repeat',!!loop||repeat);
  mark('study',loop===regions.length-1);
  if(loop!==1)mark('trade',false);
  if(!running)by('cue').textContent=pressed('trade')?'Listen first':'Nylon guitar';
  mark('riff',loop===1);mark('turn',loop===3);
  setRange('bpm');
  const next=settings();
  if(seek!==undefined&&(seek<next.first||seek>=next.last))return;
  if(!graph){
    if(seek!==undefined)startBar=seek;
    paint(startBar??next.first,0,next.variant);
    if(!loading)by('pending').textContent=startBar===undefined?'':'Play from bar '+(startBar+1);
    return;
  }
  next.revision=++revision;
  if(seek!==undefined)next.seek=seek;
  graph.post({type:'change',...next});
  by('pending').textContent='Change queued for the next bar';
}
function mix(instant=false){
  for(const id of [...Object.keys(parts),'volume','click']){
    if(id!=='click')setRange(id);
    if(id in parts)by(mute(id)).textContent=pressed(mute(id))?'Muted':'Mute';
    if(!graph)continue;
    const value=id==='click'?Number(pressed(id)):id in parts&&pressed(mute(id))?0:by(id).value/100;
    const g=graph[id].gain;
    if(instant)g.value=value;
    else g.setTargetAtTime(value,ctx.currentTime,.008);
  }
  mark('practice',pressed('muteLead'));
  by('practice').textContent=pressed('muteLead')?'Lead muted':'Mute lead';
  mark('steel',!!solo);
}
function stop(message=''){
  const prior=graph,context=ctx;
  revision++;
  graph=null;running=loading=false;active=null;startBar=undefined;
  if(prior){
    const g=prior.volume.gain,t=context.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0,t,.003);
  }
  setTimeout(()=>{
    prior?.stop();
    if(!running&&!loading&&context?.state==='running')context.suspend().catch(()=>{});
  },45);
  by('play').className='';
  by('play').textContent='Play';
  by('pending').textContent=message;
  const next=settings();
  by('cue').textContent=next.trade?'Listen first':'Nylon guitar';
  paint(next.first,0,next.variant);
}
async function play(){
  if(running||loading){stop();return;}
  loading=true;
  by('play').textContent='Cancel';
  by('play').className='running';
  by('pending').textContent='Preparing the band…';
  const request=++revision;
  try{
    if(!ctx||ctx.state==='closed'){
      ctx=new AudioContext({sampleRate:bank.rate,latencyHint:'interactive'});
      ready=loadReader(ctx,source).catch(()=>false);
    }
    await ctx.resume();
    const supported=await ready;
    if(request!==revision)return;
    if(!supported&&!ctx.createScriptProcessor)throw Error('No local audio engine');
    const current=createGraph(ctx,bank,trim,supported,null,state=>{
      if(graph!==current)return;
      if(state.done){stop('Song finished.');return;}
      if(!state.playing)return;
      if(state.revision===revision){
        if(active.revision!==revision)active=settings();
        if(by('pending').textContent)by('pending').textContent='';
      }
      const cue=state.trade?(state.passes%2?'Your turn':'Listen'):'Nylon guitar';
      if(by('cue').textContent!==cue)by('cue').textContent=cue;
      paint(state.bar,state.beat,state.variant);
    },()=>{if(graph===current)stop('Playback stopped. Tap Play to restart.');});
    graph=current;
    by('route').textContent=supported?'Live playback · AudioWorklet':'Compatibility playback';
    mix(true);
    active=settings();
    loading=false;running=true;
    by('play').textContent='Stop';
    const start={type:'start',...active};
    if(startBar!==undefined)start.seek=startBar;
    graph.post(start);
  }catch(e){
    if(request!==revision)return;
    stop('Open the downloaded file in Chrome, or play the audio recording.');
    console.error(e);
  }
}
for(const id of Object.keys(parts)){
  by(mute(id)).onclick=()=>{
    const muted=!pressed(mute(id));
    if(solo)by('steel').click();
    if(id==='lead'&&pressed('trade')){mark('trade',false);change();}
    mark(mute(id),muted);
    mix();
  };
  by(id).oninput=()=>mix();
}
by('volume').oninput=()=>mix();
by('click').onclick=()=>{
  mark('click',!pressed('click'));
  by('click').textContent=pressed('click')?'Click on':'Click off';
  mix();
};
by('practice').onclick=()=>by('muteLead').click();
by('steel').onclick=()=>{
  if(pressed('trade')){mark('trade',false);change();}
  const previous=solo;
  solo=previous?null:{};
  for(const id of Object.keys(parts)){
    if(solo)solo[id]=pressed(mute(id));
    mark(mute(id),previous?previous[id]:id!=='guitar');
  }
  mix();
};
by('loop').onchange=()=>{startBar=undefined;change();};
by('trade').onclick=()=>{
  const on=!pressed('trade');
  if(solo)by('steel').click();
  mark('trade',on);
  if(on){
    by('loop').value='1';
    mark('muteLead',false);mark('muteGuitar',false);
    startBar=undefined;
    mix();
  }
  change();
};
for(const [id,index] of [['riff',1],['turn',3],['study',regions.length-1]]){
  by(id).onclick=()=>{
    by('loop').value=pressed(id)?'0':String(index);
    by('loop').onchange();
  };
}
by('repeat').onclick=()=>{repeat=!repeat;change();};
by('variant').onchange=()=>change();
by('bpm').oninput=()=>change();
by('play').onclick=play;
by('play').disabled=false;
window.addEventListener('pagehide',()=>stop());
change();mix();
