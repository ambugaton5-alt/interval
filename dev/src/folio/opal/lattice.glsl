// Preserve the cubic interpolation. Sampling between texel centres
// lets the hardware do the four-corner lookup in one operation.
uniform highp sampler2D lattice;
float valueNoise(vec2 p){
  vec2 f=fract(p);
  vec2 uv=(floor(p)+f*f*(3.-2.*f)+.5)/1024.;
  return textureLod(lattice,uv,0.).r-.5;
}
