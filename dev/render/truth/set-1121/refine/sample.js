const marks=['C','G','E','B♭'].map((label,i)=>({label,x:18+36*i,y:24,type:[0,2,1,1.25][i],M:13,glass:true,fill:true}));
window.eligible1121=()=>true;
const stage=get('stage');
let s={host:{matches:()=>true},cv:stage,glass:stage.firstChild,marks,W:144,H:48,cw:1440,ch:480,dpr:10,unit:1,cvSig:0};
const scenes=[{...s},s];
for(const scene of scenes)scene.glass={after:c=>{scene.canvas=c;stage.appendChild(c)}};
const buttons=[...get('keys').children];
let lit=-1,started=false;
function canvas(){
  const c=document.createElement('canvas');c.width=s.cw;c.height=s.ch;
  const ctx=c.getContext('2d');ctx.scale(10,10);return ctx;
}
function render(){
  started=true;
  const first=document.querySelector('input[name=sample]:checked')?.value==='old';
  s=scenes[first?0:1];
  const active=s;
  get('start').hidden=true;
  s.night=value('theme')==='dark';
  s.cvSig++;
  const mask=canvas(),paper=canvas();
  paper.fillStyle=s.night?'#aa9985':'#45372a';
  paper.globalAlpha=.74;
  for(let j=0;j<6;j++)paper.fillRect(0,9+6*j,144,.24);
  paper.globalAlpha=.28;
  for(let j=0;j<4;j++)paper.fillRect(18+36*j,5,.17,38);
  mask.fillStyle='black';mask.fillRect(0,0,144,48);
  mask.fillStyle='white';mask.textAlign='center';mask.textBaseline='middle';
  marks.forEach((m,i)=>{
    mask.font='bold '+(i===3?14.5:16)+'px Arial';
    if(i===3){
      mask.fillText('B',m.x-2.65,24.9);
      mask.font='bold 13.5px "Segoe UI Symbol"';
      mask.fillText('♭',m.x+5.05,23.35);
    }else mask.fillText(m.label,m.x,24.9,18.5);
    buttons[i].setAttribute('aria-pressed',String(i===lit));
  });
  s.mask1121=mask.canvas;s.print1121=paper.canvas;
  s.faces=lit<0?[]:[{k:marks[lit],I:.82,lift:4.5}];
  (first?window.firstTrace1121:window.trace1121)(s);
  const id=s.cvSig;
  function status(){
    if(s!==active||id!==s.cvSig)return;
    if(s.canvas?.style.display==='block')for(const scene of scenes){
      if(scene.canvas)scene.canvas.style.visibility=s===scene?'visible':'hidden';
    }
    get('message').textContent=window.traceError?'WebGL2 unavailable. Showing the saved study.':s.traceReport.spp+' / 96 samples per pixel';
    if(window.traceError){
      stage.querySelectorAll('canvas').forEach(c=>c.remove());
      document.querySelectorAll('input[name=sample]').forEach(el=>el.disabled=true);
      buttons.forEach(el=>{el.disabled=true;el.setAttribute('aria-pressed','false')});
    }
    if(!window.traceError&&!s.traceReport.done)requestAnimationFrame(status);
  }
  status();
}
stage.onclick=e=>{
  const r=stage.getBoundingClientRect();
  buttons[Math.floor(4*(e.clientX-r.left)/r.width)]?.click();
};
buttons.forEach((el,i)=>el.onclick=()=>{lit=i===lit?-1:i;render()});
document.querySelectorAll('input[name=sample]').forEach(el=>el.onchange=()=>render());
document.querySelectorAll('input[name=theme]').forEach(el=>el.addEventListener("change",()=>{if(started)render()}));
