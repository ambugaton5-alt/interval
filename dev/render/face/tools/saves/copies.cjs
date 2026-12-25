'use strict';
// The old recovery envelopes do not appear under Yours. Decode each one,
// verify its song against the same independent original, then hand that
// distinct chart to Stage once. Do not add it to the real Songs list.
const assert = require('node:assert/strict');
const check = require('./check.cjs');
const {disk,select,play} = require('./page.cjs');
const {good} = require('./damage.cjs');

async function copies(browser,url,first,total) {
  const context = await browser.newContext({viewport:{width:960,height:540},deviceScaleFactor:.5,reducedMotion:'reduce'});
  const errors = [];
  context.setDefaultTimeout(120000);
  context.on('page',p => p.on('pageerror',e => errors.push(e.message)));
  try {
    const witness = await context.newPage(), stagePage = await context.newPage();
    await witness.goto(new URL('/release.json',url).href);
    const beat = {name:'External',bars:1,steps:16,lanes:{K:{s:'X.......x.......'},S:{s:'....x.......x...'}},ext:{}};
    const storage = {
      'interval-stage':JSON.stringify({mine:[],drafts:{},over:[],revisions:{}}),
      'interval.band.v1':JSON.stringify({beats:{outside:beat},songs:{base:good}},null,2)
    };
    const forms = Array.from({length:total},(_,i) => {
      const n = first + i, f = structuredClone(good);
      f.title = 'Recovery ' + n;
      f.tempo = 211 + n % 30;
      f.seed = 1 + n;
      f.beatId = 'outside';
      f.key.tonic = 'C D♭ D E♭ E F F♯ G A♭ A B♭ B'.split(' ')[n%12];
      f.sections[0].chords[0].unshift({root:2,q:'min',bass:5});
      storage['iv.songDraft.v1.' + n] = JSON.stringify({id:'base',version:1,at:n+1,revision:'v'+n,
        song:f,base:JSON.stringify(good)});
      return f;
    });
    await witness.evaluate(data => Object.assign(localStorage,data),storage);
    const before = await witness.evaluate(disk);
    await stagePage.goto(url);
    await stagePage.waitForFunction(() => window.stage?.library && stage.band.ready());
    const found = await stagePage.evaluate(() => {
      const B = stage.band.raw();
      return {shelf:stage.band.yours().map(x => x.id),key:B.unsavedSong?.key,
        recovered:B.unsavedSong?.song};
    });
    assert.deepEqual(found.shelf,['base']);
    assert.deepEqual(found.recovered,JSON.parse(storage[found.key]).song);
    await witness.evaluate(() => {
      const stage = localStorage['interval-stage'];
      const old = Object.keys(localStorage).filter(k => k !== 'interval-stage').map(k => [k,localStorage[k]]);
      window.unchanged = () => localStorage['interval-stage'] === stage && localStorage.length === old.length + 1 && old.every(([k,v]) => localStorage[k] === v)
        && ['"mine":[]','"over":[]','"drafts":{}','"revisions":{}'].every(s => localStorage['interval-stage'].includes(s));
    });
    const unchanged = async () => {
      if (!await witness.evaluate(() => window.unchanged())) check.intact(before,await witness.evaluate(disk));
    };
    let notes = 0, chords = 0;
    for (const [i,form] of forms.entries()) {
      const n = first + i;
      const fromFiles = await stagePage.evaluate(n => {
        const S = IntervalStore, song = S.getJSON('iv.songDraft.v1.' + n).song;
        const snap = {form:'song',song,songId:'base',songSec:0,tempo:song.tempo,style:song.style,
          mix:{players:stage.band.players('pop')},ctx:{tonic:song.key.tonic}};
        const ver = {id:'ver-'+n,name:song.title,at:n+1,snap};
        const item = {id:'p'+n,name:song.title,at:n+1,jam:snap};
        const keys = {
          'interval.band.v1':JSON.stringify({songs:{x:song}}),
          'interval.trackBrowser.v1':JSON.stringify({versions:[ver]}),
          'interval.stand.v1':JSON.stringify({pins:[item],recent:[item],lately:[item],checkpoint:item}),
          'interval.jam.v1':JSON.stringify({keptFrom:ver,song,draft:{song}})
        };
        const b = S.read(JSON.stringify({app:'interval',format:1,keys}));
        if (!b.ok) throw Error(S.why(b.error));
        const read = name => JSON.parse(b.backup.keys['interval.' + name + '.v1']);
        const stand = read('stand'), jam = read('jam');
        const draft = JSON.parse(JSON.stringify({app:'interval',kind:'jam-version-draft',version:1,draft:ver}));
        return [song,read('band').songs.x,read('trackBrowser').versions[0].snap.song,
          ...['pins','recent','lately'].map(k => stand[k][0].jam.song),stand.checkpoint.jam.song,
          jam.keptFrom.snap.song,jam.song,jam.draft.song,draft.draft.snap.song];
      },n);
      assert.equal(fromFiles.length,11);
      for (const copy of fromFiles) assert.equal(JSON.stringify(copy),JSON.stringify(form));
      const test = {form,id:'recovery:'+n,draft:false,inst:'guitar',beat};
      const seen = await stagePage.evaluate(select,{...test,direct:fromFiles[i%11]});
      check.opened(test,seen);
      await unchanged();
      check.played(test,await stagePage.evaluate(play));
      await unchanged();
      notes += seen.notes.length;
      chords += seen.events.length;
      assert.deepEqual(errors,[]);
      if (process.env.TRACE) console.log(Date.now(),test.id);
    }
    await stagePage.close();
    check.intact(before,await witness.evaluate(disk));
    console.log('Recovery:',total,'× 11 containers matched;',total,'distinct songs opened and played,',chords,'chords,',notes,'notes');
  } finally { await context.close(); }
}
module.exports = copies;
