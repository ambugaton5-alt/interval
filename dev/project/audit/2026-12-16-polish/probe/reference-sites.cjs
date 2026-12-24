const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({channel:'chrome',args:['--mute-audio']});
try{for(const [url,actions] of [
['https://www.guitar-harmony.com/en/tools/guitar-scales',['Minor','Dorian','Major','CAGED']],
['https://www.fretwork.studio/',['CAGED','Scales','Chords','Minor','Intervals']],
['https://auralfret.com/',['Jazz','ii–V–I','C Major','Chords']],
['https://rontersound.com/audio-tools-for-musicians/interactive-guitar-fretboard/',['C','Intervals','Octaves','G']],
['https://www.musicca.com/metronome',['START','STOP','Tap tempo']],
['https://www.namigroove.com/en/tools/tuner/',['Metronome','6/8','Start','Stop']]
]){
const p=await b.newPage({viewport:{width:412,height:749},hasTouch:true,isMobile:true,permissions:[],serviceWorkers:'block',acceptDownloads:false});p.setDefaultTimeout(1900);
try{await p.goto(url,{waitUntil:'domcontentloaded',timeout:13000});await p.waitForTimeout(1700);
const read=async()=>console.log((await p.locator('body').innerText()).replace(/\s+/g,' ').slice(0,490));
console.log(url);await read()
for(let name of actions){
 let t=p.getByText(name,{exact:true}).or(p.getByTitle(name,{exact:true})).or(p.getByRole('button',{name,exact:true})).filter({visible:true}).first()
 if(await t.count()){try{await t.tap();console.log('tapped',name);await p.waitForTimeout(350)}catch{console.log('unreached',name)}}
}
await read()
}catch(e){console.log(e.message.slice(0,180))}
await p.close()}
}finally{await b.close()}
})()
