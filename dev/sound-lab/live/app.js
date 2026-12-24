const by=id=>document.getElementById(id);
const bank=decode(JSON.parse(by('data').textContent));
by('data').remove();
const cells=bank.bars.map(({name},i)=>{
  const cell=document.createElement('div'),number=document.createElement('span');
  cell.className='cell';
  number.textContent=i+1;
  cell.append(number,name.replace('#','♯'));
  by('chart').append(cell);
  return cell;
});
const pulses=Array.from(by('pulse').children);
let ctx,ready,graph,revision=0,active=null,running=false;
const settings=()=>{
  const loop=Number(by('loop').value),first=Math.max(0,(loop-1)*4);
  return {revision,first,last:loop?first+4:16,bpm:Number(by('bpm').value)};
};
function paint(bar,beat){
  const region=active??settings();
  cells.forEach((c,i)=>{
    c.classList.toggle('here',bar===i);
    c.classList.toggle('outside',i<region.first || i>=region.last);
  });
  cells[bar].style.setProperty('--played',running?Math.min(100,beat*25)+'%':'0%');
  pulses.forEach((c,i)=>c.classList.toggle('on',running && i===Math.min(3,Math.floor(beat))));
  by('position').textContent='Bar '+(bar+1)+' of 16';
}
function change(){
  by('tempo').textContent=by('bpm').value+' bpm';
  if(!graph){paint(settings().first,0);return;}
  revision++;
  graph.post({type:'change',...settings()});
  by('pending').textContent='Change queued for the next bar';
}
function mix(instant=false){
  for(const id of ['bass','kit','volume','click']){
    const button=by(id==='bass'?'muteBass':id==='kit'?'muteKit':'click');
    const on=button.getAttribute('aria-pressed')==='true';
    let v;
    if(id==='click') v=Number(on);
    else{
      document.querySelector('output[for="'+id+'"]').textContent=by(id).value+'%';
      v=id!=='volume' && on ? 0 : by(id).value/100;
    }
    if(!graph) continue;
    const g=graph[id].gain;
    if(instant)g.value=v;
    else g.setTargetAtTime(v,ctx.currentTime,.008);
  }
}
function stop(message=''){
  const prior=graph;
  if(prior){
    const g=prior.volume.gain;
    const t=ctx.currentTime;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(0,t,.003);
    setTimeout(()=>{
      prior.stop();
      if(!running && !by('play').disabled && ctx.state==='running')ctx.suspend().catch(()=>{});
    },45);
  }
  revision++;graph=null;running=false;active=null;
  by('play').className='';
  by('play').textContent='Play';
  by('pending').textContent=message;
  paint(settings().first,0);
}
async function play(){
  if(running){stop();return;}
  by('play').disabled=true;
  by('pending').textContent='Preparing the band…';
  const request=++revision;
  try {
    if(!ctx || ctx.state==='closed'){
      ctx=new AudioContext({sampleRate:bank.rate,latencyHint:'interactive'});
      ready=loadReader(ctx,source).catch(()=>false);
    }
    await ctx.resume();
    const supported=await ready;
    if(request!==revision)return;
    if(!supported && !ctx.createScriptProcessor) throw Error('No local audio engine');
    active=settings();
    const current=createGraph(ctx,bank,trim,supported,null,state=>{
      if(graph!==current)return;
      if(state.revision===revision){
        active=settings();
        by('pending').textContent='';
      }
      if(state.playing)paint(state.bar,state.beat);
    },()=>{if(graph===current)stop('Playback stopped. Tap Play to restart.');});
    graph=current;
    mix(true);
    running=true;
    by('play').textContent='Stop';
    by('play').className='running';
    graph.post({type:'start',...active});
  }catch(e){
    stop('Open the downloaded file in Chrome, or play the audio recording.');
    console.error(e);
  }finally{by('play').disabled=false;}
}
for(const id of ['muteBass','muteKit','click']){
  const el=by(id);
  el.onclick=()=>{
    const on=el.getAttribute('aria-pressed')!=='true';
    el.setAttribute('aria-pressed',String(on));
    el.textContent=id==='click'?(on?'Click on':'Click off'):(on?'Muted':'Mute');
    mix();
  };
}
for(const id of ['kit','bass','volume']) by(id).oninput=()=>mix();
by('loop').onchange=change;
by('bpm').oninput=change;
by('play').onclick=play;
by('play').disabled=false;
window.addEventListener('pagehide',()=>stop());
change();mix();
