'use strict';
// Patch only the disposable PC source tree. The ordinary app and the
// path-traced comparison keep their own rendering paths.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');

module.exports=function integrate(dir){
  assert.notEqual(fs.realpathSync(dir),fs.realpathSync(path.resolve(__dirname,'../../../../../..')));
  const files=new Map();
  function source(name){
    const file=path.join(dir,'dev/src',name);
    files.set(file,fs.readFileSync(file,'utf8').replaceAll('\r\n','\n'));
    return (from,to)=>{
      const js=files.get(file);
      assert.equal(js.split(from).length,2,'Recheck PC integration in '+name+' at '+from);
      files.set(file,js.replace(from,()=>to));
    };
  }

  const page=source('page/blocks/19-fw-script.js');
  page('const surfaces = new Map();',`const surfaces = new Map();
  const pc = window.porcelain;
  // Alt+M and a changed visual tier both need fresh backing stores.
  // Include flat surfaces which did not allocate a renderer on entry.
  if (pc) pc.refreshSurfaces = () => {
    for (const s of surfaces.values()) if (s) {
      if (s.ready || s.flat) s.drop();
      if (s.visible && s.host.isConnected) s.activate();
    }
  };`);
  // An idle context from a prior comparison may be evicted independently.
  page('for (const s of surfaces.values()) if (s) s.drop();',
    'for (const s of surfaces.values()) if (s && !s.pcTrace) s.drop();');
  page('if (off || !Engine.init()) {',`// This listener can run before the quality listener updates the html attribute.
      const tier = window.IntervalQuality?.tier('visual') ?? document.documentElement.dataset.qVisual;
      const fast = pc?.enabled && tier === 'high';
      this.pcTrace = !!(!off && fast && !pc.error && !pc.lost && this.liveWant && window.IntervalFolio?.afterlight &&
        this.svg.matches('.iv-at-neck .udf-neck, .iv-jam-neck .udf-neck'));
      // Even a small chart shares the entire legacy shader set. Use its
      // normal SVG presentation until the player selects that renderer.
      if (off || (fast ? !this.pcTrace : !Engine.init())) {`);
  page('this.liveOn = !!(this.liveWant && Engine.canLive);',`if (this.pcTrace) {
        this.readTheme();
        this.cv = document.createElement('canvas');
        this.cv.className = 'ivl-over fo-cards';
        this.cv.setAttribute('aria-hidden', 'true');
        this.over.before(this.cv);
      }
      this.liveOn = !!(this.liveWant && (this.pcTrace || Engine.canLive));`);
  page('Engine.release(this);',`if (this.pcTrace) {
        pc.leave(this);
        this.pcShown(false);
        this.pcTrace = false;
      }
      Engine.release(this);`);
  page('if (!this.ready || !Engine.ok) return;',`if (!this.ready || (!this.pcTrace && !Engine.ok)) return;`);
  page('if (veil && !this.clay', 'if (!this.pcTrace && veil && !this.clay');
  page('Engine.render(this, act, [vr[0], 0, vr[1] - vr[0], this.ch]);',
    `if (this.pcTrace) this.pcShown(pc.frame(this,act) === true);
          else Engine.render(this, act, [vr[0], 0, vr[1] - vr[0], this.ch]);`);
  page("if (!this.host.classList.contains('ivl-lit'))", "if (!this.pcTrace && !this.host.classList.contains('ivl-lit'))");
  page('liveStep() { return FL.liveStep.call(this, Engine, TH_CARD); }',`liveStep() { return FL.liveStep.call(this, Engine, TH_CARD); }
    // A loading renderer, an unsupported diagram or a lost context must
    // leave the original glyphs and printed rules readable immediately.
    pcShown(shown) {
      if (!this.pcTrace) return;
      if (shown && window.IntervalLit.state === 'starting') status('on');
      if (!shown) this.valid = null;
      this.host.classList.toggle('ivl-lit', shown);
      FL.pcLegend(this,shown);
    }`);
  // The original layer nodes still own layout and the lifetime of the
  // surface. Only the PC canvas and the two ink plates need full buffers.
  page('if (c) { c.width = this.cw; c.height = this.ch; }',
    'if (c) { c.width = this.pcTrace ? 1 : this.cw; c.height = this.pcTrace ? 1 : this.ch; }');
  page('Engine.bakePaper(this);','if (!this.pcTrace) Engine.bakePaper(this);');
  page('// signed distance to the nearest card, in board units',`if (this.pcTrace) {
        pc.mask(this,mc);
        if (ink === undefined || this.inkKey !== ink + '|' + this.cw + 'x' + this.ch) this.reink(ink);
        return;
      }
      // signed distance to the nearest card, in board units`);
  // The comparison model needed both the standard print and the traced
  // one. The live surface owns its one ink plate throughout the stroke.
  page('const printed = this.printInk(x, this.dpr);',`const printed = this.pcTrace
        ? pc.print(this,ic,printSheet) : this.printInk(x, this.dpr);`);
  page('if(mask) Engine.upload(this,mask,sdf,ic);\n      else Engine.ink(this,ic);',`if (!this.pcTrace) {
        if(mask) Engine.upload(this,mask,sdf,ic);
        else Engine.ink(this,ic);
      }`);

  const light=source('folio/folio-lit.js');
  light('this.clay = clayReady ? Afterlight.begin(this,selectedPaint) : null;',
    'this.clay = (this.pcTrace || clayReady) ? Afterlight.begin(this,selectedPaint) : null;');
  light('Engine.live(this, out, n);','if (!this.pcTrace) Engine.live(this, out, n);');
  light('cardsOff(s) {',`pcLegend(s,shown) {
    if (shown && s.jam) Studio.cast(null,null,s,s.unit,s.night);
    if (shown && s.clayMarks === s.marks && s.pcNight === s.night) return;
    if (!shown && !s.clayMarks) return;
    const drawn = new Set(shown ? s.marks.map(k=>k.el) : []);
    for (const k of s.clayMarks || []) if (k.el && !drawn.has(k.el)) {
      k.el.classList.remove('fo-lit');
      k.el.removeAttribute('data-glaze');
    }
    s.clayMarks = shown ? s.marks : null;
    s.clayDrawn = shown ? new Set(s.marks) : null;
    s.pcNight = s.night;
    for (const el of drawn) if (el && !el.classList.contains('fo-lit')) el.classList.add('fo-lit');
    s.host.toggleAttribute('data-room',shown);
    Afterlight.legend(s,shown);
  },
  cardsOff(s) {`);

  const studio=source('folio/folio-studio.js');
  studio('!neck(s) || !Finish.available(s)', '!neck(s) || (!s.pcTrace && !Finish.available(s))');
  studio("L.u.u_panel??=gl.getUniformLocation(L.p,'u_panel');",`if (!gl) return;
    L.u.u_panel??=gl.getUniformLocation(L.p,'u_panel');`);
  for (const [file,js] of files) fs.writeFileSync(file,js);
};
