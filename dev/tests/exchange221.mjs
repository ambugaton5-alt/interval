// Exercise the actual factory choices, instead of arranging just the chart.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readLibrary,env,validate,grade,measure} from '../project/library/lib.mjs';

const {band:B}=await env();
const {tracks}=readLibrary();
const set=tracks.filter(t=>t.tags.includes('exchange'));
const play=(song,pass,opts={})=>B.mods.arranger.arrange(song,{
  loop:true, ensemble:{jam:song.jamResponse,pass}, ...opts
});
const attack=e=>['hit','on','pluck'].includes(e.k);

test('Exchange presets open the advertised lineup and keep the response independent of the catalogue',async()=>{
  assert.ok(set.length>=15 && new Set(set.map(t=>t.style)).size>=10);
  const before=JSON.stringify(tracks),ids=new Set(tracks.flatMap(t=>[t.id,...t.aliases]));
  for(const t of set){
    const song=B.buildTrackV2Song(t);
    assert.deepEqual(await validate(t),[],t.id);
    assert.deepEqual(grade(await measure(t),t),[],t.id);
    assert.equal(song.feel,t.timing);
    assert.ok(['natural','tight','loose'].includes(song.feel));
    assert.equal(song.band.keys.voice,t.parts.keys.voice);
    assert.equal(song.jamResponse.choice.mode,'responsive');
    assert.equal(song.jamResponse.choice.variation,2);
    assert.equal(song.jamResponse.choice.space,1);
    assert.ok(ids.has(t.id) && tracks.filter(k=>[k.id,...k.aliases].includes(t.id)).length===1);
    song.jamResponse.choice.variation=0;
    for(const option of t.playerRole.options.filter(o=>o.mutePart)){
      const own=B.buildTrackV2Song(t,{roleId:option.id});
      assert.equal(own.band[option.mutePart].on,false);
      assert.equal(!!own.jamResponse,option.mutePart!=='keys');
      const a=play(own,0,{only:t.previewSection});
      assert.ok(!a.events.some(e=>e.inst===option.mutePart && attack(e)),t.id+' '+option.id);
    }
    for (const tonic of B.mods.theory.TONICS) {
      const opts={keepKey:true,tonic,scale:'major'};
      const saved=JSON.parse(JSON.stringify(B.buildTrackV2Song(t,opts)));
      assert.equal(saved.key.mode,t.key.mode);
      assert.equal(saved.key.tonic,B.trackKey(t,opts).tonic);
      const a=play(saved,2,{only:t.altPreviewSection});
      assert.ok(a.marks.every(m=>m.response?.phrase==='answer' && !m.response.reason),t.id);
      assert.ok(a.events.some(e=>e.inst==='keys' && attack(e)),t.id);
    }
  }
  assert.equal(JSON.stringify(tracks),before);
  assert.ok(!B.buildTrackV2Song(tracks[0]).jamResponse);
});

test('two eight-pass previews at three tempos keep the clock, releases, entry and later seek',t=>{
  let count=0;
  for(const tr of set)for(const tempo of [tr.tempo,...tr.tempoRange]){
    const s=B.buildTrackV2Song(tr,{tempo});
    for(const only of [tr.previewSection,tr.altPreviewSection]){
      const bars=tr.sections[only].bars;
      let recall;
      for(let pass=0;pass<8;pass++){
        const a=play(s,pass,{only});
        assert.equal(a.bars,bars);
        assert.ok(Math.abs(a.length-bars*240/tempo)<1e-8,tr.id);
        assert.ok(a.marks.every(m=>m.response?.phrase===['theme','space','answer','return'][pass%4]),tr.id);
        const balance={};
        const pulse=new Set();
        for(const e of a.events){
          assert.ok(Number.isFinite(e.t) && (!attack(e)||e.t<a.length),tr.id+' '+JSON.stringify(e));
          if(e.k==='hit' && e.inst==='drums')pulse.add(Math.floor((e.t+.01)/a.barSec));
          if(e.k==='off'||e.k==='on'){
            const key=e.inst+'/'+e.n;
            balance[key]=(balance[key]||0)+(e.k==='off'?-1:1);
          }
        }
        if(!s.sections[only].mute?.drums)assert.ok(pulse.size>=bars,tr.id);
        assert.ok(Object.values(balance).every(n=>!n),tr.id);
        if(pass===5)recall=a.events;
        count++;
      }
      assert.deepEqual(play(JSON.parse(JSON.stringify(s)),5,{only}).events,recall,tr.id);
    }
  }
  t.diagnostic(count+' scheduled passages');
});
test('the pianist can give a bar to the bass, without hiding a split change or leaving a soloist in silence',()=>{
  const s=B.buildTrackV2Song(set.find(t=>t.id==='v2:late-lunch'));
  const fourth=()=>{
    const a=play(s,0,{only:0});
    return a.events.filter(e=>attack(e) && e.t>=3*a.barSec+.00001 && e.t<4*a.barSec-.03);
  };
  assert.ok(fourth().some(e=>e.inst==='drums'));
  assert.ok(!fourth().some(e=>e.inst==='keys'));
  s.band.bass.on=false;
  assert.ok(fourth().some(e=>e.inst==='keys'));
  s.band.bass.on=true;
  s.sections[0].chords[3].push({root:5,q:'maj7'});
  assert.ok(fourth().some(e=>e.inst==='keys'));
});
