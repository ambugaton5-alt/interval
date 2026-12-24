const by=id=>document.getElementById(id);
const bank=decode(JSON.parse(by('data').textContent));
by('data').remove();
const pressed=id=>by(id).getAttribute('aria-pressed')==='true';
const mark=(id,on)=>by(id).setAttribute('aria-pressed',String(on));
const name=i=>bank.bars[i].name.replaceAll('#','♯');
const parts={left:'Ibanez',right:'SG',bass:'Bass',kit:'Drums'};
const key=(action,id)=>action+id[0].toUpperCase()+id.slice(1);
let ctx,graph,here,notes=[],loading=false;
let revision=0,preparing=0,seek,active;
by('bpm').value=bank.bpm;

function wind(id,d){
  const wire=document.createElementNS('http://www.w3.org/2000/svg','path');
  wire.setAttribute('d',d);
  by(id).append(wire);
}
for(let i=0;i<22;i++){
  wind('coil',`M-12 ${35+i*4} C195 ${315+i*2} ${249+i*6} ${-195+i*7} ${404+i*3} ${90+i*3} S${590+i*4} ${110-i*6} 697 ${-100+i*8}`);
  wind('steelCoil',`M-12 ${166-i*4} C167 ${-121-i*3} ${254+i*6} ${340-i*3} ${435+i*4} ${147-i*4} S${575+i*5} ${63+i*5} 704 ${295-i*6}`);
}
const cells=bank.bars.map((_,i)=>{
  const cell=document.createElement('button'),n=document.createElement('span');
  cell.className='cell';
  cell.id='bar'+(i+1);
  n.textContent=i+1;
  const title=i===bank.bars.length-1?'Decay':name(i);
  cell.append(n,title);
  cell.setAttribute('aria-label','Bar '+(i+1)+', '+title);
  cell.onclick=()=>change(i);
  by('chart').append(cell);
  return cell;
});
for(const [id,label] of Object.entries(parts)){
  const track=document.createElement('div');
  track.className='track';
  const side=id==='left'?'Left':id==='right'?'Right':'';
  track.innerHTML='<label for="'+id+'">'+label+(side?'<small>'+side+'</small>':'')+'</label>'+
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
  for(const {at,duration,str,fr,art,dir} of bank.tab[bar]){
    const note=document.createElement('span');
    note.className='note';
    note.style.left=at*25+'%';
    note.style.top=(5-str)*17+'%';
    note.textContent=fr;
    by('notes').append(note);
    notes.push({el:note,at,end:at+duration});
    labels.push('beat '+(1+at)+', string '+(6-str)+', fret '+fr+(art==='palm'?', palm mute':'')+', '+dir+'stroke');
    if(marked.has(at))continue;
    marked.add(at);
    function sign(text,style){
      const el=document.createElement('span');
      el.className=style;
      el.style.left=note.style.left;
      el.textContent=text;
      by('notes').append(el);
      notes.push({el,at,end:at+duration});
    }
    if(art==='palm')sign('PM','tech');
    sign(dir==='up'?'↑':'↓','tech pick');
  }
  by('rest').hidden=!!notes.length;
  by('rest').textContent=bar===cells.length-1?'Let it ring':'Rest';
  by('tab').setAttribute('aria-label','Guitar in bar '+(bar+1)+'. '+(labels.join('. ')||by('rest').textContent));
}
function paint(bar,beat=0){
  const region=active??settings();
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
  const ids=Object.keys(parts);
  const solo=ids.some(id=>pressed(key('solo',id)));
  by('monitor').textContent=pressed('mono')?'One channel':'Stereo';
  for(const id of [...ids,'volume','click','mono']){
    const part=id in parts;
    const toggle=id==='click'||id==='mono';
    const quiet=part&&(pressed(key('mute',id))||(solo&&!pressed(key('solo',id))));
    if(part)by(id).parentElement.classList.toggle('quiet',quiet);
    if(!toggle)setRange(id);
    if(!graph)continue;
    const v=toggle?Number(pressed(id)):quiet?0:by(id).value/100;
    const g=graph[id].gain;
    if(instant)g.value=v;
    else g.setTargetAtTime(v,ctx.currentTime,.008);
  }
}
function settings(){
  return {first:0,last:cells.length,bpm:Number(by('bpm').value),revision,once:!pressed('repeat')};
}
function change(bar){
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
    if(!loading)by('pending').textContent=seek===undefined?'':seek===cells.length-1?'Start at bar 8 to hear the chord ring out.':'Play from bar '+(seek+1);
    return;
  }
  next.revision=++revision;
  graph.post({type:'change',...next});
  by('pending').textContent=seek===undefined?'Change queued for the next bar':'Next up · bar '+(seek+1);
}
// A cancelled model can still need its audio thread to finish loading.
function suspendIfIdle(){
  if(!graph&&!preparing&&ctx?.state==='running')ctx.suspend().catch(()=>{});
}
function stop(message=''){
  const prior=graph;
  revision++;
  graph=null;loading=false;active=null;seek=undefined;
  if(prior){
    const g=prior.volume.gain,t=ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0,t,.003);
  }
  setTimeout(()=>{
    prior?.stop();
    suspendIfIdle();
  },45);
  by('play').textContent='Play';
  by('play').classList.remove('running');
  by('hint').textContent='Choose a starting bar below.';
  by('pending').textContent=message;
  paint(0);
}
async function play(){
  if(graph||loading){stop();return;}
  const request=++revision;
  preparing++;
  loading=true;
  by('play').textContent='Cancel';
  by('play').classList.add('running');
  by('pending').textContent='Preparing the band…';
  try{
    if(!ctx||ctx.state==='closed')ctx=new AudioContext({sampleRate:bank.rate,latencyHint:'interactive'});
    await ctx.resume();
    if(request!==revision)return;
    if(!ctx.audioWorklet)throw Error('AudioWorklet unavailable');
    let current,failed=false;
    current=await makeRig(ctx,bank,trim,state=>{
      if(!current||graph!==current)return;
      if(state.done){stop('Finished.');return;}
      if(!state.playing)return;
      if(state.revision===revision){
        if(active.revision!==revision)active=settings();
        seek=undefined;
        if(by('pending').textContent)by('pending').textContent='';
      }
      paint(state.bar,state.beat);
    },()=>{
      failed=true;
      if(current&&graph===current)stop('Playback stopped. Tap Play to restart.');
    });
    if(request!==revision||failed){
      current.stop();
      if(request===revision)stop('The guitars couldn’t start. Tap Play to retry.');
      return;
    }
    graph=current;
    active=settings();
    mix(true);
    loading=false;
    by('play').textContent='Stop';
    by('hint').textContent='Jumps and tempo changes land on the next bar.';
    const start={type:'start',...active};
    if(seek!==undefined)start.seek=seek;
    seek=undefined;
    graph.post(start);
  }catch(e){
    if(request!==revision)return;
    stop('Open the downloaded file in desktop Chrome.');
    console.error(e);
  }finally{
    preparing--;
    if(request!==revision)suspendIfIdle();
  }
}
for(const id of Object.keys(parts)){
  const mute=key('mute',id),solo=key('solo',id);
  by(mute).onclick=()=>{
    mark(mute,!pressed(mute));
    if(pressed(mute))mark(solo,false);
    mix();
  };
  by(solo).onclick=()=>{
    mark(solo,!pressed(solo));
    if(pressed(solo))mark(mute,false);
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
by('mono').onclick=()=>{mark('mono',!pressed('mono'));mix();};
by('repeat').onclick=()=>{mark('repeat',!pressed('repeat'));change();};
by('bpm').oninput=()=>change();
by('play').onclick=play;
by('play').disabled=false;
window.addEventListener('pagehide',()=>stop());
change();mix();
