// Packs both lessons into one offline file for the phone. Run capture.cjs first. The words come straight from lessons/*.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseReadingMarkdown } from '../../corpus/markdown.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../../..'), proof = path.join(here, 'proof');
const meta = JSON.parse(fs.readFileSync(path.join(proof, 'meta.json'), 'utf8'));
const b64 = (f) => fs.readFileSync(f).toString('base64');
const png = (n) => `data:image/png;base64,${b64(path.join(proof, n + '.png'))}`;
const font = (n) => `data:font/woff2;base64,${b64(path.join(root, 'fonts', n))}`;
const pcm = {};
const clip = (id) => { pcm[id] = b64(path.join(proof, id + '.pcm')); return id; };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// Links inside the pair still work. Links to the rest of the Library become plain words here.
const words = (h) => h.replace(/<a href="#\/library\/(LX-FIFTHS|HLS-KEYS)">/g, '<a href="#$1">').replace(/<a href="#\/[^"]*">(.*?)<\/a>/g, '<em>$1</em>');
const seg = (label, items) => `<div class="seg" role="group" aria-label="${esc(label)}">${items.map(([v, t], i) => `<button type="button" data-v="${v}" aria-pressed="${!i}">${esc(t)}</button>`).join('')}</div>`;

const blocks = {
  p: (b) => `<p>${words(b.html)}</p>`,
  h2: (b) => `<h2>${esc(b.text)}</h2>`,
  quote: (b) => `<blockquote>${words(b.html)}</blockquote>`,
  table: (b) => `<div class="scroll" tabindex="0" role="region" aria-label="Table"><table><thead><tr>${b.head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${b.rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${words(c)}</td>` : `<th scope="row">${words(c)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`,
  lab: (b) => `<figure class="neck" data-lab="${b.id}"><figcaption>${esc(b.title)}</figcaption><div class="row">${seg(b.stateLabel, b.states.map((s) => [clip(`${b.id}-${s.id}`), s.label]))}<button type="button" class="play">Play</button></div>${b.states.map((s, i) => `<div class="board" data-for="${b.id}-${s.id}"${i ? ' hidden' : ''}><img src="${png(`${b.id}-${s.id}`)}" alt="${esc(s.listen.replace(/<[^>]+>/g, ''))}"></div>`).join('')}${b.states.map((s, i) => `<p class="cue" data-for="${b.id}-${s.id}"${i ? ' hidden' : ''}><b>Listen for</b> ${s.listen}</p>`).join('')}</figure>`,
  lens: () => `<p class="note">In Interval there’s a neck here that redraws the line from any note you tap. This offline copy leaves it out. From G at fret 3 the line runs C, F, B♭, then E♭ and A♭ one fret higher.</p>`,
  tool: (b, id) => {
    if (b.tool === 'circle') return `<figure class="wheel"><figcaption>${esc(b.title)}</figcaption><img src="${png('wheel')}" alt="The circle of fifths. Anticlockwise from A on the outer ring: D, G, C, F."><p class="cue">In Interval you can tap the letters. This copy shows the picture.</p></figure>`;
    if (b.tool === 'chords') return `<figure class="pair"><figcaption>${esc(b.title)}</figcaption><div>${meta.chords.map((c) => `<button type="button" class="chord" data-clip="${clip('chord-' + c)}" aria-label="Play ${c}"><img src="${png('chord-' + c)}" alt=""></button>`).join('')}</div></figure>`;
    const pre = id === 'LX-FIFTHS' ? meta.songs : meta.keys, n = Object.keys(meta.bands).filter((k) => k.startsWith(pre)).length;
    const names = b.vars ? b.vars.split('|').map((v) => v.split(':')[0].trim()) : b.keys.split(',').map((k) => 'In ' + k);
    const ids = Array.from({ length: n }, (_, i) => clip(`${pre}-${i}`));
    return `<figure class="band"><figcaption>${esc(b.name)}</figcaption><div class="row">${seg('Version', ids.map((x, i) => [x, names[i]]))}<button type="button" class="play">Play along</button></div><div class="bars">${[0, 1, 2, 3].map(() => '<span></span>').join('')}</div><p class="cue" aria-live="off">${b.tempo} bpm · four clicks, then it loops</p></figure>`;
  },
};
const lessons = ['LX-FIFTHS', 'HLS-KEYS'].map((id) => {
  const { reading } = parseReadingMarkdown(fs.readFileSync(path.join(here, 'lessons', id + '.md'), 'utf8'), { root });
  return { id, title: reading.title, html: `<article id="${id}"><header><h1>${esc(reading.title)}</h1><p class="sum">${esc(reading.summary)}</p></header>${reading.blocks.map((b) => { if (!blocks[b.t]) throw Error('No offline form for ' + b.t); return blocks[b.t](b, id); }).join('\n')}</article>` };
});

