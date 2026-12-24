import assert from 'node:assert/strict';
import {mkdirSync,readFileSync} from 'node:fs';
import {ff,sha} from '../pressure/common.mjs';
import {titles,arrange} from './book.mjs';
import {threeWays,names} from '../expression/return.mjs';
import {session} from '../../tools/sound_audit.mjs';
import {scoreOf} from './session.mjs';

const expression=process.argv.includes('--expression');
const dir='dev/sound-lab/out/'+(expression?'expression':'pianist')+'/';
const album=expression?'Interval Sessions 09D · Three Ways Home':'Interval Sessions 09C · At the Piano';
const {band,tracks}=await session();
band.hydrateTracksV2({tracks});
mkdirSync(dir+'phone/',{recursive:true});
const grand='Salamander Grand Piano V3 by Alexander Holm, https://github.com/sfzinstruments/SalamanderGrandPiano (CC BY 3.0 https://creativecommons.org/licenses/by/3.0/).';
const kit='Karoryfer Samples Black And Blue Basses finger bass (CC0). DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, https://github.com/sfzinstruments/DrumGizmo.DRSKit (CC BY 4.0).';
const room='Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR (CC BY 4.0 https://creativecommons.org/licenses/by/4.0/).';
const guitar='FreePats FSBS Electric Guitar Direct (CC0). RiffSmith Clean by Matt Hartman (MIT).';
const pcm=path=>sha(ff(['-i',path,'-f','f32le','-']));
const order=expression?[5,0,1,2,3,4]:[0,1,2,3,4];
for (const [j,index] of order.entries()){
  const title=(expression?names:titles)[index],i=index===5?0:index;
  const file=dir+title+'.mp3',out=dir+'phone/0'+(j+1)+' - '+title+'.mp3';
  const ref=JSON.parse(readFileSync(dir+index+'.json'));
  const a=index===5?threeWays(band):arrange(band,i);
  assert.equal(a.hash,ref.hash);
  assert.deepEqual(JSON.parse(JSON.stringify(scoreOf(a,i))),ref.score);
  assert.equal(sha(readFileSync(file)),ref.result.phone.sha);
  const credit=[album+'. '+title+'.',grand,i&&kit,room,i===4&&guitar,
    'Samples trimmed, resequenced, tuned and mixed with shaped hammer attacks, damper resonance and filtered room.'].filter(Boolean).join(' ');
  ff(['-y','-i',file,'-map_metadata','-1','-c:a','copy','-metadata','title='+title,
    '-metadata','album='+album,'-metadata','track='+(j+1),'-metadata','artist=Interval',
    '-metadata','comment='+credit,out]);
  const bytes=readFileSync(out);
  assert.ok(bytes.includes(credit));
  assert.equal(pcm(file),pcm(out));
  console.log(title,bytes.length,sha(bytes));
}
