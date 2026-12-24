// Run with Node and Playwright available. Print the lesson with Interval’s own Folio fonts.
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const at = p => path.join(__dirname,p);
const lesson = fs.readFileSync(at('readings/LX-LASTNOTE.md'),'utf8').split(/\r?\n/);
const target = at('output/pdf/Last-note.pdf');
const fontDir = at('../../../../fonts');
const fonts = ['newsreader-normal','newsreader-italic','instrument-normal','accidentals-normal'].map((id,i)=>{
  const src = path.join(fontDir,fs.readdirSync(fontDir).find(n=>n.startsWith('folio-'+id+'-')));
  return '@font-face{font-family:'+['News','News','Sans','Signs'][i]+';font-weight:'+(i===3?'400':'200 800')+';font-style:'+(i===1?'italic':'normal')+';src:url(data:font/woff2;base64,'+fs.readFileSync(src).toString('base64')+') format("woff2")}';
}).join('\n');
const pick = token => {
  const raw=lesson.find(l=>l.startsWith(token));
  if (!raw)throw Error('Lesson changed at '+token);
  return raw.replace(/^(\?\? |> |\d+\. )/,'').replace(/\*\*(.*?)\*\*/g,'<b>$1</b>');
};
const charts = lesson.filter(l=>l.startsWith('[[tool chords ')).map(row=>row.match(/chords="(.*?)"/)[1].split(','));
function box(raw){
  const [name,frets,fingers]=raw.split(/[:/]/);
  let d='';
  for(let i=0;i<=3;i++)d+='<path d="M8 '+(19+i*20)+' h90" stroke="currentColor" stroke-width="'+(i?1:3)+'"/>';
  [...frets].forEach((v,i)=>{
    const x=8+i*18, y=9+20*Number(v);
    d+='<path d="M'+x+' 19v60" stroke="currentColor" stroke-width="'+(1.7-i*.2)+'"/>';
    if(v==='x')d+='<path d="M'+(x-3.4)+' 4l6.8 6.8m-6.8 0l6.8-6.8" stroke="currentColor" stroke-width="1.6"/>';
    else if(v==='0')d+='<circle cx="'+x+'" cy="7" r="3.5" fill="none" stroke="currentColor" stroke-width="1.7"/>';
    else {
      d+='<circle cx="'+x+'" cy="'+y+'" r="8.5" fill="'+(i===(name.startsWith('A')?4:5)?'#9a4428':'#165245')+'"/>';
      if(fingers)d+='<text x="'+x+'" y="'+(y+4)+'" text-anchor="middle" font-family="Sans" font-weight="700" font-size="11" fill="white">'+fingers[i]+'</text>';
    }
  });
  return '<div class="grip"><b>'+name+'</b><svg viewBox="-2 0 110 83">'+d+'</svg></div>';
}
function grips(n) {
  return '<div class="grips">'+charts[n].map(box).join('')+'</div><div class="key">× quiet &nbsp; ○ open &nbsp; · &nbsp; '+(n?'Thick to thin, left to right':'1 index, 2 middle, 3 ring, 4 little')+'</div>';
}
function beats(){
  return '<div class="beats">'+['D','A','G','D'].map((name,i)=>'<div><strong>'+name+'</strong><span>1 &nbsp; 2 &nbsp; 3 &nbsp; '+(i%2?'4':'<b>4</b>')+'</span></div>').join('')+'</div>';
}
const brand='<svg width="27" height="27" viewBox="0 0 32 32"><g stroke="currentColor" stroke-width="1.7"><path d="M2 8h28M2 16h28M2 24h28"/><circle fill="currentColor" cx="9" cy="24" r="4"/><circle fill="var(--paper)" cx="22" cy="8" r="4"/></g></svg> Interval';
const pages = [
  ['Listen',`<div class="cover">
  <small>Guitar &nbsp; / &nbsp; Chords &amp; harmony</small>
  <h1>How late can<br>the last note be?</h1>
  <p>Play the two takes at the start of the companion video. Tap the table when the last low note comes in.</p>
  <aside>Which time does the high note move <i>after</i> your tap?</aside>
  <p>If the bass is hard to hear, tap when the picking turns into a strum.</p>
  </div>
  <div class="end">No guitar handy? You can sing the whole lesson on one word.</div>`],
  ['Sing',`<h2>Sing one word</h2>
  <p><b>Take two.</b> The bass arrives on beat 1 both times. The tune lands with it on the first take and a beat later on the second.</p>
  <p>${pick('Try **Take two')}</p>
  <div class="line"><div>D</div><div>E</div><div>G<span>stay</span></div><div>F♯<span>↓</span></div></div>
  <p>Now sing that G right through the change of chord. When would you come down?</p>
  <aside>${pick('I’d sing it twice.')}</aside>`],
  ['Play',`<h2>Keep one string ringing</h2>
  <p class="fine">Standard tuning. Thick to thin, left to right.</p>
  ${grips(0)}
  <div class="steps">
  <p>${pick('1. Make G.')}</p>
  <p>Keep ring and little fingers down. Ease off the thick strings to quiet them. Move your index to string 3, fret 2. On <b>one</b>, brush strings 4, 3 and 2 so the old G keeps ringing.</p>
  <p>Set your middle finger on string 1, fret 2, behind your little finger. On <b>two</b>, lift just the little finger and pick string 1.</p></div>
  <div class="end">${pick('If the high note')}</div>`],
  ['Listen',`<h2>What changed?</h2>
  <p>${pick('That high G gives')}</p>
  <p>Pick the two thinnest strings together, with your little finger down and then off. Which note stays put?</p>
  <div class="table"><div>String 1</div><b>G</b><span>falls to</span><b>F♯</b><div>String 2</div><b>D</b><span>stays on</span><b>D</b></div>
  <p>${pick('String 2 gives')}</p>
  <aside>${pick('That’s a **4')}</aside>`],
  ['Choose',`<h2>One fret or two?</h2>
  <p>${pick('**Dsus4** names')}</p>
  <p>Keep Dsus4 ringing. How far would you have to lower that G to end on D minor?</p>
  <div class="table"><div>One fret</div><b>F♯</b><span>gives</span><b>D</b><div>Two frets</div><b>F</b><span>gives</span><b>Dm</b></div>
  <p>Both chords share D and A. The third tells you which one it is. F♯ makes it major. F makes it minor.</p>
  <p>Brush strings 4, 3 and 2 of D to leave out the third. Sing “stay” down to F.</p>
  <div class="end">If I played a full D major on beat 1, I’d give away your ending before you’d sung it.</div>`],
  ['Play',`<h2>Try it on string 2</h2>
  <p>${pick('Play D. Keep')}</p>
  ${grips(1)}
  <p>${pick('?? Fret 2.')}</p>
  <aside>${pick('> You can give')}</aside>
  <div class="end">When the guitar plays both “stays”, count four to a bar. Which “stay” lasts longer?</div>`],
  ['Duet',`<h2>Two chances to<br>sing “stay”</h2>
  <p>${pick('?? The second.')}</p>
  ${beats()}
  <p>Sing or play both “stays”. Come in on each marked four.</p>
  <div class="bars"><p><b>Bar 1.</b> Play string 2 at fret 3. Keep the D ringing into the A bar. Drop to fret 2 when you choose.</p>
  <p><b>Bar 3.</b> Repeat on string 1. This time G falls to F♯ over the last D.</p></div>
  <aside>${pick('Tomorrow, give')}</aside>`]
];
const css=`
${fonts}
:root{--ink:#23332d;--rust:#984329;--leaf:#185042;--paper:#faf6ed;--rule:#cec3ae}
*{box-sizing:border-box}
@page{size:432px 768px;margin:0}
body{margin:0;font:425 21.5px/1.34 Signs,News;color:var(--ink);print-color-adjust:exact}
section{width:432px;height:768px;padding:24px 27px 24px;display:flex;flex-direction:column;background:var(--paper);break-after:page}
section:last-child{break-after:auto}
header,footer,header strong{display:flex;align-items:center;justify-content:space-between}
header{border-bottom:1px solid var(--rule);padding-bottom:12px;margin-bottom:24px}
header strong{font:590 25px/1 News;letter-spacing:-.8px;gap:6px;color:var(--leaf)}
header svg{margin-top:-4px}
small,footer{font:680 12.5px/1.28 Sans;text-transform:uppercase;letter-spacing:1.55px;color:var(--rust)}
footer{padding-top:10px;border-top:1px solid var(--rule);color:var(--leaf);margin-top:auto;font-size:11.4px}
h1,h2,p,aside{margin:0 0 15px}
h1,h2{font-weight:540;letter-spacing:-1.2px;line-height:1.04}
h2{font-size:37px}
.cover{font-size:23px;margin-top:24px}
h1{font-size:54px;margin-top:18px;margin-bottom:28px;letter-spacing:-1.9px}
p,aside,.end{text-wrap:pretty}
aside{font:450 italic 24.5px/1.23 Signs,News;border-left:3px solid var(--rust);padding-left:16px;color:var(--leaf);margin-top:4px}
aside i{font-weight:680}
b{font-weight:675}
.end,.fine,.key{font:520 17px/1.35 Signs,Sans;color:#495849}
.end{border-top:1px solid var(--rule);padding-top:13px;margin-bottom:16px}
.line,.table,.beats{background:#173f35;color:#fffaf0;padding:15px 10px;border-radius:10px;margin:2px 0 20px}
.line,.beats{display:flex;align-items:center;justify-content:space-around;text-align:center}
.line div{height:52px;font-size:32px}
.line span{display:block;color:#f5d8a5;font:600 16px/1 Sans}
.line div:nth-child(3),.line div:last-child{color:#f5d8a5}
.table{display:grid;grid-template-columns:1.4fr .65fr 1fr .75fr;text-align:center;align-items:center;font:560 17px/1.4 Sans;row-gap:9px}
.table b{font:570 27px/1.15 Signs,News;color:#f5d8a5}
.table span{font:500 15.5px/1.25 Sans}
.grips{display:flex;justify-content:center;gap:19px;margin:6px 0 4px}
.grip{text-align:center;width:110px;color:var(--leaf);font:620 20px/1.2 Sans}
.grip svg{display:block;width:100%;margin-top:5px}
.key{font-size:15.5px;text-align:center;margin-bottom:14px}
section:nth-child(n+3) main{font-size:20px;line-height:1.29}
section:nth-child(n+3) aside{font-size:22px}
.steps{font-size:19.6px;line-height:1.27}
.steps p{margin-bottom:12px}
.beats strong{display:block;font-size:26px;font-weight:560}
.beats span{font:500 15px/1.5 Sans}
.beats b{color:#21392f;background:#efce99;padding:2px 4px;border-radius:4px}
.bars{font-size:20px}
`;
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try {
  const p=await browser.newPage({viewport:{width:432,height:768}});
  await p.setContent('<!doctype html><html lang="en"><meta charset="utf-8"><title>How late can the last note be? · Interval</title><style>'+css+'</style><body>'+
    pages.map(([label,body],i)=>'<section><header><strong>'+brand+'</strong><small>'+label+'</small></header><main>'+body+'</main><footer>Interval &nbsp; / &nbsp; Guitar<span>0'+(i+1)+' &nbsp; / &nbsp; 07</span></footer></section>').join('')+'</body></html>');
  await p.evaluate(()=>document.fonts.ready);
  const clear=await p.evaluate(()=>Array.from(document.querySelectorAll('section'),s=>Math.floor(s.getBoundingClientRect().bottom-s.querySelector('main').getBoundingClientRect().bottom-52)));
  console.log('Vertical clearance',clear);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  await p.pdf({path:target,preferCSSPageSize:true,printBackground:true,tagged:true});
  if (Math.min(...clear)<0)throw Error('Overflow');
} finally { await browser.close(); }
})();
