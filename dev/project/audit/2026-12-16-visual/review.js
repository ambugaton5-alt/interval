const $=id=>document.getElementById(id);
const groups=Object.keys(frames);
document.querySelectorAll("nav a").forEach(el=>$('chapters').add(new Option(el.textContent,el.hash)));
$('chapters').onchange=()=>{location.hash=$('chapters').value;$('chapters').selectedIndex=0};
const labels={home:'Home',library:'Library',fm:'Chord book · Fm',article:'Guide · first two chords',study:'Practice · Major to minor',tools:'Tools · Compare chords',neck:'Fretboard',neckmenu:'Neck menu',context:'Key and instrument',find:'Find · Fm',lookup:'Library search · Fm',tuner:'Tuner · By ear',settings:'Display settings',jam:'Jam · Play',live:'Jam · Playing',catalogue:'Backing tracks',studio:'Jam · Studio',write:'Jam · Write',away:'Practice during Jam',playingwrite:'Jam · Write during playback'};
const names={phone:'390 × 844 · Paper',small:'320 × 568 · Paper',night:'390 × 844 · Black paper',room:'360 × 640 · Room',wide:'808 × 325 · Landscape',tablet:'768 × 1024 · Tablet',desk:'1440 × 900 · Desktop'};
function show(group,k){
$('enlarge').src=frames[group][k];$('enlarge').className='';$('enlarge').alt=$('title').textContent=labels[k]+' · '+names[group];if(!$('modal').open)$('modal').showModal();$('modal').scrollTo(0,0)
}
document.querySelectorAll('[data-shots]').forEach(el=>{for(const id of el.dataset.shots.split(' ')){
const [g,k]=id.split('/'),b=document.createElement('button');b.className='e';b.innerText=labels[k]+' · '+names[g].split(' ×')[0];b.onclick=()=>show(g,k);el.appendChild(b)
}});
$('close').onclick=()=>$('modal').close();$('enlarge').onclick=()=>$('enlarge').classList.toggle('full');
const list=(el,items,dict,prev)=>{el.replaceChildren(...items.map(k=>new Option(dict[k],k)));if(items.includes(prev))el.value=prev};
list($('layout'),groups,names,'phone');
function draw(){let g=$('layout').value,k=$('screen').value;$('picture').src=frames[g][k];$('picture').alt=$('caption').textContent=names[g]+' · '+labels[k];$('gallery').onclick=()=>show(g,k)}
function pick(){list($('screen'),Object.keys(frames[$('layout').value]),labels,$('screen').value);draw()}
$('layout').onchange=pick;$('screen').onchange=draw;pick();
const line=(t,d='',r='›',c='')=>'<div class="line '+c+'"><span><b>'+t+'</b>'+(d?'<em>'+d+'</em>':'')+'</span>'+r+'</div>';
const track=(t,d)=>line(t,d,'<span class="play">▶</span>','track');
const head=(t,r)=>'<div class="head">'+t+'<span style="font:500 4.7cqw Sans">'+r+'</span></div>';
const mock={
catalogue:head('Backing tracks','Close')+'<div class="field">Search tracks</div><div class="groups"><span class="active">All 72</span><span>Recent</span><span>Saved</span><span>Filters</span></div>'+track('Four-chord loop','Loaded · C major · 92 bpm')+track('Two-Chord Slow Warmup','C major · 76 bpm')+track('Four Chords in G','G major')+'<div class="line">More tracks <span>↓</span></div><div class="tiny">CURRENT TRACK</div>'+line('Four-chord loop','Swap a part, save or export'),
library:head('Library','Find')+'<div class="groups"><span class="active">Reference</span><span>Practice</span></div><div class="field">Search the Library</div>'+line('Chord book','Grips and voicings')+line('Terms','Definitions and examples')+line('Guides','Ideas to try on your instrument')+line('Songs by skill')+'<div class="print">Explore</div>'+line('Compare sounds','Major and minor')+line('Topics','Theory, technique and more'),
home:head('Home','Settings')+line('Guitar · Standard','C major · 92 bpm')+'<div class="groups"><span>Tuner</span><span>Open strings</span><span>Pulse</span></div><div class="print">Quick access</div>'+line('Chord book')+line('Fretboard')+line('Choose music')+'<div class="tiny">PRACTICE · 10 MIN</div><div class="primary">Major to minor　→</div>'+line('More tools','Compare chords, Circle of fifths')
};
const notes={
catalogue:['Choose another backing','The current sheet stacks several rows of decisions before the list. At this size the loaded track starts at the bottom edge.','Put search and playable rows first. A play icon auditions a track. Tapping its title opens the change preview. Keep the loaded track named and group its editing actions together. Preserve favourites and versions inside Saved.','Show two alternatives with independent preview targets before scrolling. Keep active filters visible and honour Keep my key.'],
library:['Find the F minor grip','Practice looks like a promotion. The Reference filters and topic tiles repeat the same six categories.','Use Reference and Practice as peers. Put the Chord book first, then terms and guides. Keep all topics behind a single index. Offer the existing Major to minor routine directly under Practice.','One tap from Reference opens the book. Fm should lead to the same grip from either search.'],
home:['Start playing from a fresh profile','Open strings takes the strongest visual position. Tuner, key and tempo also appear above it.','Keep the useful tuning row. Expand strings on demand. Give the three first-visit shortcuts and Practice the strongest positions. On return, use these slots for pins and recent work.','Keep direct access to tuning, all six original shortcuts through the directory, and Practice even with eight pins.']
};
let job='catalogue',current=false;
function update(){
document.querySelectorAll('[data-job]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.job===job));
document.querySelectorAll('[data-ver]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.ver==='now')===current));
const n=notes[job];$('task').textContent=n[0];$('now').textContent=n[1];$('idea').textContent=n[2];$('goal').textContent=n[3];
$('demo').innerHTML=current?'<img alt="Current '+job+'" src="'+frames.small[job]+'">':'<div class="trial '+job+'">'+mock[job]+'</div>'+(job==='catalogue'?'':'<div class="places">'+['Fretboard','Library','Home','Tools','Jam'].map(t=>t.toLowerCase()===job?'<b>'+t+'</b>':'<span>'+t+'</span>').join('')+'</div>');
$('legend').textContent=current?'Current app · 320 × 568':'Proposed layout · 320 × 568 · static study'
}
document.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{job=b.dataset.job;update()});document.querySelectorAll('[data-ver]').forEach(b=>b.onclick=()=>{current=b.dataset.ver==='now';update()});update();
