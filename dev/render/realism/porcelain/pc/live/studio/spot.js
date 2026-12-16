// Reuse Folio's measured, printed subject. frameStudy owns each change
// of cue and liveStep updates its cutout on scroll. Both invalidate the
// board, including on a change to even light. No separate animation loop.
function studioSpot(overhead){
  'use strict';
  const contrast=matchMedia('(forced-colors:active), (prefers-contrast:more)');
  const off={aperture:[0,0,0,0],source:[0,0,1],aim:[1,0],window:[0,0,0,0],unit:1,key:'off'};
  const cache=new WeakMap();
  function frame(s){
    const beam=s.study,cut=s.studyWindow;
    // The cue comes from the lesson and the current printed leaves.
    // A highlight, moving note or play cursor cannot request a light.
    if(!beam||!cut||s.jam||contrast.matches)return off;
    const scene=s.host.__udf?.scene;
    if(!scene?.study||scene.question||s.host.closest('[data-question],[data-study-light="off"]'))return off;

    // Folio replaces these arrays when the measured values change.
    // Keep one packet across all poses and attacks on the same sheet.
    const {unit,H}=s,last=cache.get(s);
    if(last&&last.beam===beam&&last.cut===cut&&last.unit===unit&&last.H===H)return last.packet;
    const [cx,cy,rx,ry,ax,ay]=beam,[wx,wy,w,h]=cut;
    if(!(rx>0&&ry>0&&w>0&&h>0&&unit>0))return off;
    // Folio uses CSS pixels above the bottom left of the full sheet.
    // Studio's stone positions are in board units below the top left.
    // The pupil has radius .2*z. The window lip sits 2.6*unit above
    // the stock, with a 12*unit corner radius fixed to the scroller.
    const x=cx*unit,y=(H-cy)*unit,z=Math.max(410,3.2*Math.max(rx,ry))*unit;
    const aperture=[x,y,rx*unit,ry*unit],aim=[ax,-ay];
    // Place the focused source across the board from the diffuse window.
    const source=overhead?[x+.84*z,y-.86*z,z]:[x-.4*z,y-.6*z,z];
    const window=[wx*unit,(H-wy)*unit,w*unit,h*unit];
    // Moving the opening or changing the aim affects the whole sheet,
    // even when the marker instances and the printed texture are unchanged.
    const key=[...aperture,...aim,...window,unit].map(Math.fround).join(',');
    const packet={aperture,source,aim,window,unit,key};
    cache.set(s,{beam,cut,unit,H,packet});
    return packet;
  }
  return {frame};
}
