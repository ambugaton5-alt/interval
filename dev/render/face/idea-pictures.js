// The twelve theory pictures, on the page for ideas. Astra worked out what each one shows (pictures/): positions, notes, times, a question and its answer. Here they become pieces of clay on the lit sheet, with the neck under them showing where each sound is played. The rhythms are drawn by rhythm/page.js.
import * as model from './model.js'; import { parse, mod, keyOf } from './kit.js';
import { pictures, keys } from './pictures/index.js'; import { all } from './rhythm/all.js'; import { layout } from './rhythm/score.js'; import { hand, path } from './rhythm/hand.js'; import { rhythms } from './rhythm/page.js';
import { places, score } from './pictures/far.js'
import { paper as opening, keys as keysOnPaper } from './pictures/far-ink.js'
import { paper } from './pictures/first-ink.js'
import { choices, question, answerId } from './pictures/first-questions.js'
import { example, plateWords, listenFor } from './atlas/plates.js'
import { fingering, lesson } from './pictures/opening.js'
const LOOSE = 15;
// The terms lead back to the same picture from the Library.
export const PICTURES = [
  { id: 'cadences', subject: 'Harmony', name: 'Four cadences', terms: ['perfect-cadence', 'plagal-cadence', 'half-cadence', 'deceptive-cadence', 'cadence', 'resolution'] },
  { id: 'guides', subject: 'Harmony', name: 'Guide tones', terms: ['guide-tones', 'ii-v-i'] },
  { id: 'secondary', subject: 'Harmony', name: 'Secondary dominant', terms: ['secondary-dominant', 'tonicisation'] },
  { id: 'borrowed', subject: 'Harmony', name: 'Borrowed chord', terms: ['borrowed-chord'] },
  { id: 'tritone', subject: 'Harmony', name: 'Tritone substitution', terms: ['tritone-substitution'] },
  { id: 'bass', subject: 'Harmony', name: 'Falling bass lines', terms: ['lament-bass', 'line-cliche', 'andalusian'] },
  { id: 'pedal', studies: plateWords.pedal, subject: 'Harmony', name: 'Pedal point', terms: ['pedal-point', ...plateWords.pedal] },
  { id: 'minors', subject: 'Scales and keys', name: 'Relative and parallel minor', terms: ['relative-key', 'parallel-key', 'natural-minor'] },
  { id: 'motif', studies: plateWords.motif, subject: 'Melody and form', name: 'Motif, sequence, variation', terms: ['motif', 'sequence', 'variation', ...plateWords.motif] },
  { id: 'target', studies: plateWords.target, subject: 'Melody and form', name: 'Aiming at a note', terms: ['target-note', 'approach-note', 'enclosure', ...plateWords.target] },
  { id: 'form', studies: plateWords.form, subject: 'Melody and form', name: 'Song form', terms: ['song-form', 'aaba', 'aab', 'verse', 'chorus', ...plateWords.form] },
  { id: 'overtones', subject: 'Scales and keys', name: 'Why some notes agree', terms: ['overtone', 'consonance'] }];
