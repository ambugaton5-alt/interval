// From the repository root, set NODE_PATH to Playwright, then run
// node dev/project/handoffs/triangle/phone.cjs <ffmpeg>  (or --proof for the stills).
const {chromium}=require('playwright');
const fs=require('node:fs'), path=require('node:path'), os=require('node:os');
const assert=require('node:assert/strict');
const {execFileSync}=require('node:child_process');
const here=__dirname, output=path.join(here,'output');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'interval-triangle-'));
const ffmpeg=process.argv[2]||'ffmpeg', proof=ffmpeg==='--proof';
console.log(temp);
const cues=[
 // Each sound reference is a variant in the lesson. Times are relative to its page.
 [7,'listen','Why is D a triangle?','I’ll play three notes of a D chord. Then I’ll move every finger. Which note changes?',[[1.5,'line']]],
 [7,'listen','Here’s the triangle','Listen to the first note, the middle one and the last. Which one moved?',[[1,'triangle']]],
 [8,'pair','I owe you a fourth choice.','None of them. Hum along with each pair. The tone may change, but your voice can stay put.',[[2.5,'pairs']]],
 [7,'puzzle','Then why the bend?','On the left, all three notes sit at fret 7. Move each to the next thinner string. Why does the middle dot stick out?',[[1,'line',4],[3.75,'triangle',4]]],
 [8,'match','Start with one string','Play the D string at fret 5. Now play the next thinner string, G, without pressing anywhere.',[[3,'join'],[5.5,'join']]],
 [8,'reset','Start counting again','Those are both G. Write a fresh zero under fret 5. You’ve just made a map of the G string.',[[3,'a']]],
 [7,'first','Where is fret 7 now?','Two steps past the shared G. The A at fret 7 on the D string is right there at fret 2 on the G string.',[[2,'a']]],
 [7,'predict','Your turn','If every new string started five frets ahead, all three dots would land at fret 2. So what went on in the middle?',[[.75,'line']]],
 [8,'middle','Try the next pair','The G string catches up with the open B at fret 4. One fret earlier. Listen for the match.',[[2,'middle',0,2],[5,'middle',0,2]]],
 [8,'middle2','Count what’s left','From 4 to 7 takes three steps. Where will that D land on the B string?',[[2.25,'middle'],[6,'middle',2,4]]],
 [7,'last','One dot left','From B to the thin E, fret 5 matches the open string again. How far to 7?',[[2,'last']]],
 [9,'solve','There’s the triangle','The B string starts one fret earlier. To reach the same note, you have to go one fret farther.',[[.75,'pairs'],[6,'triangle',4]]],
 [8,'shift','Now lose two frets','Slide the line from fret 7 back to fret 5. Take the triangle back two frets too.',[[.75,'line',4],[4,'row',4]]],
 [7,'guess','Where do the corners go?','The middle dot goes from 3 to 1. The two outside dots start at 2. Count back two frets.',[[1,'row']]],
 [9,'open','The guitar plays them for you','Fret zero is an open string. One finger is still working. All three notes are still there.',[[1,'row',4],[3.5,'one']]],
 [7,'inside','Inside a C chord','Pick just the three thinnest strings. G, C, E. The triangle was there all along.',[[1,'one']]],
 [11,'up','A little tune','First, play C, D and C with a straight line. Watch it travel between frets 5 and 7.',[[1,'up']]],
 [11,'nut','Same tune, closer to home','Now use the triangle. Can you hear where the two open strings take over?',[[1,'nut']]],
 [7,'close','One tune. Two places.','If your next chord were an open G, which version would you play? And if your next solo began at fret 7?',[[.75,'up',10],[3.5,'nut',10]]]
];

