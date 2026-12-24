// Original Jam arrangements. Run with Node from any directory to refresh
// only the five owned source records. Run the normal app build afterwards.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {feel} from '../score-band/score.mjs';
import { SRC, validate } from '../../project/library/lib.mjs';

const writer = 'Interval · Beginner modes · 16 Dec 2026';
const berklee = 'https://online.berklee.edu/takenote/music-modes-major-and-minor/';
const rock = 'https://openmusictheory.github.io/popRockHarmony-EverettSystem2.html';

// Spaces separate complete bars. Every lane runs through the written turn
// before repeating. A lower-case o is a softer hit.
function beat(rows) {
  const bars = rows.K.split(' ').length;
  const lanes = {};
  for (const [id, row] of Object.entries(rows)) {
    const parts = row.split(' ');
    assert.ok(parts.length === bars && parts.every(b => /^[Xxog.]{16}$/.test(b)), id + ' ' + row);
    lanes[id] = { s: parts.join('') };
  }
  return { bars, steps: 16, lanes };
}
const twice = s => s + ' ' + s;
const hats = twice('x.o.x.o.x.o.x.o.');
const rim = twice('....x.......x...');
const backbeat = twice('....X.......X...');
function section(name, roman, energy, beat, off = [], parts) {
  return { name, bars: roman.split(' ').length, roman, energy, fill: false, ...(beat && {beat}),
    ...(off.length && { mute: Object.fromEntries(off.map(k => [k,true])) }), ...(parts && {parts}) };
}
const roles = {
  default: 'melody',
  options: [
    { id:'melody', label:'Lead', desc:'Play your own melody over the band.' },
    { id:'own-guitar', label:'Rhythm guitar', desc:'Take the guitar part. One strum per change is enough.', mutePart:'gtr' },
    { id:'own-bass', label:'Bass', desc:'Take the bass part. Play the root with the kick.', mutePart:'bass' }
  ]
};
function song({ id, title, subtitle, genre, mode, tonic, tempo, seed, tags, style, kit, gtr, keys, bass = 'finger',
  rigId, room, arc = 'verse-chorus', patterns, sections, invitation, colour, form, alt = 3 }) {
  const refs = [...new Set(Array.from(invitation.matchAll(/\{[cr](\d+)\}/g), m => +m[1]))];
  return {
    id: 'v2:' + id, aliases: [id], replacesTemplate: null, title, subtitle, family: 'Pop & Rock',
    genreGroup: genre, quickStart: false, tags: ['beginner', 'easy', 'modes', mode, ...tags],
    feel: ['Straight','Accessible'], metre:'4/4', grouping:[2,2], groupingLabel:'ONE two THREE four',
    key: { tonic, mode }, tempo, tempoRange: [Math.max(52,tempo-20), tempo+24],
    keyPolicy: {transposable:true, allowedModes:[mode], preserveUserKeyWhenCompatible:true},
    style, arc, previewSection:1, altPreviewSection:alt, sections,
    parts:{
      drums:{on:true,kit,vol:.65},
      // A simple pulse lets the characteristic third of the next chord arrive cleanly.
      bass:{on:true,voice:bass,vol:.56,busy:-1},
      gtr:{on:true,voice:gtr[0],part:gtr[1],vol:gtr[2],pan:-.23},
      keys:{on:true,voice:keys[0],part:keys[1],vol:keys[2],pan:.22},
      synth:{on:false,voice:'p_air',part:'pad',vol:.25,pan:0}
    },
    playerRole:roles, invitation:{template:invitation,barRefs:refs},
    mixChain:{rigId,bassRig:bass==='pick'?'parallax_modern_bass':'vintage_tube_bass',
      reverb:'room',room,bleed:.03,targetLufs:-16,truePeakMaxDbTP:-1,notes:form},
    rigId, provenance:{status:'original',writer,heard:false,
      traits:[{claim:colour,source:'published',ref:mode==='mixolydian'?rock:berklee},
        {claim:form,source:'inferred',ref:'Original score in dev/sound-lab/strings-modes/modes.mjs'}]},
    version:2,seed,patterns
  };
}

const porch = 'I IV V I';
const turn = 'I IV I V IV I/3 V I';
const county = 'I bVII IV I';
const hill = 'bVII IV I I I bVII IV I';
const kite = 'I I II/1 I';
const light = 'I II/1 I I I I II/1 I';
const shadows = 'i i iv iv';
const green = 'i i IV IV';

