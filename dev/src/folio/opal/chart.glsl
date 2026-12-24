// Linear light emitted by the registered impression, before development.
uniform highp sampler2D emitted;
uniform bool sounding;
uniform vec4 page;
uniform float pageUnit;
uniform bool inset;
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
  if(sounding){
    vec2 uv=gl_FragCoord.xy/pixels;
    vec4 here=texelFetch(emitted,ivec2(gl_FragCoord.xy),0);
    // Integrate light from the actual printed neighbours. The short
    // path follows the fibre slope. A longer red return diffuses farther
    // into bare stock. The opaque numbers and rules screen both.
    // A small diagram still scatters into the same grade of paper.
    // Keep the long paths readable at the size of the Jam strip.
    float reach=clamp(pageUnit,1.,1.68);
    float scale=log2(max(1.,reach*pixels.x/extent.x));
    vec2 tip=uv+clamp(vec2(-slope.x,slope.y)*1.25,vec2(-.36),vec2(.36))/extent;
    vec3 nearInk=diffuseInk(tip,vec2(.52,.19)*reach,scale-.82);
    vec3 middle=diffuseInk(tip,vec2(.44,1.88)*reach,scale+.24);
    vec3 farInk=diffuseInk(uv,vec2(3.95,1.72)*reach,scale+1.18);
    vec3 dayTint=vec3(1.24,.82,.38);
    vec3 nearW=mix(vec3(.44,.34,.20)*dayTint,vec3(.34,.29,.24),night);
    vec3 midW=mix(vec3(.24,.155,.072)*dayTint,vec3(.17,.13,.092),night);
    vec3 farW=mix(vec3(.10,.054,.018)*dayTint,vec3(.076,.048,.025),night);
    vec3 scatter=nearInk*nearW+middle*midW+farInk*farW;
    // The warm, long-path component stays in the sheet. Film adds
    // small-angle halation and rolls off highlights after this exposure.
    scatter+=textureLod(emitted,uv,scale+2.85).rgb*mix(vec3(.048,.022,.006),vec3(.026,.014,.007),night);
    // At a tight crop, blend the bare stock back into the desk. Ink
    // remains fully registered even at the tips of the outer diamonds.
    vec2 margin=min(p,extent-p)/pageUnit;
    coverage+=min(.42,max(scatter.r,max(scatter.g,scatter.b))*38.)
              *smoothstep(0.,3.2,min(margin.x,margin.y));
    // The daylight print uses a denser screen for white type. Lateral
    // transmission enters the unprinted stock below that screen.
    // The emitter stays uniform. Fibre density has little effect through
    // the thin binder and a stronger effect on light travelling sideways.
    float fibrePath=clamp(tooth+.30*dot(slope,vec2(.6,.8)),-.7,.7);
    radiance+=here.rgb*here.a*(1.+.16*fibrePath)
             +scatter*(1.-ink.a)*mix(26.,2.95,night)*(1.+.72*fibrePath);
  }
  return vec4(radiance,inset?smoothstep(0.,.30,coverage):1.);
}
