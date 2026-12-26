// The session owns turns, attack times and the option of doing nothing.
// Each player can now write the actual pitches inside an accepted turn.
import { T, chord, guides, mod, noteName, parseKey, scaleFor } from '../../../../src/ensemble/theory.mjs'
import { performedChord } from '../develop.js'
import { midi } from '../reasons.js'
import { bits, harmony, position, transitions, family, tradition, continuation, weight } from './human.js'

const clamp = (v,a,b) => Math.max(a, Math.min(b,v))
const distance = (a,b) => Math.abs(mod(a-b+6)-6)
const guide = (c,pc) => c.tones.some(t => t.pc === pc && guides(c).includes(t.deg))
const pitch = (heard, i) => heard[i % heard.length]
const limits = { piano: [45,86], ep: [48,84], sax: [49,80] }

// A sketch for the notes still in flight. Every attack is checked again
// against its actual chord before it is committed. Never schedule a guess.
function places(entry, seg, count, received, key, strict, meter) {
  const rate = 60 / seg.bpm * 48000
  const left = Math.max(.125, ((entry.room?.[1] - entry.at) / T - .5) / (count-1))
  const step = Number.isFinite(left) ? Math.min(.5,left) : .5
  const times = []
  const at = t => chord(performedChord(seg,t) || 'N.C.')
  return Array.from({length:count}, (_,i) => {
    const n = received[i]
    const t = n ? ((n.f - seg.zero) / rate - seg.lead * seg.bpm / 60) :
      i ? times[i-1]+step : entry.at/T
    times.push(t)
    const beats = n ? n.d/rate : i === count-1 ? .9 : step*.85
    const c = at(t), next = at(t+beats+.06)
    const bar = seg.bars.findLast(b => b.at <= t*T) || seg.bars[0]
    const allowed = strict || new Set(scaleFor(c,key).map(n => n.pc))
    return { c, next, beats, allowed, q: position(t), v: pitch(entry.heard,i).v ?? .65,
      commonTime: (!meter || meter === '4/4') && bar?.len === T*4, under: harmony(c), after: harmony(at(t+.5)) }
  })
}

// Which way a player can lead into the last chord. A held common tone is
// especially valuable if that chord will turn under the sustained answer.
function destinations(slot, heard, style, colour, avoid) {
  const { c, next, allowed } = slot
  const valid = c.tones.map(t => t.pc).filter(p => allowed.has(p))
  const common = c.sym !== next.sym && !next.nc ? valid.filter(p => next.pcs.has(p)) : []
  const pcs = common.length ? common : valid.length ? valid : [...allowed]
  const end = heard.at(-1), direction = Math.sign(end - heard[0])
  const voiced = (role,p) => {
    const d = mod(p-c.root), root = p === c.root
    const third = d === 3 || d === 4, sixth = d === 9
    const newNote = !heard.some(x => mod(x) === p)
    const heavy = style === 'metal' || style === 'prog'
    let value = (newNote ? .55 : 0) - (avoid?.[role] === p ? 4 : 0)
    if (role === 'sax') {
      const step = mod(p-end+6)-6
      value += (distance(p,end) <= 2 && step ? 1.1 : 0) + (step*direction < 0 ? .45 : 0)
      value += (p === colour ? 1.5 : 0) + (heavy && (root || d === 7) ? 1.65 : 0)
      if (style === 'blues' && (root || d === 10)) value += 1.3
      if (guide(c,p)) value += .35
    } else if (role === 'piano') {
      value += (guide(c,p) ? 1.4 : 0) + (third ? .68 : 0)
      if (style === 'swing' && (d === 10 || d === 11)) value += 1.55
      if (style === 'prog' && d === 7) value += 2.45
      if (style === 'latin' && root) value += 1
      if (direction < 0 && root) value += 2.6
    } else {
      value += (sixth || d === 2 || d === 10 ? 1.4 : 0) + (root ? .8 : 0)
      if (style === 'soul' && guide(c,p)) value += 1
    }
    return value
  }
  // Compare compatible landings instead of forcing separation by octave.
  // With only one safe pitch, prefer the harmony to an arbitrary difference.
  let best = -Infinity, goals
  for (const sax of pcs) for (const piano of pcs) for (const ep of pcs) {
    if (pcs.length > 1 && sax === piano) continue
    if (pcs.length > 2 && (ep === sax || ep === piano)) continue
    const v = voiced('sax',sax) + voiced('piano',piano) + .55*voiced('ep',ep)
    if (v > best) { best = v; goals = {sax,piano,ep} }
  }
  return goals
}

