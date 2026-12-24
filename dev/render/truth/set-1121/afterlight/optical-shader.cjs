// Keep the studio's actual outline, surface geometry, GGX sampler, lamp,
// pigment, transmission, noise and HDR probe. Only the atlas camera and
// transport integral are different. The reference camera uses the original
// path tracer intact, bypassing its display shader.
const assert = require('node:assert/strict');
const host = require('../porcelain-02/scene.cjs')();
const reference = JSON.parse(host.split('const source=')[1].split(';\n  const boards')[0]);
const transport = reference.indexOf('vec3 path(');
assert(transport > 0 && reference.lastIndexOf('vec3 path(') === transport);
const atlas = reference.slice(0, transport).replace('out vec4 outColor;', 'layout(location=0) out vec4 outColor;') + `
uniform int family;
uniform sampler2D previousCoat;
layout(location=1) out vec4 coating;

// Each blank is alone in the studio. The application adds the neighbourhood
// at draw time, so a neighbouring token can never enter this bake.
vec3 radianceFrom(vec3 p,vec3 d,vec2 panelSample,bool specular){
  if(d.z>0.)return studio(d)+(specular?roomLight(p,d):vec3(0.));
  vec3 q=p-d*p.z/min(-.0001,d.z);
  vec3 v=windowCentre()+vec3(halfSize()*windowCentre().z*panelSample,0.)-q;
  float dist=length(v);
  float occlusion=smoothstep(.0,.5,outline((q.xy-pieces[0].xy)/pieces[0].z,pieces[0].w));
  float limit=dist;
  float visible=intersect(q+vec3(0.,0.,.01),v/dist,limit,true)==-2?1.:0.;
  vec2 span=halfSize()*windowCentre().z;
  float geom=4.*span.x*span.y*v.z*v.z/(pi*dist*dist*dist*dist);
  vec3 stock=mix(vec3(.83,.696,.52),vec3(.041,.036,.031),night);
  return stock*(visible*geom*windowRadiance(panelSample)+occlusion*studio(hemisphere(vec3(0.,0.,1.))));
}

vec3 firedClay(float kind,float lip,float grainDepth,float fired,float travel){
  if(family>=2){
    vec3 body=family==3?vec3(.53):mix(vec3(.61,.647,.67),vec3(.079,.093,.104),night);
    vec3 clay=body*exp(.32*grainDepth+.135*fired);
    vec3 tint=mix(vec3(.32,.26,.185),vec3(.14,.245,.31),smoothstep(-.16,.19,grainDepth));
    if(family==2)clay=mix(clay,tint,.23*smoothstep(.1,.86,lip));
    return mix(clay*(1.-.42*lip),vec3(.039,.037,.035),.89*smoothstep(.57,.98,lip));
  }
  if(family==1)return vec3(.0044,.0035,.0032)*(1.+.53*fired)*(1.-.41*lip);
  vec3 clay=kind==2.?vec3(.015,.107,.034):clayPigment(kind,palette,vec3(1.));
  bool ivory=kind==1.;
  if(!ivory)clay*=vec3(.80,.77,.73);
  clay*=exp(-extinction(kind)*travel*(.75+.55*grainDepth));
  clay*=max(.25,1.+(ivory?.29:1.26)*grainDepth+(ivory?.14:.56)*fired);
  float firing=smoothstep(.16,.92,lip)*(.13+.66*smoothstep(.05,.42,grainDepth));
  return mix(clay,vec3(.162,.083,.042),.27*firing)*(1.-.41*lip);
}

// Parameterize the first hit by x,y so that raised pieces do not shift
// off their live labels. Extend the nearest shoulder into a tile gutter.
void hit(vec2 pixel,float sampleIndex,vec2 jitter,vec2 a,vec2 b,
         inout vec3 diffuse,inout vec3 specular){
  vec4 k=pieces[0], st=state[0];
  vec2 xy=((pixel+jitter)*extent/resolution-k.xy)/k.z;
  if(outline(xy,k.w)>.19)return;
  for(int j=0;j<4;j++)xy/=1.+max(0.,outline(xy,k.w)+.009);
  float low=.125,high=.5;
  for(int j=0;j<12;j++){
    float z=.5*(low+high);
    if(object(vec3(k.xy+xy*k.z,z*k.z),k,st)<0.)low=z;
    else high=z;
  }
  vec3 p=vec3(k.xy+xy*k.z,low*k.z);
  vec2 q=xy+vec2(0.,3.14*k.w);
  float lip=1.-smoothstep(.02,.27,-outline(xy,k.w));
  float fired=kiln(q);
  vec2 wave=vec2(valueNoise(q*8.8)+.36*valueNoise(q*29.),
                 valueNoise(q.yx*7.1)+.36*valueNoise(q.yx*33.1));
  bool dark=(family==1||family==3);
  vec3 n=normalize(surfaceNormal(p,k,st)+vec3(wave*(dark?.023:.038),0.));
  vec3 rd=normalize(vec3(-.036,-tiltY,-1.));
  vec3 through=refract(rd,n,1./1.51);
  float travel=(.045+.042*lip)/max(.35,dot(-through,n));
  float grainDepth=kiln(q+through.xy*travel);
  vec3 albedo=firedClay(k.w,lip,grainDepth,fired,travel);
  float rough=clamp((dark?.0032:.0047)+.004*fired+.003*lip,.0015,.033);

  vec2 uv=2.*fract(a+sampleIndex*vec2(.75487767,.56984029))-1.;
  vec2 coat=fract(b+sampleIndex*vec2(.43015971,.75487767));
  float portion;
  vec3 reflected=microReflection(-rd,n,rough,coat,.041,portion);
  vec3 origin=p+.016*n;
  vec3 panel=windowCentre();
  vec2 span=halfSize()*panel.z;
  vec3 v=panel+vec3(span*uv,0.)-origin;
  float r=length(v);
  vec3 d=v/r;
  float geom=4.*span.x*span.y*d.z*max(0.,dot(n,d))/(pi*r*r);
  vec3 incident=geom*windowRadiance(uv)+radianceFrom(origin,hemisphere(n),uv,false);
  diffuse+=albedo*(1.-portion)*incident;
  specular+=portion*radianceFrom(origin,reflected,uv,true);
}

void main(){
  ivec2 p=ivec2(gl_FragCoord.xy);
  seed=(uint(p.x)*1973u+uint(p.y)*9277u)|1u;
  vec2 a=vec2(rand(),rand()),b=vec2(rand(),rand());
  seed+=uint(pass)*26699u;
  vec3 diffuse=vec3(0.),specular=vec3(0.);
  for(int i=0;i<16;i++){
    vec2 cell=vec2(i%4,i/4);
    vec2 jitter=(cell+vec2(rand(),rand()))*.25-.5;
    hit(gl_FragCoord.xy,float(16*pass+i),jitter,a,b,diffuse,specular);
  }
  float w=1./float(pass+1);
  outColor=vec4(mix(texelFetch(previous,p,0).rgb,diffuse/16.,w),1.);
  coating=vec4(mix(texelFetch(previousCoat,p,0).rgb,specular/16.,w),1.);
}
`;
module.exports = {atlas, reference};
