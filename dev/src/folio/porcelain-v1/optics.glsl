// Linear RGB. Lengths are measured in token radii. Effective extinction
// includes loss into paths that scatter away from the eye.
/*@@GLAZES@@*/
// Fixed scene exposure. A gentle toe retains separation in the printed
// blacks. Above diffuse white each colour layer develops towards its own
// shoulder. A shared peak term keeps saturated highlights from hue shifting.
vec3 develop(vec3 light,float stops){
  vec3 c=max(light,vec3(0.))*exp2(stops);
  c*=1.034*(c+.014)/(c+.024);
  const float knee=.51;
  vec3 high=max(c-knee,vec3(0.));
  vec3 channels=min(c,vec3(knee))+high*inversesqrt(1.+high*high/((1.-knee)*(1.-knee)));
  float peak=max(max(c.r,c.g),max(.0001,c.b));
  float over=max(0.,peak-knee);
  float white=min(peak,knee)+over*inversesqrt(1.+over*over/((1.-knee)*(1.-knee)));
  vec3 ratio=c*white/peak;
  vec3 positive=mix(ratio,channels,.32+.59*smoothstep(1.1,5.9,peak));
  return pow(positive,vec3(1./2.2));
}

// One finite diffuser under the clay. The centre sees the source directly,
// the shoulder receives a broader scattered component and a grazing return.
// This runs in linear light, before the fixed film curve.
vec3 throughClay(float kind,vec2 pos,vec3 ray,float thickness,float rho,
                 float cosine,float rim,float pigmentGrain){
  bool ivory=kind==1.;
  vec2 q=pos+ray.xy*thickness/max(.36,-ray.z)-vec2(-.04,.085);
  float rr=dot(q,q);
  float radial=dot(pos,pos);
  vec3 dye=extinction(kind)*rho;
  vec3 unscattered=exp(-dye*thickness/max(.36,-ray.z));
  vec3 scattered=exp(-dye*(.31+.068*radial));
  float footprint=(1.-smoothstep(.13,1.04,rr));
  float disk=footprint*(.48+2.87*exp(-6.2*rr));
  float wrap=(.81+.14*cosine)*(1.-.80*rim);
  vec3 source=ivory?vec3(1.68,.86,.31):vec3(.60,.62,.68);
  vec3 light=(unscattered*disk+scattered*.51*exp(-1.96*radial))*source*wrap;
  float roll=smoothstep(.09,.67,rim)*(1.-smoothstep(.68,1.,rim));
  light*=mix(vec3(1.),exp(-dye*.12),smoothstep(.18,.96,radial));
  light+=exp(-dye*.33)*(.059*roll+.013*rim);
  return light*(1.+.114*pigmentGrain)*(.18+.82*cosine);
}
float noteGain(float intensity,float power){
  return exp2(power)*intensity*(.80+.20*intensity);
}
vec3 inlayLight(vec2 pos){
  return vec3(1.,.832,.62)*(.37+.81*exp(-2.74*dot(pos,pos)));
}
