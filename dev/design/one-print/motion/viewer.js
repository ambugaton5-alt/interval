'use strict';
const byId=id=>document.getElementById(id);
const {onePrintReel:jam,onePrintMotion:motion}=window;
const stage=byId('stage'), choices=byId('choices'), play=byId('play'), scrub=byId('scrub');
const rooms=[...document.querySelectorAll('#room button')], tabs=[...document.querySelectorAll('nav button')];
const pages=[
  ['01 / Jam Write','Follow the third','Find A on the G string. Watch it drop one fret to A♭. Keep an eye on the four Cs and Fs as the chord changes.',
   'Five notes on the neck','Each position starts 14 ms after the last. The low F sounds below this view. The other two places to play the third stay quiet.',
   'Try the change','Play the two grips in turn. Leave the common notes under your fingers. Close the page and find that half step again.','../reel/README.md'],
  ['02 / Shapes · D string','Watch the landing','Look just below the green diamond. As the note sounds, the shadow draws in. After 600 ms the piece starts to rise again.',
   'The instant of release','Both pieces travel the same distance in 180 ms. The current return moves quickest at the start. The trial eases into the rise. Watch at quarter speed, then try full speed.',
   'Catch a second strike','A repeat 90 ms into the return used to catch the piece at its last drawn height. Now it starts at a quarter of its full depth, even when the screen misses the whole rise.','README.md'],
  ['03 / Shapes · Night','Read both numbers','Follow the broken line from the 2 down to the 4. Compare the green on both sides of each number, then trace the edge of the diamond.',
   'The brighter side','On the high E string, 18 ms into the note, the lowest sampled contrast rises from 2.26 to 3.03 in both trials. That still falls short of the 4.5 target.',
   'Look at the shoulder','The softer trial almost halves the extra ridge of light on the right. The edge against the wash stays faint. Both trials remain here for comparison.','../jade/README.md'],
  ['04 / Jam Write · Whole neck','Two places for G','Find G on the D string at fret 5 and the same G on A at fret 10. Switch between them and watch the paper. Both letters stay lit.',
   'When the sixth light moves','Six notes can cast light onto the paper at once. A tiny increase in the second G gives it the last light. The patch on the paper changes abruptly.',
   'What stayed in place','In this test, sixteen notes sound together and five stay quiet. The faces and shadows keep their places. The difference view magnifies each colour change eight times.','../lamps/README.md']
];
let mode=0,room='light',pick=0,phase=1,variant=2,zoom=false,rate=1,frame=11,run=0,revision=0,ready=false,paused=false;
let tiles=[],times=[],elapsed=0;
function select(buttons,index){
  buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
}
function option(labels,current,set){
  const group=document.createElement('div');
  group.className='row';
  const buttons=labels.map((label,i)=>{
    const b=document.createElement('button');
    b.textContent=label;
    b.onclick=()=>{select(buttons,i);set(i)};
    group.append(b);
    return b;
  });
  select(buttons,current);
  choices.append(group);
  return buttons;
}
function figure(label,desc,body){
  const f=document.createElement('figure'), cap=document.createElement('figcaption'), small=document.createElement('span');
  cap.textContent=label;small.textContent=desc;
  cap.append(small);f.append(cap,body);stage.append(f);
  return f;
}
function image(src,alt){
  const img=new Image();
  img.alt=alt;img.src=src;
  return img;
}
function stop(){
  cancelAnimationFrame(run);run=0;
  play.textContent=mode===0?'Play both':'Play';
}
function paint(i){
  frame=i;
  scrub.value=i;
  const ms=times[i];
  byId('time').textContent=ms+' ms';
  scrub.setAttribute('aria-valuetext',ms+' milliseconds');
  byId('prev').disabled=i===0;
  byId('next').disabled=i===times.length-1;
  if(!ready)return;
  for(const [j,{source,canvas,fig}] of tiles.entries()){
    const {width:w,height:h}=canvas;
    const index=mode===0 && j!==pick && run?0:i;
    canvas.getContext('2d').drawImage(source,index%5*w,Math.floor(index/5)*h,w,h,0,0,w,h);
    if(mode===0)fig.classList.toggle('active',pick===j);
    else fig.querySelector('span').textContent=Math.round(-motion[room][j?'trial':'current'][i].z/.6*100)+'% down';
  }
  byId('readout').textContent=mode===0?
    [(pick?'F minor · A♭':'F major · A'),ms===0?'First onset':ms===6500?'Back at rest':ms<94?'Sounding in turn':ms<1200?'Held':ms<1440?'Releasing':'Light fading'].join('  /  '):
    (ms===0 || ms===6500?'At rest':ms<36?'Seating':ms<600?'Held':ms<780?'Returning':'Light fading')+'  /  Same lamp and study light in both views';
}
function seek(i){
  stop();
  elapsed=times[i]+(!mode && pick?2400:0);
  paint(i);
}
function animate(){
  const end=mode===0?4800:1300;
  if(elapsed>=end || !paused)elapsed=0;
  paused=false;
  let last=performance.now();
  play.textContent='Pause';
  function tick(t){
    elapsed+=Math.max(0,t-last)*rate;
    last=t;
    if(!mode){
      pick=Number(elapsed>=2400);
      select(choices.querySelectorAll('button'),pick);
    }
    const ms=elapsed-(!mode && pick?2400:0);
    paint(Math.max(0,times.findLastIndex(v=>v<=ms)));
    if(elapsed<end)run=requestAnimationFrame(tick);
    else {stop();paint(times.length-2)}
  }
  run=requestAnimationFrame(tick);
}
play.onclick=()=>{
  if(run){stop();paused=true;play.textContent='Resume'}
  else animate();
};
byId('speed').onclick=()=>{
  rate=rate===1 ? .25 : 1;
  byId('speed').textContent=rate===1?'1×':'¼×';
};
byId('prev').onclick=()=>{seek(Math.max(0,frame-1));paused=true};
byId('next').onclick=()=>{seek(Math.min(times.length-1,frame+1));paused=true};
byId('reset').onclick=()=>{seek(times.length-1);paused=false};
scrub.oninput=()=>{seek(+scrub.value);paused=true};
function still(){
  stage.replaceChildren();
  const caption=byId('readout');
  if(mode===2){
    const pose=['rest','two18','strike','off'][phase];
    for(const [i,v] of [0,variant].entries()){
      const name=['line','jade','soft'][v], label=['App','First trial','Softer shoulder'][v];
      const url=phase===1?'../jade/'+name+'-two18.webp':'../'+(v===2?'jade/':'proof/')+name+'-dark-'+pose+'.webp';
      const f=figure(label,['At rest','High E · 18 ms','D · 36 ms','Lamp off'][phase],image(url,label+' in Shapes, box 1'));
      f.classList.toggle('active',i===pick);
    }
    caption.textContent=['Study light on · Silent','High E sounds · 2 on the upper diamond','D sounds · 4 on the middle diamond','Room light alone · Silent'][phase];
  }else{
    const label=['D string · fret 5','A string · fret 10','Difference ×8'][pick];
    const img=image('../lamps/'+room+'-'+['six','seven','delta'][pick]+'.png',label+' on the full Jam fretboard');
    figure(label,'180 ms',img);
    caption.textContent=(room==='light'?'10,443 pixels changed · Peak 156':'10,861 pixels changed · Peak 174')+' out of 255. The same increase without a switch changed at most one level.';
  }
}
async function show(){
  const token=++revision;
  stop();ready=false;paused=false;elapsed=0;play.disabled=true;
  const theme=mode===2?'dark':room;
  document.documentElement.classList.toggle('dark',theme==='dark');
  byId('room').hidden=mode===2;
  select(rooms,Number(theme==='dark'));select(tabs,mode);
  const [cap,title,lead,a,b,c,d,link]=pages[mode];
  byId('cap').textContent=cap;byId('title').textContent=title;byId('lead').textContent=lead;
  byId('notes').innerHTML='<div><h2>'+a+'</h2><p>'+b+'</p></div><div><h2>'+c+'</h2><p>'+d+'</p></div>';
  byId('evidence').href=link;
  byId('shadows').hidden=mode!==1;
  stage.className=['jam','cast','jade','lamps'][mode];
  byId('bar').hidden=mode>1;
  choices.replaceChildren();stage.replaceChildren();tiles=[];
  if(mode===3){
    option(['G on D','G on A','Difference ×8'],pick,i=>{pick=i;still()});
    still();return;
  }
  if(mode===2){
    option(['Rest','Strike 2','Strike 4','Lamp off'],phase,i=>{phase=i;still()});
    option(['App','First trial','Softer shoulder'],pick?variant:0,i=>{pick=Number(i!==0);if(i)variant=i;still()});
    still();return;
  }
  if(!mode)option(['F major','F minor'],pick,i=>{pick=i;paused=false;seek(frame)});
  else{
    stage.classList.toggle('big',zoom);
    option(['Actual size','Enlarge'],+zoom,i=>{zoom=!!i;stage.classList.toggle('big',zoom)});
  }
  const clips=mode?['current','soft']:['f','fm'];
  const items=clips.map((v,i)=>{
    const source=image(mode?room+'-'+v+'.webp':'../reel/'+jam.clips[room+'-'+v].file,'');
    const canvas=document.createElement('canvas');
    canvas.width=mode?288:jam.width;canvas.height=mode?288:jam.height;
    const label=(mode?['Current','Damped trial']:['F major','F minor'])[i];
    const desc=mode?'':['A on G','A♭ on G'][i];
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label+' · '+(desc||'Green diamond, D string'));
    const fig=figure(label,desc,canvas);
    fig.classList.toggle('active',pick===i || mode===1);
    return {source,canvas,fig};
  });
  times=mode?motion.times:jam.times;
  if(frame>=times.length)frame=0;
  scrub.max=times.length-1;
  byId('readout').textContent='Loading the two prints…';
  try{
    await Promise.all(items.map(({source})=>source.decode()));
    if(token!==revision)return;
    tiles=items;ready=true;play.disabled=false;
    paint(frame);
  }catch(e){
    if(token===revision)byId('readout').textContent='The frames didn’t load. Open this page inside the One print folder.';
  }
}
tabs.forEach((t,i)=>t.onclick=()=>{mode=i;frame=i===1?12:11;pick=i===2?1:0;show()});
rooms.forEach((b,i)=>b.onclick=()=>{room=i?'dark':'light';show()});
document.addEventListener('visibilitychange',()=>{if(document.hidden && run)play.click()});
show();
