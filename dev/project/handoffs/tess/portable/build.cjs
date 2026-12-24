// Run from the checkout root with Playwright on NODE_PATH. No server or account.
const fs=require("node:fs"), path=require("node:path"), assert=require("node:assert/strict");
const {chromium}=require("playwright");
const read=file=>fs.readFileSync(file,"utf8"), base64=file=>fs.readFileSync(file).toString("base64");
const inst=JSON.parse(read("inst/acoustic-hd.json"));
const js=read("tess.js");
const css=read("dev/src/library/library.css").split("/* Play with Tess.")[1].split("*/").slice(1).join("*/");
const lines=JSON.parse(read("inst/tess/v1.json")), clips={};
for(const entry of Object.values(lines)) for(const voice of ["A","B"]) clips[entry[voice]]=base64("inst/tess/"+entry[voice]);
const use=new Set(), tuning=[40,45,50,55,59,64];
for(const match of js.matchAll(/"([0-9x]{6})"/g))
  [...match[1]].forEach((f,i)=>{if(f!=="x")use.add(i+"-"+(tuning[i]+Number(f)));});
for(const str of [2,3,4]) for(let fret=0;fret<=5;fret++) use.add(str+"-"+(tuning[str]+fret));
assert.equal(use.size,27);
const groups={};
for(const key of use){
  const [s,p]=key.split("-").map(Number);
  const hit=inst.zones.find(z=>z.str===s && z.root===p && z.vlo<=.65 && z.vhi>.65);
  assert(hit,key);
  (groups[hit.part]||=[]).push({key,offset:hit.start/inst.sr,tune:hit.tune});
}
async function render(){
  const chrome=await chromium.launch({channel:"chrome",args:["--mute-audio"]});
  const notes={};
  try{
    const page=await chrome.newPage({offline:true});
    for(const [k,rows] of Object.entries(groups)){
      const data=base64("inst/"+inst.parts[k].file);
      Object.assign(notes,await page.evaluate(async({rows,data})=>{
        // Render only the required notes, pitch corrected, balanced, tapered and downsampled.
        const ctx=new OfflineAudioContext(1,1,48000);
        const bank=await ctx.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer);
        const out={};
        for(const {key,offset,tune} of rows){
          const sr=24000, size=sr*3, off=new OfflineAudioContext(1,size,sr);
          const src=off.createBufferSource();
          src.buffer=bank;
          src.playbackRate.value=2**(tune/1200);
          src.connect(off.destination);
          src.start(0,offset);
          const audio=(await off.startRendering()).getChannelData(0);
          const peak=audio.reduce((top,n)=>Math.max(top,Math.abs(n)),0);
          const rms=Math.sqrt(audio.slice(0,sr*.28).reduce((sum,n)=>sum+n*n,0)/(sr*.28));
          if(!(peak>.002 && rms>.001))throw Error("Silent note "+key);
          const scale=Math.min(.32/peak,.062/rms);
          const bytes=new Uint8Array(Int16Array.from(audio,(x,i)=>x*32767*scale*Math.min(1,i/16,(size-i)/1600)).buffer);
          let bin="";
          for(let n=0;n<bytes.length;n+=8192)bin+=String.fromCharCode(...bytes.subarray(n,n+8192));
          out[key]=btoa(bin);
        }
        return out;
      },{rows,data}));
    }
  } finally {await chrome.close()}
  const html=`<!DOCTYPE html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; media-src data:">
<title>Interval · Play with Tess</title>
<style>
@font-face{font-family:Newsreader;src:url(data:font/woff2;base64,${base64("fonts/folio-newsreader-normal-6e4f2958c3.woff2")})}
@font-face{font-family:"Instrument Sans";src:url(data:font/woff2;base64,${base64("fonts/folio-instrument-normal-2ee17598a9.woff2")})}
*{box-sizing:border-box}body{--iv-ink:#192721;--iv-surface:#fffcf5;margin:auto;padding:10px 9px 25px;max-width:1000px;font:500 15px/1.4 "Instrument Sans",sans-serif;background:#f1efe8;color:var(--iv-ink)}
header{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:13px;margin:3px 6px 11px}
header strong{font:550 25px Newsreader,serif;letter-spacing:-.035em;padding-top:3px}
footer{font-size:14px;margin:6px 9px}footer p{margin:.4em 0}
${css}
.iv .ts-tools,.iv button[data-k="tess-close"],.iv .ts-head>strong{display:none!important}
.iv .ts-head{justify-content:center}.iv .ts-head .ts-tabs{width:100%;justify-content:space-evenly}
.iv .iv-tess{margin-bottom:14px}
</style>
<body class="iv"><header><strong>Play with Tess</strong><span>Interval · Standalone</span></header>
<main class="iv-tess"><p>Download this file and open it in your browser to play along. A file preview can only show this message.</p></main>
<footer><p>Tap <strong>Hear Tess</strong> to listen. Choose Voice A or Voice B to compare the two synthetic readings.</p>
<details><summary>About the sound</summary><p>Standard guitar, no capo. Guitar recordings from Meta Open Sound (CC0). Both voices were generated locally with Kokoro. The full reference and practice tools are in Interval.</p></details></footer>
<script>
(function(fetch){${js}})(fileFromScore);
const content=${JSON.stringify({lines,clips,notes})};
${read(path.join(__dirname,"player.js"))}
</script></html>`;
  const dest=path.join(__dirname,"Play-with-Tess.html");
  fs.writeFileSync(dest,html);
  console.log(dest,fs.statSync(dest).size,"bytes",Object.keys(notes).length,"notes",Object.keys(clips).length,"clips");
}
render().catch(e=>{console.error(e);process.exitCode=1});
