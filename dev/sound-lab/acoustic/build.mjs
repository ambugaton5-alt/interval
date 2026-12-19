import {build as compile} from '../song/build.mjs';
import {song,strings,tabs} from './score.mjs';
import {selector,prepare} from './voices.mjs';

export function build(loader){
  return compile(loader,{acoustic:true,song,electric:strings,tab:tabs,
    selector,prepare,takes:(e,select)=>select(e),room:.62});
}
