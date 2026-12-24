// The six external lamps are independent of the sixteen local inlays.
// Radius in CSS pixels, shape in the same code as clayEdge.
uniform vec2 u_emit[6];
uniform sampler2D u_scatter;
float noteGain(float intensity,float power){
  return exp2(power)*intensity*(1.18-.18*intensity);
}

// Incoming light strikes the rolled edge of a glaze. Evaluate the visible
// solid angle of the near section of the emitter, with a broad transmission
// lobe in the clay and a narrower reflection at the air/glaze interface.
vec3 receive(vec2 p,vec3 normal,vec3 reflected,vec2 outward,float z,
             float inset,float pxSize,vec3 clay) {
  vec3 sum=vec3(0.);
  if(v_i.g<.5 || inset>.42) return sum;
  for(int j=0;j<6;j++){
    if(float(j)>=u_nL) break;
    float visible=mod(floor((v_i.g+.5)/exp2(3.*float(j))),8.)/7.;
    if(visible<.01 || u_emit[j].x<.01) continue;
    vec2 v=u_L[j].xy-p;
    float size=u_emit[j].x;
    vec2 dir=v/max(.001,length(v));
    float side=max(0.,dot(outward,dir));
    if(side<=0.) continue;
    float span=max(.075,clayEdge(v/size,u_emit[j].y)+.115);
    float rise=(u_L[j].w/u_unit-z)/size+.32;
    float r2=span*span+rise*rise;
    vec3 ray=vec3(dir*span,rise)*inversesqrt(r2);
    float projected=max(0.,dot(normal,ray));
    float aperture=.31/(.41+r2)*(1.-smoothstep(3.4,4.9,span));
    float band=1.-smoothstep(.012,.41,inset);
    float soft=band*side*(.21+.79*projected);
    float mirror=pow(max(0.,dot(reflected,ray)),12.);
    float line=1.-smoothstep(.004,max(.041,.93*pxSize),abs(inset-.061));
    float image=projected*(.51*line+1.05*mirror*band);
    vec3 response=(.085+.31*clay)*soft+vec3(.31*image);
    sum+=u_LC[j]*noteGain(u_L[j].z,noteStops())*visible*aperture*response;
  }
  return sum;
}
