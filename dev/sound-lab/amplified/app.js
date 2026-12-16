const by=id=>document.getElementById(id);
const bank=decode(JSON.parse(by('data').textContent));
by('data').remove();
const pressed=id=>by(id).getAttribute('aria-pressed')==='true';
const mark=(id,on)=>by(id).setAttribute('aria-pressed',String(on));
const name=i=>bank.bars[i].name.replaceAll('#','♯');
const regions=[{first:0,last:bank.bars.length},...bank.sections];
const ampKeys=['clean','edge','crunch','heavy'];
const parts={guitar:'Guitar',bass:'Bass',kit:'Drums'};
const key=(action,id)=>action+id[0].toUpperCase()+id.slice(1);
let ctx,ready,graph,here,shown,notes=[],chosen='crunch',loading=false;
let revision=0,seek,active,repeat=false,solo=null;
by('bpm').value=bank.bpm;

for(let i=0;i<29;i++){
  const wire=document.createElementNS('http://www.w3.org/2000/svg','path');
  wire.setAttribute('d',`M-12 ${35+i*4} C195 ${315+i*2} ${249+i*6} ${-195+i*7} ${404+i*3} ${90+i*3} S${590+i*4} ${110-i*6} 697 ${-100+i*8}`);
  by('coil').append(wire);
}
regions.forEach(({first,last,name},i)=>{
  const label=i?'Loop '+(first+1)+'–'+last+' · '+name:'Whole song';
  by('loop').add(new Option(label,i));
  if(!i)return;
  const btn=document.createElement('button');
  btn.id='section'+i;
  const range=document.createElement('small');
  range.textContent=(first+1)+'–'+last;
  btn.append(name,range);
  btn.onclick=()=>{by('loop').value='0';change(first);};
  by('sections').append(btn);
});
const cells=bank.bars.map((_,i)=>{
  const cell=document.createElement('button'),n=document.createElement('span');
  cell.className='cell';
  cell.id='bar'+(i+1);
  n.textContent=i+1;
  cell.append(n,name(i));
  cell.onclick=()=>change(i);
  by('chart').append(cell);
  return cell;
});
for(const [id,label] of Object.entries(parts)){
  const track=document.createElement('div');
  track.className='track';
  track.innerHTML='<label for="'+id+'">'+label+'</label>'+
    '<input id="'+id+'" type="range" value="100"><output for="'+id+'"></output>';
  for(const action of ['Mute','Solo']){
    const button=document.createElement('button');
    button.id=key(action.toLowerCase(),id);
    button.textContent=action;
    button.setAttribute('aria-pressed','false');
    button.setAttribute('aria-label',action+' '+label.toLowerCase());
    track.append(button);
  }
  by('tracks').append(track);
}
for(const [i,tone] of Array.from('eBGDAE').entries()){
  const line=document.createElement('div');
  line.className=i>2?'string low':'string';
  line.style.top=i*17+'%';
  line.innerHTML='<small>'+tone+'</small>';
  by('tab').prepend(line);
}
const beats=Array.from({length:5},(_,i)=>{
  const beat=document.createElement('div');
  beat.className='beat';
  beat.style.left=i*25+'%';
  if(i<4)beat.innerHTML='<span>'+(i+1)+'</span>';
  by('tab').prepend(beat);
  return beat;
});

