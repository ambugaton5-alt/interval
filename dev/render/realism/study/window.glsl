// Same daylight slopes as the live shader, opposite Y convention. Trace
// actual intersections on the luminous plane, with one opaque mullion.
// Distances in radius / 13 units. A finite reading lamp faces the board.
const float dp = 13./15.;
vec3 windowCentre(){
  if(night>.5)return vec3(extent*vec2(.5+.26*keySide,.16),150.*dp);
  return vec3(extent*.5,0.)+vec3(.69225*keySide,-.85486,1.)*(1e5*dp);
}
mat3 basis(){
  vec3 axis=windowCentre()-vec3(extent*.5,0.);
  vec3 normal=normalize(axis);
  vec3 right=normalize(cross(vec3(0.,1.,0.),normal));
  return mat3(right,cross(normal,right),normal);
}
vec2 lampSize(){
  if(night>.5)return vec2(70.*dp);
  return vec2(.287,.178)*length(windowCentre()-vec3(extent*.5,0.));
}
vec3 windowRadiance(vec2 uv){
  if(night>.5)return length(uv)<=1.?32.*vec3(1.,.794,.547):vec3(0.);
  float slope=uv.x*.287;
  if(max(abs(uv.x),abs(uv.y))>1.||(slope>-.091&&slope<-.044))return vec3(0.);
  return 20.*vec3(.94,.966,1.);
}
vec3 roomLight(vec3 p,vec3 d){
  mat3 axes=basis();
  float toward=dot(d,axes[2]);
  if(toward<.00001)return vec3(0.);
  vec3 fromCentre=p-windowCentre();
  float t=-dot(fromCentre,axes[2])/toward;
  if(t<=0.)return vec3(0.);
  return windowRadiance((transpose(axes)*(fromCentre+t*d)).xy/lampSize());
}
