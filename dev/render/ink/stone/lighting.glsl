// Polished version of Afterlight. Same optical geometry, sources, path
// lengths and exposure. Homogeneous pigments, including the entire shoulder.
// For black keep the original material under the window.
vec3 firedClay(float kind,float lip,float travel){
  if(family==1)return vec3(.0044,.0035,.0032)*(1.-.41*lip);
  if(family>=2){
    vec3 body=family==3?vec3(.53):mix(vec3(.664,.637,.584),vec3(.079,.093,.104),night);
    return body*(1.-.36*lip);
  }
  vec3 clay=kind==2.?vec3(.015,.107,.034):clayPigment(kind,palette,vec3(1.));
  if(kind!=1.)clay*=vec3(.80,.77,.73);
  return clay*exp(-extinction(kind)*travel*.75)*(1.-.41*lip);
}
