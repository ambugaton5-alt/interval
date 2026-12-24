// Studio 02. The atlas holds the camera's first look at each blank
// material. The name, exposure change, reflection of other lamps and
// amber inlay are evaluated at the current pose. Positive y points up.
if(matId>5.5){
  float kind=v_c.z-10.;
  bool black=matId>6.5, ivory=!black&&kind==1.;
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
  float fired=mnoise(loc*.89+seed)-.5;
  float grain=mnoise(loc*3.23+seed)-.5;
  float col=kind==0.?0.:kind==2.?1.:kind==1.?2.:3.;
  vec2 tile=vec2(col,2.*u_night+(black?1.:0.));
  // Keep each foot inside its gutter. A small parallax across the page
  // breaks up repeats of the window without letting it crawl off the lip.
  vec2 room=(u_vp.z>.5 ? pg/u_vp.zw : pg/u_size)-.5;
  vec2 offset=(room*.10+vec2(fired,grain)*.021)*(1.-lip);
  vec2 atlas=(tile+.5+clamp((xy+offset)*(13./32.),vec2(-.472),vec2(.472)))*.25;
  vec3 coat=texture2D(u_glaze,atlas).rgb;
  vec3 base=pow(coat,vec3(2.2));
  base*=1.+(.16*fired+.10*grain)*(1.-smoothstep(.08,.4,base.r));
  base*=1.-.57*isWall;
  vec3 bounce=vec3(0.);
  for(int j=0;j<6;j++){
    if(float(j)>=u_nL)break;
    // One bit for every clear path. Lamp slots can reorder independently
    // of the face clock and a third, unlit piece can occlude this path.
    if(mod(floor(v_i.g/exp2(float(j))),2.)<.5)continue;
    vec2 v=u_L[j].xy-p;
    float d=max(.1,length(v));
    float dx=max(.06,d/radius-.92);
    float dz=(u_L[j].w/u_unit-v_i.b)/radius+.16-max(.13,z-.135*lip);
    vec3 ray=normalize(vec3(v/d*dx,dz));
    float gap2=dx*dx+dz*dz;
    float facing=max(0.,dot(normal,ray));
    float area=.145*inversesqrt((gap2+.19)*(gap2+1.));
    float reflected=pow(max(0.,dot(ray,r)),16.);
    // The strongest return is the narrow line on the rolled shoulder.
    // The dark room has less ambient fill, so less energy reads clearly.
    float width=max(.014,.64*pxSize);
    float streak=1.-smoothstep(.0,width,abs(inset-.037));
    float exposed=(.27*(1.-smoothstep(.012,.17,inset))+.89*streak)*mix(1.,.43,u_night);
    vec3 response=.68*base+vec3(.11+.19*facing*facing+.21*reflected);
    bounce+=u_LC[j]*noteGain(u_L[j].z,noteStops())*response*area*exposed*facing*(1.-smoothstep(3.4,4.8,d/radius));
  }
  float top=1.-isWall;
  float slit=0.;
  vec3 flux=vec3(0.);
  float density=clamp(.94+.22*fired+.085*grain,.64,1.16);
  if(black){
    // A flush opal channel in black clay. Integrate the slit over one
    // device pixel and give it a one-pixel floor on a small neck.
    float halfWidth=max(.0105,.55*pxSize);
    float mid=max(.101,1.48*pxSize);
    float d=abs(inset-mid+.0035*fired);
    slit=clamp((halfWidth-d)/pxSize+.5,0.,1.)*top;
    // Keep the photographed specular reflection on top of the inlay.
    base+=slit*vec3(.026,.021,.016)*mix(1.,.48,u_night);
    flux=slit*vec3(1.,.345,.035)*(.48+.32*view)*density;
  }else if(power>0.){
    vec3 through=refract(rd,normal,1./1.51)*vec3(1.,-1.,1.);
    flux=throughClay(kind,xy,through,max(.03,z),1.+.08*fired,view,lip,grain);
    flux*=exp(-.31*grain)*(1.+.09*fired)*(ivory?.68:.31)*(1.-.91*labSeam)*top;
  }
  // Use the real mask, including accidentals, intervals and double digits.
  // Apply coverage *after* development to avoid filling the counters of B.
  vec3 letter=ivory?vec3(.018,.012,.009):black?vec3(.53,.475,.38):vec3(.82,.67,.47);
  letter*=mix(vec3(.85,.81,.76),vec3(.69,.56,.43),u_night)*(1.+.12*grain);
  vec3 transmitted=ivory?vec3(0.):inlayLight(xy);
  if(black) transmitted*=vec3(1.,.689,.336)*density;
  float cut=lab;
  float groove=clamp(mDn-mUp,0.,1.)*(1.-lab);
  float glint=clamp(mUp-mDn,0.,1.)*(1.-lab);
  float ev=mix(.06,-.09,u_night);
  vec3 inscription=develop((letter+power*transmitted)*(1.-.18*labInSh),ev);
  // Preserve the baked film shoulder at rest. Only develop the change
  // from live incident radiance and a fine return on the engraved edge.
  vec3 substrate=base*(1.-.61*groove-.22*labSeam)+vec3(.165,.146,.123)*glint;
  vec3 extra=bounce+power*flux;
  vec3 rgb=pow(max(substrate,vec3(0.)),vec3(1./2.2));
  rgb+=develop(substrate+extra,ev)-develop(substrate,ev);
  rgb=mix(rgb,inscription,cut);
  if(black){
    // Small lens return, confined to the neighbouring material. No
    // illumination of the rest of the body from the underside.
    float penumbra=labSeam*(1.-cut)+.3*exp(-1250.*(inset-.101)*(inset-.101))*(1.-slit);
    rgb+=vec3(.041,.025,.012)*power*penumbra*top;
  }
  vec3 printInk=r2>r1?inkOf(v_h.w):inkOf(v_g.w);
  vec3 page=u_vp.z>.5?max(pageLight(pg),vec3(.82,.79,.76)):vec3(1.);
  gl_FragColor=vec4(mix(rgb,printInk*page,rg/max(max(ac,rg),.001)),a);
  return;
}
