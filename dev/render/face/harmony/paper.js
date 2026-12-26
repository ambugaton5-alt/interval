import { sizes } from '../signs.js'
import { idFor, partIndex } from './listen.js'

// The parent scale of the Dorian vamp has a different home.
export function roleAt(page,c,j,home) {
  if (page.word==='vamp' && !page.borrowed) home=page.columns[0].root
  const pc=c.notes[j]%12
  if (j===c.mark && c.role==='colour') return 'colour'
  if (pc===home) return 'home'
  return pc===c.root?'root':'tone'
}

// Only the touch targets live in SVG. Labels, bar lines and paths are
// physical print, with one movable piece raised above the other marks.
export function paper(g,P,K,{page,selected,seen,part}) {
  const {word,columns:cols,focus}=page
  const {pic,k}=g,{w,h}=pic,unit=Math.min(h/12,w/35),grow=k*sizes(k).k
  const pieces=[],out=[],hits=[]
  const at=(x,y)=>[g.back(pic.x+x*w),g.up(pic.y+y*h)]
  function label(id,x,y,text,size=1.05,span=.3,serif=true,tone='ink') {
    const weight=serif?540:580
    const width=P.wide(text,weight+' 100px '+(serif?'FaceNews':'FaceSans')+', FaceAcc')/100
    out.push({id,t:'text',p:at(x,y),text,size:Math.min(unit*size,w*span/width)/grow,
      weight,face:serif?'serif':undefined,tone})
  }
  function path(id,points,a=.61,pen='line',tone='ink') {
    out.push({id,t:'line',at:points.map(([x,y])=>at(x,y)),w:pen,tone,a})
  }
  function zone(index,x,y,width,height,name) {
    hits.push({index,x:pic.x+x*w,y:pic.y+y*h,w:width*w,h:height*h,label:'Hear '+name})
  }
  function bead(i,x,y,hide=false,j=partIndex(cols[i],part)??cols[i].mark,hot=true) {
    const c=cols[i],name=hide?'?':c.names[j]
    const role=hide?'tone':roleAt(page,c,j,P.homePc())
    const id=idFor(i,j,c.mark)
    pieces.push(K.piece(id,at(x,y),role,name,{solid:hot && selected===i,midi:c.notes[j]}))
  }
  const cap=t=>label('caption',.5,.902,t,1.06,.91)
  const active=i=>seen && selected===i?'colour':'ink'
  const n=cols.length
  const contour=(values,height)=>{
    const a=Math.min(...values),b=Math.max(...values)
    return i=>height*((a+b)/2-values[i])/Math.max(b-a,3)
  }
  if (word==='ostinato'||word==='ground') {
    const figure=word==='ostinato', half=n/2, span=.79/n
    const x=i=>.133+span*(i+.5)+(i>=half?.052:0)
    const top=contour(cols.map(c=>c.notes[1]),.115)
    const low=contour(cols.map(c=>c.notes[0]),.108)
    const split=.133+span*half+.026
    path('bar',[[split,.072],[split,.775]],.6)
    for (const j of [1,0]) {
      const y=j?.30:.616, title=j?'Top':'Bass'
      label('part'+j,.071,y,title,1.02,.114)
      zone(20+j,.067,y,.124,.325,title)
      const hear=j===1?'top':'bass'
      const step=figure&&!j?half:1
      const u=i=>x(i)+(step-1)*span/2
      const v=i=>y+(!seen && i>=half?0:(j?top(i):low(i)))
      for (let i=0;i<n;i+=step) {
        const hidden=!seen && i>=half
        const highlight=part==='all'?j===cols[i].mark:part===hear
        if (i%half) path('line'+j+i,[[u(i-step),v(i-step)],[u(i),v(i)]],highlight?.82:.40)
        if (step>1) path('hold'+i,[[x(i)-span*.26,v(i)],[x(i+step-1)+span*.26,v(i)]],.8)
        const key=j===cols[i].mark?i:8+i
        const chosen=selected>=i && selected<i+step
        bead(i,u(i),v(i),hidden,j,highlight)
        if (highlight && chosen) pieces.at(-1).solid=true
        label('lineNote'+key,u(i),v(i)+(j?-.133:.123),hidden?'?':cols[i].names[j],1.08,
          span*.89,true,highlight && chosen && seen?'colour':'ink')
      }
    }
    for (const [i,c] of cols.entries()) zone(i,x(i),.43,span,.78,seen?c.names.join(' and '):'pair '+(i+1))
    cap(seen?(figure?'The same figure over both bass notes':page.caption):'Listen for the part that repeats')
  } else if (word==='rhythm-changes') {
    // The form is a locator. The two sounds below it are isolated
    // comparisons on a single root, not a performance of the form.
    for (let i=0;i<4;i++) {
      const x=.17+.22*i, b=i===2
      const text=seen?(b?'B':'A'):'?'
      label('section'+i,x,.133,text,1.12,.125,false,seen && b?'colour':'ink')
      path('sectionRule'+i,[[x-.098,.229],[x+.098,.229]],.8,b&&seen?'firm':'line',seen&&b?'colour':'ink')
      if (seen) zone(b?12:10+i,x,.14,.211,.215,b?'bridge colour':'A section colour')
    }
    const xs=[.301,.699]
    path('thirds',[[xs[0],.574],[.465,.574],[.535,seen?.493:.574],[xs[1],seen?.493:.574]],.75)
    for (const [i,c] of cols.entries()) {
      label('chord'+i,xs[i],.366,c.title,1.32,.29)
      bead(i,xs[i],i&&seen?.493:.574,!seen && !!i)
      label('third'+i,xs[i],.724,seen||!i?c.detail:'?',1.21,.22,true,active(i))
      zone(i,xs[i],.535,.385,.535,c.title)
    }
    cap(seen?page.caption:'Listen for one moving note')
  } else {
    const gospel=word==='gospel', vamp=word==='vamp', nash=word==='nashville'
    const span=.925/n, x=i=>.5+(i-(n-1)/2)*span
    const walk=contour(cols.map(c=>c.notes[0]),.211)
    const y=i=>.431+(gospel&&seen?walk(i):0)
    for (const [i,c] of cols.entries()) {
      const hide=!seen && (vamp?i>=2:gospel?i===focus:false)
      const hiddenDetail=!seen && (word==='chord-function'||gospel||vamp||i===focus)
      const title=nash?c.detail:c.title
      const ink=nash?c.title:c.detail
      if (i) path('join'+i,[[x(i-1),y(i-1)],[x(i),y(i)]],.69)
      label('title'+i,x(i),.151,hide?'?':title,1.55,span*.88)
      bead(i,x(i),y(i),hide||!seen&&nash&&i===focus)
      label('detail'+i,x(i),.68,hiddenDetail?'?':ink,1.3,span*.89,true,active(i))
      zone(i,x(i),.43,span*.97,.72,seen?c.title:'chord '+(i+1))
    }
    if (vamp) {
      path('split',[[.5,.075],[.5,.763]],.58,'fine')
      if (seen) {
        const a=x(0),b=x(n-1)
        path('round',[[b,.769],[b,.812],[a,.812],[a,.749]],.72)
        path('arrow',[[a-.011,.779],[a,.749],[a+.011,.779]],.82)
      }
    }
    if (seen && !vamp) {
      const u=x(selected),d=Math.min(.067,span*.29)
      path('under',[[u-d,.79],[u+d,.79]],.88,'firm','colour')
    }
    cap(seen?page.caption:{
      'roman-numerals':'Read each chord from its root',
      nashville:'1 is '+cols[0].title+' major',
      'chord-function':'Sing where you want to land',
      vamp:'Listen for the return',
      gospel:'Follow the bass'
    }[word])
  }
  return {out,pieces,hits}
}
