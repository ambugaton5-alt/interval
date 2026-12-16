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
  float shoulder = china ? .27 : tile ? .119 : .157;
  float t = 1. - smoothstep(.0, shoulder, dist);
  float slope = t * (1.08 - .29*t);
  float grit = mnoise(loc * 5.7 + seed) - .5;
  float crown = china ? .300 : tile ? .074 : red ? .258 : .196;
  // Bend the polished shoulder gradually so the window survives at 20 px.
  if(red || kind==1.25)slope+=.16*(1.-smoothstep(.0,.36,dist))*(1.-t);
  vec3 normal = normalize(vec3(g * slope + pos * crown, sqrt(max(.04,1.-slope*slope))));
  normal = normalize(mix(normal, vec3(g*.95,.28), isWall));
  vec3 page = u_vp.z > .5 ? pageLight(pg) : vec3(1);
  page = max(page,vec3(.82,.79,.76));
  float side = dot(normal.xy,L.xy);
  float key = clamp(.41 + .59*normal.z + .61*side, .32, 1.28);
  vec3 base = china ? vec3(.877,.719,.556) : tile ? vec3(.574,.052,.013) :
              red ? vec3(.163,.007,.0025) : vec3(.003,.012,.26);
  base *= (1.+grit*(tile?.175:.036)) * (1.-.27*t);
  // A broad rectangular window reflected in the curved edge, softened by finish.
  vec3 r = reflect(normalize(vec3(-.057,.153,-1.)),normal);
  vec2 local = r.xy/max(.21,r.z)-mix(vec2(-.56,.70),vec2(-.62,.76),u_night);
  float blur = tile ? .295 : china ? .117 : .088;
  float windowD = max(abs(local.x)-.35,abs(local.y)-.208);
  float pane = (1.-smoothstep(-blur,blur,windowD))*smoothstep(.08,.40,r.z);
  float edge = 1.-smoothstep(.01,.20,dist);
  vec2 keyDir=vec2(-.64,.768);
  float glint=pow(max(dot(g,keyDir),0.),6.)*edge;
  float gloss= (pane*(tile?.084:china?.61:.74)+glint*(tile?.084:.192))*(1.-isWall);
  gloss += .025*smoothstep(.51,.92,t);
  float coat=gloss*(1.-.98*lab)*smoothstep(.20,.61,length(pos));
  vec3 bounce1121 = vec3(0.);
  for(int j=0;j<6;j++){
    if(float(j)>=u_nL) break;
    vec2 v=u_L[j].xy-p;
    float d=max(length(v),.1);
    if(distance(u_L[j].xy,v_c.xy) < .55*radius) continue;
    float weight=u_L[j].z*max(dot(v/d,normal.xy),0.)/(1.+d*d/121.);
    weight*=mix(.16,1.,edge);
    bounce1121 += vec3(1.,.464,.129)*weight*(.27+.40*u_night);
  }
  float wall = mix(1.,.46+.15*side,isWall);
  vec3 faceLight = (base * key * wall + vec3(coat) + .014*isWall) *
    pow(page,vec3(2.2))*mix(1.,.74,u_night);
  float body = 1. - exp(-2.15*power);
  vec3 warm = vec3(1.,.526,.165);
  if(china) {
    vec2 inner = pos+vec2(.0,.14);
    float falloff = exp(-2.47*dot(inner,inner));
    vec3 transmitted = vec3(.79,.235,.023)+vec3(1.28,1.08,.29)*falloff;
    faceLight*=1.-.74*body;
    faceLight+=body*transmitted*(1.-.42*t-.30*isWall);
  } else {
    faceLight += warm * body*(.018 + .23*isWall + .038*t);
  }
  vec3 ink = china ? vec3(.009,.005,.004) : mix(vec3(.978,.949,.885)*mix(1.,.78,u_night),vec3(1.36,1.10,.61),body);
  vec3 surf = mix(faceLight + bounce1121,ink*(1.-.075*labInSh),lab);
  float peak=max(max(surf.r,surf.g),surf.b);
  if(peak>.85)surf=mix(surf*(1.-.0225/(peak-.70))/peak,vec3(1.),.42*(1.-exp(-.83*(peak-.85))));
  vec3 rgb = pow(clamp(surf,0.,1.),vec3(1./2.2));
  vec3 printInk = r2 > r1 ? inkOf(v_h.w) : inkOf(v_g.w);
  gl_FragColor=vec4(mix(rgb, printInk*page, rg/max(max(ac,rg),.001)),a);
  return;
}