export const jams = [
  song({
    id:'porch-light', title:'Porch Light', subtitle:'D major (Ionian) · Acoustic pop · Three chords',
    tonic:'D', mode:'major', tempo:88, seed:24101, genre:'Pop & Indie',
    tags:['ionian','pop','acoustic','three chords','D G A D'],
    style:'pop', kit:'drs', gtr:['acoustic','arp',.49], keys:['piano','comp',.35],
    rigId:'edge_breakup_blues', room:.23,
    colour:'Ionian has a major third and a natural seventh.',
    form:'Fingerpicking carries the verse. In the refrain the piano slips into the gaps and the return home takes four more bars.',
    invitation:'Start on {r0}. When {c2} arrives, dip one fret below {r0}. Slide home as {c3} returns.',
    patterns:{
      porch:beat({K:'X.......x....... X.......x.....o.',X:rim,H:hats}),
      refrain:beat({K:'X.....o.x....... X.......x.x.....',S:backbeat,H:'x.o.x.o.x.o.x.o. x.o.x.o.x.o.x...'}),
      spare:beat({K:'x...............',X:'........o.......',H:'o...o...o...o...'})
    },
    sections:[
      section('Opening',porch,2,'porch',['drums','keys'],{gtr:'arp'}),
      section('Verse',twice(porch),2,'porch',['keys'],{gtr:'arp'}),
      section('Refrain',turn,3,'refrain',[],{keys:'comp'}),
      section('Your melody',twice(porch),2,'spare',['gtr'],{keys:'pad'}),
      section('Verse return',twice(porch),3,'porch'),
      section('Last refrain',turn,3,'refrain',[],{keys:'comp'}),
      section('Close','IV V I I',2,'porch',['drums','keys'])
    ]
  }),

  song({
    id:'county-line', title:'County Line', subtitle:'D Mixolydian · Roots rock · Three chords',
    tonic:'D', mode:'mixolydian', tempo:96, seed:24102, genre:'Rock, Punk & Prog',
    tags:['rock','roots rock','major','three chords','D C G D'],
    style:'rock', kit:'rock', gtr:['crunch','strum',.37], keys:['ep','comp',.32],
    rigId:'british_crunch', room:.16,
    colour:'The flat seventh supports a major chord a whole step below home in Mixolydian.',
    form:'The kick leans into beat three. A longer climb starts on the low seventh and resolves twice.',
    invitation:'Start on {r0}. Drop two frets to {r1}, hold it for a bar and play {r0} again over {c2}.',
    patterns:{
      road:beat({K:'X.....x.x..x.... X.....x.x.......',S:backbeat,H:hats}),
      hill:beat({K:'X...o...X.....x. X.....x.x.......',S:'....X.......X... ....X..g....X...',R:'x.o.x.o.x.o.x.o. x.o.x.o.x...x...'}),
      lean:beat({K:'X.....x.........',X:'....x.......x...',H:'x...o...x...o...'})
    },
    sections:[
      section('Pickup',county,2,'lean',['keys']),
      section('Riff',twice(county),3,'road',['keys']),
      section('Climb',hill,4,'hill'),
      section('Open verse',twice(county),2,'lean',['gtr'],{keys:'pad'}),
      section('Riff return',twice(county),3,'road'),
      section('Last climb',hill,4,'hill'),
      section('Break','bVII IV/1 I I',2,'lean',['keys']),
      section('Home',county,3,'road',['keys'])
    ]
  }),

  song({
    id:'kite-string', title:'Kite String', subtitle:'D Lydian · Dream pop · Two shapes',
    tonic:'D', mode:'lydian', tempo:76, seed:24103, genre:'Pop & Indie',
    tags:['pop','dream pop','major','two chords','D E','pedal'],
    style:'indie', kit:'vintage', gtr:['clean','arp',.46], keys:['p_warm','pad',.29],
    rigId:'neoclassical_clean_shimmer', room:.31, arc:'swell',
    colour:'Raising the fourth of a major scale by a semitone gives Lydian.',
    form:'The bass holds the home pitch beneath the second major chord. That chord arrives a bar earlier in the lift.',
    invitation:'Play the fifth of {c0}. Drop one fret over {c2}, then come back. Hear how the bass stays on {r0}.',
    patterns:{
      drift:beat({K:'X.........x..... x.......o.......',X:twice('........x.......'),H:twice('o...x...o...x...')}),
      lift:beat({K:'X.......x.....o. X.........x.....',S:twice('........x.......'),R:'x...o.x.x...o... x...o...x.o.x...'})
    },
    sections:[
      section('Opening',kite,1,null,['drums','gtr']),
      section('Float',twice(kite),2,'drift'),
      section('Lift',light,3,'lift',[],{keys:'comp'}),
      section('Open sky',twice(kite),2,'drift',['keys']),
      section('Second lift',light,3,'lift',[],{gtr:'strum'}),
      section('Landing',kite,1,'drift',['drums','keys'])
    ]
  }),
  song({
    id:'long-shadows', title:'Long Shadows', subtitle:'E minor (Aeolian) · Slow pop · Two chords',
    tonic:'E', mode:'minor', tempo:68, seed:24104, genre:'Pop & Indie',
    tags:['aeolian','natural minor','pop','ballad','two chords','Em Am'],
    style:'ballad', kit:'vintage', gtr:['nylon','arp',.47], keys:['piano','pad',.4],
    rigId:'jazz_hollowbody', room:.23,
    colour:'Aeolian takes the lower sixth, a semitone below the sixth of Dorian.',
    form:'The plain minor chords last two bars each. Piano and nylon guitar take turns showing the change against a half-time pulse.',
    invitation:'Hold {r0} over both chords. On {c2}, move from the fifth of {c0} up one fret, then come back.',
    patterns:{
      still:beat({K:'X............... x.............o.',X:twice('........x.......'),H:twice('x...o...x...o...')}),
      step:beat({K:'x.......o.....x. x.........o.....',S:twice('........o.......'),H:'x.o.x.o.x.o.x... x.o.x...x.o.x...'})
    },
    sections:[
      section('Piano',shadows,1,null,['gtr','drums']),
      section('Verse',twice(shadows),2,'still'),
      section('Answer',twice(shadows),3,'step',[],{keys:'comp'}),
      section('Your melody',twice(shadows),2,'still',['keys']),
      section('Last verse',twice(shadows),3,'step'),
      section('Close','i i',1,'still',['drums','gtr'])
    ]
  }),

  song({
    id:'green-line', title:'Green Line', subtitle:'E Dorian · Soul pop · Two chords',
    tonic:'E', mode:'dorian', tempo:84, seed:24105, genre:'Soul, Funk & Gospel',
    tags:['minor','pop','soul','funk','two chords','Em A'],
    style:'funk', kit:'tight', gtr:['clean','funk',.39], keys:['ep','comp',.39],
    rigId:'clean_studio_funk', room:.17,
    colour:'Dorian takes a natural sixth above a minor tonic. It supplies the third of the major IV chord.',
    form:'Short clean guitar answers the electric piano. Two bars on each chord give way to single-bar replies.',
    invitation:'Start on the fifth of {c0}. Move up two frets over {c2}, then let that note ring.',
    patterns:{
      pocket:beat({K:'X..o..x...x..... X.....x.x.....o.',S:'....X..g....X... ....X.......X...',H:'x.oxx.o.x.oxx.o. x.o.x.oxx.o.x...'}),
      reply:beat({K:'X.....x..x....o. X..o..x.x.......',S:backbeat,H:'x.oxx.o.x.oxx.o. x.o.x.o.x.o.x...'}),
      space:beat({K:'X.....o......... x.......x.......',X:rim,H:hats})
    },
    sections:[
      section('Opening',green,2,'space',['gtr']),
      section('Groove',twice(green),3,'pocket'),
      section('Guitar',twice(green),2,'space',['keys']),
      section('Reply',twice('i IV i i'),3,'reply'),
      section('Your melody',twice(green),2,'pocket',['gtr'],{keys:'pad'}),
      section('Last reply',twice('i IV i i'),3,'reply'),
      section('Close','i IV i i',2,'space',['keys'])
    ]
  })
];

