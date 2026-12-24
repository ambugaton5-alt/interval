'use strict';
// One stretch of the real neck, frets 2 to 7, in millimetres. Positions come from the
// 20 December High capture (dev/performance/pc/studio/ink/after-dark-neck.png), where a
// piece is 33 px across. Here it is 8 mm, about its size on Owner's 110 ppi monitor.
const px=8/33, ox=285, oy=50;
const at=(x,y)=>[+((x-ox)*px).toFixed(3),+((y-oy)*px).toFixed(3)];
const strings=[76,126,176,226,276,326], frets=[285,371,453,532,608,684];
// shape: 0 circle, 1 square, 2 diamond, 3 hexagon. glaze: 0 neutral, 1 vermilion, 2 lapis, 3 viridian
const P=(x,y,shape,glaze,label)=>({p:at(x,y),shape,glaze,label});
const pieces=[
  P(329,76,2,1,'G'),P(646,76,0,0,'B'),
  P(329,126,0,0,'D'),P(570,126,3,3,'F'),
  P(412,176,0,0,'B'),P(646,176,0,0,'D'),
  P(329,226,3,3,'F'),P(492,226,2,1,'G'),
  P(492,276,0,0,'D'),
  P(329,326,2,1,'G'),P(646,326,0,0,'B')];
// CHORD=G7 or Gm7: the third gets its own outline. 4 is a pick pointing up (major), 5 points down (minor).
const chord=process.env.CHORD;
if(chord){const minor=chord==='Gm7',left={646:570,412:329};
  for(const k of pieces)if(k.label==='B'){k.shape=minor?5:4;if(minor){const x=Math.round(k.p[0]/px+ox);k.p[0]=at(left[x],0)[0];k.label='B♭'}}}
const quiet=[];if(process.env.GRIP){   // raise only what the hand plays. Everything else in the chord is print
  for(let i=pieces.length;i--;)if(![0,2,4,6,8,9].includes(i))quiet.push(...pieces.splice(i,1))}
const printed=[
  P(492,76,0,0,'A'),P(492,126,0,0,'E'),P(492,176,1,2,'C'),P(646,226,0,0,'A'),
  P(329,276,1,2,'C'),P(646,276,0,0,'E'),P(492,326,0,0,'A'),...quiet];
if(process.env.GRIP)for(const q of printed)if('AE'.includes(q.label))q.faint=true;      // in the scale, not in the chord
if(process.env.GLASS){   // the slab: the rest of the chord is small drops, and only the third's next place is printed
  for(const q of quiet)pieces.push({...q,scale:.36,label:''});printed.length=0}
if(process.env.WIRES){   // real strings, so names cannot sit beneath them: the rest of the chord is a small solid mark
  printed.length=0;for(const q of quiet)printed.push({...q,small:true,label:''})}
const next=process.env.NEXT?{p:at(329,176),shape:5,glaze:0,label:'B♭',from:at(412,176)}:null;
const arcs=[[329,76,420,90,492,226],[492,226,400,240,329,326],[492,176,600,170,720,76],
  [329,276,380,190,492,176],[492,176,610,260,720,326],[492,226,560,140,720,126]];
module.exports={px,ox,oy,at,strings,frets,pieces,printed,next,arcs:process.env.ARCS==='none'||process.env.GRIP?[]:process.env.ARCS==='G'?[arcs[0],arcs[1],arcs[5]]:arcs,quietPrint:!!process.env.QUIET,size:[99.4,72.7],margin:8,ppm:24};
