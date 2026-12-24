const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const stops=2.25;
function replaceBetween(s,a,b,next){
  const start=s.indexOf(a),end=s.indexOf(b,start);
  assert(start>=0&&end>start&&s.lastIndexOf(a)===start,a);
  return s.slice(0,start)+next+'\n'+s.slice(end);
}
function desktop(host,src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)},js=(a,b)=>{host=sub(host,a,b)};
  js('const key=(s.exposure1121',`const power=s.noteStops??${stops};
      const key=power+'|'+(s.exposure1121`);
  js("gl.uniform1f(loc('density'),density);","gl.uniform1f(loc('density'),density);gl.uniform1f(loc('noteStops'),power);");
  gl('vec3 path(vec2 point',`uniform float noteStops;
${read('light.glsl')}
vec3 path(vec2 point`);
  // Cloudy pigment in a glossy fired skin. Vary the glaze depth and the
  // reflected room slightly at different scales, fixed to the local face.
  gl('float rho=density*(1.+grainDepth*.061);',`float fired=valueNoise(local*5.8)+.52*grainDepth+.19*grit;
        float rho=density*(1.+fired*.132);
        float clayShade=(pale?.81:.76)*mix(1.,.76,night);
        albedo*=mix(clayShade*(1.+.126*fired),pale?1.:.84,label);
        albedo*=1.-.26*wall;
        albedo*=1.-.16*rim*(1.-label);`);
  gl('rough=.068+.019*grainDepth+.012*rim;', 'rough=.053+.022*grainDepth+.014*rim;');
  gl('ripple*.016','ripple*.028');
  gl('float broad=exp(-dot(v,v)*4.7);',`float broad=exp(-dot(v,v)*6.2);
  // Reflections of the far reveal and a soft card below the window.
  float reveal=band(v.y-.315,.018,blur*.76)*band(v.x,.28,blur);
  float bounce=band(v.x+.47,.048,blur)*band(v.y+.08,.155,blur);
  pane*=.83+.17*smoothstep(-.24,.17,v.y);
  broad+=reveal*4.9+bounce*2.8;`);
  gl('pane*(16.+33.*exp(-dot(v,v)*28.))+broad*.45','pane*(11.+34.*exp(-dot(v,v)*24.))+broad*.74');
  gl('vec3(.86,.90,1.)*fill*1.6','vec3(.86,.90,1.)*fill*2.7');
  gl('float fill=band(reflected.x-.889,.047,blur)*band(reflected.y+.22,.40,blur);',
     'float fill=band(reflected.x-.911,.023,blur*.58)*band(reflected.y+.25,.26,blur);');
  gl('vec3 env=room(refl,rough);',`vec3 env=room(refl,rough);
        // The far side of the glaze catches a cool line of reflected
        // skylight, bent round the shoulder rather than drawn as a ring.
        vec3 strip=normalize(vec3(.59,.76,.25));
        float arc=dot(strip,refl);
        float glint=band(refl.z-.245,.030,rough*.67)*smoothstep(.70,.995,arc);
        env+=glint*vec3(2.7,3.0,3.6)*mix(1.,.46,night);`);
  gl('float fibre=pulp(p.xy);','float fibre=pulp(p.xy)+.16*valueNoise(p.xy*vec2(.63,8.9));');
  src=replaceBetween(src,'        if(st.y>0.){','      if(depth==0 && glaze>0.)',`        if(st.y>0.){
          float amp=noteGain(st.y,noteStops);
          vec3 flux=throughClay(k.w,local,inRay,depthInClay,rho,facing,rim,grainDepth+.72*grit);
          // Subpixel recesses on the live board need coverage instead
          // of a geometric bevel. Keep a lip of clay around bright infill.
          if(!pale&&k.z*resolution.x/extent.x<=30.){
            vec2 uv=labelP/extent,dp=1.25/resolution;
            float dx=max(textureLod(glyphs,uv+vec2(dp.x,0),0.).b,textureLod(glyphs,uv-vec2(dp.x,0),0.).b);
            float dy=max(textureLod(glyphs,uv+vec2(0,dp.y),0.).b,textureLod(glyphs,uv-vec2(0,dp.y),0.).b);
            flux*=(1.-.95*smoothstep(.035,.71,max(dx,dy)))*mix(.48,1.,smoothstep(.23,.62,length(local)));
            label=smoothstep(.07,.92,label);
          }
          vec3 letterLight=pale?vec3(.0):inlayLight(local)*floorAO;
          emission=amp*mix(flux,letterLight,label)*(1.-.944*wall);
        }
      }`);
  // A short, shape-dependent pool keeps neighbouring pieces quiet. The
  // emitter feeds a much smaller opening under the foot than the front.
  gl('float aperture=exp(-9.4*gap);',`float aperture=exp(-11.4*gap);
        gain*=exp2(noteStops)*mix(.66,.55,night);`);
  gl('gain*=.019+1.01*aperture;', 'gain*=.004+.84*aperture;');
  gl('else gain*=.57;', 'else gain*=.19;');
  return {host,src};
}
function fast(src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)};
  gl('vec3 inkOf(float w){',read('light.glsl')+'\nvec3 inkOf(float w){');
  gl('float body = 1. - exp(-2.15*power);',`float body=noteGain(power,${stops});
  float patina=mnoise(loc*1.85+seed)-.5;
  faceLight*=mix((darkPigment?.76:.81)*mix(1.,.76,u_night)*(1.+.09*patina-.13*t),1.,clamp(coat*2.,0.,1.));`);
  src=replaceBetween(src,'    vec2 qFilm=','  float innerWall=',`    vec3 flux=throughClay(kind,xy,internalRay,thick,1.+.11*patina,facing,t,grit);
    if(darkPigment){
      float lip=smoothstep(.035,.71,max(max(mL,mR),max(mUp,mDn)));
      flux*=(1.-.95*lip)*mix(.48,1.,smoothstep(.23,.62,length(pos)));
    }
    faceLight+=body*flux*(1.-.74*isWall);
  }`);
  gl('vec3(.971,.875,.746)*mix(1.,.66,u_night)','vec3(.971,.875,.746)*mix(.84,.54,u_night)');
  gl('body*vec3(1.,.805,.53)*(.26+3.47*exp(-3.6*dot(pos,pos)))','body*inlayLight(pos)');
  gl('u_LC[j]*weight*(.091+.15*u_night)','u_LC[j]*weight*(.106+.174*u_night)');
  gl('faceLight*(1.-.28*topShadow)', 'faceLight*(1.-.41*topShadow)');
  gl('ink*(1.-.22*innerWall),lab);','ink*(1.-.22*innerWall),darkPigment&&body>0.?smoothstep(.07,.92,lab):lab);');
  return src;
}
function paper(html,sub){
  // The phone's paper pass also contains the guide rings. Keep its
  // gain modest so that guides do not look like secondary emitters.
  return sub(html,'spectrum[channel]*(v.night?.196:.083)','spectrum[channel]*(v.night?.29:.126)');
}
module.exports={desktop,fast,paper,stops};
