const fs=require('node:fs'),path=require('node:path');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
function desktop(host,src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)};
  gl('vec3 path(vec2 point',read('side.glsl')+'\nvec3 path(vec2 point');
  gl('float reflectionWeight=0.;','float reflectionWeight=0.; int primary=-1;');
  gl('float polish=0.,rough=.65,','float exposed=0.,polish=0.,rough=.65,');
  gl('      if(ceramic){\n        vec3 inRay=',`      if(ceramic){
        if(depth==0){
          primary=id;
          exposed=(1.-label)*(1.-wall)*(1.-smoothstep(.04,.51,bevel));
        }
        vec3 inRay=`);
  // A secondary glaze ray sees light from the fired edge, including
  // where the front-face transmission model normally fades to black.
  gl('    radiance+=throughput*emission;',`    if(branch==1&&depth==1&&id>=0&&id!=primary&&state[id].y>0.){
      float edge=1.-smoothstep(.18,.78,abs(n.z));
      for(int j=0;j<litCount;j++)if(emitters[j]==id){
        float power=noteGain(state[id].y,noteStops+.32*night);
        emission+=spectra[j]*power*(2.13*edge);
      }
    }
    radiance+=throughput*emission;`);
  gl('radiance+=throughput*castFrom(j,id,ro,n,albedo,inkDensity,u);',`radiance+=throughput*castFrom(j,id,ro,n,albedo,inkDensity,u);
      if(depth==0&&id>=0&&exposed>0.)
        radiance+=throughput*sideCast(j,id,ro,n,albedo,exposed,u);`);
  return {host,src};
}
function fast(src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)};
  gl('const out = [], drawn = new Set();',read('visibility.js')+'\n    const out = [], drawn = new Set();');
  gl('a.k.id,a.I,a.swell','a.k.id,a.I,a.swell,a.lift');
  gl('ic[1], ic[2], chosen ? 6 : matId',`chosen?sight1121(k,x,y,(hit?.lift||0)/s.unit):ic[1],
        chosen?(hit?.lift||0)/s.unit:ic[2], chosen ? 6 : matId`);
  gl('bounce1121 += u_LC[j]*weight*(.106+.174*u_night);',`// Fast projected side and broad coat plus a narrower reflected streak.
    float visible=mod(floor(v_i.g/exp2(float(j))),2.);
    if(visible>.5){
      float dx=max(.06,d/radius-.93);
      float dz=(lift-v_i.b)/radius+.16-max(.13,.474-.159*dot(pos,pos)-.14*t);
      vec3 ray=normalize(vec3(v/d*dx,dz));
      float gap2=dx*dx+dz*dz;
      float facing=max(0.,dot(normal,ray));
      float area=.145*inversesqrt((gap2+.19)*(gap2+1.));
      float coatCatch=pow(max(0.,dot(ray,r)),16.);
      float shoulder=1.-smoothstep(.04,.51,dist);
      vec3 response=.68*base+vec3(.11+.19*facing*facing+.21*coatCatch);
      float amp=noteGain(u_L[j].z,2.25+.32*u_night);
      bounce1121+=u_LC[j]*amp*response*area*shoulder*facing*(1.-smoothstep(3.4,4.8,d/radius));
    }`);
  return src;
}
module.exports={desktop,fast};
