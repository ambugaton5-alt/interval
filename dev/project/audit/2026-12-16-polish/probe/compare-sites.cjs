const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try{for(const url of ['https://joinmyjam.com/backing-tracks','https://www.musicca.com/metronome','https://www.musicca.com/guitar','https://tuneguitar.app/','https://fretflip.com/']){
const p=await b.newPage({viewport:{width:412,height:749},hasTouch:true,isMobile:true,permissions:[],serviceWorkers:'block',acceptDownloads:false});p.setDefaultTimeout(2000);
try{await p.goto(url,{waitUntil:'domcontentloaded',timeout:17000});await p.waitForTimeout(1500);
const read=async()=>console.log((await p.locator('body').innerText()).replace(/\s+/g,' ').slice(0,420));
console.log(url);await read()
const choices=url.includes('joinmy')?['Pop Axis','Play','Stop']:url.includes('metronome')?['6/8','Start','Stop']:url.includes('musicca')?['Mark','Play']:url.includes('tuneguitar')?['A2','D3']:['Show Notes or Degrees','Show CAGED shape positions']
for(let name of choices){
 let t=p.getByText(name,{exact:true}).or(p.getByTitle(name,{exact:true})).or(p.getByRole('button',{name,exact:true})).filter({visible:true}).first()
 if(await t.count()){await t.tap();console.log('tapped',name);await p.waitForTimeout(700)}
}
await read()
}catch(e){console.log(e.message.slice(0,190))}
await p.close()}
}finally{await b.close()}
})()
