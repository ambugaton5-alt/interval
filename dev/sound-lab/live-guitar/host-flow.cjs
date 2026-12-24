// End-to-end desktop integration test. Only run after check-ui.cjs. The server
// and Node receiver are the shipping files. Instrument a private copy of the
// desk to forbid an input, hold an independent output mute and close after QA.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync,spawn}=require('node:child_process');
const {once}=require('node:events');
const {setTimeout:delay}=require('node:timers/promises');
const assert=require('node:assert/strict');
const site=fs.mkdtempSync(path.join(os.tmpdir(),'Interval-transfer-'));
const folder='dev/sound-lab/live-guitar/', file=name=>path.join(site,folder+name);
const text=f=>fs.readFileSync(f,'utf8');
fs.writeFileSync(path.join(site,'index.html'),'<!doctype html><title>Test</title>');
for(const name of ['Interval.exe','dev/tools/loudness.mjs','dev/sound-lab/amplified/score.mjs',
  ...['alder','regent','strata'].map(n=>'dev/design/hardware/build/live/'+n+'.png'),
  ...['from-jam.mjs','song.mjs','launch.mjs','calibration.json','controls.lua','tune.lua','panel.lua',
    'session.lua','Input.jsfx','Match.jsfx','Guard.jsfx'].map(n=>folder+n)]){
  const to=path.join(site,name);
  fs.mkdirSync(path.dirname(to),{recursive:true});
  fs.copyFileSync(name,to);
}
function adjust(name,changes){
  let s=text(file(name));
  for(const [a,b] of changes){assert.equal(s.split(a).length,2);s=s.replace(a,b)}
  fs.writeFileSync(file(name),s);
}
adjust('session.lua',[
  ['local inputMode = interactive and 0 or -1','local inputMode = -1'],
  ['local function prepare()', 'local function prepare()\n  set(master,"B_MUTE",1)\n  assert(get(master,"B_MUTE")==1)']
]);
adjust('panel.lua',[
  ['0,left+24,top+24)','0,-8000,-8000)'],
  ['local function run()',[
  'local deadline=R.time_precise()+45',
  'local function run()',
  '  assert(inputMode==-1 and get(master,"B_MUTE")==1 and not armed())',
  '  local finish=io.open(root.."finish-test","rb")',
  '  if finish or R.time_precise()>deadline then',
  '    if finish then finish:close() end',
  '    local p,name=R.EnumProjects(-1)',
  '    assert(p==project and norm(name)==norm(root.."Interval Jam.RPP"))',
  '    exit() R.Main_SaveProject(0,false) R.Main_OnCommand(40004,0) return',
  '  end'
].join('\n')]
]);
const local=path.join(site,'Loopback.exe');
execFileSync('C:\\Windows\\Microsoft.NET\\Framework64\\v4.0.30319\\csc.exe',
  ['/nologo','/out:'+local,'dev\\render\\realism\\desktop\\Loopback.cs'],{windowsHide:true});
const child=spawn(local,[path.join(site,'Interval.exe'),site],{windowsHide:true,stdio:['pipe','pipe','inherit']});
(async()=>{
  let home;
  try{
    const origin=(await once(child.stdout,'data'))[0].toString().trim().replace(/\/$/,'');
    assert.match(origin,/^http:\/\/127\.0\.0\.1:\d+$/);
    const url=origin+'/__interval/live';
    const headers={'Sec-Fetch-Site':'same-origin','X-Interval-Live':'1'};
    const res=await fetch(url,{headers});
    const {token}=await res.json();
    for(const name of ['first','second']){
      const body=fs.readFileSync(path.join(__dirname,'../out/live-guitar/test-'+name+'.bin'));
      const reply=await fetch(url,{method:'POST',headers:{...headers,Origin:origin,
        'Content-Type':'application/octet-stream','X-Interval-Live':token},body});
      const pathFile=path.join(site,'dev/sound-lab/out/live-guitar/last-jam.txt');
      if(fs.existsSync(pathFile)){
        const dir=text(pathFile);
        assert.equal(path.dirname(dir),path.resolve(os.tmpdir()));
        assert.match(path.basename(dir),/^Interval-Guitar-\w{6}$/);
        if(home)assert.equal(home,dir);
        home=dir;
      }
      const data=await reply.json();
      console.log(name,reply.status,data);
      assert.equal(reply.status,200);
      assert.equal(data.updated,name==='second');
      assert.equal(data.reference,name==='first');
      assert(data.ok&&data.plugins===4&&Number.isFinite(data.target));
    }
    const log=text(path.join(home,'status.txt'));
    assert.match(log,/ready\t4\tBand only\t1\.0/);
    assert.match(log,/loaded\t[0-9a-f]{24}/);
    assert.doesNotMatch(log,/ERROR/);
  }finally{
    child.stdin.end();
    if(home){
      fs.writeFileSync(path.join(home,'finish-test'),'ok',{flag:'wx'});
      for(let i=0;i<40;i++){
        await delay(150);
        if(text(path.join(home,'status.txt')).includes('closed'))break;
      }
      assert.match(text(path.join(home,'status.txt')),/closed/);
      console.log('Test desk closed');
    }
  }
})().catch(e=>{console.error(e);process.exitCode=1});
