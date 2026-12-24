// 1121. Keep the optical edge on the face, outside the label. Local
// coordinates keep the satin grain fixed to the piece while it travels.
if (matId > 5.5) {
  float kind = v_c.z;
  bool china = kind > .5 && kind < 1.1;
  bool tile = kind < .5;
  bool red = kind > 1.5;
  float power = v_i.r;
  float radius = 13. * s / u_unit;
  vec2 pos = q / (13. * s);
  float dist = max(0., -sdp / radius);
  float shoulder = china ? .24 : tile ? .095 : .132;
  float t = 1. - smoothstep(.0, shoulder, dist);
  float slope = t * (1.08 - .29*t);
  float grit = mnoise(loc * 5.7 + seed) - .5;
  float crown = china ? .225 : tile ? .039 : .100;
  vec3 normal = normalize(vec3(g * slope + pos * crown, sqrt(max(.04,1.-slope*slope))));
  normal = normalize(mix(normal, vec3(g*.95,.28), isWall));
  vec3 page = u_vp.z > .5 ? pageLight(pg) : vec3(1);
  page = max(page,vec3(.75,.71,.67));
  float side = dot(normal.xy,L.xy);
  float key = clamp(.49 + .51*normal.z + .54*side, .36, 1.25);
  vec3 base = china ? vec3(.87,.716,.537) : tile ? vec3(.574,.052,.013) :
              red ? vec3(.224,.012,.005) : vec3(.008,.033,.325);
  base *= (1.+grit*(tile?.175:.036)) * (1.-.27*t);
  // A broad rectangular window reflected in the curved edge, softened by finish.
  vec3 r = reflect(vec3(0.,0.,-1.), normal);
  vec2 keyDir = L.xy / max(length(L.xy),.001);
  vec2 local = vec2(dot(r.xy, keyDir),dot(r.xy,vec2(keyDir.y,-keyDir.x)));
  float blur = tile ? .32 : china ? .065 : .041;
  float windowD = max(abs(local.x-.65)-.177,abs(local.y)-.325);
  float window = (1.-smoothstep(-blur,blur,windowD))*smoothstep(.13,.39,r.z);
  float edgeLight = pow(max(dot(g,keyDir),0.),5.) * smoothstep(.0,.32,t);
  float gloss = (window*(tile?.086:china?.74:.70) + edgeLight*(tile?.070:.18))*(1.-isWall);
  gloss += smoothstep(.20,.94,t)*.029;
  vec3 bounce1121 = vec3(0.);
  for(int j=0;j<6;j++){
    if(float(j)>=u_nL) break;
    vec2 v=u_L[j].xy-p;
    float d=max(length(v),.1);
    if(distance(u_L[j].xy,v_c.xy) < .55*radius) continue;
    float weight=u_L[j].z*max(dot(v/d,normal.xy),0.)/(1.+d*d/190.);
    bounce1121 += vec3(1.,.464,.129)*weight*(.32+.48*u_night);
  }
  float wall = mix(1.,.46+.15*side,isWall);
  vec3 faceLight = (base * key * wall + vec3(gloss) + .014*isWall) *
    pow(page,vec3(2.2))*mix(1.,.74,u_night);
  float body = 1. - exp(-2.55*power);
  vec3 warm = vec3(1.,.526,.165);
  if(china) {
    // Diffuse transmission through the porcelain, with a darker foot.
    float falloff = (1.-.43*t-.30*isWall)*max(.0,1.-.34*dot(pos,pos));
    faceLight = mix(faceLight, vec3(1.0,.405,.068),.60*body);
    faceLight += warm * falloff * body * .78;
  } else {
    faceLight += warm * body*(.018 + .23*isWall + .038*t);
  }
  vec3 ink = china ? vec3(.009,.005,.004) : mix(vec3(.978,.949,.885)*mix(1.,.78,u_night),vec3(1.,.826,.49),body);
  vec3 surf = mix(faceLight + bounce1121,ink,lab);
  vec3 rgb = pow(clamp(surf,0.,1.),vec3(1./2.2));
  vec3 printInk = r2 > r1 ? inkOf(v_h.w) : inkOf(v_g.w);
  gl_FragColor=vec4(mix(rgb, printInk*page, rg/max(max(ac,rg),.001)),a);
  return;
}
