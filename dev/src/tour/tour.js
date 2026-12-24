/* Interval · Quick guide. The picker is modal, the tour is not. Each path
   runs in the actual place, using its controls, score, lighting and Stop. */
(function () {
  'use strict';
  const paths = {
    jam: ['Jam', 'Play with the band', '#/jam'],
    neck: ['Fretboard', 'Follow a scale up the neck', '#/fretboard/shapes'],
    compare: ['Compare chords', 'Turn major into minor', '#/practice/compare?root=F&from=maj&to=min'],
    circle: ['Circle of Fifths', 'Hear a phrase change key', '#/fretboard/keys']
  };
  const places = [
    ['Home', 'stand', 'stand', 'Tap an open string to tune by ear. Pins bring you back to a favourite song or page.'],
    ['Fretboard', 'fretboard', 'fretboard', 'Tap a note to hear it. Try the Circle of Fifths to hear how a new key changes a phrase.'],
    ['Library', 'library', 'library', 'Look up a fingering in Chord book, explore a song or take a phrase into Practice.'],
    ['Tools', 'practice', 'practice', 'Compare chords, measure the distance between notes or set a beat with Pulse.'],
    ['Jam', 'jam', 'jam', 'Start a backing track in Play. Change the chords in Write and shape the sound in Studio.']
  ];

  // A small printed trio on the cover. All sounds come from the tools.
  const trio = `<svg aria-hidden="true" viewBox="0 0 356 132" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none">
    <g opacity=".2"><path d="M0 36H356M0 49H356M0 62H356M0 75H356M0 88H356"/></g>
    <g class="ivt-kit" stroke-width="1.8">
      <path d="M52 46v63m-18 14 18-14 18 14M52 109v15M87 83v30l-14 10m14-10 16 10"/>
      <g transform="rotate(-10 52 46)"><path d="M10 47Q15 44 42 40Q46 33 52 33T62 40Q88 44 94 47Q54 52 10 47Z" fill="var(--iv-accent)"/>
        <path d="M52 35V29M22 46Q52 48 80 46" stroke-width="1.3"/></g>
      <path d="M52 70l68 4-1 19-68-4z" fill="var(--iv-a)"/><path d="M51 74l69 4M51 85l68 4M56 74l7 11 9-10 7 11 10-10 7 11 11-10 7 11" stroke-width="1"/>
      <path d="M85 68l24-30M91 68l34-17" stroke-width="2.5"/>
    </g>
    <g class="ivt-keys" transform="rotate(-13 289 96)" stroke-width="1.5">
      <path d="M217 60H369V112H217Z" fill="var(--c-raised)"/>
      <path d="M230 60v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52m13-52v52"/>
      <path d="M226 60h8v31h-8zM239 60h8v31h-8zM265 60h8v31h-8zM278 60h8v31h-8zM291 60h8v31h-8zM317 60h8v31h-8zM330 60h8v31h-8z" fill="currentColor"/>
      <path d="M211 53H370V60H217V112H370V119H211Z" fill="var(--iv-b)"/>
    </g>
    <g class="ivt-bass" transform="rotate(14 165 106)" stroke-width="1.7">
      <path d="M165 115v15M147 56q-10 8-4 16q6 9-4 15c-22 15-2 37 26 37s48-22 26-37q-10-6-4-15q6-8-4-16l-13-9h-10Z" fill="var(--ivt-jade)"/>
      <path d="M161 13q-8-12 4-12t4 12l2 67h-12Z" fill="var(--c-ink)"/>
      <path d="M157 10h16m-16 6h16M151 93h28m-19 32-4-20h18l-4 20" fill="currentColor"/>
      <g stroke="var(--c-raised)" stroke-width="1.1"><path d="M164 12l-2 94m4-94 2 94M153 75q-6-3-3 9t-4 10m31-19q6-3 3 9t4 10"/></g>
    </g>
    <g class="ivt-music" stroke-width="2.7">
      <path d="M232 36V17l21-6v19"/><g fill="currentColor"><ellipse cx="227" cy="37" rx="5" ry="3"/><ellipse cx="248" cy="31" rx="5" ry="3"/></g>
      <path d="M310 27l5-6m-2 11 10-1m-11 7 7 4" stroke="var(--iv-accent)"/>
    </g>
  </svg>`;
  const svg = (box, content) => `<svg aria-hidden="true" focusable="false" viewBox="${box}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
  function sketch(id) {
    const mark = (x,y,r,s,c) => `<path transform="translate(${x} ${y})" d="${window.IntervalMarks.path(s,r)}" fill="var(--${c})" stroke="none"/>`;
    const art = {
      compare: '<path d="M10 8H40M10 20L40 26M10 36H40"/>' +
        [10,40].map(x => mark(x,8,4.4,'square','iv-b') + mark(x,x===10?20:26,5,'hex','ivt-jade') + mark(x,36,4,'diamond','iv-accent')).join(''),
      neck: '<path opacity=".42" d="M3 8H47M3 32H47M16 5V35M33 5V35"/><path d="M3 20H47"/>' +
        mark(8,20,4,'circle','iv-ink') + mark(25,20,5,'hex','ivt-jade') + mark(42,20,5,'hex','ivt-jade'),
      circle: '<circle cx="25" cy="21" r="17"/><circle cx="25" cy="21" r="10" opacity=".6"/>' +
        '<path d="M25 21V4A17 17 0 0 1 40 13Z" fill="var(--iv-b)" stroke="none"/>' + mark(25,21,4,'circle','iv-accent')
    };
    return svg('0 0 50 42', art[id]);
  }

  const key = id => '[data-k="' + id + '"]';
  const tracks = 'dialog.ivj-sheet-track[open]';
  const visible = (selector, root = document) => [...root.querySelectorAll(selector)]
    .find(n => n.getClientRects().length && n.getBoundingClientRect().width > 0 && !n.disabled);
  const pressed = el => el?.getAttribute('aria-pressed') === 'true';
  const pathOf = hash => hash.split('?')[0];
  let session;
  function finish() { session?.end(); }
  function start() {
    if (session) return;
    const {el,icon} = window.IVHost;
    const {api,audio,context} = window.interval;
    const app = document.querySelector('.iv');
    const work = app.querySelector('.iv-work');
    const main = app.querySelector('#iv-main');
    const btn = (id, cls, fn, ...parts) => el('button', {type:'button',class:cls,'data-k':'guide-'+id,onclick:fn},parts);
    const visited = new Set();
    const abort = new AbortController();
    const on = (node,name,fn,capture=false) => node.addEventListener(name,fn,{capture,signal:abort.signal});
    const picker = el('dialog', {class:'ivt-guide','aria-labelledby':'ivt-title'});
    const warning = el('div', {class:'ivt-status',role:'status'});
    const summary = el('p',{class:'ivt-tip','aria-live':'polite','aria-atomic':'true'});
    const index = btn('back','ivt-index',()=>menu(false,active.id),icon('back'),'Quick guide');
    const next = btn('next','ivt-next',()=>nextId() ? enter(nextId()) : finish());
    const exit = btn('end','ivt-close',finish,icon('close'));
    exit.setAttribute('aria-label','End tour');
    const strip = el('aside',{class:'ivt-strip','aria-label':'Quick guide'},
      el('div',{class:'ivt-strip-in'},el('div',{class:'ivt-actions'},index,next,exit),summary));
    let active, frame, marked, lastMessage, sheet;
    const nextId = () => Object.keys(paths).find(k=>!visited.has(k));
    const busy = () => audio.isPlaying() || window.IntervalBand?.playing || window.IntervalBand?.isLoading?.();

    function menu(map=false, focus) {
      leave();
      const heading = el('h2',{id:'ivt-title',tabindex:'-1'},map ? 'App map' : 'Play with the band');
      const close = btn('close','ivt-close',finish,icon('close'));
      close.setAttribute('aria-label','Close');
      const header = el('header',{class:'ivt-head'},
        map ? btn('back','ivt-back',()=>menu(false,'map'),icon('back'),'Quick guide') :
          el('span',{class:'ivt-sign'},el('i',{'aria-hidden':'true'}),el('b',null,'interval'),'Quick guide'),
        !map && btn('map','ivt-map',()=>menu(true),'App map'),close);
      const nav = el('nav',{class:map?'ivt-directory':'ivt-places','aria-label':'Places in Interval'},
        places.map(([name,route,glyph,tip])=>el('a',{href:'#/'+route,class:'ivt-place',onclick:finish,
          title:map?null:tip,'aria-description':map?null:tip},
          icon(glyph),map ? [el('span',null,el('b',null,name),el('small',null,tip)),icon('arrow')] : name)));
      if (map) {
        picker.replaceChildren(header,el('div',{class:'ivt-overview'},heading,
          el('p',null,'Set your instrument, tuning and capo in the key menu. Use Find to go straight to a chord, song or tool.'),nav));
      } else {
        const hero = el('section',{class:'ivt-demo'},
          el('div',{class:'ivt-art',html:trio}),heading,
          el('p',null,'Try a swing trio in Jam. Switch to the bridge, then take the bass part yourself.'),
          btn('jam','ivt-open',()=>enter('jam'),'Open backing tracks',icon('arrow')));
        const list = el('section',{class:'ivt-aside','aria-label':'More tours'},
          el('div',{class:'ivt-kicker'},'More to try'),
          Object.entries(paths).filter(([id])=>id!=='jam').map(([id,[name,sub]])=>
            btn(id,'ivt-path'+(visited.has(id)?' ivt-seen':''),()=>enter(id),
              el('span',{class:'ivt-sketch',html:sketch(id)}),el('span',null,el('b',null,name,visited.has(id) ? icon('check') : null),el('small',null,sub)),icon('next'))));
        picker.replaceChildren(header,el('div',{class:'ivt-page'},hero,list),warning,nav);
      }
      warning.textContent = '';
      if (!picker.open) { app.append(picker); picker.showModal(); }
      picker.scrollTop = 0;
      (focus && picker.querySelector(key('guide-'+focus)) || heading).focus({preventScroll:!focus});
    }

    // Only target the active, visible copy. Jam also puts the song button in
    // the top bar on a sideways phone. A tool can repaint after every tap.
    const find = name => visible(key(name),app);
    const step = (target, label, copy) => ({target,label,copy});
    function jamTip(s) {
      if (!sheet) {
        const song = find('ivs-song');
        if (song && s.openTracks) {
          s.openTracks = false;
          song.click();
          schedule();
          return;
        }
        return song ? step(song,'Backing tracks','Tap the song title to hear another band without loading a song.') :
          step(find('jam-mode:play'),'Play','Switch to Play to see the song title.');
      }
      const whole = find('ivtb-job-whole');
      if (whole && !pressed(whole)) return step(whole,'Tracks','Switch to Tracks to hear a whole arrangement.');
      const exchange = find('ivtb-exchange');
      if (!exchange) return step(null,'Backing tracks','Browse a track with Hear it. Tapping the title loads it into Jam.');
      if (!pressed(exchange)) return step(exchange,'Exchange','Choose Exchange to hear the players answer each other.');
      // Pick from what the player can see. Never clear their search or load a track.
      const cards = [...sheet.querySelectorAll('[data-track-id]')].filter(c=>visible('.ivtb-act',c));
      const card = cards.find(c=>pressed(c.querySelector('.ivtb-act'))) || cards[0];
      if (!card) return step(visible('.ivtb-clear',sheet) || find('ivj-tl-q'),'Track filters','Clear the filters, then choose Exchange to see the full set.');
      const title = card.querySelector('.ivj-tl-n').textContent;
      const hear = visible('.ivtb-act',card);
      if (!pressed(hear)) {
        s.switched = false;
        return step(hear,title,'Tap Hear it to preview the band. Your song stays in place.');
      }
      const options = visible('.ivtb-info',card);
      if (options?.getAttribute('aria-expanded') === 'false')
        return step(options,'Inside the track','Open the arrow beside the star to switch sections or take a part.');
      const part = visible('[data-k^="ivtb-sec-"]',card);
      if (part && !s.switched) return step(part,part.textContent,'Switch sections while the band plays. Listen for the change in harmony.');
      const bass = visible('[data-k$="-own-bass"]',card) || visible('[data-k$="-own-keys"]',card);
      if (bass && !pressed(bass)) return step(bass,bass.textContent,'Take this part out of the mix and play it yourself. The other players carry on.');
      if (pressed(bass) && bass.dataset.k.endsWith('own-bass'))
        return step(hear,'Your turn','The bass is yours. Try a note on beats 1 and 3 with the kick. Tap Stop when you’re done.');
      return step(hear,'Stop','Try another role or stop the preview. Tap the track title to load it into Jam.');
    }

    function tip(s) {
      if (s.id==='jam') return jamTip(s);
      if (s.id==='compare') {
        if (s.practice) {
          const loop = find('study-loop');
          if (loop && !s.phase) return step(loop,'Play loop','A guitar strums F. Press A♭ while it plays and listen to one finger change the whole chord.');
          if (loop) return step(find('study-repeat'),'With the band','Take the same change to C, Am, F and Fm.');
          return step(find('study-band'),'Play with band','Play the line over the band. Aim for G as it comes back to C.');
        }
        const movement = visible('.iv-cmp-voices .is-move',main);
        if (!s.phase || !movement) return step(find('cmp-both'),'Hear change','Listen to both chords. Watch which notes stay put as the shapes light up.');
        if (s.phase===1) return step(movement,movement.textContent.trim(),'Play just the moving note. That tiny shift changes the whole chord.');
        return find('cmp-practice') ? step(find('cmp-practice'),'Practice','Open Practice to follow A, A♭ and G on your instrument.') :
          step(find('cmp-root'),'Root','Choose a new root and listen for the same change in another key.');
      }
      if (s.id==='neck') {
        const play = find('at-hear'), tab = find('at-tab-2') || find('at-tab-0');
        if (!play) return step(visible('.iv-at-neck .udf-board',main),'Fretboard','Tap a string to hear a note. Try finding it again on a different string.');
        if (s.phase===1 && tab) return step(tab,'Hand position','Pick a position above the neck. The scale fits under your fingers in a different place.');
        if (s.phase>=2) return step(play,'Play this position','Hear the shorter run. Tap three marked notes in any order to make your own riff.');
        return step(play,'Play','Follow the sounding notes along the neck. The little map shows where your hand is.');
      }
      const practice = visible('[data-cf-practice]',main);
      if (practice?.getAttribute('aria-checked') !== 'true')
        return step(practice,'Practice','Open Practice under the wheel to hear a new key without changing your setup.');
      const select = visible('[data-cf-study]',main);
      const listen = visible('[data-cf-play="listen"]',main);
      const along = visible('[data-cf-play="along"]',main);
      if (listen?.textContent==='Stop') return step(null,'Listen',select?.value==='1' ?
        'The same last note can sound settled or leave you hanging. Which ending feels like home?' :
        'Follow the two rows. Listen for the note that goes up one fret in the second line.');
      if (along?.textContent==='Stop') return step(null,'Your turn','Play the top row, then the bottom one. Let the lower strings ring.');
      if (!s.phase) return step(listen,'Listen','Watch the wheel as the phrase plays. Follow the highlighted notes in the two rows.');
      if (s.phase===1 && select && select.value!=='1') return step(select,'Study','Choose “What feels like home?” to hear the same line over two different chords.');
      if (s.phase<3) return step(listen,'Listen',select?.value==='1' ?
        'The melody stays the same. Notice how the last note feels when the chord beneath it changes.' :
        'Hear the new study. You can tap any beat to repeat it.');
      return step(along,'Play along','After two clicks, sing or play the missing top part. The fret numbers use standard guitar tuning.');
    }

    function advance(ev) {
      if (!active || strip.contains(ev.target)) return;
      const t = ev.target.closest('button,a,select');
      if (!t) return;
      const k = t.dataset.k;
      const s = active;
      if (ev.type==='change' && t.matches('[data-cf-study]')) s.phase=2;
      if (ev.type==='click') {
        if (s.id==='jam' && k?.startsWith('ivtb-sec-')) s.switched=true;
        if (s.id==='compare') {
          if (k==='cmp-both') s.phase=1;
          if (k?.startsWith('cmp-voice-')) s.phase=2;
          if (k==='cmp-practice') {
            s.practice=true;
            s.route='#/library/practice';
            s.phase=0;
          }
          if (k==='study-loop') s.phase=1;
          if (k==='study-band') { finish(); return; }
        }
        if (s.id==='neck') {
          if (k==='at-hear') s.phase=find('at-box-all') && !pressed(find('at-box-all')) ? 2 : 1;
          if (k?.startsWith('at-tab-')) s.phase=2;
          if (k==='at-box-all') s.phase=0;
        }
        if (s.id==='circle') {
          if (t.matches('[data-cf-practice]')) s.phase=0;
          if (t.matches('[data-cf-play="listen"]') && t.textContent!=='Stop')
            s.phase=visible('[data-cf-study]',main)?.value==='1' || s.phase===2 ? 3 : 1;
        }
      }
      schedule();
    }

    function mark(target) {
      if (marked===target) return;
      marked?.removeAttribute('data-ivt-target');
      marked = target;
      if (target) target.setAttribute('data-ivt-target','');
    }
    function reveal(target) {
      // Only reveal a new cue. Leave the wheel and neck in view during playback.
      target.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
    }
    const observer = new MutationObserver(records=>{
      if (records.some(r=>!strip.contains(r.target))) schedule();
    });
    function schedule() {
      if (!active || frame) return;
      frame=requestAnimationFrame(refresh);
    }
    function refresh() {
      frame=0;
      if (!active) return;
      const modal=active.id==='jam' && app.querySelector(tracks) || null;
      if (modal!==sheet) {
        sheet?.classList.remove('ivt-guided');
        sheet=modal;
        sheet?.classList.add('ivt-guided');
        (sheet || work).append(strip);
        lastMessage=null;
      }
      const entry=tip(active);
      if (!entry) return;
      const {target,label,copy}=entry;
      const text = context.prefs().sound && context.prefs().volume !== 0 ? copy :
        'Sound is off. Check the volume in Settings to hear the example.';
      const message=label+' '+text;
      const changed=lastMessage!==message;
      if (changed) {
        lastMessage=message;
        summary.replaceChildren(el('b',null,label), ' ', text);
        strip.dataset.path=active.id;
      }
      const firstHit=target && !marked;
      mark(target);
      if (target && (changed || firstHit)) {
        reveal(target);
        if (active.keyboard) target.focus({preventScroll:true});
      }
    }

    function silence() {
      if (!active) return;
      if (sheet?.open) {
        // The native Stop also cancels a preview still fetching its sounds.
        visible('.ivtb-act[aria-pressed="true"]',sheet)?.click();
      } else {
        const owned = {compare:['Compare chords','Major to minor'],neck:['Shapes'],circle:['Circle practice']};
        if (active.id==='circle') {
          // Stop is available even while the nylon recording is loading.
          const stop = [...main.querySelectorAll('[data-cf-play]')].find(b=>b.textContent==='Stop' && b.offsetWidth);
          if (stop) { stop.click(); return; }
        }
        if (owned[active.id]?.includes(audio.current()?.owner)) audio.stopAll();
      }
    }
    function leave(stay=false) {
      if (!active) return;
      observer.disconnect();
      cancelAnimationFrame(frame);
      frame=0;
      mark(null);
      silence();
      active=null;
      strip.remove();
      if (sheet) {
        sheet.classList.remove('ivt-guided');
        if (!stay && sheet.open) sheet.close();
        sheet=null;
      }
    }
    function enter(id) {
      if (!active && busy()) {
        warning.textContent='Your music is playing. Stop it first to try a guided demo.';
        warning.scrollIntoView({block:'nearest'});
        return;
      }
      leave();
      const href=paths[id][2];
      active={id,route:pathOf(href),phase:0,openTracks:id==='jam',
        keyboard:document.activeElement?.matches('button:focus-visible')};
      visited.add(id);
      if (picker.open) picker.close();
      picker.remove();
      lastMessage=null;
      next.replaceChildren(nextId() ? 'Next tool' : 'Finish',icon('next'));
      next.title=nextId() ? paths[nextId()][0] : 'Finish';
      summary.textContent=paths[id][0];
      work.append(strip);
      observer.observe(app,{childList:true,subtree:true,attributes:true,attributeFilter:['open','hidden','aria-pressed','aria-expanded']});
      api.navigate(href);
      schedule();
    }

    on(document,'click',advance,true);
    on(document,'change',advance,true);
    on(document,'pointerdown',()=>{ if (active) active.keyboard=false; },true);
    on(document,'keydown',ev=>{
      if (active && (ev.key==='Enter' || ev.key===' ')) active.keyboard=true;
      if (ev.key!=='Escape' || !active || ev.defaultPrevented || app.querySelector('dialog[open], [aria-haspopup][aria-expanded=true]')) return;
      ev.preventDefault();
      finish();
    });
    on(window,'hashchange',ev=>{
      if (!active) return;
      if (pathOf(new URL(ev.newURL).hash)!==active.route) finish();
      else schedule();
    });
    on(document,'visibilitychange',()=>{ if (document.hidden) silence(); });
    on(window,'pagehide',finish);
    on(window,'resize',()=>{ lastMessage=null; schedule(); });
    on(picker,'cancel',finish);
    on(picker,'close',()=>{ if (!active && !picker.open) finish(); });
    session={end(){
      const refocus=strip.contains(document.activeElement);
      abort.abort();
      leave(true);
      if (picker.open) picker.close();
      picker.remove();
      session=null;
      if (refocus) (visible('[data-k="ivj-track-close"]') || main).focus({preventScroll:true});
    }};
    menu();
  }
  const css = `@layer theme.chrome {
    .iv dialog.ivt-guide {
      --ivt-jade: #147463; --ivt-pad: clamp(16px,3.5vw,32px);
      --ivt-type: var(--iv-title,var(--iv-serif));
      position:fixed; inset:0; box-sizing:border-box; margin:auto; padding:0;
      width:min(52rem,calc(100vw - 24px)); max-width:none;
      max-height:calc(100vh - 32px); max-height:calc(100dvh - 32px);
      border:1px solid var(--c-line); border-radius:16px;
      font:500 var(--iv-t-m)/1.45 var(--iv-sans);
      background:var(--c-raised); color:var(--c-ink); box-shadow:0 22px 88px #0004;
      overflow-y:auto; overscroll-behavior:contain; isolation:isolate;
    }
    .iv[data-theme=dark] .ivt-guide { --ivt-jade:#76d2b3; }
    .iv .ivt-guide::backdrop { background:#100e0b70; backdrop-filter:blur(5px); }
    .iv .ivt-guide * { box-sizing:border-box; }
    .iv .ivt-guide :is(button,a) {
      display:flex; align-items:center; justify-content:center; gap:7px; min-height:44px;
      cursor:pointer; color:inherit; text-decoration:none; font:580 var(--iv-t-k)/1.25 var(--iv-sans);
      background:none; border:0; margin:0; padding:0; touch-action:manipulation;
    }
    .iv .ivt-guide :is(button,a):focus-visible { outline:2px solid var(--iv-focus); outline-offset:2px; border-radius:6px; }
    .iv .ivt-guide .iv-ico { flex:none; width:18px; height:18px; }
    .iv .ivt-guide .iv-ico svg { display:block; width:100%; height:100%; }
    .iv .ivt-head {
      display:flex; align-items:center; justify-content:space-between; gap:12px;
      position:sticky; top:0; z-index:2; padding:5px var(--ivt-pad);
      border-bottom:1px solid var(--c-rule); background:var(--c-raised);
    }
    .iv .ivt-sign { display:flex; align-items:center; gap:8px; font-size:var(--iv-t-s); color:var(--c-ink-2); }
    .iv .ivt-sign b { font:650 var(--iv-t-l)/1 var(--iv-sans); color:var(--c-ink); letter-spacing:-.03em; }
    .iv .ivt-sign b::after { content:""; display:inline-block; height:13px; width:1px; background:var(--c-line); margin-left:11px; }
    .iv .ivt-sign i { position:relative; width:29px; height:13px; border-bottom:2px solid var(--c-ink); }
    .iv .ivt-sign i::before, .iv .ivt-sign i::after { content:""; position:absolute; }
    .iv .ivt-sign i::before { background:var(--iv-accent); width:9px; height:9px; border-radius:2px; left:3px; top:7px; transform:rotate(45deg); }
    .iv .ivt-sign i::after { background:var(--iv-b); width:11px; height:11px; border-radius:50%; right:3px; top:-3px; }
    .iv .ivt-guide .ivt-map { margin-left:auto; color:var(--iv-b); font-size:var(--iv-t-s); }
    .iv .ivt-guide .ivt-close { color:var(--c-ink-2); width:44px; margin-right:-10px; flex:none; }
    .iv .ivt-page { display:grid; grid-template-columns:minmax(0,1.24fr) minmax(0,1fr); align-items:center; }
    .iv .ivt-demo { padding:var(--ivt-pad); border-right:1px solid var(--c-rule); }
    .iv .ivt-guide h2 { margin:0; font:560 var(--iv-t-h1)/1.08 var(--ivt-type); letter-spacing:-.025em; outline:none; }
    .iv .ivt-guide p { font:450 var(--iv-t-m)/1.42 var(--iv-sans); margin:10px 0 16px; color:var(--c-ink-2); text-wrap:pretty; }
    .iv .ivt-status:not(:empty) { padding:12px var(--ivt-pad); border-top:1px solid var(--c-rule); font-size:var(--iv-t-k); color:var(--c-ink); }
    .iv .ivt-aside { padding:var(--ivt-pad); min-width:0; }
    .iv .ivt-kicker { font:650 var(--iv-t-xs)/1.35 var(--iv-sans); text-transform:uppercase; letter-spacing:.09em; color:var(--c-ink-2); }
    .iv .ivt-guide .ivt-path {
      position:relative; width:100%; min-height:80px; padding:14px 0; gap:16px;
      text-align:left; justify-content:start; border-bottom:1px solid var(--c-rule);
    }
    .iv .ivt-path:last-child { border-bottom:0; }
    .iv .ivt-sketch { width:50px; flex:none; }
    .iv .ivt-sketch svg { display:block; width:100%; }
    .iv .ivt-path .iv-ico { margin-left:auto; }
    .iv .ivt-path b { font:560 var(--iv-t-l)/1.15 var(--ivt-type); }
    .iv .ivt-path small { display:block; font:450 var(--iv-t-s)/1.35 var(--iv-sans); margin-top:4px; color:var(--c-ink-2); }
    .iv .ivt-seen b .iv-ico { color:var(--ivt-jade); width:16px; height:16px; margin-left:6px; vertical-align:middle; }
    .iv .ivt-places { display:grid; grid-template-columns:repeat(5,1fr); border-top:1px solid var(--c-rule); padding:5px var(--ivt-pad); }
    .iv .ivt-guide .ivt-place { color:var(--c-ink-2); font-size:var(--iv-t-s); }
    .iv .ivt-overview { max-width:39rem; margin:auto; padding:var(--ivt-pad); }
    .iv .ivt-directory .ivt-place { padding:12px 0; gap:16px; justify-content:start; border-top:1px solid var(--c-rule); }
    .iv .ivt-directory .ivt-place b { color:var(--c-ink); font:560 var(--iv-t-l)/1.25 var(--ivt-type); }
    .iv .ivt-directory .ivt-place small { display:block; font:450 var(--iv-t-k)/1.35 var(--iv-sans); margin-top:3px; }
    .iv .ivt-directory .iv-ico:last-child { margin-left:auto; }
    .iv .ivt-directory .iv-ico:first-child { width:22px; height:22px; color:var(--iv-b); }
    @media (max-width:740px) {
      .iv dialog.ivt-guide { width:min(440px,calc(100vw - 16px)); max-height:calc(100dvh - 16px); }
      .iv .ivt-head { padding-block:1px; gap:6px; }
      .iv .ivt-page { display:block; }
      .iv .ivt-demo { border-right:none; }
      .iv .ivt-aside { border-top:1px solid var(--c-rule); padding-block:16px 6px; }
      .iv .ivt-guide .ivt-path { min-height:64px; gap:12px; padding-block:10px; }
      .iv .ivt-path small { margin-top:2px; }
      .iv .ivt-places { padding-inline:4px; grid-template-columns:1fr 1.35fr 1fr 1fr 1fr; }
      .iv .ivt-places .ivt-place { font-size:var(--iv-t-xs); flex-direction:column; gap:3px; min-height:50px; }
      .iv .ivt-directory .ivt-place { gap:10px; }
    }
    @media (max-width:359px) {
      .iv dialog.ivt-guide { --ivt-pad:12px; }
      .iv .ivt-sign { gap:6px; }
      .iv .ivt-sign i { display:none; }
      .iv .ivt-guide .ivt-path { gap:8px; }
      .iv .ivt-sketch { width:40px; }
      .iv .ivt-places { display:flex; justify-content:space-evenly; flex-wrap:wrap; gap:5px; }
      .iv .ivt-places .ivt-place { min-width:44px; }
    }
    .iv .ivt-guide .ivt-open {
      width:100%; border-radius:8px; background:var(--c-ink); color:var(--c-raised); min-height:50px;
    }
    .iv .ivt-art { margin:0 auto 20px; max-width:25rem; background:var(--c-paper); border-radius:10px; overflow:hidden; }
    .iv .ivt-art svg { width:100%; display:block; padding-block:8px; }
    .iv .ivt-strip {
      grid-row:4; grid-column:1; z-index:2; min-width:0; box-sizing:border-box;
      background:var(--c-raised); border-top:2px solid var(--iv-b); color:var(--c-ink);
      font:470 var(--iv-t-k)/1.35 var(--iv-sans); text-align:left; letter-spacing:normal;
    }
    .iv .ivt-strip-in { max-width:68rem; padding:0 14px 10px; margin:auto; }
    .iv .ivt-actions { display:flex; align-items:center; gap:5px; }
    .iv .ivt-strip button {
      display:flex; justify-content:center; align-items:center; gap:6px; min-height:44px; min-width:44px;
      color:var(--iv-b); font:620 var(--iv-t-k)/1.2 var(--iv-sans); background:none; padding:0;
      border:none; cursor:pointer; touch-action:manipulation;
    }
    .iv .ivt-strip button:focus-visible { outline:2px solid var(--iv-focus); outline-offset:-2px; border-radius:6px; }
    .iv .ivt-strip .ivt-next { margin-left:auto; padding-inline:6px; }
    .iv .ivt-strip .ivt-close { margin-right:-10px; color:var(--c-ink-2); }
    .iv .ivt-strip .iv-ico { width:17px; height:17px; display:flex; }
    .iv .ivt-strip p.ivt-tip { margin:0; font:inherit; color:inherit; min-width:0; text-align:left; text-wrap:pretty; }
    .iv .ivt-tip b { margin-right:5px; font-weight:700; }
    .iv .iv-sheet.ivt-guided[open] { display:flex; flex-direction:column; overflow:hidden; }
    .iv .iv-sheet.ivt-guided > .iv-sheet-in { min-height:0; flex:1 1 auto; overflow:auto; }
    .iv .iv-sheet.ivt-guided > .ivt-strip { flex:none; padding-bottom:env(safe-area-inset-bottom); }
    .iv [data-ivt-target] {
      outline:2px solid var(--iv-b); outline-offset:2px; scroll-margin-block:8px;
      box-shadow:0 0 0 3px var(--c-raised),0 0 0 7px color-mix(in srgb,var(--iv-b) 15%,transparent);
    }
    .iv .ivt-guided [data-ivt-target] { scroll-margin-block-start:60px; }
    .iv .iv-work:has(> .ivt-strip[data-path=circle]) .cf-play { scroll-margin-bottom:6px; }
    @media (max-width:740px) and (min-height:650px) {
      .iv .iv-work:has(> .ivt-strip[data-path=circle]) .iv-cf.is-practice .iv-cf-paper.udf-board {
        max-width:clamp(204px,calc(100dvh - 608px),320px);
      }
    }
    @media (min-width:900px),(min-width:600px) and (max-height:480px) {
      .iv .iv-work > .ivt-strip .ivt-strip-in { display:grid; align-items:center; grid-template-columns:auto 1fr auto auto; gap:14px; padding-block:6px; }
      .iv .iv-work > .ivt-strip .ivt-actions { display:contents; }
      .iv .iv-work > .ivt-strip .ivt-tip { grid-row:1; grid-column:2; padding-left:14px; border-left:1px solid var(--c-line); }
    }
    @media (max-height:480px) {
      .iv .ivt-strip-in { padding-bottom:4px; }
      .iv .ivt-strip, .iv .ivt-strip button { font-size:var(--iv-t-s); }
      .iv dialog.ivt-guide { --ivt-pad:14px; width:min(52rem,calc(100vw - 16px)); max-height:calc(100dvh - 12px); }
      .iv .ivt-head { padding-block:0; }
      .iv .ivt-page { display:grid; grid-template-columns:minmax(0,1.15fr) minmax(0,1fr); }
      .iv .ivt-art { max-width:160px; margin:0 auto 6px; }
      .iv .ivt-guide h2 { font-size:var(--iv-t-xl); }
      .iv .ivt-guide p { margin:6px 0; font-size:var(--iv-t-k); }
      .iv .ivt-guide .ivt-path { min-height:54px; gap:10px; padding-block:8px; }
    }
    @media (hover:hover) {
      .iv .ivt-guide :is(a,button):hover,.iv .ivt-strip button:hover { color:var(--iv-accent); }
      .iv .ivt-guide button.ivt-open:hover { background:var(--iv-b); color:var(--c-raised); }
    }
    @media (prefers-reduced-motion:no-preference) {
      .iv:not([data-motion=reduce]) :is(.ivt-guide,.ivt-strip,.ivt-overview,.ivt-demo) { animation:ivt-enter .3s var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-path { animation:ivt-enter .38s .1s both var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-path:nth-child(3) { animation-delay:.17s; }
      .iv:not([data-motion=reduce]) .ivt-path:nth-child(4) { animation-delay:.24s; }
      .iv:not([data-motion=reduce]) .ivt-art g { animation:ivt-enter .5s var(--iv-ease) both; }
      .iv:not([data-motion=reduce]) .ivt-art .ivt-bass { animation-delay:.08s; }
      .iv:not([data-motion=reduce]) .ivt-art .ivt-keys { animation-delay:.16s; }
      .iv:not([data-motion=reduce]) .ivt-art .ivt-music { animation-delay:.28s; }
      .iv:not([data-motion=reduce]) [data-ivt-target] { animation:ivt-signal .85s var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-tip b { display:inline-block; animation:ivt-enter .26s var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-path .iv-ico { transition:translate .18s var(--iv-ease); }
      .iv:not([data-motion=reduce]) .ivt-path:hover .iv-ico { translate:3px; }
    }
    @keyframes ivt-enter { from { opacity:0; translate:0 9px; } }
    @keyframes ivt-signal { from { outline-offset:8px; outline-color:transparent; } 50% { outline-offset:1px; } }
  }`;
  document.head.appendChild(Object.assign(document.createElement('style'), {id:'ivt-style', textContent:css}));
  window.IVTour = {start, finish, reset:finish};
})();
