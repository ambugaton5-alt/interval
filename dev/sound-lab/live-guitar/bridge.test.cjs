'use strict';
// Windows only. Load the desktop HTTP handler via Loopback.cs, without the UI,
// singleton, real app root or audio host. Only the stub can receive these bytes.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const http=require('node:http');
const {setTimeout:sleep}=require('node:timers/promises');
const {execFileSync,spawn}=require('node:child_process');
const {once}=require('node:events');
const {createHash}=require('node:crypto');

const root=path.resolve(__dirname,'../../..');
const route='/__interval/live';
const stub=`
import {appendFileSync,existsSync} from 'node:fs';
import {setTimeout as sleep} from 'node:timers/promises';
import {createHash} from 'node:crypto';
const chunks=[];
for await(const b of process.stdin)chunks.push(b);
const body=Buffer.concat(chunks);
appendFileSync(new URL('./calls.txt',import.meta.url),'x');
if(body.length===1 && body[0]===6){
  const release=new URL('./release',import.meta.url);
  for(let i=0;i<150 && !existsSync(release);i++)await sleep(15);
  if(!existsSync(release))process.exitCode=5;
}
if(body.length===1 && body[0]>=2 && body[0]<=5)process.exitCode=body[0];
else console.log(JSON.stringify({ok:true,bytes:body.length,sha:createHash('sha256').update(body).digest('hex')}));
`;

async function fixture(t){
  const csc=['Framework64','Framework'].map(dir=>path.join(process.env.SystemRoot,'Microsoft.NET',dir,
    'v4.0.30319','csc.exe')).find(file=>fs.existsSync(file));
  assert(csc,'This test requires .NET Framework 4 csc.exe');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'interval-live-test-'));
  const site=path.join(temp,'site'), handler=path.join(temp,'Loopback.exe');
  const desk=path.join(temp,'Interval.exe'), helper=path.join(site,'dev/sound-lab/live-guitar');
  let child;
  t.after(async()=>{
    if(child?.pid && child.exitCode===null && !child.signalCode){
      const closed=once(child,'close');
      const timer=setTimeout(()=>child.kill(),2500);
      child.stdin.end();
      try{await closed}finally{clearTimeout(timer)}
    }
    assert.equal(path.dirname(temp),path.resolve(os.tmpdir()));
    assert(/^interval-live-test-\w{6}$/.test(path.basename(temp)));
    fs.rmSync(temp,{recursive:true,maxRetries:5});
  });
  fs.mkdirSync(helper,{recursive:true});
  fs.writeFileSync(path.join(site,'index.html'),'fixture');
  fs.writeFileSync(path.join(helper,'from-jam.mjs'),stub);
  fs.copyFileSync(process.env.INTERVAL_DESK_EXE||path.join(root,'Interval.exe'),desk);
  execFileSync(csc,['/nologo','/out:'+handler,path.join(root,'dev/render/realism/desktop/Loopback.cs')],
    {windowsHide:true,cwd:temp});
  child=spawn(handler,[desk,site],{cwd:temp,windowsHide:true,stdio:['pipe','pipe','inherit']});
  const port=await new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>reject(Error('No desktop loopback address')),10000);
    let output='';
    child.once('error',reject);
    child.once('exit',code=>{clearTimeout(timer);reject(Error('Loopback exited '+code))});
    child.stdout.on('data',chunk=>{
      output+=chunk;
      const match=output.match(/^http:\/\/127\.0\.0\.1:(\d+)\//);
      if(match){clearTimeout(timer);resolve(Number(match[1]))}
    });
  });
  const calls=path.join(helper,'calls.txt');
  return {port,helper,count:()=>fs.existsSync(calls)?fs.statSync(calls).size:0};
}

function request(port,method,headers,body,url=route){
  return new Promise((resolve,reject)=>{
    const req=http.request({hostname:'127.0.0.1',port,path:url,method,agent:false},res=>{
      const chunks=[];
      res.on('data',chunk=>chunks.push(chunk));
      res.on('error',reject);
      res.on('end',()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks).toString()}));
    });
    req.on('error',reject);
    req.setTimeout(5000,()=>req.destroy(Error('Desktop HTTP timeout')));
    for(const [key,value] of Object.entries(headers)){
      if(value===null)req.removeHeader(key);
      else req.setHeader(key,value);
    }
    req.end(body);
  });
}

