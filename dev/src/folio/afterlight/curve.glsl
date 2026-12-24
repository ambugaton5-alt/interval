// Shared by the trial paper and porcelain. Same fixed toe, highlight
// compression, peak sharing and exposures as the pre-lens reference.
vec3 afterlightDisplay(vec3 light,float night){
  vec3 c=max(light,vec3(0.))*exp2(mix(.06,-.09,night));
  c*=1.034*(c+.014)/(c+.024);
  const float knee=.51;
  vec3 high=max(c-knee,vec3(0.));
  vec3 channels=min(c,vec3(knee))+high*inversesqrt(1.+high*high/((1.-knee)*(1.-knee)));
  float peak=max(max(c.r,c.g),max(.0001,c.b));
  float over=max(0.,peak-knee);
  float white=min(peak,knee)+over*inversesqrt(1.+over*over/((1.-knee)*(1.-knee)));
  vec3 positive=mix(c*white/peak,channels,.32+.59*smoothstep(1.1,5.9,peak));
  return pow(positive,vec3(1./2.2));
}
