  // Evaluate the two exits separately. The thin chip has a low edge
  // and no turned foot. The lens field already includes the offset core.
  bool chip=lamps[row].z<0.;
  float g=max(gap,0.),height=bandHeight(row)+h;
  float x=g+.027;
  float q=x*x+height*height;
  float belt=x*height/(q*sqrt(q))*inversesqrt(1.+2.4*q);
  // The prepared silhouette is centred on the die, with no parallax
  // at the shoulder. Leave room for the shadow under the closest edge.
  float seat=seated(data.z);
  float contact=smoothstep(.047,.245+.024*seat,g+.57*h);
  vec4 second=secondLamps[row];
  vec3 pigment=footDye(bulb.rgb,second,xy,h);
  vec3 dye=exitDye(bulb.rgb,second,normalize(xy),.17+.48*sqrt(g/(1.+g)));
  vec3 milk=mix(dye,vec3(dot(dye,vec3(.213,.715,.072))),.105);
  vec3 focus=chip?vec3(0.):mix(pigment,pigment*pigment,.36)*caustic*(1.+.22*seat);
  // Project to the closest contour. A thin wall directs more light
  // outwards and the grazed paper picks up more of its fibre relief.
  float facing=wallTransmission(xy*(1.-g/length(xy)));
  vec3 power=gain(bulb.a)*filamentTint(bulb.a)*vis*(1.-smoothstep(2.22,3.5,g));
  vec3 wall=milk*facing*(belt*.166+.052/(1.+g*(3.2+6.6*g)))*(chip?.38:1.);
  if(!chip)wall*=apertureScale(data.z);
  // Match the night exposure of the traced foot and the softer wall.
  float grazing=1.-smoothstep(.08,.34,height*inversesqrt(q));
  vec3 exposure=focus*mix(4.18,1.58,night)+wall*mix(2.31+.53*grazing,.716+.45*grazing,night);
  vec3 reflected=mix(response,min(vec3(2.24),sqrt(response)),night);
  color=vec4(power*exposure*contact*reflected*(.05+paper.a),0.);
