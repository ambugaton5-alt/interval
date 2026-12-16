// Self-contained diagram renderer for this mockup. Physical order runs left to right.
const svgNS='http://www.w3.org/2000/svg';
const pitches=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','B♭','B'];
const pickName=(key,idx,fret,chord)=>{
 const pc=(instruments[key].midi[idx]+fret)%12;
 return pc===3&&chord==='Cm'?'E♭':pitches[pc];
};
function seqFor(key,study){
 const inst=instruments[key];
 return study.seq?study.seq.split(' ').map((pair,index)=>{
   const [name,d='4']=pair.split(':');
   return {index,name,beats:+d,frets:[...inst.shapes[name]].map(x=>x==='x'?-1:+x)};
 }):[];
}
function gradient(id,colors){
 return '<radialGradient id="'+id+'" cx="36%" cy="23%" r="82%">'+colors.map((c,i)=>'<stop offset="'+[0,.29,.77,1][i]+'" stop-color="'+c+'"/>').join('')+'</radialGradient>';
}
function stone(id,x,y,name,root){
 return '<g class="piece '+(root?'tonic':'')+'" transform="translate('+x+' '+y+')">'+
   (root?'<rect class="disc" width="24" height="24" x="-12" y="-12" rx="5" transform="rotate(45)"':'<circle class="disc" r="14"')+
   ' fill="url(#'+id+(root?'root':'stone')+')" stroke="#26190e" stroke-opacity=".42" stroke-width="1.2"/>'+
   '<path d="M-9 -6 Q-5 -12 1 -11" fill="none" stroke="white" stroke-opacity=".45" stroke-width="1.3" stroke-linecap="round"/>'+
   '<text text-anchor="middle" y="4.9" fill="#fffaf5" font-size="'+(name.length>1?'13':'15')+'" font-weight="670">'+name+'</text></g>';
}
function chart(key,item,focus){
 const {name,index,frets,beats}=item, id='ch'+index, n=frets.length;
 const wide=n===6,dx=wide?35:43, left=wide?36:41;
 const start=key==='triad'?1:0,rows=key==='triad'?5:4;
 const W=left*2+dx*(n-1),H=241,nut=45,h=172/rows,bottom=nut+rows*h;
 let body='<defs>'+gradient(id+'stone',['#715f55','#40352e','#191512','#392d28'])+
   gradient(id+'root',['#698dec','#2857a9','#112e69','#2d4176'])+'</defs>';
 for(let j=0;j<=rows;j++){
   const y=nut+j*h;
   body+='<path d="M'+(left-4)+' '+y+'h'+(W-2*left+8)+'" stroke="'+(!j&&!start?'#38312a':'#847563')+'" stroke-width="'+(!j&&!start?5:1)+'"/>';
   if(j)body+='<text x="'+(left-27)+'" y="'+(y-h*.5+4)+'" fill="#645949" font-size="13" text-anchor="middle">'+(start+j)+'</text>';
 }
 frets.forEach((f,i)=>{
   const x=left+i*dx,y=f>0?nut+(f-start-.5)*h:20,from=f>0?nut+(f-start)*h:nut;
   const pitch=f<0?'×':pickName(key,i,f,name),root=name.slice(0,1)===pitch;
   const weight=(1.95-i/(n-1)).toFixed(2),letter=instruments[key].open[i];
   const hint=f<0?'Skip '+letter:letter+' string, '+(f?'fret '+f:'open')+', '+pitch;
   body+='<g class="wire'+(f<0?' excluded':'')+'" data-s="'+i+'" '+(f<0?'':'role="button" tabindex="0" aria-label="'+hint+'"')+'><title>'+hint+'</title>'+
   '<path class="fibre" d="M'+x+' '+nut+'V'+bottom+'" stroke="#403932" fill="none" stroke-width="'+weight+'" data-x="'+x+'" data-top="'+from+'" data-w="'+weight+'"/>'+
   (f>0?stone(id,x,y,pitch,root):
    f===0&&root?'<rect class="hollow openRoot" x="'+(x-6.4)+'" y="15.6" width="12.8" height="12.8" rx="1.8" transform="rotate(45 '+x+' 22)" stroke="#204a9c" stroke-width="2.4" fill="none"/>':f===0?'<circle class="hollow" cx="'+x+'" cy="22" r="6.6" stroke="#493f30" stroke-width="1.9" fill="none"/>':'<text class="open" x="'+x+'" y="26" text-anchor="middle" font-size="18" font-weight="600" fill="'+(f<0?'#695849':'#322a24')+'">'+(f===0?'○':pitch)+'</text>')+
   '<text x="'+x+'" y="236" text-anchor="middle" font-size="14" fill="'+(focus===i?'#ac321c':'#53483d')+'" font-weight="640">'+letter+'</text>'+
   (focus===i?'<circle cx="'+(x-11)+'" cy="231" r="2.5" fill="#ba361d"/>':'')+
   '<rect class="hit" x="'+(x-dx*.5)+'" width="'+dx+'" height="241" fill="transparent"/></g>';
 });
 return '<div class="chart'+(index===0?' shown':'')+'" data-chart="'+index+'"><button data-chord="'+index+'" class="chord" aria-label="Hear '+name+', '+frets.map(f=>f<0?'skip':f===0?'open':f).join(' ')+'"><span>'+name+'</span>'+icon('sound',16)+'</button>'+
 '<svg class="neck" viewBox="0 0 '+W+' '+H+'" xmlns="'+svgNS+'" aria-label="'+name+' chord, from '+instruments[key].open.join(' ')+'">'+body+'</svg>'+
 '<div class="beats" aria-label="'+beats+' beats">'+Array.from({length:beats},()=>'<i></i>').join('')+'</div></div>';
}
// Held 12 fps drawings. The stop and the end of the printed string stay put.
const strokes=new Map(), reduced=matchMedia('(prefers-reduced-motion: reduce)');
function endStroke(g){
 const p=g.querySelector('.fibre');
 if(p&&p.hasAttribute('data-rest')){p.setAttribute('d',p.dataset.rest);p.removeAttribute('fill-opacity');p.setAttribute('stroke','#403932');p.setAttribute('fill','none')}
 g.classList.remove('lit');strokes.delete(g);
}
function lightString(g,time,vel,duration,ss){
 if(!g)return;
 const p=g.querySelector('.fibre');
 if(!p.hasAttribute('data-rest'))p.dataset.rest=p.getAttribute('d');
 strokes.set(g,{p,time,vel,duration,ss,old:-1});g.classList.add('lit');
}
function updateInk(t){
 for(const [g,r] of strokes){
   const dt=t-r.time;
   if(dt>r.duration||!g.isConnected){endStroke(g);continue}
   const n=Math.floor(dt*12);
   if(n===r.old||reduced.matches)continue;
   r.old=n;
   const {p,ss}=r,x=+p.dataset.x,top=+p.dataset.top,sw=+p.dataset.w;
   const length=217-top,step=n*(1.57+.145*ss);
   if(length<10)continue;
   const a=Math.exp(-dt*(1.5+.09*ss))*Math.min(1,(r.duration-dt)*5);
   const A=Math.min(length*.105,6+sw*2)*Math.sqrt(r.vel/.8)*a;
   const l=[],h=[],pi=Math.PI;
   for(let j=0;j<=40;j++){
     const u=j/40,s=Math.sin(pi*u),q=Math.exp(-n*.235);
     const v=x+A*(.91*Math.cos(step)*s-.32*q*Math.cos(2*step+.54)*Math.sin(2*pi*u)+.13*q*Math.cos(3*step+.3)*Math.sin(3*pi*u)+.017*s*Math.sin(j+n));
     const w=.5*sw+.95*s*a*(.75+.23*Math.cos(step-.3)),y=(top+length*u).toFixed(1);
     l.push((v-w).toFixed(2)+','+y);h.push((v+w).toFixed(2)+','+y);
   }
   p.setAttribute('fill','#403932');p.setAttribute('stroke','none');
   p.setAttribute('d','M'+(x-sw/2)+' 45V'+top+'L'+l.join(' ')+' '+h.reverse().join(' ')+'L'+(x+sw/2)+' 45Z');
 }
}
