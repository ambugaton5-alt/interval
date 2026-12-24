// Jam's response sheet is loaded only on request. No second transport,
// metronome, input permission or saved-song mutation.
(() => {
  const names = {steady:'Steady',responsive:'Responsive',trade:'Trade'};
  // One tap applies an entire response. Store its normal, editable settings
  // so a saved performance needs neither a preset ID nor a schema migration.
  const presets = [
    ['reply','Short replies','Band answers your gaps','responsive',1,2,2],
    ['twos','Trade twos','2 bars band · 2 bars you','trade',2,1,2],
    ['fours','Trade fours','4 bars band · 4 bars you','trade',1,2,4],
    ['space','Room to play','Steady · open backing','steady',2,0,2]
  ];
  const key = 'interval.response.v1';
  const settings = s => ({
    space:[0,1,2].includes(s?.space) ? s.space:1,
    variation:[0,1,2].includes(s?.variation) ? s.variation:1,
    turn:s?.turn === 4 ? 4:2
  });
  const reasons = {
    keys:'Select piano or electric piano and enable Keys in Write › Band.',
    allOff:'Enable Keys, Synth, or Guitar in Write › Band.',
    meter:'Choose a straight 4/4 groove or Jazz Swing for band response.',
    figure:'The written break takes priority on this pass.'
  };
  let listenLoad = null;
  let listenStopHashBound = false;
  let cachedInputs = [];
  let selectedDeviceId = '';
  const gatePresets = [['low', 'Low', 0.65], ['med', 'Med', 1.0], ['high', 'High', 1.55]];
  let selectedGate = 'med';
  const ensureListen = () => {
    if (window.IntervalListen) {
      try { window.IntervalBandV2?.attachListen?.(); } catch (_) {}
      return Promise.resolve(window.IntervalListen);
    }
    if (!listenLoad) {
      listenLoad = new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = new URL('listen-worklet.js', document.baseURI).href;
        s.onload = () => {
          try { window.IntervalBandV2?.attachListen?.(); } catch (_) {}
          res(window.IntervalListen);
        };
        s.onerror = (e) => { listenLoad = null; rej(e); };
        document.head.appendChild(s);
      });
    }
    return listenLoad;
  };
  const stopListenOnLeave = () => {
    if (!/^#\/jam(?:$|[/?])/.test(location.hash)) {
      try { window.IntervalListen?.stop?.(); } catch (_) {}
    }
  };
  const partnerNameFor = (jam, B, heard) => {
    if (heard?.partnerLabel) return heard.partnerLabel;
    const draft = jam.pending?.song || jam.song?.();
    const style = String(draft?.style || B?.prefs?.style || 'pop').toLowerCase();
    const isMetal = /metal|heavy|thrash|djent|thall|nwobhm|death|prog|punk|hardcore|stoner|doom/.test(style);
    const band = draft?.band || B?.prefs?.players || {};
    const keys = band.keys;
    const gtr = band.gtr;
    const synth = band.synth;
    if (isMetal && gtr?.on !== false && gtr?.voice !== 'uke' && gtr?.voice !== 'baritone') return 'Guitar';
    if (keys?.on !== false && keys?.voice !== 'strings') return 'Keys';
    if (synth?.on) return 'Synth';
    if (gtr?.on !== false && gtr?.voice !== 'uke' && gtr?.voice !== 'baritone') return 'Guitar';
    return 'Keys';
  };
  const listenStatusText = () => {
    const L = window.IntervalListen;
    const d = L?.getDiagnostics ? L.getDiagnostics() : null;
    if (!d || !d.active) {
      if (d && d.status === 'denied') return 'Input blocked — allow access in your browser, or play chart-led';
      if (d && d.status === 'unsupported') return 'Input unavailable in this browser — chart-led';
      if (d && d.status === 'disconnected') return 'Input disconnected · Chart-led';
      if (d && d.status === 'starting') return 'Opening input…';
      return 'Chart-led · Input off. Choose a microphone or audio interface to play live.';
    }
    const modeLabel = d.deviceLabel || 'Audio';
    const st = window.IntervalBandV2?.status?.()?.liveAdapt;
    const dyn = st?.dynamicLevel === 'soft' ? ' · Soft' : st?.dynamicLevel === 'push' ? ' · Push' : '';
    const clip = d.mode === 'mic' && d.rms > 0.72 ? ' · Clipping — lower gain' : '';
    const intent = st?.partnerIntent ? ' · ' + st.partnerIntent[0].toUpperCase() + st.partnerIntent.slice(1) : '';
    if (d.lastNoteName) return `Listening (${modeLabel}) · Heard ${d.lastNoteName}${dyn}${clip}${intent}`;
    if (d.onsetsHeard > 0) return `Listening (${modeLabel}) · Rhythm / chords${dyn}${clip}${intent}`;
    return `Listening (${modeLabel}) · Play to cue the band${clip}`;
  };
  const css = `
  .iv .ir-ending {
    display:flex; align-items:center; gap:4px; padding:2px 6px;
    color:var(--press-ink); background:var(--udf-board) var(--fo-sheet) center / 512px;
    background-blend-mode:multiply; border-bottom:1px solid var(--iv-rule);
    font:550 14px/1.2 var(--iv-sans);
    & b {margin-right:6px;font-weight:550}
    & span {margin-left:auto;padding-right:6px;white-space:nowrap;font-variant-numeric:tabular-nums}
    & button {height:44px;min-width:48px;padding:0 8px;border-radius:7px;cursor:pointer;
      font:600 17px/1 var(--iv-sans);color:inherit;background:transparent;border:1px solid var(--iv-rule)}
    & button[aria-pressed=true] {background:var(--press-ink);color:var(--udf-board)}
    & button:focus-visible {outline:2px solid var(--press-ink);outline-offset:1px}
    &[data-queued] button[aria-pressed=true] {outline:1px dashed var(--press-ink);outline-offset:1px}
  }
  .iv .is-band .ir-ending {background:none}
  .iv .iv-dock .ir-ending {background:none;border:0;color:inherit}
  .iv .iv-dock .ir-ending span:empty {display:none}
  @media (max-width:1099px) {
    .iv .iv-dock .ir-ending:not([data-queued]) span {display:none}
  }
  @media (min-width:1100px) {
    .iv .iv-dock .ir-ending span {min-width:96px;padding:0;text-align:center}
  }
  .iv .iv-dock.is-jam [data-k=jam-response] {
    min-height:44px;border:1px solid var(--iv-rule);border-radius:9px
  }
  @media (max-width:640px) {
    .iv[data-place=jam] .iv-bar .iv-localnav .iv-backchip[data-k=jam-origin] {
      gap:3px;margin:0;padding:0 2px;min-width:44px;
      @media (max-width:379px) { & .iv-btn-t {display:none} }
    }
  }
  .iv .iv-dock .ivj-dock-cue:has(.ir-ending) .ivj-cue {display:none}
  @media (max-width:640px) {
    .iv .iv-jam.ivj2 .ir-ending {border-radius:9px 9px 0 0}
    .iv .iv-jam.ivj2 .ir-ending + .ivj-index {border-radius:0}
    .iv .iv-jam.ivj2 .ivj-centre:has(.ir-ending) .ivj-pair {--print:clamp(80px,13svh,118px)}
  }
  @media (max-height:690px) {
    .iv .iv-jam.ivj2 .ivj-centre:has(.ir-ending) .ivj-pair {--print:80px}
    .iv .iv-dock .ir-ending {padding:0;gap:2px}
    .iv .iv-dock .ir-ending b {font-size:12px;margin-right:2px}
    .iv .iv-dock .ir-ending[data-queued] b {display:none}
    .iv .iv-dock .ir-ending[data-queued] span {font-size:12px;white-space:normal;padding:0 3px;max-width:56px}
    .iv .iv-dock .ir-ending button {min-width:44px}
  }
  /* A single printed row over the instrument. The live bar shares its
     ink with the index on a phone. Keep the guide after the neck on tablets. */
  @media (min-width:641px) and (min-height:521px) {
    .iv .iv-jam.ivj2 .ivj-centre.is-study {
      & .iv-jam-pin:not(:has(.ivj-insp)) {position:static}
      & .iv-jam-rail:not(.is-large):has(> li:nth-child(4):last-child) {
        display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:0;
        padding:0;margin:0;overflow:visible;
        background:var(--udf-board) var(--fo-sheet) center / 512px;
        background-blend-mode:multiply;color:var(--press-ink);border-radius:10px 10px 0 0;
        border-bottom:1px solid var(--iv-rule);
        & > li {width:auto;min-width:0;padding:0}
        & > li + li {border-left:1px solid var(--iv-rule)}
        & .iv-jam-bar button {
          display:grid; grid-template-columns:auto minmax(0,1fr); gap:0 10px;
          align-items:baseline;padding:7px 14px 8px; margin:0;
          box-shadow:none;border:none;border-radius:0;transform:none;
          background:transparent;color:inherit;min-height:46px
        }
        & .iv-jam-bar button::before, & .iv-jam-bar button::after {display:none}
        & .iv-jam-bar:is(.is-sel,.is-now) button {
          background:color-mix(in srgb,currentColor 6%,transparent);
          box-shadow:inset 0 3px currentColor
        }
        & .iv-jam-bar button:focus-visible {outline:2px solid currentColor;outline-offset:-3px}
        & .iv-jam-bar button:hover {background-color:color-mix(in srgb,currentColor 5%,transparent)}
        & .iv-jam-bar-n {top:11px}
        & .iv-jam-sym {padding:0}
        & .ivj-numrow {margin:0;padding-right:14px}
        & .ivj-grip {grid-column:1/-1;margin-top:2px}
        & .ivj-grip .fw-chart-svg {max-height:clamp(88px,15svh,147px);max-width:144px}
        & .ivj-beat {grid-column:1/-1;margin-top:3px}
      }
    }
    @media (max-width:1199px), (min-height:901px) {
      .iv .iv-jam.ivj2 .ivj-centre.is-study .iv-jam-pin {display:flex;flex-direction:column}
      .iv .iv-jam.ivj2 .ivj-centre.is-study .iv-jam-neck {order:-1;width:100%;margin:0}
    }
  }
  @media (orientation:landscape) and (max-height:350px) {
    .iv .iv-jam.ivj2 .ivj-centre.is-study .iv-jam-rail {padding:0;margin:0}
    /* Keep the 44px chord keys and their 2px downward travel. The extra
       space above them pushes the fret numbers under the dock. */
    .iv .iv-jam.ivj2 .ivj-centre.is-study .iv-jam-rail > li {padding-top:0}
    .iv .iv-jam.ivj2 .ivj-centre.is-study .ivj-chartrow {margin:0}
  }
  .iv dialog.iv-response {
    --side:clamp(12px,4vw,24px);
    box-sizing:border-box; position:fixed; inset:0; margin:auto; padding:0;
    width:min(474px,calc(100vw - 20px)); max-width:none; max-height:calc(100dvh - 24px);
    overscroll-behavior:contain; overflow:auto; border:1px solid var(--iv-rule); border-radius:16px;
    background:var(--iv-paper); color:var(--iv-ink); font:500 14px/1.35 var(--iv-sans);
    box-shadow:0 20px 56px #0004; text-align:left; scroll-padding-block:8px 86px;
    &::backdrop {background:rgb(12 11 10 / .48)}
    & header, & footer, & .ir-label {display:flex;align-items:center;justify-content:space-between;gap:8px}
    & header {padding:var(--side) var(--side) 12px}
    & h2 {font:550 32px/1.1 Newsreader,Georgia,serif;letter-spacing:-.035em;margin:0}
    & small, & .ir-label span, & .ir-info {font:500 13px/1.35 var(--iv-sans); color:var(--iv-muted)}
    & .ir-main {padding-inline:var(--side)}
    & p {font:inherit;margin:10px 0 0;text-wrap:pretty}
    & .ir-label {font-weight:620;margin:10px 0 4px}
    & .ir-options {display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:4px}
    & button {box-sizing:border-box; cursor:pointer;font:600 clamp(13px,3.65vw,15px)/1.2 var(--iv-sans);
      color:inherit;background:transparent;min-height:44px;border:1px solid var(--iv-rule);padding:3px 6px;margin:0;
      border-radius:8px;overflow-wrap:anywhere}
    & button:hover {background:color-mix(in srgb,currentColor 7%,transparent)}
    & button:focus-visible {outline:2px solid var(--iv-ink);outline-offset:2px}
    & button[aria-pressed=true], & button.ir-play {color:var(--iv-paper);background:var(--iv-ink)}
    & button.ir-link {padding-inline:2px;border-color:transparent;text-decoration:underline;text-underline-offset:4px;font-size:13px}
    & .ir-presets {display:grid;grid-template-columns:1fr 1fr;gap:6px}
    & .ir-presets button {text-align:left;padding:9px 12px;font-size:16px;letter-spacing:-.015em}
    & .ir-presets small {display:block;margin-top:3px;letter-spacing:0}
    & button[aria-pressed=true] small {color:inherit}
    & .ir-voice {grid-template-columns:1fr 1.65fr 1fr .85fr; grid-auto-flow:row}
    & .ir-voice button:disabled {opacity:.72;cursor:default}
    & .ir-voice button[aria-pressed=true] {opacity:1}
    & footer {position:sticky;bottom:0;margin-top:12px;background:var(--iv-paper);border-top:1px solid var(--iv-rule);
      padding:10px var(--side) max(10px,env(safe-area-inset-bottom))}
    & .ir-play {padding-inline:18px}
    & .ir-done {padding-inline:14px;margin-left:auto}
    & .ir-info {min-height:1.35em}
    & .ir-chart {display:flex;gap:8px;margin:10px 0 0}
    & .ir-chart span {flex:1;text-align:center;font-weight:600;display:grid;grid-template-columns:repeat(var(--bars),1fr);gap:3px}
    & .ir-chart b {grid-column:1/-1;font:inherit}
    & .ir-chart i {grid-row:2;height:9px;border:1px solid currentColor;border-radius:2px;opacity:.45}
    & .ir-chart [data-active] i {opacity:1}
    & .ir-chart i[data-now] {background:currentColor}
    & .ir-listen-row {display:grid;gap:4px;margin-top:4px}
    & .ir-step-kicker {font:650 11px/1.2 var(--iv-sans);letter-spacing:.06em;text-transform:uppercase;color:var(--iv-muted);margin:14px 0 6px;padding-top:10px;border-top:1px solid var(--iv-rule)}
    & .ir-step-kicker:first-child {margin-top:0;padding-top:0;border-top:0}
    & .ir-listen-meta {display:flex;align-items:center;gap:8px;min-height:1.35em}
    & .ir-listen-status {font:500 13px/1.3 var(--iv-sans);color:var(--iv-muted);margin:0;flex:1;min-width:0}
    & .ir-meter {width:48px;height:6px;border-radius:3px;background:color-mix(in srgb,currentColor 16%,transparent);overflow:hidden;flex:none}
    & .ir-meter i {display:block;height:100%;width:0%;background:currentColor;transition:width 80ms linear}
    & .ir-device {width:100%;min-height:44px;border:1px solid var(--iv-rule);border-radius:8px;background:var(--iv-paper);color:var(--iv-ink);font:500 13px/1.2 var(--iv-sans);padding:4px 8px}
    @media (max-width:365px) {
      & .ir-options button {font-size:12px;padding-inline:1px}
      & .ir-presets button {font-size:15px;padding:7px}
      & footer button {padding-inline:6px}
    }
    @media (max-height:400px) { & footer {position:static} }
  }
  .iv [data-k=jam-response][data-turn] {font-variant-numeric:tabular-nums;box-shadow:inset 0 -2px currentColor}
  .iv [data-k=jam-response][data-turn][data-queued] .iv-btn-t::after {
    content:'Queued';display:block;font-size:11px;line-height:1.1;font-weight:500
  }
  /* Bracket a whole answer without moving a beat, grip or touch target. */
  .iv :is(.iv-jam-bar,.is-track span)[data-answer] {
    position:relative;
    &::after {content:'';position:absolute;pointer-events:none;bottom:0;left:-4px;right:-4px;
      height:5px;border-bottom:2px solid currentColor}
    &[data-start]::after {left:6px;border-left:2px solid currentColor;border-bottom-left-radius:3px}
    &[data-end]::after {right:6px;border-right:2px solid currentColor;border-bottom-right-radius:3px}
  }
  .iv .iv-study .is-track span[data-answer]::after {bottom:-5px}
  .iv .iv-study .is-pair[data-entry] .is-chord:last-child small {color:inherit;font-weight:700}
  @media(max-width:360px){.iv dialog.iv-response{padding:13px} .iv dialog.iv-response button{padding:0 2px}}
  @media(max-height:690px){
    .iv dialog.iv-response {
      padding:12px 14px;
      & .ir-label {margin:8px 0 4px}
      & .ir-chart, & p {margin-top:7px}
      & .ir-chart span {padding:3px 0}
      & footer {position:sticky;bottom:-12px;margin-top:8px;background:var(--iv-paper);padding:6px 0}
      & h2 {font-size:26px}
      & button {scroll-margin-bottom:60px}
    }
  }
  `;
  // Marks belong to the pass the listener hears. The scheduler may already
  // have built another one, with different settings and a different turn.
  function brace(jam,rail,pos,preview) {
    const marks = pos?.mark?.response?.turn && window.IntervalBand.soundingMarks();
    if (!rail || (!marks && !rail.hasAttribute('data-trade'))) return;
    const answer = new Set();
    if (marks) {
      if (!preview && jam.vamp()) {
        if (pos.mark.response.turn === 'Player') answer.add(jam.pos.chord);
      } else if (!preview && jam.songMode()) {
        const slots = new Set();
        for (const m of marks) if (m.si===pos.mark.si && m.response?.turn==='Player')
          slots.add(m.bi*2+m.seg);
        jam.cells().forEach(({bar,half},i)=>{ if (slots.has(bar*2+half)) answer.add(i); });
      } else {
        const first = preview ? 0 : jam.bandFirst || 0;
        marks.forEach((m,i)=>{
          if (m.response?.turn==='Player') answer.add(preview ? m.bi : (first+i)%rail.children.length);
        });
      }
    }
    rail.toggleAttribute('data-trade',!!marks);
    Array.from(rail.children).forEach((el,i)=>{
      const active = answer.has(i);
      el.toggleAttribute('data-answer',active);
      el.toggleAttribute('data-start',active && !answer.has(i-1));
      el.toggleAttribute('data-end',active && !answer.has(i+1));
      const target = preview ? el : el.querySelector('button');
      if (active) target?.setAttribute('aria-description','Player');
      else if (target?.getAttribute('aria-description')==='Player') target.removeAttribute('aria-description');
    });
  }
  function paint(state,pos) {
    const heard = pos?.mark?.response, choice = state.choice;
    const waiting = pos && !pos.counting && ((choice?.revision||0)!==(heard?.revision||0) || choice?.mode!==heard?.mode);
    const turn = heard?.turn, next = heard?.next && pos.beat === pos.beats-1;
    const call = next ? heard.next+' next':turn;
    const guide = choice?.guide && (heard?.guide ?? state.canGuide);
    const label = call || (waiting ? 'Queued' : heard?.reason ? 'Original' :
      guide ? 'Guide' : names[choice?.mode] || 'Improvise');
    const btn = state.button;
    const queue = waiting ? state.looping() ? 'Queued for the next pass.' : 'Queued for the next Play.' : '';
    const message = queue || reasons[heard?.reason] ||
      (choice?.guide && !guide ? 'The piano guide follows the four practice chords.' : '') || (turn ? turn+' · '+heard.span+' bars'+(next ? ' · '+call : '') : '');
    if (btn.dataset.label !== label || state.message !== message) {
      btn.dataset.label = label;
      btn.querySelector('.iv-btn-t').textContent = label;
      btn.setAttribute('aria-label','Band response · '+label+(queue && turn ? ' · '+queue : ''));
      btn.toggleAttribute('data-turn',!!turn);
      btn.toggleAttribute('data-queued',!!waiting);
      btn.title = queue || reasons[heard?.reason] || 'Band response';
    }
    btn.toggleAttribute('data-active', !!(choice?.mode && !heard?.reason));
    btn.toggleAttribute('data-listening', !!window.IntervalListen?.getDiagnostics?.().active);
    const current = !waiting && heard?.mode==='trade' ? heard.barInTurn : null;
    if (state.message !== message || state.turn !== turn || state.current !== current) {
      state.current = current;
      state.turn = turn;
      state.message = message;
      state.notify?.(message);
    }
  }
  const previewing = (jam,state) => jam.pending?.response===state;
  function refresh(jam,state) {
    const active = previewing(jam,state) ? jam.pending.listening && window.IntervalBand.previewing==='handoff' : jam.bandOn();
    state.paint(active && window.IntervalBand.position());
  }
  function bindState(jam,state) {
    if (!document.getElementById('iv-response-style')) {
      const style = document.createElement('style');
      style.id = 'iv-response-style';
      style.textContent = css;
      document.head.append(style);
    }
    state.looping = () => previewing(jam,state) || !jam.songMode() || jam.repeat() !== 'off';
    let lastMark, lastRail;
    state.paint = (pos,track) => {
      if (state.study && (pos?.mark!==lastMark || !pos)) state.paintEnding?.();
      const preview = previewing(jam,state);
      const rail = track || jam.view.querySelector(preview ? '.is-band .is-track' : '.iv-jam-rail');
      if (rail !== lastRail || pos?.mark !== lastMark) {
        brace(jam,rail,pos,preview);
        lastRail = rail;
        lastMark = pos?.mark;
      }
      paint(state,pos);
      state.updateTransport?.();
    };
    refresh(jam,state);
    return state;
  }
  window.IVBandResponse = function(jam,state,{l}) {
    const B = window.IntervalBand, root = jam.view.closest('.iv');
    if (!root || root.querySelector('dialog.iv-response')) return;
    const dialog = l('dialog',{class:'iv-response','aria-labelledby':'ir-title'});
    const prefs = window.IntervalStore?.getJSON(key);
    const saved = Object.fromEntries(Object.keys(names).map(m=>[m,settings(prefs?.[m])]));
    if (Object.hasOwn(saved,state.choice?.mode)) saved[state.choice.mode] = settings(state.choice);
    let guide = !!state.choice?.guide;
    const close = () => dialog.close();
    const button = (id,title,action,selected,kind) => l('button',{type:'button',class:kind,
      'data-k':'response-'+id,'aria-pressed':selected==null ? null:String(selected),onclick:action},title);
    function select(mode,patch) {
      if (state !== jam.responseState()) return close();
      const revision = state.revision = (state.revision||0)+1;
      if (mode) {
        saved[mode] = settings({...saved[mode],...patch});
        state.choice = {...saved[mode],mode,revision,...(state.study && mode==='steady' && {guide})};
        window.IntervalStore?.setJSON(key,saved);
      } else state.choice = null;
      refresh(jam,state);
      render();
    }
    if (!listenStopHashBound) {
      listenStopHashBound = true;
      addEventListener('hashchange', stopListenOnLeave);
    }
    let listenUnsub = null;
    let meterEl = null;
    let listenStatusEl = null;
    const syncListenUi = () => {
      if (listenStatusEl) listenStatusEl.textContent = listenStatusText();
      if (meterEl) {
        const rms = window.IntervalListen?.getDiagnostics?.().rms || 0;
        meterEl.style.width = Math.min(100, Math.round(rms * 420)) + '%';
      }
    };
    const bindListenSub = () => {
      if (listenUnsub || !window.IntervalListen?.subscribe) return;
      listenUnsub = window.IntervalListen.subscribe((ev) => {
        if (!dialog.open) return;
        syncListenUi();
        if (ev?.type === 'state') render();
      });
    };
    selectedDeviceId = window.IntervalListen?.getInput?.() || '';
    let startRequest = 0;
    const setListenMode = async (nextMode) => {
      const request = ++startRequest;
      if (nextMode === 'off') {
        try { window.IntervalListen?.stop?.(); } catch (_) {}
        render();
        return;
      }
      try {
        const [L] = await Promise.all([ensureListen(), B.ensureBandV2?.()]);
        if (request !== startRequest || !dialog.open || document.hidden) return;
        bindListenSub();
        const bandCtx = B.transport?.ctx || null;
        const gateVal = (gatePresets.find((g) => g[0] === selectedGate) || gatePresets[1])[2];
        await L.connect('mic', bandCtx, null, { sensitivity: gateVal, deviceId: selectedDeviceId });
        try { window.IntervalBandV2?.attachListen?.(); } catch (_) {}
        if (nextMode === 'mic' && L.listAudioInputs) {
          cachedInputs = await L.listAudioInputs();
        }
        render();
      } catch (_) {
        render();
      }
    };
    if (window.IntervalListen) bindListenSub();
    function render() {
      const active = document.activeElement?.dataset?.k;
      const c = state.choice || {}, mode = c.mode;
      const opt = settings(c);
      const label = (title,detail) => l('div',{class:'ir-label'},title,detail && l('span',null,detail));
      const row = (title,buttons) => l('div',{class:'ir-options',role:'group','aria-label':title},buttons);
      const field = (id,title,list) => [label(title),row(title,list.map((name,i)=>
        button(id+'-'+i,name,()=>select(mode,{[id]:i}),opt[id]===i)))];
      const draft = jam.pending?.song || jam.song?.();
      const keys = draft?.band.keys || B.prefs.players.keys;
      const gtr = draft?.band.gtr || B.prefs.players.gtr;
      const synth = draft?.band.synth || B.prefs.players.synth;
      const meter = draft?.meter || jam.song()?.meter || '4/4';
      const style = draft?.style || B.prefs.style;
      const sub = B.gridFor(style,meter).sub;
      const voice = state.voice || keys.voice;
      const isV2 = (B.getEngine ? B.getEngine() : 'v2') !== 'classic';
      const blocked = isV2
        ? (!keys?.on && !synth?.on && !gtr?.on ? reasons.allOff : '')
        : (meter!=='4/4' || (sub!==4 && !(style==='jazz' && sub===3)) ? reasons.meter :
          !keys.on || keys.vol===0 || !['ep','piano','moonlight','meta','p_warm'].includes(voice) ? reasons.keys : '');
      const lDiag = window.IntervalListen?.getDiagnostics?.() || null;
      const listenMode = lDiag?.active ? lDiag.mode : 'off';
      listenStatusEl = l('p', { class: 'ir-listen-status', 'data-k': 'response-listen-status' }, listenStatusText());
      meterEl = l('i', { 'aria-hidden': 'true' });
      const listenRow = l('div', { class: 'ir-listen-row' },
        label('Listen', listenMode === 'off' ? 'Off' : lDiag.deviceLabel || 'Audio'),
        row('Listen', [
          button('listen-off', 'Off', () => setListenMode('off'), listenMode === 'off'),
          button('listen-mic', 'Audio input / mic', () => setListenMode('mic'), listenMode === 'mic'),
        ]),
        cachedInputs.length || selectedDeviceId
          ? l('select', {
              class: 'ir-device', 'data-k': 'response-listen-device', 'aria-label': 'Audio input device',
              onchange: (e) => {
                selectedDeviceId = e.target.value;
                window.IntervalListen?.setInput?.(selectedDeviceId);
                if (listenMode === 'mic') setListenMode('mic');
              },
            },
            l('option', { value: '', selected: !selectedDeviceId || null }, 'Default input'),
            cachedInputs.map((d) => l('option', { value: d.deviceId, selected: selectedDeviceId === d.deviceId || null }, d.label)))
          : null,
        listenMode === 'mic'
          ? [
              label('Sensitivity', gatePresets.find((g) => g[0] === selectedGate)?.[1] || 'Med'),
              row('Sensitivity', gatePresets.map(([id, title, val]) =>
                button('listen-gate-' + id, title, () => {
                  selectedGate = id;
                  try { window.IntervalListen?.setSensitivity?.(val); } catch (_) {}
                  render();
                }, selectedGate === id))),
            ]
          : null,
        l('div', { class: 'ir-listen-meta' }, listenStatusEl, listenMode === 'mic' ? l('span', { class: 'ir-meter', 'aria-hidden': 'true' }, meterEl) : null));
      const idiom = {
        jazz:'The piano answers the walking bass with short, swung chords.',
        funk:'Bass and keys share a syncopated figure, then leave a gap.',
        neosoul:'The keys carry a line through the changes and leave room for a reply.'
      };
      const pName = partnerNameFor(jam, B, window.IntervalBand?.position?.()?.mark?.response);
      const notes = {
        steady:'Keep the pulse, with small changes in touch and release.',
        responsive:idiom[style] || 'The band follows the changes and leaves gaps between phrases.',
        trade:`${pName} play${pName === 'Keys' ? '' : 's'} first. Take the next ${opt.turn} bars.`
      };
      const info = l('p',{class:'ir-info',role:'status'});
      const busy = () => !!(jam.bandStarting || jam.pending?.listening || jam.playing);
      const sounds = [['','Band'],['moonlight','Moonlight'],['meta','Meta'],['ep','EP']];
      const sound = row('Keys for this jam',sounds.map(([v,name])=>{
        const b=button('voice-'+(v||'band'),name,()=>{
          if (busy() || jam.responseState()!==state) return;
          state.voice=v || undefined;
          render();
        },v===(state.voice||''));
        b.title = (v?'':'Band · ')+B.KEYS_VOICES[v || keys.voice];
        if (v==='ep') b.setAttribute('aria-label','EP · Electric piano');
        return b;
      }));
      sound.classList.add('ir-voice');
      const voiceLabel=label('Keys for this jam',B.KEYS_VOICES[voice] || voice);
      const play = button('play','Play band',()=>{
        if (state!==jam.responseState()) return close();
        close();
        jam.primary();
      },null,'ir-play');
      state.updateTransport = () => {
        const text=jam.bandStarting ? 'Cancel start' : busy() ? 'Stop' : jam.pending ? 'Play preview' : 'Play band';
        if(play.textContent===text && play.dataset.ready) return;
        play.textContent = text;
        play.dataset.ready='1';
        for(const b of sound.children) b.disabled=busy();
        voiceLabel.lastChild.textContent = busy() ? 'Stop to change' : B.KEYS_VOICES[voice] || voice;
      };
      const match = ([,,,m,space,variation,turn]) => m===mode && space===opt.space &&
        variation===opt.variation && (m!=='trade' || turn===opt.turn);
      const bank = l('div',{class:'ir-presets',role:'group','aria-label':'Improvisation presets'},
        presets.map(p=>{
          const [id,title,detail,m,space,variation,turn]=p;
          return button('preset-'+id,[title,l('small',null,detail)],()=>select(m,{space,variation,turn}),match(p));
        }));
      const chart = mode==='trade' && l('div',{class:'ir-chart',style:'--bars:'+opt.turn},
        [pName,'Player'].map(part=>l('span',{'data-part':part},l('b',null,part+' · '+opt.turn+' bars'),
          Array.from({length:opt.turn},()=>l('i',{'aria-hidden':'true'})))));
      state.notify = message => {
        state.updateTransport();
        if (chart) for (const el of chart.children) {
          const here=state.current!=null && state.turn===el.dataset.part;
          el.toggleAttribute('data-active',here);
          el.querySelectorAll('i').forEach((bar,i)=>bar.toggleAttribute('data-now',here && state.current===i));
        }
        info.textContent = message || (mode && blocked) || 'Following the chart';
      };
      const tempo = draft?.tempo || jam.api.context.get().tempo;
      dialog.replaceChildren(
        l('header',null,l('div',null,l('small',null,[B.STYLES[style]?.name,tempo && tempo+' bpm'].filter(Boolean).join(' · ')),
          l('h2',{id:'ir-title'},'Improvise')),button('original','Original',()=>select(null),!mode)),
        l('div',{class:'ir-main'},
          l('div',{class:'ir-step-kicker'},'1 · How the band responds'),
          bank,
          l('div',{class:'ir-step-kicker'},'2 · Your instrument'),
          listenRow,
          l('div',{class:'ir-step-kicker'},'Fine-tune'),
          !isV2 || pName === 'Keys' ? [voiceLabel, sound] : null,
          label('Mode',mode && (presets.find(match)?.[1] || 'Custom')),
          row('Mode',Object.entries(names).map(([m,name])=>button(m,name,()=>select(m),mode===m))),
          l('p',null,notes[mode] || 'Play the original arrangement or pick a response above.'),
          mode==='trade' && [
            label('Turn length'),
            row('Turn length',[2,4].map(n=>button('turn-'+n,n+' bars',()=>select(mode,{turn:n}),opt.turn===n))),chart],
          state.canGuide && mode==='steady' && [label('Guide line'),row('Guide line',[true,false].map(on=>
            button('guide-'+(on?'on':'off'),on?'Piano':'Off',()=>{guide=on;select(mode);},guide===on)))],
          mode && field('space','Space',['Close','Balanced','Open']),
          mode && field('variation','Variation',['Low','Medium','High']),info),
        l('footer',null,mode && button('reset','Reset',()=>select(mode,settings()),null,'ir-link'),
          button('done','Done',close,null,'ir-done'),play));
      state.notify(state.message);
      if (active) dialog.querySelector('[data-k="'+CSS.escape(active)+'"]')?.focus({preventScroll:true});
    }
    bindState(jam,state);
    render();
    dialog.addEventListener('click',e=>{
      if (e.target!==dialog) return;
      const r=dialog.getBoundingClientRect();
      if (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom) close();
    });
    dialog.addEventListener('close',()=>{
      startRequest++;
      if (window.IntervalListen?.getState?.().status === 'starting') window.IntervalListen.stop();
      if (listenUnsub) { listenUnsub(); listenUnsub = null; }
      state.notify=state.updateTransport=null;
      removeEventListener('hashchange',close);
      dialog.remove();
      if (state.button.isConnected) state.button.focus({preventScroll:true});
    },{once:true});
    addEventListener('hashchange',close);
    root.append(dialog);
    dialog.showModal();
    (dialog.querySelector('header [aria-pressed=true], .ir-presets [aria-pressed=true], .ir-options:not(.ir-voice) [aria-pressed=true]') ||
      dialog.querySelector('header button')).focus({preventScroll:true});
  };
  // Available on the unaltered four-bar transfer shape only. Keep
  // custom chords, slash bass, split bars and unrelated songs intact.
  function ending(jam,state,l,forDock=false) {
    if (!state.study) return;
    const B = window.IntervalBand, draft = jam.pending, song = draft?.song || jam.song();
    const sec = song?.sections?.[0];
    if (jam.writing() || jam.wmode==='studio' || !sec || song.sections.length!==1 ||
        !/^I V vi (IV|iv)$/.test(B.sectionTokens(sec).join(' ')) ||
        !sec.chords[3]?.[0] || (draft ? draft.params.step!=='transfer' :
          !jam.songMode() || jam.vamp() || B.getSpice()!==0)) return;
    // The shell can replace just the transport at Play or Stop. Build the
    // dock's own controls with it, leaving tall phones and previews alone.
    const onRail = jam.phoneStage() && !jam.lying() && innerHeight>705;
    if (forDock && (draft || onRail)) return;
    const anchor = !forDock && (draft ? jam.view.querySelector('.is-band .is-track') :
      onRail ? jam.view.querySelector('.iv-jam-rail') :
      jam.view.closest('.iv')?.querySelector('.iv-dock.is-jam .ivj-dock-cue'));
    if (!forDock && (!anchor || jam.view.querySelector('.ir-ending'))) return;
    const minor = sec.chords[3][0].q==='min';
    const label = draft ? ['F','Fm'] : B.changeNames(['IV','iv'],jam.api.context.get().tonic,song.key.mode);
    const status = l('span',{role:'status'});
    const change = (q,btn) => {
      if (jam.responseState()!==state || draft!==jam.pending || draft?.saving ||
          jam.bandStarting || (!draft && song!==jam.song()) ||
          (draft?.listening && B.previewing!=='handoff')) return;
      const mutate = copy => {
        copy.sections[0].chords[3][0].q=q;
        if (copy.title==='Clear Morning' || copy.title==='Clear Morning · Minor ending')
          copy.title=q==='min'?'Clear Morning · Minor ending':'Clear Morning';
      };
      if (sec.chords[3][0].q!==q) {
        if (draft) {
          mutate(song);
          draft.names[3]=label[+(q==='min')];
          if (draft.listening) B.updateLoop({song},true);
          jam.render();
        } else {
          if (jam.editSong(mutate,null,true)===false) return;
        }
      }
      if (!draft && !jam.playing) jam.hearToken(q==='min'?'iv':'IV');
      jam.view.closest('.iv')?.querySelector('[data-k="'+btn.dataset.k+'"]')?.focus({preventScroll:true});
    };
    const options=label.map((name,i)=>l('button',{
      type:'button',disabled:!!draft?.saving,'data-k':i?'jam-ending-min':'jam-ending-maj',
      'aria-pressed':String(!!i===minor),onclick:e=>change(i?'min':'maj',e.currentTarget)
    },name));
    const row=l('div',{class:'ir-ending',role:'group','aria-label':'Ending'},
      l('b',null,'Ending'),...options,status);
    const paintEnding=()=>{
      const live=draft ? draft.listening && B.previewing==='handoff' : jam.songPlaying();
      const notes=live && B.soundingMarks()?.find(m=>m.bi===3);
      const queued=!!notes && (notes.chord.q==='min')!==minor;
      const msg=queued ? (state.looping()?'Next pass':'Next play') :
        label[0]==='F' ? (minor?'A → A♭ → G':'A → A → G') : '';
      if (status.textContent!==msg) status.textContent=msg;
      row.toggleAttribute('data-queued',queued);
    };
    state.paintEnding=()=>{ if (row.isConnected) paintEnding(); };
    paintEnding();
    if (forDock) return row;
    if (draft || onRail) anchor.before(row);
    else { anchor.querySelector('.ir-ending')?.remove(); anchor.prepend(row); }
  }
  window.IVBandResponse.bindState = bindState;
  window.IVBandResponse.ending = ending;
})();
