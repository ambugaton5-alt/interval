const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
// Spectral approximations for the light emerging under the foot. A little
// warm unfiltered light escapes between the piece and its shadow.
const casts={0:[1,.177,.053],1:[1,.523,.208],2:[.125,.935,.56],1.25:[.163,.365,1]};
function replaceBlock(src,a,b,value){
  const start=src.indexOf(a),stop=src.indexOf(b,start);
  assert(start>=0&&stop>start&&src.lastIndexOf(a)===start,a);
  return src.slice(0,start)+value+'\n'+src.slice(stop);
}
function desktop(host,src,sub){
  const js=(a,b)=>{host=sub(host,a,b)},gl=(a,b)=>{src=sub(src,a,b)};
  js('const key=shapeId+',`const density=s.density1121??1;
      const filteredLight=${JSON.stringify(casts)};
      const spectra=[];
      const key=density+'|'+shapeId+`);
  js('if(hit&&lights.length<32)lights.push','if(hit&&lights.length<32)spectra.push(...(filteredLight[shape]||filteredLight[1]));\n        if(hit&&lights.length<32)lights.push');
  js("gl.uniform1i(loc('litCount'),lights.length/4);",`gl.uniform1f(loc('density'),density);
      if(lights.length)gl.uniform3fv(loc('spectra[0]'),spectra);
      gl.uniform1i(loc('litCount'),lights.length/4);`);
  gl('uniform float profile, palette;',`uniform float profile, palette, density;
uniform vec3 spectra[8];
${read('transport.glsl')}`);
  src=replaceBlock(src,'      if(st.y>0.){','      if(depth==0 && glaze>0.)',read('surface.glsl'));
  // Make the room legible as a broad diffused window with a softer secondary edge.
  gl('pane*15.+broad*.31','pane*14.2+broad*.82');
  gl('float visible=(1.-.98*label)*smoothstep(.17,.62,length(local));',
    'float visible=(1.-.945*label)*smoothstep(.16,.6,length(local));');
  gl('if(refl.z<.40 && intersect(p+n*.027,refl,maxDist,true)!=-2)env*=.31;',`if(refl.z<.40){
          int adjacent=intersect(p+n*.027,refl,maxDist,false);
          if(adjacent>=0 && adjacent!=id){
            float kind=pieces[adjacent].w;
            vec3 tint=kind>2.5?vec3(.32):clayPigment(kind,palette,vec3(.89,.74,.58));
            env=mix(env,tint*(mix(.62,.29,night)+state[adjacent].y*1.3),.82);
          }else if(adjacent==-1){
            env*=mix(vec3(.50,.46,.42),vec3(.092,.084,.079),night);
          }else if(adjacent==id)env*=.14;
        }`);
  gl('vec3 v=light.xyz+vec3(disk*light.z*.80,0.)-ro;',`vec3 tint=spectra[j];
      // A disk of finite size underneath the lifted foot. Larger sources
      // soften its edge. Occlusion is tested for each sample.
      vec3 v=light.xyz+vec3(disk*light.z*1.34,0.)-ro;`);
  gl('if(id>=0)gain*=.22;',`if(id>=0)gain*=.115;
        float dist=r/max(.25,light.z);
        // A broad lobe from the underside, through the foot of the glaze.
        // Its projected footprint changes with the height of the lifted piece.
        float lobe=(dist-5.35)/1.55;
        gain*=.81+.69*exp(-lobe*lobe);
        vec3 filteredLight=mix(tint,vec3(1.,.58,.29),.18*smoothstep(6.,18.,dist));
        gain*=mix(.47,.82,night)*exp(-.40*(density-1.));`);
  gl('vec3 lit=throughput*albedo*vec3(1.,.487,.157)*gain;',`vec3 lit=throughput*albedo*filteredLight*gain;
        if(id>=0&&pieces[id].w<2.5){
          // A glaze can reflect a coloured source even when the clay
          // underneath absorbs that wavelength.
          lit+=throughput*filteredLight*gain*.10*(1.-n.z);
        }`);
  gl('min(lit,vec3(.15,.072,.026))','min(lit,.105*filteredLight)');
  gl('min(lit,vec3(.39,.2,.095))','min(lit,.26*filteredLight)');
  return {host,src};
}
function fast(src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)};
  gl('vec3 inkOf(float w){',read('transport.glsl')+'\nvec3 inkOf(float w){');
  gl('LC[j * 3 + 2] = 0.42 * (1 - mixC) + (fc[2] / mx) * 0.75 * mixC;',
    `LC[j * 3 + 2] = 0.42 * (1 - mixC) + (fc[2] / mx) * 0.75 * mixC;
        if(window.eligible1121(a.k))LC.set(window.ivLight1121[a.k.type],j*3);`);
  gl('bounce1121 += vec3(1.,.464,.129)*weight*(.27+.40*u_night);',
    'bounce1121 += u_LC[j]*weight*(.19+.31*u_night);');
  gl('base *= (1.+grit',`base*=exp(-extinction(kind)*(.014+.07*t))*(1.-.08*t);
  base *= (1.+grit`);
  // The analytical dome and bent ray both use the card's local coordinates.
  src=replaceBlock(src,'  vec3 warm = vec3(1.,.526,.165);','  vec3 ink = !darkPigment ?',`
  if(power>0.){
    vec3 viewRay=normalize(vec3(-.057,-.153,-1.));
    vec3 topN=normal*vec3(1.,-1.,1.);
    vec3 internalRay=refract(viewRay,topN,1./1.51);
    float facing=clamp(dot(-viewRay,topN),0.,1.);
    float thick=max(.08,.315+.159*(1.-dot(pos,pos))-.11*t);
    vec3 flux=transmitted(kind,pos*vec2(1.,-1.),internalRay,thick,1.,facing);
    flux+=pow(base,vec3(.77))*vec3(.36,.24,.154)*(.76+.24*facing);
    flux*=(darkPigment?.77:1.)*(1.-.29*t);
    float curve=smoothstep(.026,.31,1.-facing)*(1.-smoothstep(.34,.94,1.-facing));
    flux+=exp(-extinction(kind)*.30)*(.044+.184*curve)*vec3(1.,.81,.64);
    faceLight*=1.-(darkPigment?.37:.71)*body;
    faceLight+=body*flux*(1.-.56*isWall);
  }`);
  gl('vec3(1.36,1.10,.61),body','vec3(1.46,1.27,.914),body');
  return 'window.ivLight1121='+JSON.stringify(casts)+';\n'+src;
}
function paper(html,sub){
  // Preview response only. Change only the chosen active lamps, leaving
  // the other marks in the page's existing lamp and compositing pipeline.
  return sub(html,'D[Z*4+3]=A.swell||1',`if(window.eligible1121(A.k)){
    const spectrum=window.ivLight1121[A.k.type];
    for(let channel=0;channel<3;channel++){
      M[Z*3+channel]=spectrum[channel]*(v.night?.43:.185);
      q[Z*4+channel]=spectrum[channel];
    }
  }D[Z*4+3]=A.swell||1`);
}
module.exports={desktop,casts,fast,paper};
