const fs=require('fs'),path=require('path');process.chdir(__dirname);
const read=p=>fs.readFileSync(p,'utf8'),data=p=>JSON.parse(read(p+'.json')),uri=p=>'data:'+({'woff2':'font/woff2','jpg':'image/jpeg',png:'image/png',wav:'audio/wav'})[p.split('.').pop()]+';base64,'+fs.readFileSync(p).toString('base64');
const cards=[],other=data('other'),add=(group,xs)=>cards.push(...xs.map(x=>({...x,group})));
for(let [name,label] of [['reference','Fretboard and Tools'],['jam','Jam'],['library','Library and navigation']]){
if(fs.existsSync(name+'/cards.json'))add(label,data(name+'/cards'));
else if(!process.argv.includes('--preview'))throw Error('Missing '+name);
if(name==='reference')add('Fretboard and Tools',[other[0]])
}
add('Print and recovery',other.slice(1));
const steps=data('circle').steps.map(s=>({label:s.label,key:s.title.split(' · ')[1].split(' ')[0],notes:s.diff.replace(/.+\+/,'').split(' replaces ').reverse(),midi:s.heard.flat()}))
const css=read('review.css'),js=read('review.js'),notes=read('findings.js'),circle=read('circle-study.js');
let fonts=['Instrument','Newsreader'].map((f,i)=>'@font-face{font-family:'+f+';font-weight:100 900;font-display:swap;src:url('+uri('../../../../fonts/'+['folio-instrument-normal-2ee17598a9.woff2','folio-newsreader-normal-6e4f2958c3.woff2'][i])+')}').join('\n');
let media={};let include=p=>media[p]=uri(p);
for(let f of fs.readdirSync('plates'))if(/^(?:\d.*\.jpg|wheelkey\d+\.png|.*\.wav)$/.test(f))include('plates/'+f);
for(let f of (js+notes+circle).match(/(?:plates|jam|library|reference)\/[\w-]+\.jpg/g)||[])include(f);
for(let c of cards){
 for(let k of ['name','image','tasks','observed','protect','friction','verdict','change','test','rival','sources'])if(!c[k])throw Error(c.name+' '+k);
 for(let s of c.sources)if(!s.title||!s.method||!/^https?:\/\//.test(s.url))throw Error(JSON.stringify(s));
 include(c.image)
}
const ledger=data('history/ledger');
for(let x of ledger)if(!fs.existsSync(x.evidence))throw Error(x.id+' evidence')
let html='<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Interval · Listening review</title><style>'+fonts+css+'</style><body><header><a class="logo" href="#review">Interval <small>Field notes / 16 Dec</small></a><nav aria-label="Report">'+
[['review','Review'],['circle','Circle'],['tools','Tools'],['views','Screens'],['work','Order'],['history','History'],['proof','Evidence']].map(([href,name])=>'<a href="#'+href+'">'+name+'</a>').join('')+
'</nav></header><main id="main" tabindex="-1"></main><footer><span>Interval · Private review · 16 December 2026</span><a href="#review">Review ↑</a></footer><dialog id="viewer"><button onclick="this.closest(&quot;dialog&quot;).close()">Close</button><img id="full" alt=""></dialog><script>'+
'const {cards,steps,ledger,media}='+JSON.stringify({cards,steps,ledger,media}).replaceAll('<','\\u003c')+';\n'+notes+'\n'+circle+'\n'+js+'\n</script></body></html>';
fs.writeFileSync('index.html',html);console.log(cards.length,'cards',Object.keys(media).length,'assets',html.length);
const sounds=[...steps.map(s=>s.label),'near','back','four','rise',...Array.from({length:12},(_,i)=>'ch'+i)];
const files=[...sounds.map(name=>'plates/'+name+'.wav'),...Array.from({length:12},(_,i)=>'plates/wheelkey'+i+'.png'),'plates/circle.jpg','plates/neck.jpg','plates/sketch.jpg','plates/live.jpg'];
for(let f of files)if(!media[f])throw Error('Missing study file '+f);
const studyHead=html.split('const {cards,steps,ledger,media}=')[0].replace(/<nav .*?<\/nav>/,'').replace('Interval · Listening review','Interval · Circle listening study');
const studyHtml=(studyHead+'const {steps,media}='+JSON.stringify({steps,media:Object.fromEntries(files.map(f=>[f,media[f]]))}).replaceAll('<','\\u003c')+';\n'+circle+'\n'+js.split('function review()')[0]+'\nstudy();root.focus({preventScroll:true})</script></body></html>').replaceAll('href="#review"','href="index.html"');
fs.writeFileSync('circle.html',studyHtml);console.log('Circle',studyHtml.length);