export const RHYTHMS = all.map(x => ({ id: 'r:' + x.id, term: x.id, subject: 'Rhythm', name: x.title.replace(/ \(.*\)$/, ''), full: x.title, ask: x.question, terms: x.terms ?? [x.id] }));
const r1 = v => Math.round(v * 10) / 10, near = (a, b) => Math.abs(a - b) < 1e-3;
const keyFor = t => { const pc = parse(t), v = mod([0, 2, 4, 5, 7, 9, 11][pc.letter] + pc.acc, 12); return keys.find(k => mod({ C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[k[0]] + (k[1] === '♯' ? 1 : k[1] === '♭' ? -1 : 0), 12) === v); };
// The same picture with each piece told which moment, column and row it belongs to.
function read(id, key, word) {
  const p = word ? example(word,key) : pictures[id](key)
  const times = [...new Set(p.play.map(q => q.t))].sort((a,b) => a-b)
  const cuts = p.lines.filter(l => l.role === 'quiet' && near(l.x1,l.x2) && l.y1 < .1 && l.y2 > .9)
  const rows = word==='bridge' || word==='turnaround' ? 2 : id === 'minors' || id === 'form' ? 3 : id === 'overtones' ? 2 : 1
  const neck = new Map(p.neck.map(q => [q.id,q])), play = new Map(p.play.map(q => [q.id,q]))
  const pieces = p.pieces.map(q => {
    const n = neck.get(q.id), t = play.get(q.id)
    return {...q,s:6-n.string,f:n.fret,slice:times.indexOf(t.t),t:t.t}
  })
  const slices = times.map((t,i) => pieces.filter(q => q.slice === i))
  const phrase = q => rows > 1 ? Math.min(rows-1,Math.floor(q.y*rows)) : cuts.filter(l => l.x1 < q.x).length
  return {...p,pieces,slices,phrase}
}
// A small drawing of any idea, for the shelf: the same marks, a thumbnail of the real thing.
export function thumb(id) {
  const W = 168, H = 60, C = { home: '#3c63b8', change: '#2f8f62', aim: '#c06a2c', tone: 'var(--ink)', ink: 'var(--quiet)' }; let out = '';
  if (id === 'r:ear') return `<svg class="thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${path(hand([], 4, 2), 4, b => 10 + b / 4 * (W - 18), v => H / 2 - v * 17)}" fill="none" stroke="var(--quiet)" stroke-width="1.2" stroke-dasharray="1 5" stroke-linecap="round"/></svg>`;
  if (id.startsWith('r:')) { const d = (all.find(x => x.id === id.slice(2)) ?? all.find(x => x.id === 'offbeat')).doc, m = layout(d), lanes = m.lanes.some(l => l.voice === 'strum') ? m.lanes.filter(l => l.voice === 'strum') : m.lanes, n = lanes.length; lanes.forEach((l, i) => { const y = H * (i + 1) / (n + 1); if (l.voice === 'strum') out += `<path d="${path(hand(l.slots, m.beats, d.lanes[m.lanes.indexOf(l)].div || 2), m.beats, b => Math.max(3, Math.min(W - 3, 10 + b / m.beats * (W - 18))), v => y - v * 17)}" fill="none" stroke="var(--quiet)" stroke-width="1" opacity=".75"/>`; out += `<path d="M8 ${y}H${W - 4}" stroke="var(--quiet)" stroke-width=".8" opacity=".5"/>`; for (const s of l.slots) if (s.hit && !s.hit.miss) out += `<circle cx="${r1(10 + s.x * (W - 18))}" cy="${r1(y)}" r="${s.kind === 'Accent' ? 4.6 : s.kind === 'Ghost' ? 2 : 3.4}" fill="${s.kind === 'Accent' ? C.change : l.voice === 'click' ? C.ink : C.tone}"/>`; }); return `<svg class="thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>`; }
  const dot = (x, y, c, r = 3.4) => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r}" fill="${C[c]}"/>`, wrap = () => `<svg class="thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>`, to = (a, b, c, d, k = 'tone', w = 1.4) => `<path d="M${r1(a)} ${r1(b)}L${r1(c)} ${r1(d)}" stroke="${C[k]}" stroke-width="${w}"/>`;
  // Three modes one over another, one note sliding each time. Three voices, one of them moving. A straight stair of fourths, and the step where it bends.
  if (id === 'ruler') { [[0, 2, 4, 6, 7, 9, 11, 12], [0, 2, 4, 5, 7, 9, 11, 12], [0, 2, 4, 5, 7, 9, 10, 12]].forEach((l, r) => l.forEach((n, i) => { const x = 14 + n * 11.7, y = 12 + r * 18; if (r === 1 && i === 3 || r === 2 && i === 6) out += to(x + 11.7, y - 18, x, y, 'change', 1.6); out += dot(x, y, i % 7 ? r === 1 && i === 3 || r === 2 && i === 6 ? 'change' : 'tone' : 'home', 3.6); })); return wrap(); }
  if (id === 'moves') { [[14, 14], [30, 30], [48, 40]].forEach(([a, b], i) => { out += to(46, a, 122, b, i === 2 ? 'change' : 'tone', i === 2 ? 1.8 : 1.3) + dot(42, a, i ? 'tone' : 'home', 4.6) + dot(126, b, i === 2 ? 'change' : 'tone', 4.6); }); return wrap(); }
  if (id === 'seam') { for (let i = 0; i < 6; i++) out += to(6, 6 + i * 9.6, W - 6, 6 + i * 9.6, 'ink', .7); const q = [[34, 5], [34, 4], [34, 3], [34, 2], [58, 1], [58, 0]]; q.forEach(([x, s], i) => { if (i) out += to(q[i - 1][0], 6 + q[i - 1][1] * 9.6, x, 6 + s * 9.6, i === 4 ? 'change' : 'tone', 1.6); }); q.forEach(([x, s], i) => { out += dot(x, 6 + s * 9.6, i === 4 ? 'change' : i ? 'tone' : 'home', 4); }); return wrap(); }
  if (id === 'boxes') { const rows = 4, gx = 13, w = 30, y = j => H * (j + 1.3) / (rows + 1.6), side = [[0, 0, 0, 0], [1, 0, 0, 1], [1, 1, 0, 1]], X = b => W / 2 + (b - 1) * (w + gx * 1.35); for (let b = 0; b < 3; b++) for (let j = 0; j < rows; j++) { const a = X(b) - w / 2, z = X(b) + w / 2, k = [[0, 0, 0, 0], [-3, 0, 0, -3]][b % 2][j], m = [[-3, 0, 0, -3], [0, 0, 0, 0]][b % 2][j]; out += `<path d="M${r1(a - 4)} ${r1(y(j))}H${r1(z + 4)}" stroke="${C.ink}" stroke-width=".7" opacity=".45"/>`; if (b === 1) { out += `<circle cx="${r1(a + k)}" cy="${r1(y(j))}" r="2.7" fill="none" stroke="${C.ink}" stroke-width=".8" stroke-dasharray="1.6 1.6" opacity=".7"/><circle cx="${r1(z + m)}" cy="${r1(y(j))}" r="2.7" fill="none" stroke="${C.ink}" stroke-width=".8" stroke-dasharray="1.6 1.6" opacity=".7"/>`; } else out += dot(a + k, y(j), b ? 'change' : 'ink', b ? 3.2 : 1.7) + dot(z + m, y(j), b ? 'ink' : 'home', b ? 1.7 : 3.2); } return wrap(); }
  if (id === 'circle') { const cx = W / 2, cy = H / 2, r = H * .38; out += `<circle cx="${r1(cx)}" cy="${r1(cy)}" r="${r1(r)}" fill="none" stroke="${C.ink}" stroke-width=".7" opacity=".45"/>`; for (let i = 0; i < 12; i++) { const a = (i * 30 - 90) * Math.PI / 180, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a), in_ = (i + 1) % 12 < 7; out += i ? dot(x, y, in_ ? i === 5 ? 'change' : 'tone' : 'ink', in_ ? 3.4 : 1.2) : dot(x, y, 'home', 4.2); } return wrap(); }
  if (id === 'homes') { const m = H / 2, y = d => m + d * H * .27; out += `<path d="M4 ${r1(m)}H${r1(W * .42)}C${r1(W * .56)} ${r1(m)} ${r1(W * .52)} ${r1(y(-1))} ${r1(W * .66)} ${r1(y(-1))}" fill="none" stroke="${C.change}" stroke-width="1.7"/><path d="M${r1(W * .42)} ${r1(m)}C${r1(W * .56)} ${r1(m)} ${r1(W * .52)} ${r1(y(1))} ${r1(W * .66)} ${r1(y(1))}" fill="none" stroke="${C.change}" stroke-width="1.1" stroke-dasharray="3 3"/>`; for (const d of [-1, 1]) out += `<path d="M${r1(W * .66)} ${r1(y(d))}H${r1(W * .9)}" stroke="${C.home}" stroke-width="1.3"/>` + `<circle cx="${r1(W * .66)}" cy="${r1(y(d))}" r="3.4" fill="${C.change}"/><rect x="${r1(W * .9 - 3.6)}" y="${r1(y(d) - 3.6)}" width="7.2" height="7.2" rx="1.2" fill="${C.home}"/>`; out += `<circle cx="${r1(W * .17)}" cy="${r1(m)}" r="3.4" fill="${C.change}"/>`; return wrap(); }
  const p = read(id, 'C'), X = x => r1(x * W), Y = y => r1(y * H); for (const l of p.lines) out += `<path d="M${X(l.x1)} ${Y(l.y1)}L${X(l.x2)} ${Y(l.y2)}" stroke="${l.role === 'change' ? C.change : l.role === 'home' ? C.home : 'var(--ink)'}" stroke-width="${l.role === 'quiet' ? .7 : 1.5}" opacity="${l.role === 'quiet' ? .4 : .85}"/>`; for (const q of p.pieces) out += `<circle cx="${X(q.x)}" cy="${Y(q.y)}" r="${q.role === 'ink' ? 2.1 : 3.5}" fill="${C[q.role]}"/>`; return `<svg class="thumb" viewBox="0 0 ${W} ${H}" aria-hidden="true">${out}</svg>`;
}

// P supplies the neck and clock. Keep the studio guitar in its written register
// even when the reader is holding an instrument with a different range.
export function more(P, K) {
  const { el } = P
  function picture(o) {
    const it = PICTURES.find(x => x.id === o.id), {id,terms} = it
    const word = plateWords[id]?.includes(o.term) ? o.term : null
    const name = word ? P.termName(word) : it.name
    const cache = new Map()
    // null until a question is answered. Show me has no choice to print.
    let seen = true, trial = null, focus = o.picked ?? null, run = null, error = ''
    function pic() {
      const key = keyFor(P.state().tonic)
      if (!cache.has(key)) cache.set(key,read(id,key,word))
      return cache.get(key)
    }
    const studio = () => P.state().inst === 'guitar' && P.state().tuning === 'standard' && !P.state().capo
    const raised = () => pic().focus ?? answerId(id,pic())
    const options = () => pic().options ?? choices(id,pic())
    const selected = () => pic().pieces[focus ?? raised()]

    // Follow the part in the opening sentence. A note chosen by hand
    // stays selected when the whole example finishes.
    function lead(slice) {
      if (id === 'tritone') return slice[1]
      const chosen = pic().pieces[raised()]
      if (slice.includes(chosen)) return chosen
      const low = id === 'pedal' || id === 'bass'
      if (low) return slice.reduce((a,b) => a.midi < b.midi ? a : b)
      return slice.find(n => n.role === 'change' || n.role === 'aim') ??
        slice.find(n => n.role === 'tone') ?? slice.at(-1)
    }
    function current() {
      return seen && run?.slice != null ? lead(pic().slices[run.slice]) : selected()
    }
    // On the original guitar, retain each chord and the outline of each line.
    // Elsewhere show actual places for one pitch, never an impossible grip.
    function now() {
      const p = pic()
      // Before the choice the whole example is in play. No single chord
      // or landing is selected, even when hearing it a second time.
      if (!seen) return studio() ? p.pieces : p.pieces.flatMap(q=>places(P.instrument(),q))
      const note = current()
      if (!studio()) return places(P.instrument(),note).map(q => ({...note,...q,here:true}))
      const chord = p.slices[note.slice], phrase = p.phrase(note)
      const group = chord.length > 1 ? chord :
        p.pieces.filter(q => p.phrase(q) === phrase && p.slices[q.slice].length === 1)
      const used = new Set()
      return [note,...group].filter(q => {
        const k = keyOf(q.s,q.f)
        if (used.has(k)) return false
        used.add(k)
        return true
      }).map(q => ({...q,here:q.slice === note.slice}))
    }
    function layout(g) {
      const p = pic()
      return seen ? paper(g,P,K,word || id,p,current().id,true) :
        opening(g,P,K,id,word ? p : {...p,question:question(id,p)},null,false,options())
    }
    function stop() {
      if (!run) return
      const mine = run
      run = null
      if (P.rhythm.on === mine) P.rhythm.stop()
      P.redraw()
    }
    function play(only) {
      K.hush()
      P.open_()
      const p = pic()
      const one = only == null ? null : p.play.find(q => q.id === only)
      const list = score(one ? {...p, play:[{...one,t:0,d:1.2}]} : p)
      const {length,events} = list
      const plan = pass => ({events:pass ? [] : events,hits:[],marks:[{t:0,si:0,bi:0}],
        length,secPerBeat:1,beatsPerBar:4,barSec:4,countIn:0,pass,round:pass})
      const mine = run = {list,at:-1,slice:null}
      error = ''
      const frame = q => {
        if (run !== mine) return
        if (!q || q.plan.pass || q.beat >= length-.25) return stop()
        mine.at = q.beat
        const slice = p.slices.findLastIndex(s => s[0].t <= mine.at)
        if (seen && !one && slice >= 0 && mine.slice !== slice) {
          mine.slice = slice
          P.redraw()
        }
        P.board().wake()
      }
      P.rhythm.play(mine,plan,60,frame,P.loopOf([{symbol:'C',beats:4}],{style:'ballad'}))
        .catch(() => false).then(ok => {
          if (!ok && run === mine) {
            error = 'The guitar didn’t load. You can still follow the notes on paper.'
            stop()
          }
        })
      P.redraw()
    }
    function pick(i) {
      if (!seen) {
        const option = i == null ? null : options()[i]
        trial = option?.text ?? ''
        if (option) K.settleOn(id,option.right)
        seen = true
        focus = null
        play()
      } else {
        focus = i
        play(i)
      }
    }
    function locate() {
      const q = current(), n = now()[0]
      if (!n) return 'This note is outside the part of the neck in view.'
      const d = (n.midi-q.midi)/12
      if (!d) {
        const route = focus==null && fingering(id,pic(),P.instrument(),'both',studio())
        return route ? route+' Press a note to hear it.' : 'Press any note to hear it and find it on the neck.'
      }
      const distance = Math.abs(d) === 1 ? 'one octave' : Math.abs(d)+' octaves'
      return 'The neck marks '+q.name+' '+distance+(d>0?' above':' below')+' the recording.'
    }
    const me = {
      kind:'idea', id, name, labels:null, total:1, spill:true, side:()=>0,
      tall:(k,u)=>Math.max(77*k,19*u), least:()=>P.instrument().frets,
      get busy() { return !!run },
      fresh() { stop(); trial=null; error=''; focus=null },
      begin:()=>({tab:'neck',labels:'notes',scale:'major',tonic:o.tonic || 'C',from:null,to:null,box:null,show:'root'}),
      scene(st) {
        const base = model.scene(model.clean({...st,tab:'neck',show:'root',box:null,octaves:false}))
        const notes = seen ? now().map(q => ({
          s:q.s,f:q.f,midi:q.midi,label:q.name,name:q.name,degree:'',
          role:({home:'home',change:'colour',aim:'root'})[q.role] ?? 'tone',
          solid:q.here && q.id === current().id && studio(),dim:false,homeCue:false,
          sub:null,finger:null,hue:null,ring:q.role === 'aim' ? 'next' : null
        })) : []
        return {...base,title:name,caption:'',ink:[],ahead:[],plays:[],notes,key:[]}
      },
      loose:g=>layout(g).pieces,
      drawn:g=>layout(g).out,
      draw(g,svg) { keysOnPaper(svg,layout(g).hits,pick) },
      echo(into) {
        if (!seen) return
        if (run) for (const q of run.list.notes) {
          if (run.at < q.t || run.at >= q.t+q.d) continue
          into[keyOf(LOOSE,q.id)] = .94
          const note = pic().pieces[q.id]
          if (studio()) into[keyOf(note.s,note.f)] = .94
          else if (q.id === current().id) for (const n of now()) into[keyOf(n.s,n.f)] = .94
        }
        for (const q of now()) {
          const v = into[keyOf(q.s,q.f)]
          if (v && (!run || q.here)) into[keyOf(LOOSE,q.id)] = v
        }
      },
      spot() { if (!seen) return { ask: true }; const l = now(), hot = l.filter(q => q.role === 'change'); return l.every(q => q.here) && hot.length && hot.length * 2 < l.length && !hot.some(q => q.id === current().id) ? { look: hot.map(q => ({ s: q.s, f: q.f })) } : null },      // the note that makes the difference, in a chord that has others, when it is not the piece in hand already
      touch(s,f,asking) {
        if (!seen || asking) return true
        const q = now().find(n => n.s === s && n.f === f)
        if (q) pick(q.id)
        return true
      },
      stop,end:stop,play() { if (run) stop(); else play() },
      words() {
        me.selection = {seen, picked:focus}
        const p = pic()
        return [K.head('picture',it.subject),el('h1',{},name),
          el('p.inkey',{},'In ',K.homeKey(me)),K.homes(me),
          seen ? lesson(el,id,p,trial!==null,'both',word&&listenFor[word]) :
            [word && el('p.read.ask',{},listenFor[word]), el('p.read',{},'Listen to the guitar, then press your choice on the paper.')],
          el('div.keys',{},K.playKeyOf(!!run,'Hear it',me.play)),
          error && el('p.told',{role:'alert'},error),
          seen ? [trial && el('p.note',{},'Your choice · '+trial),el('p.note',{},locate()),
            K.songs(terms,name),K.words(terms)] : null]
      }
    }
    return me
  }
  return {picture,rhythm:rhythms(P,K)}
}
