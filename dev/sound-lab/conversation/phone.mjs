import assert from 'node:assert/strict';
import {mkdirSync,readFileSync} from 'node:fs';
import {ff,sha} from '../pressure/common.mjs';
import {names,take} from './takes.mjs';
import {session} from '../../tools/sound_audit.mjs';
const dir='dev/sound-lab/out/conversation/';
const album='Interval Sessions 09E · In Conversation';
const {band,tracks}=await session();
band.hydrateTracksV2({tracks});
mkdirSync(dir+'phone/',{recursive:true});
const grand='Salamander Grand Piano V3 by Alexander Holm, https://github.com/sfzinstruments/SalamanderGrandPiano (CC BY 3.0 https://creativecommons.org/licenses/by/3.0/).';
const kit='Karoryfer Samples Black And Blue Basses finger bass (CC0). DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, https://github.com/sfzinstruments/DrumGizmo.DRSKit (CC BY 4.0).';
const room='Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR (CC BY 4.0).';
const guitar='FreePats FSBS Electric Guitar Direct (CC0). Guitar-TECHS P1 by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman, https://zenodo.org/records/14963133 (CC BY 4.0).';
const keys='jRhodes3d by Jeff Learman, https://github.com/sfzinstruments/jlearman.jRhodes3d (CC BY 4.0).';
const alto='Weresax by Karoryfer Samples, https://github.com/sfzinstruments/karoryfer.weresax (CC0).';
const pcm=path=>sha(ff(['-i',path,'-f','f32le','-']));
for (const [i,title] of names.entries()){
  const file=dir+title+'.mp3',out=dir+'phone/0'+(i+1)+' - '+title+'.mp3';
  const ref=JSON.parse(readFileSync(dir+i+'.json'));
  for (const [which,hold] of i?[['a',false]]:[['a',false],['b',true]]) {
    const fresh=take(band,i,hold);
    assert.deepEqual(JSON.parse(JSON.stringify(fresh)),ref[which]);
  }
  assert.equal(sha(readFileSync(file)),ref.result.phone.sha);
  const has=role=>ref.a.score.events.some(e=>e.role===role);
  const credit=[album+'. '+title+'.',kit,room,has('piano')&&grand,has('tines')&&keys,has('alto')&&alto,
    has('electric')&&guitar,has('electric')&&i!==5&&'RiffSmith Clean by Matt Hartman (MIT).',
    'CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Recordings selected, trimmed, tuned, articulated, processed and mixed with filtered room.'].filter(Boolean).join(' ');
  ff(['-y','-i',file,'-map_metadata','-1','-c:a','copy','-metadata','title='+title,
    '-metadata','album='+album,'-metadata','track='+(i+1),'-metadata','artist=Interval',
    '-metadata','comment='+credit,out]);
  const bytes=readFileSync(out);
  assert.ok(bytes.includes(credit));
  assert.equal(pcm(file),pcm(out));
  console.log(title,bytes.length,sha(bytes));
}
