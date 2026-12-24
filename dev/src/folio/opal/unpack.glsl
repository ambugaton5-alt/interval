#version 300 es
precision highp float;
precision highp int;
uniform highp sampler2D tile;
uniform ivec2 tileOrigin;
layout(location=0) out vec4 outColor;
layout(location=1) out vec4 outShare;

void main(){
  vec4 sampleValue=texelFetch(tile,ivec2(gl_FragCoord.xy)-tileOrigin,0);
  // Outside every active radius the resting history stays in place.
  if(sampleValue.a<0.)discard;
  uvec3 code=floatBitsToUint(sampleValue.rgb);
  uvec3 light=(code>>10u)&65535u;
  outColor=vec4(unpackHalf2x16(light.r).x,unpackHalf2x16(light.g).x,
                unpackHalf2x16(light.b).x,sampleValue.a);
  outShare=vec4(vec3(code&1023u)/1023.,1.);
}
