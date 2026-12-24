// Create a desktop copy of the local player. Keep WAVs and answer key in their original directory.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { spawn } = require('node:child_process');
const session = process.argv[2];
if (!/^session-[a-zA-Z0-9_-]+$/.test(session || '')) throw Error('Pass a session folder name');
const root = path.resolve(__dirname,'../..');
const desktop = path.dirname(root);
if (path.basename(desktop).toLowerCase() !== 'desktop') throw Error('Expected a checkout on the desktop');
const folder = path.join(root,'dev/project/audit/rig-listening',session);
const base = pathToFileURL(folder+path.sep).href;
const html = fs.readFileSync(path.join(__dirname,'rig-listen.html'),'utf8');
const out = path.join(desktop,'Interval Blind Test.html');
fs.accessSync(path.join(folder,'neon-studio-heavy-A.wav'));
fs.writeFileSync(out,html.replace('<meta charset="utf-8">',s=>s+'\n<base href="'+base+'">'),{flag:'wx'});
console.log(out,base);
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',[
  '--no-first-run','--no-default-browser-check',
  '--user-data-dir='+fs.mkdtempSync(path.join(require('node:os').tmpdir(),'IntervalListening-')),
  '--app='+pathToFileURL(out).href
],{detached:true,stdio:'ignore'});
chrome.unref();
