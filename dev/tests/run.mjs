// Run from any directory. Keep browser tests serial and separate from the Node-only default.
import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../',import.meta.url));
const files = readdirSync(new URL('.',import.meta.url)).sort();
const mode = process.argv[2];
if ((mode && mode !== '--browser') || process.argv.length > 3) {
  console.error('Usage: node dev/tests/run.mjs [--browser]');
  process.exit(2);
}
const suites = mode ? [
  ['--test','dev/tests/jam_handoff.cjs'],
  ['--test','dev/tests/rig_audio.cjs'],
  ['--test','dev/tests/marker_pixels.cjs'],
  ['--test','dev/tests/smoke.mjs']
] : [
  ['--test', ...files.filter(f => f.endsWith('.mjs') && !['run.mjs','smoke.mjs','harmony_truth.mjs'].includes(f)).map(f => 'dev/tests/'+f)],
  ['dev/tests/harmony_truth.mjs','--strict'],
  ['dev/project/handoffs/u13-correction/verify.mjs'],
  ['dev/tests/music_brain_v2.js.txt'],
  ['dev/tests/feel_map.js.txt','feel.json','groove.js','dev/src/page/blocks/09-iv-band.js','index.html'],
  ['dev/tests/band_moments.js.txt','dev/src/page/blocks/09-iv-band.js','moments.js']
];

let failures = 0;
for (const args of suites) {
  console.log('\nnode',...args);
  const result = spawnSync(process.execPath,args,{cwd:root,stdio:'inherit',windowsHide:true});
  if (result.status !== 0) {
    failures++;
    console.error('Failed:',args[0] === '--test' ? 'node:test' : args[0],result.error || result.signal || result.status);
  }
}
console.log(suites.length - failures + '/' + suites.length + ' suites passed');
if (!mode) console.log('Browser tests run separately with --browser. Other legacy .txt scripts are outside this suite.');
process.exitCode = failures ? 1 : 0;
