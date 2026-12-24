'use strict';
const {spec:o}=require('../bake.cjs');
module.exports=profile=>`
uniform sampler2D skin,aux,glyphs,illumination;
uniform int litCount;
uniform vec4 lamps[6],energy[6];
${profile?.incidentHeader||''}
const vec3 luma=vec3(.2126,.7152,.0722);
vec3 linear(vec3 v){return pow(clamp(v,0.,1.),vec3(2.2));}
// Dielectric glaze. The emitter subtends a nonzero angle even under a
// mirror finish. Integrate its footprint into the apparent lobe width.
float glazeBRDF(vec3 n,vec3 v,vec3 l,float rough){
  vec3 h=normalize(l+v);
  float a2=rough*rough+.005;
  float nh=max(0.,dot(n,h)),vh=max(0.,dot(v,h));
  float nl=max(.0,dot(n,l)),nv=max(.0,dot(n,v));
  float f=.041+.959*pow(1.-min(1.,vh),5.);
  float d=nh*nh*(a2-1.)+1.;
  float g=(nl+sqrt(a2+(1.-a2)*nl*nl))*(nv+sqrt(a2+(1.-a2)*nv*nv));
  return min(3.,a2*f*nl/max(.00001,d*d*g));
}
void main(){
  if(max(abs(local.x),abs(local.y))>1.24)discard;
  vec2 view=viewCell();
  ${profile?'':'if(side>0.)view.x=clamp(view.x+.1332*(grid.x-1.),0.,grid.x-1.);'}
  vec2 tex=local*vec2(-side,1.)/${o.span};
  vec4 paint=fieldAt(skin,tex,${profile?.nightCell||''}view);
  vec4 map=fieldAt(aux,tex,view);
  float z=map.a*.5/max(.003,paint.a);
  vec2 xy=local*vec2(1.,stretch)+slope()*z;
  float edgeDepth=-shape(xy);
  float aa=clamp(fwidth(edgeDepth),.012,.16);
  // Surface slopes come from the same preintegrated depth that registers
  // the engraving. Divide by optical pixel span for a zoom-independent normal.
  ${profile?.normal||'vec2 dz=vec2(dFdx(z),-dFdy(z))*stone.z*pixels/extent;'}
  if(paint.a<.003)discard;
  vec3 N=normalize(vec3(-dz,1.)),V=normalize(vec3(slope(),1.));
  vec2 uv=(data.xy+xy*stone.z)/extent;
  float cut=texture(glyphs,uv).b*smoothstep(.13,.25,z);
  float letter=smoothstep(.01,.78,cut),lip=4.*cut*(1.-cut);
  int kind=int(round(glaze.w));
  bool slate=stone.w==0. && night<.5;
  bool ivory=stone.w==0. && !slate;
  bool shell=kind==1||kind==2||kind==6||kind==7;
  bool mini=label.w<0.;
  ${profile?'vec3 body=paint.rgb/paint.a;vec3 raw=body*body*mix(2.,'+profile.settings.nightRange+'.,night);':'vec3 raw=paint.rgb*paint.rgb*2./paint.a;'}
  vec3 incoming=vec3(.927,.915,.91);
  if(night>.5){
    vec2 pos=stone.xy/extent;
    if(side>0.)pos.x=1.-pos.x;
    ${profile?.nightFace||`vec3 pool=texture(illumination,pos).rgb;
    ${profile?.room||''}
    incoming=max(vec3(.08),pool*pool*2./vec3(.041,.036,.031)-(.6-fill)*vec3(.54,.423,.325));
    raw*=clamp(1.-(.6-fill)*vec3(.54,.423,.325)/(incoming+.28),.1,1.);`}
  }
  float roll=1.-smoothstep(.01,.31,edgeDepth);
  float depth=smoothstep(.02,.405,z);
  float area=clamp(dot(N,V),0.,1.);
  vec3 paper=mix(vec3(.91,.867,.775),vec3(.088,.076,.067),night);
  vec3 bone=vec3(.941,.809,.598),ink=vec3(.014,.010,.008);
  vec3 base=raw;
  vec3 inscription=slate?vec3(.765,.694,.585):ivory?ink:bone;
  vec3 surface=slate?vec3(.008,.007,.006):ivory?vec3(.94,.87,.77):
    stone.w==1.?vec3(.41,.031,.014):stone.w==2.?vec3(.016,.117,.063):vec3(.016,.054,.26);
  // The gloss roll is the physical ceramic underneath every dyed variant.
  float reflection=max(0.,min(raw.r,min(raw.g,raw.b))-.105*dot(raw,luma));
  if(ivory)reflection=max(0.,dot(raw,luma)-dot(incoming,luma)*.88);
  float shade=(.29+.71*depth)*(.68+.32*area)*(1.-.44*roll);
  if(kind==0){
    // Finer pigmentation in the fired pieces. Preserve the white window.
    ${profile?'if(stone.w==1.)surface=vec3(.37,.017,.015);':'if(stone.w==1.)base=mix(base,base*vec3(1.03,.80,.82),1.-smoothstep(.15,.64,min(base.g,base.b)));'}
    if(stone.w==2.){${profile?.chordBody || 'base*=vec3(.95,1.09,1.1);'}}
    if(stone.w==3.)base*=vec3(.97,1.05,1.12);
  }else{
    vec3 enamel=linear(glaze.xyz),stripe=linear(other.xyz);
    if(kind==5){
      float axis=other.w==2.?xy.y:xy.x*other.w;
      enamel=mix(enamel,stripe,smoothstep(-aa*.75,aa*.75,axis));
    }
    if(shell){
      float w=clamp(abs(label.w),.065,.17);
      if(mini)w=max(w,.135);
      float band=1.-smoothstep(.5*w,.5*w+aa,abs(edgeDepth-.136));
      if(kind==7){
        float theta=atan(xy.y,xy.x);
        band*=smoothstep(-.18,.12,cos(12.*theta));
      }
      vec3 rim=kind==1?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):stripe;
      if(night>.5&&dot(rim,luma)<.16)rim=mix(rim,bone,.65);
      enamel=mix(paper,rim,band);
    }
    if(kind==3)enamel=vec3(.815,.637,.431);
    surface=enamel;
    vec3 lightTint=incoming/max(.28,dot(incoming,luma));
    vec3 tintLight=mix(incoming,lightTint,night*.44);
    if(ivory){
      ${profile?.ivoryLight||`vec3 L=normalize(vec3(.51*side,-.65,.76));
      reflection+=.53*glazeBRDF(N,V,L,.17);
      shade*=.76+.31*max(0.,dot(N,L));`}
    }
    base=enamel*shade*tintLight+reflection*(shell?.32:.76)*vec3(.97,.99,1.);
    // Use the authored countercolour when it gives enough separation.
    vec3 authored=linear(label.rgb);
    float Y=dot(enamel,luma),T=dot(authored,luma);
    inscription=(max(Y,T)+.05)/(min(Y,T)+.05)>4.1?authored:Y>.20?ink:bone;
    if(shell)inscription=mix(ink,bone,night);
    if(kind==3)inscription=ink;
    if(kind==5){
      // A hairline key follows the letter across both halves of the glaze.
      vec2 dx=vec2(1./pixels.x,0.),dy=vec2(0.,1./pixels.y);
      float under=max(max(texture(glyphs,uv+dx).b,texture(glyphs,uv-dx).b),
        max(texture(glyphs,uv+dy).b,texture(glyphs,uv-dy).b));
      base=mix(base,dot(inscription,luma)<.2?bone:ink,.65*under);
    }
  }
  ${profile?.finish||''}
  vec2 pos=stone.xy+local*stone.z;
  vec3 point=vec3(pos+(data.z+z*stone.z)*slope(),data.z+z*stone.z);
  ${profile?.direct||`if(target.z>0.){
    float cone=footprint(point);
    float irradiance=0.,shine=0.;
    if(cone>.0001)for(int i=0;i<4;i++){
      vec3 ray=pathToLamp(i,point);
      vec3 L=normalize(ray);
      float sr=solidAngle(ray);
      irradiance+=sr*max(0.,dot(N,L));
      shine+=sr*glazeBRDF(N,V,L,mix(.19,.047,roll));
    }
    vec3 ambient=mix(vec3(.61,.625,.65),vec3(.85),night);
    vec3 key=vec3(1.045,1.,.916)*cone*mix(.70,1.18,night);
    base=base*ambient+key*(surface*irradiance+shine*(shell?.31:.8));
    incoming=incoming*ambient+key*irradiance;
  }`}
  // Direct view of other luminous shoulders and their reflected return.
  // Apply before inlay and voice light. Silent neighbours stay identifiable.
  ${profile?.incident||`for(int i=0;i<litCount;i++){
    vec4 a=lamps[i];
    if(distance(stone.xy,a.xy)<.1)continue;
    vec2 d=(a.xy-point.xy)/a.z;
    float r=length(d);
    if(r>=4.6||r<.25)continue;
    vec2 axis=d/r;
    vec3 ray=vec3(d-axis*.81,(a.w-point.z)/a.z+.18);
    vec3 L=normalize(ray);
    float angle=max(0.,dot(N,L));
    float sideView=max(0.,dot(normalize(xy+vec2(.0001)),axis));
    float proximity=(1.-smoothstep(2.75,4.6,r))/(.38+dot(ray,ray));
    float bounce=angle*.54+roll*sideView*.26;
    float glint=glazeBRDF(N,V,L,.12);
    vec3 tint=energy[i].rgb*gain(energy[i].w);
    base+=tint*proximity*(bounce*(.14+surface*.63)+glint*.52);
  }`}
  // The illuminated core is separated from its glazed skin and matte
  // engraving. The auxiliary table is the traced through-light convolved
  // at two different mean free paths, with wavelength-dependent weights.
  bool negative=dot(inscription,luma)<.16;
  vec3 name=inscription*incoming*(1.-.14*lip);
  if(!negative)name=max(name,vec3(.35,.31,.25));
  float intensity=gain(data.w);
  ${profile?.transmit||`if(intensity>.00001){
    vec3 flux=map.rgb*map.rgb*2./paint.a;
    float dist=(edgeDepth-.117)/(.036+.4*aa);
    float boundary=exp(-dist*dist)*smoothstep(.17,.3,z);
    float spread=exp(-12.*abs(edgeDepth-.127));
    float cloud=exp(-2.76*dot(xy,xy))*(1.-.65*roll);
    vec3 light=bulb.rgb;
    if(kind==0){
      if(slate){
        base+=intensity*(flux*7.6+light*(.78*boundary+.29*spread+.084*cloud));
      }else{
        // The thicker opaque seat under the name attenuates transmitted
        // light. Leave the bevel and its cast fully luminous at attack.
        vec3 scatter=flux*mix(5.8,6.6,night);
        float escape=negative?1.:1.-smoothstep(.075,.33,edgeDepth);
        float density=dot(scatter,luma);
        scatter=mix(scatter/(1.+density*18.),scatter,escape);
        base+=intensity*(scatter+light*(.20*spread+.038*cloud+.39*boundary));
      }
    }else{
      base+=intensity*(light*(.21*spread+.45*boundary+(negative?.18:.032)*cloud)+surface*.20*cloud);
    }
    if(!negative){
      // Luminous opal letter. The shoulder gets the saturated light, the
      // name gets a pale warm core and a fine darker engraved wall.
      name+=intensity*mix(vec3(4.2,3.21,2.36),light*3.1,.24)*(1.+.32*cloud);
      base*=1.-.38*lip*min(1.,intensity);
    }else name*=.68;
  }`}
  vec3 radiance=mix(base,name,letter);
  color=vec4(radiance*paint.a,paint.a);
}`;
