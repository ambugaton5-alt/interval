'use strict';
// These functions run in Playwright. The observer is a blank, same-origin
// document. It never loads the band's in-memory storage shim.
function disk() {
  const keys = Object.keys(localStorage).filter(k => /^(interval|iv)\./.test(k)).sort();
  return {stage:localStorage['interval-stage'],old:Object.fromEntries(keys.map(k => [k,localStorage[k]]))};
}
function select({inst, form, index, direct, id}) {
  stage.change({inst});
  if (direct) {
    stage.openSong({id,title:direct.title,key:direct.key,form:direct});
  } else {
    stage.open({id:'songs'});
    const section = [...document.querySelectorAll('#panel section')].find(s =>
      s.querySelector('h3')?.textContent === (form.page ? 'Over a scale' : 'Yours'));
    const buttons = [...section.querySelectorAll('ul.list button:not(.new)')];
    const row = form.page ? buttons[index] : buttons.find(b => b.textContent.startsWith(form.title));
    if (!row) throw Error('missing shelf row ' + form.title);
    row.click();
  }
  stage.open(null);
  return {id:stage.song.id,form:JSON.stringify(stage.whole()),draft:stage.song.drafted,
    inst:stage.state.inst,tempo:stage.state.tempo,
    events:stage.song.events.map(e => [e.section,e.bar,e.i,e.name]),
    notes:stage.scene.notes.filter(n => n.solid).map(({s,f,name,midi}) => ({s,f,name,midi}))};
}
async function play() {
  const band = stage.band, wait = () => new Promise(r => setTimeout(r,12));
  const limit = performance.now() + 120000;
  const tick = async () => {
    if (performance.now() > limit) throw Error('playback timeout ' + band.status() + ' ' + band.reason());
    await wait();
  };
  let meter;
  try {
    stage.start(0);
    while (!band.playing()) await tick();
    const raw = band.raw(), T = raw.transport, node = T ? T.outputGate || T.node : raw.out;
    meter = node.context.createAnalyser();
    node.connect(meter);
    const buf = new Float32Array(meter.fftSize), view = {peak:0, crossed:false};
    const point = w => [w.section,w.bar,w.seg,w.name.replace('#','♯').replace(/([A-G])b/g,'$1♭')];
    while (!view.crossed) {
      const w = band.where();
      if (w && !w.counting) {
        if (w.section || w.bar) { view.crossed = true; break; }
        view.start ??= point(w);
        meter.getFloatTimeDomainData(buf);
        for (const x of buf) view.peak = Math.max(view.peak, Math.abs(x));
      }
      await tick();
    }
    node.disconnect(meter);
    if (T) {
      view.marks = T.arr.marks.map(m => [m.si,m.bi,m.seg,m.name]);
      view.duration = T.arr.length;
      view.starts = T.arr.marks.filter(m => !m.seg).map(m => m.t);
      view.on = Object.fromEntries(Object.entries(T.song.band).map(([k,v]) => [k,v.on]));
      view.pattern = T.song.patterns?.[T.song.sections[0].beat];
    } else {
      view.marks = raw.segs[0].bars.flatMap((b,bar) => b.chords.map((c,seg) => point({section:0,bar,seg,name:c.sym})));
    }
    return view;
  } finally { stage.halt(); }
}
module.exports = {disk,select,play};
