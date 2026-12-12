// Serve only this handoff and the assets it uses, on a fresh origin.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname} from 'node:path';
const base = new URL('../../../',import.meta.url);
const entry = '/dev/design/dec11/index.html';
const allowed = /^\/(dev\/design\/dec11\/(index.html|desk.css|desk.js|guitar.js)|dev\/src\/page\/blocks\/(15-fw-icons|56-iv-marks)\.js|folio-lit\.js|folio\.css|icon\.svg|paper\/folio\/[\w.-]+\.webp|fonts\/[\w.-]+\.woff2|inst\/acoustic(\.json|-[0-4]\.mp3))$/;
const types = {'.css':'text/css','.js':'text/javascript','.html':'text/html','.svg':'image/svg+xml','.mp3':'audio/mpeg','.json':'application/json','.webp':'image/webp','.woff2':'font/woff2'};
const server=createServer(async(req,res)=>{
  req.url=req.url.split('?')[0].replace(/^\/dev\/design\/dec11\/paper\//,'/paper/');
  if(req.url==='/'){res.writeHead(302,{Location:entry}).end();return}
  if(allowed.test(req.url))try{
    const data=await readFile(new URL('.'+req.url,base));
    res.writeHead(200,{'Content-Type':types[extname(req.url)]}).end(data);return
  }catch{}
  res.writeHead(404).end();
});
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+entry));
