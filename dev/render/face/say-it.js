// A note belongs to the instant N went down. Never write a marker into the
// user's music. Each sentence gets its own key so two windows can both add one.
import { crew, styleWords } from './over.js';
import { raw as originalBand } from './band.js';
const prefix = 'interval-note:';
const toLevel = db => Math.max(1, Math.min(12, Math.round(8 * 10 ** ((db || 0) / 20))));
const names = { gtr:'guitar', gtr2:'second guitar', keys2:'second keys', lead:'soloist' };
function players(doc, modern, part) {
  if (!doc) return {levels:{},muted:[]};
  if (modern) {
    const keys = crew(doc).filter(k => doc.cast?.[k] !== false);
    if (doc.soloist) keys.push('lead');
    return { levels:Object.fromEntries(keys.map(k => [k,toLevel(doc.fader?.[k])])),
      muted:keys.filter(k=>doc.quiet?.[k]) };
  }
  const keys = Object.keys(doc.band || {});
  return { levels:Object.fromEntries(keys.map(k=>[k,Math.round(doc.band[k].vol*10)])),
    muted:keys.filter(k=>!doc.band[k].on || part?.mute?.[k]) };
}
// The practice clock is separate from the song waiting on the shelf.
// Read the plan in the speakers. Slower can already be queued for the next turn.
function roundNote(s, context, view) {
  const {ex, song, band, rhythm, state} = s;
  const q = ex.busy && rhythm.on === ex.id ? band.turning() || rhythm.at : null;
  const backing = q ? originalBand()?.transport?.song : null;
  const common = {...context, page:ex.name, band:'original', playing:!!q, counting:!!q?.plan.counting,
    tonic:state.tonic, scale:state.scale, pass:q?.plan.pass};
  if (ex.id === 'bars') {
    const data = ex.o.data, {win, bpm} = q?.plan.view || ex.ease;
    const at = q?.plan.L ? q.plan.L.from + q.beat : win.a;
    const index = Math.floor(at / data.n) % data.bars;
    const part = data.sections.findLast(x => x.from <= index);
    return structuredClone({...common, id:song.id, title:song.title, form:song.form || s.whole(),
      speed:data.bpm, tempo:bpm, section:part.si+1, sectionName:part.name, bar:index-part.from+1,
      performanceBar:index, seg:0, beat:Math.floor(at % data.n)+1, seed:data.form.seed ?? 1,
      style:data.form.style, ...players(backing || data.form,false,data.form.sections[part.si]),
      bars:{at:ex.first, size:ex.size, step:ex.step, bpm, win}});
  }
  const beats = q?.plan.beatsPerBar || 1, at = q && !q.plan.counting ? q.beat : 0;
  const pattern = ex.forNote(), mix = players(backing,false);
  const active = new Set(q?.plan.events?.map(e => e.inst));
  for (const k of Object.keys(mix.levels)) if (!active.has(k)) delete mix.levels[k];
  if (active.has('click') && backing?.clickVol != null) mix.levels.click = Math.round(backing.clickVol*10);
  if (q?.plan.bpm) pattern.doc.tempo = q.plan.bpm;
  return structuredClone({...common, id:ex.id, title:ex.name, form:null, idea:view(),
    pattern, style:'rhythm', tempo:pattern.doc.tempo,
    bar:Math.floor(at/beats)+1, beat:Math.floor(at%beats)+1, seed:backing?.seed,
    ...mix});
}
function snapshot(s, fps, view) {
  const time = new Date().toISOString(), {band, state, ex, ui, song} = s;
  const context = {v:1, time, address:location.href, volume:state.volume, fps,
    drawing:document.body.dataset.ready, view:s.model.clean(state)};
  if (ex?.id === 'improvise') {
    const practice = ex.practice, {doc} = practice, backing = band.ours;
    const playing = backing.playing(), at = playing && backing.where();
    const pos = playing && backing.raw().position(), bar = (at?.bar ?? 0)+1;
    return structuredClone({...context, practice, id:ex.id, page:ex.name, form:null,
      title:s.scene.title, style:doc.style, tonic:state.tonic, scale:state.scale,
      tempo:pos?.seg?.bpm || doc.bpm, seed:doc.seed, band:'new', playing,
      sectionName:bar > 8 ? 'Alone' : bar > 4 ? 'By ear' : at?.name,
      bar, beat:(at?.beat ?? 0)+1, performanceBar:pos?.bar, counting:!!at?.counting,
      book:playing ? !!backing.forms().face?.learned : null,
      studio:backing.ready() ? backing.studio() : null, ...players(doc,true)});
  }
  if (ex?.id === 'bars' || (ex?.forNote && ex.id.startsWith('r:') && ex.id !== 'r:ear')) return roundNote(s,context,view);
  const drill = ex?.kind === 'drill' ? {id:ex.id, turn:ex.turn, k:ex.k, pick:ex.pick,
    pair:ex.pair, bars:ex.bars, open:ex.open} : null;
  const playing = band.playing(), modern = !drill && band.isNew(), heard = playing && band.where();
  const performance = playing && modern && band.raw()?.position();
  const slot = heard && !heard.counting ? heard : drill ? null : song?.events[state.pos || 0];
  const section = (slot?.section ?? 0)+1;
  const bar = drill ? (slot ? ex.at(slot.bar) : ex.i)+1 : (slot?.bar ?? 0)+1;
  // The exercise borrows the first band. Asking it to build another loop
  // would roll another seed. Its two-bar loop can start anywhere in the row.
  const backing = drill && band.raw()?.current?.()?.song;
  const form = !drill && song && (song.form || (band.ready() && s.whole())) || null;
  const doc = drill ? (backing?.title === ex.name ? backing : null) : modern && form ? band.ours.docOf(form) : form;
  const part = form?.sections?.[section-1], active = modern && playing && band.ours.forms().face;
  const bpm = part?.tempo && form.tempo ? Math.round(part.tempo*state.tempo/form.tempo) : state.tempo;
  const page = ex?.name || ex?.id || s.scene.title || ui.place;
  const idea = ex?.kind === 'idea' ? view() : null;
  const panel = ['players','tuner','tools','practice','library'].includes(ui.panel?.id) ? ui.panel.id : null;
  const mix = players(doc, modern, part);
  return structuredClone({
    ...context, page, panel, idea, drill,
    title:drill ? ex.name : song?.title, id:drill ? ex.id : song?.id,
    style:doc?.style, tonic:drill ? ex.key.replace(/m$/, '') : state.tonic,
    scale:drill ? (ex.x.minor ? 'minor' : 'major') : state.scale, tempo:performance?.seg?.bpm || bpm,
    section, sectionName:drill ? null : song?.sections[section-1]?.name, bar, beat:(heard?.beat ?? 0)+1,
    seg:slot?.seg ?? slot?.i ?? 0, performanceBar:performance?.bar, pass:performance?.seg?.pass,
    seed:doc && (doc.seed ?? 1), playing, counting:!!heard?.counting,
    band:modern ? 'new' : 'original', book:active ? !!active.learned : null,
    studio:modern && band.ours.ready() ? band.ours.studio() : null, ...mix,
    soloist:doc?.soloist,
    // Only this PC sees the original arrangement. Returning is a visit,
    // even for an evicted scale track or a renamed personal song.
    form, only:!drill && song?.only, speed:state.tempo
  });
}
function describe(n) {
  const where = [n.page, n.panel, n.title !== n.page && n.title, n.sectionName,
    n.bars?.step || n.idea?.step, 'bar '+n.bar, 'beat '+n.beat];
  if (Number.isInteger(n.performanceBar)) where.push('performance bar '+(n.performanceBar+1));
  const mix = Object.entries(n.levels).map(([k,x])=>(names[k] || k)+' '+x+(n.muted?.includes(k) ? ' (off)' : ''));
  const style = n.style && n.band==='new' ? styleWords(n.style)+' ('+n.style+')' : n.style;
  const players = [n.band+' band', n.playing ? (n.counting ? 'count-in' : 'playing') : 'stopped',
    n.book==null ? '' : n.book ? 'book' : 'no book', n.studio==null ? '' : n.studio ? 'sample library' : 'app sounds',
    n.soloist && 'soloist '+n.soloist, ...mix, 'volume '+n.volume];
  const music = [style, n.tonic+' '+n.scale, n.tempo+' bpm', 'seed '+(n.seed ?? 'unavailable'),
    n.drawing, n.fps == null ? 'fps unavailable' : n.fps+' fps'];
  return [n.text,n.time,where.filter(Boolean).join(' · '),n.address,music.filter(Boolean).join(' · '),
    players.filter(Boolean).join(', ')].join('\n');
}
function all() {
  const list = [];
  for (let i=0; i<localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k?.startsWith(prefix)) continue;
    const raw = localStorage.getItem(k);
    if (raw === null) continue;
    const n = JSON.parse(raw);
    if (n?.v !== 1 || typeof n.text !== 'string' || typeof n.time !== 'string' || !n.levels) throw Error();
    list.push(n);
  }
  return list.sort((a,b) => a.time.localeCompare(b.time));
}
async function recall(s,n,restore) {
  const track = n.form && {id: 'note:'+crypto.randomUUID(), title:n.title, form:n.form};
  s.halt();
  s.go('play');
  if (n.practice) {
    const {tonic, scale, practice:{change, faster}} = n;
    const {inst, tuning, capo} = n.view;
    s.change({inst,tuning,capo},'back');
    s.showIdea('improvise',{tonic,scale,change,faster,from:'Play'},null);
    if (s.ex?.id !== 'improvise') throw Error();
    if (n.playing) await s.ex.playFromNote(n);
    return;
  }
  if (n.drill) {
    // Drills start at the beginning. Leave the saved bar in view, paused,
    // without ever looking it up on the song waiting behind the exercise.
    const {id, turn, k, pick, pair, bars, open} = n.drill;
    s.startDrill(id,turn);
    s.halt();
    if (bars) Object.assign(s.ex, {k, pick, pair, bars, open});
    s.change({tempo:n.speed},'back');
    s.ex.show(n.bar-1);
    return;
  }
  if (track) {
    s.visitSong(track,'Notes',false);
    // Keep the recorded cast even if the default for app songs changed.
    s.song.form = n.form;
    s.band.use(n.form);
    s.song.only = n.only;
    const pos = s.song.at(n.section-1,n.bar-1,n.seg);
    if (pos < 0) throw Error();
    s.change({...n.view, tempo:n.speed, pos},'back');
  }
  if (n.bars) {
    await s.songBars(n.bars);
    if (s.ex?.id !== 'bars') throw Error();
    // Recreate the shortened stretch through the exercise's own undo stack.
    const {win} = n.bars, {ease} = s.ex;
    if (win && win.z > win.a) {
      while (ease.win.z-ease.win.a > win.z-win.a && ease.smaller((win.a+win.z)/2)) {}
      s.change({},'back');
    }
  } else if (n.pattern) s.showIdea(n.id,n.pattern,null);
  else if (n.idea) restore(n.idea);
  else if (track && n.playing) s.start(s.state.pos,n.performanceBar);
  if (n.panel) n.panel === 'tuner' ? s.openTool('tuner') : s.open({id:n.panel});
}

