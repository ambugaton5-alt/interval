// Map to the original face at the top of the incision. The recess
// is physical, so the floor moves relative to its mouth under a tilted ray.
float cutAt(vec3 p,vec4 k,vec4 st,float cap){
  vec2 uv=st.zw+p.xy*k.z-vec2(.057,.153)*(st.x+cap*k.z-3.);
  float px=k.z*resolution.x/extent.x;
  return (textureLod(glyphs,uv/extent,0.).g-.5)*20./px;
}
float incise(vec3 p,vec4 k,vec4 st,float top){
  if(k.w>2.5||p.z<.18)return 0.;
  if(k.z*resolution.x/extent.x<=30.){
    // At board size integrate the glyph coverage into the cut itself.
    vec2 uv=st.zw+p.xy*k.z-vec2(.057,.153)*(st.x+top*k.z-3.);
    return .021*textureLod(glyphs,uv/extent,0.).b;
  }
  float d=cutAt(p,k,st,top);
  return .030*smoothstep(-.014,.021,d);
}
