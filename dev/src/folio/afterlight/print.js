// Keep the same positions as the SVG. A protected or unsupported text run
// stays with its vector owner. Never read a hidden tspan via textContent.
function printText(el){
  if(el.childElementCount || !el.textContent || el.rotate.baseVal.numberOfItems) return;
  const value=name=>{
    const list=el[name].baseVal;
    return list.numberOfItems===0 ? 0 : list.numberOfItems===1 ? list[0].value : NaN;
  };
  const x=value('x')+value('dx'), y=value('y')+value('dy');
  if(Number.isFinite(x+y)) return [x,y,el.textContent];
}

// Called on the clone, after the standalone writer copies resolved colours.
// Renderer suppression is a filter, while author visibility and hidden
// answers are semantic. Test the latter all the way up the original tree.
window.IntervalStaticInk=(svg,clone)=>{
  const src=svg.querySelectorAll('*'), copy=clone.querySelectorAll('*');
  if(copy.length!==src.length) throw Error('Static ink geometry mismatch');
  for(let i=0;i<src.length;i++){
    const n=src[i],d=copy[i],c=getComputedStyle(n);
    if(n.matches('.udf-string') && n.style.visibility==='hidden' && svg.querySelector('.fw-bend-ink')){
      d.style.removeProperty('visibility'); d.removeAttribute('display');
    }else if(c.display==='none' || c.visibility!=='visible' || +c.opacity===0){
      d.remove();
      continue;
    }
    if(n.matches('g') && +c.opacity<1)d.setAttribute('opacity',c.opacity);
    if(n.hasAttribute('data-sheet-ink'))d.removeAttribute('data-sheet-ink');
    if(n.matches('.udf-n')){
      d.classList.remove('fo-lit','is-sounding','is-air','m-in','fw-spring');
      d.removeAttribute('data-glaze');
      d.style.removeProperty('translate');
    }
  }
  clone.querySelectorAll('.m-was,.m-lab,.fw-l-lamps,.fw-bend-ink,.fw-visit,.fb-bend-lock,.udf-l-cells,.udf-l-cursor').forEach(n=>n.remove());
};
