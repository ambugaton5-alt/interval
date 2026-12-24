// A separate, offline branch of the Transfer path tracer.
// The app and the prior experiments remain unchanged.
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const {tracer}=require('../porcelain/model.cjs');
const room=require('./room.cjs');
const read=file=>fs.readFileSync(path.join(__dirname,file),'utf8').replaceAll('\r\n','\n');
function replace(s,a,b){
  assert.equal(s.split(a).length,2,a);
  return s.replace(a,()=>b);
}
function section(s,a,b,part){
  const i=s.indexOf(a),j=s.indexOf(b,i);
  assert(i>=0&&j>i,a);
  return s.slice(0,i)+part+'\n'+s.slice(j);
}
function setup(){
  let host=tracer('pillow','jade',true,true,true,true,true,true);
  const encoded=host.split('const source=')[1].split(';\n  const boards')[0];
  let f=JSON.parse(encoded);
  const js=(a,b)=>host=replace(host,a,b);
  const gl=(a,b)=>f=replace(f,a,b);
  // Local registration in all ray directions. The inlay sits just under
  // the glaze. The small depression changes the reflected room at the lip.
  f=section(f,'float cutAt(','int intersect(',read('geometry.glsl'));
  f=section(f,'vec2 halfSize()', 'vec3 microReflection(',read('room.glsl'));
  f=section(f,'vec3 path(', 'void main(){',read('transport.glsl'));
  gl('if(sd<.0035)','if(sd<.002)');
  gl('vec2 h=vec2(.063,0.);','vec2 h=vec2(.035,0.);');
  gl('mix(2.65,24.,night)','mix(8.2,44.,night)');
  gl('float a=piece.z*(piece.w==1.?.79:piece.w==2.?.715:.76);','float a=piece.z*(piece.w==1.?.85:piece.w==2.?.74:.78);');
  gl('vec3 color=spectra[j];','vec3 color=black[index]>.5?vec3(1.,.318,.069):spectra[j];');
  gl('vec3 stockResponse=albedo+night*.012;', 'vec3 stockResponse=albedo+night*.008;');
  js(encoded,JSON.stringify(f));
  js('const boards=new WeakMap();',`const boards=new WeakMap();
    const lightProbe=Uint8Array.from(atob('${room().toString('base64')}'),c=>c.charCodeAt(0));`);
  js('const fb=[gl.createFramebuffer()',`const probe=gl.createTexture();
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D,probe);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,512,0,gl.RGBA,gl.UNSIGNED_BYTE,lightProbe);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
    gl.useProgram(path);
    gl.uniform1i(loc('probe'),4);
    gl.activeTexture(gl.TEXTURE0);
    const fb=[gl.createFramebuffer()`);
  js("gl.uniform1f(loc('profile'),shapeId);",`gl.uniform1f(loc('profile'),shapeId);
      gl.uniform1fv(loc('black[0]'),marks.map(k=>k.black?1:0));
      gl.uniform1f(loc('tiltY'),s.tilt);
      gl.uniform1f(loc('stockDepth'),s.stockDepth);
      gl.uniform1f(loc('diffuser'),s.diffuser);`);
  js('if(i<24)tick=', 'if(i<s.samples/4)tick=');
  js('const ext=gl.getExtension',`if(!gl.getExtension('OES_texture_float_linear'))throw Error('Floating-point lens filtering unavailable');
    const ext=gl.getExtension`);
  js('gl.bindTexture(gl.TEXTURE_2D,textures[i%2]);',`gl.bindTexture(gl.TEXTURE_2D,textures[i%2]);
        if(i+1===s.samples/4){
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
          gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
          gl.generateMipmap(gl.TEXTURE_2D);
        }`);
  js('gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F', `gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
          gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F`);
  js('gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT','gl.RGBA32F,w,h,0,gl.RGBA,gl.FLOAT');
  js('color=vec4(develop(rgb,exposure),1.);',read('lens.glsl'));
  return host;
}
module.exports=setup;
