import assert from 'node:assert/strict';
import fs from 'node:fs';
import {score,out} from './measure.mjs';
import {sha} from '../pressure/common.mjs';
import {comparison,report} from './comparison.mjs';

const song='Heavy Riff Metal (Djent Pocket)';
for(const label of ['appD','fullD']){
  const file=label+'-djent-band';
  assert.deepEqual(score(file).events,score(file+'.live'));
  assert.equal(score(file).kit,'punch');
}
for(const [part,title] of [['band','01 Band'],['gtr','02 Guitars'],['bass','03 Bass']]){
  const files=['oldD','appD'].map(label=>{
    const f=label+'-djent-'+part;
    assert.deepEqual(score(f).events,score(label+'-djent-band').events);
    return f;
  });
  comparison(title,song,'Main riff. Previous Jam in E at 0 s. Revised Jam in B at 16 s.',files,15.5);
}
comparison('04 Song',song,'Jam in B. Intro, main riff, verse, hit, wide chorus and half-time breakdown. Sections 0-4 and 9.',
  ['fullD-djent-band'],72);
comparison('05 E and B',song,'Revised Jam in E at 0 s and in B at 8 s.',
  ['alternateD-djent-band','appD-djent-band'],7.5);
for(const [k,v] of Object.entries(report))assert.equal(sha(fs.readFileSync(out+k+'.mp3')),v.file.mp3);
fs.writeFileSync(out+'playing-review.json',JSON.stringify(report,null,2));

