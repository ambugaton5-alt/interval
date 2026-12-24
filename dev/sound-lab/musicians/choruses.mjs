// Rebuild the self-contained local listening comparison from real Jam exports.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {matchedTake,writeRoom} from './room.mjs';

const out='dev/sound-lab/out/musicians/22/';
const roles=['theme','space','answer','return'];
const music=[
  ['jazz','Song','Moonlight grand','Listen for the change in the ride through the bridge. The piano brings its opening back in bar 25.'],
  ['jazz','Swing','Moonlight grand','First the piano leans into the offbeat. On the second pass, listen through it to the walking bass.'],
  ['funk','Funk','Meta upright','Listen to the short turn in the keys, then follow the bass when the piano steps back.'],
  ['neosoul','Neo-soul','Electric piano','Follow A, A♭ and G across the first three chords. Listen for the bass picking up the piano’s G and E.']
];
const report=file=>JSON.parse(readFileSync(file+'.json','utf8'));
const trials=music.map(([style,tab,voice,hint],i)=>{
  const full=i===0,section=full?8:4;
  const prefix=out+style+'-';
  const ref=report(prefix+(full?'song22':'reply22'));
  const {song,changes}=ref;
  assert.equal(changes.length,section*(full?4:1));
  const bars=full?changes:Array(4).fill(changes).flat();
  const takes=(full?[['song22','Song']]:[
    ['reply22','Short replies'],['before22','Earlier'],['trade22','Trade twos']
  ]).map(([id,name])=>{
    const base=prefix+id,a=report(base);
    assert.equal(a.song.tempo,song.tempo);
    assert.equal(a.duration,ref.duration);
    assert.deepEqual(a.changes,changes);
    assert.deepEqual(a.song.band,song.band);
    assert.ok(a.room && a.events.length);
    if (id!=='before22') assert.deepEqual(a.phrases,roles.flatMap(role=>Array(section).fill(role)));
    const take=matchedTake(base,song.title,id,name);
    if(full)take.labels=['A','A2','Bridge','Return'];
    if(id==='before22'){
      take.labels=['Pass 1','Pass 2','Pass 3','Pass 4'];
      take.hint='Phase 21.5 plays the same chords with the same players. Switch to Short replies to hear the new phrasing.';
    }
    if(id==='trade22'){
      take.trade=true;
      take.hint='Take bars three and four in each pass. The band holds the beat while the melody leaves you room.';
    }
    return take;
  });
  return {tab,title:song.title,key:song.key.tonic,tempo:song.tempo,bars,section,voice,hint,takes};
});
writeRoom(out+'Jam 22.html',trials,'22');
