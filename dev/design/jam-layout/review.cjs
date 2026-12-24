// node dev/design/jam-layout/review.cjs <IV_SHOTS directory from jam_layout.cjs>
const fs = require('node:fs');
const path = require('node:path');
const earlier = path.resolve(__dirname,'../../project/audit/2026-12-16-visual');
const revised = path.resolve(process.argv[2]);
const views = [['tracks','catalogue','Backing tracks'],['play','jam','Play'],['write','write','Write'],['studio','studio','Studio'],['live-play','live','Playing'],['live-write',null,'Writing during playback'],['away','away','Stop in Practice']];
const image = (root,key) => 'data:image/jpeg;base64,'+fs.readFileSync(path.join(root,key+'.jpg')).toString('base64');
const shots = {};
for (const [width, prefix] of [[320,'small'],[390,'phone'],[1440,'desk']]) {
  shots[width] = views.map(([now,then]) => [
    image(earlier,then ? prefix+'-'+then : 'live-write-'+width),
    image(revised,width+'-'+now)
  ]);
}
const page = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Jam · Interval design review</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f7f5ef;color:#24201d;font:16px/1.45 system-ui,sans-serif}
main{width:min(100%,1400px);padding:24px clamp(10px,3vw,40px);margin:auto}
header{border-top:2px solid;padding:14px 0;display:flex;justify-content:space-between;align-items:center;gap:10px}
b{letter-spacing:.1em;text-transform:uppercase;font-size:13px}b:before{content:'';display:inline-block;width:10px;height:10px;background:#ad3721;border-radius:50%;margin-right:8px}
h1{font:normal clamp(32px,5vw,51px)/1.08 Georgia,serif;margin:8px 0;letter-spacing:-.035em}
p{margin:10px 0 18px;max-width:64ch}small,footer{font-size:14px;color:#61594f}
nav,.toggle,.controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.controls{justify-content:space-between;border-block:1px solid #ccc6bb;padding:12px 0;background:#f7f5ef}
button,select{font:600 15px system-ui;min-height:44px;cursor:pointer;color:inherit;border:1px solid #bdb7ac;background:#fffdf8;border-radius:8px;padding:6px 12px}
button[aria-pressed=true]{background:#213d64;color:white;border-color:#213d64}
:focus-visible{outline:3px solid #ad3721;outline-offset:2px}
#read{margin:14px 0 20px;color:#213d64;font-weight:550}
.frames{display:flex;align-items:flex-start;justify-content:center;gap:clamp(12px,4vw,56px)}
figure{flex:1;min-width:0;max-width:var(--size);margin:0}
figcaption{display:flex;justify-content:space-between;align-items:center;font-weight:600;margin:0 0 10px}
img{width:100%;display:block;border-radius:10px;box-shadow:0 2px 8px #3c302021;outline:1px solid #28221a24}
footer{margin:28px 0 10px;border-top:1px solid #ccc6bb;padding-top:14px}
.toggle{display:none}
@media(max-width:850px){
main{padding-top:12px}
.controls{display:grid;grid-template-columns:minmax(0,1fr);gap:8px}
select{width:100%}.toggle{display:flex;position:sticky;top:0;background:#f7f5ef;padding:6px 0}.toggle button{flex:1}
.frames[data-show="1"] #old,.frames[data-show="0"] #current{display:none}
#read{font-size:15px}figcaption{display:none}
}
</style>
<main>
<header><b>Interval</b><small>Jam &nbsp; / &nbsp; Design review</small></header>
<h1>Jam, under the fingers</h1>
<p>Try the smallest screen first. Find a different track to hear. Then switch between Playing and Writing during playback and watch the Stop button.</p>
<div class="controls">
<nav aria-label="Compare screens">
<select aria-label="Screen" id="screen">${views.map((v,i)=>'<option value="'+i+'">'+v[2]+'</option>').join('')}</select>
<select aria-label="Screen size" id="size"><option value="320">320 × 568</option><option value="390">390 × 844</option><option value="1440">1440 × 900</option></select>
</nav>
</div>
<div class="toggle" role="group" aria-label="Version"><button aria-pressed="false">Earlier</button><button aria-pressed="true">Updated</button></div>
<p id="read" aria-live="polite"></p>
<div class="frames" data-show="1">
<figure id="old"><figcaption>Earlier <small>16 Dec</small></figcaption><img alt=""></figure>
<figure id="current"><figcaption>Updated <small>Local trial</small></figcaption><img alt=""></figure>
</div>
<footer>Chrome screenshots from the same screen sizes. Playback can be at different beats. The controls inside the pictures are static. The phone layout is still open for review. I recommend Tracks first for quick comparisons. The earlier layout keeps filters in view.</footer>
</main>
<script>
const images=${JSON.stringify(shots)};
const sizeControl=document.querySelector('#size'), view=document.querySelector('#screen'), frames=document.querySelector('.frames');
function show(){
  const w=Number(sizeControl.value), index=view.selectedIndex;
  const notes=[
    'Preview '+({320:'two',390:'six',1440:'seven'})[w]+' other tracks before scrolling. '+(w===1440?'Genres stay above the list.':'Open Filters for genres and collections.'),
    'Follow the chord change from C to G. All six strings and the fret numbers fit above the player.',
    w===320?'The mode strip stays in sight. Scroll down for the chord choices.':'The mode strip stays in sight when the editor opens.',
    'The mix replaces the fretboard. Play stays in the same spot.',
    'Use the bottom of the screen as a reference for Stop. Now select Writing during playback.',
    'Stop stays where it was in Playing. The next chord cue sits '+(w===1440?'in the dock.':'above the controls.'),
    'Stop grows from 44 to 52 pixels high. Pressing Enter on Stop returns keyboard focus to the reading area.'
  ];
  document.querySelector('#read').textContent=notes[index];
  frames.style.setProperty('--size',w+'px');
  document.querySelectorAll('img').forEach((img,i)=>{
    img.alt=(i?'Updated':'Earlier')+' Jam, '+view.selectedOptions[0].text+', '+w+' pixels wide';
    img.src=images[w][index][i];
  });
}
for(const field of [sizeControl,view]) field.onchange=show;
const buttons=document.querySelectorAll('button');
buttons.forEach((button,i)=>button.onclick=()=>{
  frames.dataset.show=i;
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
});
show();
</script></html>`;
fs.writeFileSync(path.join(__dirname,'Jam.html'),page);
