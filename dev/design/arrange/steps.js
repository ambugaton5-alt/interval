// A stroke has a single intent (add, remove or accent), determined by its
// first step. Don't change a score or take an undo slot until release.
let stroke=null;
const drumCell=target=>target?.closest?.('button.step');
function selectStep(el){
  el.closest('.drum-grid')?.querySelectorAll('button.step[tabindex="0"]').forEach(b=>b.tabIndex=-1);
  el.tabIndex=0;
}
document.addEventListener('focusin',e=>{
  const b=drumCell(e.target);if(b)selectStep(b);
});
function navigateGrid(e){
  const cell=drumCell(e.target);
  if(!cell)return false;
  const rows=$$('.kit-row:not(.counts)');
  const row=cell.closest('.kit-row');
  const y=rows.indexOf(row),x=[...row.querySelectorAll('button.step')].indexOf(cell);
  const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],Home:[-32,0],End:[32,0]}[e.key];
  if(!dir)return false;
  const next=rows[clamp(y+dir[1],0,rows.length-1)].querySelectorAll('button.step');
  next[clamp(x+dir[0],0,next.length-1)].focus();
  return true;
}
function newHit(old,accent){
  return accent?(old===2?1:2):old?0:1;
}
function paintCell(el){
  if(stroke.painted.has(el))return;
  stroke.painted.add(el);
  el.classList.remove('v0','v1','v2');
  el.classList.add('v'+stroke.value,'is-painting');
  el.innerHTML=stroke.value===2?accentMark:'';
}
document.addEventListener('pointerdown',e=>{
  const start=drumCell(e.target);
  if(!start||e.button!==0||!e.isPrimary||e.pointerType==='touch')return;
  const old=start.classList.contains('v2')?2:start.classList.contains('v1')?1:0;
  stroke={id:e.pointerId,start,last:start,painted:new Set(),value:newHit(old,ui.accent||e.shiftKey)};
});
document.addEventListener('pointermove',e=>{
  if(!stroke||stroke.id!==e.pointerId||!stroke.start.isConnected)return;
  const el=drumCell(document.elementFromPoint(e.clientX,e.clientY));
  if(!el||el===stroke.last)return;
  const prev=stroke.last;
  if(el.dataset.lane===prev.dataset.lane){
    const a=+prev.dataset.step,b=+el.dataset.step;
    for(const cell of el.closest('.kit-row').querySelectorAll('button.step')){
      if(+cell.dataset.step>=Math.min(a,b)&&+cell.dataset.step<=Math.max(a,b))paintCell(cell);
    }
  }else{paintCell(prev);paintCell(el)}
  stroke.last=el;
});
function finishStroke(cancel=false){
  const state=stroke;stroke=null;
  if(!state?.painted.size||!state.start.isConnected)return;
  if(cancel){render();return}
  commit(()=>{
    const r=ui.fill?(selected().fill??=rhythm(song,'Custom',true)):current().beat;
    r.name='Custom';
    for(const el of state.painted){
      const [,lane,step]=el.dataset.do.split(':');
      r.rows[lane][step]=state.value;
    }
  });
  if(state.value)audio.tapDrum(state.last.dataset.lane);
}
document.addEventListener('pointerup',e=>{
  if(stroke?.id===e.pointerId)finishStroke();
});
document.addEventListener('pointercancel',()=>finishStroke(true));
window.addEventListener('blur',()=>finishStroke(true));
