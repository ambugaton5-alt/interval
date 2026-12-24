// Packs captured readings (capture.cjs) into one offline HTML file for a phone.
//   node dev/design/corpus-pass/offline/make.mjs <out.html> "<Group>:ID,ID,..." ["<Group>:ID,..."]
// Each reading keeps the app's words and order. Tools become pictures with the app's recorded sound.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../../..'), cache = path.join(here, 'cache');
const [outFile, ...groupArgs] = process.argv.slice(2);
const groups = groupArgs.map((g) => { const [name, list] = g.split(':'); return { name, ids: list.split(',').filter(Boolean) }; });
const ids = groups.flatMap((g) => g.ids), inFile = new Set(ids);
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const b64 = (f) => fs.readFileSync(f).toString('base64');
const font = (n) => `data:font/woff2;base64,${b64(path.join(root, 'fonts', n))}`;
const clips = {};
const clip = (a) => { if (!a) return ''; clips[a.src] = b64(path.join(cache, a.src)); return a.src; };
const pic = (x, alt = '') => x ? `<img src="data:image/webp;base64,${b64(path.join(cache, x.src))}" width="${Math.round(x.w)}" height="${Math.round(x.h)}" alt="${esc(alt)}" decoding="async">` : '';
const links = (h) => h.replace(/<a href="#\/library\/([^"]+)">(.*?)<\/a>/g, (m, id, t) => (inFile.has(id) ? `<a href="#${id}">${t}</a>` : `<span class="away">${t}</span>`));
const seg = (label, list) => list.length > 1 ? `<div class="seg" role="group" aria-label="${esc(label)}">${list.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${esc(t)}</button>`).join('')}</div>` : '';
const head = (t) => (t ? `<figcaption>${esc(t)}</figcaption>` : '');

const W = {
  html: (x) => links(x.html.replace(/^<table>/, '<div class="scroll" tabindex="0"><table>').replace(/<\/table>$/, '</table></div>')),
  song: (x) => `<aside class="song">${x.lines.map((l, i) => (i === 1 ? `<b>${esc(l)}</b>` : `<span>${esc(l)}</span>`)).join('')}<span class="note">The app plays the recording here. This copy can’t.</span></aside>`,
  picture: (x) => `<figure>${head(x.title)}${pic(x.pic, x.title)}${x.note ? `<p class="cue small">${esc(x.note)}</p>` : ""}</figure>`,
  circle: (x) => `<figure class="w" data-w="hear">${head(x.title)}${x.lead ? `<p class="cue">${esc(x.lead)}</p>` : ''}${pic(x.pic, 'The circle of fifths')}<div class="row">${x.hears.map((h) => `<button type="button" class="go" data-clip="${clip(h.audio)}">${esc(h.label)}</button>`).join('')}</div><p class="cue small">In the app you can turn the wheel and tap any chord.</p></figure>`,
  chords: (x) => `<figure class="w" data-w="hear">${head(x.title)}<div class="charts">${x.charts.map((c) => `<button type="button" class="chart" data-clip="${clip(c.audio)}" aria-label="Play ${esc(c.sym)}">${pic(c.pic, c.sym)}</button>`).join('')}</div></figure>`,
  lab: (x) => `<figure class="w" data-w="states">${head(x.title)}<div class="row">${seg('Choose', x.states.map((s) => s.label))}<button type="button" class="go play">Play</button></div>${x.states.map((s, i) => `<div class="st"${i ? ' hidden' : ''} data-clip="${clip(s.audio)}">${pic(s.pic, s.label)}${s.cue ? `<p class="cue">${esc(s.cue)}</p>` : ''}</div>`).join('')}</figure>`,
  figure: (x) => `<figure class="w" data-w="states">${head(x.title)}<div class="row">${seg('Choose', x.vars.map((s) => s.label))}${x.vars.some((v) => v.audio) ? '<button type="button" class="go play">Play</button>' : ''}</div>${x.vars.map((s, i) => `<div class="st"${i ? ' hidden' : ''} data-clip="${clip(s.audio)}">${pic(s.pic, s.label)}${s.cap ? `<p class="cue">${esc(s.cap)}</p>` : ''}</div>`).join('')}${x.lead && x.t === 'lens' ? `<p class="cue">${esc(x.lead)}</p>` : ''}${x.t === 'lens' ? '<p class="cue small">In the app this neck follows your instrument and redraws from any note you tap.</p>' : ''}</figure>`,
  play: (x) => {
    const v0 = x.vars[0];
    return `<figure class="w band" data-w="band" data-vars='${esc(JSON.stringify(x.vars.map((v) => ({ clip: clip(v.audio), chords: v.chords, bpm: v.bpm, beats: v.beats }))))}'>${head(x.title)}<div class="row">${seg('Version', x.vars.map((v) => v.label))}<button type="button" class="go play">Play along</button></div><div class="bars" style="--n:${Math.min(v0.chords.length, 4)}">${v0.chords.map((c) => `<span><b>${esc(c.sym)}</b><i>${esc(c.num)}</i></span>`).join('')}</div><p class="cue count">${v0.bpm} bpm · four clicks, then it loops</p></figure>`;
  },
};
W.lens = W.figure;

const docs = ids.map((id) => JSON.parse(fs.readFileSync(path.join(cache, id + '.json'), 'utf8')));
const byId = Object.fromEntries(docs.map((d) => [d.id, d]));
const contents = groups.map((g) => `<h2>${esc(g.name)}</h2><ul class="toc">${g.ids.map((id) => { const d = byId[id]; return `<li><a href="#${id}"><b>${esc(d.title)}</b><span>${esc(d.kicker || '')}</span><span>${esc(d.summary || '')}</span></a></li>`; }).join('')}</ul>`).join('');
const pages = docs.map((d, i) => {
  const next = docs[i + 1];
  return `<article id="${d.id}" hidden><a class="back" href="#top">All readings</a><header><p class="kick">${esc(d.kicker || '')}</p><h1>${esc(d.title)}</h1><p class="sum">${esc(d.summary || '')}</p></header>${d.items.map((x) => { if (!W[x.t]) throw Error('No offline form for ' + x.t + ' in ' + d.id); return W[x.t](x); }).join('\n')}${next ? `<a class="next" href="#${next.id}"><span>Next</span>${esc(next.title)}</a>` : '<a class="next" href="#top"><span>That’s all</span>Back to the list</a>'}</article>`;
}).join('\n');

const css = `
@font-face{font-family:News;src:url(${font('folio-newsreader-normal-6e4f2958c3.woff2')})}
*{box-sizing:border-box}html{background:#eceae5;color:#22201d;font:18px/1.55 News,Georgia,serif;-webkit-text-size-adjust:100%}
body{margin:0 auto;max-width:680px;padding:0 16px 80px}
button,figcaption,.cue,th,td,.note,.kick,.back,.next,.toc span,.song{font-family:system-ui,sans-serif}
h1{font-size:34px;line-height:1.1;font-weight:500;letter-spacing:-.02em;margin:6px 0 8px}h2{font-size:25px;line-height:1.2;font-weight:500;margin:36px 0 8px}h3{font-size:20px;margin:24px 0 6px}
p{margin:0 0 14px}.sum{color:#5d574d}.kick{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:#7a7467;margin:22px 0 0}
a{color:inherit;text-underline-offset:4px}.away{border-bottom:1px dotted #8b8579}
.back{display:inline-flex;align-items:center;min-height:44px;font-size:15px;font-weight:600;margin-top:8px}
button{min-height:44px;border:0;border-radius:9px;background:#f8f6f1;color:inherit;font-size:15px;font-weight:600;padding:0 12px;cursor:pointer;touch-action:manipulation}
button:focus-visible,a:focus-visible,.scroll:focus-visible{outline:3px solid #2b4f9e;outline-offset:2px}
.seg{display:flex;flex-wrap:wrap;gap:3px;background:#dedad1;border-radius:11px;padding:3px}.seg button{background:transparent;flex:1 1 auto}
[aria-pressed=true]{background:#fffefa!important;box-shadow:0 1px 3px #0003}
figure{margin:22px 0;padding:12px;background:#f3f1ec;border-radius:14px}figcaption{font-size:15px;font-weight:700;margin-bottom:8px}
.row{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin:0 0 10px}
.go{background:#22201d;color:#fff}.play:before{content:"▶";font-size:11px;margin-right:8px}.on.play:before{content:"■"}.go.on{background:#b3461b}
img{display:block;max-width:100%;height:auto;border-radius:8px;margin:0 auto}
.cue{font-size:14px;line-height:1.45;margin:8px 0 0;color:#4d483f}.small{font-size:13px;color:#7a7467}
.charts{display:flex;flex-wrap:wrap;gap:10px}.chart{padding:6px;height:auto;flex:0 1 150px}.chart.on{box-shadow:0 0 0 3px #b3461b}
.bars{display:grid;grid-template-columns:repeat(var(--n),1fr);gap:5px}.bars span{background:#fffefa;border-radius:8px;padding:10px;font:700 17px system-ui,sans-serif;display:flex;flex-direction:column}
.bars i{font:500 13px system-ui,sans-serif;color:#7a7467;font-style:normal}.bars .now{background:#22201d;color:#fff}.bars .now i{color:#ddd}
blockquote{margin:24px 0;padding:14px 16px;background:#fffefa;border-radius:10px;border-left:4px solid #2b4f9e}
.scroll{overflow-x:auto;margin:0 0 16px}table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.4}caption{text-align:left;font-size:13px;color:#5d574d;caption-side:bottom;padding-top:8px}
th,td{text-align:left;vertical-align:top;padding:9px 12px 9px 0;border-bottom:1px solid #cfcbc2}ul,ol{padding-left:22px}
.song{display:flex;flex-direction:column;gap:4px;margin:22px 0;padding:14px;border-radius:12px;background:#fffefa;font-size:15px}.song .note{font-size:13px;color:#7a7467}
.note{font-size:15px;background:#dedad1;border-radius:10px;padding:12px 14px}
.toc{list-style:none;padding:0;margin:0}.toc a{display:flex;flex-direction:column;text-decoration:none;padding:14px 0;border-bottom:1px solid #cfcbc2}
.toc b{font-size:20px;font-weight:500}.toc span{font-size:14px;color:#5d574d}.toc span+span{margin-top:2px}
.next{display:flex;flex-direction:column;margin:40px 0 0;padding:16px;border-radius:12px;background:#fffefa;text-decoration:none;font-size:19px}.next span{font-size:13px;color:#7a7467}
#top h1{margin-top:28px}[hidden]{display:none!important}`;

const js = `
const C=/*CLIPS*/null,RATE=24000,$=(s,e=document)=>[...e.querySelectorAll(s)];let ctx,live=null;const cache={};
const STEP=${JSON.stringify([7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767])},IDX=[-1,-1,-1,-1,2,4,6,8,-1,-1,-1,-1,2,4,6,8];
function buf(src){if(cache[src])return cache[src];const s=atob(C[src]),n=s.charCodeAt(0)|s.charCodeAt(1)<<8|s.charCodeAt(2)<<16|s.charCodeAt(3)<<24,b=ctx.createBuffer(1,n,RATE),d=b.getChannelData(0);let p=0,ix=0;
 for(let i=0;i<n;i++){const c=(s.charCodeAt(4+(i>>1))>>(i&1?4:0))&15,st=STEP[ix];let dl=st>>3;if(c&4)dl+=st;if(c&2)dl+=st>>1;if(c&1)dl+=st>>2;p=c&8?p-dl:p+dl;p=p<-32768?-32768:p>32767?32767:p;ix+=IDX[c];ix=ix<0?0:ix>88?88:ix;d[i]=p/32768}
 return cache[src]=b}
async function wake(){ctx||(ctx=new(window.AudioContext||window.webkitAudioContext)());if(ctx.state!=='running')await ctx.resume()}
function halt(){if(!live)return;const l=live;live=null;cancelAnimationFrame(l.raf);const t=ctx.currentTime;try{l.g.gain.cancelScheduledValues(t);l.g.gain.setValueAtTime(l.g.gain.value,t);l.g.gain.linearRampToValueAtTime(0,t+.04);l.src.stop(t+.05)}catch(e){}l.off()}
function voice(src,when,at,loop){const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf(src);if(loop){s.loop=true;s.loopStart=loop[0];s.loopEnd=loop[1]}g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(.9,when+.006);s.connect(g).connect(ctx.destination);s.start(when,at);return{src:s,g}}
async function once(src,btn,owner){const mine=live&&live.owner===owner;halt();if(mine||!src)return;await wake();const v=voice(src,ctx.currentTime+.03,0);btn.classList.add('on');const me=live={...v,owner,off(){btn.classList.remove('on')}};v.src.onended=()=>{if(live===me)halt()}}
const pick=(f)=>{const b=$('.seg [aria-pressed=true]',f)[0];return b?+b.dataset.i:0};
for(const f of $('[data-w=hear]'))for(const b of $('[data-clip]',f))b.onclick=()=>once(b.dataset.clip,b,b);
for(const f of $('[data-w=states]')){const go=$('.play',f)[0],sts=$('.st',f);
 for(const b of $('.seg button',f))b.onclick=()=>{if(live&&live.owner===f)halt();$('.seg button',f).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));sts.forEach((s,i)=>s.hidden=i!==+b.dataset.i)};
 go&&(go.onclick=()=>once(sts[pick(f)].dataset.clip,go,f))}
for(const f of $('[data-w=band]')){const V=JSON.parse(f.dataset.vars),go=$('.play',f)[0],cue=$('.count',f)[0],rest=cue.textContent;
 const draw=()=>{const v=V[pick(f)];$('.bars',f)[0].innerHTML=v.chords.map(c=>'<span><b>'+c.sym+'</b><i>'+c.num+'</i></span>').join('')};
 const start=(me,pos,when)=>{const v=V[pick(f)],bar=v.beats*60/v.bpm,n=v.chords.length;Object.assign(me,voice(v.clip,when,pos,[bar*2,bar*(n+2)]),{t0:when-pos,bar,n,beats:v.beats})};
 const where=(me,t)=>{const p=t-me.t0;return p<me.bar*(me.n+2)?p:me.bar*2+(p-me.bar*2)%(me.bar*me.n)};
 for(const b of $('.seg button',f))b.onclick=()=>{const was=V[pick(f)].chords.length;$('.seg button',f).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();
  if(live&&live.owner===f){const me=live,t=ctx.currentTime+.03,same=V[pick(f)].chords.length===was,pos=same?where(me,t):0;me.g.gain.setValueAtTime(.9,t);me.g.gain.linearRampToValueAtTime(0,t+.03);me.src.stop(t+.05);start(me,pos,t)}};
 go.onclick=async()=>{const mine=live&&live.owner===f;halt();if(mine)return;await wake();const me=live={owner:f,off(){$('.bars span',f).forEach(s=>s.classList.remove('now'));cue.textContent=rest;go.textContent='Play along';go.classList.remove('on')}};start(me,0,ctx.currentTime+.06);go.textContent='Stop';go.classList.add('on');
  (function tick(){if(live!==me)return;const beat=Math.max(0,Math.floor(where(me,ctx.currentTime)/me.bar*me.beats+.001)),bar=Math.floor(beat/me.beats)-1;$('.bars span',f).forEach((s,i)=>s.classList.toggle('now',bar>=0&&bar%me.n===i));const say=(bar<0?'Count-in: ':'Beat ')+(beat%me.beats+1);if(cue.textContent!==say)cue.textContent=say;me.raf=requestAnimationFrame(tick)})()}}
function route(){halt();const id=location.hash.slice(1)||'top',el=document.getElementById(id)||document.getElementById('top');$('body > section, body > article').forEach(a=>a.hidden=a!==el);scrollTo(0,0)}
addEventListener('hashchange',route);addEventListener('pagehide',halt);document.addEventListener('visibilitychange',()=>document.hidden&&halt());route();`;

const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Interval · Library drafts</title><style>${css}</style><body>
<section id="top"><h1>Library drafts</h1><p class="sum">The reworked readings, ready to read and play offline. The words and order are the app’s own, recorded from the draft. Each tool is a picture with the app’s real sound: press its buttons to hear it.</p>${contents}<p class="note">In the app, the wheels turn, the lenses redraw from any note, the tempo changes and Open in Jam carries a loop into Jam. This copy can’t do those. Nothing here is in the published app yet.</p></section>
${pages}<noscript>Open this file in a browser to hear it.</noscript><script>${js.replace('/*CLIPS*/null', () => JSON.stringify(clips))}</script></body></html>`;
fs.writeFileSync(outFile, html);
console.log(path.basename(outFile), (Buffer.byteLength(html) / 1e6).toFixed(1), 'MB,', docs.length, 'readings,', Object.keys(clips).length, 'sounds');