export function installNotes(stage, view, restore) {
  // A short rolling window of animation frames, never a lifetime average.
  const frames = [];
  const frame = t => {
    frames.push(t);
    while (frames.length && frames[0] < t-1000) frames.shift();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  document.addEventListener('visibilitychange', () => { frames.length = 0; });
  const fps = () => frames.length < 2 ? null :
    Math.round((frames.length-1)*1000/(frames.at(-1)-frames[0]));

  const box = document.createElement('dialog');
  box.id = 'say-it';
  box.setAttribute('aria-label','Notes');
  box.innerHTML = `<form>
    <input aria-label="Note" placeholder="Write a note" autocomplete="off" spellcheck="true">
    <button type="submit">Save</button>
    <button type="button" data-k="notes">Notes</button>
    <button type="button" data-k="copy-notes">Copy all</button>
    <button type="button" data-k="close-notes">Close</button>
    </form><div role="status"></div><div class="entries"></div>`;
  document.body.append(box);
  const el = selector => box.querySelector(selector);
  const input = el('input'), list = el('.entries'), status = el('[role=status]');
  const tell = text => { status.textContent = text; };
  let marker;
  function write() {
    marker = snapshot(stage,fps(),view);
    input.value = '';
    list.replaceChildren();
    tell('');
    box.showModal();
    input.focus({preventScroll:true});
  }
  box.onclose = () => { if (box.open) return; marker=null; input.value=''; list.replaceChildren(); };
  el('[data-k=close-notes]').onclick = () => box.close();
  el('form').onsubmit = e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return input.focus();
    try {
      localStorage.setItem(prefix+crypto.randomUUID(), JSON.stringify({...marker,text}));
      box.close();
    } catch {
      tell('Couldn’t save on this PC. Copy your sentence before closing.');
      input.select();
    }
  };
  function read() {
    try { return all(); }
    catch { tell('Couldn’t read the notes on this PC. The originals are untouched.'); }
  }
  el('[data-k=notes]').onclick = () => {
    if (list.childElementCount) { list.replaceChildren(); return input.focus(); }
    const notes = read();
    if (!notes) return;
    tell(notes.length ? '' : 'No notes yet.');
    for (const n of notes.reverse()) {
      const button = document.createElement('button'), info = document.createElement('span');
      button.textContent = n.text;
      info.textContent = [new Date(n.time).toLocaleString(),n.title,n.page,'bar '+n.bar].filter(Boolean).join(' · ');
      button.append(info);
      button.onclick = async () => {
        try {
          await recall(stage,n,restore);
          box.close();
        } catch { tell('Couldn’t reopen that moment. The note is still here.'); }
      };
      list.append(button);
    }
  };
  async function copy() {
    if (!box.open) write();
    const notes = read();
    if (!notes) return;
    if (!notes.length) return tell('No notes yet.');
    const text = notes.map(describe).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      if (!input.value) box.close();
      else tell('Notes copied. This sentence is still open.');
    } catch {
      const area = document.createElement('textarea');
      area.setAttribute('aria-label','All notes');
      area.readOnly = true;
      area.value = text;
      list.replaceChildren(area);
      tell('Clipboard unavailable. Press Ctrl+C to copy.');
      area.select();
    }
  }
  el('[data-k=copy-notes]').onclick = copy;
  window.addEventListener('keydown', e=>{
    if (box.open) {
      e.stopImmediatePropagation();
      if (e.key === 'Escape' && !e.isComposing) { e.preventDefault(); box.close(); }
      return;
    }
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.isComposing ||
      e.key.toLowerCase() !== 'n' || e.target.isContentEditable ||
      e.target.closest?.('input,select,textarea,[role=textbox],dialog')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.shiftKey) copy(); else write();
  }, true);
}
