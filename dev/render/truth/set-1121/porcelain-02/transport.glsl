// Positive y runs down the printed page. Perturb only the actual material hit.
float paperHeight(vec2 uv){
  vec2 p=mat2(.811,.585,-.585,.811)*uv;
  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.08;
  float lay=valueNoise(v*vec2(1.82,8.4))+.86*valueNoise(uv*vec2(10.,2.5));
  return .33*valueNoise(p*1.1)+.5*valueNoise(v*4.7)+.24*lay+.24*valueNoise(p*12.)+.15*valueNoise(uv*21.);
}
float kiln(vec2 q){
  return .55*valueNoise(q*5.)+.29*valueNoise(q*13.7)+.36*valueNoise(q*32.1)+
    .28*valueNoise(q*83.)+.21*valueNoise(q*138.);
}
vec3 path(vec2 point,vec2 jitter,vec2 stratum,vec2 specSample,vec2 castSample){
  vec2 tilt=vec2(.036,tiltY);
  vec2 sheet=point+jitter;
  sheet.y=extent.y*.5+(sheet.y-extent.y*.5)*length(vec2(1.,tiltY));
  vec3 ro=vec3(sheet+tilt*94.,90.);
  vec3 rd=normalize(vec3(-tilt,-1.));
  vec3 throughput=vec3(1.),radiance=vec3(0.);
  vec3 specP=ro,specD=rd;
  float specW=0.;
  for(int branch=0;branch<2;branch++){
    for(int depth=branch;depth<4;depth++){
      float distanceToHit=1000.;
      int id=intersect(ro,rd,distanceToHit,false);
      if(id==-2){
        vec3 light=studio(rd);
        if(branch==1&&depth==1)light+=roomLight(ro,rd);
        radiance+=throughput*light;
        break;
      }
      vec3 p=ro+rd*distanceToHit;
      vec3 n=vec3(0.,0.,1.),albedo,emission=vec3(0.);
      float rough=0.,glaze=0.,ink=0.;
      if(id==-1){
        // Tooth varies the angle of incidence. Coverage varies where a
        // roller met a high point or failed to reach a hollow.
        vec2 pulpPoint=p.xy*.58;
        float fibre=paperHeight(pulpPoint);
        vec2 stepUV=vec2(.038,0.);
        vec2 dh=vec2(paperHeight(pulpPoint-stepUV)-paperHeight(pulpPoint+stepUV),
                     paperHeight(pulpPoint-stepUV.yx)-paperHeight(pulpPoint+stepUV.yx));
        n=normalize(vec3(dh*stockDepth*1.14,1.));
        vec2 uv=(p.xy+stockDepth*.078*dh)/extent;
        vec4 mark=textureLod(printInk,uv,0.);
        ink=mark.a*(1.-smoothstep(.49,.506,max(abs(uv.x-.5),abs(uv.y-.5))));
        vec3 stock=mix(vec3(.83,.696,.52),vec3(.041,.036,.031),night);
        float wet=clamp(ink*(.973+stockDepth*(.174*fibre-.03)),0.,1.);
        albedo=mix(stock,pow(mark.rgb,vec3(2.2)),wet)*(1.+stockDepth*.23*fibre);
      }else{
        vec4 k=pieces[id],st=state[id];
        bool dark=black[id]>.5, ivory=k.w==1.&&!dark;
        vec2 xy=(p.xy-k.xy)/k.z;
        vec2 q=xy+vec2(float(id)*7.42,3.14*k.w);
        n=surfaceNormal(p,k,st);
        float inset=-outline(xy,k.w);
        float sd=signedCut(xy,k,st);
        bool chip=k.z<10.;
        float top=chip?smoothstep(.03,.085,(p.z-st.x)/k.z):smoothstep(.16,.28,(p.z-st.x)/k.z);
        float cut=smoothstep(-.001,.011,sd)*top;
        float wall=(1.-smoothstep(.002,.015,abs(sd)))*top;
        float lip=1.-smoothstep(.02,.27,inset);
        float fired=kiln(q);
        // Low-amplitude waviness bends the virtual image of the room.
        vec2 wave=vec2(valueNoise(q*8.8)+.36*valueNoise(q*29.),
                       valueNoise(q.yx*7.1)+.36*valueNoise(q.yx*33.1));
        n=normalize(n+vec3(wave*(dark?.023:.038),0.));
        float view=clamp(dot(-rd,n),0.,1.);
        vec3 through=refract(rd,n,1./1.51);
        float travel=(.045+.042*lip)/max(.35,dot(-through,n));
        vec2 shifted=q+through.xy*travel;
        float grainDepth=kiln(shifted);
        vec3 base=clayPigment(k.w,palette,vec3(1.));
        if(k.w==2.)base=vec3(.015,.107,.034);
        if(!ivory)base*=vec3(.80,.77,.73);
        base*=exp(-extinction(k.w)*travel*(.75+.55*grainDepth));
        base*=max(.25,1.+(ivory?.29:1.26)*grainDepth+(ivory?.14:.56)*fired);
        float edgeFiring=smoothstep(.16,.92,lip)*(.13+.66*smoothstep(.05,.42,grainDepth));
        base=mix(base,vec3(.162,.083,.042),.27*edgeFiring);
        if(dark)base=vec3(.0044,.0035,.0032)*(1.+.53*fired);
        base*=1.-.41*lip;
        vec3 letter=ivory?vec3(.018,.012,.009):mix(vec3(.82,.67,.47),vec3(.53,.475,.38),float(dark));
        letter*=1.+.23*kiln(q*2.);
        albedo=mix(base,letter,cut)*(1.-.44*wall);
        rough=clamp((dark?.0032:.0047)+.004*fired+.003*lip+.015*wall,.0015,.033);
        glaze=.041;
        // A thin flush opal seam, with a smoked surface under the unlit glaze.
        float rimDistance=abs(inset-.101+.0035*fired);
        float slit=(1.-smoothstep(.007,.014,rimDistance))*top;
        if(dark)albedo=mix(albedo,vec3(.039,.032,.025),slit);
        if(chip){
          float line=(1.-smoothstep(.018,.034,abs(inset-.107)))*top;
          float grain=paperHeight(p.xy*.71);
          albedo=mix(mix(vec3(.93,.823,.716),vec3(.103,.091,.067),night),
            mix(vec3(.12,.089,.076),vec3(.94,.846,.739),night),max(cut,line))*(1.+.23*grain);
          glaze=0.;
          n=normalize(n+vec3(grain*.25,paperHeight(.71*p.xy+.2)*.25,0.));
        }
        if(st.y>0.){
          float power=diffuser*noteGain(st.y,noteStops+.20*night);
          float attenuation=1.-.26*wall;
          if(dark){
            // The opaque body has zero direct emission. Only the two
            // apertures are visible through the clear coat.
            float rho=clamp(.94+.22*fired+.085*grainDepth,.64,1.16);
            emission=power*attenuation*rho*(cut*inlayLight(xy)*vec3(1.,.689,.336)
              +slit*vec3(1.,.345,.035)*(.48+.32*view));
          }else{
            vec3 flux=throughClay(k.w,xy,through,max(.03,(p.z-st.x)/k.z),1.+.08*fired,view,lip,grainDepth);
            vec3 name=ivory?vec3(0.):inlayLight(xy);
            float scatter=exp(-.74*grainDepth)*(1.+.09*fired);
            emission=power*mix(flux*scatter*(ivory?.68:.37),name,cut)*(1.-.88*wall);
          }
        }
      }
      // Split the camera ray at the clear coat and trace both the reflected
      // room and the diffuse substrate. Retain secondary object intersections.
      ro=p+.016*n;
      if(depth==0&&glaze>0.){
        specD=microReflection(-rd,n,rough,specSample,glaze,specW);
        specP=ro;
        albedo*=1.-specW;
        emission*=1.-specW;
      }
      radiance+=throughput*emission;
      vec2 uv=2.*(depth==0?stratum:vec2(rand(),rand()))-1.;
      vec3 panel=windowCentre();
      vec2 halfSpan=halfSize()*panel.z;
      vec3 v=panel+vec3(halfSpan*uv,0.)-ro;
      float r=length(v),limit=r-.012;
      vec3 d=v/r;
      float cosine=max(0.,dot(n,d));
      if(cosine>0.&&intersect(ro,d,limit,true)==-2){
        float geom=4.*halfSpan.x*halfSpan.y*d.z*cosine/(pi*r*r);
          radiance+=throughput*albedo*geom*windowRadiance(uv);
      }
      for(int j=0;j<litCount;j++){
        vec2 u=fract(castSample+vec2(.394,.618)*float(j));
        radiance+=diffuser*throughput*castFrom(j,id,ro,n,albedo,ink,u);
      }
      rd=hemisphere(n);
      throughput*=albedo;
      if(max(throughput.r,max(throughput.g,throughput.b))<.002)break;
    }
    if(specW<=.0002)break;
    ro=specP;rd=specD;throughput=vec3(specW);
  }
  return radiance;
}
