// Package the actual Jam performances. Keep MP3s beside the local page so
// changing tracks doesn't require decoding a whole album on a phone.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import assert from 'node:assert/strict';
import {matchedTake} from './room.mjs';
import {execFileSync} from 'node:child_process';
const path='dev/sound-lab/out/musicians/221/';
const read=f=>JSON.parse(readFileSync(f,'utf8'));
const tracks=read('dev/src/band/tracks-v2.json').tracks.filter(t=>t.tags.includes('exchange'));
const useExisting=process.argv.includes('--page');
const music=tracks.map(t=>{
  const id=t.id.slice(3), file=id+'-exchange', base=path+file;
  const {changes,song,events,room,phrases}=read(base+'.json');
  assert.equal(song.trackV2Id,t.id);
  assert.equal(song.tempo,t.tempo);
  assert.equal(song.seed,t.seed);
  assert.deepEqual(song.jamResponse,t.jamResponse);
  assert.equal(song.band.keys.voice,t.parts.keys.voice);
  assert.ok(room && events.length && changes.length===phrases.length && phrases.every(Boolean));
  let bar=0;
  const sections=song.sections.map(({name,bars})=>{
    const first=bar;
    bar+=bars;
    return {name,first,bars:changes.slice(first,bar)};
  });
  assert.equal(bar,changes.length);
  const wav=readFileSync(base+'.wav');
  assert.equal(wav.readUInt16LE(22),2);
  assert.equal(wav.readUInt32LE(24),48000);
  assert.equal(wav.readUInt16LE(34),16);
  let left=0,right=0,mono=0,max=0;
  for(let i=wav.indexOf('data')+8;i<wav.length;i+=4){
    const l=wav.readInt16LE(i),r=wav.readInt16LE(i+2);
    left+=l*l;right+=r*r;mono+=(l+r)**2;
    max=Math.max(max,Math.abs(l),Math.abs(r));
  }
  const stereo=10*Math.log10(left/right),loss=10*Math.log10(2*(left+right)/mono);
  console.log(id,events.length,max,stereo.toFixed(2),loss.toFixed(2));
  assert.ok(max<32767 && Math.abs(stereo)<2 && loss<2);
  if(!useExisting)matchedTake(base,t.title,id,'Exchange');
  assert.ok(existsSync(base+'.mp3'));
  const voice={moonlight:'Moonlight grand',meta:'Meta upright',ep:'Electric piano'}[song.band.keys.voice];
  return {title:t.title,style:t.family,tempo:t.tempo,key:t.key.tonic+' '+t.key.mode,
    src:file+'.mp3',voice,sections,tip:song.invitation,subtitle:t.subtitle};
});

// Whole phrases from the matched performances, with air between tempos.
const sample=[['Crosswalk',0,4],['Long Shade',0,8],['Window Seat',4,4],
  ['West Quay',0,4],['Sunday Shoes',0,4],['Mirror Ball',0,4],['Late Lunch',16,8]];
const args=[],cuts=[];
let elapsed=0;
for(const [title,first,bars] of sample){
  const t=music.find(m=>m.title===title),i=cuts.length;
  const start=first*240/t.tempo,duration=bars*240/t.tempo;
  console.log(elapsed.toFixed(2),title);
  elapsed+=duration+.38;
  args.push('-i',path+t.src);
  cuts.push('['+i+':a]atrim=start='+start+':duration='+duration+
    ',asetpts=PTS-STARTPTS,afade=t=in:d=0.003,afade=t=out:st='+(duration-.4)+
    ':d=0.38,apad=pad_dur=0.38[a'+i+']');
}
const filter=cuts.join(';')+';'+cuts.map((_,i)=>'[a'+i+']').join('')+'concat=n='+cuts.length+':v=0:a=1';
execFileSync(process.env.FFMPEG||'ffmpeg',['-nostdin','-loglevel','error','-y',...args,
  '-filter_complex',filter,'-codec:a','libmp3lame','-b:a','256k','-metadata','title=Exchange · Seven excerpts',
  '-metadata','artist=Interval',path+'Exchange sampler.mp3'],{windowsHide:true});

