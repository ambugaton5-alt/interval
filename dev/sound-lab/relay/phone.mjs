// Finished listening masters from the Jam monitor, never from the renderer.
// One constant trim per selection, with fades only at excerpt boundaries.
import {existsSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {measure} from '../../tools/loudness.mjs';
import {read,out} from './compare.mjs';
import {print} from '../human/studio.mjs';

const rate=48000,frames=s=>Math.round(s*rate),bar=240/101;
const sources='Original music and programming by Interval. Recorded from the Jam monitor. '+
  'Black And Blue Basses by Karoryfer Samples and FreePats FSBS Electric Guitar Direct, CC0. '+
  'DRSKit by the DrumGizmo team (Lars Muldjord, Bent Bisballe Nyeng) and Jes Eiler of DRSDrums, '+
  'https://github.com/sfzinstruments/DrumGizmo.DRSKit. Dixon Studio Theatre by Ben Lavin, Darren Robinson '+
  'and Ya-Hsin Chou, Audiolab, University of York via OpenAIR. Both CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. '+
  'Salamander Grand Piano V3 by Alexander Holm, https://github.com/sfzinstruments/SalamanderGrandPiano, '+
  'CC BY 3.0 https://creativecommons.org/licenses/by/3.0/. RiffSmith Clean by Matt Hartman, MIT. '+
  'Recordings selected, tuned, articulated, amplified and mixed by Interval.';
function cut(stem,from=0,bars=2,barSec=bar){
  const raw=read(stem,true),a=frames(from*barSec),length=frames(bars*barSec);
  const pcm=raw.map(x=>x.slice(a,a+length).map((v,i)=>v*Math.min(1,i/64,(length-1-i)/1440)));
  assert.equal(pcm[0].length,length);
  return {stem,from,bars,pcm};
}

function save(title,sections,{album='Interval Sessions 19.3',target=-20,guitar=true,keys='piano',measured=false}={}){
  const clips=[];
  let start=frames(.25);
  for(const {stem,from,bars,pcm} of sections){
    const stats=measure(pcm,rate),gain=10**((target-stats.integratedLUFS)/20);
    assert.ok(stats.truePeakDBTP+target-stats.integratedLUFS < -1);
    clips.push({stem,from,bars,start,gain});
    start+=pcm[0].length+frames(.5);
  }
  const master=[new Float32Array(start),new Float32Array(start)];
  for(const [i,{pcm}] of sections.entries())for(const [c,x] of pcm.entries())
    master[c].set(x.map(v=>v*clips[i].gain),clips[i].start);
  let credits=guitar?sources:sources
    .replace(' and FreePats FSBS Electric Guitar Direct','')
    .replace('RiffSmith Clean by Matt Hartman, MIT. ','')
    .replace('articulated, amplified and mixed','articulated and mixed');
  const ep='jRhodes3d by Jeff Learman (1977 Rhodes Mark I Stage 73), https://github.com/sfzinstruments/jlearman.jRhodes3d, samples CC BY 4.0 https://creativecommons.org/licenses/by/4.0/';
  if(keys==='ep')credits=credits.replace(/Salamander Grand Piano.*?licenses\/by\/3\.0\//,ep);
  if(keys==='both')credits+=' '+ep;
  if(measured)credits+=' Drum timing and dynamics adapted from the Groove MIDI Dataset by Google Magenta, https://magenta.tensorflow.org/datasets/groove, CC BY 4.0 https://creativecommons.org/licenses/by/4.0/.';
  const result=print({title,sources:credits},master,out,album);
  writeFileSync(out+title+'.json',JSON.stringify({...result,title,clips},null,2));
}
if(process.argv.includes('--touch')){
  for(const [title,stem,keys] of [
    ['Crosswalk - Funk 19.8','touch-funk-responsive-keep','piano'],
    ['Window Seat - Rhodes 19.8','touch-neosoul-responsive-window','ep']]){
    save(title,[{stem,pcm:read(stem,true)}],{album:'Interval Sessions 19.8',target:-21,
      guitar:false,keys,measured:true});
  }
}else if(process.argv.includes('--phrasing')){
  for(const [title,stem,keys] of [
    ['Crosswalk - Piano','hands-funk-responsive-keep','piano'],
    ['Window Seat - Rhodes','hands-neosoul-responsive-window','ep']]){
    save(title,[{stem,pcm:read(stem,true)}],{album:'Interval Sessions 19.7',target:-21,
      guitar:false,keys,measured:true});
  }
  // Take A belongs to the first 19.7 build. A clean checkout can still
  // print the two complete performances without the archived monitors.
  const parts=[['funk-responsive-keep',101],['neosoul-responsive-window',86]];
  if(parts.every(([take])=>existsSync(out+'phrasing-'+take+'.live'))){
    const clips=[];
    for(const [take,tempo] of parts){
      for(const version of ['phrasing','hands'])clips.push(cut(version+'-'+take,0,4,240/tempo));
    }
    save('Keys - A and B',clips,{album:'Interval Sessions 19.7',target:-21,
      guitar:false,keys:'both',measured:true});
  }
}else if(process.argv.includes('--together')){
  for(const [title,stem,keys] of [
    ['Crosswalk - Funk','together-funk-responsive-keep','piano'],
    ['Window Seat - Neo-Soul','together-neosoul-responsive-window','ep']]){
    save(title,[{stem,pcm:read(stem,true)}],{album:'Interval Sessions 19.6',target:-21,
      guitar:false,keys,measured:true});
  }
}else if(process.argv.includes('--section')){
  for(const [title,stem,keys] of [
    ['Window Seat - Electric Piano','final-neosoul-responsive-window','ep'],
    ['Window Seat - Piano','final-neosoul-responsive-close','piano'],
    ['Crosswalk - Funk Reprise','final-funk-responsive-steps','piano']]){
    save(title,[{stem,pcm:read(stem,true)}],{album:'Interval Sessions 19.5',target:-21,
      guitar:false,keys,measured:stem.includes('neosoul')});
  }
}else if(process.argv.includes('--trios')){
  for(const [title,stem] of [['Funk - Trio','funk-responsive-trio'],
    ['Neo-Soul - Piano Trio','neosoul-responsive-pocket'],['Funk - Six Accents','funk-responsive-comp']]){
    // Jam reserves time for the ending. The piano trio plays through the
    // last bar and lets the sound die away instead of hitting another tag.
    const pcm=read(stem,true),end=frames(stem.endsWith('-pocket')?47.2:42.5);
    for(const ch of pcm)assert.ok(ch.subarray(end).every(x=>Math.abs(x)<.000032));
    save(title,[{stem,pcm:pcm.map(x=>x.slice(0,end))}],{album:'Interval Sessions 19.4',target:-21,guitar:stem.endsWith('-comp')});
  }
}else if(process.argv.includes('--compare')){
  for(const [name,style] of [['Neo-Soul','neosoul'],['Funk','funk']]){
    save('Compare - '+name,['current','steady','responsive'].map(mode=>cut(style+'-'+mode+'-band',2,4)));
  }
}else if(process.argv.includes('--pairs')){
  save('Pairs',['neosoul','funk'].flatMap(style=>['rhythm','harmony'].map(p=>cut(style+'-responsive-'+p,0,4))));
}else{
  for(const [name,style] of [['Neo-Soul','neosoul'],['Funk','funk']]){
    const stem=style+'-responsive-band';
    save('Jam - '+name,[{stem,pcm:read(stem,true)}]);
  }
}
