const {chromium}=require('playwright'),{spawn}=require('child_process'),{once}=require('events'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const folder=__dirname, key=k=>'[data-k="'+k+'"]:visible',write=(file,v)=>fs.writeFileSync(path.join(folder,file),JSON.stringify(v,null,1));
const build=crypto.createHash('sha256').update(fs.readFileSync('index.html')).digest('hex').slice(0,16);
async function run(test){
const s=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});let b;
try{const base=(await once(s.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
async function page(width,height,dark=false,route=''){
const p=await b.newPage({viewport:{width,height},hasTouch:width<900,permissions:[],serviceWorkers:'block',colorScheme:dark?'dark':'light'});
p.setDefaultTimeout(26000);p.setDefaultNavigationTimeout(35000);
p.on('pageerror',e=>console.error(e.message));
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
await p.addInitScript(d=>{if(d)localStorage.setItem('interval.prefs.v1',JSON.stringify({theme:'dark'}));Object.defineProperty(navigator,'mediaDevices',{value:undefined})},dark);
await p.goto(base+route,{waitUntil:'domcontentloaded'});await p.waitForSelector(key('nav-stand'));await p.evaluate(()=>document.fonts.ready);
const tap=async k=>{await p.locator(key(k)).first().click();await p.waitForTimeout(300)};
const snap=async n=>{await p.waitForTimeout(550);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:path.join(folder,n+'.jpg'),quality:90})};
const keys=async()=>console.log(p.url().slice(base.length),await p.evaluate(()=>[...document.querySelectorAll('[data-k]')].filter(e=>e.offsetWidth&&e.offsetHeight).slice(0,65).map(e=>e.dataset.k).join(' ')));
return {p,tap,snap,keys}}
console.log(build,b.version());await test(page,b.version())
}finally{await b?.close();s.kill()}}
module.exports={run,write,key,build};
if(require.main===module)run(async page=>{let {p,tap,snap,keys}=await page(390,844);for(let n of ['stand','library','practice','fretboard','jam']){if(n!='stand')await tap('nav-'+n);await snap('pilot-'+n);await keys()}})
