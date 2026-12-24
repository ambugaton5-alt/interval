      // Share a single visibility query in the compiled program. Still
      // trace every source, including the projector in guided studies.
      vec3 roomGain=target.z>0.?ambient():vec3(1.);
      for(int light=0;light<roomLights+2*litCount;light++){
        vec3 d,incident,lightValue;
        float limit,lightPDF;
        // A disk samples free space. A side ray must meet its own guide
        // first. Carry that distinction through the common intersection.
        int expected=-2;
        if(light>=roomLights){
          int j=(light-roomLights)/2;
          vec2 u=fract(castSample+lampPhase[j]);
          vec4 shadow;
          if((light-roomLights)%2==0){
            incident=castFrom(j,id,ro,n,albedo,ink,u,shadow);
          }else{
            incident=sideCast(j,id,ro,n,-rd,albedo,rough,glaze*(1.-matte),u,shadow);
            expected=emitters[j];
          }
          if(!any(greaterThan(incident,vec3(0.))))continue;
          incident*=diffuser;
          limit=shadow.w;
          d=shadow.xyz;
        }else if(light==0){
          vec3 axisLight=normalize(vec3(keySide,-.89,.93));
          vec3 side=normalize(cross(axisLight,vec3(0.,0.,1.)));
          vec2 disk=stripSample(uv);
          float axial=sqrt(1.-dot(disk,disk));
          d=axisLight*axial+side*disk.x+cross(side,axisLight)*disk.y;
          limit=1.e4;
          lightValue=strip(d);
          lightPDF=stripDensity(axial,lightValue);
          incident=albedo*stripColour()*(stripArea/(pi*axial));
        }else if(light==1){
          float fraction;
          vec2 pt=panelSample(uv,fraction);
          vec2 halfSpan=lampSize();
          mat3 axes=basis();
          vec3 v=windowCentre()+axes*vec3(halfSpan*pt,0.)-ro;
          float r=length(v);
          limit=r-.012;
          d=v/r;
          float geom=4.*fraction*halfSpan.x*halfSpan.y*max(0.,dot(d,axes[2]))/(pi*r*r);
          lightValue=windowRadiance(pt);
          lightPDF=1./max(1.e-8,pi*geom);
          incident=albedo*geom*lightValue;
        }else{
          vec3 axisDir=axis(),across=normalize(cross(vec3(0.,1.,0.),axisDir));
          float angle=2.*pi*stratum.x;
          vec3 offset=across*cos(angle)+cross(axisDir,across)*sin(angle);
          vec3 ray=source-ro+.16*source.z*sqrt(stratum.y)*offset;
          vec3 fp=footprint(ro,ray);
          if(max(fp.x,max(fp.y,fp.z))<=.001)continue;
          limit=length(ray)-.016;
          d=normalize(ray);
          vec3 response=surfaceBRDF(n,-rd,d,albedo,rough,glaze*(1.-matte),.16);
          // The prepared projector was calibrated on lighter charcoal.
          // Match its paper luminance at the centre of the study, including
          // ink under the beam. Leave daylight and the glaze key alone.
          float paperGain=id<0?mix(1.,2.45,night):1.;
          incident=response*fp*paperGain*solidAngle(ray)*keyLight()*exp2(.125*night)*(4.*pi);
        }
        if(light<roomLights){
          float cosine=dot(n,d);
          if(cosine<=0.)continue;
          incident*=cosine;
          if(light<2){
            if(depth==0&&glaze>0.){
              float pdf;
              float weight=coatResponse(-rd,n,d,normalize(d-rd),rough,glaze,pdf);
              incident+=lightValue*((1.-.96*matte)*weight*coatShare(pdf,lightPDF));
            }
            incident*=roomGain;
          }
        }
        // A disk below every piece has no possible blocker (limit zero).
        if(limit==0.||intersect(ro,d,limit,expected==-2)==expected)
          radiance+=throughput*incident;
      }