async function main(){
  fs.mkdirSync(output,{recursive:true});
  const {parseExampleMarkdown}=await import('../../../corpus/markdown.mjs');
  const vs={};
  for(const f of fs.readdirSync(path.join(here,'examples'))){
    if(!/^triangle-.*\.md$/.test(f))continue;
    const ex=parseExampleMarkdown(fs.readFileSync(path.join(here,'examples',f),'utf8')).example;
    for(const v of ex.variants){
      assert(!vs[v.id]);assert.equal(v.bpm,80);
      vs[v.id]=v.score;
    }
  }
  for(const [a,b] of [['line','triangle'],['row','one'],['up','nut']])
    assert.deepEqual(vs[a].map(({contact,...e})=>e),vs[b].map(({contact,...e})=>e));
  const all=[];let seconds=0;
  const pages=cues.map(([d,key,title,prompt,refs])=>{
    const hits=[];
    for(const [offset,id,from=0,to=Infinity] of refs){
      for(const e of vs[id]){
        if(e.at<from*.75||e.at>=to*.75)continue;
        const at=offset+e.at-from*.75;
        assert(at+e.length<d,key+' exceeds page');
        const accent=from===0&&['up','nut'].includes(id)?(.94+.11*Math.cos(e.at*Math.PI/.75)):1;
        hits.push({...e,at,id});
        all.push({...e,at:seconds+at,trim:e.trim*accent});
      }
    }
    console.log(seconds,key);
    const result={d,key,title,prompt,hits,start:seconds};
    seconds+=d;return result;
  });
  const fps=8;
  if(!proof){
    const pcm=require('./sound.cjs')(all,seconds,ffmpeg);
    fs.writeFileSync(path.join(temp,'guitar.f32'),Buffer.from(pcm.buffer));
  }
  const fontFiles=['newsreader-normal','instrument-normal','accidentals-normal'];
  const fonts=fontFiles.map((id,i)=>{
    const file=fs.readdirSync('fonts').find(n=>n.startsWith('folio-'+id+'-'));
    return '@font-face{font-family:f'+i+';font-weight:100 900;src:url(data:font/woff2;base64,'+
        fs.readFileSync('fonts/'+file).toString('base64')+')}';
  }).join('');
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  try {
    const p=await browser.newPage();
    await p.setContent('<style>'+fonts+'</style><canvas width="720" height="1280"></canvas>');
    await p.evaluate(async()=>{
      for(const font of ['530 70px f0','600 26px f1','400 34px f2'])await document.fonts.load(font);
      const cv=document.querySelector('canvas'),g=cv.getContext('2d');
      const paper='#fbf7ed',ink='#172e27',green='#133f36',rust='#a44a25',gold='#ffcf7e',pale='#e4ede4',muted='#9bbab1';
      const lerp=(a,b,n)=>a+(b-a)*n;
      const fade=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)};
      function text(s,x,y,size,col=ink,w=550,anchor='center',font=1,spacing=0){
        g.fillStyle=col;g.textAlign=anchor;g.font=w+' '+size+'px f2,f'+font;g.letterSpacing=spacing+'px';
        if(s!=null)g.fillText(s,x,y);
      }
      function wrap(s,y,size,col,w,font,step){
        text(null,0,0,size,col,w,'left',font,font===0?-1.6:0);
        let row='';
        for(const word of s.split(' ')){
          const nxt=row?row+' '+word:word;
          if(g.measureText(nxt).width>620){g.fillText(row,50,y);y+=step;row=word}else row=nxt;
        }
        g.fillText(row,50,y);
        return y;
      }
      function line(x,y,b,z,colour,weight=2){
        g.strokeStyle=colour;g.beginPath();g.lineWidth=weight;g.moveTo(x,y);g.lineTo(b,z);g.stroke();
      }
      function box(x,y,w,h,rad,color){
        g.fillStyle=color;g.beginPath();g.roundRect(x,y,w,h,rad);g.fill();
      }
      function circle(x,y,r,color,ring=0){
        g.beginPath();g.arc(x,y,r,0,2*Math.PI);
        if(ring){g.lineWidth=ring;g.strokeStyle=color;g.stroke()}else{g.fillStyle=color;g.fill()}
      }
      window.pageAt=(page,t,duration)=>{
        const {d,key:k,title,prompt,hits,start}=page;
        const live=hits.filter(e=>e.at<=t+.028&&t<e.at+Math.min(.61,e.length));
        const series=hits.filter(e=>e.at<=t+.028);
        const last=series.at(-1);
        box(0,0,720,1280,0,paper);
        for(let m=0;m<3;m++)line(52,77+m*13,99,77+m*13,green,2);
        circle(65,103,6,green);circle(86,77,6,green);
        text('Interval',111,105,45,green,610,'left',0,-1.3);
        text('GUITAR    /    STANDARD TUNING',665,99,21,green,650,'right',1,1.7);
        line(52,146,668,146,'#d4c9b5');
        const bottom=wrap(title,239,67,ink,560,0,68);
        const end=wrap(prompt,bottom+70,36,ink,480,1,47);
        if(end>542)throw Error('Long text '+k+' '+end);
        box(34,574,652,570,29,green);
        const tag=(s,x,y,color=pale)=>text(s,x,y,26,color,620);
        const caption=(s,color=gold)=>{
          text(s,360,1088,31,color,600);
          if(g.measureText(s).width>615)throw Error('Caption: '+s);
        };
        if(['match','reset','first','middle','middle2','last'].includes(k)){
          const mid=k.startsWith('middle'),endPair=k==='last';
          const from=mid?4:5,a=mid?'G':endPair?'B':'D',b=mid?'B':endPair?'E':'G';
          const note=mid?['B','C','C♯','D']:endPair?['E','F','F♯']:['G','G♯','A'];
          const row=mid?3:endPair?2:4;
          const step=mid?129:165;
          tag(a+' string',360,641);
          tag(b+' string',360,1004);
          const hidden=k==='match'||k==='middle';
          const limit=hidden?0:k==='reset'?Math.max(0,Math.min(2,Math.floor((t-2.94)/.75))):note.length-1;
          for(let i=0;i<=limit;i++){
            const x=360+(i-(note.length-1)/2)*step;
            const high=live.some(e=>e.contact.string===row&&e.contact.fret===i+from);
            const low=live.some(e=>e.contact.string===row-1&&e.contact.fret===i);
            const on=high||low;
            box(x-54,675,108,265,16,on?'#2e6657':'#205044');
            circle(x,726,35,high?gold:paper);
            text(''+(i+from),x,739,36,ink,680);
            const showBottom=!(k==='middle2'&&i===3&&t<4.48)&&!(k==='last'&&i===2&&t<4.23);
            const showNote=i===0||showBottom;
            text(showNote?note[i]:'?',x,821,38,on?gold:paper,640);
            circle(x,889,35,low?gold:paper);
            text(showBottom?String(i):'?',x,902,36,ink,680);
          }
          if(hidden){
            const x=360-(note.length-1)/2*step;
            text('Same pitch',x+127,789,38,gold,540,'left',0);
            text('0 means open',x+127,852,29,pale,500,'left');
          }
          caption(k==='match'?'Fret 5 matches open G':k==='middle'?'Fret 4 matches open B':
            k==='middle2'?(t<4.48?'What goes under 7?':'7 − 4 = 3'):k==='last'?(t<4.23?'What goes under 7?':'7 − 5 = 2'):
            k==='reset'?'Same notes, new fret numbers':'7 − 5 = 2');
        }else{
          const shift=k==='shift'?fade((t-2.85)/.9):k==='guess'||k==='open'||k==='inside'||k==='close'?1:0;
          const isTune=k==='up'||k==='nut';
          const flat=isTune?1-fade((t-3.55)/.42)+fade((t-6.31)/.30):shift;
          const arc=k==='open'?fade((t-.45)/1.5):k==='guess'||k==='shift'?0:flat;
          const moved=k==='open'?t>=1.95:arc===1;
          const stringAt=['D','G','B','E'];
          const names=['A','D','F♯'],cs=['G','C','E'];
          function diagram(x,left){
            const state=left?flat:arc;
            const showing=state>.5?cs:names;
            const label=left?'The line':'The triangle';
            const active=live.some(e=>left?['line','row','up'].includes(e.id):['one','triangle','nut'].includes(e.id));
            text(label,x,640,32,active?gold:paper,610);
            const loc=i=>x+(i-1.5)*61+10;
            for(let i=0;i<4;i++){
              text(stringAt[i],loc(i),702,28,pale,590);
              line(loc(i),730,loc(i),1009,'#a2baae',3.7-i*.74);
              const y=773+i*69;
              line(loc(0)-9,y,loc(3)+9,y,'#88ac9c',i===0&&!left?5:1.5);
              text(''+((left?4:0)+i),x-128,y-22,23,muted,570);
            }
            for(let i=0;i<3;i++){
              const startFret=left?3:i===1&&k!=='predict'?3:2;
              const f=startFret-state*2, near=Math.round(f);
              const xx=loc(i+(left?0:1)),yy=743+69*f;
              const now=live.some(e=>e.contact.string===(left?4:3)-i&&e.contact.fret===near+(left?4:0));
              const open=!left&&moved&&i!==1;
              const guessed=!left&&(k==='guess'||(k==='predict'&&i===1));
              const mark=k==='solve'&&t>=.75&&t<5.25&&last&&last.midi===[57,62,66][i];
              if(now)circle(xx,yy,30,gold,3);
              if(guessed){
                circle(xx,yy,23,muted,2);text('?',xx,yy+10,28,muted,650);
                continue;
              }
              const colour=now||mark?gold:paper;
              if(open){circle(xx,yy,22,green);circle(xx,yy,22,colour,4)}
              else circle(xx,yy,23,colour);
              const hide=k==='listen'||k==='puzzle';
              const numbers=['solve','predict','shift','open','guess'].includes(k);
              if(!hide)text(numbers?String(near+(left?4:0)):showing[i],xx,yy+9,25,open?colour:ink,680);
              if(!left&&k==='solve'&&i===1)circle(xx,yy,30,gold,3);
            }
          }
          diagram(204,true);diagram(523,false);
          if(k==='listen')caption(hits[0].id==='triangle'?'Listen to the triangle':'Listen to the line');
          if(k==='pair')caption(last?({57:'A   and   A',62:'D   and   D',66:'F♯   and   F♯'}[last.midi]):'Listen in pairs');
          if(k==='puzzle')caption('Thicker strings on the left');
          if(k==='predict')caption('Why does this dot go farther?');
          if(k==='solve')caption('7   7   7       →       2   3   2');
          if(k==='shift')caption(shift>.5?'The line is now at fret 5':'Start at fret 7');
          if(k==='guess')caption('2 − 2 = ?');
          if(k==='open')caption(moved?'Open    ·    fret 1    ·    open':'Two frets back');
          if(k==='inside')caption('G    C    E    on both sides');
          if(isTune)caption(flat>.5?'C major':'D major');
          if(k==='close')caption('C    →    D    →    C');
          const cue=k==='listen'||isTune;
          if(cue)line(k==='up'||(k==='listen'&&title.startsWith('Why'))?134:453,654,
            k==='up'||(k==='listen'&&title.startsWith('Why'))?274:593,654,gold,3);
        }
        line(52,1197,668,1197,'#cfc8ba',4);
        line(52,1197,52+616*(start+t)/duration,1197,rust,4);
        return cv.toDataURL('image/jpeg',.95).split(',')[1];
      };
    });
    const file=fs.openSync(path.join(temp,'images.mjpg'),'w');
    for(const [i,page] of pages.entries()){
      const take=Math.floor(.67*page.d*fps);
      const frames=await p.evaluate(([page,seconds,rate,proof,take])=>
        (proof?[take]:Array.from({length:page.d*rate},(_,j)=>j)).map(n=>pageAt(page,n/rate,seconds)),
        [page,seconds,fps,proof,take]);
      for(const [j,b] of frames.entries()){
        const buf=Buffer.from(b,'base64');
        if(proof||j===take)fs.writeFileSync(path.join(temp,i+'.jpg'),buf);
        fs.writeSync(file,buf);
      }
    }
    fs.closeSync(file);
  }finally{await browser.close()}
  if(proof)return;
  execFileSync(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','mjpeg','-framerate',String(fps),
    '-i',path.join(temp,'images.mjpg'),'-f','f32le','-ar','48000','-ac','1','-i',path.join(temp,'guitar.f32'),
    '-vf','fps=24,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p','-colorspace','bt709','-color_trc','bt709','-color_primaries','bt709',
    '-c:v','libx264','-crf','16','-preset','fast','-threads','4','-c:a','aac','-b:a','144k','-movflags','+faststart',
    '-metadata','title=Why is D a triangle?','-metadata','artist=Interval',
    '-metadata','comment=Original study. Guitar from Meta Open Sound, CC0. Tuning geometry at fretscience.com/2022/09/26/standard-tuning-geometry',
    path.join(output,'Triangle.mp4')],{windowsHide:true});
}
main().catch(e=>{console.error(e);process.exitCode=1});
