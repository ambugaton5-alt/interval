// One optional session. Practice owns only its score. Jam owns band playback
// and saves a new song only on request. The address holds the whole choice.
"use strict";
window.IVStudy = function ({l, W, Be, ivTools, ivPinButton}) {
  const steps = [
    ["compare","Compare",2,"Play F, then Fm. Keep F and C ringing as A falls to A♭."],
    ["repeat","Repeat",3,"Join on F. Lower A one fret for Fm, then land on G as C returns."],
    ["improvise","Improvise",3,"Leave a little space before G and try a different rhythm each time."],
    ["transfer","Transfer",2,"Start on A over Am. Try both endings of Clear Morning and listen for the pull back to C."]
  ];
  const owner = "Major to minor";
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
  function tip(api,p) {
    if (p.step !== "improvise") return p.tip;
    const guitar = window.IntervalInstruments.current(api.context.get()).family === "guitar";
    return (guitar ? "Take the guitar part. " : "Play the line. ") + p.tip;
  }
  const setup = api => {
    const {instrument,tuning,capo,hand} = api.context.get();
    return [instrument,tuning,capo,hand].join("/");
  };
  const instrument = api => window.IntervalInstruments.current(api.context.get());
  const pitches = grip => grip?.dataset.midis?.split(",").map(Number) || [];
  // Find the player's line independently of the piano register. A doubled
  // third (both ukulele G tunings) needs the string that can actually move.
  function melody(inst,[from,to],original,home=0,window) {
    const choices = [];
    inst.midi.forEach((open,s)=>{
      const first = Math.max(inst.capo,inst.starts[s]);
      for (let f=first; f+2<=inst.frets; f++) {
        if (window && (f<window.lo || f+2>window.hi)) continue;
        if (!inst.playable(s,f) || !inst.playable(s,f+1) || !inst.playable(s,f+2)) continue;
        const g = inst.pitch(s,f);
        if (g%12 !== (home+7)%12) continue;
        const a = g+2, next = original ? a : g+1;
        choices.push({s,g,fret:f-first,
          pitches:Number(from.includes(a))+Number(to.includes(next)),
          stops:Number(from[s]===a)+Number(to[s]===next)});
      }
    });
    // Prefer both displayed pitches, then their actual string. If the shapes
    // use different octaves, present a separate playable melody instead.
    choices.sort((a,b)=>b.pitches-a.pitches || b.stops-a.stops || a.fret-b.fret);
    if (!choices.length) return [];
    const {s,g} = choices[0];
    return [g+2,original ? g+2 : g+1,g].map(midi=>({
      s,string:inst.strings-s,f:midi-inst.midi[s],midi
    }));
  }
  const named = (line,original) => line.map((note,i)=>({...note,name:["A",original?"A":"A♭","G"][i]}));
  const atFret = f => f ? "Fret "+f : "Open";
  const describe = n => n.name.replace("♭"," flat")+", string "+n.string+", fret "+n.f;
  // The phrase starts in bar three, resolves across the repeat and rests
  // through bar two. Never infer an incoming G at a finite ending.
  const inBar = (line,bar) => line[[2,-1,0,1][bar]];
  function studyLine(api,symbols,original) {
    return melody(instrument(api),symbols.map(symbol=>pitches(ivTools.grip(symbol,0,true))),original);
  }
  const link = (key, label, href, active) => l("a",{"data-k":key,href,"aria-current":active ? "step" : null},label);
  const header = p => l("div",{class:"is-heading"},
    l("div",null,l("h1", {class:"iv-h"},p.title),l("span",null,"C major · " + p.tempo + " bpm · 4/4")));
  function chart(api, symbol, caption, play, home=0) {
    const fig = ivTools.grip(symbol, home, true);
    // One control owns the whole grip. The chart's individual string gestures
    // are for free exploration in Compare, not the running preview.
    const box = l(play ? "button" : "div",{class:"is-chord", type:play ? "button" : null,
      "data-chord":symbol, onclick:play, "aria-label":play ? "Hear " + symbol : null},
      l("div",null,l("small",null,caption), l("strong",null,symbol)));
    if (fig) {
      // The two audition buttons use the shared paper lamp. Passive Now
      // and Next redraw each bar and need only the dry vector print.
      const print = l("span",{class:"fw-chart","aria-hidden":"true"},fig.querySelector("svg"));
      if (play) print.dataset.midis = fig.dataset.midis;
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
  // Both the practice address and its Jam preview resolve this same step.
  // The section, chord names and changes come from the catalogue in Jam.
  const shuffleSteps = [
    ["ear","Ear",2,"Sing C through the change from A7 to D7. Then try C♯ over A7. Which pitch can you keep singing as D7 arrives?",
      "C rubs against the C♯ in A7. On D7, C is the seventh. Start with just that one note."],
    ["neck","Neck",2,"Find A and C in two octaves. Play the call in each. Then trace C♯ down to C and G down to F♯ as the chords change.",
      "Try frets 5 and 8 on the thin E. For the lower pair, play fret 7 on string 4 and fret 5 on string 3. On A7 the third and seventh are C♯ and G. On D7 they are F♯ and C."],
    ["time","Time",2,"Mute the strings and pick the rhythm. Leave beat four empty. Try it again with the last A ringing into the next bar.",
      "Count one-trip-let, two-trip-let. The C comes on the last syllable of two, just before the A on three."],
    ["music","Music",3,"Play A–C–A over A7. Leave the next bar open. Repeat with a held A. Try Short replies with input on when you want the guitar to answer.",
      "Listen for F♯ over D7. If the band loses you, leave a bar empty and come back on D7 in bar five."],
    ["transfer","Transfer",1,"Take the phrase to Long V Blues. Without a cue, find the first D7. What changes at the end of the chorus?",
      "D7 waits until bar five. E7 lasts through bars nine and ten. Try again with just the C on each change."]
  ];
  function shufflePlan(query) {
    const index = Math.max(0,shuffleSteps.findIndex(s=>s[0]===query.part));
    const [part,label,minutes,tip,hint] = shuffleSteps[index];
    const transfer = part === "transfer", tempo = Number(query.tempo) === 84 ? 84 : 114;
    const href = (id=part,bpm=tempo)=>"#/library/practice?step=shuffle&part="+id+"&tempo="+bpm;
    const jam = "#/jam?study=shuffle&part="+part+"&tempo="+tempo;
    return {part,index,label,minutes,tip,hint,tempo,transfer,href,jam,
      track:transfer ? "v2:long-v-blues" : "v2:blues-shuffle",section:transfer?"opening":"easy"};
  }
  function mountShuffle(view,api,query) {
    const p = shufflePlan(query), owner = "Quick change";
    const stop = () => { if (api.audio.current()?.owner === owner) api.audio.stopAll(60); };
    // Jam can continue under a reading. Only an explicit switch may replace it.
    const switchMusic = () => !api.audio.current()?.carryJam || window.confirm("Stop the band and switch to Quick change?");
    const steps = l("nav",{class:"shuffle-steps","aria-label":"Practice steps"},
      shuffleSteps.map(([id,name,duration])=>link("shuffle-"+id,
        [l("strong",null,name),l("small",null,duration+" min")],p.href(id),id===p.part)));
    const tempos = l("nav",{class:"is-endings","aria-label":"Tempo"},[84,114].map(n=>
      link("shuffle-bpm-"+n,n+" bpm",p.href(p.part,n),n===p.tempo)));
    const next = shuffleSteps[p.index+1];
    const context = api.context.get();
    const standard = instrument(api).family === "guitar" && context.tuning === "standard" && !context.capo;
    const hint = p.part==="neck" && !standard ?
      "Find A on your instrument. C is three frets higher on the same string. Find the pair on another string." : p.hint;
    const answer = l("details",null,l("summary",null,p.transfer?"Check answer":"Hint"),l("p",null,hint));
    const beats = ["1","2","3","4"].map(n=>l("div",null,l("small",null,n)));
    // A repeated pitch is a second attack, not a member of a pitch set.
    const call = [[0,.75,69,"A"],[5/3,.28,72,"C"],[2,.8,69,"A"]];
    for (const [at,,,name] of call) beats[Math.floor(at)].append(l("strong",{class:at%1?"pickup":""},name));
    beats[3].append(l("span",null,"Rest"));
    const rhythm = l("div",{class:"shuffle-count","aria-label":"A on one, C on the last triplet of two, A on three, rest on four"},beats);
    const phrase = W({k:"shuffle-hear",label:"Hear call",icon:"play",kind:"is-ink",onClick:()=>hear("call")});
    const change = W({k:"shuffle-change",label:"Hear change",onClick:()=>hear("change")});
    let playing;
    function hear(which) {
      const repeat = playing===which;
      stop();
      if (repeat) return;
      if (!api.context.prefs().sound) return api.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});
      if (!switchMusic()) return;
      const button = which==="call" ? phrase : change;
      const text = button.querySelector(".iv-btn-t"), original = text.textContent;
      const score = which==="call" ? [...call.map(([at,len,midi])=>({at,len,midi})),{at:3,len:1}] :
        [[45,52,55,61],[50,57,60,66]].map((midis,i)=>({at:i*4,len:3.8,midis,roll:.018}));
      playing = which;
      text.textContent = "Stop";
      api.audio.playScore(score,{tempo:p.tempo,owner,place:"library",label:p.label,href:location.hash,exact:true,
        countIn:which==="call"?4:0,
        onStep:e=>beats.forEach((el,i)=>el.classList.toggle("active",which==="call" && i===Math.floor(e.at))),
        onDone:()=>{playing=null;text.textContent=original;beats.forEach(el=>el.classList.remove("active"));}});
    }
    const work = p.transfer ? paper(l("h2",null,"Long V Blues"),l("p",null,"One chorus · 12 bars"),tempos) :
      paper(l("div",{class:"is-pair"},chart(api,"A7","Bar 1",null,9),chart(api,"D7","Bar 2",null,9)),
        rhythm,l("div",{class:"is-sounds"},phrase,change),tempos);
    const more = l("div",{class:"is-notes"},l("p",{class:"is-tip"},p.tip),
      l("div",{class:"is-play"},W({k:"study-band",label:"Play with band",href:p.jam,kind:"is-primary",icon:"play",onClick:e=>{
          if (!e.button && !e.ctrlKey && !e.shiftKey && !e.metaKey && !e.altKey && !switchMusic()) e.preventDefault();
        }}),
        l("small",null,(p.transfer?"Long V Blues":"Texas Shuffle")+" · 12 bars · input optional")),
      answer,l("div",{class:"iv-row"},
        W({k:"shuffle-next",label:next?"Next · "+next[1]:"Finish",href:next?p.href(next[0]):"#/library/practice"}),
        W({k:"shuffle-lesson",label:"Back to lesson",href:"#/library/FS02?s=quick-change",kind:"is-quiet"})));
    view.replaceChildren(l("section",{class:"iv-study is-shuffle","aria-label":"Practice"},
      l("div",{class:"is-top"},W({k:"lib-back",label:"Practice",icon:"back",kind:"is-small is-quiet",href:"#/library/practice"}),
        l("span",{class:"iv-kicker"},"Practice · 10 min"),ivPinButton()),
      l("div",{class:"is-heading"},l("div",null,l("h1",{class:"iv-h"},owner),l("span",null,"A · "+p.tempo+" bpm · 4/4"))),
      steps,l("div",{class:"is-work"},work,more)));
    return stop;
  }
  function mount(view, api, query) {
    if (query.step==="shuffle") return mountShuffle(view,api,query);
    if (query.step==="modes") return mountModes(view,api,query);
    if (query.step==="position") return mountFive(view,api,query);
    const p = plan(query);
    const stop = () => { if (api.audio.current()?.owner === owner) api.audio.stopAll(60); };
    let key = setup(api);
    function draw() {
      const chords = p.transfer ? ["Am",p.names[3]] : ["F","Fm"];
      const grips = chords.map((symbol,i) => chart(api,symbol,i ? "To" : "From",()=>hear("grip",i)));
      const notes = named(melody(instrument(api),grips.map(pitches),p.original),p.original);
      const voices = notes.map((n,i) =>
        l("button",{type:"button","data-k":"note-"+i,onclick:()=>hear("note",i),
          "aria-label":"Hear "+describe(n)},
          l("b",null,n.name),l("small",null,atFret(n.f))));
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
        const note = (i,at) => score.push({at,len:.94,midi:notes[i].midi,str:notes[i].s,voice:i});
        if (which==="change" && (!chord(0,0) || !chord(1,2)) || which==="grip" && !chord(i,0))
          return api.receipt({text:"No matching grip in this tuning",detail:notes.length?"Use Hear line to listen to the notes.":"Try Play with band."});
        if (which==="line") notes.forEach((_,j)=>note(j,j));
        if (which==="note") note(i,0);
        running = which;
        const button = which==="line" ? solo : action;
        const text = button.querySelector(".iv-btn-t"), old = text.textContent;
        if (which==="line" || which==="change") text.textContent = "Stop";
        api.audio.playScore(score,{owner,place:"library",label:p.title,href:location.hash,tempo:p.tempo,exact:true,
          onStep:(event,duration)=>{
            clear();
            if (event.grip != null) {
              const grip = grips[event.grip];
              grip.classList.add("sounding");
              const print = grip.querySelector(".fw-chart");
              if (print) window.IntervalLight?.strumChart(print,false,event.vel??.8,duration,event.roll*1000);
            }
            voices[event.voice ?? event.grip]?.classList.add("sounding");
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
        notes.length ? l("div",{class:"is-voice"},l("small",null,"String "+notes[0].string),voices)
          : l("p",null,"No single-string line in this tuning and range."),
        l("div",{class:"is-sounds"},action,notes.length ? solo : null));
      const more = l("div",{class:"is-notes"},
        p.transfer && l("nav",{class:"is-endings","aria-label":"Ending"},
          link("ending-major","Original · F","#/library/practice?step=transfer&ending=major",p.original),
          link("ending-minor","Variation · Fm","#/library/practice?step=transfer",!p.original)),
        l("p",{class:"is-tip"},tip(api,p)),
        l("div",{class:"is-play"},W({k:"study-band",label:"Play with band",href:p.jam,kind:"is-primary",icon:"play"}),
          l("span",null,p.names.join(" · "))),
        explanation,l("div",{class:"iv-row"},
          W({k:"study-shuffle",label:"Quick change",href:"#/library/practice?step=shuffle",kind:"is-quiet"}),
          W({k:"study-position",label:"Five frets",href:"#/library/practice?step=position",kind:"is-quiet"}),
          W({k:"study-modes",label:modeOwner,href:parallelPath,kind:"is-quiet"})));
      view.replaceChildren(l("section",{class:"iv-study","aria-label":"Practice"},
        l("div",{class:"is-top"}, W({k:"lib-back",label:back.label,kind:"is-small is-quiet",icon:"back",href:back.href}),
          l("span",{class:"iv-kicker"},"Practice · 10 min"),ivPinButton()),
        header(p), sections, l("div",{class:"is-work"},art,more)));
    }
    draw();
    const unsubscribe = api.context.subscribe(()=>{
      if (key === setup(api)) return;
      key = setup(api); stop(); draw();
    });
    return () => { unsubscribe(); stop(); };
  }
  // One physical string, at a fixed scale for the whole pass. Draw the
  // destination in ink. Only real attacks can light a sounding string.
  function cueStrip(api,draft) {
    const strip = l("div",{class:"is-string",role:"img"});
    const toggle = l("button",{type:"button",class:"is-next","data-k":"study-next",onclick:()=>{
      draft.response.nextNote = !enabled();
      sync();
    }},"Next note");
    const enabled = () => draft.response.nextNote !== false;
    let line, cells, signature;
    function sync() {
      toggle.setAttribute("aria-pressed",String(enabled()));
      strip.hidden = !enabled() || !line?.length;
    }
    function update(names,bar,prepare,valid) {
      const key = setup(api)+names[3];
      if (signature!==key) {
        signature=key;
        const original = names[3]==="F";
        line=named(studyLine(api,names.slice(2),original),original);
        toggle.disabled=!line.length;
        sync();
        if (!line.length) { strip.replaceChildren(); return; }
        const first=line[2];
        cells=[0,1,2].map(step=>{
          const f=first.f+step, n=line.find(note=>note.f===f);
          return l("span",{dataset:{fret:f,string:first.string,midi:first.midi+step}},
            l("b",null,n?.name),l("small",null,atFret(f)));
        });
        strip.replaceChildren(l("small",null,"String "+first.string),
          ...(api.context.get().hand==="left"?cells.slice().reverse():cells));
        strip.setAttribute("aria-label",line.map((n,i)=>names[(i+2)%4]+", "+describe(n)).join(". "));
      }
      if (!line.length) return;
      const now=valid && inBar(line,bar), next=valid && prepare && inBar(line,(bar+1)%4);
      for (const cell of cells) {
        const f=+cell.dataset.fret;
        const hold=next && now && next.f===now.f && f===next.f;
        if (now && f===now.f) cell.dataset.current=now.name;
        else delete cell.dataset.current;
        if (next && f===next.f) cell.dataset.next=next.name;
        else delete cell.dataset.next;
        cell.lastChild.textContent=hold ? "Hold" : atFret(f);
      }
    }
    return {strip,toggle,update};
  }
  function preview(query) {
    if (query.step==="shuffle") {
      const p=shufflePlan(query);
      return {track:p.track,section:p.section,tempo:p.tempo,key:"A",from:"library",ret:"practice",
        practiceHref:p.href(),cue:p.tip};
    }
    if (query.step==="position") return previewFive(query);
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
        const cue = cueStrip(api,draft);
        const panel = l("section", {class:"ivj-lesson-preview iv-study is-band","data-k":"jam-preview","aria-label":"Practice with band"},
          l("div",{class:"is-top"},
            W({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href}),
            l("span",{class:"iv-kicker"},p.label)),
          header(p),paper(track,pair,cue.strip,l("div",{class:"is-foot"},pulse,cue.toggle)),
          l("p",{class:"is-tip"},tip(api,p)),
          l("div",{class:"iv-row"},keep,W({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:discard})));
        let bar = -1, beat = -2, mark, names, valid;
        function paint() {
          const pos = draft.listening && B.previewing === "handoff" && B.position();
          const n = pos && !pos.counting ? pos.bar % p.names.length : 0;
          const b = pos && !pos.counting ? pos.beat : -1;
          const turn = pos?.mark?.response;
          const change = bar!==n || mark!==pos?.mark;
          if (change) {
            bar = n;
            mark = pos?.mark;
            const role = turn?.turn;
            names = draft.names.slice();
            const marks = pos?.mark && B.soundingMarks();
            valid = marks?.length===4 && marks[n]===mark &&
              marks.every((m,i)=>m.bi===i && !m.rest && !m.seg) &&
              /^(I vi IV iv|I V vi (IV|iv))$/.test(marks.map(m=>B.romanOf(m.chord)).join(" "));
            if (valid) names[3]=marks[3].chord.q==="min"?"Fm":"F";
            track.lastElementChild.textContent = names[3];
            pair.replaceChildren(
              chart(api,names[n],role ? "Now · "+role : "Now"),
              chart(api,names[(n+1)%names.length],role ? "Next · "+(turn.next || role) : "Next"));
            Array.from(track.children).forEach((el,j)=>el.classList.toggle("active",j===n));
          }
          if (change || beat !== b) {
            beat = b;
            cue.update(names,n,b===pos?.beats-1 && b>0,valid);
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
  // A kept study can be transposed, edited, or played only once. Opt out
  // when the performed harmony no longer describes the four study bars.
  let last;
  function view(jam) {
    if (jam.pending || !jam.response?.study || !jam.songMode() || jam.writing() ||
        jam.wmode==="studio" || jam.song().sections.length!==1 || jam.vamp()) return;
    const full=jam.performedForm().full, key=jam.key(), state=jam.responseState();
    if (full?.join(" ")===sweep && jam.durs().every(d=>d===1) && jam.song().key.mode==="major") return keptFive(jam,key,state);
    if (!full || !/^I (vi IV|V vi) (IV|iv)$/.test(full.join(" ")) ||
        jam.durs().some(d=>d!==1) || jam.song().key.mode!=="major") return;
    const mode=state.cueMode ?? (jam.st.preview ? "note" : "off");
    const home=key.tonicPc, manual=state.manualPosition || jam.st.follow;
    const signature=[setup(jam.api),home,full.join(" "),mode,jam.st.system,manual && jam.st.posLo].join("/");
    if (last?.state===state && last.signature===signature) return last;
    const original=full[3]==="IV", positions=jam.positions();
    const chosen=manual && positions.find(p=>p.lo===jam.st.posLo);
    const grips=home===0 ? jam.chords().slice(2).map(c=>pitches(ivTools.grip(c.symbol,0,true))) : [[],[]];
    const line=melody(instrument(jam.api),grips,original,home,chosen);
    last={
      state,signature,mode,
      // Use a real box containing the whole phrase. A player's manual
      // choice wins and the earlier saved hand position stays untouched.
      hand:mode==="note" && !manual && line.length && positions.find(p=>p.lo<=line[2].f && p.hi>=line[0].f),
      control:{id:"preview",label:"Preview",value:mode,options:[
        {value:"note",label:"Next note"},{value:"chord",label:"Next chord"},{value:"off",label:"Off"}
      ],onChange:value=>{
        state.cueMode=value;
        jam.renderGuide();
        jam.renderBoard(true);
      }},
      mark(notes,bar,next,readings,labels,spell) {
        if (mode!=="note" || !jam.songPlaying() || !line.length) return;
        const now=inBar(line,bar);
        function mark(i,contact,future) {
          if (!contact) return;
          const chord=readings[i].chord, {s,f,midi}=contact, pc=midi%12;
          if (!chord.byPc.has(pc)) return;
          const name=spell(key.spell(pc).sp);
          let n=notes.find(n=>n.s===s && n.f===f);
          if (!n) {
            n={id:s+":"+f,s,f,kind:future?"ghost":"note"};
            notes.push(n);
          }
          n.midi=midi;
          if (!n.label && labels!=="blank") n.label=name;
          if (future) n.ring="next";
          const hold=future && now?.midi===midi;
          n.title=(hold?"Hold ":"")+describe({...contact,name})+" · "+chord.symbol+(future?" next":"");
        }
        mark(bar,now,false);
        if (next===(bar+1)%4) mark(next,inBar(line,next),true);
      }
    };
    return last;
  }
// A line may return to one string. A grip must put every pitch on
  // a separate string. The window never expands to make a chord fit.
  function triadPath(inst,lo,s,chart,anchor) {
    if (!chart.length) return [];
    const cells = Array.from({length:12},()=>[]);
    if (Number.isInteger(lo) && lo>=0 && lo<=inst.frets && Number.isInteger(s) && s>=0 && s+2<inst.strings) {
      for (let row=s;row<s+3;row++) for (let f=lo;f<=lo+4;f++) {
        if (!inst.playable(row,f)) continue;
        const midi = inst.pitch(row,f);
        cells[midi%12].push({s:row,f,midi});
      }
    }
    const same = (a,b) => a.s===b.s && a.f===b.f;
    const reach = notes => {
      const stops = notes.filter(p=>p.f>Math.max(inst.capo||0,inst.starts[p.s])).map(p=>p.f);
      return stops.length ? Math.max(...stops)-Math.min(...stops) : 0;
    };
    const bars = chart.map((ch,i)=>{
      const lines=[], grips=[], root=ch?.root;
      if (Number.isInteger(root) && root>=0 && root<12) {
        for (const a of cells[root]) for (const b of cells[(root+(ch.minor?3:4))%12]) for (const c of cells[(root+7)%12]) {
          const notes=[a,b,c].sort((x,y)=>x.midi-y.midi);
          if (a.s!==b.s && b.s!==c.s && c.s!==a.s) grips.push(notes);
          if (notes[2].midi-notes[0].midi<12 && notes.slice(1).every((n,j)=>Math.abs(n.s-notes[j].s)<=1)) lines.push(notes);
        }
      }
      grips.sort((a,b)=>reach(a)-reach(b));
      const pinned = !i && anchor && lines.filter(line=>line.some(n=>same(n,anchor)));
      return {grips,options:pinned?.length?pinned:lines.length?lines:[[]]};
    });

    // Minimise lost contacts, then pitch travel in voice order, string
    // changes and stretch. Equal paths retain physical enumeration order.
    const better = (a,b) => {
      if (!b) return true;
      for (let i=0;i<a.length;i++) if (a[i]!==b[i]) return a[i]<b[i];
      return false;
    };
    function step(prev,line) {
      const score = prev.score.slice();
      score[3]+=reach(line);
      if (prev.line.length) line.forEach((n,j)=>{
        if (!prev.line.some(p=>same(p,n))) score[0]++;
        score[1]+=Math.abs(n.midi-prev.line[j].midi);
        score[2]+=Math.abs(n.s-prev.line[j].s);
      });
      return {score,line,prev};
    }
    // Fix each possible first line, retain its best path to each next
    // line, then price the loop return. A missing line breaks continuity.
    let best;
    for (const start of bars[0].options) {
      let paths=[{line:start,score:[0,0,0,0]}];
      for (let i=1;i<bars.length;i++) paths=bars[i].options.map(line=>{
        let pick;
        for (const path of paths) {
          const next=step(path,line);
          if (better(next.score,pick?.score)) pick=next;
        }
        return pick;
      });
      for (const path of paths) {
        const loop=step(path,start);
        if (better(loop.score,best?.score)) best=loop;
      }
    }
    let path=best.prev;
    for (let i=bars.length-1;i>=0;i--,path=path.prev) bars[i]={line:path.line,grips:bars[i].grips};
    return bars;
  }

  // The six bars are one comparison. Changing the ink never seeks,
  // regenerates the arrangement or writes a view into a saved song.
  const sweep = "I vi IV ii V iii";
  const sweepNames = ["C","Am","F","Dm","G","Em"];
  const five = {title:"Five frets",tempo:76};
  const lenses = [["fixed","One scale"],["line","Triad line"],["shift","Shift scales"]];
  const pcName = pc => window.IntervalPitch.pcName(pc);
  const sameCell = (a,b) => a && b && a.s===b.s && a.f===b.f;
  function fiveSettings(inst,q) {
    const bound = (v,def,min,max)=>Math.max(min,Math.min(max,Number.isInteger(+v)?+v:def));
    return {lo:bound(q.lo,5,inst.capo,inst.frets-4),
      row:bound(q.row,inst.strings-4,0,inst.strings-3),
      lens:lenses.some(([id])=>id===q.lens)?q.lens:"fixed",
      bar:bound(q.bar,0,0,5)};
  }
  const fiveParams = q => new URLSearchParams({step:"position",lo:q.lo,row:q.row,lens:q.lens,bar:q.bar}).toString();

  // Test quality as well as root. A borrowed minor iv is not the IV/ii pair.
  function parentOf(home,chord) {
    if (!chord || typeof chord.minor!=="boolean") return;
    const parent=(chord.root+(chord.minor?3:0))%12;
    if ([0,5,7].includes((parent-home+12)%12)) return parent;
  }
  function fivePlan(inst,settings,home=0,chart) {
    const {lo,row}=settings;
    chart ||= [0,9,5,2,7,4].map((n,i)=>({root:(home+n)%12,minor:!!(i%2)}));
    const path=triadPath(inst,lo,row,chart);
    const cells=[];
    for(let s=row;s<row+3;s++) for(let f=lo;f<=lo+4;f++){
      if (inst.playable(s,f)) cells.push({s,f,midi:inst.pitch(s,f)});
    }
    const scale = pc => cells.filter(n=>[0,2,4,7,9].includes((n.midi-pc)%12));
    const fixed=scale(home);
    return chart.map((ch,i)=>{
      const parent=parentOf(home,ch);
      const tone=n=>[0,ch.minor?3:4,7].includes((n.midi-ch.root)%12);
      const shift=parent==null?cells.filter(tone):parent===home?fixed:scale(parent);
      // A direction is advice about an actual contact. Prove that the
      // root can cross to the adjacent string in this exact register.
      const distance=parent===(home+5)%12?5:-5;
      let move;
      if (parent!=null && parent!==home) {
        for (const from of fixed) {
          if (from.midi%12!==home) continue;
          const to=shift.find(n=>n.s===from.s+Math.sign(distance) && n.midi===from.midi+distance);
          if (to && Math.abs(to.f-from.f)<=1) { move={from,to}; break; }
        }
      }
      return {...path[i],fixed,shift,move,tone,root:ch.root,parent};
    });
  }

  function fivePanel(api,q,band,play,changed) {
    const inst=instrument(api), left=api.context.get().hand==="left";
    const tap=(k,label,text,fn)=>l("button",{type:"button","data-k":"five-"+k,"aria-label":label,onclick:fn},text);
    const choices=l("div",{class:"is-lenses",role:"group","aria-label":"Note choices"},
      lenses.map(([id,name])=>tap(id,name,name,()=>adjust({lens:id}))));
    const track=l("div",{class:"is-track","aria-label":"Chords"},sweepNames.map((name,i)=>
      band?l("span",null,name):tap("bar-"+i,"Bar "+(i+1)+", "+name,name,()=>adjust({bar:i}))));
    const grid=l("div",{class:"is-five-grid",role:"img"});
    const line=l("div",{class:"is-five-line"});
    const message=l("p",{class:"is-tip"});
    const lo=l("span"), rows=l("span");
    const prev=tap("lower","One fret lower",Be("minus"),()=>adjust({lo:q.lo-1}));
    const next=tap("higher","One fret higher",Be("plus"),()=>adjust({lo:q.lo+1}));
    const down=tap("down","Toward higher string numbers",Be("down"),()=>adjust({row:q.row-1}));
    const up=tap("up","Toward lower string numbers",Be("up"),()=>adjust({row:q.row+1}));
    const windowRow=l("div",{class:"is-five-window"},l("div",null,prev,lo,next),l("div",null,down,rows,up));
    const hear=!band && W({k:"five-hear",label:"Hear line",onClick:()=>play(sequence)});
    const pulse=band && l("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(n=>l("span",null,n)));
    const hide=band && tap("hide","Hide notes","Hide notes",()=>adjust({hidden:!q.hidden}));
    const footer=band?l("div",{class:"is-foot"},pulse,hide):null;
    let data,sequence,bar=band?0:q.bar,beat=-1,active=true;
    function adjust(patch) {
      if (!band) play([]);
      const reset=patch.lo!=null || patch.row!=null;
      Object.assign(q,patch);
      if (reset) data=null;
      if (patch.bar!=null) bar=q.bar;
      draw();
      changed?.();
    }
    function draw(){
      data ||= fivePlan(inst,q);
      const frame=data[bar], after=data[(bar+1)%6], isLine=q.lens==="line";
      const notes=active && !q.hidden ? frame[q.lens] : [];
      sequence=isLine?notes:notes.slice().sort((a,b)=>a.midi-b.midi).filter((n,i,a)=>!i||n.midi!==a[i-1].midi);
      const landing=active && notes.length && isLine && beat===3 ? after.line[0] : null;
      const parent=q.lens==="fixed"?0:frame.parent;
      const move=q.lens==="shift" && frame.move;
      const name=n=>pcName(n.midi%12);
      const label=notes.length ? isLine ? notes.map(name).join(" → ") : pcName(parent)+" major pentatonic" : "";
      const meaning=isLine ? "Play one note at a time." : "Filled notes belong to "+sweepNames[bar]+".";
      const place=n=>"string "+(inst.strings-n.s)+", fret "+n.f;
      const group=notes.reduce((a,n)=>{
        if(a.at(-1)?.s===n.s) a.at(-1).names.push(name(n));
        else a.push({s:n.s,names:[name(n)]});
        return a;
      },[]);
      const nextText=landing ? (sameCell(landing,notes.at(-1))?"Hold ":"Next ")+name(landing) : "";
      line.replaceChildren(l("strong",null,active ? q.hidden ? sweepNames[bar] : label || "No line here" : "Count-in"),
        l("span",null,nextText || (active && notes.length ? isLine ? "One at a time" : notes.map(name).filter((x,i,a)=>a.indexOf(x)===i).length+" notes" : "")));
      const pair=["C and Am","F and Dm","G and Em"][Math.floor(bar/2)];
      const fixedTip=bar<2 ? "Keep C pentatonic under your hand. The filled notes belong to "+sweepNames[bar]+"." :
        bar<4 ? "Try Shift scales. E moves up one fret to F, and the other four notes stay the same." :
        "Try Shift scales. C moves down one fret to B, and the other four notes stay the same.";
      message.textContent=!active ? "Listen for the first chord." : q.hidden ? "Play by ear. Show notes to bring the map back." :
        !notes.length ? "Try another string group or move one fret. The window stays where you put it." :
        isLine ? "Play "+group.map(g=>g.names.join(" and ")+" on string "+(inst.strings-g.s)).join(", then ")+". Leave beat four open." :
        q.lens==="fixed" ? fixedTip :
        pair+" share this scale. "+(move ? "From C on "+place(move.from)+", find "+pcName(parent)+" on "+place(move.to)+"." : meaning);
      grid.setAttribute("aria-label",sweepNames[bar]+". "+label+". "+(isLine?meaning:"")+" "+
        notes.map(n=>name(n)+", "+place(n)+(n.midi%12===frame.root?", root":frame.tone(n)?", chord tone":"")).join(". ")+
        (landing?". Next "+name(landing)+", "+place(landing):""));
      const frets=Array.from({length:5},(_,i)=>q.lo+(left?4-i:i));
      const board=[l("span"),...frets.map(f=>l("small",null,String(f)))];
      for(let s=q.row+2;s>=q.row;s--){
        board.push(l("small",null,(inst.strings-s)+" "+pcName(inst.open[s]%12)));
        for(const f of frets){
          const n=notes.find(c=>c.s===s && c.f===f), future=sameCell(landing,{s,f});
          const c=n || (future && landing);
          const role=!n || !frame.tone(n) ? "scale" : n.midi%12===frame.root?"root":"tone";
          const face=c && l("b",{class:"is-"+role+(n && c.midi%12===0?" is-home":""),
            dataset:{midi:c.midi,fret:f,string:inst.strings-s},title:name(c)+", "+place(c)},l("span",null,name(c)));
          if(future) face.dataset.next=name(c);
          board.push(l("div",{class:inst.playable(s,f)?"is-wire":"is-missing"},face||null));
        }
      }
      grid.replaceChildren(...board);
      grid.setAttribute("aria-hidden",String(!!q.hidden));
      Array.from(track.children).forEach((n,i)=>{
        const selected=i===bar && active;
        n.classList.toggle("active",selected);
        if (!band) n.setAttribute("aria-pressed",String(selected));
      });
      Array.from(choices.children).forEach((n,i)=>n.setAttribute("aria-pressed",String(q.lens===lenses[i][0])));
      lo.textContent="Frets "+q.lo+"–"+(q.lo+4);
      rows.textContent="Strings "+(inst.strings-q.row)+"–"+(inst.strings-q.row-2);
      prev.disabled=q.lo<=inst.capo;
      next.disabled=q.lo+4>=inst.frets;
      down.disabled=q.row<=0;
      up.disabled=q.row+3>=inst.strings;
      if(hear){
        hear.disabled=!sequence.length;
        hear.querySelector(".iv-btn-t").textContent=isLine?"Hear line":"Hear notes";
      }
      if(hide) {
        hide.textContent=q.hidden?"Show notes":"Hide notes";
        hide.setAttribute("aria-label",hide.textContent);
      }
    }
    draw();
    return {choices,track,message,hear,windowRow,art:paper(track,line,grid,footer),
      update(n,b,valid) {
        const repaint=bar!==n || active!==valid || (beat===3)!==(b===3);
        bar=n; beat=b; active=valid;
        if(repaint) draw();
        Array.from(pulse.children).forEach((el,i)=>el.classList.toggle("active",i===b));
      }};
  }

  function mountFive(view,api,query) {
    let key=setup(api), playing;
    const q=fiveSettings(instrument(api),query);
    const play=notes=>{
      const previous=playing;
      if(previous) {
        playing=null;
        previous.label.textContent=previous.before;
        if(api.audio.current()?.owner===five.title) api.audio.stopAll(60);
      }
      if(!notes.length || previous?.notes===notes) return;
      if(!api.context.prefs().sound) return api.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});
      const label=view.querySelector('[data-k="five-hear"] .iv-btn-t');
      const before=label.textContent;
      const turn=playing={notes,label,before};
      label.textContent="Stop";
      api.audio.playScore(notes.map(({midi,s},at)=>({at,len:.92,midi,str:s})),{
        owner:five.title,place:"library",label:five.title,href:location.hash,tempo:five.tempo,exact:true,
        onDone:()=>{if(playing===turn) {playing=null;label.textContent=before;}}
      });
    };
    function draw(){
      Object.assign(q,fiveSettings(instrument(api),q));
      const jam=W({k:"study-band",label:"Play with band",kind:"is-primary",icon:"play",href:"#/jam?study=major-minor&"+fiveParams(q)});
      const parts=fivePanel(api,q,false,play,()=>{
        jam.href="#/jam?study=major-minor&"+fiveParams(q);
        history.replaceState(history.state,"","#/library/practice?"+fiveParams(q));
      });
      view.replaceChildren(l("section",{class:"iv-study is-five","aria-label":"Five frets"},
        l("div",{class:"is-top"},W({k:"lib-back",label:"Practice",icon:"back",kind:"is-quiet",href:"#/library/practice"}),
          l("span",{class:"iv-kicker"},"Three strings")),
        header(five),parts.choices,parts.art,parts.windowRow,
        l("div",{class:"is-sounds"},parts.hear,jam),parts.message,
        l("details",null,l("summary",null,"Three ways to play"),
          l("p",null,"Triad line gives you three notes of the chord, from low to high. Two notes can share a string. Play them in order and let the fourth beat breathe."),
          l("p",null,"One scale keeps C major pentatonic under your fingers. Shift scales changes the five notes every two bars. Each pair of chords shares a scale. The diamond moves to the new root when it’s in view."))));
    }
    draw();
    const unsubscribe=api.context.subscribe(()=>{
      if(key===setup(api)) return;
      key=setup(api);play([]);draw();
    });
    return ()=>{unsubscribe();play([]);};
  }

  function previewFive(query) {
    return {routine:true,step:"position",name:five.title,bars:sweep,key:"C",scale:"major",meter:"4/4",tempo:five.tempo,style:"neosoul",
      showBand(draft,keep,discard) {
        const B=window.IntervalBand, api=window.interval.api;
        if (!draft.five) {
          draft.five=fiveSettings(instrument(api),query);
          draft.response.choice={mode:"steady",guide:false};
        }
        const q=draft.five;
        Object.assign(q,fiveSettings(instrument(api),q));
        const back=W({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href:"#/library/practice?"+fiveParams(q)});
        const parts=fivePanel(api,q,true,null,()=>{back.href="#/library/practice?"+fiveParams(q);});
        const panel=l("section",{class:"ivj-lesson-preview iv-study is-band is-five","data-k":"jam-preview","aria-label":"Five frets with band"},
          l("div",{class:"is-top"},back,l("span",{class:"iv-kicker"},"With band")),
          header(five),parts.choices,parts.art,parts.windowRow,parts.message,
          l("div",{class:"iv-row"},keep,W({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:discard})));
        let lastMark,lastBeat;
        function tick() {
          if (!panel.isConnected || !draft.listening) return;
          const pos=B.previewing==="handoff" && B.position();
          if(lastMark!==pos?.mark || lastBeat!==pos?.beat) {
            lastMark=pos?.mark; lastBeat=pos?.beat;
            const n=pos && !pos.counting?pos.bar%6:0;
            const marks=pos && !pos.counting && B.soundingMarks();
            const valid=marks?.length===6 && marks[n]===lastMark && marks.every((m,i)=>m.bi===i && !m.rest && !m.seg) &&
              marks.map(m=>B.romanOf(m.chord)).join(" ")===sweep;
            parts.update(n,valid?pos.beat:-1,valid);
            draft.response.paint?.(pos,parts.track);
          }
          requestAnimationFrame(tick);
        }
        if(draft.listening) {
          parts.update(0,-1,false);
          requestAnimationFrame(tick);
        }
        return panel;
      }
    };
  }

  // The kept song already has an ordinary Jam neck. Apply the same
  // registered contacts during playback, leaving the player's song alone.
  function keptFive(jam,key,state) {
    const inst=instrument(jam.api), manual=state.manualPosition || jam.st.follow;
    const q=fiveSettings(inst,state.five||{});
    const mode=state.fiveMode || (state.five?.hidden?"off":q.lens);
    if (manual && Number.isInteger(jam.st.posLo)) q.lo=Math.max(inst.capo,Math.min(inst.frets-4,jam.st.posLo));
    const home=key.tonicPc;
    const signature=["five",setup(jam.api),home,mode,q.row,q.lo,jam.st.system,!!manual].join("/");
    if (last?.state===state && last.signature===signature) return last;
    const plan=fivePlan(inst,q,home);
    const base=jam.positions().reduce((best,p)=>!best || Math.abs(p.lo-q.lo)<Math.abs(best.lo-q.lo)?p:best,null);
    let hand;
    if(base && !manual && mode!=="off" && mode!=="chord") {
      const notes=[];
      for(let s=q.row;s<q.row+3;s++) for(let f=q.lo;f<=q.lo+4;f++) {
        if(inst.playable(s,f)) notes.push({id:s+":"+f,s,f,midi:inst.pitch(s,f)});
      }
      hand={base,notes,lo:q.lo,hi:q.lo+4,span:q.lo+"–"+(q.lo+4),name:"Strings "+(inst.strings-q.row)+"–"+(inst.strings-q.row-2),fingers:new Map()};
    }
    last={state,signature,mode,hand,
      control:{id:"preview",label:"Five frets · while playing",value:mode,
        options:[...lenses.map(([value,label])=>({value,label})),{value:"chord",label:"Next chord"},{value:"off",label:"Off"}],
        onChange:value=>{
          state.fiveMode=value;
          jam.renderGuide();
          jam.renderBoard(true);
        }},
      mark(notes,bar,next,readings,labels,spell) {
        const frame=plan[bar], chord=readings[bar]?.chord;
        if(!frame?.[mode] || !jam.songPlaying() || !chord || frame.root!==chord.rootPc) return;
        if(!frame.line.every(n=>chord.byPc.has(n.midi%12))) return;
        if(!frame[mode].length) { notes.length=0; return; }
        const cells=frame[mode].slice();
        const incoming=mode==="line" && next===(bar+1)%6 && plan[next].line[0];
        const target=incoming && readings[next]?.chord.byPc.has(incoming.midi%12) && incoming;
        if(target && !cells.some(n=>sameCell(n,target))) cells.push(target);
        const original=notes.splice(0);
        for(const cell of cells){
          const {s,f,midi}=cell, pc=midi%12, id=s+":"+f;
          const prior=original.find(n=>n.id===id);
          const name=spell(key.spell(pc).sp);
          const active=frame[mode].includes(cell), tone=active && frame.tone(cell);
          const forecast=sameCell(cell,target);
          notes.push({id,s,f,midi,kind:tone?(pc===home?"tonic":"note"):"ghost",
            home:tone && pc===frame.root && pc===home,
            shape:tone && pc===frame.root?"diamond":pc===home?"square":undefined,
            label:labels==="blank"?"":prior?.label||name,sub:prior?.sub,
            ring:forecast?"next":undefined,
            title:describe({name,string:inst.strings-s,f})+" · "+(forecast?readings[next].chord.symbol+" next":chord.symbol)});
        }
      }
    };
    return last;
  }

  // One home, one moving voice. The scale engine owns both the accidentals
  // and the intervals. The order here is the same as Modes on Fretboard.
  const modeOrder=["lydian","major","mixolydian","dorian","minor","phrygian","locrian"];
  const homes=["C","D♭","D","E♭","E","F","F♯","G","A♭","A","B♭","B"];
  const modeOwner="Parallel modes";
  const sayNote=s=>s.replaceAll("♯"," sharp").replaceAll("♭"," flat").replaceAll("𝄪"," double sharp").replaceAll("𝄫"," double flat");

  function parallelPair(inst,tonic,first) {
    const theory=window.IVHost;
    const home=theory.parseNote(tonic).sp;
    const sides=modeOrder.slice(first,first+2).map(id=>{
      const scale=theory.scale(home,id);
      const notes=scale.notes.map(n=>({pc:n.pc,semis:n.semis,degree:n.degree,name:theory.spell(n.sp)}));
      return {id,name:scale.scale.alt||scale.scale.name,notes};
    });
    const [a,b]=sides;
    const d=a.notes.findIndex((n,i)=>n.pc!==b.notes[i].pc);
    const neighbour=d===1 ? 2 : d-1;
    const cells=Array.from({length:12},()=>[]);
    for(let s=0;s<inst.strings;s++){
      for(let f=Math.max(inst.capo,inst.starts[s]);f<=inst.frets;f++){
        if (!inst.playable(s,f)) continue;
        const midi=inst.pitch(s,f);
        if(inst.voice!=="bass" && (midi<28 || midi>96)) continue;
        cells[midi%12].push({s,string:inst.strings-s,f,midi});
      }
    }
    // Prefer a single string for the three-note fragment, no register
    // jump, a comfortable hand span, then the lowest usable position.
    // Keep the accompaniment in one register even while stepping through
    // different pairs. Aim for the octave above it on the instrument.
    const bed=a.notes[0].pc+(inst.voice==="bass"?24:inst.family==="ukulele"?48:36);
    const ruler=octaveRuler(inst,cells[a.notes[0].pc],bed);
    let best, cost=Infinity;
    for(const hi of cells[a.notes[d].pc]){
      if(!inst.playable(hi.s,hi.f-1)) continue;
      const low={...hi,f:hi.f-1,midi:inst.pitch(hi.s,hi.f-1)};
      if(low.midi!==hi.midi-1 || low.midi%12!==b.notes[d].pc) continue;
      for(const near of cells[a.notes[neighbour].pc]){
        if(Math.abs(near.midi-hi.midi)>4) continue;
        for(const root of cells[a.notes[0].pc]){
          if(Math.abs(root.midi-hi.midi)>12 || Math.abs(root.midi-near.midi)>12) continue;
          const span=Math.max(root.f,hi.f,near.f)-Math.min(root.f,low.f,near.f);
          if(root.midi===bed) continue;
          const score=Math.max(0,span-4)*50 + (near.s!==hi.s?16:0) + hi.f*2 +
            Math.abs(root.midi-bed-12)*3 +
            Math.abs(root.s-hi.s) + Math.abs(root.midi-hi.midi)/4 + (root.midi>hi.midi?3:0) + span;
          if(score<cost) { best={root,near,hi,low}; cost=score; }
        }
      }
    }
    if(!best) return {sides,d,neighbour,ruler};
    const {root,near,hi,low}=best;
    // The score player has six independent strings. Map extended courses
    // to spare voices while retaining the actual contact in pos.
    const used=new Set([root.s,near.s,hi.s]);
    const voices=Array.from({length:6},(_,s)=>s).filter(s=>!used.has(s));
    const bedString=voices.shift();
    const voice=new Map([...used].map(s=>[s,s<6?s:voices.shift()]));
    for(const side of sides){
      const target=side===a?hi:low;
      side.phrase=[root,near,target,near,root].map((cell,i)=>{
        const index=[0,neighbour,d,neighbour,0][i];
        return {...cell,voice:voice.get(cell.s),index,name:side.notes[index].name};
      });
    }
    return {sides,d,neighbour,bed,bedString,ruler};
  }

  // All takes share the same pulse, tonic pedal and register. The pedal
  // is a separate backing voice. It never implies a finger on the neck.
  function parallelScore(pair,kind) {
    if(pair.bed==null) return [];
    const score=[];
    const halves=kind==="a"?[0]:kind==="b"?[1]:[0,1];
    const isolated=kind==="isolate";
    const length=isolated?2:4;
    const pattern=isolated ? [[2,.36,1.45,.72]] :
      [[0,.10,.64,.57],[1,.86,.52,.64],[2,1.50,1.05,.74],[3,2.62,.42,.55],[4,3.15,.72,.61]];
    for(const [pass,side] of halves.entries()){
      const base=pass*length;
      score.push({at:base,len:length-.07,end:base+length-.07,midi:pair.bed,str:pair.bedString,vel:.43,side,pedal:true});
      for(const [index,when,len,vel] of pattern){
        const at=base+when, cell=pair.sides[side].phrase[index];
        const gap=kind==="gap" && index===2;
        score.push({at,len,end:at+len,side,index,vel,
          ...(gap?{gap:true}:{midi:cell.midi,str:cell.voice,pos:{s:cell.s,f:cell.f}})});
      }
    }
    return score;
  }

  // Both modes sit on the same octave. Prefer a root near the phrase,
  // then a low fret. The string and register stay put as the mode changes.
  function octaveRuler(inst,roots,bed) {
    let contact, cost=Infinity;
    for(const r of roots){
      if(!inst.playable(r.s,r.f+12) || inst.pitch(r.s,r.f+12)!==r.midi+12 || r.midi+12>96) continue;
      const score=Math.abs(r.midi-bed-12)*2+r.f;
      if(score<cost) { contact=r;cost=score; }
    }
    // A short neck or high capo can leave less than an octave. In that
    // case the ruler still measures intervals, without claiming frets.
    return {contact,root:contact?.midi ?? bed+12,bed};
  }
  function octaveNotes(side) {
    return [...side.notes,{...side.notes[0],degree:"8",semis:12}];
  }
  function rulerScore(pair,side,only) {
    const {contact,root,bed}=pair.ruler;
    const str=contact && contact.s<6 ? contact.s : 0;
    const score=[];
    const length=only==null ? 4.5 : 1.25;
    if(root!==bed) score.push({at:0,len:length,end:length,midi:bed,str:str===0?1:0,vel:.42,side,pedal:true});
    for(const [degree,n] of octaveNotes(pair.sides[side]).entries()) {
      if(only!=null && only!==degree) continue;
      const at=only==null ? .05+degree*.5 : .035;
      const len=only!=null ? 1.16 : degree===7 ? .92 : .46;
      const pos=contact && {s:contact.s,f:contact.f+n.semis};
      score.push({at,len,end:at+len,degree,side,str,pos,midi:root+n.semis,vel:.66});
    }
    return score;
  }
  const parallelPath="#/library/practice?step=modes";
  const comparisons=[
    // Catalogue identity, section, harmonies, then the marked change.
    ["green-line","Green Line","E",3,0,"Groove","i i IV IV",["Em","Em","A","A"],2],
    ["long-shadows","Long Shadows","E",3,1,"Verse","i i iv iv",["Em","Em","Am","Am"],2],
    ["kite-string","Kite String","D",0,0,"Float","I I II/1 I",["D","D","E/D","D"],2],
    ["porch-light","Porch Light","D",0,1,"Verse","I IV V I",["D","G","A","D"],1],
    ["porch-light","Porch Light","D",1,0,"Verse","I IV V I",["D","G","A","D"],2],
    ["county-line","County Line","D",1,1,"Riff","I bVII IV I",["D","C","G","D"],1]
  ].map(([id,title,home,first,side,section,roman,chords,bar])=>({id,title,home,first,side,section,roman,chords,bar}));
  const pairHref=(home,first)=>parallelPath+"&home="+encodeURIComponent(home)+"&pair="+first;
  const barHref=(ref,bar)=>pairHref(ref.home,ref.first)+"&song="+ref.id+"&bar="+(bar+1);
  const degreeNames=["root","second","third","fourth","fifth","sixth","seventh"];
  const intervalNames={
    "1":"root","♭2":"minor second","2":"major second","♭3":"minor third","3":"major third",
    "4":"perfect fourth","♯4":"augmented fourth","♭5":"diminished fifth","5":"perfect fifth",
    "♭6":"minor sixth","6":"major sixth","♭7":"minor seventh","7":"major seventh","8":"octave"
  };
  function mountModes(view,api,query){
    let first=/^[0-5]$/.test(query.pair)?Number(query.pair):3;
    const roots=[...homes];
    if(/^[A-G][♭♯]$/.test(query.home) && !roots.includes(query.home)) roots.push(query.home);
    let home=roots.includes(query.home)?query.home:"E";
    const fromModes=query.from==="modes";
    const source=comparisons.find(r=>r.id===query.song && r.first===first && r.home===home);
    if(source) return mountPassage(view,api,source,+query.bar-1);
    let sig=setup(api), job, model;
    const panel=l("section",{class:"iv-study is-parallel","aria-label":modeOwner});
    view.replaceChildren(panel);
    const status=l("span",{class:"pm-status","aria-live":"polite"});
    const select=l("select",{"data-k":"mode-home","aria-label":"Home note",onchange:()=>choose(select.value,first)},
      roots.map(n=>l("option",{value:n,selected:n===home},n)));
    const slide=l("input",{type:"range",min:0,max:5,step:1,value:first,"data-k":"mode-range",
      "aria-label":"Parallel modes from brighter to darker",oninput:()=>choose(home,+slide.value)});
    const step=(label,by)=>l("button",{type:"button","data-k":"mode-"+label.toLowerCase(),
      onclick:()=>choose(home,first+by)},by<0?"‹ "+label:label+" ›");
    const brighter=step("Brighter",-1), darker=step("Darker",1);
    const stage=l("div",{class:"pm-stage"});
    const cards=paper(stage);
    const details=l("div",{class:"pm-details"});
    const deck=l("div",{class:"pm-keys"});
    const actions=[["both","Hear change"],["isolate","Isolate"],["gap","Play along"]];
    const cue=comparisons.find(x=>x.id===query.cue && x.first===first && x.home===home &&
      [+query.bar-1,+query.bar-5].includes(x.bar));
    const origin=api.libraryOrigin?.()?.href;
    const back=W({k:"pr-back",label:cue?"Back to bar "+query.bar:fromModes?"Modes":"Practice",icon:"back",kind:"is-quiet",
      href:cue?barHref(cue,+query.bar-1):fromModes?"#/fretboard/modes":
        origin?.startsWith("#/library/practice")?origin:"#/library/practice"});
    panel.append(l("div",{class:"is-top"},back,status),
      l("div",{class:"pm-heading"},l("h1",{class:"iv-h"},modeOwner),select),
      l("div",{class:"pm-range"},brighter,slide,darker),cards,deck,details);
    function quiet(){
      for(const el of panel.querySelectorAll("[data-heard]")) el.removeAttribute("data-heard");
      for(const b of panel.querySelectorAll("[data-rest]")) {
        b.textContent=b.dataset.rest;
        const parent=b.closest("[data-listen]");
        if(parent) parent.setAttribute("aria-label",parent.dataset.listen);
      }
      status.textContent="";
    }
    function stop(){
      const own=job;
      job=null;
      if(own && api.audio.current()?.owner===modeOwner) api.audio.stopAll(50);
      quiet();
    }
    function listen(kind,button,lane,degree){
      const repeat=degree==null && job?.kind===kind;
      stop();
      if(repeat) return;
      if(!api.context.prefs().sound) return api.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});
      const score=lane==null?parallelScore(model,kind):rulerScore(model,lane,degree);
      if(!score.length) return;
      const token=job={kind};
      if(button){
        button.querySelector("[data-rest]").textContent="Stop";
        if(button.dataset.listen) button.setAttribute("aria-label","Stop");
      }
      api.audio.playScore(score,{tempo:78,owner:modeOwner,place:"library",label:lane==null?model.sides.map(s=>s.name).join(" · "):home+" "+model.sides[lane].name,
        href:location.hash,exact:true,
        onStep:ev=>{
          if(token!==job) return;
          const side=model.sides[ev.side];
          for(const el of stage.querySelectorAll("[data-heard]")) el.removeAttribute("data-heard");
          const row=stage.querySelector('[data-side="'+ev.side+'"]');
          row.dataset.heard="";
          if(ev.pedal) status.textContent=home+" "+side.name;
          if(ev.gap) status.textContent="Play "+sayNote(side.phrase[2].name);
          if(ev.degree!=null){
            const dot=row.querySelector('[data-degree="'+ev.degree+'"]');
            dot.dataset.heard="";
            const n=octaveNotes(side)[ev.degree];
            if(degree!=null) status.textContent=n.name+" · "+intervalNames[n.degree];
            else if(ev.degree===0 && !status.textContent) status.textContent=home+" "+side.name;
          }
          if(ev.index!=null){
            const cell=side.phrase[ev.index];
            const dot=row.querySelector('[data-degree="'+cell.index+'"]');
            if(!ev.gap) dot.dataset.heard="";
            const fret=stage.querySelector('[data-midi="'+cell.midi+'"]');
            if(fret) fret.dataset.heard=ev.gap?"gap":"note";
          }
        },
        onDone:()=>{if(token===job){job=null;quiet();}}});
    }
    function choose(root,i){
      if(i<0||i>5) return;
      stop();
      home=root; first=i;
      history.replaceState(history.state,"",pairHref(home,first)+(fromModes?"&from=modes":""));
      draw();
    }
    function draw(){
      const inst=instrument(api);
      model=parallelPair(inst,home,first);
      const {sides,d,neighbour}=model;
      const [a,b]=sides, before=a.notes[d],after=b.notes[d],valid=!!a.phrase;
      slide.value=String(first);
      slide.setAttribute("aria-valuetext",a.name+" and "+b.name);
      brighter.disabled=first===0; darker.disabled=first===5;
      const {contact}=model.ruler;
      const mirrored=!!contact && api.context.get().hand==="left";
      const axis=Array.from({length:13},(_,n)=>l("span",null,String((contact?.f??0)+n)));
      const numbers=l("div",{class:"pm-axis","aria-hidden":"true"},mirrored?axis.reverse():axis);
      const heading=l("div",{class:"pm-caption"},l("strong",null,contact?"String "+contact.string:"Intervals"),
        l("span",null,contact?"Frets "+contact.f+"–"+(contact.f+12):"Semitones from "+home));
      const hear=(s,i,scale)=>{
        const title=scale?"Hear scale":"Hear phrase";
        const label=title+" in "+sayNote(home)+" "+s.name;
        const act=i?"b":"a";
        return l("button",{class:"pm-solo",type:"button",dataset:{listen:label},
          "data-k":"mode-"+(scale?"scale-":"")+act,"aria-label":label,
          onclick:ev=>listen(scale?"scale-"+act:act,ev.currentTarget,scale?i:null)},
          l("span",{dataset:{rest:title}},title));
      };
      const row=(s,i)=>{
        const notes=octaveNotes(s);
        const positions=Array.from({length:13},(_,k)=>l("span",{"aria-hidden":"true",
          class:k===sides[1-i].notes[d].semis?"pm-ghost":""}));
        const buttons=[];
        for(const [j,n] of notes.entries()){
          const position=contact?"string "+contact.string+", "+atFret(contact.f+n.semis):n.semis+" semitones";
          const name=intervalNames[n.degree];
          const label=sayNote(n.name)+", "+name+", "+position;
          const button=l("button",{type:"button",tabindex:j?-1:0,dataset:{degree:j},
            "aria-label":label,title:n.name+" · "+name+" · "+position,
            onclick:()=>listen("note-"+i+"-"+j,null,i,j),
            onkeydown:ev=>{
              const dir=mirrored?-1:1;
              const next={ArrowLeft:j-dir,ArrowRight:j+dir,Home:0,End:7}[ev.key];
              if(next==null) return;
              ev.preventDefault();
              buttons[next]?.focus();
            },
            onfocus:()=>buttons.forEach(b=>b.tabIndex=b===button?0:-1)},
            l("span",null,n.degree),l("b",{class:j===d?"pm-colour":j===0||j===7?"pm-home":""},n.name));
          buttons.push(button);
          positions[n.semis]=l("span",{class:j===d?"pm-moved":""},button);
        }
        const steps=notes.slice(1).map((n,k)=>n.semis-notes[k].semis===1?"half":"whole");
        return l("div",{class:"pm-side",dataset:{side:i},role:"group","aria-label":sayNote(home)+" "+s.name,
          "aria-description":"Steps from home are "+steps.join(", ")},
          l("div",{class:"pm-title"},l("strong",null,home+" "+s.name),hear(s,i,true)),
          l("div",{class:"pm-scale"},mirrored?positions.reverse():positions));
      };
      const summary=l("div",{class:"pm-move","aria-live":"polite"},l("b",{"aria-label":sayNote(before.name)+" to "+sayNote(after.name)},before.name+" → "+after.name),
        l("span",null,"Lower the "+degreeNames[d]+" one fret"));
      const strip=l("div",{class:"pm-strip",role:"group","aria-label":"Short phrase"});
      if(valid) {
        const hi=a.phrase[2],lo=b.phrase[2],near=a.phrase[1];
        const contacts=near.s===hi.s?[near,hi,lo]:[hi,lo];
        const min=Math.min(...contacts.map(n=>n.f)),max=Math.max(...contacts.map(n=>n.f));
        const cells=Array.from({length:max-min+1},(_,j)=>{
          const f=min+j, note=contacts.find(n=>n.f===f);
          return l("span",null,l("b",{dataset:note?{midi:note.midi}:null,class:note && note!==near?"pm-colour":""},
            note?l("span",null,note.name):null),l("small",null,atFret(f)));
        });
        if(api.context.get().hand==="left") cells.reverse();
        strip.append(l("small",null,"String "+hi.string),...cells);
      } else strip.append(l("small",null,"No matching phrase in this range. Try another home note or tuning."));
      stage.replaceChildren(heading,row(a,0),row(b,1),numbers,summary,strip);
      deck.replaceChildren(...actions.map(([id,title],i)=>{
        const btn=W({k:"mode-"+id,label:title,kind:i?"":"is-primary",disabled:!valid,onClick:ev=>listen(id,ev.currentTarget)});
        btn.querySelector(".iv-btn-t").dataset.rest=title;
        return btn;
      }));
      const examples=comparisons.filter(x=>x.first===first && x.home===home);
      const links=examples.length ? examples.map(x=>W({k:"mode-song-"+x.id,label:x.title,href:barHref(x,x.bar),kind:"is-quiet"})) :
        [W({k:"mode-try-e",label:"E Dorian and Aeolian",href:pairHref("E",3),kind:"is-quiet"})];
      const lead=a.notes[neighbour].name;
      details.replaceChildren(l("p",{class:"is-tip"},"Keep "+home+" ringing. From "+lead+", reach for "+before.name+" in "+a.name+" and "+after.name+" in "+b.name+"."),
        l("p",null,"Isolate plays just the change over "+home+". Play along leaves a space for you to fill."),
        l("div",{class:"pm-transfer"},l("span",null,examples.length?"In a song":"Try in a song"),links),
        l("details",null,l("summary",null,"Why these notes"),
          l("p",null,"Parallel modes share a home note. Move one step towards the darker end and just one of the seven notes drops by a semitone. Six stay the same."),
          l("p",null,"Each space on the ruler is one semitone. Neighbours are a half step apart. With an empty space between them, they’re a whole step apart."),
          valid && sides.map((s,i)=>l("div",{class:"pm-phrase"},
            l("span",null,l("strong",null,s.name),l("br"),s.phrase.map(n=>n.name).join(" · ")),hear(s,i,false))),
          l("p",null,"The backing plays only "+home+", so even the lowered fifth in Locrian has room to ring.")));
    }
    draw();
    const unsub=api.context.subscribe(()=>{
      if(sig===setup(api)) return;
      sig=setup(api);stop();draw();
    });
    return ()=>{unsub();stop();};
  }

  // Local bar numbers refer to the named eight-bar section. Refuse stale
  // cues if the source is replaced, re-keyed, shortened or reharmonised.
  function passageTrack(B,ref,side) {
    const found=B.resolveTrack("v2:"+ref.id);
    const t=found?.kind==="v2" && found.track;
    if(!t || t.id!=="v2:"+ref.id || t.title!==ref.title || t.key?.tonic!==ref.home ||
       t.key.mode!==side.id || t.metre!=="4/4") return null;
    const sectionIndex=t.sections.findIndex(s=>s.name===ref.section && s.bars===8 &&
      s.roman?.trim().split(/\s+/).join(" ")===ref.roman+" "+ref.roman);
    return sectionIndex<0?null:{track:t,sectionIndex};
  }
  function mountPassage(view,api,ref,marker){
    const B=window.IntervalBand, inst=instrument(api);
    const pair=parallelPair(inst,ref.home,ref.first), side=pair.sides[ref.side];
    const target=side.notes[pair.d].name, note=side.phrase?.[2];
    if(marker!==ref.bar+4) marker=ref.bar;
    const toPair=pairHref(ref.home,ref.first);
    const cells=Array.from({length:8},(_,i)=>
      l("span",{class:i%4===ref.bar?"pm-mark":"",dataset:{bar:i+1}},
        l("small",null,i+1),l("strong",null,ref.chords[i%4]),l("b",null,i%4===ref.bar?target:"")));
    const status=l("span",{class:"pm-status",role:"status"},"");
    const play=W({k:"passage-play",label:"Play section",kind:"is-primary",onClick:toggle});
    const action=play.querySelector(".iv-btn-t");
    const enter=l("div",{class:"pm-links"},[ref.bar,ref.bar+4].map(i=>W({
      k:"passage-cue-"+(i+1),label:"Bar "+(i+1)+" · "+target,
      kind:"is-quiet",href:toPair+"&cue="+ref.id+"&bar="+(i+1)})));
    const line=target+" is the "+(ref.id==="kite-string"?"third of E":ref.id==="county-line"?"root of C":
      ref.id==="porch-light"?(ref.bar===1?"root of G":"third of A"):ref.id==="green-line"?"third of A":"minor third of Am")+".";
    const panel=l("section",{class:"iv-study is-parallel pm-passage","aria-label":ref.title},
      l("div",{class:"is-top"},W({k:"pr-back",label:modeOwner,icon:"back",kind:"is-quiet",href:toPair}),status),
      l("div",{class:"pm-heading"},l("h1",{class:"iv-h"},ref.title),l("small",null,ref.home+" "+side.name)),
      paper(l("div",{class:"pm-section"},ref.section+" · 8 bars"),l("div",{class:"pm-bars"},cells)),
      l("div",{class:"pm-keys"},play),
      l("p",{class:"is-tip"},line+" Listen for "+target+" in bars "+(ref.bar+1)+" and "+(ref.bar+5)+"."),
      l("p",{class:"pm-position"},note?"String "+note.string+" · "+atFret(note.f):""),
      l("h2",null,"Compare the change"),enter);
    view.replaceChildren(panel);
    let run, raf;
    function mark(bar){
      cells.forEach((cell,i)=>{
        cell.classList.toggle("is-playing",i===bar);
        cell.classList.toggle("is-selected",bar<0 && i===marker);
      });
    }
    mark(-1);
    function clear(task){
      if(run!==task) return;
      run=null;
      cancelAnimationFrame(raf);
      if(task.starting || B.previewing===task.id) B.stop();
      mark(-1);
      status.textContent="";
      action.textContent="Play section";
    }
    function stop(){
      if(!run) return;
      const task=run;
      if(api.audio.current()?.owner===modeOwner) api.audio.stopAll();
      clear(task);
    }
    async function toggle(){
      if(run) return stop();
      if(!api.context.prefs().sound) return api.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});
      if(!B || B.playing || B.isLoading() || api.audio.isPlaying()) {
        status.textContent=B?"Stop playback first":"Band unavailable";
        return;
      }
      const task=run={id:"v2:"+ref.id};
      status.textContent="Loading";
      action.textContent="Cancel";
      try {
        B.unlock(false);
        await B.ensureTracksV2();
        if(run!==task) return;
        const pick=passageTrack(B,ref,side);
        if(!pick || B.playing || B.isLoading() || api.audio.isPlaying() || !api.context.prefs().sound) throw Error();
        task.starting=true;
        api.audio.adopt({owner:modeOwner,label:ref.title,place:"library",beats:4,beat:-1,
          href:location.hash,tempo:pick.track.tempo},()=>clear(task));
        const ok=await B.previewTrack(pick.track,{sectionIndex:pick.sectionIndex});
        if(run!==task) return;
        task.starting=false;
        if(!ok) throw Error();
        action.textContent="Stop";
        let last, beat;
        function tick(){
          if(run!==task) return;
          if(B.previewing!==task.id || api.audio.current()?.owner!==modeOwner) return stop();
          const pos=B.position();
          if(pos && !pos.counting && pos.mark && (last!==pos.mark || beat!==pos.beat) &&
             pos.mark===B.soundingMarks()[pos.bar]){
            if(last!==pos.mark){
              mark(pos.bar);
              status.textContent="Bar "+(pos.bar+1)+" · "+ref.chords[pos.bar%4];
            }
            last=pos.mark;
            beat=pos.beat;
            api.audio.update({beat});
          }
          raf=requestAnimationFrame(tick);
        }
        tick();
      } catch {
        if(run!==task) return;
        stop();
        status.textContent="Section unavailable";
      }
    }
    let sig=setup(api);
    const off=api.context.subscribe(()=>{
      if(setup(api)!==sig) {
        sig=setup(api);
        stop();
        const changed=parallelPair(instrument(api),ref.home,ref.first).sides[ref.side].phrase?.[2];
        const position=panel.querySelector(".pm-position");
        position.textContent=changed?"String "+changed.string+" · "+atFret(changed.f):"";
      }
    });
    return ()=>{off();stop();};
  }

  return {mount,preview,view,triadPath,fivePlan,parallelPair,parallelScore,rulerScore};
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
  &.is-shuffle {
    & nav.shuffle-steps {grid-template-columns:repeat(5,minmax(0,1fr))}
    & nav.shuffle-steps a {font-size:clamp(12px,3.5vw,15px)}
    & .shuffle-count {display:grid;grid-template-columns:repeat(4,1fr);border-block:1px solid var(--rule)}
    & .shuffle-count>div {display:grid;gap:3px;padding:6px 10px;min-height:54px}
    & .shuffle-count .active {background:color-mix(in srgb,currentColor 10%,transparent)}
    & .shuffle-count .pickup {justify-self:end}
    & .is-sounds, & .iv-row {display:flex;flex-wrap:wrap;gap:6px}
    & .is-endings {margin:4px 0;border-bottom:0}
    & .is-endings a {min-height:44px}
    & .is-paper small {color:inherit}
    @media(max-width:520px) {
      & .fw-chart-svg {height:105px}
      & .is-work {grid-template-columns:1fr;gap:6px}
      & .is-paper {padding:6px 8px}
      & .is-sounds .iv-btn {padding-inline:9px}
      & .shuffle-steps {margin-bottom:10px}
    }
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
  & .is-foot {border-top:1px solid var(--rule);display:flex;align-items:center;justify-content:space-between;gap:4px}
  & .is-count {gap:clamp(2px,2.2vw,12px)}
  & .is-next {display:flex;align-items:center;gap:7px;border:0;background:none;min-height:44px;padding:0 7px;
    font:600 14px/1.2 var(--iv-sans);color:inherit;cursor:pointer}
  & .is-next::before {content:"";width:13px;height:13px;border-radius:50%;border:1px solid currentColor}
  & .is-next[aria-pressed=true]::before {background:currentColor;box-shadow:inset 0 0 0 3px var(--udf-board);border-style:dashed}
  & .is-string:not([hidden]) {display:grid;grid-template-columns:1.1fr repeat(3,1fr);align-items:center;
    border-top:1px solid var(--rule);text-align:center;padding-block:8px 4px}
  & .is-string small {color:inherit;font-size:13px}
  & .is-string span {display:grid;justify-items:center;gap:4px;position:relative;isolation:isolate}
  & .is-string span::before {content:"";position:absolute;top:14px;left:0;right:0;border-top:1px solid currentColor;opacity:.55;z-index:-1}
  & .is-string b {display:grid;place-items:center;border-radius:50%;width:29px;height:29px;
    font:600 16px/1 var(--iv-sans);border:1px solid currentColor;background:var(--udf-board)}
  & .is-string b:empty {visibility:hidden}
  & .is-string [data-current] b {color:var(--udf-board);background:var(--press-ink);border-color:var(--press-ink)}
  & .is-string [data-next] b {outline:2px dashed var(--press-ink);outline-offset:3px}
  & .is-string [data-next] small {font-weight:750}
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
@media(max-height:710px) and (max-width:740px) {
  .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-band {
    & .is-top {margin:0}
    & .is-heading {margin:0 0 5px}
    & .is-heading>div {flex-direction:row}
    & h1.iv-h {font-size:23px}
    & .is-track {margin:0}
    & .is-pair {padding-block:1px}
    & .fw-chart-svg {height:clamp(74px,13vh,92px)}
    & .is-string {padding-block:6px 2px}
  }
}
@media(max-height:520px) and (min-width:600px) {
  .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-band {
    display:grid;grid-template-columns:minmax(175px,2fr) minmax(318px,3fr);
    max-width:880px;gap:0 12px;align-items:start;
    & .is-paper {grid-column:2;grid-row:1/5;padding:0 8px}
    & .iv-row {grid-column:1;grid-row:4;margin:0}
    & .is-paper:has(.ir-ending) .is-pair .fw-chart {display:none}
    & .is-paper:has(.ir-ending) .is-pair {padding:0}
    & .is-track {margin:0}
    & .is-track span {padding-block:2px}
    & .is-heading, & .is-top {margin:0}
    & h1.iv-h {font-size:23px}
    & .is-tip {margin:5px 0;font-size:15px}
    & .is-pair {padding:0}
    & .is-chord {gap:0}
    & .is-chord strong {font-size:19px}
    & .fw-chart-svg {height:clamp(56px,calc(100svh - 276px),114px)}
    & .is-string {padding-block:5px 1px}
    & .is-foot {min-height:44px}
  }
}
.iv .iv-study.is-five, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-five {
  max-width:550px;
  & button[data-k^=five-]:not(.iv-btn) {font:600 15px/1.14 var(--iv-sans);color:inherit;background:none;border:0;min-height:44px;cursor:pointer;padding:3px}
  & button[data-k^=five-]:not(.iv-btn):disabled {opacity:.36;cursor:default}
  & .is-lenses {display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid var(--rule);margin-bottom:12px}
  & .is-lenses [aria-pressed=true],& .is-track button.active {box-shadow:inset 0 -3px currentColor}
  & .is-track>* {flex:1;min-width:0;text-align:center}
  & .is-track button[data-k] {font-weight:500;font-size:18px}
  & .is-track .active {font-weight:750;background:color-mix(in srgb,currentColor 6%,transparent)}
  & .is-five-line,& .is-five-window,& .is-five-window>div {display:flex;align-items:center;justify-content:space-between}
  & .is-five-line {padding:6px 5px 3px;gap:4px;font-size:14px}
  & .is-five-line strong {font:600 23px/1.15 "Newsreader",Georgia,serif}
  & .is-five-grid:not([hidden]) {display:grid;grid-template-columns:38px repeat(5,1fr);align-items:center;padding:5px 3px 10px}
  & .is-five-grid small {font-size:14px;text-align:center;color:inherit;font-variant-numeric:tabular-nums;padding-bottom:3px}
  & .is-five-grid div {height:clamp(40px,6vh,50px);position:relative;display:grid;place-items:center;border-right:1px solid var(--rule)}
  & .is-five-grid .is-wire::before {content:"";position:absolute;left:0;right:0;border-top:1px solid currentColor;opacity:.56}
  & .is-five-grid b {display:grid;place-items:center;position:relative;border-radius:50%;width:30px;height:30px;font:650 16px/1 var(--iv-sans);
    background:var(--press-ink);color:var(--udf-board);box-shadow:0 1px 2px #0002}
  & .is-five-grid b.is-scale {border:1px solid currentColor;color:var(--press-ink);background:var(--udf-board)}
  & .is-five-grid b.is-home {border-radius:4px;background:#174d94;color:white}
  & .is-five-grid .is-home.is-scale {color:var(--press-ink);border:2px solid #4684ce;background:var(--udf-board)}
  & .is-five-grid .is-root {border-radius:3px;transform:rotate(45deg);background:var(--press-red,#bc3020);color:white;width:26px;height:26px}
  & .is-five-grid .is-root.is-home {background:var(--press-red,#bc3020)}
  & .is-five-grid .is-root.is-home span {border-bottom:2px solid #99c9ff}
  & .is-five-grid .is-root span {transform:rotate(-45deg)}
  & .is-five-grid b[data-next]::after {position:absolute;content:"";width:36px;height:36px;border:2px dashed var(--press-ink);border-radius:50%}
  & .is-five-window {margin:12px 0 8px;gap:6px}
  & .is-five-window span {text-wrap:balance}
  & .is-five-window>div {flex:1;gap:1px;font-size:14px;font-weight:600;text-align:center;border-block:1px solid var(--rule)}
  & .is-five-window button[data-k] {min-width:44px;display:grid;place-items:center}
  & .is-sounds .iv-btn {min-height:50px}
  & .is-tip {font-size:19px;margin:13px 0 10px}
  & details p {max-width:44ch}
  @media(max-width:380px){
    & .is-five-line strong {font-size:20px}
    & .is-five-line, & .is-five-window>div {font-size:13px}
    & .is-lenses button[data-k] {font-size:14px}
    & .is-five-grid:not([hidden]) {grid-template-columns:31px repeat(5,1fr)}
  }
  @media(max-height:700px){
    & .is-heading>div {flex-direction:row}
    & .is-heading {margin-bottom:5px}
    & .is-top {margin:0}
    & h1.iv-h {font-size:23px}
    & .is-five-window {margin:5px 0}
    & .is-five-grid div {height:38px}
    & .is-sounds {padding-block:0}
    & .is-sounds .iv-btn {min-height:44px}
    & .is-lenses {margin-bottom:5px}
  }
}
@media(max-height:520px) and (min-width:600px){
  .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-band.is-five {
    max-width:900px;grid-template-columns:minmax(290px,4fr) minmax(280px,5fr);gap:0 16px;
    & .is-paper {grid-column:2;grid-row:1/8}
    & .iv-row {grid-column:1}
    & .is-tip {margin:6px 0}
    & .is-five-window>div, & .is-lenses button[data-k] {font-size:13px}
    & .is-five-line {padding-block:2px}
    & .is-five-grid:not([hidden]) {padding-block:1px}
    & .is-five-grid small {font-size:13px;padding-bottom:1px}
    & .is-foot .is-count {padding:0}
    & .iv-row .iv-btn {min-height:44px;padding-block:4px}
    & .is-five-window {margin:0}
    & h1.iv-h {margin:0}
    & .is-heading {padding:0}
    & .is-top .iv-kicker {display:none}
    & .is-top {grid-row:1;grid-column:1}
    & .is-heading {grid-row:1;grid-column:1;align-self:center;margin:0 0 0 115px}
    & .is-heading>div>span {display:none}
    & .is-lenses {grid-row:2;grid-column:1}
    & .is-five-window {grid-row:3;grid-column:1}
    & .iv-row {grid-row:4}
    & .is-tip {grid-row:5}
    & .is-paper {align-self:start}
    & .is-lenses {margin:0}
    & .is-heading>div {flex-wrap:nowrap}
    & .is-five-grid div {height:29px}
    & .is-five-grid b {width:24px;height:24px;font-size:14px}
    & .is-five-grid .is-root {width:21px;height:21px}
    & .is-five-grid b[data-next]::after {width:28px;height:28px}
    & .is-five-line strong {font-size:20px}
    & .is-five-window>div {font-size:12px}
    & .is-foot {min-height:44px}
    & .is-top {flex-wrap:nowrap}
    & .is-heading>div {display:flex;align-items:baseline;gap:10px}
    & .is-track {padding:0}
  }
}
.iv .iv-study.is-parallel {
  --jade:var(--pm-jade,#12644f);max-width:524px;
  &:not(.pm-passage) .is-paper {padding:5px 9px}
  & .is-top {min-height:40px;margin-bottom:2px}
  & .pm-heading,& .pm-range,& .pm-title,& .pm-keys,& .pm-move,& .pm-transfer {display:flex;align-items:center;justify-content:space-between;gap:8px}
  & .pm-heading {flex-wrap:wrap}
  & .pm-heading select {font:600 17px var(--iv-sans);color:inherit;border:1px solid var(--rule);background:var(--c-paper);border-radius:8px;min-width:64px;min-height:44px;padding:0 6px}
  & .pm-range {margin:4px 0 7px;border-block:1px solid var(--rule)}
  & .pm-range button {font:600 15px/1.25 var(--iv-sans);background:none;border:0;color:inherit;min-height:44px;padding:0;cursor:pointer}
  & .pm-range input {min-width:60px;width:100%;min-height:44px;flex:1;accent-color:currentColor;cursor:pointer}
  & .pm-range button {white-space:nowrap}
  & button:disabled {opacity:.5;cursor:default}
  & .pm-side {padding:2px 0 7px;border-bottom:1px solid var(--rule)}
  & .pm-side[data-heard] {box-shadow:inset 3px 0 var(--jade);background:color-mix(in srgb,currentColor 4%,transparent)}
  & .pm-title {margin:0 4px}
  & .pm-title strong {font:570 23px/1.15 "Newsreader",Georgia,serif;letter-spacing:-.03em}
  & .pm-solo {font:550 15px var(--iv-sans);min-height:44px;min-width:76px;text-align:right;padding:0 1px;color:inherit;
    cursor:pointer;border:0;background:none;text-decoration:underline;text-underline-offset:3px}
  & .pm-caption,& .pm-phrase {display:flex;align-items:center;justify-content:space-between;gap:4px;padding:5px 4px;font-size:14px;border-bottom:1px solid var(--rule)}
  & .pm-phrase {font-size:15px}
  & .pm-scale,& .pm-axis {display:grid;grid-template-columns:repeat(13,minmax(0,1fr));isolation:isolate}
  & .pm-scale>span {position:relative;min-height:44px}
  & .pm-scale>span:before {content:"";position:absolute;top:32px;width:100%;border-top:1px solid currentColor;opacity:.55;z-index:-1}
  & .pm-scale>span:not(:last-child):after {content:"";position:absolute;right:0;top:20px;height:24px;border-right:1px solid currentColor;opacity:.34;z-index:-1}
  & .pm-scale .pm-ghost {background:color-mix(in srgb,var(--jade) 9%,transparent);background-clip:content-box;padding-top:20px}
  & .pm-scale button {display:grid;grid-template-rows:20px 24px;justify-items:center;align-items:center;position:relative;
    min-width:0;width:100%;padding:0;border:0;cursor:pointer;background:none;color:inherit;font:570 14px/1 var(--iv-sans)}
  & .pm-scale button:focus-visible {outline:2px solid currentColor;outline-offset:0;z-index:1}
  /* An empty fret lends half its width to each neighbouring touch target. */
  & .pm-scale button:after {position:absolute;content:"";inset:0}
  & .pm-scale>span:empty+span button:after {left:-48%}
  & .pm-scale>span:has(+span:empty) button:after {right:-48%}
  & .pm-scale b {display:grid;place-items:center;background:var(--udf-board);height:24px;min-width:min(100%,23px);max-width:100%;font-size:15px;font-weight:620;letter-spacing:-.03em;border-radius:50%}
  & .pm-scale .pm-home {background:#b9301d;color:white;border-radius:4px}
  & .pm-moved button>span {font-weight:750;color:var(--jade)}
  & .pm-axis {border-bottom:1px solid var(--rule);padding:3px 0 6px;font:520 13px/1 var(--iv-sans);text-align:center}
  & .pm-axis span:before {content:"";display:block;width:1px;height:4px;margin:0 auto 3px;background:currentColor}
  & .pm-strip b {display:grid;place-items:center;position:relative;width:32px;height:32px;border-radius:50%;font:600 16px/1 var(--iv-sans);box-shadow:inset 0 0 0 1px currentColor}
  & .pm-strip .pm-colour {width:37px}
  & .pm-scale .pm-colour {width:100%;max-width:30px}
  & .pm-scale .pm-colour,& .pm-strip .pm-colour {background:var(--jade);color:var(--udf-board);border-radius:0;box-shadow:none;
    clip-path:polygon(16% 0,84% 0,100% 50%,84% 100%,16% 100%,0 50%)}
  & .pm-scale button[data-heard] b,& .pm-strip b[data-heard=note] {background:#f6c069;color:#291907;box-shadow:none}
  & .pm-stage {container-type:inline-size}
  @container (max-width:310px) {
    & .pm-scale b {font-size:13px;letter-spacing:-.06em}
    & .pm-scale button {font-size:13px}
  }
  & .pm-strip b[data-heard=gap] {box-shadow:inset 0 0 0 2px currentColor;color:inherit;background:var(--udf-board);clip-path:none;border-radius:50%}
  & .pm-move {padding:10px 9px 5px;font-size:15px}
  & .pm-move b {font:650 21px/1.2 var(--iv-sans);color:var(--jade)}
  & .pm-strip {display:flex;align-items:center;text-align:center;padding:7px 4px 8px}
  & .pm-strip small {color:inherit;font-size:14px}
  & .pm-strip>small {padding-right:10px}
  & .pm-strip>span {display:grid;position:relative;justify-items:center;gap:5px;flex:1;isolation:isolate}
  & .pm-strip>span:before {content:"";position:absolute;left:0;right:0;top:16px;border-top:1px solid currentColor;opacity:.65;z-index:-1}
  & .pm-strip b {background:var(--udf-board)}
  & .pm-strip b:empty {visibility:hidden}
  & .pm-keys {margin-top:15px}
  & .pm-keys .iv-btn {min-width:0}
  & .pm-keys .iv-btn[data-k="mode-both"] {flex:1.3}
  & .pm-keys .iv-btn[data-k="mode-isolate"] {flex:.8}
  & .pm-keys .iv-btn[data-k="mode-gap"] {flex:1.2}
  & .pm-keys .iv-btn {min-height:48px;padding-inline:8px;flex:auto}
  & .is-tip {margin:16px 0 8px}
  & .pm-details p:not(.is-tip) {font-size:15px;margin:8px 0 12px}
  & .pm-transfer {border-top:1px solid var(--rule);padding:6px 0;justify-content:flex-start;gap:4px;flex-wrap:wrap}
  & .pm-transfer>span {font-size:14px;margin-right:auto}
  & .pm-transfer a {padding:0 7px;font-size:15px;min-height:44px}
  & summary {min-height:44px;cursor:pointer;padding:10px 0}
  & .pm-status {font-size:14px;color:var(--iv-muted)}
}
.iv[data-theme=dark] .iv-study.is-parallel {--pm-jade:#83dcbe}
@media(max-width:365px),(max-height:660px) {
  .iv .iv-study.is-parallel {
    & h1.iv-h {font-size:24px}
    & .pm-heading label {font-size:14px}
    & .pm-range {margin:1px 0 5px}
    & .pm-side {padding:0 0 2px}
    & .pm-title {margin:-4px 3px}
    & .pm-caption {padding:1px 3px}
    & .pm-axis {padding:2px 0 3px}
    & .pm-solo {font-size:14px}
    & .pm-title strong {font-size:21px}
    & .pm-strip b {font-size:14px;width:28px;height:28px}
    & .pm-strip>span:before {top:14px}
    & .pm-strip .pm-colour {width:34px}
    & .pm-move {font-size:14px;padding:7px 4px 3px}
    & .pm-move b {font-size:18px}
    & .pm-strip {padding:4px 2px}
    & .pm-strip small {font-size:13px}
    & .pm-keys {gap:4px;margin-top:6px}
    & .pm-keys .iv-btn {padding-inline:5px;font-size:14px}
  }
}
.iv .pm-passage {
  & .pm-heading {margin-bottom:14px}
  & .pm-section {padding:5px;font-weight:600}
  & .pm-bars {display:grid;grid-template-columns:repeat(4,1fr);padding:0 0 7px}
  & .pm-bars>span {display:grid;justify-items:center;gap:3px;padding:6px 0;border-top:1px solid var(--rule)}
  & .pm-bars small {font-size:13px;color:inherit}
  & .pm-bars strong {font:600 25px/1.15 "Newsreader",Georgia,serif}
  & .pm-bars b {height:26px;color:var(--jade);font-size:17px}
  & .pm-bars .pm-mark {background:color-mix(in srgb,var(--jade) 10%,transparent)}
  & .pm-bars .is-selected {box-shadow:inset 0 -3px var(--jade)}
  & .pm-bars .is-playing {background:var(--press-ink);color:var(--udf-board)}
  & .pm-bars .is-playing b {color:inherit}
  & .pm-position {margin:0 0 18px}
  & h2 {border-top:1px solid var(--rule);font-size:18px;padding-top:12px}
  & .pm-links {display:flex;gap:8px}
  & .pm-links a {min-height:46px;flex:1}
}
@media(min-width:680px) and (max-height:520px) {
  .iv .iv-study.is-parallel {
    display:grid;grid-template-columns:minmax(0,1fr) minmax(288px,1.17fr);
    max-width:900px;column-gap:16px;align-items:center;
    & .is-top {grid-column:1;grid-row:1;margin:0}
    & .is-paper {grid-column:2;grid-row:1/5;padding:3px 8px;align-self:start}
    & .pm-heading {grid-column:1;grid-row:2;margin:0}
    & .pm-heading .iv-mbtn {min-height:44px;height:44px;padding-block:0}
    & h1.iv-h {font-size:24px;margin:0}
    & .pm-range {grid-column:1;grid-row:3;margin:0;border:0;gap:5px}
    & .pm-keys {grid-column:1;grid-row:4;margin:0;gap:5px}
    & .pm-keys .iv-btn {font-size:14px;min-height:44px;padding-inline:4px}
    & .pm-details {grid-column:1/-1;display:grid;grid-template-columns:1fr 1.17fr;column-gap:20px}
    & .pm-details .is-tip {font-size:18px;margin-top:8px}
    &:not(.pm-passage) .is-paper {padding:1px 8px}
    & .pm-side {padding:0}
    & .pm-title {height:25px;margin:0 4px}
    & .pm-title strong {font-size:19px}
    & .pm-caption {padding:0 3px;font-size:13px}
    & .pm-axis {padding:1px 0}
    & .pm-axis span:before {display:none}
    & .pm-solo {min-height:25px;font-size:14px}
    & .pm-strip b {width:24px;height:24px;font-size:14px}
    & .pm-strip .pm-colour {width:32px}
    & .pm-move {padding:3px 5px 0}
    & .pm-strip {padding:2px}
    & .pm-strip>span {gap:1px}
    & .pm-strip>span:before {top:12px}
    & .pm-bars>span {padding:3px 0;gap:0}
    & .pm-bars strong {font-size:21px}
    & .pm-bars b {height:21px}
    & .pm-bars {padding:0}
    & .pm-section {padding:0}
    &.pm-passage .pm-keys {grid-row:3}
    &.pm-passage .is-tip {grid-row:4;grid-column:1;font-size:17px;margin:2px 0}
  }
}

@media(max-height:680px) and (max-width:679px), (max-height:380px) {
  .iv .iv-study.is-parallel:not(.pm-passage) {
    & .pm-heading .iv-mbtn {min-height:44px;height:44px;padding-block:0}
    & .pm-title {height:25px;margin:0 3px}
    & .pm-solo {min-height:25px}
    & .pm-caption {padding:0 3px;font-size:13px}
    & .pm-axis span:before {display:none}
    & .pm-axis {padding:1px 0}
    & .pm-stage {display:grid;grid-template-columns:auto minmax(0,1fr)}
    & .pm-stage>:is(.pm-caption,.pm-side,.pm-axis) {grid-column:1/-1}
    & .pm-move {display:grid;text-align:center;padding:0 5px 0 0;gap:0;align-content:center}
    & .pm-move span {line-height:1.1;font-size:12px;max-width:81px}
    & .pm-move b {font-size:15px}
    & .pm-range {margin:0}
    & .pm-side {padding:0}
    & .pm-keys {margin-top:4px}
    & .pm-strip {padding:1px 0}
    & .pm-strip small {font-size:12px}
    & .pm-strip>span small {white-space:nowrap}
    & .pm-strip>span {gap:1px}
    & .pm-strip>small {padding-right:3px}
    & .pm-strip b {width:24px;height:24px;font-size:14px}
    & .pm-strip .pm-colour {width:30px}
    & .pm-strip>span:before {top:12px}
    & .pm-keys .iv-btn {min-height:44px}
    & .is-paper {padding:2px 7px}
  }
}
@media(min-width:680px) and (max-height:380px) {
  .iv .iv-study.is-parallel:not(.pm-passage) {
    & .pm-title {height:24px}
    & .pm-solo {min-height:24px}
    & .is-paper {margin-top:-6px}
  }
}
`;
  document.head.append(style);
}
