const fs=require('fs');
require('./browser.cjs')(async({b,base,open,save})=>{
let data={chrome:b.version(),sizes:[],views:[]};
for(let theme of ['light','dark']) for(let route of ['jam','library','fretboard','practice','stand']){
const p=await open(412,749,theme),files=new Set();
p.on('request',r=>{if(r.url().startsWith(base))files.add(decodeURIComponent(new URL(r.url()).pathname.slice(1))||'index.html')});
await p.go(route,6000);
let rows=[...files].map(f=>[f,fs.existsSync(f)?fs.statSync(f).size:0]);
let sum=audio=>rows.filter(([f])=>f.endsWith('.mp3')===audio).reduce((n,[f,b])=>n+b,0);
data.sizes.push({route,theme,actual:p.url().split('#')[1],raw:sum(false),audio:sum(true),rows});save('coverage',data);await p.close()
}
for(let [w,h] of [[412,749],[808,325],[3440,1440],[360,640],[1366,768]]) for(let theme of ['light','dark']){
const p=await open(w,h,theme,{reducedMotion:'reduce'});
for(let route of ['fretboard/keys','fretboard/shapes','fretboard/chords','fretboard/modes','practice/compare','library/practice','jam','stand','library','library/terms','practice']){
try{
await p.go(route,900);
let info=await p.evaluate(()=>{
let controls=[...document.querySelectorAll('button,a[href],input,summary,select,[role=button]')].filter(el=>el.offsetWidth&&el.offsetHeight&&el.getBoundingClientRect().y>=0&&el.getBoundingClientRect().bottom<=innerHeight&&el.getBoundingClientRect().right>0&&el.getBoundingClientRect().x<innerWidth&&!el.closest('[hidden],[inert]'));
return {actual:location.hash,view:[innerWidth,innerHeight],spill:document.documentElement.scrollWidth-innerWidth,heading:document.body.innerText.trim().replace(/\s+/g,' ').slice(0,165),visible:controls.length,small:controls.filter(el=>Math.min(el.offsetWidth,el.offsetHeight)<24).map(el=>el.dataset.k||el.title||el.textContent.slice(0,22)),centreMiss:controls.filter(el=>{let r=el.getBoundingClientRect();return !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}).map(el=>el.dataset.k||el.title||el.textContent.slice(0,22))}
});
if(['fretboard/keys','jam','practice/compare','library/practice'].includes(route))await p.shot([w,theme,route.replace('/','-')].join('-'));
data.views.push({w,h,theme,route,...info,errors:p.errors.splice(0)});
}catch(e){data.views.push({w,h,theme,route,error:e.message})}
save('coverage',data)
}await p.close()
}
})
