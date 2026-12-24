uniform float black[100], tiltY, stockDepth, diffuser;
uniform sampler2D probe;
float signedCut(vec2 p,vec4 k,vec4 st){
  vec2 uv=(st.zw+p*k.z)/extent;
  float px=k.z*resolution.x/extent.x;
  return (textureLod(glyphs,uv,0.).g-.5)*20./px;
}
float object(vec3 xyz,vec4 k,vec4 st){
  vec3 p=vec3(xyz.xy-k.xy,xyz.z-st.x)/k.z;
  float edge=outline(p.xy,k.w);
  if(k.z<10.){
    vec2 chip=vec2(edge,abs(p.z-.048)-.048)+.014;
    return k.z*(length(max(chip,0.))+min(max(chip.x,chip.y),0.)-.014);
  }
  float roll=smoothstep(-.59,.0,edge);
  float toe=1.-smoothstep(.015,.092,p.z);
  // Gentle convex crown, rounded sides and a short refractory foot.
  float crown=.365+.094*(1.-dot(p.xy,p.xy))-.052*roll*roll;
  float r=mix(.069,.137,smoothstep(.08,.21,p.z));
  if(edge<-.12&&p.z>.25){
    float cut=signedCut(p.xy,k,st);
    crown-=.010*smoothstep(-.013,.014,cut);
  }
  vec2 d=vec2(edge+.024*toe,max(p.z-crown,-p.z))+r;
  return k.z*(length(max(d,0.))+min(max(d.x,d.y),0.)-r);
}
