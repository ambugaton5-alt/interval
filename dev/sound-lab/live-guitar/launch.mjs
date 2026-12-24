// Use a new resource directory per process. No edits to the user's REAPER config.
import {spawn} from 'node:child_process';
import {createHash} from 'node:crypto';
import {existsSync, readFileSync, writeFileSync, mkdirSync, mkdtempSync, copyFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {resolve,join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {decodeWav,loudness} from '../../tools/loudness.mjs';
import {writeSong,queueSong} from './song.mjs';
import {bars} from '../amplified/score.mjs';

const here=dirname(fileURLToPath(import.meta.url));
const audio=resolve(here,'../out/06');
const names=['John Mayer X','Misha Mansoor X','Petrucci X','Gojira'];
const hash=b=>createHash('sha256').update(b).digest('hex');
const bar=115200;
export function sources() {
  const prints=JSON.parse(readFileSync(join(audio,'results.json')));
  const files=[],levels=[];
  for(const [suffix,count] of [['Play-Along',1],['Guitar',0]]){
    const name='Interval-Copper-Line-'+suffix+'.wav';
    const p=join(audio,name),b=readFileSync(p);
    if(hash(b)!==prints.files['dev/sound-lab/out/06/'+name]?.sha256)throw Error('Unexpected print '+name);
    const {channels,rate}=decodeWav(b);
    if(rate!==48000||channels.length!==2||channels[0].length!==bar*(33+count))throw Error('Check '+name);
    files.push(p);
    levels.push(loudness(channels.map(c=>c.subarray((4+count)*bar,(8+count)*bar)),rate).integratedLUFS);
  }
  return {files,levels};
}
export function dryFixture(){
  const di=readFileSync(join(audio,'di.f32'));
  if(hash(di)!=='806e3880d13e8b0f7d18d8b0556b9339156ea820d7786a0ec46e9366220f4bef')throw Error('Expected Copper Line laboratory DI');
  const pcm=di.subarray(0,bar*8*4);
  const h=Buffer.alloc(44);
  h.write('RIFF');h.writeUInt32LE(36+pcm.length,4);h.write('WAVEfmt ',8);h.writeUInt32LE(16,16);
  h.writeUInt16LE(3,20);h.writeUInt16LE(1,22);h.writeUInt32LE(48000,24);h.writeUInt32LE(192000,28);
  h.writeUInt16LE(4,32);h.writeUInt16LE(32,34);h.write('data',36);h.writeUInt32LE(pcm.length,40);
  return Buffer.concat([h,pcm]);
}
export function profileAudio(buffer){
  if(buffer!==64&&buffer!==128)throw Error('Choose a 64 or 128 frame buffer.');
  return ['[audioconfig]','mode=3','asio_driver=0',
    'asio_driver_name="MiniFuse ASIO Driver"','asio_input0=0','asio_input1=0','asio_output0=0','asio_output1=1',
    'asio_srate=48000','asio_srate_use=1','asio_bsize='+buffer,'asio_bsize_use=1','allow_sr_override=1',
    '[asiochan]','MiniFuse ASIO Driver=0 0 0 1',''];
}
export const out=resolve(here,'../out/live-guitar');
export function start(mode,buffer,song,replay){
  const jam=mode==='jam'||mode==='jam-probe', probe=mode==='probe'||mode==='jam-probe';
  if(!['play','probe','jam','jam-probe'].includes(mode)||jam!==!!song)throw Error('Invalid desk mode');
  const {files,levels}=jam?{files:[],levels:[0,0]}:sources();
  const exe=join(process.env.ProgramFiles,'REAPER (x64)','reaper.exe');
  const vst=join(process.env.CommonProgramFiles,'VST3','Neural DSP');
  if(!existsSync(exe)||!existsSync(vst))throw Object.assign(Error('REAPER x64 and Neural DSP VST3s required'),{exit:4});
  const home=mkdtempSync(join(tmpdir(),'Interval-Guitar-'));
  mkdirSync(out,{recursive:true});
  if(mode!=='jam') console.log(home);
  const put=(f,data)=>writeFileSync(join(home,f),data);
  const profile=join(home,'reaper.ini');
  const cache='reaper-vstplugins64.ini';
  const original=join(process.env.APPDATA,'REAPER',cache);
  if(existsSync(original)){
    const lines=readFileSync(original,'utf8').split(/\r?\n/);
    put(cache,['[vstcache]',...lines.filter(l=>/^Archetype_[^=]+\.vst3=/i.test(l)),''].join('\r\n'));
  }
  put('reaper.ini',['[reaper]','vstpath64='+vst,'loadlastproj=0','autosaveint=0','splash=0',
    'audioclose=0','newprojdo=0','uiscale=1','[verchk]','lastt='+Math.floor(Date.now()/1000),...profileAudio(buffer)].join('\r\n'));
  const quote=s=>JSON.stringify(s.replaceAll('\\','/'));
  // Keep REAPER peak files and session data away from the source material.
  const clips=files.map((f,i)=>{const local=join(home,i?'Guitar.wav':'Band.wav');copyFileSync(f,local);return local});
  if(jam){
    writeSong(home,song);
    if(replay && probe)queueSong(home,replay);
  }
  const refs=JSON.parse(readFileSync(join(here,'calibration.json')));
  const levelsByRig=names.map(name=>{
    const value=refs[name];
    if(!Number.isFinite(value)||value< -50||value>3)throw Error('Invalid calibration for '+name);
    return value;
  });
  const args='local chart={'+(jam?[]:bars).map(b=>quote(b.name)).join(',')+'}\nlocal calibrated={'+levelsByRig.join(',')+'}\nlocal root='+quote(home+'/')+'\nlocal mode='+quote(mode)+'\nlocal files={'+clips.map(quote).join(',')+'}\nlocal target='+levels[1]+'\nlocal names={'+names.map(quote).join(',')+'}\n';
  mkdirSync(join(home,'Effects','Interval'),{recursive:true});
  for(const name of ['Input.jsfx','Match.jsfx','Guard.jsfx']){
    copyFileSync(join(here,name),join(home,'Effects','Interval',name));
  }
  if(mode==='probe')put('fixture.wav',dryFixture());
  for(const name of ['alder','regent','strata']){
    const image=resolve(here,'../../design/hardware/build/live',name+'.png');
    if(existsSync(image))copyFileSync(image,join(home,name+'.png'));
  }
  const scripts=['tune.lua','session.lua','controls.lua','panel.lua',...(probe?['probe.lua']:[])];
  put('Interval.lua',args+scripts.map(f=>readFileSync(join(here,f),'utf8')).join('\n'));
  const proc=spawn(exe,['-newinst','-cfgfile',profile,'-nosplash','-new',join(home,'Interval.lua')],{
    cwd:home,stdio:'ignore',windowsHide:probe,detached:true
  });
  if(!proc.pid)throw Error('REAPER did not start');
  proc.unref();
  put('host.json',JSON.stringify({pid:proc.pid,buffer,mode}));
  writeFileSync(join(out,'last-'+mode+'.txt'),home);
  return home;
}

export async function watch(home,probe){
  const status=join(home,'status.txt');
  const end=Date.now()+(probe?105000:60000);
  let device,checks=0;
  console.log(probe?'Running the muted fixture test. Input and master output stay off.':'Opening Interval Studio. Keep headphone level low and Direct Monitor off.');
  while(Date.now()<end){
    await new Promise(resolve=>setTimeout(resolve,350));
    if(!existsSync(status))continue;
    const rows=readFileSync(status,'utf8').split(/\r?\n/);
    const fault=rows.find(s=>s.startsWith('ERROR\t'));
    if(fault)throw Error(fault.slice(6));
    const ready=rows.find(s=>s.startsWith('ready\t'));
    if(!ready)continue;
    if(!device){
      device=rows.find(s=>s.startsWith('device\t'))?.split('\t');
      if(!device)continue;
      console.log(device.slice(1).join('  '));
      console.log('Neural DSP plugins loaded: '+ready.split('\t')[1]+' of 4.');
      if(!probe)return;
    }
    const measured=rows.filter(s=>s.startsWith('measured\t'));
    for(const s of measured.slice(checks)){
      const [,name,,,lu]=s.split('\t');
      console.log(name+'   '+Number(lu).toFixed(2)+' LUFS');
    }
    checks=measured.length;
    if(rows.includes('done')){
      if(!rows.includes('PASS'))throw Error('Test did not pass. See '+status);
      console.log('Passed. Use Check input before monitoring your guitar.');
      return;
    }
  }
  throw Error('No response. Check the MiniFuse, REAPER and plugin windows before retrying.');
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const flags=process.argv.slice(2);
  if(flags.some(x=>!['--probe','--128'].includes(x)))throw Error('Expected --probe or --128');
  const probe=flags.includes('--probe');
  try {
    const home=start(probe?'probe':'play',flags.includes('--128')?128:64);
    await watch(home,probe);
  } catch(e) {console.error('Studio: '+e.message);process.exitCode=1;}
}
