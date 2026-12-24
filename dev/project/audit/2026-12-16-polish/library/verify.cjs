module.exports=async open=>{
const {go,p,hit,k,rest,shot,write}=await open()
p.setDefaultTimeout(16000)
const mid=async node=>{await node.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));await rest(200)}
for(const [path,fn] of Object.entries({
 guide:async()=>{
 await go('library/B04','[data-k=lib-back]')
 write({guide:await p.locator('.iv-prose').innerText(),controls:await p.locator('.iv-prose :is(button,a,[role=button])').evaluateAll(a=>a.map(e=>e.innerText||e.ariaLabel))})
 await mid(p.getByText(/Press Start and listen/).first());await shot('start')
 await hit('tool-pl-B04-EmandAm-tempo-prev')
 await hit('tool-pl-B04-EmandAm-play');await shot('lesson-play')
 await hit('tool-pl-B04-EmandAm-play')
 },
 reference:async()=>{
 await go('library?tab=reference','[data-k=lib-q]');await k('lib-q').fill('');await rest()
 await hit('lib-t-theory');await shot('theory')
 await hit('lib-tab:lessons');await shot('guides')
 await hit('lib-tab:reference');await hit('tess-open');await shot('tess')
 await hit('tess-play');await hit('tess-omit');await shot('tess-omit');await hit('tess-close')
 },
 term:async()=>{
 await go('library/terms?q=tritone','[data-term=tritone]')
 await p.locator('[data-term=tritone]:visible').first().tap();await rest();await shot('definition')
 await p.getByText('Hear it',{exact:true}).locator('visible=true').first().tap({timeout:2000}).catch(async()=>await p.getByRole('button',{name:/Hear it/}).first().tap({timeout:2000}))
 await rest();await shot('hear-term');await p.goBack();await rest()
 },
 backup:async()=>{
 await go('library/B04','[data-k=stand-pin-here]');await hit('stand-pin-here');await hit('nav-stand');await hit('settings');await hit('set-cat-data')
 const [f]=await Promise.all([p.waitForEvent('download'),hit('data-backup')])
 const file=await f.path();await p.locator('[data-k=data-verify-in]').setInputFiles(file);await rest()
 write({verified:await k('data-said').innerText()})
 await k('data-restore').locator('summary').tap()
 await k('data-paste').fill('{"partial":true}');await rest()
 write({rejected:await k('data-found').innerText(),disabled:await k('data-restore-go').isDisabled()})
 await p.locator('[data-k=data-file-in]').setInputFiles(file);await rest();write({preview:await k('data-found').innerText()})
 await mid(k('data-restore-go'));await shot('verify')
 await hit('set-close');await go('library/B04');await hit('stand-pin-here');await hit('nav-stand');await shot('unpinned',false)
 await hit('settings');await hit('set-cat-data')
 if(!await k('data-restore-go').count())await k('data-restore').locator('summary').tap()
 await p.locator('[data-k=data-file-in]').setInputFiles(file);await rest()
 await k('data-restore-go').tap();await rest(2500);await shot('restored')
 },
 find:async()=>{
 await go('stand','[data-k=find]');await hit('find')
 for(const [q,s] of [['practice','practice'],['practise','practise'],['major to minor','target'],['chord changes','changes'],['click','click'],['song','song'],['practice chord changes','practicechanges']]){
 await k('find-input').fill(q);await rest(550);write({query:q,results:await p.locator('#iv-find-list').innerText()});await shot('find-'+s,['practice','target','practise'].includes(s))}
 await k('find-input').fill('practice');await k('find-input').press('Enter');await rest(1200);await shot('wrong-tool')
 }
})){try{await fn()}catch(e){console.log(path,e.message);write({path,error:e.message});await p.keyboard.press('Escape');await p.reload().catch(()=>{})}}
}
