'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const exposure=require('../optics.cjs'),source=require('./projector.cjs'),caustics=require('./caustics.cjs');
const emission=require('./emission.cjs');
const settings={...exposure.settings,lens:[caustics.width,caustics.height],fieldStop:[source.width,source.height]};
function opticalFiles(){
  const cache=path.join(__dirname,'fields');
  fs.mkdirSync(cache,{recursive:true});
  function resource(name,file){
    const module=require(file);
    const target=path.join(cache,name+'.bin'),key=target+'.key';
    const digest=createHash('sha256').update(fs.readFileSync(require.resolve(file))).digest('hex');
    if(!fs.existsSync(target)||!fs.existsSync(key)||fs.readFileSync(key,'utf8')!==digest){
      const data=module.bake();
      if(data.length!==module.width*module.height*4)throw Error('Incorrect optical field size');
      fs.writeFileSync(target,data);fs.writeFileSync(key,digest);
    }
    return [name+'.bin',target];
  }
  return [resource('lens','./caustics.cjs'),resource('field-stop','./projector.cjs')];
}
const groundFor=(room='')=>`
uniform sampler2D fibre,illumination,seen;
uniform int directOnly;
out vec4 color;
void main(){
  vec2 uv=pageUV(),p=uv*extent;
  vec4 stock=texture(fibre,p*2.4/vec2(textureSize(fibre,0)));
  vec3 light=stock.rgb*stock.rgb*2.;
  vec4 ink=texture(printInk,uv);
  vec3 pass=ink.a>.0001?absorption(ink,stock.a):vec3(1.);
  if(directOnly==0){
    if(night>.5){
      vec3 pool=texture(illumination,vec2(side<0.?uv.x:1.-uv.x,uv.y)).rgb;
      ${room}
      light=pool*pool*2.*light/vec3(.927,.898,.887);
      light=max(light-(.6-fill)*vec3(.022,.015,.010),vec3(.0002));
    }
    if(target.z>0.)light*=ambient();
    color=vec4(light*pass,1.);
    return;
  }
  vec2 relief=vec2(dFdx(stock.a),-dFdy(stock.a));
  vec3 point=vec3(p,0.);
  vec3 cone=footprint(point,point+vec3(0.,0.,1.));
  if(max(cone.x,max(cone.y,cone.z))<.001)discard;
  vec3 n=normalize(vec3(-1.22*relief,1.));
  vec4 vis=texelFetch(seen,ivec2(gl_FragCoord.xy),0);
  float direct=0.;
  for(int i=0;i<4;i++){
    vec3 ray=pathToLamp(i,point);
    direct+=vis[i]*solidAngle(ray)*max(0.,dot(n,normalize(ray)))*reveal(ray,point);
  }
  vec3 paper=mix(vec3(.975,.98,.965),vec3(.041,.036,.031),night);
  color=vec4(paper*pass*keyLight()*direct*cone*(1.+.26*(stock.a-.94)),0.);
}`;
// Preserve local acutance at dark boundaries. A long radius response to
// paper white plus unrestricted additive bloom used to lift the complete
// black body. Keep the bright core narrow and limit wide optical flare.
const output=`
uniform sampler2D plate;
out vec4 color;
vec3 blur(vec2 uv,float lod,vec2 size){
  vec2 a=vec2(.45,.16)*exp2(lod)/size;
  vec2 b=vec2(-.16,.45)*exp2(lod)/size;
  return .25*(textureLod(plate,uv+a,lod).rgb+textureLod(plate,uv-a,lod).rgb+
              textureLod(plate,uv+b,lod).rgb+textureLod(plate,uv-b,lod).rgb);
}
void main(){
  vec2 size=vec2(textureSize(plate,0)),uv=gl_FragCoord.xy/size;
  vec4 hit=texelFetch(plate,ivec2(gl_FragCoord.xy),0);
  float level=log2(max(1.,13.*size.x/extent.x));
  vec3 inner=blur(uv,max(0.,level-3.18),size);
  vec3 near=blur(uv,max(0.,level-1.53),size);
  vec3 mid=textureLod(plate,uv,level+.26).rgb;
  vec3 far=textureLod(plate,uv,level+1.45).rgb;
  vec3 optical=hit.rgb*.978+inner*.014+near*.003+mid*.0015+far*.0035;
  vec3 flare=.021*max(vec3(0.),inner-1.11)+.003*max(vec3(0.),near-1.10);
  color=vec4(develop(optical+flare,mix(.06,-.09,night)),1.);
}`;
module.exports={...exposure,...emission,settings,opticalFiles,output,groundFor,ground:groundFor(),beam:source.beam,direct:source.direct};
