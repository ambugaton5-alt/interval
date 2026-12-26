const {chromium}=require(process.env.PW||'playwright')
const assert=require('node:assert/strict')
;(async()=>{
  const b=await chromium.launch({executablePath:process.env.CHROME,args:['--mute-audio']})
  try{
    const p=await b.newPage()
    await p.addInitScript(()=>localStorage.setItem('interval-resume',JSON.stringify({
      v:1,page:{v:1,id:'target',term:'target-note',seen:true,picked:1,tonic:'G',scale:'major',top:0}})))
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41761)+'/stage.html?flat')
    await p.waitForFunction(()=>window.stage?.ex || window.stage?.ui.panel)
    assert.deepEqual(await p.evaluate(()=>[stage.ex?.id,stage.ex?.o?.term,stage.going()]),['line','target-note',null])
    console.log('Saved target-note picture reopened silently on One note.')
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
