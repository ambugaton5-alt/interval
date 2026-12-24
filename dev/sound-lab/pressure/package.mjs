import {writeFileSync,readFileSync} from 'node:fs';
import {out,base,credits,sha} from './common.mjs';
import {createDesk,mixer} from './desk.mjs';

export const html=base+'.html';
const text=f=>readFileSync(new URL(f,import.meta.url),'utf8');
export function pack(trim){
  const bank=JSON.parse(readFileSync(out+'session.json'));
  const data=JSON.stringify({...bank,trim});
  const script=[mixer.toString(),createDesk.toString(),
    "const session=JSON.parse(document.getElementById('data').textContent);",
    "document.getElementById('data').remove();",
    'const desk=createDesk(session);',text('app.js')].join('\n');
  if(/<\/script/i.test(script+data))throw Error('Invalid script');
  const about='<p>Flint brings the pick forward. Cinder keeps more of the low mids. Both tones share the same clean passage. The guitars are two aligned sets of processed tracks. The mixer, pan and stereo room run during playback.</p>'+
    '<p>The low F♯ combines retuned guitar with a picked bass string. The palm strokes use recorded guitar mutes shifted down to the written pitch.</p><p>'+credits+'</p>';
  const player=text('page.html').replace('BANK_JSON',()=>data).replace('BAND_CODE',()=>script).replace('CREDITS_HTML',()=>about);
  writeFileSync(html,player);
  return sha(player);
}
