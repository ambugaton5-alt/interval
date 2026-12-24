#version 300 es
precision highp float;
uniform vec2 screen,extent;
uniform float tiltY;
out float height;
// INSERT_FIBRE
void main(){
  // Map the display pixel to the same fixed point on the inclined sheet
  // used by paper hits in the path tracer. Plate coordinates run down.
  vec2 uv=gl_FragCoord.xy/screen;
  vec2 xy=vec2(uv.x,.5+(.5-uv.y)*length(vec2(1.,tiltY)))*extent;
  height=paperHeight(.58*xy);
}
