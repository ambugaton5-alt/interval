// Compare the untouched Porcelain 02 archive to a cold and warm repeat in three
// new Chrome profiles. No command writes to its archive or overwrites evidence.
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const {PNG}=require('pngjs');
const rig=path.resolve(__dirname,'../../truth/set-1121/porcelain-02');
const read=file=>fs.readFileSync(path.join(rig,file));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const original=JSON.parse(read('frames/report.json'));
const subjects=['day-rest','day-lit','day-closed','day-reverse-rest','night-rest','night-lit','night-closed'];
const samples={letter:[710,308,16,100],rim:[940,342,13,40],face:[648,367,16,28],paper:[734,586,68,18],
  jade:[501,361,13,45],cobalt:[1019,369,11,44],silent:[217,334,24,60]};
const host=require(path.join(rig,'scene.cjs'))();
const fonts={};
const fontCSS=fs.readFileSync(path.join(rig,'../../../../src/folio/folio.css'),'utf8').split('\n')
  .filter(l=>l.startsWith('@font-face')&&/Sans|Accidentals/.test(l)&&!l.includes('italic')).join('\n')
  .replace(/url\("(fonts\/[^"]+)"\)/g,(_,file)=>{
    const data=read('../../../../../'+file);
    fonts[file]=hash(data);
    return 'url("data:font/woff2;base64,'+data.toString('base64')+'")';
  });
function inputs(){
  const spec={scene:hash(host),plate:hash(read('plate.js')),renderer:hash(read('render.cjs')),
    archive:hash(read('frames/report.json')),room:hash(read('studio.hdr')),fonts};
  assert.equal(spec.scene,original.shader);
  assert.equal(spec.plate,original.plate);
  assert.equal(Object.keys(original.renders).length,23);
  for(const [name,frame] of Object.entries(original.renders))
    assert.equal(hash(read('frames/'+name+'.png')),frame.sha256,name);
  return spec;
}
function delta(a,b,[x,y,w,h]=[0,0,a.width,a.height]){
  assert.equal(a.width,b.width);
  assert.equal(a.height,b.height);
  assert(x>=0&&y>=0&&x+w<=a.width&&y+h<=a.height);
  let total=0,peak=0,changed=0;
  for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++){
    const q=4*(j*a.width+i);
    let high=0;
    for(let c=q;c<q+3;c++){
      const d=Math.abs(a.data[c]-b.data[c]);
      total+=d;
      high=Math.max(high,d);
    }
    if(high)changed++;
    peak=Math.max(peak,high);
  }
  return {changed,peak,mean:total/(3*w*h)};
}
function compare(name,png){
  const src=PNG.sync.read(read('frames/'+name+'.png')),rep=PNG.sync.read(png);
  const regions=Object.fromEntries(Object.entries(samples).map(([k,r])=>[k,delta(src,rep,r)]));
  return {...delta(src,rep),regions};
}
function run(folder){
  const spec=inputs();
  const report={inputs:spec,originalChrome:original.chrome,passes:[]};
  const warm=subjects.map(name=>name+'-again');
  for(let i=0;i<3;i++){
    const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'interval-optics-'));
    try{
      execFileSync(process.execPath,[path.join(rig,'render.cjs'),tmp,...subjects,...warm],
        {stdio:'inherit',windowsHide:true,timeout:480000});
      const fresh=JSON.parse(fs.readFileSync(path.join(tmp,'report.json')));
      assert.equal(fresh.shader,spec.scene);
      assert.equal(fresh.plate,spec.plate);
      for(const pass of ['cold','warm']){
        const records={};
        for(const name of subjects){
          const key=pass==='cold'?name:name+'-again';
          const {sha256,gpu,elapsedMs,firstMs,...params}=fresh.renders[key];
          for(const [k,value] of Object.entries(params))assert.deepEqual(value,original.renders[name][k],key+' '+k);
          assert.equal(params.spp,256);
          assert.equal(params.done,true);
          const png=fs.readFileSync(path.join(tmp,key+'.png'));
          assert.equal(hash(png),sha256);
          const diff=compare(name,png);
          const referencePeak=name.startsWith('day-')?3:5;
          records[name]={sha256,gpu,elapsedMs,firstMs,diff,referencePeak,withinRestPeak:diff.peak<=referencePeak};
          console.log(key,diff.changed+' changed pixels, peak '+diff.peak+', RGB MAE '+diff.mean.toFixed(6));
          if(!i&&pass==='cold')fs.writeFileSync(path.join(folder,name+'.png'),png,{flag:'wx'});
        }
        report.passes.push({session:i+1,pass,chrome:fresh.chrome,records});
      }
    }finally{
      // Only the named frames in this private temporary directory.
      for(const f of [...subjects,...warm].map(n=>n+'.png').concat('report.json'))
        fs.rmSync(path.join(tmp,f),{force:true});
      fs.rmdirSync(tmp);
    }
  }
  assert.deepEqual(inputs(),spec);
  fs.writeFileSync(path.join(folder,'report.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});
  verify(folder);
}
function verify(folder){
  const report=JSON.parse(fs.readFileSync(path.join(folder,'report.json')));
  assert.deepEqual(report.inputs,inputs());
  assert.equal(report.passes.length,6);
  let excess=0;
  for(const [index,pass] of report.passes.entries()){
    assert.equal(pass.pass,index%2?'warm':'cold');
    assert.equal(pass.session,1+Math.floor(index/2));
    for(const name of subjects){
      const row=pass.records[name];
      if(!index){
        const png=fs.readFileSync(path.join(folder,name+'.png'));
        assert.equal(hash(png),row.sha256);
        assert.deepEqual(compare(name,png),row.diff);
      }
      if(row.diff.peak>(name.startsWith('day-')?3:5))excess++;
    }
  }
  console.log('42 repeat comparisons. Outside observed rest peaks:',excess);
  assert.equal(excess,0,'Review differences above the historical rest peaks before treating the render as a match');
}
module.exports={inputs,hash,host,fontCSS,rig,delta};
if(require.main===module){
  const name=process.argv[2]||'reproduction';
  assert(/^[a-z0-9-]+$/.test(name));
  const dir=path.join(__dirname,name);
  if(process.argv.includes('--verify'))verify(dir);
  else {fs.mkdirSync(dir);run(dir)}
}
