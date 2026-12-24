import {readFileSync} from 'node:fs';
import {arrange} from './arrange.mjs';
import {print} from '../ensemble/studio.mjs';

const folder='dev/sound-lab/out/phrasing/',session='Interval Sessions 16.1';
const desk=JSON.parse(readFileSync('dev/sound-lab/out/ensemble/Common Ground.json')).trim;
const db=x=>10**(x/20);
// Give the keyboard a little room behind the singer. Keep the same
// desk on both dates, then match the level of the complete performances.
desk.grand*=db(-.9);
desk.bass*=db(-1.5);
desk.kit*=db(-.95);
desk.room*=db(1.4);
if(import.meta.main){
  const args=process.argv.slice(2);
  for(const id of args.length?args:['low','high']){
    const {piece,trace}=arrange(id);
    piece.title+=' (Second Take)';
    await print({piece,trace},{folder,session,desk});
  }
}