// Each bar is four groups of sixteenths. Let the player strum just the
// downbeat. A light pickup or an answering fragment moves around it.
const bars = s => s.split('|').map(bar => {
  const row=bar.replaceAll(' ','');
  assert.equal(row.length,16,row);
  return row;
});
const hands=(i,name,parts)=>{
  jams[i].patterns[name].hands=Object.fromEntries(Object.entries(parts).map(([k,v])=>[k,bars(v)]));
};
hands(0,'porch',{
  arp:'b.2. ..4. 3... 2... | b... 3.4. ..3. 2... | b.2. 3... ..4. 3.4. | b... ..3. 4... ....',
  keys:'.... D... .... .... | .... .... .... U... | .... ..D. .... .... | .... .... .... ....',
  bass:'R... .... R... .... | R... .... .... ..5. | R... .... 5... ..R. | R... .... .... ....'
});
hands(0,'refrain',{
  arp:'b... 2... ..3. .... | b... ..3. 4... .... | b... ..2. ..3. 4... | b... ..3. .... ....',
  keys:'.... ..U. .... .... | .... .... .... C... | .... D... .... .... | .... .... D... ....',
  bass:'R... .... R... ..5. | R... .... ..R. ....'});
hands(1,'lean',{strum:'D... .... ..U. D... | D... .... D... ....'});
hands(1,'road',{
  keys:'.... U... .... .... | .... .... U... .... | .... .... .... .... | .... .... .... U...',
  strum:'D... ..U. D..u ..U. | D... d.U. .... D... | D... ..U. D... ..U. | D... ..U. C... ....',
  bass:'R... ..R. R... ..5. | R... .... R... .... | R... ..R. 5... ..R. | R... .... R... ....'
});
hands(1,'hill',{
  strum:'D... ..U. .... D.U. | D... .... D... ....',
  keys:'.... .... U... .... | .... ..C. .... ....',
  bass:'R... ..5. R... .... | R... .... R... ..5.'
});
hands(2,'drift',{
  arp:'b... ..4. ..3. .... | 2... 3... ..4. .... | 5... ..4. 3... ..5. | 4... .... ..3. ....',
  bass:'R... .... .... .... | R... .... ..R. ....'
});
hands(2,'lift',{
  arp:'b..3 ..4. .... 3... | b... 5... ..4. 3...',
  strum:'d... .... ..u. .... | d... .... .... ....',
  keys:'.... .... D... .... | .... .... U... ....',
  bass:'R... .... .... .... | R... .... ..R. ....'
});
hands(3,'still',{
  arp:'3... ..4. 5... .... | 4... .... ..5. .... | 4... .... 3... ..2. | 4... ..3. .... ....',
  bass:'R... .... .... .... | R... .... .... ..5. | R... .... .... .... | R... .... R... ....'
});
hands(3,'step',{
  arp:'b... ..4. 3... .... | 4... ..3. .... 2...',
  keys:'.... .... ..U. .... | .... .... D... ....',
  bass:'R... .... .... ..5. | R... .... .... ....'
});
hands(4,'pocket',{
  keys:'U... .... .... .... | .... .... C... .... | U... .... .... C... | .... .... .... ....',
  funk:'.... C..m ..U. ..m. | ..U. C... ...m C... | .... C..m ..U. .... | ..U. C... .... C...',
  bass:'R... ..R. ..5. .... | R... .... R... ..5. | R... ..R. ..5. .... | R... .... R... ....'
});
hands(4,'space',{keys:'D... .... .... .... | .... ..U. .... ....',funk:'.... C... ..U. .... | .... C... .... ..U.'});
hands(4,'reply',{
  funk:'..U. C..m .... .... | .... C... ..U. ....',
  keys:'.... .... U... .... | C... .... .... ..C. | .... .... .... C... | .... ..U. .... ....',
  bass:'R... .... ..5. .... | R... ..R. .... 5...'
});

