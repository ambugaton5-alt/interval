// Render the phone lesson from the eight finished studies in Last-note.html.
// Set NODE_PATH to Playwright and run node phone.cjs <FFmpeg executable>.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const sr=48000, fps=8, out=path.join(__dirname,'output');
const session=fs.mkdtempSync(path.join(os.tmpdir(),'interval-last-note-'));
console.log(session);
const clips=[
  [null, 5.5,'Listen','How late can the last note be?','Tap when the guitar strums. Which time does the high note move after your tap?'],
  [0,7.5,'Compare','Take one','Tap once with the strum. Follow the highest note.'],
  [1,7.5,'Compare','Take two','Tap in the same place. When does the high note move?'],
  [1,9,'Listen again','Take two.','The bass lands on one. The high G rings across the change and drops to F♯ on two.','show'],
  [1,9,'Sing','One word','Sing “stay” on the high G. Carry the vowel down with the tune. Any octave will do.','stay'],
  [2,9,'Your turn','When would you come down?','Sing “stay” as if someone had a hand on the doorknob. I’ll leave the ending to you.','sing'],
  [2,8,'Your turn','Once more','This time they’ve already opened the door. How long would you hold that G?','sing'],
  [5,7,'Two strings','Which note stays put?','Listen to the lower note in each pair.','pair'],
  [5,9,'Count from D','A fourth falls to a third','D stays put. Count D, E, F, G. That’s four. G slips down one fret to F♯. Count again. D, E, F♯.','count'],
  [1,10,'Name the sound','A 4–3 suspension','G fits the first chord. Hold it over the new bass as a fourth, then let it fall to the third.','show'],
  [3,8.5,'Compare','One fret','I’ll change one note in the next take. Listen for the exact moment the two part company.','fork'],
  [4,8.5,'Compare','Two frets','All the way up to the last note, both endings are still possible.','fork'],
  [2,10,'Choose','Your ending','D and A fit both chords. Sing G down to F♯ for D major, or one fret farther to F for D minor.','pick'],
  [6,15.5,'Four bars','Two “stays”','One leads to A, the other back to D. Which one hangs on longer?','full'],
  [6,15.5,'Listen again','The second one','The first “stay” lands on beat two of A. The next waits until beat three of D.','answer'],
  [7,16,'Your part','Swap the waits','Come in on each marked four. Sing the first “stay” longer this time.','guest'],
  [null,5.5,'Tomorrow','Try it from memory','Which “stay” would you sing just as the door clicks shut?']
];

