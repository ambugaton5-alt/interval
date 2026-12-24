// Supply IV_SHOTS from dev/tests/tools_directory.cjs. The tap regions match these captures.
const fs = require('node:fs');
const path = require('node:path');
const old = path.resolve(__dirname,'../../project/audit/2026-12-16-visual');
const now = path.resolve(process.argv[2]);
const image = (dir,id) => 'data:image/jpeg;base64,'+fs.readFileSync(path.join(dir,id+'.jpg')).toString('base64');
const data = {};
for(const [width,prefix] of [[320,'small'],[390,'phone'],[1440,'desk']]){
  data[width] = {earlier:image(old,prefix+'-tools')};
  for(const name of ['compare','directory','pulse','neck','menu']){
    if(width===1440 && ['directory','pulse'].includes(name))continue;
    data[width][name]=image(now,width+'-'+name);
  }
}
const html = `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tools · Interval</title>
<style>
*{box-sizing:border-box}
body{margin:0;background:#f6f4ee;color:#231f1a;font:16px/1.5 system-ui,sans-serif}
main{max-width:1320px;margin:auto;padding:clamp(12px,3vw,42px)}
header,nav,section{display:flex;align-items:center;justify-content:space-between;gap:8px}
header{border-top:2px solid;padding:10px 0}b{font:600 14px system-ui;letter-spacing:.08em;text-transform:uppercase}
b:before{display:inline-block;content:'';background:#af3822;width:10px;height:10px;border-radius:50%;margin-right:8px}
h1{font:normal clamp(30px,4.6vw,56px)/1.1 Georgia,serif;letter-spacing:-.035em;margin:8px 0}
nav{flex-wrap:wrap;justify-content:flex-start;position:sticky;top:0;z-index:2;background:#f6f4ee;padding:10px 0;border-bottom:1px solid #ccc6bc}
button,select{background:#fffdf9;color:inherit;font:600 15px system-ui;border:1px solid #beb8ad;border-radius:8px;padding:6px 12px;min-height:44px;cursor:pointer}
button[aria-pressed=true]{background:#203e61;color:white;border-color:#203e61}
:focus-visible{outline:3px solid #b3381f;outline-offset:2px}
p{margin:14px 0;color:#243f5e;font-weight:550;max-width:62ch}
section{align-items:flex-start;justify-content:center;gap:clamp(16px,5vw,64px);margin-top:20px}
article,aside{width:var(--w);min-width:0}
h2{font:550 19px/1.2 Georgia,serif;margin:0 0 12px}
.frame{position:relative}
img{display:block;width:100%;border-radius:10px;box-shadow:0 2px 10px #31220722;outline:1px solid #25211e29}
.frame button{position:absolute;padding:0;min-height:0;border:0;background:transparent}
.frame button:hover,.frame button:focus-visible{outline:3px solid #214c80;outline-offset:1px}
footer{margin-top:28px;border-top:1px solid #ccc6bc;padding-top:14px;font-size:14px;color:#5e554a}
#earlier,.desktop aside,.desktop .tap,.desktop #directory,.desktop #pulse,main[data-view=menu] aside,main[data-view=neck] aside{display:none}
.desktop #earlier{display:inline-block}
@media(max-width:870px){aside{display:none}#earlier{display:inline-block}h2{display:none}nav{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}button{font-size:14px;padding:4px}p{font-size:15px}section{margin-top:6px}}
</style>
<main>
<header><b>Interval · Tools</b><select aria-label="Screen size"><option value="320">320 × 568</option><option value="390">390 × 844</option><option value="1440">1440 × 900</option></select></header>
<h1>From Compare to Pulse</h1>
<nav aria-label="Screens">
<button id="earlier">Earlier</button><button id="compare">Compare</button><button id="directory">All tools</button><button id="pulse">Pulse</button><button id="neck">Neck</button><button id="menu">Neck tools</button>
</nav>
<p aria-live="polite"></p>
<section>
<aside><h2>Earlier</h2><img alt="Earlier Tools screen"></aside>
<article><h2>Updated</h2><div class="frame"><img alt=""></div></article>
</section>
<footer>Local trial · Chrome screenshots. Only the illustrated steps respond. Audio and microphone controls are inactive. I recommend All tools for quick access while leaving the chord diagrams in place. You can keep the earlier layout or combine the two.</footer>
</main>
<script>
const data=${JSON.stringify(data)};
const main=document.querySelector('main'), size=document.querySelector('select'), frame=document.querySelector('.frame');
const guide={
  earlier:'The directory started below the chords. Choose Compare to see the new entrance.',
  compare:'Tap All tools beside Compare. The selected chords stay in place.',
  directory:'Tap Pulse to open the metronome, or Compare chords to go back.',
  pulse:'Tap the × to return to All tools. The tempo stays at 92 bpm.',
  neck:'The main Tools tab stays at the bottom. Tap Neck tools for the local menu.',
  menu:'Touch screens show the two-note gesture. Choose Neck to close the menu.'
};
const desktop={compare:'Compare and the directory stay side by side, with Pulse and both tuning controls at the top.',neck:'Neck tools is local to this fretboard. Choose Neck tools to see its menu.',menu:'The mouse shortcut stays available on a desktop. Choose Neck to close the menu.'};
const regions={
  320:{compare:[['directory',137,80,100,44]],directory:[['pulse',14,128,86,44],['compare',146,71,160,44]],pulse:[['directory',262,61,44,44]],neck:[['menu',236,285,70,44]],menu:[['neck',236,285,70,44]]},
  390:{compare:[['directory',207,80,99,44]],directory:[['pulse',14,133,108,68],['compare',216,76,160,44]],pulse:[['directory',332,84,44,44]],neck:[['menu',288,621,88,44]],menu:[['neck',288,621,88,44]]}
};
function show(name){
  const w=Number(size.value), h=w===320?568:844;
  if(!data[w][name])name='compare';
  main.classList.toggle('desktop',w===1440);
  main.style.setProperty('--w',w+'px');
  main.dataset.view=name;
  document.querySelector('aside img').src=data[w].earlier;
  document.querySelector('article h2').textContent=name==='earlier'?'Earlier':'Updated';
  document.querySelector('p').textContent=(w===1440&&desktop[name])||guide[name];
  const controls=document.querySelectorAll('nav button');
  for(const button of controls)button.setAttribute('aria-pressed',button.id===name);
  const pic=frame.querySelector('img');
  pic.src=data[w][name];
  pic.alt=document.getElementById(name).textContent+' at '+w+' pixels';
  frame.replaceChildren(pic);
  for(const [target,x,y,a,b] of regions[w]?.[name]||[]){
    const link=document.createElement('button');
    link.setAttribute('aria-label','Show '+document.getElementById(target).textContent);
    Object.assign(link.style,{left:100*x/w+'%',top:100*y/h+'%',width:100*a/w+'%',height:100*b/h+'%'});
    link.onclick=()=>{show(target);document.getElementById(target).focus({preventScroll:true})};
    frame.append(link);
  }
}
for(const button of document.querySelectorAll('nav button'))button.onclick=()=>show(button.id);
size.onchange=()=>show(main.dataset.view);
show('compare');
</script></html>`;
fs.writeFileSync(path.join(__dirname,'Tools.html'),html);
