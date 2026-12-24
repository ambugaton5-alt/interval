// Extend the studio renderer in a disposable source snapshot. Keep the
// original optics, scene clocks, self-light and fallback on the same path.
const fs=require('node:fs');
const path=require('node:path');
const local=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replaceAll('\r\n','\n');
function face(source,replace){
  return replace(source,[
    ['// Studio 02.', '// Studio 03.'],
    ['bool black=matId>6.5, ivory=!black&&kind==1.;',
     'bool black=matId==7., pearl=matId==8., custom=matId>=9., split=matId==10., ivory=matId==6.&&kind==1.;'],
    ['2.*u_night+(black?1.:0.)','2.*u_night+(custom?5.:pearl?4.:black?1.:0.)'],
    ['vec2(.472)))*.25;', 'vec2(.472)))*vec2(.25,.125);'],
    ['room*.10+vec2(fired,grain)*.021','room*.10+vec2(.04,-.055)*v_i.b/radius+vec2(fired,grain)*.021'],
    ['vec3 bounce=vec3(0.);',local('body.glsl')+'\n  vec3 bounce=vec3(0.);'],
    ['// One bit for every clear path.', '// Soft visibility for each lamp.'],
    ['if(mod(floor(v_i.g/exp2(float(j))),2.)<.5)continue;',
     'float visible=mod(floor((v_i.g+.5)/exp2(3.*float(j))),8.)/7.;\n    if(visible<.01)continue;'],
    ['bounce+=u_LC[j]', 'bounce+=visible*u_LC[j]'],
    ['}else if(power>0.){',`}else if((pearl||custom)&&power>0.){
    float center=exp(-2.54*dot(pos,pos));
    float seam=exp(-133.*(inset-.145)*(inset-.145));
    vec3 source=custom?(.075+.83*pigment):vec3(1.,.57,.188);
    flux=source*(.085+.39*center+.30*seam)*density*top*(1.-.84*labSeam);
    if(pearl)flux*=mix(1.,.106,u_night);
  }else if(power>0.){`],
    ['float cut=lab;',`if(pearl){
    letter=mix(vec3(.012,.014,.018),vec3(.76,.694,.54),u_night);
    if(v_k.w>.12)letter=mix(letter,v_k.rgb*mix(.23,1.,u_night),.42);
    transmitted=u_night*inlayLight(xy);
  }else if(custom){
    float white=split?1.-step(.255,dot(pigment,vec3(.213,.715,.072))):step(.42,dot(v_k.rgb,vec3(.213,.715,.072)));
    letter=mix(vec3(.015,.011,.009),vec3(.84,.74,.59),white);
    transmitted=white*inlayLight(xy);
  }
  float cut=lab;`],
    ['vec3 extra=bounce+power*flux;',`// A fine bevel cuts through the crown where the actual glyph begins.
  float tooth=clamp(dot(lg,ld),-1.,1.);
  substrate+=vec3(.29,.25,.21)*max(tooth,0.)*(1.-lab)*mix(.78,.39,u_night);
  inscription*=1.-.16*labInSh/(1.+power);
  inscription+=vec3(.102,.094,.082)*max(-tooth,0.)/(1.+power);
  vec3 extra=bounce+power*flux;`]
  ]);
}
function finish({target,board,root,replace,read}){
  fs.writeFileSync(target,replace(read(target),[
    ["!!s.host.closest('.iv-jam-neck')","Porcelain.neck(s)"],
    ['if (!k.glass || !k.fill) return;', 'if (!(k.glass || s.clay?.selected.has(k)) || !k.fill) return;'],
    ['if (k.glass && k.fill && k.el &&','if ((k.glass || s.clayDrawn?.has(k)) && k.fill && k.el &&'],
    ['const f = lin(fill), kc = lin(st), ic = lin(k.ink || fill);',`const paint=s.clay?.selected.get(k);
      const f=lin(glazed ? k.fill : fill), ic=lin(k.ink || fill);
      // CSS can replace the authored stroke with a paper cut on a lit neck.
      // Resolve outlined comparison roles before applying the same glaze.
      const edgeInk=k.type===0 ? (s.night?[251,113,72]:[188,51,23]) :
        k.type===1.25 ? (s.night?[114,171,253]:[30,76,165]) :
        s.night?[200,188,169]:[58,52,49];
      const kc=lin(paint?.band ? paint.edge || edgeInk : paint?.id===9 ? k.ink || edgeInk : glazed ? k.splitInk || k.skc || st : st);
      const band=paint?.band ? Math.min(.24, Math.max(.15,(k.sw||0)/k.M)) : .087;`],
    ['porcelain.add(k);','Porcelain.neighbours(s,marks,k,x,y,k.M*sc,R2);\n        porcelain.add(k);'],
    ['k.po ? 1 : 0, ic[0]', 'glazed ? k.splitAxis || band : k.po ? 1 : 0, ic[0]'],
    ['glazed ? (s.clay.selected.get(k).black ? 7 : 6) : matId','glazed ? paint.id : matId'],
    ['float r1 = ringAt(v_g, dRing, th), r2 = ringAt(v_h, dRing, th)',
     'float r1 = v_g.z<0. ? 0. : ringAt(v_g, dRing, th), r2 = v_h.z<0. ? 0. : ringAt(v_h, dRing, th)'],
    ['if (hit) sc = hit.swell || 1;',`if (hit?.swell) sc=hit.swell;
        if (glazed) {
          out.set(this.clay.selected.get(k).dye,o+6);
        }`],
    // The field's red channel remains the exact distance field. Its three
    // spare channels accumulate local absorption with the same MIN blend.
    ['gl_FragColor = vec4(vec3(clamp((d + 8.0) / 32.0, 0.0, 1.0)), 1.0);',`float gap=max(0.,d)/max(.1,v_c.w);
    float lift=max(0.,h-3.68*v_c.w);
    float nearPaper=exp(-.235*gap-.19*lift)*al;
    gl_FragColor=vec4(clamp((d+8.)/32.,0.,1.),1.-nearPaper*v_h.yzw);`],
    ['rad *= mix(u_expo, mix(0.84, 0.76, u_vnight), icov);',`rad *= mix(u_expo, mix(0.84, 0.76, u_vnight), icov);
  if(u_live>.5) rad*=SDFTEX(uv).gba;`]
  ]));
  fs.writeFileSync(board,replace(read(board),[
    ['const top = super.lights(now);\n      this.dipU',`const top = super.lights(now);
      this.silentPoses=[];
      this.dipU`],
    ['if (top.length < NL) top.push(e);\n        }',`if (FL?.clayEnabled(this)) this.silentPoses.push(e);
          else if (top.length < NL) top.push(e);
        }`],
    ['else { const e = { k, I: 0, lift }; if (top.length < NL)',`else if (FL?.clayEnabled(this)) this.silentPoses.push({ k,I:0,lift });
        else { const e = { k, I: 0, lift }; if (top.length < NL)`],
    ['if (!lb || !lb.textContent) continue;', "if (!lb || !lb.textContent || k.el?.classList.contains('is-small')) continue;"]
  ]));
  fs.appendFileSync(path.join(root,'dev/src/page/blocks/56-iv-marks.css'),'\n'+local('family.css'));
  require('../ink-preview/assemble.cjs')(root);
}
module.exports=root=>require('../porcelain-v2/assemble.cjs')(root,{
  directory:__dirname,
  runtime:material=>local('family.js').replace('/*@@MATERIAL@@*/null',JSON.stringify(material)),
  optics:local('reflection.glsl'),face,finish
});
