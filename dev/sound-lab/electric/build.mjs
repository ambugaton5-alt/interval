import {build as compile} from '../song/build.mjs';
import {song} from './score.mjs';
import {electric,chart} from './strings.mjs';
import {takes,inspect} from './takes.mjs';

export function build(loader){
  return compile(loader,{song,electric,chart,takes,inspect,room:.61});
}