async function main(){
  fs.mkdirSync(out,{recursive:true});
  const browser=await chromium.launch({channel:'chrome',args:['--mute-audio','--disable-webgl']});
  try{
    const page=await browser.newPage();
    await page.goto(pathToFileURL(path.join(__dirname,'Last-note.html')).href);
    const parts=await page.evaluate(async rate=>{
      const parts=[];
      for(let i=0;i<8;i++){
        const c=new OfflineAudioContext(1,Math.ceil((tracks[i].duration+.22)*rate),rate);
        ctx=c;c.resume=()=>Promise.resolve();
        await play(i);
        if(!current)throw new Error('Note render failed');
        const data=(await c.startRendering()).getChannelData(0);
        const pcm=new Int16Array(data.length);
        for(let j=0;j<pcm.length;j++)pcm[j]=Math.round(data[j]*32767);
        const src=new Uint8Array(pcm.buffer);let raw='';
        for(let j=0;j<src.length;j+=4096)raw+=String.fromCharCode(...src.subarray(j,j+4096));
        parts.push(btoa(raw));stop();
      }
      return parts;
    },sr);
    const seconds=clips.reduce((sum,c)=>sum+c[1],0);
    const track=Buffer.alloc(sr*seconds*2);
    let cursor=0,frame=0;
    for (const [i,d,,title] of clips){
      if(i!=null){
        const part=Buffer.from(parts[i],'base64');
        const lead=(d-(i>=6?12:i===5?3:6))/2;
        const start=cursor+lead-.055;
        assert(start+part.length/(2*sr)<cursor+d);
        part.copy(track,Math.round(sr*start)*2);
      }
      console.log(cursor,title);
      cursor+=d;
    }
    fs.writeFileSync(path.join(session,'score.pcm'),track);
    await page.evaluate(async()=>{
      await Promise.all(['italic 500 60px Newsreader','550 75px Newsreader','600 22px "Instrument Sans"','400 32px Signs'].map(f=>document.fonts.load(f)));
      const c=document.createElement('canvas');
      c.width=720;c.height=1280;
      const g=c.getContext('2d');
      const green='#173f36',ink='#1b3029',brass='#f5d196',paper='#fcf8ef',clay='#a24e2e';
      function line(x,y,w,color,h=1.6){g.fillStyle=color;g.fillRect(x,y,w,h)}
      function circle(x,y,r,color){g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()}
      function text(s,x,y,size,opt={}){
        const {align='left',color=ink,sans=false,weight=520,italic=false,space=0,max=609}=opt;
        g.font=(italic?'italic ':'')+weight+' '+size+'px Signs,'+(sans?'"Instrument Sans"':'Newsreader');
        g.textAlign=align;g.fillStyle=color;g.letterSpacing=space+'px';
        if(s==null)return;
        if(g.measureText(s).width>max+2)throw Error('Too wide '+s);
        g.fillText(s,x,y);
      }
      function para(s,y,size,step,max,opt){
        const words=s.split(' ');text(null,0,0,size,opt);let row='';
        for(let w of words){
          const next=row?row+' '+w:w;
          if(g.measureText(next).width>max){text(row,56,y,size,opt);row=w;y+=step}
          else row=next;
        }
        text(row,56,y,size,opt);return y;
      }
      window.draw=([ix,d,label,title,body,mode],k,j,total)=>{
        let t=k/8;
        const n=ix===5?4:ix>=6?16:8;
        const age=t-(d-n*.75)/2;
        const beat=Math.floor(age/.75),playing=beat>=0&&beat<n;
        const full=ix>=6, pair=ix===5;
        g.fillStyle=paper;g.fillRect(0,0,720,1280);
        for(let i=0;i<3;i++)line(55,84+13*i,46,green,2);
        circle(65,110,6,green);circle(90,84,6,green);
        text('Interval',113,110,43,{weight:620,space:-1.2});
        text('GUITAR   /   80 BPM',664,104,22,{sans:true,align:'right',weight:650,space:2});
        line(56,150,608,'#cfc5b2');
        text(label.toUpperCase(),56,229,26,{color:clay,space:3,sans:true,weight:680});
        const titleEnd=para(title,340,j===0?78:80,86,602,{weight:570,space:-2.3});
        const bottom=para(body,titleEnd+82,44,55,602,{weight:435});
        if(bottom>713)throw Error(title+' ends at '+bottom);
        g.beginPath();g.roundRect(46,756,628,366,24);g.fillStyle=green;g.fill();
        const bright={align:'center',color:paper}, small={...bright,sans:true,weight:550};
        if(ix===null){
          const ending=j>0;
          text(ending?'Two chords, one word':'Two takes',360,863,43,bright);
          for(let m=0;m<6;m++) line(119,912+21*m,482,'#fdf7e559',1+m*.44);
          circle(ending?404:243,912,14,brass);
          circle(ending?262:393,1017,14,brass);
          text(ending?'G     →     D':'Listen for the high note',360,1084,32,small);
        } else {
        const after=beat>=4,mark=beat>=5;
          let cue='',below='';
          if(mode==='show'){
            cue=beat<3?'G':mark?'F♯':'G';
            below=after?(mark?'D major':'Dsus4'):'Over the G chord';
            if(beat<3)cue='Follow the tune';
          }else if(mode==='sing'||mode==='stay'||mode==='pick'){
            cue=beat<3?'D    E    G':'Stay';
            below=beat<3?'Join on the high G':mode==='stay'?(mark?'Down to F♯':'Hold G'):mode==='pick'?'Choose F♯ or F':'Choose when to come down';
          }else if(pair){
            cue=mode==='pair'?(beat<2?'First pair':'Second pair'):(beat<2?'D    +    G':'D    +    F♯');
            below=mode==='pair'?'Follow the lower note':beat<2?'Fourth':'Third';
          }else if(mode==='fork'){
            cue=mark?(ix===3?'D major':'D minor'):'G';
            below=mark?(ix===3?'G down to F♯':'G down to F'):after?'Still G over D':'Listen for the high G';
          }else if(full){
            const bar=Math.max(0,Math.min(3,Math.floor(beat/4)));
            for(let m=0;m<4;m++)text(['D','A','G','D'][m],150+140*m,866,72,{...bright,color:bar===m?(playing?brass:paper):'#a8bdb5',weight:bar===m?650:400});
            below=mode==='guest'?beat<3?'Sing on four':beat<8?'D down to C♯':beat<11?'Again on four':'G down to F♯':mode==='answer'?beat<3?'Listen for the D':beat<5?'Hold D':beat<8?'C♯ on two':beat<11?'Listen for the G':beat<14?'Hold G':'F♯ on three':beat<3?'Listen':beat<8?'First “stay”':beat<11?'Listen':'Second “stay”';
          }else{
            cue=beat<0?'Ready':after?'Tap':'Listen';
            if(beat>4)cue='Listen';
            below='Tap with the strum';
          }
          if(!full)text(cue,360,889,65,{...bright,italic:cue==='Stay',color:cue==='Stay'||cue==='Tap'?brass:paper});
          text(below,360,964,33,{...small,max:593});
          const count=full?16:n, gap=full?35:pair?114:68;
          for(let m=0;m<count;m++){
            const x=360+(m-(count-1)/2)*gap;
            const hit=beat===m;
            const radius=full?16:26;
            if(hit)circle(x,1049,radius,brass);
            if(mode==='guest'&&(m===3||m===11)){
              g.strokeStyle=brass;g.lineWidth=2;g.beginPath();g.arc(x,1049,radius,0,Math.PI*2);g.stroke();
            }
            text(String(m%4+1),x,1049+(full?8:11),full?22:31,{...small,color:hit?ink:m%4===0?paper:'#b4c8bb',weight:hit?720:550});
          }
        }
        line(56,1186,608,'#d6ccba',4);
        line(56,1186,608*(j+t/d)/total,clay,4);
        return c.toDataURL('image/jpeg',.93).split(',')[1];
      };
    });
    const file=fs.openSync(path.join(session,'pages.mjpg'),'w');
    for(const [j,c] of clips.entries()){
      const count=c[1]*fps;
      for(let k=0;k<count;k++){
        const jpg=Buffer.from(await page.evaluate(a=>window.draw(...a),[c,k,j,clips.length]),'base64');
        if(k===Math.floor(count*.6))fs.writeFileSync(path.join(session,j+'.jpg'),jpg);
        fs.writeSync(file,jpg);frame++;
      }
    }
    fs.closeSync(file);
    assert.equal(frame,seconds*fps);
    console.log('Frames',frame,'length',seconds);
  }finally{await browser.close()}
  if(process.argv[2]==='--frames')return;
  encode(session);
}
function encode(location){
  execFileSync(process.argv[2]||'ffmpeg',['-hide_banner','-loglevel','error','-y',
    '-f','mjpeg','-framerate','8','-i',path.join(location,'pages.mjpg'),
    '-f','s16le','-ar','48000','-ac','1','-i',path.join(location,'score.pcm'),
    '-vf','fps=24,format=yuv420p','-c:v','libx264','-crf','17','-preset','fast','-threads','4',
    '-af','volume=3dB','-c:a','aac','-b:a','144k','-movflags','+faststart',
    '-metadata','title=How late can the last note be?','-metadata','artist=Interval',
    '-metadata','comment=Original Interval study. Steel-string guitar from Meta Open Sound (CC0).',
    path.join(out,'Last-note.mp4')],{windowsHide:true});
}
if(process.argv[3])encode(process.argv[3]);
else main().catch(e=>{console.error(e);process.exitCode=1});
