// The diffuser exits through a narrow ground band above the foot. Sample
// azimuth at the receiver and height on this actual contour. Projected
// solid angle is cos(elevation) d(elevation) d(azimuth), so no inverse
// square approximation or centre-to-centre visibility test is needed.
const float guideBottom=.086, guideHeight=.153;
// The lens atlas integrates wavelength-dependent Snell refraction and
// Fresnel losses at the turned foot. Its twelve planes are linear in lift.
uniform sampler2D foot;
vec3 transmittedFoot(vec4 k,vec2 offset,float lift){
  vec2 uv=.5-offset/5.2;
  if(any(greaterThan(abs(uv-.5),vec2(.49))))return vec3(0.);
  float row=clamp(lift/.195,0.,1.)*11.;
  float col=k.w==1.?0.:k.w==0.?1.:k.w==2.?2.:3.;
  vec2 x=(uv+vec2(col,floor(row)))/vec2(4.,12.);
  vec3 a=textureLod(foot,x,0.).rgb;
  vec3 b=textureLod(foot,x+vec2(0.,1./12.),0.).rgb;
  return mix(a*a,b*b,fract(row));
}
vec3 guideLight(int j,float cosineZ,vec2 exitPoint){
  // The recessed opening has a lip. It passes light towards neighbouring
  // glaze and the page, but screens the filament from a near-normal eye.
  float aperture=(1.-smoothstep(.55,.93,abs(cosineZ)))*wallTransmission(exitPoint);
  vec3 dye=exitDye(spectra[j],secondLamps[j],exitPoint,.17);
  return dye*noteGain(bulb[j],noteStops)*mix(2.7,6.25,night)*aperture;
}
// Both the projector and neighbouring markers illuminate the same finish.
// The caller supplies the source's angular sampling width in radians.
vec3 surfaceBRDF(vec3 n,vec3 V,vec3 L,vec3 clay,float rough,float coat,float arc){
  float nl=dot(n,L);
  if(nl<=0.)return vec3(0.);
  vec3 brdf=clay/pi;
  if(coat>0.){
    // GGX with Smith masking. The view ray can be either the camera
    // or a ray that has already reflected from a different piece.
    vec3 H=normalize(V+L);
    float nv=max(.0001,dot(n,V)),nh=max(0.,dot(n,H));
    // Convolve the microfacet lobe with the angular footprint subtended
    // by a sampling interval. Keep it normalised on very glossy edges.
    float a2=rough*rough+.009*arc*arc;
    float f=1.+nh*nh*(a2-1.);
    float distribution=a2/(pi*f*f);
    float smith=.5/(nl*sqrt(a2+(1.-a2)*nv*nv)+nv*sqrt(a2+(1.-a2)*nl*nl));
    float fresnel=coat+(1.-coat)*pow(clamp(1.-dot(V,H),0.,1.),5.);
    brdf+=vec3(distribution*smith*fresnel);
  }
  return brdf;
}
vec3 sideCast(int j,int id,vec3 p,vec3 n,vec3 V,vec3 clay,float rough,float coat,vec2 u,out vec4 shadow){
  shadow=vec4(0.);
  int index=emitters[j];
  if(index==id)return vec3(0.);
  vec4 k=pieces[index];
  vec2 offset=(k.xy-p.xy)/k.z;
  float distanceXY=length(offset);
  if(distanceXY<.01||distanceXY>=6.)return vec3(0.);
  // The cone bounds the whole rounded silhouette, including a diamond
  // tip. March its cross-section to get the actual projected chord.
  float arc=asin(min(1.,(k.w==1.?1.:1.16)/distanceXY));
  float angle=(2.*u.x-1.)*arc;
  vec2 axis=offset/distanceXY;
  vec2 ray=axis*cos(angle)+vec2(-axis.y,axis.x)*sin(angle);
  float t=max(0.,distanceXY-1.17);
  for(int i=0;i<10;i++){
    float edge=outline(ray*t-offset,k.w);
    if(edge<.0004)break;
    t+=edge*.97;
    if(t>distanceXY)return vec3(0.);
  }
  if(t<.001||outline(ray*t-offset,k.w)>.007)return vec3(0.);
  // Thin printed chips have a .096-high wall. Aim below their top,
  // otherwise every sample of their light misses the emitter itself.
  bool chip=!gripChart&&k.z<10.&&paint[index].w!=0.&&paint[index].w!=3.;
  float band=chip?.058:guideHeight*apertureScale(state[index].x);
  float z=(state[index].x-p.z)/k.z+(chip?.019:guideBottom)+band*u.y;
  vec3 toward=vec3(ray*t,z);
  float d=length(toward);
  vec3 L=toward/d;
  float nl=dot(n,L);
  if(nl<=0.)return vec3(0.);
  // The direct lighting loop tests the nearest surface along this path.
  shadow=vec4(L,(d+.022)*k.z);
  float omega=2.*arc*band*t*t/(d*d*d);
  // The finite aperture also has vertical extent. Convolve the polished
  // return over that angle to avoid isolated mirror hits in a short pass.
  float spread=band*t/(d*d);
  // Integrate the reflected strip over its projected width. A glossy
  // shoulder resolves a short coloured arc even at eight camera rays.
  float width=sqrt(rough*rough+.032*spread*spread+.013*arc*arc);
  vec3 brdf=surfaceBRDF(n,V,L,clay,width,coat,arc);
  // Each visible strip sample sees one point on the moving emitter.
  // A reflection can span the seam or lose just one half to a blocker.
  vec2 exitPoint=ray*t-offset;
  vec3 incident=guideLight(j,L.z,exitPoint)*(omega*nl);
  if(id<0){
    float lift=state[index].x/k.z;
    // Weight the baked irradiance by the visible fraction of the foot.
    // The near exit dominates the focused return. The angular weight
    // integrates to one over the sampled arc. Keep a small diffuse tail
    // when a blocker hides the nearest point of a split foot.
    float az=2.*u.x-1.;
    float focusWeight=1.34-1.02*az*az;
    vec2 local=mix(-offset/distanceXY,exitPoint,.36);
    vec3 tint=footDye(spectra[j],secondLamps[j],local,lift);
    float gap=max(0.,outline(-offset,k.w));
    float seat=seated(state[index].x);
    float clearance=smoothstep(.028,.184+.024*seat,gap+.57*lift);
    vec3 focus=chip?vec3(0.):transmittedFoot(k,focusedPoint(offset,gap,seat),lift)*(1.+.22*seat);
    // Retain the actual refracted RGB footprint, including the separate
    // square corners and the shift in focus as the foot lifts. The guide
    // stays broad while the clearer foot preferentially transmits dye.
    vec3 glass=mix(tint,tint*tint,.36);
    vec3 beam=focusWeight*noteGain(bulb[j],noteStops)*mix(8.4,22.,night);
    // Light from the ground side wall peaks near grazing incidence.
    // Its finite solid angle and the paper cosine still limit the tail.
    float grazing=1.-smoothstep(.08,.34,abs(L.z));
    // A ground shoulder scatters strongest around the seat. Keep the
    // outer pool softer without narrowing the rays that reach other clay.
    float side=mix(1.12+.25*grazing,2.46+1.57*grazing,night)
              *mix(1.08,.78,smoothstep(.20,1.30,gap));
    incident=clearance*(incident*side+focus*glass*beam);
  }else if(coat>0.){
    // A short diffuse return beneath the glaze. Restrict it to the
    // illuminated shoulder using the normal and thickness of this hit.
    vec4 receiver=pieces[id];
    float inset=-outline((p.xy-receiver.xy)/receiver.z,receiver.w);
    // The colour seen through the receiving rim follows its thickness.
    // Keep the return directional and decay it before the engraved bed.
    float inlet=smoothstep(.0,.38,nl)*(1.-smoothstep(.18,.38,inset));
    float skin=exp(-3.9*max(0.,inset))*inlet;
    // The second bounce is filtered by the receiving enamel. Use the
    // same visible path as the glint, never the luminous inlay or label.
    float facingSeat=seated(state[id].x);
    vec3 returnDye=mix(vec3(.12)+.41*sqrt(clay),.075+1.02*sqrt(clay),facingSeat);
    brdf+=returnDye*skin/pi;
    incident*=1.+inlet*mix(.48,1.65,night);
  }
  return incident*brdf;
}
