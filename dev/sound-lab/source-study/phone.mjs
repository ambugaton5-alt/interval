// Produce only finished listening comparisons. No network or upload step.
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {decodeWav,measure} from '../../tools/loudness.mjs';
import {ff,sha,lu,mul,db,rate} from '../pressure/common.mjs';
import {wav} from '../song/wave.mjs';
import {out,json} from './listen.mjs';

const read=name=>readFileSync(out+name);
const metadata='Guitar-TECHS by Hegel Pedroza, Wallace Abreu, Ryan M. Corey and Iran R. Roman. https://zenodo.org/records/14963133 CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ P3 excerpts trimmed, aligned, level matched and reamped. RiffSmith Clean by Matt Hartman (MIT). ';
const report={};
function encode(name,title,source,seconds,count,notes){
  const file=out+name;
  ff(['-y','-i',source,'-map_metadata','-1','-metadata','artist=Interval',
      '-metadata','album=Interval Sessions 06','-metadata','title='+title,
      // The local LAME 192k encode applies a measured 0.97 amplitude factor.
      '-metadata','comment='+metadata+notes,'-ac','1','-af','pan=mono|c0=0.5*c0+0.5*c1,volume=1/0.97',
      '-c:a','libmp3lame','-b:a','192k',file+'.mp3']);
  const bytes=read(name+'.mp3');
  assert.ok(bytes.includes(metadata+notes));
  const {channels:[ref]}=decodeWav(readFileSync(source));
  const buf=ff(['-i',file+'.mp3','-f','f32le','-']);
  const x=new Float32Array(buf.buffer,buf.byteOffset,buf.length/4);
  const step=seconds*rate;
  assert.equal(x.length,step*count);
  assert.equal(x.length,ref.length);
  const rows=[];
  for(let i=0;i<count;i++){
    const a=i*step;
    const y=x.subarray(a,a+step);
    let xx=0,xy=0,yy=0;
    for(let k=0;k<step;k++){
      const v=ref[a+k];
      xx+=v*v;
      xy+=v*y[k];
      yy+=y[k]*y[k];
    }
    const correlation=xy/Math.sqrt(xx*yy);
    const {integratedLUFS:lufs,truePeakDBTP:peak}=measure([y,y],rate);
    const original=ref.subarray(a,a+step);
    const change=lufs-lu([original,original]);
    assert.ok(correlation>.995&&peak< -1&&Math.abs(change)<.12,
      JSON.stringify({name,i,correlation,peak,change}));
    rows.push({seconds:i*seconds,lufs,peak,correlation});
  }
  for(let i=0;i<count;i+=4){
    const levels=rows.slice(i,i+4).map(r=>r.lufs);
    assert.ok(Math.max(...levels)-Math.min(...levels)<.15);
  }
  report[name]={sha256:sha(bytes),bytes:bytes.length,rows};
  console.log(name,bytes.length,sha(bytes));
  console.table(rows);
}

assert.equal(sha(read('Playing.wav')),'5ef41c0c040ed999d60bbdaf1bf3ec45ebb1b1b1c9493ae6ff0a2eab24c9e8d5');
encode('01-Playing','Playing | Performance and reconstruction',out+'Playing.wav',11,4,
  'Take 02 and P1 Ibanez PF300 notes reconstructed from the P3 MIDI with pitch, motion and tone edits. Every 11 seconds. Played direct, rebuilt direct, played high gain, rebuilt high gain.');

const html=read('Interval-Guitar-Room.html').toString('utf8');
assert.equal(sha(html),json('room').hash);
const {clips}=JSON.parse(html.split('id="data">')[1].split('</script>')[0]);
assert.deepEqual(clips.map(c=>c.name),['Low strings','Sustain','Voices','Hard stops']);
const slot=10*rate,n=slot-Math.round(.4*rate);
const reel=new Float32Array(16*slot);
for(const [j,c] of clips.entries()){
  const start=[0,1.0,0,11.52][j];
  const offset=Math.round(start*rate);
  assert.equal(c.tracks.length,4);
  const cuts=c.tracks.map(({pcm,scale})=>{
    const b=Buffer.from(pcm,'base64');
    assert.ok(b.length/2>=offset+n);
    const samples=new Int16Array(b.buffer,b.byteOffset+2*offset,n);
    return Float32Array.from(samples,(v,i)=>v*scale*Math.min(1,i/480,(n-1-i)/4800));
  });
  const levels=cuts.map(x=>lu([x,x]));
  const target=Math.min(-22,...cuts.map((x,i)=>levels[i]+20*Math.log10(.72/x.reduce((p,v)=>Math.max(p,Math.abs(v)),0))));
  cuts.forEach((x,i)=>reel.set(mul(x,db(target-levels[i])),(j*4+i)*slot));
}
const notes='Takes 02, 07, 09 and 11 in order. Each group lasts 40 seconds. Every 10 seconds switch between direct, amp mic, open drive and high gain.';
writeFileSync(out+'Guitar-Room-Reel.wav',wav([reel,reel],'Guitar Room',metadata+notes));
encode('02-Guitar-Room','Guitar Room | Four performances, four signals',out+'Guitar-Room-Reel.wav',10,16,notes);
writeFileSync(out+'phone.json',JSON.stringify(report,null,2));
