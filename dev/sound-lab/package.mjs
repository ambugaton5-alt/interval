import {readFileSync,writeFileSync} from 'node:fs';
const root = 'dev/sound-lab/';
const read = name => readFileSync(root+name,'utf8');
const html = read('player.html').replace('__MUSIC__',()=>read('out/audio.json').replaceAll('<','\\u003c'))
  .replace('__SCRIPT__',()=>read('player.js'));
writeFileSync(root+'out/Interval-Sessions.html',html);
console.log('Packaged',Buffer.byteLength(html),'bytes');
