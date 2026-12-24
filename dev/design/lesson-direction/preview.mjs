// Local draft viewer. Validate the pair as a batch, then overlay only the in-memory readings.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseReadingMarkdown } from '../../corpus/markdown.mjs';
import { validateParsedItem } from '../../corpus/store.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)), root=path.resolve(here,'../../..');
const read=f=>fs.readFileSync(path.resolve(root,f),'utf8');
function pair(){
  return ['LX-INWARD','HLS-LANDING'].map(id=>{
    const parsed=parseReadingMarkdown(read(path.join(here,'lessons',id+'.md')),{root});
    if(parsed.reading.id!==id) throw Error('Draft ID mismatch');
    return {...parsed,domain:'reading'};
  });
}
const items=pair(), extraReadings=items.map(p=>p.reading.id);
for(const p of items){
  const result=validateParsedItem(p,{root,extraReadings});
  console.log(result.id,result.wordCount,'words',result.errors,result.warnings);
  if(!result.ok) process.exitCode=1;
}
if(process.exitCode || process.argv.includes('--check')) process.exit(process.exitCode || 0);
const port=Number(process.argv[2] || 41758);
if(port===41731) throw Error('Choose an unused preview port');
const child=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:root,windowsHide:true});
process.on('exit',()=>child.kill());
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>process.exit());
const inner=Number((await once(child.stdout,'data'))[0].toString().match(/127\.0\.0\.1:(\d+)/)[1]);
const fields=['id','slug','kind','topic','title','kicker','minutes','summary','instrument'];
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost');
  if(['/content.json','/content-text.json'].includes(url.pathname)){
    try{
      const data=JSON.parse(read(url.pathname.slice(1)));
      for(const {reading:r} of pair()){
        if(data.readings && !data.readings.some(x=>x.id===r.id))
          data.readings.push(Object.fromEntries(fields.map(k=>[k,r[k]])));
        if(data.bodies)data.bodies[r.id]=r;
      }
      res.writeHead(200,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
      return res.end(JSON.stringify(data));
    }catch(e){res.writeHead(500);return res.end(String(e));}
  }
  if(url.pathname==='/sw.js'){res.writeHead(404);return res.end();}
  const proxy=http.request({hostname:'127.0.0.1',port:inner,path:req.url,method:req.method,headers:req.headers},r=>{
    res.writeHead(r.statusCode,r.headers);r.pipe(res);
  });
  proxy.on('error',()=>{res.writeHead(502);res.end()});
  req.pipe(proxy);
});
server.listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/#/library/LX-INWARD'));
