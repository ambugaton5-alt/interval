'use strict';
const base=require('../../../render/realism/porcelain/pc/live/studio/exposure/opal/optics.cjs');
const fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'app.js'),'utf8').replaceAll('\r\n','\n');
// The window is fixed to the full sheet. A broad neutral bounce fills
// the far frets while a diffuser cuts the bright end of the window.
// Use the same incident field on paper, enamel and inlaid letters.
const uv='vec2(side<0.?uv.x:1.-uv.x,uv.y)';
const sculpt=position=>'vec2 pq=('+position+'-vec2(.36,.06))/vec2(.62,.95);float sculpt=1./(1.+.72*dot(pq,pq));';
// Crown takes this neck over a moment later. Give the plate Crown's settled
// stock and room falloff so the change of renderer cannot be seen. This sits
// after the window, where the charts leave the shared pass.
const settle='if(night>.5){'+sculpt(uv)+
  'float along=(side<0.?uv.x:1.-uv.x)-.42;light*=1.06*(1.-.07*uv.y)/(1.+2.*along*along)/(.52+.58*sculpt);}'+
  'else light*=vec3(1.,.908,.787);\n    ';
const ground=base.groundFor().replace('vec3 pool=texture(illumination,'+uv+').rgb;\n      ',
  sculpt(uv)+'vec3 pool=vec3(.126,.120,.112)*sqrt(.52+.58*sculpt);')
  .replace('vec3(.022,.015,.010)','vec3(.014,.012,.010)')
  .replace('color=vec4(light*pass,1.);',settle+'color=vec4(light*pass,1.);');
if(!ground.includes(settle))throw Error('Review the prepared stock');
if(!ground.includes('float sculpt='))throw Error('Review the night stock');
// A single clean cell avoids the historical baked spotlight. The studio
// key and fill are evaluated in sheet coordinates even on a long neck.
const nightCell='night>.5?vec2(5.,2.):';
const nightFace=sculpt('pos')+`
    incoming=vec3(.58,.55,.51)*(.66+.42*sculpt)-(.6-fill)*vec3(.24,.22,.20);
    incoming=max(vec3(.12),incoming);`;
const ivoryLight=`vec3 L=normalize(vec3(.45*side,-.58,.86));
      reflection+=.82*glazeBRDF(N,V,L,.11);
      shade*=.60+.52*max(0.,dot(N,L));`;
// The desk lamp changes incident light, never camera exposure. Keep the
// original dimmers on the sky, window and strip. Night has more local
// contrast, so it needs less additional power than the daylight rig.
const lift='exp2(mix(.18,.10,night))';
const beam=base.beam.replace('return vec3(1.028,1.,.96)*','return '+lift+'*vec3(1.028,1.,.96)*');
if(beam===base.beam)throw Error('Review study lamp calibration');
// The marker's CSS colour arrives as display RGB. Calibrate its diffuse
// reflectance for each room once in the shader source. The prepared and
// traced paths use different shape numbers but share this conversion.
const rootPigment=rgb=>`(pow(${rgb},vec3(2.2))*mix(vec3(.30,.252,.237),vec3(.233,.064,.050),night))`;
const notePigment=rgb=>`(pow(${rgb},vec3(2.2))*mix(vec3(.42,.47,.50),vec3(.164,.188,.232),night))`;
// White letters need a more opaque bed than dark letters. Keep the
// coating thin at the perimeter so the full colour reaches the edge.
const letterBed='(1.-smoothstep(.32,.68,length(xy)))';
// Recover the same red base as the square from the older diamond plate.
const chordBody=`
    surface=vec3(.37,.017,.015);
    float diffuse=max(0.,raw.g-raw.r);
    base=raw+diffuse*vec3(3.1,-.92,-.21);
`;
const emission=require('./emission.cjs');
// Only the diffuse component carries pigment. The prepared plate already
// includes indirect illumination, while Crown integrates it live.
const finish=`
  if(kind==0&&stone.w==2.){
    float body=max(0.,base.r-base.g);
    surface=2.34*${rootPigment('glaze.rgb')};
    base=max(vec3(0.),base+body*(surface-vec3(.37,.017,.015))/.353);
    // Match the continuous fill behind Crown's clear inserts.
    inscription=vec3(.98,.935,.85)+vec3(.12,.112,.098)/max(incoming,vec3(.23));
  }else if(kind==0&&(stone.w==1.||stone.w==3.)){
    // Recover the diffuse dye from the baked red square (stone.w==1) or blue hexagon (stone.w==3).
    vec3 oldDye=stone.w==1.?vec3(.37,.017,.015):vec3(.014,.061,.284);
    float diffuse=stone.w==1.?max(0.,base.r-base.g)/.353:max(0.,base.b-base.r)/.27;
    surface=2.34*${notePigment('glaze.rgb')};
    base=max(vec3(0.),base+diffuse*(surface-oldDye));
  }`+emission.finish+`
  if(kind==0&&stone.w==2.)base*=1.-.16*night*${letterBed};
  if((kind==4||kind==5)&&dot(inscription,luma)>.2)base*=1.-.24*${letterBed};
`;
module.exports={...base,...emission,...require('./print.cjs'),chordBody,finish,rootPigment,notePigment,letterBed,
  ground:'uniform bool gripChart;\n'+ground,uv,nightCell,nightFace,ivoryLight,beam,app};
