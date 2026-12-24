const run=require('./browser.cjs');
const fs=require('fs');
const svg=(d,sw=1.75)=>'<svg class="iv-place-cut" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const fretboard='<rect x="3" y="5" width="18" height="14" rx="2" fill="var(--g-fill,none)"/><path d="M8 5.5v13M8 12h12.5" stroke="var(--g-cut,currentColor)"/><circle cx="14.5" cy="12" r="2.7" fill="var(--g-cut,currentColor)" stroke="none"/>';
const library='<path d="M12 6.5Q8.5 4 3 5v13q5.5-1 9 1.5 3.5-2.5 9-1.5V5q-5.5-1-9 1.5Z" fill="var(--g-fill,none)"/><path d="M12 6.5v13" stroke="var(--g-cut,currentColor)"/>';
const home='<path d="M3.5 10 12 3l8.5 7v8.5a2 2 0 0 1-2 2H5.5a2 2 0 0 1-2-2Z" fill="var(--g-fill,none)"/><path d="M9.5 20v-5a2.5 2.5 0 0 1 5 0v5" stroke="var(--g-cut,currentColor)" fill="var(--g-door,none)"/><path d="M9.5 20.5h5" stroke="var(--g-door,none)" stroke-width="2"/>';
const tools='<path d="M3 6.5h5m6 0h7M3 17.5h9m6 0h3"/><g fill="var(--g-fill,none)"><circle cx="11" cy="6.5" r="3"/><circle cx="15" cy="17.5" r="3"/></g>';
const tiles='<g fill="var(--g-fill,none)"><rect x="3.5" y="3.5" width="6.5" height="6.5" rx="1.5"/><circle cx="17.25" cy="6.75" r="3.3"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.5"/><rect x="14" y="14" width="6.5" height="6.5" rx="1.5"/></g>';
const jam='<path d="M9.5 16.5V6l10-2v10.5"/><path d="M9.5 6l10-2v3l-10 2Z" fill="currentColor" stroke="none"/><g fill="var(--g-fill,none)"><ellipse cx="6.4" cy="17.2" rx="3.2" ry="2.6" transform="rotate(-16 6.4 17.2)"/><ellipse cx="16.4" cy="15.2" rx="3.2" ry="2.6" transform="rotate(-16 16.4 15.2)"/></g>';
const pick='<path fill="var(--g-fill,none)" d="M12 3C6 3 3 5 3.4 9.1c.4 3.6 5.3 12 8.6 12s8.2-8.4 8.6-12C21 5 18 3 12 3Z"/><circle cx="12" cy="10" r="2.7" stroke="none" fill="var(--g-cut,currentColor)"/>';
const strings='<path d="M4 4v16" stroke-width="3"/><path d="M4 6h17M4 12h17M4 18h17"/><circle cx="14" cy="12" r="3.3" stroke="none" fill="currentColor"/>';
const books='<path d="M4 5v14M8 3v16M13 5l4 14M3 21h18"/>';
const pen=[fretboard,library,home,tiles,jam],bold=[strings,books,home,tiles,pick];fs.writeFileSync(__dirname+'/shapes.json',JSON.stringify({pen,bold}));
run(async(page,shot,browser)=>{
const p=await page('#/jam',false,390,844,2);
const rows=[];
for(let [i,set] of [null,pen,bold].entries()){
 if(set)await p.evaluate(arr=>document.querySelectorAll('.iv-nav .iv-ico').forEach((e,j)=>e.innerHTML=arr[j]),set.map(x=>svg(x,i===2?2.2:1.75)));
 const shots=[];
 for(const mode of ['light','dark']){
 await p.evaluate(mode=>{document.querySelector('.iv').dataset.theme=mode},mode);
 await p.waitForTimeout(140);
 const pos=await p.locator('.iv-rail').boundingBox();
 shots.push((await p.screenshot({clip:{x:0,y:Math.round(pos.y),width:390,height:Math.round(844-pos.y)}})).toString('base64'));
 }
 rows.push(shots);
}
await p.evaluate(rows=>{const z=document.createElement('section');z.id='review';z.style.cssText='position:fixed;left:0;top:0;width:390px;z-index:999999;background:#faf8f1;color:#231e1a;font:600 16px/1.4 var(--iv-sans,Arial);padding:0 0 20px';z.innerHTML=rows.map((a,i)=>'<div style="padding:19px 15px 9px;display:flex;gap:14px"><span style="opacity:.6">'+['A','B','C'][i]+'</span>'+['Current','Fine pen','Bold pen'][i]+'</div>'+a.map(x=>'<img style="display:block;width:100%" src="data:image/png;base64,'+x+'">').join('')).join('');document.querySelector('.iv').append(z)},rows);
await p.waitForTimeout(200);
await p.locator('#review').screenshot({path:__dirname+'/choices.png'});
});
