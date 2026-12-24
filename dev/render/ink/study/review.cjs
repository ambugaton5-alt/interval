// Assemble an offline print from unmodified, hash-checked view captures.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {hash}=require('../../truth/set-1121/jam/build.cjs');
const [previous,current]=process.argv.slice(2);
assert(current,'Pass the before and after capture folders');
function shot(dir,name,theme,phone){
  const manifest=JSON.parse(fs.readFileSync(path.join(dir,'views'+(phone?'-phone':'')+'.json')));
  const row=manifest.find(s=>s.name===name&&s.theme===theme);
  const data=fs.readFileSync(path.join(dir,row.file));
  assert.equal(hash(data),row.hash);
  if(dir===current)assert.equal(!!row.study,row.want);
  return 'data:image/png;base64,'+data.toString('base64');
}
const subjects=[
 ['walk','Whole neck','An F major walk', 'Follow the red and blue triads past the moving box. The whole page stays visible while the played notes light up. Playback frames can differ by a beat.'],
 ['triads','Night roots','Reading the root at night','Compare the green diamonds at both ends of the board. The night pigment catches more light and the shadows lose strength farther from the desk lamp.',false,'dark'],
 ['box','Position','The C shape','Selecting one position brings its fingering forward. The printed ribbons still show how the next position joins it.'],
 ['grip','Lesson','A three-note grip','Find C, G and E inside the outline. The lamp follows the three stones and leaves enough light to read the rest of the fingering.',true],
 ['lane','One string','A single string at night','Follow the active string from end to end. Its neighbours stay visible for reference.',false,'dark'],
 ['overview','Overview','The full comparison','The final step of the fourth demonstration needs the surrounding pattern. The lamp switches off when that wider view returns.',true],
 ['grip','Auto and Off','The same grip at night','Compare the revised lesson with Study light switched off and on. The printed outline stays in the same place.',true,'dark','even'],
 ['jam','Jam','Playing with the band','Jam keeps its room lighting. The restored paper edge surrounds the playing surface without darkening the string names.',true,'dark']
];
const panels=subjects.map(([name,tab,title,description,phone,theme='light',off],i)=>{
  const images=[shot(off?current:previous,off||name,theme,phone),shot(current,name,theme,phone)];
  return `<section id="s${i}" ${i?'hidden':''}><small>${phone?'Phone size · Standard':'Desktop · High'} &nbsp; / &nbsp; ${theme==='dark'?'Night':'Day'}</small>
  <h2>${title}</h2><p>${description}</p>
  <div class="plates ${phone?'pair':''}">${images.map((url,k)=>{
     const label=off?(k?'Auto':'Off'):(k?'Revised':'Before');
     return `<figure><figcaption>${label}</figcaption><img alt="${label} · ${title}" src="${url}"></figure>`
  }).join('')}</div></section>`;
});
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Interval · Fretboard study light</title><style>
*{box-sizing:border-box}body{margin:0;background:#f6f3ed;color:#24221f;font:16px/1.45 system-ui,sans-serif}
main{width:min(1280px,92%);margin:24px auto}header,nav{display:flex;align-items:center;gap:6px;flex-wrap:wrap}header{justify-content:space-between;padding-bottom:14px;border-bottom:1px solid #cec7bb}
h1,h2{font:normal clamp(24px,3.4vw,42px)/1.1 Georgia,serif;margin:0}h1{font-size:25px}strong{font-weight:650}small,figcaption,header span{font-size:12px;color:#645e55;letter-spacing:.07em;text-transform:uppercase;font-weight:600}
small{color:#913a26}h2{margin-top:5px}p{max-width:76ch;margin:9px 0 20px;color:#514c45}
nav{margin:15px 0 22px}button{background:none;color:inherit;cursor:pointer;border:1px solid #c9c0b2;padding:9px 14px;font:inherit;font-size:14px;border-radius:9px}
button[aria-pressed=true]{background:#24372e;border-color:#24372e;color:#fff}button:focus-visible{outline:3px solid #265499;outline-offset:2px}
.plates{display:grid;gap:15px}.pair{max-width:925px;grid-template-columns:repeat(2,minmax(0,1fr))}
figure{background:#eae5da;padding:10px 12px 14px;border-radius:12px;margin:0;min-width:0}figcaption{padding:0 0 7px}
img{width:100%;height:auto;display:block}footer{border-top:1px solid #cec7bb;padding-top:12px;margin:20px 0;color:#645e55;font-size:13px}
@media(max-width:690px){.pair{grid-template-columns:1fr}button{padding:10px}figure{padding:7px}main{margin:15px auto}header span{font-size:10px}}
</style><main><header><h1><strong>interval</strong> &nbsp; Study light</h1><span>Fretboard &nbsp; / &nbsp; 13 Dec 2026</span></header>
<nav aria-label="Compare views">${subjects.map(([,tab],i)=>`<button aria-controls="s${i}" aria-pressed="${!i}">${tab}</button>`).join('')}</nav>
<article aria-live="polite">${panels.join('')}</article>
<footer>Captured in Chrome at 1520 × 875 and an emulated 412 × 749. Pinch to inspect the paper and the edge of each marker.</footer></main>
<script>const buttons=[...document.querySelectorAll('button')];function show(i){buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',i===j);document.getElementById('s'+j).hidden=i!==j})}buttons.forEach((b,i)=>b.onclick=()=>show(i))</script></html>`;
fs.writeFileSync(path.join(__dirname,'index.html'),html);
console.log('Verified',subjects.length*2,'captures,',Buffer.byteLength(html),'bytes');