test('desktop Jam bridge',{skip:process.platform!=='win32'},async t=>{
  const {port,helper,count}=await fixture(t);
  const host='127.0.0.1:'+port;
  const get={'Sec-Fetch-Site':'same-origin','X-Interval-Live':'1'};
  const hello=await request(port,'GET',get);
  assert.equal(hello.status,200);
  assert.match(hello.headers['content-type'],/^application\/json/i);
  assert.match(hello.headers['cache-control'],/no-store/i);
  assert.equal(hello.headers['cross-origin-resource-policy'],'same-origin');
  assert.equal(hello.headers['access-control-allow-origin'],undefined);
  const {token,version}=JSON.parse(hello.body);
  assert.equal(version,1);
  assert(typeof token==='string' && token.length>1);
  const post={...get,Origin:'http://'+host,'X-Interval-Live':token,
    'Content-Type':'application/octet-stream','Content-Length':1};
  await t.test('only the desktop origin can request or use the token',async()=>{
    for(const [method,base] of [['GET',get],['POST',post]]){
      for(const [name,value] of [
        ['Host','localhost:'+port],['Host','127.0.0.1'],['Sec-Fetch-Site',null],
        ['Sec-Fetch-Site','cross-site'],['X-Interval-Live',null],['X-Interval-Live','invalid'],
        ...(method==='POST'?[['Origin',null],['Origin','http://localhost:'+port],['Origin','http://127.0.0.1']]:[])
      ]){
        const reply=await request(port,method,{...base,[name]:value},method==='POST'?'x':undefined);
        assert.equal(reply.status,403,method+' '+name+' '+value);
        assert(!reply.body.includes(token));
      }
    }
    assert.equal((await request(port,'PUT',get)).status,405);
    assert.equal(count(),0);
  });
  await t.test('invalid requests are rejected before invoking the helper',async()=>{
    for(const [name,change,status] of [
      ['missing media type',{'Content-Type':null},400],
      ['text body',{'Content-Type':'text/plain'},400],
      ['empty',{'Content-Length':0},400],
      ['missing length',{'Content-Length':null,'Transfer-Encoding':null},400],
      ['bad length',{'Content-Length':'invalid'},400],
      ['too large',{'Content-Length':256*1024*1024+1},413],
      ['duplicate header',{'X-Interval-Live':[token,token]},400],
      ['chunked',{'Content-Length':null,'Transfer-Encoding':'chunked'},400]
    ]){
      const reply=await request(port,'POST',{...post,...change});
      assert.equal(reply.status,status,name);
    }
    assert.equal(count(),0);
  });
  await t.test('helper failures preserve their HTTP status',async()=>{
    const before=count();
    for(const [code,status] of [[2,422],[3,409],[4,503],[5,500]]){
      assert.equal((await request(port,'POST',post,Buffer.from([code]))).status,status,'exit '+code);
    }
    assert.equal(count()-before,4);
  });
  await t.test('overlapping transfers return 409 without a second helper',async()=>{
    const before=count();
    // The first helper signals entry in calls.txt and waits for a local release file.
    async function overlap(){
      try{
        for(let i=0;i<100 && count()===before;i++)await sleep(15);
        assert.equal(count(),before+1);
        return await request(port,'POST',post,Buffer.from([1]));
      }finally{fs.writeFileSync(path.join(helper,'release'),'')}
    }
    const [first,second]=await Promise.all([request(port,'POST',post,Buffer.from([6])),overlap()]);
    assert.equal(first.status,200);
    assert.equal(second.status,409);
    assert.equal(count()-before,1);
  });
  await t.test('one byte and multi-buffer binary posts arrive byte-for-byte',async()=>{
    const before=count();
    const large=Buffer.alloc(1024*1024+37);
    for(let i=0;i<large.length;i++)large[i]=i&255;
    for(const body of [Buffer.from([0]),large]){
      const reply=await request(port,'POST',{...post,'Content-Length':body.length},body);
      assert.equal(reply.status,200);
      assert.match(reply.headers['content-type'],/^application\/json/i);
      assert.deepEqual(JSON.parse(reply.body),{ok:true,bytes:body.length,
        sha:createHash('sha256').update(body).digest('hex')});
    }
    assert.equal(count()-before,2);
  });
  await t.test('ordinary desktop files still support range requests',async()=>{
    const before=count();
    const reply=await request(port,'GET',{Range:'bytes=1-3'},undefined,'/');
    assert.equal(reply.status,206);
    assert.equal(reply.body,'ixt');
    assert.equal(count(),before);
  });
  await t.test('a missing helper reports unavailable',async()=>{
    fs.unlinkSync(path.join(helper,'from-jam.mjs'));
    assert.equal((await request(port,'GET',get)).status,503);
    assert.equal((await request(port,'POST',post,'x')).status,503);
  });
});
