// Score a harmony analyser against the musician's truth set in fixtures/harmony-truth.json.
//
//   node dev/tests/harmony_truth.mjs              report, exit 0 (the fixture's own self-check still fails hard)
//   node dev/tests/harmony_truth.mjs --strict     exit 1 on any disagreement
//   node dev/tests/harmony_truth.mjs --verbose    every chord, not only the misses
//
// Today the analyser is music-brain.js `analyzeProgression`. It is scored twice:
//   as called today  no form passed, so every progression is treated as a loop (the arranger never passes `loop`)
//   with the form    `{loop: form === 'loop'}` passed, which is what the fixtures ask callers to do
// The brain works in pitch classes, so spelling (F♯ against G♭) is not scored here.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(here, '../..')
const truth = JSON.parse(fs.readFileSync(path.join(here, 'fixtures/harmony-truth.json'), 'utf8'))
const strict = process.argv.includes('--strict'), verbose = process.argv.includes('--verbose')

// ---- reading the fixture ------------------------------------------------------------------
const LETTER = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}
const pcOf = (letter, acc) => (LETTER[letter] + (acc === '#' || acc === '♯' ? 1 : acc === 'b' || acc === '♭' ? -1 : 0) + 12) % 12
const QUALITY = {'': 'maj', m: 'min', 7: '7', m7: 'm7', maj7: 'maj7', dim: 'dim', m7b5: 'm7b5'}
function parseSym(sym) {
  const m = /^([A-G])([#b]?)(.*)$/.exec(sym)
  assert.ok(m && m[3] in QUALITY, `unknown chord symbol ${sym}`)
  return {pc: pcOf(m[1], m[2]), quality: QUALITY[m[3]]}
}
const MODES = {major: 'major', minor: 'minor', dorian: 'dorian', mixolydian: 'mixolydian', lydian: 'lydian', phrygian: 'phrygian'}
function parseKey(key) {
  const m = /^([A-G])([#b]?) (\w+)$/.exec(key)
  assert.ok(m && MODES[m[3]], `unknown key ${key}`)
  return {tonic: pcOf(m[1], m[2]), mode: MODES[m[3]]}
}
// Roman numerals count from the natural minor scale in minor keys and from the major scale everywhere
// else (so ♭VII in Mixolydian and ♭II in Phrygian read as written).
const MAJOR = [0, 2, 4, 5, 7, 9, 11], NATMINOR = [0, 2, 3, 5, 7, 8, 10]
const ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii']
function degree(numeral, mode) {
  const m = /^([♭b♯#]?)(vii|vi|v|iv|iii|ii|i)/i.exec(numeral)
  assert.ok(m, `unreadable numeral ${numeral}`)
  const scale = mode === 'minor' ? NATMINOR : MAJOR
  const shift = m[1] === '♭' || m[1] === 'b' ? -1 : m[1] ? 1 : 0
  const upper = m[2] === m[2].toUpperCase()
  return {pc: (scale[ROMAN.indexOf(m[2].toLowerCase())] + shift + 12) % 12, upper, rest: numeral.slice(m[0].length)}
}
function rootOfNumeral(numeral, mode) {
  if (/^subV/.test(numeral)) return (degree(numeral.split('/')[1] || 'I', mode).pc + 1) % 12
  const [head, target] = numeral.split('/')
  if (target) return (degree(target, mode).pc + 7) % 12          // V/x and V7/x: a fifth above the target
  return degree(head, mode).pc
}
const MINORISH = new Set(['min', 'm7', 'dim', 'm7b5']), MAJORISH = new Set(['maj', '7', 'maj7'])

// The fixture must be right before anything is scored against it.
const ids = new Set()
let selfChecks = 0
for (const p of truth.progressions) {
  assert.ok(!ids.has(p.id), `duplicate id ${p.id}`); ids.add(p.id)
  assert.ok(p.form === 'loop' || p.form === 'phrase', `${p.id}: form`)
  const key = parseKey(p.key)
  p.chords.forEach((c, i) => {
    const {pc, quality} = parseSym(c.sym)
    const rel = (pc - key.tonic + 12) % 12
    assert.equal(rel, rootOfNumeral(c.numeral, key.mode), `${p.id} chord ${i + 1}: ${c.sym} is not ${c.numeral} in ${p.key}`)
    if (!/^subV|\//.test(c.numeral)) {
      const d = degree(c.numeral, key.mode)
      if (/°/.test(d.rest)) assert.equal(quality, 'dim', `${p.id}: ${c.sym} should be diminished`)
      else if (d.upper) assert.ok(MAJORISH.has(quality), `${p.id}: ${c.sym} should be major for ${c.numeral}`)
      else assert.ok(MINORISH.has(quality), `${p.id}: ${c.sym} should be minor for ${c.numeral}`)
    }
    assert.ok(c.fn in truth.about.functions, `${p.id}: unknown function ${c.fn}`)
    for (const f of c.ok || []) assert.ok(f in truth.about.functions, `${p.id}: unknown function ${f}`)
    selfChecks++
  })
  for (const cad of p.cadences) {
    assert.ok(cad.kind in truth.about.cadences, `${p.id}: unknown cadence ${cad.kind}`)
    assert.ok(cad.from >= 0 && cad.from < p.chords.length, `${p.id}: cadence index`)
    assert.ok(!(p.never || []).includes(cad.kind), `${p.id}: ${cad.kind} is both expected and forbidden`)
    // A phrase has nothing after its last chord, so only a half cadence (resting on V) can sit there.
    if (p.form === 'phrase' && cad.from === p.chords.length - 1) assert.equal(cad.kind, 'half', `${p.id}: only a half cadence ends on the last chord`)
  }
}
assert.equal(truth.progressions.length, 30, 'thirty progressions')

// ---- the analyser under test -------------------------------------------------------------
const require = createRequire(import.meta.url)
const Brain = require(path.join(root, 'music-brain.js'))

// What the brain's labels mean in the fixture's words.
function brainFn(row, mode) {
  const {func, label, root: r} = row
  if (func === 'T') return label === 'tonic' ? 'tonic' : 'tonic-sub'
  if (func === 'D') return 'dominant'
  if (func === 'SecD') return 'secondary-dominant'
  if (func === 'SubV') return 'tritone-sub'
  if (func === 'PD') {
    if (label === 'subtonic/submediant') return r === 10 ? 'subtonic' : r === 3 ? 'tonic-sub' : 'predominant'
    return 'predominant'
  }
  if (func === 'Modal') return /borrowed|mixture/.test(label) ? 'borrowed' : 'modal'
  return 'unknown:' + func
}

function score(p, passForm) {
  const key = parseKey(p.key)
  const input = p.chords.map(c => { const {pc, quality} = parseSym(c.sym); return {root: (pc - key.tonic + 12) % 12, quality} })
  const rows = Brain.analyzeProgression(input, {tonic: key.tonic, mode: key.mode}, passForm ? {loop: p.form === 'loop'} : {})
  const out = {fnHit: 0, fnTotal: p.chords.length, cadHit: 0, cadTotal: p.cadences.length, over: 0, never: 0, notes: []}
  p.chords.forEach((c, i) => {
    const got = brainFn(rows[i], key.mode)
    const ok = got === c.fn || (c.ok || []).includes(got)
    if (ok) out.fnHit++
    if (!ok || verbose) out.notes.push(`${ok ? '  ' : '✗ '}${String(i + 1).padStart(2)} ${c.sym.padEnd(6)} ${c.numeral.padEnd(7)} expected ${c.fn}${c.ok ? ' (or ' + c.ok.join(', ') + ')' : ''}, brain says ${got} (“${rows[i].label}”)`)
  })
  const expected = new Map(p.cadences.map(c => [c.from, c]))
  for (const [i, cad] of expected) {
    const got = rows[i].cadence
    const ok = got === cad.kind || (cad.ok || []).includes(got)
    if (ok) out.cadHit++
    else out.notes.push(`✗ cadence from ${p.chords[i].sym} (chord ${i + 1}): expected ${cad.kind}${cad.ok ? ' (or ' + cad.ok.join(', ') + ')' : ''}, brain says ${got}`)
  }
  rows.forEach((r, i) => {
    if (r.cadence === 'none') return
    const forbidden = (p.never || []).includes(r.cadence)
    if (forbidden) out.never++
    if (!expected.has(i)) {
      out.over++
      const next = p.chords[(i + 1) % p.chords.length].sym
      out.notes.push(`✗ over-reading: ${r.cadence} at strength ${r.cadenceStrength} from ${p.chords[i].sym} to ${next}${i === p.chords.length - 1 ? ' (across the seam)' : ''}${forbidden ? ' · listed under never' : ''}`)
    } else if (forbidden) out.notes.push(`✗ ${r.cadence} from chord ${i + 1} is listed under never`)
  })
  return out
}

function run(passForm) {
  const total = {fnHit: 0, fnTotal: 0, cadHit: 0, cadTotal: 0, over: 0, never: 0, clean: 0, misses: []}
  for (const p of truth.progressions) {
    const s = score(p, passForm)
    for (const k of ['fnHit', 'fnTotal', 'cadHit', 'cadTotal', 'over', 'never']) total[k] += s[k]
    const clean = s.fnHit === s.fnTotal && s.cadHit === s.cadTotal && !s.over && !s.never
    if (clean) total.clean++
    if (!clean || verbose) total.misses.push({p, s, clean})
  }
  return total
}

const pct = (a, b) => `${a} of ${b} (${Math.round((100 * a) / b)}%)`
const today = run(false), withForm = run(true)
console.log(`Harmony truth set · ${truth.progressions.length} progressions, ${selfChecks} chords; fixture self-check passed`)
console.log(`analyser: music-brain.js analyzeProgression (v${Brain.version || '?'})\n`)
for (const [name, t] of [['as called today (no form)', today], ['with the form passed', withForm]]) {
  console.log(`${name}`)
  console.log(`  progressions read cleanly   ${pct(t.clean, truth.progressions.length)}`)
  console.log(`  chord functions agreed      ${pct(t.fnHit, t.fnTotal)}`)
  console.log(`  expected cadences found     ${pct(t.cadHit, t.cadTotal)}`)
  console.log(`  cadences that aren't there  ${t.over}`)
  console.log(`  forbidden cadences reported ${t.never}\n`)
}
console.log('Details, with the form passed:')
for (const {p, s, clean} of withForm.misses) {
  console.log(`\n${clean ? '✓' : '·'} ${p.id} · ${p.key} · ${p.form} · ${p.chords.map(c => c.sym).join(' – ')}`)
  for (const n of s.notes) console.log('    ' + n)
}
const failing = truth.progressions.length - withForm.clean
if (strict && (failing || today.clean !== truth.progressions.length)) {
  console.log(`\nstrict: ${failing} progression(s) disagree with the truth set`)
  process.exit(1)
}
