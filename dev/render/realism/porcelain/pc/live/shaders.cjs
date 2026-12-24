'use strict';
const {spec:o}=require('./bake.cjs');
module.exports=function shaders({vertex,film}){
  const header=`#version 300 es
precision highp float;
precision highp int;
uniform vec2 extent;
uniform float night,side,fill;
`;
  // Position and project actual moving surfaces. One instance per mark, with
  // the original plate coordinate kept separate for inscription sampling.
  const instanced=header+`
layout(location=0) in vec4 position;
layout(location=1) in vec4 pose;
layout(location=2) in vec4 lamp;
out vec2 local;
flat out vec4 data;
flat out vec4 stone;
flat out vec4 bulb;
uniform float span;
void main(){
  local=(vec2((gl_VertexID<<1)&2,gl_VertexID&2)-.5)*span;
  vec2 uv=(position.xy+local*position.z)/extent;
  gl_Position=vec4(2.*uv.x-1.,1.-2.*uv.y,0.,1.);
  stone=position; data=pose; bulb=lamp;
}`;
  const ground=header+`
uniform sampler2D fibre,illumination;
uniform vec2 pixels;
out vec4 color;
void main(){
  vec2 uv=vec2(gl_FragCoord.x/pixels.x,1.-gl_FragCoord.y/pixels.y);
  vec4 stock=texture(fibre,uv*extent*2.4/vec2(textureSize(fibre,0)));
  vec3 light=stock.rgb*stock.rgb*2.;
  if(night>.5){
    vec3 pool=texture(illumination,vec2(side<0.?uv.x:1.-uv.x,uv.y)).rgb;
    light=pool*pool*2.*light/vec3(.927,.898,.887);
    light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));
  }
  color=vec4(light,stock.a);
}`;
  const field=header+`
in vec2 local;
flat in vec4 data;  // inscription origin, height, face intensity
flat in vec4 stone; // projected anchor, radius, material
flat in vec4 bulb;  // spectrum, projected intensity
out vec4 color;
const vec2 grid=vec2(${o.nx}.,${o.ny}.);
const float stretch=1.0428883;
vec2 slope(){
  return vec2(.036,.296)+vec2(1.,stretch)*(.5*extent-stone.xy)/(1.85*max(extent.x,extent.y));
}
vec2 viewCell(){
  vec2 uv=stone.xy/extent;
  if(side>0.)uv.x=1.-uv.x;
  return clamp(uv,0.,1.)*(grid-1.);
}
vec4 fieldAt(sampler2D field,vec2 point,vec2 view){
  vec2 lo=floor(view),hi=min(lo+1.,grid-1.);
  vec2 t=fract(view);
  vec2 scale=1./vec2(grid.x,grid.y*4.);
  vec2 origin=(point+.5+vec2(0.,stone.w))*scale;
  scale.y*=4.;
  return mix(
    mix(texture(field,origin+lo*scale),texture(field,origin+vec2(hi.x,lo.y)*scale),t.x),
    mix(texture(field,origin+vec2(lo.x,hi.y)*scale),texture(field,origin+hi*scale),t.x),t.y);
}
float gain(float x){return x*(.8+.2*x);}
`;
  const shade=field+`
uniform sampler2D shadows;
void main(){
  vec2 coord=local*vec2(1.,stretch)-slope()*(data.z/stone.z);
  vec2 p=coord*vec2(-side,1./stretch)/${o.reach};
  if(max(abs(p.x),abs(p.y))>.47)discard;
  vec2 pair=fieldAt(shadows,p,viewCell()).rg*(255./224.);
  float attenuation=mix(pair.x,pair.y,clamp(data.z/1.5,0.,1.));
  attenuation=mix(attenuation,1.,smoothstep(1.5,2.47,length(coord)));
  vec3 factor=vec3(attenuation);
  if(bulb.w>0. && data.z>.035){
    // Irradiance of the finite downward diffuser over the exposed paper.
    float a=stone.w==0.?.85:stone.w==2.?.74:.78;
    float h=(data.z-.035)/stone.z,h2=h*h;
    float b=dot(coord,coord)+h2-a*a;
    float inv=inversesqrt(b*b+4.*a*a*h2);
    float g=max(0.,.5*(.5*(1.-b*inv)+a*a*h2*(2.*h2-b)*inv*inv*inv));
    factor+=bulb.rgb*gain(bulb.w)*4.7568*mix(8.2,29.,night)*g;
  }
  color=vec4(factor,1.);
}`;
  const face=field+`
uniform sampler2D skin,aux,glyphs,illumination;
uniform int litCount;
uniform vec4 lamps[6],energy[6];
void main(){
  if(max(abs(local.x),abs(local.y))>1.24)discard;
  vec2 view=viewCell();
  // The original view includes a horizontal tilt even at the board centre.
  // Reflect that viewpoint with the source so the glyph remains upright.
  if(side>0.)view.x=clamp(view.x+.1332*(grid.x-1.),0.,grid.x-1.);
  vec2 tex=local*vec2(-side,1.)/${o.span};
  vec4 paint=fieldAt(skin,tex,view);
  if(paint.a<.003)discard;
  vec4 map=fieldAt(aux,tex,view);
  float z=map.a*.5/paint.a;
  vec2 xy=local*vec2(1.,stretch)+slope()*z;
  vec2 uv=(data.xy+xy*stone.z)/extent;
  float mask=texture(glyphs,uv).b*smoothstep(.145,.25,z);
  float inset=smoothstep(.03,.82,mask);
  float lip=4.*mask*(1.-mask);
  bool dark=stone.w==0.&&night<.5;
  bool ivory=stone.w==0.&&!dark;
  vec3 engraved=dark?vec3(.53,.475,.38):ivory?vec3(.018,.012,.009):vec3(.82,.67,.47);
  vec3 incoming=vec3(.927,.915,.91);
  if(night>.5){
    vec2 pos=stone.xy/extent;
    if(side>0.)pos.x=1.-pos.x;
    vec3 light=texture(illumination,pos).rgb;
    incoming=max(vec3(.08),light*light*2./vec3(.041,.036,.031)-(.6-fill)*vec3(.54,.423,.325));
  }
  vec3 base=paint.rgb*paint.rgb*2./paint.a;
  if(night>.5)base*=clamp(1.-(.6-fill)*vec3(.54,.423,.325)/(incoming+.28),.1,1.);
  vec3 name=engraved*incoming*(1.-.16*lip);
  vec3 radiance=mix(base,name,inset);
  if(data.w>0.){
    vec3 aperture=vec3(1.,.832,.62)*(.37+.81*exp(-2.74*dot(xy,xy)));
    if(dark)aperture*=vec3(1.,.689,.336);
    if(ivory)aperture=vec3(0.);
    vec3 flux=map.rgb*map.rgb*2./paint.a;
    radiance+=exp2(2.25+.2*night)*gain(data.w)*mix(flux,aperture,inset)*(1.-.42*lip);
  }
  // A nearby raised diffuser can catch the grazing edge, but never the
  // face of a piece across the board. The receiving normal points outward.
  if(z<.38 && litCount>0){
    vec2 world=stone.xy+local*stone.z;
    for(int j=0;j<litCount;j++){
      if(distance(stone.xy,lamps[j].xy)<.35*stone.z)continue;
      vec2 d=(lamps[j].xy-world)/lamps[j].z;
      float gap=length(d);
      if(gap>=3.7||gap<.1)continue;
      float cosine=max(0.,dot(normalize(xy),d/gap));
      float beam=cosine*(1.-smoothstep(.18,.38,z))*(1.-smoothstep(2.,3.7,gap));
      radiance+=energy[j].rgb*gain(energy[j].a)*beam*.11/(.22+gap*gap);
    }
  }
  color=vec4(radiance*paint.a,paint.a);
}`;
  // Match the reference film curve. Sample the prefiltered levels directly
  // for its low-energy lens scatter, keeping the label and rules sharp.
  const develop=film.slice(film.indexOf('vec3 develop'),film.indexOf('out vec4 color;'));
  const output=header+develop+`
uniform sampler2D plate,printInk;
out vec4 color;
void main(){
  vec2 size=vec2(textureSize(plate,0));
  vec2 uv=gl_FragCoord.xy/size;
  vec4 scene=texelFetch(plate,ivec2(gl_FragCoord.xy),0);
  vec4 ink=texture(printInk,vec2(uv.x,1.-uv.y));
  vec3 stock=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);
  vec3 light=scene.rgb*mix(vec3(1.),pow(ink.rgb,vec3(2.2))/stock,clamp(ink.a*scene.a,0.,1.));
  float level=log2(size.x/950.);
  vec3 soft=textureLod(plate,uv,level+1.6).rgb+textureLod(plate,uv,level+3.3).rgb+textureLod(plate,uv,level+5.).rgb;
  color=vec4(develop(light*.951+soft*(.049/3.),mix(.06,-.09,night)),1.);
}`;
  return {vertex,instanced,ground,shade,face,output};
};
