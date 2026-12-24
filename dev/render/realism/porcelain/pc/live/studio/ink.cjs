'use strict';
// Applied only to the disposable Studio sources after Live integration.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
module.exports=function ink(dir){
  assert.notEqual(fs.realpathSync(dir),fs.realpathSync(path.resolve(__dirname,'../../../../../../..')));
  const files=new Map();
  function source(name){
    const file=path.join(dir,'dev/src/page',name);
    files.set(file,fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'));
    return (from,to)=>{
      const js=files.get(file);
      assert.equal(js.split(from).length,2,'Recheck Studio ink in '+name+' at '+from);
      files.set(file,js.replace(from,()=>to));
    };
  }

  // Keep the two musical anchors before SVG shortens a straight line.
  // Only the printer reads them. Picking, the fallback and export use
  // the unchanged SVG, including its authored arrows and curved voices.
  const board=source('module/03-neck-board.js');
  board('if (N.curve && !N.points) {',`E.__inkSpan = null;
        if (N.curve && !N.points) {`);
  board('if (N.points) ae = N.points.map(qe);',`if (N.points) {
            ae = N.points.map(qe);
            if (ae.length === 2) E.__inkSpan = ae;
          }`);
  board('ut = N.kind === "spine" ? 0 : Math.min(1.2 * Y + 4, dt * .42);',
    `ut = N.kind === "spine" ? 0 : Math.min(1.2 * Y + 4, dt * .42);
            E.__inkSpan = [de,pe];`);

  const page=source('blocks/19-fw-script.js');
  // The plate goes straight to the GPU. Keep it between impressions, and
  // don't force a readback-oriented software canvas on each chord change.
  page('this.wetPlate = this.inkMotion ? ic : null;',
    'this.wetPlate = this.pcTrace || this.inkMotion ? ic : null;');
  page("const x=ic.getContext('2d',{willReadFrequently:true});",
    "const x=ic.getContext('2d',{willReadFrequently:!this.pcTrace});");
  // Preserve the optical shifts and smaller accidentals of the app's own
  // labels. Unsupported runs retain SVG ownership, including hidden text.
  page('const shape=sheetGeometry(el,c);',`let shape=sheetGeometry(el,c), glyphs;
    if (!shape && s.pcTrace && kind==='text' && el.matches('.udf-n-label,.udf-n-sub') &&
        el.childElementCount && el.getStartPositionOfChar) {
      try {
        const parts=[];
        let n=0;
        for (const span of el.childNodes) {
          if (span.localName!=='tspan' || span.childElementCount || opacity(span)!==alpha ||
              span.hasAttribute('rotate') || span.getAttribute('aria-hidden')==='true') break;
          const sc=getComputedStyle(span);
          if (sc.fill!==c.fill || sc.fillOpacity!==c.fillOpacity || sc.stroke!==c.stroke) break;
          const font=[sc.fontStyle,sc.fontWeight,sc.fontSize,sc.fontFamily].join(' ');
          for (const ch of span.textContent) {
            const pos=el.getStartPositionOfChar(n);
            parts.push([ch,pos.x,pos.y,font]); n+=ch.length;
          }
        }
        if (parts.length && n===el.getNumberOfChars()) {
          glyphs=parts; shape=[0,0,parts.map(g=>g[0]).join('')];
        }
      } catch {} // The browser can defer text layout during a font swap.
    }`);
  page('const item={kind,shape,xf,fill,fa,rule:c.fillRule,string};',`const item={kind,shape,xf,fill,fa,rule:c.fillRule,string};
    if (s.pcTrace) {
      // Sign the roles with each record. Outgoing impressions often outlive
      // their source element, and a recycled group may now mean another grip.
      const group=el.parentNode;
      item.die=el.getAttribute('class')||'';
      if (glyphs) item.glyphs=glyphs;
      if (group.classList.contains('udf-n-ring')) item.die+=' ring';
      if (group.classList.contains('udf-ribbon') && group.classList.contains('is-active')) item.die+=' active';
      if (group.classList.contains('udf-link')) {
        item.die+=' '+group.getAttribute('class');
        if (group.__inkSpan && el.matches('.udf-link-a,.udf-link-b')) {
          const [a,b]=group.__inkSpan;
          const dx=b.x-a.x,dy=b.y-a.y,length=Math.hypot(dx,dy);
          if (length>0) {
            // Exact pitches get two separate impressions with open space
            // between them, so crossing strings survive the centre of a pair.
            const q=group.classList.contains('k-unison') ?
              (el.classList.contains('udf-link-a') ? 2.225 : -2.225)/length : 0;
            const point=p=>(p.x-dy*q)+','+(p.y+dx*q);
            item.shape=['M'+point(a)+'L'+point(b)];
            item.span=length;
          }
        }
      }
    }`);
  page('const length=r.sa && el.getTotalLength?.() || 0;',
    'const length=r.sa && (r.span || el.getTotalLength?.()) || 0;');

  // Use the existing clip, path parser, nib, exposure and pacing for the
  // entire impression. A type counter gets a little relief in dense print.
  page('  function stroke(){\n    if(!r.sa) return;',`  function letters(outline) {
    const op=outline?'strokeText':'fillText';
    if (!r.glyphs) { x[op](w,u,v); return; }
    x.textAlign='left';
    for (const [ch,px,py,font] of r.glyphs) {
      x.font=font;
      x[op](ch,px,py);
    }
  }
  if (text && r.relief && r.fa) {
    x.globalCompositeOperation='destination-out';
    x.strokeStyle='#000';
    x.globalAlpha=.74*r.fa;
    x.lineWidth=r.relief;
    x.lineJoin='round';
    letters(true);
    x.globalCompositeOperation='source-over';
  }
  if (r.overprint) x.globalCompositeOperation=r.overprint;
  function stroke(){
    if(!r.sa) return;`);
  page('if(text) x.strokeText(w,u,v); else x.stroke(p);','if(text) letters(true); else x.stroke(p);');
  page('if(text) x.fillText(w,u,v); else x.fill(p,r.rule);','if(text) letters(false); else x.fill(p,r.rule);');
  for(const [file,js] of files)fs.writeFileSync(file,js);
};
