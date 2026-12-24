// Reads sweep.mjs output and prints, per drill level and size, how far the stage's controls and neck
// run under the visible bottom before any scrolling (0 = everything in the stage is in view).
//   node sweep-report.mjs <dir> <prefix> [--detail] [--md]
import fs from 'node:fs'
const [dir, prefix] = process.argv.slice(2), detail = process.argv.includes('--detail'), md = process.argv.includes('--md')
const sizes = ['412x749', '375x667', '360x640', '390x844', '808x325', '1366x768']
const data = {}
for (const s of sizes) {
  const f = `${dir}/${prefix}-${s}.jsonl`
  if (!fs.existsSync(f)) continue
  for (const line of fs.readFileSync(f, 'utf8').trim().split('\n')) { const r = JSON.parse(line); (data[`${r.id}:${r.lv}`] ||= {})[s] = r }
}
// what counts: enabled controls inside the stage, and the playing surface itself
export function judge(r) {
  if (!r || r.error || !r.stage) return {err: r ? r.error || 'no stage' : 'missing'}
  // string names are labels; the Help setting of a lens drill, Shape Connections' label switch and Chord Changes'
  // strum, grip and set choosers follow the round by design (settings, not the answer)
  const ctl = r.ctl.filter(c => c.st && !c.off && !/string \(\d\)$/.test(c.t) && !/^(ln-support|cag-lab):/.test(c.k || '') && !c.set)
  const low = ctl.filter(c => c.r[3] > r.vb + 1).map(c => ({k: c.k || c.t, by: c.r[3] - r.vb, top: c.r[1]}))
  const hidden = low.filter(c => c.top >= r.vb - 8)                      // not even its top edge shows
  const neck = r.necks.find(n => /iv-pr-neck/.test(n.c)) || r.necks[0]
  const board = r.ctl.find(c => c.st && / board$/.test(c.t))
  const neckBy = board ? Math.max(0, board.r[3] - r.vb) : neck ? Math.max(0, neck.r[3] - r.vb) : 0
  const wide = ctl.filter(c => c.r[2] > r.vr + 1 || c.r[0] < r.vl - 1).map(c => c.k || c.t)
  const worst = Math.max(0, neckBy, ...low.map(c => c.by))
  return {worst, low, hidden, neckBy, wide, ox: r.ox, stageBy: Math.max(0, r.stage[3] - r.vb), errs: r.errors || []}
}
let fit = 0, miss = 0, bad = []
const cell = j => j.err ? 'ERR' : (j.worst ? String(j.worst) : '·') + (j.hidden.length ? '!' : '') + (j.ox > 0 ? '>' : '')
const head = ['drill'.padEnd(16), ...sizes.map(s => s.padStart(9))]
console.log(md ? '| ' + ['Drill', ...sizes].join(' | ') + ' |\n|' + ' --- |'.repeat(sizes.length + 1) : head.join(' '))
for (const [key, by] of Object.entries(data)) {
  const js = sizes.map(s => judge(by[s]))
  js.forEach((j, i) => { if (j.err || j.worst || j.ox > 0) { miss++; bad.push([key, sizes[i], j]) } else fit++ })
  console.log(md ? '| ' + [key, ...js.map(cell)].join(' | ') + ' |' : [key.padEnd(16), ...js.map(j => cell(j).padStart(9))].join(' '))
}
console.log(`\n${fit} fit, ${miss} miss of ${fit + miss}.  number = px under the visible bottom, ! = a control wholly out of view, > = sideways overflow`)
if (detail) for (const [key, s, j] of bad) {
  if (j.err) { console.log(key, s, 'ERR', j.err); continue }
  console.log(key.padEnd(16), s.padEnd(9), 'neck', j.neckBy, '| low:', j.low.map(c => `${c.k}+${c.by}`).join(', ') || '-', j.ox > 0 ? `| ox ${j.ox}` : '', j.wide.length ? `| wide ${j.wide.slice(0, 4).join(',')}` : '', j.errs.length ? `| errors ${j.errs[0].slice(0, 80)}` : '')
}
// After an answer (ANSWER=1 runs): the explanation and Next must be inside the visible band, with no sideways spill.
let aFit = 0, aMiss = 0; const aBad = []
for (const [key, by] of Object.entries(data)) for (const s of sizes) {
  const a = by[s] && by[s].after; if (!a) continue
  const out = ['fb', 'next'].filter(k => a[k] && (a[k][3] > a.vb + 1 || a[k][1] < 0)).map(k => `${k} ${a[k][1]}–${a[k][3]}`)
  if (!a.next) out.push('no Next'); if (a.ox > 0) out.push(`ox ${a.ox}`)
  if (out.length) { aMiss++; aBad.push(`${key.padEnd(16)} ${s.padEnd(9)} vb ${a.vb} | ${out.join(', ')}`) } else aFit++
}
if (aFit + aMiss) { console.log(`\nAfter an answer: ${aFit} fit, ${aMiss} miss of ${aFit + aMiss} (the explanation and Next in view once the page settles).`); aBad.forEach(l => console.log('  ' + l)) }
