// Three plates on the actual print surface. With serve.mjs running,
// node harmony/sketches.cjs /tmp/harmony-sketches.png
const {chromium}=require(process.env.PW||'playwright')
const {writeFileSync}=require('node:fs')
const studies=['Roman numerals','Ostinato','Gospel harmony']
async function trial({row,way}) {
  const {sizes}=await import('/dev/render/face/signs.js')
  if (stage.ex) stage.closeIdea()
  stage.showIdea('ruler',{tonic:'C',scale:'major'})
  const e=stage.ex
  function diagram(g) {
    const {pic:p,k}=g, out=[],pieces=[]
    const at=(x,y)=>[g.back(p.x+x*p.w),g.up(p.y+y*p.h)]
    function text(x,y,t,h=.083,ink='ink',serif=true) {
      out.push({t:'text',p:at(x,y),size:p.h*h/k/sizes(k).k,text:t,face:serif?'serif':undefined,tone:ink,weight:540})
    }
    function path(points,hot=false) {
      out.push({t:'line',at:points.map(([x,y])=>at(x,y)),w:hot?'firm':'line',tone:hot?'colour':'ink',a:hot?1:.66})
    }
    function dot(x,y,label,role='tone',solid=false) {
      pieces.push({s:15,f:pieces.length,role,p:at(x,y),solid,label,midi:60,degree:'',name:label,dim:false})
    }
    const scores={
      'Roman numerals':[['C','Am','F','G'],['I','vi','IV','V'],['G','Em','C','D'],'Where is the minor chord?',1],
      'Ostinato':[['E','G','E','E','G','E'],['C','','','A','',''],['E','G','E','E','G','E'],'The top repeats as the bass moves',3],
      'Gospel harmony':[['F','F♯°7','C/G'],['F','F♯','G'],['F','','C/G'],'A half step on either side',1]
    }
    const [names,details,other,caption,focus]=scores[row]
    const figure=row==='Ostinato', roman=row==='Roman numerals',n=names.length
    const role=i=>names[i]==='C'?'home':i===focus&&!roman?'colour':figure?'tone':'root'
    const note=i=>roman?names[i][0]:figure?names[i]:details[i]
    const x=i=>.133+.734*i/(n-1)
    const y=i=>.43+(figure?(names[i]==='G'?-.09:.04):roman?0:(1-i)*.084)
    if(way===0) {
      for(let i=0;i<n;i++) {
        if(i)path([[x(i-1),y(i-1)],[x(i),y(i)]],i===focus)
        text(x(i),.15,names[i],.118)
        dot(x(i),y(i),note(i),role(i),i===focus)
        text(x(i),.69,details[i],.102,i===focus?'colour':'ink')
      }
      if(figure)path([[.5,.11],[.5,.75]])
      text(.5,.906,caption,.071)
    } else if(way===1) {
      for(let i=0;i<n;i++) {
        const u=x(i)
        text(u,.136,names[i],.105)
        path([[u,.255],[u,.65]])
        dot(u,.455,note(i),role(i),i===focus)
        text(u,.745,other[i]||'—',.105)
        if(!figure || details[i])text(u,.913,details[i],.067,i===focus?'colour':'ink')
      }
    } else {
      const i=figure?0:focus-1,j=focus
      for(const [k,u] of [[i,.26],[j,.74]]) {
        text(u,.195,names[k],.15)
        dot(u,.442,note(k),role(k),k===focus)
        text(u,.658,details[k],.107)
      }
      path([[.26,.442],[.74,.442]],true)
      text(.5,.874,caption,.08)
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
        g.fillText(['A   Chart','B   Two passes','C   One change'][b]+'     /     '+['Roman numerals','Ostinato','Gospel harmony'][a],x,y+22)
        g.drawImage(im,x,y+36,576,216)
      }
      return c.toDataURL().split(',')[1]
    },images)
    writeFileSync(process.argv[2],Buffer.from(data,'base64'))
  }finally{await b.close()}
})()
