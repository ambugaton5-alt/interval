// Offline, no server. Run from an extracted kit. All writes stay beside the inputs.
import fs from 'node:fs';
import path from 'node:path';
import {pcm,unpack,measure,pieces,round,SR,LENGTH,SLOT,peak,touch} from './audio.mjs';
const [mode='AC',input,label='Archetype']=process.argv.slice(2);
const dir=process.cwd();
const load=file=>unpack(fs.readFileSync(path.resolve(dir,file)));
const read=file=>fs.readFileSync(path.join(import.meta.dirname,file),'utf8');
function stereo(ch) { return ch.length===1 ? [ch[0],ch[0]] : ch; }
function stats(ch) {
  const {integratedLUFS:lu,truePeakDBTP:pk}=measure(stereo(ch),SR);
  if(!Number.isFinite(lu)||lu< -58||!Number.isFinite(pk)) throw Error('Silent or invalid slot. Check FX, input, render bounds and activation.');
  return {lu,pk};
}
function printStats(ch) {
  const {lu,pk}=stats(ch);
  return {LUFS:round(lu),dBTP:round(pk)};
}
function match(channels) {
  const raw=channels.map(stats);
  const goal=Math.min(-20,...raw.map(x=>x.lu-x.pk-1.5));
  const clips=channels.map((ch,i)=>{
    const gain=10**((goal-raw[i].lu)/20);
    const bytes=pcm(stereo(ch).map(x=>x.map(v=>v*gain)),16);
    const checked=printStats(unpack(bytes));
    if(Math.abs(checked.LUFS-goal)>.05||checked.dBTP> -1) throw Error('Failed loudness or peak check');
    return {audio:bytes.toString('base64'),...checked};
  });
  if(Math.abs(clips[0].LUFS-clips[1].LUFS)>.1) throw Error('Pair mismatch > 0.1 LU');
  return clips;
}
function clip(ch,offset,n) {
  if(ch[0].length<offset+n || n>=40*SR) throw Error('Wrong clip duration');
  return ch.map(x=>x.slice(offset,offset+n).map((v,i)=>v*Math.min(1,i/240,(n-i-1)/2400)));
}
// The default reference changes the instrument as well as the player.
// Mark comparisons using it, without revealing the order to the listener.
function suppliedElectric(folder) {
  const file=path.join(folder,'results.json');
  return fs.existsSync(file) && JSON.parse(fs.readFileSync(file)).electric===true;
}
function page(rows,pilotOnly=false){
  const pairs=rows.map(({part,names,tracks})=>{
    // These two pickup banks share exactly the same muted intro. Exclude it
    // before loudness matching, or the common sound can bias the gain.
    if(part==='metal' && ['pickups','plugins'].includes(mode)) {
      const start=Math.round(5.251*SR);
      tracks=tracks.map(ch=>clip(ch,start,ch[0].length-start));
    }
    const clips=match(tracks);
    console.log(part,clips.map(({LUFS,dBTP})=>({LUFS,dBTP})));
    return {part,names,clips,...(pilotOnly?{pilotOnly:true}:{}),duration:tracks[0][0].length/SR};
  });
  const data=JSON.stringify(pairs).replaceAll('<','\\u003c');
  fs.writeFileSync('Listen-'+mode+'.html',read('listen.html').replace('null/*SESSION*/',()=>data));
}
function run(){
  if(mode==='players'){
    // One to three user-selected contrasts against a fixed eight-bar anchor.
    // Files may be dry references or identical-chain renders from REAPER.
    const files=process.argv.slice(3);
    if(files.length<2||files.length>4) throw Error('Give an anchor and one to three other eight-bar WAVs.');
    const stems=files.map(f=>{
      const ch=load(f);
      if(Math.abs(ch[0].length-1024000)>4 || ch.some(x=>peak(x)>=.99999))
        throw Error('Check '+f+' for duration or clipping. Use exactly eight bars at 90 BPM.');
      return ch;
    });
    const n=Math.min(...stems.map(x=>x[0].length));
    const pilot=files.some(f=>path.basename(f).toLowerCase()==='eight-phrases.wav' && !suppliedElectric(path.dirname(f)));
    page(stems.slice(1).map((stem,i)=>({part:'Eight bars',
      names:[files[0],files[i+1]].map(f=>path.basename(f)),
      tracks:[stems[0],stem].map(ch=>clip(ch,0,n))})),pilot);
    return;
  }
  if(mode==='touch'){
    const ch=load(input);
    if(ch.some(x=>peak(x)>=.99999)) throw Error('Reduce output trim and reprint.');
    const result=touch(ch),[ref]=load('touch-dry.wav');
    for (const x of ch) {
      let xy=0,xx=0,yy=0;
      for(let k=0;k<Math.min(ref.length,x.length);k++){xy+=x[k]*ref[k];xx+=x[k]**2;yy+=ref[k]**2;}
      if(!xx || xy*xy/(xx*yy)>.9999) throw Error('Empty or dry channel. Verify plugin activation and routing.');
    }
    console.log('First 200 ms, hard minus soft (dB)',result); return;
  }
  const options={AC:['A','C'],AB:['A','B'],CD:['C','D'],BD:['B','D'],pickups:['Strat','Ibanez'],plugins:['S','I']};
  const codes=options[mode];
  if(!codes) throw Error('Use AC, AB, CD, BD, pickups, plugins, players or touch.');
  const print=codes.some(k=>['B','D','S','I'].includes(k))?load(input):null;
  if(print) {
    if(print.length!==2 || Math.abs(print[0].length-6*SLOT)>48) throw Error('Render stereo from 0 to 90 s at 48 kHz, no tail.');
    if(print.some(x=>peak(x)>=.99999)) throw Error('Peak at full scale. Reduce plugin output trim and reprint.');
  }
  const electric=suppliedElectric(dir);
  const pilot=!electric && codes.some(code=>code==='A'||code==='B');
  page(pieces.map((part,i)=>{
    const duration=part==='metal'?13*SR:LENGTH;
    const source=electric?'Your electric DI':part==='metal'?'Edited SG mutes + acoustic pickup':'Acoustic pickup';
    const names={A:source+' · Interval',C:'Interval player · Interval',B:source+' · '+label,D:'Interval player · '+label,
      Strat:'Strat neck · Interval',Ibanez:'Ibanez bridge · Interval',S:'Strat neck · '+label,I:'Ibanez bridge · '+label};
    const tracks=codes.map(code=>{
      const j=['B','S'].includes(code)?0:1;
      if(!['B','D','S','I'].includes(code)) return clip(load(part+'-'+code+'.wav'),0,duration);
      const offset=(i*2+j)*SLOT, output=clip(print,offset,duration);
      const dry=load(part+'-'+({B:'A',D:'C',S:'Strat',I:'Ibanez'})[code]+'-dry.wav')[0];
      for(const x of output) {
        let xy=0,xx=0,yy=0;
        for(let k=240;k<duration-SR;k++){xy+=x[k]*dry[k];xx+=x[k]**2;yy+=dry[k]**2;}
        if(!xx||xy*xy/(xx*yy)>.9999) throw Error('Empty or bypassed channel at '+part+'. Check the plugin.');
      }
      const prior=output.map(x=>peak(x.subarray(0,SR*.18)));
      if(Math.max(...prior)>Math.max(...output.map(peak))*.08)
        throw Error('Unexpected sound before '+part+'. Check print alignment, tails or background noise.');
      return output;
    });
    return {part,names:codes.map(k=>names[k]),tracks};
  }),pilot);
}
run();
