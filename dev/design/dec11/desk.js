const $=s=>document.querySelector(s), icons=IntervalIcons.all;
const places={fretboard:'Fretboard',library:'Library',stand:'Stand',practice:'Practice',jam:'Jam'};
const params=new URLSearchParams(location.search);
let place=params.get('place')||'jam', back='jam', night=params.has('night'), seated=params.has('seat'), mono=false;
let bar=1, writing=false, original=false, kept=false, failed=false, minor=false, bpm=84, hidden=false;
let score='', message='', assisted=false, tried=false, listened=false, skill=0, feedback='', remembered=false;
const btn=(action,label,cls='',selected)=>`<button data-action="${action}" class="${cls}" ${selected==null?'':'aria-pressed="'+selected+'"'}>${label}</button>`;
const roles=['home','root','tone','change','available','same','octave','next'];
function mark(role,note,r=16,state='rest'){
  const shape=({home:'square',root:'diamond',change:'hex'})[role]||'circle';
  const path=IntervalMarks.path(shape,r);
  const ring=d=>`<path d="${IntervalMarks.ringPath(shape,r,d)}" class="ring"/>`;
  return `<svg class="mark ${role} ${state}" width="54" height="54" viewBox="-27 -27 54 54" aria-hidden="true">
    ${['next','same','octave'].includes(role)?ring(4):''}${role==='same'?ring(7):''}${role==='octave'?'<path d="M-4 -19h8M-4 19h8" stroke="currentColor" stroke-width="4"/>':''}
    <g class="face"><path d="${path}" fill="var(--dye)" stroke="url(#fo-d-edge)" stroke-width=".7"/>
    <path d="${path}" fill="url(#shine)" stroke="var(--rim)" stroke-width="1.3"/></g>
    <text x="0" y="6.4" text-anchor="middle">${note}</text></svg>`;
}
function chart(){return original?['C','G','Am','F']:['C',minor?'Fm':'F','G','C']}
function title(){return original?'Evening light':'Evening light · II'}
const header=(label,name)=>`<header><div><small>${label}</small><h1>${name}</h1></div><div class="settings">
  ${place==='markers'?btn('back',icons.back+'Return'):btn('board',icons.shape+'Markers','quiet')}
  ${place==='markers'?btn('mono','Monochrome','',mono):btn('scale',seated?'Seated':'Compact','quiet',seated)}
  ${btn('theme',night?'Day':'Night','quiet')}</div></header>`;
