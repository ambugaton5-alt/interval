// Run against the previous branch for the inventory in the handoff, or against
// this branch to compare. The output lists actual controls in reading order.
const { chromium } = require(process.env.PW || 'playwright');
const assert = require('node:assert/strict');
(async () => {
  const b = await chromium.launch({args:['--mute-audio']});
  const p = await b.newPage({viewport:{width:1720,height:900}});
  const errors = [];
  p.on('pageerror',e=>errors.push(e.message));
  try {
    await p.goto('http://127.0.0.1:'+(process.env.PORT||41760)+'/stage.html?mute&flat');
    await p.waitForFunction(()=>window.stage?.catalogue&&stage.library&&stage.glossary);
    const result = await p.evaluate(async () => {
      const out=[];
      await stage.passages();
      const print = (r,what) => {
        const content=document.querySelector('#idea');
        const entries=[...content.querySelectorAll('button,input,summary,select,[role=button]')].filter(n=>n.offsetHeight);
        const controls=entries.map(n=> {
          const label=(n.textContent||n.getAttribute('aria-label')||n.title||n.placeholder||n.value||'').trim().replace(/\s+/g,' ');
          const area=n.closest('nav')?'next':n.closest('.atlas')?'more':n.closest('.what')?'head':n.closest('.resume')?'return':n.closest('.moves')?'moves':n.closest('h1')?'title':'column';
          return [area,label,n.dataset.k,n.getAttribute('aria-label'),n.title];
        });
        out.push([r.id,r.title,what,controls]);
      };
      for(const r of stage.shelves().rows) {
        if (r.id==='r:mine') {
          stage.go('library');
          document.querySelector('#panel [data-k="seer:mine"]').click();
        } else stage.showIdea(r.picture?.id||r.id,{...r.picture?.o,term:r.word,tonic:'D',scale:'dorian'});
        if (r.id==='map') await new Promise(done=>setTimeout(done,250));
        print(r,'open');
        const reveal = [...document.querySelectorAll('#idea button')].find(x=>x.textContent.trim()==='Show me');
        if(reveal) {reveal.click(); print(r,'shown');}
        if(r.id==='circle') for(const v of ['chords','strings']) {
          document.querySelector('#idea [data-k=ci'+v+']').click(); print(r,v);
        }
      }
      return out;
    });
    assert.deepEqual(errors,[]);
    process.stdout.write(JSON.stringify(result));
  }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
