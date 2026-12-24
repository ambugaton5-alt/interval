// Muted end-to-end host proof with the two app prints made by check-ui.cjs.
// Always jam-probe. Never opens the interactive player or chooses an input.
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {start,out,watch} from './launch.mjs';
import {parseSong} from './song.mjs';

const read=name=>parseSong(readFileSync(join(out,'test-'+name+'.bin')));
const first=read('first'), second=read('second');
assert(first.reference && !second.reference);
const home=start('jam-probe',process.argv.includes('--128')?128:64,first,second);
await watch(home,true);
const log=readFileSync(join(home,'status.txt'),'utf8').replaceAll('\r','');
assert.match(log,/reload passed\nPASS\ndone/);
assert.match(log,/ready\t4\tBand only\t1\.0\t0\.0/);
const rows=log.split('\n').filter(x=>x.startsWith('song\t')).map(s=>s.split('\t'));
for(const [song,row] of [[first,rows[0]],[second,rows.at(-1)]]){
  assert.equal(+row[1],song.bars.length);
  assert.equal(row[2],song.meter);
  assert(Math.abs(+row[6]-song.target)<.001);
  assert.equal(row[7],String(!!song.reference));
  console.log(song.title,song.meter,song.target.toFixed(2)+' LUFS');
}
const saved=readFileSync(join(home,'Startup.RPP'),'utf8');
assert.equal((saved.match(/^    REC 0 -1 0 2 /gm)||[]).length,6);
assert.match(saved,/  MASTER_VOLUME 0(?:\.0+)?\s/);
assert.equal(log.split('\n').filter(x=>x.startsWith('dial\t')&&x.endsWith('\ttrue')).length,24);
