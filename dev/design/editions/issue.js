const $=s=>document.querySelector(s);
const all=s=>Array.from(document.querySelectorAll(s));
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const places=['Fretboard','Library','Stand','Practice','Jam'];
let page, variant=false, epoch=0, playing=false, timer, frame, selected=-1;
const dark=new URLSearchParams(location.search).has('colour');
document.body.className=dark?'colour':'engraved';
$('nav').innerHTML=places.map((name,i)=>'<a href="#'+name.toLowerCase()+'"><span>0'+(i+1)+'</span>'+name+'</a>').join('');
$('#speed').innerHTML=[48,60,72,80,92,104,120].map(t=>'<option '+(t===80?'selected':'')+'>'+t+'</option>').join('');
$('#speed').onchange=()=>{if(playing)play()};
$('#edition').textContent=dark?'View engraving':'View colour edition';
$('#edition').onclick=()=>location.assign(location.pathname+(dark?'':'?colour')+location.hash);
// Concert pitches, listed from the G string up to the high E.
const data=()=>[
  ['C','I',[60,64,67],'G'],['F','IV',[60,65,69],'A'],variant?['F','IV',[60,65,69],'A']:['Fm','iv',[60,65,68],'A♭'],['C','I',[60,64,67],'G']
];
const frets=i=>data()[i][2].map((n,j)=>n-[55,59,64][j]).reverse();
const pretty=([c,,m,top])=>c+' chord, C, '+(m[1]===64?'E':'F')+', '+top.replace('♭',' flat');
const playIcon='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5 18 10 5 17.5Z"/></svg>';
const stopIcon='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4h12v12H4Z"/></svg>';
function mark(i){
  selected=i;refresh(i);
  all('.bar').forEach((el,j)=>el.classList.toggle('on',i===j));
  const n=$('.now');
  if(n)n.textContent=i<0?'':(i+1)+' / 4';
  if($('.neck'))drawNeck(i<0?0:i);
}
function state(label){
  const el=$('.play');
  if(!el)return;
  el.innerHTML='<i>'+(label?stopIcon:playIcon)+'</i>'+(label||el.dataset.name);
}
function stop(clear=true){
  epoch++;clearTimeout(timer);cancelAnimationFrame(frame);
  playing=false;guitar.mute();state();if(clear)mark(-1);
  $('#status').textContent='';
}
async function play(only){
  stop();const token=epoch, one=Number.isInteger(only);
  playing=!one;
  if(one)mark(only);
  state('Loading…');
  try{await guitar.ready()}catch(e){
    if(token===epoch){stop();$('#status').textContent='Open the local preview server to load the guitar.'}
    return;
  }
  if(epoch!==token)return;
  const seconds=240/Number($('#speed').value);
  let start=guitar.now()+.045;
  if(one){
    state();guitar.chord(data()[only][2],start,1.75);
    return;
  }
  const loop=page==='jam';
  state('Stop');
  let next=0;
  function queue(){
    const elapsed=guitar.now()-start;
    while(next*seconds<=elapsed+.16&&(loop||next<4)){
      if(next*seconds>elapsed-.03)guitar.chord(data()[next%4][2],start+next*seconds,Math.min(seconds-.1,2.36));
      next++;
    }
    if(loop||next<4)timer=setTimeout(queue,45);
  }
  function follow(){
    const n=Math.max(0,Math.floor((guitar.now()-start)/seconds));
    if(!loop&&n>=4){stop();return}
    if(n%4!==selected)mark(n%4);
    if(loop){
      const beat=Math.floor(Math.max(0,guitar.now()-start)*4/seconds)%4;
      all('.ticks i').forEach((el,k)=>el.classList.toggle('hit',k<=beat));
    }
    frame=requestAnimationFrame(follow);
  }
  queue();follow();
}
function colourPrint(){
  // Three pitched discs follow the chromatic descent. Their positions double as hit targets.
  return '<svg class="print" viewBox="0 0 720 365" aria-hidden="true">'+
    '<rect width="720" height="365" fill="#f4ce45"/><path d="M0 2h280L0 282Z" fill="#171b31"/>'+
    '<path d="M720 365H256L720 172Z" fill="#e95023"/>'+
    '<g fill="none" stroke="#151928" stroke-width="2">'+repeat(24,i=>'<path d="M'+(i*12-212)+' 0 l680 365"/>')+'</g>'+
    '<g style="mix-blend-mode:multiply">'+repeat(3,i=>'<circle cx="'+(155+i*205)+'" cy="'+(83+i*93)+'" r="141" fill="'+['#f03b19','#225bef','#ef3d1a'][i]+'"/>')+'</g>'+
    repeat(3,i=>'<g transform="translate('+(155+i*205)+' '+(83+i*93)+')"><circle r="59" fill="#fff5da"/>'+
      '<circle r="47" fill="#151929"/>'+repeat(4,k=>'<circle r="'+(36+k*2.8)+'" stroke="#fff5db" stroke-width=".7" fill="none"/>')+
      '<circle r="7" fill="#fff7de"/></g>')+
    repeat(6,i=>'<path d="M'+(424+i*11)+' -20 765 '+(139+i*11)+'" stroke="#151928" stroke-width="2"/>')+'</svg>';
}
function linesPlate(){
  const x=[44,197,350,503],y=[[83,32,57.5,83],[178,152.5,152.5,178],[262,262,262,262]];
  const parts=[['G','A','A♭','G'],['E','F','F','E'],['C','C','C','C']];
  const rows=parts.map((p,row)=>{
    const path=x.map((v,i)=>i?'C'+(v-74)+' '+y[row][i-1]+' '+(v-79)+' '+y[row][i]+' '+v+' '+y[row][i]:'M'+v+' '+y[row][0]).join(' ');
    return '<g color="'+(row?'var(--ink)':'var(--accent)')+'">'+
      '<path d="'+path+'" fill="none" stroke="currentColor" stroke-width="2.75"/>'+
      p.map((note,i)=>'<g transform="translate('+x[i]+' '+y[row][i]+')" class="point col'+i+'"><circle r="23" fill="var(--paper)" stroke="currentColor" stroke-width="1.3"/><text y="9">'+note+'</text></g>').join('')+'</g>';
  }).join('');
  return '<figure class="lines"><svg viewBox="0 0 548 304" role="img" aria-label="Top voice G A A flat G, middle E F F E, bottom C throughout.">'+
    repeat(4,i=>'<path d="M'+x[i]+' 18v262" stroke="var(--rule)" stroke-dasharray="3 5"/>')+rows+
    '</svg><figcaption>Fig. 2 &nbsp; Three voices, one held note</figcaption></figure>';
}
function earPlate(){
  const wave=repeat(35,i=>{
    const v=i/34;
    const d=repeat(361,k=>{
      const a=k*Math.PI/180;
      const r=68+22*Math.sin(3*a+v*3.3)+12*Math.sin(2*a-v*4)+26*v;
      return (k?'L':'M')+(Math.cos(a)*r*1.22).toFixed(2)+' '+(Math.sin(a)*r).toFixed(2);
    });
    return '<path d="'+d+'Z" fill="none" stroke="'+(i<21?'var(--ink)':'var(--accent)')+'" stroke-width="1.1"/>';
  });
  return '<figure class="ear"><svg aria-hidden="true" viewBox="0 0 510 268"><g transform="translate(250 136)">'+wave+'</g>'+
    '<g transform="translate(250 136)" fill="var(--accent)"><circle r="23"/><text text-anchor="middle" y="11" fill="var(--paper)">?</text></g></svg>'+
    '<figcaption>Bar three &nbsp; / &nbsp; Listen for the high E string</figcaption></figure>';
}
function band(){
  return '<section class="cue" aria-label="Chord cue"><div><small>Play</small><b id="present"></b></div><div><small>Next</small><b id="future"></b></div><div class="ticks" aria-hidden="true">'+repeat(4,i=>'<i></i>')+'</div></section>';
}
function refresh(i){
  all('.point').forEach(el=>el.classList.toggle('hot',el.classList.contains('col'+i)));
  if(page!=='jam'||!$('#present'))return;
  const j=Math.max(i,0);
  $('#present').textContent=data()[j][0];$('#future').textContent=data()[(j+1)%4][0];
  if(!playing)all('.ticks i').forEach(e=>e.classList.remove('hit'));
}
function plate(){
  if(page==='jam')return band();
  if(page==='library')return linesPlate();
  if(page==='practice')return earPlate();
  return '<figure class="art">'+(dark?colourPrint():'<img alt="Three swallows descending over a stretch of open water" src="swallows.png">')+
    '<figcaption><span>Fig. 1</span> &nbsp; '+(dark?'Three tones in descent':'Swallows over the strait')+'</figcaption></figure>';
}
function control(name){
  return '<button class="play" data-name="'+name+'"><i>'+playIcon+'</i>'+name+'</button><span class="now" aria-hidden="true"></span>';
}
function score(){
  const rows=repeat(6,i=>'<i style="--row:'+i+'"></i>');
  return '<section class="music" aria-label="Four bars of guitar tablature"><div class="scoretitle"><h2>'+ (page==='jam'?'The loop':'Four bars in C')+'</h2><span>Tap a chord to hear it</span></div>'+
    '<div class="systems"><div class="strings" aria-hidden="true">'+repeat(6,i=>'<b style="--row:'+i+'">'+'EBGDAE'[i]+'</b>')+'</div>'+
    data().map((ch,i)=>'<button class="bar" data-i="'+i+'" aria-label="Bar '+(i+1)+', '+pretty(ch)+', frets '+frets(i).join(', ')+' on strings one to three">'+
    '<span class="chord">'+ch[0]+'<small>'+ch[1]+'</small></span><span class="tab">'+rows+frets(i).map((f,j)=>'<b style="--row:'+j+'">'+f+'</b>').join('')+'</span>'+
    '<span class="pitch">'+ch[3]+'</span></button>').join('')+'</div></section>';
}
function drawNeck(i){
  const fretted=frets(i), root=(i===0||i===3)?2:1;
  const notes=[data()[i][3],i===0||i===3?'E':'F','C'];
  $('.neck').innerHTML='<svg viewBox="0 0 398 194" aria-label="'+pretty(data()[i])+'" role="img">'+
    repeat(6,j=>'<text x="12" y="'+(21+j*27)+'">'+'EBGDAE'[j]+'</text><path stroke-width="'+(.75+j*.17)+'" d="M27 '+(17+j*27)+'H391"/>')+
    repeat(6,j=>'<path d="M'+(27+j*72.8)+' 17v135"/>')+
    repeat(5,j=>'<text x="'+(63+j*72.8)+'" y="181">'+(j+2)+'</text>')+
    fretted.map((f,j)=>'<g transform="translate('+(63+(f-2)*72.8)+' '+(17+j*27)+')">'+
      (j===root?'<rect x="-10.5" y="-10.5" width="21" height="21" rx="2" transform="rotate(45)" fill="var(--accent)"/>':'<circle r="13" fill="var(--ink)"/>')+
      '<text style="fill:var(--paper)" y="4">'+notes[j]+'</text></g>').join('')+'</svg>';
  $('.necklabel').textContent='Bar '+(i+1)+'   /   '+data()[i][0]+'   ·   '+notes.reverse().join('  ');
}
const pages={
  stand:['Harmony study','The <em>falling</em> line','A falls to A♭, then G. Listen to the way F minor leads back to C.','Play the study'],
  library:['Listening notes','The minor <em>four</em>','F major and F minor share two notes. Listen for the one that moves.','Hear all four bars'],
  fretboard:['Guitar voicings','Stay on <em>C</em>','Hold fret 5 on the G string through all four bars. Pick strings 3, 2 and 1.','Play the shapes'],
  practice:['Ear training','Which way <em>home?</em>','Listen to the third chord. Did the high note stay on A or fall to A♭?','Hear the example'],
  jam:['Play along','Around <em>again</em>','Play one chord per bar. Switch the third bar between major and minor as the loop turns.','Loop the study']
};
const onward={stand:'library',library:'fretboard',fretboard:'practice',practice:'jam',jam:'stand'};
const linkLabel={library:'Read the lesson',fretboard:'See the shapes',practice:'Try it by ear',jam:'Play along',stand:'Return to Stand'};
function render(){
  stop();
  const key=location.hash.slice(1);page=Object.hasOwn(pages,key)?key:'stand';
  document.body.dataset.page=page;variant=page==='practice'&&Math.random()>.5;
  all('nav a').forEach(a=>a.hash==='#'+page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  const [section,headline,deck,action]=pages[page];
  const neck=page==='fretboard',test=page==='practice',jam=page==='jam';
  const options=test?'<div class="answers"><button data-answer="1">Stayed on A</button><button data-answer="0">Fell to A♭</button></div><p class="verdict" role="status"></p>':
    jam?'<div class="answers"><button data-answer="0" aria-pressed="true">F minor</button><button data-answer="1" aria-pressed="false">F major</button></div>':'';
  $('main').innerHTML='<article><div class="intro"><div class="rubric">'+section+'<i></i>01</div><h1>'+headline+'</h1><p>'+deck+'</p><div class="actions">'+control(action)+'</div>'+options+'</div>'+
    (neck?'<figure class="neckplate"><div class="neck"></div><figcaption class="necklabel"></figcaption></figure>':plate())+'</article>'+
    (test?'<div class="reveal"></div>':score())+
    (page==='library'?'<section class="essay"><h2>Follow the high E string</h2><p>Play the second bar. The notes are C, F and A. Now bring the A down one fret. Leave C and F ringing.</p><p>That A♭ comes from C minor. On the way back to C major it falls another fret to G. Try singing just those three notes over the chords.</p></section>':'');
  if(neck)mark(2);else refresh(-1);
  $('.play').onclick=()=>{if(playing)stop();else play()};
  const n=onward[page];
  $('#next').href='#'+n;$('#next').textContent=linkLabel[n]+'  →';
  $('footer span').textContent='0'+(places.map(x=>x.toLowerCase()).indexOf(page)+1)+'  /  05';
  $('#status').textContent='';
  window.scrollTo(0,0);
}
$('main').addEventListener('click',e=>{
  const b=e.target.closest('.bar'),v=e.target.closest('[data-answer]');
  if(b){play(Number(b.dataset.i));return}
  if(!v)return;
  const choice=v.dataset.answer==='1';
  if(page==='jam'){
    variant=choice;
    all('[data-answer]').forEach(el=>el.setAttribute('aria-pressed',String(el===v)));
    $('.music').outerHTML=score();mark(selected);
  }else{
    const correct=choice===variant;
    if($('.verdict').textContent.startsWith('Yes.'))return;
    $('.verdict').innerHTML=(correct?'Yes. ':'Listen once more. ')+(variant?'The F chord repeats.':'A falls one fret to A♭.')+' <button id="again">New round ↻</button>';
    $('#again').onclick=render;
    if(correct){$('.reveal').innerHTML=score();mark(selected)}
  }
});
window.addEventListener('hashchange',render);
window.addEventListener('pagehide',()=>stop());
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')stop()});
render();
