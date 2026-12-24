const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
function block(src,start,end,insert){
  const a=src.indexOf(start),b=src.indexOf(end,a);
  assert(a>=0&&b>a&&src.lastIndexOf(start)===a,start);
  return src.slice(0,a)+insert+'\n'+src.slice(b);
}
function desktop(host,src,sub){
  const js=(a,b)=>{host=sub(host,a,b)},gl=(a,b)=>{src=sub(src,a,b)};
  js('    let tick=0,',read('field.js')+'\n    let tick=0,');
  js('gl.UNSIGNED_BYTE,pixels);','gl.UNSIGNED_BYTE,i===2?cutField(pixels,marks):pixels);');
  js('uniform sampler2D frame;',`uniform sampler2D frame;
    uniform float exposure;
    ${read('film.glsl')}`);
  host=block(host,'      float peak=max(max(rgb.r','    }`;','      color=vec4(develop(rgb,exposure),1.);');
  js('    const loc=k=>',"    const ev=gl.getUniformLocation(display,'exposure');\n    const loc=k=>");
  js('const key=density+', 'const key=(s.exposure1121||0)+\'|\'+density+');
  js('gl.useProgram(display);','gl.useProgram(display);gl.uniform1f(ev,s.exposure1121||0);');
  js('const spectra=[];','const spectra=[],emitters=[];');
  js('if(hit&&lights.length<32)spectra.push','if(hit&&lights.length<32)emitters.push(pieces.length/4-1);\n        if(hit&&lights.length<32)spectra.push');
  js("gl.uniform1f(loc('density'),density);","if(emitters.length)gl.uniform1iv(loc('emitters[0]'),emitters);gl.uniform1f(loc('density'),density);");
  gl('float object(vec3 xyz',`uniform int emitters[8];
${read('carve.glsl')}
float object(vec3 xyz`);
  gl('vec2 d=vec2(edge,max(p.z-zTop,-p.z))+r;',`if(edge<-.055)zTop-=incise(p,k,st,zTop);
  vec2 d=vec2(edge,max(p.z-zTop,-p.z))+r;`);
  gl('vec2 h=vec2(.035,0.);','vec2 h=vec2(.063,0.);');
  gl('if(sd<.008){','if(sd<.0035){');
  gl('t+=sd*((profile>.5 && k.w!=1. && k.w<2.5)?.59:.93);',
    't+=sd*(k.z*resolution.x/extent.x>30.?.52:(profile>.5&&k.w!=1.&&k.w<2.5)?.59:.93);');
  gl('j<36;', 'j<44;');
  gl('float label=textureLod(glyphs,labelP/extent,0.).b*smoothstep(.26,.64,n.z);',
  `float label=textureLod(glyphs,labelP/extent,0.).b*smoothstep(.26,.64,n.z);
      float wall=0.,floorAO=1.;
      if(ceramic&&bevel>.055&&k.z*resolution.x/extent.x>30.){
        float cap=.315+.159*(1.-dot(local,local));
        float d=cutAt(vec3(local,0.),k,st,cap);
        wall=smoothstep(-.013,-.004,d)*(1.-smoothstep(.011,.019,d));
        floorAO=mix(.58,1.,smoothstep(.011,.048,d));
        label=smoothstep(.007,.019,d);
      }else if(ceramic){
        float upstream=textureLod(glyphs,(labelP+normalize(key.xy+vec2(.0001))*.64*extent/resolution)/extent,0.).b;
        floorAO=1.-.14*max(label-upstream,0.);
        wall=clamp((1.-label)*upstream,0.,.45);
      }`);
  gl('letter*(1.-bevelPx*.125)','letter*floorAO*(1.-bevelPx*.06)');
  gl('glaze=.041;',`glaze=mix(.041,.017,label);
        albedo=mix(albedo,mix(albedo,vec3(.71,.56,.41),pale?.044:.17),wall);
        rough+=wall*.081;`);
  src=block(src,'        if(st.y>0.){','      if(depth==0 && glaze>0.)',read('light.glsl'));
  gl('float visible=(1.-.945*label)*smoothstep(.16,.6,length(local));',
    'float visible=max(wall*.45,(1.-.963*label)*smoothstep(.16,.6,length(local)));');
  gl('glossy?room(rd,.125):sky','glossy?min(room(rd,.125),vec3(1.55)):sky');
  gl('pane*14.2+broad*.82','pane*(16.+33.*exp(-dot(v,v)*28.))+broad*.45');
  gl('float lobe=(dist-5.35)/1.55;',`float lobe=(dist-5.35)/1.55;
        vec4 source=pieces[emitters[j]];
        float gap=max(0.,outline((p.xy-source.xy)/source.z,source.w));
        float aperture=exp(-9.4*gap);
        if(id==-1)gain*=.019+1.01*aperture;
        else gain*=.57;`);
  gl('gain*=.81+.69*exp(-lobe*lobe);','gain*=.72+.48*exp(-lobe*lobe);');
  return {src,host};
}
// Fast path uses the app's directional coverage taps. The shadowed
// side and the catching edge trade places when the lamp moves.
function fast(src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)};
  gl('vec3 inkOf(float w){',read('film.glsl')+'\nvec3 inkOf(float w){');
  gl('u_LC[j]*weight*(.19+.31*u_night)', 'u_LC[j]*weight*(.091+.15*u_night)');
  gl('float coat=gloss*(1.-.98*lab)', 'float coat=1.32*gloss*(1.-.98*lab)');
  src=block(src,'    vec3 flux=transmitted','  vec3 printInk = r2 > r1 ?',`    vec2 xy=pos*vec2(1.,-1.);
    vec2 qFilm=xy+internalRay.xy*thick/max(.36,-internalRay.z)-vec2(-.045,.09);
    float rrFilm=dot(qFilm,qFilm);
    vec3 absorb=extinction(kind);
    vec3 tr=exp(-absorb*thick/max(.36,-internalRay.z));
    vec3 flux=tr*(1.-smoothstep(.14,.86,rrFilm))*(.42+3.58*exp(-7.4*rrFilm));
    flux+=exp(-absorb*.34)*.31*exp(-1.98*dot(pos,pos));
    flux*=darkPigment?vec3(.37,.43,.52):vec3(2.6,1.74,.91);
    flux*= (.19+.81*facing)*(1.-.75*t);
    faceLight+=body*(flux+.129*exp(-absorb*.26)*t*facing)*(1.-.64*isWall);
  }
  float innerWall=clamp(lab-mUp,0.,1.);
  float opposite=clamp(mUp-mDn,0.,1.)*(1.-lab);
  float topShadow=clamp(mDn-mUp,0.,1.)*(1.-lab);
  vec3 ink=darkPigment?vec3(.971,.875,.746)*mix(1.,.66,u_night):vec3(.007,.004,.003);
  if(darkPigment)ink+=body*vec3(1.,.805,.53)*(.26+3.47*exp(-3.6*dot(pos,pos)));
  vec3 rimLight=faceLight*(1.-.28*topShadow)+vec3(.092,.076,.053)*opposite;
  vec3 surf=mix(rimLight+bounce1121,ink*(1.-.22*innerWall),lab);
  vec3 rgb=develop(surf,0.);`);
  return src;
}
function paper(html,sub){
  return sub(html,'spectrum[channel]*(v.night?.43:.185)','spectrum[channel]*(v.night?.196:.083)');
}
module.exports={desktop,fast,paper};
