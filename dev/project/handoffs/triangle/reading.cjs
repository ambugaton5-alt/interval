// Run with Node and Playwright available. Print the lesson with Interval’s own Folio fonts.
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const at = p => path.join(__dirname,p);
const lesson = fs.readFileSync(at('readings/LX-TRIANGLE.md'),'utf8').split(/\r?\n/);
const target = at('output/pdf/Triangle.pdf');
const fontDir = at('../../../../fonts');
const fonts = ['newsreader-normal','newsreader-italic','instrument-normal','accidentals-normal'].map((id,i)=>{
  const src = path.join(fontDir,fs.readdirSync(fontDir).find(n=>n.startsWith('folio-'+id+'-')));
  return '@font-face{font-family:'+['News','News','Sans','Signs'][i]+';font-weight:'+(i===3?'400':'200 800')+';font-style:'+(i===1?'italic':'normal')+';src:url(data:font/woff2;base64,'+fs.readFileSync(src).toString('base64')+') format("woff2")}';
}).join('\n');
const brand='<svg width="27" height="27" viewBox="0 0 32 32"><g stroke="currentColor" stroke-width="1.7"><path d="M2 8h28M2 16h28M2 24h28"/><circle fill="currentColor" cx="9" cy="24" r="4"/><circle fill="var(--paper)" cx="22" cy="8" r="4"/></g></svg> Interval';
// Show the same four untransposed string pitches on every grip, including the quiet string.
const strings=['D','G','B','E'];
const open=[50,55,59,64];
const notes=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const leaf='#195040', rust='#9c4128', cream='#faf6ed', grey='#6e756c';
const txt=(x,y,t,size=16,color=leaf,weight=620)=>'<text x="'+x+'" y="'+y+'" font-family="Signs,Sans" font-weight="'+weight+'" fill="'+color+'" font-size="'+size+'" text-anchor="middle">'+t+'</text>';
const line=(x,y,a,b,c,w=1)=>'<path d="M'+x+' '+y+'L'+a+' '+b+'" stroke="'+c+'" stroke-width="'+w+'"/>';
const dot=(x,y,r,c,stroke=c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="1.6"/>';
function grip(label,frets,show='number'){
  const start=Math.max(1,Math.max(...[...frets].filter(f=>f!=='x').map(Number))-2);
  const x=k=>39+40*k, y=n=>61+31*(n-start);
  let d='';
  for(let f=start;f<start+3;f++){
    d+=line(39,y(f)-15.5,159,y(f)-15.5,f===1?leaf:grey,f===1?3:1);
    d+=txt(13,y(f)+5,f,15,grey);
  }
  d+=line(39,138.5,159,138.5,grey);
  [...frets].forEach((v,k)=>{
    const c=v==='x'?'#89877f':leaf;
    d+=txt(x(k),show==='open'?5:17,strings[k],17,c);
    d+=line(x(k),45.5,x(k),138.5,c,2.2-k*.42);
    if(v==='x')d+=txt(x(k),37,'×',19,c);
  });
  const active=[...frets].flatMap((v,i)=>v==='x'?[]:[{x:x(i),y:y(+v),f:v}]);
  d+='<polygon fill="#98432914" stroke="'+rust+'" stroke-width="2" stroke-linejoin="round" points="'+active.map(p=>p.x+','+p.y).join(' ')+'"/>';
  active.forEach((p,i)=>{
    const c=i===1?rust:leaf;
    d+=dot(p.x,p.y,13.4,p.f==='0'?cream:c,c);
    d+=txt(p.x,p.y+5.5,p.f,15.3,p.f==='0'?c:cream);
  });
  return '<div class="grip"><b>'+label+'</b><svg viewBox="'+(show==='open'?'0 -14 180 158':'0 0 180 144')+'">'+d+'</svg></div>';
}
function both(a,b){return '<div class="pair">'+a+b+'</div>'}
// Equal sounding pitches share columns, not fret numbers.
function ruler(index,hide=false){
  const gap=open[index+1]-open[index], x=n=>68+41*n;
  let d='';
  for(let n of [gap,7]){
    const c=n===7?rust:leaf;
    d+='<rect x="'+(x(n)-18)+'" y="25" width="36" height="112" rx="18" fill="'+(n===7?'#f2d8c7':'#d5e6d9')+'"/>';
    d+=txt(x(n),18,notes[(open[index]+n)%12],19,c);
    d+=line(x(n),53,x(n),107,c,1.8);
  }
  for(let i=0;i<2;i++){
    const offset=i?gap:0,y=49+i*64;
    d+=txt(18,y+6,strings[index+i],21);
    d+=line(x(offset),y,x(7),y,grey,2);
    for(let n=offset;n<=7;n++){
      const c=n===7?rust:n===gap?leaf:'#b1b0a0';
      d+=dot(x(n),y,14,n===7||n===gap?c:cream,c);
      d+=txt(x(n),y+6,hide&&n===7&&i?'?':n-offset,17,n===7||n===gap?cream:grey);
    }
  }
  if(!hide)d+=txt((x(gap)+x(7))/2,87,'+'+(7-gap),17);
  return '<div class="ruler"><svg viewBox="0 0 378 142">'+d+'</svg></div>';
}
const top=grip('The line','777x'), neck=grip('The triangle','x232');
const source=lesson.find(l=>l.includes('https://')).split(' | ')[1].replace('"','');
const pages=[
 ['Listen',`<h1>Why is D<br>a triangle?</h1>
 <p>Three notes of a D chord. Now I’ll change strings for all three.</p>
 ${both(top,neck)}
 <div class="key">Standard tuning. Dots show frets. Skip ×.<br>The E on the right is the thinnest string.</div>
 <p>Play the video. Follow the dots from thick to thin, left to right.</p>
 <aside>Which note changes pitch, the first, the middle or the last?</aside>`],
 ['Match',`<h2>The guitar repeats itself</h2>
 <p>I owe you a fourth choice. <b>None of them.</b> A, D, F♯ both times, at exactly the same heights. A thicker string can give the very same note a rounder sound.</p>
 <p>Try the first pair. Pick the D string at fret 5, then the open G string. Can you sing one steady note over both?</p>
 ${ruler(0)}
 <div class="key">0 is an open string. Read frets from left to right.</div>
 <p>Fret 5 on the D string lines up with fret 0 on the G string. Both give you G.</p>
 <aside>Start at that G and count two frets to the right on each string. Both give you A.</aside>`],
 ['Predict',`<h2>So why isn’t it<br>a line again?</h2>
 <p>Going one string across took the first dot from fret 7 to fret 2. So the next dot ought to go to fret 2 as well. I’d have bought it.</p>
 <p>Try the G string at fret 4. It already matches the next open string, B.</p>
 ${ruler(1,true)}
 <div class="key">Find the two B notes, then count to the D.</div>
 <p>Start at fret 4 on the G string. Count how many frets you have left to get to 7.</p>
 <aside>Go that far from the open B string. What number replaces the question mark?</aside>`],
 ['Check',`<h2>One fret farther</h2>
 <p><b>Fret 3.</b> Four frets to reach B, three more to reach D. That’s why the middle dot sticks out.</p>
 <p>Try the last pair. From B to the thin E it’s five frets again. How many are left?</p>
 ${ruler(2)}
 <p>Two. Read from thick to thin. The line at fret 7 becomes <b>2, 3, 2</b>.</p>
 ${both(top,neck)}`],
 ['Try it',`<h2>Can you move the<br>whole triangle?</h2>
 <p>Slide the whole line back two frets, from fret 7 to fret 5. Pick those three strings again.</p>
 ${both(grip('Two frets back','555x'),grip('Start here','x232'))}
 <div class="key">Try the line first. Then try the triangle.</div>
 <p>Now take the triangle back two frets as well. The middle dot on the B string goes from fret 3 to fret 1.</p>
 <aside>What happens to the two outside dots? Where can you put them if you run out of neck?</aside>`],
 ['Reveal',`<h2>The guitar plays<br>two corners for you</h2>
 <p><b>Fret 0.</b> Leave the G and thin E strings open. Put one finger on the B string at fret 1.</p>
 ${both(grip('Three strings','555x','open'),grip('One finger','x010','open'))}
 <div class="key">A hollow 0 means you pick the string open.</div>
 <p>G, C, E. Play just the three thinnest strings of a full C chord. There’s that same little triangle hiding in plain sight.</p>
 <aside>The same note can have two addresses. Find where the strings match, then count what’s left.</aside>`],
 ['Play',`<h2>One tune, two places</h2>
 <p>Play C, D, C twice. Use a row each time. Listen for the same tune in both.</p>
 <div class="riff"><div></div><b>C</b><b>D</b><b>C</b><span>D G B</span><strong>5 5 5</strong><strong>7 7 7</strong><strong>5 5 5</strong><span>G B E</span><strong>0 1 0</strong><strong>2 3 2</strong><strong>0 1 0</strong></div>
 <div class="key">Strings on the left, frets under each chord.</div>
 <p>Which way would you play it if the very next chord were an open G?</p>
 <p>I’d take the second row because my hand is already there. If the next thing I needed was up at fret 7, I’d take the first.</p>
 <aside>Tomorrow, cover the D diagram. Can you draw the triangle from the tuning alone?</aside>
 <div class="credit">Further reading &nbsp; / &nbsp; <a href="${source}">Fret Science on standard tuning</a></div>`]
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
h1{font-size:54px;margin-top:4px;margin-bottom:22px;letter-spacing:-1.9px}
p,aside,.end{text-wrap:pretty}
aside{font:450 italic 24.5px/1.23 Signs,News;border-left:3px solid var(--rust);padding-left:16px;color:var(--leaf);margin-top:4px}
aside i{font-weight:680}
b{font-weight:675}
.end,.fine,.key{font:520 17px/1.35 Signs,Sans;color:#495849}
.end{border-top:1px solid var(--rule);padding-top:13px;margin-bottom:16px}

.grip{width:47%;text-align:center;color:var(--leaf);font:585 19px/1.2 Sans}
.grip svg,.ruler svg{display:block;width:100%;margin-top:5px}
.pair{display:flex;justify-content:space-between;margin:17px 0 8px}
.key,.credit{font:540 15.6px/1.32 Signs,Sans;color:#4f5b53;margin-bottom:20px;text-align:center}
.ruler{margin:19px 0 12px}
.riff{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;align-items:center;text-align:center;background:#193f36;color:#fffaf0;border-radius:10px;padding:13px 6px 18px;row-gap:10px;margin:14px 0}
.riff span,.riff strong{font:580 19px/1.3 Sans}
.riff b{font:560 28px/1 News;color:#f4cf9d}
.riff span{font-size:16px;letter-spacing:.04em}
.credit{font-size:14px;margin-top:16px;text-align:left}
a{color:var(--leaf)}
section:nth-child(n+2) main{font-size:20.7px;line-height:1.32}
section:nth-child(n+2) aside{font-size:23px}
`;
(async()=>{
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try {
  const p=await browser.newPage({viewport:{width:432,height:768}});
  await p.setContent('<!doctype html><html lang="en"><meta charset="utf-8"><title>Why is D a triangle? · Interval</title><style>'+css+'</style><body>'+
    pages.map(([label,body],i)=>'<section><header><strong>'+brand+'</strong><small>'+label+'</small></header><main>'+body+'</main><footer>Interval &nbsp; / &nbsp; Guitar<span>0'+(i+1)+' &nbsp; / &nbsp; 07</span></footer></section>').join('')+'</body></html>');
  await p.evaluate(()=>document.fonts.ready);
  const clear=await p.evaluate(()=>Array.from(document.querySelectorAll('section'),s=>Math.floor(s.getBoundingClientRect().bottom-s.querySelector('main').getBoundingClientRect().bottom-52)));
  console.log('Vertical clearance',clear);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  await p.pdf({path:target,preferCSSPageSize:true,printBackground:true,tagged:true});
  if (Math.min(...clear)<0)throw Error('Overflow');
} finally { await browser.close(); }
})();
