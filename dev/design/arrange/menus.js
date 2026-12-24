function fileMenu(){
  const count=versions.length;
  modal('Song',`<div class="song-menu">
    <div class="song-name"><div><strong>${esc(song.title)}</strong>
      <small>${longKey()} · ${song.tempo} bpm · ${song.meter} · ${barsText(linear(song).length)}</small></div>
      ${iconBtn('rename','write','Rename song','outline')}</div>
    <div class="actions">${btn('save',ico('save')+'Save version','primary')}${btn('new',ico('plus')+'New song','outline')}</div>
    <h3>Library</h3>
    ${rowLink('versions','folder','My music',count?count+' saved version'+(count===1?'':'s'):'Versions saved in this browser')}
    <label class="upload">${ico('open',19)} Open song file<input type="file" accept=".json" data-input="upload"></label>
    <h3>Export</h3>
    ${rowLink('exportWav','sound','WAV','Stereo mix · Up to four minutes')}
    ${rowLink('exportMidi','note','MIDI','Instrument parts, drums and section markers')}
    ${rowLink('exportSong','download','Song file','Editable chart, sounds and mix')}
    <p class="help">This preview keeps drafts and versions in this browser. Export a song file to take your work with you.</p>
  </div>`,null,'','file');
}
const systemPaper=matchMedia('(prefers-color-scheme: dark)');
let paper=readLocal('.theme','day');
function applyPaper(){
  document.body.dataset.theme=paper==='auto'?(systemPaper.matches?'night':'day'):paper;
}
systemPaper.addEventListener('change',applyPaper);
function optionsMenu(){
  const option=(id,label,on)=>btn(id,`<span>${label}</span><i></i>`,'switch pref','',pressed(on));
  modal('Options',`<div class="options-menu">
    <h3>Appearance</h3>
    <div class="seg" role="group" aria-label="Appearance">
      ${Object.entries({auto:'Auto',day:'Paper',night:'Black paper'}).map(([k,n])=>toggle('paper:'+k,n,paper===k)).join('')}
    </div>
    <h3>Write</h3>
    ${option('pref:roles','Chord functions',ui.roles)}
    ${option('pref:advance','Auto-advance',ui.advance)}
    <p class="help">After a pad changes a chord, move to the next change in this section.</p>
    <h3>Tools</h3>
    ${rowLink('find','search','Find','Chords, bars and tools · /')}
    ${rowLink('about','info','About this preview','Shortcuts, design and sound credits')}
  </div>`,null,'','options');
}
function preference(key){
  ui[key]=!ui[key];putLocal('.'+key,ui[key]);render();
  if(sheet.open)sheet.querySelector('[data-do="pref:'+key+'"]').setAttribute('aria-pressed',ui[key]);
}
function searchItems(){
  const items=[];
  const add=(action,icon,name,detail='',alias='')=>items.push({action,icon,name,detail,alias});
  song.sections.forEach((sec,i)=>{
    add('section:'+i,'list',sec.name,sectionLetter(i)+' · '+barsText(sec.bars.length),'section');
  });
  add('progs','grid','Progressions',current().name,'chord changes presets');
  add('type','write','Type chords',current().name,'symbols sequence');
  add('beat:'+ui.si,'drum','Beat',current().name,'drums groove pattern rhythm');
  add('drum:'+ui.si+':'+ui.bi,'drum','Fill',current().name+' · Bar '+(ui.bi+1),'drums');
  add('tab:Band','band','Band','','instruments bass guitar piano sounds');
  add('mode:Studio','mix','Studio','','mix volume pan');
  add('key','note','Key',longKey(),'transpose');
  add('tempo','beat','Tempo',song.tempo+' bpm','speed');
  add('meter','beat','Meter',song.meter,'time signature');
  add('loop','loop','Loop','','repeat');
  add('file','folder','Song',song.title,'new open my music save version export wav midi rename '+song.title);
  add('options','options','Options','','theme paper appearance auto-advance shortcuts');
  song.sections.forEach((sec,i)=>sec.bars.forEach((bar,j)=>{
    const where=sec.name+' · Bar '+(j+1);
    bar.chords.forEach((c,k)=>add('chord:'+i+':'+j+':'+k,'note',c?label(song,c):'Rest',
      where+(bar.chords.length>1?' · '+(k+1):''),signed(song,c)+' '+sectionLetter(i)+(j+1)));
    if(bar.fill)add('drum:'+i+':'+j,'drum',bar.fill.name,where,'fill drums');
  }));
  return items;
}
let matches=[];
function findMenu(){
  const all=searchItems();
  const normalize=s=>s.toLowerCase().replaceAll('♯','#').replaceAll('♭','b').replaceAll('°','dim').trim();
  modal('Find',`<div class="finder">
    <label>${ico('search',20)}<input type="search" autofocus aria-label="Find chords, bars or tools" placeholder="Chord, bar or tool" autocomplete="off" spellcheck="false"></label>
    <div class="results"></div>
  </div>`,null,'','find');
  const box=sheet.querySelector('.finder input'),list=sheet.querySelector('.results');
  function draw(){
    const q=normalize(box.value),words=q.split(/\s+/);
    matches=!q?all.slice(0,song.sections.length+6):all.map(item=>{
      const name=normalize(item.name),chord=item.action.startsWith('chord:');
      const place=chord||item.alias==='fill drums'?item.detail:'';
      const line=name+' '+normalize(place+' '+item.alias);
      const rank=name===q?0:name.startsWith(q)?1:words.every(w=>line.includes(w))?(chord?2:3):-1;
      return {...item,rank};
    }).filter(item=>item.rank>=0).sort((a,b)=>a.rank-b.rank);
    list.innerHTML=matches.map(({icon,name,detail},i)=>btn('result:'+i,
      ico(icon,17)+'<span>'+esc(name)+'</span><small>'+esc(detail)+'</small>','finding')).join('')||
      '<p class="help" role="status">No matches in this song.</p>';
    list.scrollTop=0;
  }
  box.oninput=draw;
  sheet.querySelector('.finder').onkeydown=e=>{
    if(e.key==='Escape'){e.preventDefault();sheet.close();return}
    if(e.isComposing)return;
    if(e.key==='Enter'&&e.target===box){
      e.preventDefault();if(matches.length)dispatch('result:0');
    }
    if(!['ArrowDown','ArrowUp'].includes(e.key))return;
    const rows=[box,...list.children].filter(el=>el.matches('button,input'));
    const j=rows.indexOf(e.target)+(e.key==='ArrowDown'?1:-1);
    e.preventDefault();rows[(j+rows.length)%rows.length].focus();
  };
  draw();
}
function followResult(i){
  const {action}=matches[i];
  sheet.close();
  if(/^(chord|section|drum|beat|progs|type)(:|$)/.test(action)&&ui.mode!=='Write')switchTo('Write','Chords');
  dispatch(action);
  if(!sheet.open){
    reveal();
    const target=$('.selected.glyph');
    if(target&&ui.tab==='Chords')target.focus({preventScroll:true});
  }
}
