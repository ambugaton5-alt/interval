// Package the credited studio prints for a local, synchronized audition.
import {readFileSync,writeFileSync} from 'node:fs';
import {sha} from '../pressure/common.mjs';
import assert from 'node:assert/strict';

const out='dev/sound-lab/out/harmony/';
const names=['Left Open','Close to Home','The Turn','Room to Breathe - Reprise'];
const audio=names.map(title=>{
  const file=readFileSync(out+title+'.mp3');
  const report=JSON.parse(readFileSync(out+title+'.json'));
  assert.equal(sha(file),report.sha);
  return file.toString('base64');
});
const template=readFileSync(new URL('./player.html',import.meta.url),'utf8');
const player=template.replace('[/* AUDIO */]',JSON.stringify(audio));
writeFileSync(out+'One Note, Three Ways.html',player);
console.log('Local player',player.length,'characters',names.length,'mixes');
