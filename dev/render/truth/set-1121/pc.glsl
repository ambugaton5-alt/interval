#version 300 es
precision highp float;
precision highp int;
uniform sampler2D previous, glyphs, printInk;
uniform vec2 resolution, extent;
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
  float r=k.w==1.?.161:k.w==0.?.078:k.w>2.5?.019:.095;
  float h=k.w==1.?.349:k.w==0.?.24:k.w>2.5?.053:.269;
  float crown=k.w==1.?.170:k.w>2.5?.0:k.w==0.?.071:.108;
  float zTop=h+crown*(1.-dot(p.xy,p.xy));
  vec2 d=vec2(outline(p.xy,k.w),max(p.z-zTop,-p.z))+r;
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
vec3 path(vec2 point){
  vec2 tilt=vec2(.054,.147);
  vec3 ro=vec3(point+tilt*87.,90.),rd=normalize(vec3(-tilt,-1.));
  vec3 throughput=vec3(1.),radiance=vec3(0.);
  vec3 key=normalize(vec3(-.49,-.61,.76));
  vec3 white=mix(vec3(1.0,.979,.936),vec3(.69,.56,.43),night);
  vec3 sky=mix(vec3(.337,.349,.375),vec3(.235,.225,.228),night);
  bool glossy=false;
  for(int depth=0;depth<4;depth++){
    float t=5000.;
    int id=intersect(ro,rd,t,false);
    if(id==-2){
      // The window is sampled explicitly for diffuse paths, visible to specular paths.
      vec2 glass=rd.xy/max(.02,rd.z)-key.xy/key.z;
      float pane=glossy && abs(glass.x)<.36 && abs(glass.y)<.30 ? 1.:0.;
      if(glossy){
        pane*=.94-.46*(1.-smoothstep(.012,.042,abs(glass.x+.17)));
        pane+=.095*exp(-dot(glass,glass)*1.28);
        pane+=.022*smoothstep(.48,.84,rd.x);
      }
      radiance+=throughput*(sky+pane*white*15.);
      break;
    }
    vec3 p=ro+rd*t;
    vec3 n=vec3(0.,0.,1.),albedo=vec3(0.),emission=vec3(0.);
    float rough=.67,glaze=.018;
    if(id==-1){
      vec4 ink=textureLod(printInk,p.xy/extent,0.);
      float fibre=grain(floor(p.xy*2.5))+.65*grain(floor(p.xy*vec2(.98,4.)));
      vec3 stock=mix(vec3(.849,.793,.706),vec3(.019,.017,.016),night);
      albedo=mix(stock,pow(ink.rgb,vec3(2.2)),ink.a)*(1.+.142*fibre);
      n=normalize(vec3(.108*fibre,.099*grain(floor(p.yx*3.)),1.));
      glaze=.003;
    }else{
      vec4 k=pieces[id],st=state[id];
      n=surfaceNormal(p,k,st);
      vec2 offset=(p.xy-k.xy)/k.z;
      vec2 uv=(st.zw+offset*k.z)/extent;
      float label=textureLod(glyphs,uv,0.).b*smoothstep(.25,.65,n.z);
      bool pale=k.w==1.,ghost=k.w>2.5;
      albedo=k.w==0.?vec3(.633,.060,.018):k.w==2.?vec3(.165,.005,.002):
        pale?vec3(.887,.726,.54):vec3(.003,.019,.285);
      rough=k.w==0.?.255:pale?.049:.030;
      glaze=k.w==0.?.024:.047;
      if(ghost){
        float edge=smoothstep(.875,.91,length(offset));
        albedo=mix(mix(vec3(.62,.592,.56),vec3(.035),night),mix(vec3(.117),vec3(.685,.555,.42),night),edge);
        rough=.59;glaze=.002;
      }
      vec3 letter=ghost?mix(vec3(.068),vec3(.76,.64,.506),night):pale?vec3(.008,.006,.004):vec3(.97,.948,.909);
      albedo=mix(albedo,letter,label);
      float grit=grain(floor(offset*84.));
      albedo*=1.+grit*(k.w==0.?.135:.018);
      if(!ghost)albedo*=1.-.20*smoothstep(.64,1.14,length(offset));
      n=normalize(n+vec3(grit,grain(floor(offset.yx*58.)),0.)*(k.w==0.?.060:.007));
      if(st.y>0.){
        // Diffusion approximation at the porcelain surface. Under-light to
        // paper and neighbouring pieces is traced separately below.
        float amp=1.-exp(-st.y*2.75);
        if(pale) {
          albedo*=1.-.69*amp;
          emission=vec3(1.17,.492,.065)*amp*(1.-label)*(.43+.39*max(n.z,0.));
          vec2 core=offset-vec2(.0,.18);
          emission+=vec3(.43,.522,.32)*amp*(1.-label)*exp(-2.15*dot(core,core));
        }else{
          emission=vec3(1.,.515,.14)*amp*(.022+.52*label);
        }
      }
    }
    radiance+=throughput*emission;
    ro=p+.025*n;
    // Next-event estimates for a soft window and each active under-light.
    vec3 d=normalize(key+vec3(.62*(rand()-.5),.51*(rand()-.5),0.));
    float stop=1200.;
    float cosine=max(dot(n,d),0.);
    if(cosine>0. && intersect(ro,d,stop,true)==-2)
      radiance+=throughput*albedo*white*cosine*.905;
    for(int j=0;j<litCount;j++){
      vec4 lamp=lamps[j];
      vec3 v=lamp.xyz+vec3(vec2(rand()-.5,rand()-.5)*lamp.z*.82,0.)-ro;
      float r=length(v);
      if(r>122.)continue;
      stop=r-.018;
      d=v/r;
      cosine=max(dot(d,n),0.);
      if(cosine>0. && intersect(ro,d,stop,true)==-2) {
        vec3 lit=throughput*albedo*vec3(1.,.481,.146)*lamp.w*cosine/(r*r+4.);
        // Bound rare indirect fireflies. Keep the direct pool unclamped.
        radiance+=depth==0?lit:min(lit,vec3(.65));
      }
    }
    // Cosine-weighted diffuse and stochastic clearcoat bounces.
    float F=glaze+(1.-glaze)*pow(1.-clamp(dot(-rd,n),0.,1.),5.);
    float pr=clamp(F*3.8,.02,.91);
    if(depth==0 && id>=0 && rough<.33)pr=.46;
    glossy=rand()<pr;
    if(glossy){
      vec3 mirror=reflect(rd,n);
      rd=normalize(mix(mirror,hemisphere(mirror),rough));
      if(dot(rd,n)<=.0)break;
      throughput*=F/pr;
    }else{
      rd=hemisphere(n);
      throughput*=albedo*(1.-F)/(1.-pr);
    }
  }
  return radiance;
}
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(pass)*26699u)|1u;
  vec3 sum=vec3(0.);
  for(int i=0;i<4;i++){
    vec2 sub=vec2(rand(),rand())-.5;
    vec2 uv=(gl_FragCoord.xy+sub)/resolution;
    sum+=path(vec2(uv.x,1.-uv.y)*extent);
  }
  vec3 old=texelFetch(previous,p,0).rgb;
  outColor=vec4(pass==0?sum*.25:mix(old,sum*.25,1./float(pass+1)),1.);
}
