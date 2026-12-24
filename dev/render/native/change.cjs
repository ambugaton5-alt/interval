'use strict';
// Lays G7 over Gm7, Night beside Day, with a playing-size row beneath.
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process'),out=path.join(__dirname,'review');
const u=n=>'data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'reference/out/final-'+n+'.png')).toString('base64');
const col=(r,bg,fg)=>`<div style="background:${bg};color:${fg};padding:18px 20px">${['G7','Gm7'].map(c=>`<p>${c}</p><img src="${u(c+'-'+r)}" width=800>`).join('')}<p>Actual playing size</p><div style="display:flex;gap:0"><img src="${u('G7-'+r)}" width=400><img src="${u('Gm7-'+r)}" width=400></div></div>`;
const f=path.join(out,'change.html');fs.writeFileSync(f,`<!doctype html><meta charset=utf-8><style>body{margin:0;display:flex;font:600 18px system-ui}p{margin:4px 0 8px}img{display:block;margin-bottom:12px}</style>${col('night','#100f0e','#d8d2c6')}${col('day','#dedad3','#26221d')}`);
const prof=fs.mkdtempSync(path.join(os.tmpdir(),'ch-'));execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--hide-scrollbars','--user-data-dir='+prof,'--window-size=1680,1634','--screenshot='+path.join(out,'change.png'),'file:///'+f.replaceAll('\\','/')],{stdio:'ignore'});fs.rmSync(prof,{recursive:true,force:true});fs.rmSync(f);
