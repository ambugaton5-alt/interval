  // An outline is a strip of darker clay under the same glaze. Preserve
  // the measured comparison colour and handedness of a two-dye blank.
  float lum=dot(base,vec3(.213,.715,.072));
  vec3 pigment=v_f.rgb;
  if(split){
    float axis=v_k.w>1.5?-pos.y:pos.x*v_k.w;
    pigment=mix(v_f.rgb,v_k.rgb,smoothstep(-.57*pxSize,.57*pxSize,axis));
  }
  if(custom){
    float glare=smoothstep(mix(.52,.34,u_night),mix(.77,.64,u_night),lum);
    vec3 dye=clamp(pigment*1.25,vec3(.022),vec3(1.2));
    base=mix(base*dye,base,glare);
  }else if(pearl){
    float bw=max(1.14*pxSize,v_k.w);
    float edge=1.-smoothstep(bw-.54*pxSize,bw+.54*pxSize,inset);
    // Dark graphite foot in daylight, a pale bead under the night lamp.
    vec3 band=v_k.w>.12?v_k.rgb:mix(vec3(.031,.032,.034),vec3(.39,.34,.27),u_night);
    float sky=clamp(.5+.5*dot(g,normalize(vec2(-.74,.83))),0.,1.);
    float crown=clamp(inset/bw,0.,1.);
    float bevel=4.*crown*(1.-crown);
    float grainMetal=1.+.17*fired+.064*grain;
    float strip=exp(-66.*(crown-.61)*(crown-.61));
    float softbox=pow(sky,9.)*strip+.11*pow(1.-sky,9.)*bevel;
    vec3 rim=band*grainMetal*(.097+.44*bevel+.51*sky*sky)*mix(1.,.61,u_night);
    rim+=mix(vec3(.44,.5,.56),vec3(.46,.32,.18),u_night)*softbox;
    // Continue the HDR window across the inlaid strip, including the
    // mullion. Avoid clipping it at the pigment boundary.
    rim+=max(base-mix(vec3(.61),vec3(.13),u_night),vec3(0.))*1.35;
    float silver=exp(-pow(abs(crown-.20)/max(.075,.33*pxSize/bw),2.));
    rim+=vec3(.097,.088,.076)*silver*(.18+.82*sky)*grainMetal;
    rim*=1.-.80*isWall;
    float shine=smoothstep(mix(.58,.22,u_night),mix(.85,.57,u_night),lum);
    base=mix(base,rim,edge*(1.-.29*shine)*.96);
    base*=1.-.34*exp(-1120.*(inset-bw)*(inset-bw))*(1.-shine);
    base+=vec3(.083,.086,.089)*exp(-580.*(inset-bw-.052)*(inset-bw-.052))*(1.-shine);
    // Minute pearly shifts follow the fired grain, including in the shadow.
    float film=(mnoise(loc*.31+seed)-.5)*.19;
    base*=1.+vec3(film,.12*film,-film)*(1.-shine);
  }
  float altitude=z+v_i.b/radius;
  neighbour(base,v_g,pos,r,lip,altitude,pxSize);
  neighbour(base,v_h,pos,r,lip,altitude,pxSize);
