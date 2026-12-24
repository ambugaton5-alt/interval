require('./browser.cjs')(async({open,save})=>{
let results={};
for(let [name,route,...actions] of [
 ['pulse','practice','tool-pulse','pulse-metre:6/8','pulse-plus','pulse-go','pulse-go'],
 ['tune','practice','tuner','tuner-a4-next','tuner-a4-prev','.ivtn-start'],
 ['ear','practice','tool-tune','tuner-str-next','.ivtn-play','.ivtn-keep'],
 ['measure','fretboard/shapes','@Measure two notes'],
 ['scales','fretboard/shapes','@Compare scales'],
 ['chord','fretboard/chords','fb-chord-4','fbx-inv-1st','fbx-morph-min'],
 ['boxes','fretboard/boxes','at-sheet-mode:close','at-sheet-mode:join','at-join-C'],
 ['string','fretboard/string','lc-string:3','ln-hear-string'],
 ['interval','fretboard/intervals','ig-m3','ig-hear','ig-together','ig-dir:-1'],
 ['guide','fretboard/guide','lc-prog:turn','ln-hear-lines'],
 ['inversions','fretboard/chords?cv=voices','vl-set:DGB','vl-play','vl-continue'],
 ['build','fretboard/build','b-next','b-play','b-reset']
]){
let p=await open(),r=results[name]=[];p.setDefaultTimeout(18000);
try{
if(name==='tune')await p.addInitScript(()=>Object.defineProperty(navigator,'mediaDevices',{value:undefined}));
await p.go(route,850);p.setDefaultTimeout(2600);
for(let a of actions){
if(a.startsWith('@')){
await p.getByText('Tools',{exact:true}).last().tap();await p.waitForTimeout(500);
r.push(await p.evaluate(()=>document.body.innerText.slice(-770)))
await p.getByText(a.slice(1),{exact:true}).first().tap()
}else await p.locator((a.startsWith('.')?a:'[data-k="'+a+'"]')+':visible').first().tap()
await p.waitForTimeout(a.includes('hear')||a==='pulse-go'?1500:520)
r.push([a,await p.evaluate(()=>[location.hash,document.body.innerText.slice(-900),heard.slice(-8)])])
}
await p.shot('action-'+name)
}catch(e){r.push(e.message.slice(0,260));await p.shot('state-'+name)}
save('follow',results);await p.close()
}
})
