// node dev/corpus/polish/show.mjs <patch.json>   prints only the part of each string that changed, for review
import fs from 'node:fs';
for (const e of JSON.parse(fs.readFileSync(process.argv[2], 'utf8'))) {
  const o = e.old.split(' '), n = e.new.split(' ');
  let i = 0; while (i < o.length && i < n.length && o[i] === n[i]) i++;
  let j = 0; while (j < o.length - i && j < n.length - i && o[o.length - 1 - j] === n[n.length - 1 - j]) j++;
  console.log(`[${e.id}] ${e.why || ''}\n  - ${o.slice(Math.max(0, i - 3), o.length - j).join(' ')}\n  + ${n.slice(Math.max(0, i - 3), n.length - j).join(' ')}`);
}
