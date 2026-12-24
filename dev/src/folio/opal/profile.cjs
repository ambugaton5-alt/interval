'use strict';
const base=require('../../../render/realism/porcelain/pc/live/studio/exposure/opal/optics.cjs');
const fs=require('node:fs'),path=require('node:path');
const app=fs.readFileSync(path.join(__dirname,'app.js'),'utf8').replaceAll('\r\n','\n');
// The window is fixed to the full sheet. A broad neutral bounce fills
// the far frets while a diffuser cuts the bright end of the window.
// Use the same incident field on paper, enamel and inlaid letters.
const room=`vec2 pq=(vec2(side<0.?uv.x:1.-uv.x,uv.y)-vec2(.36,.06))/vec2(.62,.95);float sculpt=1./(1.+.72*dot(pq,pq));pool=vec3(.126,.120,.112)*sqrt(.52+.58*sculpt);`;
// A grip occupies a narrow part of the neck's light field. Sample the
// same softly lit patch for the paper and the porcelain above it.
const field=uv=>`texture(illumination,gripChart?vec2(.38,.12)+vec2(.24,.76)*${uv}:${uv})`;
const uv='vec2(side<0.?uv.x:1.-uv.x,uv.y)';
const stock=base.groundFor(room);
const ground=stock.replace('texture(illumination,'+uv+')',field(uv));
if(ground===stock)throw Error('Review the grip light field');
// The desk lamp changes incident light, never camera exposure. Keep the
// original dimmers on the sky, window and strip. Night has more local
// contrast, so it needs less additional power than the daylight rig.
const lift='exp2(mix(.18,.10,night))';
const beam=base.beam.replace('return vec3(1.028,1.,.96)*','return '+lift+'*vec3(1.028,1.,.96)*');
if(beam===base.beam)throw Error('Review study lamp calibration');
// The marker's CSS colour arrives as display RGB. Calibrate its diffuse
// reflectance for each room once in the shader source. The prepared and
// traced paths use different shape numbers but share this conversion.
const rootPigment=rgb=>`(pow(${rgb},vec3(2.2))*mix(vec3(.314),vec3(.25,.072,.058),night))`;
const notePigment=rgb=>`(pow(${rgb},vec3(2.2))*mix(vec3(.52),vec3(.20,.21,.24),night))`;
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
  ground:'uniform bool gripChart;\n'+ground,field,room,beam,app};
