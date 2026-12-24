// Loopback, read-only, explicit asset list. No upload, inbox or proxy.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {rehearsalBook} from '../human/book.mjs';
import {clips,out} from './clips.mjs';
import {scenes} from '../returns/scenes.mjs';

export function serve(port=0){
  const paths=new Map();
  const local='dev/sound-lab/recognition/';
  const add=(url,path,type)=>paths.set(url,{path,type});
  add('/',local+'index.html','text/html; charset=utf-8');
  add('/room.css',local+'room.css','text/css');
  add('/icon.svg',local+'icon.svg','image/svg+xml');
  add('/notes',local+'README.md','text/plain; charset=utf-8');
  add('/returns','dev/sound-lab/returns/README.md','text/plain; charset=utf-8');
  add('/anticipation','dev/sound-lab/anticipation/README.md','text/plain; charset=utf-8');
  add('/human/touch.mjs','dev/sound-lab/human/touch.mjs','text/javascript; charset=utf-8');
  add('/personality/band.mjs','dev/sound-lab/personality/band.mjs','text/javascript; charset=utf-8');
  add('/slipstream/hands.mjs','dev/sound-lab/slipstream/hands.mjs','text/javascript; charset=utf-8');
  for(const file of ['live','players'])
    add('/ensemble/'+file+'.mjs','dev/sound-lab/ensemble/'+file+'.mjs','text/javascript; charset=utf-8');
  for(const file of ['held','feel'])
    add('/harmony/'+file+'.mjs','dev/sound-lab/harmony/'+file+'.mjs','text/javascript; charset=utf-8');
  for(const file of ['pulse','conductor'])
    add('/anticipation/'+file+'.mjs','dev/sound-lab/anticipation/'+file+'.mjs','text/javascript; charset=utf-8');
  add('/memory.mjs','dev/sound-lab/returns/memory.mjs','text/javascript; charset=utf-8');
  add('/recognition/reply.mjs',local+'reply.mjs','text/javascript; charset=utf-8');
  add('/music-brain.js','music-brain.js','text/javascript; charset=utf-8');
  for(const m of ['app','ear','strings','input','match','session','reply','player'])
    add('/'+m+'.mjs',local+m+'.mjs','text/javascript; charset=utf-8');
  for(const n of ['folio-newsreader-normal-6e4f2958c3.woff2','folio-newsreader-italic-5dfcd10d24.woff2','interval-sans-normal-4d357f0851.woff'])
    add('/fonts/'+n,'fonts/'+n,n.endsWith('2')?'font/woff2':'font/woff');
  for(const [key,count] of [['inst/piano',3],['inst/bass',2],['kits/drs',1]]){
    add('/'+key+'.json',key+'.json','application/json');
    for(let i=0;i<count;i++){
      const file=key+(count===1?'':'-'+i)+'.mp3';
      add('/'+file,file,'audio/mpeg');
    }
  }
  const available=clips.filter(id=>['dry','amp'].every(tag=>existsSync(out+id+'-'+tag+'.f32')));
  for(const id of available)for(const tag of ['dry','amp']){
    const file=id+'-'+tag+'.f32';
    add('/demo/'+file,out+file,'application/octet-stream');
  }
  function pair(folder,id){
    const prefix='dev/sound-lab/out/'+folder+'/'+id+'-';
    if(!['dry','amp'].every(tag=>existsSync(prefix+tag+'.f32')))return false;
    for(const tag of ['dry','amp'])
      add('/demo/'+id+'-'+tag+'.f32',prefix+tag+'.f32','application/octet-stream');
    return true;
  }
  const comparison=pair('anticipation','turn'),sustain=pair('harmony','take');
  const book=JSON.stringify({refs:rehearsalBook(),available,comparison,sustain,ensemble:true,personalities:true});
  const score=JSON.stringify(scenes());
  const server=createServer(async(req,res)=>{
    const host='127.0.0.1:'+server.address().port;
    const deny=()=>res.writeHead(404).end();
    if(req.method!=='GET'||req.headers.host!==host||
       req.headers.origin&&req.headers.origin!=='http://'+host)return deny();
    res.setHeader('Content-Security-Policy',"default-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
    res.setHeader('Cross-Origin-Resource-Policy','same-origin');
    res.setHeader('Cache-Control','no-store');
    res.setHeader('Permissions-Policy','camera=(), microphone=(self)');
    if(req.url==='/book.json')return res.writeHead(200,{'content-type':'application/json'}).end(book);
    if(req.url==='/form.json')return res.writeHead(200,{'content-type':'application/json'}).end(score);
    const asset=paths.get(req.url);
    if(!asset)return deny();
    try{
      const buffer=await readFile(asset.path);
      res.writeHead(200,{'content-type':asset.type}).end(buffer);
    }catch{deny();}
  });
  return new Promise((resolve,reject)=>{
    server.once('error',reject).listen(port,'127.0.0.1',()=>resolve({server,url:'http://127.0.0.1:'+server.address().port+'/'}));
  });
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {url}=await serve(Number(process.argv[2]??4311));
  console.log('Interval · Listen & reply    '+url);
  console.log('Ctrl+C closes this local server.');
}
