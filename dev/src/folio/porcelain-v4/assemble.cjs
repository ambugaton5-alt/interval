// Studio 04 reuses the signed Studio 03 geometry, masks, glaze and clocks.
// Compose only in a disposable source tree before either page builder.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const read = f => fs.readFileSync(f,'utf8').replaceAll('\r\n','\n');
const local = f => read(path.join(__dirname,f));
function once(s, a, b) {
  assert.equal(s.split(a).length,2,'Expected a single '+a);
  return s.replace(a,()=>b);
}
function section(s, start, end, body) {
  const i=s.indexOf(start), j=s.indexOf(end,i+start.length);
  assert(i>=0 && j>i && i===s.lastIndexOf(start),'Check material boundaries '+start);
  return s.slice(0,i)+body+'\n'+s.slice(j);
}

function illuminate(root) {
  const target=path.join(root,'dev/src/folio/folio-lit.js');
  const board=path.join(root,'dev/src/page/blocks/19-fw-script.js');
  assert.notEqual(fs.realpathSync(target),fs.realpathSync(path.join(__dirname,'../folio-lit.js')));
  let src=read(target);
  const old=src.match(/const material = (\{.*"studio-03".*\});/)[1];
  const material=JSON.parse(old);
  material.version='studio-04';
  // Cool diffuser on both pale finishes. The warm paper absorbs blue.
  material.roles.tone.lamp=[.32,.615,1];
  src=once(src,old,JSON.stringify(material));
  src=once(src,'const pearl = {id:8,lamp:[1,.68,.34]', 'const pearl = {id:8,lamp:material.roles.tone.lamp');
  src=once(src,'return {selected,active};','return {selected,active,offsets:new Map()};');
  src=once(src,'if (glazed) {\n          out.set','if (glazed) {\n          this.clay.offsets.set(k,o);\n          out.set');
  src=once(src,'const R2 = bounce ?','const R2 = !glazed && bounce ?');
  // Both panels are page-relative for porcelain, including daylight.
  src=once(src,'this.night && this.sheet && this.vpSig',
    '(this.night || !!this.clay) && this.sheet && this.vpSig');
  src=once(src,'if (s.sheetInk && !bounce)', 'if (s.sheetInk && !s.clay?.selected.has(k) && !bounce)');
  // The spare base pigment carries self emission on atlas roles. Custom
  // pieces need both dyes, so their lamp is derived as in glaze().
  src=once(src,'ic[0] = hit?.I || 0;', 'if (paint.id<9) f.splice(0,3,...paint.lamp);\n        ic[0] = hit?.I || 0;');
  src=once(src,'function light(s,a,j,T,C,G) {',local('pose.js')+'\n  function light(s,a,j,T,C,G,L) {');
  src=once(src,'const dx=k.x-x,dy=k.y-y,d2=dx*dx+dy*dy;',
    'const lamp=emitter(s,src);\n      const dx=lamp.x-x,dy=lamp.y-y,d2=dx*dx+dy*dy;');
  src=once(src,'36*Math.max(k.M,receiver.M)**2','36*Math.max(lamp.radius,receiver.M)**2');
  src=once(src,'const z0=lift+.19*receiver.M,z1=src.lift/s.unit+.16*k.M;',
    'const z0=lift+.29*receiver.M,z1=(src.lift||0)/s.unit+.32*lamp.radius;');
  src=once(src,'T[j*4+3]=-1;',['const lamp=emitter(s,a);',
    'L[j*4]=lamp.x*s.unit;', 'L[j*4+1]=(s.H-lamp.y)*s.unit;',
    'T[j*4+1]=lamp.radius/s.mMed;', 'T[j*4+3]=-1;'].join('\n    '));
  src=once(src,'light,visibility,neighbours','light,visibility,neighbours,emitter');
  src=once(src,"u.u_clay = gl.getUniformLocation(p, 'u_clay');",
    "u.u_clay = gl.getUniformLocation(p, 'u_clay');\n    u.u_emit = gl.getUniformLocation(p, 'u_emit[0]');");
  src=once(src,'LC = new Float32Array(18);','LC = new Float32Array(18), emit = new Float32Array(12);');
  src=once(src,'if (paint) LC.set(paint.lamp, j * 3);',['if (paint) {',
    '  const lamp=Porcelain.emitter(s,a);', '  LA[j*4]=lamp.x;',
    '  LA[j*4+1]=s.H-lamp.y;', '  emit[j*2]=lamp.radius;',
    '  emit[j*2+1]=a.k.type;', '  LC.set(paint.lamp, j*3);','}'].join('\n        '));
  src=once(src,'gl.uniform4fv(u.u_L, LA);','if(u.u_emit) gl.uniform2fv(u.u_emit,emit);\n      gl.uniform4fv(u.u_L, LA);');
  src=section(src,'// One finite diffuser','// Finite neighbours',local('optics.glsl'));
  src=section(src,'  vec3 pigment=tag==0.', '  vec3 beam=', '');
  src=section(src,'  base=mix(base,pigment,aperture','\n}',
    '  base+=vec3(.032)*aperture*(.38*lip+1.35*spec)*(1.-shadow);');
  src=once(src,'if (s.clay) Finish.bind(gl,C);',[
    'if (s.clay) {',
    '  Finish.bind(gl,C);',
    '  if(!s.tScatter)throw Error("Porcelain engraving missing");',
    '  gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D,s.tScatter);',
    '  gl.uniform1i(u.u_scatter,6); gl.activeTexture(gl.TEXTURE0);',
    '}'].join('\n      '));
  src=once(src,"u.u_clay = gl.getUniformLocation(p, 'u_clay');",
    "u.u_clay = gl.getUniformLocation(p, 'u_clay');\n    u.u_scatter=gl.getUniformLocation(p,'u_scatter');");
  src=once(src,'// Studio 03.', '// Studio 04.');
  src=section(src,'  float altitude=z+v_i.b/radius;', '  vec3 printInk=',local('face.glsl'));
  src=section(src,'    float a=13.*u_T[j].y*','  } }\x60,',local('paper.glsl'));
  fs.writeFileSync(target,src);
  let page=once(read(board),'FL.clayLight(s, a, j, T, C, G);','FL.clayLight(s, a, j, T, C, G, L);');
  page=once(page,"'tPaper', 'tMask', 'tSdf'", "'tPaper', 'tMask', 'tScatter', 'tSdf'");
  const upload='gl.UNSIGNED_BYTE, maskCanvas); setp();';
  page=once(page,upload,upload+'\n      '+local('scatter.js'));
  fs.writeFileSync(board,page);
}
module.exports = root => {
  require('../porcelain-v3/assemble.cjs')(root);
  illuminate(root);
};
module.exports.illuminate=illuminate;
