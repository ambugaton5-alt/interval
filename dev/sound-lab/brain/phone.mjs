import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { ff, sha } from '../pressure/common.mjs';
import { credits } from '../tidal/credits.mjs';

const dir = 'dev/sound-lab/out/brain/';
mkdirSync(dir+'phone/', {recursive:true});
const take = ['Half Light','Out of Frame','Parallax'];
for (const [i,title] of take.entries()) {
  const file = dir + title + '.mp3';
  const name = '0' + (i + 1) + ' - ' + title + '.mp3';
  const out = dir+'phone/'+name;
  const source = JSON.parse(readFileSync(dir+['print','pop-touch','prog-touch'][i]+'.json'));
  assert.equal(sha(readFileSync(file)),(source.result ?? source.stats).phone.sha);
  const album = 'Interval Sessions 09';
  const credit = credits.replace('Interval Sessions 07B. Tidal Lock.',album+'. '+title+'.');
  ff(['-y','-i',file,'-map_metadata','-1','-c:a','copy','-metadata','title='+title,
    '-metadata','album='+album,'-metadata','track='+(i+1),'-metadata','artist=Interval',
    '-metadata','comment='+credit,out]);
  assert.ok(readFileSync(out).includes(credit));
  const pcm = f => sha(ff(['-i',f,'-f','f32le','-']));
  assert.equal(pcm(file),pcm(out),'Audio changed with tags');
  console.log(name,readFileSync(out).length,sha(readFileSync(out)));
}
