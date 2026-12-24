// Linear light emitted by the registered impression, before development.
uniform highp sampler2D emitted;
uniform sampler2D typePlate;
uniform bool sounding;
uniform vec4 page;
uniform float pageUnit;
vec2 windowUV(vec2 q){
  return vec2(side<0.?q.x:1.-q.x,q.y);
}

// Integrate the luminous print over a disk. Fill the inner footprint too,
// so even the point of a diamond gives a continuous falloff in the stock.
vec3 diffuseInk(vec2 uv,vec2 ray,float level){
  vec3 sum=textureLod(emitted,uv,max(0.,level)).rgb*2.;
  for(int i=0;i<8;i++){
    float radius=(i%2==0)?.54:1.;
    sum+=textureLod(emitted,uv+radius*ray/extent,max(0.,level)).rgb;
    ray=vec2(ray.x-ray.y,ray.x+ray.y)*.70710678;
  }
  return sum*.1;
}

vec4 exposeInk(vec2 p,vec4 stock,vec4 ink,vec3 light,vec3 pass){
  // A thin film of binder catches the window on the high points of
  // the print. The relief and light transport use the same fibre sample.
  vec2 slope=vec2(dFdx(stock.a),-dFdy(stock.a))*pixels/extent;
  float tooth=clamp((stock.a-.94)*6.,-1.,1.);
  float sheen=pow(clamp(.80+dot(slope,vec2(.23,.36)),0.,1.),8.);
  // A more opaque impression on the small coloured marks. The white
  // ground gets a deeper dye, the charcoal sheet a reflecting base.
  float pigment=ink.a*smoothstep(.19,.50,max(ink.r,ink.b)-min(ink.r,ink.g));
  float coverage=ink.a;
  // The opaque bed reflects the fill light and screens most of the
  // raking window. The same dye stays red at both ends of a wide grip.
  vec3 bed=vec3(.033,.029,.025);
  light=mix(light,bed+.12*max(light-bed,vec3(0.)),pigment*night);
  float red=smoothstep(.34,.57,ink.r-ink.g);
  vec3 radiance=light*(pass*mix(1.,mix(.56,1.16-.14*red,night),pigment)+ink.a*.026*sheen);
  // White reverse type has its own reflecting base. Keep that exposure
  // through the entire attack, including partially covered pixels.
  vec2 uv=gl_FragCoord.xy/pixels;
  vec4 plate=texture(typePlate,vec2(uv.x,1.-uv.y));
  float typeInk=plate.g*plate.a;
  radiance=radiance*(1.-.50*night*typeInk)+light*1.3*(1.-night)*typeInk;
  if(sounding){
    vec4 here=texelFetch(emitted,ivec2(gl_FragCoord.xy),0);
    // Integrate light from the actual printed neighbours. The short
    // path follows the fibre slope. A longer red return diffuses farther
    // into bare stock. The rules reflect part of the scattered light.
    // A small diagram still scatters into the same grade of paper.
    // Keep the long paths readable at the size of the Jam strip.
    float reach=clamp(pageUnit,1.,1.68);
    float scale=log2(max(1.,reach*pixels.x/extent.x));
    vec2 tip=uv+clamp(vec2(-slope.x,slope.y)*1.25,vec2(-.36),vec2(.36))/extent;
    vec3 nearInk=diffuseInk(tip,vec2(.52,.19)*reach,scale-.82);
    vec3 middle=diffuseInk(tip,vec2(.52,2.12)*reach,scale+.68);
    vec3 farInk=diffuseInk(uv,vec2(5.64,2.60)*reach,scale+2.04);
    // Carry the source colour through each path. A graphite impression
    // stays neutral until its light meets the actual stock or another dye.
    vec3 scatter=.54*nearInk+.36*middle+.10*farInk;
    scatter*=mix(15.,.95,night);
    // At a tight crop, blend the bare stock back into the desk. Ink
    // remains fully registered even at the tips of the outer diamonds.
    vec2 margin=min(p,extent-p)/pageUnit;
    float spill=min(.42,max(scatter.r,max(scatter.g,scatter.b))*mix(2.1,28.,night))
              *smoothstep(0.,3.2,min(margin.x,margin.y));
    coverage+=spill;
    float facing=dot(slope,vec2(.62,.84))*3.15;
    vec3 added=chartExposure(here.rgb*here.a,scatter,tooth,facing,night,
                             ink,plate.a,radiance);
    // By day the card is brighter than this stock. Expose bare paper up to
    // it, so spill can only add light.
    radiance*=1.+.6*(1.-night)*(1.-ink.a)*smoothstep(0.,.05,spill);
    radiance+=added;
  }
  // The chart is ink on its own card. Bare stock stays clear, so the
  // card's paper shows through.
  return vec4(radiance,smoothstep(0.,.30,coverage));
}
