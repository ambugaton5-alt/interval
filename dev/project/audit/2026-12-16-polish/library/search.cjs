module.exports=async open=>{
const {go,p,hit,k,rest,shot,write}=await open()
await go('stand','[data-k=find]');await hit('find')
for(const q of ['routine','practice','buzzing']){
 await k('find-input').fill(q);await rest(600)
 await shot('query-'+q)
 await k('find-input').press('Enter');await rest(1300)
 await shot('result-'+q)
 write({q,route:await p.evaluate(()=>location.hash),buzz:(await p.locator('body').innerText()).match(/.{0,35}buzz.{0,35}/gi)})
 if(q!=='buzzing')await hit('find')
}
await go('library?tab=reference','[data-k=lib-q]');await k('lib-q').fill('buzzing');await rest(710)
await shot('library-buzz');await k('lib-q').press('Enter');await rest(1100);await shot('article-buzz')
write({article:await p.evaluate(()=>location.hash),buzz:(await p.locator('body').innerText()).match(/.{0,35}buzz.{0,35}/gi)})
}