// A pianist can open the hand around a returning note. A horn player
// approaches the destination with one line. Keep a trace of the guitar
// even when the band proposes a contrasting contour.
function motion(role, genre, line, m, slot, last, call, goal) {
  const a = line.at(-1), b = line.at(-2), delta = m-a, gap = Math.abs(delta)
  const pc = mod(m), c = slot.c, tone = c.pcs?.has(pc)
  const fourth = gap === 5 || gap === 7
  const reverses = (a-b)*delta < 0
  const step = gap === 1 || gap === 2
  const swing = genre === 'swing', riff = genre === 'prog' || genre === 'metal'
  const turn = call.at(-1) - call.at(-2)
  let v = 0
  if (role === 'sax') {
    v += step ? 1.25 : gap <= 4 && gap ? .34 : !gap ? -.65 : -.45*(gap-3)
    if (last && step) v += .9
    if (line.length === 1) {
      if (mod(a) === mod(call.at(-1))) v += .23 * continuation(turn, delta)
      if (turn*delta < 0) v += .42
    }
    if (gap >= 5 && !last && reverses) v += .35
    // An enclosure visits both sides before the horn names its target.
    // Keep both approaches in the mode when trading from a ruler.
    if (swing && !last && distance(pc,goal) === 1) v += .48
    if (swing && last && step && Math.abs(b-m) <= 2 && (b-m)*delta > 0) v += 3.2
    if (swing && last && step && m === b) v -= 1.65
  } else if (role === 'piano') {
    if (fourth) v += riff ? 1.95 : 1.38
    if (gap === 3 || gap === 4) v += tone ? 1.05 : .35
    if (gap === 6 && tone && guide(c,mod(a)) && guide(c,pc)) v += 1.55
    if (!gap) v -= 1.5
    if (m === b && fourth) v += .64
    if (last && m < 55 && a > m) v -= .55
    if (last && step && reverses) v += .8
  } else {
    v += gap === 3 || gap === 4 ? 1.12 : step ? .5 : -.18*gap
    if (!gap) v += !last && b !== a && (genre === 'funk' || riff) ? .55 : -1.55
    if (reverses && m === b) v += .68
  }
  if (Math.abs(a-b) >= 5) v += reverses ? .83 : -.8
  if (b === a && !gap) v -= 4
  if (!gap && last) v -= 2
  if (gap > 7) v -= (gap-7)*1.6
  if (!last && !tone && gap > 2) v -= .8
  if (genre === 'blues' && [3,10].includes(mod(pc-c.root))) v += .72
  if (genre === 'latin' && tone && slot.q % 24) v += .48
  if (genre === 'soul' && guide(c,pc)) v += .42
  if (riff && !last && pc === c.root) v += .8
  if (genre === 'rock' || genre === 'folk' || genre === 'metal')
    v += [0,2,3,4,7,9,10].includes(mod(pc-c.root)) ? .32 : -.28
  return v
}

export function write({ entry, instrument, seg, style, key, scale, target, model, meter, name,
  basis, received, fixed = [], previous = [], returning = false, reach }) {
  const call = entry.heard.slice(-8).map(n => midi(n.n))
  if (call.length < 2 || call.includes(null) || basis.length < 2 || entry.cut ||
      ['support','silence','recall'].includes(entry.chose)) return null
  const slots = places(entry, seg, basis.length, received, key, scale, meter)
  const genre = tradition(style), sax = instrument === 'sax'
  if (reach) {
    const available = new Set([...reach].map(m => mod(m)))
    for (const slot of slots) slot.allowed = new Set([...slot.allowed].filter(pc => available.has(pc)))
  }
  const goals = destinations(slots.at(-1), call, genre, target)
  const goal = (returning ? destinations(slots.at(-1),call,genre,target,goals) : goals)?.[instrument]
  if (goal == null) return null
  const how = { kind: family(genre), bpm: seg.bpm, guitar: false,
    scale: bits(scale || new Set(key.scale.map(t => t.pc))) }
  const [lo,hi] = limits[instrument]
  const source = entry.heard.slice(-8)
  const loud = call.reduce((j,_,i) => source[i].v > source[j].v ? i : j, 0)
  const anchor = sax ? call.at(-1) : instrument === 'ep' ? call[loud] : call[0]
  const centre = clamp(anchor, instrument === 'piano' ? 58 : 54, Math.min(hi-4,74))
  let paths = [{line:[], value:0}]
  for (const [i,slot] of slots.entries()) {
    const last = i === slots.length-1, next = []
    const { c, allowed } = slot
    const choices = []
    if (i < fixed.length) choices.push(fixed[i])
    else for (let m = reach ? lo : Math.max(lo,centre-10); m <= (reach ? hi : Math.min(hi,centre+10)); m++) {
      if (reach && !reach.has(m)) continue
      const pc = mod(m)
      if (last ? pc === goal : allowed.has(pc)) choices.push(m)
    }
    // Guarantee an audible link if the call offers any pitch in the mode.
    const shared = !i && !fixed.length && choices.filter(m => call.includes(m) && Math.abs(m-centre) <= 7)
    const opening = shared?.length ? shared : choices
    for (const path of paths) {
      const { line } = path
      const { h, odds } = transitions(model,path,i,slots,how)
      for (const m of opening) {
        const pc = mod(m), tone = c.pcs?.has(pc)
        let value = path.value - .085*Math.abs(m-centre) + (basis[i] === m ? .39 : 0)
        if (!i) {
          value += m === anchor ? 2.3 : mod(anchor) === pc ? .95 : 0
          if (Math.abs(m-call.at(-1)) > 5) value -= .25*(Math.abs(m-call.at(-1))-5)
        } else {
          value += motion(instrument,genre,line,m,slot,last,call,goal)
          const delta = m-line.at(-1)
          if (odds) value += (sax ? .34 : .15)*Math.log(.003 + (odds[14+delta] || 0))
          if (call[i] === m && i < call.length-1) value += .45
          if (line.length > 2 && line.at(-2) === m && line.at(-3) === line.at(-1)) value -= 1.35
          const prior = slots[i-1].c
          if (prior.sym !== c.sym && guide(prior,mod(line.at(-1))) && tone && Math.abs(delta) <= 2)
            value += Math.abs(delta) === 1 ? 1.8 : .9
        }
        if (!last) {
          // Keep a way round the target in the search. Neither neighbour
          // alone is a strong arrival, and a narrow search can lose both.
          if (sax && genre === 'swing' && i === slots.length-2 && line.length) {
            const from = mod(line.at(-1)-goal+6)-6, to = mod(pc-goal+6)-6
            if (from*to < 0 && Math.abs(from) <= 2 && Math.abs(to) <= 2) value += 2.4
          }
          if (tone) value += sax ? .2 : .48 + .35*weight(style,slot.q)
          if (pc === target && !line.some(x => mod(x) === target)) value += 1.25
          if (pc === goal && i === slots.length-2) value -= 1.45
        }
        if (reach && target != null && i === slots.length-2 && goal !== target &&
            pc !== target && !line.some(x => mod(x) === target)) continue
        if (previous[i] === m) value -= i ? 1.3 : .58
        if (last && sax) {
          const travel = line.reduce((sum,x,j) => sum + Math.abs(x - (line[j+1] ?? m)),0)
          value -= .36*Math.abs(travel / line.length - (target != null ? 3.017 : 2.7))
        }
        next.push({line:[...line,m], value, h})
      }
    }
    paths = next.sort((a,b) => b.value-a.value).slice(0,8)
    if (!paths.length) return null
  }
  const line = paths[0].line
  const said = line.map((m,i) => name ? name(m) + (Math.floor(m/12)-1) : noteName(m, slots[i].c, key)).join(' ')
  return { line, slots, decision: { ...entry, said, musician: instrument,
    basis: entry.said, landing: slots.at(-1).c.sym, learned: !!model && slots.every(s => s.commonTime) } }
}

