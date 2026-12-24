#version 300 es
precision highp float;
uniform highp sampler2D frame, printInk, paperShare;
uniform vec2 screen,extent;
uniform float night,tiltY;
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
  vec4 ink=textureLod(printInk,vec2(uv.x,1.-uv.y),0.);
  vec3 light=traced.rgb;
  vec3 paper=traced.rgb;
  if(ink.a>.0001){
    vec2 xy=vec2(uv.x,.5+(.5-uv.y)*length(vec2(1.,tiltY)))*extent;
    vec3 dye=printResponse(ink,paperHeight(.58*xy));
    vec3 sheet=paperLight(uv,light);
    light=(light-sheet)+sheet*dye;
    paper*=dye;
  }
  if(wetCount>0){
    vec2 p=vec2(uv.x,1.-uv.y)*extent;
    vec3 visible=paperLight(uv,traced.rgb)/max(traced.rgb,vec3(.00001));
    light+=visible*wetPaper(p,ink.a,paper,night,paperHeight(.58*p),printInk,p/extent,1./extent);
  }
  color=vec4(light,1.);
}
