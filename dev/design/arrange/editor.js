const toolNames=['Chords','Section','Band','Drums'];
const compactScreen=matchMedia('(max-width:900px)');
function writeTools(){
  if(ui.tab==='Chords'&&!compactScreen.matches)return `<div class="write-tools">
    ${btn('advance','<i></i>Auto-advance','switch','Auto-advance',pressed(ui.advance))}
    ${btn('progs',ico('grid',16)+'Progressions','outline')}
    ${btn('type',ico('write',16)+'Type chords','outline')}
  </div>`;
  if(ui.tab==='Drums')return `<div class="write-tools drumtools">
      <div class="seg">${toggle('fillTab:0','Beat',!ui.fill)}${toggle('fillTab:1','Fill',ui.fill)}</div>
      ${drumPreset()}
      ${compactScreen.matches?'':btn('loopHere',ico('loop')+(ui.fill?'Loop bar':'Loop section'),'outline')}
    </div>`;
  return '';
}
function editor(){
  if(ui.mode==='Play')return perform();
  if(ui.mode==='Studio')return studio();
  return `<div class="write-head"><nav class="tabs" aria-label="Write">${toolNames.map(t=>toggle('tab:'+t,t,ui.tab===t)).join('')}</nav>${writeTools()}</div>
    <div class="inspector ${ui.tab.toLowerCase()}${ui.tab==='Band'&&ui.part>=0?' part-editor':''}">${({Chords:chordsEditor,Section:sectionEditor,Band:bandEditor,Drums:drumsEditor})[ui.tab]()}</div>`;
}
const rowLink=(act,icon,title,detail='')=>btn(act,ico(icon,19)+`<span>${esc(title)}${detail?'<small>'+esc(detail)+'</small>':''}</span>`+ico('right',15),'link');
const rowHeading=(label,extra='')=>`<div class="caption"><strong>${label}</strong>${extra}</div>`;
function chordPads(){
  const extra=song.minor
    ?[[0,'m7'],[2,'m7b5'],[3,'maj7'],[5,'m7'],[7,'m7'],[8,'maj7'],[10,'7'],[0]]
    :[[0,'maj7'],[2,'m7'],[4,'m7'],[5,'maj7'],[7,'7'],[9,'m7'],[10],[2,'7']];
  return padSet(song.minor).concat(extra.map(a=>chord(...a)));
}
function chordsEditor(){
  const c=active(),count=selected().chords.length;
  const title=place()+(count>1?' · '+(ui.ci+1)+' of '+count:'');
  const qualitiesMap=Object.fromEntries(Object.keys(qualities).map(k=>[k,qualityNames[k]||pretty(k)]));
  const basses={root:'Root',...Object.fromEntries(Array.from({length:12},(_,i)=>[i,pretty(pitch(song,i))]))};
  const notes=c?toneNames(song,c).map(pretty).join('   '):'Rest';
  const pads=chordPads().map((p,j)=>btn('pad:'+j,`<small>${degree(p)}</small><span>${chordText(label(song,p))}</span>`,
    'pad',signed(song,p),pressed(!!c&&c.q===p.q&&c.r===p.r&&c.b===null)));
  return `<div class="focus-row">
      <div class="address"><small>${title}</small>
        ${btn('hear','<span>'+chordText(label(song,c))+'</span>'+(c?ico('sound',18):''),'current'+(label(song,c).length>5?' lengthy':''),'Hear '+signed(song,c),c?'':'disabled')}
        <span class="tones">${notes}</span></div>
      ${compactScreen.matches?'<div class="phone-chart">'+fretChart(c)+'</div>':''}
      ${compare?`<div class="result">${label(song,compare.from)} → ${label(song,compare.to)}</div>`:''}
    </div>
    <div class="pads">${(compactScreen.matches&&!ui.extended?pads.slice(0,8):pads).join('')}</div>
    <div class="fields thirds">
      ${select('root','Root',Object.fromEntries(Array.from({length:12},(_,i)=>[i,pretty(pitch(song,i))])),c?.r??0)}
      ${select('quality','Quality',qualitiesMap,c?.q??'')}
      ${select('bass','Bass',basses,c?.b??'root')}
    </div>
    <div class="actions mini">
      ${btn('split',ico('split',16)+'Split bar','','Split bar',count>=4?'disabled':'')}
      ${count>1?btn('unchange','Remove','','Remove this change'):btn('rest','Rest','','Rest for this bar',!c?'disabled':'')}
      ${btn('compare',ico('sound',16)+'Hear change','',compare?'Hear '+label(song,compare.from)+' to '+label(song,compare.to):'Hear change',compare?'':'disabled')}
    </div>
    ${compactScreen.matches?`<div class="phone-links"><div class="between">${btn('extended',ui.extended?'Fewer chords':'More chords','flat')}
    ${btn('advance','<i></i>Auto-advance','switch','Auto-advance',pressed(ui.advance))}
    </div>${rowLink('progs','grid','Progressions','Presets and saved changes')}
    ${rowLink('type','write','Type chords','Enter a symbol or a sequence')}
    </div>`:''}`;
}
function sectionEditor(){
  const sec=current(),at=ui.si;
  return `<div class="editor-head"><div><small>Section ${sectionLetter(at)} · ${barsText(sec.bars.length)}</small>
     <h2>${esc(sec.name)}</h2></div>${iconBtn('renameSection','write','Rename section')}</div>
    <div class="actions">
      ${btn('copy:'+at,ico('copy',16)+'Duplicate','primary')}
      ${btn('move:-1',ico('up',15)+'Earlier','','',at===0?'disabled':'')}
      ${btn('move:1',ico('down',15)+'Later','','',at===song.sections.length-1?'disabled':'')}
    </div>
    ${rowHeading('Bars',iconBtn('newBar','plus','Add bar','flat'))}
    <div class="list-bars">${sec.bars.map((bar,j)=>btn('chord:'+at+':'+j+':0',`<small>${j+1}</small><b>${bar.chords.map(c=>label(song,c)).join(' · ')}</b>${bar.fill?ico('drum',15):''}`,'bar-option','',pressed(j===ui.bi))).join('')}</div>
    <div class="actions mini">
      ${btn('duplicateBar',ico('copy',16)+'Copy bar '+(ui.bi+1))}
      ${btn('removeBar',ico('minus',15)+'Remove bar '+(ui.bi+1),'','',sec.bars.length===1?'disabled':'')}
    </div>
    ${rowLink('progs','grid','Progressions')}
    ${rowLink('saveProgression','save','Save progression')}
    ${rowLink('add','plus','Add section')}
    ${btn('delete',ico('trash',16)+'Remove section','danger wide','',song.sections.length===1?'disabled':'')}`;
}
function selectVoice(i){
  const v=song.band[i],list={...voices[i]};
  if(i<3){
    if(v.patch)list.custom=v.patch.name;
    for(const p of shelf.filter(p=>p.kind==='sound'))list['sound'+p.id]=p.name+' · Saved';
    list.design=v.patch?'Edit sound…':'Create sound…';
  }
  return select('voice:'+i,tracks[i],list,v.voice,'voice');
}
function bandEditor(){
  const sec=current();
  if(ui.part>=0)return partEditor(ui.part);
  return `<div class="editor-head"><div><small>Whole song</small><h2>Instruments</h2></div>${btn('ensemble','Presets'+ico('down',14),'outline')}</div>
    <div class="players">${song.band.map((v,i)=>`<div class="player">
      ${ico(playerIcons[i],23)} ${selectVoice(i)}
      ${i<3?iconBtn('design:'+i,'mix','Design sound for '+tracks[i],'flat'):iconBtn('beat:'+ui.si+':'+ui.bi,'grid','Edit beat','flat')}
      ${iconBtn('mute:'+i,v.on?'sound':'mute',(v.on?'Mute ':'Unmute ')+tracks[i],v.on?'flat':'muted')}
    </div>`).join('')}</div>
    ${rowHeading(esc(sec.name)+' · Parts')}
    <div class="parts">${tracks.map((t,i)=>`<div class="part-row">
      ${btn('part:'+i,`<strong>${t}</strong><span>${esc((i===3?sec.beat:sec.parts[i]).name)}</span>`+ico('right',15),'part-link')}
      ${btn('localMute:'+i,'Mute','tiny','Mute '+t+' in '+esc(sec.name),pressed(sec.muted[i]))}</div>`).join('')}</div>
    ${rowLink('mode:Studio','mix','Band mix')}`;
}
function partEditor(i){
  const p=current().parts[i],n=lengthOf(song);
  const labels=articulations[i].slice(1);
  return `<div class="backline">${btn('backPart',ico('left',14)+'Band','flat')}<small>${esc(current().name)}</small></div>
    <div class="editor-head"><h2>${tracks[i]}</h2>${selectVoice(i)}</div>
    ${rowHeading('Part')}
    <div class="wrap">${Object.keys(parts[i]).map(n=>toggle('pickPart:'+n,n,p.name===n)).join('')}</div>
    ${rowHeading(esc(p.name),btn('clearPart','Clear','flat'))}
    <p class="help">Tap a note to place it. Tap it again for a rest.</p>
    <div class="part-grid" style="--unit:${unit(song)}">${p.steps.map((v,j)=>btn('partStep:'+j,`<small>${j%unit(song)===0?Math.floor(j/unit(song))+1:'·'}</small>${v?labels[v-1]:'–'}`,
      'part-step','Step '+(j+1)+', '+(v?labels[v-1]:'rest'),`data-step="${j}" ${pressed(v>0)}`)).join('')}</div>
    ${rowHeading('Note')}
    <div class="wrap">${labels.map((label,k)=>toggle('paint:'+k,label,ui.paint===k)).join('')}</div>
    ${rowLink('savePart','save','Save part') }
    ${savedFor('part'+i).map(({name,id})=>rowLink('recall:'+id,'note',name)).join('')}`;
}
const savedFor=type=>shelf.filter(p=>p.kind===type&&(type==='progression'||p.meter===song.meter));
const nextBtn=dir=>iconBtn('change:'+dir,dir>0?'right':'left',dir>0?'Next chord':'Previous chord');
function drumPreset(){
  const fill=ui.fill,r=fill?selected().fill:current().beat;
  const list=savedFor(fill?'fill':'beat');
  const values={
    ...(fill?{none:'No fill'}:{}),...Object.fromEntries(Object.keys(fill?fills:beats).map(n=>[n,n])),
    ...Object.fromEntries(list.map(p=>['saved'+p.id,p.name+' · Saved']))
  };
  let value=r?.name??'none';
  if(!(value in values)){
    const stored=list.find(p=>p.value.name===value);
    if(stored)value='saved'+stored.id;
    else values[value]=value;
  }
  return select('drumPreset',fill?'Fill preset':'Beat preset',values,value);
}
function drumsEditor(){
  const fill=ui.fill,sec=current(),bar=selected(),phone=compactScreen.matches;
  const pattern=fill?bar.fill:sec.beat;
  const group=unit(song),total=lengthOf(song),from=fill?total-tail(song):0;
  const pageSize=phone?(group===6?6:8):total;
  const pages=phone?Math.ceil((total-from)/pageSize):1;
  const start=phone?from+clamp(ui.beatPage,0,pages-1)*pageSize:0;
  const steps=Array.from({length:Math.min(pageSize,total-start)},(_,k)=>start+k);
  // Each new beat gets a gutter of its own so downbeats keep a full hit area.
  const columns=steps.map((j,k)=>(k&&j%group===0?'var(--beat-gap) ':'')+'minmax(0,1fr)').join(' ');
  const col=j=>'style="--col:'+(2+j-start+Math.floor((j-start)/group))+'"';
  const order=phone?
    (fill?['S','T','F','K','H','O','C']:['K','S','H','O','C','T','F']).slice(0,ui.more?7:4):
    ['K','S','H','O','T','F','C'];
  const type=j=>(j%group===0?' downbeat':'')+(j<from?' backing':'')+(from&&j===from?' entry':'');
  const count=j=>group===6?[1,'ta','la','ta','li','ta',2,'ta','la','ta','li','ta'][j]:j%4===0?1+Math.floor(j/4):['','e','&','a'][j%4];
  const cells=lane=>steps.map(j=>{
    const locked=j<from;
    const v=locked?sec.beat.rows[lane][j]:pattern?.rows[lane][j-from]||0;
    const label=lanes[lane]+', step '+(j+1)+['',' hit',', accent'][v];
    const attrs=`data-step="${j}" data-lane="${lane}" ${pressed(v>0)} tabindex="${j===Math.max(start,from)&&lane===order[0]?0:-1}"`;
    return `<div role="gridcell" ${col(j)} class="slot${type(j)}">${locked?
      `<span class="step v${v}" data-step="${j}" aria-label="Beat · ${label}">${v===2?accentMark:''}</span>`:
      btn(`hit:${lane}:${j-from}`,v===2?accentMark:'','step v'+v,label,attrs)}</div>`;
  }).join('');
  const paging=pages>1?`<div class="grid-header">${Array.from({length:pages},(_,j)=>{
    const a=1+j*pageSize/group,b=Math.min(total/group,a+pageSize/group-1);
    return toggle('beatPage:'+j,a===b?'Beat '+a:'Beats '+a+'–'+b,ui.beatPage===j);
  }).join('')}</div>`:'';
  const fillActions=fill?btn('lastFill','Copy to last bar','flat','',!pattern||ui.bi===sec.bars.length-1?'disabled':'')+btn('noFill','Remove fill','flat','',!pattern?'disabled':''):'';
  const notice=!fill&&bar.fill?btn('fillTab:1','Fill · Bar '+(ui.bi+1)+' '+ico('right',13),'flat'):'';
  return `<div class="kit-tools">
      <div class="scope">${fill?place()+' · Last '+(group===6?'beat':'two beats'):esc(sec.name)+' · Every bar'}</div>
      ${fill?`<div class="arrows">${nextBtn(-1)}${nextBtn(1)}</div>`:''}
      ${!fill?range('Swing','swing',song.swing,70,50):''}
      ${phone?'':notice+fillActions}
      ${btn('accent',accentMark+'Accent','accent','Accent',pressed(ui.accent))}
      ${btn('clearDrums','Clear','flat')}
      ${btn('saveBeat',ico('save',16)+'Save '+(fill?'fill':'beat'),'flat','',pattern?'':'disabled')}
    </div>
    ${paging}
    <div class="drum-grid" role="grid" aria-label="${fill?'Fill':'Beat'} · ${esc(sec.name)}" style="--columns:${columns}">
      <div class="kit-row counts" role="row"><span role="columnheader">${phone?'':'Count'}</span>${steps.map(j=>`<span role="columnheader" ${col(j)} data-step="${j}" class="count-step${type(j)}">${count(j)}</span>`).join('')}</div>
      ${order.map(id=>`<div class="kit-row" role="row"><span role="rowheader">${btn('audition:'+id,ico(id,18)+lanes[id],'drum-name','Hear '+lanes[id])}</span>${cells(id)}</div>`).join('')}
    </div>
    <div class="kit-bottom">
    ${phone?btn('more',ui.more?'Fewer drums':'More drums','flat'):''}
    ${phone?notice+fillActions:''}
    ${phone?btn('loopHere',ico('loop',16)+(fill?'Loop bar':'Loop section'),'outline'):''}
    </div>`;
}
function studio(){
  return `<div class="inspector studio"><div class="editor-head"><div><small>Whole song</small><h2>Band mix</h2></div>${btn('tab:Band',ico('band')+'Band','outline')}</div>
    ${song.band.map((v,i)=>`<div class="strip">
      <div class="mix-head">${ico(playerIcons[i],20)}<strong>${esc(patchName(v,i))}</strong>
      ${toggle('solo:'+i,'Solo',audio.soloIndex===i)}
      ${toggle('mute:'+i,'Mute',!v.on)}</div>
      ${range('Level','level:'+i,v.level)}
      ${range('Tone','tone:'+i,v.tone)}
    </div>`).join('')}
    ${range('Room','room',song.room)}
    ${rowLink('exportMidi','download','Export MIDI','Four parts and section markers')}
  </div>`;
}
function perform(){
  return `<div class="inspector performance">
    <small id="playingPlace"></small><div id="playingChord"></div><div id="playingShape"></div>
    <div class="following"></div>
    ${rowHeading('Players')}
    <div class="performers">${tracks.map((t,i)=>btn('mute:'+i,ico(song.band[i].on?'sound':'mute')+t,'','',pressed(song.band[i].on))).join('')}</div>
    ${rowLink('mode:Write','write','Edit arrangement')}
  </div>`;
}
function nowPlaying(si,bi,ci){
  const el=$('#playingChord');
  if(!el||el.dataset.id===`${si}/${bi}/${ci}`)return;
  el.dataset.id=`${si}/${bi}/${ci}`;
  const sec=song.sections[si],bar=sec.bars[bi],c=bar.chords[ci];
  $('#playingPlace').textContent=sec.name+' · Bar '+(bi+1);
  const name=label(song,c);el.innerHTML=chordText(name);
  el.classList.toggle('complex',name.length>4);
  const next=nextPlace(si,bi,ci,1,ui.loop);
  const upcoming=next&&song.sections[next.si].bars[next.bi].chords[next.ci];
  const following=next?'Next   '+label(song,upcoming):'End';
  if(compactScreen.matches){
    $('#playingShape').innerHTML=fretChart(c);
    $('.following').textContent=following;
  }else{
    $('#playingShape').innerHTML='<strong>'+chordText(following)+'</strong>'+(next?fretChart(upcoming):'');
    $('.following').textContent=c?toneNames(song,c).map(pretty).join('   '):'Rest';
  }
}