const css = `
@font-face{font-family:News;src:url(${font('folio-newsreader-normal-6e4f2958c3.woff2')})}
@font-face{font-family:Acc;src:url(${font('folio-accidentals-normal-edc803650d.woff2')});unicode-range:U+266D-266F}
*{box-sizing:border-box}html{background:#eceae5;color:#22201d;font:18px/1.55 Acc,News,Georgia,serif;-webkit-text-size-adjust:100%}
body{margin:0 auto;max-width:680px;padding:0 16px 60px}
button,figcaption,nav,.cue,th,td,.note{font-family:Acc,system-ui,sans-serif}
nav{position:sticky;top:0;z-index:2;display:flex;gap:6px;background:#eceae5;padding:10px 0;border-bottom:1px solid #cfcbc2}
nav button{flex:1}h1{font-size:34px;line-height:1.1;font-weight:500;letter-spacing:-.02em;margin:26px 0 8px}
h2{font-size:25px;line-height:1.2;font-weight:500;margin:38px 0 8px}p{margin:0 0 14px}.sum{color:#5d574d}
em{font-style:normal;border-bottom:1px dotted #8b8579}a{color:inherit;text-underline-offset:4px}
button{min-height:44px;border:0;border-radius:9px;background:#f8f6f1;color:inherit;font-size:15px;font-weight:600;padding:0 12px;cursor:pointer;touch-action:manipulation}
button:focus-visible,.scroll:focus-visible{outline:3px solid #2b4f9e;outline-offset:2px}
.seg{display:flex;gap:3px;background:#dedad1;border-radius:11px;padding:3px}.seg button,nav button{background:transparent}
[aria-pressed=true],[aria-current=true]{background:#fffefa!important;box-shadow:0 1px 3px #0003}
figure{margin:22px 0}figcaption{font-size:15px;font-weight:700;margin-bottom:8px}
.row{display:flex;flex-wrap:wrap;gap:8px;justify-content:space-between;align-items:center;margin-bottom:10px}
.play{background:#22201d;color:#fff;min-width:104px}.play:before{content:"▶";font-size:11px;margin-right:8px}.play.on:before{content:"■"}
.board{position:relative}img{display:block;width:100%;border-radius:10px}
.board i{position:absolute;aspect-ratio:1;transform:translate(-50%,-50%);border-radius:50%;border:3px solid #d4661c;box-shadow:0 0 0 3px #fff}
.wheel img{max-width:400px;margin:auto}.cue{font-size:14px;line-height:1.45;margin:8px 0 0;color:#4d483f}
.pair div{display:flex;gap:12px}.chord{flex:1;max-width:170px;padding:8px;height:auto}.chord.on{box-shadow:0 0 0 3px #d4661c}
.bars{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}.bars span{background:#f8f6f1;border-radius:8px;padding:12px 10px;font:700 17px Acc,system-ui,sans-serif}
.bars .now{background:#22201d;color:#fff}blockquote{margin:24px 0;padding:14px 16px;background:#fffefa;border-radius:10px;border-left:4px solid #2b4f9e}
.scroll{overflow-x:auto;margin:0 0 16px}table{border-collapse:collapse;width:100%;font-size:15px;line-height:1.4}th,td{text-align:left;vertical-align:top;padding:9px 12px 9px 0;border-bottom:1px solid #cfcbc2}
.note{font-size:15px;background:#dedad1;border-radius:10px;padding:12px 14px}[hidden]{display:none!important}`;

