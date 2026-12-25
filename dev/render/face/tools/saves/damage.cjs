'use strict';
const assert = require('node:assert/strict');
const {disk} = require('./page.cjs');

const good = {v:1,title:'Control',key:{tonic:'C',mode:'major'},tempo:112,meter:'4/4',style:'pop',
  band:{drums:{on:true,kit:'drs',vol:.8}},sections:[{id:'a',name:'A',bars:2,
    chords:[[{root:7,q:'7'}],[{root:0,q:'maj'}]]}]};
const row = (id, form) => ({id,form,at:1});
const spoiled = {
  'missing title': f => delete f.title,
  'missing key': f => delete f.key,
  'missing tonic': f => delete f.key.tonic,
  'no sections': f => f.sections = [],
  'missing section': f => f.sections[0] = null,
  'missing chords': f => delete f.sections[0].chords,
  'root is text': f => f.sections[0].chords[1][0].root = 'G',
  'missing quality': f => delete f.sections[0].chords[1][0].q
};
function broken(id, breakIt) {
  const f = structuredClone(good);
  f.title = id;
  breakIt(f);
  return row(id,f);
}
async function restore(p, contents) {
  const [chooser] = await Promise.all([p.waitForEvent('filechooser'),p.evaluate(() => {
    stage.open({id:'settings'});
    document.querySelector('#caption').replaceChildren(); // wait for this chooser's own answer
    document.querySelector('[data-k="restore"]').click();
  })]);
  await chooser.setFiles({name:'probe.json',mimeType:'application/json',buffer:Buffer.from(contents)});
  const caption = p.locator('#caption').filter({hasText:/Brought back|not one of Interval/});
  await caption.waitFor();
  return caption.textContent();
}
async function damage(browser,url) {
  const context = await browser.newContext(), errors = [];
  context.on('page', p => p.on('pageerror',e => errors.push(e.message)));
  try {
    const witness = await context.newPage(), p = await context.newPage();
    await witness.goto(new URL('/release.json',url).href);
    const legacy = {songs:{control:good,missing:null,empty:{sections:[]}}};
    await witness.evaluate(o => localStorage['interval.band.v1'] = JSON.stringify(o,null,2),legacy);
    const old = (await witness.evaluate(disk)).old;
    await p.goto(url);
    await p.waitForFunction(() => window.stage?.library && stage.band.ready());
    assert.deepEqual(await p.evaluate(() => stage.band.yours().map(x => x.id)),['control']);
    await p.evaluate(() => stage.open({id:'songs'}));
    assert.match(await p.locator('#panel').textContent(),/2 saved songs can’t be read/);
    await p.evaluate(() => stage.open(null));
    console.log('Legacy shelf: warning for 2 damaged entries, control present');
    const rejected = await p.evaluate(good => {
      const B = stage.band.raw(), bad = structuredClone(good), S = IntervalStore;
      const many = Array(5).fill({root:7,q:'7'});
      bad.sections[0].chords[1] = many;
      const boxes = [
        ['band',{songs:{x:bad}}], ['trackBrowser',{versions:[{snap:{song:bad}}]}],
        ...['pins','recent','lately'].map(k => ['stand',{[k]:[{jam:{song:bad}}]}]),
        ['stand',{checkpoint:{jam:{song:bad}}}], ['jam',{keptFrom:{snap:{song:bad}}}],
        ['jam',{song:bad}], ['jam',{draft:{song:bad}}]
      ];
      const reasons = boxes.map(([k,v]) => S.read(JSON.stringify({app:'interval',format:1,
        keys:{['interval.' + k + '.v1']:JSON.stringify(v)}})).error);
      const malformed = ['{','', '{}', '{"app":"interval","format":2}'].map(s => S.read(s).error);
      return {reasons,malformed,issue:B.barIssue(bad),message:S.why(reasons[0])};
    },good);
    assert.deepEqual(rejected.reasons,Array(9).fill('bar:1:2'));
    assert.deepEqual(rejected.malformed,['not-json','empty','not-interval','newer']);
    assert.match(rejected.issue,/Section 1, bar 2 has more than four chords/);
    console.log('9 legacy backup paths:',rejected.message);
    console.log('4 bad envelopes:',rejected.malformed.join(', '));
    const mine = [], drafts = {};
    for (const [why,damage] of Object.entries(spoiled)) {
      for (let i=0; i<64; ++i) {
        const x = broken(why + i,damage);
        if (i%2) mine.push(x);
        else drafts['my:' + x.id] = {form:x.form,at:x.at};
      }
    }
    const control = row('good',good);
    const bad = [...mine,...Object.values(drafts)];
    const individual = await p.evaluate(async rows => {
      const {bring} = await import('/dev/render/face/keep.js');
      return rows.map((x,i) => {
        const r = bring({},x.id ? {mine:[x]} : {drafts:{['my:'+i]:x}});
        return r.bad === 1 && r.added === 0 && !Object.keys(r.part).length;
      });
    },bad);
    assert.equal(individual.filter(Boolean).length,512);
    assert.match(await restore(p,'{"data":'),/not one of Interval/);
    const text = await restore(p,JSON.stringify({data:{mine:[...mine,control],drafts}}));
    assert.match(text,/512 things in it could not be read/);
    const after = await witness.evaluate(disk), kept = JSON.parse(after.stage);
    assert.deepEqual(kept.mine,[control]);
    assert.deepEqual(kept.drafts ?? {},{});
    assert.deepEqual(after.old,old);
    assert.deepEqual(errors,[]);
    console.log('512 refused individually and in one mixed file:',Object.keys(spoiled).join(', '));
    console.log(text);
  } finally { await context.close(); }
}
module.exports = {good,broken,restore,damage};
