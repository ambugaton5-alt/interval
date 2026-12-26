// With serve.mjs running. Make a sheet of nine trials at the real print scale.
// Usage: node chord/sketches.cjs /path/outside/repo.png
const { chromium } = require(process.env.PW || 'playwright')
const { writeFileSync } = require('node:fs')
const studies = [
  ['Sixth chord','C','C6',['C3','E3','G3'],['C3','E3','G3','A3'],3,'Add A'],
  ['Drop 2','Cmaj7','Cmaj7/G',['C4','E4','G4','B4'],['G3','C4','E4','B4'],0,'G down an octave'],
  ['Arpeggio','Together','One by one',['C3','E3','G3'],['C3','E3','G3'],1,'Same notes']
]
async function trial({row, way}) {
  const {sizes} = await import('/dev/render/face/signs.js')
  const [,first,last,A,B,focus,verb] = row
  if (stage.ex) stage.closeIdea()
  stage.showIdea('ruler',{tonic:'C',scale:'major'})
  const e=stage.ex
  function diagram(g) {
    const {pic:p,k} = g, out=[], pieces=[]
    const at=(u,v)=>[g.back(p.x+u*p.w),g.up(p.y+v*p.h)]
    const text=(x,y,str,h=.063)=>out.push({t:'text',p:at(x,y),size:p.h*h/k/sizes(k).k,
      text:str,face:'serif',weight:550})
    function draw(x,y,a,b,hot=false) {
      out.push({t:'line',at:[at(x,y),at(a,b)],w:hot?'firm':'line',arrow:hot,tone:hot?'colour':'ink',a:hot?1:.48})
    }
    function tile(n,x,y,hot) {
      const role=hot?'colour':n[0]==='C'?'root':'tone'
      pieces.push({s:15,f:pieces.length,p:at(x,y),solid:!!hot,role,label:n[0],midi:60})
    }
    const place = (side,i) => {
      const notes = side?B:A, n=notes[i]
      if (way===0) return [.28+side*.44,.83-i*.184]
      if (way===1) return [.35+i*.15,.32+side*.38]
      return [.24+side*.52+(i-(notes.length-1)/2)*.08,.79-('CEGAB'.indexOf(n[0])*.095)]
    }
    for (const [side, notes] of [A,B].entries()) {
      const x=way===1?.16:way===2?.24+side*.52:.28+side*.44
      text(x,way===1?.32+side*.38:.115,side?last:first,.09)
      notes.forEach((n,i)=>{
        const [a,b]=place(side,i), hit=side && focus===i
        tile(n,a,b,hit)
        if (way===0) text(a+(side?.09:-.09),b,n)
        if (way===1) text(a,b+.13,n,.052)
        if (way===2) draw(a,.31,a,.88)
        if (way<2 && side) {
          const j=A.findIndex(q=>q[0]===n[0])
          draw(...(j<0?(way?[a,.5]:[.53,b]):place(0,j)),a,b,!!hit)
        }
        if (way===2 && i) draw(...place(side,i-1),a,b,!!hit)
      })
    }
    text(.5,way===1?.1:.94,verb)
    return {pieces,out}
  }
  e.loose=g=>diagram(g).pieces
  e.drawn=g=>diagram(g).out
  e.draw=(g,svg)=>svg.replaceChildren()
  stage.change({labels:'notes'},'back')
  await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
  return stage.M.idea.pic
}
;(async()=>{
  const b=await chromium.launch()
  try {
    const page=await b.newPage({viewport:{width:1720,height:900},reducedMotion:'reduce'})
    await page.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?flat&mute&day')
    await page.waitForFunction(()=>window.stage?.words&&stage.catalogue&&stage.library)
    await page.evaluate(()=>document.fonts.ready)
    const images=[]
    for (const way of [0,1,2]) for (const row of studies) {
      const {x,y,w,h}=await page.evaluate(trial,{row,way})
      images.push((await page.screenshot({clip:{x,y,width:w,height:h}})).toString('base64'))
    }
    const data=await page.evaluate(async imgs=>{
      const c=document.createElement('canvas')
      c.width=1800;c.height=875
      const g=c.getContext('2d')
      g.fillStyle='#f8f5ec';g.fillRect(0,0,c.width,c.height)
      g.imageSmoothingQuality='high'
      for (const [i,src] of imgs.entries()) {
        const a=i%3,b=Math.floor(i/3),x=18+a*594,y=18+b*281
        const im=new Image(); im.src='data:image/png;base64,'+src; await im.decode()
        g.fillStyle='#27241f';g.font='600 20px system-ui'
        g.fillText(['A   Pitch stacks','B   Note rows','C   Strings'][b]+'     /     '+['Sixth chord','Drop 2','Arpeggio'][a],x,y+22)
        g.drawImage(im,x,y+36,576,216)
      }
      return c.toDataURL().split(',')[1]
    },images)
    writeFileSync(process.argv[2],Buffer.from(data,'base64'))
  }finally{await b.close()}
})()
