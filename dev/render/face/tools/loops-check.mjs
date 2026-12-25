// Node only. Default = first menu, --all = all six turns and all four chord settings.
// --jsonl emits one record per offer. --pulls restricts those records to competing cadences.
// --unsure lists cases that need judgment. --tables prints Markdown summaries.
// --self-test exercises fabricated counterexamples only.
import assert from 'node:assert/strict'
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads'
import { createRequire } from 'node:module'
import { ROADS } from '../../../src/ensemble/roads.mjs'

const flags = new Set(process.argv.slice(2))
const keys = ['C', 'Fs', 'Bb']
const lengths = ['one', 'two', 'more', 'song']
const variants = [null, 0, 1, 2]
const letters = 'CDEFGAB'
const major = [0, 2, 4, 5, 7, 9, 11]
const mod = (n, d = 12) => ((n % d) + d) % d
const ascii = s => s.replaceAll('♭', 'b').replaceAll('♯', '#').replaceAll('𝄫', 'bb').replaceAll('𝄪', '##')
const unique = a => [...new Set(a)]
const freq = (obj, k, n = 1) => { obj[k] = (obj[k] || 0) + n }
const inc = s => [...s].reduce((n, c) => n + (c === '#' ? 1 : -1), 0)

// These tests exercise the independent side before asking the app for any output.
function selfTest() {
  const c = theory('C', 'major'), d = theory('D', 'dorian')
  assert.deepEqual(theory('F#', 'major').names, ['F#','G#','A#','B','C#','D#','E#'])
  assert.deepEqual(chord('Cdim7').tones, ['C','Eb','Gb','Bbb'])
  assert.deepEqual(chord('F♯m6/9').tones, ['F#','A','C#','D#','G#'])
  assert.deepEqual(chord('G13/C').tones, ['G','B','D','F','A','E','C'])
  assert.throws(() => chord('Cunknown'))
  assert.deepEqual(outside(c, chord('G7')), [])
  assert.deepEqual(outside(c, chord('G7b9')), ['Ab'])
  assert.deepEqual(outside(c, chord('F#/Eb')), ['F#','A#','C#','Eb'])
  assert.deepEqual(outside(theory('C','majorPentatonic'), chord('G7')), ['B','F'])
  assert.equal(spelling(c, chord('E#'))[0], 'E# → F')
  assert.equal(numeral(chord('Db7'), 5, 7), 'V7')
  assert.equal(numeral(chord('Fm7'), 4, 5), 'iv7')
  const bars = ['Dm','G7','C','Dm'].map(chord)
  assert.equal(home(d, bars).result, 'pull')
  assert.equal(home(d, ['Dm','G7/D','C/D','Dm'].map(chord)).pulls.length, 0)
  assert.equal(home(d, ['Dm','G7','Dm','G7'].map(chord)).result, 'home')
  assert.equal(home(c, ['C','Am','Dm','G7'].map(chord)).result, 'home')
  assert.equal(home(c, ['C','E7','Am','G'].map(chord)).result, 'pull')
  assert.equal(home(d, ['C','Dm','G7'].map(chord)).pulls.length, 1) // wrap
  assert.equal(reason(d, bars, 'G7 holds B: the natural sixth, bright against a minor home.').errors.length, 0)
  for (const bad of ['G7 holds Bb: the natural sixth, bright against a minor home.',
                     'Dm holds B: the natural sixth, bright against a minor home.',
                     'G7 stands on the flat second, a half step above home.']) {
    assert.ok(reason(d, bars, bad).errors.length, bad)
  }
  assert.ok(reason(c, ['C','G'].map(chord), 'Every chord is a seventh, so the blues scale rubs against all of them. That rub is the sound.').errors.length)
  assert.ok(reason(c, bars, 'An unrecognised claim.').uncertain.length)
  assert.equal(usage(c, ['C','F','G','G','Am','F','G','F'].map(chord), '752 classic rock songs use it').status, 'opening')
  assert.equal(usage(c, ['C','F','G','G'].map(chord), '999999 classic rock songs use it').status, 'mismatch')
}

