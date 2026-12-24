// The body, rolled edge and letter use one face pose, independent of
// whether this strike occupied one of the six external lamp slots.
if(matId>5.5){
  float kind=v_c.z-10.;
  bool black=matId==7., pearl=matId==8., custom=matId>=9., split=matId==10., ivory=matId==6.&&kind==1.;
  bool linearLight=u_afterlight.w>.5;
  bool insetStrike=pearl&&u_afterlight.y>.5;
  float radius=13.*s/u_unit;
  vec2 pos=q/(13.*s);
  float inset=-sdp/radius;
  float lip=1.-smoothstep(.02,.27,inset);
  float roll=1.-smoothstep(0.,.59,inset);
  float z=.365+.094*(1.-dot(pos,pos))-.052*roll*roll;
  float slope=.24*roll+1.85*(1.-smoothstep(.0,.134,inset));
  vec3 normal=normalize(vec3(.188*pos+g*slope,1.));
  vec3 rd=normalize(vec3(-.036,.296,-1.));
  float view=clamp(dot(normal,-rd),0.,1.);
  vec3 r=reflect(rd,normal);
  float power=noteGain(v_i.r,noteStops());
  vec2 xy=pos*vec2(1.,-1.);
  float pxSize=1./(radius*u_dpr);
  float variance=afterVariance(normal,pxSize,lip);
  float detail=mix(1.,1.-smoothstep(.018,.097,pxSize),u_afterlight.z);
  float fired=mnoise(loc*.89+seed)-.5;
  float grain=(mnoise(loc*3.23+seed)-.5)*detail;
  float col=kind==0.?0.:kind==2.?1.:kind==1.?2.:3.;
  vec2 tile=vec2(col,2.*u_night+(custom?5.:pearl?4.:black?1.:0.));
  vec2 room=(u_vp.z>.5 ? pg/u_vp.zw : pg/u_size)-.5;
  vec2 panel=mix(vec2(-.74,.83),vec2(-.95,.71),u_night);
  vec2 extent=u_vp.z>.5 ? u_vp.zw : u_size;
  float distanceToPanel=max(245.,3.1*max(extent.x,extent.y));
  panel-=u_finish.z*room*extent*vec2(1.,-1.)/distanceToPanel;
  // Glaze follows the distant softbox and moves with the lifted blank.
  // The projected page lamp lights the cut and the fine relief separately.
  vec2 drift=mix(vec2(.04,-.055),-.06*panel*vec2(1.,-1.),u_finish.z);
  vec2 offset=(room*.10+drift*v_i.b/radius+vec2(fired,grain)*.021)*(1.-lip);
  float edgeLimit=linearLight?.46875:.472;
  vec2 atlas=(tile+.5+clamp((xy+offset)*(13./32.),vec2(-edgeLimit),vec2(edgeLimit)))*vec2(.25,.125);
  // Bias just the baked shoulder when its angular footprint is unresolved.
  // The separate mask reads above keep type and narrow rings at full size.
  float bias=.5*log2(1.+8.*variance);
  vec3 coat=texture2D(u_glaze,atlas,bias).rgb;
  vec3 base=linearLight?(exp2(coat*log2(321.))-1.)/64.:pow(coat,vec3(2.2));
  base*=1.+(.16*fired+.10*grain)*(1.-smoothstep(.08,.4,base.r));
  base*=1.-.57*isWall;
  float top=1.-isWall;
  float air=clamp(v_i.b/radius,0.,1.);
  float fresnel=.041+.959*pow(1.-view,5.);
  // The bake includes incident room and its Fresnel loss. Only perturb
  // its orientation, never add a second directional key or room lobe.
  float delta=dot(normal.xy,L.xy-normalize(vec3(panel,1.)).xy);
  base*=1.+u_finish.z*clamp(delta*.25-.055*air*lip,-.17,.17);
  float bodyY=dot(base,afterWeights);
  // Pair each night tone alternative with a lighter jade under the same
  // clear coat. Retain the baked window and raise the inlaid name with it.
  bool nightJade=matId==6.&&kind==2.&&u_night>.5&&max(u_finish.y,u_finish.w)>.5;
  if(nightJade)base*=1.+1.38*(1.-smoothstep(.036,.17,bodyY));
  vec3 pigment=v_f.rgb;
  if(split){
    float axis=v_k.w>1.5?-pos.y:pos.x*v_k.w;
    pigment=mix(v_f.rgb,v_k.rgb,smoothstep(-.57*pxSize,.57*pxSize,axis));
  }
  if(custom){
    float glare=smoothstep(mix(.52,.34,u_night),mix(.77,.64,u_night),bodyY);
    vec3 dye=clamp(pigment*1.25,vec3(.022),vec3(1.2));
    base=mix(base*dye,base,glare);
  }else if(pearl){
    float bw=max(1.14*pxSize,v_k.w);
    float edge=1.-smoothstep(bw-.54*pxSize,bw+.54*pxSize,inset);
    bool ruled=v_k.w>.12;
    float smoke=ruled?0.:u_finish.x*u_night;
    vec3 band=ruled?v_k.rgb:mix(vec3(.031,.032,.034),vec3(.39,.34,.27),u_night);
    vec2 key=normalize(mix(normalize(vec2(-.74,.83)),ld,u_finish.z));
    float sky=clamp(.5+.5*dot(g,key),0.,1.);
    float crown=clamp(inset/bw,0.,1.);
    float bevel=4.*crown*(1.-crown);
    float grainMetal=1.+.17*fired+.064*grain;
    float strip=exp(-66.*(crown-.61)*(crown-.61));
    float softbox=afterSpec(sky,9.,variance)*strip+.11*afterSpec(1.-sky,9.,variance)*bevel;
    vec3 rim=band*grainMetal*(.097+.44*bevel+.51*sky*sky)*mix(1.,.61,u_night);
    rim+=mix(vec3(.44,.5,.56),vec3(.46,.32,.18),u_night)*softbox;
    rim+=max(base-mix(vec3(.61),vec3(.13),u_night),vec3(0.))*1.35;
    float silver=exp(-pow(abs(crown-.20)/max(.075,.33*pxSize/bw),2.));
    rim+=vec3(.097,.088,.076)*silver*(.18+.82*sky)*grainMetal*detail;
    rim*=1.-.80*isWall;
    float shine=smoothstep(mix(.58,.22,u_night),mix(.85,.57,u_night),bodyY);
    base=mix(base,rim,edge*(1.-.29*shine)*.96);
    base*=1.-.34*exp(-1120.*(inset-bw)*(inset-bw))*(1.-shine)*detail;
    base+=vec3(.083,.086,.089)*exp(-580.*(inset-bw-.052)*(inset-bw-.052))*(1.-shine)*detail;
    float film=(mnoise(loc*.31+seed)-.5)*.19;
    base*=1.+vec3(film,.12*film,-film)*(1.-shine);
    // Deeper smoke absorbs under the glaze. The clear window and intentional
    // comparison bands stay distinct from the secondary note's pigment.
    base*=1.-smoke*(1.-shine)*(.74-.26*edge);
  }
  if(black&&u_finish.y>.5&&u_night>.5){
    float toward=clamp(.5+.5*dot(g,ld),0.,1.);
    float bevel=(1.-smoothstep(.04,.23,inset))*smoothstep(-.06,.06,inset);
    base=mix(base,vec3(.31,.274,.231),bevel*(.37+.44*toward)*top);
  }
  float altitude=z+v_i.b/radius;
  afterNeighbour(base,v_g,pos,r,lip,altitude,pxSize,variance,panel);
  afterNeighbour(base,v_h,pos,r,lip,altitude,pxSize,variance,panel);
  vec3 bounce=vec3(0.);
  for(int j=0;j<6;j++){
    if(float(j)>=u_nL)break;
    float visible=mod(floor((v_i.g+.5)/exp2(3.*float(j))),8.)/7.;
    if(visible<.01)continue;
    vec2 v=u_L[j].xy-p;
    float d=max(.1,length(v));
    float dx=max(.06,d/radius-.92);
    float dz=(u_L[j].w/u_unit-v_i.b)/radius+.16-max(.13,z-.135*lip);
    vec3 ray=normalize(vec3(v/d*dx,dz));
    float gap2=dx*dx+dz*dz;
    float facing=max(0.,dot(normal,ray));
    float area=.145*inversesqrt((gap2+.19)*(gap2+1.));
    float reflected=afterSpec(dot(ray,r),16.,variance);
    float width=max(.014,.64*pxSize);
    float streak=1.-smoothstep(.0,width,abs(inset-.037));
    float exposed=(.27*(1.-smoothstep(.012,.17,inset))+.89*streak)*mix(1.,.43,u_night);
    vec3 response=.68*base+vec3(.11+.19*facing*facing+.21*reflected);
    if(linearLight){
      vec3 diffuse=min(base,vec3(.85))*.68+vec3(.11);
      response=mix(diffuse,vec3(.19*facing*facing+.9*reflected),fresnel);
    }
    bounce+=visible*u_LC[j]*noteGain(u_L[j].z,noteStops())*response*area*exposed*facing*(1.-smoothstep(3.4,4.8,d/radius));
    // Two samples on the exposed string, weighted toward the receiver.
    // The same sector visibility that blocks the foot blocks its return.
    if(u_inkLight>.5 && inset<.18 && abs(v.x)<4.*radius){
      vec2 sampleAt=u_L[j].xy-vec2(sign(v.x)*1.38*radius,0.);
      vec2 tap=sampleAt*u_dpr/u_res;
      vec2 stepX=vec2(.15*radius*u_dpr/u_res.x,0.);
      float pigmentMask=.5*(texture2D(u_print,tap-stepX).a+texture2D(u_print,tap+stepX).a);
      vec2 delta=(sampleAt-p)/radius;
      vec3 rayInk=vec3(delta,-altitude);
      float facingInk=max(0.,dot(normal,normalize(rayInk)));
      float falloff=1./(.55+dot(rayInk,rayInk));
      bounce+=.13*visible*pigmentMask*u_LC[j]*u_L[j].z*falloff*facingInk*lip*(1.-labSeam);
    }
  }
  float slit=0.;
  vec3 flux=vec3(0.);
  float density=clamp(.94+.22*fired+.085*grain,.64,1.16);
  if(black){
    slit=afterSlit(inset,pxSize,fired,0.)*top;
    base+=slit*vec3(.026,.021,.016)*mix(1.,.48,u_night);
    flux=slit*vec3(1.,.345,.035)*(.48+.32*view)*density;
  }else if(insetStrike){
    float offsetIn=v_k.w>.12?v_k.w-.05:0.;
    slit=afterSlit(inset,pxSize,fired,offsetIn)*top;
    flux=slit*vec3(1.,.395,.052)*(.62+.20*view)*density*(1.-labSeam);
  }else if((pearl||custom)&&power>0.){
    float center=exp(-2.54*dot(pos,pos));
    float seam=exp(-133.*(inset-.145)*(inset-.145));
    vec3 source=custom?(.075+.83*pigment):vec3(1.,.57,.188);
    flux=source*(.085+.39*center+.30*seam)*density*top*(1.-.84*labSeam);
    if(pearl)flux*=mix(1.,.106,u_night);
  }else if(power>0.){
    vec3 through=refract(rd,normal,1./1.51)*vec3(1.,-1.,1.);
    flux=throughClay(kind,xy,through,max(.03,z),1.+.08*fired,view,lip,grain);
    flux*=exp(-.31*grain)*(1.+.09*fired)*(ivory?.68:.31)*(1.-.91*labSeam)*top;
  }

  vec3 letter=ivory?vec3(.018,.012,.009):black?vec3(.53,.475,.38):vec3(.82,.67,.47);
  letter*=mix(vec3(.85,.81,.76),vec3(.69,.56,.43),u_night)*(1.+.12*grain);
  if(nightJade)letter*=1.32;
  vec3 transmitted=ivory?vec3(0.):inlayLight(xy);
  if(black) transmitted*=vec3(1.,.689,.336)*density;
  if(pearl){
    letter=mix(vec3(.012,.014,.018),vec3(.76,.694,.54),u_night);
    if(v_k.w>.12)letter=mix(letter,v_k.rgb*mix(.23,1.,u_night),.42);
    else letter*=1.-.61*u_night*u_finish.x;
    transmitted=u_night*inlayLight(xy);
    // Amber under a dark day cut, warm white through the pale night cut.
    // Limit the day return so even a hard strike keeps the letter dark.
    if(insetStrike) transmitted=mix(vec3(.049,.015,.002)/(1.+.55*power),inlayLight(xy),u_night);
  }else if(custom){
    float white=split?1.-step(.255,dot(pigment,afterWeights)):step(.42,dot(v_k.rgb,afterWeights));
    letter=mix(vec3(.015,.011,.009),vec3(.84,.74,.59),white);
    transmitted=white*inlayLight(xy);
  }
  float cut=lab;
  float groove=clamp(mDn-mUp,0.,1.)*(1.-lab);
  float glint=clamp(mUp-mDn,0.,1.)*(1.-lab);
  vec3 substrate=base*(1.-.61*groove-.22*labSeam)+vec3(.165,.146,.123)*glint;
  float tooth=clamp(dot(lg,ld),-1.,1.);
  substrate+=vec3(.29,.25,.21)*max(tooth,0.)*(1.-lab)*mix(.78,.39,u_night);
  float penumbra=black?labSeam*(1.-cut)+.3*exp(-1250.*(inset-.101)*(inset-.101))*(1.-slit):0.;
  vec3 rgb;
  if(linearLight){
    // Each *covered* sample is developed exactly once. Surface coverage
    // is composited afterwards, preserving the openings in a B or flat.
    vec3 incident=substrate+bounce+power*flux*(1.-fresnel);
    incident+=vec3(.026,.013,.006)*power*penumbra*top;
    vec3 engraving=(letter+power*transmitted*(1.-fresnel))*(1.-.18*labInSh);
    engraving*=1.-.16*labInSh/(1.+power);
    engraving+=vec3(.065,.057,.048)*max(-tooth,0.)/(1.+power);
    rgb=mix(afterlightDisplay(incident,u_night),afterlightDisplay(engraving,u_night),cut);
  }else{
    // Developed-atlas control, including Preview 2's display-space delta.
    float ev=mix(.06,-.09,u_night);
    vec3 inscription=develop((letter+power*transmitted)*(1.-.18*labInSh),ev);
    inscription*=1.-.16*labInSh/(1.+power);
    inscription+=vec3(.102,.094,.082)*max(-tooth,0.)/(1.+power);
    vec3 extra=bounce+power*flux;
    rgb=pow(max(substrate,vec3(0.)),vec3(1./2.2));
    rgb+=develop(substrate+extra,ev)-develop(substrate,ev);
    rgb=mix(rgb,inscription,cut);
    rgb+=vec3(.041,.025,.012)*power*penumbra*top;
  }
  vec3 printInk=r2>r1?inkOf(v_h.w):inkOf(v_g.w);
  vec3 page=u_vp.z>.5?max(pageLight(pg),vec3(.82,.79,.76)):vec3(1.);
  gl_FragColor=vec4(mix(rgb,printInk*page,rg/max(max(ac,rg),.001)),a);
  return;
}
