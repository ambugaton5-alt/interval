import { sizes } from '../signs.js'
import { hz, waveform, fromBridge } from './listen.js'
import { frequency } from './music.js'

// A second name for the same pitch is still the same note. The new
// spelling or the new colour of the sound gets the focus, not a new pitch.
export function role(page,p,home) {
  if (p.midi%12===page.root) return 'root'
  if (p.midi%12===home) return 'home'
  if (['timbre','enharmonic'].includes(page.word)) return 'tone'
  return p.i===page.focus && (page.word!=='register'||p.j===page.columns[p.i].length-1)?'colour':'tone'
}

export function paper(g,P,K,{page,seen,selected,stringView}) {
  const {pic,k}=g,{w,h}=pic, pieces=[],out=[],hits=[]
  const {word,columns:c,focus}=page
  const unit=Math.min(h/12,w/38), grow=k*sizes(k).k
  const at=(x,y)=>[g.back(pic.x+x*w),g.up(pic.y+y*h)]
  function text(id,x,y,t,size=1.03,span=.3,serif=false,tone='ink',a=1) {
    const weight=serif?540:570
    const width=P.wide(t,weight+' 100px '+(serif?'FaceNews':'FaceSans')+', FaceAcc')/100
    out.push({id,t:'text',p:at(x,y),text:t,size:Math.min(unit*size,w*span/width)/grow,
      weight,face:serif?'serif':undefined,tone,a})
  }
  function path(id,points,tone='ink',a=.6,pen='line') {
    out.push({id,t:'line',at:points.map(([x,y])=>at(x,y)),w:pen,tone,a})
  }
  const rule=(id,x,y,u,v,a=.5)=>path(id,[[x,y],[u,v]],'ink',a,'fine')
  function hit(index,x,y,width,height,label) {
    hits.push({index,x:pic.x+w*x,y:pic.y+h*y,w:w*width,h:h*height,label})
  }
  function piece(p,x,y,hide=false) {
    const label=hide?'?':p.name, ink=hide?'tone':role(page,p,P.homePc())
    const raised=!seen && word==='chromatic'?0:selected
    pieces.push(K.piece(p.id,at(x,y),ink,label,{solid:p.id===raised,midi:p.midi}))
    hit(p.id,x,y,Math.max(32/w,13*k/w),Math.max(32/h,13*k/h),hide?'Hear this note':'Hear '+p.full)
  }
  const cap=(t)=>text('caption',.5,.898,t,1.07,.92,true)
  const row=i=>.239+.375*i
  const A=c[0][0], B=c[1]?.[0]
  const where=p=>p.stop?'Fret '+p.stop.f:'Out of reach'
  switch(word) {
    case 'frequency':
    case 'timbre': {
      const pure=word==='frequency'
      const duration=2/hz(A.midi)
      const string=!seen||stringView
      const left=.248,right=.756
      for (const [i,[p]] of c.entries()) {
        const y=row(i),tone=seen && pure && i?'colour':'ink'
        const name=pure?p.full:i?'Bridge':'Neck'
        const title=seen||pure?name:i?'Second':'First'
        text('side'+i,.101,y,title,1.37,.164,true)
        hit(20+i,.104,y,.17,.29,'Hear '+title)
        rule('axis'+i,left,y,right,y,.38)
        const cycles=duration*hz(p.midi)
        if (string) {
          // Compare lengths at constant tension, or the position of a
          // pluck on one unchanging length. The bridge is on the right.
          const start=pure && i?(left+right)/2:left
          const points=[[start,y],[right,y]]
          if (pure) {
            text('length'+i,(start+right)/2,y-.091,i?'Half length':'Full length',1,.277,true)
          } else {
            points.splice(1,0,[right-(right-left)*fromBridge[p.voice],y-.123])
            text('neck'+i,left+.04,y+.092,'Neck',.87,.125)
            text('bridge'+i,right-.041,y+.092,'Bridge',.87,.143)
          }
          path('string'+i,points,tone,1,'firm')
          for (const [j,x] of [start,right].entries())
            path('end'+i+j,[[x,y-.043],[x,y+.043]],tone,.88)
        } else {
          const line=Array.from({length:257},(_,j)=>[.248+.508*j/256,
            y-(pure?.117:.059)*waveform(p.voice,j*cycles/256)])
          path('wave'+i,line,tone,1,'firm')
        }
        piece(p,.211,y,!seen && !!i)
        text('hz'+i,.883,y,!seen&&pure&&i?'? Hz':frequency(p.midi),1.07,.197,false,tone)
        hit(22+i,.516,y,.533,.28,'Play '+title)
      }
      if (!string) rule('mid',.502,.091,.502,.768,.29)
      cap(string?(pure?'Same string, same tension':'One string, two places to pluck'):
        pure?'Two cycles and four in the same time':'Same pitch, different wave shapes')
      break
    }
    case 'register': {
      for (const [i,group] of c.entries()) {
        const y=row(seen?1-i:i),title=i?'Higher':'Lower'
        text('side'+i,.124,y,seen?title:i?'Second':'First',1.24,.207,true)
        hit(20+i,.127,y,.23,.29,'Hear the '+(i?'second':'first')+' group')
        const x=j=>group.length===1?.57:.301+.565*j/(group.length-1)
        const span=group.at(-1).midi-group[0].midi
        const step=Math.min(.01,.16/(span||1))
        const v=j=>y+(!seen&&i?0:step*(group[0].midi+span/2-group[j].midi))
        for (const [j,p] of group.entries()) {
          if (j) rule('line'+p.id,x(j-1),v(j-1),x(j),v(j),.68)
          piece(p,x(j),v(j),!seen && !!i)
          if (seen || !i) text('note'+p.id,x(j)+.055,v(j)-.061,p.full,1.05,.12,true)
        }
      }
      cap(seen?'Every voice up one octave':'Compare the gaps between voices')
      break
    }
    case 'sharp':
    case 'flat':
    case 'natural':
    case 'enharmonic': {
      const same=word==='enharmonic', span=B.midi-A.midi
      const desc=span<0
      const x=i=>.27+.111*i
      const start=same?2:desc?3:1
      for (const [i,[p]] of c.entries()) {
        const y=row(i),hide=!seen && (same||!!i)
        const t=hide?'?':p.name+(word==='natural' && i?'♮':'')
        text('letter'+i,.118,y,t,1.62,.185,true,seen&&i&&!same?'colour':'ink')
        if (same && page.keys) text('key'+i,.118,y+.122,page.keys[i]+' major',.82,.186)
        hit(20+i,.118,y,.206,.29,'Play '+(hide?'note '+(i+1):t))
        if (hide && !same) {
          piece(p,x(2),y,true)
          rule('left',x(0),y,x(1.55),y,.42)
          rule('right',x(2.45),y,x(4),y,.42)
        } else {
          rule('string'+i,x(0),y,x(4),y,.77)
          for (let j=0;j<=4;j++) rule('tick'+i+j,x(j),y-.062,x(j),y+.062)
          piece(p,x(start+i*span),y,hide)
        }
        text('fret'+i,.86,y,hide?'Listen':where(p),1.07,.21,true)
      }
      if (seen) {
        const u=x(start),v=x(start+span)
        path('move',[[u,.32],[u,.416],[v,.416],[v,.53]],same?'ink':'colour',.85)
      }
      cap(!seen?'Play the first note, then the second':same?'Two spellings, one pitch':
        (desc?'Down':'Up')+' one half step')
      break
    }
    case 'accidental': {
      const names=c.map(([p])=>p.name),letter=A.name[0]
      text('written',.135,row(0),'Written',1.21,.224,true)
      text('sounded',.135,row(1),'Sounding',1.21,.224,true)
      rule('bar',.704,.095,.704,.757,.9)
      rule('writing',.264,.429,.947,.429,.34)
      for (const [i,[p]] of c.entries()) {
        const x=[.32,.565,.847][i]
        text('sign'+i,x,row(0),i?letter:letter+(A.name.slice(1)||'♮'),1.52,.18,true)
        piece(p,x,row(1),!seen&&!!i)
        text('heard'+i,x,row(1)+.125,seen||!i?names[i]:'?',1.08,.153,true,
          i===focus&&seen?'colour':'ink')
      }
      if (seen) path('carry',[[.32,.329],[.32,.373],[.565,.373],[.565,.329]],'colour',1)
      cap(seen?'The bar line restores the key':'Where does the sign stop?')
      break
    }
    case 'octave-number': {
      const edge=c[2][0].midi-A.midi<12
      const x=i=>.163+.337*i
      for (const [i,[p]] of c.entries()) {
        const hide=!seen && i>0
        const n=hide?p.name+'?':p.full
        text('oct'+i,x(i),.207,n,1.58,.235,true,i===focus&&seen?'colour':'ink')
        hit(20+i,x(i),.209,.241,.24,'Play '+n)
        if (i) {
          rule('step'+i,x(i-1),.473,x(i),.473)
          if (seen) text('gap'+i,x(i)-.1685,.394,'+'+(p.midi-c[i-1][0].midi),.88,.135)
        }
        piece(p,x(i),.473,hide)
        text('sound'+i,x(i),.682,hide?'Listen':frequency(p.midi),1.09,.283)
      }
      cap(!seen?'Listen for the change of height':edge?'A new number starts at C':'Twelve frets to the next octave')
      break
    }
    default: {
      const letter=word==='note-name', grip=page.grip
      const d=Math.abs(c.at(-1)[0].midi-A.midi)
      const count=grip?c.length-1:d
      const x=i=>count?.074+.852*i/count:.5
      const y=.48
      text('heading',.5,.145,grip?'Notes in the grip':letter?'One turn through the letters':
        seen?'Every half step':'One octave',1.38,.88,true)
      rule('line',x(0),y,x(count),y,.76)
      if (seen&&!grip) for (let j=0;j<=count;j++) rule('tick'+j,x(j),y-.047,x(j),y+.047)
      for (const [i,[p]] of c.entries()) {
        const pos=grip?i:Math.abs(p.midi-A.midi),u=x(pos)
        const hide=!seen && !!i && i!==c.length-1
        if (!seen && !letter && hide) continue
        piece(p,u,y,hide)
        if (!hide) text('pitch'+i,u,.663,grip?p.full:p.name,1.13,.83/Math.max(1,count),true)
        if (seen && letter && i && !grip && Math.abs(p.midi-c[i-1][0].midi)===1) {
          path('gap'+i,[[x(pos-1),.38],[x(pos-1),.327],[u,.327],[u,.38]],'colour',1)
        }
      }
      cap(!seen?(letter?'Play from left to right':'How many half steps fit between them?'):grip?'From the lowest pitch to the highest':letter?
        'The short gaps are one fret wide':d+' half steps')
    }
  }
  return {out,pieces,hits}
}
