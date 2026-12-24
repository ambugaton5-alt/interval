// Private, disposable build inputs and public rollback files. Never copy a browser profile.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';

const run = (cmd,args,cwd='.') => execFileSync(cmd,args,{cwd,windowsHide:true,maxBuffer:64000000});
const sha = file => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const dir = fs.mkdtempSync(path.join(os.tmpdir(),'interval-candidate-'));
console.log(dir);
const files = [...fs.readdirSync('.').filter(f=>/^[\w-]+\.(html|js|json|css|svg|webmanifest)$/.test(f)),
  'fonts','paper','optics','rig','inst','kits','rooms','dev/src','dev/content','dev/corpus','dev/tools',
  'dev/tests','dev/android/src','dev/android/export.js','dev/project/handoffs/u13-correction',
  // The default Node suite also reads these files. Keep the private snapshot
  // runnable without copying performance captures or unrelated team notes.
  '.assetsignore','.gitignore',
  'dev/project/library/lib.mjs','dev/sound-lab/score-band/score.mjs','dev/sound-lab/score-band/volum.json',
  ...['plan','studies','acoustic','phrase','recordings'].map(name=>'dev/performance/'+name+'.mjs'),
  ...['readings/u14.md','examples/u14-answer.md','collections/uke-mastery-path.md']
    .map(file=>'dev/project/handoffs/conv10-pilot/'+file),
  'dev/project/audit/mastering-dec13','dev/project/audit/dec14-roadmap','tools'];
// Desktop previews contain complete runtime copies. Keep the launcher
// sources in the snapshot without recursively carrying older builds.
const desktopOutput = path.normalize('dev/tools/desktop/out');
const include = file => path.normalize(file) !== desktopOutput;
function manifest(root) {
  const hashes = {};
  function visit(f) {
    if(!include(f)) return;
    const p=path.join(root,f), stat=fs.lstatSync(p);
    if(stat.isDirectory()) for(const k of fs.readdirSync(p).sort()) visit(f+'/'+k);
    else if(stat.isFile()) hashes[f]=sha(p);
    else throw Error('Unexpected file type '+f);
  }
  files.forEach(visit);
  return hashes;
}
const head=run('git',['rev-parse','HEAD']).toString().trim();
const initial=manifest('.');
for(const f of files) fs.cpSync(f,path.join(dir,f),{recursive:true,filter:include});
// The server excludes dev/. A JSON file at the root would also change the
// service worker's shell manifest the next time this snapshot is checked.
const evidence=path.join(dir,'dev');
fs.writeFileSync(path.join(evidence,'authored.diff'),run('git',['diff','--binary','HEAD','--','dev/src','dev/content','dev/corpus','dev/android','dev/tools','dev/tests']));
assert.deepEqual(manifest(dir),initial,'Inputs changed during freeze. Discard this copy.');
const check = () => {
  for(const mode of ['build','check']) run(process.execPath,['dev/tools/build_node.mjs',mode],dir);
  for(const tool of ['page','lenses']) run(process.env.PYTHON || 'python',['-I','dev/tools/'+tool+'.py.txt','check'],dir);
  return manifest(dir);
};
const built=check();
const changed=Object.keys(initial).filter(k=>initial[k]!==built[k]);
if(!process.argv.includes('--regenerate')) assert.deepEqual(changed,[],'Out-of-date products');
fs.writeFileSync(path.join(evidence,'candidate.json'),JSON.stringify({
  head,node:process.version,platform:os.platform(),arch:os.arch(),changed,files:built
},null,2));
assert.deepEqual(check(),built,'Build drift with snapshot evidence present');
console.log('Verified',Object.keys(built).length,'files, page',built['index.html'],'regenerated',changed);
