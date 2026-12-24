const {run,write,key,build}=require('./inspect.cjs');
function measure(){
const targets=[],text=[],w=innerWidth,h=innerHeight,sel='button,a[href],input,select,summary,[role="button"],[role="tab"],[role="slider"]';
const rect=r=>[r.x,r.y,r.width,r.height].map(Math.round);
const visible=(el,r)=>r.width>2&&r.height>2&&r.left<w&&r.top<h&&r.bottom>0&&r.right>0&&el.checkVisibility({opacityProperty:true,visibilityProperty:true});
const hit=(el,r)=>el.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
for(let el of document.querySelectorAll(sel)){const r=el.getBoundingClientRect();if(!visible(el,r)||!hit(el,r))continue;
targets.push([el.dataset.k||el.getAttribute('aria-label')||el.innerText?.trim()?.slice(0,36)||el.className,...rect(r)])}
const walk=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
while(walk.nextNode()){
const n=walk.currentNode,el=n.parentElement,t=n.textContent.trim();if(!t||!el||el.closest('svg,style,script,option'))continue;
let range=new Range();range.selectNodeContents(n);const r=[...range.getClientRects()].find(r=>visible(el,r)&&hit(el,r));if(!r)continue;
const s=getComputedStyle(el);
text.push([t.slice(0,44),parseFloat(s.fontSize),s.lineHeight,s.fontWeight,s.fontFamily.split(',').slice(0,2).join(','),s.color,el.className,...rect(r)])}
return {route:location.hash,viewport:[w,h],pageWidth:document.documentElement.scrollWidth,targets,text}
}
let sizes={phone:[390,844],night:[390,844,true],desk:[1440,900],small:[320,568],wide:[808,325],tablet:[768,1024],room:[360,640]};
run(async (page,browser)=>{
async function series(name){
const [w,h,d]=sizes[name];let {p,tap,snap,keys}=await page(w,h,d);let data={build,browser,states:{}};
const take=async n=>{await snap(name+'-'+n);data.states[n]=await p.evaluate(measure);write(name+'.json',data)};
const go=async r=>{await p.evaluate(r=>location.hash='#/'+r,r);await p.waitForTimeout(500)};
const esc=async()=>{await p.keyboard.press('Escape');await p.waitForTimeout(350)};
try{
if(name==='room'){await tap('settings');await tap('set-cat-look');await tap('set-scale:room');await esc()}
await take('home');await tap('nav-library');await take('library');
if(['phone','desk','night'].includes(name)){
await tap('find');await p.locator(key('find-input')).fill('Fm');await take('find');await esc();await esc();
await p.locator(key('lib-q')).fill('Fm');await take('lookup');await esc();
}
await go('library/chords/Fm');await take('fm');
await go('library/B03');await take('article');
await go('library/practice');await take('study');
await tap('nav-practice');await take('tools');
await tap('nav-fretboard');await take('neck');
if(['phone','desk','night'].includes(name)){
await tap('at-nb-more');await take('neckmenu');await esc();
await tap('ctx-chip');await take('context');await esc();
await tap('tuner');await take('tuner');await esc();
await tap(name==='desk'?'settings-rail':'settings');await tap('set-cat-look');await take('settings');await esc();
}
await tap('nav-jam');await take('jam');
if(['phone','desk','night','small','wide'].includes(name)){
await tap('ivs-song');await take('catalogue');await esc();
await tap('jam-mode:write');await take('write');await tap('jam-mode:studio');await take('studio');await tap('jam-mode:play');
await tap('jam-play');await p.waitForFunction(()=>interval.audio.current()?.carryJam,null,{timeout:25000});await p.waitForTimeout(1700);await take('live');
await tap('nav-library');await take('away');await tap('dock-stop');
}
console.log(name,Object.keys(data.states))
}catch(e){console.log(name,e.message);await keys()}finally{await p.close()}
}
const jobs=process.argv.slice(2);if(!jobs.length)jobs.push(...Object.keys(sizes));while(jobs.length)await series(jobs.shift())
})
