// The paper's exposed face keeps its diffuse white. The same linear room
// response is used below the printed stroke and outside its antialias fringe.
if (u_room.y>.5) {
  vec3 key = normalize(vec3(-.48,.56,.67));
  if(u_vnight>.5 && u_vp.z>.5){
    vec2 pixel = u_vp.xy+vec2(p.x,u_size.y-p.y);
    key=normalize(vec3(u_vp.z*.24-pixel.x,pixel.y-u_vp.w*.16,150.));
  }
  // Tilted fibres occlude the fill very slightly on the far side of the cut.
  // Keep mean page brightness and replace the default decorative gloss.
  float slope=dot(n.xy,key.xy);
  float relief=clamp(slope/max(key.z,.32),-.32,.32);
  Ls=key;
  ns=clamp(dot(n,Ls),0.,1.);
  Ks=mix(.54,.32,u_vnight)/max(Ls.z,.28);
  ao*=clamp(1.+.14*relief*(.4+.6*icov),.95,1.05);
}
