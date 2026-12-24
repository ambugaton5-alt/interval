// The playback engine and bank are embedded by the offline packer.
;(()=>{
  const by=id=>document.getElementById(id);
  const {sections,voices,seconds}=desk;
  const seek=by('seek'),play=by('play'),status=by('status');
  const parts=['Guitar L','Guitar R','Bass','Drums'];
  const flags=()=>parts.map(()=>false);
  const state={voice:0,mono:false,loop:false,level:80,levels:parts.map(()=>100),mutes:flags(),solos:flags()};
  let cue=0,mode='idle',active=-1,frame,request=0;

  // Two opposing fans of strings, crossing the same narrow saddle.
  for(let i=-21;i<=21;i++){
    const wire=document.createElementNS('http://www.w3.org/2000/svg','path');
    wire.setAttribute('d','M-10 '+(18+i*10)+' C 350 '+(228+i*4)+' 355 '+(-116-i*6)+
      ' 474 '+(78+i*1.3)+' S 608 '+(222-i*14)+' 724 '+(-34-i*13));
    wire.setAttribute('opacity',i%5===0?1:.63);
    by('wires').append(wire);
  }

  function button(id,title,fn){
    const b=document.createElement('button');
    b.id=id;
    b.textContent=title;
    b.addEventListener('click',fn);
    return b;
  }
  function choices(group,labels,action){
    labels.forEach((name,i)=>{
      const b=button(group+(i+1),name,()=>action(i));
      const index=document.createElement('span');
      index.className='index';
      index.textContent=group==='section'?'0'+(i+1):'AB'[i];
      b.prepend(index);
      by(group+'s').append(b);
    });
  }
  function pressed(b,value){
    b.setAttribute('aria-pressed',String(value));
  }
  function slider(input,value){
    input.value=value;
    input.style.setProperty('--fill',100*value/input.max+'%');
  }
  function level(input,value){
    slider(input,value);
    input.nextElementSibling.value=value+'%';
    input.setAttribute('aria-valuetext',value+'%');
  }
  function update(){
    pressed(by('loop'),state.loop);
    pressed(by('mono'),state.mono);
    voices.forEach((_,i)=>pressed(by('voice'+(i+1)),state.voice===i));
    level(by('level'),state.level);
    const soloing=state.solos.some(Boolean);
    parts.forEach((_,i)=>{
      const n=i+1;
      pressed(by('mute'+n),state.mutes[i]);
      pressed(by('solo'+n),state.solos[i]);
      const input=by('level'+n);
      level(input,state.levels[i]);
      input.parentNode.classList.toggle('quiet',state.mutes[i]||soloing&&!state.solos[i]);
    });
    desk.set({...state,levels:[...state.levels],mutes:[...state.mutes],solos:[...state.solos]});
  }

  parts.forEach((part,i)=>{
    const row=document.createElement('div'),n=i+1;
    row.className='lane';
    row.innerHTML='<label for="level'+n+'">'+part+'</label>'+
      '<input type="range" id="level'+n+'" min="0" max="100"><output for="level'+n+'"></output>';
    row.querySelector('input').oninput=e=>{
      state.levels[i]=+e.target.value;
      update();
    };
    for(const action of ['Mute','Solo']){
      const key=action.toLowerCase();
      const b=button(key+n,action[0],()=>{
        const field=state[key+'s'];
        field[i]=!field[i];
        update();
      });
      b.className=key;
      b.title=action+' '+part;
      b.setAttribute('aria-label',b.title);
      const rest=document.createElement('span');
      rest.textContent=action.slice(1);
      b.append(rest);
      row.append(b);
    }
    by('lanes').append(row);
  });
  by('level').oninput=e=>{
    state.level=+e.target.value;
    update();
  };
  by('reset').onclick=()=>{
    state.levels.fill(100);
    state.mutes=flags();
    state.solos=flags();
    state.mono=false;
    update();
  };
  for(const key of ['loop','mono'])by(key).onclick=()=>{
    state[key]=!state[key];
    update();
  };
  choices('voice',voices,i=>{
    state.voice=i;
    update();
  });

  function stamp(time){
    const s=Math.floor(time);
    return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  }
  function display(time){
    const t=Math.min(seconds,Math.max(time,0));
    const i=sections.findLastIndex(s=>t>=s.start);
    if(i!==active){
      active=i;
      by('now').textContent=sections[i].name;
      sections.forEach((_,j)=>pressed(by('section'+(j+1)),j===i));
    }
    const clock=stamp(t)+' / '+stamp(seconds);
    if(by('position').textContent!==clock){
      by('position').textContent=clock;
      seek.setAttribute('aria-valuetext',clock);
    }
    slider(seek,t);
  }
  function jump(time){
    cue=Math.min(time,seconds-.001);
    if(mode==='playing')desk.seek(cue);
    display(cue);
  }
  seek.max=seconds;
  seek.oninput=()=>jump(+seek.value);
  choices('section',sections.map(s=>s.name),i=>jump(sections[i].start));

  function transport(next){
    mode=next;
    const loading=mode==='loading';
    play.textContent=loading?'Cancel':mode==='playing'?'Stop':'Play';
    play.classList.toggle('active',mode!=='idle');
    seek.disabled=loading;
    for(const b of by('sections').children)b.disabled=loading;
    cancelAnimationFrame(frame);
  }
  function tick(){
    if(mode!=='playing')return;
    display(desk.position());
    frame=requestAnimationFrame(tick);
  }
  function stop(){
    if(mode==='idle')return;
    request++;
    transport('idle');
    desk.stop();
    display(cue);
  }
  desk.onend=()=>{
    if(mode==='idle')return;
    request++;
    transport('idle');
    cue=0;
    display(seconds);
  };
  desk.onerror=err=>{
    stop();
    status.textContent=err?.message||String(err||'Audio could not start. Press Play to retry.');
  };
  play.onclick=async()=>{
    if(mode!=='idle')return stop();
    const id=++request;
    status.textContent='';
    transport('loading');
    display(cue);
    try{
      await desk.play(cue);
      if(request!==id)return;
      transport('playing');
      tick();
    }catch(err){
      if(request===id)desk.onerror(err);
    }
  };
  window.addEventListener('pagehide',stop);
  update();
  display(0);
  play.disabled=false;
})();
