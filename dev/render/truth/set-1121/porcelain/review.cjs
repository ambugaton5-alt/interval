const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {tracer,shapes,finishes}=require('./model.cjs');
const file=f=>path.join(__dirname,f);
const read=f=>fs.readFileSync(file(f),'utf8');
const photos={};
function embed(name,src,hash){
  const data=fs.readFileSync(file(src));
  if(hash)assert.equal(require('node:crypto').createHash('sha256').update(data).digest('hex'),hash);
  photos[name]='data:image/png;base64,'+data.toString('base64');
}
for(const shape of shapes)for(const colour of finishes.slice(1))for(const theme of ['light','dark']){
  const key=[shape,colour,theme].join('-');
  embed(key,key+'.png');
}
const run=JSON.parse(read('jam/report.json')).cases;
assert.deepEqual(run.porcelain,['pillow','jade']);
for(const scene of run.cases)for(const f of scene.frames){
  if(f.file.endsWith('-6500.png'))continue;
  embed(f.file,'jam/'+f.file,f.hash);
}
assert.equal(Object.keys(photos).length,26);
const sample=read('../refine/sample.js')
  .replace("s=scenes[first?0:1];","s=scenes[1];s.porcelain=recipe();")
  .replace("s.faces=lit<0?[]:", "s.faces=lit===4?marks.map(k=>({k,I:.82,lift:4.5})):lit<0?[]:")
  .replace("if(!window.traceError&&!s.traceReport.done)requestAnimationFrame(status);", `if(!window.traceError&&!s.traceReport.done)requestAnimationFrame(status);
    else if(!window.traceError)mini(s.canvas.toDataURL());`)
  .replace("get('start').hidden=true;", "get('start').hidden=true;get('all').setAttribute('aria-pressed',String(lit===4));get('rest').setAttribute('aria-pressed',String(lit<0));")
  .replace(/document\.querySelectorAll\('input\[name=theme\]'\).*$/m,'')
  .replace("stage.querySelectorAll('canvas')","get('rest').disabled=get('all').disabled=true;stage.querySelectorAll('canvas')")
  .replace("WebGL2 unavailable. Showing the saved study.","Live trace unavailable. Showing saved frames.");
const page=read('review.html.in')
  .replace('/*LIB*/',()=>tracer('pillow','jade'))
  .replace('/*PHOTOS*/',()=>JSON.stringify(photos))
  .replace('/*SAMPLE*/',()=>sample);
fs.writeFileSync(file('compare.html'),page);
