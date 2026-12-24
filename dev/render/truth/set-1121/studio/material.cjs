const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
function section(src,a,b,next){
  const start=src.indexOf(a),end=src.indexOf(b,start);
  assert(start>=0&&end>start&&src.lastIndexOf(a)===start,a);
  return src.slice(0,start)+next+'\n'+src.slice(end);
}
function desktop(host,src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)},js=(a,b)=>{host=sub(host,a,b)};
  js("const key=power+'|'", "const side=s.keySide??-1;\n      const key=side+'|'+power+'|'");
  js("gl.uniform1f(loc('noteStops'),power);","gl.uniform1f(loc('noteStops'),power);gl.uniform1f(loc('keySide'),side);");
  // The cast uses state[emitter] directly. Remove obsolete point light uniforms.
  js("if(lights.length)gl.uniform4fv(loc('lamps[0]'),lights);","");
  gl('state[100], lamps[8]','state[100]');
  src=section(src,'// A soft window','float valueNoise','');
  gl('vec3 path(vec2 point,vec2 jitter,vec2 stratum){',read('lights.glsl')+
    '\nvec3 path(vec2 point,vec2 jitter,vec2 stratum,vec2 specSample,vec2 castSample){');
  src=section(src,'  vec2 lamp=','    float t=5000.;',`
  vec3 key=normalize(windowCentre()-vec3(point,0.));
  vec3 sky=mix(vec3(.228,.25,.284),vec3(.106,.112,.143),night);
  vec3 reflectedOrigin=ro,reflectedDirection=rd;
  float reflectionWeight=0.;
  for(int branch=0;branch<2;branch++){
    for(int depth=branch;depth<4;depth++){`);
  gl('radiance+=throughput*(glossy?min(room(rd,.125),vec3(1.55)):sky);',
     'radiance+=throughput*(sky+(branch==1&&depth==1?roomLight(ro,rd):vec3(0.)));');
  gl('float rough=.65,','float polish=0.,rough=.65,');
  gl('glaze=mix(.041,.017,label);',`glaze=mix(.041,.017,label);
        polish=mix(.94,.049,label)*(1.-.52*wall);`);
  gl('if(st.y>0.){','if(st.y>0.&&n.z>0.){');
  src=section(src,'      if(depth==0 && glaze>0.)','void main(){',read('path.glsl'));
  gl('  for(int i=0;i<4;i++){',`  uint saved=seed;
  seed=(uint(p.x)*1973u+uint(p.y)*9277u)|1u;
  vec2 A=vec2(rand(),rand()),B=vec2(rand(),rand()),C=vec2(rand(),rand());
  seed=saved;
  for(int i=0;i<4;i++){`);
  src=section(src,'    vec2 light=(vec2(tile.y','  vec3 old=',`    // Pixel-scrambled, progressive two-dimensional sample sets. Keep
    // independent phases for the panel, the glaze and underlight.
    float index=float(pass*4+i);
    vec2 light=fract(A+index*vec2(.75487767,.56984029));
    vec2 coat=fract(B+index*vec2(.43015971,.75487767));
    vec2 lampUV=fract(C+index*vec2(.61803399,.41421356));
    sum+=path(point,sub*extent/resolution,light,coat,lampUV);
  }`);
  return {host,src};
}
function fast(src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)};
  // Shared board-space panel. Fast shadows project the centre and spread,
  // keeping the existing distance-field pass and the original guide masks.
  gl('uniform vec2 u_ko;', 'uniform vec2 u_ko; uniform vec4 u_panel;');
  gl('    float occ = (1.0 - smoothstep',`    if(v_c.z>9.){
      ko=(u_panel.xy-v_c.xy)/u_panel.z;
      w=.29+h*u_panel.w;
    }
    float occ = (1.0 - smoothstep`);
  gl('gl.uniform2f(L.u.u_ko, ko[0], ko[1]);',`gl.uniform2f(L.u.u_ko, ko[0], ko[1]);
      const sheet=s.sheet&&s.vp||[0,0,s.W,s.H];
      const h=Math.max(245,3.1*Math.max(sheet[2],sheet[3]));
      gl.uniform4f(L.u.u_panel || (L.u.u_panel = gl.getUniformLocation(L.p,'u_panel')),
        (.5*sheet[2]-sheet[0]-.565*h)*un,(s.H-.5*sheet[3]+sheet[1]+.673*h)*un,h*un,night?.256:.354);`);
  gl('float side = dot(normal.xy,L.xy);',`vec2 size=u_vp.z>.5?u_vp.zw:u_size;
  float height=max(245.,3.1*max(size.x,size.y));
  vec2 centre=vec2(-.565,.673)+(.5*size-pg)*vec2(1.,-1.)/height;
  vec3 lampDir=normalize(vec3(centre,1.));
  float side = dot(normal.xy,lampDir.xy);`);
  src=section(src,'  vec2 local = r.xy/','  float coat=1.32',`  vec2 uvLight=(r.xy/max(.13,r.z)-centre)*vec2(1.,-1.)/
      mix(vec2(.418,.279),vec2(.315,.192),u_night);
  float edge=1.-smoothstep(.01,.20,dist);
  float pane=1.-smoothstep(.69,1.16,max(abs(uvLight.x),abs(uvLight.y)));
  float seam=smoothstep(.018,.22,abs(uvLight.x+.42))*smoothstep(.025,.25,abs(uvLight.y-.32));
  float view=clamp(dot(normal,normalize(vec3(.057,-.153,1.))),0.,1.);
  float fresnel=.041+.959*pow(1.-view,5.);
  float gloss=pane*mix(.51,1.,seam)*(.8-.28*uvLight.y+1.04*exp(-dot(uvLight,uvLight)*3.2))
             *fresnel*15.*smoothstep(.07,.43,r.z)*(1.-isWall);
  gloss+=fresnel*mix(.15,.037,u_night)*smoothstep(.05,.68,-r.z);`);
  gl('vec3(coat) + .014*isWall','coat*mix(vec3(1.,.98,.96),vec3(1.,.78,.54),u_night) + .014*isWall');
  gl('weight*=mix(.16,1.,edge);',`float lift=max(.01,u_L[j].w/u_unit);
    float gap=max(.0,d-radius);
    float angle=lift*lift/(gap*gap+lift*lift);
    weight*=mix(.10,1.,edge)*(.15+2.8*angle);`);
  // Use the same parallel disk integral on the paper with the existing
  // visibility estimate. The RGB paper composite retains its own exposure.
  gl('clamp(sd * u_dpr / u_unit, 0., 1.); }',`clamp(sd * u_dpr / u_unit, 0., 1.);
  if(u_T[j].w<0.){
    float a=13.*u_T[j].y*(ty==1.?.79:ty==2.?.715:.76);
    float h2=max(.01,L.w*L.w);
    float b=dot(q,q)+h2-a*a;
    float inv=inversesqrt(b*b+4.*a*a*h2);
    float factor=max(0.,.5*(.5*(1.-b*inv)+a*a*h2*(2.*h2-b)*inv*inv*inv));
    direct=on*vis*factor*phi*mix(.052,.046,u_night)*clamp(dot(nl,l)/max(l.z,.08),.4,1.6);
  } }`);
  return src;
}
function paper(html,sub){
  return sub(html,'const spectrum=window.ivLight1121[A.k.type];',
    'B[Z*4+3]=-1;const spectrum=window.ivLight1121[A.k.type];');
}
module.exports={desktop,fast,paper};
