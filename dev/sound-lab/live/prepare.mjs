// Run from the checkout root. No app state or saved instrument preferences.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createServer} from 'node:http';
import {once} from 'node:events';
const {chromium}=createRequire(import.meta.url)('playwright');
const electric=process.argv.includes('--electric');
const acoustic=process.argv.includes('--acoustic');
const amplified=process.argv.includes('--amplified');
const song=amplified||acoustic||electric||process.argv.includes('--song');
const track='dev/sound-lab/live/',out='dev/sound-lab/out/'+(amplified?'06':acoustic?'05':electric?'04':song?'03':'02')+'/';
mkdirSync(out,{recursive:true});
const files={};
function read(path) {
  const bytes=readFileSync(path);
  files[path]=createHash('sha256').update(bytes).digest('hex');
  return bytes;
}
const cat=read('dev/src/page/band/04-catalogue-templates.js').toString();
const io=read('dev/src/page/band/05-transport-io.js').toString();
const moduleStart=cat.indexOf('__mods["kits"]');
if(moduleStart<0 || !io.includes('__mods["exporters"]')) throw Error('Kit loader moved');
const loader=cat.slice(moduleStart)+io.split('__mods["exporters"]')[0];
const server=createServer((req,res)=>{
  if(req.url==='/')return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html>');
  const file=req.url.slice(1);
  const extra=acoustic && /^(?:acoustic\/(?:build|voices|melody|rhythm|steel|score)\.mjs|inst\/(?:acoustic|nylon)-hd(?:-\d+)?\.(?:json|mp3))$/.test(file) ||
    amplified && /^(?:amplified\/(?:build|score|rhythm)|electric\/takes)\.mjs$/.test(file) ||
    electric && /^electric\/(?:build|strings|score|takes)\.mjs$/.test(file) || song && /^(?:inst\/lead(?:-takes)?(?:-\d+)?\.(?:mp3|json)|(?:song\/(?:build|strings|score|articulations)|live\/(?:bank|kit|pocket)|guitar)\.mjs|rig\/(?:index\.js|nam-worklet\.js|nam-engine\.wasm|riffsmith-clean\.json))$/.test(file);
  if(song && /^darkblack\/(manifest\.json|darkblack_[a-z0-9_]+\.wav)$/.test(file)){
    try{
      const bytes=read('dev/sound-lab/out/03/'+file);
      return res.writeHead(200,{'Content-Type':file.endsWith('.json')?'application/json':'audio/wav'}).end(bytes);
    }catch{return res.writeHead(404).end();}
  }
  if(!extra && !/^(?:inst\/bass-hd(?:-\d+)?|kits\/(?:tight|perc))\.(?:mp3|json)$/.test(file) &&
     !['studio-room.js','rooms/room.wav','rooms/rooms.json'].includes(file) &&
     !/^(bank|kit|pocket)\.mjs$/.test(file))return res.writeHead(404).end();
  try{
    const js=file.endsWith('mjs');
    const bytes=read(js?(extra?'dev/sound-lab/':track)+file:file);
    res.writeHead(200,{'Content-Type':js||file.endsWith('.js')?'text/javascript':
      file.endsWith('json')?'application/json':file.endsWith('.wav')?'audio/wav':'audio/mpeg'}).end(bytes);
  }catch{res.writeHead(404).end();}
});
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try {
  server.listen(0,'127.0.0.1');await once(server,'listening');
  const page=await browser.newPage({serviceWorkers:'block'});
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  const bank=await page.evaluate(async ({text,path})=>(await import(path)).build(text),
    {text:loader,path:amplified?'/amplified/build.mjs':acoustic?'/acoustic/build.mjs':electric?'/electric/build.mjs':song?'/song/build.mjs':'/bank.mjs'});
  writeFileSync(out+'bank.json',JSON.stringify(bank));
  const loaderHash=createHash('sha256').update(loader).digest('hex');
  writeFileSync(out+'sources.json',JSON.stringify({browser:browser.version(),loaderHash,files},null,2));
  console.log('Compiled',bank.samples.length,'recordings in',bank.groups.length,'bass groups and a stereo kit');
  console.log(bank.sections??bank.bars);
} finally {server.close();await browser.close();}