function draw(bar){
  const labels=[],marked=new Set();
  const marks={palm:['PM','palm mute'],bend:['↗','bend D, suggested fingering'],vib:['~','vibrato']};
  by('notes').replaceChildren();
  notes=[];
  for(const [start,end] of bank.bars[bar].stops??[]){
    const gap=document.createElement('span');
    gap.className='gap';
    gap.style.left=start*25+'%';
    gap.style.width=(end-start)*25+'%';
    by('notes').append(gap);
    labels.push('rest at beat '+(start+1)+' for '+(end-start)+' beats');
  }
  for(const {at,duration,str,fr,art} of bank.tab[bar]){
    const note=document.createElement('span');
    note.className='note';
    note.style.left=at*25+'%';
    note.style.top=(5-str)*17+'%';
    note.textContent=fr;
    by('notes').append(note);
    notes.push({el:note,at,end:at+duration});
    labels.push('beat '+(1+Math.round(at*100)/100)+', string '+(6-str)+', fret '+fr+(marks[art]?', '+marks[art][1]:''));
    if(marks[art]&&!marked.has(at)){
      const tech=document.createElement('span');
      tech.className='tech';
      tech.style.left=note.style.left;
      tech.textContent=marks[art][0];
      by('notes').append(tech);
      marked.add(at);
      notes.push({el:tech,at,end:at+duration});
    }
  }
  by('rest').hidden=!!notes.length;
  by('rest').textContent=bar===cells.length-1?'Let it ring':'Rest';
  by('tab').setAttribute('aria-label','Guitar in bar '+(bar+1)+'. '+(labels.join('. ')||by('rest').textContent));
}
function paint(bar,beat=0){
  const region=active??settings();
  const section=bank.sections.find(s=>bar>=s.first&&bar<s.last);
  if(shown!==section){
    shown=section;
    by('section').textContent=section.name;
    by('chart').classList.toggle('long',section.last-section.first>4);
    cells.forEach((cell,i)=>{cell.hidden=i<section.first||i>=section.last;});
    bank.sections.forEach((s,i)=>by('section'+(i+1)).setAttribute('aria-current',String(s===section)));
  }
  if(bar!==here){
    if(here!==undefined){
      cells[here].classList.remove('here');
      cells[here].removeAttribute('aria-current');
    }
    here=bar;
    cells[bar].classList.add('here');
    cells[bar].setAttribute('aria-current','true');
    by('position').textContent='Bar '+(bar+1)+' of '+cells.length;
    by('chord').textContent=name(bar);
    draw(bar);
  }
  const next=bar+1<region.last?bar+1:region.once?null:region.first;
  by('peek').hidden=next===null;
  if(next!==null&&by('next').textContent!==name(next))by('next').textContent=name(next);
  const live=!!graph,pos=Math.min(100,beat*25)+'%';
  by('cursor').hidden=!live;
  by('cursor').style.left=pos;
  cells[bar].style.setProperty('--played',live?pos:'0%');
  beats.forEach((el,i)=>el.classList.toggle('on',live&&i===Math.min(3,Math.floor(beat))));
  notes.forEach(({el,at,end})=>el.classList.toggle('on',live&&beat>=at&&beat<end));
}

