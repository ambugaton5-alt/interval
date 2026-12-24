const {run,key,write,build}=require('./inspect.cjs'),{PNG}=require('pngjs');
function luminance(rgb){return rgb.map(n=>n/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0)}
function ratio(f,b){let a=luminance(f),c=luminance(b);return +((.05+Math.max(a,c))/(.05+Math.min(a,c))).toFixed(2)}
run(async (page,browser)=>{
let result={build,browser,samples:[],sizes:{}}
for(let night of [false,true]){
const {p,tap}=await page(390,844,night);
async function check(label,selector){
await p.waitForTimeout(400);
const el=p.locator(selector).first();
const style=await el.evaluate(e=>{let r=e.getBoundingClientRect(),s=getComputedStyle(e);return {x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),font:s.fontSize,ink:s.color.match(/\d+/g).map(Number)}});
let {x,y,w,h,ink}=style;
await el.evaluate(e=>e.style.setProperty('visibility','hidden','important'));
const png=PNG.sync.read(await p.screenshot());await el.evaluate(e=>e.style.removeProperty('visibility'));
let samples=[];for(let i=y+2;i<y+h-2;i++)for(let j=x+2;j<x+w-2;j++){let n=4*(i*390+j);samples.push([...png.data.subarray(n,n+3)])}
samples.sort((a,b)=>luminance(a)-luminance(b));let bg=samples[Math.floor(samples.length/2)];
result.samples.push({night,label,...style,bg,contrast:ratio(ink,bg),proposed:ratio(night?[238,234,225]:[78,74,67],bg)})
}
await check('Open strings','.iv-sth-kick');await check('Practice','[data-k="stand-practice"] :text("Practice")');await check('Quick guide','.iv-sth-guide');await tap('nav-practice');await check('Down 1 semitone','.is-move:text("semitone")');await p.close();write('ink.json',result)
}
const {p,tap}=await page(360,640);
for(let scale of ['normal','room']){
await tap('nav-stand');await tap('settings');await tap('set-cat-look');await tap('set-scale:'+scale);await p.keyboard.press('Escape');await p.waitForTimeout(550);
const stats=async()=>p.evaluate(()=>[document.documentElement.dataset.scale,...[...document.querySelectorAll('.iv-navitem-t,.iv-sth-instrument,.iv-s3-tile-d,.iv-lx-chip')].filter(e=>e.offsetWidth).slice(0,15).map(e=>[e.innerText.slice(0,10),getComputedStyle(e).fontSize])]);
result.sizes[scale]=[await stats()];await tap('nav-library');await p.waitForTimeout(500);result.sizes[scale].push(await stats());write('ink.json',result)
}
await p.close()})
