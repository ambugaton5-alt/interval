// One pigment plate. The renderer supplies the paper, incident light and
// occlusion. Keep the same record order, paths, musical cues and timing.
function printRules(p,s,ink,printSheet,strips){
  'use strict';
  p.ink=ink;
  p.dry=null;
  if(!ink||!s.sheetInk){s.printedIndices=[];s.inkMs=0;return}
  const start=performance.now();
  const night=s.night;
  const black=night?'#ebe5d8':'#25221f';
  const graphite=night?'#c6b9a5':'#49433a';
  const blue=night?'#90b9fc':'#264e94';
  const red=night?'#ff8066':'#b63721';
  const overprint=night?'screen':'multiply';
  const stamp=[s.unit,s.dpr,night].join('/');
  if(p.dieStamp!==stamp){p.dieStamp=stamp;p.dies=new WeakMap()}

  // A rule is measured perpendicular to its actual direction. This
  // includes mirrored and vertical instruments and fractional zoom.
  function weight(r,units,pixels){
    const [a,b,c,d]=r.xf,[x,y,u,v]=r.shape;
    const norm=Math.hypot(a*(u-x)+c*(v-y),b*(u-x)+d*(v-y));
    const scale=Math.abs(a*d-b*c)*Math.hypot(u-x,v-y)/norm;
    return Number.isFinite(scale)&&scale ? Math.max(units/s.unit,pixels/s.dpr)/scale : r.width;
  }
  function impression(r){
    if(p.dies.has(r))return p.dies.get(r);
    const die=' '+(r.die||'')+' ';
    const is=name=>die.includes(' '+name+' ');
    const t={...r};
    p.dies.set(r,t);
    if(r.string&&r.sa&&r.kind==='line'){
      // A narrow bass-to-treble graduation follows the figure's gauges.
      // Preserve the producer's mute opacity and the string end taper.
      const gauge=Math.min(2.8,Math.max(.5,r.width));
      t.width=weight(r,.50+.49*gauge+(is('is-iso')?.38:0),1.42);
      t.stroke=is('is-iso')?black:night?'#d4caba':'#322d29';
      t.sa*=is('is-iso')?1:night?(s.grip?.94:.76):.95;
      return t;
    }
    if(r.kind==='line'&&r.sa&&(is('udf-fret')||is('udf-nut'))){
      const octave=is('is-octave'), second=is('is-octave-sub');
      t.width=weight(r,octave?1.22:second?.60:.92,octave?1.8:1.3);
      t.stroke=graphite;
      t.sa*=octave?(night?.68:.85):night?(s.grip?.62:.46):.74;
      t.cap='round';
      return t;
    }
    if(is('udf-nutp')||is('udf-capo')){
      if(r.fa)t.fill=black;
      if(r.sa)t.stroke=graphite;
    }else if(is('udf-fretnum')){
      t.fill=black;t.sa=0;t.fa=1;
    }else if(is('udf-warp-seam')){
      t.stroke=blue;t.sa*=.89;
      t.cap='round';
    }else if(is('udf-inlay')&&!is('udf-peg')){
      t.fill=graphite;t.fa*=is('is-side')?.88:.67;
    }else if(is('udf-link')){
      if(is('k-unison')&&r.span){
        t.stroke=black;t.width=2.05;t.cap='round';
      }else if(is('udf-link-a')&&!is('k-lane')&&!is('k-grip')&&!is('k-unison')){
        // The wide paper backing of a lens path is a vector readability
        // aid. It would erase frets, including between dots and dashes.
        t.sa=t.fa=0;
        return t;
      }
      if(is('udf-link-b')&&r.sa){
        t.cap='round';t.join='round';
        if(r.span&&!is('k-unison'))t.width=Math.max(2.1,r.width);
      }
      if(!is('k-unison')||r.span)t.overprint=overprint;
    }else if(is('udf-n-shape')&&r.reserve){
      // An open sign is one outline. Keep the string inside the outline
      // and let only the inscription lighten its immediate surroundings.
      t.reserve=false;t.fa=0;t.overprint=overprint;
    }else if(is('udf-ribbon-bar')&&r.sa&&!is('active')){
      t.reserve=true;t.fa=1;t.first=false;
    }else if(r.kind==='text'){
      const note=is('udf-n-label')||is('udf-n-sub');
      const caption=is('udf-step')||is('udf-anno')||is('udf-hull-t')||
        is('fb-shift-tag')||is('fb-chunk-tag')||is('fb-calliper-txt');
      if(note||caption){
        t.sa=0;
        t.relief=note?2.15:is('fb-shift-tag')?4.5:2.6;
        if(is('fb-shift-tag'))t.fill=is('is-bwarp')?blue:is('is-tritone')?red:black;
      }
    }else if(is('fb-calliper-pin-a')||is('fb-calliper-pin-b')){
      t.stroke=is('fb-calliper-pin-a')?red:blue;
      t.overprint=overprint;
    }else if(is('ring')||is('udf-n-pulse')||is('udf-hull-a')||is('udf-barre')||is('udf-lane')||
             is('udf-region')||is('fb-triad-tie')||is('fb-inversion')||
             is('fb-octave-arc')||is('fb-camp-arc')||is('fb-calliper-arc')||
             is('fb-rs-rect')||is('fb-rs-stack')||is('fb-chunk-cap')){
      // The authored pigments and dash patterns distinguish shared pitches,
      // inversions, boxes and comparisons. Mix the pigment at intersections.
      t.overprint=overprint;
      // Translucent vector washes are authored in display space. A thin
      // layer of pale pigment on charcoal needs far less linear coverage.
      if(night && t.fa && (is('udf-lane')||is('udf-hull-a')||is('fb-rs-stack')||is('fb-rs-rect')))t.fa*=.20;
      if(night && t.fa && is('udf-region') && / t-(door|tile)/.test(die))t.fa*=.34;
      if(night && t.fa && is('fb-chunk-cap'))t.fa*=.50;
      if(is('ring')||is('fb-octave-arc')||is('fb-triad-tie'))t.cap='round';
    }
    return t;
  }
  const entries=s.sheetInk.entries.map(impression);
  let motion=s.inkMotion;
  if(motion?.blot.size){
    const blot=new Map();
    for(const [key,out] of motion.blot)blot.set(key,{...out,r:impression(out.r)});
    motion={...motion,blot};
  }
  const copy={sheetInk:{...s.sheetInk,entries},inkMotion:motion,
    nibPoses:s.nibPoses,nibRects:strips,printedIndices:s.printedIndices};
  // If a layout changes mid-note, the secondary rays still need the
  // stationary edition. Ordinary poses only replace the affected strips.
  if(copy.nibPoses?.size)
    p.dry=ctx=>printSheet({...copy,nibPoses:null,nibRects:null},ctx,s.dpr);
  printSheet(copy,ink.getContext('2d'),s.dpr);
  s.printedIndices=copy.printedIndices;
  s.inkMs=performance.now()-start;
}
