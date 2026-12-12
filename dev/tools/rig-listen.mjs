// Local audition only. Serve one generated session and no other checkout files.
import { createServer } from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const session = process.argv[2];
if (!/^session-[a-zA-Z0-9_-]+$/.test(session || '')) throw Error('Pass a session folder name');
const folder = new URL('../project/audit/rig-listening/' + session + '/', import.meta.url);
const html = fileURLToPath(new URL('rig-listen.html', import.meta.url));
const clip = /^\/(?:neon|parked)-(?:studio-(?:clean|crunch|heavy|saved)|(?:standard|modelled)-(?:clean|crunch|heavy))-[AB]\.wav$/;
statSync(new URL('key.json', folder));
const server = createServer((req,res) => {
  const url = req.url;
  const page = url === '/' || url === '/listen.html';
  if (req.headers.host !== '127.0.0.1:' + server.address().port ||
      !['GET','HEAD'].includes(req.method) || !(page || clip.test(url) || url === '/key.json')) {
    res.writeHead(404).end();
    return;
  }
  const file = page ? html : new URL(url.slice(1),folder);
  const size = statSync(file,{throwIfNoEntry:false})?.size;
  if (!size) return res.writeHead(404).end();
  const headers = {
    'Content-Type': page ? 'text/html; charset=utf-8' : clip.test(url) ? 'audio/wav' : 'application/json',
    'Accept-Ranges':'bytes', 'Cache-Control':'no-store', 'Cross-Origin-Resource-Policy':'same-origin'
  };
  const range = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  const start = range ? Number(range[1]) : 0;
  const end = range?.[2] ? Math.min(Number(range[2]),size-1) : size-1;
  if (start > end) return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
  if (range) headers['Content-Range'] = 'bytes '+start+'-'+end+'/'+size;
  res.writeHead(range ? 206 : 200,{...headers,'Content-Length':end-start+1});
  if (req.method==='HEAD') return res.end();
  const stream = createReadStream(file,{start,end});
  res.on('close',()=>stream.destroy());
  stream.on('error',()=>res.destroy()).pipe(res);
});
server.listen(0,'127.0.0.1',()=>console.log('http://127.0.0.1:'+server.address().port+'/'));
