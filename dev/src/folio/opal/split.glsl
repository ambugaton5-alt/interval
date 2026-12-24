// A second filter on the same source. w is the layout's signed axis,
// independent of the eye, key light and order in which voices started.
uniform vec4 secondLamps[6];
float acrossSplit(vec2 localPoint,float orientation){
  return orientation==2.?localPoint.y:orientation*localPoint.x;
}
vec3 exitDye(vec3 first,vec4 second,vec2 point,float blur){
  if(second.w==0.)return first;
  float fraction=smoothstep(-blur,blur,acrossSplit(point,second.w));
  return mix(first,second.rgb,fraction);
}
// Project the receiving point back onto the turned foot. The narrow
// refracted field retains a little more detail than the opal side wall.
vec3 footDye(vec3 first,vec4 second,vec2 receiver,float lift){
  return exitDye(first,second,normalize(receiver),.13+.38*lift);
}

// The same offset and .455-radius core used by the foot integration.
// An exit through a thin wall sees a larger solid angle of the core and
// a shorter path in the clay. Integrate the finite height into the width
// of the lobe. Keep the pattern in die coordinates as the eye moves.
float wallTransmission(vec2 at){
  float path=max(.18,length(at-vec2(.063,.072))-.455);
  return clamp(.349/(.088+path*path)*exp(3.38*(.55-path)),.30,1.85);
}

// A die travels .6 sheet units to its seat. The opening visible through
// the turned foot narrows as the air gap closes. Measure the distance
// from the outline so the four corners and split seam stay registered.
float seated(float clearance){
  return 1.-smoothstep(0.,.6,clearance);
}
vec2 focusedPoint(vec2 point,float gap,float seat){
  return point*(1.+.22*seat*max(0.,gap)/max(.01,length(point)));
}
// The emitting strip recedes under the lip as the die seats. Its lower
// edge is fixed relative to the foot. Never compress a thin printed chip.
float apertureScale(float clearance){
  return 1.-.24*seated(clearance);
}
