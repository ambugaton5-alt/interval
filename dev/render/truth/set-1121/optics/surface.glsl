      // Keep the label mask fixed in screen space. The clay and the light
      // beneath the transparent glaze follow the refracted view instead.
      if(ceramic){
        vec3 inRay=refract(rd,n,1./1.51);
        float depthInClay=max(.018,(p.z-st.x)/k.z);
        float facing=clamp(dot(-rd,n),0.,1.);
        float oblique=1.-facing;
        float grainDepth=valueNoise(local*13.4)+.48*grit;
        float rho=density*(1.+grainDepth*.061);
        float pathInGlaze=(.043+.049*rim)/max(.42,dot(-inRay,n));
        vec3 dye=extinction(k.w);
        vec3 pigment=clayPigment(k.w,palette,vec3(.889,.738,.577));
        // The clear skin is thinner over the dome. Pigment collects on the
        // curved edge, and the darker clay foot shows at grazing incidence.
        vec3 glazeTr=exp(-dye*pathInGlaze*rho*(pale?.49:.70));
        albedo*=mix(glazeTr,vec3(1.),label);
        albedo*=1.-(1.-label)*(.092*rim+.058*oblique);
        albedo*=1.+(1.-label)*(.028*grainDepth+.115*max(0.,1.-length(local)));
        rough=.068+.019*grainDepth+.012*rim;
        glaze=.041;
        // Slight waviness in the reflected room from the fired glaze.
        vec2 ripple=vec2(valueNoise(local*10.8),valueNoise(local.yx*11.7+3.));
        n=normalize(n+vec3(ripple*.016,0.));
        if(st.y>0.){
          float amp=1.-exp(-st.y*2.15);
          vec3 flux=transmitted(k.w,local,inRay,depthInClay,rho,facing);
          // Diffuse ceramic above the source carries a lower-frequency
          // component. Dark print absorbs it, ivory print passes some of it.
          vec3 backing=pow(pigment,vec3(.77))*vec3(.66,.43,.28);
          flux+=backing*(.76+.24*facing)*exp(-rho*.6);
          // Light guided sideways under the shoulder emerges through a
          // thinner section of the dome. Keep the effect below the print.
          vec3 lateral=exp(-extinction(k.w)*rho*.30);
          float curve=smoothstep(.026,.31,oblique)*(1.-smoothstep(.34,.94,oblique));
          flux*=(pale?1.:.77)*(1.-.29*rim);
          flux+=lateral*(.044+.184*curve)*vec3(1.,.81,.64);
          albedo*=1.-(pale?.71:.37)*amp*(1.-label);
          emission=amp*mix(flux,pale?vec3(.0):vec3(1.,.792,.552)*(.64+.29*facing),label);
        }
      }
