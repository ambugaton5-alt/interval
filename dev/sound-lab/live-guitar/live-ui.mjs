// Loaded only by a desktop Studio with a working local guitar endpoint.
const url='/__interval/live';
const settings={alongside:false,buffer:64};
const errors={
  403:'Reopen Interval from the tray and try again.',
  409:'A guitar desk is busy. Close it before changing buffer size or opening another desk.',
  413:'This arrangement is too long. Choose a section.',
  422:'Check Band mix for muted parts, then try the song again.',
  503:'Check the MiniFuse connection, REAPER and the Neural DSP plug-ins. Close the guitar desk before retrying.'
};
function transfer(mix,alongside,buffer){
  const {title,key,meter,beats,tempo,bars,frames,backing,reference}=mix;
  const clean=x=>x.replace(/[\u0000-\u001f\u007f]/g,' ').trim();
  const meta=new TextEncoder().encode(JSON.stringify({
    version:1,title:clean(title).slice(0,256)||'Jam',key:clean(key),meter,beats,tempo,
    bars:bars.map(clean),frames,alongside,buffer,reference:!!reference
  }));
  const size=new DataView(new ArrayBuffer(4));
  size.setUint32(0,meta.length,true);
  return new Blob([size,meta,backing,...(reference?[reference]:[])],{type:'application/octet-stream'});
}

