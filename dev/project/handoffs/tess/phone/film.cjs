const fs=require("node:fs"),path=require("node:path"),{chromium}=require("playwright");
const dir=process.argv[2],tmp=f=>path.join(dir,f);
const rate=48000, firstEnd=9.25, secondEnd=18.7, fps=16;
const proof=new Float32Array(fs.readFileSync(tmp("guitar.f32le")).buffer);
const cues=JSON.parse(fs.readFileSync(tmp("cues.json"),"utf8"));
// Exclude the release of the note that opened the reveal before this take.
proof.fill(0,0,Math.floor((cues[0].t-.012)*rate)*2);
const seconds=secondEnd+proof.length/2/rate+1.25;
const sound=new Float32Array(Math.ceil(seconds*fps)/fps*2*rate);
for(const [v,at,end] of [["A",0,8.33],["B",firstEnd,8.54]]){
  const wav=fs.readFileSync(path.join(__dirname,"..","Tess-"+v+".wav"));
  for(let i=0;i<end*2*rate;i++)sound[2*rate*at+i]=wav.readInt16LE(44+i*2)/32768;
}
sound.set(proof,secondEnd*rate*2);
fs.writeFileSync(tmp("mix.f32"),Buffer.from(sound.buffer));
const peak=[];
for(let i=0;i<sound.length;i+=960){
  let sum=0;
  for(let j=i;j<i+960 && j<sound.length;j++)sum+=sound[j]**2;
  peak.push((sum/960)**.25);
}
const font=file=>"data:font/woff2;base64,"+fs.readFileSync("fonts/folio-"+file+".woff2").toString("base64");
(async()=>{
  const b=await chromium.launch({channel:"chrome",args:["--disable-webgl","--mute-audio"]});
  try{
    const p=await b.newPage();
    await p.setContent('<style>@font-face{font-family:N;src:url('+font("newsreader-normal-6e4f2958c3")+')}@font-face{font-family:I;src:url('+font("instrument-normal-2ee17598a9")+')}</style><canvas width="720" height="1280"></canvas>');
    await p.evaluate(async({peak,cues,seconds,firstEnd,secondEnd})=>{
      await Promise.all([document.fonts.load("600 72px N"),document.fonts.load("550 36px I")]);
      const canvas=document.querySelector("canvas"), c=canvas.getContext("2d");
      const jade="#16483e", ink="#192c27", muted="#435951", cream="#f7f3e9", gold="#ffdf99";
      function text(s,x,y,size,face="I",color=ink,weight=550,align="center"){
        c.fillStyle=color;c.font=weight+" "+size+"px "+face;c.textAlign=align;c.textBaseline="middle";
        c.fillText(s,x,y);
      }
      function block(x,y,w,h,fill,r=0){
        c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill();
      }
      function dot(x,y,r,color){
        c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
      }
      function wrap(str,y){
        const lines=[];let line="";
        c.font="520 43px N";
        for(const word of str.split(" ")){
          if(c.measureText(line+" "+word).width>596){lines.push(line);line=""}
          line=(line+" "+word).trim();
        }
        if(line)lines.push(line);
        if(lines.length>4)throw Error(str);
        lines.forEach((s,i)=>text(s,360,y+(i-(lines.length-1)/2)*51,43,"N",ink,520));
      }
      const bg=c.createLinearGradient(80,345,575,760);
      bg.addColorStop(0,"#32685b");bg.addColorStop(.55,"#18483f");bg.addColorStop(1,"#0a2627");
      window.frame=t=>{
        const demo=t>=secondEnd, a=t<firstEnd, now=t-(demo?secondEnd:a?0:firstEnd);
        const strike=a?3.75:3.88;
        const done=cues.filter(e=>e.t<=now),scene=done.filter(e=>e.label).at(-1);
        const talk=demo && done.filter(e=>e.words!=null).at(-1)?.words;
        const current=demo?scene?.index||0:Number(now>=strike+1.5);
        const omitted=demo && scene?.mode==="omit", solo=demo && (!scene||scene.mode==="solo");
        const caption=demo ? talk|| (omitted?"Without string 3, both grips give you the same notes.":solo?"One fret separates G♯ and G.":current?"E minor. Just that one note moved.":"E major. Listen for the third.") :
          now<strike?"Listen to these two chords. I’m going to lift one finger.":now<strike+3?"Keep your ear on the middle strings.":"Which string gave me away?";
        const heading=demo?(omitted?"Leave it out":solo?"String 3":"Put it back"):"One finger";
        block(0,0,720,1280,cream);
        text("interval",52,80,39,"I",ink,680,"left");
        text("PLAY WITH TESS",670,80,24,"I",muted,640,"right");
        block(48,127,624,2,"#182a2738");
        text(heading,48,222,69,"N",ink,570,"left");
        if(c.measureText(heading).width>418) throw Error("Title width "+heading);
        block(495,176,179,64,jade,32);
        text(a?"Voice A":"Voice B",584,208,28,"I",cream,600);
        block(38,304,644,489,bg,28);
        for(let k=0;k<4;k++){
          text(k||"Open",180+137*k,351,24,"I","#d2e2d9");
          if(k<3)block(248+137*k,379,k===0?5:2,350,k===0?"#f5ecd1":"#f5ead076");
        }
        for(let i=0;i<6;i++){
          const y=409+i*58, str=5-i;
          const live=demo?done.find(e=>e.str===str && now<e.t+e.dur):null;
          const age=demo?(live?now-live.t:99):now-strike-1.5*current-.022*str;
          const pulse=age>=0&&age<1.32?1-age/1.32:0;
          const active=!!pulse && (!demo||!!live);
          const at=[0,0,current?0:1,2,2,0][i];
          const x=180+137*at;
          text(i+1,83,y,24,"I",i===2&&demo?gold:"#d4e0dc");
          block(112,y,530,1.3+.37*i,active?gold:"#d4d9ce88");
          if(!demo||omitted&&i===2){
            if(active){c.shadowBlur=18;c.shadowColor=gold;block(112,y-1,530,4,gold);c.shadowBlur=0}
            if(omitted)text("×",180,y,40,"I",gold);
            continue;
          }
          const focus=i===2;
          c.shadowBlur=active?24:3;c.shadowColor=active?(focus?gold:"#adffdf"):"#092320";
          dot(x,y,23,focus?gold:active?"#b4ffdf":"#3d695f");c.shadowBlur=0;
          if(focus) {c.beginPath();c.arc(x,y,27,0,Math.PI*2);c.lineWidth=1.6;c.strokeStyle=gold;c.stroke()}
          text(["E","B",current?"G":"G♯","E","B","E"][i],x,y,23,"I",active||focus?ink:cream,640);
        }
        const label=demo?(omitted?"E and B only":current?"Em   ·   G":"E   ·   G♯"):now<strike?"Listen":current?"Second chord":"First chord";
        text(label,360,755,29,"I",gold,610);
        wrap(caption.replaceAll("'","’"),944);
        for(let n=0;n<78;n++){
          const value=peak[Math.floor(t*100)+n-39]||.006,h=3+value*100;
          block(50+8*n,1123-h/2,4,h,n<39?jade:"#a8b4ab",2);
        }
        block(50,1190,620,4,"#cccec4");block(50,1190,620*t/seconds,4,jade);
        return canvas.toDataURL("image/jpeg",.91).split(",")[1];
      };
    },{peak,cues,seconds,firstEnd,secondEnd});
    const selected=new Set([1,4,8,10,15,19,23,25,28,30,33,36,38,39,40].map(t=>t*fps));
    const file=fs.openSync(tmp("film.mjpg"),"w");
    for(let i=0;i<Math.ceil(seconds*fps);i++){
      if(process.argv.includes("--proof")&&!selected.has(i))continue;
      const frame=Buffer.from(await p.evaluate(t=>window.frame(t),i/fps),"base64");
      fs.writeSync(file,frame);
      if(selected.has(i))fs.writeFileSync(tmp("still"+(i/fps)+".jpg"),frame);
    }
    fs.closeSync(file);
    console.log("Duration",seconds);
  } finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
