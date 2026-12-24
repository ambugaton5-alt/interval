require('./browser.cjs')(async({open,save})=>{
const d=[];
for(let theme of ['light','dark']){
 const p=await open(1366,768,theme); await p.go('fretboard/shapes?box=all&tones=roles&chord=0',1050);
 if(!await p.evaluate(()=>!!window.IVFbExport))await p.addScriptTag({url:'fb-export.js'});
 for(let chord of [3,4,0]){
 await p.locator('[data-k="at-chord-'+chord+'"]:visible').first().click();await p.waitForTimeout(900)
 let info=await p.evaluate(()=>{
 const board=document.querySelector('.iv-at-neck svg.udf-neck');
 const label=e=>e?.getAttribute('aria-label');
 const read=svg=>[...new Set([...svg.querySelectorAll('.udf-n:is(.s-dia,.s-sq,.s-hex)')].map(n=>{
 const shape=n.querySelector('.udf-n-shape');return [n.getAttribute('class'),n.textContent,label(n),getComputedStyle(shape).fill||shape.getAttribute('fill'),[...n.children].map(e=>e.getAttribute('class')).join(' ')].join(' | ')}))];
 const file=new DOMParser().parseFromString(IVFbExport.exportFolioSvg().svgText,'image/svg+xml');
 return {text:document.body.innerText.slice(0,780),choice:document.querySelector('.iv-at-chord[aria-checked=true]')?.textContent,live:read(board),saved:read(file),svgLabel:label(board),cells:[...board.querySelectorAll('[aria-label]')].map(label).filter(s=>/home|root|colour|tonic|C[0-9]/i.test(s)).slice(0,12)}
 });
 info.tree=(await p.locator('.iv-at-neck').first().ariaSnapshot()).slice(0,900);d.push({theme,chord,...info});save('marks',d)
 if(!chord)await p.shot('root-home-'+theme)
 }
 await p.close()
}
})
