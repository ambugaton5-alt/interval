// Guitarist's numbering throughout. Sounding MIDI, open strings from thin to thick.
export const standard = [64,59,55,50,45,40]
export const mod = n => ((n % 12) + 12) % 12
const letters = 'CDEFGAB', natural = [0,2,4,5,7,9,11]
export const keys = ['C','C♯','D♭','D','D♯','E♭','E','F','F♯','G♭','G','G♯','A♭','A','A♯','B♭','B','C♭']
export const modes = {
  major: ['major',[0,2,4,5,7,9,11]],
  minor: ['natural minor',[0,2,3,5,7,8,10]],
  dorian: ['Dorian',[0,2,3,5,7,9,10]],
  phrygianDominant: ['Phrygian dominant',[0,1,4,5,7,8,10]],
  lydian: ['Lydian',[0,2,4,6,7,9,11]],
  harmonicMinor: ['harmonic minor',[0,2,3,5,7,8,11]],
  phrygian: ['Phrygian',[0,1,3,5,7,8,10]],
  mixolydian: ['Mixolydian',[0,2,4,5,7,9,10]]
}
export const glyph = s => s.replaceAll('#','♯').replaceAll('b','♭').replace(/^([A-G])s$/, '$1♯')
const accidental = n => (n < 0 ? '♭' : '♯').repeat(Math.abs(n))
export function pc(name) {
  const m = /^([A-G])(♯*|♭*)$/.exec(glyph(name))
  if (!m) throw RangeError('Unrecognised pitch '+name)
  return mod(natural[letters.indexOf(m[1])] + m[2].length * (m[2][0] === '♭' ? -1 : 1))
}
export function spell(tonic, index, semitones) {
  const i = (letters.indexOf(tonic[0])+index)%7
  return letters[i]+accidental(mod(pc(tonic)+semitones-natural[i]+6)-6)
}
export function scale(key, mode) {
  const tonic = glyph(key), root = pc(tonic)
  if (!Object.hasOwn(modes,mode)) throw RangeError('Unknown scale')
  const [title,steps] = modes[mode]
  return {tonic, root, mode, title: tonic+' '+title, steps,
    names: steps.map((n,i) => spell(tonic,i,n)), pcs: steps.map(n => mod(root+n))}
}
export const intervals = ['unison','minor second','major second','minor third','major third','perfect fourth',
  'tritone','perfect fifth','minor sixth','major sixth','minor seventh','major seventh','octave']
// A chromatic pitch has no unique spelling. Use lowered 2,3,6,7 and raised 4,
// except where the scale supplies the same pitch under another degree.
export function degree(s, midi) {
  const n = mod(midi-s.root), diatonic = s.steps.indexOf(n)
  const i = diatonic < 0 ? [0,1,1,2,2,3,3,4,5,5,6,6][n] : diatonic
  return {n, inScale: diatonic >= 0, label: accidental(n-natural[i])+(i+1),
    name: spell(s.tonic,i,n), interval: n === 6 ? 'augmented fourth' : intervals[n]}
}
export function place(string, fret, tuning=standard, limit=22) {
  if (!Number.isInteger(string) || !Number.isInteger(tuning[string-1]) ||
      !Number.isInteger(fret) || fret<0 || fret>limit) throw RangeError('Outside the neck')
  return {string,fret,midi:tuning[string-1]+fret}
}
export function positions(tuning=standard, limit=22) {
  return tuning.flatMap((_,i) => Array.from({length:limit+1},(_,f) => place(i+1,f,tuning,limit)))
}
// Prefer the nearest sounding octave, then a slide on the held string.
export function landing(note, root, tuning=standard, limit=22) {
  const cost = p => Math.abs(p.midi-note.midi)*1000 + (p.string===note.string ? 0 : 100) +
    Math.abs(p.fret-note.fret) + Math.abs(p.string-note.string)*2
  return positions(tuning,limit).filter(p=> mod(p.midi)===root).sort((a,b)=>cost(a)-cost(b))[0]
}

