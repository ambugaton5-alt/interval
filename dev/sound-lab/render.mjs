import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {join, extname} from 'node:path';
import {scores,rate,sha} from './session.mjs';
import trace from '../tools/sound_trace.cjs';
import study from '../tools/sound_study.cjs';

const {chromium} = createRequire(import.meta.url)('playwright');
const dir = 'dev/sound-lab', out = dir+'/out';
const read = file => readFileSync(file,'utf8');
const charts = await scores();
mkdirSync(out,{recursive:true});
const inputs = {};
const a = 'dev/src/page/band/04-catalogue-templates.js', b = 'dev/src/page/band/05-transport-io.js';
const loader = read(a).slice(read(a).indexOf('__mods["kits"]')) + read(b).split('__mods["exporters"]')[0];
const engine = trace.engine();
if (loader.indexOf('__mods["kits"]') !== 0 || !loader.endsWith('})();\n') && !loader.endsWith('})();\r\n'))
  throw Error('Kit module boundaries changed');
for (const p of [a,b,dir+'/session.mjs',dir+'/render.mjs','dev/src/page/blocks/08-iv-band-engine.js'])
  inputs[p] = sha(readFileSync(p));
const types = {'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json',
  '.mp3':'audio/mpeg','.wasm':'application/wasm','.wav':'audio/wav'};
// AudioWorklet module fetches bypass page.route. Serve only the study
// modules and public assets over an ephemeral loopback port.
const server = createServer((req,res)=>{
  if (req.url === '/') return res.writeHead(200,{'Content-Type':'text/html'}).end('<!doctype html><title>Offline session</title>');
  const path = req.url.slice(1);
  if (!/^(?:(?:inst|kits|rooms|rig|dev\/sound-lab)\/[\w-]+\.[a-z0-9]+|studio-room\.js)$/.test(path) ||
      !types[extname(path)]) return res.writeHead(404).end();
  try {
    const body = readFileSync(path);
    inputs[path] = sha(body);
    res.writeHead(200,{'Content-Type':types[extname(path)]}).end(body);
  } catch { res.writeHead(404).end(); }
});
const browser = await chromium.launch({channel:'chrome',args:['--mute-audio']});
try {
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  const page = await browser.newPage({serviceWorkers:'block'});
  page.on('pageerror', err => console.error(err));
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.evaluate(async opts => {
    window.studio = await import('/dev/sound-lab/studio.mjs');
    await studio.prepare(opts.loader,opts.engine,opts.rate);
  },{loader,engine,rate});
  const sessions = [];
  for (const chart of charts) {
    const {id,title,hint,bpm,meter,frames,marks,roles,seed,sourceHash,eventHash} = chart;
    const trace = await page.evaluate(score=>studio.render(score),chart);
    const stems = {};
    for (const role of roles) {
      const count = await page.evaluate(r=>{window.clip=parts[r];return clip.length;},role);
      const bytes = await study.bytes(page,'clip');
      if (bytes.length !== frames*count*4) throw Error('Wrong stem length');
      const file = id+'-'+role+'.f32';
      writeFileSync(join(out,file),bytes);
      stems[role] = {file,count,hash:sha(bytes)};
    }
    console.log(id,trace.hits,'hits',trace.bass.length,'bass',trace.gtr?.length || 0,'guitar',frames,'frames');
    sessions.push({id,title,hint,bpm,meter,frames,rate,marks,seed,sourceHash,eventHash,stems,trace});
  }
  writeFileSync(out+'/sessions.json',JSON.stringify({browser:browser.version(),inputs,sessions},null,2)+'\n');
} finally { server.close(); await browser.close(); }
