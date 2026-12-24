#version 300 es
precision highp float;
precision highp int;
uniform vec4 radiance[16];
uniform vec4 stops[16];
uniform vec2 pens[16];
uniform float night;
uniform vec2 extent;
// CHART_INK
uniform sampler2D separation;
uniform vec2 pixels;
out vec4 color;

// The press records the numeral and the string in the same separation.
// Take the glyph coverage out of the emitting area before diffusion.
void main(){
  vec2 uv=gl_FragCoord.xy/pixels;
  vec4 ink=texture(separation,vec2(uv.x,1.-uv.y));
  ink.a*=1.-ink.g;
  int lane=clamp(int(round(ink.b*255./16.)),0,15);
  // Alpha carries the transmission of the daylight screen. Sideways
  // light enters the stock before it reaches this absorbing layer.
  if(ink.a==0.||radiance[lane].a==0.){color=vec4(0.);return;}
  vec4 stop=stops[lane];
  vec3 dye=chartSource((uv*extent-stop.xy)/max(1.,stop.z),stop.w,
                       radiance[lane].rgb,pens[lane].x,pens[lane].y,night);
  // The concentrated return through the wet edge is directional.
  // Only the diffuse portion travels sideways through the paper.
  float gain=max(dye.r,max(dye.g,dye.b));
  vec3 base=radiance[lane].rgb;
  float exitance=max(base.r,max(base.g,base.b));
  float transmission=max(1.,gain/max(.001,exitance*1.25));
  color=vec4(ink.a*dye/transmission,radiance[lane].a*transmission);
}
