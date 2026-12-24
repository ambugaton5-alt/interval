'use strict';
// Specialise the Crown study at build time. Keep its geometry, HDR probe,
// transport, sampling sequence and film curve under a single source of truth.
const assert=require('node:assert/strict');
const {optics}=require('../../../render/realism/porcelain/bundle.cjs');

module.exports=function crown(profile){
  const study=optics();
  let {shader,vertex,probe}=study;
  const read=name=>require('node:fs').readFileSync(require.resolve('./'+name+'.glsl'),'utf8').replaceAll('\r\n','\n');
  function edit(before,after){
    assert.equal(shader.split(before).length,2,'Review Crown change at '+before);
    shader=shader.replace(before,()=>after);
  }
  // Four std140 vec4 arrays fit even a minimum 16 KiB WebGL2 block.
  edit('uniform float night;','');
  edit('uniform float radii[100];\nuniform vec4 pieces[100], state[100];',`
layout(std140) uniform Geometry {
  vec4 pieces[256],state[256],paint[256],other[256];
};
layout(std140) uniform Inscriptions { vec4 letters[256], kilnPhase[256]; };
uniform vec4 target;
uniform bool gripChart;
uniform vec2 aim;
uniform vec3 source;
uniform float unit, reach, zMax, night, lowest;
uniform int marchSteps, bounces, branches, normalAxes, guideSteps, reliefTaps, roomLights;
uniform highp usampler2D grid;
uniform vec4 gridBounds;
uniform vec2 gridCell;
uniform int useGrid;
`+(()=>{
  const next=profile.beam.replace(/texture\(fieldStop,(vec2\([^)]*\))\)/,'textureLod(fieldStop,$1,0.)');
  assert.notEqual(next,profile.beam,'Review fieldStop textureLod replacement');
  return next;
})());
  edit('uniform float seeds[100], bulb[8];','uniform float bulb[8];\nuniform vec2 lampPhase[8];');
  // One normalised power curve for each exit from the same diffuser.
  // The warm-up and traced exposures keep their separate absolute scales.
  const gain='return x*(.80+.20*x);';
  const filament='vec3 filamentTint(float x){float c=1.-smoothstep(.06,.88,x);return vec3(1.+.14*c,1.-.10*c,1.-.38*c);}';
  edit('float noteGain(float intensity,float power){','float gain(float x){'+gain+'}\n'+filament+'\nvec3 noteGain(float intensity,float power){');
  edit('exp2(power)*intensity*(.80+.20*intensity)','exp2(power)*gain(intensity)*filamentTint(intensity)');
  edit('float watts=noteGain(bulb[j],noteStops)','vec3 watts=noteGain(bulb[j],noteStops)');
  edit('uniform float black[100], tiltY','uniform float tiltY');
  edit('vec2 q=xy+vec2(seeds[id]*7.42,3.14*k.w);','vec2 q=xy+7.42*kilnPhase[id].xy;');
  edit('vec3 regions[24]','vec4 regions[256]');
  edit('j<44','j<marchSteps');
  // The live renderer always uses the pillow profile and the same stock.
  // Drop the other study branches from every call to the distance field.
  edit('uniform float profile, palette, density;', 'const float profile=2., palette=1., density=1.;');
  edit('depth<4','depth<bounces');
  edit('branch<2','branch<branches');
  edit('16.-ro.z','zMax-ro.z');
  edit('max(x0,x1)+24.','max(x0,x1)+reach');
  edit('min(x0,x1)-24.','min(x0,x1)-reach');
  edit(`  float x0=ro.x+rd.x*clamp(min(z0,z1),0.,farT);
  float x1=ro.x+rd.x*clamp(max(z0,z1),0.,farT);
  for(int i=0;i<count;i++){
    if(pieces[i].x>max(x0,x1)+reach) break;
    if(pieces[min(i+7,count-1)].x<min(x0,x1)-reach){i+=7;continue;}
    vec4 k=pieces[i],st=state[i];`,`  float tLo=clamp(min(z0,z1),0.,farT),tHi=clamp(max(z0,z1),0.,farT);
  float x0=ro.x+rd.x*tLo,x1=ro.x+rd.x*tHi;
  float y0=ro.y+rd.y*tLo,y1=ro.y+rd.y*tHi;
  float yMin=min(y0,y1),yMax=max(y0,y1);
  for(int i=0;i<count;i++){
    if(pieces[i].x>max(x0,x1)+reach) break;
    if(pieces[min(i+7,count-1)].x<min(x0,x1)-reach){i+=7;continue;}
    vec4 k=pieces[i];
    if(k.y+1.25*k.z<yMin||k.y-1.25*k.z>yMax)continue;
    vec4 st=state[i];`);
  edit('if(edge<-.12&&p.z>.25){','if(edge<-.12&&p.z>.25&&abs(p.z-crown)<.032){');
  edit('float radius=2.5;', 'float radius=6.,detail=0.;');
  edit('uniform int regionIndex, moving;', 'uniform int moving;');
  edit('int owner=-1;', '');
  // Fade the extra samples into the paired estimate at the edge of a
  // moving region. An arriving quiet piece must not mask its neighbour.
  edit('if(d<radius){owner=j;radius=d;}',`
      detail=max(detail,(1.-smoothstep(1.05,1.6,d))*regions[j].w);
      radius=min(radius,d);`);
  edit('smoothstep(1.52,2.5,radius)','smoothstep(4.9,6.,radius)');
  edit('if(pass<0&&radius>1.5)n=2;',`if(pass<0&&detail==0.)n=2;
  // Keep the full estimate on each lit face and its bevel. Only the
  // outer cast can share the four samples of a fresh Jam plate.
  if(pass==-3&&pairMode==0&&radius>1.65)n=1;`);
  // A second ray can see the printed page in the glaze. Primary pigment
  // stays in the film pass so the application can change guides instantly.
  edit('vec4 mark=vec4(0.);',`vec4 mark=depth==0?vec4(0.):textureLod(printInk,
          vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY))),0.);`);
  const split=read('split');
  edit('vec3 castFrom(',split+read('disk')+'\nvec3 castFrom(');
  // The disk ray already points up. If its endpoint is below every
  // bottom plane it cannot intersect a piece. Other surfaces have a
  // true cosine response, while the paper deliberately clamps its slope.
  edit('float ink,vec2 u){','float ink,vec2 u,out vec4 shadow){\n  shadow=vec4(0.);');
  edit('if(intersect(ro,d,limit,true)!=-2)return vec3(0.);',`
  if(id>=0&&dot(n,d)<=0.)return vec3(0.);
  if(z>=lowest-.01)shadow=vec4(d,limit);`);
  edit('vec3 color=black[index]>.5?vec3(1.,.318,.069):spectra[j];',
    'vec3 color=diskDye(j,id<0,v,toLight.xy,a);');
  edit('bool dark=black[id]>.5, ivory=k.w==1.&&!dark;',`float kind=paint[id].w;
        bool dark=k.w==1.&&kind==0., ivory=kind>0.;`);
  edit('bool chip=k.z<10.;','bool chip=!gripChart&&k.z<10.&&kind!=0.&&kind!=3.;');
  edit('if(k.z<10.){','if(!gripChart&&k.z<10.&&paint[materialID].w!=0.&&paint[materialID].w!=3.){');
  edit('float object(vec3 xyz,vec4 k,vec4 st)','float object(vec3 xyz,vec4 k,vec4 st,int materialID)');
  edit('object(ro+t*rd,k,st)','object(ro+t*rd,k,st,i)');
  edit('n=surfaceNormal(p,k,st);','n=surfaceNormal(p,k,st,id);');
  const oldIntersect=shader.slice(shader.indexOf('int intersect('),shader.indexOf('\nvec3 surfaceNormal('));
  assert(oldIntersect.startsWith('int intersect(')&&oldIntersect.endsWith('return id;\n}'));
  edit(oldIntersect,`int intersect(vec3 ro,vec3 rd,inout float farT, bool anyHit){
  int id=-2;
  if(rd.z<-.00001 && -ro.z/rd.z<farT){farT=-ro.z/rd.z;id=-1;}
  vec3 inv=1./(rd+vec3(1.e-8));
  float z0=-ro.z*inv.z, z1=(zMax-ro.z)*inv.z;
  float tLo=clamp(min(z0,z1),0.,farT),tHi=clamp(max(z0,z1),0.,farT);
  float x0=ro.x+rd.x*tLo,x1=ro.x+rd.x*tHi;
  float y0=ro.y+rd.y*tLo,y1=ro.y+rd.y*tHi;
  float xMin=min(x0,x1),xMax=max(x0,x1);
  float yMin=min(y0,y1),yMax=max(y0,y1);
  int startI=0,endI=count;
  if(useGrid!=0){
    if(xMax<gridBounds.x||xMin>gridCell.x||yMax<gridBounds.y||yMin>gridCell.y)return id;
    int bx0=clamp(int(floor((xMin-gridBounds.x)*gridBounds.z)),0,63);
    int bx1=clamp(int(floor((xMax-gridBounds.x)*gridBounds.z)),0,63);
    int by0=clamp(int(floor((yMin-gridBounds.y)*gridBounds.w)),0,15);
    int by1=clamp(int(floor((yMax-gridBounds.y)*gridBounds.w)),0,15);
    if(bx0==bx1&&by0==by1){
      uvec4 cell=texelFetch(grid,ivec2(bx0,by0+1),0);
      startI=int(cell.x);endI=int(cell.y);
    }else{
      startI=int(texelFetch(grid,ivec2(bx0,0),0).x);
      endI=int(texelFetch(grid,ivec2(bx1,0),0).y);
    }
  }
  for(int i=startI;i<endI;i++){
    if(pieces[i].x>xMax+reach) break;
    if(pieces[min(i+7,endI-1)].x<xMin-reach){i+=7;continue;}
    vec4 k=pieces[i];
    if(k.y+1.25*k.z<yMin||k.y-1.25*k.z>yMax)continue;
    vec4 st=state[i];
    vec3 box=vec3(k.xy,st.x+.30*k.z);
    vec3 m=(box-ro)*inv, w=vec3(1.25,1.25,.30)*k.z*abs(inv);
    vec3 a=m-w,b=m+w;
    float t=max(0.,max(max(a.x,a.y),a.z)),end=min(farT,min(min(b.x,b.y),b.z));
    if(t>end)continue;
    for(int j=0;j<marchSteps;j++){
      float sd=object(ro+t*rd,k,st,i);
      if(sd<.002){
        id=i;farT=t;
        if(anyHit)return id;
        break;
      }
      t+=sd*(k.z*resolution.x/extent.x>30.?.52:(profile>.5&&k.w!=1.&&k.w<2.5)?.59:.93);
      if(t>end)break;
    }
  }
  return id;
}`);
  // Preserve all six samples. Runtime loop bounds keep the D3D compiler
  // from inlining the full distance field separately on each axis.
  edit(`vec3 surfaceNormal(vec3 p,vec4 k,vec4 st){
  vec2 h=vec2(.035,0.);
  return normalize(vec3(
    object(p+h.xyy,k,st)-object(p-h.xyy,k,st),
    object(p+h.yxy,k,st)-object(p-h.yxy,k,st),
    object(p+h.yyx,k,st)-object(p-h.yyx,k,st)));
}`,`vec3 surfaceNormal(vec3 p,vec4 k,vec4 st,int id){
  vec3 g=vec3(0.),h=vec3(.035,0.,0.);
  for(int j=0;j<normalAxes;j++){
    g[j]=object(p+h,k,st,id)-object(p-h,k,st,id);
    h=h.zxy;
  }
  return normalize(g);
}`);
  edit('base=vec3(.0044,.0035,.0032)','base=vec3(.006,.0053,.005)');
  // The mask stores coverage. Limit the footprint used to estimate the
  // bevel so the floor of a large letter never becomes one wide wall.
  edit('return (textureLod(glyphs,uv,0.).b-.5)*2./px;',`
  float footprint=max(1.,px*.021);
  return (textureLod(glyphs,uv,log2(footprint)).b-.5)*2.*footprint/px;`);
  edit('crown-=.010*smoothstep(-.013,.014,cut);','crown-=.017*smoothstep(-.017,.018,cut);');
  edit('float cut=smoothstep(-.001,.011,sd)*top;', 'float cut=smoothstep(-.004,.010,sd)*top;');
  edit('float wall=(1.-smoothstep(.002,.015,abs(sd)))*top;',
       'float wall=(1.-smoothstep(.002,.016,abs(sd)))*top;');
  // Keep the broad face shallow. Turn the shoulder more steeply over
  // the last third so the reflected window clears the inscription.
  edit('float roll=smoothstep(-.59,.0,edge);','float roll=smoothstep(-.437,.0,edge);');
  edit('.365+.094*(1.-dot(p.xy,p.xy))-.052*roll*roll;',
       '.389+.070*(1.-dot(p.xy,p.xy))-.044*roll*roll;');
  // A large gridded strip above the horizon, with a cooler reflector
  // opposite it. The environment is visible in both paths. Its position
  // in a reflection comes from the local crown normal and the eye ray.
  edit('return light*mix(vec3(1.),vec3(.31,.42,.62),night)+vec3(1.2,1.47,1.85)*flag;',
    'return light*mix(vec3(1.),vec3(.24,.28,.36),night)+vec3(1.8,2.1,2.55)*flag;');
  // The uploaded probe is already linear. Interpolate light, never RGBE codes.
  edit('uniform sampler2D probe;','uniform highp sampler2D probe;');
  edit('vec4 rgbe=textureLod(probe,uv,0.)*255.;','vec3 hdr=textureLod(probe,uv,0.).rgb;');
  edit('vec3 hdr=rgbe.rgb*exp2(round(rgbe.a)-136.);','');
  // Explicitly sample the strip alongside the key so the indirect path
  // doesn't rely on rare, very bright environment hits.
  edit('night*fillStops*vec3(.54,.423,.325)','night*fillStops*vec3(.28,.265,.25)');
  edit('vec3 roomLight(vec3 p,vec3 d){',read('glaze')+'\nvec3 roomLight(vec3 p,vec3 d,float pdf){');
  edit('return windowRadiance((transpose(axes)*(fromCentre+t*d)).xy/lampSize());',`
  vec2 span=lampSize();
  float density=t*t/(4.*panelFraction()*span.x*span.y*toward);
  return windowRadiance((transpose(axes)*(fromCentre+t*d)).xy/span)*coatShare(pdf,density);`);
  edit('float f0,out float weight){','float f0,out float weight,out float pdf){');
  const smith=shader.slice(shader.indexOf('float nv=max(.0001,v.z)'),shader.indexOf('return L;'));
  assert(smith.includes('weight=')&&smith.length<500);
  edit(smith,'weight=coatResponse(V,N,L,H,alpha,f0,pdf);\n  ');
  edit('float specW=0.;','float specW=0.,specPDF=0.;');
  edit('microReflection(-rd,n,rough,specSample,glaze,specW);',
       'microReflection(-rd,n,rough,specSample,glaze,specW,specPDF);');
  edit('light+=roomLight(ro,rd);','light+=roomLight(ro,rd,specPDF)+reflectedStrip(rd,specPDF);');
  edit('radiance+=throughput*light;', 'radiance+=throughput*light*(target.z>0.?ambient():vec3(1.));');
  const directStartAt=shader.indexOf('      vec3 panel=windowCentre();');
  const directEndAt=shader.indexOf('      rd=hemisphere(n);',directStartAt);
  const lighting=shader.slice(directStartAt,directEndAt);
  assert(directStartAt>0&&directEndAt>directStartAt&&lighting.includes('geom*windowRadiance(uv)')&&
    lighting.includes('castFrom(j,id,ro,n,albedo,ink,u)'));
  edit(lighting,read('direct').trimEnd()+'\n');
  // Broaden the penumbra while keeping emitted power steady. Both the
  // reflected room and the direct sample use the same larger source.
  edit('32.*vec3(1.,.794,.547)','(21.*.30*.30/(.32*.32))*vec3(1.,.935,.865)');
  // Elevated finite overhead studio softbox: smooth warm pool across the
  // playing zone tapering organically to velvety charcoal edges with real
  // specular parallax across all 22 frets.
  edit('if(night>.5)return vec3(extent*vec2(.5+.26*keySide,.16),150.*dp);',
       'if(night>.5){float span=max(extent.x,760.);return vec3(extent*vec2(.5+.14*keySide,.02),.78*span*dp);}');
  edit('if(night>.5)return vec2(70.*dp);',
       'if(night>.5)return vec2(.32*windowCentre().z);');
  edit('vec2(.287,.178)','vec2(.287,.206)');
  edit('20.*vec3(.94,.966,1.)','(9.*.178/.206)*vec3(.94,.966,1.)');
  edit('vec3 windowRadiance(vec2 uv){',read('panel')+'\nvec3 windowRadiance(vec2 uv){');
  // A broad Day bounce card returns the cosine-weighted colour of the
  // room probe, cooled slightly. Keep the window and strip directional,
  // including their reflections. Night retains the undiffused room.
  edit('vec3 light=studio(rd)+',
    'vec3 light=mix(studio(rd),vec3(.251,.204,.192),.68*(1.-night))+');
  // Keep the phase seed separate from the first subpixel. Each quartet
  // spans the pupil, first diffuse bounce and glaze independently. Consume
  // the same random pair on later bounces and during wet ray replay.
  edit('seed=(uint(p.x)*1973u+uint(p.y)*9277u)|1u;',
       'seed=(uint(p.x)*1973u+uint(p.y)*9277u+31337u)|1u;');
  edit('C=vec2(rand(),rand());','C=vec2(rand(),rand()),D=vec2(rand(),rand()),E=vec2(rand(),rand());');
  // Advance the original stream so secondary paths retain their seeds.
  edit('vec2 sub=(tile+vec2(rand(),rand()))*.5-.5;',
       'rand();rand(); vec2 sub=cameraSample(E,tile,max(pass,0)+i/4);');
  edit('vec2 specSample,vec2 castSample){','vec2 specSample,vec2 castSample,vec2 skySample){');
  edit('vec3 hemisphere(vec3 n){','vec3 hemisphere(vec3 n,bool primary,vec2 skySample){');
  edit('float az=rand()*6.283185, z=rand()*2.-1.;',`vec2 h=vec2(rand(),rand());
  if(primary)h=skySample;
  float az=h.x*6.283185,z=h.y*2.-1.;`);
  edit('rd=hemisphere(n);','rd=hemisphere(n,depth==0,skySample);');
  edit('vec2 light=fract(A+index*vec2(.75487767,.56984029));',`
    vec2 light=quartet(A,index,vec2(.75487767,.56984029));`);
  edit('vec2 coat=fract(B+index*vec2(.43015971,.75487767));',`
    vec2 coat=quartet(B,index,vec2(.43015971,.75487767));`);
  // Print once per light path. Resolve the camera-visible plate at full
  // display resolution. Bounced rays fetch the same response at the hit.
  const hashes=shader.slice(shader.indexOf('float grain(vec2 p)'),shader.indexOf('float pulp(vec2 p)'));
  const noise=read('lattice'),fibre=read('fibre');
  const stock=profile.inkResponse+read('paper');
  const oldStock=shader.slice(shader.indexOf('float paperHeight('),shader.indexOf('float kiln('));
  assert(hashes.includes('float valueNoise(')&&oldStock.includes('float lay='));
  edit(hashes,noise);
  edit(oldStock,fibre+stock+'\n');
  // The D3D compiler otherwise inlines the ten noise layers five times.
  const relief=shader.slice(shader.indexOf('float fibre=paperHeight(pulpPoint);'),shader.indexOf('n=normalize(vec3(dh')).trim();
  assert(relief.includes('stepUV.yx')&&relief.length<350);
  edit(relief,`float fibre=0.;
        vec2 dh=vec2(0.);
        // Centre and four taps of the same fibre relief.
        for(int tap=0;tap<reliefTaps;tap++){
          vec2 shift=tap==0?vec2(0.):(tap<3?vec2(1.,0.):vec2(0.,1.))*(tap%2==1?1.:-1.);
          float level=paperHeight(pulpPoint-.038*shift);
          if(tap==0)fibre=level;
          else dh+=shift*level;
        }`);
  const wet=shader.slice(shader.indexOf('        if(depth==0)paperWeight+='),shader.indexOf('\n      }else{\n        vec4 k=pieces[id]'));
  assert(wet.includes('float wet=')&&wet.length<560);
  edit(wet,`        if(depth==0)paperWeight+=1.;
        else if((pairMode==1||pairMode==2)&&wetPair){
          vec2 hit=vec2(uv.x,.5+(uv.y-.5)/length(vec2(1.,tiltY)));
          for(int k=0;k<inkBands;k++){
            vec4 box=bands[k];
            if(all(lessThanEqual(abs(hit-box.xy),box.zw))){seesPrint=true;break;}
          }
        }
        albedo=stockColour()*(1.+stockDepth*.26*fibre);
        if(depth>0&&mark.a>.0001){
          mark.a*=1.-smoothstep(.49,.506,max(abs(uv.x-.5),abs(uv.y-.5)));
          albedo*=printResponse(mark,fibre);
        }`);
  edit('if(id<0)stockResponse=mix(stockResponse,min(stockResponse,vec3(mix(.11,.043,night))),ink);','');
  const tooth=read('tooth').replace('// INSERT_FIBRE',noise+fibre);
  const expose=read('expose').replace('// INSERT_STOCK',stock);
  // The same glaze covers the polished shoulder and the satin face.
  // Model the face as a mixture of diffuse and glossy patches. The cut
  // exposes the inlay, so only uncut glaze retains the glossy fraction.
  const finish=shader.slice(shader.indexOf('rough=max(.0015,'),shader.indexOf('glaze=.041; matte=cut;')+'glaze=.041; matte=cut;'.length);
  assert(finish.startsWith('rough=max(')&&finish.length<240);
  edit(finish,`float satinFace=smoothstep(.090,.275,inset);
        float textureWidth=clamp(.5+.9*fired-.38*grainDepth,.0,1.);
        rough=mix(mix(.011,.018,textureWidth),mix(.110,.148,textureWidth),satinFace);
        rough=mix(rough,.165,softGlaze)+.033*wall;
        glaze=.041285; matte=mix((gripChart?.92:.84)*satinFace,1.,cut);`);
  // Chord roots, key centres and colour notes use the same satin coat.
  // materials, including split and comparison paints, keep their dyes.
  edit('if(k.w==2.)base=vec3(.015,.107,.034);',
    `bool vermilion=!ivory&&k.w==2.;
        if(vermilion)base=${profile.rootPigment('paint[id].rgb')};
        else if(!ivory&&k.w!=1.)base=${profile.notePigment('paint[id].rgb')};`);
  edit('if(!ivory)base*=vec3(.80,.77,.73);','');
  edit('vec3(8.85,3.63,5.03)','vec3(2.13,6.75,9.21)');
  edit('if(kind==0.)return vec3(2.13,6.75,9.21);','if(kind==0.)return vec3(9.37,6.02,2.89);');
  edit('return vec3(9.37,6.02,2.89);\n}', 'return vec3(9.37,3.02,5.65);\n}');
  edit('(ivory?.29:1.26)*grainDepth+(ivory?.14:.56)*fired','(ivory?.29:.81)*grainDepth+(ivory?.14:.35)*fired');
  edit('vec3 letter=ivory?vec3(.018,.012,.009):mix(vec3(.82,.67,.47),vec3(.53,.475,.38),float(dark));',`
        // Painted and split glazes share the crown, but carry the actual
        // scale inks. A visitor is a warm translucent porcelain piece.
        bool shell=kind==1.||kind==2.||kind==6.||kind==7.;
        if(ivory){
          vec4 second=other[id];
          float v=acrossSplit(xy,second.w);
          float portion=kind==5.?smoothstep(-.11,.11,v):0.;
          base=kind==3.?vec3(.82,.67,.46):mix(pow(paint[id].rgb,vec3(2.2)),pow(second.rgb,vec3(2.2)),portion);
          if(shell){
            float width=clamp(abs(letters[id].w),letters[id].w<0.?.135:.065,.17);
            float band=kind==6.&&(gripChart||k.z<10.) ? 1.-smoothstep(.28,.36,inset) :
              1.-smoothstep(.5*width,.5*width+.037,abs(inset-.136));
            if(kind==7.)band*=smoothstep(-.18,.12,cos(12.*atan(xy.y,xy.x)));
            vec3 rim=kind==1.?mix(vec3(.12,.101,.079),vec3(.68,.57,.42),night):pow(second.rgb,vec3(2.2));
            if(night>.5&&dot(rim,vec3(.213,.715,.072))<.16)rim=mix(rim,vec3(.94,.81,.60),.65);
            base=mix(mix(vec3(.80,.735,.643),vec3(.093,.079,.067),night),rim,band);
          }
          // Keep the authored pigment for choosing a legible engraving.
          // Resolve the clay's small density variations only afterwards.
        }
        vec3 pigment=pow(letters[id].rgb,vec3(2.2));
        vec3 luma=vec3(.213,.715,.072);
        float Y=dot(base,luma),T=dot(pigment,luma);
        bool useInk=ivory&&!shell&&kind!=3.&&(max(Y,T)+.05)/(min(Y,T)+.05)>4.5;
        bool reverse=useInk?T<Y:(shell?night<.5:ivory&&Y>.20);
        vec3 letter=useInk?pigment:(reverse?vec3(.007,.005,.004):vermilion?vec3(.98,.935,.85):vec3(.88,.804,.67));`);
  edit('albedo=mix(base,letter,cut)*(1.-.44*wall);',`
        // The pigmented layer lies under the clear coat. Its apparent
        // thickness rises at the turned edge, especially at grazing angles.
        if(ivory){
          float pathFactor=1.+.19*grainDepth+.055*fired+.88*(travel-.045);
          base=pow(max(base,vec3(.0001)),vec3(pathFactor))*
            max(.42,1.+.33*grainDepth+.21*fired)*(1.-.24*lip);
        }
        // A slightly granular inlay sits below the mouth of the cut.
        // The charcoal infill absorbs more than the glaze. Keep its
        // blacks through the wider night cast and optical flare.
        if(reverse&&night>.5)letter*=.24;
        letter*=1.+.10*fired+.12*grainDepth;
        vec3 diffuseFace=ivory?firedSurface(base,reverse):base;
        if(kind==6.&&!gripChart)diffuseFace*=outlineReturn(xy);
        // Keep a denser layer of blue and green slip under the engraving
        // where the overhead softbox otherwise desaturates the centre.
        if(!ivory&&!dark)diffuseFace*=1.-(vermilion?.14:.42)*night*${profile.letterBed};
        if(!reverse&&(kind==4.||kind==5.))diffuseFace*=1.-.50*${profile.letterBed};
        albedo=mix(diffuseFace,letter,cut)*(1.-.39*wall);
        if(ivory&&reverse&&!chip)
          emission=backingFill(base,fillStops,inset)*(1.-cut)*(1.-.39*wall);
        // Weak continuous backlight within the white inlay. This moves
        // with the recess even at the darker end of the reading lamp.
        if(!reverse)emission=cut*vec3(.29,.278,.256)*(1.-.24*wall);`);
  const seam=shader.slice(shader.indexOf('        // A thin flush opal seam'),shader.indexOf('        if(chip){'));
  assert(seam.includes('float slit='));
  edit(seam,'');
  edit('float paperWeight;',read('face')+'\nfloat paperWeight;\nbool seesPrint=false;');
  // Alpha records geometry. A mixed silhouette can carry much more
  // radiance from one material than its share of the pixel suggests.
  // Attribute the entire path, including bounces, to its camera hit.
  edit('out vec4 outColor;',`layout(location=0) out vec4 outColor;
uniform ivec2 tileOrigin;
uniform highp sampler2D previousShare,controlShare;`);
  edit('ivec2 p=ivec2(gl_FragCoord.xy);', 'ivec2 p=tileOrigin+ivec2(gl_FragCoord.xy);');
  edit('vec2(gl_FragCoord.x,resolution.y-gl_FragCoord.y)', 'vec2(float(p.x)+.5,resolution.y-(float(p.y)+.5))');
  edit('if(owner!=regionIndex)discard;', 'if(radius>=6.){outColor=vec4(-1.);return;}');
  // A fixed pose changes only the additive emission. Preserve the eight
  // raw rays at one known gain and at zero. The camera correction below
  // is nonlinear, so it must see the reconstructed sum on every frame.
  edit('uniform int moving;',`uniform int moving;
uniform highp sampler2D exposurePair, basisDry;
uniform highp sampler2DArray basisEmit;
uniform ivec3 pairOrigin;
uniform int pairMode;
uniform bool wetPair;
uniform int inkBands;
uniform vec4 bands[12];
uniform float pairLevel;
${read('pair')}`);
  edit('if(st.y>0.){','if(st.y>0.&&pairMode!=2){');
  edit('for(int i=0;i<4*n;i++){',`
  int rays=4*n,missing=0,paperCount=0,kept=0;
  ivec2 pos=p-pairOrigin.xy;
  if(pairMode>=3 && all(greaterThanEqual(pos,ivec2(0))) && pos.y<pairOrigin.z){
    vec4 held=vec4(-1.);
    if(pairMode==5){
      if(pos.x<textureSize(basisDry,0).x)held=texelFetch(basisDry,pos,0);
    }else if(pos.x<textureSize(exposurePair,0).x){
      held=texelFetch(exposurePair,pos,0);
    }
    if(held.a>=0.){
      readPair(held,sum,sheetSum,missing,paperWeight);
      if(pairMode==5){
        vec3 eb,es;int unused;float ucov;
        for(int j=0;j<6;j++){
          if(j>=litCount)break;
          readPair(texelFetch(basisEmit,ivec3(pos,j),0),eb,es,unused,ucov);
          vec3 k=gain(bulb[j])*filamentTint(bulb[j]);
          sum+=eb*k;
          sheetSum+=es*k;
        }
      }else if(pairMode==4){
        vec3 dry,drySheet;
        int unused;float count;
        readPair(texelFetch(exposurePair,pos+ivec2(0,pairOrigin.z),0),dry,drySheet,unused,count);
        vec3 k=(gain(bulb[0])*filamentTint(bulb[0]))/max(vec3(1.e-5),gain(pairLevel)*filamentTint(pairLevel));
        sum=max(vec3(0.),dry+(sum-dry)*k);
        sheetSum=max(vec3(0.),drySheet+(sheetSum-drySheet)*k);
      }
      sum+=sheetSum;
      rays=0;
    }
  }
  // An indirect ray can see a different drawing on the next exposure.
  // Keep its original subpixel and seed when tracing it again. Compact
  // the selected rays so neighbouring pixels take the loop together.
  int mask=missing;
  for(int j=0;j<rays||mask!=0;j++){
    int i=j;
    if(mask!=0){
      i=int(log2(float(mask & -mask))+.5);
      mask&=mask-1;
    }
    seesPrint=false;`);
  edit('vec3 sum=vec3(0.);',`vec3 sum=vec3(0.),sheetSum=vec3(0.);
  vec4 paired=vec4(0.);
  vec3 pairedSheet=vec3(0.);`);
  // A darker reflection can terminate its ray a bounce earlier. Give
  // each subpixel a fresh seed so that cannot move the next camera ray.
  // Keep the first eight moving rays paired with the two control passes.
  edit('if(pass<0&&i%4==0)seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(i/4)*26699u)|1u;',
       'seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(max(pass,0)+i/4)*26699u+uint(i%4)*104729u)|1u;');
  edit('sum+=path(point,sub*extent/resolution,light,coat,lampUV);',`
    float before=paperWeight;
    vec3 sampleLight=path(point,sub*extent/resolution,light,coat,lampUV,quartet(D,index,vec2(.56984029,.24512233)));
    if(pairMode==1||pairMode==2){
      if(wetPair&&seesPrint){missing|=1<<i;continue;}
      if(paperWeight>before){
        paperCount++;
        sheetSum+=sampleLight;
      }else sum+=sampleLight;
      kept++;
      continue;
    }
    sum+=sampleLight;
    if(paperWeight>before)sheetSum+=sampleLight;
    if(i==7){
      paired=vec4(sum,paperWeight)*.125;
      pairedSheet=sheetSum*.125;
    }`);
  const resolve=shader.slice(shader.indexOf('  vec4 value=vec4(sum,paperWeight)'));
  assert(resolve.includes('outColor=mix(value,old') && resolve.length<1400);
  edit(resolve,`  if(pairMode==1||pairMode==2){
    outColor=storePair(sum,sheetSum,paperCount,kept,missing);return;
  }
  if(rays==0){
    paired=vec4(sum,paperWeight)*.125;
    pairedSheet=sheetSum*.125;
  }
  `+read('resolve'));
  const original=shader.slice(shader.indexOf('          float attenuation=1.-.26*wall;'),
    shader.indexOf('\n        }\n      }\n      // Split the camera ray'));
  assert(original.includes('emission=power*mix(flux'));
  edit(original,`          // In the traced relief the lip of a dark engraving intercepts
          // light on the way out. The prepared plate already covers it.
          float lipExit=!gripChart&&ivory&&reverse?1.-.36*night*cut:1.;
          emission+=power*lipExit*litPorcelain(k,xy,through,(p.z-st.x)/k.z,inset,view,fired,
            grainDepth,cut,wall,(st.zw+xy*k.z)/extent,dark,ivory,reverse,base,kind==6.);`);
  const guide=read('guide');
  edit(shader.slice(shader.indexOf('// Approximate the projected emitting side'),shader.indexOf('// Positive y runs down')),guide+'\n');
  edit('for(int i=0;i<10;i++){','for(int i=0;i<guideSteps;i++){');
  // Other surfaces see the guide by direct sampling. Only add the
  // camera-visible opening here so reflected power isn't counted twice.
  edit('float power=diffuser*noteGain(st.y,noteStops+.20*night);',`
          vec3 power=diffuser*noteGain(st.y,noteStops);
          float height=(p.z-st.x)/k.z;
          if(depth==0&&height>=guideBottom&&height<guideBottom+guideHeight*apertureScale(st.x)){
            for(int j=0;j<litCount;j++)if(emitters[j]==id)emission+=guideLight(j,rd.z,xy);
          }`);
  // Before the driver finishes linking Crown the baked plates already
  // contain normal, thickness and pigment data. Send those measurements
  // through the same diffuser and film, even on the very first gesture.
  // Specialise only the Crown warm-up. The Studio reference and the
  // mobile plate have no second filter. Keep the three distinct samples
  // of the visible arc through the glossy and diffuse integrals.
  function filterArc(src,from,to){
    assert.equal(src.split(from).length,2,'Review Studio light at '+from);
    return src.replace(from,to);
  }
  const visibility=read('visibility');
  const incident=read('incident');
  const studio=require('../../../render/realism/porcelain/pc/live/studio/shaders.cjs')(study,
    {...profile,gain,incident,incidentHeader:split+'uniform vec4 blockers[36];\nuniform sampler2D printInk;\n'+visibility,
      atlas:filterArc(profile.atlas,'sub=clamp(xy/', 'sub=clamp(focusedPoint(xy,gap,seated(data.z))/'),
      spill:read('prepared')});
  const lamp=`
  if(kind==6&&!gripChart)base*=outlineReturn(xy);
  if(gripChart&&night>.5){
    // Keep the polish on the rim. The recessed centre should read
    // as an opening even when a window is directly behind the eye.
    if(kind==6)base=mix(base,surface*incoming*.45,smoothstep(.32,.44,edgeDepth));
    if(kind==4){
      vec3 L=normalize(vec3(.62*side,-.66,.82));
      float edge=1.-smoothstep(.10,.38,edgeDepth);
      base+=edge*glazeBRDF(N,V,L,.092)*vec3(1.04,.97,.87);
    }
  }
  if(negative&&night>.5)name*=.32;
  if(kind==0&&night>.5&&!negative){
    name=max(name,vec3(.86,.818,.72)*(1.-.11*lip));
    if(stone.w==1.||stone.w==3.)base*=1.-.42*${profile.letterBed};
  }
  if(kind!=0&&negative&&(gripChart||stone.z>=10.))base+=backingFill(surface,fill,edgeDepth);
  if(data.w>0.){
    float type=stone.w==0.?1.:stone.w==1.?0.:stone.w==2.?2.:1.25;
    vec3 flux=litPorcelain(vec4(stone.xyz,type),xy,refract(-V,N,1./1.51),z,edgeDepth,
      clamp(dot(V,N),0.,1.),0.,0.,letter,lip,uv,kind==0&&type==1.,kind!=0,negative,surface,kind==6);
    vec3 exitLight=flux*exp2(2.25)*intensity*filamentTint(data.w);
    base+=exitLight;
    name+=exitLight;
  }`;
  assert(studio.face.includes(profile.transmit));
  const prepared=filterArc(studio.face,'float band=1.-smoothstep(.5*w,.5*w+aa,abs(edgeDepth-.136));',
    'float band=gripChart&&kind==6?1.-smoothstep(.32-aa*.5,.32+aa*.5,edgeDepth):1.-smoothstep(.5*w,.5*w+aa,abs(edgeDepth-.136));');
  const warm=filterArc(prepared,'base=enamel*shade*tintLight+',
      'base=firedSurface(enamel,shell?night<.5:dot(enamel,luma)>.20)*shade*tintLight+')
    .replace(profile.transmit,lamp)
    .replace('void main(){','uniform bool gripChart;\nfloat outline(vec2 xy,float k){return shape(xy);}\n'+filament+'\n'+read('face')+'\nvoid main(){');
  const project=filterArc(studio.spill,'void main(){',split+visibility+'\n'+filament+'\nvoid main(){');
  const oldVisibility=project.slice(project.indexOf('  vec2 v=normalize(local+'),project.indexOf('  float h=data.z/stone.z;'));
  assert(oldVisibility.includes('vis*=mix('));
  const spill=filterArc(project,oldVisibility,`
  vec2 direction=normalize(xy),across=vec2(-direction.y,direction.x);
  float vis=0.;
  for(int j=-1;j<=1;j++){
    float side=float(j);
    vec2 from=direction*(1.-.18*abs(side))+across*(.57*side);
    vis+=(j==0?.48:.26)*transmission(row,from,xy,0.,vec2(99.));
  }
`);
  let basis=shader;
  function editBasis(before,after){
    assert.equal(basis.split(before).length,2,'Review Basis change at '+before);
    basis=basis.replace(before,()=>after);
  }
  editBasis('layout(location=0) out vec4 outColor;',`layout(location=0) out vec4 outEmit0;
layout(location=1) out vec4 outEmit1;
layout(location=2) out vec4 outEmit2;
layout(location=3) out vec4 outEmit3;
layout(location=4) out vec4 outEmit4;
layout(location=5) out vec4 outEmit5;
vec3 rayEmit[6];`);
  editBasis('vec3 throughput=vec3(1.),radiance=vec3(0.);',
    'vec3 throughput=vec3(1.),radiance=vec3(0.); for(int b=0;b<6;b++)rayEmit[b]=vec3(0.);');
  editBasis('else if((pairMode==1||pairMode==2)&&wetPair){','else if(wetPair){');
  editBasis('float rough=0.,glaze=0.,ink=0.,matte=0.;',
    'float rough=0.,glaze=0.,ink=0.,matte=0.; vec3 lampEmit=vec3(0.); int lampSlot=-1;');
  const missStart=basis.indexOf('      if(id==-2){');
  const missEnd=basis.indexOf('\n      vec3 p=ro+rd*distanceToHit;',missStart);
  assert(missStart>0&&missEnd>missStart);
  const missBlock=basis.slice(missStart,missEnd);
  assert(missBlock.includes('studio(rd)'));
  editBasis(missBlock,'      if(id==-2)break;');
  const selfStart=basis.indexOf('        if(st.y>0.&&pairMode!=2){');
  const selfEnd=basis.indexOf('\n      }\n      // Split the camera ray',selfStart);
  assert(selfStart>0&&selfEnd>selfStart);
  const selfBlock=basis.slice(selfStart,selfEnd);
  assert(selfBlock.includes('litPorcelain('));
  editBasis(selfBlock,`        if(st.y>0.){
          for(int j=0;j<6;j++){if(j>=litCount)break;if(emitters[j]==id){lampSlot=j;break;}}
          if(lampSlot>=0){
            vec3 power=diffuser*noteGain(1.,noteStops);
            float height=(p.z-st.x)/k.z;
            if(depth==0&&height>=guideBottom&&height<guideBottom+guideHeight*apertureScale(st.x)){
              lampEmit+=guideLight(lampSlot,rd.z,xy);
            }
            float lipExit=!gripChart&&ivory&&reverse?1.-.36*night*cut:1.;
            lampEmit+=power*lipExit*litPorcelain(k,xy,through,(p.z-st.x)/k.z,inset,view,fired,
              grainDepth,cut,wall,(st.zw+xy*k.z)/extent,dark,ivory,reverse,base,kind==6.);
          }
        }`);
  editBasis('emission*=1.-specW;','emission*=1.-specW; lampEmit*=1.-specW;');
  const directStart=basis.indexOf('      radiance+=throughput*emission;');
  const directEnd=basis.indexOf('      vec3 roomGain=',directStart);
  assert(directStart>0&&directEnd>directStart);
  const directBlock=basis.slice(directStart,directEnd);
  assert(directBlock.includes('vec2 uv='));
  editBasis(directBlock,`      if(lampSlot>=0){
        vec3 add=throughput*lampEmit;
        if(lampSlot==0)rayEmit[0]+=add;else if(lampSlot==1)rayEmit[1]+=add;
        else if(lampSlot==2)rayEmit[2]+=add;else if(lampSlot==3)rayEmit[3]+=add;
        else if(lampSlot==4)rayEmit[4]+=add;else if(lampSlot==5)rayEmit[5]+=add;
      }
      if(depth!=0){rand();rand();}
      vec2 uv=vec2(0.);
`);
  editBasis('int light=0;light<roomLights','int light=roomLights;light<roomLights');
  editBasis('radiance+=throughput*incident;','rayEmit[(light-roomLights)/2]+=throughput*incident;');
  editBasis(basis.slice(basis.indexOf('void main(){')),`void main(){
  ivec2 p=pairOrigin.xy+ivec2(gl_FragCoord.xy);
  vec2 point=vec2(float(p.x)+.5,resolution.y-(float(p.y)+.5))*extent/resolution;
  float radius=6.;
  for(int j=0;j<moving;j++){
    radius=min(radius,length(point-regions[j].xy)/regions[j].z);
  }
  if(radius>=6.){
    outEmit0=vec4(0.);outEmit1=vec4(0.);outEmit2=vec4(0.);
    outEmit3=vec4(0.);outEmit4=vec4(0.);outEmit5=vec4(0.);
    return;
  }
  paperWeight=0.;
  seed=(uint(p.x)*1973u+uint(p.y)*9277u+31337u)|1u;
  rand();rand();vec2 B=vec2(rand(),rand()),C=vec2(rand(),rand()),D=vec2(rand(),rand()),E=vec2(rand(),rand());
  vec3 eBody[6],eSheet[6];
  for(int k=0;k<6;k++){eBody[k]=vec3(0.);eSheet[k]=vec3(0.);}
  int paperCount=0,kept=0;
  for(int i=0;i<8;i++){
    seesPrint=false;
    seed=(uint(p.x)*1973u+uint(p.y)*9277u+uint(i/4)*26699u+uint(i%4)*104729u)|1u;
    vec2 tile=vec2(i%2,(i/2)%2);
    rand();rand(); vec2 sub=cameraSample(E,tile,i/4);
    float index=float(i);
    vec2 coat=quartet(B,index,vec2(.43015971,.75487767));
    vec2 lampUV=fract(C+index*vec2(.61803399,.41421356));
    float before=paperWeight;
    path(point,sub*extent/resolution,vec2(0.),coat,lampUV,quartet(D,index,vec2(.56984029,.24512233)));
    if(wetPair&&seesPrint)continue;
    if(paperWeight>before){
      paperCount++;
      for(int k=0;k<6;k++)if(k<litCount)eSheet[k]+=rayEmit[k];
    }else{
      for(int k=0;k<6;k++)if(k<litCount)eBody[k]+=rayEmit[k];
    }
    kept++;
  }
  outEmit0=storePair(eBody[0],eSheet[0],paperCount,kept,0);
  outEmit1=storePair(eBody[1],eSheet[1],paperCount,kept,0);
  outEmit2=storePair(eBody[2],eSheet[2],paperCount,kept,0);
  outEmit3=storePair(eBody[3],eSheet[3],paperCount,kept,0);
  outEmit4=storePair(eBody[4],eSheet[4],paperCount,kept,0);
  outEmit5=storePair(eBody[5],eSheet[5],paperCount,kept,0);
}`);
  return {shader,basis,warm,spill,unpack:read('unpack'),film:read('film'),tooth,expose,vertex,probe:Buffer.from(probe,'base64')};
};
