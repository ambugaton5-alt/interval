// A slow, reversible physical occlusion study on the real Shapes board.
// Animate only the marker. The Folio live pass follows its current position.
function crossing(manual=false) {
  const svg=document.querySelector('.iv-at-neck .udf-scroller svg.udf-neck');
  if(!svg || svg.querySelector('.ink-crossing'))return;
  const note=svg.querySelector('.udf-n[data-id="0:3"]');
  const cell=svg.querySelector('.udf-cell[data-s="0"][data-f="2"]');
  if(!note || !cell) return;
  const bb=cell.getBBox(), {x,y}=note.__xy, dx=bb.x+bb.width/2-x;
  const line=document.createElementNS(svg.namespaceURI,'g');
  line.setAttribute('class','ink-crossing fb-fb2-layer');
  line.setAttribute('aria-hidden','true');
  const rule=document.createElementNS(svg.namespaceURI,'path');
  const mid=x+dx/2;
  rule.setAttribute('d','M'+(mid-10)+' '+(y-25)+' L'+(mid+10)+' '+(y+25));
  rule.setAttribute('stroke','var(--iv-accent)');
  rule.setAttribute('stroke-linecap','round');
  rule.setAttribute('stroke-width','3');
  rule.setAttribute('fill','none');
  line.appendChild(rule);
  svg.querySelector('.udf-l-strings').appendChild(line);
  const motion=note.animate([{translate:'0px 0px'},{translate:dx+'px 0px'}],
    {duration:1800,fill:'both',iterations:manual?1:2,direction:'alternate',easing:'ease-in-out'});
  if(manual) {
    motion.pause(); motion.currentTime=0;
    window.inkMotion={motion,line,rule,note};
    const r=svg.getBoundingClientRect(), origin=svg.closest('.udf-scroller').getBoundingClientRect();
    const pt=new DOMPoint(mid,y).matrixTransform(svg.getScreenCTM());
    return {x:pt.x-Math.floor(origin.left),y:pt.y-Math.floor(origin.top),u:pt.x-r.left,v:pt.y-r.top};
  }
  motion.onfinish=()=>{motion.cancel();line.remove()};
}
module.exports={crossing};
