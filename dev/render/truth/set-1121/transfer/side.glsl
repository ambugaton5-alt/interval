// Approximate the projected emitting side of a raised porcelain piece.
// The desk and downward disk are still handled by Studio. Sample a chord
// across the edge, marching the same geometry as the reflection path.
vec3 sideCast(int j,int id,vec3 origin,vec3 n,vec3 clay,float exposed,vec2 u){
  int source=emitters[j];
  if(source==id||exposed<=0.)return vec3(0.);
  vec4 k=pieces[source],st=state[source];
  vec2 delta=k.xy-origin.xy;
  float dist=length(delta);
  if(dist>4.8*k.z||dist<.001||st.y<=0.)return vec3(0.);
  vec2 toSource=delta/dist;
  if(dot(n.xy,toSource)<.015)return vec3(0.);
  vec2 tangent=vec2(-toSource.y,toSource.x);
  vec3 target=vec3(k.xy+k.z*tangent*(u.x-.5)*1.28,st.x+(.108+.095*u.y)*k.z);
  vec3 ray=target-origin;
  float travel=length(ray);
  ray/=travel;
  float facing=max(0.,dot(n,ray));
  if(facing<=0.||intersect(origin,ray,travel,false)!=source)return vec3(0.);
  float gap=travel/k.z;
  // A narrow vertical emitter subtends less solid angle at greater gaps.
  float projection=.145*inversesqrt((gap*gap+.19)*(gap*gap+1.));
  projection*=1.-smoothstep(3.4,4.8,dist/k.z);
  float strength=noteGain(st.y,noteStops+.32*night);
  vec3 response=.68*clay+vec3(.11+.19*facing*facing);
  return spectra[j]*strength*projection*facing*exposed*response;
}
