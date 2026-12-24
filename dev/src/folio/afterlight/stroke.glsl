// A strip along the sounding string, clipped by the pigment actually
// printed at its centre. Diffuse scatter samples the same stroke one
// fibre away. Release and blocker visibility are the lamp's own.
if(u_room.z>.5 && u_T[j].w<0. && abs(q.y)<3.2*u_unit && sd<13.*sc){
  float across=abs(q.y)/u_unit;
  float lengthMask=1.-smoothstep(1.*sc,13.*sc,max(0.,sd));
  float strand=icov*(1.-smoothstep(.48,1.15,across));
  vec2 centre=vec2(uv.x,L.y/u_unit*u_dpr/u_res.y);
  float sheet=texture2D(u_ink,centre).a;
  float scatterInk=sheet*exp(-across*1.38)*(.08+.024*form)*(1.-strand);
  float throughput=on*L.z*vis*lengthMask*sheet*(1.-m);
  rad+=u_C[j]*throughput*(strand+scatterInk)*mix(.23,.10,u_vnight);
}
