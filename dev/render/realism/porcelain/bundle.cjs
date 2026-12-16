'use strict';
// Compile the same signed surfaces, area lights, film and CC0 studio probe as
// the full-board optical study. No reference frames are read by the renderer.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {rigFor}=require('../study/crown.cjs');
function between(s,a,b){
  const i=s.indexOf(a),j=s.indexOf(b,i+a.length);
  assert(i>=0&&j>i,'Check optical source at '+a);
  return s.slice(i+a.length,j);
}
function optics(){
  const host=rigFor('satin').host;
  const vertex=between(host,'const vertex=`','`;');
  // Use the same reflectance for traced bounces and printed absorption.
  // Keep the original dark stock and leave the study's warm sheet intact.
  const paper='mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night)';
  // Resolve the printed absorption in linear light using the fraction of
  // primary rays that reached the paper. The running app can then change a
  // guide between attacks without invalidating the whole optical history.
  const film=between(host,'const output=`','`;')
    .replace('uniform sampler2D frame;', 'uniform sampler2D frame, printInk; uniform float night;')
    .replace('vec3 v=.951*rgb;',`vec4 ink=textureLod(printInk,vec2(uv.x,1.-uv.y),0.);
float cover=texelFetch(frame,ivec2(gl_FragCoord.xy),0).a;
vec3 paper=${paper};
rgb*=mix(vec3(1.),pow(ink.rgb,vec3(2.2))/paper,clamp(ink.a*cover,0.,1.));
vec3 v=.951*rgb;`);
  const probe=between(host,"atob('","')");
  let shader=JSON.parse(between(host,'const source=',';\n  const boards'));
  const swap=(a,b)=>{
    assert.equal(shader.split(a).length,2,'Recheck traced scene at '+a);
    shader=shader.replace(a,()=>b);
  };
  swap('vec3 stock=mix(vec3(.83,.696,.52),vec3(.041,.036,.031),night);',`vec3 stock=${paper};`);
  swap('uniform int count, litCount, pass;',`uniform int count, litCount, pass, batches;
uniform float softGlaze, fillStops;
uniform float seeds[100], bulb[8];
uniform sampler2D controlFrame;
uniform int regionIndex, moving;
uniform vec3 regions[24];`);
  // Ink and glyph masks retain the exact app coordinates. Only the physical
  // surface, not the input sheet or hit targets, uses the camera projection.
  swap('float px=k.z*resolution.x/extent.x;', 'float px=k.z*float(textureSize(glyphs,0).x)/extent.x;');
  swap('(textureLod(glyphs,uv,0.).g-.5)*20./px;', '(textureLod(glyphs,uv,0.).b-.5)*2./px;');
  swap('vec3 path(vec2 point', 'float paperWeight;\nvec3 path(vec2 point');
  swap('vec4 mark=textureLod(printInk,uv,0.);',`vec4 mark=vec4(0.);
        if(depth==0)paperWeight+=.973+stockDepth*(.174*fibre-.03);`);
  swap('uint saved=seed;', 'paperWeight=0.; uint saved=seed;');
  swap('float(id)*7.42','seeds[id]*7.42');
  // During a six-lamp handoff the projected light may be fading while the
  // face still has its full intensity. Keep those signals independent.
  swap('noteGain(motion.y,noteStops)','noteGain(bulb[j],noteStops)');
  // A flush matte inlay, under the same window. Cut only the reflected
  // branch over the lettering so the grazing shoulder stays polished.
  swap('float rough=0.,glaze=0.,ink=0.;','float rough=0.,glaze=0.,ink=0.,matte=0.;');
  swap('glaze=.041;', 'glaze=.041; matte=cut;');
  swap('specP=ro;\n        albedo', 'specP=ro; specW*=1.-.96*matte;\n        albedo');
  swap('mix(.038,.285,smoothstep(.115,.33,inset))','mix(mix(.038,.285,smoothstep(.115,.33,inset)),.382,softGlaze)');
  // A broad, indirect bounce from the room at night keeps outer frets
  // readable. Zero restores the study's single reading lamp.
  swap('vec3 light=studio(rd);','vec3 light=studio(rd)+night*fillStops*vec3(.54,.423,.325);');
  // Sort pieces by X. Reject an entire span if the ray cannot enter it
  // while it is between the paper and the highest crown.
  swap('for(int i=0;i<count;i++){\n    vec4 k=pieces[i],st=state[i];',`float z0=-ro.z*inv.z, z1=(16.-ro.z)*inv.z;
  float x0=ro.x+rd.x*clamp(min(z0,z1),0.,farT);
  float x1=ro.x+rd.x*clamp(max(z0,z1),0.,farT);
  for(int i=0;i<count;i++){
    if(pieces[i].x>max(x0,x1)+24.) break;
    if(pieces[min(i+7,count-1)].x<min(x0,x1)-24.){i+=7;continue;}
    vec4 k=pieces[i],st=state[i];`);
  // One draw can integrate more than one four-ray stratum. Only the moving
  // patches use a short sequence. The resting sheet resolves all 256 samples.
  swap('for(int i=0;i<4;i++){',`float radius=2.5;
  if(pass<0){
    int owner=-1;
    for(int j=0;j<moving;j++){
      float d=length(point-regions[j].xy)/regions[j].z;
      if(d<radius){owner=j;radius=d;}
    }
    if(owner!=regionIndex)discard;
  }
  int n=batches;
  if(pass<0&&radius>1.5)n=2;
  for(int i=0;i<4*n;i++){
    if(pass<0&&i%4==0)seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(i/4)*26699u)|1u;`);
  swap('vec2 tile=vec2(i%2,i/2);','vec2 tile=vec2(i%2,(i/2)%2);');
  swap('float index=float(pass*4+i);','float index=float(max(pass,0)*4*batches+i);');
  swap(between(shader,'    sum+=path(point,sub*extent/resolution,light,coat,lampUV);','\n}'),`
  }
  vec4 value=vec4(sum,paperWeight)*(.25/float(n));
  vec4 old=texelFetch(previous,p,0);
  if(pass<0){
    if(n==2 && pass==-1){
      // Same ray sequence as the first eight resting samples. Resolve the
      // difference in radiance against the converged sheet. When the hit
      // changes material, reject that correction instead of trailing edges.
      vec4 prior=texelFetch(controlFrame,p,0);
      float agree=1.-smoothstep(.02,.24,abs(prior.a-value.a));
      vec3 rel=abs(prior.rgb-value.rgb)/(.12+prior.rgb+value.rgb);
      float weight=agree*(1.-smoothstep(.08,.4,max(max(rel.r,rel.g),rel.b)));
      value.rgb=max(vec3(0.),value.rgb+weight*(old.rgb-prior.rgb));
    }
    outColor=mix(value,old,smoothstep(1.52,2.5,radius));
  }
  else outColor=pass==0?value:mix(old,value,1./float(pass+1));`);
  return {vertex,film,shader,probe};
}
module.exports=function bundle(){
  const runtime=fs.readFileSync(path.join(__dirname,'renderer.js'),'utf8');
  return '('+runtime.trim()+')('+JSON.stringify(optics())+');\n';
};
module.exports.optics=optics;
