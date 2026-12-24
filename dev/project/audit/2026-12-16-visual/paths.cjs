const {run,write,key,build}=require('./inspect.cjs');
run(async(page,browser)=>{
const data={build,browser};
for(let [w,h] of [[1440,900],[390,844],[320,568]]){
let {p,tap,snap}=await page(w,h);let points=data[w]=[];
async function log(name){await p.waitForTimeout(470);points.push(await p.evaluate(name=>{
const box=el=>{let r=el.getBoundingClientRect();return [r.left,r.top,r.width,r.height].map(Math.round)};
let els=Object.fromEntries([...document.querySelectorAll('[data-k]')].filter(e=>e.offsetWidth&&/^(nav-(stand|jam|library)|jam-mode:.*|jam-play|dock-stop|tool-neck|cmp-both|study-hear|stand-practice|shelf-practice|find-input|ctx-chip|ivtb-hear-v2-two-chord-warmup|ivs-song)$/.test(e.dataset.k)).map(e=>[e.dataset.k,box(e)]));
return {name,route:location.hash,focus:document.activeElement.dataset.k||document.activeElement.tagName,els}
},name));write('paths.json',data)}
await log('fresh');await tap('stand-practice');await log('from Home');await p.goBack();await log('browser back');
await tap('nav-library');await log('library');if(await p.locator(key('pr-back')).count()){await tap('pr-back');await log('pr back')}
if(await p.locator(key('shelf-practice')).count()){await tap('shelf-practice');await log('from Library')}await tap('nav-practice');await log('tools');await tap('find');await log('find');await p.keyboard.press('Escape');await log('closed');
await tap('nav-fretboard');await tap('at-nb-more');await log('neck options');await p.keyboard.press('Escape');await log('neck closed');
await tap('nav-jam');await log('play');await tap('jam-play');await p.waitForFunction(()=>interval.audio.current()?.carryJam,null,{timeout:25000});await log('playing');
await tap('jam-mode:write');await log('live write');await snap('live-write-'+w);await tap('jam-mode:studio');await log('live studio');
await tap('nav-stand');await log('outside');await tap('dock-stop');await log('stopped');
await p.close();console.log(w,'done')
}
})
