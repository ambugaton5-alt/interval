#version 300 es
precision highp float;
precision highp int;
uniform sampler2D previous, glyphs, printInk;
uniform vec2 resolution, extent;
uniform vec4 lightFrame; // sheet origin and page dimensions in CSS pixels
uniform float radii[100];
uniform vec4 pieces[100], state[100], lamps[8];
uniform int count, litCount, pass;
uniform float night;
out vec4 outColor;
uint seed;
float rand(){
  seed = 1664525u*seed+1013904223u;
  uint x=(seed^(seed>>16))*2246822519u;
  return float(x^(x>>13))*(1./4294967296.);
}
vec3 hemisphere(vec3 n){
  float az=rand()*6.283185, z=rand()*2.-1.;
  return normalize(n+vec3(vec2(cos(az),sin(az))*sqrt(1.-z*z),z));
}
float outline(vec2 p,float kind){
  if(kind==1. || kind>2.5)return length(p)-1.;
  vec2 a=abs(p);
  if(kind==1.25) return max(a.y,dot(a,vec2(.8660254,.5)))-.95;
  if(kind==2.) a=abs(vec2(p.x+p.y,p.x-p.y)*.707107);
  vec2 b=a-vec2(kind==0.?.73:.765);
  return length(max(b,0.))+min(max(b.x,b.y),0.)-(kind==0.?.17:.125);
}
// Orthographic scene in CSS pixels, z=0 at the surface of the printed sheet.
float object(vec3 xyz,vec4 k,vec4 st){
  vec3 p=vec3(xyz.xy-k.xy,xyz.z-st.x)/k.z;
  float r=k.w==1.?.174:k.w==0.?.074:k.w>2.5?.019:k.w==2.?.100:.095;
  float h=k.w==1.?.315:k.w==0.?.231:k.w>2.5?.053:.297;
  float crown=k.w==1.?.159:k.w>2.5?.0:k.w==0.?.043:k.w==2.?.132:.096;
  float edge=outline(p.xy,k.w);
  float lip=k.w==2.?.049:k.w==1.25?.035:.0;
  float shoulder=clamp((edge+.40)*2.5,0.,1.);
  float zTop=h+crown*(1.-dot(p.xy,p.xy))-lip*shoulder*shoulder;
  vec2 d=vec2(edge,max(p.z-zTop,-p.z))+r;
  return k.z*(length(max(d,0.))+min(max(d.x,d.y),0.)-r);
}
int intersect(vec3 ro,vec3 rd,inout float farT, bool anyHit){
  int id=-2;
  if(rd.z<-.00001 && -ro.z/rd.z<farT){farT=-ro.z/rd.z;id=-1;}
  vec3 inv=1./(rd+vec3(1.e-8));
  // Test inexpensive bounding boxes before marching the curved edges.
  for(int i=0;i<count;i++){
    vec4 k=pieces[i],st=state[i];
    vec3 box=vec3(k.xy,st.x+.30*k.z);
    vec3 m=(box-ro)*inv, w=vec3(1.25,1.25,.30)*k.z*abs(inv);
    vec3 a=m-w,b=m+w;
    float t=max(0.,max(max(a.x,a.y),a.z)),end=min(farT,min(min(b.x,b.y),b.z));
    if(t>end)continue;
    for(int j=0;j<21;j++){
      float sd=object(ro+t*rd,k,st);
      if(sd<.008){
        id=i;farT=t;
        if(anyHit)return id;
        break;
      }
      t+=sd*.93;
      if(t>end)break;
    }
  }
  return id;
}
vec3 surfaceNormal(vec3 p,vec4 k,vec4 st){
  vec2 h=vec2(.035,0.);
  return normalize(vec3(
    object(p+h.xyy,k,st)-object(p-h.xyy,k,st),
    object(p+h.yxy,k,st)-object(p-h.yxy,k,st),
    object(p+h.yyx,k,st)-object(p-h.yyx,k,st)));
}
float grain(vec2 p){
  vec3 v=fract(p.xyx*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z)-.5;
}
// A soft window in the upper hemisphere, a dark studio flag to the right,
// and a cool, narrow second reflection on the shoulder. Integrate the main
// reflection over the finish instead of hoping a random ray finds a mullion.
float band(float x,float halfWidth,float blur){
  return 1.-smoothstep(halfWidth-blur,halfWidth+blur,abs(x));
}
vec3 room(vec3 reflected,float blur){
  // The high softbox stays above the paper when the reading lamp moves.
  vec2 v=reflected.xy/max(.15,reflected.z)+mix(vec2(.56,.70),vec2(.62,.76),night);
  v=mat2(.985,.174,-.174,.985)*v;
  float pane=band(v.x,.338,blur)*band(v.y,.201,blur);
  pane*=1.-.88*band(v.x+.135,.024,min(.025,blur))*.040/(blur+.014);
  pane*=1.-.88*band(v.y-.04,.022,min(.022,blur))*.043/(blur+.013);
  float broad=exp(-dot(v,v)*4.7);
  float fill=band(reflected.x-.889,.047,blur)*band(reflected.y+.22,.40,blur);
  float desk=smoothstep(.13,.66,-reflected.z);
  vec3 edge=mix(vec3(.008,.010,.016),vec3(.60,.48,.34),desk);
  return edge+vec3(.86,.90,1.)*fill*1.6+
      mix(vec3(1.,.99,.98),vec3(1.,.89,.69),night)*(pane*15.+broad*.31);
}
float valueNoise(vec2 p){
  vec2 base=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(grain(base),grain(base+vec2(1,0)),f.x),
             mix(grain(base+vec2(0,1)),grain(base+vec2(1)),f.x),f.y);
}
float pulp(vec2 p){
  vec2 slant=mat2(.80,-.6,.6,.8)*p;
  return .54*valueNoise(p*2.5)+.32*valueNoise(slant*vec2(1.24,6.3))
        +.28*valueNoise(slant*vec2(6.7,.98))+.24*valueNoise(p*10.2);
}
vec3 path(vec2 point,vec2 jitter,vec2 stratum){
  vec2 tilt=vec2(.057,.153);
  vec3 ro=vec3(point+jitter+tilt*87.,90.),rd=normalize(vec3(-tilt,-1.));
  vec3 throughput=vec3(1.),radiance=vec3(0.);
  vec2 lamp=lightFrame.zw*vec2(.24,.16)-lightFrame.xy-point;
  vec3 key=normalize(vec3(-.52,-.63,.78));
  if(night>.5)key=normalize(vec3(lamp,150.));
  // Broad room fill protects the far side of the desk without emitting
  // light from a silent piece.
  vec3 white=mix(vec3(1.,.982,.96),vec3(.66,.566,.49),night);
  vec3 sky=mix(vec3(.28,.29,.31),vec3(.138,.144,.175),night);
  sky+=night*(1.-smoothstep(.12,.57,key.z))*vec3(.136,.122,.116);
  bool glossy=false;
  for(int depth=0;depth<4;depth++){
    float t=5000.;
    int id=intersect(ro,rd,t,false);
    if(id==-2){
      radiance+=throughput*(glossy?room(rd,.125):sky);
      break;
    }
    vec3 p=ro+rd*t;
    vec3 n=vec3(0.,0.,1.),albedo,emission=vec3(0.);
    float rough=.65,glaze=.0,inkDensity=0.;
    if(id==-1){
      // Screen-space registration on primary rays keeps the printed strokes
      // exactly where the app put them, even when the camera is tilted.
      vec2 sheet=depth==0?point:p.xy;
      vec4 ink=textureLod(printInk,sheet/extent,0.);
      inkDensity=ink.a;
      float fibre=pulp(p.xy);
      vec3 stock=mix(vec3(.835,.736,.636),vec3(.018,.018,.02),night);
      float coverage=clamp(ink.a+ink.a*(1.-ink.a)*fibre*.38,.0,1.);
      albedo=mix(stock,pow(ink.rgb,vec3(2.2)),coverage)*(1.+.23*fibre);
      n=normalize(vec3(fibre-pulp(p.xy+vec2(.12,0.)),fibre-pulp(p.xy+vec2(0.,.12)),2.6));
    }else{
      vec4 k=pieces[id],st=state[id];
      n=surfaceNormal(p,k,st);
      vec2 local=(p.xy-k.xy)/k.z;
      vec2 offset=depth==0?(point-k.xy)/k.z:local;
      // Project flat, ink-filled inscriptions through a shallow clear finish.
      // The app's antialiased mask already includes pixel coverage.
      bool pale=k.w==1.,ghost=k.w>2.5;
      float bevel=-outline(local,k.w);
      float rim=1.-smoothstep(.0,pale?.26:.155,bevel);
      vec2 labelP=st.zw+offset*radii[id];
      float label=textureLod(glyphs,labelP/extent,0.).b*smoothstep(.26,.64,n.z);
      albedo=k.w==0.?vec3(.601,.054,.015):k.w==2.?vec3(.142,.006,.002):
        pale?vec3(.889,.738,.577):vec3(.0015,.010,.241);
      rough=k.w==0.?.355:pale?.069:k.w==2.?.049:.053;
      glaze=k.w==0.?.027:pale?.044:k.w==2.?.052:.047;
      if(ghost){
        float edge=smoothstep(.87,.913,length(local));
        albedo=mix(mix(vec3(.649,.621,.59),vec3(.036),night),mix(vec3(.113),vec3(.655,.562,.434),night),edge);
        rough=.59;glaze=.0;
      }
      float grit=valueNoise(local*79.)+.42*valueNoise(local*149.);
      albedo*=1.+grit*(k.w==0.?.19:.029);
      if(!ghost){
        // Saturation deepens where the optical path through the finish grows.
        albedo*=exp(-rim*(pale?vec3(.14,.18,.24):vec3(.45,.55,.44)));
        albedo*=1.-.42*smoothstep(.63,.99,1.-n.z);
      }
      vec3 letter=ghost?mix(vec3(.060),vec3(.74,.64,.52),night):pale?vec3(.007,.004,.003):vec3(.954,.936,.937)*(1.+.18*night);
      float bevelPx=abs(textureLod(glyphs,labelP/extent+vec2(.10,.12)/extent,0.).b-
                       textureLod(glyphs,labelP/extent-vec2(.10,.12)/extent,0.).b);
      albedo=mix(albedo,letter*(1.-bevelPx*.125),label);
      n=normalize(n+vec3(grit,grain(floor(local.yx*55.)),0.)*(k.w==0.?.062:.005));
      if(st.y>0.){
        float amp=1.-exp(-st.y*2.15);
        if(pale) {
          // The lamp spreads under the cap. Diffusion distance grows with
          // thickness and grazing rays traverse more clay at the curled lip.
          vec2 core=local-vec2(.0,.14);
          float coreR=dot(core,core);
          float thickness=.315+.159*(1.-dot(local,local));
          vec3 inside=refract(rd,n,1./1.50);
          float travel=thickness/max(.35,-inside.z);
          vec3 tr=exp(-vec3(.57,1.26,2.54)*travel);
          vec3 flux=vec3(1.08,.452,.067)+vec3(1.75,1.85,1.04)*exp(-2.47*coreR);
          albedo*=1.-.78*amp;
          emission=flux*amp*tr*(1.-label)*(.48+.52*max(n.z,0.));
        }else{
          emission=vec3(1.,.574,.19)*amp*(.016+.78*label+.068*rim);
        }
      }
      if(depth==0 && glaze>0.){
        vec3 refl=reflect(rd,n);
        float F=glaze+(1.-glaze)*pow(1.-clamp(dot(-rd,n),0.,1.),5.);
        // Reduce glare over a printed letter without making the finish vanish.
        float visible=(1.-.98*label)*smoothstep(.17,.62,length(local));
        float maxDist=k.z*3.;
        vec3 env=room(refl,rough);
        if(refl.z<.40 && intersect(p+n*.027,refl,maxDist,true)!=-2)env*=.31;
        radiance+=throughput*env*F*visible;
        albedo*=1.-F;
        glaze=0.;
      }
    }
    radiance+=throughput*emission;
    ro=p+.027*n;
    vec2 disk=(depth==0?stratum:vec2(rand(),rand()))-.5;
    vec3 d=normalize(key+vec3(vec2(.68,.53)*disk,0.));
    float stop=1200.;
    float cosine=max(dot(n,d),0.);
    if(cosine>0. && intersect(ro,d,stop,true)==-2)
      radiance+=throughput*albedo*white*cosine*mix(1.01,.63/max(.49,key.z),night);
    for(int j=0;j<litCount;j++){
      vec4 light=lamps[j];
      vec3 v=light.xyz+vec3(disk*light.z*.80,0.)-ro;
      float r=length(v);
      if(r>115.)continue;
      stop=r-.018;
      d=v/r;
      cosine=max(dot(d,n),0.);
      if(cosine>0. && intersect(ro,d,stop,true)==-2) {
        float gain=light.w*cosine/(r*r+5.);
        if(id>=0)gain*=.22;
        // Limit optical spill in the pigmented ink, especially night rings.
        vec3 lit=throughput*albedo*vec3(1.,.487,.157)*gain;
        if(id==-1)lit=mix(lit,min(lit,vec3(.15,.072,.026)),inkDensity);
        radiance+=depth==0?lit:min(lit,vec3(.39,.2,.095));
      }
    }
    float F=glaze>0.?glaze+(1.-glaze)*pow(1.-clamp(dot(-rd,n),0.,1.),5.):0.;
    glossy=F>0. && rand()<F;
    if(glossy){
      vec3 mirror=reflect(rd,n);
      rd=normalize(mix(mirror,hemisphere(mirror),rough));
      if(dot(rd,n)<=0.)break;
    }else{
      rd=hemisphere(n);
      throughput*=albedo;
    }
    if(max(throughput.r,max(throughput.g,throughput.b))<.002)break;
  }
  return radiance;
}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(pass)*26699u)|1u;
  vec3 sum=vec3(0.);
  vec2 point=vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y)*extent/resolution;
  for(int i=0;i<4;i++){
    vec2 tile=vec2(i%2,i/2);
    vec2 sub=(tile+vec2(rand(),rand()))*.5-.5;
    vec2 light=(vec2(tile.y,1.-tile.x)+vec2(rand(),rand()))*.5;
    sum+=path(point,sub*extent/resolution,light);
  }
  vec3 old=texelFetch(previous,p,0).rgb;
  outColor=vec4(pass==0?sum*.25:mix(old,sum*.25,1./float(pass+1)),1.);
}
