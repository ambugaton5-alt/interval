require('./browser.cjs')(async({open,save})=>{
const d={keys:[]},p=await open();await p.go('fretboard/keys');
const click=k=>p.locator(k+':visible').first().click(),wait=n=>p.waitForTimeout(n),change=r=>p.evaluate(r=>{location.hash=r},r);
for(let i=1;i<=12;i++){
await click('[data-cf-step="1"]');await wait(290);
let from=await p.evaluate(()=>[document.querySelector('.iv-cf-title').innerText,interval.context.get().tonic,document.querySelector('.iv-cf-diff').innerText]);await click('[data-cf-neck]');await p.waitForSelector('.iv-at:visible');await wait(300);
d.keys.push({from,to:await p.evaluate(()=>[location.hash,interval.context.get().tonic,document.body.innerText.slice(0,152)])});save('links',d);await change('/fretboard/keys')
}
await change('/jam');await click('[data-k="jam-mode:write"]');await wait(500);const snap=()=>p.evaluate(()=>JSON.stringify(IVJam.snapshot().song));
let orig=await snap();await click('[data-k=jam-circle]');await wait(800);d.chart=await p.locator('.ivj-cfpop').innerText();await p.shot('live');
await click('.ivj-cfpop [data-cf-idx="11"][data-cf-ring=outer]');await wait(400);d.proposed=await p.locator('.ivj-cfpop').innerText();await p.keyboard.press('Escape');await wait(600);
d.cancel=[await p.locator('.ivj-cfpop:visible').count(),orig===await snap()];save('links',d);
await change('/practice/find-note?level=1');await wait(1200);d.old=[p.url().split('#')[1],await p.locator('[data-k=pr-showme]').count(),(await p.locator('body').innerText()).slice(0,150)];save('links',d);
await p.evaluate(()=>interval.context.set({instrument:'ukulele',tuning:'ukuleleHighG'}));await change('/library/u04');await click('[data-k=fig-play-u04-am-f]');await wait(6700);d.uke=await p.evaluate(()=>[interval.context.get(),heard.slice(-9)]);save('links',d)
})