function setRange(id){
  const el=by(id);
  el.style.setProperty('--fill',100*(el.value-el.min)/((el.max||100)-el.min)+'%');
  document.querySelector('output[for="'+id+'"]').textContent=el.value+(id==='bpm'?' bpm':'%');
}
function mix(instant=false){
  for(const id of [...Object.keys(parts),'volume','click']){
    const part=id in parts;
    const quiet=part&&(solo?solo!==id:pressed(key('mute',id)));
    if(part){
      mark(key('solo',id),id===solo);
      by(id).parentElement.classList.toggle('quiet',quiet);
    }
    if(id!=='click')setRange(id);
    if(!graph)continue;
    const v=id==='click'?Number(pressed('click')):quiet?0:by(id).value/100;
    const g=graph[id].gain;
    if(instant)g.value=v;
    else g.setTargetAtTime(v,ctx.currentTime,.008);
  }
}
function settings(){
  const i=Number(by('loop').value),{first,last}=regions[i];
  return {first,last,bpm:Number(by('bpm').value),revision,once:!i&&!repeat};
}
function change(bar){
  const loop=Number(by('loop').value);
  by('repeat').disabled=!!loop;
  by('repeat').textContent=loop?'Loop on':repeat?'Repeat on':'Repeat';
  mark('repeat',!!loop||repeat);
  setRange('bpm');
  if(bar!==undefined)seek=bar;
  const next=settings();
  // A later tempo edit replaces the clock's queued change. Keep the bar
  // request until that change is actually heard.
  if(seek!==undefined){
    if(seek<next.first||seek>=next.last)seek=next.first;
    next.seek=seek;
  }
  if(!graph){
    paint(seek??next.first);
    if(!loading)by('pending').textContent=seek===undefined?'':'Play from bar '+(seek+1);
    return;
  }
  next.revision=++revision;
  graph.post({type:'change',...next});
  by('pending').textContent=seek===undefined?'Change queued for the next bar':'Next up · bar '+(seek+1);
}
function stop(message='',restart){
  const prior=graph,context=ctx;
  revision++;
  graph=null;loading=false;active=null;seek=restart;
  if(prior){
    const g=prior.volume.gain,t=context.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0,t,.003);
  }
  setTimeout(()=>{
    prior?.stop();
    if(!graph&&!loading&&context?.state==='running')context.suspend().catch(()=>{});
  },45);
  by('play').textContent='Play';
  by('play').classList.remove('running');
  by('pending').textContent=message;
  paint(seek??settings().first);
}
function indicateAmp(actual){
  for(const key of ampKeys)mark('rig-'+key,key===actual);
}
async function play(){
  if(graph||loading){stop();return;}
  const request=++revision;
  loading=true;
  by('play').textContent='Cancel';
  by('play').classList.add('running');
  by('pending').textContent='Preparing the band…';
  let amp;
  try{
    if(!ctx||ctx.state==='closed'){
      ctx=new AudioContext({sampleRate:bank.rate,latencyHint:'interactive'});
      ready=loadReader(ctx,source).catch(()=>false);
    }
    await ctx.resume();
    const supported=await ready;
    if(request!==revision)return;
    if(!supported&&!ctx.createScriptProcessor)throw Error('No local audio engine');
    amp=await prepareAmp(ctx,supported,chosen);
    if(request!==revision){amp.dispose?.();return;}
    const current=createGraph(ctx,bank,trim,supported,null,state=>{
      if(graph!==current)return;
      if(state.done){stop('Song finished.');return;}
      if(!state.playing)return;
      if(state.revision===revision){
        if(active.revision!==revision)active=settings();
        seek=undefined;
        if(by('pending').textContent)by('pending').textContent='';
      }
      paint(state.bar,state.beat);
    },()=>{if(graph===current)stop('Playback stopped. Tap Play to restart.');},amp);
    graph=current;
    const fallback=amp.mode==='Clean impulse';
    chosen=fallback?'clean':amp.key;
    indicateAmp(chosen);
    by('amp').textContent=fallback?'Clean impulse · This browser couldn’t run the live amp.':amp.mode;
    for(const key of ampKeys)by('rig-'+key).disabled=!supported&&key!=='clean';
    active=settings();
    mix(true);
    loading=false;
    by('play').textContent='Stop';
    const start={type:'start',...active};
    if(seek!==undefined)start.seek=seek;
    seek=undefined;
    graph.post(start);
  }catch(e){
    if(request!==revision)return;
    if(!graph)amp?.dispose?.();
    stop('Open the downloaded file in Chrome, or play the audio recording.');
    console.error(e);
  }
}
for(const k of ampKeys)by('rig-'+k).onclick=()=>{
  if(k===chosen)return;
  chosen=k;
  indicateAmp(k);
  by('amp').textContent='Switching amps starts the current bar again.';
  if(graph||loading){
    const {first,last}=settings();
    const bar=seek??here;
    stop('',bar>=first&&bar<last?bar:first);
    play();
  }
};
for(const id of Object.keys(parts)){
  const mute=key('mute',id);
  by(mute).onclick=()=>{
    const wasSolo=solo===id;
    if(wasSolo)solo=null;
    mark(mute,wasSolo||!pressed(mute));
    mix();
  };
  by(key('solo',id)).onclick=()=>{
    solo=solo===id?null:id;
    if(solo===id)mark(mute,false);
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
by('loop').onchange=()=>change(settings().first);
by('repeat').onclick=()=>{repeat=!repeat;change();};
by('bpm').oninput=()=>change();
by('play').onclick=play;
by('play').disabled=false;
window.addEventListener('pagehide',()=>stop());
change();mix();
