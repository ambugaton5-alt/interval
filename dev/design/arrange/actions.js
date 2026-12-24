let lastPanel='',lastMode='',rangeStart=null,rendering=false;
function render(){
  const focus=document.activeElement;
  const action=focus?.dataset.do,input=focus?.dataset.input;
  const panel=$('#panel'),pageEl=$('#page');
  const before=panel.querySelector('.inspector')?.scrollTop||0;
  const scroll=pageEl.scrollTop,windowY=window.scrollY;
  const mapScroll=$('#map')?.scrollLeft||0;
  const panelKey=[ui.mode,ui.tab,ui.part].join();
  document.body.dataset.mode=ui.mode;
  document.body.dataset.roles=ui.roles?'on':'off';
  if(!audio.running)sheet.querySelector('[data-do=stopMenu]')?.remove();
  document.body.dataset.tab=ui.tab;
  $('#top').innerHTML=header();pageEl.innerHTML=page();
  panel.innerHTML=editor();$('#dock').innerHTML=dock();connectCount();
  $('#map').scrollLeft=mapScroll;
  keepInMap($('.seek.here'));lastBeat='';
  if(ui.mode==='Play')nowPlaying(ui.si,ui.bi,ui.ci);
  pageEl.scrollTop=scroll;
  panel.querySelector('.inspector').scrollTop=lastPanel===panelKey?before:0;
  if(!sheet.open&&(action||input)){
    const target=$$('body :is(header,main,footer) [data-do],main [data-input]').find(b=>action?b.dataset.do===action:b.dataset.input===input);
    target?.focus({preventScroll:true});
  }
  if(lastMode===ui.mode)window.scrollTo(0,windowY);
  else window.scrollTo(0,0);
  lastPanel=panelKey;lastMode=ui.mode;
  showSection();
}
function showSection(){
  const tab=$('.sec-tab.on');
  if(!tab)return;
  const rail=tab.parentNode;
  if(rail.scrollHeight>rail.clientHeight)rail.scrollTop=Math.max(0,tab.offsetTop-rail.clientHeight/2+tab.clientHeight/2);
  if(rail.scrollWidth>rail.clientWidth)rail.scrollLeft=Math.max(0,tab.offsetLeft-50);
}
function reveal(){
  const bar=$('.bar.chosen');
  bar?.scrollIntoView({block:'nearest',inline:'nearest'});
}
function snapshot(){
  return copy({song,si:ui.si,bi:ui.bi,ci:ui.ci});
}
function remember(before){
  if(JSON.stringify(before.song)===JSON.stringify(song))return false;
  undo.push(before);if(undo.length>100)undo.shift();
  redo=[];
  putLocal('.draft',song);audio.refresh();return true;
}
function commit(action,stopFirst=false){
  const before=snapshot();
  if(stopFirst)audio.halt();
  action();remember(before);render();
}
function historyMove(from,to){
  if(!from.length)return;
  audio.halt();compare=null;to.push(snapshot());
  const previous=from.pop();
  song=previous.song;Object.assign(ui,{si:previous.si,bi:previous.bi,ci:previous.ci,beatPage:0});
  audio.refresh();putLocal('.draft',song);render();reveal();
}
function nextPlace(si,bi,ci,dir,loop){
  const sec=song.sections[si],bar=sec.bars[bi];
  ci+=dir;
  if(ci>=0&&ci<bar.chords.length)return {si,bi,ci};
  if(loop!=='bar')bi+=dir;
  if(bi<0||bi>=sec.bars.length){
    if(loop!=='section')si+=dir;
    if(si<0||si>=song.sections.length){
      if(loop!=='song')return null;
      si=(si+song.sections.length)%song.sections.length;
    }
    bi=dir===1?0:song.sections[si].bars.length-1;
  }
  return {si,bi,ci:dir===1?0:song.sections[si].bars[bi].chords.length-1};
}
function editChord(c,advance=false){
  const old=active();
  commit(()=>{
    if(JSON.stringify(c)!==JSON.stringify(old)){
      compare=old&&c?{from:old,to:c,bi:ui.bi,name:current().name}:null;
      selected().chords[ui.ci]=c;
    }
    const next=nextPlace(ui.si,ui.bi,ui.ci,1);
    if(advance&&ui.advance&&next?.si===ui.si)Object.assign(ui,next);
  });
  if(c)audio.chordPreview([c]);
  if(ui.advance)reveal();
}
function switchTo(mode,tab=ui.tab){
  ui.mode=mode;ui.tab=tab;ui.part=-1;ui.more=false;ui.beatPage=0;
  if(mode!=='Studio')audio.solo(-1);
  render();
}
function install(s){
  validate(s);
  commit(()=>{
    song=copy(s);compare=null;audio.solo(-1);
    Object.assign(ui,{si:0,bi:0,ci:0,loop:'off',mode:'Write',tab:'Chords',part:-1,fill:false,beatPage:0});
  },true);sheet.close();reveal();
}
function stop(){
  audio.halt();render();
}
function play(si,bi){
  audio.start(si,bi);render();
}
function playSelection(){
  if(ui.loop==='section')play(ui.si,0);
  else if(ui.loop==='bar')play(ui.si,ui.bi);
  else play(0,0);
}
function addSection(si){
  if(song.sections.length>=26){notify('This preview holds 26 sections.');return}
  nameDialog('Add section',song.sections.length===1?'Chorus':'Section '+sectionLetter(song.sections.length),name=>{
    commit(()=>{
      song.sections.splice(si,0,section(song,name,[[null],[null],[null],[null]]));
      Object.assign(ui,{si,bi:0,ci:0,tab:'Chords',part:-1});compare=null;
    },true);reveal();
  },'Add section');
}
function newBar(duplicate){
  const sec=current();
  if(sec.bars.length>=64){notify('This section holds up to 64 bars.');return}
  commit(()=>{
    const value=duplicate?copy(selected()):{chords:[null],fill:null};
    ui.bi=duplicate?ui.bi+1:sec.bars.length;sec.bars.splice(ui.bi,0,value);ui.ci=0;compare=null;
  },true);reveal();
}
function usePattern(value){
  if(ui.fill)selected().fill=value;
  else current().beat=value;
}
function dispatch(id,accent=ui.accent){
  if(id.startsWith('grip:'))id=id.replace('grip:','chord:');
  if(id.startsWith('rhythm:'))id=id.replace('rhythm:','drum:');
  const [op,a,b,d]=id.split(':'),i=+a,j=+b;
  const sec=current(),bar=selected(),c=active();
  switch(op){
    case 'close':sheet.close();break;
    case 'paper':
      paper=a;applyPaper();putLocal('.theme',a);
      sheet.querySelectorAll('.seg button').forEach(b=>{
        b.classList.toggle('chosen',b.dataset.do===id);
        b.setAttribute('aria-pressed',b.dataset.do===id);
      });break;
    case 'options':optionsMenu();break;
    case 'pref':preference(a);break;
    case 'find':findMenu();break;
    case 'result':followResult(i);break;
    case 'stopMenu':stop();sheet.querySelector('[data-do=close]').focus();break;
    case 'file':fileMenu();break;
    case 'about':about();break;
    case 'rename':nameDialog('Song title',song.title,n=>commit(()=>song.title=n));break;
    case 'save':saveVersion();break;
    case 'versions':openVersions();break;
    case 'open':install(versions[i].song);break;
    case 'new':modal('New song',rowLink('blank','plus','Blank chart','Four bars of rests with a beat')+rowLink('demo','note','Copper Street','Restore the example as a new draft')+'<p class="help">Save version keeps a copy of your current draft. Undo can also bring it back.</p>');break;
    case 'blank':case 'demo':install(initial(op==='blank'));break;
    case 'exportWav':{
      if(rendering){notify('WAV export in progress.');break}
      const title=song.title;
      rendering=true;sheet.close();notify('Rendering the full song…');
      wavFile().then(data=>{
        download(data,'.wav','audio/wav',title);notify('WAV ready');
      }).catch(err=>notify(err.message)).finally(()=>rendering=false);
      break;
    }
    case 'exportMidi':download(midiFile(song),'.mid','audio/midi');sheet.close();break;
    case 'exportSong':download(JSON.stringify({format:'interval-arrange-1',song},null,2),'.interval.json','application/json');sheet.close();break;
    case 'key':keySheet();break;
    case 'tempo':timeSheet();break;
    case 'bpm':commit(()=>song.tempo=clamp(song.tempo+i,40,220));break;
    case 'meter':meterSheet();break;
    case 'undo':historyMove(undo,redo);break;
    case 'redo':historyMove(redo,undo);break;
    case 'mode':switchTo(a);reveal();break;
    case 'tab':switchTo('Write',a);break;
    case 'play':audio.running?stop():playSelection();break;
    case 'rewind':Object.assign(ui,{si:0,bi:0,ci:0});audio.running?play(0,0):render();reveal();break;
    case 'loop':loopSheet();break;
    case 'loopHere':ui.loop=ui.fill?'bar':'section';playSelection();break;
    case 'loopMode':ui.loop=a;sheet.close();audio.running?playSelection():render();break;
    case 'seek':
      Object.assign(ui,{si:i,bi:j,ci:0});play(i,j);reveal();break;
    case 'page':{
      const si=+$('.phrase').dataset.sec;
      const first=Number($('.bar').dataset.bar.split('-')[1]);
      const bi=clamp(first+4*i,0,song.sections[si].bars.length-1);
      Object.assign(ui,{si,bi,ci:0});
      if(ui.mode==='Play'&&audio.running)play(si,bi);else render();
      break;
    }
    case 'change':{
      const dest=nextPlace(ui.si,ui.bi,ui.ci,i, 'song');
      if(dest)Object.assign(ui,dest);
      render();reveal();break;
    }
    case 'chord':case 'drum':case 'beat':case 'section':case 'jump':{
      Object.assign(ui,{si:i,bi:Number.isInteger(j)?j:i===ui.si?ui.bi:0,ci:+d||0});
      if(ui.mode!=='Write'){
        if(audio.running)play(ui.si,ui.bi);
        else {render();audio.chordPreview([active()])}
      }else if(op==='jump')render();
      else {
        if(op==='drum'||op==='beat')ui.fill=op==='drum';
        switchTo('Write',op==='chord'?'Chords':op==='section'?'Section':'Drums');
        if(op==='chord')audio.chordPreview([active()]);
      }
      break;
    }
    case 'pad':editChord(chordPads()[i],true);break;
    case 'compare':if(compare){if(audio.running)stop();audio.chordPreview([compare.from,compare.to])}break;
    case 'hear':if(audio.running)stop();audio.chordPreview([c]);break;
    case 'advance':preference('advance');break;
    case 'extended':ui.extended=!ui.extended;render();break;
    case 'split':
      if(bar.chords.length<4)commit(()=>{bar.chords.splice(++ui.ci,0,copy(c));compare=null},true);break;
    case 'unchange':
      if(bar.chords.length>1)commit(()=>{bar.chords.splice(ui.ci,1);ui.ci=Math.min(ui.ci,bar.chords.length-1);compare=null},true);break;
    case 'rest':editChord(null);break;
    case 'progs':progressionsSheet();break;
    case 'review':review(proposed[i].name,proposed[i].chords);break;
    case 'type':typeSheet();break;
    case 'saveProgression':rhythmSave('progression',sec.bars.map(b=>b.chords));break;
    case 'add':addSection(song.sections.length);break;
    case 'renameSection':nameDialog('Section name',sec.name,name=>commit(()=>sec.name=name));break;
    case 'newBar':case 'duplicateBar':newBar(op==='duplicateBar');break;
    case 'removeBar':
      if(sec.bars.length>1)commit(()=>{sec.bars.splice(ui.bi,1);ui.bi=Math.min(ui.bi,sec.bars.length-1);ui.ci=0;compare=null},true);break;
    case 'copy':{
      if(song.sections.length>=26){notify('This preview holds up to 26 sections.');break}
      const dup=copy(song.sections[i]);dup.name=(dup.name.slice(0,37)+' copy');
      commit(()=>{
        song.sections.splice(i+1,0,dup);
        Object.assign(ui,{si:i+1,bi:0,ci:0,tab:'Section'});compare=null;
      },true);reveal();break;
    }
    case 'move':commit(()=>{song.sections.splice(ui.si,1);ui.si+=i;song.sections.splice(ui.si,0,sec)},true);reveal();break;
    case 'delete':
      modal('Remove section?',`<p>${esc(sec.name)} · ${barsText(sec.bars.length)}. Undo can restore these bars.</p>`,()=>{
        if(song.sections.length>1)commit(()=>{
          song.sections.splice(ui.si,1);ui.si=Math.min(ui.si,song.sections.length-1);ui.bi=ui.ci=0;compare=null;
        },true);
        sheet.close();
      },'Remove');break;
    case 'design':designer(i);break;
    case 'ensemble':
      modal('Band presets',`<p class="help">Change the four sounds for the song and the parts and beat in ${esc(sec.name)}. Fills stay in place.</p>`+Object.entries(ensembles).map(([n,v])=>rowLink('useEnsemble:'+n,'band',n,v.map(([key,part],i)=>i===3?part:voices[i][key]).join(' · '))).join(''));break;
    case 'useEnsemble':
      commit(()=>ensembles[a].forEach(([voice,p],i)=>{
        song.band[i].voice=voice;
        if(i===3)sec.beat=rhythm(song,p);else sec.parts[i]=part(song,i,p);
      }),true);sheet.close();break;
    case 'mute':commit(()=>song.band[i].on=!song.band[i].on);break;
    case 'solo':audio.solo(audio.soloIndex===i?-1:i);render();break;
    case 'localMute':commit(()=>sec.muted[i]=!sec.muted[i]);break;
    case 'part':
      if(i===3){ui.fill=false;switchTo('Write','Drums')}
      else{ui.part=i;ui.paint=0;render()}break;
    case 'backPart':ui.part=-1;render();break;
    case 'paint':ui.paint=i;render();break;
    case 'pickPart':commit(()=>sec.parts[ui.part]=part(song,ui.part,a));break;
    case 'partStep':
      commit(()=>{const p=sec.parts[ui.part];p.name='Custom';p.steps[i]=p.steps[i]===ui.paint+1?0:ui.paint+1});break;
    case 'clearPart':commit(()=>sec.parts[ui.part]=part(song,ui.part,'Custom'));break;
    case 'savePart':rhythmSave('part'+ui.part,sec.parts[ui.part]);break;
    case 'recall':commit(()=>sec.parts[ui.part]=copy(shelf.find(p=>p.id===i).value));break;
    case 'fillTab':ui.fill=!!i;ui.more=false;ui.beatPage=0;render();break;
    case 'beatPage':ui.beatPage=i;render();break;
    case 'more':ui.more=!ui.more;render();break;
    case 'accent':ui.accent=!ui.accent;render();break;
    case 'audition':audio.tapDrum(a);break;
    case 'hit':{
      let v;
      commit(()=>{
        const r=ui.fill?(bar.fill??=rhythm(song,'Custom',true)):sec.beat;
        r.name='Custom';
        const old=r.rows[a][j];v=newHit(old,accent);r.rows[a][j]=v;
      });if(v)audio.tapDrum(a);break;
    }
    case 'saveBeat':rhythmSave(ui.fill?'fill':'beat',ui.fill?bar.fill:sec.beat);break;
    case 'lastFill':commit(()=>sec.bars.at(-1).fill=copy(bar.fill));break;
    case 'clearDrums':commit(()=>usePattern(rhythm(song,'Custom',ui.fill)));break;
    case 'noFill':commit(()=>bar.fill=null);break;
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-do]');
  if(b&&!b.disabled)dispatch(b.dataset.do,ui.accent||e.shiftKey);
});
document.addEventListener('input',e=>{
  const el=e.target;
  if(el.type!=='range'||el.closest('.synth'))return;
  rangeStart??=snapshot();
  const [key,i]=el.dataset.input.split(':');
  (i===undefined?song:song.band[i])[key]=Number(el.value);
  el.nextElementSibling.textContent=el.value;audio.refresh();
});
document.addEventListener('change',async e=>{
  const el=e.target,key=el.dataset.input;
  if(!key||el.closest('.synth'))return;
  const [op,num]=key.split(':'),v=el.value;
  if(el.type==='range'){
    if(rangeStart){remember(rangeStart);rangeStart=null;$('#top').innerHTML=header()}
    return;
  }
  if(op==='upload'){
    const file=el.files?.[0];if(!file)return;
    try{
      if(file.size>4e6)throw Error();
      const data=JSON.parse(await file.text());
      if(data.format!=='interval-arrange-1')throw Error();
      install(validate(data.song));
    }catch{el.value='';sheet.querySelector('.error').textContent='Couldn’t open this song. Your draft is unchanged.'}
  }
  if(op==='voice'){
    if(v==='design'){el.value=song.band[num].voice;designer(+num)}
    else if(v.startsWith('sound'))commit(()=>Object.assign(song.band[num],{voice:'custom',patch:copy(shelf.find(p=>'sound'+p.id===v).value)}));
    else commit(()=>song.band[num].voice=v);
  }
  if(op==='drumPreset'&&v!=='Custom'){
    commit(()=>usePattern(v.startsWith('saved')?copy(shelf.find(p=>'saved'+p.id===v).value):v==='none'?null:rhythm(song,v,ui.fill)));
  }
  if(['root','quality','bass'].includes(op)){
    const c=copy(active()||chord());
    if(op==='quality')c.q=v;
    if(op==='root')c.r=+v;
    if(op==='bass')c.b=v==='root'?null:+v;
    editChord(c);
  }
});
document.addEventListener('keydown',e=>{
  if(sheet.open||e.target.closest('input,select,textarea')||e.altKey||e.defaultPrevented)return;
  if(stroke&&e.key==='Escape'){e.preventDefault();finishStroke(true);return}
  const mod=e.metaKey||e.ctrlKey;
  if(!mod&&navigateGrid(e)){e.preventDefault();return}
  if((mod&&e.key.toLowerCase()==='k')||(!mod&&e.key==='/')){
    e.preventDefault();dispatch('find');return;
  }
  if(mod&&['z','y'].includes(e.key.toLowerCase())){
    e.preventDefault();dispatch(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo');return;
  }
  if(!mod&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault();dispatch(e.key==='ArrowLeft'?'change:-1':'change:1');
    $('.selected.glyph')?.focus({preventScroll:true});
  }
  if(!mod&&e.code==='Space'&&!e.repeat&&!e.target.closest('button')){e.preventDefault();dispatch('play')}
  if(e.key==='Escape'){stop()}
});
window.addEventListener('pagehide',()=>audio.halt());
try{
  const saved=readLocal('.draft',null);
  if(saved){song=validate(saved);ui.bi=0}
  versions=readLocal('.versions',[]).filter(v=>{try{return !!validate(v.song)}catch{return false}});
  shelf=readLocal('.shelf',[]);
}catch{notify('Stored version unavailable. Opening the example.')}
ui.roles=readLocal('.roles',true);ui.advance=readLocal('.advance',false);applyPaper();
function openPanel(){
  const route=location.hash.slice(1);
  if(sheet.open)sheet.close();
  if(['Song','Options','Find'].includes(route)){
    if(!lastMode)render();
    dispatch(route==='Song'?'file':route.toLowerCase());return;
  }
  if(route==='Beat'||route==='Fill'){
    ui.fill=route==='Fill';
    if(ui.fill){
      const bar=current().bars.findIndex(b=>b.fill);
      if(bar!==-1){ui.bi=bar;ui.ci=0}
    }
    switchTo('Write','Drums');
  }else if(toolNames.includes(route)){
    ui.fill=false;
    switchTo('Write',route);
  }else if(['Play','Studio'].includes(route))switchTo(route);
  else render();
}
compactScreen.addEventListener('change',render);
window.addEventListener('hashchange',openPanel);
openPanel();
