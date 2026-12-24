import {out} from './trial.mjs';
import {ff,meter,credits} from './release.mjs';
import {mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const dir=out+'revised/';
mkdirSync(dir,{recursive:true});
const inputs=[],chains=[];
for(const [i,feel] of ['quiet','upbeats'].entries()){
  const input=['-ss',String(8+256/48000),'-t','16','-i',out+'elm-'+feel+'.wav'];
  const a=meter(input);
  const gain=-23-a.lufs;
  inputs.push(...input);
  chains.push('['+i+':a]volume='+gain+'dB,afade=t=out:st=15.84:d=0.16,apad=pad_dur=0.4[x'+i+']');
}
const title='00 - Elm - Connected and rhythmic';
const file=dir+title+'.mp3';
ff([...inputs,'-filter_complex',chains.join(';')+';[x0][x1]concat=n=2:v=0:a=1',
  '-codec:a','libmp3lame','-b:a','256k','-metadata','title='+title,'-metadata','artist=Interval','-metadata','comment='+credits,file]);
for(const offset of [0,16.4]){
  const m=meter(['-ss',String(offset),'-t','16','-i',file]);
  console.log(offset,m);
  assert.ok(Math.abs(m.lufs+23)<.2&&m.peak<-1);
}
