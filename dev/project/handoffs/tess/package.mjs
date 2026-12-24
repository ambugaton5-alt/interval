// Package one reviewed bank. Never ship the model, Python dependencies or a player recording.
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import assert from "node:assert/strict";

const takes = fileURLToPath(new URL("takes/",import.meta.url));
const dest = path.resolve("inst/tess");
const lines = JSON.parse(fs.readFileSync(path.join(takes,"lines.json"),"utf8"));
const manifest = {};
fs.mkdirSync(dest,{recursive:true});
for (const [key,text] of Object.entries(lines)) {
  if (key==="intro") continue;
  manifest[key]={text};
  for (const voice of ["A","B"]) {
    const files = fs.readdirSync(takes).filter(f=>new RegExp("^"+voice+"-"+key+"-[a-f0-9]{10}\\.mp3$").test(f));
    assert.equal(files.length,1,key);
    const file = files[0];
    fs.copyFileSync(path.join(takes,file),path.join(dest,file));
    manifest[key][voice] = file;
  }
}
fs.writeFileSync(path.join(dest,"v1.json"), JSON.stringify(manifest,null,2)+"\n");
