// Named sections and written parts supply different evidence. A heading can
// establish a verse, but it cannot establish a lyric or a change in tempo.
const pre = s => /\bpre[- ]?chorus\b/i.test(s.name)
const chorus = s => !pre(s) && /\bchorus\b/i.test(s.name)
const verse = s => /\bverse\b/i.test(s.name) && !/over the verse/i.test(s.name)
const bridge = s => /\b(?:bridge|middle eight)\b/i.test(s.name)
const first = s => s.bars[0][0].name
const last = s => s.bars.at(-1).at(-1).name
const stamp = b => b.map(c => c.name).join(',')
const same = (a,b) => a.bars.length === b.bars.length &&
  a.bars.every((bar,i) => stamp(bar) === stamp(b.bars[i]))
const opening = s => {
  const a = first(s), b = s.bars[1]?.[0].name
  return b && a !== b ? a + ' to ' + b : a
}

// A return can have a new turnaround. Require four eights, a contrasting
// third strain, and a matching return. Count a substantially rewritten
// second A only where the chart explicitly marks A1, A2 and A3.
function aaba(source,add) {
  const {sections} = source
  const loop = source.kind === 'progression'
  if (loop && sections[0].bars.length !== 32) return
  const rows = loop ? [0,8,16,24].map(i => ({name:'',bars:sections[0].bars.slice(i,i+8)})) : sections
  for (let i=0; i+3<rows.length; i++) {
    const four = rows.slice(i,i+4)
    if (!four.every(s => s.bars.length === 8)) continue
    const [a,again,b,out] = four
    const common = s => s.bars.filter((bar,j) => stamp(bar) === stamp(a.bars[j])).length
    const named = /\bA1\b/.test(a.name) && /\bA2\b/.test(again.name) && /\bA3\b/.test(out.name)
    if (first(again) !== first(a) || first(out) !== first(a) ||
        common(b) > 3 || common(out) < 5) continue
    if (bridge(b)) {
      if (common(again) < 5 && !named) continue
    } else if (!same(a,again) || !same(a,out)) continue
    const rank = loop ? 100 : named ? 94 : bridge(b) ? 97 : 81
    const shifted = first(a) !== first(b)
    if (!shifted && opening(a) === opening(b)) continue
    const listen = shifted ?
      `Hear ${first(a)} open each of the first two eight-bar sections, ${first(b)} start the bridge and ${first(out)} bring A back.` :
      `Trace AABA in these 32 bars by listening for the earlier change from ${opening(b)} in the third group of eight.`
    add('aaba',i,0,loop ? 31 : 7,listen,rank,loop ? i : i+3)
    if (shifted) add('song-form',i,0,loop ? 31 : 7,
      `Count four groups of eight bars and listen for the change to ${first(b)} at the start of the third group.`,rank-5,loop ? i : i+3)
    if (shifted && (loop || !bridge(b))) add('bridge',loop ? 0 : i+2,loop ? 16 : 0,loop ? 24 : 0,
      `Hear the bridge start on ${first(b)} and give way to ${first(out)} eight bars later.`,rank-8,loop ? 0 : i+3)
    if (source.raw.tags?.includes('jazz') && bridge(b))
      add('chorus',i,0,7,`Follow the opening ${first(a)} through all four sections for one jazz chorus of 32 bars.`,86,i+3)
  }
}

