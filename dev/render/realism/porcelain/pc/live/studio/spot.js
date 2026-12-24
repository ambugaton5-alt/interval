// Reuse Folio's measured, printed subject. frameStudy owns each change
// of cue and liveStep updates its cutout on scroll. Both invalidate the
// board, including on a change to even light. No separate animation loop.
function studioSpot(overhead){
  'use strict';
  const contrast=matchMedia('(forced-colors:active), (prefers-contrast:more)');
  const off={aperture:[0,0,0,0],source:[0,0,1],aim:[1,0],window:[0,0,0,0],unit:1,key:'off'};
  const cache=new WeakMap();
  function frame(s){
    const beam=s.study;
    // The cue comes from the lesson and the current printed leaves.
    // A highlight, moving note or play cursor cannot request a light.
    if(!beam||s.jam||contrast.matches)return off;
    const scene=s.host.__udf?.scene;
    if(!scene?.study||scene.question||s.host.closest('[data-question],[data-study-light="off"]'))return off;

    // Folio replaces these arrays when the measured values change.
    // Keep one packet across all poses, scrolls and attacks on the same sheet.
    const {unit,H}=s,last=cache.get(s);
    if(last&&last.beam===beam&&last.unit===unit&&last.H===H)return last.packet;
    const [cx,cy,rx,ry,ax,ay]=beam;
    if(!(rx>0&&ry>0&&unit>0))return off;
    // Folio uses CSS pixels above the bottom left of the full sheet.
    // Studio's stone positions are in board units below the top left.
    // The pupil has radius .2*z.
    const x=cx*unit,y=(H-cy)*unit,z=Math.max(410,3.2*Math.max(rx,ry))*unit;
    const aperture=[x,y,rx*unit,ry*unit],aim=[ax,-ay];
    // Place the focused source across the board from the diffuse window.
    const source=overhead?[x+.84*z,y-.86*z,z]:[x-.4*z,y-.6*z,z];
    // Moving the aim affects the whole sheet; scrolling does not reset the trace.
    const key=[...aperture,...aim,unit].map(Math.fround).join(',');
    const packet={aperture,source,aim,window:[0,0,0,0],unit,key};
    cache.set(s,{beam,unit,H,packet});
    return packet;
  }
  return {frame};
}
