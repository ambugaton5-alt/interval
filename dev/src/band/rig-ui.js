/* Interval · Brain v2.8 24-Rig 6-Bank Selector & Progressive Tweak Rack (Layer 3)
 * Lazy-loaded on demand when Jam > Build > Band opens (0 bytes on first load, ADR-029 / ADR-053).
 */
(() => {
  'use strict';
  if (typeof window !== 'undefined' && window.IVRigUI) return;

  const BANK_SHORT = {
    'Clean & Sparkle': 'Clean',
    'Blues & Classic Rock': 'Blues & Rock',
    '70s Prog & Shoegaze': 'Prog & Gaze',
    'Modern Rock & Fusion': 'Modern',
    'Extreme & Extended-Range Metal': 'Metal',
    'Bass Rigs': 'Bass',
    'User Presets': 'User',
  };

  function h(tag, attrs, ...kids) {
    const el = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (v == null || v === false) continue;
        if (k === 'class') el.className = v;
        else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
        else el.setAttribute(k, v === true ? '' : String(v));
      }
    }
    const add = (c) => {
      if (c == null || c === false) return;
      if (Array.isArray(c)) c.forEach(add);
      else el.appendChild(typeof c === 'string' || typeof c === 'number' ? document.createTextNode(String(c)) : c);
    };
    kids.forEach(add);
    return el;
  }

  function getPath(obj, pathStr) {
    if (!obj) return undefined;
    return String(pathStr).split('.').reduce((acc, k) => (acc == null ? undefined : acc[Array.isArray(acc) ? Number(k) : k]), obj);
  }

  function fmtVal(val, unit) {
    if (typeof val !== 'number' || !Number.isFinite(val)) return String(val ?? '');
    const s = Math.abs(val) >= 100 ? String(Math.round(val)) : Math.abs(val) >= 10 ? val.toFixed(1) : val.toFixed(2).replace(/0$/, '');
    return unit ? `${s} ${unit}` : s;
  }

  function rackTitle() {
    const svg = window.IntervalIcons && window.IntervalIcons.all && window.IntervalIcons.all['tone-rack'];
    const ico = svg ? h('span', { class: 'iv-ico ivj-brand-ico', 'aria-hidden': 'true' }) : null;
    if (ico) ico.innerHTML = svg;
    return h('h3', { class: 'ivj-brand-h' }, ico, 'Tone Rack');
  }

  const rigUi = { bank: null, rackOpen: false, draft: null, loading: false };

  // Studio shares the current song, player preferences and the original preset editor.
  // Only this view requests a cabinet. Each revision is the first ten SHA-256 digits.
  const faces = [
    ['clean', 'Alder', 'Clean', 'clean_studio_funk', '7f9422620d'],
    ['crunch', 'Regent', 'Crunch', 'british_crunch', 'b59ef712d0'],
    ['heavy', 'Strata', 'High gain', 'modern_high_gain', '3716849c4e'],
  ];
  const controls = [
    ['namIn','Gain'], ['post.eq9.1','Bass'], ['post.eq9.4','Middle'],
    ['post.eq9.6','Treble'], ['post.cab.presenceDb','Presence'], ['makeupDb','Master'],
  ];
  const button = (key, label, action, pressed) => h('button', {
    type:'button', class:'iv-btn is-small', 'data-k':'studio-'+key, onclick:action,
    'aria-pressed':pressed == null ? null : String(pressed),
  },label);

  // One interaction model for the rendered head and the outboard controls.
  function dialEvents(knob,ctl,read,write,home) {
    const {min,max,step}=ctl;
    const set=value=>{
      const v=Number(Math.max(min,Math.min(max,min+Math.round((value-min)/step)*step)).toFixed(5));
      if(v!==read()) write(v);
    };
    let drag;
    knob.title='Drag vertically · Ctrl for fine adjustment · Double-click to reset';
    knob.onpointerdown=e=>{
      if(e.button!==0 || drag)return;
      knob.setPointerCapture(e.pointerId);
      drag={id:e.pointerId,y:e.clientY,value:read()};
      knob.classList.add('moving');
    };
    knob.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const travel=(e.ctrlKey||e.metaKey||e.shiftKey)?800:160;
      drag.value=Math.max(min,Math.min(max,drag.value+(drag.y-e.clientY)*(max-min)/travel));
      drag.y=e.clientY;
      set(drag.value);
    };
    knob.onlostpointercapture=()=>{drag=null;knob.classList.remove('moving')};
    // Presets sometimes sit between slider steps. Recall the exact saved value.
    const reset=()=>{if(Number.isFinite(home))write(home);};
    knob.ondblclick=reset;
    knob.onkeydown=e=>{
      const v=read(), keys={ArrowUp:v+step,ArrowRight:v+step,ArrowDown:v-step,ArrowLeft:v-step,
        PageUp:v+step*5,PageDown:v-step*5,Home:min,End:max};
      if(Object.hasOwn(keys,e.key)){e.preventDefault();e.stopPropagation();set(keys[e.key]);}
      if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.stopPropagation();reset();}
    };
    knob.onwheel=e=>{
      if(document.activeElement!==knob||!e.deltaY||e.ctrlKey||e.metaKey)return;
      e.preventDefault();e.stopPropagation();
      set(read()-Math.sign(e.deltaY)*step);
    };
  }

  function ampPanel(face, schema, state, change, select, bank, assigned, defaults) {
    const [voice, name, , , rev] = face;
    const panel = h('div', {class:'iv-amp', 'data-head':voice});
    const art = h('div', {class:'iv-amp-art'});
    const strip = h('div', {class:'iv-amp-values', role:'group','aria-label':name+' controls'});
    const map = schema.flatMap(g => g.controls);
    // Projected cap centres and diameters in percent after the Studio crop.
    const dialX=i=>50+(i-2.5)*9.52818;
    const draw = (ctl, dial, value) => {
      dial.setAttribute('aria-valuenow', value);
      dial.setAttribute('aria-valuetext', fmtVal(value,ctl.unit));
      dial.lastChild.textContent = dial.getAttribute('aria-label')+'  '+fmtVal(value,ctl.unit);
      const pct=Math.max(0, Math.min(1,(value-ctl.min)/(ctl.max-ctl.min)));
      dial.firstChild.style.transform='rotate('+(268*pct-134)+'deg)';
    };
    for (const [i,[path,label]] of controls.entries()) {
      const ctl=map.find(c=>c.path===path), initial=getPath(state,path);
      if (!ctl || !Number.isFinite(initial)) continue;
      const {min,max,step,unit}=ctl;
      const knob=h('button', {type:'button',role:'slider',class:'iv-amp-knob',
        style:'left:'+dialX(i)+'%;top:65.01736%;width:'+(voice==='clean'?5.03:5.254)+'%;', 'data-knob':path,'data-k':'amp-'+label.toLowerCase(),
        'aria-label':label, 'aria-valuemin':min,'aria-valuemax':max,'aria-orientation':'vertical',
      },h('i',{'aria-hidden':'true'}),h('span',{'aria-hidden':'true'}));
      const input=h('input',{type:'range',min,max,step,value:initial,'data-path':path,
        'aria-label':label,'data-k':'amp-list-'+label.toLowerCase()});
      const labelRow=h('label',{},h('b',null,label),input,h('output',null,fmtVal(initial,unit)));
      strip.append(labelRow);
      art.append(knob);
      draw(ctl,knob,initial);
      knob.updateValue=v=>draw(ctl,knob,v);
      input.setAttribute('aria-valuetext',fmtVal(initial,unit));
      const read=()=>Number(knob.getAttribute('aria-valuenow'));
      const write=v=>change(path,v,null,unit);
      input.oninput=()=>write(input.valueAsNumber);
      dialEvents(knob,ctl,read,write,getPath(defaults,path));
    }
    const list=button('controls','Controls',()=>{
      rigUi.list=!rigUi.list;
      panel.classList.toggle('show-list',rigUi.list);
      list.setAttribute('aria-pressed',String(rigUi.list));
    },!!rigUi.list);
    const img=h('img',{alt:name+' amplifier',width:2175,height:863,draggable:'false',decoding:'async'});
    img.onload=()=>panel.classList.add('loaded');
    img.onerror=()=>{ panel.classList.add('no-art');list.hidden=true; };
    art.prepend(img);
    img.src=new URL('rig/amp-'+name.toLowerCase()+'.webp?v='+rev,document.baseURI).href;
    const options=faces.map(([v,n,desc,id],i)=>button(v,[
      h('i',{class:'iv-gear-sample','aria-hidden':'true',style:'background-position:center '+i*50+'%'}),
      h('b',null,n),h('span',null,desc)],()=>{
      if(v===voice && assigned) {
        panel.parentElement?.querySelector('[data-k=studio-stage-amp]')?.click();
        return;
      }
      rigUi.stage='amp';
      select(bank.find(r=>r.id===id),v);
    },v===voice && assigned));
    panel.classList.toggle('show-list',!!rigUi.list);
    panel.append(h('div',{class:'iv-amp-picker',role:'group','aria-label':'Amp'},
      h('h3',{},'Amp'),options,list),art,strip);
    return panel;
  }

  // Only signal stages the installed worklet actually processes. The three
  // fixed stages have no bypass. The other six support independent power.
  const stages = [
    ['gate','Gate','pre.gate','M3 16h4l5-8h9M7 4v16M17 4v16'],
    ['comp','Comp','pre.comp','M4 20 13 9 21 6M4 4v16h17',.5],
    ['drive','Drive','pre.drive','M6 2h12v20H6zM9 6h1m4 0h1M9 12h6v6H9z',.8],
    ['amp','Amp','','M2 6h20v13H2zM8 6V4h8v2M2 13h20M6 16h.1M10 16h.1M14 16h.1M18 16h.1'],
    ['cab','Cab','post.cab','M4 2h16v20H4zM12 6a6 6 0 1 0 .1 0M12 10a2 2 0 1 0 .1 0'],
    ['eq','EQ','post.eq9','M5 3v18M12 3v18M19 3v18M3 8h4m3 7h4m3-9h4'],
    ['chorus','Chorus','post.chorus','M2 9q5-8 10 0t10 0M2 16q5-8 10 0t10 0',.2],
    ['delay','Delay','post.delay','M3 3v18M9 6v12M15 8v8M21 10v4',.14],
    ['reverb','Reverb','post.reverb','M3 9v6m3-9v12m3-15v18m3-16v14m3-11v8m3-9v10m3-7v4',.14],
  ];
  const STAGE_OPT_LABELS = {
    '16': '1/16', '8': '1/8', '8d': '1/8 ·', '4': '1/4', '2': '1/2',
    ts808: 'TS-808', fortin33: 'Fortin 33', hm2: 'HM-2', rat: 'ProCo RAT', muff: 'Big Muff',
    none: 'Off', modern: 'Modern Metal', prog70s: '70s Tape & Console', punk80s: '80s Punk Console',
    pingpong: 'Ping-Pong', echorec: 'Binson Echorec',
    mesa_os_v30_57: 'V30 · SM57', mesa_os_v30_121: 'V30 · R121',
    marshall_1960_t75: '1960 · T75', marshall_gb_421: 'Greenback · 421',
    zilla_dv77_57: 'DV77 · SM57', orange_ppc_dark: 'PPC · Dark',
    lead_v30_warm: 'Lead · V30', room_studio_air: 'Studio air',
  };
  const stageValue=(v,ctl)=>ctl.unit==='%'?Math.round(v*100)+'%':fmtVal(v,ctl.unit);
  function signalStrip(panel,schema,defaults,change) {
    const rail=h('div',{class:'iv-chain',role:'group','aria-label':'Guitar signal chain'});
    const editor=h('section',{class:'iv-stage'});
    panel.append(editor);
    const all=schema.flatMap(g=>g.controls);
    const read=path=>getPath(window.IntervalBand.getRigState(),path);
    const entries=stages.map(([id,name,path,icon,wet])=>{
      const index='stage-'+id;
      const disabled=!all.some(c=>c.path===path+'.on');
      const glyph=h('i',{'aria-hidden':'true'});
      glyph.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icon+'"/></svg>';
      const key=button(index,[glyph,h('b',{},name),disabled?null:h('em',{'aria-hidden':'true'})],()=>open(id),false);
      const sync=()=>{
        if(disabled)return;
        const on=!!read(path+'.on');
        key.dataset.on=String(on);
        key.title=name+' · '+(on?'On':'Bypassed')+' · Right-click to switch';
        key.setAttribute('aria-label',name+(on?', on':', bypassed'));
      };
      const toggle=()=>{
        if(disabled)return;
        const on=!read(path+'.on');
        // Several factory rigs store a fully dry mix on unused effects.
        if(on && wet && read(path+'.mix')===0)change(path+'.mix',wet);
        change(path+'.on',on);
        sync();
        if(rigUi.stage===id)open(id);
      };
      if(!disabled)key.oncontextmenu=e=>{e.preventDefault();toggle();};
      sync();
      rail.append(key);
      return {id,name,path,key,toggle,disabled};
    });

    function open(id) {
      const current=entries.find(s=>s.id===id);
      const {name,path,disabled,toggle}=current;
      rigUi.stage=id;
      for(const s of entries)s.key.setAttribute('aria-pressed',String(s===current));
      const isAmp=id==='amp';
      panel.classList.toggle('editing',!isAmp);
      editor.hidden=isAmp;
      editor.replaceChildren();
      if(isAmp)return;
      const power=disabled?null:button('power',read(path+'.on')?'On':'Bypassed',()=>{
        toggle();editor.querySelector('[data-k=studio-power]')?.focus({preventScroll:true});
      },!!read(path+'.on'));
      const title={cab:'Cabinet',comp:'Compressor',eq:'Graphic EQ',gate:'Noise gate'}[id]||name;
      editor.dataset.stage=id;
      editor.setAttribute('aria-label',title);
      const fields=all.filter(c=>c.path.startsWith(path+'.') && c.type!=='bool' &&
        !['post.cab.voicing','post.reverb.preDelayMs','post.chorus.doublerMs'].includes(c.path));
      if(id==='drive')fields.push({path:'pre.drive.mix',label:'Mix',min:0,max:1,step:.01});
      const row=h('div',{class:'iv-stage-row'});
      editor.append(h('header',{},h('h3',{},title),power),row);
      for(const field of fields) {
        const ctl={...field};
        const p=ctl.path, rawVal=read(p);
        const home=getPath(defaults,p);
        const value = rawVal != null ? rawVal : (ctl.type==='select' ? ctl.options[0] : (Number.isFinite(home) ? home : (ctl.min <= 0 && ctl.max >= 0 ? 0 : ctl.min)));
        if(p==='post.eq9.8')ctl.label='16kHz';
        if(p==='post.reverb.decay')ctl.max=.88;
        if(p==='post.reverb.mix')ctl.max=.6;
        if(p==='post.delay.mix')ctl.step=.01;
        if(p.endsWith('.mix')||p.endsWith('.feedback')||p.endsWith('.duck')||p.endsWith('.irMix'))ctl.unit='%';
        const attrs={'aria-label':ctl.label};
        const caption=h('b',{},ctl.label);
        if(ctl.type==='select'){
          row.append(h('div',{},caption,h('select',{...attrs,'data-k':'stage-'+p,onchange:e=>change(p,e.target.value)},
            ctl.options.map(v=>h('option',{value:v,selected:v===String(value)},STAGE_OPT_LABELS[v]||v)))));
          continue;
        }
        const numValue=Number(value);
        const output=h('output',{},stageValue(numValue,ctl));
        const {min,max,step}=ctl;
        const fader=h('input',{type:'range',min,max,step,value:numValue,...attrs,'data-k':'stage-'+p});
        const knob=h('button',{type:'button',class:'iv-stage-dial',role:'slider',...attrs,'data-k':'dial-'+p,
          'aria-valuemin':min,'aria-valuemax':max,'aria-orientation':'vertical'},h('i',{}));
        const draw=v=>{
          const text=stageValue(v,ctl);
          knob.style.setProperty('--dial',(268*(v-min)/(max-min)-134)+'deg');
          knob.setAttribute('aria-valuenow',v);
          knob.setAttribute('aria-valuetext',text);
          fader.setAttribute('aria-valuetext',text);
          fader.value=v;
          output.textContent=text;
        };
        const set=v=>{
          if(p==='pre.gate.openDb')change('pre.gate.closeDb',v-8);
          change(p,v,null,ctl.unit);
          draw(v);
        };
        fader.oninput=()=>set(fader.valueAsNumber);
        fader.ondblclick=()=>{if(Number.isFinite(home))set(home);};
        dialEvents(knob,ctl,()=>Number(read(p)??numValue),set,home);
        draw(numValue);
        row.append(h('div',{},caption,knob,fader,output));
      }
    }
    open(rigUi.stage||'amp');
    return rail;
  }

  // Desktop-only, optional capability. Studio still works on static and offline builds.
  let live;
  function guitarDesk(tabs,jam) {
    if(location.hostname!=='127.0.0.1'||window!==top)return;
    try{if(/[?&]desktop=1(?:&|$)/.test(location.search))sessionStorage.setItem('iv.desktop','1');}catch(e){}
    const isDesk=(()=>{try{return location.port==='41731'||sessionStorage.getItem('iv.desktop')==='1';}catch(e){return location.port==='41731';}})();
    if(!isDesk)return;
    live ??= fetch('/__interval/live',{cache:'no-store',headers:{'X-Interval-Live':'1'}})
      .then(r=>r.ok?r.json():null)
      .then(info=>info?.version===1 && info.token ? import('/dev/sound-lab/live-guitar/live-ui.mjs'):null)
      .catch(()=>null);
    live.then(module=>{
      if(!module || !tabs.isConnected)return;
      const open=button('live','Play guitar',()=>module.showDesk(jam,h));
      open.setAttribute('aria-haspopup','dialog');
      tabs.children[1].after(open);
    });
  }

  function mount(host, jam, mix) {
    const b0 = window.IntervalBand;
    if (!b0 || !b0.getRigs || !host) return;

    const syncSongVoiceForRig = (r) => {
      if (!r) return;
      const gtrVoices = ['clean', 'crunch', 'heavy'];
      if (r.voice && gtrVoices.includes(r.voice)) {
        try {
          // The transport resolves the electric player from prefs even in a saved song.
          b0.setPlayer?.('gtr', { voice:r.voice });
          if (jam && jam.song && jam.song() && jam.editSong) {
            const song = jam.song();
            const curV = song && song.band && song.band.gtr ? song.band.gtr.voice : null;
            if (curV !== r.voice) {
              jam.editSong((s) => {
                if (s.band && s.band.gtr) {
                  s.band.gtr.voice = r.voice;
                }
              }, `Guitar: ${r.name}`);
            }
          }
          if (window.IntervalAmp && window.IntervalAmp.voice) window.IntervalAmp.voice(r.voice);
          if (jam && jam.bandOn && jam.bandOn() && b0.updateLoop) b0.updateLoop({});
        } catch (e) {}
      }
    };

    const hearRig = (r) => {
      try {
        b0.unlock && b0.unlock();
        if (r && r.voice && ['clean', 'crunch', 'heavy'].includes(r.voice)) {
          window.IntervalAmp && window.IntervalAmp.voice && window.IntervalAmp.voice(r.voice);
        }
        const ctx = jam && jam.api && jam.api.context ? jam.api.context.get() : null;
        const rootPc = ctx && ctx.tonic ? (([0, 2, 4, 5, 7, 9, 11][ctx.tonic.letter] || 0) + (ctx.tonic.acc || 0) + 12) % 12 : 4;
        const isBassRig = !!(r && (r.family === 'bass' || r.bank === 'Bass Rigs' || /bass|motown_flatwound|prog_rick/i.test(r.id || '')));
        if (isBassRig) {
          const base = 36 + rootPc;
          [0, 0.28, 0.56, 0.84].forEach((d, i) => b0.note && b0.note(base + [0, 7, 10, 12][i], d, { vel: 0.82, dur: 0.45 }));
        } else {
          const base = 48 + rootPc;
          const midis = r && r.voice === 'heavy' ? [base - 12, base - 5, base] : [base, base + 4, base + 7, base + 12];
          if (b0.strum) b0.strum(midis, 0, { vel: 0.82, dur: 1.5 });
          else if (jam && jam.api && jam.api.audio && jam.api.audio.audition) jam.api.audio.audition(midis, { src: 'chord' });
        }
      } catch (e) {}
    };

    const repaint = key => {
      paint();
      if (key) requestAnimationFrame(()=>{
        const focus=key==='preset'?'sel-studio-preset':'studio-'+key;
        jam.view?.querySelector('[data-k="'+focus+'"]')?.focus({preventScroll:true});
      });
    };
    const paint = () => {
      const inRig=!!jam?.studioRig;
      const section=(key,name,open)=>button(key,name,()=>{
        jam.studioRig=open; repaint(key);
      },inRig===open);
      const tabs=mix && h('div',{class:'iv-gear-tabs',role:'group','aria-label':'Studio'},
        section('mix','Band mix',false),section('rig','Rig',true));
      if (mix) {
        host.classList.add('iv-gear');
        guitarDesk(tabs,jam);
        if(!inRig) {
          const mixer=mix();
          host.replaceChildren(tabs,mixer||h('p',{class:'iv-note'},'Band mix unavailable'));
          return;
        }
      }
      const rigs = b0.getRigs() || [];
      if (!rigs.length) {
        // Load once per ask. If the rigs still are not there afterwards, say so and offer a retry; repainting
        // straight away would ask again on an already-settled promise and spin without yielding (12 Dec audit).
        if (!rigUi.loading && !rigUi.failed && b0.ensureRigs) {
          rigUi.loading = true;
          const done = () => { rigUi.loading = false; if (!(b0.getRigs() || []).length) rigUi.failed = true; if (host.isConnected) paint(); };
          b0.ensureRigs().then(done, done);
        }
        host.replaceChildren(...(tabs?[tabs]:[]), rigUi.failed
          ? h('div', { class: 'ivj-righead' }, rackTitle(), h('span', { class: 'iv-note' }, 'The tone rigs couldn’t load. '),
              h('button', { type: 'button', class: 'iv-btn is-small', onclick: () => { rigUi.failed = false; paint(); } }, 'Try again'))
          : h('div', { class: 'ivj-righead' }, rackTitle(), h('span', { class: 'iv-note' }, 'Loading 24 tone rigs…')),
        );
        return;
      }
      const schemaObj = (b0.getRigSchema && b0.getRigSchema()) || { banks: [], schema: [] };
      const st = (window.IntervalAmp && window.IntervalAmp.status ? window.IntervalAmp.status() : {}) || {};
      const activeId = (st.state==='on' && st.rig) || b0.prefs?.rig || st.rig || rigs[0].id;
      const activeMeta = rigs.find((r) => r.id === activeId) || rigs[0];
      const bankList = [];
      for (const bk of (schemaObj.banks || [])) {
        if (rigs.some((r) => r.bank === bk) && !bankList.includes(bk)) bankList.push(bk);
      }
      for (const r of rigs) {
        if (r.bank && !bankList.includes(r.bank)) bankList.push(r.bank);
      }
      const curInst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null;
      const wantBassBank = curInst && curInst.family === 'bass' && bankList.includes('Bass Rigs') ? 'Bass Rigs' : null;
      if (!rigUi.bank || !bankList.includes(rigUi.bank)) rigUi.bank = wantBassBank || (activeMeta && activeMeta.bank) || bankList[0];
      const bankRigs = rigs.filter((r) => r.bank === rigUi.bank);
      const rigState = (b0.getRigState && b0.getRigState()) || null;

      const MACROS = [
        { path: 'namIn', label: 'Gain', title: 'Gain / Drive', min: 0.1, max: 2.0, step: 0.02, unit: 'x' },
        { path: 'post.cab.presenceDb', label: 'Tone', title: 'Tone / Presence', min: -3.0, max: 5.0, step: 0.1, unit: 'dB' },
        { path: 'post.reverb.mix', label: 'Ambience', title: 'Ambience / Reverb', min: 0, max: 0.65, step: 0.02, unit: '' },
        { path: 'makeupDb', label: 'Level', title: 'Output level', min: -6.0, max: 6.0, step: 0.2, unit: 'dB' },
      ];
      const choose = (r, focus) => {
        if(!r)return;
        if(r.id!==activeId)rigUi.draft=null;
        rigUi.bank=r.bank;
        b0.setRig?.(r.id);
        syncSongVoiceForRig(r);
        jam?.api?.announce?.('Rig · '+r.name);
        repaint(focus);
      };
      const applyTweak = (pathStr, val, outEl, unit) => {
        if(mix && !b0.prefs?.rig && activeMeta.voice!=='bass') b0.setRig?.(activeMeta.id);
        if (!mix && pathStr === 'post.reverb.mix') b0.tweakRig && b0.tweakRig('post.reverb.on', val > 0.005);
        b0.tweakRig && b0.tweakRig(pathStr, val);
        if(mix)host.querySelector('.iv-preset')?.classList.add('edited');
        if (outEl) outEl.textContent = fmtVal(val, unit);
        // No repaint during a pointer capture or while a range has keyboard focus.
        for (const el of host.querySelectorAll('input[data-path]')) {
          if(el.dataset.path!==pathStr)continue;
          el.value=String(val);
          el.closest('label').querySelector('output').textContent=fmtVal(val,unit);
          el.setAttribute('aria-valuetext',fmtVal(val,unit));
        }
        for(const el of host.querySelectorAll('[data-knob]')) {
          if(el.dataset.knob===pathStr)el.updateValue(val);
        }
      };
      const macroRow = h('div', { class: 'ivj-macros', role: 'group', 'aria-label': 'Tone Rack macros' },
        MACROS.map((m) => {
          const curVal = Number(getPath(rigState, m.path) ?? (m.min + m.max) / 2);
          const out = h('output', null, fmtVal(curVal, m.unit));
          return h('label', { class: 'ivj-macro', title: m.title },
            h('span', { class: 'ivj-macro-top' }, h('b', null, m.label), out),
            h('input', {
              type: 'range', min: m.min, max: m.max, step: m.step, value: curVal,
              'data-k': `rig-macro-${m.label.toLowerCase()}`,
              'aria-label': m.title || m.label, 'data-path':m.path,
              oninput: (e) => applyTweak(m.path, Number(e.target.value), out, m.unit),
            }));
        }));

      // The rack and the surrounding Jam tray can both repaint while a save is pending.
      const draft = rigUi.draft;
      const saveBar = draft ? (() => {
        const error = h('span', { role: 'alert', 'data-k': 'rig-save-error', hidden: !draft.error }, draft.error);
        const inp = h('input', { type: 'text', placeholder: 'Name this user rig…', maxlength: 40, 'data-k': 'rig-save-name', 'aria-label': 'User rig name',
          value: draft.name, oninput: e => { draft.name = e.target.value; } });
        const closeSave = () => { rigUi.draft = null; paint(); };
        const commitSave = () => {
          const nm = inp.value.trim();
          if (!nm || !b0.saveUserRig) return;
          const saved = b0.saveUserRig(nm);
          if (!saved?.id) {
            error.hidden = false;
            draft.error = error.textContent = 'Rig not saved. Your edits are still here. Free up space and try Save again.';
            inp.focus();
            return;
          }
          b0.setRig && b0.setRig(saved.id);
          rigUi.bank = 'User Presets';
          jam && jam.api && jam.api.announce && jam.api.announce(`Saved rig ${nm}`);
          closeSave();
        };
        inp.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); commitSave(); } else if (ev.key === 'Escape') closeSave(); });
        return h('div', { class: 'ivj-rigsave' },
          inp,
          h('button', { type: 'button', class: 'iv-btn is-small is-primary', 'data-k': 'rig-save-confirm', onclick: commitSave }, 'Save'),
          h('button', { type: 'button', class: 'iv-btn is-small is-quiet', onclick: closeSave }, 'Cancel'), error);
      })() : null;

      const rackBody = rigUi.rackOpen && Array.isArray(schemaObj.schema) && schemaObj.schema.length
        ? h('div', { class: 'ivj-rack', 'data-k': 'rig-tweak-rack' },
            schemaObj.schema.map((grp) => h('div', { class: 'ivj-rack-grp' },
              h('h4', null, grp.group),
              h('div', { class: 'ivj-rack-ctls' }, (grp.controls || []).map((ctl) => {
                const curV = getPath(rigState, ctl.path);
                if (ctl.type === 'bool') {
                  const on = !!curV;
                  return h('button', {
                    type: 'button', class: 'iv-btn is-small', 'aria-pressed': on ? 'true' : 'false',
                    'data-k': `rig-ctl-${ctl.path}`,
                    onclick: () => { b0.tweakRig && b0.tweakRig(ctl.path, !on); paint(); },
                  }, `${ctl.label}: ${on ? 'On' : 'Off'}`);
                }
                if (ctl.type === 'select' && Array.isArray(ctl.options)) {
                  const selV = curV != null ? curV : ctl.options[0];
                  return h('div', { class: 'ivj-macro is-full' },
                    h('span', { class: 'ivj-macro-top' }, h('b', null, ctl.label)),
                    h('div', { class: 'iv-seg is-small', role: 'radiogroup', 'aria-label': ctl.label },
                      ctl.options.map((opt) => h('button', {
                        type: 'button', role: 'radio', class: selV === opt ? 'is-on' : '',
                        'aria-checked': String(selV === opt),
                        onclick: () => { b0.tweakRig && b0.tweakRig(ctl.path, opt); paint(); },
                      }, STAGE_OPT_LABELS[opt] || String(opt)))));
                }
                const numV = Number(curV != null ? curV : (ctl.min <= 0 && ctl.max >= 0 ? 0 : (ctl.min ?? 0)));
                const out = h('output', null, fmtVal(numV, ctl.unit || ''));
                return h('label', { class: 'ivj-macro' },
                  h('span', { class: 'ivj-macro-top' }, h('b', null, ctl.label), out),
                  h('input', {
                    type: 'range', min: ctl.min, max: ctl.max, step: ctl.step || 0.1, value: numV,
                    'data-k': `rig-ctl-${ctl.path}`, 'aria-label': `${grp.group} ${ctl.label}`, 'data-path':ctl.path,
                    oninput: (e) => applyTweak(ctl.path, Number(e.target.value), out, ctl.unit || ''),
                  }));
              })))))
        : null;

      const kids = [
        h('div', { class: 'ivj-righead' },
          rackTitle(),
          h('span', { class: 'iv-note' }, `${activeMeta ? activeMeta.name : 'Default'} · ${rigs.length} rigs`)),
        h('div', { class: 'ivj-rigbanks', role: 'tablist', 'aria-label': 'Rig banks' },
          bankList.map((bk) => h('button', {
            type: 'button', role: 'tab', class: `ivb-genre${bk === rigUi.bank ? ' is-on' : ''}`,
            'aria-selected': String(bk === rigUi.bank),
            'data-k': `rig-bank-${bk.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
            title: bk,
            onclick: () => { rigUi.bank = bk; paint(); },
          }, BANK_SHORT[bk] || bk))),
        h('div', { class: 'ivj-riggrid', role: 'radiogroup', 'aria-label': `${rigUi.bank} rigs` },
          bankRigs.map((r) => h('button', {
            type: 'button', role: 'radio', class: `ivj-rigcard${r.id === activeId ? ' is-on' : ''}`,
            'aria-checked': String(r.id === activeId),
            'data-k': `rig-preset-${r.id}`,
            onclick: () => choose(r),
          }, h('strong', null, r.name), h('small', null, [r.era, r.family].filter(Boolean).join(' · ') || 'Custom')))),
        macroRow,
        h('div', { class: 'ivj-rigacts' },
          // Studio auditions on the song transport. The separate chord preview
          // can use a different instrument while the band is stopped.
          !mix && h('button', {
            type: 'button', class: 'iv-btn is-small is-ink', 'data-k': 'rig-hear',
            title: 'Audition a quick chord through the active rig',
            onclick: () => hearRig(activeMeta),
          }, 'Hear rig'),
          h('button', {
            type: 'button', class: 'iv-btn is-small is-quiet', 'data-k': 'rig-reset',
            onclick: () => { b0.resetRig && b0.resetRig(); jam && jam.api && jam.api.announce && jam.api.announce('Rig reset'); paint(); },
          }, 'Reset'),
          h('button', {
            type: 'button', class: 'iv-btn is-small is-quiet', 'data-k': 'rig-save',
            onclick: () => { rigUi.draft = draft ? null : { name: '', error: '' }; paint(); const inp = host.querySelector('[data-k=rig-save-name]'); inp && inp.focus(); },
          }, 'Save User Rig'),
          activeMeta && activeMeta.userPreset
            ? h('button', {
                type: 'button', class: 'iv-btn is-small is-quiet', 'data-k': 'rig-delete',
                onclick: () => {
                  if (!b0.deleteUserRig?.(activeMeta.id)) {
                    jam?.api?.announce?.('Rig could not be deleted. Try again.');
                    return;
                  }
                  rigUi.bank = null;
                  b0.setRig?.(null);
                  paint();
                },
              }, 'Delete Rig')
            : null,
          h('button', {
            type: 'button', class: 'iv-btn is-small', 'data-k': 'rig-tweak-toggle',
            'aria-expanded': rigUi.rackOpen ? 'true' : 'false',
            'aria-pressed': rigUi.rackOpen ? 'true' : 'false',
            onclick: () => { rigUi.rackOpen = !rigUi.rackOpen; paint(); },
          }, rigUi.rackOpen ? 'Hide Tweak Rack' : 'Tweak Rack…')),
        saveBar,
        rackBody,
      ].filter(Boolean);

      if(!mix) {
        kids[0].append(button('open','Open Rig',()=>{
          jam.studioRig=true;jam.setMode('studio',true);
        }));
        host.replaceChildren(...kids);
        return;
      }
      const [,banks,cards,macros,actions] = kids;
      const guitar=jam.song?.()?.band?.gtr || b0.prefs?.players?.gtr;
      const face=faces.find(f=>f[0]===rigState?.voice);
      const assigned=face && face[0]===guitar?.voice;
      if (!face) {
        tabs.append(h('span',{},'Bass'));
        host.replaceChildren(...[tabs,banks,cards,macros,actions,saveBar,rackBody].filter(Boolean));
        return;
      }
      const defaults=window.IntervalAmp.getRigDefaults?.()||rigState;
      const amp=ampPanel(face,schemaObj.schema,rigState,applyTweak,choose,rigs,assigned,defaults);
      const chain=signalStrip(amp,schemaObj.schema,defaults,applyTweak);
      const guitarBank=rigs.filter(r=>faces.some(f=>f[0]===r.voice));
      const step=(direction,key)=>{
        const i=guitarBank.findIndex(r=>r.id===activeId);
        choose(guitarBank[(i+direction+guitarBank.length)%guitarBank.length],key);
      };
      const skip=(key,dir,name)=>{
        const el=button(key,dir<0?'‹':'›',()=>step(dir,key));
        el.setAttribute('aria-label',name);
        el.title=name;
        return el;
      };
      const selector=h('select',{'data-k':'studio-preset','aria-label':'Rig preset',
        onchange:e=>choose(rigs.find(r=>r.id===e.target.value),'preset')},
        bankList.map(bk=>h('optgroup',{label:bk},rigs.filter(r=>r.bank===bk).map(r=>
          h('option',{value:r.id,selected:r.id===activeId},r.name)))));
      const picker=h('div',{class:'iv-preset'},skip('prev',-1,'Previous guitar preset'),
        selector,skip('next',1,'Next guitar preset'));
      if(rigState?._baseId)picker.classList.add('edited');
      const status=h('span',{class:'iv-rig-player'},guitar?.on===false?'Guitar off':assigned?'Guitar':
        (b0.GTR_VOICES?.[guitar?.voice]||guitar?.voice||'Unassigned'));
      actions.querySelector('[data-k=rig-save]').textContent='Save rig';
      actions.querySelector('[data-k=rig-tweak-toggle]').remove();
      tabs.append(picker,status);
      if(!assigned)tabs.append(button('assign','Use amp',()=>choose(activeMeta,face[0])));
      tabs.append(actions);
      host.replaceChildren(...[tabs,saveBar,chain,amp].filter(Boolean));
    };

    paint();
  }

  window.IVRigUI = { mount, BANK_SHORT };
})();
