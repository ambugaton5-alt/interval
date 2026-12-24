// A portable audition. Embed only app output and original synthetic lines.
import {readFileSync as read,writeFileSync as write,readdirSync} from "node:fs";
import {fileURLToPath} from "node:url";
import path from "node:path";
const dir=fileURLToPath(new URL(".",import.meta.url));
const local=f=>path.join(dir,f);
const url=(file,mime)=>"data:"+mime+";base64,"+read(file).toString("base64");
const lines=JSON.parse(read(local("takes/lines.json"),"utf8"));
const files=readdirSync(local("takes"));
const voices=["A","B"];
const items=[
  ["With the guitar","finger"],["A question","moved"],["The B string","four"],
  ["The missing third","five"],["Time","time"]
].map(([label,key],i)=>{
  const recording={label,words:lines[key].replaceAll("'","’"),clips:{}};
  if(!i) recording.words+="   ·   "+lines.ask.replaceAll("'","’");
  for(const v of voices){
    if(!i) recording.clips[v]=url(local("Tess-"+v+".wav"),"audio/wav");
    else recording.clips[v]=url(local("takes/"+files.find(x=>x.slice(0,-15)===v+"-"+key)),"audio/mpeg");
  }
  return recording;
});
let page=read(local("listen.html.in"),"utf8");
page=page.replace("@@TAKES@@",JSON.stringify(items))
  .replace("@@SERIF@@",url("fonts/folio-newsreader-normal-6e4f2958c3.woff2","font/woff2"))
  .replace("@@SANS@@",url("fonts/folio-instrument-normal-2ee17598a9.woff2","font/woff2"));
write(local("Listen.html"),page);
