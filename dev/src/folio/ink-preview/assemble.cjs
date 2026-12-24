// Work only on sources inside the disposable Studio 02 build. Fail if an
// integration point drifted. The two public builders still own all outputs.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const read=file=>fs.readFileSync(file,'utf8').replaceAll('\r\n','\n');
// Gauge ticks follow the bend axis outside the printed relationship.
function pitchGauge(p,locked,centsErr){
  const face=p.node.querySelector('.udf-n-shape')?.getBBox();
  const rings=[...p.node.querySelectorAll('.udf-n-ring > *')];
  const r=Math.max((face?.width||30)/2+4,...rings.map(n=>Number(n.getAttribute('r')||n.dataset.r)+4));
  const x=r+(locked?0:Math.min(9,centsErr*.22)), h=Math.min(8,r*.4);
  const d=[-1,1].map(sign=>'M'+(-h)+' '+sign*x+' H'+h).join(' ');
  return el('path',{class:'fb-bend-lock'+(locked?' is-locked':''),d,
    transform:'translate('+p.cx+' '+p.cy+')','aria-hidden':'true'});
}
function change(dir,name,changes) {
  const file=path.join(dir,'dev/src',name);
  assert.notEqual(fs.realpathSync(file),fs.realpathSync(path.join(__dirname,'../..',name)));
  let source=read(file);
  for(const [from,to] of changes) {
    assert.equal(source.split(from).length,2,'Check '+name+' at '+from);
    source=source.replace(from,()=>to);
  }
  fs.writeFileSync(file,source);
}

module.exports=function assemble(dir) {
  const board='page/blocks/19-fw-script.js';
  if (!read(path.join(dir,'dev/src',board)).includes('vec3 scatter = alb *')) change(dir,board,[
    // A slightly denser transparent ink film in the fibre valleys, including
    // under the moving cast and local lamp. Full body colour stays bounded.
    ['  alb = mix(alb, inkAlb, icov);',[
      '  vec3 stock = alb;',
      '  float depth = clamp(.50 + .22*fib + .36*(form-.5),0.,1.);',
      '  float wash = icov * (1.-icov) * (1. - u_night);',
      '  vec3 dye = min(inkAlb / max(stock,vec3(.001)),vec3(1.));',
      '  vec3 scatter = stock * (1. - dye) * (1. - sqrt(dye));',
      '  alb = max(vec3(0.), mix(stock,inkAlb,icov) - wash * (.32+.24*depth) * scatter);'
    ].join('\n')]
  ]);
  const layers='fretboard/fb-svg-layers.js';
  const geometry=read(path.join(dir,'dev/src',layers));
  if (!geometry.includes('function pitchGauge(')) {
  const ring=geometry.slice(geometry.indexOf('            const rad = locked ?'),geometry.indexOf('            svg.appendChild(ring);'));
  assert(ring.includes('fb-bend-lock'));
  change(dir,layers,[
    ['  function handleLiveListenEvent(ev) {',pitchGauge.toString()+'\n  function handleLiveListenEvent(ev) {'],
    [ring+'            svg.appendChild(ring);',
     "            svg.insertBefore(pitchGauge(p,locked,centsErr), svg.querySelector('.udf-l-notes'));"]
  ]);
  }
  if (!read(path.join(dir,'dev/src/fretboard/fb-calliper.js')).includes('function drawMeasurement(')) require('./calliper.cjs')(dir);
};
