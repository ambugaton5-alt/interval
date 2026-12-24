'use strict';
// crop: the same eleven pieces as the first version. neck: the open strings to fret 12, laid out as the app lays them.
const px=8/33;
module.exports=(name)=>{
 if(name==='crop'){const s=require('../scene.cjs');return {...s,lit:7,ppm:28,seam:151,dots:[[329,201],[492,201],[646,201]],nut:null,
  links:s.arcs.map((a,i)=>({a,hot:[0,1,5].includes(i)}))}}
 const ox=40,oy=34,strings=[76,126,176,226,276,326],midi=[64,59,55,50,45,40];
 const cx=[84,155,243,329,412,492,570,646,720,791,861,929,995],frets=[110,200,285,371,453,532,608,684,756,826,895,962,1027];
 const at=(x,y)=>[+((x-ox)*px).toFixed(3),+((y-oy)*px).toFixed(3)],N=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],pieces=[],printed=[];
 for(let s=0;s<6;s++)for(let f=0;f<=12;f++){const n=N[(midi[s]+f)%12],p={p:at(cx[f],strings[s]),label:n,s,f};
  if(n==='G')pieces.push({...p,shape:2,glaze:1});else if('BD'.includes(n))pieces.push({...p,shape:0,glaze:0});else if(n==='F')pieces.push({...p,shape:3,glaze:3});
  else if(n==='C')printed.push({...p,shape:1,glaze:2});else if('AE'.includes(n))printed.push({...p,shape:0,glaze:0})}
 const lit=pieces.findIndex(p=>p.s===3&&p.f===5),links=[],on=(a,b)=>a.s===3&&a.f===5||b.s===3&&b.f===5,all=[...pieces,...printed].filter(p=>'GC'.includes(p.label));
 for(const a of all)for(const b of all){const d=a.s-b.s;if(midi[b.s]+b.f-midi[a.s]-a.f!==12||!(d===2||d===3)||Math.abs(a.f-b.f)>3)continue;
  const X=[cx[a.f],strings[a.s],cx[b.f],strings[b.s]],m=[(X[0]+X[2])/2,(X[1]+X[3])/2],dx=X[2]-X[0],dy=X[3]-X[1],u=dx>0?.2:-.2;links.push({a:[X[0],X[1],m[0]+dy*u,m[1]-dx*u,X[2],X[3]],hot:on(a,b)})}
 return {px,ox,oy,at,strings,frets:frets.slice(1),nut:110,pieces,printed,links,lit,seam:151,dots:[[329,201],[492,201],[646,201],[791,201],[995,151],[995,251]],size:[+(1010*px).toFixed(2),+(334*px).toFixed(2)],margin:8,ppm:16}};
