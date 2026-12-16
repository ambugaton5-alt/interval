'use strict';
// Capture the shipping printer on a populated neck at the original take's
// contact times. Only the two clocks and score are supplied by the harness.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const {chromium}=require('playwright');
const {root,serve}=require('../../truth/set-1121/jam/build.cjs');
const {open}=require('../../../performance/pc/motion/trial.cjs');
const score=require('./sound/score.json');
async function draw({events,duration,caption}) {
  const ctl=porcelain,s=ctl.board,c=s.under.nextElementSibling;
  const origin=performance.now()+100,sr=48000,hz=24;
  const clock={sr,gen:1,nowFrame:()=>sample};
  let sample=0;
  const contacts=events.map((e,j)=>({...e,k:6-e.string,id:(6-e.string)+':'+e.fret,scoreAttack:j+1}));
  for(const {at,end,k,id,fret,midi,velocity,scoreAttack} of contacts){
    if(s.pitchOf(id)!==midi)throw Error('Unregistered note '+id);
    IntervalNib.events(clock,[
      {inst:'gtr',k:'pluck',s:k,n:midi,v:velocity,f:Math.round(sr*at),scoreAttack},
      {inst:'gtr',k:'damp',s:k,f:Math.round(sr*end),scoreAttack}
    ],{board:s.host,s:k,f:fret});
  }
  // A frozen comparison predating the contact-driven light needs its old
  // lamp cue. The live printer receives only the accepted performance.
  if(!IntervalNib.contactLight)for(const {id,at,end,velocity} of contacts)
    s.strike([id],{tap:true,amp:Math.min(1.18,velocity/.67),tau:.93,dur:end-at,starts:[origin+at*1000]});
  cancelAnimationFrame(s.raf);
  s.raf=0;
  const actual=performance.now.bind(performance);
  const start=12000;
  let frame=0;
  let preview;
  if(caption){
    // Use the app's own font and capture pixels at native scale.
    const panel=document.createElement('canvas');
    panel.width=960;panel.height=748;
    preview=panel.getContext('2d',{alpha:false});
    preview.fillStyle='#191714';preview.fillRect(0,0,960,748);
    preview.fillStyle='#f5efe3';preview.font='500 27px '+getComputedStyle(s.host).fontFamily;
    preview.fillText(caption,34,42);
  }
  window.exposeNext=()=>{
    const time=frame++/hz;
    sample=Math.round(sr*time);
    Object.defineProperty(document.timeline,'currentTime',{configurable:true,value:start+time*1000+.001});
    performance.now=()=>origin+time*1000;
    try{s.frame()}finally{
      performance.now=actual;
      cancelAnimationFrame(s.raf);
      s.raf=0;
    }
    if(ctl.traceError||ctl.spp!==256||s.failed)throw Error('Lost High plate');
    // Check through the first two seconds. The final fraction of a long
    // sustain may already have fallen below the dry-stroke threshold.
    const wanted=contacts.filter(e=>e.at<=time&&e.end>time&&time-e.at<2);
    for(const e of wanted)if(!s.nibPoses?.has(e.k))throw Error('Missing '+e.id+' at '+time);
    if(preview)preview.drawImage(c,0,64);
    return (preview?.canvas||c).toDataURL('image/png').split(',')[1];
  };
  return {size:[c.width,c.height],hz,total:Math.round(duration*hz)};
}
async function capture(dir,caption){
  const server=await serve(dir);
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'interval-ink-frames-'));
  let browser;
  try{
    browser=await chromium.launch({channel:'chrome',args:['--mute-audio']});
    const {p,errors}=await open(browser,server);
    const {size,hz,total}=await p.evaluate(draw,{...score,caption});
    console.log(temp,size,hz,total);
    for(let f=0;f<total;f++){
      const bytes=await p.evaluate(()=>window.exposeNext());
      fs.writeFileSync(path.join(temp,f+'.png'),Buffer.from(bytes,'base64'));
    }
    if(errors.length)throw Error(errors.join('\n'));
    return {temp,hz,size,total};
  }finally{await browser?.close();server.close()}
}
async function main(){
  // Optional A/B uses a frozen checkout, the same notes and two native
  // crops. Keep every attack aligned and encode the original take once.
  const before=process.env.INK_BEFORE&&await capture(process.env.INK_BEFORE,'Before');
  const next=await capture(process.env.INK_DIR||root,before?'Now':null);
  const dest=process.env.INK_FILM||path.join(next.temp,'Fine-nib-live.mp4');
  const input=({temp,hz})=>['-framerate',String(hz),'-i',path.join(temp,'%d.png')];
  if(before&&(before.total!==next.total||before.hz!==next.hz||String(before.size)!==String(next.size)))
    throw Error('Camera or note clock changed between captures');
  const args=before?[...input(before),...input(next)]:input(next);
  const compose=before?['-filter_complex','[0:v][1:v]hstack=inputs=2']:
    ['-vf','scale=1920:-2:flags=lanczos'];
  execFileSync(process.env.FFMPEG||'ffmpeg',['-v','error','-n',...args,'-i',path.join(__dirname,'sound/take.wav'),
    ...compose,'-c:v','libx264','-crf','15','-pix_fmt','yuv420p','-c:a','aac','-b:a','224k',
    '-movflags','+faststart','-shortest',dest],{windowsHide:true});
  console.log(dest);
}
main().catch(e=>{console.error(e);process.exitCode=1});
