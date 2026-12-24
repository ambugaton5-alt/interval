// Linear RGB. Lengths are measured in token radii. Effective extinction
// includes loss into paths that scatter away from the eye.
vec3 extinction(float kind){
  if(kind==1.)return vec3(.76,2.24,5.26);
  if(kind==0.)return vec3(2.13,6.75,9.21);
  if(kind==2.)return vec3(8.85,3.63,5.03);
  return vec3(9.37,6.02,2.89);
}
vec3 transmitted(float kind,vec2 local,vec3 ray,float depth,float density,float facing){
  // Integrate a broad source at the back face and a short diffuse path.
  // The position below the glaze changes with both slope and optical depth.
  float pathLength=depth/max(.24,-ray.z);
  vec2 exitPoint=local+ray.xy*pathLength;
  vec2 centre=exitPoint-vec2(-.045,.104);
  float radial=dot(centre,centre);
  vec3 tau=extinction(kind)*density;
  vec3 axial=exp(-tau*pathLength);
  vec3 scatter=exp(-tau*(.255+.32*pathLength));
  float disk=exp(-3.71*radial)*(1.-smoothstep(.52,1.1,radial));
  float diffuse=exp(-1.58*dot(local,local));
  float coupling=smoothstep(.01,.69,facing);
  vec3 radiance=axial*disk*(.25+.75*coupling)+scatter*diffuse*.46;
  vec3 lamp=kind==1.?vec3(3.18,2.26,1.28):vec3(1.51,1.66,1.52);
  return lamp*radiance*(.36+.64*facing);
}
