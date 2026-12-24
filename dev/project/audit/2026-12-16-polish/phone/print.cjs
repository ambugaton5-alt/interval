const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),{chromium}=require('playwright')
process.chdir(__dirname)
const track = [[0,'up7'],[3,'near'],[6,'down6'],[9,'back'],[12,'rise'],[15,'four'],[22,'chords'],[27,'line']]
let mix=Buffer.alloc(44+31*48000)
for(let [sec,file] of track){
 let data=fs.readFileSync('../plates/'+file+'.wav')
 if(data.readUInt32LE(24)!==24000||data.readUInt16LE(22)!==1||data.readUInt16LE(34)!==16)throw Error(file)
 if(!sec)data.copy(mix,0,0,44)
 data.copy(mix,44+sec*48000,44)
}
mix.writeUInt32LE(mix.length-8,4);mix.writeUInt32LE(mix.length-44,40)
fs.writeFileSync('Interval - Listen.wav',mix)
;(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--mute-audio']})
try{
const p=await b.newPage({viewport:{width:480,height:910},offline:true})
await p.goto(pathToFileURL(path.resolve('../index.html')).href)
await p.evaluate(async()=>{
const source=media
document.title='Interval · Follow the note that moves'
document.querySelector('style').textContent=document.querySelector('style').textContent.split(':root')[0]+`
@page{size:480px 910px;margin:0}
*{box-sizing:border-box}body{margin:0;color:#1d2929;background:#faf9f5;font:17px/1.33 Instrument,Arial,sans-serif}
article{position:relative;break-after:page;height:909px;padding:26px 27px 0}article:last-child{break-after:auto}
header,footer{display:flex;align-items:center;justify-content:space-between;color:#205a50;font-weight:620;font-size:13px;letter-spacing:.065em;text-transform:uppercase}
header{padding-bottom:10px;border-bottom:1px solid #abb5ad;margin-bottom:21px}footer{position:absolute;bottom:19px;left:27px;right:27px;border-top:1px solid #abb5ad;padding-top:10px}
section{display:flow-root}h1,h2,h3{font:540 2em/1.03 Newsreader,Georgia,serif;margin:0 0 .38em}h1{font-size:2.9em}h3{font-size:1.4em}
p{margin:.35em 0 .75em}b{font-weight:650;color:#10584d}a{color:#125847}strong{color:#953516}
.intro{font:500 1.32em/1.16 Newsreader,Georgia,serif;margin:.6em 0 .74em}img{display:block;max-width:100%;max-height:260px;margin:auto}
small{display:block;font-size:.85em;color:#435752;margin-top:.5em}aside{display:grid;grid-template-columns:33% 1fr;gap:16px;align-items:center;margin:1em 0}aside img{max-height:238px}
aside p{margin:.5em 0}aside b{display:block;margin-top:.45em}hr{border:0;border-top:1px solid #abb5ad;margin:1.1em 0}table{width:100%;font-size:1em}td{border-bottom:1px solid #c1ccc9;padding:.34em 0}td:first-child{width:21%;color:#125847;font-weight:650}
`
let pages=[]
function page(label,body){pages.push('<article><header>Interval <span>'+label+'</span></header><section>'+body+'</section><footer>16 Dec 2026 · Private review<span>'+String(pages.length+1).padStart(2,'0')+'</span></footer></article>')}
function photo(src){if(!source[src])throw Error(src);return '<img src="'+source[src]+'">'}
page('Listening review',`<h1>Follow the note<br>that moves</h1><p class="intro">Play F and F minor. A falls to A♭ while F and C stay put. When the band comes home, follow that A♭ down to G.</p>
<aside>${photo('plates/412-light-library-practice.jpg')}<div><h3>What to keep</h3>The grips show what to do. The isolated notes tell you what to listen for. The quiet entrance leaves space to try it with the band. That is the moment I wanted another chorus.</div></aside>
<h3>My first three priorities</h3><p><b>01</b> Give a high-G ukulele player a phrase they can copy on their strings.</p><p><b>02</b> Keep the next chord within reach after Undo.</p><p><b>03</b> Make search results, instructions and note markings agree with the music.</p><hr>
<p><b>02</b> &nbsp; Circle listening guide<br><b>03–10</b> &nbsp; Proposed order of work<br><b>11–53</b> &nbsp; The 43 tool reviews<br><b>54</b> &nbsp; Evidence and open questions</p>`)
page('Circle of fifths',`<h2>Which C sounds closer?</h2><p class="intro">Start the companion track. Listen for the same B twice. Which C feels like the next note?</p>
<aside style="grid-template-columns:43% 1fr">${photo('plates/wheelkey6.png')}<div><b>Current</b><p>B4 drops to C4. The jump spans eleven frets.</p><b>Hear change</b><p>B4 rises to C5. On the high E string, play frets 7 and 8.</p></div></aside>
<table>${[['0:00','F♯ to D♭ · current B down to C'],['0:03','Same turn · closer C'],['0:06','Reverse · current C up to B'],['0:09','Reverse · closer B'],['0:12','C to G · hear F become F♯'],['0:15','Four chords · C, F, G, C'],['0:22','Two guitar grips · F and F minor'],['0:27','Follow the line · A, A♭, G']].map(([t,s])=>'<tr><td>'+t+'</td><td>'+s+'</td></tr>').join('')}</table>
<p><b>My pick</b> &nbsp; Try the closer notes. A neighbouring tap could play that change, with a separate button for the chord. Or keep chord taps and give the arrows the closer pair.</p><small>Same app sound and wheel. The closer pair changes one octave. Use circle.html to try both controls.</small>`)
jobs.forEach(([name,kind,why,risk,check,ref,img],i)=>page('Priority 0'+(i+1)+' / 08',`<h2>${name}</h2><p><strong>${kind}</strong></p><p>${why.replace(/<button.*?<\/button>|<a .*?<\/a>\./g,'')}</p>${photo(img)}<p><b>Scope and risk</b><br>${risk}</p><p><b>How to check</b><br>${check}</p><small>${ref}</small>`))
cards.forEach((c,i)=>page('Review '+(i+1)+' / 43',`<h2>${esc(c.name)}</h2><p class="intro"><strong>${c.verdict}</strong> · ${esc(c.change)}</p><aside>${photo(c.image)}<div><b>Try this</b>${c.tasks.map(t=>'<p>'+esc(t)+'</p>').join('')}</div></aside>${[['What happened',c.observed],['Protect',c.protect],['Friction',c.friction],['Comparison',c.rival],['How to check',c.test]].map(([k,v])=>'<p><b>'+k+'</b> &nbsp;'+esc(v)+'</p>').join('')}<small>${c.sources.map(s=>'<a href="'+esc(s.url)+'">'+esc(s.title)+'</a> · '+esc(s.method)).join('<br>')}</small>`))
page('Evidence',`<h2>What the checks establish</h2><p class="intro">The app can carry a musical idea from the neck into a song. We still need to see whether a beginner finds that path independently.</p>
<p><b>Screen coverage</b> &nbsp; 11 destinations in day and night at 412 × 749, 808 × 325, 3440 × 1440, 360 × 640 and 1366 × 768. These 110 observations used the existing fallback and reduced motion. Other runs checked normal and High graphics.</p>
<p><b>Instrument checks</b> &nbsp; Guitar, ukulele in high and low G, bass and banjo. The Am to F ukulele example matches the grips. The separate Practice line falls below high-G range.</p>
<p><b>History</b> &nbsp; Of 141 earlier records, 24 reproduced, 29 were resolved, 14 superseded, 22 duplicates and 52 unverified. The searchable records and tests are in the interactive report.</p>
<p><b>Still open</b> &nbsp; Device reach, screen reader use, microphone accuracy, long sessions and full offline playback. Comparisons include direct use and reading. Forum remarks describe individual players.</p>
<p><b>Build</b> &nbsp; Local page ff167e785f0d on Windows in Chrome 158. A later sound update changed 11 files. These timings and mono recordings belong to the earlier build.</p>
<hr><p>No app or lighting changes. The Circle study is a private comparison. All decisions remain open for review.</p>`)
document.body.innerHTML=pages.join('')
await Promise.all([...document.images].map(i=>i.decode()));await document.fonts.ready
for(let s of document.querySelectorAll('section')){
 let n=18
 do{s.style.fontSize=n+'px';n-=.2}while(s.offsetHeight>775&&n>11)
}
})
console.log(await p.evaluate(()=>[document.querySelectorAll('article').length,Math.min(...[...document.querySelectorAll('section')].map(s=>parseFloat(s.style.fontSize))),[...document.querySelectorAll('section')].filter(s=>s.offsetHeight>775||s.scrollWidth>s.clientWidth+1).map(s=>s.innerText.slice(0,42))]))
await p.pdf({path:'Interval - Phone review.pdf',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true})
}finally{await b.close()}
})()