export function showDesk(jam,h){
  if(document.querySelector('dialog.iv-live'))return;
  const B=window.IntervalBand;
  const specNow=()=>{
    const s=B.jamSpec();
    return s && !jam.pending && {...s,responseState:{choice:jam.responseState?.()?.choice}};
  };
  const spec=specNow(), snapshot=JSON.stringify(spec);
  const makeButton=(label,onclick,primary=false)=>h('button',{type:'button',class:'iv-btn'+(primary?' is-primary':''),onclick},label);
  let job,opening=false;
  const dialog=h('dialog',{class:'iv-live','aria-labelledby':'iv-live-title'});
  const status=h('p',{role:'status','aria-live':'polite'});
  const progress=h('progress',{max:100,hidden:true,'aria-label':'Preparing song'});
  const range=h('select',{'data-iv-native':true,'aria-label':'Song range'},h('option',{value:'all'},spec?.song?'Full song':'Progression'));
  spec?.song?.sections?.forEach((s,i)=>range.append(h('option',{value:i},(i+1)+' · '+(s.name||'Section'))));
  const buffer=h('select',{'data-iv-native':true,'aria-label':'MiniFuse buffer'},...[64,128].map(n=>
    h('option',{value:n,selected:n===settings.buffer},n+' frames')));
  const choices=['Take guitar','Play alongside'].map((text,i)=>{
    const button=makeButton([h('b',{},text),h('span',{},i?'Keep the original guitar':'Mute the original guitar')],()=>{
      settings.alongside=!!i;
      select();
    });
    return button;
  });
  const select=()=>choices.forEach((el,i)=>el.setAttribute('aria-pressed',String(!!i===settings.alongside)));
  select();
  const close=makeButton('Cancel',()=>dialog.close());
  const open=makeButton('Open desk',run,true);
  const controls=h('fieldset',{},h('div',{class:'iv-live-role',role:'group','aria-label':'Backing'},choices),
    h('div',{class:'iv-live-row'},h('label',{},'Arrangement',range),h('label',{},'Buffer',buffer)));
  const subtitle=h('div',{class:'iv-live-meta'},spec?[spec.tempo+' bpm',spec.song?.meter||(spec.bars?.length?B.loopSong(spec).meter:''),'48 kHz'].filter(Boolean).join('   ·   '):'');
  const guide='Keep headphones low. Switch Inst on and Direct Monitor off. The desk opens with input off.';
  const ready=spec && (spec.song || spec.bars?.length);
  status.textContent=ready?guide:'Choose a track in Jam before opening the guitar desk.';
  open.disabled=!ready;
  controls.disabled=!ready;
  dialog.append(h('small',{},'MiniFuse 1   /   Neural DSP'),h('h2',{id:'iv-live-title'},spec?.title||'Play guitar'),
    subtitle,controls,progress,status,h('div',{class:'iv-live-actions'},close,open));
  const onNavigate=()=>{if(!opening)dialog.close()};
  dialog.oncancel=e=>{if(opening)e.preventDefault()};
  dialog.onkeydown=e=>e.stopPropagation();
  dialog.onclose=()=>{
    job?.abort();
    window.removeEventListener('hashchange',onNavigate);
    dialog.remove();
  };
  window.addEventListener('hashchange',onNavigate);
  (jam.view.closest('.iv')||document.body).append(dialog);
  dialog.showModal();

  async function run(){
    if(job)return;
    const controller=job=new AbortController(), {signal}=controller;
    const alongside=settings.alongside;
    settings.buffer=Number(buffer.value);
    const changed=()=>{if(JSON.stringify(specNow())!==snapshot)throw Error('The track changed. Close this window and choose Play guitar again.')};
    open.disabled=controls.disabled=true;
    close.textContent='Cancel';
    progress.hidden=false;
    progress.removeAttribute('value');
    status.textContent='Preparing the band…';
    try{
      if(jam.bandStarting)jam.cancelStart();
      jam.api.audio.stopAll();
      B.stop();
      changed();
      const {renderStems}=await import('./stems.mjs');
      const chart={...spec};
      if(range.value!=='all')chart.loopExport={section:Number(range.value),passes:1};
      const mix=await renderStems({spec:chart,signal,onProgress:p=>{
        progress.value=Math.round(100*p);
        status.textContent='Rendering '+mixName(chart)+' · '+progress.value+'%';
      }});
      changed();
      const info=await fetch(url,{signal,cache:'no-store',headers:{'X-Interval-Live':'1'}});
      if(!info.ok)throw Error(errors[info.status]||'Restart Interval and try again.');
      const {token}=await info.json();
      if(!token)throw Error('Restart Interval and try again.');
      signal.throwIfAborted();
      changed();
      opening=close.disabled=true;
      status.textContent='Matching levels and opening the desk in REAPER…';
      progress.removeAttribute('value');
      const response=await fetch(url,{method:'POST',cache:'no-store',headers:{'X-Interval-Live':token},
        body:transfer(mix,alongside,settings.buffer),signal:AbortSignal.timeout(95000)});
      if(!response.ok)throw Error(errors[response.status]||'Check the guitar desk and any REAPER windows before retrying.');
      const result=await response.json();
      if(!result.ok || !Number.isFinite(result.target))throw Error('Check the guitar desk before trying again.');
      const source=result.derived?'Band estimate':result.capped?'Limited target':'Guitar target';
      subtitle.textContent=[mix.key,mix.tempo+' bpm',mix.meter,result.buffer+' frames'].join('   ·   ');
      controls.hidden=open.hidden=true;
      progress.hidden=true;
      status.replaceChildren(h('b',{},source+'   '+result.target.toFixed(1)+' LUFS'),
        h('span',{},(result.updated?'Song loaded':'Desk ready')+' · '+result.plugins+' plug-ins · Input off'),
        h('span',{},'In REAPER, choose Check input, then My guitar. Press Play and use Match level for your pickups.'));
      close.textContent='Done';
    }catch(e){
      if(signal.aborted)return;
      status.textContent=e instanceof TypeError||e.name==='TimeoutError'?'Check the local Interval launcher and the guitar desk, then retry.':e.message;
      progress.hidden=true;
      open.disabled=controls.disabled=false;
      open.textContent='Try again';
    }finally{
      opening=close.disabled=false;
      job=null;
      if(dialog.open)close.focus();
    }
  }
  function mixName(chart){return chart.loopExport?range.selectedOptions[0].textContent:(chart.title||'Jam')}
}