function sectionsOf(source,add) {
  const {sections,raw} = source
  aaba(source,add)
  for (const [i,s] of sections.entries()) {
    const n = s.bars.length, next = sections[i+1], before = sections[i-1]
    // A blues chorus is a trip round the entire form. No lyric is written,
    // so even an exact twelve-bar chart says nothing about AAB words.
    const blues = (raw.genres || raw.tags || []).some(t => t.toLowerCase() === 'blues')
    if (blues && n === 12 && s.bars[0][0].pc === s.bars[10][0].pc &&
        (s.bars[4][0].pc - s.bars[0][0].pc + 12) % 12 === 5) {
      add('chorus',i,0,11,`Follow ${first(s)} round to ${s.bars[4][0].name} in bar 5 and back home in bar 11 for one twelve-bar blues chorus.`,85)
    }
    if (source.kind === 'progression') {
      if (pre({name:source.title})) add('pre-chorus',i,0,n-1,
        `Listen to the pre-chorus climb from ${first(s)} to ${last(s)} and imagine where the chorus could land.`,74)
      continue
    }
    if (next) {
      const after = sections[i+2]
      const bars = next.bars.length === 1 ? 'single bar' : next.bars.length + ' bars'
      const map = after
        ? `Count the ${bars} of ${next.name} between ${s.name} and ${after.name}.`
        : `Listen for the turn from ${s.name} to ${next.name} after ${n} bars, with ${first(next)} at the new downbeat.`
      const rank = verse(s) && pre(next) && after && chorus(after) ? 100 :
        verse(s) && chorus(next) ? 96 : after && same(s,after) && !same(s,next) ? 90 : after ? 66 : 58
      add('song-form',i,0,0,map,rank,after ? i+2 : i+1)
    }
    if (verse(s)) {
      const repeated = sections.find((v,j) => j<i && verse(v) && same(v,s))
      if (repeated) add('verse',i,0,n-1,
        `Recognise the ${opening(s)} opening from ${repeated.name} and follow the same changes through this verse.`,99)
      else if (next) add('verse',i,0,0,
        `Listen for ${opening(s)} at the start of the verse and count ${n} bars to ${next.name}.`,
        pre(next) || chorus(next) ? 92 : 78,i+1)
      else add('verse',i,0,n-1,`Follow the verse from ${first(s)} through to its last chord, ${last(s)}.`,70)
    }
    if (chorus(s) && !(blues && n===12)) {
      const repeated = sections.find((v,j) => j<i && chorus(v) && same(v,s))
      if (repeated) add('chorus',i,0,n-1,
        `Listen for ${opening(s)} as the full ${n}-bar chord pattern from ${repeated.name} returns.`,100)
      else add('chorus',i,0,Math.min(n-1,1),
        before ? `Hear how the chorus starts on ${first(s)} after ${before.name} ends on ${last(before)}.` :
          `The song goes straight into the chorus, so listen for ${opening(s)} from the very first bar.`,
        before && (pre(before) || verse(before)) ? 90 : 78)
    }
    if (pre(s)) {
      const j = sections.findIndex((v,k) => k>i && chorus(v))
      if (j>=0) add('pre-chorus',i,0,0,j===i+1
        ? `Listen for ${last(s)} at the end of the pre-chorus leading straight into ${first(next)} on the chorus downbeat.`
        : `Count ${n} bars from ${first(s)} to the end of the pre-chorus and hear how ${next.name} delays the chorus.`,
        (before && verse(before) ? 95 : 80) + (j===i+1 ? 5 : 0),j)
    }
    if (bridge(s)) {
      if (next) add('bridge',i,0,0,
        `Hear the bridge open on ${first(s)} and listen for ${first(next)} as ${next.name} begins ${n} bars later.`,
        n===8 && (chorus(next) || /again|return|head/i.test(next.name)) ? 100 : 84,i+1)
      else if (before) {
        const j = s.bars.findIndex((b,k) => before.bars[k] && stamp(before.bars[k]) !== stamp(b))
        if (j>=0) add('bridge',i,0,n-1,
          `In bar ${j+1} of the bridge listen for ${s.bars[j].map(c=>c.name).join(' then ')} where ${before.name} had ${before.bars[j].map(c=>c.name).join(' then ')}.`,74)
      }
    }
    const intro = i===0 && /\b(?:intro|opening|kick-off)\b/i.test(s.name) && !chorus(s)
    const outro = !next && /\b(?:outro|close|coda|fade|tag)\b/i.test(s.name)
    if (intro && next) add('intro-outro',i,0,0,
      `Count the ${n} bars of introduction from ${first(s)} before ${next.name} starts on ${first(next)}.`,verse(next) ? 95 : 80,i+1)
    if (outro) add('intro-outro',i,0,n-1,
      first(s)===last(s) ? `Listen for ${first(s)} framing the ending, right at the start and again in the last bar.` :
        `Follow the ${n}-bar ending from ${first(s)} to the last chord, ${last(s)}.`,before && chorus(before) ? 96 : 82)
  }
}

