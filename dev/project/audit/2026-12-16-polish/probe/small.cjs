require('./browser.cjs')(async({open,save})=>{
let d={}
for(let act of ['calliper','compare','tuner']){
const p=await open();p.setDefaultTimeout(22000);await p.go('fretboard/shapes',1000);p.setDefaultTimeout(4200)
try{
if(act==='tuner'){await p.locator('[data-k=tuner]:visible').first().tap();await p.getByText('Options',{exact:true}).filter({visible:true}).first().tap();await p.locator('[data-k=tuner-a4-next]:visible').tap()}
else{
await p.getByText('Tools',{exact:true}).filter({visible:true}).last().tap();
await p.locator('[data-k="at-nb-more:fb-'+act+'"]:visible').first().tap();
await p.waitForTimeout(800)
if(act==='calliper')for(let fret of [0,3]){let r=await p.locator('.iv-at-neck .udf-cell[data-s="1"][data-f="'+fret+'"]').first().boundingBox();await p.touchscreen.tap(r.x+r.width/2,r.y+r.height/2);await p.waitForTimeout(450)}
}
}catch(e){d[act+'Err']=e.message.slice(0,300)}
await p.waitForTimeout(410);d[act]=(await p.locator('body').innerText()).slice(-1140);await p.shot('proof-'+act);save('small',d);await p.close()
}
})
