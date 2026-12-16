'use strict';
// All receiver calculations are in linear light, in board units. Y grows
// down the page. The visible surface uses the original tilted camera.
const {spec:o}=require('../bake.cjs');
module.exports=function studioShaders(optics,profile){
  const {vertex,film,shader}=optics;
  const header=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent,pixels;
uniform float night,side,fill;
uniform vec4 target,opening;
uniform vec3 source;
uniform vec2 aim;
uniform float unit;
vec2 pageUV(){return vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);}
`;
  const beam=profile?.beam||`
vec2 pupil(int j){
  return j==0?vec2(.136,.054):j==1?vec2(-.054,.136):j==2?vec2(-.136,-.054):vec2(.054,-.136);
}
vec3 pathToLamp(int j,vec3 pos){return source+vec3(pupil(j)*source.z,0.)-pos;}
float footprint(vec3 pos){
  vec2 q=pos.xy+(pos.xy-source.xy)*pos.z/max(source.z-pos.z,1.)-target.xy;
  vec2 v=vec2(dot(q,aim),dot(q,vec2(-aim.y,aim.x)))/max(target.zw,vec2(.01));
  return .64*(1.-smoothstep(.38,1.52,length(v)))+.36*exp(-.82*dot(v,v));
}
float solidAngle(vec3 v){
  float d2=dot(v,v);
  return .5776*source.z*source.z*v.z*inversesqrt(d2)/d2;
}
float reveal(vec3 v,vec2 p){
  vec2 q=abs(p+2.6*unit*v.xy/v.z-opening.xy)-opening.zw+12.*unit;
  return 1.-smoothstep(11.45*unit,12.55*unit,length(max(q,0.)));
}
`;
  const instanced=header.replace(/vec2 pageUV\(\).*\n/,'')+`
layout(location=0) in vec4 position;
layout(location=1) in vec4 pose;
layout(location=2) in vec4 lamp;
layout(location=3) in vec4 pigment;
layout(location=4) in vec4 second;
layout(location=5) in vec4 engraved;
out vec2 local;
flat out vec4 data,stone,bulb,glaze,other,label;
uniform float span;
uniform int activeOnly;
void main(){
  vec2 v=vec2(gl_VertexID&1,gl_VertexID>>1);
  local=(v-.5)*span;
  vec2 uv=(position.xy+local*position.z)/extent;
  gl_Position=vec4(2.*uv.x-1.,1.-2.*uv.y,0.,1.);
  if(activeOnly==1&&lamp.w<=0.)gl_Position=vec4(-2.,0.,0.,1.);
  stone=position;data=pose;bulb=lamp;glaze=pigment;other=second;label=engraved;
}`;
  const field=header+`
in vec2 local;
flat in vec4 data,stone,bulb,glaze,other,label;
out vec4 color;
const vec2 grid=vec2(${o.nx}.,${o.ny}.);
${profile?'const float stretch=1.;vec2 slope(){return vec2(0.);}':`
const float stretch=1.0428883;
vec2 slope(){return vec2(.036,.296)+vec2(1.,stretch)*(.5*extent-stone.xy)/(1.85*max(extent.x,extent.y));}`}
vec2 viewCell(){
  vec2 uv=stone.xy/extent;if(side>0.)uv.x=1.-uv.x;
  return clamp(uv,0.,1.)*(grid-1.);
}
vec4 fieldAt(sampler2D field,vec2 point,vec2 view){
  vec2 lo=floor(view),hi=min(lo+1.,grid-1.),t=fract(view);
  vec2 scale=1./vec2(grid.x,grid.y*4.);
  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;
  scale.y*=4.;
  return mix(mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),
    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);
}
float gain(float x){${profile?.gain||'return x*(.8+.2*x);'}}
`;
  const edge=shader.slice(shader.indexOf('float clayEdge('),shader.indexOf('vec3 clayPigment('))+`
float shape(vec2 xy){
  return clayEdge(xy,stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25,2.);
}
`;
  // One visibility value per sampled point on the emitter. Multiplicative
  // blending on this plate lets overlapping occluders mask different rays.
  const visibility=field+edge+beam+`
