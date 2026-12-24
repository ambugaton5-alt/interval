vec3 stockColour(){
  return mix(vec3(.80,.735,.643),vec3(.0145,.0140,.0132),night);
}
vec3 printResponse(vec4 mark,float relief){
  // Ink bridges the low points imperfectly. Keep dry gaps modest even
  // for fine fret numbers. The rest of the tooth enters optical dot gain.
  float dry=smoothstep(.09,.49,-relief);
  // A fibre can lift only a fraction of the ink at its own location.
  // Subtracting a fixed amount punched holes in thin rules and serifs.
  float lift=smoothstep(-.28,.44,relief)*(1.-mark.a);
  mark.a*=1.-.055*dry-.21*lift;
  return absorption(mark,.94+.26*relief,mix(vec3(.80,.735,.643),vec3(.021,.020,.019),night));
}
