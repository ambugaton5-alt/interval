const fs=require('node:fs');
const {resolve}=require('node:path');


// Slice just the attributed instrument summaries at build time. No requests
// by the audio thread, and no audio, MIDI or trained model bundled here.
function profiles(root){
  const data=JSON.parse(fs.readFileSync(resolve(root,'feel.json'),'utf8'));
  const summary={};
  for(const [style,genre] of [['neosoul','soul'],['funk','funk']]){
    const a=data.d[genre+'/'+data.pick[genre].natural];
    summary[style]=Object.fromEntries(['kick','snare','cymbal'].map(k=>[k,{ms:a[k].ms,vel:a[k].vel}]));
  }
  return summary;
}
const changes=['Cmaj9','Em7 A7','Dm9','G13','Cmaj9','C7','Fmaj9','Fm6',
  'C/E','Em7 A7','Dm9 G13','Cmaj9'];
const takes={
  return:{tempo:82,voice:'piano',key:'D'},
  window:{tempo:86,voice:'ep',key:'C',changes},
  close:{tempo:86,voice:'piano',key:'C',changes},
  steps:{tempo:101,voice:'piano',key:'D',variation:2},
  keep:{tempo:101,voice:'piano',key:'D'}
};
module.exports={takes,profiles};