const js = `
const A=/*DATA*/null,$=(s,e=document)=>[...e.querySelectorAll(s)];let ctx,cache={},live=null;
const buffer=id=>cache[id]||(cache[id]=(()=>{const s=atob(A.pcm[id]),n=s.length/2,b=ctx.createBuffer(1,n,A.rate),d=b.getChannelData(0);for(let i=0;i<n;i++){let v=s.charCodeAt(2*i)|s.charCodeAt(2*i+1)<<8;d[i]=(v>32767?v-65536:v)/32768}return b})());
function halt(){if(!live)return;const l=live;live=null;cancelAnimationFrame(l.raf);const t=ctx.currentTime;l.g.gain.cancelScheduledValues(t);l.g.gain.setValueAtTime(l.g.gain.value,t);l.g.gain.linearRampToValueAtTime(0,t+.04);l.src.stop(t+.05);l.off()}
function sound(id,gain,when,at,loop){const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buffer(id);if(loop){src.loop=true;[src.loopStart,src.loopEnd]=loop}g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(gain,when+.006);src.connect(g).connect(ctx.destination);src.start(when,at);return{src,g}}
async function wake(){ctx||(ctx=new(window.AudioContext||window.webkitAudioContext)());if(ctx.state!=='running')await ctx.resume()}
const press=(f,b)=>$('.seg button',f).forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
const pick=f=>$('.seg [aria-pressed=true]',f)[0].dataset.v;
for(const f of $('.neck')){const go=$('.play',f)[0];
 const clear=()=>$('i',f).forEach(x=>x.remove());
 $('.seg button',f).forEach(b=>b.onclick=()=>{if(live&&live.f===f)halt();press(f,b);$('[data-for]',f).forEach(x=>x.hidden=x.dataset.for!==b.dataset.v)});
 go.onclick=async()=>{const mine=live&&live.f===f;halt();if(mine)return;await wake();const id=pick(f),m=A.boards[id],t0=ctx.currentTime+.05,s=sound(id,2.8,t0,0);
  go.textContent='Stop';go.classList.add('on');const me=live={...s,f,off(){clear();go.textContent='Play';go.classList.remove('on')}};s.src.onended=()=>{if(live===me)halt()};
  const board=$('.board',f).find(x=>x.dataset.for===id);let was=-1;(function tick(){if(live!==me)return;const beat=(ctx.currentTime-t0)*m.bpm/60,n=m.beats.filter(b=>b<=beat).length-1;if(n!==was&&n>=0){was=n;clear();const k=m.marks[n],r=document.createElement('i');r.style.cssText='left:'+k.x*100+'%;top:'+k.y*100+'%;width:'+k.w*118+'%';board.append(r)}me.raf=requestAnimationFrame(tick)})()}}
for(const f of $('.band')){const go=$('.play',f)[0],cue=$('.cue',f)[0],rest=cue.textContent,spans=$('.bars span',f);
 const names=()=>A.bands[pick(f)].chords.forEach((c,i)=>spans[i].textContent=c.replace('b','♭'));names();
 const start=(me,pos,when)=>{const id=pick(f),bar=240/A.bands[id].tempo;Object.assign(me,sound(id,.8,when,pos,[bar*2,bar*6]),{t0:when-pos,bar});};
 // Where the clip is now: the count-in bar, then bars 1 to 4 round and round. The loop point sits one bar in, so no join is heard.
 const where=(me,t)=>{const p=t-me.t0;return p<me.bar*6?p:me.bar*2+(p-me.bar*2)%(me.bar*4)};
 $('.seg button',f).forEach(b=>b.onclick=()=>{press(f,b);names();if(live&&live.f===f){const me=live,t=ctx.currentTime+.03,pos=where(me,t);me.g.gain.setValueAtTime(.8,t);me.g.gain.linearRampToValueAtTime(0,t+.03);me.src.stop(t+.05);start(me,pos,t)}});
 go.onclick=async()=>{const mine=live&&live.f===f;halt();if(mine)return;await wake();const me=live={f,off(){spans.forEach(s=>s.classList.remove('now'));cue.textContent=rest;go.textContent='Play along';go.classList.remove('on')}};start(me,0,ctx.currentTime+.06);go.textContent='Stop';go.classList.add('on');
  (function tick(){if(live!==me)return;const beat=Math.max(0,Math.floor(where(me,ctx.currentTime)/me.bar*4+.001)),bar=Math.floor(beat/4)-1;spans.forEach((s,i)=>s.classList.toggle('now',bar>=0&&bar%4===i));const say=(bar<0?'Count-in: ':'Beat ')+(beat%4+1);if(cue.textContent!==say)cue.textContent=say;me.raf=requestAnimationFrame(tick)})()}}
$('.chord').forEach(b=>b.onclick=async()=>{halt();await wake();const s=sound(b.dataset.clip,2.4,ctx.currentTime+.03,0);b.classList.add('on');const me=live={...s,f:b,off(){b.classList.remove('on')}};s.src.onended=()=>{if(live===me)halt()}});
function show(id){halt();$('article').forEach(a=>a.hidden=a.id!==id);$('nav button').forEach(b=>b.setAttribute('aria-current',String(b.dataset.id===id)));scrollTo(0,0)}
$('nav button').forEach(b=>b.onclick=()=>show(b.dataset.id));
$('article a').forEach(a=>a.onclick=e=>{e.preventDefault();show(a.getAttribute('href').slice(1))});
addEventListener('pagehide',halt);document.addEventListener('visibilitychange',()=>document.hidden&&halt());show('LX-FIFTHS');`;

const data = JSON.stringify({ rate: meta.rate, boards: meta.boards, bands: meta.bands, pcm });
const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Interval · two draft lessons</title><style>${css}</style><body><nav aria-label="Lessons"><button type="button" data-id="LX-FIFTHS">1 · The circle</button><button type="button" data-id="HLS-KEYS">2 · New key</button></nav><main>${lessons.map((x) => x.html).join('\n')}<p class="note">This is an offline copy of two drafts, with sound and pictures recorded from Interval. The live wheel, the neck you can start from any note, and Open in Jam are in the app.</p></main><noscript>Open this file in a browser to play it.</noscript><script>${js.replace('/*DATA*/null', () => data)}</script></body></html>`;
fs.writeFileSync(path.join(here, 'Interval-lessons.html'), html);
console.log('Interval-lessons.html', (Buffer.byteLength(html) / 1e6).toFixed(1), 'MB');
