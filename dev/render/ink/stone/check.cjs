// Reuse the original Afterlight phrase, chart events, clock and framing.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {root,run,open,modes,metrics}=require('../../truth/set-1121/afterlight/session.cjs');
const {sample,prepare}=require('../../truth/set-1121/afterlight/capture.cjs');
const fallback=process.argv.includes('--fallback');
const dest=process.env.MARKER_EVIDENCE;
const {PNG}=require('pngjs');
// Read the played E on the D string. Sample the lower half of the rim to
// avoid counting the day window reflection, and the sheet above the note
// to avoid counting the small shadow underneath.
function measure(image,where) {
  const {width,data}=image;
  const x=where.x,y=where.y,r=where.r;
  const buckets={letter:[],face:[],rim:[],paper:[]};
  const median=xs=>xs.sort((a,b)=>a-b)[Math.floor(xs.length/2)];
  for(let j=Math.floor(y-1.48*r);j<y+1.48*r;j++)for(let i=Math.floor(x-1.48*r);i<x+1.48*r;i++){
    const u=(i+.5-x)/r,v=(j+.5-y)/r,d=Math.hypot(u,v);
    const z=4*(j*width+i);
    const R=data[z],G=data[z+1],B=data[z+2],Y=.213*R+.715*G+.072*B;
    if(d<.41)buckets.letter.push(Y);
    if(d>.53&&d<.71&&v>.18)buckets.face.push(Y);
    if(d>.85&&d<.94&&v>0)buckets.rim.push([R,G,B]);
    if(d>1.15&&d<1.42&&v<-.43)buckets.paper.push(R-B);
  }
  const {letter,face,rim,paper}=buckets;
  letter.sort((a,b)=>a-b);
  const round=Math.round;
  return {
    low:round(letter[Math.floor(.13*letter.length)]),
    high:round(letter[Math.floor(.85*letter.length)]),
    body:round(median(face)),amber:rim.filter(([a,b,c])=>a>190&&b>84&&a-c>70).length/rim.length,
    warmth:round(median(paper))
  };
}
async function inspect(browser,url,theme){
  const p=await open(browser,url,theme,modes.candidate,{size:[412,749],fail:fallback?'missing':undefined});
  try{
    const events=await prepare(p,0);
    const scene=await p.evaluate(metrics);
    const rail=scene.css[0][1],neck=scene.css[2][1];
    const y=Math.floor(rail[1])-2;
    const clip={x:0,y,width:412,height:Math.ceil(neck[1]+neck[3]-y+12)};
    assert.equal(scene.stats.state,fallback?'fallback':'ready');
    const e=scene.marks.find(m=>m[0]==='2:2');
    assert.equal(e[1],'E');
    if(!fallback)assert.equal(e[7],theme==='light'?7:6);
    assert(events.some(event=>event.id===e[0]));
    const where=await p.evaluate(({id,clip})=>{
      const k=study.board.marks.find(k=>k.id===id);
      const rect=k.shapeEl.getBoundingClientRect();
      return {x:(rect.left+rect.width/2-clip.x)*devicePixelRatio,
        y:(rect.top+rect.height/2-clip.y)*devicePixelRatio,r:k.M*devicePixelRatio};
    },{id:e[0],clip});
    const frames=[];
    for(const ms of [-1,18,180,1500,6500]){
      const frame=await p.evaluate(sample,ms);
      if(ms===18||ms===1500)continue;
      assert.equal(frame.faces.some(([id])=>id===e[0]),ms===180);
      if(!fallback)assert.equal(frame.painted.includes(e[0]),ms===180);
      const png=await p.screenshot({clip});
      frames.push(measure(PNG.sync.read(png),where));
      if(dest){
        fs.mkdirSync(dest,{recursive:true});
        fs.writeFileSync(path.join(dest,(fallback?'fallback-':'jam-')+theme+'-'+ms+'.png'),png);
      }
    }
    console.log(theme,where,frames);
    const [rest,playing,release]=frames;
    assert(rest.amber<.03 && release.amber<.03,'Unexpected resting rim');
    assert(playing.warmth-rest.warmth>15,'No colour cast onto paper');
    if(theme==='light'){
      assert(playing.amber>.21,'Missing luminous rim on slate');
      assert(playing.high>225 && playing.high-rest.high>36,'Missing inlay light');
      // The through-lit shoulder shipped after the original rim-only study.
      // On the pre-motion renderer at 180 ms, slate measured 22 → 61
      // (analytic fallback 27 → 63). Protect both its depth and transmission.
      assert(rest.body<35 && playing.body-rest.body>25 && playing.body<80,'Slate transmission outside the polished range');
    }else{
      assert(playing.body-rest.body>45,'Ivory lost transmission');
      assert(playing.low<50 && playing.high-playing.low>150,'Night letter washed out');
    }
    for(const key of ['body','high','low','warmth'])
      assert(Math.abs(release[key]-rest[key])<=2,'Light remained after release on '+key);
    assert.deepEqual(p.issues,[]);
  }finally{await p.close()}
}
run(process.env.INK_DIR||root,async(browser,url)=>{
  for(const theme of ['light','dark'])await inspect(browser,url,theme);
}).catch(e=>{console.error(e);process.exitCode=1});
