// Render three ways to count the same three sounds on the real paper.
// With serve.mjs running, node distance/sketches.cjs /tmp/distances.png
const {chromium}=require(process.env.PW || 'playwright')
const {writeFileSync}=require('node:fs')
const studies=[
  ['Augmented fifth','C D E F G♯',[0,2,4,5,8]],
  ['Minor third','C D E♭',[0,2,3]],
  ['Major tenth','C D E F G A B C D E',[0,2,4,5,7,9,11,12,14,16]]
]
async function trial({row,way}) {
  const {sizes}=await import('/dev/render/face/signs.js')
  if(stage.ex) stage.closeIdea()
  stage.showIdea('ruler',{tonic:'C',scale:'major'})
  const e=stage.ex, [name,str,offset]=row, names=str.split(' '), n=offset.at(-1)
  function diagram(g) {
    const {pic:p,k}=g, out=[],pieces=[]
    const at=(x,y)=>[g.back(p.x+x*p.w),g.up(p.y+y*p.h)]
    function text(x,y,t,h=.078,ink='ink') {
      out.push({t:'text',p:at(x,y),size:p.h*h/k/sizes(k).k,text:t,face:'serif',tone:ink,weight:560})
    }
    function path(points,tone='ink') {
      out.push({t:'line',at:points.map(([x,y])=>at(x,y)),w:'line',tone,a:.74})
    }
    function dot(x,y,j) {
      pieces.push({s:15,f:j,role:j?'colour':'home',p:at(x,y),solid:!!j,label:j?names.at(-1):'C',
        midi:48+(j?n:0),degree:'',name:names[j?names.length-1:0],dim:false})
    }
    const span=u=>.11+.78*u
    text(.5,.105,name,.094)
    if(way===0) {
      text(.5,.268,names.length+' letters')
      path([[.11,.42],[.89,.42]])
      names.forEach((t,i)=>{
        const x=span(i/(names.length-1))
        if(!i||i===names.length-1)dot(x,.42,Number(i>0))
        else text(x,.36,t,.066)
        path([[x,.42],[x,.46]])
      })
      path([[.11,.71],[.89,.71]])
      for(let j=0;j<=n;j++){
        const x=span(j/n)
        path([[x,.66],[x,.75]])
        text(x,.59,String(j),.06)
      }
      text(.5,.87,n+' half steps')
    } else if(way===1) {
      path([[.11,.51],[.89,.51]])
      for(let j=0;j<=n;j++){
        const x=span(j/n)
        if(!j||j===n)dot(x,.51,Number(j>0))
        else path([[x,.45],[x,.57]])
        if(offset.includes(j))text(x,.32,names[offset.indexOf(j)])
        text(x,.68,String(j),.07)
      }
      text(.5,.88,names.length+' letters   ·   '+n+' half steps')
    } else {
      const arc=(u,a)=>[span(u),.51+a*.23*Math.sin(Math.PI*u)]
      for(const sign of [-1,1])path(Array.from({length:41},(_,i)=>arc(i/40,sign)),sign===1?'colour':'ink')
      names.forEach((t,i)=>{const [x,y]=arc(i/(names.length-1),-1);text(x,y-.078,t,.068)})
      for(let j=0;j<=n;j++){const [x,y]=arc(j/n,1);text(x,y+.081,String(j),.063)}
      dot(.11,.51,0);dot(.89,.51,1)
      text(.5,.51,names.length+' letters   ·   '+n+' half steps')
    }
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
        g.fillText(['A   Two rulers','B   One ruler','C   Two arcs'][b]+'     /     '+['Fifth','Minor third','Compound'][a],x,y+22)
        g.drawImage(im,x,y+36,576,216)
      }
      return c.toDataURL().split(',')[1]
    },images)
    writeFileSync(process.argv[2],Buffer.from(data,'base64'))
  }finally{await b.close()}
})()
