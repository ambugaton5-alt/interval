#version 300 es
precision highp float;
uniform highp sampler2D frame, printInk, paperShare, tooth;
uniform vec2 screen,extent;
uniform float night;
out vec4 color;
// INSERT_STOCK
// WET_INK
vec3 paperAt(ivec2 p,ivec2 size){
  p=clamp(p,ivec2(0),size-1);
  return texelFetch(frame,p,0).rgb*texelFetch(paperShare,p,0).rgb;
}
vec3 paperLight(vec2 uv,vec3 total){
  ivec2 size=textureSize(frame,0);
  if(all(equal(size,ivec2(screen))))
    return total*texelFetch(paperShare,ivec2(gl_FragCoord.xy),0).rgb;
  // Above the trace pixel ceiling, filter the premultiplied paper
  // contributions separately. Interpolating the fractions loses light.
  vec2 xy=uv*vec2(size)-.5,f=fract(xy);
  ivec2 p=ivec2(floor(xy));
  vec3 a=mix(paperAt(p,size),paperAt(p+ivec2(1,0),size),f.x);
  vec3 b=mix(paperAt(p+ivec2(0,1),size),paperAt(p+ivec2(1),size),f.x);
  return min(total,mix(a,b,f.y));
}
void main(){
  vec2 uv=gl_FragCoord.xy/screen;
  vec4 traced=textureLod(frame,uv,0.);
  vec2 plate=vec2(uv.x,1.-uv.y),p=plate*extent;
  vec4 ink=textureLod(printInk,plate,0.);
  vec3 light=traced.rgb;
  // Bare paper only needs a material lookup near an active ink mark.
  bool wet=false;
  for(int i=0;i<8;i++){
    if(i>=wetCount)break;
    vec2 d=abs(p-wetStop[i].xy);
    if(max(d.x,d.y)<=2.2*abs(wetStop[i].z)){wet=true;break;}
  }
  if(ink.a>.0001 || wet){
    float relief=texelFetch(tooth,ivec2(gl_FragCoord.xy),0).r;
    vec3 dye=ink.a>.0001?printResponse(ink,relief):vec3(1.);
    vec3 sheet=paperLight(uv,light);
    light=(light-sheet)+sheet*dye;
    if(wet){
      vec3 visible=sheet/max(traced.rgb,vec3(.00001));
      light+=visible*wetPaper(p,ink.a,traced.rgb*dye,night,relief,1.65*night,printInk,plate,1./extent);
    }
  }
  color=vec4(light,1.);
}
