'use strict';
const $ = s=>document.querySelector(s);
const songs = JSON.parse($('#music').textContent);
$('#music').remove();
const names = {drums:'Drums',bass:'Finger bass',gtr:'Clean guitar'};
const press = (btn,on)=>btn.setAttribute('aria-pressed',String(on));
const makeButton = (title,action)=>{
  const btn = document.createElement('button');
  btn.textContent=title;
  btn.onclick=action;
  return btn;
};
let ctx, master, song, tracks, bus, origin=0, offset=0, running=false, token=0, raf;
function unpack(data,frames) {
  const bytes = atob(data);
  const channels = [];
  for (let i=0;i<bytes.length;) {
    const y = new Float32Array(frames);
    for (let j=0;j<frames;j++,i+=2) {
      const s = bytes.charCodeAt(i) | bytes.charCodeAt(i+1)<<8;
      y[j] = (s>=32768 ? s-65536 : s)/32768;
    }
    channels.push(y);
  }
  return channels;
}
function position() {
  if (!running) return offset;
  return (offset + Math.max(0,ctx.currentTime-origin)*song.rate)%song.frames;
}
function halt() {
  if (!running) return;
  offset=position();
  running=false;
  const now=ctx.currentTime, old=bus;
  old.gain.cancelAndHoldAtTime(now);
  old.gain.linearRampToValueAtTime(0,now+.009);
  for (const t of tracks) {
    t.src.stop(now+.012);
    t.src=null; t.node=null;
  }
  bus=null;
}
function play() {
  const now=ctx.currentTime;
  bus=ctx.createGain();
  bus.connect(master);
  bus.gain.value=0;
  for (const t of tracks) {
    const buf=t.buffer ??=ctx.createBuffer(t.audio.length,song.frames,song.rate);
    t.audio.forEach((x,c)=>buf.copyToChannel(x,c));
    t.src=ctx.createBufferSource();
    t.src.buffer=buf;
    t.src.loop=true;
    t.node=ctx.createGain();
    t.node.gain.value=t.level;
    t.src.connect(t.node).connect(bus);
  }
  origin=Math.max(now+.016,ctx.currentTime+.008);
  bus.gain.setValueAtTime(0,origin);
  bus.gain.linearRampToValueAtTime(1,origin+.005);
  for (const t of tracks) t.src.start(origin,offset/song.rate);
  running=true;
}
async function toggle() {
  const request=++token;
  try {
    if (running) halt();
    else {
      if (!ctx) {
        ctx=new AudioContext({sampleRate:song.rate});
        master=ctx.createGain();
        master.gain.value=+$('#master').value/100;
        master.connect(ctx.destination);
      }
      await ctx.resume();
      if (token!==request) return;
      play();
    }
    $('#issue').textContent='';
  } catch (err) {
    $('#issue').textContent='Couldn’t play this session. Open the local file in Chrome or Edge and try Play again.';
    console.error(err);
  }
  draw();
}
function seek(frame) {
  const was=running;
  halt();
  offset=Math.min(song.frames-1,Math.round(frame));
  if (was) play();
  draw();
}
const time = seconds => Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0');
function draw() {
  cancelAnimationFrame(raf);
  const pos=position(), fraction=pos/song.frames;
  const current=song.marks.findLastIndex(m=>m.frame<=pos);
  if ($('#bars').children[current].getAttribute('aria-current')!=='true')
    Array.from($('#bars').children).forEach((b,i)=>b.setAttribute('aria-current',String(i===current)));
  $('#needle').style.left=100*fraction+'%';
  $('#seek').value=Math.round(10000*fraction);
  $('#seek').setAttribute('aria-valuetext','Bar '+(current+1)+' of 8');
  const clock=time(pos/song.rate)+' / '+time(song.frames/song.rate);
  if ($('time').textContent!==clock) $('time').textContent=clock;
  const label=running?'Ⅱ　Pause':'▶　Play';
  if ($('#play').textContent!==label) $('#play').textContent=label;
  if (running) raf=requestAnimationFrame(draw);
}
function waveform() {
  const canvas=$('canvas'), g=canvas.getContext('2d');
  const w=canvas.width=canvas.clientWidth*2, h=canvas.height=canvas.clientHeight*2;
  g.fillStyle='#b6d9cb';
  for (let x=0;x<w;x+=5) {
    let peak=0;
    const end=Math.min(song.frames,Math.ceil((x+5)*song.frames/w));
    for (let j=Math.floor(x*song.frames/w);j<end;j+=3) {
      let y=0;
      for (const t of tracks) y+=t.level*(t.audio[0][j]+(t.audio[1]??t.audio[0])[j])*.5;
      peak=Math.max(peak,Math.abs(y));
    }
    const a=Math.max(1,Math.sqrt(peak)*h*.55);
    g.fillRect(x,h/2-a,3,2*a);
  }
}
function mix() {
  const solo=tracks.some(t=>t.solo);
  for (const t of tracks) {
    t.level=(t.muted || (solo&&!t.solo))?0:t.vol/100;
    if (t.node) t.node.gain.setTargetAtTime(t.level,ctx.currentTime,.006);
    press(t.m,t.muted);
    press(t.s,t.solo);
    t.row.classList.toggle('off',!t.level);
    t.fader.value=t.vol;
    t.value.textContent=t.vol+'%';
  }
  waveform();
}
function select(i) {
  token++;
  const was=running;
  halt();
  offset=0;
  song=songs[i];
  Array.from($('nav').children).forEach((b,j)=>press(b,j===i));
  $('h1').textContent=song.title;
  $('#hint').textContent=song.hint;
  $('#meter').textContent=song.bpm+' bpm  ·  '+song.meter+'  ·  8 bars';
  $('#bars').replaceChildren(...song.marks.map(({frame,name},j)=>{
    const btn=makeButton(name,()=>seek(frame));
    btn.setAttribute('aria-label','Bar '+(j+1)+', '+name);
    const no=document.createElement('span');
    no.textContent=String(j+1).padStart(2,'0');
    btn.prepend(no);
    return btn;
  }));
  $('#tracks').replaceChildren();
  tracks=Object.entries(song.data).map(([id,data])=>{
    const t={audio:unpack(data,song.frames),vol:100,muted:false,solo:false};
    t.row=document.createElement('div');
    t.row.className='track';
    const label=document.createElement('b');
    label.textContent=names[id];
    t.fader=document.createElement('input');
    t.fader.type='range';
    t.fader.setAttribute('aria-label',names[id]+' volume');
    t.fader.oninput=()=>{t.vol=+t.fader.value;mix();};
    t.value=document.createElement('output');
    t.m=makeButton('Mute',()=>{t.muted=!t.muted;if(t.muted)t.solo=false;mix();});
    t.s=makeButton('Solo',()=>{t.solo=!t.solo;if(t.solo)t.muted=false;mix();});
    t.m.className='mute';
    for (const btn of [t.m,t.s]) btn.setAttribute('aria-label',btn.textContent+' '+names[id]);
    t.row.append(label,t.fader,t.value,t.m,t.s);
    $('#tracks').append(t.row);
    return t;
  });
  mix();
  if (was) play();
  draw();
}
$('#reset').onclick=()=>{for(const t of tracks) Object.assign(t,{vol:100,muted:false,solo:false});mix();};
$('#seek').oninput=e=>seek(song.frames*(+e.target.value)/10000);
$('#master').oninput=e=>{if(master)master.gain.setTargetAtTime(+e.target.value/100,ctx.currentTime,.007);};
$('#play').onclick=toggle;
$('#restart').onclick=()=>seek(0);
document.addEventListener('keydown',e=>{
  if(e.code==='Space' && !e.repeat && e.target===document.body){e.preventDefault();toggle();}
});
window.addEventListener('resize',waveform);
songs.forEach(({title},i)=>{
  const b=makeButton(title,()=>select(i)), no=document.createElement('span');
  no.textContent='0'+(i+1);
  no.className='number';
  b.prepend(no);
  $('nav').append(b);
});
select(0);