function neck(){
  const chord=chart()[bar], group=shapes[chord].map(x=>x%12);
  const names='C D♭ D E♭ E F G♭ G A♭ A B♭ B'.split(' ');
  const count=innerWidth<600?5:innerWidth<950?7:innerWidth>2000?16:seated?10:12;
  const next=shapes[chart()[(bar+1)%4]].map(x=>x%12);
  const cells=[64,59,55,50,45,40].map((pitch,s)=>{
    let row=`<b>${names[pitch%12]}</b>`;
    for(let f=0;f<count;f++){
      const midi=pitch+f, p=midi%12, isChange=chord.startsWith('F')&&[8,9].includes(p);
      const role=isChange?'change':group.includes(p)?p===0?'home':p===group[0]?'root':'tone':next.includes(p)?'next':'';
      const label=(hidden?'Play':names[p])+', string '+(s+1)+', fret '+f;
      row+=`<div class="fret f${f}"><button aria-label="${label}" class="spot ${isChange&&!group.includes(p)?'other':''}" data-action="note-${midi}-${s}" data-pitch="${midi}">${role&&!hidden?mark(role,names[p],seated?18:16):''}</button></div>`;
    }
    return `<div class="string" style="--gauge:${1+.35*s}px">${row}</div>`;
  }).join('');
  return `<div class="instrument" style="--count:${count}"><div class="numbers"><span></span>${Array.from({length:count},(_,i)=>'<span>'+i+'</span>').join('')}</div>${cells}</div>`;
}
function inspector(){
  const task=hidden?`<h2>Play it back</h2><p>Play F, then Fm. Tap the note you moved to on string 3.</p>
    ${btn('cue','Show the notes')}`:`<h2>One note moves</h2>
    <div class="voice">${mark('change','A')}<i>→</i>${mark('change','A♭')}</div>
    <p>Keep F and C ringing. On string 3, slide from fret 2 to fret 1.</p>
    ${btn('compare',icons.sound+'Hear F → Fm','wide')}${btn('isolate',icons.ear+'A → A♭','wide')}${btn('cue','Try without a hint','quiet wide')}`;
  const editor=`<h2>${original?'Evening light':'Circle sketch'}</h2><p>${original?'C · G · Am · F remains in your songbook.':kept?'Both loops are here for this session.':'This is a preview. Your original stays as it was.'}</p>
    ${!original?btn('toggle',minor?'Use F in bar 2':'Use Fm in bar 2','wide'):''}
    ${btn('switch',original?'Revisit Circle sketch':'Restore original','wide')}
    ${!original?btn('keep',failed?'Retry save':kept?'Save changes':'Keep as new','primary wide'):''}
    ${!original&&!failed?btn('fail','Simulate failed save','quiet wide'):''}
    <p class="caption">Design preview · memory only</p>`;
  return `<aside><small>${writing?'Your songs':'Compare the thirds'}</small>${writing?editor:task}
    <output>${message}</output></aside>`;
}
function workspace(){
  const jam=place==='jam';
  return `${header(jam?'Jam · '+(original?'Original':kept?'New version':'Circle preview'):'Fretboard · Neck',jam?title():'C major')}
    <div class="workspace"><section class="stage">
      <div class="line"><div class="pair">${btn('listen','Play','',!writing)}${btn('write','Write','',writing)}</div>
        <strong>${jam?'C major':title()} · 4/4</strong><span class="tuning">Guitar · Standard</span></div>
      <div class="chart">${chart().map((ch,i)=>btn('bar-'+i,`<small>0${i+1}</small><b>${ch}</b><em>${({C:'I',F:'IV',Fm:'iv',G:'V',Am:'vi'})[ch]}</em>`,'measure',bar===i)).join('')}</div>
      <div class="neck">${neck()}</div>
      <div class="key">${hidden?'Notes hidden · tap any fret':[['home','Home'],['root','Root'],['tone','Tone'],['change','Change'],['next','Next']].map(([r,t])=>'<span>'+mark(r,'',7)+t+'</span>').join('')}</div>
      <footer>${btn('play',icons.play+'Play','primary')}${btn('stop',icons.stop+'Stop','quiet')}
        <span class="tuning">Acoustic guitar</span><div class="tempo">${btn('slower','−','quiet')}<b>${bpm} bpm</b>${btn('faster','+','quiet')}</div></footer>
    </section>${inspector()}</div>`;
}
function board(){
  const states=['rest','press','armed','carry','attack','release'];
  return `${header('Reference · 1×','Marks on the neck')}
    <div class="proof ${mono?'mono':''}">${['day','dark'].map(theme=>`
      <section class="iv matrix" data-theme="${theme}">
      <h2>${theme==='day'?'Day · ebony':'Night · bone'}</h2>
      <div class="samples"><b></b>${'Home Root Tone Change Available Unison Octave Next'.split(' ').map(w=>'<b>'+w+'</b>').join('')}
      ${states.map(st=>'<b>'+st+'</b>'+roles.map((r,i)=>mark(r,['C','F','B','A♭','F♯','E','E','G'][i],16,st)).join('')).join('')}</div>
      </section>`).join('')}</div>
    <p>32 px tone · 18 px lettering. Two rings mean the same pitch, one with tabs an octave, one dashed the next chord.</p>
    <p>At arm’s length, name 9 of 10 roles in each theme with the key covered. Check the ♭ and ♯ at every contact. Letters stay upright.</p>`;
}
function lesson(){
  return `${header('Library · B03 · Guitar','Play your first two chords')}
    <article><div class="audition">${btn('Em',icons.play+'Em')}${btn('Am',icons.play+'Am')}</div>
    <div class="line">${btn('both',icons.sound+'Hear both')}${btn('stop','Stop','quiet')}</div>
    <h2>Which string keeps its fretted note?</h2>
    <p>Brush Em, then Am. Listen for the finger you can leave in place.</p>
    <div class="line">${[5,4,3].map(n=>btn('answer-'+n,'String '+n)).join('')}</div>
    <div class="line">${btn('hint','Hint','quiet')}${btn('reveal','Reveal','quiet')}${btn('manual','I tried it','quiet')}</div>
    <output>${feedback}</output>
    <p class="caption">${listened?'Heard it · ':''}${tried?'Tried it · ':''}${score||'No verified answer yet'}</p>
    ${remembered?'<p>Played it unaided · self-report</p>':!assisted?btn('report','I played it unaided','quiet'):''}
    <details><summary>Write a two-bar ending</summary><p>Start with Am. Keep the middle finger down. Come home to Em on beat three or wait until the next bar. Which ending would you keep?</p>
    ${btn('reverse','Hear Am → Em')}</details>
    <details><summary>Tomorrow · before listening</summary><p>Play Am and return to Em. Which fretted note can ring through both? Name the string and the note before you check.</p></details></article>`;
}
function start(){
  if(place==='stand')return header('Stand · Continue','Evening light')+`<article><h2>One note moves</h2><p>Your Circle sketch waits at bar 2. Play F and Fm back to back.</p>${btn('resume','Resume in Jam','primary')}<hr><small>Pins</small><p>Nothing pinned yet. Pin a song in Jam to keep it here.</p></article>`;
  return header('Practice · Guitar','Choose a skill')+`<article><div class="line">${['Chord changes','Ear training'].map((s,i)=>btn('skill-'+i,s,'',i===skill)).join('')}</div><h2>${skill?'Hear the moving third':'Keep one finger down'}</h2><p>${skill?'F → Fm · Listen, then play it back.':'Em → Am · Find the shared note.'}</p>${btn('start','Start practice','primary')}</article>`;
}
function draw(){
  document.body.dataset.theme=night?'dark':'day';
  document.body.dataset.place=place;
  document.body.classList.toggle('seated',seated);
  $('nav').innerHTML='<img src="../../../icon.svg" alt="Interval">'+Object.entries(places).map(([k,v])=>btn(k,icons[k]+v,'',place===k)).join('');
  $('main').innerHTML=`<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="shine" x1=".18" x2=".82" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".19"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-opacity=".18"/></linearGradient></defs></svg>`+
    (place==='markers'?board():place==='library'?lesson():['jam','fretboard'].includes(place)?workspace():start());
}
function highlight(i,notes){
  document.querySelectorAll('.spot').forEach(n=>n.classList.toggle('sounding',notes.includes(+n.dataset.pitch)));
}
document.addEventListener('click',e=>{
  const target=e.target.closest('button');
  if(!target)return;
  const act=target.dataset.action, [cmd,id,row]=act.split('-'), i=Number(id);
  if(cmd==='play'&&target.textContent==='Stop'){guitar.stop();return}
  guitar.stop();
  if(cmd in places){place=cmd;writing=false}
  if(cmd==='theme')night=!night;
  if(cmd==='scale')seated=!seated;
  if(cmd==='board'){back=place;place='markers'}
  if(cmd==='back')place=back;
  if(cmd==='mono')mono=!mono;
  if(cmd==='skill')skill=i;
  if(cmd==='start'||cmd==='resume'){place=cmd==='start'&&!skill?'library':'jam';writing=hidden=original=false;bar=1}
  if(cmd==='listen'||cmd==='write'){writing=cmd==='write';message=''}
  if(cmd==='bar'){bar=i;hidden=false}
  if(cmd==='switch'){original=!original;message=original?'Original restored.':'Circle sketch open.'}
  if(cmd==='toggle')minor=!minor;
  if(cmd==='fail'){failed=true;message='Couldn’t save. Your draft is still here. Retry before you close this page.'}
  if(cmd==='keep'){failed=false;kept=true;message='Evening light · II saved for this session. Original unchanged.'}
  if(cmd==='cue'){hidden=!hidden;bar=1;original=false;message=''}
  if(cmd==='faster'||cmd==='slower')bpm=Math.min(140,Math.max(50,bpm+(cmd==='faster'?2:-2)));
  if(cmd==='note'&&hidden)message=(i===56&&row==='2')?'A♭ on string 3. You found the lower third.':'Try the change on string 3 again.';
  if(cmd==='hint'||cmd==='reveal'){
    assisted=true;
    feedback=cmd==='hint'?'Try the two strings just above the thickest one.':'String 4, fret 2. Keep the middle finger on E. The thin open E rings through both, too.';
  }
  if(cmd==='answer'){
    tried=true;
    feedback=i===4?'String 4 keeps E at fret 2.':i===5?'String 5 changes from B to open A. Try the next thinner string.':'String 3 moves from G to A. Try the next thicker string.';
    if(!score)score=assisted?'Supported answer':i===4?'Unaided tap · 1 correct':'First tap · 0 correct';
    assisted=true;
  }
  if(cmd==='manual'||cmd==='report'){tried=true;remembered ||= cmd==='report';feedback='Your own check. No microphone needed.'}
  draw();
  const replacement=document.querySelector('[data-action="'+act+'"]');
  if(replacement)replacement.focus({preventScroll:true});
  if(cmd==='bar')guitar.play([chart()[i]],1.5,highlight);
  if(cmd==='note')guitar.play([i],1,highlight);
  if(cmd==='compare'||cmd==='isolate')guitar.play(cmd==='compare'?['F','Fm']:[57,56],1.4,highlight);
  if(cmd==='play')guitar.play(chart(),240/bpm,(n,notes)=>{
    bar=n;
    document.querySelectorAll('.measure').forEach((m,j)=>m.setAttribute('aria-pressed',n===j));
    $('.neck').innerHTML=neck();
    highlight(n,notes);
  },true);
  if(['Em','Am','both','reverse'].includes(cmd))guitar.play(cmd==='both'?['Em','Am']:cmd==='reverse'?['Am','Em']:[cmd],1.45,undefined,false,()=>{listened=true;draw()});
});
window.addEventListener('resize',()=>{guitar.stop();draw()});
window.addEventListener('keydown',e=>{if(e.key==='Escape')guitar.stop()});
draw();
