// Assemble two matched, real-time A/B takes into a phone-sized clip.
// node compare.cjs <ffmpeg> <folder with oldNight, finalNight, oldDay, finalDay>
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const [exe,dir]=process.argv.slice(2);
const run=args=>execFileSync(exe,['-hide_banner','-loglevel','error',...args],{windowsHide:true,maxBuffer:32*1024*1024});
const reads=[],filters=[],evidence=[];
const folder=name=>path.join(dir,name);
const input=name=>path.join(folder(name),'passage.webm');
const fps=60;
function measure(name){
  const {onset,samples,...info}=JSON.parse(fs.readFileSync(path.join(folder(name),'passage.json'),'utf8'));
  const file=input(name);
  // Estimate the offset in the encoded tracks. The heard clock already
  // accounts for device latency, but outputGate is upstream of the device.
  const audio=run(['-i',file,'-t','1.3','-vn','-ac','1','-ar','48000','-f','f32le','-']);
  const pcm=new Float32Array(audio.buffer,audio.byteOffset,audio.length/4);
  const first=pcm.findIndex((v,i)=>i>12000&&Math.abs(v)>.008)/48000;
  const movie=run(['-i',file,'-an','-vf','fps=60,crop=44:44:222:126,format=gray','-f','rawvideo','-']);
  const N=44*44,curve=[];
  for(let i=0;i+N<=movie.length;i+=N)curve.push(movie.subarray(i,i+N).reduce((a,b)=>a+b,0)/N);
  const base=curve[20],edge=curve.findIndex((x,i)=>i>20&&x>base+9)/fps;
  assert(first>.25&&first<1&&edge>.25&&edge<1.3,'Check A attack in '+name);
  // The preceding repeat is still glowing in the control take. Look
  // for the steepest positive step on the high A around the chord.
  let step=0,chord=0;
  for(let i=0;i<curve.length;i++)if(Math.abs(i/fps-edge-6.1)<.25&&curve[i]-curve[i-1]>step){
    step=curve[i]-curve[i-1];chord=i/fps;
  }
  console.log(name,{first,edge,chord,step,base});
  assert(step>6);
  assert(Math.abs(chord-edge-6.1)<.11,'Check chord in '+name);
  const stats={name,...info,first,edge,chord,onset,peak:Math.max(...curve),rest:base,last:curve.at(-1)};
  console.log(name,JSON.stringify({first,edge,chord,timing:info.timing,base,end:curve.at(-1)}));
  evidence.push(stats);
  return {first,edge,chord,info};
}
for(const [j,room] of ['Night','Day'].entries()){
  const i=j*2,left='old'+room,right='final'+room;
  const a=measure(left),b=measure(right);
  assert.deepEqual(a.info.score,b.info.score);
  assert.deepEqual(a.info.points,b.info.points);
  for(const [index,name,offset] of [[i,left,a.edge],[i+1,right,b.edge]]){
    reads.push('-i',input(name));
    // Trim only the silent lead-in. Leave the recorded performance at speed.
    filters.push('['+index+':v]fps=60,trim=start_frame='+Math.round((offset-.5)*fps)+
      ':duration=11.5,setpts=PTS-STARTPTS,setsar=1[v'+index+']');
  }
  filters.push('[v'+i+'][v'+(i+1)+']vstack=shortest=1,format=yuv420p[p'+j+']');
  const cut=b.first-.5;
  filters.push('['+(i+1)+':a]aresample=48000,'+(cut>=0?'atrim=start='+cut:'adelay='+Math.round(-cut*1000)+':all=1')+
    ',asetpts=PTS-STARTPTS,apad,atrim=duration=11.5,afade=t=out:st=11:d=0.5[a'+j+']');
}
filters.push('[p0][a0][p1][a1]concat=n=2:v=1:a=1[v][a]');
const dest=path.join(__dirname,'Light-in-motion.mp4');
run([...reads,'-filter_complex',filters.join(';'),'-map','[v]','-map','[a]','-c:v','libx264','-threads','6',
  '-preset','medium','-crf','16','-pix_fmt','yuv420p','-c:a','aac','-b:a','192k','-movflags','+faststart','-n',dest]);
run(['-i',dest,'-xerror','-f','null','-']);
run(['-i',dest,'-vf','fps=2,scale=180:320,tile=8x6','-frames:v','1','-y',path.join(dir,'review.png')]);
run(['-i',dest,'-ss','6.78','-frames:v','1','-y',path.join(dir,'chord.png')]);
run(['-i',dest,'-t','11.5','-ac','1','-ar','22050','-y',path.join(dir,'final.wav')]);
fs.writeFileSync(path.join(__dirname,'recordings.json'),JSON.stringify(evidence,null,2)+'\n');
