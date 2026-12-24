// Studio exports of real Jam loop plans. No live-recording claim.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {measure} from '../../tools/loudness.mjs';
import {print} from '../human/studio.mjs';

const out='dev/sound-lab/out/musicians/';
const rate=48000;
const credits='Original music and programming by Interval. Jam Studio renders. '+
  'DRSKit by the DrumGizmo team (Lars Muldjord, Bent Bisballe Nyeng) and Jes Eiler of DRSDrums, '+
  'https://github.com/sfzinstruments/DrumGizmo.DRSKit. Dixon Studio Theatre by Ben Lavin, Darren Robinson '+
  'and Ya-Hsin Chou, Audiolab, University of York via OpenAIR. Timing and dynamics adapted from the Groove MIDI Dataset '+
  'by Google Magenta https://magenta.tensorflow.org/datasets/groove and comping study from GuitarSet by Qingyang Xi, '+
  'Rachel M. Bittner, Johan Pauwels, Xujian Ye and Juan P. Bello https://guitarset.weebly.com/. CC BY 4.0 '+
  'https://creativecommons.org/licenses/by/4.0/. Samples selected, tuned, played, articulated and mixed by Interval. ';
const piano='Salamander Grand Piano V3 by Alexander Holm, https://github.com/sfzinstruments/SalamanderGrandPiano, CC BY 3.0 https://creativecommons.org/licenses/by/3.0/. ';
const bass='Black And Blue Basses by Karoryfer Samples, CC0. ';
const ep='jRhodes3d by Jeff Learman (1977 Rhodes Mark I Stage 73), https://github.com/sfzinstruments/jlearman.jRhodes3d, samples CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. ';
const jazz='D. Smolken double bass and FreePats FSBS Electric Guitar Direct, CC0. RiffSmith Clean by Matt Hartman, MIT. ';
const warm=process.argv.includes('--warm');
const theme=process.argv.includes('--theme');
const upright='D. Smolken double bass, CC0. ';
const takes=theme?[
  ['jazz','01 Late Lunch - Trio',piano+upright],
  ['neosoul','02 Window Seat - Trio',bass+ep],
  ['funk','03 Crosswalk - Trio',bass+piano]
]:warm?[
  ['jazz','01 Late Lunch - Warm',piano+jazz],
  ['neosoul','02 Window Seat - Warm',bass+ep],
  ['funk','03 Crosswalk - Warm',bass+piano]
]:[
  ['funk','01 Crosswalk - Funk',bass+piano],
  ['neosoul','02 Window Seat - Neo-soul',bass+ep],
  ['jazz','03 Late Lunch - Swing',piano+jazz]
];
const album='Interval Sessions '+(theme?'21.3':warm?'21.2':'21.1');
const clips=[],open=[];
for(const [style,title,source] of takes){
  const name=out+style+(theme?'-theme':warm?'-warm':'-exchange');
  const raw=readFileSync(name+'.wav');
  const meta=JSON.parse(readFileSync(name+'.json','utf8'));
  const loop=Math.round(rate*16*60/meta.song.tempo);
  const pass=theme?Math.round(rate*4*meta.song.sections[0].bars*60/meta.song.tempo):loop;
  const length=pass*(theme?2:8);
  assert.equal(length,Math.round(rate*meta.duration));
  assert.equal(raw.readUInt16LE(34),16);
  assert.ok(meta.room&&meta.amp===(!theme&&style==='jazz'));
  const count=(raw.length-44)/4-256;
  const pcm=[0,1].map(c=>Float32Array.from({length:count},(_,i)=>raw.readInt16LE(44+4*(i+256)+c*2)/32768));
  let silent=0;
  for(let i=4800;i<length;i++){
    silent=pcm[0][i]===0&&pcm[1][i]===0?silent+1:0;
    assert.ok(silent<256,'empty block at '+i/rate);
  }
  const stats=measure(pcm,rate);
  const gain=10**((-21-stats.integratedLUFS)/20);
  assert.ok(stats.truePeakDBTP+20*Math.log10(gain)<-1);
  const master=pcm.map(ch=>ch.map((x,i)=>x*gain*Math.min(1,i/64,(count-i-1)/9600)));
  const result=print({title,sources:credits+source},master,out,album);
  writeFileSync(out+title+'.json',JSON.stringify({title,gain,stats,...result}));
  // Match the same four bars of both choruses at full-take gain.
  const sample=at=>master.map(ch=>ch.slice(at,at+loop).map((x,i)=>x*Math.min(1,i/256,(loop-i-1)/2100)));
  clips.push(sample(theme||style==='jazz'?0:loop*2));
  if(theme)open.push(sample(pass));
}
if(theme){
  reel('00 Theme',clips);
  reel('00 Backing',open);
}else reel(warm?'00 Warm - Three excerpts':'00 Three exchanges',clips);
function reel(title,clips){
  const length=clips.reduce((s,c)=>s+c[0].length+rate/2,0);
  const excerpts=[new Float32Array(length),new Float32Array(length)];
  let offset=0;
  for(const clip of clips){
    for(const [i,ch] of clip.entries())excerpts[i].set(ch,offset);
    offset+=clip[0].length+rate/2;
  }
  const result=print({title,sources:credits+piano+bass+ep+(theme?upright:jazz)},excerpts,out,album);
  writeFileSync(out+title+'.json',JSON.stringify({title,...result}));
}