const label = {gtr:'guitar',keys:'keyboard',synth:'synth',bass:'bass',drums:'drums'}
const style = {power:'power chords',chug:'muted strokes',arp:'broken chords',strum:'strumming',
  travis:'fingerpicking',funk:'clipped chords',comp:'comping',pad:'held chords',block:'block chords'}
const list = tracks => tracks.map(p => label[p]).join(' and ')
function players(source,s) {
  const active = {}
  for (const [id,p] of Object.entries(source.raw.parts || {})) {
    if (!label[id] || !p.on || p.vol===0 || s.raw.mute?.[id]) continue
    const part = s.raw.parts?.[id] ?? p.part ?? id
    if (part !== 'none') active[id] = part
  }
  return active
}

function partsOf(source,add) {
  const {raw,sections} = source
  const band = sections.map(s => players(source,s))
  const mix = raw.mixChain?.notes || ''
  for (const [i,s] of sections.entries()) {
    const parts = band[i], names = Object.keys(parts), prev = sections[i-1]
    const n = s.bars.length
    if (prev) {
      for (const id of ['gtr','keys']) {
        const from = style[band[i-1][id]], to = style[parts[id]]
        if (from && to && from !== to)
          add('arrangement',i-1,prev.bars.length-1,0,
            `Follow the ${label[id]} as it changes from ${from} to ${to} on ${first(s)}.`,95,i)
      }
      const came = names.filter(id => !band[i-1][id])
      const left = Object.keys(band[i-1]).filter(id => !parts[id])
      const change = came.length ? came : left
      if (change.length) {
        const join = came.length ? 'come in' : 'drop out'
        const who = list(change.slice(0,2))
        const rank = 82 + (change.length>1 ? 5 : 0) + (same(prev,s) ? 9 : 0)
        add('arrangement',i-1,prev.bars.length-1,0,
          `Listen for the ${who} to ${join} as ${prev.name} gives way to ${s.name}.`,rank,i)
        if (names.length && names.length !== Object.keys(band[i-1]).length) {
          const thinner = names.length < Object.keys(band[i-1]).length
          const sound = names.length===1 ? `just the ${label[names[0]]}` : thinner ? 'a thinner sound' : 'a fuller sound'
          add('texture',i-1,prev.bars.length-1,0,
            `Listen for ${sound} as you cross from ${prev.name} into ${s.name}.`,names.length===1 ? 100 : rank,i)
        }
      }
    }
    for (const id of ['keys','gtr']) if (parts[id]==='comp') {
      const rank = (raw.tags?.includes('jazz') ? 85 : 65) + (names.length<=3 ? 10 : 0) + (parts.bass ? 3 : 0)
      add('comping',i,0,Math.min(1,n-1),
        `Follow the ${label[id]} chords over ${opening(s)} and listen for the space between attacks.`,rank)
    }
    const chordPart = parts.keys ? 'keys' : parts.gtr ? 'gtr' : null
    if (chordPart && parts.bass && /lead|melody/.test(raw.playerRole?.default)) {
      add('accompaniment',i,0,Math.min(1,n-1),
        `Hum a line over ${opening(s)} and listen to how the bass and ${label[chordPart]} support it.`,
        /your|solo/i.test(s.name) ? 100 : names.length<=3 ? 90 : 72)
    }
    if (parts.gtr && parts.bass && /\briff\b/i.test(s.name) && /bass doubling the riff/i.test(mix))
      add('doubling',i,0,n-1,`Listen for the bass following the guitar riff from ${opening(s)} to give the line more weight.`,100)
    if (parts.gtr && (raw.parts.gtr.double || (parts.gtr==='power' && /doubled [^.]*power chords/i.test(mix))))
      add('doubling',i,0,Math.min(n-1,1),
        `Listen for the two guitar parts playing together over ${opening(s)} and hear how they thicken the sound.`,raw.parts.gtr.double ? 93 : 85)
  }
}

export function form(source,add) {
  sectionsOf(source,add)
  if (source.kind === 'song') partsOf(source,add)
}
