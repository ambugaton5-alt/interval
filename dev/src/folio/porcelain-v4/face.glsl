// Keep the room reflected in quiet pieces. Lift the night key on
  // glazed chord tones and let smoked scale markers recede into shadow.
  float top=1.-isWall;
  float skyLight=.5+.5*dot(g,normalize(vec2(-.74,.83)));
  float roomFill=top*(1.-smoothstep(.18,.54,lum));
  if(black){
    base+=u_night*roomFill*vec3(.064,.056,.052)*(.8+.33*pos.y+.16*fired+.045*grain);
  }else if(pearl && v_k.w<=.12){
    base*=1.-.56*u_night*roomFill;
  }else if(!custom && !ivory){
    vec3 fill=kind==2.?vec3(.009,.094,.042):kind==0.?vec3(.19,.037,.014):vec3(.028,.045,.13);
    base+=u_night*roomFill*fill*(.87+.39*pos.y+.2*fired)*(1.-.53*lip);
  }

  float altitude=z+v_i.b/radius;
  neighbour(base,v_g,pos,r,lip,altitude,pxSize);
  neighbour(base,v_h,pos,r,lip,altitude,pxSize);
  vec3 incoming=receive(p,normal,r,g,altitude*radius,inset,pxSize,base);

  // Cast opal set just below the crown. Integrate the aperture across
  // one pixel. Preserve the outside colour band of a comparison piece.
  float halfWidth=max(.027,.98*pxSize);
  float mid=max(pearl && v_k.w>.12?v_k.w+.048:.127,1.72*pxSize);
  float d=abs(inset-mid+.0025*fired);
  float slit=clamp((halfWidth-d)/pxSize+.5,0.,1.)*top;
  float recess=1.-smoothstep(.0,max(.026,.79*pxSize),abs(d-halfWidth-.019));
  float catchLight=pow(skyLight,5.)*(.67+.33*view);
  float polish=1.-smoothstep(.0,max(.017,.63*pxSize),abs(inset-.036));
  float bezel=pearl && v_k.w>.12?.19:1.;
  base*=1.-.32*recess*top*bezel;
  base+=top*polish*bezel*(.011+.18*catchLight)*mix(vec3(1.,.95,.89),vec3(.92,.68,.44),u_night);
  base=mix(base,.61*base+vec3(.043,.039,.035)+.062*catchLight,slit*.68*bezel);

  // Same spectrum for the inlaid glyph, rim, side wall and both casts.
  vec3 lamp=v_f.rgb;
  if(custom) lamp=.14+.86*v_f.rgb/max(.025,max(v_f.r,max(v_f.g,v_f.b)));
  float drive=power/(power+.17);
  float density=clamp(.96+.127*fired+.048*grain,.72,1.14);
  float pale=ivory || (pearl && u_night<.5) ? 1. : custom?smoothstep(.21,.52,dot(base,vec3(.213,.715,.072))):0.;
  vec3 letter=ivory?vec3(.018,.012,.009):black?vec3(.53,.475,.38):vec3(.82,.67,.47);
  letter*=mix(vec3(.85,.81,.76),vec3(.69,.56,.43),u_night)*(1.+.12*grain);
  if(pearl){
    letter=mix(vec3(.012,.014,.018),vec3(.46,.42,.345),u_night);
    if(v_k.w>.12)letter=mix(letter,v_k.rgb*mix(.23,1.,u_night),.42);
  }else if(custom){
    float white=split?1.-step(.255,dot(pigment,vec3(.213,.715,.072))):step(.42,dot(v_k.rgb,vec3(.213,.715,.072)));
    letter=mix(vec3(.015,.011,.009),vec3(.84,.74,.59),white);
  }else if(!ivory){
    letter=mix(letter,vec3(.93,.844,.714)*(1.+.066*grain),u_night);
  }

  // Engrave from the real alpha mask. Sample the same physical radius at
  // every zoom, so an accidental, a numeral or a split role also radiates.
  float nearGlyph=.25*(mUp+mDn+mL+mR);
  float soft=texture2D(u_scatter,uv).b*top*smoothstep(.1,.32,inset);
  float well=1.-exp(-5.4*soft-10.*nearGlyph);
  float groove=clamp(mDn-mUp,0.,1.)*(1.-lab);
  float tooth=clamp(dot(lg,ld),-1.,1.);
  vec3 substrate=base*(1.-.57*groove-.29*labSeam);
  substrate+=vec3(.23,.21,.19)*max(tooth,0.)*(1.-lab)*mix(.81,.45,u_night)*(1.-drive);

  // The dark bed of the inlay stays visible through the white glaze.
  // Only the local cut and its bevel deepen, leaving the body porcelain.
  float cradle=exp(-84.*d*d);
  substrate*=1.-pale*drive*max(well,.94*cradle);
  // A pale glaze transmits the cooler part of the source through the
  // lining. Keep a narrow, darker bevel immediately under the letter.
  vec3 lining=lamp*lamp;
  substrate+=pale*drive*well*lining*.084;
  float ev=mix(.06,-.09,u_night);
  vec3 rest=pow(max(substrate,vec3(0.)),vec3(1./2.2));
  vec3 extra=incoming;
  if(power>.0){
    float scatter=exp(-14.*d);
    float sheath=exp(-35.*d);
    float diffusion=top*(.092*scatter+.092*sheath)+.042*isWall;
    diffusion+=(.083*nearGlyph+.108*soft)*mix(1.,.29,pale);
    extra+=lamp*power*diffusion*density;
    extra+=lining*power*pale*(.19*soft*soft+.073*nearGlyph+.026*cradle);
  }
  // Develop the combined radiance only once. The atlas already includes
  // the response of the camera at rest. Retain its original highlights
  // as the exposure returns to zero.
  float amount=max(extra.r,max(extra.g,extra.b));
  vec3 rgb=rest;
  if(amount>.0) {
    rgb=develop(substrate+extra,ev)+(rest-develop(substrate,ev))/(1.+9.*amount);
  }
  // Scattered phosphor light makes the hot centre of an aperture whiter
  // than its coloured skirts, even during a gentle strike.
  vec3 emitter=(lamp+.081)*power*density*(1.+.74/(1.+power));
  float radial=clamp(d/halfWidth,0.,1.);
  vec3 ring=develop(.038+substrate*.34+emitter*(.88+.29*view-.32*radial*radial),ev);
  rgb=mix(rgb,ring,slit*min(1.,power*2.6));
  vec3 inscription=develop(letter*(1.-.18*labInSh)*(1.-.89*drive)+emitter*(.91+.18*nearGlyph),ev);
  inscription*=1.-.16*labInSh*(1.-drive);
  inscription+=vec3(.102,.094,.082)*max(-tooth,0.)*(1.-drive);
  // Coverage last keeps the counters of B and the gaps of a sharp open.
  rgb=mix(rgb,inscription,lab);
