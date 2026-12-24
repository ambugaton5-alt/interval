// Export a half-speed loop of the same app frames for inline viewing.
const fs=require('node:fs'),path=require('node:path'),sharp=require('sharp');
const html=fs.readFileSync(path.join(__dirname,'Wet-ink.html'),'utf8');
const {times,frames}=JSON.parse(html.split('const {times,frames}=')[1].split(';\nconst get=')[0]);
const pages=frames.dark.map(url=>Buffer.from(url.split(',')[1],'base64'));
const delay=times.map((t,i)=>i===0?500:i===times.length-1?450:2*(times[i+1]-t));
sharp(pages,{join:{animated:true}}).webp({quality:93,effort:4,loop:0,delay})
  .toFile(path.join(__dirname,'E-major.webp')).then(console.log);
