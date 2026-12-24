// Compose the opted-in Jam renderer before running either application builder.
// Fail on a moved source anchor. The historical application remains reproducible.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {createHash} = require('node:crypto');
const {prepare,palette} = require('../porcelain-v1/assemble.cjs');
const read = name => fs.readFileSync(path.resolve(__dirname,name),'utf8').replaceAll('\r\n','\n');
const previous = name => read('../porcelain-v1/'+name);

function replace(text, changes) {
  for(const [from,to] of changes){
    assert.equal(text.split(from).length,2,from);
    text=text.replace(from,()=>to);
  }
  return text;
}
module.exports=function assemble(root,family){
  const {target,board}=prepare(root);
  const texture=fs.readFileSync(path.join(family?.directory || __dirname,'glaze.webp'));
  const name='glaze-'+createHash('sha256').update(texture).digest('hex').slice(0,12)+'.webp';
  fs.writeFileSync(path.join(root,name),texture);
  const material=JSON.parse(previous('material.json'));
  material.version='studio-02';
  material.nightBoost=.2;
  material.paperGain=[.136,.223];
  material.roles.root.pigment=[.015,.107,.034];
  if(family) material.version='studio-03';
  const shared=family ? family.runtime(material) : replace(previous('porcelain.js'),[
    ['/*@@MATERIAL@@*/null', JSON.stringify(material)],
    ['? paint : null;', '? Finish.paint(role,paint) : null;'],
    ['!s.host.closest(key)', '!s.host.closest(key) || !Finish.available(s)'],
    ["if (host && shown !== host.hasAttribute('data-porcelain')) host.toggleAttribute('data-porcelain', shown);",
     "if (host && shown && host.dataset.porcelain !== Finish.mode) host.dataset.porcelain=Finish.mode;\n"+
     "    if (host && !shown) host.removeAttribute('data-porcelain');"]
  ]);
  const optics=previous('optics.glsl').replace('/*@@GLAZES@@*/',
    ['uniform sampler2D u_glaze;',palette('extinction'),
     'float noteStops(){return '+material.noteStops+'+'+material.nightBoost+'*u_night;}'].join('\n'));
  let folio=read(target).replaceAll('/*@@EDGE@@*/',()=>previous('edge.glsl'));
  folio=replace(folio,[
    ['/*@@PORCELAIN@@*/',read('finish.js').replace('/*@@ATLAS@@*/',name).replace('naturalHeight===512','naturalHeight==='+(family?1024:512))+'\n'+shared],
    ['/*@@OPTICS@@*/',family ? optics+'\n'+family.optics : optics],
    ['/*@@FACE@@*/',family ? family.face(read('face.glsl'),replace) : read('face.glsl')],
    ['glazed ? 6 : matId','glazed ? (s.clay.selected.get(k).black ? 7 : 6) : matId'],
    ['gl.uniform1i(u.u_clay, s.clay ? 1 : 0);',
     'gl.uniform1i(u.u_clay, s.clay ? 1 : 0);\n      if (s.clay) Finish.bind(gl,C);'],
    // The atlas contains the rolled shoulder. Keep the projected foot thin
    // enough to clear the next string in Write and keep printed paths intact.
    ['vec2(.31,-1.05)', 'vec2(.01,-.068) * (13.*s/u_unit) / (wallScale*clamp(sc,.65,1.18))'],
    ['(k.sw || 0) / 2 * sc, kc[0]', 'glazed ? 0 : (k.sw || 0) / 2 * sc, kc[0]'],
    ['(night ? .61 : .565)', '(night ? .95 : .74)'],
    ['(night ? .67 : .673)', '(night ? .71 : .83)'],
    ['night ? .406 : .354','night ? .28 : .39'],
    ['ty==1.?.79:ty==2.?.715:.76','ty==1.?.85:ty==2.?.74:.78'],
    ['float h2=max(.01,L.w*L.w);','float h2=max(.01,(L.w-.035)*(L.w-.035));'],
    ['direct=on*vis*factor*phi*mix(.052,.053,u_night)*clamp(dot(nl,l)/max(l.z,.08),.4,1.6);',
     'vec3 low=normalize(vec3(-q,sqrt(h2)));\n'+
     '    float relief=clamp(dot(mix(n,nl,.26),low)/max(low.z,.08),.37,1.63);\n'+
     '    direct=on*vis*factor*phi*mix(.052,.053,u_night)*relief;'],
    ['out[o + 4] = (flat ?', 'out[o + 4] = glazed ? 3.68 * k.M / this.mMed + (hit?.lift ?? Math.max(0,sc-1)*LIVE_LIFT) : (flat ?']
  ]);
  assert(!/\/\*@@(?!PAGE_LIGHT_)/.test(folio));
  fs.writeFileSync(target,folio);
  // The live field already casts the raised glazed piece. Neither the old
  // raised shadow nor the screen blend should repaint its opaque surface.
  fs.writeFileSync(board,replace(read(board),[
    // The old SVG path is wider at the corners. Use one silhouette in the
    // projected light, lamp self-occlusion, face and shadow passes.
    ['//@CAST_EDGE',previous('edge.glsl')+
      '\nfloat castEdge(vec2 q,float t,float s,float flag){\n'+
      '  if(flag<0.)return clayEdge(q/(13.*s),t)*13.*s;\n'+
      '  return sdShape(q,t,s);\n}\n//@CAST_EDGE'],
    ['float sd = sdOwn(pu, q, ty, sc);',
     'float sd = u_T[j].w<0. ? castEdge(q,ty,sc,u_T[j].w) : sdOwn(pu,q,ty,sc);'],
    ['1000.0 : sdShape(Q - L.xy, ty, sc);','1000.0 : castEdge(Q - L.xy, ty, sc,u_T[j].w);'],
    ['sdShape(Q - L2.xy, u_T[k].x, u_T[k].y)', 'castEdge(Q - L2.xy, u_T[k].x, u_T[k].y,u_T[k].w)'],
    ['float sd = sdOwn(pu, q, u_T[j].x, u_T[j].y);',
     'if(u_T[j].w<0.)continue;\n    float sd = sdOwn(pu, q, u_T[j].x, u_T[j].y);'],
    ['float isMk = (1.0 - step(2.5, ty))', 'if(u_T[j].w<0.)sss=0.;\n    float isMk = step(0.,u_T[j].w) * (1.0 - step(2.5, ty))'],
    ['s.tooth * (s.night ? 0.46 : 0.58)', 's.tooth * (s.clay ? (s.night ? .84 : 1.32) : (s.night ? .46 : .58))'],
    ['float hgt = L.w + TH;', 'if(u_T[j].w<0.) on=0.;\n    float hgt = L.w + TH;'],
    ['if (u_clay) cap = mix(0.50, 0.086 + 0.082 * rim, m);',
     'if (u_clay) cap = .50 * (1. - m);']
  ]));
  if(family) return family.finish({target,board,root,replace,read});
  const key='.iv-jam-neck[data-porcelain] .mk-sym';
  const swatches=Object.entries(material.roles).map(([role,paint])=>{
    const colour=paint.pigment.map(x=>Math.round(255*Math.pow(x,1/2.2))).join(',');
    return key+'.is-'+role+' .mk-shape{fill:rgb('+colour+');stroke:none}';
  });
  swatches.push('.iv-jam-neck[data-porcelain="mixed"] .mk-sym.is-tone .mk-shape,'+
    '.iv-jam-neck[data-porcelain="black"] .mk-sym .mk-shape{fill:#1f1916;stroke:#836e5c;stroke-width:1}',
    '.iv-jam-neck[data-porcelain="ivory"] .mk-sym.is-tone .mk-shape{stroke:#8e7962;stroke-width:1}');
  fs.appendFileSync(path.join(root,'dev/src/page/blocks/56-iv-marks.css'),
    '\n@layer overrides {\n'+swatches.join('\n')+'\n}\n');
};
