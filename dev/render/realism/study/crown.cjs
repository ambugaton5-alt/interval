'use strict';
// Derive the studio shader without the historical screenshot or browser fixtures.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');

const host=require('../../truth/set-1121/porcelain-02/scene.cjs')();
const room=fs.readFileSync(path.join(__dirname,'window.glsl'),'utf8').replaceAll('\r\n','\n');

function section(s,start,end,body){
  const a=s.indexOf(start),b=s.indexOf(end,a);
  assert(a>=0&&b>a,'Porcelain 02 plate changed at '+start);
  return s.slice(0,a)+body+'\n'+s.slice(b);
}


const widths={satin:'mix(.038,.285,smoothstep(.115,.33,inset))',soft:'.382'};
function replace(src,a,b){
  assert.equal(src.split(a).length,2,'Changed Porcelain 02 source at '+a);
  return src.replace(a,()=>b);
}
function rigFor(finish){
  const initial=host.split('const source=')[1].split(';\n  const boards')[0];
  let gl=section(JSON.parse(initial),'vec2 halfSize()', 'vec3 studio(',room);
  gl=replace(gl,'vec2 halfSpan=halfSize()*panel.z;', 'vec2 halfSpan=lampSize(); mat3 axes=basis();');
  gl=replace(gl,'vec3 v=panel+vec3(halfSpan*uv,0.)-ro;', 'vec3 v=panel+axes*vec3(halfSpan*uv,0.)-ro;');
  gl=replace(gl,'halfSpan.y*d.z*cosine','halfSpan.y*max(0.,dot(d,axes[2]))*cosine');
  // Cast toward the intersection on the sheet from a finite observer.
  // Start 90 units up as the original intersection budget is 1000.
  gl=section(gl,'vec3 ro=vec3(sheet','vec3 throughput=',`
    float focus=1.85*max(extent.x,extent.y);
    vec3 eye=vec3(extent*.5+tilt*focus,focus);
    vec3 rd=normalize(vec3(sheet,0.)-eye);
    vec3 ro=vec3(sheet,0.)+rd*(90./rd.z);`);
  // Smoothstep's derivative has stdev width/sqrt(5) in reflected
  // slope. Halve for an approximate microfacet normal slope scale.
  // The GGX lobe has heavier tails, so this is a design comparison.
  gl=section(gl,'rough=clamp((dark?', 'glaze=.041;',`
    rough=max(.0015,${widths[finish]}/(2.*sqrt(5.))+.004*fired+.015*wall);`);

  return {host:replace(host,initial,JSON.stringify(gl))};
}
module.exports={rigFor};
