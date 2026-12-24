const fs=require('fs'),path=require('path'),root=path.resolve(__dirname,'..'), {chromium}=require('playwright'),{once}=require('events'),{spawn}=require('child_process');
const dest=p=>path.join(root,p),save=(name,value)=>fs.writeFileSync(dest(name+'.json'),JSON.stringify(value,null,1));
fs.mkdirSync(dest('plates'),{recursive:true});
module.exports=async (run, webgl=false)=>{
const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{windowsHide:true});let b;
try{
const base=(await once(server.stdout,'data'))[0].toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
b=await chromium.launch({channel:'chrome',args:['--mute-audio',...webgl?[]:['--disable-webgl']]});
async function open(width=412,height=749,theme='light',extra={}){
const p=await b.newPage({viewport:{width,height},isMobile:width<=808,hasTouch:width<=808,permissions:[],serviceWorkers:'block',...extra});
p.setDefaultTimeout(13000);
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
p.errors=[];p.on('pageerror',e=>p.errors.push(e.message));
await p.addInitScript(theme=>{if(!location.href.startsWith('http'))return;
 localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.prefs.v1',JSON.stringify({theme})); window.heard=[];
 addEventListener('ivl-notes',e=>{if(e.detail.src==='score')heard.push(e.detail.midis)});
},theme);
p.go=async(route,delay=430)=>{await p.goto(base+'index.html#/'+route,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>!!window.interval?.context);await p.waitForTimeout(delay)};
p.shot=async name=>p.screenshot({path:dest('plates/'+name+'.jpg'),type:'jpeg',quality:89,timeout:17000});
return p}
await run({b,base,open,save,dest})
}finally{await b?.close();server.kill()}
}
