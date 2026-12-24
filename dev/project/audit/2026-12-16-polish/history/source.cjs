const fs=require('fs'),path=require('path'),crypto=require('crypto'),root=process.argv[2],read=p=>fs.readFileSync(path.join(root,p),'utf8'),j=p=>JSON.parse(read(p)),lines=p=>read(p).split(/\r?\n/)
const current=j('content.json').readings, bodies=j('content-text.json').bodies, registrations=j('release.json'), cards=j('facts.json').cards
const source={sha256:crypto.createHash('sha256').update(read('index.html')).digest('hex'),release:registrations.release,
stale:Object.entries(registrations.sha256).filter(([k,v])=>!fs.existsSync(path.join(root,k))||crypto.createHash('sha256').update(fs.readFileSync(path.join(root,k))).digest('hex')!==v).map(([k])=>k),
readings:current.length, repeatedNext:(read('content-text.json').match(/Next time/g)||[]).length, cards:cards.length,withoutLink:cards.filter(x=>!x.go).map(x=>x.id), selected:current.filter(x=>/^(E16|E30\.|E05$|u13|B04|u04|BTS-CREEP|bs04|bj04|ub04|B08S|B09S|u05S|u11S)/.test(x.id)).map(x=>[x.id,x.title,x.summary]),
corrections:{card:cards.find(x=>x.id==='b-string'),amLow:JSON.parse('{"am-low":'+read('licks.json').split('"am-low":')[1].split('},"am-')[0]+'}}')['am-low'],progressions:[]},
sourceLines:{}}
source.corrections.progressions=j('dev/src/band/progressions.json').progressions.filter(x=>['ragcircle','majcliche','hungarian','doubleharmonic','andalusian','lydianvamp','altered','blues12','autumn','rumba','porMedio'].includes(x.id))
for(let [p,rx] of Object.entries({
'dev/src/fretboard/chords.js':/spread|C11|bassGroup/i,
'dev/src/page/blocks/05-iv-instruments.js':/banjoOpenD/,
'dev/src/lenses/src/atlas.js':/Focus nearest|The blue square|at-box-nearest/,
'dev/src/page/module/06-fretboard-place.js':/timeUnit|variant.duration/,
'dev/src/page/module/08-jam-boot.js':/popstate|addEventListener\(.hashchange|jam-mode:/,
'dev/src/page/module/05-udf-studio.js':/^function \w{1,3}\(/,
'dev/corpus/voice.mjs':/lesson-length|400.650/,
'dev/src/pwa/sw.js':/cache.add|previous|SHELL_URLS/,
'dev/src/page/band/06-public-api.js':/master|transport.volume|monitor/,
'dev/src/page/blocks/00-iv-store.js':/interval-save-state|verifyBackup/,
'dev/src/page/module/02-context-audio.js':/direct =|Ma =|let x of Ma/,
'dev/src/page/module/07-library-stand-practice.js':/routine:|group:key|find-note/,
'dev/src/page/blocks/61-iv-search.js':/Buzzing strings/,
'dev/src/page/blocks/15-fw-icons.js':/gear:|settings:/,
'dev/src/library/practice-session.js':/const line|Take the guitar part/,
'dev/src/folio/folio.css':/--mark-colour/,
'partner.js':/\.lru|\.pcm.*= null/,
'dev/tests/marker_privacy.cjs':/find-note|Note Finder/,
'dev/tests/run.mjs':/audit|music_repairs|smoke|trust_engine/
})){let src=lines(p);source.sourceLines[p]={lines:src.length,examples:src.flatMap((s,i)=>rx.test(s)?[[i+1,s.trim().slice(0,240)]]:[]).slice(0,12)}}
fs.writeFileSync(path.join(__dirname,'source.json'),JSON.stringify(source,null,2)+'\n')
