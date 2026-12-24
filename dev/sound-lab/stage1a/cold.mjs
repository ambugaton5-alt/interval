// Independent phone baseline. Same six-second window as budget_bytes.py.txt.
// Count unique local page resources, separate from service-worker installation.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import { root,chrome } from './browser.mjs';

const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:root,windowsHide:true});
try{
  const [msg]=await once(server.stdout,'data');
  const base=msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
  for(const scheme of ['light','dark']){
    await chrome(base+'index.html#/jam',async ({evaluate,errors})=>{
      await sleep(6000);
      const paths=await evaluate(`[...new Set(['index.html',...performance.getEntriesByType('resource')
        .filter(r=>r.name.startsWith(location.origin+'/')).map(r=>new URL(r.name).pathname.slice(1))])]`);
      let raw=0,gzip=0,mp3=0;
      for(const file of paths){
        const bytes=readFileSync(path.join(root,file));
        if(file.endsWith('.mp3')){mp3+=bytes.length;continue;}
        raw+=bytes.length;
        gzip+=/\.(woff2?|png|jpg|webp)$/.test(file)?bytes.length:gzipSync(bytes,{level:6}).length;
      }
      console.log(scheme,{raw,gzip,mp3,files:paths.length,errors,
        page:await evaluate('[location.hash,innerWidth,document.documentElement.dataset.theme,document.body.className]')});
      console.log(paths.join(' '));
    },scheme);
  }
} finally {server.kill()}
