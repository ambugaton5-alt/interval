import {sizes} from '../signs.js'

// Horizontal distance here is pitch. Every fret takes the same space. The
// lower rows change address without moving the pitch a hair to either side.
export function print(g, P, {route, names, last, focus, folded, hints, title, number}) {
  const {pic:{x,y,w,h}, k}=g
  const ink=[], hits=[], unit=Math.min(h/16,w/47), grow=sizes(k).k
  const pos=(a,b)=>[g.back(g.flip(x+w*a)),g.up(y+h*b)]
  const at=i=>.17+.065*i
  function word(id,text,a,b,size,width,tone='ink',serif=false) {
    const weight=serif?500:600, family=serif?'FaceNews':'FaceSans'
    const span=P.wide(text,weight+' 100px '+family+', FaceAcc')/100
    ink.push({id,t:'text',text,weight,p:pos(a,b),tone,face:serif?'serif':undefined,
      size:Math.min(size*unit,width*w/span)/(k*grow)})
  }
  function rule(id,a,b,c,d,strength=1,tone='ink',pen='line') {
    ink.push({id,t:'line',at:[pos(a,b),pos(c,d)],a:strength,tone,w:pen})
  }
  if(!route) {
    word('limit',title,.5,.38,2.1,.8,'home',true)
    word('capo','This scale won’t fit on one string.',.5,.62,1.2,.88)
    return {ink,hits}
  }
  const {straight,box}=route
  const steps=straight.map(q=>q.f-straight[0].f)
  const axis=folded?.325:.57
  const mark=folded?.205:.435
  const tone=i=>i===0||i===7?'home':focus===i?'colour':'ink'
  if(!folded) word('title',title,.5,.122,1.7,.89,'ink',true)
  word('string','String '+number(straight[0]),.084,axis,.93,.13)
  rule('rail',at(0),axis,at(12),axis,.48)
  for(let j=0;j<=12;j++) {
    const i=steps.indexOf(j), played=i>=0&&i<=last
    const r=played?.035:.017
    rule('tick'+j,at(j),axis-r,at(j),axis+r,played?1:.48,played?tone(i):'ink',played?'firm':'line')
  }
  for(let i=0;i<8;i++) {
    const a=at(steps[i])
    if(i<=last) {
      const top=mark-.073, bottom=folded?.96:.76
      hits.push({x:g.pic.x+(g.dir<0?1-a:a)*w,y:y+(top+bottom)*h/2,w:w*.064,h:h*(bottom-top),
        index:i,label:'Hear '+names[i]+', string '+number(folded?box[i]:straight[i])+', fret '+(folded?box[i]:straight[i]).f})
      word('pitch'+i,names[i],a,mark,1.56,.058,tone(i),true)
      word('fret'+i,String(straight[i].f),a,axis+.097,.85,.058,tone(i))
      ink.push({t:'dot',id:'stop'+i,tone:tone(i),p:pos(a,axis),r:unit*(focus===i?.29:.17)/k})
    }
    if(!i || (i>last && !hints)) continue
    const prev=at(steps[i-1]), half=steps[i]-steps[i-1]===1
    const b=mark-(folded?.067:.088), on=i===last+1
    ink.push({t:'line',id:'step'+i,at:[pos(prev,b),pos((a+prev)/2,b-.115),pos(a,b)],
      smooth:true,w:half?'bold':'line',tone:on?'colour':'ink',a:i<=last||on?1:.45})
    if(!folded) word('gap'+i,half?'½':'1',(prev+a)/2,b-.115,.9,.05,on?'colour':'ink')
  }
  if(!folded) {
    const key=hints||last===7?'1   Whole step, two frets      ·      ½   Half step, one fret':'One mark for each fret'
    word('key',key,.5,.877,.98,.89)
    return {ink,hits}
  }

  const rows=[...new Set(box.map(p=>p.s))]
  const row=s=>.51+(.444/rows.length)*(rows.indexOf(s)+.5)
  for(const s of rows) {
    const b=row(s)
    word('boxString'+s,'String '+number({s}),.084,b,.85,.13)
    // Lift the rule around each printed fret.
    let left=.148
    box.forEach((p,i)=>{
      if(p.s!==s) return
      const a=at(steps[i])
      if(a-.022>left+.001) rule('boxRow'+i,left,b,a-.022,b,.35,'ink','hair')
      left=a+.022
      rule('boxJoin'+i,a,axis+.16,a,b-.05,focus===i?1:.38,tone(i),'hair')
      word('boxFret'+i,String(p.f),a,b,.92,.04,tone(i))
    })
    if(left<.971) rule('boxEnd'+s,left,b,.972,b,.35,'ink','hair')
  }
  return {ink,hits}
}
