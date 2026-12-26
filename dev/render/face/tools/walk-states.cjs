'use strict';
// Start each on a fresh stage page, with the library and band ready. Let the
// renderer settle afterwards. These are stills, never a test of hearing.
const scene = (id, fn, data) => ({ id, run: p => p.evaluate(fn, data) });
const idea = (id, name, options = {}) => scene(id, ([name, options]) => {
  stage.showIdea(name, options);
  if (stage.ex?.id !== name) throw Error('Missing picture ' + name);
}, [name,options]);
const metal = 'E phrygian prog metal';
const track = (id, query, trade = false) => scene(id, async ([query, trade]) => {
  const first = stage.search(query)[0];
  if (first?.kind !== 'Play over it') throw Error('Find did not offer ' + query);
  first.act();
  stage.halt();
  if (!stage.song?.over) throw Error('No track for ' + query);
  if (trade) {
    await stage.band.ours.open();
    stage.open({ id: 'players' });
    document.querySelector('[data-k=solotrade]').click();
    if (stage.song.form.soloist !== 'trade') throw Error('No soloist');
  }
}, [query,trade]);
const neck = (id, view, changes) => scene(id, ([view, changes]) => {
  stage.view(stage.menu.ITEMS.find(x => x.id === view));
  stage.change(changes);
  if (stage.menu.chosen(stage.state).id !== view) throw Error('No view ' + view);
}, [view,changes]);
const ear = (id, type) => scene(id, async type => {
  await stage.goTo('#/practice/hear-' + type, { title:'Practice' });
  if (stage.ex?.id !== 'homes') throw Error('No ear picture');
}, type);
const players = which => scene('band-' + which, async which => {
  await stage.band.ours.open();
  stage.open({id:'players'});
  document.querySelector('[data-k=' + which + 'band]').click();
}, which);
module.exports = [
  track('e-phrygian', metal),
  track('a-harmonic', 'A harmonic minor classic metal'),
  track('d-dorian', 'D dorian funk'),
  track('a-blues', 'A blues shuffle'),
  track('f-lydian', 'F lydian symphonic prog'),
  scene('ruler', () => {
    stage.showIdea('ruler', {tonic:'D',scale:'dorian'});
    document.querySelector('#idea [data-k=iguess]').click();
    stage.ex.step(1);
    if (stage.state.scale !== 'dorian') throw Error('Guess first did not hold Dorian');
  }),
  idea('faithful', 'r:old-faithful', {seen:true,step:'strokes'}),
  scene('hard-bars', async () => {
    await stage.songBars({ step:'play' });
    if (stage.ex?.id !== 'bars') throw Error('No hard bars');
  }),
  scene('lines', async () => {
    await stage.songLines();
    document.querySelector('[data-k=stplay]').click();
  }),
  ear('ending','degree?level=2'), ear('chord','chords'),
  idea('circle','circle',{tonic:'D',scale:'major',view:'chords'}),
  idea('boxes','boxes',{tonic:'A',scale:'minor',seen:true,view:'together',set:'seven'}),
  neck('gap','parallel',{yours:'faint'}),
  neck('pentatonic','penta',{box:0,yours:'memory'}),
  track('soloist',metal,true),
  players('old'), players('new'),
  scene('where-next', () => {
    stage.showIdea('ruler',{tonic:'E',scale:'phrygian'});
    for (let i=0; i<3; i++) document.querySelector('#idea .atlas-next [data-page]').click();
  }),
  idea('map','map'),
  neck('triads','triads',{}),
  scene('tuner', () => stage.openTool('tuner')),
  ...['finger','moods','string','chase','blues'].map(id => scene(id, id => {
    stage.startDrill(id);
    stage.halt();
    if (stage.ex?.kind !== 'drill') throw Error('No drill ' + id);
  }, id))
];
