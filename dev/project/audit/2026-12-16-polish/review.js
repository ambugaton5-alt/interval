const $=id=>document.getElementById(id),root=$('main')
let player=new Audio(),generation=0
function quiet(){
 generation++;player.pause();player.removeAttribute('src');player.onended=null
 if($('notice'))$('notice').textContent=''
}
function play(track){
 quiet();let g=generation
 let queue=[track].flat()
 function next(){
 if(g!==generation)return
 if(!queue.length){quiet();return}
 let name=queue.shift();player.src=media['plates/'+name+'.wav']
 player.onended=next
 if($('notice'))$('notice').textContent='Playing'
 player.play().catch(()=>{if(g===generation&&$('notice'))$('notice').textContent='Tap Replay or open in a browser with audio enabled.'})
 }next()
}
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function fig(path,caption,description=caption){
 return `<figure><button class="image" aria-label="Enlarge ${esc(description)}" onclick="zoom(this)"><img loading="lazy" alt="${esc(description)}" src="${media[path]}"></button><figcaption>${esc(caption)}</figcaption></figure>`
}
function zoom(el){
 let img=$('full');img.src=el.firstElementChild.src;img.alt=el.firstElementChild.alt;img.style.width='100%';$('viewer').showModal();$('viewer').scrollTop=0
}
$('full').onclick=e=>e.target.style.width=e.target.style.width==='100%'?'max-content':'100%'
function review(){return `
<div class="hero"><div>
<div class="kicker">16 December 2026 · Listening review</div>
<h1>Follow the note that moves</h1>
<p class="lead">Play F and F minor. Hear A fall to A♭ while F and C ring in both chords. Then follow the A♭ down to G as the band comes home.</p>
<div class="flex"><button class="primary" onclick="play('chords')">▶  F to Fm</button><button onclick="play('line')">▶  A – A♭ – G</button><button onclick="quiet()">Stop</button></div>
<small id="notice" role="status"></small>
<p>This is where Interval earns another chorus. The same small movement is a sound, a shape and a phrase I can use. I’d keep the matched guitar grips, the quiet start and the freedom to leave the lesson and play.</p>
<a href="#circle" class="btn primary">Try the Circle study →</a>
</div>${fig('plates/412-light-library-practice.jpg','Current Practice · 412 × 749. Tap any capture to enlarge.')}</div>
<section class="section"><h2>Three changes worth making first</h2>
<div class="trio">
<article><div class="kicker">01 · Music</div><h3>Put the line under my fingers</h3><p>On high-G ukulele the grips sound A4 and A♭4. Hear line gives me A3, A♭3 and G3. All three are below the lowest string. Keep the guitar version. Check the line against each instrument before inviting a player to copy it.</p><a href="#work-0">Hear and verify the change →</a></article>
<article><div class="kicker">02 · Reach</div><h3>Keep my next tap clear</h3><p>Undo restores F, but the explanation of Fm stays over six choices. On a sideways phone I can see the Circle controls and barely the rim. Give the musical object and the next action room first.</p><a href="#views">Compare five tools →</a></article>
<article><div class="kicker">03 · Trust</div><h3>Take me where the words say</h3><p>“Routine” finds Practice. “Practice” opens Tools. “Buzzing” takes me to two different articles depending on where I search. In one lesson I’m told to press Start beside a chart that has no Start.</p><a href="#work-2">Follow the wrong turns →</a></article>
</div></section>
<section class="section grid"><div><h3>What I’d protect</h3><p>The band advanced from C to G during a Library lookup. The same song and muted guitar were waiting on return. A separately kept chord sketch survived a failed save, retry and reload. Keep those promises while polishing the details.</p></div><div><h3>For your review</h3><p>Try Current and Hear change at C → G, then F♯ → D♭. Should a tap play the chord or the two notes that change? I’d try the two notes with a separate chord button. You can keep the current tap, combine the two ideas or suggest a different gesture. The order of work is open too.</p><a href="#work">Read the proposed order →</a></div></section>
<p class="small">${cards.length} reviews · 110 screen checks · 141 historical records · Local app ff167e785f0d in Chrome. No lighting changes or implementation. <a href="#proof">Evidence and limits</a></p>`}
function toolList(){
return `<div class="kicker">Field notes · ${cards.length} reviews</div><h1>Tools and places</h1><p class="lead">Choose a task to see the screen, what happened, how it compares and what I would keep.</p>
<label for="find">Filter by tool or task </label><input id="find" type="search" placeholder="Try chord or ukulele">
<div id="found" class="small" role="status"></div>
${[...new Set(cards.map(x=>x.group))].map(g=>`<section class="section"><h3>${g}</h3><div class="grid list">${cards.map((x,i)=>x.group!==g?'':`<a href="#tool-${i}" data-i="${i}">${esc(x.name)} <span>${esc(x.verdict)} ›</span></a>`).join('')}</div></section>`).join('')}`}
function detail(i){
 let c=cards[i]
 return `<a href="#tools">← Tools and places</a> <span class="small"> · ${c.group} / ${i+1} of ${cards.length}</span>
 <h2>${esc(c.name)}</h2>
 <div class="detail">
 ${fig(c.image,'Current build · Enlarge for detail',c.name)}
 <div>
 <div class="kicker">${esc(c.verdict)} · My recommendation</div>
 <p class="lead">${esc(c.change)}</p>
 <div class="kicker">Tasks</div><ol>${c.tasks.map(t=>'<li>'+esc(t)+'</li>').join('')}</ol>
 <dl>${[['What happened',c.observed],['Keep',c.protect],['Where I hesitated',c.friction],['Comparison',c.rival],['How to check',c.test]].map(([a,b])=>`<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>
 ${c.name==='Circle of fifths'?'<a class="btn primary" href="#circle">Try the comparison →</a>':''}
 <p class="kicker">Sources · 16 December 2026</p>${c.sources.map(s=>`<p class="small"><a target="_blank" rel="noreferrer" href="${esc(s.url)}">${esc(s.title)}</a> · ${esc(s.method)}</p>`).join('')}
 </div></div>
 <div class="section flex"><a class="btn" href="#tool-${(i+cards.length-1)%cards.length}">Previous</a><a class="btn" href="#tools">All tools</a><a class="btn" href="#tool-${(i+1)%cards.length}">Next · ${esc(cards[(i+1)%cards.length].name)} →</a></div>`
}
function visual(){
let a=[['Circle','plates/circle.jpg','Put the changing note above the wheel. Move Tension arrows into the existing menu.'],['Tuner','reference/tuner.jpg','Keep the pitch and direction together. Leave the input state and way out in sight.'],['Pulse','reference/pulse.jpg','Keep the beat, tempo and Stop within one glance. Let subdivisions take the next line.'],['Compare chords','reference/compare.jpg','Keep the two grips aligned. Bring the Practice link up beside the explanation.'],['Jam','jam/play.jpg','Keep Now and Next. Give the current chord, upcoming change and Stop priority over secondary actions.']]
return `<div class="kicker">Same phone · 412 × 749</div><h1>Room for the music</h1><p class="lead">Compare already shows the difference at playing distance. On the Circle the explanation comes after the part I need to see.</p>
<p>These are current screens. The notes underneath are proposals. Keep the existing paper, type, materials and lighting in every case.</p>
<div class="strip">${a.map(([name,path,note])=>`<div><h3>${name}</h3>${fig(path,note,name)}</div>`).join('')}</div>
<section class="section"><h2>Check the same task at another size</h2>
<div class="flex">
<select aria-label="Screen" id="width">${[[808,325],[412,749],[3440,1440],[360,640],[1366,768]].map(([w,h])=>`<option value="${w}">${w} × ${h}</option>`).join('')}</select>
<select id="theme" aria-label="Theme"><option value="light">Day</option><option value="dark">Night</option></select>
<select id="pair" aria-label="Task"><option value="fretboard-keys">Circle</option><option value="practice-compare">Compare chords</option><option value="library-practice">Practice</option><option value="jam">Jam</option></select>
</div><div class="section" id="screen"></div></section>`
}
function order(){
return `<div class="kicker">Proposed order · No roadmap edits</div><h1>What I’d do next</h1>
<p class="lead">Keep R0 safeguards and the R1 passage first. Prove each repair in the musician’s hands before broadening it to another tool.</p>
<p>The first three address the clearest interruptions. The rest follow the passage into recovery, writing and rehearsal. Sizes describe how much work each change involves. Keep the existing roadmap order.</p>
${jobs.map(([title,kind,why,effort,check,proof,photo],i)=>`<details id="job${i}"><summary><span>0${i+1}</span>${title}</summary><div class="grid"><div><div class="kicker">${kind}</div><p>${why}</p><p class="small">${effort}</p><b>Close when</b><p>${check}</p><p class="small">Evidence · ${proof}</p></div><div>${fig(photo,'Current evidence',title)}</div></div></details>`).join('')}
<section class="section"><h3>What stays in its lane</h3><p>Keep the scheduled sound, band and original music reviews. Treat the tool pages as supporting observations. Only this list proposes priorities. The Circle is an interaction trial. It does not move ahead of musical reliability or commit another tool to its layout. No lighting work, added destinations, broad rebuild or removal of a working tool is proposed. Keep old links and protect player versions.</p>
<p><a href="#history">Look up earlier findings →</a></p></section>`
}
function historyView(){
return `<div class="kicker">Earlier work · 141 records</div><h1>What still holds</h1>
<p>Each status applies to the specific observation or decision. A resolved row does not certify an entire release check. Unverified includes incomplete evidence. F16 labels identify the previously unnumbered fretboard findings. D numbers here refer to the action register.</p>
<div class="flex"><input type="search" id="query" aria-label="Find earlier finding" placeholder="ID, topic or evidence"><select id="status" aria-label="Status"><option value="">All statuses</option>${['reproduced','resolved','duplicate','superseded','unverified'].map(s=>'<option value="'+s+'">'+s+' · '+ledger.filter(r=>r.status===s).length+'</option>').join('')}</select></div><p id="matches" role="status"></p><div id="records"></div>`
}
function route(){
quiet();root.onkeydown=null;let [area,num]=location.hash.slice(1).split('-');document.body.className=''
if(area==='circle')study()
else root.innerHTML=area==='tools'?toolList():area==='tool'&&cards[+num]?detail(+num):area==='views'?visual():area==='work'?order():area==='history'?historyView():area==='proof'?proof():review()
document.querySelectorAll('nav a').forEach(el=>{if(el.hash==='#'+(area==='tool'?'tools':area||'review'))el.setAttribute('aria-current','page');else el.removeAttribute('aria-current')})
if(area==='tools')$('find').oninput=()=>{let n=0;document.querySelectorAll('[data-i]').forEach(a=>{let c=cards[+a.dataset.i];a.hidden=![c.name,c.group,...c.tasks].join(' ').toLowerCase().includes($('find').value.trim().toLowerCase());if(!a.hidden)n++});$('found').textContent=n+' matches'}
if(area==='views'){let f=()=>{$('screen').innerHTML=fig('plates/'+[$('width').value,$('theme').value,$('pair').value].join('-')+'.jpg','Current layout · Select to enlarge, then tap again for original size.')};for(let id of ['width','theme','pair'])$(id).onchange=f;f()}
if(area==='history'){let f=()=>{let a=ledger.filter(r=>(!$('status').value||r.status===$('status').value)&&Object.values(r).join(' ').toLowerCase().includes($('query').value.toLowerCase().trim()));$('matches').textContent=a.length+' records';$('records').innerHTML=a.map(r=>`<details><summary><span>${esc(r.id)} · ${esc(r.status)}</span>${esc(r.title)}</summary><p>${esc(r.reason)}</p><small>Evidence file · ${esc(r.evidence)}</small></details>`).join('')};$('query').oninput=$('status').onchange=f;f()}
window.scrollTo(0,0);root.focus({preventScroll:true})
if(area==='work'&&$('job'+num)){let el=$('job'+num);el.open=true;el.scrollIntoView()}
}
window.addEventListener('hashchange',route);route()
