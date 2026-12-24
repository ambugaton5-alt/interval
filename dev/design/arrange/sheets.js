const sheet=$('#sheet');
let proposed,formSubmit;
function modal(title,html,submit=null,label='Apply',view=''){
  formSubmit=submit;
  const parent=!view&&sheet.open?sheet.dataset.view:'';
  const back=parent==='file'||parent==='options'?iconBtn(parent,'left',parent==='file'?'Back to Song':'Back to Options'):'';
  sheet.dataset.view=view;
  sheet.innerHTML=`<form method="dialog"><div class="sheet-head">${back}<h2 id="heading">${esc(title)}</h2>
    ${audio.running?iconBtn('stopMenu','stop','Stop playback'):''}${iconBtn('close','close','Close')}</div><div class="body">${html}</div>
    <p class="error" role="alert"></p>
    ${submit?`<div class="sheet-actions">${btn('close','Cancel','outline')}<button class="primary" type="submit">${label}</button></div>`:''}</form>`;
  if(!sheet.open)sheet.showModal();
  sheet.scrollTop=0;
  const focus=sheet.querySelector('[autofocus]')||sheet.querySelector('[data-do=close]');
  focus.focus({preventScroll:true});focus.select?.();
}
sheet.addEventListener('submit',e=>{
  e.preventDefault();
  if(formSubmit){
    try{formSubmit(new FormData(e.target))}
    catch(err){sheet.querySelector('.error').textContent=err.message}
  }
});
sheet.addEventListener('click',e=>{
  if(e.target===sheet){
    const r=sheet.getBoundingClientRect();
    if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)sheet.close();
  }
});
function nameDialog(title,value,apply,label='Save'){
  modal(title,`<label class="input">Name<input name="name" maxlength="44" value="${esc(value)}" required autofocus autocomplete="off"></label>`,form=>{
    const name=form.get('name').trim();
    if(!name)throw Error('Enter a name.');
    if(apply(name)!==false)sheet.close();
  },label);
}
function about(){
  modal('Jam · Write',`<div class="prose">
    <p>This local design preview keeps its own drafts and versions. Use Export song for a portable copy. Your Jam library stays separate.</p>
    <p>Choose a bar or tap its chart to hear the guitar grip. Section changes the form. Tap the rhythm under a chart to place a fill. Beat repeats through the section. Fill changes just the end of one bar.</p>
    <p>On desktop each group of marks below a chart shows one beat. Dots are rests, short strokes are hits and tall strokes are accents. Ink moves with the count beside Play. On a phone, look for the pulse below the chord name.</p>
    <p>In Drums, tap a step or drag with the mouse. Shift-click to accent. Arrow keys move between steps. Space toggles a hit and Shift+Space changes its accent. Undo reverses one stroke at a time.</p>
    <p>Press / or Ctrl or ⌘ with K to find a chord, bar or tool. Space starts and stops playback with the page focused. Arrow keys move between chords. Use Ctrl or ⌘ with Z for Undo and Shift Z for Redo.</p>
    <p>Play starts at the top. On a wide screen, select a bar on the timeline to start there. Loop a bar, a section or the full song. Changing the form, key or meter stops playback.</p>
    <details><summary>Design research</summary>${research()}</details>
    <details><summary>Sound credits</summary><p>CC0 recordings trimmed, mixed to mono and sampled at 24 kHz for this preview.</p>
    ${Object.values(BANK).map(v=>`<p>${esc(v.credit)} <a href="${esc(v.source)}" target="_blank" rel="noreferrer">Source</a></p>`).join('')}</details>
    </div>`);
}
function research(){
  return [
    ['A single song key moves the chart and the band together.','iReal Pro','https://www.irealpro.com/learn/transposition/'],
    ['Keep an entry point for a whole run of chord symbols.','Dorico','https://www.steinberg.help/r/dorico/doricofirststeps/6.2/en/dorico_first_steps/topics/first_steps_chord_symbols_adding_t.html'],
    ['Start a chorus by duplicating a verse, then edit either copy.','GarageBand sections','https://support.apple.com/en-ca/guide/garageband-iphone/chs3c3ef5dc/ios'],
    ['Put sounds down the side and time across the grid. Use a separate accent control.','GarageBand Beat Sequencer','https://support.apple.com/en-lamr/guide/garageband-ipad/chs2fd3ab74e/ipados'],
    ['Give fills their own controls. Here you can place the exact notes in a particular bar.','Logic Pro','https://support.apple.com/guide/logicpro-ipad/edit-a-session-player-performance-lpip6efdfca1/ipados'],
    ['Keep a full bar on screen where possible, with a row per drum.','Logic Pro Step Sequencer','https://support.apple.com/en-gb/102117'],
    ['Show step intensity directly in the pattern.','FL Studio Channel Rack','https://www.image-line.com/fl-studio-learning-content/fl-studio-online-manual/html/channelrack.htm'],
    ['Keep Accent and Loop beside the pattern.','Ableton Push','https://www.ableton.com/en/live-manual/12/using-push-2/'],
    ['Group the drum rhythm by beat so both are readable.','MuseScore','https://handbook.musescore.org/alternative-notation/slash-notation'],
    ['Count 6/8 in two dotted beats with six subdivisions per beat.','University of Northern Iowa','https://music.uni.edu/sites/default/files/inline-uploads/rhythmic_syllables.pdf'],
    ['Make the drum grid a single Tab stop with arrow navigation.','W3C grid pattern','https://www.w3.org/WAI/ARIA/apg/patterns/grid/'],
    ['Keep each step editable with a single tap.','W3C dragging movements','https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html'],
    ['Keep the loop range visible in the transport.','Ableton Live','https://www.ableton.com/en/manual/arrangement-view/'],
    ['Give a borrowed chord a place beside familiar choices. A small study suggests that recommendations can encourage exploration.','ChordRipple','https://www.eecs.harvard.edu/~kgajos/papers/2016/huang16chordripple.shtml'],
    ['Distinguish the moving playhead from the stationary selection. Group steps and show accents with a separate shape.','NIME grid research','https://www.medien.ifi.lmu.de/pubdb/publications/pub/wiethoff2022nime/wiethoff2022nime.pdf']
  ].map(([reason,title,url])=>`<p>${reason} <a target="_blank" rel="noreferrer" href="${url}">${title}</a></p>`).join('');
}
function keySheet(){
  const view={...song};
  function draw(){
    const keys=Array.from({length:12},(_,i)=>btn('tonic:'+i,pretty(pitch({...view,key:i},0)),
      'tonic-btn','',pressed(view.key===i))).join('');
    const example=current().bars.slice(0,4).map(bar=>bar.chords.map(c=>label(view,c)).join(' ')).join('  ·  ');
    return `<div class="seg">${toggle('minor:0','Major',!view.minor)}${toggle('minor:1','Minor',view.minor)}</div>
      <div class="tonics">${keys}</div><div class="proof">${example}</div>
      <p class="help">The root transposes the whole song, including slash basses. Major and Minor change the chord pads and spelling. Your written chord qualities stay intact.</p>`;
  }
  modal('Song key','<div id="choices">'+draw()+'</div>',()=>{
    commit(()=>{song.key=view.key;song.minor=view.minor;compare=null},true);sheet.close();
  },'Apply key');
  $('#choices').onclick=e=>{
    const target=e.target.closest('button');
    if(!target)return;
    const [act,n]=target.dataset.do.split(':');view[act==='tonic'?'key':'minor']=act==='tonic'?+n:!!+n;
    $('#choices').innerHTML=draw();$('#choices [data-do="'+target.dataset.do+'"]').focus();
  };
}
function progressionsSheet(){
  const choices=[...savedFor('progression').map(p=>({name:p.name,chords:p.value})),...patterns];
  modal('Progressions',`<p class="help">${longKey()} · Select a progression to review the bars.</p>
    ${choices.map((p,i)=>rowLink('review:'+i,'note',p.name,p.chords.map(bar=>bar.map(c=>label(song,c)).join(' ')).join(' · '))).join('')}`);
  proposed=choices;
}
function review(name,changes,typed=false){
  const sec=current(),fits=changes.length===sec.bars.length;
  const detail=changes.map(b=>b.map(c=>label(song,c)).join(' ')).join('  ·  ');
  const at=ui.bi+changes.length<=sec.bars.length;
  const vals={
    ...(typed&&at?{range:'From bar '+(ui.bi+1)+' in '+sec.name}:{}),
    ...(song.sections.length<26?{insert:'New section after '+sec.name}:{}),
    section:'Replace '+sec.name+' · '+barsText(sec.bars.length)+' → '+barsText(changes.length)
  };
  modal(name,`<div class="proof">${esc(detail)}</div>
    <p class="help">${longKey()} · ${barsText(changes.length)}</p>
    ${select('destination','Apply to',vals,typed&&at?'range':fits?'section':'insert')}
    <p class="help">Replacing keeps the beat, parts and fills on matching bars. Undo restores removed bars.</p>`,()=>{
    const dest=sheet.querySelector('select').value;
    commit(()=>{
      if(dest==='insert'){
        const clone=copy(sec);clone.name=name.slice(0,44);
        clone.bars=changes.map(chords=>({chords:copy(chords),fill:null}));
        song.sections.splice(++ui.si,0,clone);ui.bi=0;
      }else if(dest==='section'){
        sec.bars=changes.map((chords,i)=>({chords:copy(chords),fill:sec.bars[i]?.fill??null}));ui.bi=0;
      }else{
        changes.forEach((chords,j)=>sec.bars[ui.bi+j].chords=copy(chords));
      }
      ui.ci=0;ui.tab='Chords';compare=null;
    },true);
    sheet.close();reveal();
  });
}
function typeSheet(){
  modal('Type chords',`<label class="input">From ${place()}<textarea autofocus name="text" rows="3" placeholder="C Fm Am Dm7,G7" required></textarea></label>
    <p class="help">Spaces separate bars. Commas split a bar into up to four changes. Use G/B for a bass note and – for a rest. One chord replaces just the selected change.</p>
    <details><summary>Chord qualities</summary><p>${Object.keys(qualities).map(q=>'C'+q).join(' · ')}</p></details>`,
    form=>{
      const changes=sequence(song,form.get('text'));
      if(changes.length===1&&changes[0].length===1){editChord(changes[0][0],true);sheet.close()}
      else review('Typed changes',changes,true);
    },'Enter');
}
function rhythmSave(kind,value){
  const type=kind.startsWith('part')?'part':kind;
  nameDialog('Save '+type,escName(),name=>{
    const next=[{kind,id:Date.now(),meter:song.meter,name,value:copy(value)},...shelf];
    if(!putLocal('.shelf',next))throw Error('Storage unavailable. Export the song for a copy.');
    shelf=next;render();notify('Saved '+name);
  });
  function escName(){return current().name+' '+type}
}
function saveVersion(){
  nameDialog('Save version',song.title,name=>{
    const next=[{name,song:copy(song),time:Date.now()},...versions];
    if(!putLocal('.versions',next))throw Error('Storage unavailable. Export the song for a copy.');
    versions=next;notify('Saved '+name);
  });
}
function openVersions(){
  modal('My music',versions.length?versions.map((v,i)=>rowLink('open:'+i,'folder',v.name,`${pretty(pitch(v.song,0))} · ${v.song.tempo} bpm · ${new Date(v.time).toLocaleString()}`)).join(''):'<p>Save version keeps a copy here in this browser.</p>'+rowLink('save','save','Save version'));
}
function timeSheet(){
  modal('Tempo',`<label class="input">Beats per minute<input autofocus type="number" name="bpm" required min="40" max="220" value="${song.tempo}"></label>
    <p class="help">${unit(song)===6?'In 6/8 the dotted quarter gets the beat.':'The quarter note gets the beat.'}</p>`,form=>{
    commit(()=>song.tempo=Number(form.get('bpm')),true);sheet.close();
  });
}
function meterSheet(){
  modal('Meter',`${select('meter','Whole song',Object.fromEntries(Object.keys(meters).map(m=>[m,m])),song.meter)}
    <p class="help">Each bar keeps its chords. Longer patterns repeat from the start. Shorter patterns trim the end. Undo restores the original. In 6/8, fills cover the final dotted beat.</p>`,()=>{
      commit(()=>{changeMeter(song,sheet.querySelector('select').value);ui.beatPage=0},true);sheet.close();
    });
}
function loopSheet(){
  modal('Loop',Object.entries({off:'Play once',song:'Whole song',section:current().name+' · '+barsText(current().bars.length),bar:current().name+' · Bar '+(ui.bi+1)}).map(([value,name])=>rowLink('loopMode:'+value,ui.loop===value?'check':'loop',name)).join(''));
}
function download(value,extension,type,title=song.title){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([value],{type}));
  a.download=title.replace(/[<>:"/\\|?*]/g,'-')+extension;
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
}
function harmonics(patch){
  const v=patch.brightness/100;
  return Array.from({length:15},(_,n)=>{
    if(n<2)return n;
    const shape=patch.shape;
    const gain=shape==='reed'?(n%2?1:0):shape==='glass'?([2,5,8].includes(n)?1.25:0):shape==='brass'?1:1/n;
    return v**(1+(n-2)*.08)*gain/n;
  });
}
function designer(i){
  if(audio.running)stop();
  const v=song.band[i],p=copy(v.patch||{name:'Soft reed',shape:'reed',brightness:68,attack:22,release:360});
  modal('Design sound',`<div class="synth">
    <div class="between"><strong>${tracks[i]} · Whole song</strong>
      ${btn('patchHear',ico('sound',17)+'Hear','outline')}</div>
    <svg viewBox="0 0 360 72" aria-hidden="true"><path d="M0 36H360" stroke="var(--line)"/><path id="wave" fill="none" stroke="currentColor" stroke-width="2.5"/></svg>
    ${select('shape','Waveform',{reed:'Reed',glass:'Glass',brass:'Brass',soft:'Soft triangle'},p.shape)}
    ${range('Brightness','brightness',p.brightness)}
    ${range('Attack · ms','attack',p.attack,380,3)}
    ${range('Release · ms','release',p.release,1400,35)}
    <label class="input">Sound name<input name="patch" required maxlength="26" value="${esc(p.name)}"></label>
    <label class="store"><input type="checkbox" name="keep" checked> Save to instrument presets</label></div>`,form=>{
    p.name=form.get('patch').trim();
    if(!p.name)throw Error('Enter a sound name.');
    if(form.get('keep')){
      const list=[{kind:'sound',id:Date.now(),name:p.name,value:p},...shelf];
      if(!putLocal('.shelf',list))throw Error('Can’t save a preset. Uncheck Save to keep the sound in this song.');
      shelf=list;
    }
    commit(()=>Object.assign(v,{voice:'custom',patch:copy(p)}));sheet.close();
  },'Use sound');
  function draw(){
    const weights=harmonics(p);
    $('#wave').setAttribute('d',Array.from({length:361},(_,j)=>{
      const y=weights.reduce((a,w,k)=>a+w*Math.sin(Math.PI*j*k/90),0);
      return (j?'L':'M')+j+' '+(36-18*y).toFixed(2);
    }).join(' '));
  }
  draw();
  $('.synth').addEventListener('input',e=>{
    const el=e.target,k=el.dataset.input;if(!k)return;
    if(k==='shape')p.shape=el.value;
    else{p[k]=+el.value;el.nextElementSibling.textContent=el.value}
    draw();
  });
  $('[data-do="patchHear"]').onclick=()=>audio.hearPatch(p,i);
}
function validate(s){
  const check=v=>{if(!v)throw Error('Invalid song. Your current song is unchanged.')};
  const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  const list=(arr,n)=>Array.isArray(arr)&&arr.length===n;
  const title=t=>typeof t==='string'&&t.trim()&&t.length<=64;
  const validArr=(a,n,m)=>list(a,n)&&a.every(v=>integer(v,0,m));
  const has=(o,k)=>typeof k==='string'&&Object.hasOwn(o,k);
  check(s&&title(s.title)&&integer(s.key,0,11)&&typeof s.minor==='boolean'&&integer(s.tempo,40,220)&&has(meters,s.meter)&&integer(s.swing,50,70)&&integer(s.room,0,100));
  const patch=p=>p&&title(p.name)&&['reed','glass','brass','soft'].includes(p.shape)&&integer(p.brightness,0,100)&&integer(p.attack,3,380)&&integer(p.release,35,1400);
  check(list(s.band,4)&&s.band.every((v,i)=>(has(voices[i],v.voice)||i<3&&v.voice==='custom'&&patch(v.patch))&&(!v.patch||patch(v.patch))&&typeof v.on==='boolean'&&integer(v.tone,0,100)&&integer(v.level,0,100)));
  check(Array.isArray(s.sections)&&integer(s.sections.length,1,26));
  const validBeat=(b,n)=>b&&title(b.name)&&Object.keys(lanes).every(k=>validArr(b.rows[k],n,2));
  for(const sec of s.sections){
    check(title(sec.name)&&list(sec.muted,4)&&sec.muted.every(v=>typeof v==='boolean'));
    check(validBeat(sec.beat,lengthOf(s))&&list(sec.parts,3)&&sec.parts.every(p=>title(p.name)&&validArr(p.steps,lengthOf(s),4)));
    check(Array.isArray(sec.bars)&&integer(sec.bars.length,1,64));
    for(const bar of sec.bars){
      check(bar.fill===null||validBeat(bar.fill,tail(s)));
      check(Array.isArray(bar.chords)&&integer(bar.chords.length,1,4)&&bar.chords.every(c=>c===null||(integer(c.r,0,11)&&has(qualities,c.q)&&(c.b===null||integer(c.b,0,11)))));
    }
  }
  return s;
}
