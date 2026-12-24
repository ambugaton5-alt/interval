import {catalogue} from '../recognition/book.mjs';
import {moment} from '../recognition/match.mjs';
import {ballad} from './ballad.mjs';
import {funk} from './funk.mjs';
import {metal} from './metal.mjs';

// Index the played line from the same scores we print. Exclude the
// piano introduction and the right guitarist's independent attacks.
export function rehearsalBook(){
  const refs=catalogue();
  for(const [piece,style,root] of [[ballad(),'soul',50],[funk(),'funk',57],[metal(),'prog',36]]){
    const {id,title,bpm,meter,riff,events}=piece;
    const notes=riff?riff.filter(e=>e.b>=4&&e.b<32).map(e=>({b:e.b-4,midi:e.midi})):
      events.filter(e=>e.part==='guitar'&&e.b<16);
    refs.push(moment({id,title,style,root,bpm,meter,notes,bar:riff?2:1}));
  }
  return refs;
}
