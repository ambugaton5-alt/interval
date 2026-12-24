// Fixed local desktop entry. stdin is the sole source of song data. stdout is one
// short status object. A new process never takes over an unrelated REAPER project.
import {existsSync,readFileSync,lstatSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,resolve,dirname,basename} from 'node:path';
import {fileURLToPath} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
import {start,out} from './launch.mjs';
import {parseSong,limit,queueSong} from './song.mjs';

function failure(code){throw Object.assign(Error('Desk unavailable'),{exit:code})}
const rows=home=>{
  const file=join(home,'status.txt');
  return existsSync(file)?readFileSync(file,'utf8').split(/\r?\n/):[];
};
const ended=log=>log.some(s=>s==='closed'||s.startsWith('ERROR\t'));
function running(kind){
  const file=join(out,'last-'+kind+'.txt');
  if(!existsSync(file))return;
  const home=readFileSync(file,'utf8').trim();
  if(dirname(home)!==resolve(tmpdir()) || !/^Interval-Guitar-\w{6}$/.test(basename(home)) ||
      !existsSync(home) || lstatSync(home).isSymbolicLink() || !existsSync(join(home,'host.json')))return;
  const {pid,mode,buffer}=JSON.parse(readFileSync(join(home,'host.json'),'utf8'));
  if(!Number.isSafeInteger(pid)||pid<=0||mode!==kind)return;
  try{process.kill(pid,0)}catch{return}
  if(ended(rows(home)))return;
  return {home,buffer};
}
export async function receive(input){
  const parts=[];
  let length=0;
  for await(const part of input){
    length+=part.length;
    if(length>limit)failure(2);
    parts.push(part);
  }
  try{return parseSong(Buffer.concat(parts,length))}catch{failure(2)}
}
export function result(s,buffer,plugins,updated){
  return {ok:true,target:Number(s.target.toFixed(2)),derived:s.derived,capped:s.capped,
    reference:!!s.reference,buffer,plugins,updated};
}
export async function openSong(song){
  const current=running('jam');
  if(running('play') || (current && current.buffer!==song.buffer))failure(3);
  if(current && !rows(current.home).some(s=>s.startsWith('desk\t')))failure(3);
  const home=current?.home||start('jam',song.buffer,song);
  const id=current?queueSong(home,song):null;
  const end=Date.now()+(id?10000:60000);
  while(Date.now()<end){
    await sleep(200);
    const log=rows(home);
    if(ended(log) || (id && log.includes('failed\t'+id)))failure(5);
    const ready=log.find(s=>s.startsWith('ready\t'))?.split('\t');
    if(!ready || !log.some(s=>s.startsWith('desk\t')))continue;
    if(id && log.includes('unavailable\t'+id))failure(4);
    if(id && !log.includes('loaded\t'+id))continue;
    const device=log.findLast(s=>s.startsWith('device\t'))?.split('\t');
    const plugins=Number(ready[1]), buffer=Number(device?.[5]);
    if(!plugins || !device || device[1]!=='ASIO' || !device[2].includes('MiniFuse') ||
        +device[4]!==48000 || !(buffer>0) || (!id && !(+ready[4]>0)))failure(4);
    return result(song,buffer,plugins,!!current);
  }
  failure(5);
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{
    const song=await receive(process.stdin);
    process.stdout.write(JSON.stringify(await openSong(song))+'\n');
  }catch(e){process.exitCode=e.exit||5}
}
