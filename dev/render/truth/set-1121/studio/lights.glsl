// Studio coordinates are in board units with +y down. A rectangular
// diffuser, parallel to the page, seen by both shadows and specular rays.
const float pi=3.14159265;
uniform float keySide;
vec2 halfSize(){return mix(vec2(.418,.279),vec2(.315,.192),night);}
float height(){return max(245.,3.1*max(lightFrame.z,lightFrame.w));}
vec3 windowCentre(){
  float h=height();
  vec2 origin=.5*lightFrame.zw-lightFrame.xy;
  return vec3(origin+h*vec2(keySide*.565,-.673),h);
}
vec3 windowRadiance(vec2 uv){
  float edge=max(abs(uv.x),abs(uv.y));
  float silk=1.-smoothstep(.84,1.,edge);
  float seam=smoothstep(.035,.081,abs(uv.x+.42))*smoothstep(.035,.118,abs(uv.y-.32));
  float mask=silk*mix(.12,1.,seam)*(.80-.28*uv.y+1.04*exp(-dot(uv,uv)*3.2));
  return mix(vec3(18.9,18.58,18.0),vec3(22.0,17.1,11.9),night)*mask;
}
vec3 roomLight(vec3 p,vec3 d){
  if(d.z<.001)return vec3(0.);
  vec3 c=windowCentre();
  vec2 uv=(p.xy+d.xy*((c.z-p.z)/d.z)-c.xy)/(c.z*halfSize());
  return windowRadiance(uv);
}
// Isotropic visible GGX normal in the stretched view frame.
// The weight after reflection is Fresnel times G2/G1.
vec3 microReflection(vec3 V,vec3 N,float alpha,vec2 u,float f0,out float weight){
  vec3 T=normalize(cross(abs(N.z)<.96?vec3(0,0,1):vec3(0,1,0),N));
  mat3 frame=mat3(T,cross(N,T),N);
  vec3 v=transpose(frame)*V;
  vec3 w=normalize(vec3(alpha*v.xy,max(.001,v.z)));
  vec3 a=w.z<.99999?normalize(vec3(-w.y,w.x,0.)):vec3(1,0,0);
  vec3 b=cross(w,a);
  float az=2.*pi*u.x;
  vec2 disk=sqrt(u.y)*vec2(cos(az),sin(az));
  disk.y=mix(sqrt(max(0.,1.-disk.x*disk.x)),disk.y,.5+.5*w.z);
  vec3 m=a*disk.x+b*disk.y+w*sqrt(max(0.,1.-dot(disk,disk)));
  vec3 H=frame*normalize(vec3(alpha*m.xy,max(.00001,m.z)));
  vec3 L=reflect(-V,H);
  float nv=max(.0001,v.z),nl=max(.0001,dot(N,L));
  float gv=sqrt(1.+alpha*alpha*(1./(nv*nv)-1.));
  float gl=sqrt(1.+alpha*alpha*(1./(nl*nl)-1.));
  weight=(f0+(1.-f0)*pow(clamp(1.-dot(V,H),0.,1.),5.))*(1.+gv)/(gv+gl);
  if(dot(N,L)<=0.||v.z<=0.)weight=0.;
  return L;
}
// Exact projected solid angle / pi of a disk parallel to a flat receiver.
// A stochastic visibility ray accounts for other pieces. The underside
// lives just below the moving foot, so it cannot light a resting piece.
vec3 castFrom(int j,int id,vec3 ro,vec3 n,vec3 albedo,float ink,vec2 u){
  int index=emitters[j];
  if(index==id)return vec3(0.);
  vec4 piece=pieces[index];
  vec2 motion=state[index].xy;
  float a=piece.z*(piece.w==1.?.79:piece.w==2.?.715:.76);
  float z=motion.x-.035;
  vec3 v=vec3(piece.xy,z)-ro;
  if(v.z<=.001||dot(v.xy,v.xy)>piece.z*piece.z*100.)return vec3(0.);
  float phi=2.*pi*u.x;
  vec3 toLight=v+vec3(a*sqrt(u.y)*vec2(cos(phi),sin(phi)),0.);
  float r=length(toLight);
  vec3 d=toLight/r;
  float limit=r-.018;
  if(intersect(ro,d,limit,true)!=-2)return vec3(0.);
  float g;
  if(id<0){
    float b=dot(v,v)-a*a;
    float h2=v.z*v.z;
    float inv=inversesqrt(b*b+4.*a*a*h2);
    float uniformDisk=.5*(1.-b*inv);
    // A shallow baffle attenuates oblique light. For radiance varying
    // as cos^2(theta), the irradiance is Q/2 - h/4 dQ/dh where Q
    // is the uniform disk integral. No outline-based falloff.
    g=max(0.,.5*(uniformDisk+a*a*h2*(2.*h2-b)*inv*inv*inv));
    // First-order relief of the paper. Use the centre for the slope.
    g*=clamp(dot(n,v)/v.z,.37,1.63);
  }else{
    g=a*a*max(0.,dot(n,d))*d.z*d.z*d.z/(r*r);
  }
  vec3 color=spectra[j];
  float watts=noteGain(motion.y,noteStops)*mix(2.65,21.,night)*exp(-.40*(density-1.));
  // Printed pigment absorbs much of the underlight. Keep reflective
  // coverage continuous at the antialiased boundary of the stroke.
  vec3 stockResponse=albedo+night*.012;
  if(id<0)stockResponse=mix(stockResponse,min(stockResponse,vec3(mix(.11,.043,night))),ink);
  return color*watts*stockResponse*g;
}
