// A lead for the listening test only. Never add it to the shipped charts.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {comparison,report} from '../heavy-jam/comparison.mjs';
import {audio,out,score} from '../heavy-jam/measure.mjs';
import {ff,sha,rate,normalize,rms} from '../pressure/common.mjs';
import {eq} from '../pressure/amp.mjs';
const json=p=>JSON.parse(fs.readFileSync(p+'.json'));
const take=json('inst/lead-takes'),single=json('inst/lead');
const cache=new Map();
function source(bank,z){
  const file='inst/'+bank.parts[z.part].file;
  if(!cache.has(file)){
    const b=ff(['-i',file,'-ac','1','-ar',String(rate),'-f','f32le','-']);
    const x=new Float32Array(b.buffer,b.byteOffset,b.length/4);
    let mark=0;
    for(let i=0;i<7000;i++)if(Math.abs(x[i])>Math.abs(x[mark]))mark=i;
    assert.ok(Math.abs(mark-bank.mark)<2000);
    cache.set(file,{x,delay:mark-bank.mark});
  }
  const {x,delay}=cache.get(file);
  return x.subarray(z.start+delay,z.start+delay+z.len);
}
function play(phrase,tempo,drive){
  const step=rate*60/tempo,notes=new Float32Array(11*rate);
  for(const [at,pitch,beats,force=.86] of phrase){
    const bank=beats*60/tempo>.74?take:single;
    const z=bank.zones.filter(z=>z.root===pitch&&!z.pm&&(!z.kind||z.kind==='vib'))
      .sort((a,b)=>Math.abs(a.fret-9)-Math.abs(b.fret-9))[0];
    assert.ok(z,'Pitch '+pitch);
    const x=source(bank,z);
    const start=Math.round(at*step),speed=2**(z.tune/1200);
    const len=Math.min(Math.floor((x.length-2)/speed),Math.round(step*beats),notes.length-start);
    const level=.09*force/rms(x,320,8000);
    for(let j=0;j<len;j++){
      const i=Math.floor(j*speed),f=j*speed-i;
      const sample=x[i]*(1-f)+x[i+1]*f;
      notes[start+j]+=sample*level*Math.min(1,j/50,(len-1-j)/1800);
    }
  }
  const di=eq(notes,['hp',115],['peak',830,.75,2]);
  const guitar=eq(di.map(x=>Math.tanh(x*drive)),['lp',3950],['lp',5100],['hp',105]);
  const stereo=[.214,.309].map(d=>{
    const y=guitar.slice(),n=Math.round(rate*d);
    for(let j=n;j<y.length;j++)y[j]+=.13*y[j-n];
    return y;
  });
  return normalize(stereo,-24.8);
}
// Beat offsets within the same test window. Small motifs include rests,
// repeated notes, a sustained target and a softer pickup.
const trials=[
  ['01 Porch Light','porch-light',[[1,66,.82],[2,69,1.65],[4.5,71,1.28],[6,69,.45,.6],[6.5,67,1],[8,66,1.45],[10,62,1.4],[12,64,.85],[13,69,1.95]]],
  ['02 Green Line','green-line',[[.5,71,.84],[2,67,1.4],[4,69,.65],[4.75,71,.55,.72],[5.5,73,1.84],[8,71,1.45],[10,67,.66],[11,64,2.55]]],
  ['03 Bay Area Thrash','thrash',[[1,64,4],[6,67,1.68],[8,72,2.68],[11,71,.77,.66],[12,69,3.36],[17,67,2.85],[20,64,2.55],[23,67,.85],[24,71,1.75],[26,69,1.62],[28,64,2.35]]],
  ['04 Djent Pocket','djent',[[1,71,2.65],[4.5,69,1.46],[6,64,1.5],[8,66,3.55],[12,74,1.3],[13.5,71,1.65],[16,67,1.38],[18,71,2.1]]],
  ['05 County Line','county-line'],['06 Kite String','kite-string'],['07 Long Shadows','long-shadows']
];
const cite=name=>{const a=json(name);return a.attribution+' '+a.source;};
const room='Interval Jam. Original compositions. Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, Audiolab, University of York via OpenAIR, shaped response https://www.openair.hosted.york.ac.uk/?page_id=452. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. ';
for(const [title,id,phrase] of trials){
  if(process.argv[2] && !process.argv.slice(2).includes(id))continue;
  const f='leadF-'+id+'-band',a=score(f),x=audio(f);
  assert.deepEqual(a.events,score(f+'.live'));
  const heavy=a.voice==='heavy';
  const sets=['kits/'+a.kit,'inst/'+(['nylon','acoustic'].includes(a.voice)?a.voice:'electric')+'-hd'];
  sets.push(...(heavy?['inst/chug','inst/lowgtr','inst/lowpick','inst/pick-hd']:['inst/bass-hd']));
  if(a.kit==='vintage')sets.push('kits/drs');
  if(['porch-light','long-shadows'].includes(id))sets.push('inst/piano-hd');
  if(['green-line','county-line'].includes(id))sets.push('inst/ep-hd');
  let notice=room+sets.map(cite).join(' ');
  if(sets.includes('inst/piano-hd'))notice+=' https://creativecommons.org/licenses/by/3.0/';
  if(heavy)notice+=' RiffSmith Distorted by Matt Hartman, MIT.';
  if(phrase){
    const old='priorF-'+id+'-band';
    assert.equal(a.tempo,score(old).tempo);
    const n=10.5*rate,lead=play(phrase,a.tempo,heavy?13:4);
    const mix=band=>normalize(band.map(ch=>ch.slice(0,n)),-22)
      .map((ch,c)=>ch.map((v,i)=>v+lead[c][i]));
    notice+=' Test melody only. '+cite('inst/lead-takes')+' '+cite('inst/lead')+' Cut, tuned, reamped and mixed. CC BY 4.0.';
    comparison(title,'Interval Sessions 20.6f','0 s previous backing with lead. 11 s new backing with the same lead. 22 s new backing alone.',[mix(audio(old)),mix(x),x],10.5,0,notice);
  }else comparison(title,'Interval Sessions 20.6f','Revised backing alone. '+a.section,[x],Math.floor(x[0].length/rate*2)/2,0,notice);
}
for(const [k,v] of Object.entries(report))assert.equal(sha(fs.readFileSync(out+k+'.mp3')),v.file.mp3);
if(!process.argv[2])fs.writeFileSync(out+'lead-review.json',JSON.stringify(report,null,2)+'\n');
