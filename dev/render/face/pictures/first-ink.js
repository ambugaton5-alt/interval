// The same twelve scores as the Library miniatures. Read time from left to
// right, even when the instrument below has its nut at the other end.
import { sizes } from '../signs.js'

const roles = { home:'home', change:'colour', aim:'root' }
const move = n => (n > 0 ? '+' : '−') + Math.abs(n)
const near = (x, y) => Math.abs(x - y) < .00001

export function paper(g, P, K, id, p, focus, seen) {
  const { k, pic:{x, y, w, h} } = g
  const out = [], pieces = [], hits = []
  if (!seen) return {out, pieces, hits}
  const X = a => x + a*w, Y = b => y + b*h
  const point = (u, v) => [g.back(u), g.up(v)]
  const unit = Math.min(w / 49, h / 15), grow = sizes(k).k
  const at = (a,b) => point(X(a),Y(b))

  // Measure with the faces used by the press. A long chord name can borrow
  // space between the two stacks without shrinking the whole row.
  function text(tag, a, b, str, size, width, tone='ink', title=false) {
    const weight = title ? 500 : 600
    const em = P.wide(str, weight+' 100px '+(title?'FaceNews':'FaceSans')+', FaceAcc') / 100
    const pixels = Math.min(size * unit, width * w / em)
    out.push({t:'text', id:tag, p:at(a,b), text:str, size:pixels/(k*grow), tone,
      weight, face:title?'serif':undefined})
  }
  function stroke(tag, from, to, tone, pen, a, more={}) {
    out.push({t:'line', id:tag, at:[from,to], tone, w:pen, a, ...more})
  }

  // A pair stands for a section in Song form. Show the direction of the
  // second note without losing the horizontal alignment of each return.
  const pos = p.pieces.map((q,i) => {
    if (id==='form') {
      const other = p.pieces[i%2 ? i-1 : i+1]
      return {...q,y:q.y+(other.midi-q.midi)*.006}
    }
    // Reserve a baseline for the changing job of the stationary bass.
    if (id==='pedal') return {...q, y:q.role==='home' ? .805 : .21+(q.y-.22)*.87}
    return q
  })
  const stop = (a,b) => pos.find((q,i)=>near(a,p.pieces[i].x)&&near(b,p.pieces[i].y))
  const tone = q => roles[q.role] || 'tone'

  // Stop short of the ink even when a pressed note becomes a diamond.
  // Give each mark its own identity, independent of key and of the focus.
  for (const [i,l] of p.lines.entries()) {
    const {x1,y1,x2,y2,role} = l
    const a = stop(x1,y1), b = stop(x2,y2)
    const ax = X(x1), ay = Y(a?.y ?? y1), bx = X(x2), by = Y(b?.y ?? y2)
    const dx = bx-ax, dy = by-ay, length = Math.hypot(dx,dy)
    const d = a && b ? b.midi-a.midi : 0
    const top = ['cadences','secondary','borrowed','tritone','guides'].includes(id)
    const half = top && Math.abs(d)===1
    const fall = id==='bass' && d<0
    const shift = id==='minors' && role==='change'
    const arrow = half || shift
    const quiet = role==='quiet'
    const ink = half || fall || shift || (id==='motif' && b?.role==='change') ? 'colour' :
      role==='home' ? 'home' : role==='tone' ? 'second' : 'ink'
    const pen = quiet ? 'hair' : half || fall || shift || role==='home' ? 'firm' : 'line'
    const r1 = a ? 5.25*k : 0, r2 = b ? (arrow ? 6.2 : 5.25)*k : 0
    if (length<=r1+r2) continue
    const from = point(ax+r1*dx/length,ay+r1*dy/length)
    const to = point(bx-r2*dx/length,by-r2*dy/length)
    const ends = a && b ? [[15,a.id],[15,b.id]] : undefined
    stroke('line'+i,from,to,ink,pen,quiet ? .55 : .96,{ends,arrow})

    const u = (x1+x2)/2, v = (y1+y2)/2
    if (id==='cadences' && a && b) {
      text('top'+i,u,.365,d ? move(d)+' fret' : 'Same',.87,.077,ink)
    } else if (half) {
      text('step'+i,u,v+.073,move(d)+' fret',.86,.16,'colour')
    } else if (fall) {
      text('drop'+i,u,v-.066,move(d),.80,.047,'colour')
    } else if (shift) {
      text('lower'+i,x2,.933,move(d),.86,.06,'colour')
    } else if (id==='tritone' && a && b && d===0) {
      text('kept'+i,u,v-.063,'Same pitch',.85,.18)
    }
  }

  for (const [i,l] of p.labels.entries()) {
    const title = l.role==='title', tag = 'label'+i
    const others = p.labels.filter(z=>z!==l && Math.abs(z.y-l.y)<.08)
    const room = Math.min(2*Math.min(l.x,1-l.x)-.03,...others.map(z=>Math.abs(l.x-z.x)-.02))
    let center=l.x, width=room, size=title?1.31:.95
    if (id==='overtones') {
      if (l.x<.2) width=.157
      else {
        const [a,b] = p.comparisons[l.y<.5 ? 0 : 1].pair
        center=(a.x+b.x)/2
        size=1.09
      }
    }
    if (id==='form' && title) width=.194
    if (id==='bass' && title) width=.29
    if (id==='minors') width=.209
    if (id==='cadences' && !title) width=.099
    if (id==='target' && !title) size=1.02
    text(tag,center,l.y,l.text,size,width,'ink',title)
  }

  if (id==='pedal') {
    const bass = pos.filter(q=>q.role==='home')
    for (const [i,q] of bass.entries()) {
      text('job'+i,q.x,.93,['Root','Fifth','Outside the triad','Root'][i],.90,.216,'home')
    }
  }
  if (id==='motif') {
    const rise = pos[4].midi-pos[0].midi
    const captions = ['First phrase',move(rise)+' frets','New ending']
    captions.forEach((s,i)=>text('part'+i,(i+.5)/3,.205,s,.89,.25))
  }
  if (id==='target') {
    // The pickup is over its own count. Leave the stack on one untouched.
    for (const q of pos.filter(q=>q.role==='tone')) {
      stroke('count'+q.id, at(q.x,q.y+.11), at(q.x,.818),'ink','hair',.45,{dash:[1,1.25]})
    }
  }
  if (id==='overtones') {
    // The rulers are linear in hertz. Identify the two harmonics that
    // nearly coincide, and the two fundamentals compared in the next row.
    for (const [i,c] of p.comparisons.entries()) {
      for (const [j,q] of c.pair.entries()) {
        const which = ['','1st','2nd','3rd'][q.partial]
        text('partial'+i+'-'+j,q.x+.054,q.y-.05,which,.8,.075,j?'second':'home')
      }
    }
  }

  for (const q of pos) {
    const u=X(q.x), v=Y(q.y)
    pieces.push(K.piece(q.id,point(u,v),tone(q),q.name,{solid:q.id===focus,midi:q.midi}))
    const d = Math.min(Math.max(32,12*k),...pos.filter(z=>z!==q).map(z=>
      Math.max(Math.abs(X(z.x)-u),Math.abs(Y(z.y)-v))-1))
    hits.push({x:u,y:v,w:d,h:d,index:q.id,label:q.name+' · '+(q.id+1)})
  }
  return {out,pieces,hits}
}
