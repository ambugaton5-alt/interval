const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
 try{for(const url of ['https://sandymusiclab.com/tools/circle-of-fifths/','https://triads-guitar.com/progression-builder-app','https://www.fachords.com/circle-of-fifths-tool/']){
 const p=await b.newPage({viewport:{width:412,height:749},hasTouch:true,isMobile:true,permissions:[],serviceWorkers:'block',acceptDownloads:false});
 try{await p.goto(url,{waitUntil:'domcontentloaded',timeout:17000});await p.waitForTimeout(1500);
 const read=()=>p.evaluate(()=>[document.body.innerText.slice(0,430),Array.from(document.querySelectorAll('button,select,[role=button]')).filter(x=>x.getClientRects().length).slice(0,45).map(x=>x.getAttribute('aria-label')||x.innerText?.slice(0,28)||x.title)]);
 console.log(url,await read())
 }catch(e){console.log(e.message)}
 await p.close()}
 }finally{await b.close()}
})()
