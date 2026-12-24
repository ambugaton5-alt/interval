const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events'),fs=require('fs'),path=require('path');
const out=(name,x)=>fs.writeFileSync(path.join(__dirname,name),JSON.stringify(x,null,2));
const names={neck:'fretboard/shapes',boxes:'fretboard/boxes',chords:'fretboard/chords',intervals:'fretboard/intervals',modes:'fretboard/modes',common:'fretboard/common?key=F&scale=major',guide:'fretboard/guide',inversions:'fretboard/chords?cv=voices',compare:'practice/compare',tools:'practice',pulse:'practice',ear:'practice',tuner:'practice',measure:'fretboard/shapes',scales:'fretboard/shapes',string:'fretboard/string',construction:'fretboard/build',joins:'fretboard/compare',examples:'fretboard/explain?demo=D01'};
async function main(){
let server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:process.env.INK_DIR||process.cwd(),windowsHide:true}),browser;
try{
let base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
const selected=process.argv.slice(2), log={};
for(let id of selected.length?selected:Object.keys(names)){
const p=await browser.newPage({viewport:{width:412,height:749},hasTouch:true,serviceWorkers:'block'}),errors=[],steps=[];
p.setDefaultTimeout(8500);p.on('pageerror',e=>errors.push(e.message));
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
await p.addInitScript(()=>{localStorage.setItem('interval.tour.v1','done');window.notes=[];addEventListener('ivl-notes',e=>notes.push(e.detail.midis))});
const snap=async name=>{await p.waitForTimeout(380);steps.push(await p.evaluate(n=>({name:n,hash:location.hash,text:document.body.innerText.slice(0,3800),notes:window.notes,buttons:[...document.querySelectorAll('button,a,select,input,[role=tab],[role=radio],[role=menuitem]')].filter(e=>e.getClientRects().length).map(e=>[(e.innerText||e.ariaLabel||e.title||e.value||'').trim().slice(0,48),e.dataset.k||e.dataset.act||e.dataset.tab||e.id||e.className].join('~')).slice(0,110)}),name));if(name==='capture')await p.screenshot({path:path.join(__dirname,id+'.jpg'),quality:89})};
const key=k=>p.locator('[data-k="'+k+'"]:visible').first(),tap=async s=>{let e=typeof s==='string'?key(s):s;await e.tap();await p.waitForTimeout(220)};
try{
await p.goto(base+'index.html#/'+names[id],{waitUntil:'domcontentloaded',timeout:28000});await p.waitForFunction(()=>!!window.interval?.api);await p.waitForTimeout(950);
if(id==='pulse')await p.evaluate(()=>window.IntervalRhythm.open());
if(id==='ear'||id==='tuner')await p.evaluate(ear=>window.IntervalTunerOpen(ear?{mode:'ear'}:{}),id==='ear');
if(id==='measure'||id==='scales')continue;
await snap('capture');
}catch(e){errors.push(String(e))}
finally{out(id+'.json',{id,errors,steps});await p.close();console.log(id,errors,steps[0]?.text.slice(0,90))}
}
}finally{await browser?.close();server.kill()}}
main().catch(e=>{console.error(e);process.exitCode=1});
