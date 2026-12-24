// Tag and check the optional small MP3 produced from this build's WAV.
// Only replace the tag on the ignored generated file after verifying its audio.
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {out as pocket} from './package.mjs';

const credits='Karoryfer Samples, Black And Blue Basses (CC0). DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler of DRSDrums, close-mic mix for Interval. Dixon Studio Theatre, Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, adjusted decay. Kit and room CC BY 4.0 https://creativecommons.org/licenses/by/4.0/';
const heavy=process.argv.includes('--heavy')?await import('../heavy/package.mjs'):null;
const song=heavy?{out:heavy.out,base:heavy.out+'Interval-Copper-Line',title:'Copper Line',amplified:true,
  credits:process.argv.includes('--take')?heavy.takeCredits:heavy.credits}:
  process.argv.some(x=>['--song','--electric','--acoustic','--amplified'].includes(x))?await import('../song/package.mjs'):null;
const out=song?.out??pocket;
const suffix=heavy?(process.argv.includes('--take')?'-Take-2':process.argv.includes('--guitar')?'-Heavy-Guitars':
  process.argv.includes('--duo')?'-Heavy-Play-Along':'-Heavy'):
  song?.amplified && process.argv.includes('--pair')?'-Two-Guitars':
  song?.amplified && process.argv.includes('--amps')?'-Amps':
  song?.amplified && process.argv.includes('--study')?'-Low-E':
  song?.acoustic && process.argv.includes('--steel')?'-Steel':
  song?.acoustic && process.argv.includes('--lesson')?'-Riff':
  song && process.argv.includes('--duo')?'-Play-Along':
  (song?.electric||song?.amplified) && process.argv.includes('--guitar')?'-Guitar':
  song?.electric && process.argv.includes('--turn')?'-Bridge':
  song && process.argv.includes('--turn')?'-G-then-B':'';
const base=song?song.base+suffix:out+'Interval-Pocket';
const filename=base+'.mp3';
const raw=readFileSync(filename);
assert.equal(raw.toString('latin1',0,6),'ID3\x04\x00\x00');
const skip=10+raw.subarray(6,10).reduce((x,b)=>128*x+b,0);
function size(x){
  return Buffer.from([x>>>21,(x>>>14)&127,(x>>>7)&127,x&127]);
}
function frame(name,text){
  const bytes=Buffer.from(text,'utf8');
  return Buffer.concat([Buffer.from(name),size(bytes.length+1),Buffer.from([0,0,3]),bytes]);
}
const attribution=suffix==='-Two-Guitars'?JSON.parse(readFileSync(out+'eg/trial.json')).credit:song?.credits??credits;
const tag=Buffer.concat([frame('TIT2',song?song.title+suffix.replaceAll('-',' '):'Pocket in E'),frame('TPE1','Interval'),
  frame('TALB',song?.amplified?'Sessions 06':song?.acoustic?'Sessions 05':song?.electric?'Sessions 04':song?'Sessions 03':'Sessions 02'),frame('COMM','eng\0'+attribution)]);
const mp3=Buffer.concat([raw.subarray(0,6),size(tag.length),tag,raw.subarray(skip)]);
const wav=decodeWav(readFileSync(base+'.wav'));
const {chromium}=createRequire(import.meta.url)('playwright');
const browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try{
  const page=await browser.newPage({offline:true});
  const decoded=await page.evaluate(async b64=>{
    const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));
    const ctx=new OfflineAudioContext(2,128,48000);
    const audio=await ctx.decodeAudioData(bytes.buffer);
    return Array.from({length:audio.numberOfChannels},(_,c)=>{
      const b=new Uint8Array(audio.getChannelData(c).buffer);
      let s='';
      for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));
      return btoa(s);
    });
  },mp3.toString('base64'));
  const channels=decoded.map(s=>{
    const b=Buffer.from(s,'base64');
    return new Float32Array(b.buffer,b.byteOffset,b.length/4);
  });
  assert.equal(channels.length,2);
  const correlation=channels.map((ch,c)=>{
    const ref=wav.channels[c];
    assert.equal(ch.length,ref.length);
    let xy=0,xx=0,yy=0;
    for(let i=0;i<ch.length;i++){xy+=ch[i]*ref[i];xx+=ch[i]**2;yy+=ref[i]**2;}
    return xy/Math.sqrt(xx*yy);
  });
  const m=measure(channels,wav.rate);
  console.log({correlation,peak:m.truePeakDBTP,loudness:m.integratedLUFS});
  assert.ok(correlation.every(x=>x>.98) && m.truePeakDBTP < -1);
  const sha256=createHash('sha256').update(mp3).digest('hex');
  writeFileSync(filename,mp3);
  writeFileSync(out+'phone'+suffix+'.json',JSON.stringify({correlation,measurements:m,sha256},null,2));
}finally{await browser.close();}
