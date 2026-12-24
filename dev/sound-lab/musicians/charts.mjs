import {changes} from '../crosswalk/chart.mjs';
import session from '../section/session.cjs';

// Source symbols are parsed in their written key, then transposed by Jam.
const charts={
  funk:{title:'Crosswalk',tempo:101,key:'D',changes},
  neosoul:{title:'Window Seat',...session.takes.window},
  jazz:{title:'Late Lunch',tempo:144,key:'C',changes:[
    'Dm9','G13','Cmaj9','A7','Dm7','G7','C6','A7']}
};
// Keep the short 21.1/2 charts available for direct comparison.
export function study(style,direction){
  if(!['theme','backing'].includes(direction))return chart(style,4);
  const c=chart(style);
  if(style==='jazz')c.changes=[...c.changes.slice(0,7),'C7',
    'Fmaj7','Bb13','Em7','A7','Dm9','G13','C6','C6'];
  return c;
}
export function chart(style,bars=Infinity){
  const c=charts[style];
  return {...c,style,changes:c.changes.slice(0,bars)};
}
export function score(B,chart,direction){
  const {style,title,tempo,changes}=chart,key={tonic:chart.key,mode:'major'};
  const chords=changes.map(row=>row.split(' ').map(x=>{
    const ch=B.mods.theory.parseChord(x,key);
    if(!ch)throw Error(x);
    return ch;
  }));
  const jazz=style==='jazz',soul=style==='neosoul';
  const song={title,key,style,meter:'4/4',tempo,seed:19,spice:0,feel:'natural',
    rigId:jazz?'jazz_hollowbody':'clean_studio_funk',room:.24,patterns:{},
    sections:[{id:'a',name:'Verse',energy:3,bars:changes.length,fill:false,chords}],
    band:{
      drums:{on:true,kit:'drs',vol:soul?.405:jazz?.40:.48},
      bass:{on:true,voice:jazz?'upright':'finger',vol:soul?.66:.72},
      gtr:{on:jazz,voice:'clean',part:jazz?'strum':'funk',double:false,vol:jazz?.29:.62},
      keys:{on:true,voice:soul?'ep':'piano',part:'comp',vol:soul?.78:jazz?.73:.63},
      synth:{on:false,vol:0}
    }};
  if(['warm','theme','backing'].includes(direction)){
    // The sampled grand is stereo. Rhodes already has its own gentle pan.
    Object.assign(song.band.keys,{pan:soul?0:-.13,vol:soul?.69:jazz?.90:.61});
    if(jazz){
      song.band.drums.vol=.36;
      song.band.bass.vol=.59;
      // The amp return adds its own leftward offset of .32 for a lone guitar.
      Object.assign(song.band.gtr,{pan:.24,vol:.425,tone:-.08});
    }
  }
  if(['theme','backing'].includes(direction)){
    song.band.gtr.on=false;
    song.band.bass.vol=jazz?.395:soul?.59:.60;
    song.band.keys.vol=jazz?.96:soul?.70:.925;
    song.band.drums.vol=jazz?.39:soul?.405:.403;
  }
  return song;
}
export const choice={mode:'responsive',space:1,variation:1};
export function prefs(B,s){
  B.setPrefs({style:s.style,spice:0});
  B.setRig?.(s.rigId);
  for(const [role,p] of Object.entries(s.band))B.setPlayer(role,p);
}
