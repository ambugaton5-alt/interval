// The host owns preferences, storage, hit testing and the voice clock.
function folioBoard(){
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function height(s,lift){
    // Keep a small clearance at rest. The signed spring already combines
    // finger, keyboard and playback. Light alone must never raise the die.
    if(!lift||reduced.matches||s.host.closest('.udf-reduced,[data-motion="reduce"]'))return .6;
    return Math.max(0,.6+lift);
  }
  return {production:true,height};
}
