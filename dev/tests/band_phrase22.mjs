import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=f=>readFileSync(new URL('../../'+f,import.meta.url),'utf8');
const w={Blob,URL,performance,structuredClone,addEventListener(){},setTimeout(){},clearTimeout(){}};
w.window=w;
const dir='dev/src/page/band/';
vm.runInNewContext(read('music-brain.js'),w);
vm.runInNewContext(read(dir+'ORDER.txt').trim().split(/\r?\n/).map(f=>read(dir+f)).join('\n'),w);
const B=w.IntervalBand,{theory:T,arranger:A}=B.mods;

function song(style,...sections){
  const tempo=style==='funk'?101:83;
  const s=B.loopSong({tonic:{letter:0,acc:0},scale:'major',style,bars:['I'],tempo,players:B.defaultBand(style)});
  Object.assign(s,{seed:691,key:{tonic:'C',mode:'major'},tempo,spice:0});
  Object.assign(s.band.keys,{on:true,part:'comp',voice:style==='funk'?'meta':'ep'});
  Object.assign(s.band.bass,{on:true,voice:'finger'});
  s.sections=sections.map((names,i)=>({
    id:String(i),name:'Verse',bars:names.length,energy:3,fill:false,
    chords:names.map(bar=>bar.split(' ').map(n=>T.parseChord(n,s.key)))
  }));
  return s;
}
const play=(s,pass=0,options={},choice={})=>A.arrange(s,{
  loop:true,ensemble:{pass,jam:{choice:{mode:'responsive',variation:2,...choice}}},...options});
const attacks=(a,bar,inst)=>a.events.filter(e=>e.inst===inst&&['on','hit'].includes(e.k)&&
  e.t>=(bar*a.barSec)-1e-6&&e.t<((bar+1)*a.barSec)-1e-6);
const at=(a,bar,inst,step)=>attacks(a,bar,inst).filter(e=>Math.round(e.t*16/a.barSec)%16===step);
const melody=(a,bar=0,inst='keys')=>[6,10].map(step=>{
  const notes=at(a,bar,inst,step);
  assert.ok(notes.length,inst+' '+bar+' step '+step);
  return Math.max(...notes.map(e=>e.n));
});

for(const style of ['funk','neosoul']){
  test(style+' passes the hook to bass, opens up the answer and returns with a softer touch',()=>{
    const s=song(style,['Cmaj9']),before=JSON.stringify(s);
    const [theme,space,answer,back,next]=[0,1,2,3,4].map(i=>play(s,i));
    const line=melody(theme);
    const echo=melody(space,0,'bass');
    assert.deepEqual(echo.map(n=>n%12),line.map(n=>n%12));
    assert.equal(echo[1]-echo[0],line[1]-line[0]);
    assert.ok(attacks(space,0,'keys').every(e=>e.t<.09));
    for(const inst of ['bass','keys','drums']){
      const last=at(answer,0,inst,12);
      assert.ok(last.some(e=>inst!=='drums'||e.p==='K'));
    }
    assert.deepEqual(melody(back),line);
    assert.ok(at(back,0,'keys',10)[0].v<at(theme,0,'keys',10)[0].v);
    assert.notDeepEqual(melody(next),line);
    assert.deepEqual(play(s,8).events,theme.events);
    assert.deepEqual(play(s,2).events,answer.events);
    assert.equal(JSON.stringify(s),before);
  });

  test(style+' remembers the opening across a different middle and a direct return',()=>{
    const home=['Cmaj9','Fmaj9','Dm7','G7'];
    const s=song(style,home,['Amaj7','Ab7','Gm7','D7'],home);
    const a=play(s);
    assert.ok(at(a,4,'drums',0).some(e=>e.p==='R'));
    assert.ok(at(a,4,'keys',12).length);
    assert.deepEqual(melody(a,8),melody(a,0));
    const seek=play(s,0,{entry:{si:2,bi:0,seg:0}});
    assert.deepEqual(melody(seek,8),melody(a,0));
    s.sections[2].chords[0]=[T.parseChord('F#m7',s.key)];
    const edit=play(s);
    const pcs=T.chordPcs(s.sections[2].chords[0][0],s.key);
    assert.ok(attacks(edit,8,'keys').every(e=>pcs.includes(e.n%12)));
  });

  test(style+' keeps slash bass, split changes, practice gaps and Low variation intact',()=>{
    const s=song(style,['C/E','Dm7 G7','Cmaj9','A7']);
    for(const pass of [0,1,2,3,5,6]){
      const a=play(s,pass);
      for(const mark of a.marks){
        const first=a.events.find(e=>e.k==='on'&&e.inst==='bass'&&e.t>=mark.t-1e-6);
        assert.ok(first.t-mark.t<.018);
        assert.equal(first.n%12,mark.chord.bass??mark.chord.root);
      }
      const gap=play(s,pass,{gap:{play:1,rest:1}});
      for(const i of [1,3])for(const role of ['keys','bass','drums'])
        assert.equal(attacks(gap,i,role).length,0);
    }
    assert.deepEqual(play(s,0,{},{variation:0}).events,play(s,2,{},{variation:0}).events);
  });
}

test('a borrowed minor preserves its falling third under all four treatments',()=>{
  const s=song('neosoul',['Fmaj9','Fm6','C/E','Em7 A7']);
  const [theme,space,answer,back]=[0,1,2,3].map(i=>play(s,i));
  for(const a of [theme,space,answer,back]){
    for(const [bar,n] of [69,68,67].entries()){
      const first=at(a,bar,'keys',0);
      assert.equal(first.reduce((x,y)=>x.v>y.v?x:y).n,n);
    }
    const hold=a.brain.ensemble.response.bars[0].holds.find(h=>h.n===60);
    assert.ok(hold&&hold.off>a.barSec);
    assert.ok(!at(a,1,'keys',0).some(e=>e.n===60));
    assert.ok(at(a,3,'keys',8).length);
  }
  assert.deepEqual(melody(theme),[67,64]);
  assert.deepEqual(melody(space,0,'bass'),[43,40]);
  assert.deepEqual([8,12].map(i=>at(answer,0,'keys',i)[0].n),[64,67]);
  assert.deepEqual(melody(back),melody(theme));
  assert.equal(at(back,1,'keys',10).length,0);
});
