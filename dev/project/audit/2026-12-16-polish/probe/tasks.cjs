const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{for(const url of ['https://sandymusiclab.com/tools/circle-of-fifths/','https://triads-guitar.com/progression-builder-app','https://www.fachords.com/circle-of-fifths-tool/']){
 const p=await b.newPage({viewport:{width:412,height:749},hasTouch:true,isMobile:true,permissions:[],serviceWorkers:'block',acceptDownloads:false});
 try{await p.goto(url,{waitUntil:'domcontentloaded',timeout:20000});await p.waitForTimeout(1600);p.setDefaultTimeout(4200);
 const read=async()=>console.log((await p.locator('body').innerText()).replace(/\s+/g,' ').slice(0,1010));
 const tap=async s=>{await p.getByText(s,{exact:true}).first().click();await p.waitForTimeout(600)};
 console.log(url)
 if(url.includes('sandy')){await p.getByRole('button',{name:/G major, 1 sharp/}).first().press('Enter');await tap('Hear the scale');await read();await tap('Progressions');await read();await tap('Capo helper');await read()}
 if(url.includes('triads')){await tap('No thanks');for(let s of ['F','G','C'])await tap(s);await read();await p.getByRole('button',{name:'Undo',exact:true}).click();await read()}
 if(url.includes('fachords')){await tap('Fifth →');await tap('Triads');await read();await tap('← Fourth');await read()}
 }catch(e){console.log(e.message.slice(0,360))}
 await p.close()}
 }finally{await b.close()}
})()
