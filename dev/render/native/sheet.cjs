'use strict';// node sheet.cjs out.png columns width file[:x,y,w,h]...   puts pictures side by side with Chrome
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const [out,cols,width,...files]=process.argv.slice(2),size=f=>{const b=fs.readFileSync(f);return [b.readUInt32BE(16),b.readUInt32BE(20)]};
const cells=files.map(a=>{const m=a.match(/^(.*?\.png)(?::([\d.,]+))?$/i),f=path.resolve(m[1]),[w,h]=size(f),c=m[2]?m[2].split(',').map(Number):[0,0,w,h];return {f,w,h,c}});
const W=+width,H=Math.round(Math.max(...cells.map(k=>W*k.c[3]/k.c[2]))),rows=Math.ceil(cells.length/cols),tw=W*cols+8*(cols-1),th=H*rows+8*(rows-1);
const html='<!doctype html><body style="margin:0;background:#777">'+cells.map((k,i)=>{const s=W/k.c[2];return `<div style="position:absolute;overflow:hidden;left:${(i%cols)*(W+8)}px;top:${Math.floor(i/cols)*(H+8)}px;width:${W}px;height:${Math.round(k.c[3]*s)}px"><img src="file:///${k.f.replaceAll('\\','/')}" style="position:absolute;left:${-k.c[0]*s}px;top:${-k.c[1]*s}px;width:${k.w*s}px"></div>`}).join('');
const t=fs.mkdtempSync(path.join(os.tmpdir(),'sheet-')),f=path.join(t,'s.html');fs.writeFileSync(f,html);
execFileSync('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--disable-gpu','--hide-scrollbars','--allow-file-access-from-files','--force-device-scale-factor=1','--user-data-dir='+path.join(t,'p'),`--window-size=${tw},${th}`,'--screenshot='+path.resolve(out),'file:///'+f.replaceAll('\\','/')],{stdio:'ignore'});console.log(out,tw,th);
