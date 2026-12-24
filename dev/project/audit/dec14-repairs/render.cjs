// A single offline, searchable copy. No fetch calls, external fonts or analytics.
module.exports=({cuts,corrections,all,evidence})=>{
  const payload=JSON.stringify([cuts,corrections,all].map(rows=>rows.map(([area,...rest])=>[area==='Stand'?'Home card':area,...rest]))).replaceAll('<','\\u003c');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Interval · Content review and repairs</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f7f5ef;color:#212c2c;font:16px/1.52 system-ui,sans-serif}main,header,footer{max-width:1140px;margin:auto;padding:0 4vw}
header,footer{display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap;padding-top:24px;padding-bottom:22px}
header{font-size:.86rem;border-bottom:1px solid #a9afa8}header strong{font-size:1.25rem;letter-spacing:-.04em}header span{font-variant-numeric:tabular-nums}
h1,h2{font:400 clamp(2.45rem,5vw,4.05rem)/1.04 Georgia,serif;letter-spacing:-.035em;margin:.45em 0 .36em}
h2{font-size:clamp(1.7rem,3vw,2.33rem);margin-top:1.3em}p{max-width:74ch}a{color:#18594c;text-underline-offset:4px}
.intro{font-size:1.12rem;line-height:1.6;max-width:70ch}.kicker,th{font-size:.74rem;letter-spacing:.1em;text-transform:uppercase;font-weight:700}
.kicker{margin:36px 0 10px;color:#993915}.keys{display:flex;gap:15px;flex-wrap:wrap;margin:28px 0 12px}
.keys button,select,input,button{color:inherit;font:inherit;border:1px solid #89958e;background:#fffefa;padding:10px 13px;border-radius:5px;min-height:44px}
button,select,summary{cursor:pointer}button[aria-pressed=true]{background:#164b40;color:white;border-color:#164b40}button[disabled]{opacity:.5;cursor:default}
:focus-visible{outline:3px solid #bd441d;outline-offset:3px}.filter{display:grid;grid-template-columns:minmax(12rem,1fr) minmax(12rem,auto) auto;gap:10px;align-items:end}
label{font-size:.83rem;font-weight:600}label>*{display:block;font:400 1rem system-ui,sans-serif;width:100%;margin-top:4px}
.nav,.end{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:14px 0}#total{margin-right:auto;font-size:.92rem;color:#43544d}
table{table-layout:fixed;border-collapse:collapse;width:100%;text-align:left;font-size:.95rem}
td,th{border-bottom:1px solid #c7cec7;padding:15px 16px 16px 0;vertical-align:top;overflow-wrap:anywhere}td:last-child,th:last-child{padding-right:0}
th{color:#46524e;border-top:2px solid #2d3e38;border-bottom:1px solid #2d3e38}th:first-child{width:23%}th:nth-child(2){width:35%}
td b,td small{display:block}td small{font: .83rem/1.55 ui-monospace,monospace;color:#59645e}td:last-child{color:#154b3e}tr:hover{background:#f0eee6}
aside{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;border-block:1px solid #a9afa8;padding:20px 0;margin-top:24px}
aside p{font-size:.95rem;margin:4px 0}aside b{color:#90370f}summary{font-weight:650;padding:10px 0}details{border-top:1px solid #a9afa8}footer{margin-top:40px;border-top:1px solid #a9afa8;font-size:.88rem}
@media(max-width:680px){.filter,aside{grid-template-columns:1fr}.keys{gap:6px}.keys button{flex:auto;font-size:.9rem}aside{gap:12px}thead{display:none}tbody,tr,td{display:block}td{padding:0;border:0;margin-bottom:8px}tr{padding:16px 0;border-top:1px solid #a9afa8}td:nth-child(n+2)::before{content:attr(data-label);display:block;font-weight:650;font-size:.79rem;color:#4a5951}.end{justify-content:space-between}}
@media print{.filter,.nav,.keys,.end,footer{display:none}tr{break-inside:avoid}body{background:white;font-size:11pt}}
</style></head><body><header><strong>Interval</strong><span>Content review &nbsp; / &nbsp; 14 December 2026</span></header><main>
<div class="kicker">Editorial decisions</div><h1>What earns a place in Interval?</h1>
<p class="intro">Keep an item when even one audience can use it to play, hear, understand, teach or remember something. The review removed <b>32 items</b> and kept every reading, term, song and playable Partner phrase.</p>
<aside><section><b>For a new player</b><p>Give one action and something to listen for. The ukulele lesson now offers three distinct musical choices in each tuning.</p></section>
<section><b>For a seasoned player</b><p>Preserve meaningful changes in groove, metre, voicing or register. A repeated chord sequence can teach a different right-hand part.</p></section>
<section><b>For a teacher</b><p>Keep usable reference material and musical history. Replace misleading rules with comparisons a student can demonstrate.</p></section></aside>
<h2 id="ledger">Review the decisions</h2>
<p id="why"></p><nav class="keys" aria-label="Report sections"><button>Removed · ${cuts.length}</button><button>Corrected · ${corrections.length}</button><button>Inventory · ${all.length.toLocaleString('en-US')}</button></nav>
<details id="notation" hidden><summary>Reading Partner notation</summary><p>Braces show where Partner inserts a note or chord. For example, {1} is the root, {b3} is the minor third and {+1} is the root an octave higher. A minus sign lowers the register. The app fills in {chord} and {from} for the current phrase.</p></details>
<div class="filter"><label>Search this section<input type="search" id="query" placeholder="Try Locrian, high G or a song ID"></label>
<label>Content type<select id="area"></select></label><button id="clear">Clear filters</button></div>
<div class="nav"><span role="status" id="total"></span><button id="prev">Previous</button><button id="next">Next</button></div>
<table><thead><tr id="heads"></tr></thead><tbody id="rows"></tbody></table>
<div class="end"><a href="#ledger">Back to filters</a><button id="more">Next page</button></div>
<h2>What stayed, and why</h2>
<details open><summary>59 examples have no direct figure placement</summary><p>Some support older addresses or preserve a distinct musical exercise. A missing placement alone says little about usefulness. Search the inventory for “No direct figure placement” to review the full list. The eight retired u10 choices still open the matching music through their old links.</p></details>
<details><summary>Five groups share a written progression</summary><p>Each differs in style or metre. Compare the same harmony over rock, reggae and salsa, or try the turnaround in swing and waltz time. All 209 rhythm records have different combinations of meter, lanes and pattern settings.</p>
<ul>${evidence.sharedHarmony.map(group=>'<li>'+group.map(([id,s,m])=>id+' ('+s+', '+m+')').join(' · ')+'</li>').join('')}</ul></details>
<details><summary>What the counts mean</summary><p>A removal is an entire choice, standalone card or optional quip. A correction groups related changes to one prompt or entry. The ${corrections.length} rows include 33 Partner entries with 38 revised fields. Replacement ideas on the Removed tab are proposals. The Corrected tab describes changes made in the source. Jam prompts appear in the original key.</p>
<p>The inventory includes parent and child rows, such as an example and its variations. It covers authored content, named presets and practice levels in the inspected build. It excludes player data, implementation notes, audio samples, generated combinations and inactive experiments. Inventory rows describe what remains. They do not certify audio quality or external historical accuracy.</p></details>
<h2>Repair checks</h2><p>Opening an old pin preserves a revised song. A saved version can recover its own beat. A draft download can be reopened in a fresh profile. A single Practice attempt can finish a linked lesson without being graded twice. The accompanying report gives the tested conditions, open checks and build identifiers.</p>
<p><a href="README.md">Read the technical report</a> &nbsp; · &nbsp; <a href="partner.md">Review exact Partner changes</a> &nbsp; · &nbsp; <a href="inventory.json">Inspect counts and hashes</a></p>
</main><footer><span>Local review · No player data</span><span>Build ${evidence.page.slice(0,16)}</span></footer>
<script>
const data=${payload},byId=id=>document.getElementById(id),tabs=[...document.querySelectorAll('.keys button')],q=byId('query'),area=byId('area'),rows=byId('rows'),prev=byId('prev'),next=byId('next'),more=byId('more');
let mode=0,at=0;const size=48;
const labels=[['Removed item','Why it was removed','Ideal replacement'],['Item','What got in the way','What changed'],['Type and ID','Title or prompt','Use and location']];
const text=(el,s)=>{el.textContent=s;return el},cell=(parent,name,s)=>{const el=document.createElement(name);parent.append(text(el,s));return el};
function paint(){
const matches=data[mode].filter(row=>(!area.value||row[0]===area.value)&&row.join(' ').toLowerCase().includes(q.value.trim().toLowerCase()));
prev.disabled=at===0;next.disabled=at+size>=matches.length;more.hidden=next.disabled;prev.hidden=next.hidden=matches.length<=size;
text(byId('total'),matches.length?String(at+1)+'–'+Math.min(at+size,matches.length)+' of '+matches.length:'No matches. Try a different word or clear the filters.');
rows.replaceChildren();const heads=byId('heads');heads.replaceChildren();
labels[mode].forEach(name=>cell(heads,'th',name).scope='col');
for(const [a,id,name,value,note] of matches.slice(at,at+size)){
const tr=cell(rows,'tr',''),title=cell(tr,'td','');cell(title,'b',a);cell(title,'small',id);
if(mode===0)cell(title,'q',note);
cell(tr,'td',name).dataset.label=labels[mode][1];cell(tr,'td',mode===0?value:[value,note].filter(Boolean).join(' · ')).dataset.label=labels[mode][2];}
}
function reset(){at=0;paint()}
function openTab(i){
mode=i;byId('notation').hidden=i===0;tabs.forEach((tab,k)=>tab.setAttribute('aria-pressed',String(k===i)));
text(byId('why'),['Eight repeated ukulele choices, two Home cards and 22 Partner quips. Each has a proposed replacement.','The useful lesson, phrase, term or track stays. The table shows the problem and the revision.','Search the retained material. The descriptions and IDs come from the built app and its authoring sources.'][i]);
q.value='';area.replaceChildren(new Option('All types',''));for(const s of new Set(data[i].map(r=>r[0])))area.add(new Option(s,s));reset()}
tabs.forEach((t,i)=>t.onclick=()=>openTab(i));q.oninput=area.onchange=reset;byId('clear').onclick=()=>{area.value=q.value='';reset();q.focus()};prev.onclick=()=>{at-=size;paint()};next.onclick=()=>{at+=size;paint()};more.onclick=()=>{next.click();byId('ledger').scrollIntoView();q.focus({preventScroll:true})};openTab(0);
</script></body></html>`;
};
