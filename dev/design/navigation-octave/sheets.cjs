// Typeset the actual browser captures for portrait review. All crops are
// viewport details, and all full views preserve the browser aspect ratio.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const [src,out,prior]=process.argv.slice(2);
assert.ok(src&&out,'Use sheets.cjs <checked capture directory> <new output directory> [first capture directory]');
const report=JSON.parse(fs.readFileSync(path.join(src,'measurements.json'),'utf8'));
assert.deepEqual(report.failed,[]);
const live=report.menu==='live',tonic=live||report.menu==='tonic',revised=tonic||report.menu==='revised';
if(revised&&!tonic){
  assert.ok(prior,'Provide the previous menu captures to compare both menus');
  const first=JSON.parse(fs.readFileSync(path.join(prior,'measurements.json'),'utf8'));
  assert.deepEqual(first.failed,[]);
  assert.equal(first.menu??'first','first');
  assert.equal(first.page,report.page,'Compare the same build');
  for(const id of ['laptop-light-stand','laptop-dark-whole','phone-light-library','phone-dark-practice']){
    const a=first.views.find(v=>v.id===id),b=report.views.find(v=>v.id===id);
    assert.deepEqual(a.layout,b.layout);assert.equal(a.active,b.active);
    for(const dir of [src,prior])assert.ok(fs.existsSync(path.join(dir,id+'-detail.png')),id);
  }
}
const view=id=>report.views.find(v=>v.id===id);
// Optional full-resolution detail captures have the same CSS viewport.
const image=(id,dir)=>pathToFileURL(path.resolve(dir,fs.existsSync(path.join(dir,id+'-detail.png'))?id+'-detail.png':id+'.png')).href;
const font=file=>pathToFileURL(path.resolve(__dirname,'../../../fonts/'+file)).href;
const css=`
 @font-face{font-family:Body;src:url("${font('folio-instrument-normal-2ee17598a9.woff2')}")${revised?';font-weight:400 750':''}}
 ${revised?'':'@font-face{font-family:Title;src:url("'+font('folio-newsreader-normal-6e4f2958c3.woff2')+'")}'}
 *{box-sizing:border-box}
 body{--paper:#f7f5ee;--ink:#24241e;--muted:#615e55;--green:#205b4b;--gold:#956f3c;--rule:#d6cfc0;
 width:440px;margin:0;background:var(--paper);color:var(--ink);padding:21px 16px 18px;font:16px/1.38 Body}
 body.night{--paper:#201f1d;--ink:#f5f0e7;--muted:#c0baae;--green:#bbd8cd;--gold:#c6a36c;--rule:#484540}
 header,footer,h2{display:flex;align-items:center;justify-content:space-between}
 header{font:650 12px Body;letter-spacing:.13em;text-transform:uppercase;color:var(--green)}
 header i{height:1px;flex:auto;margin:0 15px;background:linear-gradient(90deg,var(--gold),var(--rule) 45%);position:relative}
 header i:before{content:'';position:absolute;top:-2px;background:var(--gold);width:5px;height:5px;transform:rotate(45deg)}
 h1{font:500 36px/1.06 Title;letter-spacing:-.034em;margin:19px 0 5px}
 p{margin:0 0 14px;color:var(--muted);text-wrap:pretty}
 h2{font:600 15px/1.2 Body;color:var(--green);margin:17px 0 6px}
 h2 span{color:var(--muted);font:450 13px Body}
 img{display:block;width:100%;height:auto}
 figure{margin:0;overflow:hidden;position:relative;border-radius:5px;outline:1px solid var(--rule)}
 .detail img{position:absolute;max-width:none}
 .pair{display:grid;grid-template-columns:1fr 1fr;gap:12px}
 .tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 18px}
 figure+figure{margin-top:4px}
 .tabs figure{margin:0}
 .pair figure{border-radius:8px}
 footer{margin-top:17px;border-top:1px solid var(--rule);padding:10px 0 0;color:var(--muted);font-size:13px}
 .note{margin:17px 0 0;border-left:2px solid var(--gold);padding-left:12px;text-wrap:pretty}
${revised?`
 body{--paper:#f7f6f2;--ink:#27231f;--muted:#665f56;--rule:#dbd6ce;--accent:#ac4329;--green:var(--ink)}
 body.night{--paper:#201e1c;--ink:#f7f4ed;--muted:#c7c1b8;--accent:#f79b77;--green:var(--ink)}
 header{font:650 14px Body;color:var(--accent);letter-spacing:0;text-transform:none}
 header i{visibility:hidden}
 h1{font:675 31px/1.12 Body;letter-spacing:-.035em;margin:14px 0 6px}
 h2{font-weight:650;margin-top:19px}
 h2 span:only-child{margin-left:auto}
 .tabs{gap:12px;margin-bottom:0}
 .note{color:var(--muted);border:none;padding:0;font-size:15px}
 .pair h2{margin-top:6px}
 footer{border:none;padding-top:0;margin-top:20px}
`:''}
${tonic?`
 body{--paper:#fafafa;--ink:#242424;--muted:#585858;--rule:#ddd;--accent:#c43b21;padding:20px 16px 16px}
 body.night{--paper:#191919;--ink:#f2f2f2;--muted:#bcbcbc;--rule:#444;--accent:#ff8066}
 header{letter-spacing:-.012em}
 h1{font-weight:625;letter-spacing:-.04em;margin:16px 0 8px}
 h2{margin:15px 0 7px;font-size:15px}
 .tabs{column-gap:10px;row-gap:8px}
 .tabs h2{margin:3px 0 1px;color:var(--muted);font-size:14px;font-weight:550}
 .note{margin-top:15px}
 footer{border-top:1px solid var(--rule);padding-top:10px}
 figure{border-radius:7px}
`:''}
`;
const label=(a,b)=>'<h2>'+a+'<span>'+b+'</span></h2>';
function frame(id,x=0,y=0,w=0,h=0,dir=src){
  const v=view(id);
  assert.ok(v,id);
  if(!w)return '<figure><img src="'+image(id,dir)+'"></figure>';
  assert.ok(x>=0&&y>=0&&x+w<=v.layout[0]&&y+h<=v.layout[1]);
  return '<figure class="detail" style="aspect-ratio:'+w+'/'+h+'"><img style="width:'+100*v.layout[0]/w+'%;left:'+-100*x/w+'%;top:'+-100*y/h+'%" src="'+image(id,dir)+'"></figure>';
}
const original=[
  ['01-Menu','The menu bar','A fine brass diamond marks the active tab. The double line across the page echoes the octave on the fretboard.',
    '<div class="tabs">'+frame('laptop-light-stand',465,0,167,77)+frame('laptop-dark-whole',747,0,167,77)+'</div>'+
    label('Desktop','Home · Day')+frame('laptop-light-stand',186,0,726,77)+
    label('','Jam · Night')+frame('laptop-dark-whole',186,0,726,77)+
    label('Phone','Library · Day')+frame('phone-light-library',0,723,390,57)+
    label('','Practice · Night')+frame('phone-dark-practice',0,723,390,57)+
    label('While the band plays','Home · Count-in')+frame('laptop-light-away',186,0,726,77)+frame('laptop-light-away',301,711,764,57),
    'The dot beside Jam means the band is still running. Stop and Back to Jam stay within reach.','Menu details'],
  ['02-Laptop','A full octave in Jam','Open strings and twelve frets stay in view. The chord editor opens below the neck.',
    label('Play','C major · Whole neck')+frame('laptop-light-whole')+
    label('Write','Bar four · F')+frame('laptop-light-write'),
    'Follow the low E string from the open note to its matching E at the double line.','Laptop · 1366 × 768'],
  ['03-Phone','Five places within reach','The same symbols move to the foot of the page. Home stays in the middle.',
    '<div class="pair"><div>'+label('Jam','Day')+frame('phone-light-play')+'</div><div>'+label('Home','Night')+frame('phone-dark-stand')+'</div></div>'+
    label('Landscape','808 × 325')+frame('side-light-play'),
    'Turn sideways and the menu moves to the left, leaving room for all four bars.','Phone · 390 × 780'],
  ['04-Desktop','Night at the desk','Keep the next change beside the chart. Use the full width for the strings, even when editing.',
    label('Play','Whole neck')+frame('desktop-dark-whole')+label('Write','Chord choices below')+frame('desktop-dark-write'),
    'The neck stays the same width from Play to Write.','Desktop · 1920 × 1080',true],
  ['05-Ultrawide','One neck, two views','The first view highlights a single hand position. The second shows the scale across the octave.',
    label('Play','Hand position · Frets 2–6')+frame('wide-light-play')+label('Write','Whole neck · Frets 0–12')+frame('wide-light-write')+
    label('Octave detail','Right end of the neck')+frame('wide-light-write',1077,195,575,225),
    'Auto stays at 2×. The double line marks the end of fret twelve.','Ultrawide · 3440 × 1440']
];
const home='laptop-light-stand',jam='laptop-dark-whole',day='phone-light-library',night='phone-dark-practice';
const keys=dir=>'<div class="tabs">'+frame(home,465,0,168,77,dir)+frame(jam,739,0,168,77,dir)+'</div>';
function tonicSheets(){
  const places=['fretboard','library','stand','practice','whole'];
  const strip=(theme,dest,finish='key',close=true)=>{
    const id='laptop-'+theme+'-'+dest;
    const v=view(id),[left,,width]=v.tray;
    assert.equal(v.active,'nav-'+(dest==='whole'?'jam':dest));
    const center=left+3+(places.indexOf(dest)+.5)*(width-6)/5;
    const x=close?Math.round(center-80):left-12,w=close?160:width+24;
    return '<figure class="detail" style="aspect-ratio:'+w+'/66"><img style="width:'+100*v.layout[0]/w+'%;left:'+-100*x/w+'%;top:0" src="'+image(id+'-'+finish,src)+'"></figure>';
  };
  const bar=(id,finish='key')=>'<figure><img src="'+image(id+'-'+finish,src)+'"></figure>';
  const pair=(a,b,body)=>'<div class="tabs">'+label(a,'')+label(b,'')+body+'</div>';
  const both=(light,dark,finish)=>strip('light',light,finish)+strip('dark',dark,finish);
  if(live){
    assert.ok(prior,'Supply the three sizes from centre.cjs');
    const trial=size=>'<figure class="detail" style="aspect-ratio:390/64"><img style="bottom:0" src="'+image('phone-stand-'+size,prior)+'"></figure>';
    return [
      ['01-Home','A music stand for Home','The open score echoes Library. A short ledge and tripod give Home its own silhouette.',
        label('Same size','25 px')+trial('equal')+
        label('Larger stand','29.5 px · In the app')+bar('phone-light-stand')+
        label('Larger centre button','34 px · Raised 7 px')+trial('large')+
        label('With Library open','Night')+bar('phone-dark-library')+
        pair('Desktop · Day','Night',both('stand','stand')),
        'The middle version keeps all five labels in line. The stand stays easy to spot when the tonic colour moves to another icon.','Home · Size comparison'],
      ['02-Phone','Home on the phone','In portrait, Home sits under the centre of the screen. In landscape, the five places move to the left edge.',
        '<div class="pair"><div>'+label('Day','Home')+frame('phone-light-stand')+'</div><div>'+label('Night','Home')+frame('phone-dark-stand')+'</div></div>'+
        label('Landscape','Jam · 808 × 325')+frame('side-light-play'),
        'The stand keeps the same place between Library and Practice in both orientations.','Phone · 390 × 780'],
      ['03-Icons','Five places','A small round note ties the five drawings together. The active icon picks up the colour of the tonic square.',
        pair('Day','Night',places.map(dest=>both(dest,dest)).join(''))+
        label('Fretboard','Phone')+bar('phone-dark-fretboard'),
        'A raised edge and a heavier label also mark the selected page.','Interval · Navigation'],
      ['04-Jam','An octave in view','The editor opens below the strings. Follow low E from the open string to its octave at the double line.',
        label('Play','Day · 1366 × 768')+frame('laptop-light-whole')+
        label('Write','Night · 1366 × 768')+frame('laptop-dark-write'),
        'All six strings and frets 1 through 12 stay visible in both views.','Laptop · Play and Write'],
      ['05-Desktop','Home while the band plays','The dot beside Jam shows the band is still playing. The current chord and Stop stay within reach.',
        label('Desktop menu','Home')+strip('light','stand','key',false)+
        label('During playback','1366 × 768')+frame('laptop-light-away')+
        label('Playback controls','Home')+frame('laptop-light-away',294,703,778,65)+
        label('Desktop menu','Jam')+strip('dark','whole','key',false),
        'Use Back to Jam to return to the chart.','Laptop · Home and Jam']
    ];
  }
  return [
    ['01-Tonic','The tonic in the menu','The selected icon shares the colour of the tonic square. The paper, key face and edge stay neutral.',
      pair('Day','Night',places.map(dest=>both(dest,dest)).join(''))+
      label('Phone','Home')+bar('phone-light-stand'),
      'The same round note sits between the strings, on the page and on the metronome arm.','Interval · Tonic'],
    ['02-Phone','Neutral paper','The light still falls from the upper left. You can see the paper grain around the controls.',
      original[2][3],'The raised key and heavier label mark the current page, even in greyscale.','Phone · 390 × 780'],
    ['03-Fretboard','The home note','In C major, every C on the neck has a vermilion square. The menu uses the same colour in each light.',
      label('Day','Fretboard · C major')+frame('laptop-light-fretboard',0,0,1366,675)+
      label('Night','Fretboard · C major')+frame('laptop-dark-fretboard',0,0,1366,675)+
      label('Selected icon','Phone')+bar('phone-dark-fretboard'),
      'The night square is lighter so it stays legible on the dark surface.','Fretboard · Laptop and phone'],
    ['04-Jam','A full octave in Jam','The paper stays neutral as the chords change. The open strings and all twelve frets stay in view.',
      label('Play','Day · 1366 × 768')+frame('laptop-light-whole')+
      label('Write','Night · 1366 × 768')+frame('laptop-dark-write'),
      'The editor opens below the strings. Follow low E from the open string to fret twelve.','Laptop · Play and Write'],
    ['05-Finishes','Two finishes','The first keeps the tonic colour on the icon. The second uses it on a single woven key. Both sit on the same neutral paper.',
      pair('Inlay','Bookcloth',['light','dark'].map(theme=>strip(theme,'whole')+strip(theme,'whole','cloth')).join(''))+
      label('Phone by day','Library')+bar(day)+bar(day,'cloth')+
      label('Phone at night','Practice')+bar(night)+bar(night,'cloth'),
      'The inlay is the default in this study.','Interval · Material study']
  ];
}
const sheets=tonic?tonicSheets():revised?[
  ['01-Menu','A quieter menu','One softly raised key marks your place. Its icon picks up the warm red in Interval’s logo.',
    '<div class="tabs">'+frame(home,465,0,168,66)+frame(jam,739,0,168,66)+'</div>'+
    label('Phone','Library · Day')+frame(day,0,716,390,64)+
    label('','Practice · Night')+frame(night,0,716,390,64)+
    label('Desktop','Home · Day')+frame(home,186,0,726,66)+
    label('','Jam · Night')+frame(jam,186,0,726,66)+
    label('In Jam','Menu and controls')+frame(jam,462,0,469,144),
    'The key has the same soft edge and short shadow as the Play and Write buttons.','Menu details'],
  ['02-Compare','Before and after','The five destinations stay in place. The new lettering matches the controls you use to play.',
    label('Before','Home and Jam')+keys(prior)+
    label('After','Home and Jam')+keys(src)+
    label('Phone before','Library · Day')+frame(day,0,724,390,56,prior)+
    label('Phone after','Library · Day')+frame(day,0,716,390,64)+
    label('Desktop before','Jam · Night')+frame(jam,186,0,726,77,prior)+
    label('Desktop after','Jam · Night')+frame(jam,186,0,726,77),
    'The heavier label and the raised edge keep the selection clear even without colour.','Same screens at the same scale'],
  original[2],
  ['04-Laptop',...original[1].slice(1)],
  ['05-Desktop','Jam at night','The menu stays in one row. All twelve frets remain visible while you change chords.',
    original[3][3],'The editor opens below the strings and leaves the neck at full width.',original[3][5],true]
]:original;
(async()=>{
  fs.mkdirSync(out,{recursive:true});assert.equal(fs.readdirSync(out).length,0);
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  try{
    const p=await b.newPage({viewport:{width:440,height:600},deviceScaleFactor:4,permissions:[],serviceWorkers:'block'});
    await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
    const html=path.join(fs.mkdtempSync(path.join(require('node:os').tmpdir(),'interval-menu-')),'review.html');
    for(const [i,[file,title,lead,content,note,where,night]] of sheets.entries()){
      fs.writeFileSync(html,'<!doctype html><html lang="en"><meta charset="utf-8"><style>'+css+'</style><body class="'+(night?'night':'')+'"><header>Interval<i></i>0'+(i+1)+' / 05</header><h1>'+title+'</h1><p>'+lead+'</p>'+content+'<div class="note">'+note+'</div><footer>'+where+'<span>Design study</span></footer></body></html>');
      await p.goto(pathToFileURL(html).href+'?sheet='+i);
      const bounds=await p.evaluate(async()=>{
        await Promise.all([...document.images].map(e=>e.decode()));
        await document.fonts.ready;
        return [document.documentElement.scrollWidth,document.body.offsetHeight,[...document.fonts].map(f=>f.status)];
      });
      assert.equal(bounds[0],440);assert.deepEqual(bounds[2],revised?['loaded']:['loaded','loaded']);
      console.log(file,bounds);
      await p.locator('body').screenshot({path:path.join(out,file+'.png')});
    }
  }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
