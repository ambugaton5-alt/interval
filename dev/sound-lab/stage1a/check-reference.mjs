// Compare decoded audio, even if a local rebuild changed compression or folder IDs.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { voiceBytes } from './voice-files.mjs';

const root=path.resolve(import.meta.dirname,'../out/stage1a');
let count=0;
for (const file of fs.readdirSync(path.join(import.meta.dirname,'manifests')).filter(f=>/^(desktop|longv).*\.json$/.test(f))) {
  const ref=JSON.parse(fs.readFileSync(path.join(import.meta.dirname,'manifests',file)));
  const actual=JSON.parse(fs.readFileSync(path.join(root,file)));
  assert.match(actual.folder,/^voices-[a-zA-Z0-9_-]+$/);
  for (const k of ['track','pc','sr','tempo']) assert.equal(actual[k],ref[k],file+' '+k);
  const files=actual.renders.flatMap(r=>r.files);
  for (const f of ref.renders.flatMap(r=>r.files)) {
    const local=files.find(x=>x.name===f.name);
    assert.equal(local?.sha256,f.sha256,file+' '+f.name);
    voiceBytes(path.join(root,actual.folder),local);
    count++;
  }
}
assert.equal(count,144);
console.log(count+' prepared stems match the reference.');
