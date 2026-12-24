#version 300 es
precision highp float;
uniform highp sampler2D negative;
uniform vec2 extent;
out vec4 color;

// Each lobe integrates a rotated footprint on the linear image pyramid.
// Work in physical sheet units so turning the neck or changing the number
// of frets does not change the spread relative to the engraving.
vec3 spread(vec2 uv,vec2 pixel,float lod,vec2 axis){
  lod=max(0.,lod);
  vec2 d=exp2(lod)*pixel;
  vec2 x=d*axis,y=d*vec2(-axis.y,axis.x);
  return .25*(textureLod(negative,uv+x,lod).rgb+textureLod(negative,uv-x,lod).rgb+
              textureLod(negative,uv+y,lod).rgb+textureLod(negative,uv-y,lod).rgb);
}
vec3 throughLens(vec2 uv,vec2 pixel){
  float stop=log2(max(1.,13./(pixel.x*extent.x)));
  vec3 ray=textureLod(negative,uv,0.).rgb;
  vec3 fine=spread(uv,pixel,stop-3.65,vec2(.41,.17));
  vec3 close=spread(uv,pixel,stop-2.18,vec2(.17,.41));
  vec3 wide=spread(uv,pixel,stop-.61,vec2(.41,-.17));
  // Keep within the prepared pass's two-texel border at stop + 1.45.
  vec3 veil=spread(uv,pixel,stop+.95,vec2(.17,-.41));
  // Every ray, including the print, contributes to small-angle flare.
  // Reallocate a share from the direct image, preserving a flat field.
  vec3 lens=ray+.012*(fine-ray)+.007*(close-ray)+.007*(wide-ray)+.005*(veil-ray);
  // A weak return through the base exposes the red layer over a longer
  // path. Most of the blue is absorbed close to the original ray.
  vec3 back=mix(fine,close,vec3(.78,.54,.30));
  back=mix(back,wide,vec3(.32,.16,.06));
  return mix(lens,back,vec3(.008,.0029,.0011));
}
vec3 printDensity(vec3 exposure){
  // Couple the layers before compression. A hot white inlay can lose
  // chroma gradually while a thin saturated reflection retains its hue.
  vec3 h=max(vec3(0.),exposure);
  float Y=dot(h,vec3(.2126,.7152,.0722));
  h=mix(h,vec3(Y),.16*Y*Y/(3.40+Y*Y));
  // Leave the first few steps above black open. Give the transition
  // from contact shadow to textured stock a little more separation.
  // One density for all layers keeps a coloured glint in the shadow.
  float peak=max(h.r,max(h.g,h.b));
  float toe=smoothstep(.001,.008,peak)*(1.-smoothstep(.008,.036,peak));
  h*=1.-.19*toe;
  // A gentle toe, steeper midtones and a shoulder with no hard white
  // clip. Preserve black exactly.
  vec3 slope=4.5*h;
  return h*(slope+.16)/(h*(slope+1.06)+.416);
}
void main(){
  vec2 pixel=1./vec2(textureSize(negative,0)),uv=gl_FragCoord.xy*pixel;
  vec2 q=uv-.5;
  float falloff=1./(1.+.118*dot(q,q));
  vec3 linear=printDensity(throughLens(uv,pixel)*(.765*falloff*falloff));
  vec3 display=mix(12.92*linear,1.055*pow(linear,vec3(1./2.4))-.055,step(vec3(.0031308),linear));
#ifdef CHART
  color=vec4(display,texelFetch(negative,ivec2(gl_FragCoord.xy),0).a);
#else
  color=vec4(display,1.);
#endif
}
