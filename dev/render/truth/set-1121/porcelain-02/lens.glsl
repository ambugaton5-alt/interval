// A lens point-spread function on scene-linear light. The inlay and
// reflected window follow the same curve. No per-object or auto exposure.
vec2 pixel=1./vec2(textureSize(frame,0));
vec2 uv=gl_FragCoord.xy*pixel;
vec3 v=.951*rgb;
for(int i=1;i<6;i++){
  float level=float(i)+log2(1./(pixel.x*950.));
  vec2 offset=exp2(level)*pixel*.4;
  vec3 s=vec3(0.);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)
    s+=textureLod(frame,uv+vec2(float(x),float(y))*offset,level).rgb;
  v+=.0098*s/9.;
}
color=vec4(develop(v,exposure),1.);
