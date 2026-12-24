// Build from this audit's frozen measurements. Pass a new inspect.cjs output directory only after editorial review.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=f=>path.join(__dirname,f), read=f=>fs.readFileSync(file(f),'utf8');
const [keys,...lines]=read('actions.psv').trim().split(/\r?\n/).map(s=>s.split('|'));
const actions=lines.map(row=>{assert.equal(row.length,keys.length);return Object.fromEntries(keys.map((k,i)=>[k,row[i]]))});
const ids=new Set();
for(const a of actions){assert(!ids.has(a.id));if(a.depends!=='–')for(const k of a.depends.split(','))assert(ids.has(k),k);ids.add(a.id)}
const cold=JSON.parse(read('cold.json')),src=JSON.parse(read('source.json'));
const shots=['Home','B03','Terms','Board','Write','Tracks'];
const target=file('Interval-roadmap.html');
let controls=JSON.parse(read('controls.json'));
if(process.argv[2]){
  controls=JSON.parse(fs.readFileSync(path.join(process.argv[2],'controls.json')));
  for(const s of controls.screens){
    s.total=s.controls.length;
    s.controls=s.controls.filter(c=>c.hit&&!c.disabled).map(c=>[c.id,c.role,c.aria||c.linked||c.text||c.title,c.w,c.h,c.iconOnly?1:0,c.pressed]);
  }
}
assert.deepEqual(controls.start,controls.end);
assert.equal(controls.start['index.html'],cold.start);assert.equal(cold.start,cold.end);
assert.equal(controls.screens.length,108);assert.equal(controls.errors.length,0);
assert.equal(controls.screens.flatMap(s=>s.controls).length,2534);assert.equal(cold.starts.length,12);
const images=shots.map(n=>{
  if(process.argv[2])return fs.readFileSync(path.join(process.argv[2],'375-'+n+'.png')).toString('base64');
  return read('Interval-roadmap.html').split('data-shot="'+n+'" src="data:image/png;base64,')[1].split('"')[0];
});
const phases=[
 ['Protect saved music','A1 → A2, A3, A4','Freeze the candidate. Prove save, recovery and silent playback before changing the song model. Start the state inventory and offline checks here.'],
 ['Make the first task fit','A6 → B1, B3–B6','Route twelve starting choices to useful work. Give the player a reliable way back. Put the B03 listening prompt ahead of its answer.'],
 ['Fix repeated interactions','C1, C2, C3 → C4–C10','Start the independent Terms and arrow fixes alongside A. Test one shared control pattern before applying it to the shell, neck and editor.'],
 ['Unify the music','A4 + A6 → D2 → D4','Confirm the event model against existing chords before migrating songs. Check time units and teachability alongside the engineering work.'],
 ['Prove readiness','E1–E7 → E8','Start cold-load and regression checks at the baseline. Rehearse on devices, review the selected release scope and require a rollback demonstration.']
];
const shotsText=[
 ['B1','One plan for twelve starts','The first destination adapts. The first Home plan forgets the choice.'],
 ['B2','The answer comes first','“Three note names” precedes the question. Move the playable example up.'],
 ['C1','Twenty-three tiny stops','Offer a letter grid when the vertical strip runs out of space.'],
 ['C3','Two arrows, one destination','The default All view names the same shape in both directions.'],
 ['C2','A crowded lower edge','Give tempo and repeat comfortable targets beside Play.'],
 ['C9','Keep track actions near the top','Preserve Rename and export while shortening the path to a saved version.']
];
const field=[
 ['Beginner','Choose a first lesson and make a recognizable sound without enabling a microphone. Come back tomorrow.','Watch for hesitation at the first action. Record time to first sound, requests for help and whether the player can resume.'],
 ['Seasoned player','Find a two-chord track, audition it, change key, loop a half-bar change, mute the guitar and recover the original.','Record accidental edits, steps to loop, stop latency and whether the player can hear the entry. Check the exported part.'],
 ['Guitar teacher','Use B03 without its preceding lesson. Ask for a prediction, allow a hint and transfer the idea to another chord.','Can the teacher distinguish hearing, hints, independent recall and performance? Ask the student to demonstrate the change without labels.'],
 ['Accessibility and QA','Use keyboard and a screen reader for Find → Note Finder → Back. Then repeat one-handed on a phone in large type, offline.','Record focus loss, unspoken state, unreachable actions, ambiguous icon names and recovery after denied input. Repeat light and dark.']
];
const metrics=cold.sizes.filter(x=>!x.dark).map(x=>{
  const night=cold.sizes.find(y=>y.dark&&x.route===y.route),cap=({library:2186000,fretboard:2450000,jam:2143000})[x.route];
  return [x.route==='stand'?'Home':x.route[0].toUpperCase()+x.route.slice(1),x.raw,night.raw,cap||0,cap?night.raw-cap:0,x.audio];
});
const stats=[320,375,808,1366].map(w=>{
  const screens=controls.screens.filter(s=>s.w===w),c=screens.flatMap(s=>s.controls);
  return [w+' × '+screens[0].h,screens[0].dark?'Night':'Day',c.length,c.filter(x=>Math.min(x[3],x[4])<44).length,c.filter(x=>Math.min(x[3],x[4])<24).length,c.filter(x=>x[5]).length];
});
const headings=['View','Theme','Reached','Below 44','Below 24','Icon only'];
const sizes=['Place','Day','Night','Limit','Night over','MP3'];
const fmt=x=>typeof x==='number'?x?x.toLocaleString('en-US'):'—':x;
const safe=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const table=(heads,rows)=>'<div class="scroll"><table><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+fmt(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const picture=shots.map((n,i)=>'<figure><a href="#'+shotsText[i][0]+'"><img loading="lazy" alt="Interval '+n+' at 375 by 667" data-shot="'+n+'" src="data:image/png;base64,'+images[i]+'"><figcaption><small>'+shotsText[i][0]+' &nbsp; / &nbsp; '+n+'</small><b>'+shotsText[i][1]+'</b>'+shotsText[i][2]+'</figcaption></a></figure>').join('');
const row=(a)=>'<details id="'+a.id+'" data-priority="'+a.priority+'" data-lead="'+a.lead+'" data-evidence="'+a.evidence+'"><summary><code>'+a.id+'</code><strong>'+safe(a.title)+'</strong><span class="priority '+a.priority+'">'+a.priority+'</span><span class="meta">'+a.area+' · '+a.size+'</span></summary><div class="copy"><small>'+a.evidence+' &nbsp; / &nbsp; '+a.lead+' &nbsp; / &nbsp; '+a.area+' &nbsp; / &nbsp; Size '+a.size+' &nbsp; / &nbsp; Depends on '+a.depends+'</small><p>'+safe(a.finding)+'</p><p><b>Change</b> '+safe(a.action)+'</p><p><b>Accept when</b> '+safe(a.acceptance)+'</p><div class="ref">'+safe(a.source)+'</div></div></details>';
const phaseHTML=phases.map(([title,seq,why],i)=>'<a class="step" href="#'+String.fromCharCode(65+i)+'1"><small>'+seq+'</small><b>'+title+'</b>'+why+'</a>').join('');
const cards=phases.map(([title],i)=>'<article><h3>'+String.fromCharCode(65+i)+' &nbsp; '+title+'</h3>'+actions.filter(a=>a.id[0]===String.fromCharCode(65+i)).map(row).join('')+'</article>').join('');
const fieldHTML=field.map(([n,t,m])=>'<div><h3>'+n+'</h3><p>'+t+'</p><p>'+m+'</p></div>').join('');
const w={};
require('node:vm').runInNewContext(fs.readFileSync(path.join(__dirname,'../../../src/page/blocks/15-fw-icons.js'),'utf8'),{window:w});
const bank=w.IntervalIcons.all;
const icons=Object.entries(bank).map(([name,svg])=>{
  assert.equal(require('node:crypto').createHash('sha256').update(svg).digest('hex').slice(0,12),src.icons.all[name]);
  const same=Object.values(bank).filter(v=>v===svg).length>1;
  return '<div class="'+(same?'pair':'')+'">'+svg+safe(name)+'</div>';
}).join('');
let html=read('reader.html.in').replace('@@icons@@',()=>icons);
for(const [k,v] of Object.entries({phases:phaseHTML,shots:picture,cards,field:fieldHTML,stats:table(headings,stats),sizes:table(sizes,metrics),data:JSON.stringify(controls.screens).replace(/</g,'\\u003c'),late:src.late.map(r=>r.id).join(', '),none:src.none.map(r=>r.id).join(', ')}))html=html.replaceAll('@@'+k+'@@',()=>v);
assert(!html.includes('@@'));fs.writeFileSync(target,html);
fs.writeFileSync(file('controls.json'),JSON.stringify(controls));
const mdTable=(h,rows)=>[h,h.map(()=> '---'),...rows].map(row=>'| '+row.map(fmt).join(' | ')+' |').join('\n');
const md=[
'# Interval · Whole-app audit and remediation roadmap',
'14 December 2026 · Local integration/dec11 · bc21e71 with uncommitted changes · index SHA-256 prefix 94330361b02c23f4',
'[Open the interactive report and control explorer](Interval-roadmap.html) · [Existing roadmap](../../ROADMAP.md) · [Pre-repair review](../dec14-review/Interval-audit.html)',
'Start with recovery and export. Keep the five destinations, physical neck, shared daily set and no-microphone path. Work on B2, C1 and C3 while engineering freezes the build. One owner edits each shared source. Use the existing musical passage across the product.',
'## Delivery order',
...phases.map(([n,s,x])=>'**'+n+' · '+s+'**  \n'+x),
'P0 gates the affected release path. P1 affects core tasks or proof. P2 refines repeated work. S is a localized change, M crosses one workflow and L requires a subsystem or migration. Leads are proposed from the project roadmap. Measured means observed in a probe or count. Source identifies a code path. Protect extends earlier repairs. Verify names an open test, not a confirmed defect.',
'## Control observations',mdTable(headings,stats),
'Counts repeat across screens. One enabled, rendered element whose center hit itself or a child counts once per capture. Below 44 and Below 24 use the shorter side in CSS pixels. These are triage thresholds, not a compliance assessment. 69 of the 78 under 24 belong to Terms. The nine desktop cases comprise three chord links, five inline links and one level slider. No horizontal document overflow or uncaught page errors appeared in these captures.',
'## Startup in raw bytes',mdTable(sizes,metrics),
'Unique local files requested through 1.8 seconds after the route marker. MP3 totals are separate. A dash means zero or no assigned cap. This sample measures file size, not network throughput.',
'## Action register',
...actions.map(a=>['### '+a.id+' · '+a.title,'**'+[a.priority,a.area,a.evidence,a.lead,'Size '+a.size,'Depends on '+a.depends].join(' · ')+'**',a.finding,'**Change** '+a.action,'**Acceptance** '+a.acceptance,'**Trace** '+a.source].join('\n\n')),
'## Field protocol',...field.map(([n,t,m])=>'**'+n+'** '+t+' '+m),
'## How to reproduce',
'From a fixed working tree, run node dev/tools/build_node.mjs check, node dev/tests/corpus_preservation.mjs and node dev/corpus/cli.mjs build --dry-run. Keep staged content separate. With Playwright on NODE_PATH run node dev/project/audit/dec14-roadmap/inspect.cjs <temporary-directory> and node dev/project/audit/dec14-roadmap/cold.cjs <temporary-json>. The inspector writes raw controls and screenshots. The checked-in controls.json retains the enabled, hit-tested subset. source.cjs measures the live library and source tree. publish.cjs assembles the report from reviewed measurements. Pass the temporary directory to refresh screenshots only after reviewing observations, counts and action text. Keep evidence for distinct builds separate.',
'Chrome 158 in muted, disposable profiles. WebGL and service workers disabled. Outside traffic blocked. CSS viewport tests cannot certify actual reach, full visual quality, ease of playing, native saves, offline upgrade, privacy or assistive technology. No participant study was conducted. No production files changed.',
].join('\n\n')+'\n';
fs.writeFileSync(file('README.md'),md);console.log(actions.length,'actions',stats,html.length);

