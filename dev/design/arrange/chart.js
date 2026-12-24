const $ = q=>document.querySelector(q);
const $$ = q=>[...document.querySelectorAll(q)];
const esc = str=>String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const chordText = name=>esc(name).replace(/[♯♭]/g,n=>'<span class="accidental">'+n+'</span>');
const btn = (act,html,cls='',title='',extra='')=>`<button type="button" class="${cls}" data-do="${esc(act)}" ${title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':''} ${extra}>${html}</button>`;
const iconBtn=(id,key,title,cls='',dis=false)=>btn(id,ico(key),'square '+cls,title,dis?'disabled':'');
const pressed = on=>'aria-pressed="'+on+'"';
const toggle = (act,name,on)=>btn(act,name,'toggle'+(on?' chosen':''),'',pressed(on));
const options = (map,selected)=>Object.entries(map).map(([k,v])=>`<option value="${esc(k)}" ${String(selected)===k?'selected':''}>${esc(v)}</option>`).join('');
const select=(key,name,list,value,cls='')=>`<label class="field ${cls}"><small>${name}</small><select data-input="${key}" aria-label="${esc(name)}">${options(list,value)}</select>${ico('down',14)}</label>`;
const range=(name,key,value,max=100,min=0)=>`<label class="range"><span>${name}</span><input type="range" aria-label="${name}" data-input="${key}" min="${min}" max="${max}" value="${value}"><output>${value}</output></label>`;
const sectionLetter=i=>String.fromCharCode(65+i);
const current = ()=>song.sections[ui.si];
const selected = ()=>current().bars[ui.bi];
const active = ()=>selected().chords[ui.ci];
const longKey = ()=>pretty(pitch(song,0))+(song.minor?' minor':' major');
const barsText = n=>n+' bar'+(n===1?'':'s');
const place = ()=>`${esc(current().name)} <span class="dot">·</span> Bar ${ui.bi+1}`;
const folder = 'iv.write.preview.1';
let song=initial(),ui={mode:'Write',tab:'Chords',si:0,bi:1,ci:0,advance:false,loop:'off',part:-1,fill:false,accent:false,beatPage:0,more:false};
let undo=[],redo=[],compare=null,shelf=[],versions=[],lastBeat='',messageTimer;
const readLocal=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(folder+key))??fallback}catch{return fallback}};
function putLocal(key,data){
  try {localStorage.setItem(folder+key,JSON.stringify(data));return true}
  catch {notify('Storage unavailable. Export the song to keep a copy.');return false}
}
function notify(text){
  const el=$('#status');el.textContent=text;el.classList.add('show');
  clearTimeout(messageTimer);messageTimer=setTimeout(()=>el.classList.remove('show'),2600);
}
function header(){
  const key=btn('key','<i></i>'+longKey()+ico('down',14),'key','Key · '+longKey());
  const toggleMode=`<nav aria-label="Jam view">${['Play','Write','Studio'].map(m=>toggle('mode:'+m,m,ui.mode===m)).join('')}</nav>`;
  return `<div class="brand">${MARK}<span>interval</span><b>Jam</b></div>
    ${btn('file','<span>'+esc(song.title)+'</span>'+ico('down',19),'title','Song menu · '+song.title,'aria-haspopup="dialog"')}
    ${toggleMode}
    <div class="tools">${key}
      <div class="history">${iconBtn('undo','undo','Undo','',!undo.length)}${iconBtn('redo','redo','Redo','',!redo.length)}</div>
      ${iconBtn('find','search','Find','find')}
      ${btn('options',ico('options',17)+'<span>Options</span>'+ico('down',13),'options','Options','aria-haspopup="dialog"')}
    </div>`;
}
// Same functional colours as Jam's chord rail (08-jam-boot.js, fnOf).
function roleOf(c){
  if(!c)return '';
  if([2,4,9,11].includes(c.r)&&['7','9'].includes(c.q))return 'tension';
  return ['home','','away','home','home','away','','tension','away','home','tension','tension'][c.r];
}
// The same standard-guitar book and plate renderer as Jam. Reject a fallback
// that changes a requested chord or drops the bass of an inversion.
const shapeCache=new Map();
function grip(c){
  if(!c)return null;
  const name=symbol(song,c);
  if(shapeCache.has(name))return shapeCache.get(name);
  let v=FWChart.voice(name);
  const pcs=qualities[c.q].map(n=>mod(song.key+c.r+n));
  const pitches=v?.midis.filter(n=>n!=null)||[];
  const bass=c.b==null?null:mod(song.key+c.b);
  if(!pitches.length||v.simplified||!pitches.some(n=>mod(n)===pcs[0])||
    pitches.some(n=>!pcs.includes(mod(n))&&mod(n)!==bass)||
    (bass!=null&&mod(Math.min(...pitches))!==bass))v=null;
  // Jam's matched F / Fm change keeps the D-string root and lowers just A.
  if(name==='Fm'&&v?.frets.slice(-4).join()==='3,1,1,1'&&FWChart.voice('F')?.frets.join()===',,3,2,1,1'){
    v={...v,fingers:[0,0,3,1,1,1],barre:{fret:1,from:3,to:5}};
    for(const key of ['midis','tones','frets'])v[key]=[null,null,...v[key].slice(-4)];
  }
  if(shapeCache.size>256)shapeCache.clear();
  shapeCache.set(name,v);return v;
}
function fretChart(c){
  if(!c)return '<span class="rest-sign">Rest</span>';
  const v=grip(c);
  if(!v)return '<span class="spell">'+toneNames(song,c).map(pretty).join(' · ')+'</span>';
  const caption='Guitar from low to high, '+v.frets.map(f=>f===null?'muted':f||'open').join(', ');
  return `<span class="fw-chart" role="img" aria-label="${caption}" data-frets="${v.frets.join()}">${FWChart.svg(v,{compact:true,homePc:song.key})}</span>`;
}
function beatBar(sec,bar){
  const n=meters[song.meter].beats;
  const meter=IVBeat.bar(IVBeat.groups(n,4),'ivj-beatbar');
  // One group per metronome beat, including the dotted beat in 6/8.
  // Use the same accent and fill substitution as the audio planner.
  const size=unit(song);
  if(size===6)meter.el.classList.add('compound');
  meter.segs.forEach((pulse,i)=>{
    for(let k=0;k<size;k++){
      const v=Math.max(...Object.keys(lanes).map(l=>hit(sec,bar,l,i*size+k)));
      const mark=document.createElement('i');
      mark.className='stroke-'+v;
      pulse.append(mark);
    }
  });
  return meter.el.outerHTML;
}
function barFace(sec,si,bar,bi){
  const chosen=si===ui.si&&bi===ui.bi;
  const title=sec.name+', bar '+(bi+1);
  const changes=bar.chords,ci=chosen?ui.ci:0;
  const c=changes[ci],role=roleOf(c),edit=ui.mode==='Write';
  const chips=changes.map((value,index)=>{
    const name=label(song,value),local=chosen&&index===ci;
    const fit=(name.length>5?'long':name.length>3?'medium':'')+(/[♯♭]/.test(name)?' spelled':'');
    return btn(`chord:${si}:${bi}:${index}`,`<span>${chordText(name)}</span>`,
      'glyph '+fit+(local?' selected':''),title+(changes.length>1?', change '+(index+1):'')+', '+signed(song,value),pressed(local));
  }).join('');
  const meter=beatBar(sec,bar);
  const rhythm=bar.fill?`<span class="flag">${ico('drum',14)}Fill</span>`:'<span class="addfill">+ Fill</span>';
  const name=title+', '+(bar.fill?'Edit fill · '+bar.fill.name:'Add fill');
  return `<div data-role="${role}" class="bar ${chosen?'chosen':''}" data-bar="${si}-${bi}">
    <span class="bar-n">${bi+1}</span>
    <div class="changes num${changes.length}">${chips}</div>
    <span class="function">${degree(c)}${role?' <em>'+role+'</em>':''}</span>
    ${btn(`grip:${si}:${bi}:${ci}`,fretChart(c),'diagram','Hear '+signed(song,c)+' · '+title)}
    ${edit?btn((bar.fill?'drum:':'rhythm:')+si+':'+bi,meter+rhythm,'notation'+(bar.fill?' filled':''),name)
      :'<div class="notation'+(bar.fill?' filled':'')+'">'+meter+(bar.fill?rhythm:'')+'</div>'}
    <i class="progress"></i></div>`;
}
function sectionRow(sec,si,bi){
  const linked=ui.mode==='Write',start=Math.floor(bi/4)*4,n=sec.bars.length;
  const title=`<span>${esc(sec.name)}</span>`;
  const pager=n>4?`<div class="pager">${iconBtn('page:-1','left','Previous four bars','',start===0)}
      <span>${start+1}–${Math.min(start+4,n)} of ${n}</span>${iconBtn('page:1','right','Next four bars','',start+4>=n)}</div>`:'';
  const detail=ico('drum',17)+'<span>'+esc(sec.beat.name)+'</span>';
  return `<article class="phrase active" data-sec="${si}">
    <div class="section-head">
      ${linked?btn('section:'+si,title+ico('write',15),'secname',sec.name+', '+barsText(n)):'<span class="secname">'+title+'</span>'}
      ${linked?iconBtn('copy:'+si,'copy','Duplicate '+sec.name,'row-copy'):''}
      ${pager}<span class="rule"></span>
      ${linked?btn('beat:'+si,detail+ico('right',13),'feel','Beat · '+sec.name+', '+sec.beat.name):'<span class="feel">'+detail+'</span>'}
    </div>
    <div class="bars">${sec.bars.slice(start,start+4).map((bar,i)=>barFace(sec,si,bar,start+i)).join('')}</div></article>`;
}
function page(si=ui.si,bi=ui.bi){
  const linked=ui.mode==='Write';
  const tabs=song.sections.map((sec,i)=>{
    const summary=sec.bars.slice(0,4).map(bar=>label(song,bar.chords[0])).join('   ')+(sec.bars.length>4?' …':'');
    return btn('jump:'+i,`<strong class="letter ink${i%4}">${sectionLetter(i)}</strong>
      <span>${esc(sec.name)}<small>${esc(summary)}</small></span><small>${barsText(sec.bars.length)}</small>`,
      'sec-tab '+(i===si?'on':''),sec.name,pressed(i===si));
  }).join('');
  return `<div class="arrangement">
    <div class="arr-title"><b>Arrangement</b><small>${barsText(linear(song).length)}</small>
    ${linked?iconBtn('add','plus','Add section','flat'):''}</div>
    <div class="section-tabs">${tabs}${linked?iconBtn('add','plus','Add section','mobile-add'):''}</div>
  </div>
  <div class="rows">${sectionRow(song.sections[si],si,bi)}</div>`;
}
let transportCount;
function connectCount(){
  transportCount=IVBeat.counter();
  $('#time-count').replaceChildren(transportCount.el);
  updateCount(ui.si,ui.bi,-1);
}
function updateCount(si,bi,beat){
  transportCount.set(bi,beat,meters[song.meter].beats);
  $('#clock').textContent=sectionLetter(si)+' · '+(bi+1)+(beat<0?'':'.'+(beat+1));
}
function dock(){
  const total=linear(song).length;
  const map=song.sections.map((s,i)=>`<div style="flex:${s.bars.length}" class="chunk ink${i%4}">
    <span>${esc(s.name)}</span><div>${s.bars.map((b,k)=>btn(`seek:${i}:${k}`,'<i></i>','seek'+(ui.si===i&&ui.bi===k?' here':''),'Start at '+s.name+', bar '+(k+1),`data-seek="${i}-${k}"`)).join('')}</div></div>`).join('');
  const loopName=({off:'Loop',song:'Song',section:'Section',bar:'Bar'})[ui.loop];
  return `<div class="controls">
    ${btn('play',ico(audio.running?'stop':'play',20),'start',audio.running?'Stop':'Play')}
    <div class="tempo-group">
      ${iconBtn('bpm:-1','left','Decrease tempo','bpm',song.tempo<=40)}
      ${btn('tempo','<b>'+song.tempo+'</b><span>bpm</span>','tempo','Tempo · '+song.tempo+' bpm')}
      ${iconBtn('bpm:1','right','Increase tempo','bpm',song.tempo>=220)}
    </div>
    ${btn('meter',song.meter,'meter','Meter · '+song.meter)}
    ${btn('loop',ico('loop')+'<span>'+loopName+'</span>','loop '+(ui.loop==='off'?'':'on'),'Loop · '+ui.loop)}
  </div>
  <div id="time-count"></div>
  <div id="map" aria-label="Song position">${map}</div>
  <div class="readout"><b id="clock"></b></div>
  <div class="duration"><b>${barsText(total)}</b><span>${formatTime(total*meters[song.meter].beats*60/song.tempo)}</span></div>
  ${iconBtn('rewind','start','Return to start','rewind')}`;
}
function keepInMap(marker){
  const map=$('#map');
  if(!marker||!map.clientWidth||map.scrollWidth<=map.clientWidth)return;
  const bounds=map.getBoundingClientRect(),r=marker.getBoundingClientRect();
  if(r.left<bounds.left)map.scrollLeft+=r.left-bounds.left-16;
  if(r.right>bounds.right)map.scrollLeft+=r.right-bounds.right+16;
}
function formatTime(sec){
  const n=Math.round(sec);
  return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
}
function paintTime(pos,t){
  if(!pos)return;
  const {si,bi,step,time}=pos;
  const sec=song.sections[si],bar=sec?.bars[bi];
  if(!bar)return;
  const key=si+'-'+bi,id=key+'-'+step;
  let card=$('[data-bar="'+key+'"]');
  if(lastBeat!==id){
    if(!card&&ui.mode==='Play'){
      $('#page').innerHTML=page(si,bi);showSection();
      card=$('[data-bar="'+key+'"]');
    }
    const marker=$('[data-seek="'+key+'"]');
    if(!marker?.classList.contains('sounding')){
      $$('.sounding').forEach(el=>el.classList.remove('sounding'));
      card?.classList.add('sounding');marker?.classList.add('sounding');
      if(ui.mode==='Play')keepInMap(marker);
    }
    $$('.lit,.ivb-s.is-now,.ivb-s.is-past').forEach(el=>el.classList.remove('lit','is-now','is-past'));
    const ci=bar.chords.findLastIndex((_,i)=>startOf(song,bar.chords.length,i)<=step);
    card?.querySelectorAll('.glyph')[ci]?.classList.add('lit');
    const pulse=Math.floor(step/unit(song));
    updateCount(si,bi,pulse);
    card?.querySelectorAll('.ivb-s').forEach((seg,i)=>{
      if(i<=pulse)seg.classList.add(i===pulse?'is-now':'is-past');
    });
    if(si===ui.si&&(!ui.fill||bi===ui.bi))$$('[data-step="'+step+'"]').forEach(el=>el.classList.add('lit'));
    if(ui.mode==='Play'){
      nowPlaying(si,bi,ci);
      if(card&&bar.chords.length>1&&card.dataset.change!==String(ci)){
        card.dataset.change=ci;
        const c=bar.chords[ci],diagram=card.querySelector('.diagram');
        const caption='Hear '+signed(song,c)+' · '+sec.name+', bar '+(bi+1);
        diagram.innerHTML=fretChart(c);
        diagram.dataset.do=`grip:${si}:${bi}:${ci}`;
        diagram.setAttribute('aria-label',caption);diagram.title=caption;
        card.dataset.role=roleOf(c);
        card.querySelector('.function').textContent=[degree(c),roleOf(c)].filter(Boolean).join('   ');
      }
    }
    lastBeat=id;
  }
  card?.style.setProperty('--at',clamp((stepAt(song,step)+(t-time)*song.tempo/60)/meters[song.meter].beats,0,1));
}
