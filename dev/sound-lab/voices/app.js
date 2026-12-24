// Keep the controls private to this page. Only the complete current
// settings object crosses the boundary into the live audio graph.
;(()=>{
  const by=id=>document.getElementById(id);
  const {voices,phrases}=desk;
  const labels={drive:'Drive',tone:'Tone',space:'Space',mix:'Mix',level:'Level'};
  const types={velvet:'Warm jazz',sky:'Wide clean',glass:'Funk',copper:'Breakup',sun:'Blues tremolo',
    breaker:'Rhythm crunch',glow:'Ambient clean',burn:'Singing lead',iron:'Heavy rock',fault:'Modern metal'};
  const defaults=v=>({drive:v.drive,tone:v.tone,space:v.space,mix:v.mix});
  const saved=voices.map(defaults);
  const changed=i=>Object.keys(saved[i]).some(k=>saved[i][k]!==voices[i][k]);
  const cue=i=>phrases.findIndex(p=>p.id===voices[i].phrase);
  const pressed=(el,on)=>el.setAttribute('aria-pressed',String(on));
  let voice=0,phrase=cue(0),level=78,loop=true,dry=false,lock=false;
  let playing=false,loading=false,frame,request=0,ended=false;

  // Brass and jade windings on the nameplate.
  for(let j=0;j<2;j++)for(let i=0;i<17;i++){
    const wire=document.createElementNS('http://www.w3.org/2000/svg','path');
    wire.setAttribute('stroke',j?'url(#brass)':'url(#jade)');
    const y=32+4.6*i,x=300+5*i;
    wire.setAttribute('d',j?
      `M-5 ${y} C170 ${y},213 ${-91+6*i},${x} 73 S495 ${225-4*i},555 ${69-i} S685 ${-23+i*4},729 ${10+i*4}`:
      `M-5 ${y} C181 ${y},210 ${225-6*i},${x} 73 S477 ${-95+5*i},555 ${69+i} S688 ${154-i*4},729 ${105-i*3}`);
    by('traces').append(wire);
  }

  function button(id,text,choose){
    const el=document.createElement('button');
    el.id=id;
    el.textContent=text;
    el.onclick=choose;
    return el;
  }
  const voiceButtons=voices.map((v,i)=>{
    const el=button('voice'+(i+1),'',()=>{
      voice=i;
      if(!lock)phrase=cue(i);
      apply();
    });
    el.className='voice';
    const number=document.createElement('span'),caption=document.createElement('span');
    const title=document.createElement('b'),style=document.createElement('small');
    number.textContent=String(i+1).padStart(2,'0');
    title.textContent=v.name;
    style.textContent=types[v.id]||'';
    caption.append(title,style);
    el.append(number,caption);
    by('voices').append(el);
    return el;
  });
  const phraseButtons=phrases.map((p,i)=>{
    const el=button('phrase'+(i+1),p.name,()=>{phrase=i;apply();});
    by('phrases').append(el);
    return el;
  });

  for(const [id,label] of Object.entries(labels)){
    const el=document.createElement('div');
    el.className='control';
    el.innerHTML='<label for="'+id+'">'+label+'</label>'+
      '<div class="dial" aria-hidden="true"><span class="cap"></span></div>'+
      '<output aria-live="off" for="'+id+'"></output>'+
      '<input id="'+id+'" type="range" min="0" max="100" step="1">';
    by('controls').append(el);
    const input=by(id),dial=el.querySelector('.dial');
    input.oninput=()=>{
      const value=Number(input.value);
      if(id==='level')level=value;
      else saved[voice][id]=value;
      send();
      read(id);
      edits();
    };
    // Native slider for keyboard, touch and screen readers. The dial
    // adds a longer drag for precise adjustment on small screens.
    let drag;
    dial.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      e.preventDefault();
      input.focus({preventScroll:true});
      dial.setPointerCapture(e.pointerId);
      drag={x:e.clientX,y:e.clientY,start:Number(input.value),id:e.pointerId};
    };
    dial.onpointermove=e=>{
      if(e.pointerId!==drag?.id)return;
      const x=e.clientX-drag.x,y=drag.y-e.clientY;
      const delta=Math.abs(x)>Math.abs(y)?x:y;
      const value=Math.min(100,Math.max(0,drag.start+Math.round(delta/1.5)));
      if(Number(input.value)===value)return;
      input.value=value;
      input.oninput();
    };
    dial.onlostpointercapture=()=>{drag=null;};
  }

  function read(id){
    const el=by(id),box=el.parentElement,value=id==='level'?level:saved[voice][id];
    el.value=value;
    el.setAttribute('aria-valuetext',value+'%');
    box.querySelector('output').textContent=value+'%';
    box.style.setProperty('--angle',value*2.76+'deg');
    box.style.setProperty('--fill',value+'%');
  }
  function edits(){
    const modified=changed(voice);
    voiceButtons[voice].classList.toggle('changed',modified);
    voiceButtons[voice].setAttribute('aria-description',modified?'Edited':'Preset');
    by('restore').disabled=!modified;
    by('state').textContent=dry?'Dry guitar':modified?'Edited':'';
  }
  function send(){
    try{
      desk.set({voice,phrase,...saved[voice],level,loop,dry});
    }catch(e){failed(e);}
  }
  function apply(){
    const v=voices[voice],p=phrases[phrase];
    ended=false;
    voiceButtons.forEach((el,i)=>pressed(el,i===voice));
    phraseButtons.forEach((el,i)=>pressed(el,i===phrase));
    by('now').textContent=(dry?'Dry':v.name)+' · '+p.name;
    by('count').textContent=(voice+1)+' / '+voices.length;
    by('title').textContent=v.name;
    by('description').textContent=v.description;
    by('bpm').textContent=p.bpm+' bpm';
    by('phraseText').textContent=p.description;
    by('chain').replaceChildren(...v.chain.map(stage=>{
      const el=document.createElement('li');
      el.textContent=stage;
      return el;
    }));
    by('chain').setAttribute('aria-label',dry?'Signal path bypassed':'Signal path');
    document.body.classList.toggle('bypassed',dry);
    for(const id in labels)read(id);
    edits();
    send();
    position();
  }
  by('restore').onclick=()=>{saved[voice]=defaults(voices[voice]);apply();};
  by('lock').onclick=()=>{lock=!lock;pressed(by('lock'),lock);};
  by('dry').onclick=()=>{dry=!dry;pressed(by('dry'),dry);apply();};
  by('loop').onclick=()=>{loop=!loop;pressed(by('loop'),loop);send();position();};

  function time(seconds){
    const t=Math.round(seconds*10);
    return Math.floor(t/600)+':'+String(Math.floor(t/10)%60).padStart(2,'0')+'.'+t%10;
  }
  function position(){
    const p=phrases[phrase],end=loop?(p.period??p.seconds-2):p.seconds;
    const at=playing?Math.max(0,Math.min(end,desk.position())):ended?end:0;
    const text=time(at)+' / '+time(end);
    if(by('position').textContent!==text)by('position').textContent=text;
    by('elapsed').style.transform='scaleX('+at/end+')';
  }
  function tick(){
    if(!playing)return;
    position();
    frame=requestAnimationFrame(tick);
  }
  function reset(message=''){
    request++;
    loading=playing=false;
    cancelAnimationFrame(frame);
    by('play').classList.remove('busy');
    by('play').textContent='Play';
    by('status').textContent=message;
    position();
  }
  function failed(e){
    desk.stop();
    reset('Playback stopped. Open this file in desktop Chrome and press Play.');
    console.error(e);
  }
  desk.onend=()=>{ended=true;reset();};
  desk.onerror=failed;
  function stop(){
    ended=false;
    if(playing||loading)desk.stop();
    reset();
  }
  by('play').onclick=async()=>{
    if(loading||playing){stop();return;}
    const id=++request;
    loading=true;
    ended=false;
    by('play').textContent='Cancel';
    by('play').classList.add('busy');
    by('status').textContent='';
    position();
    try{
      await desk.play();
      if(id!==request)return;
      loading=false;
      playing=true;
      by('play').textContent='Stop';
      tick();
    }catch(e){if(id===request)failed(e);}
  };
  window.addEventListener('pagehide',stop);
  apply();
  by('play').disabled=false;
})();
