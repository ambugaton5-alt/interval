// Make private portrait review sheets from the audited screenshots.
// node dev/project/audit/dec14-roadmap/responsive/phone.cjs <empty output folder>
const {chromium}=require('playwright');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const assert=require('node:assert/strict');
const folder=process.argv[2];
assert.ok(folder,'Choose an empty output folder');
fs.mkdirSync(folder,{recursive:true});
assert.equal(fs.readdirSync(folder).length,0);
const order=['side-play','small-play','laptop-read','desktop-write','desktop-play','controls',
  'laptop-write','laptop-play','desktop-read','wide-read','wide-write','wide-play'];
const css=`
  body{width:440px;padding:20px 14px 18px;max-width:none;box-sizing:border-box;line-height:1.35}
  .brand, .label, .foot{display:flex;align-items:center;justify-content:space-between}
  .brand{font-size:13px;letter-spacing:1.35px;color:var(--green);font-weight:700;text-transform:uppercase}
  .brand span:last-child{letter-spacing:.5px;font-variant-numeric:tabular-nums}
  h1{font-size:34px;margin:15px 0 6px;line-height:1.07}
  p{font-size:17px;margin:0 0 18px;color:#393934}
  .label{font-size:15px;margin:12px 0 5px;font-weight:650;gap:4px}
  .label span+span{font-size:13px;font-weight:450;color:#5f5d56}
  .new span:first-child{color:var(--green)}
  .screen{display:block;width:100%;outline:1px solid var(--rule);border-radius:3px}
  .result{border-left:3px solid var(--green);margin:20px 0 18px;padding:0 4px 0 12px;font-size:17px}
  .foot{padding-top:10px;border-top:1px solid var(--rule);color:var(--muted);font-size:13px}
  .upright{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .upright > div{min-width:0}
  .upright .label{margin-top:0}
  .states{display:grid;grid-template-columns:115px repeat(3,1fr);align-items:center}
  .states > div{display:grid;align-items:center;height:52px;border-bottom:1px solid var(--rule);font-size:14px;font-weight:600}
  .states > div:nth-child(-n+4){height:30px;color:var(--green);font-size:13px}
  .states > div:not(:nth-child(4n+1)){justify-items:center}
  .states img{max-width:93px;max-height:48px;width:auto;height:auto}
`;
function layout({id,num,count,css}){
  const [size,mode]=id.split('-');
  const source=window.measurements;
  if(window.specimen.page!==source.page)throw Error('Control build mismatch');
  const row=source.views.find(r=>r.id===size && r.mode===mode);
  const small=size==='small', phone=small||size==='side', controls=size==='controls';
  const names={small:'Phone',side:'Landscape',desktop:'Desktop',laptop:'Laptop',wide:'Ultrawide'};
  const titles={read:'Keep the question in sight',play:'Follow the next chord',write:'Change F to Fm'};
  const explanation={
    read:'Count the different notes in Em. The proposal puts the diagram beside the question and keeps the answer covered.',
    play:'Follow C to G. The proposal moves Play under the neck and puts the cue beside it.',
    write:'Find bar four and choose Fm. The proposal puts the chord choices beside the neck and keeps Play below the strings.'
  };
  const title=controls?'The same keys in three themes':small?'Jam on a small phone':phone?'Four bars in landscape':titles[mode];
  const prompt=controls?'The square cancels a start or stops playback. The label changes with the action.':
    small?'Check the last two chords. Am needs both letters and F needs room at the right edge.':
    phone?'Look at the fourth bar, F. The old chart ran past the right edge of the screen.':explanation[mode];
  const where=controls?'Laptop · 1366 × 768':names[size]+' · '+row.width+' × '+row.height;
  const name=controls?'Controls':mode==='read'?'Lesson B03':mode==='write'?'Jam Write':'Jam Play';
  const style=document.createElement('style');
  style.textContent=css;
  document.head.append(style);
  document.body.replaceChildren();
  function put(parent,tag,cls,txt){
    const t=document.createElement(tag); t.className=cls;
    if(txt)t.textContent=txt;
    parent.append(t);return t;
  }
  function pair(parent,cls,a,b){
    const div=put(parent,'div',cls);
    put(div,'span','',a);if(b)put(div,'span','',b);
  }
  const body=document.body;
  pair(body,'brand','Interval   /   '+name,String(num).padStart(2,'0')+'   /   '+count);
  put(body,'h1','',title);
  put(body,'p','',prompt);
  let summary;
  if(controls){
    const grid=put(body,'div','states');
    for(const h of ['Action','Day','Night','Forced colours'])put(grid,'div','',h);
    for(const [action,text] of Object.entries({play:'Play',cancel:'Cancel start',stop:'Stop',hold:'Hold',keep:'Keep as new',saving:'Saving',retry:'Retry',undo:'Undo save',unavailable:'Undo disabled',settings:'Settings',options:'Options'})){
      put(grid,'div','',text);
      for(const theme of ['light','dark','contrast']){
        const item=window.specimen.rows.find(r=>r.theme===theme && r.id===action);
        put(put(grid,'div',''),'img','').src='controls/'+item.file;
      }
    }
    summary='The gear opens app settings. The sliders change the current neck view.';
  }else{
    const wrap=put(body,'div',small?'upright':'');
    for(const second of [false,true]){
      const r=second&&!phone?row.study:row.current;
      const part=put(wrap,'div','');
      const label=phone?(second?'Local fix':'Earlier audit'):(second?'Proposal':'Current layout');
      const hidden=Math.max(0,r.board[1]+r.board[3]-r.layout[1]);
      const stat=mode==='read'?(hidden?hidden+' px below screen':'Full diagram visible'):'Neck width '+r.board[2]+' px';
      pair(part,'label'+(second?' new':''),label,phone?'':stat);
      const img=put(part,'img','screen');
      img.src=phone&&!second?'../screen-review/'+size+'-jam.jpg':'frames/'+id+'-'+(second&&!phone?'study':'current')+'.jpg';
    }
    summary=phone?(small?'The whole chart fits above the neck. The six playback controls stay at least 44 pixels high.':'C, G, Am and F now fit without a swipe. All six strings, the cue and Play remain visible.'):
      mode==='read'?(size==='desktop'?'Both views fit. Is it easier to compare the strings with the diagram alongside the text?':'The whole diagram now fits. Can you follow the prompt without scrolling?'):
      mode==='write'?'Are the chord choices easier to reach here, or would you keep the wider neck?':
      'Can you read the cue and find Play without losing your place on the neck?';
  }
  put(body,'div','result',summary);
  pair(body,'foot',where,phone?'Local change':controls?'Captured controls':'Design study · Auto '+row.current.zoom+'×');
}
async function run(){
  const b=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  try{
    const p=await b.newPage({viewport:{width:440,height:600},deviceScaleFactor:4,serviceWorkers:'block',permissions:[]});
    const errors=[]; p.on('pageerror',e=>errors.push(e.message));
    await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
    for(const [index,id] of order.entries()){
      await p.goto(pathToFileURL(path.join(__dirname,'index.html')).href);
      await p.evaluate(layout,{id,num:index+1,count:order.length,css});
      const status=await p.evaluate(async()=>{
        await Promise.all([...document.images].map(i=>i.decode()));
        await document.fonts.ready;
        return [document.documentElement.scrollWidth,document.images.length,document.body.offsetHeight];
      });
      assert.equal(status[0],440,id+' overflow');
      assert.equal(status[1],id==='controls'?33:2);
      assert.ok(status[2]>480 && status[2]<950,id+' height '+status[2]);
      const file=String(index+1).padStart(2,'0')+'-'+id+'.png';
      await p.locator('body').screenshot({path:path.join(folder,file)});
      console.log(file,status);
    }
    assert.deepEqual(errors,[]);
  }finally{await b.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1});
