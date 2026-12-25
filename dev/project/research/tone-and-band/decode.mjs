// Local research only. The same alignment and browser decoding as ensemble/decode.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { align, SR } from '../../../src/ensemble/dsp/bank.mjs';

const dir = process.env.IV_DECODED;
if (!dir || !path.isAbsolute(dir)) throw Error('Set IV_DECODED to an absolute private cache path outside Git.');
const root = path.resolve(import.meta.dirname, '../../../..');
if (path.relative(root, dir).split(path.sep)[0] !== '..' && !path.isAbsolute(path.relative(root, dir)))
  throw Error('Choose a folder outside the checkout.');
const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const browser = await chromium.launch({executablePath: process.env.CHROME || undefined});
try {
  const page = await browser.newPage();
  fs.mkdirSync(dir, {recursive:true});
  for (const key of ['electric-hd','chug','lead','lead-takes','strokes','gsd-rock']) {
    const meta = JSON.parse(fs.readFileSync(path.join(root,'inst',key+'.json')));
    for (const [i,part] of meta.parts.entries()) {
      const file = path.join(dir, key+'-'+i+'.f32');
      if (fs.existsSync(file)) continue;
      const source = fs.readFileSync(path.join(root,'inst',part.file)).toString('base64');
      const data = await page.evaluate(async ({source, SR}) => {
        const ctx = new OfflineAudioContext(1, 1, SR);
        const input = Uint8Array.from(atob(source), c=>c.charCodeAt(0));
        const buffer = await ctx.decodeAudioData(input.buffer);
        const pcm = new Uint8Array(buffer.getChannelData(0).buffer);
        let bytes = '';
        for(let j=0;j<pcm.length;j+=32768) bytes+=String.fromCharCode(...pcm.subarray(j,j+32768));
        return btoa(bytes);
      }, {source,SR});
      const b = Buffer.from(data,'base64');
      const y = align(new Float32Array(b.buffer,b.byteOffset,b.length/4),meta.mark,meta.sr);
      fs.writeFileSync(file, Buffer.from(y.buffer,y.byteOffset,y.byteLength));
      console.log(key,i,y.length);
    }
  }
} finally { await browser.close(); }
