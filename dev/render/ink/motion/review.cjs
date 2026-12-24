// One offline viewer. Store only changed pixels for successive ink exposures.
// Every final frame reconstructs the captured opaque PNG exactly.
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const {PNG}=require('pngjs');
const input=process.argv[2]||path.join(__dirname,'polished');
const pic=data=>'data:image/png;base64,'+data.toString('base64');
const plates={};
for(const tier of ['standard','high'])for(const theme of ['light','dark']){
  const key=tier+'-'+theme;
  const get=n=>fs.readFileSync(path.join(input,key+'-'+n+'.png'));
  const base=PNG.sync.read(get(0));
  assert(get(0).equals(get(7)),'Print did not withdraw cleanly');
  const ink=[pic(get(0))];
  for(let i=1;i<7;i++){
    const a=PNG.sync.read(get(i));
    assert(a.width===base.width && a.height===base.height);
    for(let j=0;j<a.data.length;j+=4){
      assert.equal(a.data[j+3],255);
      if(a.data.readUInt32LE(j)===base.data.readUInt32LE(j))a.data.writeUInt32LE(0,j);
    }
    ink.push(pic(PNG.sync.write(a)));
  }
  plates[key]={ink,study:pic(get('study')),even:pic(get('even')),
    stones:pic(fs.readFileSync(path.join(__dirname,'polished',(tier==='high'?'high':'phone')+'-'+theme+'.png')))};
}
const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Interval · Light, ink and stone</title>
<style>
*{box-sizing:border-box}
body{--bg:#f4f1ea;--ink:#24201c;--sub:#625951;--line:#c8c0b3;--red:#a5331c;margin:0;background:var(--bg);color:var(--ink);font:16px/1.4 system-ui,sans-serif}
body.dark{--bg:#191815;--ink:#f3eee1;--sub:#bcb4a4;--line:#554f46;--red:#ff9069}
main{max-width:900px;margin:auto;padding:24px clamp(13px,4vw,36px) 44px}
h1,h2,p{margin:0}h1,h2{font-family:Georgia,serif;font-weight:normal;letter-spacing:-.035em}h1{font-size:clamp(32px,6.7vw,54px);margin:.18em 0 .4em;line-height:1.1}h2{font-size:27px;line-height:1.15;margin-bottom:8px}
p{color:var(--sub);font-size:14px;max-width:57ch}small{font-size:11px;letter-spacing:.16em;font-weight:670;text-transform:uppercase;color:var(--red)}
nav,.pair,.controls{display:flex;flex-wrap:wrap;align-items:center;gap:6px}nav{justify-content:space-between;margin-top:20px;position:sticky;top:0;padding:8px 0;background:var(--bg);z-index:2;border-bottom:1px solid var(--line)}
button{font:600 14px system-ui;color:inherit;cursor:pointer;border:1px solid var(--line);border-radius:8px;min-height:44px;padding:0 12px;background:transparent}
button[aria-pressed=true],#play{color:var(--bg);background:var(--ink);border-color:var(--ink)}button:focus-visible,input:focus-visible{outline:3px solid var(--red);outline-offset:3px}
article{margin:26px 0 34px}img,canvas{width:100%;display:block;margin-top:16px;border-radius:12px}
.controls{justify-content:space-between;margin-top:12px}.controls input{flex:1;min-width:90px;max-width:230px;accent-color:var(--red)}output{font:14px system-ui;color:var(--sub)}#stones{max-width:418px;margin:16px auto 0}footer{border-top:1px solid var(--line);padding-top:16px}
@media(min-width:750px){.grid{display:grid;grid-template-columns:1fr 1fr;gap:24px}.grid p{min-height:62px}.grid article{margin-top:4px}#stoneRow{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:24px}#stones{margin:0}}
@media(max-width:380px){button{font-size:13px;padding:0 9px}.pair{gap:3px}}
</style></head>
<body><main>
<small>Interval &nbsp; / &nbsp; Fretboard</small>
<h1>Light, ink and stone</h1>
<p>Compare Standard and High at the same phone width. Each view comes from the running fretboard.</p>
<nav aria-label="View"><div class="pair"><button data-theme="light">Day</button><button data-theme="dark">Night</button></div><div class="pair"><button data-tier="standard">Standard</button><button data-tier="high">High</button></div></nav>
<article id="stoneRow"><div><h2>Polished stones</h2><p>The middle row is sounding. Compare the light inside the letters and along the edges with the resting pieces above and below.</p></div>
<img id="stones" alt="Home square, root diamond, tone circle and colour hexagon at rest and while sounding"></article>
<div class="grid">
<article><h2>Study light</h2><p>Watch the C grip on the three highest strings. Switch the light off to see the same drawing in even light.</p>
<img id="grip" alt="Three-note C grip with the surrounding notes printed on the sheet">
<div class="controls"><div class="pair"><button data-lamp="study">Auto</button><button data-lamp="even">Off</button></div><output>C grip · D05</output></div></article>
<article><h2>Octaves in ink</h2><p>Follow the broken lines between the red C stones. Play the print and withdrawal at 12 frames a second or step through with the slider.</p>
<canvas width="764" height="654" id="print" role="img" aria-label="Octave guides printing and blotting on the fretboard"></canvas>
<div class="controls"><button id="play">Replay</button><input id="step" type="range" min="0" max="7" value="4" aria-label="Ink frame"><output id="frame"></output></div></article></div>
<footer><p>Recorded in Chrome at 412 × 749 CSS pixels with a 2× display. The middle row uses a held light level for comparison. The octave sequence pauses on the finished drawing. Replay is silent.</p></footer>
</main>
<script>
const plates=${JSON.stringify(plates)};
const $=id=>document.getElementById(id);
const prefs={tier:'standard',theme:'light',lamp:'study'};
let timer,images=[],loaded=0;
const paper=$('print'),ctx=paper.getContext('2d');
function draw(i){
 if(!images.length)return;
 ctx.drawImage(images[0],0,0);
 if(i>0 && i<7)ctx.drawImage(images[i],0,0);
 $('frame').value=(i+1)+' / 8';$('step').value=i;
}
function stop(){clearTimeout(timer);$('play').textContent='Replay'}
async function show(){
 stop();
 const serial=++loaded;
 document.body.classList.toggle('dark',prefs.theme==='dark');
 for(const btn of document.querySelectorAll('button[data-theme],button[data-tier],button[data-lamp]')){
   const [key,v]=Object.entries(btn.dataset)[0];btn.setAttribute('aria-pressed',prefs[key]===v);
   btn.onclick=()=>{prefs[key]=v;show()};
 }
 const p=plates[prefs.tier+'-'+prefs.theme];
 $('stones').src=p.stones;$('grip').src=p[prefs.lamp];
 const next=p.ink.map(url=>{const i=new Image();i.src=url;return i});
 await Promise.all(next.map(i=>i.decode()));if(serial!==loaded)return;
 images=next;paper.width=next[0].width;paper.height=next[0].height;draw(+$('step').value);
}
$('step').oninput=e=>{stop();draw(+e.target.value)};
$('play').onclick=()=>{
 if($('play').textContent==='Pause'){stop();return}
 stop();
 if(matchMedia('(prefers-reduced-motion: reduce)').matches){draw(4);return}
 $('play').textContent='Pause';
 const tick=i=>{draw(i);if(i<7)timer=setTimeout(()=>tick(i+1),i===4?900:1000/12);else stop()};
 tick(0);
};
show();
</script></body></html>`;
fs.writeFileSync(path.join(__dirname,'index.html'),html);
console.log('Offline review',Buffer.byteLength(html),'bytes');
