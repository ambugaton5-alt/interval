// D10. Only the 13 approved direct positions. No ranges for microphones.
// Run --index, inspect the records, then --fetch. Local is read only.
import {mkdirSync,readFileSync,writeFileSync,existsSync,appendFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {crc32,inflateRawSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {join,basename} from 'node:path';
import assert from 'node:assert/strict';
const dir='dev/sound-lab/out/06/eg/',url='https://zenodo.org/records/15205644/files/EG-IPT.zip';
const cap=48000000,total=23757983313,ledger=dir+'ranges.log',index=dir+'tail.zip.part';
const digest=b=>createHash('sha256').update(b).digest('hex');
mkdirSync(dir,{recursive:true});
// Reserve full requested payload even on a failed request. Never follow
// redirects or automatic retries, never accept a whole-archive response.
const spent=()=>existsSync(ledger)?readFileSync(ledger,'utf8').trim().split('\n')
  .reduce((sum,line)=>sum+JSON.parse(line).size,0):0;
function range(start,size){
  assert.ok(Number.isSafeInteger(start)&&start>=0&&start+size<=total);
  assert.ok(Number.isSafeInteger(size)&&size>0&&spent()+size<=cap,'48 MB cap');
  const end=start+size-1;
  appendFileSync(ledger,JSON.stringify({start,size})+'\n');
  const data=execFileSync('curl.exe',['-fsS','--max-time','100','--max-filesize',String(size),
    '--range',start+'-'+end,'--write-out','%{http_code}',url],{maxBuffer:size+1024});
  assert.equal(data.subarray(-3).toString(),'206');
  assert.equal(data.length,size+3);
  return data.subarray(0,size);
}
if(!existsSync(index)&&process.argv.includes('--index'))
  writeFileSync(index,range(total-12000000,12000000),{flag:'wx'});
const buf=readFileSync(index);
const files=[];
let i=buf.indexOf(Buffer.from('504b0102','hex'));
assert.ok(i>=0);
while(buf.readUInt32LE(i)===0x02014b50){
  const u16=k=>buf.readUInt16LE(i+k),u32=k=>buf.readUInt32LE(i+k);
  const name=buf.subarray(i+46,i+46+u16(28)).toString();
  let offset=u32(42);
  for(let k=46+u16(28);k<46+u16(28)+u16(30);k+=4+u16(k+2))
    if(u16(k)===1&&offset===0xffffffff)offset=Number(buf.readBigUInt64LE(i+k+4));
  assert.ok(offset!==0xffffffff);
  if(/\.wav$/i.test(name))files.push({name,offset,method:u16(10),crc:u32(16),size:u32(20),bytes:u32(24)});
  i+=46+u16(28)+u16(30)+u16(32);
}
assert.ok(files.length>1000);
console.log({files:files.length,spent:spent(),directory:buf.readUInt32LE(i).toString(16)});
const positions=[[0,3],[0,2,3,5],[2,5,7],[2,5,7]];
function member(str,fr,palm){
  const art=palm?'muted':'ordinario',tag=(palm?49:13)+str+'-'+String(2+2*fr).padStart(2,'0');
  const name='EG-IPT/HB-bridge/DI/'+art+'/HB-bridge_'+art+'_'+tag+'_'+(6-str)+'s_DI.wav';
  const matches=files.filter(f=>f.name===name);
  assert.equal(matches.length,1,name);
  const f=matches[0];
  assert.equal(f.method,8);
  const key=(6-str)+'-'+fr+(palm?'-palm':'')+'.wav';
  return {...f,str,fr,palm,key,rangeSize:f.size+30+Buffer.byteLength(name)+80};
}
const plan=[member(0,0,true),...positions.flatMap((frets,s)=>frets.map(f=>member(s,f,false)))];
if(process.argv.includes('--reuse')){
  const cache=process.argv[process.argv.indexOf('--reuse')+1];
  for(const p of plan){
    const file=join(cache,basename(p.name));
    if(!existsSync(file)||existsSync(dir+p.key))continue;
    const b=readFileSync(file);
    assert.equal(b.length,p.bytes);
    assert.equal(crc32(b),p.crc);
    writeFileSync(dir+p.key,b,{flag:'wx'});
    console.log('Verified local',p.key);
  }
}
const pending=plan.filter(p=>!existsSync(dir+p.key));
const needed=pending.reduce((sum,p)=>sum+p.rangeSize,0);
console.log({needed,maximum:spent()+needed,pending:pending.length});
assert.ok(needed+spent()<=cap,'Use a previously verified local source before continuing');
if(process.argv.includes('--fetch'))for(const p of pending){
  // The extra bytes cover the ZIP timestamp, ZIP64 fields and descriptor.
  const x=range(p.offset,p.rangeSize);
  assert.equal(x.readUInt32LE(),0x04034b50);
  const end=30+x.readUInt16LE(26),start=end+x.readUInt16LE(28);
  assert.equal(x.subarray(30,end).toString(),p.name);
  assert.ok(start+p.size<=x.length);
  const wav=inflateRawSync(x.subarray(start,start+p.size),{maxOutputLength:p.bytes});
  assert.equal(crc32(wav),p.crc);
  assert.equal(wav.length,p.bytes);
  writeFileSync(dir+p.key,wav,{flag:'wx'});
  console.log(p.key,p.rangeSize,spent());
}
if(process.argv.includes('--index')&&!process.argv.includes('--fetch'))console.table(plan.map(({name,size})=>({name,size})));
else{
  for(const p of plan){
    const b=readFileSync(dir+p.key);
    assert.equal(crc32(b),p.crc);
    assert.equal(b.length,p.bytes);
    p.sha256=digest(b);
  }
  const manifest={source:url,doi:'10.5281/zenodo.15205644',license:'CC-BY-4.0',tail:digest(buf),spent:spent(),plan};
  if(process.argv.includes('--fetch')&&!existsSync(dir+'manifest.json'))
    writeFileSync(dir+'manifest.json',JSON.stringify(manifest,null,2),{flag:'wx'});
  assert.deepEqual(JSON.parse(readFileSync(dir+'manifest.json')),manifest);
}
