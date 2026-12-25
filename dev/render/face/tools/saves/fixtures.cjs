'use strict';
// Run in the app's original page. Only mechanical two-bar probes, no catalogue
// music. Use the real writers so that changes to what they emit reach the test.
module.exports = async function fixtures({start, count, tracks, next}) {
  const B = IntervalBand, {song,section} = B.mods.songs;

  const keys = 'C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ');
  const instruments = ['guitar','guitar7','guitar8','bass','ukulele','banjo'];
  const parts = ['gtr','keys','synth','bass','drums'];
  const beat = {name:'Probe',bars:1,steps:16,lanes:{K:{s:'X.......x.......'},S:{s:'....x.......x...'},H:{s:'x.x.x.x.x.x.x.x.'}},ext:{}};
  function make(n,k,version) {
    const i = n + k, tonic = keys[i % 12], mode = ['major','minor','dorian','phrygianDominant'][Math.floor(i / 3) % 4];
    const title = 'Probe ' + k + ' · ' + n + ' ♭', tempo = 205 + i % 36;
    const meter = ['6/8','3/4','4/4'][i % 3];
    const sections = Array.from({length:1 + (n * 5 + k) % 12}, (_,j) => ({
      name:'Part ' + (j+1), bars:j ? 1 : 2, energy:3, roman:'I V'
    }));
    const f = version === 1
      ? song(title,tonic,mode,'pop',meter,sections.map(s => section(s.name,s.roman,s.bars,s.energy)),{tempo})
      : B.buildTrackV2Song({id:'v2:probe-' + i,title,key:{tonic,mode},style:'pop',metre:meter,tempo,sections});
    f.seed = 1 + i;
    if (k === 0) {
      f.feel = 'natural';
      f.band.drums.kit = 'studio';
      f.band.keys.voice = 'pad';
    }
    if (k === 2 && n % 2) f.spare = {style:'pop'};
    f.band[parts[i % parts.length]].on = false;
    for (const [j,s] of f.sections.entries()) {
      s.id = 'sec-' + j;
      const a = i + j;
      s.chords = [Array.from({length:1 + a % 4}, (_,h) => {
        const root = [0,2,5,7,9][(a + h) % 5], q = ['maj','min','7','m7','maj7','5','sus4','add9'][(a + h) % 8];
        return {root,q,...(h === 1 && root !== 7 ? {bass:7} : {})};
      })];
      if (!j) s.chords.push(i % 7 ? [{root:5,q:'maj'}] : [null]);
      if (j) {
        s.key = {tonic:keys[(a + 4) % 12],mode:'minor'};
        s.tempo = 80 + a % 85;
        s.meter = ['3/4','4/4','6/8'][a % 3];
        s.mute = {[parts[a % 5]]:true};
      }
    }
    if (i % 3 === 2) {
      f.patterns = {probe:beat};
      f.sections[0].beat = 'probe';
    }
    return f;
  }
  const stage = {mine:[], drafts:{}, over:[], revisions:{}}, tests = [];
  const versions = [], pins = [], journals = {}, songs = {};
  for (let n = start; n < start + count; n++) {
    const at = 1700000000000 + n;
    const add = (id,form,k,more={}) => tests.push({id,form,inst:instruments[(n+k)%6],draft:false,k,...more});
    const v1 = make(n,0,1), v2 = make(n,1,2);
    const first = 'song' + at.toString(36), second = await B.keepNewSong(v2);
    if (!second) throw Error('old writer failed');
    songs[first] = v1;
    add('my:' + first,v1,0);
    add('my:' + second,v2,1);
    const mine = make(n,2,1), id = 'p' + n, takeOf = 'me:' + id;
    if (next) {
      // The page also remembers a regular chart handed to the second band.
      // Use the same two bars for a full turn through the twelve home notes.
      delete mine.spare;
      mine.next = {style:'pop'};
      mine.meter = '4/4';
      mine.sections = [{id:'a',name:'Check',bars:2,chords:[[{root:7,q:'7'}],[{root:0,q:'maj'}]]}];
    }
    stage.mine.push({id,form:mine,at});
    stage.revisions[takeOf] = {key:crypto.randomUUID(),from:null};
    add(takeOf,mine,2);
    const alt = make(n,3,2), sibling = takeOf + '~2';
    stage.mine.push({id:sibling,form:alt,at,takeOf,take:2});
    add('me:' + sibling,alt,3);
    const draft = make(n,4,1), base = 'base' + n;
    songs[base] = {...v1,title:draft.title};
    stage.drafts['my:' + base] = {form:draft,at};
    add('my:' + base,draft,4,{draft:true});
    // Other envelopes carrying the same test charts. The journal and the
    // saved version are intentionally different from their base on disk.
    const snap = {form:'song',songId:first,song:v2,songSec:0,tempo:v2.tempo,style:v2.style};
    versions.push({id:'ver-' + crypto.randomUUID(),name:v2.title,at,meta:'Probe',snap});
    pins.push({id:'pin'+n,name:v2.title,jam:snap,at});
    journals['iv.songDraft.v1.' + n] = {version:1,id:first,song:draft,base:JSON.stringify(v1),at,revision:'edit'+n};
    const track = tracks[n-start];
    track.seed = n + 1;
    stage.over.push({id:'over:'+n,form:track,at,kept:n%2 === 0});
    add('over:'+n,track,5,{index:n-start});
  }
  await B.settled();
  const prefs = IntervalStore.getJSON('interval.band.v1');
  Object.assign(prefs.songs,songs);
  prefs.beats = {probe:beat};
  const old = {
    'interval.band.v1':prefs, 'interval.trackBrowser.v1':{versions,recents:[],favs:[]},
    'interval.stand.v1':{pins,lately:pins.slice(-2),checkpoint:pins[0]}, ...journals
  };
  const keysOnDisk = Object.fromEntries(Object.entries(old).map(([k,v]) => [k,JSON.stringify(v)]));
  const keysInFile = Object.fromEntries(Object.entries(keysOnDisk).filter(([k]) => k.startsWith('interval.')));
  const copy = IntervalStore.read(JSON.stringify({app:'interval',format:1,keys:keysInFile}));
  if (!copy.ok) throw Error(IntervalStore.why(copy.error));
  return {tests,storage:{...keysOnDisk,'interval-stage':JSON.stringify(stage)}};
};
