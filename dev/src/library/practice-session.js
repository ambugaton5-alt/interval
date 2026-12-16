// One optional session. Practice owns only its score. Jam owns band playback
// and saves a new song only on request. The address holds the whole choice.
"use strict";
window.IVStudy = function ({l, W, Be, ivTools, ivPinButton}) {
  const steps = [
    ["compare","Compare",2,"Play F, then Fm. Keep F and C ringing as A falls to A♭."],
    ["repeat","Repeat",3,"Join on F. Lower A one fret for Fm, then land on G as C returns."],
    ["improvise","Improvise",3,"Take the guitar part. Leave a little space before G and try a different rhythm each time."],
    ["transfer","Transfer",2,"Start on A over Am. Try both endings of Clear Morning and listen for the pull back to C."]
  ];
  const owner = "Major to minor";
  const line = [["A",57],["A♭",56],["G",55]];
  function plan(query) {
    const [step,label,minutes,tip] = steps.find(([id])=>id === query.step) || steps[0];
    const transfer = step === "transfer", original = transfer && query.ending === "major";
    const tempo = transfer ? 92 : 76;
    const title = transfer ? "Clear Morning" : owner;
    const names = transfer ? ["C","G","Am",original ? "F" : "Fm"] : ["C","Am","F","Fm"];
    const bars = transfer ? "I V vi " + (original ? "IV" : "iv") : "I vi IV iv";
    const params = "step=" + step + (original ? "&ending=major" : "");
    return {step,label,minutes,tip,transfer,original,tempo,title,names,bars,
      href:"#/library/practice?" + params, jam:"#/jam?study=major-minor&" + params};
  }
  const standard = api => {
    const c = api.context.get();
    return c.instrument === "guitar" && c.tuning === "standard" && !c.capo;
  };
  const link = (key, label, href, active) => l("a",{"data-k":key,href,"aria-current":active ? "step" : null},label);
  const header = p => l("div",{class:"is-heading"},
    l("div",null,l("h1", {class:"iv-h"},p.title),l("span",null,"C major · " + p.tempo + " bpm · 4/4")));
  function chart(api, symbol, caption, play) {
    const fig = ivTools.grip(symbol, 0, true);
    // One control owns the whole grip. The chart's individual string gestures
    // are for free exploration in Compare, not the running preview.
    const box = l(play ? "button" : "div",{class:"is-chord", type:play ? "button" : null,
      "data-chord":symbol, onclick:play, "aria-label":play ? "Hear " + symbol : null},
      l("div",null,l("small",null,caption), l("strong",null,symbol)));
    if (fig) {
      // Keep both diagrams on the same paper. A figure would mount a
      // separate WebGL sheet and a separate string hit target every bar.
      const print = l("span",{class:"fw-chart","aria-hidden":"true"},fig.querySelector("svg"));
      const stops = print.querySelectorAll(".fw-c-dot");
      for (const die of stops) {
        const face = die.cloneNode();
        face.setAttribute("class","is-relief");
        face.removeAttribute("data-s");
        die.after(face);
      }
      box.append(print);
      box.dataset.midis = fig.dataset.midis;
      if (play) box.setAttribute("aria-label",fig.getAttribute("aria-label"));
      if (api.context.get().capo) box.append(l("small",null,fig.dataset.shape+" shape"));
    }
    return box;
  }
  function paper(...content) {
    return l("div",{class:"is-paper"},content);
  }
  function mount(view, api, query) {
    const p = plan(query);
    const stop = () => { if (api.audio.current()?.owner === owner) api.audio.stopAll(60); };
    const setup = () => {
      const {instrument,tuning,capo,hand} = api.context.get();
      return [instrument,tuning,capo,hand].join("/");
    };
    let key = setup();
    function draw() {
      const chords = p.transfer ? ["Am",p.names[3]] : ["F","Fm"];
      const grips = chords.map((symbol,i) => chart(api,symbol,i ? "To" : "From",()=>hear("grip",i)));
      const notes = p.original ? [line[0],line[0],line[2]] : line;
      const string = standard(api);
      const voices = notes.map(([name,midi],i) =>
        l("button",{type:"button","data-k":"note-"+i,onclick:()=>hear("note",i),
          "aria-label":"Hear "+name+(string ? ", string 3, fret "+(midi-55) : "")},
          l("b",null,name),l("small",null,string ? (midi===55 ? "Open" : "Fret "+(midi-55)) : [chords[0],chords[1],"C"][i])));
      const action = W({k:"study-hear",label:"Hear change",onClick:()=>hear("change")});
      const solo = W({k:"study-line",label:"Hear line",kind:"is-quiet",onClick:()=>hear("line")});
      const clear = () => {
        for (const node of [...grips,...voices]) node.classList.remove("sounding");
      };
      let running = null;
      function hear(which, i) {
        const cancel = running === which && (which==="line" || which==="change");
        stop();
        if (cancel) return;
        if (!api.context.prefs().sound) return api.receipt({text:"Sound is off", detail:"Turn sound on in the volume controls."});
        const score = [];
        const chord = (i, at) => {
          const pitches = grips[i].dataset.midis?.split(",") || [];
          const midis = pitches.filter(Boolean).map(Number);
          if (!midis.length) return false;
          score.push({at, len:1.85, midis, strings:pitches.flatMap((m,j)=>m?[j]:[]), roll:.018, grip:i});
          return true;
        };
        const note = (i,at) => score.push({at,len:.94,midi:notes[i][1],str:string ? 3 : undefined, voice:i});
        if (which==="change" && (!chord(0,0) || !chord(1,2)) || which==="grip" && !chord(i,0))
          return api.receipt({text:"No matching grip in this tuning",detail:"Use Hear line to listen to the notes."});
        if (which==="line") notes.forEach((_,j)=>note(j,j));
        if (which==="note") note(i,0);
        running = which;
        const button = which==="line" ? solo : action;
        const text = button.querySelector(".iv-btn-t"), old = text.textContent;
        if (which==="line" || which==="change") text.textContent = "Stop";
        api.audio.playScore(score,{owner,place:"library",label:p.title,href:location.hash,tempo:p.tempo,exact:true,
          onStep:event=>{
            clear();
            if (event.grip != null) {
              const grip = grips[event.grip];
              grip.classList.add("sounding");
            }
            voices[event.voice ?? event.grip].classList.add("sounding");
          },
          onDone:()=>{ clear(); running = null; text.textContent = old; }});
      }
      const prev = api.libraryOrigin?.();
      const back = prev && !prev.href.startsWith("#/library/practice") ? prev : {label:"Library",href:"#/library"};
      const explanation = l("details",null,l("summary",null,"Minor iv"),
        l("p",null,"Play F and sing A. Keep singing as you change to Fm and let your voice slip down to A♭. That one note is the third of the chord, and it tells your ear whether the chord is major or minor."),
        l("p",null,"In C major, F is the fourth chord. Fm comes from C minor, so musicians call it a borrowed chord. Let A♭ fall one more fret to G and you’re already playing a note of C."));
      const sections = l("nav",{"aria-label":"Practice steps"},steps.map(([id,title,dur]) =>
        link("study-"+id,[l("strong",null,title),l("small",null,dur+" min")],"#/library/practice?step="+id,p.step===id)));
      const art = paper(
        l("div",{class:"is-pair"},grips),
        l("div",{class:"is-voice"},l("small",null,string ? "String 3" : "Melody"),voices),
        l("div",{class:"is-sounds"},action,solo));
      const more = l("div",{class:"is-notes"},
        p.transfer && l("nav",{class:"is-endings","aria-label":"Ending"},
          link("ending-major","Original · F","#/library/practice?step=transfer&ending=major",p.original),
          link("ending-minor","Variation · Fm","#/library/practice?step=transfer",!p.original)),
        l("p",{class:"is-tip"},p.tip),
        l("div",{class:"is-play"},W({k:"study-band",label:"Play with band",href:p.jam,kind:"is-primary",icon:"play"}),
          l("span",null,p.names.join(" · "))),
        explanation);
      view.replaceChildren(l("section",{class:"iv-study","aria-label":"Practice"},
        l("div",{class:"is-top"}, W({k:"lib-back",label:back.label,kind:"is-small is-quiet",icon:"back",href:back.href}),
          l("span",{class:"iv-kicker"},"Practice · 10 min"),ivPinButton()),
        header(p), sections, l("div",{class:"is-work"},art,more)));
    }
    draw();
    const unsubscribe = api.context.subscribe(()=>{
      if (key === setup()) return;
      key = setup(); stop(); draw();
    });
    return () => { unsubscribe(); stop(); };
  }
  function preview(query) {
    const p = plan(query);
    return {routine:true, step:p.step, name:p.transfer && !p.original ? "Clear Morning · Minor ending" : p.title, bars:p.bars, key:"C", scale:"major",
      meter:"4/4",tempo:p.tempo,style:p.transfer ? "pop" : "neosoul",
      showBand(draft,keep,discard) {
        const B = window.IntervalBand;
        const api = window.interval.api;
        const from = api.libraryOrigin?.();
        const href = from?.href.split("?")[0] === "#/library/practice" ? from.href : p.href;
        const track = l("div",{class:"is-track","aria-label":"Chords"},draft.names.map(name=>l("span",null,name)));
        const pulse = l("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(n=>l("span",null,n)));
        const pair = l("div",{class:"is-pair"});
        const panel = l("section", {class:"ivj-lesson-preview iv-study is-band","data-k":"jam-preview","aria-label":"Practice with band"},
          l("div",{class:"is-top"},
            W({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href}),
            l("span",{class:"iv-kicker"},p.label)),
          header(p),paper(track,pair,pulse),
          l("p",{class:"is-tip"},p.tip),
          l("div",{class:"iv-row"},keep,W({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:discard})));
        let bar = -1, beat = -2, mark;
        function paint() {
          const pos = draft.listening && B.previewing === "handoff" && B.position();
          const n = pos && !pos.counting ? pos.bar % p.names.length : 0;
          const b = pos && !pos.counting ? pos.beat : -1;
          const turn = pos?.mark?.response;
          const change = bar!==n || mark!==pos?.mark;
          if (change) {
            bar = n;
            mark = pos?.mark;
            const role = turn?.turn, names = draft.names.slice();
            const ending = p.transfer && pos && B.soundingMarks()?.find(m=>m.bi===3);
            if (ending) names[3]=ending.chord.q==="min"?"Fm":"F";
            track.lastElementChild.textContent = names[3];
            pair.replaceChildren(
              chart(api,names[n],role ? "Now · "+role : "Now"),
              chart(api,names[(n+1)%names.length],role ? "Next · "+(turn.next || role) : "Next"));
            Array.from(track.children).forEach((el,j)=>el.classList.toggle("active",j===n));
          }
          if (change || beat !== b) {
            beat = b;
            draft.response?.paint?.(pos,track);
            pair.toggleAttribute("data-entry",!!turn?.next && b===pos.beats-1);
            Array.from(pulse.children).forEach((el,j)=>el.classList.toggle("active",j===b));
          }
        }
        paint();
        function tick() {
          if (!panel.isConnected || !draft.listening) return;
          paint();
          requestAnimationFrame(tick);
        }
        if (draft.listening) requestAnimationFrame(tick);
        return panel;
      }
    };
  }
  return {mount,preview};
};
// Both entry points use the same print and spacing. Fetch only with Practice.
{
  const style = document.createElement("style");
  style.textContent = `
.iv[data-place=library]:has(.iv-study) :is(.iv-ctx-well,.iv-ctxchip,.iv-pulsechip) {display:none}
.iv .iv-study .is-top {flex-wrap:wrap}
.iv .iv-study .is-top .iv-kicker {margin-inline:auto}
.iv .iv-lib:has(.iv-study) {padding-inline:clamp(12px,3.6vw,28px)}
.iv .iv-study, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study {
  --rule:color-mix(in srgb,currentColor 21%,transparent);
  margin:0 auto; padding:0 0 20px; max-width:880px; color:var(--iv-ink);
  font:500 16px/1.4 var(--iv-sans);
  & .is-top, & .is-heading, & .is-count, & .is-play, & .is-sounds, & .is-track, & .is-chord>div {
    display:flex;align-items:center;gap:8px;justify-content:space-between
  }
  & .is-top {min-height:44px;margin-bottom:6px}
  & .is-top .iv-btn {margin:0 0 0 -10px;min-height:44px}
  & .is-heading {margin:0 0 15px}
  & h1.iv-h {margin:0 0 4px; font:560 clamp(28px,4.5vw,42px)/1.02 "Newsreader",Georgia,serif;letter-spacing:-.035em}
  & .is-heading span, & small {color:var(--iv-muted);font-size:14px;font-weight:500}
  & nav {display:grid;grid-template-columns:1fr .92fr 1.14fr 1fr;border-block:1px solid var(--rule);margin-bottom:18px}
  & nav a {display:grid;text-decoration:none;color:inherit;text-align:center;font-size:15px;min-height:52px;align-content:center}
  & nav a[aria-current], & .is-track .active {box-shadow:inset 0 -3px currentColor;background:color-mix(in srgb,currentColor 5%,transparent)}
  & nav a:hover {background:color-mix(in srgb,currentColor 8%,transparent)}
  & .is-work {display:grid;grid-template-columns:1.35fr 1fr;gap:clamp(18px,4vw,48px)}
  & .is-paper {background:var(--udf-board) var(--fo-sheet) center/512px; background-blend-mode:multiply; color:var(--press-ink);padding:12px 16px 6px;
    border-radius:4px;box-shadow:0 1px 1px #0003,0 5px 12px -6px #0004;min-width:0}
  & .is-pair {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding-block:6px}
  & .is-chord {margin:0;display:grid;justify-items:center;gap:5px;font:inherit;border:0;padding:0 8px;background:none;color:inherit}
  & button.is-chord {cursor:pointer}
  & .is-chord+.is-chord {border-left:1px solid var(--rule)}
  & .is-chord>div {width:min(100%,146px);padding-inline:4px}
  & .is-chord strong {font-size:26px;letter-spacing:-.04em}
  & .is-chord.sounding strong {text-decoration:underline;text-underline-offset:4px}
  & .is-chord .fw-chart {display:block;width:min(100%,160px);padding:0;margin:0;pointer-events:none}
  & .fw-c-dot {filter:drop-shadow(0 1px 1px #0007)}
  & .is-relief {fill:none;stroke:#fff3;stroke-width:1;transform:translateY(-.6px)}
  & .sounding .fw-c-dot {filter:drop-shadow(0 0 3px #ffb23b)}
  & .fw-chart-svg {display:block;width:100%;height:clamp(116px,22vh,184px)}
  & .is-voice {display:grid;grid-template-columns:1.2fr repeat(3,1fr);align-items:center;padding-block:8px;border-block:1px solid var(--rule)}
  & .is-voice button {position:relative;background:none;border:0;display:grid;justify-items:center;color:inherit;gap:2px;cursor:pointer;isolation:isolate}
  & .is-voice button::before {content:"";position:absolute;top:15px;left:0;right:0;border-top:1px solid currentColor;opacity:.5;z-index:-1}
  & .is-voice b, & .is-count span {display:grid;place-items:center;border-radius:50%;width:30px;height:30px;font-size:16px;line-height:1}
  & .is-voice b,.is-count .active {background:var(--press-ink);color:var(--udf-board);box-shadow:inset 0 2px 3px #ffffff38,0 2px 3px #0004}
  & .is-voice .sounding b {background:#ffd080;color:#271a0c;box-shadow:0 0 12px #ffbd54}
  & .is-sounds, & .is-count {justify-content:center;gap:12px;padding-block:6px}
  & .is-sounds .iv-btn {min-height:44px}
  & p.is-tip {font:500 21px/1.3 "Newsreader",Georgia,serif;letter-spacing:-.01em;margin:10px 0 18px;color:inherit}
  & .is-play {align-items:flex-start;flex-direction:column;gap:10px;margin-bottom:18px}
  & .is-play a {min-height:52px}
  & .is-play span {font-size:16px;font-weight:600;white-space:nowrap}
  & details {border-top:1px solid var(--rule)}
  & summary {padding:14px 0;cursor:pointer;font-weight:600}
  & details p {margin:0 0 1em;line-height:1.55}
  & .is-endings {grid-template-columns:1fr 1fr}
  & .is-track {gap:0;border-bottom:1px solid var(--rule);margin-bottom:6px}
  & .is-track span {text-align:center;flex:1;padding-block:6px}
  & .is-count {border-top:1px solid var(--rule)}
  &.is-band {max-width:560px}
  &.is-band .is-tip {font-size:18px;margin:16px 0 8px}
}
.iv[data-theme=dark] .iv-study .is-paper {background-color:#302e2b}
.iv[data-place=jam]:has(.iv-study.is-band) [data-k="jam-play"] {min-height:52px;min-width:140px}
@media(max-width:740px) {
  .iv .iv-study, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study {
    & .is-work {display:block}
    & .is-paper {padding:5px 8px 2px}
    & .is-heading {margin-bottom:10px}
    & .is-heading>div {display:flex;gap:3px 16px;flex-wrap:wrap;align-items:baseline;justify-content:space-between;width:100%}
    & .is-heading span {font-size:13px}
    & nav {margin-bottom:12px}
    & nav a, & small {font-size:13px}
    & .is-play {flex-direction:row;align-items:center;gap:4px;flex-wrap:wrap}
    & .is-play span {font-size:14px}
    & .fw-chart-svg {height:clamp(94px,16vh,142px)}
    & .is-chord {gap:1px}
    & p.is-tip {font-size:19px;margin:16px 0 12px}
    & .is-endings {margin-top:12px}
  }
}
@media(max-width:360px){
  .iv .iv-study nav a, .iv .iv-study small {font-size:12px}
  .iv .iv-study .is-heading>div {flex-direction:column}
  .iv .iv-study .is-play {justify-content:center;gap:8px}
}
`;
  document.head.append(style);
}
