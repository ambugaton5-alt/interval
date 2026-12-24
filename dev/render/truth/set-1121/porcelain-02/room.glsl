// A large finite window and a small shaded lamp share the studio probe.
// The tilt of the page and the position of the light have separate controls.
vec2 halfSize(){return mix(vec2(.46,.32),vec2(.31,.263),night);}
vec3 windowCentre(){
  float h=mix(203.,121.,night);
  return vec3(extent*.5+h*vec2(keySide*mix(.74,.95,night),mix(-.83,-.71,night)),h);
}
vec3 windowRadiance(vec2 uv){
  if(night>.5){
    float t=length(uv);
    return vec3(48.,32.,17.)*(1.-smoothstep(.75,1.,t))*(.34+.96*exp(-2.7*t*t));
  }
  float soft=1.-smoothstep(.94,1.,max(abs(uv.x),abs(uv.y)));
  vec2 grid=abs(fract((uv+1.)*vec2(1.5,1.))-.5);
  float muntin=1.-.987*smoothstep(.403,.437,max(grid.x,grid.y));
  float shade=.85-.31*uv.y+.165*valueNoise(uv*6.)+.055*valueNoise(uv*15.);
  return vec3(24.,24.,26.5)*shade*muntin*soft;
}
vec3 roomLight(vec3 p,vec3 d){
  if(d.z<.001)return vec3(0.);
  vec3 c=windowCentre();
  vec2 uv=(p.xy+d.xy*((c.z-p.z)/d.z)-c.xy)/(c.z*halfSize());
  return windowRadiance(uv);
}
vec3 studio(vec3 dir){
  vec2 uv=vec2(atan(dir.y,-keySide*dir.x)/(2.*pi)+.48,acos(clamp(dir.z,-1.,1.))/pi);
  vec4 rgbe=textureLod(probe,uv,0.)*255.;
  vec3 hdr=rgbe.rgb*exp2(round(rgbe.a)-136.);
  // Flag the brightest downlights. The main source is sampled explicitly.
  vec3 light=min(hdr,vec3(3.5))*vec3(.65,.67,.72)+vec3(.035,.04,.048);
  // Cool light from the open side of the room, visible to bounced rays too.
  float flag=(1.-smoothstep(.018,.044,abs(dir.z-.219)))*
             (1.-smoothstep(.30,.46,abs(dir.y+.22)))*step(.1,-keySide*dir.x);
  return light*mix(vec3(1.),vec3(.31,.42,.62),night)+vec3(1.2,1.47,1.85)*flag;
}
