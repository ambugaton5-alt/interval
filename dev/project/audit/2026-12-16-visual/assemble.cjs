const fs=require('fs'),path=require('path');
const read=s=>fs.readFileSync(path.resolve(__dirname,s)),txt=s=>read(s).toString();
let frames={},total=0;
for(let g of ['phone','small','night','room','wide','tablet','desk']){
const survey=JSON.parse(txt(g+'.json'));let list=frames[g]={};
for(let k of Object.keys(survey.states))list[k]='data:image/jpeg;base64,'+read(g+'-'+k+'.jpg').toString('base64');
let size=survey.states.home.viewport[0];if(['phone','small','desk'].includes(g))list.playingwrite='data:image/jpeg;base64,'+read('live-write-'+size+'.jpg').toString('base64');
total+=Object.keys(list).length
}
if(total!==102)throw Error(total);
const font=(family,file,weight)=>'@font-face{font-family:'+family+';font-weight:'+weight+';src:url(data:font/woff2;base64,'+read('../../../../fonts/'+file+'.woff2').toString('base64')+') format("woff2")}';
let css=font('FolioTitle','folio-newsreader-normal-6e4f2958c3','200 800')+font('Sans','folio-instrument-normal-2ee17598a9','400 700')+txt('review.css');
const out=(txt('review.html')+txt('end.html')).replace('%%STYLE%%',()=>css).replace('%%FRAMES%%',()=>JSON.stringify(frames)).replace('%%SCRIPT%%',()=>txt('review.js'));
fs.writeFileSync(path.join(__dirname,'Interval-visual-audit.html'),out);
console.log(out.length,total)
