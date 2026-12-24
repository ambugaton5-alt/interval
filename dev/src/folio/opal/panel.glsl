// One sample per quarter on each axis. Rotate the whole set between
// batches, never between frames. A retraced ray keeps its original index.
vec2 quartet(vec2 phase,float index,vec2 stepUV){
  float batch=floor(index*.25);
  float i=index-4.*batch;
  // Reflect the jitter every other quarter. Every batch integrates a
  // linear slope exactly, even when the next batch is several beats away.
  vec2 r=4.*fract(phase+batch*stepUV);
  vec2 cell=mod(vec2(i,2.*i+floor(i*.5))+floor(r),4.);
  vec2 j=fract(r);
  return (cell+mix(j,1.-j,mod(cell,2.)))*.25;
}

// The opposite sample is the reflection through the pixel centre.
// Rotate the other pair through 90 degrees to cover all four quadrants.
vec2 cameraSample(vec2 phase,vec2 tile,int batch){
  vec2 offset=fract(phase+float(batch)*vec2(.75487767,.56984029));
  if(tile.x!=tile.y)offset=offset.yx;
  return (tile-.5)*offset;
}

// Both mappings have constant area density. The weight is relative to
// the old bounding rectangle, including its dark corners or mullion.
const float mullion=.047/.287;
float panelFraction(){
  return night>.5?pi*.25:1.-.5*mullion;
}
vec2 panelSample(vec2 uv,out float fraction){
  fraction=panelFraction();
  if(night>.5){
    float angle=pi*(uv.x+1.);
    return sqrt(.5*(uv.y+1.))*vec2(cos(angle),sin(angle));
  }
  const float left=-.091/.287;
  float x=(uv.x+1.)*fraction-1.;
  return vec2(x+mullion*step(left,x),uv.y);
}

// Invert the cumulative transmission on either side of a louvre.
// A .012 half-width core transmits t. The next .010 opens linearly.
float slat(float area,float t){
  float a=abs(area)-.012*t;
  float x=a<0.?abs(area)/t:.012+2.*a/(t+sqrt(t*t+200.*(1.-t)*max(a,0.)));
  return sign(area)*x;
}
const float stripArea=.8539*.248;
vec2 stripSample(vec2 uv){
  // Integrated width is .91 minus .034 of attenuation on each divider.
  float x=.8539*(.5+.5*uv.x);
  float across;
  if(x<.015)across=sqrt(.060*x)-.47;
  else if(x<.263)across=x-.455;
  else if(x<.28082)across=-.17+slat(x-.27191,.23);
  else if(x<.59682)across=x-.42882;
  else if(x<.61090)across=.19+slat(x-.60386,.12);
  else if(x<.83890)across=x-.39890;
  else across=.47-sqrt(max(0.,.060*(.8539-x)));
  float y=.124*abs(uv.y);
  return vec2(across,sign(uv.y)*(y<=.114?y:.134-sqrt(max(0.,.040*(.124-y)))));
}
vec3 stripColour(){
  return mix(vec3(16.2,16.0,15.5),vec3(14.0,12.8,11.4),night);
}
// Reflections see the same linear ramps that stripSample integrates.
vec3 strip(vec3 dir){
  vec3 horizon=normalize(vec3(keySide,-.89,.93));
  vec3 tangent=normalize(cross(horizon,vec3(0.,0.,1.)));
  vec2 glass=vec2(dot(dir,tangent),dot(dir,cross(tangent,horizon)));
  vec2 edge=clamp((vec2(.47,.134)-abs(glass))/vec2(.03,.020),0.,1.);
  float pane=step(.74,dot(dir,horizon))*edge.x*edge.y;
  pane*=.12+.88*clamp((abs(glass.x-.19)-.012)/.010,0.,1.);
  pane*=.23+.77*clamp((abs(glass.x+.17)-.012)/.010,0.,1.);
  return pane*stripColour();
}
