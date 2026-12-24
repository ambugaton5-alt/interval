// Finite neighbours replace part of the room visible in the rolled edge.
// Project higher crowns towards the receiver along the window direction.
void neighbour(inout vec3 base, vec4 obj,vec2 pos,vec3 refl,float lip,float z,float pxSize){
  if(obj.z>=0.)return;
  float code=floor((obj.w+.001)/16.), h=obj.w-code*16., size=-obj.z;
  float tag=mod(code,5.),shape=floor(code/5.);
  vec2 delta=obj.xy-pos;
  float d=max(.001,length(delta));
  vec2 dir=delta/d;
  float above=h+.41*size-z;
  vec2 panel=mix(vec2(-.74,.83),vec2(-.95,.71),u_night);
  float elevation=clamp(dot(delta,panel)/dot(panel,panel),0.,max(0.,above));
  float pen=pxSize+.032+elevation*mix(.39,.28,u_night);
  float kind=shape==0.?1.:shape==1.?2.:shape==2.?0.:1.25;
  float gap=clayEdge((delta-panel*elevation)/size,kind)*size;
  float shadow=(1.-smoothstep(-pen,pen,gap))*smoothstep(.0,.14,above);
  // The closer the surfaces, the more of the hemisphere is occupied
  // by the neighbouring foot. Use its actual height above the sheet.
  float dz=h+.205*size-z;
  float range=length(vec2(max(.0,d-size),dz));
  float nearField=(1.-smoothstep(.55,2.95,range/size))/(1.+2.2*range*range/(size*size));
  float side=max(0.,dot(dir,pos));
  vec3 pigment=tag==0.?vec3(.013,.010,.009):tag==1.?vec3(.62,.054,.018):
    tag==2.?vec3(.025,.29,.085):tag==3.?vec3(.035,.103,.49):mix(vec3(.72,.69,.65),vec3(.36,.29,.22),u_night);
  vec3 beam=normalize(vec3(dir*max(.12,d-.72*size),dz));
  float spec=pow(max(0.,dot(beam,refl)),11.);
  // The central crown sees the ceiling. The neighbouring tile only
  // replaces that environment once the shoulder rolls towards it.
  float aperture=nearField*side*side*smoothstep(.53,.86,length(pos));
  base*=1.-.49*shadow;
  base=mix(base,pigment,aperture*(.12*lip+.39*spec));
  base+=pigment*aperture*(.011+.064*lip)*(1.-shadow);
}
