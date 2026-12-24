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
  const blue=night?'#8aaee6':'#264e94';
  const red=night?'#e8826b':'#b63721';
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
      t.sa*=is('is-iso')?1:night?(s.grip?.84:.76):.95;
      return t;
    }
    if(r.kind==='line'&&r.sa&&(is('udf-fret')||is('udf-nut'))){
      const octave=is('is-octave'), second=is('is-octave-sub');
      t.width=weight(r,octave?1.22:second?.60:.92,octave?1.8:1.3);
      t.stroke=graphite;
      t.sa*=octave?(night?.68:.85):is('udf-nut')||s.grip?(night?.54:.74):night?.46:.74;
      t.cap='round';
      return t;
    }
    if(is('udf-nutp')||is('udf-capo')){
      if(r.fa)t.fill=black;
      if(r.sa)t.stroke=graphite;
    }else if(is('udf-fretnum')){
      t.fill=night?'#d8cfc0':'#2e2a26';t.sa=0;t.fa=night?.84:.92;
    }else if(is('udf-warp-seam')){
      t.stroke=blue;t.sa*=night?.54:.68;
      t.cap='round';
    }else if(is('udf-inlay')&&!is('udf-peg')){
      t.fill=graphite;t.fa*=is('is-side')?(night?.66:.88):(night?.48:.67);
    }else if(is('udf-tab')){
      if(is('t-a')||is('t-b')){
        if(night&&is('t-b'))t.fill=blue;
        t.fa*=night?.72:.88;
      }else{
        t.fill=night?graphite:'#5a544b';
        t.fa*=night?.68:.78;
      }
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
        if(r.span&&!is('k-unison')&&!is('k-pull'))t.width=Math.max(2.1,r.width);
      }
      if(is('k-pull')&&r.sa){
        t.stroke=is('t-whole')?blue:red;
        t.sa*=night?.78:.90;
        t.cap='round';t.join='round';
      }
      if(!is('k-unison')||r.span)t.overprint=overprint;
    }else if(is('udf-n-shape')&&r.reserve&&!s.grip){
      // Knock out the underlying string to bare cotton stock inside an open sign
      // before printing the outline, so letters like C, D, F and A read cleanly.
      t.reserve=true;t.fa=1;t.first=false;
      t.width=r.width*.90;
      t.sa*=night?.74:.88;
      if(night){
        if(t.stroke==='rgb(144, 185, 252)')t.stroke=blue;
        else if(t.stroke==='rgb(186, 178, 162)')t.stroke='#c6b9a5';
      }
    }else if(is('udf-ribbon-bar')&&r.sa&&!is('active')){
      t.reserve=true;t.fa=1;t.first=false;
    }else if(r.kind==='text'){
      // Chart numbers already have a solid pigmented field. A relief
      // cut would widen the lettering into the luminous shoulder.
      const note=!s.grip&&(is('udf-n-label')||is('udf-n-sub'));
      const caption=is('udf-step')||is('udf-anno')||is('udf-hull-t')||
        is('fb-shift-tag')||is('fb-chunk-tag')||is('fb-calliper-txt');
      if(note||caption){
        t.sa=0;
        t.relief=note?2.15:is('fb-shift-tag')?4.5:2.6;
        if(is('fb-shift-tag'))t.fill=is('is-bwarp')?blue:is('is-tritone')?red:black;
        if(note&&night){
          t.fa*=.84;
          if(t.fill==='rgb(144, 185, 252)')t.fill=blue;
          else if(t.fill==='rgb(186, 178, 162)')t.fill='#cfc3b0';
        }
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
      if(is('ring')){
        const cue=is('home-cue')||is('other-cue');
        t.cap='round';t.join='round';
        t.width=r.width*(cue?.78:.74);
        if(cue){
          if(night&&is('home-cue'))t.stroke=blue;
          t.sa*=night?.74:.86;
        }else{
          t.stroke=night?'#d4caba':'#36312b';
          t.sa*=night?.76:.84;
        }
      }else if(is('udf-region')&&!/ t-(door|tile)/.test(die)&&r.sa){
        if(is('t-a')||is('t-b')){
          if(night&&is('t-b'))t.stroke=blue;
          t.sa*=night?.72:.86;
        }else{
          t.stroke=night?graphite:'#5a544b';
          t.sa*=night?.56:.78;
          t.width=Math.min(r.width,1.15);
        }
      }else if(is('fb-octave-arc')||is('fb-triad-tie'))t.cap='round';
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
  if(copy.nibPoses?.size || (s.jam && motion))
    p.dry=ctx=>printSheet({...copy,inkMotion:s.jam?null:motion,nibPoses:null,nibRects:null},ctx,s.dpr);
  printSheet(copy,ink.getContext('2d'),s.dpr);
  s.printedIndices=copy.printedIndices;
  s.inkMs=performance.now()-start;
}