function listen(music){
  const el=id=>document.getElementById(id),audio=el('sound'),menu=el('music');
  let n,part,bar,frame;
  const current=()=>music[n];
  const mark=(group,i)=>[...el(group).children].forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  const buttons=(name,values,click)=>el(name).replaceChildren(...values.map((v,j)=>{
    const b=document.createElement('button');
    b.textContent=v;
    b.onclick=()=>click(j);
    return b;
  }));
  const seek=i=>{
    audio.currentTime=i*240/current().tempo;
    draw();
  };
  function draw(){
    cancelAnimationFrame(frame);
    const t=current(),pos=Math.floor(audio.currentTime*t.tempo/240+1e-5);
    const i=t.sections.findLastIndex(s=>s.first<=pos);
    if(i!==part){
      part=i;
      const s=t.sections[i];
      mark('sections',i);
      buttons('bars',s.bars.map(c=>c.replaceAll('#','♯')),k=>seek(s.first+k));
      [...el('bars').children].forEach((b,j)=>b.setAttribute('aria-label','Bar '+(s.first+j+1)+' '+b.textContent));
    }
    if(pos!==bar){
      bar=pos;
      const s=t.sections[i],j=pos-s.first;
      mark('bars',j);
      el('where').textContent=j<s.bars.length?s.name+' · Bar '+(pos+1):'Ending';
    }
    if(!audio.paused)frame=requestAnimationFrame(draw);
  }
  function load(index,play=false){
    n=(index+music.length)%music.length;
    menu.selectedIndex=n;
    part=bar=-1;
    const t=current();
    el('title').textContent=t.title;
    el('tag').textContent=t.style+' · '+t.key+' · '+t.tempo+' bpm';
    el('detail').textContent=t.subtitle;
    el('voice').textContent=t.voice;
    el('tip').textContent=t.tip;
    el('count').textContent=String(n+1).padStart(2,'0')+' / '+music.length;
    buttons('sections',t.sections.map(s=>s.name),i=>seek(t.sections[i].first));
    audio.src=t.src;
    audio.load();
    if(play)audio.play().catch(()=>{});
    draw();
  }
  menu.replaceChildren(...music.map(t=>new Option(t.title+' · '+t.style)));
  menu.onchange=()=>load(menu.selectedIndex,!audio.paused);
  el('next').onclick=()=>load(n+1,!audio.paused);
  el('prev').onclick=()=>load(n-1,!audio.paused);
  audio.onplay=audio.onseeked=audio.onpause=draw;
  audio.onended=()=>{if(n+1<music.length)load(n+1,true)};
  load(0);
}
writeFileSync(path+'Exchange.html',`<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Exchange · Interval</title><style>
*{box-sizing:border-box}body{background:#ece9e0;color:#27241f;margin:0;font:16px/1.45 system-ui,sans-serif}
main{max-width:740px;margin:auto;padding:clamp(14px,4vw,36px)}header,nav,section{display:flex;align-items:center;justify-content:space-between;gap:8px}
header{padding-bottom:14px;border-bottom:1px solid #bcb4a5;margin-bottom:15px}
b{font:600 25px Georgia,serif}small,footer{font-size:14px;color:#5e564c}small{font-variant-numeric:tabular-nums}
button,select{cursor:pointer;background:#fffaf1;color:inherit;border:1px solid #c8bfb0;min-height:44px;border-radius:7px;font:600 15px system-ui}
button{min-width:44px}select{width:100%;min-width:0;padding:0 8px;font-size:16px}button:focus-visible,select:focus-visible{outline:3px solid #167285}
h1{font:normal clamp(39px,7vw,62px)/1.04 Georgia,serif;letter-spacing:-.04em;margin:25px 0 6px}
#tag{color:#84342a;font-weight:620}p{margin:10px 0 15px}audio{width:100%;display:block;height:48px}
section{margin:18px 0 10px;font-size:14px}#sections{display:flex;flex-wrap:wrap;gap:4px}
#sections button{flex:auto;background:none;border:none;border-radius:0;border-bottom:2px solid #c5bcaf;font-size:14px}
#sections [aria-pressed=true]{color:#8b3527;border-color:currentColor;background:#e6dcd0}
#bars{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:15px 0}#bars button{min-width:0;font:clamp(16px,3vw,22px) Georgia,serif;min-height:62px;overflow-wrap:anywhere;padding:3px}
#bars [aria-pressed=true]{background:#903929;color:white;border-color:#903929}footer{padding-top:10px;border-top:1px solid #bcb4a5}
@media(max-width:410px){#sections button,section{font-size:13px}#sections button{padding:0 4px}body{font-size:15px}nav{gap:4px}}
</style><main><header><b>Interval</b><span>Exchange</span><small id="count"></small></header>
<nav><button id="prev" aria-label="Previous track">←</button><select id="music" aria-label="Track"></select><button id="next" aria-label="Next track">→</button></nav>
<h1 id="title"></h1><div id="tag"></div><p id="detail"></p><audio controls id="sound" preload="metadata"></audio>
<section><strong id="where"></strong><span id="voice"></span></section>
<div role="group" aria-label="Sections" id="sections"></div><div role="group" aria-label="Bars" id="bars"></div>
<p id="tip"></p><footer>Choose a section or chord to jump there. Each track opens in Jam with Short replies. Listening copies matched at −23 LUFS.</footer>
</main><script>(${listen})(${JSON.stringify(music).replaceAll('<','\\u003c')})</script></html>`);
