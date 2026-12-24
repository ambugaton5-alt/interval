'use strict';
// Keep enough energy through the sustain for the channel and its return
// to stay legible. The derivative at zero is finite so notes die smoothly.
const gain='return 1.72*x/(.72+x);';

// Dark vitreous ceramic with a turned nickel lip. Night has a separate
// room exposure. Take its window from the same normal as the study lamp
// and retain a thin reflected edge against the darker paper.
const finish=`
  if(night>.5 && kind==0 && stone.w!=0.){
    // Separate the diffuse return from the baked specular peak. Give the
    // rounded edges the same softbox as slate, even outside the key light.
    vec3 L=normalize(vec3(.62*side,-.66,.82));
    float falloff=.72+.34*max(0.,dot(N,L));
    vec3 diffuse=surface*shade*falloff*(.58+.34*incoming);
    base=.24*base+.78*diffuse+.86*glazeBRDF(N,V,L,mix(.103,.23,satin));
    base+=surface*.28*exp(-abs(edgeDepth-.083)*38.);
  }
  if(kind==0&&stone.w==0.){
    inscription=vec3(.69,.653,.59);
    if(night>.5){
      surface=vec3(.012,.015,.021);
      vec3 L=normalize(vec3(.62*side,-.66,.82));
      vec3 H=normalize(V+L);
      float key=glazeBRDF(N,V,L,mix(.086,.224,satin));
      vec3 tangent=normalize(cross(H,vec3(0.,0.,1.)));
      vec2 offset=vec2(dot(N,tangent),dot(N,cross(H,tangent)));
      float softbox=exp(-dot(offset*vec2(14.,36.),offset));
      vec3 rim=mix(vec3(.024,.023,.022),vec3(.155,.143,.118),max(0.,dot(N,L)));
      vec3 room=clamp(incoming,vec3(.31),vec3(2.3));
      base=surface*(.58+.62*max(0.,dot(N,L)))*room+
        (1.18*key+softbox*.115)*sqrt(room)+rim*pow(roll,3.);
      base+=vec3(.19,.181,.16)*exp(-abs(edgeDepth-.072)*43.);
      inscription=vec3(.72,.697,.655)/max(.42,dot(incoming,luma));
    }
  }`;

// Refraction at the foot plus a milky outward belt. Preserve the contact
// shadow by separating the optical exit from its projected image. Dark
// paper absorbs nearly all wide-angle flux, even from the hottest source.
const spillFor=split=>`
  float g=max(gap,0.),height=.171+h;
  float x=g+.027;
  float q=x*x+height*height;
  float belt=x*height/(q*sqrt(q))*inversesqrt(1.+2.4*q);
  float contact=smoothstep(.008,.105,g+.29*h);
  ${split?`vec4 second=secondLamps[row];
  vec3 pigment=footDye(bulb.rgb,second,xy,h);
  vec3 diffuseDye=exitDye(bulb.rgb,second,normalize(xy),.17+.48*sqrt(g/(1.+g)));`:'vec3 pigment=bulb.rgb;'}
  float Y=dot(${split?'diffuseDye':'pigment'},vec3(.213,.715,.072));
  vec3 milk=mix(${split?'diffuseDye':'pigment'},vec3(Y),.105);
  vec3 focused=mix(pigment,pigment*pigment,.46)*caustic;
  float facing=.92+.22*dot(normalize(xy),vec2(.59,.81));
  float power=gain(bulb.a)*vis*(1.-smoothstep(2.22,3.5,g));
  vec3 wall=milk*(belt*contact*.215+.066/(1.+g*(3.2+6.6*g)));
  vec3 exposure=focused*mix(3.12,.98,night)+wall*mix(1.85,.29,night);
  vec3 reflected=mix(response,min(vec3(2.24),sqrt(response)),night);
  color=vec4(power*exposure*facing*reflected*(.38+.65*paper.a),0.);`;

const transmit=`
  // The pale fill needs enough reflected light even on the far side of
  // the night pool. Small accidentals lose their counters there first.
  if(night>.5&&!negative)name=max(name,vec3(.86,.818,.72)*(1.-.11*lip));
  if(intensity>.00001){
    vec3 pigment=bulb.rgb;
    vec2 texel=stone.z/extent;
    float shortPath=.5*(etched(uv,texel*vec2(.036,.012))+etched(uv,texel*vec2(.022,.046)));
    float longPath=.5*(etched(uv,texel*vec2(.097,.038))+etched(uv,texel*vec2(.062,.112)));
    float cover=smoothstep(.135,.32,z);
    float pitch=length(extent/pixels)*.707107/stone.z;
    // Integrate the luminous channel over the pixel footprint. Follow the
    // profile of each actual die, including split tones and rounded tips.
    bool neutral=stone.w==0.&&kind==0;
    bool cutChannel=kind==0||kind==4||kind==5;
    float delta=edgeDepth-(neutral?.19:.118);
    float width=neutral?.018:.011;
    float sigma=sqrt(width*width+.094*pitch*pitch);
    float core=exp(-.5*delta*delta/(sigma*sigma))*width/sigma;
    float fringe=exp(-abs(delta)*36.);
    float seat=1.-smoothstep(.019,.074,abs(delta));
    float cap=clamp(1.-.28*dot(xy,vec2(-.48,.52))-.17*(1.-area),.65,1.26);
    vec3 white=vec3(.99,.997,1.);
    vec3 bead=neutral?white:mix(pigment,white,.11);
    if(cutChannel){
      base*=1.-(negative?.74:.28)*seat*min(1.,intensity);
      float refraction=neutral?1.:.62+.47*max(0.,dot(N,normalize(vec3(-.68,-.5,.54))));
      base+=intensity*cover*cap*bead*(core*refraction*(neutral?3.7:2.29)+fringe*(neutral?.061:.16));
    }
    if(neutral){
      base+=intensity*white*cover*(.027*shortPath+.0025*longPath);
    }else{
      // Near-field transmission is strongest through the thin turned
      // shoulder. Its path bends into the enamel around the lettering.
      vec3 flux=map.rgb*map.rgb*mix(2.,6.,night)/paint.a;
      float through=(1.-smoothstep(.075,.345,edgeDepth))*smoothstep(.06,.27,z);
      float facing=.46+.54*smoothstep(.16,.87,area);
      vec3 scatter=flux*2.84;
      scatter/=1.+dot(scatter,luma)/(negative?.165:.084);
      vec3 localGlow=negative?surface*.25:pigment*(.152*shortPath+.055*longPath);
      base+=intensity*facing*(pigment*(through*(shell?.58:.37)+.013*cover)+
        cover*localGlow+(kind==0?scatter:vec3(0.)));
    }
    if(!negative){
      name+=intensity*mix(white,pigment,.092)*(4.6+.54*shortPath+.51*longPath);
      base*=1.-.45*lip*min(1.,intensity);
    }else{
      // A negative inscription remains a deep opaque cut in a lit face.
      name*=.44;
    }
  }`;
module.exports={gain,finish,spill:spillFor(false),spillFor,transmit};
