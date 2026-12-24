'use strict';
// Run after the Live integration, on the disposable source copy only.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');

module.exports=function markers(dir){
  const root=fs.realpathSync(path.join(dir,'dev/src'));
  assert.notEqual(root,fs.realpathSync(path.resolve(__dirname,'../../../../../../src')));
  function edit(name,from,to){
    const file=path.join(root,name);
    const js=fs.readFileSync(file,'utf8');
    assert.equal(js.split(from).length,2,'Check Studio marker integration in '+name+' at '+from);
    fs.writeFileSync(file,js.replace(from,()=>to));
  }
  // A shared canvas belongs to the main playable board. Leave separate
  // lesson figures, practice questions, chart strips and diagrams to SVG.
  edit('page/blocks/19-fw-script.js',
    "this.svg.matches('.iv-at-neck .udf-neck, .iv-jam-neck .udf-neck')",
    `this.svg.matches('svg.udf-neck') &&
        this.host.matches('.udf-board') &&
        this.host.closest('.iv-jam-neck, .iv-place-fretboard .iv-tool, .iv-place-fretboard .iv-udf')
          ?.querySelector('svg.udf-neck') === this.svg`);
  // Board.measure already excludes quiet positions printed by onPaper.
  // An outline, temporary visit or departing die still needs a measured
  // pose, even with no solid SVG fill. Keep the Standard selector intact.
  const light='folio/folio-lit.js';
  // Every measurement replaces the mark objects. Resolve CSS selectors
  // only once per mark and theme while the live poses keep advancing.
  edit(light,'function stonePaint(k,night) {',`const pcDyes=[new WeakMap(),new WeakMap()];
  function pcDye(k,night){
    const cache=pcDyes[night?1:0];
    if(!cache.has(k))cache.set(k,k.fill?stonePaint(k,night):shell);
    return cache.get(k);
  }
  function stonePaint(k,night) {`);
  edit(light,'Afterlight.begin(this,selectedPaint)',
    'Afterlight.begin(this,this.pcTrace ? pcDye : selectedPaint)');
  edit(light,'for (const a of document.getAnimations()) {',
    'for (const a of this.pcTrace ? this.svg.getAnimations({subtree:true}) : document.getAnimations()) {');
  // The Studio pass always projects the selected ceramic. It needs
  // movement and pressure, but no flat-card CSS, height or dye encoding.
  edit(light,'const o = n * 10;',`const o = n * 10;
        if (this.pcTrace && this.clay?.selected.has(k)) {
          const z=voices.get(k)?.lift ?? 0;
          if(!window.porcelain?.overhead && this.depths?.has(k.id)){ x-=.38*z; y-=1.25*z; }
          k.live=x!==k.x || y!==k.y ? {x,y,radius:k.M} : null;
          out[o]=x; out[o+1]=y; out[o+2]=k.type+10;
          out[o+3]=k.M/(this.mMed||k.M||1); out[o+4]=z; out[o+5]=al;
          n++;
          continue;
        }`);
  // A full-string lesson can be wider than the viewport. For a fit
  // starting on fret zero include the entire open marker and its shadow.
  // Manual panning, handedness and picking still use the app's camera.
  edit('page/module/03-neck-board.js','au || (cam.park = 0);',`if (window.porcelain?.enabled && h.study==='lane' && !g.from && !h.neck.from && !g.wires) {
      const nut=6+Math.max(C().minFw>=44?44:32,.72*P);
      G=Math.min(G,Ia(Fo(h),Math.max(0,(q()/2-nut)/P))+.5);
    }
    au || (cam.park = 0);`);
};
