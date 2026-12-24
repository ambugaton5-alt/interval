// Optional night adaptation of the Studio tracer. Keep the original
// light transport, masks, emission, timing and tone curve for daylight.
function desktop(host,src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)};
  gl('vec2(.315,.192),night','vec2(.46,.353),night');
  gl('origin+h*vec2(keySide*.565,-.673)','origin+h*mix(vec2(keySide*.565,-.673),vec2(keySide*.61,-.67),night)');
  gl('float edge=max(abs(uv.x),abs(uv.y));',`if(night>.5){
    // Broad frosted reading lamp, also seen by the glaze.
    float radius=length(uv);
    float shade=(1.-smoothstep(.61,1.,radius))*(.48+.84*exp(-2.5*radius*radius)+1.52*exp(-18.*radius*radius));
    return vec3(17.2,14.28,11.55)*shade;
  }
  float edge=max(abs(uv.x),abs(uv.y));`);
  gl('vec3(.106,.112,.143),night','vec3(.248,.286,.382),night');
  gl('radiance+=throughput*(sky+',`// Only rays that clear the objects reach the cool side of the room.
      // The narrow highlight follows the same source as the diffuse fill.
      vec3 ambient=sky;
      if(night>.5){
        float strip=smoothstep(.75,.93,-keySide*rd.x)*(1.-smoothstep(.25,.63,abs(rd.y-.06)));
        ambient+=vec3(.75,.94,1.32)*strip;
      }
      radiance+=throughput*(ambient+`);
  gl('vec3(.018,.018,.02),night','vec3(.016,.019,.025),night');
  gl('response+=vec3(.009)*lobe','response+=vec3(mix(.009,.003,night))*lobe');
  gl('mix(1.,.76,night)','mix(1.,pale?.69:.75,night)');
  gl('pale?1.:.84,label','pale?1.:mix(.84,1.,night),label');
  gl('if(ceramic&&!pale)letter=vec3(.971,.875,.746);',`if(ceramic&&!pale)letter=mix(vec3(.971,.875,.746),vec3(.961,.911,.851),night);
      if(ceramic&&pale)letter*=mix(1.,.64,night);`);
  // Leave the line work and thin guide rings behind the playable notes.
  gl('float fibre=pulp(p.xy)+','if(night>.5)ink.rgb*=.845;\n      float fibre=pulp(p.xy)+');
  gl('float amp=noteGain(st.y,noteStops);','float amp=noteGain(st.y,noteStops+.32*night);');
  gl('vec3 mirror=vec3(0.);',`vec3 mirror=vec3(0.);
    if(night>.5&&id>=0&&pieces[id].w>2.5)albedo*=.72;`);
  gl('mix(2.65,21.,night)','mix(2.65,24.,night)');
  return {host,src};
}
function fast(src,sub){
  const gl=(a,b)=>{src=sub(src,a,b)};
  // Keep lamp projection and shadow spread in step with the card shader.
  // Undo the legacy height multiplier for the page's lower night lamp.
  gl('-.565*h)*un','-(night?.61:.565)*h)*un');
  gl('+.673*h)*un,h*un,night?.256:.354','+(night?.67:.673)*h)*un,h*un,night?.406:.354');
  gl('w=.29+h*u_panel.w;',`if(u_lp.w>0.)h=floor(v_h.x)/16.;
      w=.29+h*u_panel.w;`);
  gl('vec2 centre=vec2(-.565,.673)+','vec2 centre=mix(vec2(-.565,.673),vec2(-.61,.67),u_night)+');
  gl('vec2(.315,.192),u_night','vec2(.46,.353),u_night');
  gl('gloss+=fresnel*mix(.15,.037,u_night)',`if(u_night>.5){
    float radius2=dot(uvLight,uvLight);
    float disk=(1.-smoothstep(.37,1.18,radius2))*(.48+.84*exp(-2.5*radius2)+1.52*exp(-18.*radius2));
    gloss=disk*fresnel*15.*smoothstep(.07,.43,r.z)*(1.-isWall);
    page=max(page,vec3(.956,.942,.925));
  }
  gloss+=fresnel*mix(.15,.065,u_night)`);
  gl('float body=noteGain(power,2.25);',`if(u_night>.5){
    float fill=smoothstep(.75,.93,r.x)*(1.-smoothstep(.25,.63,abs(r.y+.06)));
    faceLight+=vec3(.75,.94,1.32)*fresnel*fill+base*vec3(.087,.116,.178)*wall;
  }
  float body=noteGain(power,2.25+.32*u_night);`);
  gl('mix(1.,.76,u_night)*(1.+.09*patina','mix(1.,darkPigment?.76:.81,u_night)*(1.+.09*patina');
  gl('if(darkPigment)ink+=body*inlayLight(pos);',`if(u_night>.5)ink=darkPigment?vec3(.751,.709,.649):ink*.64;
  if(darkPigment)ink+=body*inlayLight(pos);`);
  gl('factor*phi*mix(.052,.046,u_night)','factor*phi*mix(.052,.053,u_night)');
  return src;
}
module.exports={desktop,fast};
