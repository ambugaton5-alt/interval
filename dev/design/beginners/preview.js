'use strict';
const $=q=>document.querySelector(q),all=q=>Array.from(document.querySelectorAll(q)),app=$('#app'),dialog=$('#dialog');
const pathIcons={
 play:'M7 4 20 12 7 20Z',stop:'M5 5h14v14H5Z',pause:'M7 5v14M17 5v14',right:'m9 5 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 sound:'M3 9h4l5-4v14l-5-4H3ZM16 9q3 3 0 6m3-9q6 6 0 12',clock:'M5 5a10 10 0 1 1-2 4M12 6v6l4 2',
 save:'M6 3h12v18l-6-4-6 4Z',close:'M5 5l14 14M5 19 19 5',plus:'M12 5v14M5 12h14',minus:'M5 12h14',
 tempo:'M3 20h18L15 4H9ZM12 16l7-12M8 16h8',check:'m4 13 5 5L20 6',loop:'M4 10V8a3 3 0 013-3h13l-3-3M20 5l-3 3M20 14v2a3 3 0 01-3 3H4l3 3M4 19l3-3',
 out:'M5 19 19 5H8m11 0v11',next:'M4 12h16m-7-7 7 7-7 7',tune:'M7 3v6a5 5 0 0 0 10 0V3M12 14v7',down:'m5 9 7 7 7-7',search:'M16 16l5 5M18 10a8 8 0 11-16 0 8 8 0 1116 0',music:'M8 17V5l12-3v12M8 8l12-3M8 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 14a3 3 0 1 1-6 0 3 3 0 1 1 6 0'
};
function icon(k,s=19){return '<svg width="'+s+'" height="'+s+'" aria-hidden="true" viewBox="0 0 24 24" fill="'+(k==='play'||k==='stop'?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="'+pathIcons[k]+'"/></svg>'}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const keyName={uke:'Ukulele',guitar:'Guitar',bass:'Bass',banjo:'Banjo'};
const findSong=id=>catalogue.find(s=>s.id===id);
const pad=n=>String(n).padStart(2,'0');
const timeText=seconds=>Math.floor(seconds/60)+':'+pad(Math.floor(seconds%60));
let toastDelay;
function tell(message){clearTimeout(toastDelay);$('#note').textContent=message;toastDelay=setTimeout(()=>$('#note').textContent='',3600)}
const memory={};let durable=true;
function read(k,d){try{return localStorage.getItem('iv.beginner.demo.'+k)??memory[k]??d}catch{durable=false;return memory[k]??d}}
function storeValue(k,v){memory[k]=v;try{localStorage.setItem('iv.beginner.demo.'+k,v)}catch{durable=false}}
const isRoutine=x=>/^r\/(uke|guitar)\/[0-4]\/[0-3]$/.test(x);
let last=read('bookmark','r/uke/0/2');if(!isRoutine(last))last='r/uke/0/2';
let current='',mode,i,n,p,study,seq,song,toolKey,focusOnly=false,capo=0,bpm=60,clickOn=false,guide=true,routeFrom='songs',search='',filter='any';
const instrumentOf=r=>r.split('/')[1],route=(i,n,p=2)=>'r/'+i+'/'+n+'/'+p;
const number=(x,lo,hi)=>Math.min(hi,Math.max(lo,x));
const slugs=['creep','riptide','heaven'];
function go(hash,replace=false){
 if(!hash)return;
 if(hash===current){$('.compact')?.setAttribute('aria-expanded','false');window.scrollTo(0,0);return}
 if(replace){history.replaceState(null,'','#'+hash);draw()}else location.hash=hash;
}
function anchor(label,dest,extra=''){return '<button class="link '+extra+'" data-go="'+dest+'">'+label+icon('right',16)+'</button>'}
function routineDest(key){const mark=read('bookmark.'+key,'');return isRoutine(mark)&&instrumentOf(mark)===key?mark:route(key,0)}
function choices(){
 const bookmark=read('bookmark.'+i,'');
 return '<aside><div class="sectionTag">Library &nbsp;/&nbsp; Beginners</div><h2>Your routine</h2>'+
 '<div class="switch">'+['uke','guitar'].map(key=>'<button data-go="'+routineDest(key)+'" aria-pressed="'+(i===key)+'">'+keyName[key]+'</button>').join('')+'</div>'+
 '<button class="compact" data-do="sessions" aria-expanded="false"><span>'+instruments[i].goal+' &nbsp;·&nbsp; Session '+(n+1)+' of 5</span>'+icon('down')+'</button>'+
 '<div class="playlist"><h3>'+instruments[i].goal+'</h3><div class="muted">5 sessions &nbsp;·&nbsp; 15 minutes each</div><div class="parts">'+sessions[i].map((r,k)=>{
 const saved=bookmark.startsWith('r/'+i+'/'+k+'/');
 return '<button data-go="'+(saved?bookmark:route(i,k))+'" '+(n===k?'aria-current="step"':'')+'><span>'+pad(k+1)+'</span>'+r.name+(saved?'<span class="saved" aria-label="Bookmarked">'+icon('save',17)+'</span>':'')+'</button>';
 }).join('')+'</div>'+anchor('Hear a song by skill','songs')+'</div></aside>';
}
function headerRoutine(){
 const marked=read('bookmark.'+i,'')===current;
 return '<div class="above"><span class="sectionTag">'+instruments[i].name+' &nbsp;/&nbsp; '+(n===4?'Review':'Session '+(n+1))+'</span>'+
 '<button class="bookmark '+(marked?'saved':'')+'" data-do="bookmark" aria-pressed="'+marked+'">'+icon('save',17)+(marked?'Saved':'Save place')+'</button></div>'+
 '<div class="steps" aria-label="Routine steps">'+phases.map((a,j)=>'<button data-go="'+route(i,n,j)+'" '+(p===j?'aria-current="step"':'')+'><span>'+(j===2&&n===4?'Revisit':a)+'</span><small>'+minutes[j]+' min</small></button>').join('')+'</div>';
}
function cue(){
 const map=songStudies[song.id];const from=routeFrom==='songs'?'Songs by skill':'Back to routine';
 return '<div class="above">'+anchor(icon('back',17)+from,routeFrom,'back')+'<span class="sectionTag">'+keyName[song.instrument]+'</span></div>'+
 '<div class="recordTitle"><div><h1>'+esc(song.title)+'</h1><div class="byline">'+esc(song.artist)+' &nbsp;·&nbsp; '+esc(song.skill)+'</div></div>'+videoButton(song)+'</div>'+
 '<p class="caption">'+esc(song.cue)+'</p>'+
 (map?'<div class="duo"><button data-go="s/'+song.id+'/listen" aria-pressed="'+(p===0)+'">Hear the change</button><button data-go="s/'+song.id+'/jam" aria-pressed="'+(p===1)+'">Practice loop</button></div>':'');
}
function videoButton(s){
 const label=(s.start?'Listen from '+timeText(s.start):'Play on YouTube');
 return '<button class="video" data-do="video">'+icon('play',16)+label+'</button>';
}
function chartGroup(){
 return '<div class="sheet '+(seq.length>=3?'long'+(seq.length>=4?' many':''):'')+'" data-layout="'+toolKey+'" style="--count:'+seq.length+'"><div class="order">'+seq.map(ch=>'<button data-chord="'+ch.index+'" aria-pressed="'+(ch.index===0)+'">'+ch.name+'</button>').join('')+'</div>'+seq.map(ch=>chart(toolKey,ch,study.focus)).join('')+'</div>';
}
function tuner(){
 const inst=instruments[toolKey];
 return '<div class="tuner"><div class="tunings">'+inst.open.map((name,j)=>'<button data-string="'+j+'" aria-label="Play '+name+' string '+(inst.open.length-j)+'"><small>'+ (inst.open.length-j) +'</small><span>'+name+'</span><em>'+(440*2**((inst.midi[j]-69)/12)).toFixed(1)+' Hz</em></button>').join('')+'</div>'+
 '<button class="primary" data-do="across">'+icon('play',17)+' Hear all strings</button><small>'+inst.tuning+' &nbsp;·&nbsp; A = 440 Hz</small></div>';
}
function controls(){
 let focus=study.focus;
 return '<div class="transport"><button data-do="loop" class="primary">'+icon('play',17)+' Play loop</button>'+
 '<div class="tempo"><button aria-label="Slower" data-do="less">'+icon('minus',17)+'</button><label><input id="tempo" inputmode="numeric" type="number" min="36" max="150" step="1" aria-label="Tempo in beats per minute" value="'+bpm+'"><span>bpm</span></label><button aria-label="Faster" data-do="more">'+icon('plus',17)+'</button></div>'+
 '<button data-do="click" class="toggle" aria-pressed="false">'+icon('tempo',18)+' Click</button></div>'+
 '<div class="options">'+(focus!=null?'<button data-do="one" aria-pressed="false">Isolate '+[...new Set(seq.map(ch=>pickName(toolKey,focus,ch.frets[focus],ch.name)))].join(' → ')+'</button>':'')+
 '<button data-do="guide" aria-pressed="true">Guide sound</button>'+
 (toolKey==='uke'&&((p===3&&n>=3)||mode==='s')?'<button data-do="capo" aria-pressed="false">Capo 1</button>':'')+'</div>';
}
function tool(){
 return '<div class="headText">'+(mode==='r'?'<h1>':'<h2>')+esc(study.name)+(mode==='r'?'</h1>':'</h2>')+'<p>'+esc(study.tip)+'</p></div>'+
 (seq.length?'<div class="instrument">'+chartGroup()+'<div class="legend"><span>Tap a chord or string to hear it</span><span>'+(toolKey==='triad'?'Thin strings only':'○ ◇ Open'+(i==='guitar'?' &nbsp; × Skip':''))+'</span></div>'+controls()+'</div>':tuner());
}
function footerRoutine(){
 const next=n===4?'Review a session':'Session '+(n+2);
 const title=p<3?((p===1&&n===4)?'Revisit':phases[p+1]):next;
 const songLink=i==='uke'?'riptide':'heaven';
 return '<div class="foot"><button data-do="timer">'+icon('clock',18)+'<span id="clock">'+timeText(minutes[p]*60)+'</span><span id="timerState">Start timer</span></button><button data-do="reset" class="reset" hidden>Reset</button>'+
 '<button class="advance" data-do="next">'+title+icon('next',18)+'</button></div>'+
 '<div class="further">'+anchor(icon('music')+' '+esc(findSong(songLink).title),'s/'+songLink+'/listen')+anchor('Major to minor in Creep','s/creep/listen')+'</div>';
}
function songFoot(){
 const link=songStudies[song.id];
 return '<div class="songFoot">'+(link?.session!=null?anchor('Open routine',route(link.instrument,link.session,3)):
 song.id==='creep'?anchor('Try guitar chord changes',routineDest('guitar')):anchor('Browse more songs','songs'))+
 '<span class="muted">'+(song.id==='riptide'?'Main loop only. Add F for the bridge.':link?'Simplified practice arrangement':'Listening pick')+'</span></div>';
}
function songList(){
 return '<section class="catalog"><div class="sectionTag">Library &nbsp;/&nbsp; Listening</div><h1>Songs by skill</h1><p>Start with a sound. Open a practice loop or listen for the idea on a record.</p>'+
 '<div class="filters"><label>'+icon('search',20)+'<input type="search" id="search" autocomplete="off" placeholder="Search songs, skills or chords" aria-label="Search songs, skills or chords" value="'+esc(search)+'"></label><select id="filter" aria-label="Instrument">'+Object.entries({any:'All instruments',...keyName}).map(([k,v])=>'<option value="'+k+'" '+(filter===k?'selected':'')+'>'+v+'</option>').join('')+'</select></div><div id="results"></div></section>';
}
function shapesFor(song){
 const study=songStudies[song.id];
 return study?[...new Set(seqFor(study.instrument,study.jam).map(ch=>ch.name))]:[];
}
function results(){
 const query=search.trim().toLowerCase().replaceAll('’',"'");
 const terms=query.split(/[ ,·→–-]+/).filter(Boolean);
 const chordQuery=terms.length&&terms.every(t=>/^[a-g]m?$/.test(t));
 const matches=catalogue.filter(s=>{
   if(filter!=='any'&&s.instrument!==filter)return false;
   if(chordQuery){
    const shapes=shapesFor(s).map(name=>name.toLowerCase());
    return terms.every(t=>shapes.includes(t));
   }
   return [s.title,s.artist,s.skill,keyName[s.instrument],s.cue].join(' ').toLowerCase().replaceAll('’',"'").includes(query);
 });
 const row=s=>{
   const shapes=shapesFor(s);
   const tags=shapes.length?'<span class="shapes">'+shapes.join(' · ')+'</span>':'';
   return '<button class="song" data-go="s/'+s.id+'/listen"><span><small>'+keyName[s.instrument]+'</small>'+esc(s.skill)+tags+'</span><span><b>'+esc(s.title)+'</b><small>'+esc(s.artist)+'</small></span>'+icon('right')+'</button>';
 };
 const play=slugs.map(findSong).filter(s=>matches.includes(s)),hear=matches.filter(s=>!slugs.includes(s.id));
 $('#results').innerHTML=(play.length?'<h2>Listen & play</h2>'+play.map(row).join(''):'')+(hear.length?'<h2>Listen for the skill</h2>'+hear.map(row).join(''):'')+(!matches.length?'<p>No matches. Try a different skill or instrument.</p>':'');
}
function draw(){
 clearTimer();stop();if(dialog.open)dialog.close();
 let hash=location.hash.slice(1)||last;
 if(!isRoutine(hash)&&hash!=='songs'&&!catalogue.some(s=>hash==='s/'+s.id+'/listen'||(slugs.includes(s.id)&&hash==='s/'+s.id+'/jam')))hash=last;
 if(!location.hash||location.hash.slice(1)!==hash)history.replaceState(null,'','#'+hash);
 const old=current;current=hash;
 mode=hash.split('/')[0];i=instrumentOf(last);n=0;p=0;focusOnly=false;capo=0;guide=true;clickOn=false;
 all('nav button').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.go==='routines')===(mode==='r'))));
 if(mode==='songs'){app.innerHTML=songList();results()}
 else{
  if(mode==='r'){
   last=current;[,i,n,p]=hash.split('/');n=+n;p=+p;study=getStudy(i,n,p);toolKey=i;
  }else{
   if(isRoutine(old)||old==='songs')routeFrom=old;
   song=findSong(hash.split('/')[1]);i=song.instrument;
   p=hash.endsWith('/jam')?1:0;const set=songStudies[song.id];toolKey=set?.instrument;
   study=set?.[p?'jam':'listen'];
  }
  seq=study?seqFor(toolKey,study):[];bpm=study?.tempo||60;
  app.innerHTML=mode==='r'?'<div class="layout">'+choices()+'<article>'+headerRoutine()+tool()+footerRoutine()+'</article></div>':
   '<article class="single">'+cue()+(study?tool():'<div class="listenOnly">'+icon('music',32)+'<p>Listen for this skill in the recording. Open the video when you’re ready.</p></div>')+songFoot()+'</article>';
 }
 window.scrollTo(0,0);
}
let timer=0,remaining=0,deadline=0,raf=0,interval=0,epoch=0,loop=false,events=[],nextBeat,beat=0,frames=[],selected=null;
function clearTimer(){clearInterval(timer);timer=0;remaining=0}
function resetTimer(){clearTimer();$('#clock').textContent=timeText(minutes[p]*60);$('#timerState').textContent='Start timer';$('.reset').hidden=true}
function timerButton(){
 const time=performance.now();
 if(timer){remaining=Math.max(0,deadline-time);clearInterval(timer);timer=0;$('#timerState').textContent='Resume';return}
 deadline=time+(remaining||minutes[p]*60000);$('.reset').hidden=false;
 $('#timerState').textContent='Pause';
 timer=setInterval(()=>{
   const sec=Math.max(0,Math.ceil((deadline-performance.now())/1000));$('#clock').textContent=timeText(sec);
   if(!sec){clearTimer();$('#timerState').textContent='Restart';tell('Time’s up. Keep playing or move on.')}
 },150);
}
function toggle(k,v){const b=$('[data-do="'+k+'"]');if(b)b.setAttribute('aria-pressed',String(v))}
function transportUI(){
 const btn=$('[data-do="loop"]');
 if(btn)btn.innerHTML=loop?icon('stop',16)+' Stop':icon('play',16)+' Play loop';
 const a=$('[data-do="across"]');if(a)a.innerHTML=loop?icon('stop',16)+' Stop':icon('play',16)+' Hear all strings';
}
function stop(){
 epoch++;loop=false;clearInterval(interval);cancelAnimationFrame(raf);Pick.stop();events=[];selected=null;
 for(const g of strokes.keys())endStroke(g);
 all('.active,.pulse').forEach(el=>el.classList.remove('active','pulse'));transportUI();
}
async function start(fn){
 stop();const e=epoch;
 try{
  if(!await Pick.unlock())throw Error('No sound');
  if(epoch!==e)return;
  fn(Pick.now()+.045);
  if(epoch===e){transportUI();frame()}
 }catch{stop();tell('Audio is unavailable. Open the downloaded file in a browser and tap Play.')}
}
function enqueue(time,action){events.push({time,action})}
function frame(){
 const t=Pick.now()-.018;
 events=events.filter(e=>{if(e.time>t)return true;e.action();return false});
 updateInk(t);
 if(loop||strokes.size||events.length)raf=requestAnimationFrame(frame);
}
function illuminate(j,b){
 if(selected!==j){if(j>=0){all('.chart').forEach((c,i)=>c.classList.toggle('shown',i===j));all('.order button').forEach((c,i)=>c.setAttribute('aria-pressed',String(i===j)))}all('.active').forEach(el=>el.classList.remove('active'));selected=j;$('.chart[data-chart="'+j+'"]')?.classList.add('active')}
 all('.pulse').forEach(el=>el.classList.remove('pulse'));
 if(b>=0)all('.chart[data-chart="'+j+'"] .beats i')[b]?.classList.add('pulse');
}
function strum(ch,t,d,one=null,velocity=.74){
 const indices=ch.frets.map((f,s)=>s).filter(s=>ch.frets[s]>=0&&(one==null||s===one));
 indices.forEach((s,k)=>{
  const when=t+.014*k,vel=velocity*(1-.027*k);
  const ok=Pick.play(toolKey==='triad'?'guitar':toolKey,toolKey==='triad'?s+3:s,ch.frets[s]+capo,when,d,vel);
  if(!ok)throw Error('Sample missing');
  enqueue(when,()=>lightString($('.chart[data-chart="'+ch.index+'"] .wire[data-s="'+s+'"]'),when,vel,d,s));
 });
}
function playChord(j,s=null){
 const ch=seq[j];if(ch.frets[s]===-1){tell('Leave this string out.');return}
 start(t=>{illuminate(j,-1);strum(ch,t,2,s??(focusOnly?study.focus:null));enqueue(t+2.12,()=>illuminate(-1,-1))});
}
function tick(){
 const t=Pick.now();
 if(nextBeat<t-.08)nextBeat=t+.03;
 while(nextBeat<t+.115){
   const [j,b]=frames[beat],at=nextBeat,d=60/bpm;
   if(clickOn)Pick.click(at,b===0);
   if(guide&&(!focusOnly||b===0))strum(seq[j],at,Math.min(2,d*(focusOnly?3.8:1.03)),focusOnly?study.focus:null,b===0?.77:.53);
   enqueue(at,()=>illuminate(j,b));
   nextBeat+=d;beat=(beat+1)%frames.length;
 }
}
function playLoop(){
 if(loop)return stop();
 start(t=>{
   frames=seq.flatMap(ch=>Array.from({length:ch.beats},(_,b)=>[ch.index,b]));beat=0;loop=true;nextBeat=t;tick();interval=setInterval(tick,28);
 });
}
function tune(s){
 start(t=>{
  const allStrings=s===null,order=allStrings?instruments[i].open.map((_,idx)=>idx):[s];loop=allStrings;
  if(allStrings&&p===1)order.push(...order.slice(0,-1).reverse());
  order.forEach((idx,j)=>{
    const at=t+j*.95,btn=$('[data-string="'+idx+'"]');
    Pick.play(i,idx,0,at,allStrings?1.15:2.4,.74);
    enqueue(at,()=>btn.classList.add('active'));enqueue(at+(allStrings?.91:2.35),()=>btn.classList.remove('active'));
  });
  enqueue(t+(order.length-1)*.95+(allStrings?1.2:2.4),()=>{loop=false;transportUI()});
 });
}
function compareNotes(){
 const f=study.focus;
 start(t=>{
   const gap=60/bpm*1.2;
   seq.forEach((ch,index)=>{
    const when=t+index*gap;
    enqueue(when,()=>illuminate(index,0));
    strum(ch,when,Math.min(2,gap*.98),focusOnly?f:null,.77);
   });
   enqueue(t+gap*seq.length,()=>illuminate(-1,-1));
 });
}
function setTempo(v){bpm=number(Math.round(v||bpm),36,150);$('#tempo').value=bpm}
function showDialog(title,content){
 stop();dialog.innerHTML='<div class="above"><h2>'+esc(title)+'</h2><button class="dismiss" data-do="close" aria-label="Close">'+icon('close',20)+'</button></div>'+content;dialog.showModal();
}
function playVideo(){
 const s=song;const direct='https://www.youtube.com/watch?v='+s.video+'&t='+s.start+'s';
 const external='<a class="link" href="'+direct+'" target="_blank" rel="noopener">Watch on YouTube '+icon('out',16)+'</a>';
 if(location.protocol!=='http:'&&location.protocol!=='https:'){
   stop();
   const a=document.createElement('a');a.href=direct;a.target='_blank';a.rel='noopener';document.body.append(a);a.click();a.remove();return;
 }
 showDialog(s.title,'<p>'+esc(s.cue)+'</p><iframe title="'+esc(s.title)+' on YouTube" src="https://www.youtube-nocookie.com/embed/'+s.video+'?start='+s.start+'&amp;autoplay=1&amp;playsinline=1&amp;rel=0" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><p>'+external+'</p>');
}
dialog.addEventListener('close',()=>{dialog.innerHTML=''});
dialog.addEventListener('click',ev=>{if(ev.target===dialog){const b=dialog.getBoundingClientRect();if(ev.clientX<b.left||ev.clientX>b.right||ev.clientY<b.top||ev.clientY>b.bottom)dialog.close()}});
function selectSong(){
 if(n===4){stop();$('.compact').setAttribute('aria-expanded','true');$('.parts button')?.focus();window.scrollTo(0,0)}
 else go(route(i,n+1,0));
}
function savePlace(){
 const key='bookmark.'+i,remove=read(key,'')===current;
 storeValue(key,remove?'':current);
 if(!remove)storeValue('bookmark',current);
 else if(read('bookmark','')===current)storeValue('bookmark',read('bookmark.'+(i==='uke'?'guitar':'uke'),''));
 const b=$('.bookmark');b.classList.toggle('saved',!remove);b.setAttribute('aria-pressed',String(!remove));b.innerHTML=icon('save',17)+(remove?'Save place':'Saved');
 $('aside').outerHTML=choices();tell(remove?'Bookmark removed':durable?'Place saved in this browser':'Place saved for this visit only');
}
const actions={
 'close':()=>dialog.close(),
 info:()=>showDialog('About this preview','<p>Choose a routine, then open any session. Start with Tune for a full 15 minutes, or go straight to Play. Only you can save a place. There are no scores.</p><p>Tap a chord name to strum it, or tap a single string on the diagram. A blue diamond is the chord root. A hollow circle or diamond means an open string. A cross means skip the string. The letters below are the names of the open strings. The small dots count beats.</p><p>Tap Isolate to hear one string change. Tap it again for the same notes inside the chords. Guide sound plays the chords. Turn it off to play with the click alone. The timer is optional and stops when you leave the step.</p><p>On this device bookmarks use local browser storage when available. Songs open YouTube only when you choose to listen.</p><p class="muted">Audio uses Interval’s acoustic and nylon-string samples from Meta Open Sound (CC0). The ukulele uses the nylon bank at high-G pitches. Practice arrangements are simplified. No artist recordings are included.</p>'),
 sessions:()=>{const b=$('.compact');b.setAttribute('aria-expanded',String(b.getAttribute('aria-expanded')!=='true'))},
 bookmark:savePlace,loop:playLoop,across:()=>loop?stop():tune(null),less:()=>setTempo(bpm-4),more:()=>setTempo(bpm+4),
 click:()=>{if(clickOn&&!guide){guide=true;toggle('guide',true)}clickOn=!clickOn;toggle('click',clickOn)},
 guide:()=>{guide=!guide;if(!guide){clickOn=true;toggle('click',true);if(focusOnly){focusOnly=false;toggle('one',false)}}toggle('guide',guide)},
 one:()=>{focusOnly=!focusOnly;guide=true;toggle('guide',true);toggle('one',focusOnly);if(!loop)compareNotes()},
 capo:()=>{capo=1-capo;toggle('capo',capo===1);tell(capo?'Capo 1 · shapes sound one semitone higher':'Open strings · no capo')},
 timer:timerButton,reset:resetTimer,video:playVideo,
 next:()=>p<3?go(route(i,n,p+1)):selectSong()
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button,.wire');
 if(!b)return;
 const d=b.dataset;
 if(d.go){go(d.go==='routines'?last:d.go);return}
 if(d.chord!=null){playChord(+d.chord);return}
 if(d.s!=null){playChord(+b.closest('.chart').dataset.chart,+d.s);return}
 if(d.string!=null){tune(+d.string);return}
 if(d.do)actions[d.do]?.();
});
document.addEventListener('input',e=>{
 if(e.target.id==='search'){search=e.target.value;results()}
 if(e.target.id==='filter'){filter=e.target.value;results()}
});
document.addEventListener('change',e=>{if(e.target.id==='tempo')setTempo(+e.target.value)});
document.addEventListener('keydown',e=>{
 if((e.key==='Enter'||e.key===' ')&&e.target.matches('.wire')){e.preventDefault();playChord(+e.target.closest('.chart').dataset.chart,+e.target.dataset.s);return}
 if(e.key==='Escape'&&!dialog.open)stop();
 if(e.key==='Enter'&&e.target.id==='tempo')e.target.blur();
});
addEventListener('hashchange',draw);
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();if(dialog.open)dialog.close()}});
addEventListener('pagehide',stop);
draw();
