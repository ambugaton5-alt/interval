    }
    // One diffuse sample of the same physical rectangle that appears in
    // the clear coat. Convert uniform area to solid angle at the receiver.
    ro=p+.024*n;
    vec2 uv=2.*(depth==0?stratum:vec2(rand(),rand()))-1.;
    vec3 panel=windowCentre();
    vec2 halfSpan=halfSize()*panel.z;
    vec3 v=panel+vec3(halfSpan*uv,0.)-ro;
    float r=length(v),limit=r-.012;
    vec3 d=v/r;
    float cosine=max(0.,dot(n,d));
    float cover=0.;
    vec3 mirror=vec3(0.);
    if(glaze>0.&&depth==0){
      float alpha=clamp(.195*rough,.008,.14);
      mirror=microReflection(-rd,n,alpha,specSample,glaze,cover);
      cover*=polish;
      albedo*=1.-cover;
    }
    radiance+=throughput*emission;
    if(cosine>0.&&intersect(ro,d,limit,true)==-2){
      float geom=4.*halfSpan.x*halfSpan.y*d.z*cosine/(pi*r*r);
      vec3 response=albedo;
      if(id==-1){
        vec3 h=normalize(d-rd);
        float nh=max(0.,dot(h,n));
        float lobe=.36/max(.001,1.-.64*nh*nh);
        response+=vec3(.009)*lobe*lobe*(1.-.62*inkDensity);
      }
      radiance+=throughput*response*geom*windowRadiance(uv);
    }
    for(int j=0;j<litCount;j++){
      vec2 u=fract(castSample+vec2(.394,.618)*float(j));
      radiance+=throughput*castFrom(j,id,ro,n,albedo,inkDensity,u);
    }
    // Split the first glaze hit. Trace both paths through the actual
    // scene, including the printed sheet and any illuminated neighbour.
    if(depth==0&&cover>.0002){
      reflectedOrigin=ro;
      reflectedDirection=mirror;
      reflectionWeight=cover;
    }
    rd=hemisphere(n);
    throughput*=albedo;
    if(max(throughput.r,max(throughput.g,throughput.b))<.002)break;
    }
    if(reflectionWeight<=0.)break;
    ro=reflectedOrigin;
    rd=reflectedDirection;
    throughput=vec3(reflectionWeight);
  }
  return radiance;
}
