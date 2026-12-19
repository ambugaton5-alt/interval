import {presets} from './loops.mjs';
import {ff,meter,credits} from './release.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
import {out} from './trial.mjs';
const revised=process.argv.includes('--player');
const dest=out+(revised?'revised/':'practice/'),sr=48000;
mkdirSync(dest,{recursive:true});
const ids=Object.keys(presets);
const chosen=process.argv.slice(2).filter(k=>k!=='--player');
for(const id of chosen.length?chosen:ids){
 const p=presets[id],file=out+id+(revised?'-player':'-loop');
 const src=readFileSync(file+'.wav');
 assert.equal(src.toString('ascii',36,40),'data');
 assert.equal(src.readUInt32LE(24),sr);assert.equal(src.readUInt16LE(34),16);
 const stride=sr*240/p.tempo*p.chords.length;
 const first=stride+256,n=stride*p.repeat;
 assert.ok(Number.isInteger(stride));
 const title=(revised?'23.2 - ':'')+'0'+(1+ids.indexOf(id))+' - '+p.genre+' - '+p.title+' - '+p.tempo+' bpm';
 const sample=(i,c)=>src.readInt16LE(44+4*i+2*c);
 const buf=Buffer.from(src.subarray(0,44+4*n));
 buf.writeUInt32LE(buf.length-8,4);buf.writeUInt32LE(4*n,40);
 // Tails from two renderings of the final bar cross before the splice.
 // The new downbeat and its room attack stay intact. At the seam both
 // channels continue through consecutive frames of the original take.
 const fade=3840;
 for(let i=0;i<n;i++){
   const w=i<n-fade?0:.5-.5*Math.cos(Math.PI*(i-(n-fade))/(fade-1));
   for(const c of [0,1]){
     const ix=first+i;
     const value=w?(1-w)*sample(ix,c)+w*sample(ix-n,c):sample(ix,c);
     buf.writeInt16LE(Math.round(value),44+4*i+c*2);
   }
 }
 const path=out+id+(revised?'-player-cut.wav':'-cut.wav'),wav=dest+title+'.wav',mp3=dest+title+'.mp3';
 writeFileSync(path,buf);
 const ref=meter(['-i',path]);
 const gain=10**((-23-ref.lufs)/20);
 assert.ok(ref.peak-23-ref.lufs<-1);
 const at=(i,c)=>buf.readInt16LE(44+i*4+c*2);
 for(let j=44;j<buf.length;j+=2)buf.writeInt16LE(Math.round(buf.readInt16LE(j)*gain),j);
 for(let c=0;c<2;c++)for(let i=-2;i<=2;i++){
   const k=(i+n)%n;
   assert.ok(Math.abs(at(k,c)-Math.round(sample(first+i,c)*gain))<=1);
 }
 writeFileSync(wav,buf);
 const length=n*p.plays/sr;
 ff(['-stream_loop',String(p.plays-1),'-i',wav,'-af','afade=t=out:st='+(length-.61)+':d=0.60',
   '-codec:a','libmp3lame','-b:a','256k','-metadata','album=Interval Practice Loops','-metadata','artist=Interval',
   '-metadata','title='+title,'-metadata','comment='+credits,mp3]);
 const m=meter(['-i',mp3]);
 const temp=ff(['-loglevel','error','-i',mp3,'-af','astats=metadata=1:reset=0','-ar','12000','-f','s16le','-']).stdout;
 let a=0,b=0,mix=0;
 for(let i=0;i<temp.length;i+=4){
   const l=temp.readInt16LE(i),r=temp.readInt16LE(i+2);
   a+=l*l;b+=r*r;mix+=(l+r)**2;
 }
 const balance=10*Math.log10(a/b),loss=10*Math.log10(2*(a+b)/mix);
 assert.ok(Math.abs(temp.length/4/12000-length)<.001);
 assert.ok(Math.abs(m.lufs+23)<.16&&m.peak<-1&&Math.abs(balance)<1&&loss<.7);
 const result={id,title,frames:n,bars:p.chords.length*p.repeat,seconds:n/sr,length,...m,balance,loss};
 writeFileSync(dest+id+'.json',JSON.stringify(result));
 console.log(result);
}
