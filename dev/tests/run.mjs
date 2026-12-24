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
  ['--test','dev/tests/tempo.cjs'],
  ['--test','dev/tests/today.cjs'],
  ['--test','dev/tests/toolbox_home.cjs'],
  ['--test','dev/tests/toolbox_explore.cjs'],
  ['--test','dev/tests/tess.cjs'],
  ['--test','dev/tests/reference_songs.cjs'],
  ['--test','dev/tests/lesson_tools.cjs'],
  ['--test','dev/tests/reading_tools_phone.cjs'],
  ['--test','dev/tests/scale_ruler.cjs'],
  ['--test','dev/tests/icons.cjs'],
  ['--test','dev/tests/improvise_visual.cjs'],
  ['--test','dev/tests/position_study.cjs'],
  ['--test','dev/tests/practice_band.cjs'],
  ['--test','dev/tests/quick_change.cjs'],
  ['--test','dev/tests/one_note.cjs'],
  ['--test','dev/tests/studies.cjs'],
  ['--test','dev/tests/minifuse.cjs'],
  ['--test','dev/tests/grip_rendering.cjs'],
  ['--test','dev/tests/navigation.cjs'],
  ['--test','dev/tests/room.cjs'],
  ['--test','dev/tests/plain_look.cjs'],
  ['--test','dev/tests/viewports.cjs'],
  ['--test','dev/tests/jam_chart.cjs'],
  ['--test','dev/tests/jam_far.cjs'],
  ['--test','dev/tests/jam_dock.cjs'],
  ['dev/tests/marker_roles.cjs'],
  ['--test','dev/tests/responsive.cjs'],
  ['--test','dev/tests/jam_handoff.cjs'],
  ['--test','dev/tests/major_minor.cjs'],
  ['--test','dev/tests/jam_response.cjs'],
  ['--test','dev/tests/jam_improv.cjs'],
  ['--test','dev/tests/jam_chorus22.cjs'],
  ['--test','dev/tests/track_set221.cjs'],
  ['--test','dev/tests/jam_recall.cjs'],
  ['--test','dev/tests/jam_transfer.cjs'],
  ['--test','dev/tests/jam_transfer_recall.cjs'],
  ['--test','dev/tests/jam_export.cjs'],
  ['--test','dev/tests/session_recovery.cjs'],
  ['--test','dev/tests/audit_repairs.cjs'],
  ['--test','dev/tests/partner_output.cjs'],
  ['--test','dev/tests/remediation.cjs'],
  ['--test','dev/tests/return_flow.cjs'],
  ['--test','dev/tests/search_flow.cjs'],
  ['--test','dev/tests/search_questions.cjs'],
  ['--test','dev/tests/library_front.cjs'],
  ['--test','dev/tests/settings_flow.cjs'],
  ['--test','dev/tests/track_flow.cjs'],
  ['--test','dev/tests/rig_audio.cjs'],
  ['--test','dev/tests/marker_pixels.cjs'],
  ['--test','dev/tests/paper_light.cjs'],
  ['--test','dev/tests/neck_and_charts.cjs'],
  ['--test','dev/tests/smoke.mjs']
] : [
  // This file times 128-frame audio blocks against a wall-clock budget.
  // Run it before the parallel tests so their CPU load cannot skew that measurement.
  ['--test','dev/tests/live_music_replacement.mjs'],
  ['--test', ...files.filter(f => f.endsWith('.mjs') && !['run.mjs','smoke.mjs','harmony_truth.mjs','live_music_replacement.mjs'].includes(f)).map(f => 'dev/tests/'+f)],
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
