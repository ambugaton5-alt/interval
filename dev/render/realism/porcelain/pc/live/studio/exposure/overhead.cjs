'use strict';
const path=require('node:path'),assert=require('node:assert/strict');
const {main,spec}=require('../../bake.cjs');
const settings={...spec,tiltY:0,nightRange:6,covered:true};
function project(s){
  function replace(from,to){
    assert.equal(s.split(from).length,2,'Recheck overhead optics at '+from);
    s=s.replace(from,()=>to);
  }
  // Every primary ray is perpendicular to the board. Secondary rays still
  // see the studio, the area lights and every point on the actual profile.
  replace('vec3 rd=normalize(vec3(sheet,0.)-eye);','vec3 rd=vec3(0.,0.,-1.);');
  replace('vec3(.517,.046,.018)','vec3(.49,.024,.022)');
  // A neutral opal insert and low-iron clear coat share the same white
  // source. The ivory body can still reflect a warm room at night.
  replace('vec3(.76,2.24,5.26)','vec3(1.46,1.50,1.56)');
  replace('vec3(1.68,.86,.31)','vec3(.98,.98,.98)');
  // The glaze remains clear. Use much finer chromatic variation in the
  // red body and leave the white window reflection free of pigment.
  replace('float fired=kiln(q);',`float variation=k.w==0.?.070:k.w==1.?.45:.20;
        float fired=variation*kiln(q);`);
  replace('float grainDepth=kiln(shifted);','float grainDepth=variation*kiln(shifted);');
  replace('wave*(dark?.023:.038)','wave*(dark?.016:.012)');
  replace('base=mix(base,vec3(.162,.083,.042),.27*edgeFiring);',
    'base=mix(base,k.w==0.?vec3(.104,.005,.009):vec3(.108,.067,.043),.22*edgeFiring);');
  replace('if(dark)albedo=mix(albedo,vec3(.039,.032,.025),slit);','');
  // Light in charcoal escapes through a thin smoked translucent substrate.
  // It is not a geometric ring. Use the same refracted path as other dies.
  replace(`emission=power*attenuation*rho*(cut*inlayLight(xy)*vec3(1.,.689,.336)
              +slit*vec3(1.,.345,.035)*(.48+.32*view));`,
    `emission=power*attenuation*rho*.145*throughClay(k.w,xy,through,
              max(.03,(p.z-st.x)/k.z),1.18,view,lip,grainDepth);`);
  return s;
}
const dir=path.join(__dirname,'fields');
module.exports={project,settings,dir};
if(require.main===module)main({project,settings,dir}).catch(e=>{console.error(e);process.exitCode=1});
