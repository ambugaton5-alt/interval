// The switches are independent and constant for a program. Fold light in
// scene units only when the selected atlas contains pre-exposure radiance.
uniform vec4 u_afterlight; // neutral return, inset strike, filtering, linear
uniform vec4 u_finish;     // smoked pearl, bevel, directional, ivory
uniform sampler2D u_print;
uniform float u_inkLight;
const vec3 afterWeights=vec3(.213,.715,.072);

// Mean squared normal change over a pixel, in piece coordinates. A round
// crown is usually resolved. The turned lip can sweep through the entire
// window in one sample. Use the projected roll width without derivatives.
float afterVariance(vec3 n,float pxSize,float lip){
  if(u_afterlight.z<.5)return 0.;
#ifdef AFTERLIGHT_DERIV
  vec3 dx=dFdx(n),dy=dFdy(n);
  return min(.33,(dot(dx,dx)+dot(dy,dy))*.25);
#else
  float turn=pxSize*(.188+9.6*lip);
  return min(.33,.25*turn*turn);
#endif
}

// Convolve a narrow normalized specular lobe with the projected normal
// distribution, retaining the integrated energy when the peak broadens.
float afterSpec(float cosine,float exponent,float variance){
  float fit=1./(1.+exponent*variance);
  return fit*pow(max(0.,cosine),exponent*fit);
}

// Each blank already includes its room. The other piece replaces part of
// that room around the turned shoulder. Use the real height of each foot.
void afterNeighbour(inout vec3 base,vec4 obj,vec2 pos,vec3 refl,float lip,
                    float z,float pxSize,float variance,vec2 panel){
  if(obj.z>=0.)return;
  float code=floor((obj.w+.001)/16.), h=obj.w-code*16., size=-obj.z;
  float tag=mod(code,5.),shape=floor(code/5.);
  vec2 delta=obj.xy-pos;
  float d=max(.001,length(delta));
  vec2 dir=delta/d;
  float above=h+.41*size-z;
  float elevation=clamp(dot(delta,panel)/dot(panel,panel),0.,max(0.,above));
  float pen=pxSize+.032+elevation*mix(.39,.28,u_night);
  float kind=shape==0.?1.:shape==1.?2.:shape==2.?0.:1.25;
  float gap=clayEdge((delta-panel*elevation)/size,kind)*size;
  float shadow=(1.-smoothstep(-pen,pen,gap))*smoothstep(.0,.14,above);
  float dz=h+.205*size-z;
  float range=length(vec2(max(.0,d-size),dz));
  float nearField=(1.-smoothstep(.55,2.95,range/size))/(1.+2.2*range*range/(size*size));
  float side=max(0.,dot(dir,pos));
  vec3 pigment=tag==0.?vec3(.013,.010,.009):tag==1.?vec3(.62,.054,.018):
    tag==2.?vec3(.025,.29,.085):tag==3.?vec3(.035,.103,.49):mix(vec3(.72,.69,.65),vec3(.36,.29,.22),u_night);
  vec3 beam=normalize(vec3(dir*max(.12,d-.72*size),dz));
  float spec=afterSpec(dot(beam,refl),11.,variance);
  float aperture=nearField*side*side*smoothstep(.53,.86,length(pos));
  base*=1.-.49*shadow;
  if(u_afterlight.x>.5){
    // One is the achromatic comparison. Two keeps a weak colour return
    // without borrowing the entire shoulder from a silent neighbour.
    float Y=dot(base,afterWeights);
    vec3 neutral=base*min(7.,dot(pigment,afterWeights)/max(.0001,Y));
    pigment=mix(neutral,pigment,u_afterlight.x>1.5?.11:0.);
  }
  if(u_afterlight.w>.5){
    float blocked=clamp(aperture*(.12*lip+.39*spec+.011+.064*lip),0.,1.);
    base=mix(base,pigment*(1.-.49*shadow),blocked);
  }else{
    base=mix(base,pigment,aperture*(.12*lip+.39*spec));
    base+=pigment*aperture*(.011+.064*lip)*(1.-shadow);
  }
}

// Integrated coverage of the same opal channel on black and pearl. Keep
// the slit inside a comparison band, never outside the object's silhouette.
float afterSlit(float inset,float pxSize,float fired,float offset){
  float halfWidth=max(.0105,.55*pxSize);
  float mid=max(.101,1.48*pxSize)+offset;
  float d=abs(inset-mid+.0035*fired);
  return clamp((halfWidth-d)/pxSize+.5,0.,1.);
}
