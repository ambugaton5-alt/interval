// Apply to disposable browser responses only. Fail closed when a hook moves.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = f => fs.readFileSync(f,'utf8');
const local = f => read(path.join(__dirname, f));
function patch(source, anchor, code) {
  assert.equal(source.split(anchor).length,2,anchor);
  return source.replace(anchor,()=>code);
}

function build(refined=false) {
  const generated = read('folio-lit.js');
  let source = read('dev/src/folio/folio-lit.js');
  const light = generated.match(/vec3 pageLight[^}]+\}[^}]*\}/g);
  assert.equal(light.length,2);
  for(const [i,name] of ['u_night','u_vnight'].entries()){
    assert(light[i].includes('if ('+name+' >'));
    source = patch(source,'/*@@PAGE_LIGHT_GLSL:'+name+'@@*/',light[i]);
  }
  const insert = '  float dIn = -(sdp - hs * step(0.5, v_k.w));';
  source = patch(source,insert,local(refined?'refine/phone.glsl':'phone.glsl')+'\n'+insert);
  source = patch(source,'vec2 wOff = vec2(1.18, -1.56)', 'vec2 wOff = (matId > 5.5 ? vec2(.31,-1.05) : vec2(1.18, -1.56))');
  // A sounding mark must never get a second, differently coloured face.
  // Share this predicate with the page's glass pass, keeping the legacy path
  // for degree colours, paper, outline marks and non-neck surfaces.
  const eligible = `k => k.glass && k.el?.matches('.udf-n:is(.k-note,.k-tonic,.s-hex,.s-dia):not(.t-pn,.is-mini,.is-small,.is-dim,.k-ghost,.k-target,.k-chromatic,[class*="t-dg"])')`;
  source = 'window.eligible1121 = '+eligible+';\n'+source;
  source = patch(source,'const lSig = lamps.map',`const active1121 = new Map((s.faces || []).map(a=>[a.k,a]));
    const lSig = Array.from(active1121.values(),a=>[a.k.id,a.I,a.swell].join(':')).join(',')+'|'+lamps.map`);
  source = patch(source,'const sc = live ? was[o + 3]',`const chosen = window.eligible1121(k);
      const hit = chosen && active1121.get(k);
      const sc = hit ? hit.swell || 1 : live ? was[o + 3]`);
  source = patch(source,'ic[0], ic[1], ic[2], matId','chosen ? (hit ? hit.I : 0) : ic[0], ic[1], ic[2], chosen ? 6 : matId');
  if(refined){
    source=patch(source,'float att = lp.z / (1.0 + d2 / 3600.0);',
      'float att = lp.z / (1.0 + d2 / 390.0) * (matId > 4.5 ? .14 : .48);');
  }
  return source;
}

async function install(p,{pc=false,refined=false,porcelain=null,optics=false,film=false,radiance=false,studio=false,evening=false,transfer=false}={}) {
  if(transfer)evening=true;
  if(evening)studio=true;
  if(studio)radiance=true;
  const lamps=radiance&&require('./radiance/material.cjs');
  if(lamps)film=true;
  const cut=film&&require('./film/material.cjs');
  const study=(optics||film)&&require('./optics/material.cjs');
  if(study)porcelain=['pillow','jade'];
  const model=porcelain&&require('./porcelain/model.cjs');
  if(model)refined=true;
  let body=model?model.fast(build(true),...porcelain):build(refined);
  if(study)body=study.fast(body,patch);
  if(cut)body=cut.fast(body,patch);
  if(lamps)body=lamps.fast(body,patch);
  if(studio)body=require('./studio/material.cjs').fast(body,patch);
  if(evening)body=require('./evening/material.cjs').fast(body,patch);
  if(transfer)body=require('./transfer/material.cjs').fast(body,patch);
  const folder=refined?'refine/':'';
  if(pc) await p.addInitScript({content:model?model.tracer(...porcelain,optics,film,radiance,studio,evening,transfer):local(folder+'pc.js').replace('/*PT_FRAGMENT*/',()=>JSON.stringify(local(folder+'pc.glsl')))});
  await p.route('**/folio-lit.js*',r=>r.fulfill({contentType:'application/javascript',body}));
  let html = read('index.html');
  if(study)html=study.paper(html,patch);
  if(cut)html=cut.paper(html,patch);
  if(lamps)html=lamps.paper(html,patch);
  if(studio)html=require('./studio/material.cjs').paper(html,patch);
  const site='e.cards&&a.liveOn&&$.cards(t,e,a,c,x,$t,R)';
  const trace=pc?',window.trace1121(a)':'';
  html=patch(html,site,'e.cards&&a.liveOn&&($.cards(t,e,a,c,x,$t,R),v=v.filter(h=>!window.eligible1121(h.k))'+trace+')');
  if(refined){
    // The card program already shades the neighbours. Limit the second
    // additive pass over printed stock so it cannot turn outlines into lamps.
    html=patch(html,'float cap = mix(0.8, 0.24, m * (1.0 - rim));',
      'float cap = mix(0.50, 0.086 + 0.082 * rim, m);');
    html=patch(html,'float face = mix(0.5, 0.3, m);','float face = mix(0.41, 0.11, m);');
  }
  if(pc){
    html=patch(html,'a.tMask||(a.tMask=', 'a.mask1121=v,a.tMask||(a.tMask=');
    html=patch(html,'a.tInk||(a.tInk=', 'a.print1121=v,a.tInk||(a.tInk=');
  }
  await p.route('**/index.html*',r=>r.fulfill({contentType:'text/html',body:html}));
}
module.exports={install,build};
