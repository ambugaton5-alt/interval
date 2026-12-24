module.exports=async open=>{
const {go,p,hit,k,rest,shot,write}=await open()
const mid=async node=>{await node.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await rest(200)}
for(const [path,fn] of Object.entries({
 guide:async()=>{
 await go('library/B04','[data-k=lib-toc]')
 await p.getByText(/Press Start and listen/).first().evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await rest();await shot('start')
 write({guide:await p.locator('.iv-prose').innerText(),controls:await p.locator('.iv-prose :is(button,a,[role=button])').evaluateAll(a=>a.map(e=>e.innerText||e.ariaLabel))})
 await hit('tool-pl-B04-EmandAm-tempo-prev')
 await hit('tool-pl-B04-EmandAm-play');await shot('lesson-play')
 await hit('tool-pl-B04-EmandAm-play')
 },
 song:async()=>{
 await go('library/BTS-CREEP','[data-k="lab-play-creep-ch2-combinator"]')
 await hit('lab-mxa-creep-ch2-combinator:B');await hit('lab-mxb-creep-ch2-combinator:Cm')
 await mid(k('lab-play-creep-ch2-combinator'));await hit('lab-play-creep-ch2-combinator');await shot('creep')
 await hit('lab-s-creep-ch3-isolator:upper-only');await mid(k('lab-play-creep-ch3-isolator'));await hit('lab-play-creep-ch3-isolator');await shot('isolator')
 },
 skills:async()=>{
 await go('library/E08?s=borrowed-chords','[data-k=song-creep]')
 await mid(k('song-creep'));await shot('skill')
 await p.context().setOffline(true)
 try{await hit('song-creep');await shot('skill-offline')}finally{await p.context().setOffline(false)}
 },
 terms:async()=>{
 await go('library/terms?q=tritone','[data-term=tritone]')
 await p.locator('[data-term=tritone]:visible').first().tap();await rest();await shot('tritone')
 await p.goBack();await rest();await shot('terms-back',false)
 },
 reference:async()=>{
 await go('library','[data-k=lib-t-theory]')
 await hit('lib-t-theory');await shot('theory')
 await hit('lib-tab:lessons');await shot('guides')
 await hit('lib-tab:reference');await hit('tess-open');await shot('tess')
 },
 chords:async()=>{
 await go('library/chords/Fm','[data-k=ch-hear]')
 await hit('ch-hear');await hit('ch-fam-triad');await shot('triad')
 await mid(k('ch-compare'));await shot('compare-link');await hit('ch-compare');await shot('compare-fm')
 },
 home:async()=>{
 await go('library/B04','[data-k=stand-pin-here]')
 await hit('stand-pin-here');await hit('nav-stand');await shot('pin')
 await p.reload();await rest(1150);await shot('returned')
 await p.locator('.iv-sth-pins [data-pin]:not([data-pin=""]):visible').first().tap();await rest();await shot('pinned-guide',false)
 },
 find:async()=>{
 await go('stand','[data-k=find]')
 await hit('find')
 for(const [q,s] of [['Fm','fm'],['F minor','f-minor'],['minor iv','minor-iv'],['practise chord changes','practise'],['practice','practice'],['songs by skill','skills'],['Creep','creep'],['buzzing','buzz'],['stand','stand']]){
 await k('find-input').fill(q);await rest(430);write({query:q,results:await p.locator('#iv-find-list').innerText()});await shot('find-'+s,['fm','minor-iv','skills','creep'].includes(s))}
 await k('find-input').fill('Fm');await k('find-input').press('Enter');await rest();await shot('found',false)
 await p.goBack();await rest();await hit('find');write({restored:await k('find-input').inputValue()});await p.keyboard.press('Escape');await rest()
 },
 settings:async()=>{
 await go('stand','[data-k=settings]');await hit('settings')
 await k('set-search').fill('text size');await rest();await shot('settings')
 await p.keyboard.press('Escape');await rest()
 await hit('set-cat-data');await shot('data')
 await k('data-restore').locator('summary').tap()
 await k('data-paste').fill('{"partial":true}');await rest()
 await hit('set-cat-sound');await hit('set-cat-data')
 write({draft:await k('data-paste').inputValue()});await mid(k('data-paste'));await shot('restore')
 await hit('set-close')
 },
 practice:async()=>{
 await go('stand','[data-k=stand-practice]');await hit('stand-practice');await hit('study-improvise');await shot('improvise')
 await hit('study-transfer');await hit('ending-minor');await shot('transfer');await p.reload();await rest(1300);await shot('practice-return',false)
 }
})){try{await fn()}catch(e){console.log(path,e.message);write({path,error:e.message});await p.keyboard.press('Escape');await p.reload().catch(()=>{})}}
}
