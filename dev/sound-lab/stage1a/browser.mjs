import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { setTimeout as sleep } from 'node:timers/promises';

export const root = path.resolve(import.meta.dirname, '../../..');
export const out = path.resolve(import.meta.dirname, '../out/stage1a');
export const listen = path.join(out, 'listen');

export async function chrome(url, task, phoneScheme) {
  fs.mkdirSync(out,{recursive:true});
  const profile = fs.mkdtempSync(path.join(out, 'profile-'));
  const proc = spawn(process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    ['--headless=new', '--mute-audio', '--no-first-run', '--disable-background-networking',
      '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'],
    { cwd: root, windowsHide: true, stdio:'ignore', env:{...process.env,TMP:out,TEMP:out} });
  let ws;
  try {
    const file = path.join(profile, 'DevToolsActivePort');
    for (let i=0; i<150 && !fs.existsSync(file); i++) await sleep(100);
    const port = fs.readFileSync(file,'utf8').split(/\r?\n/)[0];
    const tabs = await (await fetch('http://127.0.0.1:'+port+'/json/list')).json();
    ws = new WebSocket(tabs.find(t=>t.type==='page').webSocketDebuggerUrl);
    await once(ws,'open');
    let id=0;
    const pending = new Map(), errors=[];
    ws.onmessage = ({data})=>{
      const m=JSON.parse(data);
      if (m.method==='Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.text);
      if (m.method==='Log.entryAdded' && m.params.entry.level==='error') errors.push(m.params.entry.text);
      pending.get(m.id)?.(m);
      pending.delete(m.id);
    };
    const send = (method,params={})=>new Promise((resolve,reject)=>{
      const n=++id;
      const timer=setTimeout(()=>reject(Error(method+' timed out')),120000);
      pending.set(n,m=>{
        clearTimeout(timer);
        const fail=m.error || m.result.exceptionDetails;
        if (fail) reject(Error(fail.exception?.description || JSON.stringify(fail)));
        else resolve(m.result);
      });
      ws.send(JSON.stringify({id:n,method,params}));
    });
    const evaluate=async expression=>(await send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true})).result.value;
    await send('Runtime.enable');
    await send('Log.enable');
    await send('Page.enable');
    if (phoneScheme) {
      await send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:2,mobile:true});
      await send('Emulation.setTouchEmulationEnabled',{enabled:true});
      await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-color-scheme',value:phoneScheme}]});
      await send('Page.addScriptToEvaluateOnNewDocument',{
        source:"localStorage.setItem('interval.tour.v1','done');localStorage.setItem('interval.lit.governor','off')"
      });
    } else if (url.startsWith('http')) await send('Page.addScriptToEvaluateOnNewDocument',{
      source:"localStorage.setItem('interval.quality.audio','studio');localStorage.setItem('interval.tour.v1','done')"
    });
    await send('Page.navigate',{url});
    for(let i=0;i<300;i++){
      await sleep(100);
      if (await evaluate("location.href!=='about:blank' && document.readyState==='complete'").catch(()=>false))
        return await task({evaluate,send,errors});
    }
    throw Error('Page load timeout');
  } finally {
    ws?.close();
    proc.kill();
    await sleep(450);
    if (path.dirname(profile)===out && path.basename(profile).startsWith('profile-'))
      fs.rmSync(profile,{recursive:true,force:true,maxRetries:5});
  }
}

async function exportBlues(study) {
  const B=window.IntervalBand;
  await Promise.all([B.ensureRigs(),B.ensureTracksV2(),window.IntervalRhythm?.feelReady]);
  const tr=B.resolveTrack('v2:blues-shuffle').track;
  const song=B.buildTrackV2Song(tr,{roleId:tr.playerRole.default});
  song.seed=1968;
  if(study) Object.assign(song.band.keys,{on:true,voice:'ep'});
  B.setPrefs({style:song.style,engine:'v2',arc:tr.arc,moments:'off'});
  B.usePlayers(song.band);
  B.setRig(song.rigId);
  await B.ensureSounds(song.band,60000,song.rigId,{offline:true});
  const info=await B.renderSong(song,{},undefined,{stems:async (s,plan,config,pass)=>{
    // A listening study can supply synthetic calls and recorded event
    // decisions. Keep the same amp, room and sample banks as a normal print.
    if(study) Object.assign(plan,{events:study.events,length:study.length});
    const printed=await pass(config);
    window.wav=new Uint8Array(await printed.blob.arrayBuffer());
    const attacks={};
    for(const e of plan.events) if(e.t<12*240/s.tempo && ['on','hit','pluck'].includes(e.k))
      attacks[e.inst]=(attacks[e.inst]||0)+1;
    return {engine:plan.engine, bars:plan.brain?.v2?.bars, tempo:s.tempo, key:s.key.tonic,
      changes:tr.sections[0].roman, attacks, amped:printed.amped, room:printed.room, bytes:wav.length};
  }});
  return info;
}

export async function appPrint(study=null) {
  const server=spawn(process.execPath,['dev/tools/serve.mjs','0'],{cwd:root,windowsHide:true});
  try {
    const [msg]=await once(server.stdout,'data');
    const base=msg.toString().match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    return await chrome(base+'index.html',async ({evaluate})=>{
      const info=await evaluate('('+exportBlues.toString()+')('+JSON.stringify(study)+')');
      console.log('App export',info);
      const parts=[];
      for(let i=0;i<info.bytes;i+=1048576){
        const data=await evaluate('(()=>{let s="";for(let j='+i+';j<'+(i+1048576)+' && j<wav.length;j+=16384)s+=String.fromCharCode(...wav.subarray(j,j+16384));return btoa(s)})()');
        parts.push(Buffer.from(data,'base64'));
      }
      return {info, bytes:Buffer.concat(parts)};
    });
  } finally { server.kill(); }
}
