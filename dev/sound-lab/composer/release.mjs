// Single-gain level matching. Check the decoded files, channel by channel.
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {out} from './trial.mjs';
export const credits='Interval original composition and sequencing. Moonlight Salamander Grand Piano 6.3 by Chisato Yamauchi, retuned by Hiroharu Narikawa, based on Salamander Grand Piano V3 by Alexander Holm. Sampled piano selected, tuned, trimmed, mapped and resampled. CC BY 3.0 https://creativecommons.org/licenses/by/3.0/. Adapted recordings: Jeff Learman jRhodes3d https://github.com/sfzinstruments/jlearman.jRhodes3d, DRSKit by Lars Muldjord, Bent Bisballe Nyeng and Jes Eiler, https://drumgizmo.org/wiki/doku.php?id=kits:drskit, Dixon Studio Theatre by Ben Lavin, Darren Robinson and Ya-Hsin Chou, University of York via OpenAIR. Samples trimmed, tuned and mixed, room shaped. CC BY 4.0 https://creativecommons.org/licenses/by/4.0/. Meta Piano by Meta Creative Audio, FreePats FSBS electric, Karoryfer bass, CC0.';
export function ff(args){
 const r=spawnSync(process.env.FFMPEG||'ffmpeg',['-hide_banner','-nostdin','-y',...args],{windowsHide:true,maxBuffer:64000000});
 if(r.status!==0)throw Error(r.stderr?.toString()||r.error);
 return r;
}
export const meter=input=>{
 const s=ff([...input,'-af','loudnorm=I=-23:TP=-1:LRA=12:print_format=json','-f','null','-']).stderr.toString();
 const x=JSON.parse(s.match(/\{[^{}]*"input_i"[^{}]*\}/)[0]);
 return {lufs:+x.input_i,peak:+x.input_tp};
};
function excerpt(file,cuts){
 const input=[],fx=[],map=[];
 let elapsed=0;
 for(const [i,[take,start,bars]] of cuts.entries()){
   const bar=240/JSON.parse(readFileSync(out+take.replace('-stage','')+'.json')).song.tempo;
   const d=bars*bar;
   const clip=['-ss',String(start*bar),'-t',String(d),'-i',out+take+'.wav'];
   const m=meter(clip),g=-23-m.lufs;
   console.log(take,elapsed.toFixed(2),m.lufs,m.peak+g);
   input.push(...clip);
   fx.push('['+i+':a]volume='+g+'dB,afade=t=in:d=0.006,afade=t=out:st='+(d-.28)+':d=0.27,apad=pad_dur=0.43[a'+i+']');
   elapsed+=d+.43;
   map.push('[a'+i+']');
 }
 ff([...input,'-filter_complex',fx.join(';')+';'+map.join('')+'concat=n='+cuts.length+':v=0:a=1',out+file+'.wav']);
}
const jobs={
 trade:['10 - Exchange - Current then new',[['window-seat-original',4,6],['window-seat-answer',4,6],['crosswalk-original',4,6],['crosswalk-answer',4,6]]],
 half:['01 - Half Past - Neo-soul','half-song-stage'],
 button:['02 - On the Button - Funk','button-band'],
 solos:['03 - Two solos each - A then B',[['half-song',24,8],['half-second',24,8],['button-song',24,8],['button-second',24,8]]],
 htrade:['04 - Half Past - Trade twos','half-twos'],
 btrade:['05 - On the Button - Trade twos','button-twos'],
 hspace:['06 - Half Past - Short replies','half-space'],
 bspace:['07 - On the Button - Short replies','button-space'],
 htrio:['08 - Half Past - Jam trio','half-song'],
 btrio:['09 - On the Button - Jam trio','button-song'],
 compare:['00 - Sound check',[['half-song',0,4],['half-song-stage',0,4],['button-band',0,4],['button-song',0,4]]],
};
if(process.argv[1]?.endsWith('release.mjs'))for(const key of process.argv.slice(2)){
 const [title,source]=jobs[key];
 if(Array.isArray(source))excerpt(key,source);
 const wav=out+(Array.isArray(source)?key:source)+'.wav',file=out+title+'.mp3';
 const input=['-i',wav], before=meter(input);
 const len=(readFileSync(wav).length-44)/192000;
 const gain=-23-before.lufs;
 assert.ok(before.peak+gain<-1,title+' '+JSON.stringify(before));
 ff([...input,'-af','volume='+gain+'dB,afade=t=out:st='+(len-.115)+':d=0.11','-codec:a','libmp3lame','-b:a','256k',
      '-metadata','album=Interval Sessions 23','-metadata','artist=Interval','-metadata','title='+title,
      '-metadata','comment='+credits,file]);
 const m=meter(['-i',file]);
 let a=0,b=0,c=0;
 const buf=ff(['-loglevel','error','-i',file,'-f','s16le','-']).stdout;
 for(let j=0;j<buf.length;j+=4){
   const l=buf.readInt16LE(j),r=buf.readInt16LE(j+2);
   a+=l*l;b+=r*r;c+=(l+r)**2;
 }
 const balance=10*Math.log10(a/b),loss=10*Math.log10(2*(a+b)/c);
 const hash=createHash('sha256').update(readFileSync(file)).digest('hex');
 const result={title,duration:buf.length/192000,...m,balance,loss,hash};
 console.log(result);
 assert.ok(Math.abs(balance)<1.25&&loss<.85&&Math.abs(m.lufs+23)<.25&&m.peak<-1);
 writeFileSync(out+key+'.print.json',JSON.stringify(result));
}
