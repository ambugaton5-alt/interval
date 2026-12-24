'use strict';
// Area coverage, optical dot gain and a matte pigment bed. The raised
// fibres take less ink. Both the window and cast light see this same plate.
const inkResponse=`
vec3 absorption(vec4 ink,float fibre,vec3 stock){
  vec3 dye=pow(max(ink.rgb,vec3(.001)),vec3(2.2));
  float a=ink.a,tooth=clamp((fibre-.94)*4.,-.42,.42);
  // The meniscus wicks along the existing paper relief. A partly
  // covered edge picks up the grain, a full stroke keeps its silhouette.
  // Use the same sheet-locked fibre for the cast, reflection and print.
  float wick=.069+.74*tooth;
  float coverage=clamp(a+(.21*(1.-night)+wick)*a*(1.-a),0.,1.);
  float saturation=max(ink.r,max(ink.g,ink.b))-min(ink.r,min(ink.g,ink.b));
  // On charcoal, clamping R, G and B separately turns cobalt into cyan
  // and clips vermilion. Limit the whole pigment by its strongest band.
  // Keep the established white point of neutral lettering and rules.
  vec3 ratio=dye/stock;
  float colour=night*smoothstep(.14,.30,saturation);
  float ceiling=24.+8.*colour;
  float peak=max(ratio.r,max(ratio.g,ratio.b));
  ratio*=mix(1.,min(1.,ceiling/max(peak,.001)),colour);
  vec3 density=-log(clamp(ratio,vec3(.002),vec3(ceiling)));
  // More pigment is left where strokes overlap. Bound the extra density
  // on the light ink used for the charcoal sheet.
  float bed=smoothstep(.66,.97,a)*(.026+.038*tooth)*mix(1.,.38,night);
  float pressure=1.+tooth*.104+bed+.046*smoothstep(.13,.54,saturation)*(1.-night);
  vec3 solid=exp(-density*pressure);
  vec3 scatter=mix(vec3(1.),solid,coverage);
  vec3 absorb=exp(-density*coverage*pressure);
  return mix(scatter,absorb,.13*(1.-night));
}
`;
// The prepared fields were integrated over their own stock reflectances.
const pigments=`
uniform sampler2D printInk;
${inkResponse}
vec3 absorption(vec4 ink,float fibre){
  return absorption(ink,fibre,mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night));
}
`;
module.exports={pigments,inkResponse};