// A degree means a letter distance as well as a pitch difference. No generator
// scale, chord, numeral, "own", "road", "degrees" or "check" field is an answer key.
const scales = {
  major:'1 2 3 4 5 6 7', minor:'1 2 b3 4 5 b6 b7',
  dorian:'1 2 b3 4 5 6 b7', phrygian:'1 b2 b3 4 5 b6 b7',
  lydian:'1 2 3 #4 5 6 7', mixolydian:'1 2 3 4 5 6 b7',
  locrian:'1 b2 b3 4 b5 b6 b7', harmonicMinor:'1 2 b3 4 5 b6 7',
  melodicMinor:'1 2 b3 4 5 6 7', phrygianDominant:'1 b2 3 4 5 b6 b7',
  lydianDominant:'1 2 3 #4 5 6 b7', mixolydianFlat6:'1 2 3 4 5 b6 b7',
  majorPentatonic:'1 2 3 5 6', minorPentatonic:'1 b3 4 5 b7', blues:'1 b3 4 b5 5 b7'
}
// Dominant 13 includes 9 and 13, omitting the clashing natural 11. A named
// alteration is explicit. Do not require an optional 9 in a maj7#11 symbol.
const formula = {
  '':'1 3 5', m:'1 b3 5', dim:'1 b3 b5', '+':'1 3 #5', '5':'1 5',
  '6':'1 3 5 6', m6:'1 b3 5 6', '6/9':'1 3 5 6 9', 'm6/9':'1 b3 5 6 9',
  '7':'1 3 5 b7', m7:'1 b3 5 b7', maj7:'1 3 5 7', 'm(maj7)':'1 b3 5 7',
  dim7:'1 b3 b5 bb7', m7b5:'1 b3 b5 b7', 'maj7#5':'1 3 #5 7',
  '7b9':'1 3 5 b7 b9', '7sus4b9':'1 4 5 b7 b9', '7sus4':'1 4 5 b7',
  '9':'1 3 5 b7 9', maj9:'1 3 5 7 9', m9:'1 b3 5 b7 9', 'm(add9)':'1 b3 5 9',
  'maj7#11':'1 3 5 7 #11', '9#11':'1 3 5 b7 9 #11', '7#11':'1 3 5 b7 #11',
  '13':'1 3 5 b7 9 13', m13:'1 b3 5 b7 9 11 13'
}
function pc(note) {
  assert.match(note, /^[A-G](?:#+|b+)?$/)
  return mod(major[letters.indexOf(note[0])] + inc(note.slice(1)))
}
function spell(root, distance, pitch) {
  const i = mod(letters.indexOf(root[0]) + distance, 7)
  const k = mod(pitch - major[i] + 6) - 6
  return letters[i] + (k < 0 ? 'b' : '#').repeat(Math.abs(k))
}
function degree(root, word) {
  const [,a,d] = /^([#b]*)(\d+)$/.exec(word)
  const di = (Number(d) - 1) % 7
  return spell(root, di, pc(root) + major[di] + inc(a))
}
const notes = (root, pattern) => pattern.split(' ').map(x => degree(root, x))
function theory(tonic, scale) {
  const names = notes(tonic, scales[scale])
  const parent = ({majorPentatonic:'major', minorPentatonic:'minor'})[scale] || scale
  const basis = notes(tonic, scales[parent])
  return {tonic, scale, parent, names, basis, pcs:names.map(pc), root:pc(tonic)}
}
const chords = new Map()
function chord(name) {
  const s = ascii(name)
  if (chords.has(s)) return chords.get(s)
  const [,root,q,low] = /^([A-G][b#]*)(.*?)(?:\/([A-G][b#]*))?$/.exec(s) || []
  assert.ok(Object.hasOwn(formula, q), 'Unparsed chord ' + s)
  const tones = notes(root, formula[q])
  if (low && !tones.includes(low)) tones.push(low)
  const x = {s, root, q, low, tones, r:pc(root), bass:pc(low || root), iv:notes('C',formula[q]).map(pc)}
  chords.set(s,x)
  return x
}
const outside = (k,c) => c.tones.filter(n => !k.pcs.includes(pc(n)))
const bluesSteps = {0:1, 2:2, 5:4, 7:5, 8:6, 9:6}
function expectedRoot(k,n) {
  const step = mod(pc(n)-k.root)
  if (k.scale === 'blues' && bluesSteps[step]) return spell(k.tonic,bluesSteps[step]-1,pc(n))
  return k.basis.find(x => pc(x) === pc(n))
}
function spelling(k,c) {
  return [c.root,c.low].filter(Boolean).flatMap(n => {
    const want = expectedRoot(k,n)
    return want && n !== want ? [n+' → '+want] : []
  })
}
// The small Roman label gives the degree and underlying quality. Extensions
// can be compressed, but the root, third and diminished/augmented fifth matter.
function numeral(c,d,n) {
  const x = n-major[d-1]
  const label = ['I','II','III','IV','V','VI','VII'][d-1]
  const qual = ({'':'',m:'',dim:'°','+':'+','5':'5','6':'6',m6:'6','6/9':'6','m6/9':'6',
    'm(maj7)':'(maj7)',dim7:'°7',m7b5:'ø7','maj7#5':'+maj7','7sus4b9':'7sus','7sus4':'7sus',
    'm(add9)':''})[c.q] ?? (c.q.startsWith('maj')?'maj7':'7')
  return (x<0?'b':'#').repeat(Math.abs(x)) + (c.iv.includes(3)?label.toLowerCase():label) + qual
}


// Only claim a direction of pull. A chord list cannot prove a listener's tonic.
// Rotate the collection to find the relative major/minor (or the parent minor
// of an altered mode). Ordinary blues has no such exact parent.
const parents = new Map()
function rivals(k) {
  if (!parents.has(k.parent)) {
    const family = notes('C',scales[k.parent]).map(pc)
    const found = []
    for (const name of ['major','minor','harmonicMinor','melodicMinor']) {
      const base = notes('C',scales[name]).map(pc)
      for (const off of family) {
        if (off && base.every(p => family.includes(mod(p+off)))) found.push([off,name])
      }
    }
    parents.set(k.parent,found)
  }
  return parents.get(k.parent)
}
const pairs = a => a.map((c,i) => [c,a[(i+1)%a.length],i])
const rootBass = c => c.r === c.bass
function cadence(c,t) {
  if (!rootBass(c)) return ''
  const lead = mod(c.r-t)
  if (lead===7 && c.iv.includes(4) && c.iv.includes(7)) return c.iv.includes(10)?'V7':'V'
  if (lead===11 && c.iv.includes(3) && c.iv.includes(6)) return 'vii°'
  return ''
}
function home(k,bars) {
  const pulls=[], other=[]
  const edges = pairs(bars)
  const anchors = bars.filter(c=>c.r===k.root && rootBass(c)).length
  for (const [off,name] of rivals(k)) {
    const t=mod(k.root+off), maj=name==='major', target=k.basis.find(n=>pc(n)===t)
    const seats=bars.filter(c=>c.r===t && rootBass(c) && c.iv.includes(maj?4:3) && c.iv.includes(7))
    const count=seats.length
    if (!count) continue
    for (const [a,b,i] of edges) {
      if (!seats.includes(b)) continue
      const kind=cadence(a,t), j=(i+1)%bars.length
      if (kind) {
        const move=kind+'→'+(maj?'I':'i'), into=target+' '+name
        const lead=spell(target,-1,t-1)
        pulls.push({from:i+1,to:j+1,move,into,pair:a.s+' → '+b.s,lead:lead+' → '+target})
      } else if (rootBass(a) && a.r!==b.r && (count>anchors ||
          (count===anchors && j===bars.length-1 && [5,7,10].includes(mod(a.r-t))))) {
        other.push(a.s+' → '+b.s+' into '+target+' '+name+' without a leading tone cadence')
      }
    }
  }
  if (pulls.length) return {result:'pull',pulls,anchors}
  const reasons = unique(other)
  if (bars[0].r!==k.root && bars[0].bass!==k.root) reasons.push('starts away from home')
  if (!anchors) reasons.push('no root-position tonic')
  if (anchors && !bars.some(c=>c.r===k.root && c.iv.includes(7) && (c.iv.includes(3)||c.iv.includes(4)))) {
    reasons.push('no stable major or minor home triad')
  }
  if (reasons.length) return {result:'uncertain',reasons,pulls,anchors}
  const closes = edges.some(([a,b])=>b.r===k.root && rootBass(b) && cadence(a,k.root))
  return {result:'home',pulls,anchors,closes}
}

const terms = {'flat second':'b2',fourth:'4','raised fourth':'#4','flat fifth':'b5',
  'flat sixth':'b6','natural sixth':'6','flat seventh':'b7',seventh:'7','raised seventh':'7'}
function reason(k,bars,why) {
  const errors=[],uncertain=[],parentNotes=[]
  const requireFact=(ok,s)=>{if(!ok)errors.push(s)}
  const t=ascii(why), rel=bars.map(c=>mod(c.r-k.root))
  const cited=/^(\S+) (holds|stands on) (.+)\.$/.exec(t)
  if (cited) {
    const [,sym,verb,body]=cited
    const c=bars.find(v=>v.s===sym || v.root+v.q===sym)
    if (!c) return {errors:['absent chord '+sym],uncertain,parentNotes}
    const parseTerm=(n,label)=>{
      if (!Object.hasOwn(terms,label)) return uncertain.push('unknown degree '+label)
      const want=degree(k.tonic,terms[label])
      requireFact(n===want,n+' called '+label+', expected '+want)
      requireFact(c.tones.includes(n),sym+' does not contain '+n)
      if (!k.names.includes(n)) {
        if (k.basis.includes(n)) parentNotes.push(n)
        else errors.push(n+' outside the parent scale')
      }
    }
    const standing=/^the ([\w ]+), (.*)$/.exec(body)
    const single=/^([A-G][b#]*): the ([\w ]+), (.*)$/.exec(body)
    const two=/^([A-G][b#]*), the ([\w ]+), and ([A-G][b#]*), the ([\w ]+)$/.exec(body)
    if (verb==='holds' && two) {
      parseTerm(two[1],two[2]); parseTerm(two[3],two[4])
    } else if (verb==='stands on' ? standing : single) {
      const [n,label,tail]=verb==='holds'?single.slice(1):[c.root,...standing.slice(1)]
      parseTerm(n,label)
      const dist=mod(pc(n)-k.root)
      const claims={
        'a half step above home':dist===1, 'a half step under home':dist===11,
        'a half step under the fifth':dist===6 && k.basis.includes(degree(k.tonic,'5')),
        'leaning down on the third':dist===5 && k.basis.includes(degree(k.tonic,'3')),
        'leaning down on the fifth':dist===8 && k.basis.includes(degree(k.tonic,'5')),
        'where a stable fifth should be':dist===6, 'bright against a minor home':dist===9 && k.pcs.includes(mod(k.root+3)),
        'which keeps it from settling':dist===10
      }
      if (Object.hasOwn(claims,tail)) requireFact(claims[tail],tail)
      else uncertain.push('unrecognised ending '+tail)
    } else uncertain.push('unrecognised explanation '+why)
  } else if (k.scale==='blues' || t.includes('Every chord is a seventh')) {
    const seq=rel.join(' '), majorAt=i=>bars[i]?.iv.includes(4)
    if (t.includes('Every chord is a seventh')) {
      const plain=bars.filter(c=>!c.iv.some(n=>n===10 || n===11))
      requireFact(!plain.length,'no seventh in '+unique(plain.map(c=>c.s)).join(', '))
      if (bars.some(c=>/9|13/.test(c.q))) uncertain.push('extended symbol contains a seventh')
    }
    if (t.startsWith('The quick change')) requireFact(rel[1]===5 && majorAt(1),'bar 2 must be IV')
    else if (t.startsWith('Four bars on home')) requireFact(rel.slice(0,4).every(n=>!n)&&rel[4]!==0,'four home bars')
    else if (t.startsWith('The jazz way')) requireFact(rel.slice(7,11).join(' ')==='9 2 7 0' && majorAt(7) && bars[8].iv.includes(3) && majorAt(9) && majorAt(10),'VI ii V I required')
    else if (t.startsWith('Minor blues')) requireFact(seq.includes('8 7') && majorAt(8) && majorAt(9) && bars[0].iv.includes(3),'minor home and bVI to V required')
    else if (t.startsWith('Eight bars')) requireFact(bars.length===8 && (!t.includes('straight away')||(rel[1]===7 && majorAt(1))),'eight bars and stated V')
    else if (t.startsWith('The chords are minor')) {
      requireFact(bars.every(c=>c.iv.includes(3)),'minor chords required')
      uncertain.push('only the flat fifth rubs is a listening claim')
    } else if (!t.startsWith('Every chord is a seventh')) uncertain.push('unrecognised blues line '+why)
  } else uncertain.push('unrecognised explanation '+why)
  return {errors,uncertain,parentNotes}
}

// The independent local evidence is an aggregate, not a list of recordings.
// Derive each degree path from the actual printed roots (mine-roads.mjs:35–46).
const genres = {'prog metal':'progmetal','thrash, death and black metal':'extreme',
  'doom and stoner':'doom','classic rock':'rock','alternative rock':'alt','indie rock':'indie',
  'prog rock':'progrock','neo-soul':'neosoul',Afropop:'afro',Brazilian:'brazil',
  Celtic:'celtic',Latin:'latin','hip hop':'rap',electronic:'electro'}
function route(path) {
  const a=path.filter((x,i)=>!i || x!==path[i-1])
  while(a.length>1 && a.at(-1)===a[0]) a.pop()
  for(let n=2;n<=4;n++) if(a.length>=2*n && a.length%n===0 && a.every((x,i)=>x===a[i%n])) return a.slice(0,n).join(' ')
  return a.join(' ')
}
function usage(k,bars,text) {
  if (!text) return {status:'none'}
  const m=/^([\d,]+) (.+? )?songs use it\.?$/.exec(text)
  if (!m) return {status:'uncertain',text}
  const genre=(m[2]||'all').trim(), field=genres[genre]||genre
  const table=ROADS[k.parent==='mixolydianFlat6'?'mixolydianb6':k.parent]
  const degrees=bars.map(c=>k.basis.map(pc).indexOf(c.r)+1)
  const full=route(degrees), opening=route(degrees.slice(0,4)), count=Number(m[1].replaceAll(',',''))
  const fullCount=table?.[full]?.[field], shortCount=table?.[opening]?.[field]
  const status=fullCount===count?'matched':shortCount===count?'opening':(fullCount || shortCount)?'mismatch':'uncertain'
  return {status,full,opening,field,count,fullCount,shortCount}
}


// Read public page output exactly as tools/scale.cjs does. Only this side uses
// the app. Decoding, spelling, cadence and prose checks above use no page helpers.
const codeFor = s => s.replace(/s$/,'#')
function inspect(k,form,engine) {
  const {forms,changes,kit,'view-chords':book}=engine
  const page=forms.fromBand(form,{id:'audit'})
  const raw=form.text.replace(/\[[A-Z]\]/g,'').split('|').map(s=>s.trim()).filter(Boolean)
  assert.equal(page.sections.length,1)
  const printed=page.sections[0].bars
  assert.equal(printed.length,raw.length,form.text)
  assert.ok(printed.every(b=>b.length===1),'unexpected split bar '+form.text)
  const cells=printed.flat(), bars=cells.map(x=>chord(x.name))
  const spellingIssues=[], numberIssues=[], noteIssues=[], simplified=[], outsideBars=[], extra=[], altered=[]
  const symbols=cells.map(c=>c.symbol), romans=cells.map(c=>ascii(c.roman))
  const display=changes.home(page.key.tonic,page.key.scale,symbols)
  const lit=display.degrees.map(x=>ascii(kit.show(x.sp)))
  assert.equal(page.key.scale,k.scale)
  assert.equal(codeFor(page.key.tonic),k.tonic)
  if (lit.join()!==k.names.join() || display.degrees.some((t,i)=>t.pc!==k.pcs[i])) noteIssues.push('scale '+lit.join(' ')+' expected '+k.names.join(' '))
  for (const [i,c] of bars.entries()) {
    const {symbol,roman:rn}=cells[i]
    assert.equal(raw[i],c.s,'bar '+(i+1)+' in '+form.text)
    const wrong=outside(k,c)
    if(wrong.length) outsideBars.push([i+1,c.s,wrong])
    const beyond=wrong.filter(n=>!k.basis.some(x=>pc(x)===pc(n)))
    if (beyond.length && k.scale!=='blues') extra.push([i+1,c.s,beyond])
    for (const s of spelling(k,c)) spellingIssues.push(c.s+' '+s)
    for(const n of c.tones) {
      const want=k.basis.find(t=>pc(t)===pc(n))
      if(want && n!==want && k.scale!=='blues') spellingIssues.push(c.s+' tone '+n+' → '+want)
    }
    const off=mod(c.r-k.root), d=k.scale==='blues'?bluesSteps[off]:k.basis.map(pc).indexOf(c.r)+1
    if (d) {
      const want=numeral(c,d,off), actual=ascii(rn)
      if (c.q==='maj7#5' && actual===want.replace('+','')) altered.push(c.s+' '+actual+' omits #5')
      else if (c.q.includes('sus') ? want.toLowerCase()!==actual.toLowerCase() : want!==actual)
        numberIssues.push(c.s+' '+actual+' → '+want)
    } else numberIssues.push(c.s+' has no degree in the reference set')
    const upper=expectedRoot(k,c.root)||c.root
    const expected=notes(upper,formula[c.q])
    if (c.low) expected.push(expectedRoot(k,c.low)||c.low)
    const byPitch=new Map(expected.map(n=>[pc(n),n]))
    const label=book.read(symbol)
    assert.ok(label,'unread neck symbol '+symbol)
    const shown=label.tones.map(x=>x.pc)
    const absent=unique(expected.filter(n=>!shown.includes(pc(n))))
    if (absent.length) simplified.push(c.s+' as '+symbol+' omits '+absent.join(' '))
    for (const t of label.tones) {
      const want=byPitch.get(t.pc), n=ascii(t.name)
      if (want!==n || pc(n)!==t.pc) noteIssues.push(c.s+' chord '+n+' → '+(want||'extra'))
    }
    // Resolve the following different chord, including the loop seam, as stage.js does.
    let next=null
    for (let j=1;j<cells.length;j++) {
      const x=symbols[(i+j)%symbols.length]
      if(x!==symbol){next=book.read(x).pc; break}
    }
    const fit=changes.fits(display,symbol,next)
    assert.ok(fit,'missing fit '+symbol)
    for (const t of fit.notes) {
      const n=ascii(t.name), want=k.names[k.pcs.indexOf(t.pc)] || byPitch.get(t.pc)
      if (n!==want || pc(n)!==t.pc) noteIssues.push(c.s+' fit '+n+' → '+(want||t.pc))
    }
    for(const n of k.names) if(!fit.notes.some(t=>t.pc===pc(n))) noteIssues.push(c.s+' fit lacks '+n)
  }
  return {bars, romans, symbols, text:raw.join(' '),outsideBars,extra,spelling:unique(spellingIssues),
    numbers:unique(numberIssues),notes:unique(noteIssues),simplified:unique(simplified),
    altered:unique(altered),home:home(k,bars)}
}

const columns=['offers','bars','outside','beyond','spelling','numbers','notes','altered','simplified',
  'badLine','parentLine','unsureLine','matched','opening','mismatch','uncertainCount','home','pull','unsureHome','shape','pedal','outsideBars','noLine']
const counter=()=>Object.fromEntries(columns.map(k=>[k,0]))
function add(out,x) { for(const k of columns) out[k]+=x[k] }
function flagsFor(x,why,use,moving) {
  const distinct=new Set(x.bars.map(c=>c.r)).size
  const shape={one:distinct===1,two:distinct===2,more:distinct===3||distinct===4,song:x.bars.length===8,blues:x.bars.length===12}
  const h=x.home.result
  const values=[1,x.bars.length,!!x.outsideBars.length,!!x.extra.length,!!x.spelling.length,!!x.numbers.length,!!x.notes.length,
    !!x.altered.length,!!x.simplified.length,!!why.errors.length,!!why.parentNotes.length,!!why.uncertain.length,
    use.status==='matched',use.status==='opening',use.status==='mismatch',use.status==='uncertain',h==='home',h==='pull',h==='uncertain',!shape[moving],
    !shape[moving] && x.bars.every(c=>c.bass===x.bars[0].bass),x.outsideBars.length,why.empty]
  assert.equal(values.length,columns.length)
  return Object.fromEntries(columns.map((k,i)=>[k,+values[i]]))
}
function total() {
  return {counts:counter(), byScale:{}, byLength:{}, byKey:{}, byQuality:{}, cells:0, empty:0,
    distinctByScale:{}, distinct:0, progressions:0, labels:0, uniquePull:0, issues:{}, moves:{}, pullRows:{}, worst:[]}
}
function remember(out,id,value,example) {
  const field=out.issues[id]??={}
  const row=field[value]??={n:0,example}
  row.n++
}
function describe(x){
  return unique(x.home.pulls.map(p=>p.pair+' ('+p.move+' in '+p.into+', '+p.lead+')')).join(' / ')
}
function score(x,why) {
  // A direct contradiction outranks a missing alteration or a local change of centre.
  // Repeated arrivals and a dominant seventh strengthen the competing cadence.
  const pulls=x.home.pulls
  return (why.errors.length?100:0)+(x.extra.length?80:0)+(x.spelling.length||x.numbers.length?40:0)
    +(pulls.length?20+2*pulls.length+Number(pulls.some(p=>p.move.startsWith('V7'))):0)
    +(x.notes.length?5:0)+(x.altered.length?3:0)
}
const hint = (x,why) => unique([...why.errors, ...x.numbers, ...x.altered,
  ...x.extra.map(([,c,n])=>c+' adds '+n.join(' ')),describe(x), ...(x.numbers.length?[]:[...x.spelling,...x.notes.slice(0,1)])]).filter(Boolean).join(' / ')
function register(out,k,x,why,use,v,loc) {
  add(out.counts,v)
  for(const [map,id] of [[out.byScale,k.scale],[out.byKey,loc.key],[out.byLength,loc.moving],[out.byQuality,String(loc.rich)]])
    add(map[id]??=counter(),v)
  const sample=k.tonic+' '+k.scale+' '+loc.style+' '+x.text
  for(const key of ['spelling','numbers','notes','altered','simplified']) for(const issue of x[key]) remember(out,key,issue,sample)
  for(const issue of why.errors) remember(out,'line',issue,sample)
  for(const issue of why.uncertain) remember(out,'caution',issue,sample)
  if(['uncertain','mismatch'].includes(use.status)) remember(out,'counts',JSON.stringify(use),sample)
  if(v.shape) remember(out,'length',loc.moving,sample)
  if (v.pull) {
    const whyPull=describe(x)
    freq(out.moves,[k.scale,k.tonic,whyPull].join('|'))
    freq(out.pullRows,[k.scale,k.tonic,whyPull,x.text].join('|'))
  }
}

function detail(loc,k,x,claim,use,v,words) {
  return { ...loc, tonic:k.tonic, scaleNotes:k.names, chords:x.text, romans:x.romans, neck:x.symbols, tones:x.bars.map(b=>b.tones),
    outside:x.outsideBars, beyondParent:x.extra, spelling:x.spelling, romanIssues:x.numbers, noteIssues:x.notes,
    shortened:x.simplified, missingAlteration:x.altered, line:words, claim, use, centre:x.home, lengthIssue:!!v.shape }
}
async function scan(key,all,emit) {
  const engine=await createRequire(import.meta.url)('./engines.cjs').load('over','changes','forms','view-chords')
  const {over}=engine, styles=over.SHELF.flatMap(x=>x[1])
  assert.deepEqual(Object.keys(over.MODE).sort(),Object.keys(scales).sort())
  assert.deepEqual(over.MOVES.map(x=>x[0]),lengths)
  assert.deepEqual(over.RICH.map(x=>x[0]),variants)
  assert.equal(styles.length,59)
  assert.equal(new Set(styles).size,59)
  const totals=[total(),total()], seen=totals.map(()=>({seq:new Set(),text:new Set(),line:new Set(),pull:new Set()}))
  const bestCases=new Map()
  for(const scale of Object.keys(scales)){
    // Reuse identical charts within this key/scale, then count every occurrence.
    const analysed=new Map(), claims=new Map(), theories=new Map()
    for(const style of styles){
      const candidates=[], alternatives=[]
      for(const rich of (all?variants:[null]))for(let turn=1;turn<=(all?6:1);turn++){
        const front=turn===1 && rich===null, runs=front?[0,1]:[1]
        const lists=over.roads(key,scale,style,{rich,turn})
        assert.deepEqual(lists.map(c=>c.moving),scale==='blues'?['blues',...lengths]:lengths)
        for(const {items,moving} of lists){
          for(const n of runs){totals[n].cells++; if(!items.length)totals[n].empty++}
          for(const [i,p] of items.entries()){
            const loc={key,scale,style,rich,turn,moving,pick:i+1}
            const form=over.make({tonic:key,scale,style,road:p})
            const tonic=codeFor(over.home(form).tonic)
            assert.equal(pc(tonic),pc(codeFor(key)))
            if(!theories.has(tonic)) theories.set(tonic,theory(tonic,scale))
            const k=theories.get(tonic)
            const id=[form.key,form.meter,form.text].join(';')
            if(!analysed.has(id)) analysed.set(id,inspect(k,form,engine))
            const x=analysed.get(id)
            const {why,used}=form.page
            const words=[why,used?used+'.':''].filter(Boolean).join(' ')
            const claimId=[tonic,x.text,words,moving].join(';')
            if(!claims.has(claimId)){
              const claim=reason(k,x.bars,why), use=usage(k,x.bars,used)
              claim.empty=!why
              claims.set(claimId,{claim,use,v:flagsFor(x,claim,use,moving)})
            }
            const {claim,use,v}=claims.get(claimId)
            if (emit) {
              const unsure=v.unsureHome||v.unsureLine||v.uncertainCount||v.opening||v.altered||v.shape||v.simplified
              if ((!flags.has('--pulls')||v.pull) && (!flags.has('--unsure')||unsure))
                console.log(JSON.stringify(detail(loc,k,x,claim,use,v,words)))
            }
            const seq=scale+'|'+x.text
            for(const n of runs){
              register(totals[n],k,x,claim,use,v,loc)
              seen[n].seq.add(seq); seen[n].text.add(x.text); seen[n].line.add(seq+'|'+words)
              if(v.pull) seen[n].pull.add(seq)
            }
            const severity=score(x,claim)
            if(severity>0){
              const family=scale+' '+x.bars.map(b=>mod(b.r-k.root)+(b.iv.includes(3)?'m':b.iv.includes(4)?'M':'s')+(b.low?'/pedal':'')).join(' ')
              candidates.push({family,loc,tonic,text:x.text,severity,reason:hint(x,claim),words})
            }else if(!v.shape && !v.mismatch && !v.unsureLine && !v.opening && !v.uncertainCount && !v.unsureHome) {
              alternatives.push({loc,text:x.text,anchors:x.home.anchors,held:x.home.closes,extra:x.outsideBars.length})
            }
          }
        }
      }
      for(const a of candidates) {
        const previous=bestCases.get(a.family)
        if (previous && previous.severity>=a.severity) continue
        let alt=null, high=-Infinity
        for(const b of alternatives){
          if (b.text===a.text) continue
          const rank=25*(b.loc.moving===a.loc.moving)+10*(b.loc.rich===a.loc.rich)+5*(b.loc.turn===a.loc.turn)
            +3*Number(b.held)+b.anchors/b.text.split(' ').length-b.extra/b.text.split(' ').length
          if(rank>high){high=rank;alt=b}
        }
        if(alt) bestCases.set(a.family,{...a,alt})
      }
    }
  }
  for(const [i,o] of totals.entries()){
    o.distinct=seen[i].seq.size; o.progressions=seen[i].text.size; o.labels=seen[i].line.size; o.uniquePull=seen[i].pull.size
    for(const s of seen[i].seq) freq(o.distinctByScale,s.split('|')[0])
    assert.equal(o.cells,59*(15*4+1)*(i && all?24:1))
    const v=o.counts
    for(const count of Object.values(v)) assert.ok(Number.isSafeInteger(count))
    assert.equal(v.offers,v.home+v.pull+v.unsureHome)
  }
  totals[1].worst=[...bestCases.values()]
  return totals
}

function combine(parts) {
  const o=total()
  for(const p of parts){
    add(o.counts,p.counts)
    for(const k of ['cells','empty','distinct','progressions','labels','uniquePull']) o[k]+=p[k]
    for(const k of ['byScale','byKey','byLength','byQuality'])
      for(const [label,v] of Object.entries(p[k])) add(o[k][label]??=counter(),v)
    for(const [s,n] of Object.entries(p.distinctByScale)) freq(o.distinctByScale,s,n)
    for(const k of ['moves','pullRows']) for(const [s,n] of Object.entries(p[k])) freq(o[k],s,n)
    for(const [kind,d] of Object.entries(p.issues)) for(const [s,v] of Object.entries(d)){
      const field=o.issues[kind]??={}
      const row=field[s]??={n:0,example:v.example}
      row.n+=v.n
    }
    o.worst.push(...p.worst)
  }
  for (const k of ['moves','pullRows']) assert.equal(Object.values(o[k]).reduce((a,b)=>a+b,0),o.counts.pull)
  assert.equal(Object.keys(o.pullRows).length,o.uniquePull)
  for (const field of [o.byScale,o.byKey,o.byLength,o.byQuality]) {
    const check=counter()
    for(const row of Object.values(field)) add(check,row)
    assert.deepEqual(check,o.counts)
  }
  return o
}
function summary(o,label) {
  const {cells,empty,distinct,progressions,labels,uniquePull}=o
  console.log(label,JSON.stringify({cells,empty,distinct,progressions,labels,uniquePull,...o.counts}))
}
const location = l => [l.rich===null?'style':['plain','7','9'][l.rich],l.turn,l.moving,l.pick].join('/')
function table(head,rows) {
  console.log('| '+head.join(' | ')+' |')
  console.log('|'+head.map(()=>'---|').join(''))
  for (const row of rows) console.log('| '+row.join(' | ')+' |')
  console.log()
}
function tables(first,o) {
  const ranked=[], families=new Set()
  for(const a of o.worst.sort((a,b)=>b.severity-a.severity)){
    if(families.has(a.family))continue
    families.add(a.family)
    ranked.push([ranked.length+1,a.tonic+' '+a.loc.scale+' · '+a.loc.style,
      location(a.loc)+' · '+a.text,a.reason,location(a.alt.loc)+' · '+a.alt.text])
    if(ranked.length===20) break
  }
  assert.equal(ranked.length,20)
  console.log('## Twenty cases\n')
  table(['#','Home and style','Choice and bars','Evidence','Better choice and bars'],ranked)
  for(const [label,x] of [['First menus', first],...(all?[['All menus',o]]:[])]){
    console.log('## '+label+'\n')
    for(const [key,t] of [['byKey','Key'],['byScale','Scale'],['byLength','Length'],['byQuality','Setting']]){
      const fields=['offers','bars','outside','outsideBars','spelling','notes','badLine','parentLine','opening','home','pull','unsureHome']
      const distinct=t==='Scale'?['distinct']:[]
      table([t,...distinct,...fields],Object.entries(x[key]).map(([s,v])=>[s,...distinct.map(()=>x.distinctByScale[s]),...fields.map(k=>v[k])]))
    }
  }
  console.log('## Printed details\n')
  const details=[]
  for(const [type,d] of Object.entries(o.issues))for(const [s,v] of Object.entries(d))
    details.push([type,s,first.issues[type]?.[s]?.n||0,v.n,v.example])
  table(['Check','Result','First','All','One example'],details)
  console.log('## Competing cadences\n')
  const ids=new Map(), reasons=[], rows=[]
  for(const k of Object.keys(o.moves).sort()){
    const id='P'+String(ids.size+1).padStart(2,'0')
    ids.set(k,id)
    const [scale,tonic,why]=k.split('|')
    reasons.push([id,tonic+' '+scale,why,first.moves[k]||0,o.moves[k]])
  }
  table(['ID','Requested home','Arrival and leading tone','First','All'],reasons)
  console.log('## All loops with a competing cadence\n')
  for(const k of Object.keys(o.pullRows).sort()) {
    const path=k.split('|'), text=path.pop(), id=ids.get(path.join('|'))
    assert.ok(id)
    rows.push([id,text,first.pullRows[k]||0,o.pullRows[k]])
  }
  table(['Reason','Bars in order','First','All'],rows)
}
selfTest()
const all=flags.has('--all'), emit=flags.has('--jsonl')||flags.has('--pulls')||flags.has('--unsure')
if (!isMainThread) {
  parentPort.postMessage(await scan(workerData.key,workerData.all,false))
} else if (flags.has('--self-test')) {
  console.log('PASS independent pitch, spelling, degrees, bass, cadence, line and count checks')
} else if (emit) {
  for(const key of keys) await scan(key,all,true)
} else {
  const parts=await Promise.all(keys.map(key=>new Promise((resolve,reject)=>{
    const worker=new Worker(new URL(import.meta.url),{workerData:{key,all}})
    worker.once('message',resolve)
    worker.once('error',reject)
  })))
  const first=combine(parts.map(p=>p[0])), totalMenus=combine(parts.map(p=>p[1]))
  assert.equal(totalMenus.cells,first.cells*(all?24:1))
  summary(first,'First')
  if(all) summary(totalMenus,'All')
  if(flags.has('--tables')) tables(first,totalMenus)
}