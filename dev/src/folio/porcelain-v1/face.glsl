// 1121. Keep the optical edge on the face, outside the label. Local
// coordinates keep the satin grain fixed to the piece while it travels.
if (matId > 5.5) {
  float kind = v_c.z - 10.;
  bool darkPigment = kind!=1.;
  float power = v_i.r;
  float radius = 13. * s / u_unit;
  vec2 pos = q / (13. * s);
  float dist = max(0., -sdp / radius);
  float shoulder = .27;
  float t = 1. - smoothstep(.0, shoulder, dist);
  float slope = t * (1.08 - .29*t);
  float grit = mnoise(loc * 5.7 + seed) - .5;
  float crown = .300;
  // Bend the polished shoulder gradually so the window survives at 20 px.
  if(kind!=1.)slope+=.14*(1.-smoothstep(.0,.40,dist))*(1.-t);
  vec3 normal = normalize(vec3(g * slope + pos * crown, sqrt(max(.04,1.-slope*slope))));
  normal = normalize(mix(normal, vec3(g*.95,.28), isWall));
  vec3 page = u_vp.z > .5 ? pageLight(pg) : vec3(1);
  page = max(page,vec3(.82,.79,.76));
  vec2 size=u_vp.z>.5?u_vp.zw:u_size;
  float height=max(245.,3.1*max(size.x,size.y));
  vec2 centre=mix(vec2(-.565,.673),vec2(-.61,.67),u_night)+(.5*size-pg)*vec2(1.,-1.)/height;
  vec3 lampDir=normalize(vec3(centre,1.));
  float side = dot(normal.xy,lampDir.xy);
  float key = clamp(.41 + .59*normal.z + .61*side, .32, 1.28);
  vec3 base = pigment(kind);
  base*=exp(-extinction(kind)*(.014+.07*t))*(1.-.08*t);
  base *= (1.+grit*.036) * (1.-.27*t);
  // A broad rectangular window reflected in the curved edge, softened by finish.
  vec3 r = reflect(normalize(vec3(-.057,.153,-1.)),normal);
  vec2 uvLight=(r.xy/max(.13,r.z)-centre)*vec2(1.,-1.)/
      mix(vec2(.418,.279),vec2(.46,.353),u_night);
  float pane=1.-smoothstep(.69,1.16,max(abs(uvLight.x),abs(uvLight.y)));
  float seam=smoothstep(.018,.22,abs(uvLight.x+.42))*smoothstep(.025,.25,abs(uvLight.y-.32));
  float view=clamp(dot(normal,normalize(vec3(.057,-.153,1.))),0.,1.);
  float fresnel=.041+.959*pow(1.-view,5.);
  float gloss=pane*mix(.51,1.,seam)*(.8-.28*uvLight.y+1.04*exp(-dot(uvLight,uvLight)*3.2))
             *fresnel*15.*smoothstep(.07,.43,r.z)*(1.-isWall);
  if(u_night>.5){
    float radius2=dot(uvLight,uvLight);
    float disk=(1.-smoothstep(.37,1.18,radius2))*(.48+.84*exp(-2.5*radius2)+1.52*exp(-18.*radius2));
    gloss=disk*fresnel*15.*smoothstep(.07,.43,r.z)*(1.-isWall);
    page=max(page,vec3(.956,.942,.925));
  }
  gloss+=fresnel*mix(.15,.065,u_night)*smoothstep(.05,.68,-r.z);
  float coat=1.32*gloss*(1.-.98*lab)*smoothstep(.20,.61,length(pos));
  vec3 bounce = vec3(0.);
  for(int j=0;j<6;j++){
    if(float(j)>=u_nL) break;
    vec2 v=u_L[j].xy-p;
    float d=max(length(v),.1);
    if(distance(u_L[j].xy,v_c.xy) < .55*radius) continue;
    float lift=max(.01,u_L[j].w/u_unit);
    // Fast projected side and broad coat plus a narrower reflected streak.
    float visible=mod(floor(v_i.g/exp2(float(j))),2.);
    if(visible>.5){
      float dx=max(.06,d/radius-.93);
      float dz=(lift-v_i.b)/radius+.16-max(.13,.474-.159*dot(pos,pos)-.14*t);
      vec3 ray=normalize(vec3(v/d*dx,dz));
      float gap2=dx*dx+dz*dz;
      float facing=max(0.,dot(normal,ray));
      float area=.145*inversesqrt((gap2+.19)*(gap2+1.));
      float coatCatch=pow(max(0.,dot(ray,r)),16.);
      float exposed=1.-smoothstep(.04,.51,dist);
      vec3 response=.68*base+vec3(.11+.19*facing*facing+.21*coatCatch);
      float amp=noteGain(u_L[j].z,noteStops());
      bounce+=u_LC[j]*amp*response*area*exposed*facing*(1.-smoothstep(3.4,4.8,d/radius));
    }
  }
  float wall = mix(1.,.46+.15*side,isWall);
  vec3 faceLight = (base * key * wall + coat*mix(vec3(1.,.98,.96),vec3(1.,.78,.54),u_night) + .014*isWall) *
    pow(page,vec3(2.2))*mix(1.,.74,u_night);
  if(u_night>.5){
    float fill=smoothstep(.75,.93,r.x)*(1.-smoothstep(.25,.63,abs(r.y+.06)));
    faceLight+=vec3(.75,.94,1.32)*fresnel*fill+base*vec3(.087,.116,.178)*wall;
  }
  float body=noteGain(power,noteStops());
  float patina=mnoise(loc*1.85+seed)-.5;
  faceLight*=mix((darkPigment?.76:.81)*mix(1.,darkPigment?.76:.81,u_night)*(1.+.09*patina-.13*t),1.,clamp(coat*2.,0.,1.));

  if(power>0.){
    vec3 viewRay=normalize(vec3(-.057,-.153,-1.));
    vec3 topN=normal*vec3(1.,-1.,1.);
    vec3 internalRay=refract(viewRay,topN,1./1.51);
    float facing=clamp(dot(-viewRay,topN),0.,1.);
    float thick=max(.08,.315+.159*(1.-dot(pos,pos))-.11*t);
    vec2 xy=pos*vec2(1.,-1.);
    vec3 flux=throughClay(kind,xy,internalRay,thick,1.+.11*patina,facing,t,grit);
    if(darkPigment){
      float lip=smoothstep(.035,.71,max(max(mL,mR),max(mUp,mDn)));
      flux*=(1.-.95*lip)*mix(.48,1.,smoothstep(.23,.62,length(pos)));
    }
    faceLight+=body*flux*(1.-.74*isWall);
  }
  float innerWall=clamp(lab-mUp,0.,1.);
  float opposite=clamp(mUp-mDn,0.,1.)*(1.-lab);
  float topShadow=clamp(mDn-mUp,0.,1.)*(1.-lab);
  vec3 ink=darkPigment?vec3(.971,.875,.746)*mix(.84,.54,u_night):vec3(.007,.004,.003);
  if(u_night>.5)ink=darkPigment?vec3(.751,.709,.649):ink*.64;
  if(darkPigment)ink+=body*inlayLight(pos);
  vec3 rimLight=faceLight*(1.-.41*topShadow)+vec3(.092,.076,.053)*opposite;
  vec3 surf=mix(rimLight+bounce,ink*(1.-.22*innerWall),darkPigment&&body>0.?smoothstep(.07,.92,lab):lab);
  vec3 rgb=develop(surf,0.);
  vec3 printInk = r2 > r1 ? inkOf(v_h.w) : inkOf(v_g.w);
  gl_FragColor=vec4(mix(rgb, printInk*page, rg/max(max(ac,rg),.001)),a);
  return;
}
