// A silent, standalone visual proof. No application state or transport.
'use strict';
const $ = s => document.querySelector(s);
const prefs = new URLSearchParams(location.search);
const doc = document.documentElement;
const scale = 'C D EF G A B';
const tuning = [4,11,7,2,9,4]; // High E through low E
const chart = [
  ['C','I','C major','x32010','x32010','CEG'],
  ['G','V','G major','320003','210003','GBD'],
  ['Am','vi','A minor','x02210','x02310','ACE'],
  ['F','IV','F major','xx3211','xx3211','FAC']
].map(([symbol,roman,name,frets,fingers,tones])=>({
  symbol,roman,name,frets,fingers,tones,root:symbol[0]
}));
let bar = Math.max(0,Math.min(3,(parseInt(prefs.get('bar'),10)||4)-1));
let beat = 0, timer, bpm = 92, showScale = true;
const path = d => '<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"><path d="'+d+'" stroke="currentColor" stroke-width="1.85" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const letter = (x,y,t,size,cls='',attrs='') => `<text x="${x}" y="${y}" font-size="${size}" class="${cls}" ${attrs}>${t}</text>`;
const wire = (x,y,u,v,r,cls='') => `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke-width="${r}" class="wire ${cls}"/>`;
function pitch(s,f) {return scale[(tuning[s]+f)%12]}
function role(note,chord) {
  if(note===chord.root) return 'root';
  if(note==='C') return 'home';
  return chord.tones.includes(note)?'tone':'scale';
}
function profile(kind,attrs) {
  if(kind==='root')return `<rect x="-8.15" y="-8.15" width="16.3" height="16.3" rx="2.6" transform="rotate(45)" ${attrs}/>`;
  if(kind==='home')return `<rect x="-9.25" y="-9.25" width="18.5" height="18.5" rx="3.5" ${attrs}/>`;
  return `<circle r="9.65" ${attrs}/>`;
}
// Every chart and the neck refer to the same inks, key light and rim treatment.
const defs = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
<linearGradient id="lip" x2=".22" y2="1"><stop stop-color="#fff" stop-opacity=".72"/>
<stop offset=".23" stop-color="#fff" stop-opacity=".04"/><stop offset=".68" stop-color="#000" stop-opacity=".06"/>
<stop offset="1" stop-color="#140c00" stop-opacity=".55"/></linearGradient>
<linearGradient id="satin" x1="0" x2=".6" y1="0" y2="1"><stop stop-color="#fff" stop-opacity=".28"/>
<stop offset=".30" stop-color="#fff" stop-opacity="0"/><stop offset=".81" stop-color="#000" stop-opacity=".025"/>
<stop offset="1" stop-color="#120d04" stop-opacity=".12"/></linearGradient>
<radialGradient id="shadow"><stop stop-color="#170e05" stop-opacity=".62"/><stop offset=".72" stop-color="#170e05" stop-opacity=".43"/>
<stop offset="1" stop-color="#170e05" stop-opacity="0"/></radialGradient>
</defs></svg>`;
document.body.insertAdjacentHTML('afterbegin',defs);
function token(x,y,size,note,chord,label,open=false,mini=false) {
  const k=role(note,chord), bare=k==='scale'||(k==='home'&&!chord.tones.includes(note));
  const shared=note==='C'&&chord.root==='C';
  let parts='';
  if(shared)parts+='<path d="M-5 12h10" stroke="var(--home)" stroke-linecap="round" stroke-width="1.6"/>';
  if(open||bare) {
    parts+=profile(k,`fill="${open?'none':'var(--stock)'}" stroke="currentColor" stroke-width="${open?3:k==='home'?1.65:1.05}"`);
    if(!open)parts+=letter(0,-.3,label,12.5,'',`style="fill:${k==='home'?'var(--home)':'var(--quiet)'};font-weight:600"`);
  }else{
    parts+='<ellipse cx="1" cy="2" rx="12.5" ry="11.95" fill="url(#shadow)"/>';
    parts+='<g transform="translate(0 .72)">'+profile(k,'fill="currentColor"')+profile(k,'fill="black" opacity="var(--depth)"')+'</g>';
    parts+=profile(k,'fill="currentColor" stroke="#000" stroke-opacity=".14" stroke-width=".36"');
    parts+=profile(k,'fill="url(#satin)" stroke="url(#lip)" stroke-width="1.12"');
    parts+=letter(0,-.28,label,mini?14.95:12.7,'letter');
  }
  return `<g class="piece role-${k}" data-note="${note}" transform="translate(${x} ${y}) scale(${size/20})">${parts}</g>`;
}
function grip(chord) {
  const {symbol,roman,frets,fingers}=chord;
  let draw='',marks='';
  for(let row=0;row<=4;row++) draw+=wire(10,19+row*17.3,90,19+row*17.3,row?1.08:2.35,row?'fret':'');
  for(let s=0;s<6;s++){
    const x=10+16*s,f=frets[s];
    draw+=wire(x,19,x,88.2,1.54-.135*s);
    if(f==='x') {
      marks+=`<path d="M${x-3} 5l6 6m-6 0l6 -6" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round"/>`;
      continue;
    }
    const n=pitch(5-s,+f),open=f==='0',k=role(n,chord);
    marks+=token(x,open?8:19+(+f-.5)*17.3,open?8.1:14.7,n,chord,fingers[s],open,true);
    const caption=k==='root'?'var(--root-text)':k==='home'?'var(--home)':'var(--quiet)';
    const degree=['R',symbol==='Am'?'♭3':'3','5'][chord.tones.indexOf(n)];
    marks+=letter(x,99,degree,12.5,'',`style="fill:${caption};font-weight:740"`);
  }
  return `<div class="names"><span class="symbol">${symbol}</span><span class="function">${roman}</span></div>
    <svg class="grip" aria-hidden="true" viewBox="0 0 100 109">${draw+marks}</svg>`;
}
function board(){
  const div=$('.neck'), w=div.clientWidth, h=div.clientHeight;
  const qty=w>=620?12:w>=500?7:5, open=Math.max(36,Math.min(70,w*.100)), cell=(w-open-4)/qty;
  const ch=chart[bar], gutter=Math.min(28,Math.max(19,h*.118));
  const dy=Math.min((h-gutter-2)/6,cell*1.22,83);
  const d=Math.min(32,dy*.66,cell*.68), top=dy*.5+1,bottom=top+5*dy;
  let grid='',marks='';
  for(let fret=0;fret<=qty;fret++){
    const xx=open+cell*fret;
    grid+=wire(xx,top-dy*.39,xx,bottom+dy*.39,fret?.85:2.1,fret?'fret':'');
    if(!fret)grid+=wire(xx-3.2,top-dy*.39,xx-3.2,bottom+dy*.39,.9);
    const x=fret?xx-cell/2:(open-4)/2;
    if([3,5,7,9,12].includes(fret)){
      const dots=fret===12?[1.5,3.5]:[2.5];
      dots.forEach(z=>grid+=`<circle cx="${x}" cy="${top+z*dy}" r="${Math.min(2.6,dy*.061)}" fill="var(--mark)"/>`);
    }
    grid+=letter(x,bottom+dy*.5+gutter*.52,fret,Math.min(16,gutter*.68),'','style="fill:var(--quiet)"');
    for(let s=0;s<6;s++){
      const note=pitch(s,fret), y=top+s*dy;
      if(!fret)grid+=wire(open,y,open+qty*cell,y,.84+s*.175);
      if(note===' '||(role(note,ch)==='scale'&&!showScale)) continue;
      const size=fret?d:Math.min(open*.75,d);
      marks+=token(x,y,role(note,ch)==='scale'?size*.88:size,note,ch,note);
    }
  }
  div.innerHTML=`<svg viewBox="0 0 ${w} ${6*dy+gutter+2}" aria-hidden="true">${grid+marks}</svg>`;
  div.setAttribute('aria-label',`Guitar in standard tuning. High E on top. Open to fret ${qty}. ${ch.name} chord, notes ${ch.tones.split('').join(', ')}. Key of C major.`);
}
function key(){
  const {root,tones}=chart[bar], same=root==='C';
  const item=(k,text)=>`<span><svg viewBox="-12 -12 24 24" aria-hidden="true" class="role-${k}">${profile(k,k==='scale'||(k==='home'&&!tones.includes('C'))?'fill="none" stroke="currentColor" stroke-width="2.4"':'fill="currentColor"')}${same&&k==='root'?'<path d="M-5 12h10" stroke="var(--home)" stroke-width="2.4"/>':''}</svg>${text}</span>`;
  const extra=tones.split('').filter(n=>n!=='C'&&n!==root);
  $('.key').innerHTML=(same?'':item('home','C home'))+item('root',root+(same?' home & root':' root'))+
    item('tone',extra.length===1?extra[0]+' tone':'Tones')+(showScale?item('scale','Scale'):'');
}
function counter(){
  $('#counter').textContent='Bar '+(bar+1)+' of 4';
  document.querySelectorAll('#ticks i').forEach((el,i)=>el.classList.toggle('active',i===beat));
}
function change(i){
  bar=(i+4)%4;
  beat=0;
  document.querySelectorAll('.bar').forEach((btn,k)=>btn.setAttribute('aria-pressed',String(k===bar)));
  $('h2').textContent=chart[bar].name;
  $('#nextName').textContent='Next  →  '+chart[(bar+1)%4].symbol;
  counter();board();key();
}
function loop(){
  timer=setInterval(()=>{
    if(++beat===4) change(bar+1);
    else counter();
  },60000/bpm);
}
function stop(){
  clearInterval(timer);timer=null;
  $('#play').innerHTML='<svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M5 3Q5 1.5 6.6 2.5L19 10Q20.7 11 19 12L6.6 19.5Q5 20.5 5 19Z"/></svg>';
  $('#play').setAttribute('aria-pressed','false');
  $('#play').setAttribute('aria-label','Follow the chart silently');
}
function select(i){stop();change(i)}
function speed(amount){
  bpm=Math.max(50,Math.min(150,bpm+amount));
  $('#bpm').innerHTML=bpm+' <small>bpm</small>';
  if(timer){clearInterval(timer);loop()}
}
function room(night) {
  doc.dataset.room=night?'night':'day';
  $('#room').setAttribute('aria-pressed',String(night));
  $('#room').innerHTML=night?path('M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M12 7a5 5 0 1 0 .01 0'):path('M20.5 14.2A9 9 0 0 1 9.8 3.5a9 9 0 1 0 10.7 10.7Z');
}
function palette(jade){
  doc.dataset.palette=jade?'jade':'lapis';
  $('#palette span').textContent=jade?'Jade':'Lapis';
  $('#palette').setAttribute('aria-label',jade?'Jade home. Switch to lapis':'Lapis home. Switch to jade');
}
chart.forEach((c,i)=>{
  const b=document.createElement('button');
  b.className='bar';b.innerHTML=grip(c);
  b.setAttribute('aria-label',`Bar ${i+1}. ${c.name}. Frets from low to high, ${c.frets.split('').map(f=>f==='x'?'mute':f).join(', ')}`);
  b.onclick=()=>select(i);
  $('.bars').append(b);
});
$('#prev').innerHTML=path('M16 5l-7 7 7 7M5 5v14');
$('#next').innerHTML=path('M8 5l7 7-7 7M19 5v14');
$('#scale').innerHTML=path('M3 5h18M3 12h18M3 19h18M7 2v6M17 9v6M10 16v6')+'<span>Scale</span>';
$('#prev').onclick=()=>select(bar-1);
$('#next').onclick=()=>select(bar+1);
$('#play').onclick=()=>{
  if(timer)return stop();
  $('#play').innerHTML='<svg width="22" height="22" aria-hidden="true"><rect x="4" y="4" width="14" height="14" rx="1.6"/></svg>';
  $('#play').setAttribute('aria-pressed','true');
  $('#play').setAttribute('aria-label','Stop following the chart');
  loop();
};
$('#slower').onclick=()=>speed(-2);
$('#faster').onclick=()=>speed(2);
$('#scale').onclick=()=>{
  showScale=!showScale;
  $('#scale').setAttribute('aria-pressed',String(showScale));
  board();key();
};
$('#room').onclick=()=>room(doc.dataset.room!=='night');
$('#palette').onclick=()=>palette(doc.dataset.palette!=='jade');
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
palette(prefs.get('palette')==='jade');
room(prefs.get('room')==='night');
stop();change(bar);
new ResizeObserver(board).observe($('.neck'));
