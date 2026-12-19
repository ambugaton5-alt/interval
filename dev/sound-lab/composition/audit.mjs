// Descriptions of the performed notes, not a quality score.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
export function describe({events,song,changes}){
  const n=changes.length, beat=60/song.tempo, sub=song.style==='jazz'?3:4;
  const bars=changes.map(()=>({keys:[],bass:[],drums:[]}));
  for(const e of events){
    const slot=Math.round(e.t/beat*sub);
    if(slot<0||slot>=n*4*sub||!['on','hit'].includes(e.k))continue;
    const a=bars[Math.floor(slot/(4*sub))][e.inst];
    if(!a)continue;
    a.push([slot%(4*sub),e.n??e.p]);
  }
  const rhythm=a=>[...new Set(a.map(x=>x[0]))].join('.');
  const trace=bars.map(b=>rhythm(b.keys));
  const pattern=id=>bars.map(b=>b[id].map(a=>a.join(':')).sort().join(' '));
  const top=bars.flatMap(b=>[...new Set(b.keys.map(x=>x[0]))].map(t=>Math.max(...b.keys.filter(a=>a[0]===t).map(x=>x[1]))));
  const focus=trace.filter(Boolean), unique=new Set(focus);
  const repeat=(id)=>{
    const s=pattern(id).filter(Boolean);
    return Math.round(100*Math.max(0,...s.map(p=>s.filter(x=>x===p).length))/Math.max(1,s.length));
  };
  return {title:song.title,bars:n,opening:trace.slice(0,4).join('|'),firstRest:trace.indexOf('')+1,
    downbeats:Math.round(100*focus.filter(s=>s.split('.')[0]==='0').length/focus.length),
    active:focus.length,keysRhythms:unique.size,mostCommonDrumPercent:repeat('drums'),
    mostCommonBassPercent:repeat('bass'),topRange:[Math.min(...top),Math.max(...top)]};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const out='dev/sound-lab/out/composition/';
  mkdirSync(out,{recursive:true});
  const read=f=>JSON.parse(readFileSync(f,'utf8'));
  const rows=read('dev/src/band/tracks-v2.json').tracks.filter(t=>t.tags.includes('exchange'))
    .map(t=>describe(read('dev/sound-lab/out/musicians/221/'+t.id.slice(3)+'-exchange.json')));
  console.table(rows);
  writeFileSync(out+'audit.json',JSON.stringify(rows,null,2));
}
