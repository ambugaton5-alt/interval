// Jam's response sheet is loaded only on request. No second transport,
// metronome, input permission or saved-song mutation.
(() => {
  const names = {steady:'Steady',responsive:'Responsive',trade:'Trade'};
  const preset = {steady:'Steady',responsive:'Responsive',trade:'Exchange'};
  const key = 'interval.response.v1';
  const settings = s => ({
    space:[0,1,2].includes(s?.space) ? s.space:1,
    variation:[0,1,2].includes(s?.variation) ? s.variation:1,
    turn:s?.turn === 4 ? 4:2
  });
  const reasons = {
    keys:'Select piano or electric piano and enable Keys in Write › Band.',
    meter:'Use a straight 4/4 groove for band response.',
    figure:'The written break takes priority on this pass.'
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
  .iv .iv-jam.ivj2 .ivj-head3 [data-k=jam-response] {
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
    .iv .iv-jam.ivj2 .ivj-centre.is-study .ivj-chartrow {margin:0}
  }
  .iv dialog.iv-response {
    box-sizing:border-box; position:fixed; inset:0; margin:auto; padding:clamp(16px,4vw,28px);
    width:min(440px,calc(100vw - 24px)); max-height:calc(100dvh - 32px);
    overscroll-behavior:contain; overflow:auto; border:1px solid var(--iv-rule); border-radius:16px;
    background:var(--iv-paper); color:var(--iv-ink); font:500 15px/1.4 var(--iv-sans);
    box-shadow:0 20px 56px #0004; text-align:left;
    &::backdrop {background:rgb(12 11 10 / .46)}
    & header, & footer, & .ir-label {display:flex;align-items:center;justify-content:space-between;gap:8px}
    & h2 {font:560 30px/1.1 Newsreader,Georgia,serif;letter-spacing:-.035em;margin:0}
    & p {font:inherit; margin:12px 0 0; color:var(--iv-muted); text-wrap:pretty}
    & .ir-label {font-weight:600;margin:16px 0 7px}
    & .ir-label span {font-size:13px;color:var(--iv-muted);font-weight:500}
    & .ir-options {display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:4px}
    & button {cursor:pointer;font:600 clamp(13px,3.7vw,15px)/1.2 var(--iv-sans);border-radius:8px;
      color:inherit;background:transparent;min-height:44px;border:1px solid var(--iv-rule);padding:0 5px;margin:0}
    & button:hover {background:color-mix(in srgb,currentColor 7%,transparent)}
    & button:focus-visible {outline:2px solid currentColor;outline-offset:2px}
    & button[aria-pressed=true], & button.ir-done {color:var(--iv-paper);background:var(--iv-ink)}
    & button.ir-link {border-color:transparent;text-decoration:underline;text-underline-offset:4px}
    & footer {margin-top:16px;padding-top:12px;border-top:1px solid var(--iv-rule)}
    & .ir-done {padding-inline:24px;margin-left:auto}
    & .ir-info {font-size:13px;min-height:1.4em}
    & .ir-chart {display:flex;gap:4px;margin:14px 0 0}
    & .ir-chart span {flex:1;text-align:center; padding:6px 0;border-block:1px solid var(--iv-rule);font-weight:600}
    & .ir-chart span[data-active] {box-shadow:inset 0 -3px currentColor}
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
      guide ? 'Guide' : names[choice?.mode] || 'Band response');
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
    if (state.message !== message || state.turn !== turn) {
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
    function render() {
      const active = document.activeElement?.dataset?.k;
      const c = state.choice || {}, mode = c.mode;
      const opt = settings(c);
      const custom = opt.space!==1 || opt.variation!==1 || opt.turn!==2;
      const label = (title,detail) => l('div',{class:'ir-label'},title,detail && l('span',null,detail));
      const row = (title,buttons) => l('div',{class:'ir-options',role:'group','aria-label':title},buttons);
      const field = (id,title,list) => [label(title),row(title,list.map((name,i)=>
        button(id+'-'+i,name,()=>select(mode,{[id]:i}),opt[id]===i)))];
      const keys = jam.pending?.song?.band.keys || B.prefs.players.keys;
      const meter = jam.pending?.song?.meter || jam.song()?.meter;
      const blocked = meter && meter!=='4/4' ? reasons.meter :
        !keys.on || keys.vol===0 || !['ep','piano','p_warm'].includes(keys.voice) ? reasons.keys : '';
      const style = jam.pending?.song?.style || B.prefs.style;
      const notes = {
        steady:'A fixed pulse with small changes in touch and release.',
        responsive:'The band follows the chart. Keys answer in the gaps between phrases.',
        trade:'A written keys call, then space for your answer. Bass and drums keep time.'
      };
      const info = l('p',{class:'ir-info',role:'status'});
      state.notify = message => {
        for (const el of dialog.querySelectorAll('.ir-chart span'))
          el.toggleAttribute('data-active',state.turn===el.dataset.part);
        info.textContent = message || (mode && blocked) ||
        (mode && ['funk','neosoul'].includes(style) ? 'Piano trio on compatible charts. Guitar rests.' : 'No microphone needed.');};
      dialog.replaceChildren(...[
        l('header',null,l('h2',{id:'ir-title'},'Band response'),button('original','Original',()=>select(null),!mode)),
        label('Mode',mode && (custom?'Custom':preset[mode])),
        row('Mode',Object.entries(names).map(([m,name])=>button(m,name,()=>select(m),mode===m))),
        l('p',null,notes[mode] || 'Play the original arrangement or choose a response for this session.'),
        mode==='trade' && [
          label('Turn length'),
          row('Turn length',[2,4].map(n=>button('turn-'+n,n+' bars',()=>select(mode,{turn:n}),opt.turn===n))),
          l('div',{class:'ir-chart'},l('span',{'data-part':'Keys'},'Keys · '+opt.turn+' bars'),
            l('span',{'data-part':'Player'},'Player · '+opt.turn+' bars'))],
        state.canGuide && mode==='steady' && [label('Guide line'),row('Guide line',[true,false].map(on=>
          button('guide-'+(on?'on':'off'),on?'Piano':'Off',()=>{guide=on;select(mode);},guide===on)))],
        mode && field('space','Space',['Close','Balanced','Open']),
        mode && field('variation','Variation',['Low','Medium','High']),
        info,
        l('footer',null,mode && button('reset','Reset '+names[mode],()=>select(mode,settings()),null,'ir-link'),
          button('done','Done',close,null,'ir-done'))].flat().filter(Boolean));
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
      state.notify=null;
      removeEventListener('hashchange',close);
      dialog.remove();
      if (state.button.isConnected) state.button.focus({preventScroll:true});
    },{once:true});
    addEventListener('hashchange',close);
    root.append(dialog);
    dialog.showModal();
    dialog.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  };
  // Available on the unaltered four-bar transfer shape only. Keep
  // custom chords, slash bass, split bars and unrelated songs intact.
  function ending(jam,state,l) {
    const B = window.IntervalBand, draft = jam.pending, song = draft?.song || jam.song();
    const sec = song?.sections?.[0];
    if (jam.writing() || jam.wmode==='studio' || !sec || song.sections.length!==1 ||
        !state.study || !/^I V vi (IV|iv)$/.test(B.sectionTokens(sec).join(' ')) ||
        !sec.chords[3]?.[0] || (draft ? draft.params.step!=='transfer' :
          !jam.songMode() || jam.vamp() || B.getSpice()!==0)) return;
    const anchor = draft ? jam.view.querySelector('.is-band .is-track') :
      jam.phoneStage() && !jam.lying() && innerHeight>705 ? jam.view.querySelector('.iv-jam-rail') :
      jam.view.closest('.iv')?.querySelector('.iv-dock.is-jam .ivj-dock-cue');
    if (!anchor || jam.view.querySelector('.ir-ending')) return;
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
    state.paintEnding=()=>{
      if (!row.isConnected) return;
      const live=draft ? draft.listening && B.previewing==='handoff' : jam.songPlaying();
      const notes=live && B.soundingMarks()?.find(m=>m.bi===3);
      const queued=!!notes && (notes.chord.q==='min')!==minor;
      const msg=queued ? (state.looping()?'Next pass':'Next play') :
        label[0]==='F' ? (minor?'A → A♭ → G':'A → A → G') : '';
      if (status.textContent!==msg) status.textContent=msg;
      row.toggleAttribute('data-queued',queued);
    };
    if (draft || anchor.classList.contains('iv-jam-rail')) anchor.before(row);
    else { anchor.querySelector('.ir-ending')?.remove(); anchor.prepend(row); }
    state.paintEnding();
  }
  window.IVBandResponse.bindState = bindState;
  window.IVBandResponse.ending = ending;
})();
