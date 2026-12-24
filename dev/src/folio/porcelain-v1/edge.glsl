// Unit radius. The plane of the sheet stays fixed. E is the control.
float clayEdge(vec2 p,float kind){
  if(kind==1. || kind>2.5)return length(p)-1.;
  vec2 a=abs(p);
  if(kind==1.25){
    // Rounded regular hexagon, flat on top. Keep the flats long even at 20 px.
    float r=.305;
    float apothem=.902;
    vec2 side=vec2(-.8660254,.5);
    a.x*=.911;
    a-=2.*min(dot(side,a),0.)*side;
    float h=apothem-r;
    a-=vec2(clamp(a.x,-.57735027*h,.57735027*h),h);
    return length(a)*sign(a.y)-r;
  }
  bool root=kind==2.;
  float outer=.918;
  float r=.477;
  if(root){
    // Round the four points before easing the sides. Limit the vertical
    // reach independently so the tips clear notes on the next string.
    outer=.875;
    r=.376;
    float tip=1.41421356*(outer-r)+r;
    vec2 v=p*tip/vec2(1.115,1.);
    a=abs(vec2(v.x+v.y,v.x-v.y)*.70710678);
  }
  vec2 b=a-vec2(outer-r);
  float sd=length(max(b,0.))+min(max(b.x,b.y),0.)-r;
  // A small amount of continuous curvature on the square's four flanks.
  if(!root)sd=mix(sd,length(p)-outer,.24);
  return sd;
}
