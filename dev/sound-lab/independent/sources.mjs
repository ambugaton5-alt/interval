// D10 local audio trial. Only named mono DI members and Tagliatelle WAVs.
// No download by default. Bound every invocation including unsuccessful attempts.
import {readFileSync, existsSync, writeFileSync, mkdirSync, appendFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {inflateRawSync, crc32} from 'node:zlib';
import assert from 'node:assert/strict';
const dir='dev/sound-lab/out/independent/', eg='dev/sound-lab/out/06/eg/';
const zen='https://zenodo.org/records/15205644/files/EG-IPT.zip';
const gh='https://raw.githubusercontent.com/sfzinstruments/karoryfer.pastabass/master/samples/tagliatelle/';
const hash=b=>createHash('sha256').update(b).digest('hex');
const bytes=readFileSync(eg+'tail.zip.part'), read=n=>bytes.readUInt16LE(n);
const members=new Map();
for(let i=bytes.indexOf(Buffer.from('504b0102','hex'));bytes.readUInt32LE(i)===0x02014b50;){
  const name=bytes.toString('utf8',i+46,i+46+read(i+28)), u=k=>bytes.readUInt32LE(i+k);
  let offset=u(42);
  for(let j=i+46+read(i+28);j<i+46+read(i+28)+read(i+30);j+=4+read(j+2))
    if(read(j)===1&&offset===0xffffffff)offset=Number(bytes.readBigUInt64LE(j+4));
  members.set(name,{offset,crc:u(16),size:u(20),len:u(24),method:read(i+10)});
  i+=46+read(i+28)+read(i+30)+read(i+32);
}
const plan=[];
for(const [p,d] of [['bridge',0],['neck',-12]]) for(const [art,id,frets] of [
  ['muted',49,[0,1,2,3,5,7]],['staccato',31,[0,3]],['tremolo',13,[0]]]){
  for(const f of frets){
    const k='HB-'+p, key=p+'-'+art+'-'+f+'.wav';
    const name='EG-IPT/'+k+'/DI/'+art+'/'+k+'_'+art+'_'+String(id+d).padStart(2,'0')+'-'+String(f*2+2).padStart(2,'0')+'_6s_DI.wav';
    const member=members.get(name);
    assert.equal(member?.method,8,name);
    const local=!f&&!d&&art==='muted'?eg+'6-0-palm.wav':null;
    plan.push({key,root:40+f,name,local,member,url:zen,limit:member.size+name.length+110});
  }
}
// SFZ keycenters are written an octave above sounding pitch. Confirmed by
// the harmonic series in all three pilot WAVs. Select the sounding register.
for(const [note,root] of [['g2',31],['bb2',34],['db3',37],['e3',40]]) for(let v=note==='g2'?2:1;v<=3;v++) for(let r=1;r<=3;r++){
  const key=note+'_vl'+v+'_rr'+r+'.wav';
  plan.push({key,root,url:gh+key,limit:555000});
}
const fetch=process.argv.includes('--fetch'),ledger=dir+'requests.jsonl';
if(fetch) mkdirSync(dir,{recursive:true});
let used=existsSync(ledger)?readFileSync(ledger,'utf8').trim().split('\n').map(JSON.parse).reduce((n,r)=>n+r.bytes,0):0;
function download(p){
  assert(used+p.limit<=24000000,'24 MB local trial');
  const range=p.member?['--range',p.member.offset+'-'+(p.member.offset+p.limit-1)]:[];
  let b;
  try{
    b=execFileSync('curl.exe',['-fsS','--max-time','36','--max-filesize',String(p.limit),...range,'--write-out','%{http_code}',p.url],{maxBuffer:p.limit+1024});
    assert.equal(b.subarray(-3).toString(),p.member?'206':'200');
  } finally {
    const amount=b?b.length-3:p.limit;
    used+=amount;
    appendFileSync(ledger,JSON.stringify({key:p.key,bytes:amount})+'\n');
  }
  if(!p.member)return b.subarray(0,-3);
  assert.equal(b.readUInt32LE(0),0x04034b50);
  const end=30+b.readUInt16LE(26), j=end+b.readUInt16LE(28);
  assert.equal(b.subarray(30,end).toString(),p.name);
  return inflateRawSync(b.subarray(j,j+p.member.size),{maxOutputLength:p.member.len});
}
const manifest=[],pending=[];
for(const p of plan){
  const path=p.local||dir+p.key, have=existsSync(path);
  if(!have&&!fetch){pending.push(p);continue;}
  const data=have?readFileSync(path):download(p);
  if(p.member){
    assert.equal(data.length,p.member.len);
    assert.equal(crc32(data),p.member.crc);
  }
  assert.equal(data.toString('ascii',8,12),'WAVE');
  if(!have)writeFileSync(path,data,{flag:'wx'});
  manifest.push({key:p.key,path,root:p.root,url:p.url,name:p.name,sha256:hash(data),bytes:data.length});
}
if(fetch)writeFileSync(dir+'manifest.json',JSON.stringify(manifest,null,2)+'\n');
const lock='dev/sound-lab/independent/hashes.json';
if(existsSync(lock)&&!pending.length) assert.deepEqual(Object.fromEntries(manifest.map(p=>[p.key,p.sha256])),JSON.parse(readFileSync(lock)));
console.log({verified:manifest.length,used,pending:pending.length,maxBytes:pending.reduce((a,p)=>a+p.limit,0)});
