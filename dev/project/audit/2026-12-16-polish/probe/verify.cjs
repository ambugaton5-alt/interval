const fs=require('fs'),path=require('path'),sha=p=>require('crypto').createHash('sha256').update(fs.readFileSync(p)).digest('hex'), f=process.argv[2], files={}, mismatch=[];
function check(p){
 if(p.replaceAll('\\','/').startsWith('dev/tools/desktop/out'))return
 if(fs.statSync(path.join(f,p)).isDirectory())return fs.readdirSync(path.join(f,p)).forEach(n=>check(p+'/'+n));
 files[p]=sha(path.join(f,p));if(!fs.existsSync(p)||files[p]!==sha(p))mismatch.push(p)
}
for(let p of fs.readdirSync(f))if(p!=='dev')check(p)
for(let p of ['dev/src','dev/corpus','dev/content','dev/tools','dev/tests'])check(p)
console.log(files['index.html'],Object.keys(files).length,mismatch)
fs.writeFileSync(path.join(__dirname,'../build.json'),JSON.stringify({node:process.version,head:'bc21e71',mismatch,files},null,1))
