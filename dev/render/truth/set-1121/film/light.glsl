        if(st.y>0.){
          float amp=1.-exp(-st.y*2.15);
          // A source beneath the middle lights the body through its back.
          // Give the outer skirt and the incised walls room to go dark.
          vec2 q=local+inRay.xy*depthInClay/max(.36,-inRay.z)-vec2(-.045,.09);
          float rr=dot(q,q);
          vec3 tr=exp(-extinction(k.w)*rho*depthInClay/max(.36,-inRay.z));
          float aperture=1.-smoothstep(.14,.86,rr);
          vec3 flux=tr*aperture*(.42+3.58*exp(-7.4*rr));
          flux+=exp(-extinction(k.w)*rho*.34)*.31*exp(-1.98*dot(local,local));
          flux*=pale?vec3(2.6,1.74,.91):vec3(.37,.43,.52);
          float escape=(.19+.81*facing)*(1.-.75*rim);
          // Light follows the exposed foot of the clay, beneath the glaze.
          flux=flux*escape+ .129*exp(-extinction(k.w)*rho*.26)*rim*facing;
          vec3 fill=vec3(1.,.805,.53)*(.26+3.47*exp(-3.6*rr));
          emission=amp*mix(flux,pale?vec3(0.):fill*floorAO,label);
          emission*=1.-.88*wall;
        }
      }