void main(){
  vec2 q=local*vec2(1.,stretch)-slope()*data.z/stone.z;
  if(dot(q,q)>6.8)discard;
  vec3 p=vec3(stone.xy+local*stone.z,0.);
  float lift=data.z/stone.z;
  vec4 visible;
  for(int i=0;i<4;i++){
    vec3 ray=pathToLamp(i,p);
    vec2 v=ray.xy/ray.z*vec2(1.,stretch);
    vec2 foot=q+v*lift;
    float sd=min(shape(foot+.055*v)+.016,
      min(shape(foot+.235*v),shape(foot+.354*v)+.076));
    sd=min(sd,shape(foot+.438*v)+.43);
    float penumbra=.027+.046*lift+.013*length(v);
    visible[i]=smoothstep(-penumbra,penumbra,sd);
  }
  color=visible;
}`;
  const pigments=profile?.pigments||`
uniform sampler2D printInk;
vec3 absorption(vec4 ink,float fibre){
  vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);
  // The same fibres take up every pigment. Vary the density and coverage
  // rather than blurring a finished line, preserving hairline registration.
  vec3 dye=pow(ink.rgb,vec3(2.2));
  float wet=clamp(ink.a*(.953+1.14*(fibre-.94)),0.,1.);
  float chroma=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  vec3 pass=clamp(dye/paper,vec3(.002),vec3(22.));
  pass=mix(pass,pass*pass/(.12+.88*pass),.16*smoothstep(.1,.45,chroma)*(1.-night));
  return mix(vec3(1.),pass,wet);
}
`;
  const ground=header+beam+pigments+(profile?.ground||`
uniform sampler2D fibre,illumination,seen;
out vec4 color;
void main(){
  vec2 uv=pageUV(),p=uv*extent;
  vec4 stock=texture(fibre,p*2.4/vec2(textureSize(fibre,0)));
  vec3 light=stock.rgb*stock.rgb*2.;
  if(night>.5){
    vec3 pool=texture(illumination,vec2(side<0.?uv.x:1.-uv.x,uv.y)).rgb;
    light=pool*pool*2.*light/vec3(.927,.898,.887);
    light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));
  }
  vec4 ink=texture(printInk,uv);
  vec3 pass=ink.a>.0001?absorption(ink,stock.a):vec3(1.);
  vec2 relief=vec2(dFdx(stock.a),-dFdy(stock.a));
  if(target.z>0.){
    vec3 n=normalize(vec3(-1.35*relief,1.));
    float cone=footprint(vec3(p,0.)),direct=0.;
    if(cone>.0001){
      vec4 vis=texelFetch(seen,ivec2(gl_FragCoord.xy),0);
      for(int i=0;i<4;i++){
        vec3 ray=pathToLamp(i,vec3(p,0.));
        direct+=vis[i]*solidAngle(ray)*max(0.,dot(n,normalize(ray)))*reveal(ray,p);
      }
    }
    vec3 room=mix(vec3(.47,.48,.50),vec3(.87,.87,.89),night);
    vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);
    light=light*room+paper*vec3(1.045,1.,.916)*direct*cone*mix(.88,2.55,night)*(1.+.25*(stock.a-.94));
  }
  color=vec4(light*pass,1.);
}`);
  const shade=field+`
uniform sampler2D shadows;
void main(){
  vec2 coord=local*vec2(1.,stretch)-slope()*(data.z/stone.z);
  vec2 p=coord*vec2(-side,1./stretch)/${o.reach};
  if(max(abs(p.x),abs(p.y))>.47)discard;
  vec2 pair=fieldAt(shadows,p,viewCell()).rg*(255./224.);
  float attenuation=mix(pair.x,pair.y,clamp(data.z/1.5,0.,1.));
  attenuation=mix(attenuation,1.,smoothstep(1.5,2.47,length(coord)));
  ${profile?'':'if(target.z>0.)attenuation=mix(attenuation,1.,.38);'}
  if(glaze.w==6.||glaze.w==7.)attenuation=mix(attenuation,1.,.55);
  color=vec4(vec3(attenuation),1.);
}`;
  const spill=field+edge+pigments+`
