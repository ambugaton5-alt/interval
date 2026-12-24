// Offline comparison of matched wide PNGs from dev/tests/opal.cjs.
// node dev/tests/crown_brightness.cjs [capture-directory] [--json] [--check]
// Display-referred luminance cannot establish how many exposures were used.
'use strict';
const fs=require('node:fs'), path=require('node:path'), assert=require('node:assert/strict');
const {PNG}=require('pngjs');
const dir=process.argv.slice(2).find(k=>!k.startsWith('--')) ||
  path.join(__dirname,'../render/realism/porcelain/pc/full/crown/wide');
// 14 Dec Crown wide, before the film revision. Linear sRGB Y averaged
// over the inner disc and shoulder. Coverage is the fraction of the face.
const baseline={
  //               rest     held  restRim  heldRim  Y > .30  Y > .80
  'dark-note':   [.10206, .27100, .02385, .27909, .29618, .20984],
  'dark-red':    [.20143, .29322, .12684, .22722, .25653, .11948],
  'dark-jade':   [.13389, .28779, .04273, .21193, .28163, .14106],
  'dark-cobalt': [.09086, .22774, .02907, .15348, .22239, .10944],
  'light-note':  [.09982, .27071, .03462, .28740, .29869, .20382],
  'light-red':   [.13039, .22163, .06495, .14302, .18173, .11697],
  'light-jade':  [.14238, .27461, .07349, .19938, .28464, .14257],
  'light-cobalt':[.09579, .20067, .04571, .13909, .19177, .09237],
};
const linear=Array.from({length:256},(_,i)=>i<=10?i/3294.6:((i/255+.055)/1.055)**2.4);
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
const coverage=(a,t)=>a.filter(y=>y>t).length/a.length;
function measure(file) {
  const {width,height,data}=PNG.sync.read(fs.readFileSync(path.join(dir,file+'.png')));
  assert(width===300&&height===180,'Expected 30 px radius wide die in '+file);
  const disc=[],face=[],shoulder=[],centre=[],outerWhite=[];
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const r=Math.hypot(x+.5-width/2,y+.5-height/2)/30;
    if(r>1)continue;
    const i=4*(y*width+x);
    const Y=.2126*linear[data[i]]+.7152*linear[data[i+1]]+.0722*linear[data[i+2]];
    disc.push(Y);
    // Same inner disc for all shapes, avoiding bright paper beyond the
    // diamond and hexagon. Shoulder excludes the central white engraving.
    if(r<=.84)face.push(Y);
    if(r>.60&&r<=.84)shoulder.push(Y);
    // Stay inside the narrowest portion of a jade diamond. In the
    // rejected version a nearly white tube followed this contour.
    if(r>.62&&r<=.78)outerWhite.push(linear[Math.min(data[i],data[i+1],data[i+2])]);
    if(r<=.58)centre.push(Y);
  }
  centre.sort((a,b)=>a-b);
  outerWhite.sort((a,b)=>a-b);
  const q=p=>centre[Math.floor(centre.length*p)];
  return {disc:mean(disc),integral:disc.reduce((s,y)=>s+y,0),face:mean(face),shoulder:mean(shoulder),
    lit:coverage(face,.3),high:coverage(face,.8),shoulderLit:coverage(shoulder,.3),
    body:q(.40),letter:q(.95),contrast:(q(.95)+.05)/(q(.40)+.05),
    edgeWhite:outerWhite[Math.floor(.95*outerWhite.length)]};
}
const report={},rows={},failures=[];
for(const [id,[off,on,rimOff,rimOn,lit,high]] of Object.entries(baseline)){
  const rest=measure(id+'-rest'), held=measure(id+'-held');
  const gain=held.face-rest.face, shoulderGain=held.shoulder-rest.shoulder;
  const change={face:held.face/on-1,shoulder:held.shoulder/rimOn-1,lit:held.lit-lit,
    high:held.high-high,gain:gain-(on-off),shoulderGain:shoulderGain-(rimOn-rimOff)};
  report[id]={rest,held,gain,shoulderGain,change};
  const values={rest:rest.face,held:held.face,gain,rimRest:rest.shoulder,rimHeld:held.shoulder,
    lit:held.lit,high:held.high,contrast:held.contrast,facePct:change.face*100,rimPct:change.shoulder*100};
  rows[id]=Object.fromEntries(Object.entries(values).map(([k,v])=>[k,+v.toFixed(k.endsWith('Pct')?2:4)]));
  if(process.argv.includes('--check')){
    // The user's single-source revision requires a brighter die overall
    // with an attenuated edge. Maximising the old rim score favours neon.
    if(change.face<.10||change.gain<=0)failures.push(id+' mean face brightness and gain');
    if(shoulderGain<=0||held.edgeWhite>.56)failures.push(id+' shoulder diffusion');
    if(held.letter<.93||held.contrast<2.2)failures.push(id+' lettering');
  }
}
if(process.argv.includes('--json'))console.log(JSON.stringify(report,null,2));
else console.table(rows);
assert.deepEqual(failures,[],'Expected more luminous surfaces and readable labels');
