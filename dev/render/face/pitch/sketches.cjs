// Three plates on the actual print surface. With serve.mjs running,
// node pitch/sketches.cjs /tmp/pitch-sketches.png
const {chromium}=require(process.env.PW||'playwright')
const {writeFileSync}=require('node:fs')
const studies=['Sharp','Frequency','Register']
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
    function wave(x,y,w,h,cycles,hot) {
      path(Array.from({length:113},(_,i)=>[x+w*i/112,y-h*Math.sin(2*Math.PI*cycles*i/112)]),hot)
    }
    function rail(x,y,w,n) {
      path([[x,y],[x+w,y]])
      for(let j=0;j<=n;j++)path([[x+j*w/n,y-.05],[x+j*w/n,y+.05]])
    }
    const sharp=row==='Sharp', freq=row==='Frequency'
    const a=sharp?'F':freq?'A3':'Low E minor',b=sharp?'F♯':freq?'A4':'High E minor'
    const caption=sharp?'One fret higher':freq?'Twice as fast':'Every voice up an octave'
    const notes=['E','B','G']
    function print(i,x,y,w) {
      if(sharp) {
        rail(x,y,w,4)
        dot(x+w*(1+i)/4,y,i?'F♯':'F',i?'colour':'tone',!!i)
      } else if(freq) {
        wave(x,y,w,.106,2+2*i,!!i)
        dot(x,y,'A',i?'colour':'tone',!!i)
      } else {
        for (let j=0;j<3;j++) {
          const u=x+j*w/2
          if(j)path([[u-w/2,y+.066*(2-j)],[u,y+.066*(1-j)]],!!i)
          dot(u,y+.066*(1-j),notes[j],j===0?'root':i&&j===2?'colour':'tone',!!i&&j===2)
          text(u,y+.18,notes[j]+(2+i+Number(j===2)),.061)
        }
      }
    }
    if(way===0) {
      for (const i of [0,1]) {
        const x=.258+.484*i
        text(x,.156,i?b:a,.10)
        print(i,x-.166,.46,.332)
        if(freq)text(x,.698,i?'440 Hz':'220 Hz')
        if(sharp)text(x,.698,i?'Fret 2':'Fret 1')
      }
      path([[.5,.11],[.5,.73]])
      text(.5,.865,caption)
    } else if(way===1) {
      for(const i of [0,1]) {
        const y=.223+i*.381
        text(.152,y,i?b:a)
        print(i,.324,y,.456)
        if(freq)text(.89,y,i?'440 Hz':'220 Hz')
        if(sharp)text(.89,y,i?'Fret 2':'Fret 1')
      }
      text(.5,.911,caption,.08)
    } else {
      text(.5,.139,caption,.096)
      if(sharp) {
        rail(.13,.526,.74,4)
        dot(.315,.526,'F'); dot(.5,.526,'F♯','colour',true)
        text(.315,.768,'Fret 1');text(.5,.768,'Fret 2')
        path([[.315,.4],[.315,.33],[.5,.33],[.5,.4]],true)
      } else if(freq) {
        wave(.119,.49,.762,.17,2,false);wave(.119,.49,.762,.17,4,true)
        text(.295,.827,'A3   220 Hz');text(.705,.827,'A4   440 Hz',.083,'colour')
      } else {
        for(const i of [0,1])for(const j of [0,1,2]){
          const x=.117+i*.44+j*.126,y=.53+(1-j)*.103
          if(!i)path([[x,y],[x+.44,y]])
          dot(x,y,notes[j],!j?'root':i&&j===2?'colour':'tone',!!i&&j===2)
        }
        text(.245,.851,a);text(.69,.851,b)
      }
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
        g.fillText(['A   Side by side','B   Aligned rows','C   Shared line'][b]+'     /     '+['Sharp','Frequency','Register'][a],x,y+22)
        g.drawImage(im,x,y+36,576,216)
      }
      return c.toDataURL().split(',')[1]
    },images)
    writeFileSync(process.argv[2],Buffer.from(data,'base64'))
  }finally{await b.close()}
})()
