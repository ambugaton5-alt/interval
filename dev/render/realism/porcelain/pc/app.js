// The installed prototype uses a fresh storage origin on every launch.
// These are starting choices. Preferences changed inside the app still win.
function prototypeApp(){
  'use strict';
  document.title='Interval · PC prototype';
  try{
    for(const [key,value] of [
      ['interval.tour.v1','done'],
      ['interval.prefs.v1',JSON.stringify({theme:'light'})],
      ['interval.quality.visual','high'],
      ['interval.quality.audio','studio']
    ])if(localStorage.getItem(key)===null)localStorage.setItem(key,value);
  }catch{} // Interval can still run with storage disabled.

  function eligible(s){
    return s.svg?.matches('.iv-at-neck .udf-neck, .iv-jam-neck .udf-neck');
  }
  function supported(s,k){
    const paint=s.clay.selected.get(k);
    if(!paint||!s.clay.positions?.has(k)||k.splitInk||k.M*s.unit>18)return false;
    if(!s.jam)return k.type<=2;
    // A Jam root can be a diamond, and a changing chord can briefly have
    // colour tones. Never replace a comparison, a visit or an answer target.
    return !!s.sheetInk && ((paint.id===6&&[0,1,1.25,2].includes(k.type))||
      (paint.id===7&&k.type===1));
  }
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  function height(s,lift,gain){
    if(reduced.matches||s.host.closest('.udf-reduced,[data-motion="reduce"]'))return 0;
    // At rest the foot meets the paper. Hover raises it silently. A finger
    // pressing through the final .6 units narrows the lit opening. Don't
    // add the entire diffuser height on top of an already lifted piece.
    const pressure=Math.min(1,Math.max(0,-lift/.6));
    const power=Math.min(1,Math.max(0,gain/.82));
    return Math.max(0,lift,power*(1.5-.78*pressure));
  }
  function seed(s,k){
    if(!s.jam)return s.marks.indexOf(k);
    // A held position retains its kiln pattern through chord reordering.
    const [string,fret]=k.id.split(':').map(Number);
    return Number.isFinite(string+fret)?string*31+fret:s.marks.indexOf(k);
  }
  return {eligible,supported,height,seed};
}