uniform sampler2D lens,fibre;
uniform vec4 blockers[36];
uniform vec4 lamps[6];
uniform int litCount;
void main(){
  vec2 xy=local*vec2(1.,stretch)-slope()*data.z/stone.z;
  float d=length(xy);
  if(d<.52||d>4.65)discard;
  float gap=shape(xy);
  if(gap<-.26)discard;
  // Visibility from the emitting rim to the paper. Blockers are selected
  // from this note's six nearest neighbours once per pose on the CPU.
  int row=0;
  for(int j=0;j<litCount;j++)if(distance(stone.xy,lamps[j].xy)<.01)row=j;
  vec2 v=normalize(local+vec2(.0001));
  float vis=1.;
  for(int j=0;j<6;j++){
    vec4 b=blockers[row*6+j];
    if(b.z<=0.)break;
    float a=dot(b.xy,v);
    if(a<=.35||a>=length(local))continue;
    float f=length(b.xy-v*a)/b.z;
    vis*=mix(.035,1.,smoothstep(.66,1.14+.09*(a-1.),f));
  }
  float h=data.z/stone.z;
  ${profile?.atlas?'':`float radius=stone.w==0.?.85:stone.w==2.?.74:.78;
  float z2=h*h,b=dot(xy,xy)+z2-radius*radius;
  float inv=inversesqrt(b*b+4.*radius*radius*z2+.00001);
  float disk=max(0.,.5*(.5*(1.-b*inv)+radius*radius*z2*(2.*z2-b)*inv*inv*inv));
  `}
  vec2 uv=pageUV();
  vec4 paper=texture(fibre,uv*extent*2.4/vec2(textureSize(fibre,0)));
  vec4 ink=texture(printInk,uv);
  vec3 response=ink.a>.0001?absorption(ink,paper.a):vec3(1.);
  // The focused lobe comes from the refracted finite bevel. The wider
  // Lambertian component comes from the exposed side of the ceramic.
  ${profile?.atlas||`vec3 caustic=texture(lens,vec2(max(0.,gap)/2.5,clamp(h/.195,0.,1.))).rgb;
  caustic*=caustic;
  vec2 dir=normalize(xy+vec2(.001));
  // Focus across the flats of the actual die. Use cos(4θ) / cos(6θ)
  // without an atan seam at the back of the piece.
  float c=dir.x*dir.x-dir.y*dir.y;
  float four=2.*c*c-1.,six=(4.*c*c-3.)*c;
  float focus=stone.w==0.?1.:.76+.24*(stone.w==3.?-six:stone.w==2.?-four:four);`}
  ${profile?.spill||`float diffuse=.17*exp(-1.43*max(gap,0.))/(1.+.85*gap*gap);
  vec3 path=caustic*focus*2.7+vec3(diffuse+clamp(disk*6.,0.,.54));
  float power=gain(bulb.a)*vis*(1.-smoothstep(2.10,3.65,gap));
  vec3 dye=mix(bulb.rgb,bulb.rgb*bulb.rgb,.32);
  color=vec4(dye*path*power*mix(1.65,.66,night)*response*(.80+.21*paper.a),0.);`}
}`;
  const face=field+edge+beam+require('./face.cjs')(profile);
  const develop=film.slice(film.indexOf('vec3 develop'),film.indexOf('out vec4 color;'));
  const output=header+develop+(profile?.output||`
uniform sampler2D plate;
out vec4 color;
void main(){
  vec2 size=vec2(textureSize(plate,0)),uv=gl_FragCoord.xy/size;
  vec3 light=texelFetch(plate,ivec2(gl_FragCoord.xy),0).rgb;
  float level=log2(size.x/950.);
  vec3 soft=textureLod(plate,uv,level+1.6).rgb+textureLod(plate,uv,level+3.3).rgb+textureLod(plate,uv,level+5.).rgb;
  color=vec4(develop(light*.951+soft*(.049/3.),mix(.06,-.09,night)),1.);
}`);
  return {vertex,instanced,ground,shade,visibility,spill,face,output};
};
