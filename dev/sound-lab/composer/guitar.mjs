// Named frets on adjacent strings in standard tuning. Keep the same
// hand position across the A sections. Release before changing shape.
const soul={
 'Gm9':[7,6], 'Dm9/F':[5,5], Ebmaj9:[7,6],Ebm6:[8,7],
 'Bbmaj9/D':[7,6], G7b9:[7,9],Cm9:[7,8],F13:[8,8],
 Gbmaj9:[6,6],Ab13:[5,6],Fm9:[5,8],Bb13:[7,8],Dm9:[5,5],Bb69:[5,6]
};
const funk={Em9:[5,7,7],A13:[5,6,7],C9:[8,7,5],'B7#9':[7,7,4],Cmaj9:[5,4,5],
 D13:[4,5,5],Am9:[5,5,5]};
export function brush(id,bar,symbol,clock,events,shift=0){
 const warm=id==='half',i=bar%8,chorus=bar>>3;
 if(bar===39||bar===23||bar===0||bar===32)return;
 const brush=(pos,len,touch,up)=>{
   const parts=symbol.split(','),name=parts[+(parts.length===2&&pos>=8)];
   const frets=(warm?soul:funk)[name];
   if(!frets)throw Error(name);
   const order=frets.map((f,j)=>({s:j+(warm?3:2),n:f+[50,55,59][j+Number(warm)]}));
   if(up)order.reverse();
   const start=bar*16+pos;
   order.forEach(({s,n},j)=>{
     const t=clock(start)+(warm?.014:.002)+j*(warm?.011:.005);
     const distance=shift< -1?shift+12:shift;
     events.push({t,inst:'gtr',k:'pluck',s,n:n+distance,v:touch*(j?.885:1),mute:warm?.05:.23},
       {t:clock(start+len),inst:'gtr',k:'damp',s,fast:!warm,relMs:warm?78:35});
   });
 };
 if(warm){
   if(i===2||i===3)brush(2,4.7,.38,i===3);
   else if(i===6&&chorus!==4)brush(6,2.7,.34,true);
   else if(i===1&&chorus===1||i===5&&chorus===3)brush(13,2.4,.315,true);
 }else{
   if(i===7)return;
   if(chorus===2){if(i===0||i===4)brush(6,1.4,.39,false);return}
   if(i===1||i===5){brush(2,.83,.415,false);brush(5,.62,.326,true)}
   else if(i===3){brush(6,.73,.43,false);brush(13,.8,.37,true)}
   else if(i!==6){
     brush(2,.8,.421,false);
     if(chorus!==1)brush(11,.66,.349,true);
     brush(13,.89,.39,true);
   }
 }
}
