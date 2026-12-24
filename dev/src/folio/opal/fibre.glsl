// Uncoated stock, in sheet coordinates. The coarse variation is the
// clumping of the pulp. Two finer, differently oriented fibre families
// interrupt it. The same relief drives the normal and the ink transfer.
float paperHeight(vec2 uv){
  vec2 p=mat2(.811,.585,-.585,.811)*uv;
  vec2 v=p+vec2(valueNoise(p*1.77),valueNoise(uv*2.11))*.094;
  float lay=valueNoise(v*vec2(.54,4.9))+.78*valueNoise(uv*vec2(6.7,.97));
  return .18*valueNoise(p*vec2(.079,.125))+.31*valueNoise(p*.62)+
         .35*valueNoise(v*2.85)+.41*lay+.23*valueNoise(p*8.4)+.10*valueNoise(uv*17.);
}
