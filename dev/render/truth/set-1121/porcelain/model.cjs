// Optional renderer variant. Reuse the refined tracer, room, paper and masks.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const shapes=['original','rolled','pillow'],finishes=['mixed','jade','honey','deep'];
function indices(shape,finish){
  const i=shapes.indexOf(shape),j=finishes.indexOf(finish);
  assert(i>=0&&j>=0,'Unrecognised porcelain variant');
  return [i,j];
}
function sub(source,find,next){
  assert.equal(source.split(find).length,2,find);
  return source.replace(find,()=>next);
}
function tracer(shape,finish,optics=false,film=false,radiance=false,studio=false,evening=false,transfer=false){
  if(transfer)evening=true;
  if(evening)studio=true;
  if(studio)radiance=true;
  const [i,j]=indices(shape,finish);
  let src=read('../refine/pc.glsl');
  const change=(a,b)=>{src=sub(src,a,b)};
  change('float outline(vec2 p,float kind){',`uniform float profile, palette;
${read('clay.glsl')}
float outline(vec2 p,float kind){
  if(profile>.5)return clayEdge(p,kind,profile);`);
  change('float edge=outline(p.xy,k.w);',`if(palette>.5 && k.w<2.5){r=.174;h=.315;crown=.159;}
  float edge=outline(p.xy,k.w);`);
  change('float shoulder=clamp','if(palette>.5)lip=0.;\n  float shoulder=clamp');
  change('vec2 d=vec2(edge,max(p.z-zTop,-p.z))+r;',`// A smooth shoulder running into the dome, with a narrower foot.
  if(profile>.5 && k.w!=1. && k.w<2.5){
    float w=profile>1.5?.48:.38;
    float u=clamp((edge+w)/w,0.,1.);
    zTop-=u*u*u*.084;
    r=min(r,.105);
  }
  vec2 d=vec2(edge,max(p.z-zTop,-p.z))+r;`);
  // A steeper curved shoulder needs a conservative step near its silhouette.
  change('t+=sd*.93;', 't+=sd*((profile>.5 && k.w!=1. && k.w<2.5)?.59:.93);');
  change('j<21;', 'j<36;');
  change('bool pale=k.w==1.,ghost=k.w>2.5;',`bool ghost=k.w>2.5;
      bool ceramic=palette>.5&&!ghost;
      bool pale=k.w==1.||(palette==2.&&k.w==2.);`);
  change('pale?.26:.155','(ceramic||pale)?.26:.155');
  change('if(ghost){',`if(ceramic){
        albedo=clayPigment(k.w,palette,vec3(.889,.738,.577));
        rough=.069;glaze=.044;
      }
      if(ghost){`);
  change('k.w==0.?.19:.029','k.w==0.&&!ceramic?.19:.029');
  change('k.w==0.?.062:.005','k.w==0.&&!ceramic?.062:.005');
  change('float bevelPx=',`if(ceramic&&!pale)letter=vec3(.971,.875,.746);
      float bevelPx=`);
  change('vec3 tr=exp(-vec3(.57,1.26,2.54)*travel);',`vec3 tr=exp(-vec3(.57,1.26,2.54)*travel);
          if(palette==2.&&k.w==2.)tr*=vec3(1.,.65,.12);`);
  change('emission=vec3(1.,.574,.19)*amp*(.016+.78*label+.068*rim);',`emission=vec3(1.,.574,.19)*amp*(.016+.78*label+.068*rim);
          if(ceramic){
            vec3 pigment=clayPigment(k.w,palette,vec3(1.));
            vec3 diffuse=pigment*(.44+.58*exp(-2.47*dot(local,local)));
            emission=amp*(diffuse*(1.-label)+vec3(1.,.574,.19)*(.76*label+.065*rim));
          }`);
  let host=read('../refine/pc.js');
  host=sub(host,'const key=s.cvSig+',`const [shapeId,finishId]=s.porcelain||[${i},${j}];
      const key=shapeId+'|'+finishId+'|'+s.cvSig+`);
  host=sub(host,"gl.uniform1i(loc('count'),marks.length);",`gl.uniform1f(loc('profile'),shapeId);gl.uniform1f(loc('palette'),finishId);
      gl.uniform1i(loc('count'),marks.length);`);
  if(optics||film||radiance)({host,src}=require('../optics/material.cjs').desktop(host,src,sub));
  if(film||radiance)({host,src}=require('../film/material.cjs').desktop(host,src,sub));
  if(radiance)({host,src}=require('../radiance/material.cjs').desktop(host,src,sub));
  if(studio)({host,src}=require('../studio/material.cjs').desktop(host,src,sub));
  if(evening)({host,src}=require('../evening/material.cjs').desktop(host,src,sub));
  if(transfer)({host,src}=require('../transfer/material.cjs').desktop(host,src,sub));
  return sub(host,'/*PT_FRAGMENT*/',JSON.stringify(src));
}
// The phone uses the same boundary in the colour, wall and shadow passes.
// Preserve the original printed guide rings and unselected shapes.
function fast(src,shape,finish){
  const [i,j]=indices(shape,finish);
  const change=(a,b)=>{src=sub(src,a,b)};
  const start='float sdShape(vec2 q, float t, float s){';
  assert.equal(src.split(start).length,3);
  const common=read('clay.glsl')+'\n'+start;
  if(i){
    change('out[o + 2] = k.type;', 'out[o + 2] = k.type + (window.eligible1121(k) ? 10 : 0);');
    change('const v = [x, s.H - y, k.type,','const v = [x, s.H - y, k.type + (chosen ? 10 : 0),');
    change('float kind = v_c.z;', 'float kind = v_c.z - 10.;');
    change('dRing = m0 + sdp / sc;', 'dRing = m0 + (matId > 5.5 ? sdShape(q,v_c.z-10.,s)/u_unit : sdp) / sc;');
  }
  src=src.replaceAll(start,common+(i?`
  if(t>9.)return clayEdge(q/(13.*s),t-10.,${i}.)*13.*s;`:''));
  if(j){
    change('bool china = kind > .5 && kind < 1.1;',`bool china = true;
  bool darkPigment = ${j===2?'kind!=1. && kind!=2.':'kind!=1.'};`);
    change('bool tile = kind < .5;', 'bool tile = false;');
    change('if(red || kind==1.25)slope+=.16*(1.-smoothstep(.0,.36,dist))*(1.-t);',
      'if(kind!=1.)slope+=.14*(1.-smoothstep(.0,.40,dist))*(1.-t);');
    change('base *= (1.+grit',`base=clayPigment(kind,${j}.,base);
  base *= (1.+grit`);
    change('if(china) {','if(!darkPigment) {');
    change('faceLight += warm * body*(.018 + .23*isWall + .038*t);',
      'faceLight += body*(base*(.44+.58*exp(-2.47*dot(pos,pos)))+warm*(.12*isWall+.065*t));');
    change('vec3 ink = china ?', 'vec3 ink = !darkPigment ?');
    if(j===2)change('faceLight*=1.-.74*body;', 'if(kind==2.)transmitted*=vec3(1.,.65,.12);\n    faceLight*=1.-.74*body;');
  }
  return src;
}
module.exports={shapes,finishes,tracer,indices,fast};
