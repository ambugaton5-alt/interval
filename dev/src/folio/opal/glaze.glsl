// The camera samples a visible GGX normal. The window and strip sample
// directions on their own emitting areas. Evaluate both densities per
// solid angle, so a bright spot reached either way only contributes once.
float coatResponse(vec3 V,vec3 N,vec3 L,vec3 H,float alpha,float f0,out float pdf){
  float nv=dot(N,V),nl=dot(N,L);
  pdf=0.;
  if(nv<=0.||nl<=0.)return 0.;
  nv=max(nv,.0001);
  nl=max(nl,.0001);
  float a=alpha*alpha,nh=clamp(dot(N,H),0.,1.);
  float q=1.-nh*nh*(1.-a);
  float gv=sqrt(1.+a*(1./(nv*nv)-1.));
  float gl=sqrt(1.+a*(1./(nl*nl)-1.));
  pdf=a/(2.*pi*q*q*nv*(1.+gv));
  return (f0+(1.-f0)*pow(clamp(1.-dot(V,H),0.,1.),5.))*(1.+gv)/(gv+gl);
}

// Balance heuristic. Express the fraction for the coat sample here.
// For the light sample the BRDF times cosine includes that same coat
// density, so both estimators use the ratio below with coatResponse.
float coatShare(float coatPDF,float lightPDF){
  return coatPDF/max(1.e-8,coatPDF+lightPDF);
}
float stripDensity(float axial,vec3 radiance){
  return axial*(radiance.r/stripColour().r)/stripArea;
}
vec3 reflectedStrip(vec3 d,float pdf){
  vec3 light=strip(d);
  float axial=max(0.,dot(d,normalize(vec3(keySide,-.89,.93))));
  return light*coatShare(pdf,stripDensity(axial,light));
}