// These practice pieces deliberately leave two whole bars for each grip.
// Keep the changed third audible across the whole phrase.
for (const t of jams.slice(3)) {
  t.provenance.exceptions = {harmony:'Let the player hear the third of the second chord for two bars over the root.'};
}

// Weight the band where the right hand sets up the next chord.
feel(jams[0], {default:[[8,8],[6,6,4]], refrain:[[6,6,4],[8,8]]}, -20.9);
feel(jams[1], {default:[[6,2,6,2],[4,8,4]], hill:[[4,4,4,4]]}, -18.2);
feel(jams[2], {default:[[6,6,4],[8,8]], lift:[[8,6,2],[6,6,4]]}, -18.3);
feel(jams[3], {default:[[8,8],[8,4,4]]}, -21.4);
feel(jams[4], {default:[[3,3,4,3,3],[4,2,4,6]], space:[[6,4,6]]}, -18.3);

if (import.meta.main) {
  const before = readFileSync(SRC,'utf8');
  const lib = JSON.parse(before);
  for (const track of jams) {
    assert.deepEqual(await validate(track), [], track.id);
    const i = lib.tracks.findIndex(t => t.id === track.id);
    if (i < 0) lib.tracks.push(track);
    else {
      const old = lib.tracks[i];
      assert.equal(old.provenance?.writer, writer, 'Unrelated record at ' + track.id);
      if (old.provenance.heard) assert.deepEqual(old,track,'Review the heard version first');
      lib.tracks[i] = track;
    }
  }
  const after = JSON.stringify(lib,null,2)+'\n';
  if (before !== after) {
    assert.equal(readFileSync(SRC,'utf8') === before, true, 'Catalogue changed while writing');
    writeFileSync(SRC,after);
  }
  console.log(jams.map(t=>t.id).join(', '), before === after ? 'unchanged' : 'updated');
}
