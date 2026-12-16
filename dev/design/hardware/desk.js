(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const paths = {
  fret:'M4 2v20M20 2v20M12 5v14M2 5h20M2 12h20M2 19h20 M10 12a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  book:'M2 4q5-2 10 1v16q-5-3-10-1zM12 5q5-3 10-1v16q-5-2-10 1M5 8l4 1m6 0 4-1',
  home:'M4 4h16l2 11H2zM12 15v7M7 22l5-5 5 5M6 8l4 1m4 0 4-1',
  tools:'M4 21 10 3h4l6 18zM7 16h10M12 14 22 4m-5 1 4 4',
  note:'M8 18V6l12-3v12V6L8 9M8 18a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0M20 15a3 2.5 0 1 1-6 0a3 2.5 0 1 1 6 0',
  tempo:'M5 21 10 3h4l5 18zM8 16h8M12 13 20 4',
  sun:'M17 12a5 5 0 1 0-10 0a5 5 0 1 0 10 0M12 2v2M12 20v2M2 12h2m16 0h2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19',
  moon:'M20 15A9 9 0 0 1 9 3 9.4 9.4 0 1 0 20 15Z',
  settings:'M10 2h4l.7 2.4 2.2 1.1 2.4-.8 2 3.4-1.8 1.9v4l1.8 1.9-2 3.4-2.4-.8-2.2 1.1L14 22h-4l-.7-2.4-2.2-1.1-2.4.8-2-3.4L4.5 14v-4L2.7 8.1l2-3.4 2.4.8 2.2-1.1ZM15.5 12a3.5 3.5 0 1 0-7 0a3.5 3.5 0 1 0 7 0',
  down:'m5 9 7 7 7-7',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
  amp:'M4 5h16q2 0 2 2v12H2V7q0-2 2-2zM2 13h20M9 5V3h6v2M6 16h.1M10 16h.1M14 16h.1M18 16h.1M5 19v2m14-2v2M9 9h6',
  pads:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  sliders:'M4 3v10m0 4v4m-2-8h4v4H2ZM12 3v4m0 4v10M10 7h4v4h-4ZM20 3v11m0 4v3m-2-7h4v4h-4Z',
  bars:'M3 3v18M6 5h9v3H6zM11 11h10v3H11zM6 17h12v3H6z',
  cans:'M3 13v-2a9 9 0 0 1 18 0v2M3 12h4v9H5q-2 0-2-2zM21 12h-4v9h2q2 0 2-2z',
  expand:'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
  contract:'M4 9h5V4M15 4v5h5M4 15h5v5M15 20v-5h5',
  reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',check:'m4 12 5 5L20 6',
  back:'M5 5h1v14H5zM18 5 8 12l10 7z',play:'M6 4 20 12 6 20z',pause:'M6 4h4v16H6zM14 4h4v16h-4z',
  loop:'M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3',
  speaker:'M3 9h4l6-5v16l-6-5H3zM16 9a5 5 0 0 1 0 6M19 6a9 9 0 0 1 0 12',
  quiet:'M3 9h4l6-5v16l-6-5H3zM17 10l5 5m0-5-5 5',x:'M6 6l12 12M18 6 6 18'
};
function icon(id) {
  const fill = ['play','pause','back','note'].includes(id) ? 'currentColor' : 'none';
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="'+fill+'" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[id]+'"/></svg>';
}
all('[data-ico]').forEach(el => el.insertAdjacentHTML('afterbegin',icon(el.dataset.ico)));
function face(id, name, title) {
  const el = $('#'+id);
  el.innerHTML = icon(name);
  el.title = title;
  el.setAttribute('aria-label', title);
}
all('button[aria-label]').forEach(b => b.title = b.getAttribute('aria-label'));
const heads = [
  ['Alder','Studio clean','Walnut, linen, cream enamel and a warm VU meter.'],
  ['Regent','British crunch','Oxblood leather, striped cloth and spun brass caps.'],
  ['Strata','Modern metal','Milled charcoal panels, glowing tubes and a steel grille.']
];
const names = ['Gain','Bass','Middle','Treble','Presence','Master'];
const chords = ['E5','Em','G5','A5'];
const modes = ['Reference mix','Guitar only','Band only'];
const state = plates.map(p => p.defaults.slice());
const titles=heads.map(h=>h[0].toLowerCase());
const photos=window.embedded || [...titles,...titles.map(n=>n+'-off'),'regent-standby'].map(n=>'build/'+n+'.png');
const audio = window.RigAudio;
const mix = [0,0];
let amp = 0, source = 0, looping = true, muted = false, slot = 'rig', message, frame, waiting = false;
let currentBar = -1, currentStep = -1, standby = false, previousSource = 0, angle = -51;
function notify(s) {
  clearTimeout(message);
  $('#notice').textContent = s;
  message = setTimeout(() => $('#notice').textContent = '',2600);
}
function modelButtons() {
  return heads.map(([name,desc],i) =>
    '<button class="model" data-model="'+i+'" aria-pressed="'+(i===amp)+'"><span class="preview"></span><span><strong>'+name+'</strong><small>'+desc+'</small></span></button>').join('');
}
function fillPreviews() {
  all('.preview:empty').forEach(el=>{
    const image = new Image();
    image.alt = '';
    image.src = photos[Number(el.parentNode.dataset.model)];
    el.append(image);
  });
}
$('#models').innerHTML = modelButtons();
fillPreviews();
const matches = () => !mix[0] && !mix[1] && state[amp].every((v,i)=>v===plates[amp].defaults[i]);
function matchStatus() {
  const ok = matches();
  const button = $('#match');
  button.innerHTML = icon(ok?'check':'sliders') + (ok?'Matched to band':'Match band');
  button.classList.toggle('ready',ok);
  button.title = 'Restore matched print and mix levels';
}
function setDial(i,value) {
  const v = state[amp][i] = Math.min(10,Math.max(0,Math.round(value*100)/100));
  const knob = $('#dial'+i);
  knob.setAttribute('aria-valuenow',v);
  knob.querySelector('output').textContent=names[i]+'  '+v.toFixed(1);
  knob.firstElementChild.style.transform = 'rotate('+((v-5)*26.8)+'deg)';
  // A neutral filter corresponds to the indicated factory setting of this print.
  const ref = plates[amp].defaults[i];
  audio.setKnob(i,v<ref ? 5*v/ref : 5+5*(v-ref)/(10-ref));
  matchStatus();
}
function bindDial(b,i) {
  let drag;
  b.onpointerdown = e => {
    if(e.button!==0 || drag) return;
    b.setPointerCapture(e.pointerId);
    drag = {x:e.clientX,y:e.clientY,id:e.pointerId,v:state[amp][i]};
    b.classList.add('moving');
  };
  b.onpointermove = e => {
    if(drag?.id!==e.pointerId) return;
    setDial(i,drag.v+((drag.y-e.clientY)+(e.clientX-drag.x)*.45)/(e.shiftKey?70:17));
  };
  b.onlostpointercapture = () => {drag=null;b.classList.remove('moving');};
  b.ondblclick = () => setDial(i,plates[amp].defaults[i]);
  b.onkeydown = e => {
    const v = state[amp][i];
    const next={Home:0,End:10,PageUp:v+1,PageDown:v-1,ArrowUp:v+.1,ArrowRight:v+.1,ArrowDown:v-.1,ArrowLeft:v-.1,Enter:plates[amp].defaults[i]};
    if(e.key in next){e.preventDefault();e.stopPropagation();setDial(i,next[e.key]);}
  };
}
function select(i) {
  amp = (i+heads.length)%heads.length;
  audio.select(amp);
  if(amp!==1)standby=false;
  $('#plate').alt=heads[amp].join(' • ');
  $('#dials').className='m'+amp;
  $('#dials').replaceChildren();
  plates[amp].dials.forEach(([x,y,r],j) => {
    const b=document.createElement('button');
    b.id='dial'+j;
    b.className='knob';
    b.setAttribute('role','slider');
    b.setAttribute('aria-label',names[j]);
    b.setAttribute('aria-valuemin','0');
    b.setAttribute('aria-valuemax','10');
    b.setAttribute('aria-orientation','vertical');
    b.style.cssText='left:'+x*100+'%;top:'+y*100+'%;width:'+r*200+'%';
    b.innerHTML='<span></span><output></output>';
    $('#dials').append(b);
    bindDial(b,j);
    setDial(j,state[amp][j]);
  });
  const {meter,switches}=plates[amp];
  if(meter) {
    const needle=document.createElement('i');
    needle.id='vu';
    needle.style.cssText='left:'+meter[0]*100+'%;top:'+meter[1]*100+'%';
    $('#dials').append(needle);
    angle=-51;
  }
  for(const [name,[x,y]] of Object.entries(switches)){
    const b=document.createElement('button');
    b.className='lever';b.dataset.switch=name;
    b.style.left=x*100+'%';b.style.top=y*100+'%';
    b.onclick=()=>{
      if(name==='STANDBY' && source===2 && !standby){notify('Switch on power first');return;}
      if(name==='POWER' && standby){standby=false;reflect();return;}
      if(source!==2){previousSource=source;source=2;standby=name==='STANDBY';}
      else {source=previousSource;standby=false;}
      applyMix();
    };
    $('#dials').append(b);
  }
  reflect();
  all('[data-model]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.model)===amp));
  document.title='Interval • '+heads[amp][0]+' — Copper Line';
}
function vu() {
  if(amp!==0)return;
  const target=(source===2 || !audio.playing)?-51:Math.max(-51,Math.min(49,20+2.85*(20*Math.log10(audio.rms+1e-6)+18)));
  angle=(!audio.playing || source===2)?-51:angle+(target-angle)*(target>angle?.24:.086);
  $('#vu').style.transform='rotate('+angle+'deg)';
}
function reflect() {
  const off=source===2;
  const index=off?(standby?6:3+amp):amp;
  if($('#plate').dataset.state!==String(index)){
    $('#plate').src=photos[index];
    $('#plate').dataset.state=index;
  }
  $('#camera').classList.toggle('off',off);
  all('.lever').forEach(b=>{
    const power=b.dataset.switch==='POWER';
    const on=power?(!off || standby):!standby;
    const label=power?(on?'Switch off guitar':'Switch on guitar'):(standby?'Leave standby':'Standby');
    b.title=label;b.setAttribute('aria-label',label);
    b.setAttribute('aria-pressed',power?on:standby);
    b.disabled=!power && off && !standby;
  });
  vu();
}
function reset() { plates[amp].defaults.forEach((v,i)=>setDial(i,v)); }
$('#reset').onclick=()=>{reset();notify(heads[amp][0]+' knobs restored');};
$('#match').onclick=()=>{
  reset();mix.fill(0);applyMix();
  notify('Reference levels restored • Guitar −23.03 LUFS · Band −24.00 LUFS');
};
$('#prev').onclick=()=>select(amp-1);
$('#next').onclick=()=>select(amp+1);
function strip(i) {
  const name=i?'Band':'Guitar';
  return '<label class="strip">'+name+'<input type="range" min="'+(i?-24:-12)+'" max="'+(i?3:12)+'" step="0.5" value="0" data-mix="'+i+'" aria-label="'+name+' trim"><output></output></label>';
}
$('#mix').innerHTML = strip(0)+strip(1);
function applyMix() {
  audio.setMix(source===2?-Infinity:mix[0],source===1?-Infinity:mix[1]);
  $('#mode').textContent=modes[source];
  reflect();
  all('[data-mix]').forEach(el=>{
    const i = Number(el.dataset.mix), v=mix[i];
    el.value=v;
    el.style.setProperty('--at',100*(v-Number(el.min))/(Number(el.max)-Number(el.min))+'%');
    const db=(v>0?'+':'')+v.toFixed(1)+' dB';
    el.setAttribute('aria-valuetext',db);
    el.nextElementSibling.textContent=source===2-i?'Off':db;
  });
  all('[data-source]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.source)===source));
  matchStatus();
}
document.addEventListener('input',e=>{
  const {mix:i,control:j}=e.target.dataset;
  if(i!==undefined){ mix[i]=Number(e.target.value);applyMix(); }
  if(j!==undefined){
    setDial(Number(j),Number(e.target.value));
    e.target.nextElementSibling.textContent=state[amp][j].toFixed(1);
    e.target.style.setProperty('--at',e.target.value*10+'%');
  }
});
$('#mute').onclick=()=>{
  muted=!muted;audio.mute(muted);
  face('mute',muted?'quiet':'speaker',muted?'Unmute':'Mute all');
  $('#mute').setAttribute('aria-pressed',muted);
};
const maxPeak=Math.max(...chart.waves.flat());
chart.waves.forEach((wave,i)=>{
  const bar=document.createElement('button');
  bar.className='bar';
  bar.setAttribute('aria-label','Jump to bar '+(i+5)+', '+chords[i]);
  const path=wave.map((peak,j)=>{
    const h=Math.max(.65,Math.sqrt(peak/maxPeak)*18.4);
    return 'M'+(j*3+1.5)+' '+(20-h).toFixed(1)+'v'+(h*2).toFixed(1);
  }).join(' ');
  bar.innerHTML='<small>0'+(5+i)+'</small><strong>'+chords[i]+'</strong><svg viewBox="0 0 240 40" preserveAspectRatio="none" aria-hidden="true"><path d="'+path+'" stroke="currentColor" stroke-width="1.55" stroke-linecap="round"/></svg>';
  bar.onclick=()=>seek(i*2.4);
  $('#score').append(bar);
});
const bars=all('.bar');
function seek(seconds){audio.seek(seconds);redraw();}
function redraw(){
  const now=audio.time;
  if(!looping && now>=9.6){stop();seek(0);return;}
  vu();
  const index=Math.min(3,Math.floor(now/2.4));
  $('#needle').style.left=100*now/9.6+'%';
  if(index!==currentBar){
    currentBar=index;
    bars.forEach((el,i)=>el.classList.toggle('now',index===i));
    if(slot==='drums') showPattern(index);
    all('[data-jump]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.jump)===index));
  }
  const step=Math.floor(now/.15)%16;
  if(slot==='drums' && currentStep!==step){
    currentStep=step;
    all('.pattern b').forEach((el,i)=>el.classList.toggle('beat',i%16===step));
  }
}
function tick(){
  redraw();
  if(audio.playing) frame=requestAnimationFrame(tick);
}
function stop(){
  waiting=false;
  audio.pause();cancelAnimationFrame(frame);vu();
  face('play','play','Play Copper Line');
}
async function toggle(){
  if(audio.playing || waiting){stop();return;}
  waiting=true;
  try{
    await audio.play();
    if(!audio.playing)return;
    face('play','pause','Pause');
    cancelAnimationFrame(frame);tick();
  } catch(error) {notify(error.message);} finally {waiting=false;}
}
$('#play').onclick=toggle;
$('#return').onclick=()=>seek(0);
$('#loop').onclick=()=>{
  looping=!looping;audio.setLoop(looping);
  $('#loop').setAttribute('aria-pressed',looping);
  notify(looping?'Looping bars 5–8':'Stop after bar 8');
};
const panel=$('#panel');
const content=$('#content');
$('#close').onclick=()=>panel.close();
panel.addEventListener('click',e=>{if(e.target===panel && !content.contains(e.target)){
  const r=panel.getBoundingClientRect();
  if(e.clientX<r.x || e.clientY<r.y || e.clientX>r.right || e.clientY>r.bottom)panel.close();
}});
function sourceButtons(){
  return modes.map((mode,i)=>'<button class="keycap" data-source="'+i+'">'+mode+'</button>').join('');
}
function barButtons(){
  return chords.map((chord,i)=>'<button class="keycap" data-jump="'+i+'" aria-pressed="'+(currentBar===i)+'">0'+(5+i)+' · '+chord+'</button>').join('');
}
function openView(view){
  const views = {
    home:['Interval Studio','<p>Jam along with Copper Line. The same four bars keep playing as you change heads, read the drum part or balance the mix.</p><button class="keycap" data-slot="rig">Guitar rig</button><button class="keycap" data-view="song">The song</button><button class="keycap" data-view="settings">Shortcuts</button>'],
    song:['Copper Line','<p>Backbeat · E minor · 100 bpm · 4/4</p>'+barButtons()+'<p>Play the low E riff twice. Leave beat four of the last bar open, then pick G, G♯ and A on the D string to turn back into E.</p><button class="keycap" data-view="chords">Chord shapes</button>'],
    chords:['Fretboard','<p>Try these open shapes over the loop. Read left to right from low E to high E. A dash means mute the string.</p><table><thead><tr><th>Bar</th><th>Chord</th><th>E</th><th>A</th><th>D</th><th>G</th><th>B</th><th>e</th></tr></thead><tbody>'+
      ['0 2 2 – – –','0 2 2 0 0 0','3 5 5 – – –','– 0 2 2 – –'].map((v,i)=>'<tr><td>0'+(i+5)+'</td><th>'+chords[i]+'</th><td>'+v.split(' ').join('</td><td>')+'</td></tr>').join('')+'</tbody></table>'],
    library:['Amplifier library',modelButtons()],
    source:['Listen to',sourceButtons()+'<p>These are synchronized recordings of the same passage. Band only leaves the guitar part open. The live MiniFuse input and Neural DSP plug-ins run in the separate REAPER session.</p><button class="keycap" data-view="about">Sound credits</button>'],
    tools:[heads[amp][0]+' controls','<p>Adjust the guitar recording. Gain and Master change levels. Bass, Middle, Treble and Presence shape the tone.</p>'+names.map((n,i)=>{
      const v=state[amp][i];
      return '<label>'+n+'<input type="range" min="0" max="10" step="0.1" value="'+v+'" style="--at:'+v*10+'%" data-control="'+i+'"><output>'+v.toFixed(1)+'</output></label>';
    }).join('')],
    about:['Interval Studio','<p>Three original Blender heads for the PC edition of Jam. Alder, Regent and Strata audition the Clean, Crunch and Heavy parts from Copper Line. They use Interval’s recorded prints. No live input is opened.</p><p class="credits"></p>'],
    settings:['Controls','<dl><dt>Space</dt><dd>Play or pause</dd><dt>1 · 2 · 3</dt><dd>Alder · Regent · Strata</dd><dt>Drag up or down</dt><dd>Turn a knob. Hold Shift for fine control.</dd><dt>Double-click</dt><dd>Restore one knob</dd><dt>M</dt><dd>Mute or unmute</dd><dt>F · Esc</dt><dd>Enlarge the head or return to Jam</dd></dl><button class="keycap" data-view="tools">Knob values</button><button class="keycap" data-view="about">About and credits</button>']
  };
  const [title,body]=views[view];
  content.innerHTML='<h1 id="dialogTitle">'+title+'</h1>'+body;
  panel.setAttribute('aria-labelledby','dialogTitle');
  if(view==='about')$('.credits').textContent=window.RigClips?.credits||'Reference recordings unavailable.';
  if(view==='library')fillPreviews();
  if(view==='source')applyMix();
  if(!panel.open) panel.showModal();
}
function showPattern(index){
  currentStep=-1;
  $('#drumBar').textContent='Bar 0'+(index+5)+' · '+chords[index];
  $('.pattern').innerHTML=['Crash','Hi-hat','Snare','Kick'].map((n,r)=>
    '<span>'+n+'</span>'+Array.from({length:16},(_,j)=>'<b class="'+(chart.rhythm[index][r].includes(j)?'hit':'')+'"></b>').join('')).join('');
}
function module(name){
  slot=name;
  all('.modules button').forEach(b=>{
    b.classList.toggle('selected',b.dataset.slot===slot);
    b.setAttribute('aria-pressed',b.dataset.slot===slot);
  });
  $('#studio').hidden=slot!=='rig';
  $('#module').hidden=slot==='rig';
  const views={
    rig:'',
    mixer:'<h1>Mixer</h1><p>Balance the two recorded parts. Changes follow you back to the amp.</p>'+strip(0)+strip(1)+sourceButtons(),
    drums:'<h1>Drums</h1><p><strong id="drumBar"></strong> · Sixteenths · Recorded pattern</p><div class="pattern"></div>',
    arranger:'<h1>Arranger</h1><p>Backbeat · Four bars · 9.6 seconds</p>'+barButtons()+'<p>Choose a bar to jump to its downbeat. The loop plays in the recorded order.</p>'
  };
  $('#module').innerHTML=slot==='rig'?'':'<section class="info">'+views[slot]+'</section>';
  if(slot==='drums') {showPattern(currentBar);redraw();}
  if(slot==='mixer')applyMix();
}
function focus(on){
  if(on) module('rig');
  $('#desk').classList.toggle('big',on);
  face('focus',on?'contract':'expand',on?'Back to Jam':'Enlarge amp');
}
$('#focus').onclick=()=>focus(!$('#desk').classList.contains('big'));
$('#jam').onclick=()=>module('rig');
$('#theme').onclick=()=>{
  const day=document.body.classList.toggle('day');
  face('theme',day?'moon':'sun',day?'Switch to dark mode':'Switch to light mode');
};
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.view){openView(d.view);return;}
  if(d.slot)module(d.slot);
  if(d.model!==undefined){select(Number(d.model));module('rig');}
  if(d.source!==undefined){if(source!==2)previousSource=source;standby=false;source=Number(d.source);applyMix();}
  if(d.jump!==undefined)seek(Number(d.jump)*2.4);
  if(panel.open && panel.contains(b))panel.close();
});
document.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||panel.open||e.target.tagName==='INPUT')return;
  if(e.key==='Escape')focus(false);
  if(e.repeat)return;
  if(e.key===' '){e.preventDefault();toggle();}
  if(e.key.toLowerCase()==='m')$('#mute').click();
  if(e.key.toLowerCase()==='f')$('#focus').click();
  if(['1','2','3'].includes(e.key)){select(Number(e.key)-1);module('rig');}
});
window.addEventListener('pagehide',stop);
select(0);applyMix();redraw();module('rig');
})();