// Explicit voicings for the Stage chart vocabulary. The 13th omits 11.
// Two distinct meanings of slash here, 6/9 and a written bass.
export const qualities = {
  '':[0,4,7], m:[0,3,7], '5':[0,7], '7':[0,4,7,10], maj7:[0,4,7,11], m7:[0,3,7,10],
  '°':[0,3,6], '°7':[0,3,6,9], 'm7♭5':[0,3,6,10], '+':[0,4,8], aug7:[0,4,8,10], sus2:[0,2,7], sus4:[0,5,7],
  '7sus4':[0,5,7,10], '6':[0,4,7,9], m6:[0,3,7,9], '6/9':[0,4,7,9,14], add9:[0,4,7,14],
  madd9:[0,3,7,14], '9':[0,4,7,10,14], m9:[0,3,7,10,14], maj9:[0,4,7,11,14],
  '7♭9':[0,4,7,10,13], '7♯9':[0,4,7,10,15], 'maj7♯11':[0,4,7,11,18],
  '13':[0,4,7,10,14,21], m11:[0,3,7,10,14,17], mmaj7:[0,3,7,11]
}
export function chord(name) {
  const match = /^([A-G][♭♯]*)(.*?)(?:\/([A-G][♭♯]*))?$/.exec(glyph(name))
  if (!match) throw RangeError('Unrecognised chord '+name)
  const [,letter,quality,slash] = match, root = pc(letter)
  if (!Object.hasOwn(qualities,quality)) throw RangeError('Unrecognised chord '+name)
  return {name:glyph(name),letter,root,quality,bass:pc(slash||letter),low:slash||letter,
    tones:qualities[quality].map(n=>mod(n+root))}
}
export function role(c, midi) {
  const n = mod(midi-c.root), i = c.tones.indexOf(mod(midi))
  if (i<0 && mod(midi)===c.bass) return 'written bass'
  if (i<0) return 'outside the chord'
  const step = qualities[c.quality][i]
  if (step>12) return ({13:'flat ninth',14:'ninth',15:'sharp ninth',17:'eleventh',18:'sharp eleventh',21:'thirteenth'})[step]
  if (c.quality==='°7' && n===9) return 'diminished seventh'
  return n===0 ? 'root' : n===6 ? 'diminished fifth' : n===8 ? 'augmented fifth' : intervals[n]
}
export const triad = (s,i=0) => {
  const third = mod(s.steps[(i+2)%7]-s.steps[i]), fifth = mod(s.steps[(i+4)%7]-s.steps[i])
  return chord(s.names[i]+(fifth===6?'°':fifth===8?'+':third===3?'m':''))
}

// Start and hinge are degrees of the first home. Both centres share a collection.
const pairs = {
  dorian:[0,3,6,'major'], major:[1,4,1,'dorian'], minor:[0,5,2,'major'],
  lydian:[0,1,4,'major'], phrygianDominant:[0,1,3,'harmonicMinor'],
  harmonicMinor:[4,5,4,'phrygianDominant'], phrygian:[0,1,5,'major'], mixolydian:[0,6,3,'major']
}
// Read two adjacent events, including changes inside a bar. Copy only harmony.
export function passage(song, pos) {
  if (!Number.isInteger(pos) || !song.events?.[pos]) throw RangeError('Choose a chord in the open song')
  return song.events.slice(Math.max(0,pos-1),pos+1).map(e=>chord(e.name))
}
export function study({key='D', mode='dorian', second, string=3, fret=4, tuning=standard, limit=22, song, pos=0}={}) {
  const note = place(string,fret,tuning,limit), first = scale(key,mode)
  const [start,hinge,other,partner] = pairs[mode]
  const next = second ? scale(second.key,second.mode) : scale(first.names[other],partner)
  if (next.root === first.root) throw RangeError('Choose two different home notes.')
  const lead = song ? passage(song,pos) : [triad(first,start),triad(first,hinge)]
  const homes = [first,next].map(s=>{
    const out = [...new Set(lead.flatMap(c=>[...c.tones,c.bass]).filter(x=>!s.pcs.includes(x)))]
    return {...s, out, degree: degree(s,note.midi), end:triad(s), target:landing(note,s.root,tuning,limit)}
  })
  return {note,tuning,limit,lead,homes,shared:homes.every(h=>!h.out.length),fromSong:!!song}
}

// Pitch-class equality alone would call D♭ the major third of A.
// Spell that same sound C♯ while describing its job inside A.
export function chordName(c,midi) {
  const i=c.tones.indexOf(mod(midi))
  if(i<0) return mod(midi)===c.bass?c.low:null
  const d=qualities[c.quality][i]
  const index=c.quality==='°7' && d===9?6:
    ({0:0,2:1,3:2,4:2,5:3,6:4,7:4,8:4,9:5,10:6,11:6,13:1,14:1,15:1,17:3,18:3,21:5})[d]
  return spell(c.letter,index,d)
}
