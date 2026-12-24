#version 300 es
precision highp float;
precision highp int;
uniform vec4 radiance[16];
uniform sampler2D separation;
uniform vec2 pixels;
out vec4 color;

// The press has already separated the luminous pigments by string
// and removed the numerals. Each unit of ink emits the same radiance,
// including thin strokes and the centre of a broad impression.
void main(){
  vec2 uv=gl_FragCoord.xy/pixels;
  vec4 ink=texture(separation,vec2(uv.x,1.-uv.y));
  int lane=clamp(int(round(ink.b*255./16.)),0,15);
  // Alpha carries the transmission of the daylight screen. Sideways
  // light enters the stock before it reaches this absorbing layer.
  color=vec4(ink.a*radiance[lane].rgb,radiance[lane].a);
}
