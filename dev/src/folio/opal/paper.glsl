// Uncoated stock, in sheet coordinates. The coarse variation is the
// clumping of the pulp. Two finer, differently oriented fibre families
// interrupt it. The same relief drives the normal and the ink transfer.
float paperHeight(vec2 uv){
  vec2 p=mat2(.811,.585,-.585,.811)*uv;
  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;
  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));
  return .31*valueNoise(p*.62)+.37*valueNoise(v*2.85)+.40*lay+
         .26*valueNoise(p*8.4)+.14*valueNoise(uv*17.);
}
vec3 stockColour(){
  return mix(vec3(.80,.735,.643),vec3(.0145,.0140,.0132),night);
}
vec3 printResponse(vec4 mark,float relief){
  // Ink bridges the low points imperfectly. Keep dry gaps modest even
  // for fine fret numbers. The rest of the tooth enters optical dot gain.
  float dry=smoothstep(.09,.49,-relief);
  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a)*smoothstep(.02,.32,mark.a)*.24;
  mark.a=max(0.,mark.a*(1.-.063*dry)-lift);
  return absorption(mark,.94+.26*relief,mix(vec3(.80,.735,.643),vec3(.021,.020,.019),night));
}
