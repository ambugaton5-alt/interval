const fs=require('fs'),vm=require('vm'),path=require('path');
const REPO='C:/Users/chris/OneDrive/Desktop/Interval';
function load(){
  const sb={window:{},localStorage:{getItem:()=>null},console};sb.self=sb.window;
  vm.createContext(sb);
  vm.runInContext(fs.readFileSync(path.join(REPO,'dev/src/page/blocks/05-iv-instruments.js'),'utf8'),sb);
  const II=sb.window.IntervalInstruments;
  const code=fs.readFileSync(path.join(REPO,'dev/src/fretboard/chords.js'),'utf8');
  const fn=new Function('window','module',code.replace(/^\(function \(root\)/m,'return (function (root)'));
  // simpler: eval with root=window
  const w=sb.window; const mod={exports:{}};
  vm.runInContext('var module=undefined;',sb);
  vm.runInContext(code,sb);
  return {II, CH:w.IntervalChords};
}
module.exports={load,REPO};