// Keep the native decision immutable. Retain just the last sounding line
// for variation. A withdrawn ending never enters the next player's memory.
export function writer({ key, scale, target, model, style, instrument, meter, name }) {
  const params = { key: parseKey(key), scale, target, model, style, instrument, meter, name }
  let received, plan, current, previous = [], heard = [], source, returning = false
  return {
    scale,
    clear() {
      previous = []
      heard = []
      received = []
      plan = current = source = null
      returning = false
    },
    // An explicit invitation after someone plays has its own safe range.
    // Preserve the first demonstration and the caller’s actual hand position.
    invitation(notes, idea, hand, seg, off) {
      if (idea.line.length < 2 || idea.earlier) return null
      const reach = new Set(hand.reach.map(n => n.m))
      const [lo,hi] = limits[instrument]
      for (const m of reach) if (m < lo || m > hi) reach.delete(m)
      const received = notes.map(n => ({f: n.t*48000-off-128, d:n.length*48000}))
      const entry = { heard: idea.line.map(n => ({ n: hand.name(n.m) + (Math.floor(n.m/12)-1), v:n.v })) }
      const written = write({ ...params, seg, entry, received, reach, basis: notes.map(n => n.m),
        previous: heard, returning: idea.vary })
      if (!written) return null
      const line = notes.map((n,i) => ({...n, ...hand.reach.find(p => p.m === written.line[i])}))
      const end = hand.name(line.at(-1).m)
      return { line, hint: target != null && line.some(n => mod(n.m) === target) ?
        'Listen for ' + hand.name(target) + ' in the answer.' : 'The answer lands on ' + end + '.' }
    },
    heard(m) { heard.push(m) },
    next(entry,basis,batch,index,seg) {
      if (current !== batch.tag || !index) {
        current = batch.tag
        const signature = entry.heard.map(n => n.n).join(' ')
        returning = signature === source && heard.length === plan?.line.length && !returning
        source = signature
        previous = heard
        heard = []
        received = []
        plan = null
      }
      const more = batch.notes.slice(0, basis.length-index)
      received.push(...more)
      if (!more.length) return plan
      const changed = plan && more.some((n,j) => {
        const t = ((n.f - seg.zero) / 48000 - seg.lead) * seg.bpm / 60
        const slot = plan.slots[index+j]
        return performedChord(seg,t) !== slot.c.sym ||
          performedChord(seg,t+n.d/48000*seg.bpm/60+.06) !== slot.next.sym
      })
      if (!plan || changed) plan = write({ ...params, entry, basis, seg, received,
        fixed: plan?.line.slice(0,index), previous, returning })
      return plan
    }
  }
}
