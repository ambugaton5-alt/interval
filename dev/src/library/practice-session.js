// One optional session. The band plays here, on the same song Jam opens.
// Jam saves a new song only on request. The address holds the whole choice.
"use strict";
window.IVStudy = function ({l, W, Be, ivTools, ivPinButton}) {
  // Every step has its own sound. The second line says what that sound is.
  const steps = [
    ["compare","Compare","F · Fm","Press Play loop, then A♭. One finger drops one fret and F turns into Fm."],
    ["repeat","With the band","C · Am · F · Fm","Join on F. Lower A one fret for Fm, then land on G as C returns."],
    ["transfer","Another song","Clear Morning","Start on A over Am. Try both endings and listen for the pull back to C."]
  ];
  const owner = "Major to minor";
  // What the player last chose. Every address draws a new page, so keep it here
  // until the app reloads.
  const kept = window.IVStudy.kept ||= {bandOut:false,clickOut:false,gap:false,held:"C",neck:"call"};
  function plan(query) {
    // Hiding the line has its own address. It is the same step on the page.
    const open = query.step === "improvise";
    const [at,label,,words] = steps.find(([id])=>id === (open ? "repeat" : query.step)) || steps[0];
    const transfer = at === "transfer", original = transfer && query.ending === "major";
    const tempo = transfer ? 92 : 76;
    const title = transfer ? "Clear Morning" : owner;
    const names = transfer ? ["C","G","Am",original ? "F" : "Fm"] : ["C","Am","F","Fm"];
    const bars = transfer ? "I V vi " + (original ? "IV" : "iv") : "I vi IV iv";
    const step = open ? "improvise" : at, params = "step=" + step + (original ? "&ending=major" : "");
    return {step,at,label,tip:open ? "Leave a little space before G and try a different rhythm each time." : words,
      open,transfer,original,tempo,title,names,bars,href:"#/library/practice?" + params,jam:"#/jam?study=major-minor&" + params};
  }
  function tip(api,p) {
    if (!p.open) return p.tip;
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
  // Every study opens under the same bar. Back leaves Practice for the page the
  // player came from.
  const practice = "#/library/practice";
  function topBar(api,step,back = api.visit.outside(practice) || {label:"Library",href:"#/library"}) {
    const row = l("nav",{class:"iv-itabs","aria-label":"Practice"},window.IVHost.studies.map(s=>
      l("a",{"data-k":"study-"+(s.step || "minor"),href:s.href,title:s.hint,"aria-current":s.step===step ? "page" : null},s.name)));
    // Five names are wider than a phone.
    requestAnimationFrame(()=>{
      const on = row.querySelector("[aria-current]");
      row.scrollLeft = on.offsetLeft-(row.clientWidth-on.offsetWidth)/2;
    });
    // On a phone in the room the five names take the page's own row of tabs.
    const room = window.IVRoom;
    if (room?.on && !room.desk) return void queueMicrotask(()=>api.setLocalNav("library",row));
    return l("div",{class:"is-top"},W({k:"lib-back",label:back.label,icon:"back",kind:"is-small is-quiet",href:back.href}),row,ivPinButton());
  }
  // The key that moves on sits in one place. After the last step it opens the
  // next study, and Start over goes back to the beginning of this one.
  function onward(step,{next,again}) {
    const {studies} = window.IVHost;
    next ||= studies[(studies.findIndex(s=>s.step===step)+1)%studies.length];
    return [W({k:"study-on",label:"Next · "+next.name,href:next.href,onClick:next.onClick}),
      again ? W({k:"study-again",label:"Start over",kind:"is-quiet",...again}) : null];
  }
  // Same page, new address. The pin follows it.
  function readdress(href) {
    history.replaceState(history.state,"",href);
    window.IVStand?.mountPagePin();
  }
  // The main key says what pressing it will do next. It goes quiet while it
  // plays, because the transport has a Stop as well.
  const mainKey = (k,label,onClick) => {
    const key = W({k,label,icon:"play",kind:"is-primary",onClick});
    key.dataset.main = "";
    return key;
  };
  function face(key,text,icon) {
    const t = key.querySelector(".iv-btn-t");
    t.textContent = text;
    t.previousElementSibling.replaceWith(Be(icon));
    key.classList.toggle("is-primary",icon==="play");
  }
  // The choice beside a play key.
  function twoWay(k,label,options,get,set) {
    const el = l("div",{class:"is-choice"});
    const draw = () => el.replaceChildren(window.IVHost.segmented({k,label,value:get(),
      options:options.map(([value,label])=>({value,label})),
      onChange(value) {
        if (value===get()) return;
        set(value);
        draw();
        el.querySelector("[aria-checked=true]").focus();
      }}));
    draw();
    return el;
  }
  const link = (key, label, href, active) => l("a",{"data-k":key,href,"aria-current":active ? "step" : null},label);
  const twoLines = (name,note) => [l("strong",null,name),l("small",null,note)];
  const stepRow = (...items) => l("nav",{class:"is-steps","aria-label":"Practice steps"},items);
  const more = (title,...lines) => l("details",null,l("summary",null,title),lines.map(line=>l("p",null,line)));
  const text = x => x?.textContent ?? (Array.isArray(x) ? x.map(text).join("") : x || "");
  // All five studies are this page. The sheet and the words change with what is
  // sounding. The keys at the foot of the sheet stay where they are.
  function studyPage(api,step,{kind="",back,title,sub,side,row,keys,foot}) {
    const sheet = l("div",{class:"is-sheet"}), words = l("div",{class:"is-words"});
    const el = l("section",{class:"iv-study "+kind,"aria-label":"Practice"},topBar(api,step,back),
      l("div",{class:"is-heading"},l("div",null,l("h1",{class:"iv-h"},title),sub && l("span",null,sub)),side),row,
      l("div",{class:"is-work"},paper(sheet,l("div",{class:"is-sounds"},keys)),
        l("div",{class:"is-notes"},words,l("div",{class:"is-foot-row"},foot))));
    // The room's bottom bar plays this study with the study's own key.
    if (api.room?.on) requestAnimationFrame(() => el.isConnected && api.room.setStudy({el,title:text(title),sub:text(sub)}));
    return {el,sheet,words};
  }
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
      // Compare's inset print takes the color of the sheet it lies on.
      box.append(l("span",{class:"iv-cmp-grip"},print));
      box.dataset.midis = fig.dataset.midis;
      if (play) box.setAttribute("aria-label",fig.getAttribute("aria-label"));
      if (api.context.get().capo) box.append(l("small",null,fig.dataset.shape+" shape"));
    }
    return box;
  }
  function paper(...content) {
    return l("div",{class:"is-paper"},content);
  }
  // Jam can continue under a reading. Only an explicit switch may replace it.
  const switchMusic = (api,name) => !api.audio.current()?.carryJam ||
    window.confirm("Stop the band and switch to "+name+"?");
  const jamLink = (api,name,href) => W({k:"study-jam",label:"Open in Jam",href,kind:"is-quiet",onClick:e=>{
    if (!e.button && !e.ctrlKey && !e.shiftKey && !e.metaKey && !e.altKey && !switchMusic(api,name)) e.preventDefault();
  }});

  // One take of the band inside Practice. Cancel, Stop, the transport and
  // leaving all end the same task, so a late load can never start to sound.
  function bandPlayer(api) {
    let run, raf;
    function clear(task) {
      if (run!==task) return;
      run = null;
      cancelAnimationFrame(raf);
      const B = window.IntervalBand;
      if (task.starting || B.previewing===task.id) B.stop();
      task.end(task.failed);
    }
    function stop() {
      if (!run) return;
      const task = run;
      if (api.audio.current()?.owner===task.owner) api.audio.stopAll();
      clear(task);
    }
    // find(B) picks the track once the catalogue is in. paint() gets ready,
    // then each beat of the count, then each beat of each bar.
    async function play({id,owner,label,find,paint,end}) {
      stop();
      const B = window.IntervalBand, task = run = {id,owner,end};
      try {
        B.unlock(false);
        await B.ensureTracksV2();
        if (run!==task) return;
        const part = find(B);
        if (!part || B.playing || B.isLoading() || api.audio.isPlaying() || !api.context.prefs().sound) throw Error();
        task.starting = true;
        api.audio.adopt({owner,label,place:"library",beats:4,beat:-1,href:location.hash,tempo:part.tempo},()=>clear(task));
        const ok = await B.previewTrack(part.track,part.options);
        if (run!==task) return;
        task.starting = false;
        if (!ok) throw Error();
        paint({ready:true});
        // A study's own loop is one guitar. Bring the band down to meet it, so
        // going from one to the other needs no reach for the volume.
        const {song:playing} = B.current();
        playing.master *= .65;
        B.transport.configure(playing);
        let mark, beat, hush = part.hush;
        const tick = () => {
          if (run!==task) return;
          if (B.previewing!==id || api.audio.current()?.owner!==owner) return stop();
          const pos = B.position(), heard = pos?.mark && pos.mark===B.soundingMarks()[pos.bar];
          if ((pos?.counting || heard) && (mark!==pos.mark || beat!==pos.beat)) {
            mark = pos.mark;
            beat = pos.beat;
            if (heard && hush) {
              // The arranger clicks through a rest. Keep the count-in, then
              // leave those bars truly empty.
              hush = false;
              const {song} = B.current();
              song.clickVol = 0;
              B.transport.configure(song);
            }
            const t = B.transport;
            paint({ready:true,beat,...(heard && {bar:pos.bar,round:t.arr.marks.includes(mark) ? t.cycle : t.cycle-1})});
            api.audio.update({beat});
          }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch {
        if (run!==task) return;
        task.failed = true;
        stop();
      }
    }
    return {play,stop,running:()=>!!run};
  }

  // Every mark is drawn from the app's marker table: a square for home, a
  // diamond for the chord's root, a hexagon for the note that moves.
  function mark(el,look,name) {
    el.className = look;
    el.dataset.mark = "";
    const {path,homeCue} = window.IntervalMarks, is = c => el.classList.contains(c);
    const root = is("is-root"), size = root ? 13.5 : 15;
    const shape = root ? "diamond" : is("is-moved") ? "hex" : is("is-home") ? "square" : "circle";
    el.innerHTML = '<svg viewBox="-20 -20 40 40" aria-hidden="true"><path class="is-ring" d="'+path(shape,size,4)+'"/><path d="'+path(shape,size)+'"/>'+
      (root && is("is-home") ? '<path class="is-cue" d="'+homeCue(size+1)+'"/>' : '')+'</svg>';
    el.append(l("span",null,name));
    return el;
  }
  // Frets run along the neck with the thin string on top. A ring is next.
  function neckWindow(inst,left) {
    const el = l("div",{class:"is-five-grid",role:"img"}), {single,double} = inst.inlays;
    function draw({lo,hi=lo+4,row=0,rows=inst.strings,home=0,root,tone,notes,next=[],gone=[],look,name}) {
      const frets = Array.from({length:hi-lo+1},(_,i)=>left ? hi-i : lo+i), board = [];
      for (let s=row+rows-1;s>=row;s--) {
        board.push(l("small",null,(inst.strings-s)+" "+pcName(inst.open[s]%12)));
        for (const f of frets) {
          const here = c => c.s===s && c.f===f, n = notes.find(here), future = next.find(here), c = n || future;
          const role = !n || !tone(n) ? "scale" : n.midi%12===root ? "root" : "tone";
          const face = c && mark(l("b",{dataset:{midi:c.midi,fret:f,string:inst.strings-s},title:name(c)+", string "+(inst.strings-s)+", fret "+f}),
            ["is-"+role,n && c.midi%12===home && "is-home",c && look?.(c,!n)].filter(Boolean).join(" "),name(c));
          if (future) face.dataset.next = name(c);
          board.push(l("div",{class:(inst.playable(s,f) ? "is-wire" : "is-missing")+(gone.some(here) ? " is-gone" : "")},face || null));
        }
      }
      board.push(l("span"),...frets.map(f=>l("small",{class:"is-fret"+(double.includes(f) ? " is-dot is-double" : single.includes(f) ? " is-dot" : "")},String(f))));
      el.style.setProperty("--frets",frets.length);
      el.style.setProperty("--rows",rows);
      el.replaceChildren(...board);
    }
    return {el,draw};
  }
  // The notes of each bar's chord in one place on the neck. On the last
  // beat, ring what the next bar starts with.
  function barNeck(api,inst,{lo,hi,row,rows,home,chords,spell,notes,next,look}) {
    const grid = neckWindow(inst,api.context.get().hand==="left"), name = n=>spell(n.midi);
    let drawn;
    return {el:grid.el,update(bar,beat) {
      const ahead = beat===3 ? (bar+1)%chords.length : null, key = bar+"/"+ahead;
      if (drawn===key) return;
      drawn = key;
      const chord = chords[bar], here = notes(bar);
      grid.draw({lo,hi,row,rows,home,root:chord.root,tone:n=>chord.tones.includes(n.midi%12),notes:here,
        next:ahead==null ? [] : next(ahead),look:look && ((n,coming)=>look(coming ? ahead : bar,n)),name});
      grid.el.setAttribute("aria-label",chord.name+". "+here.map(n=>name(n)+", string "+(inst.strings-n.s)+", fret "+n.f).join(". "));
    }};
  }
  // Every note of the bar's chord inside five frets.
  function windowOf(inst,lo) {
    const cells = [];
    for (let s=0;s<inst.strings;s++) for (let f=lo;f<=lo+4;f++) if (inst.playable(s,f)) cells.push({s,f,midi:inst.pitch(s,f)});
    return cells;
  }
  // The chords in a row. At rest each one can be pressed to hear it.
  function chordRow(names,k,press) {
    const el = l("div",{class:"is-form","aria-label":"Chords",style:"--bars:"+names.length},names.map((name,i)=>press ?
      l("button",{type:"button","data-k":k+"-bar-"+i,"aria-label":"Hear "+sayNote(name),onclick:e=>press(i,e.currentTarget)},name) : l("span",null,name)));
    return {el,mark:bar=>Array.from(el.children).forEach((cell,i)=>cell.classList.toggle("active",i===bar))};
  }

  // The same things in every study. The form and the neck go on the sheet, this
  // bar and the next with their beats go beside it.
  function bandStage(s) {
    const {chords,gap} = s, count = chords.length;
    const out = bar => kept.bandOut && bar%(gap.play+gap.rest)>=gap.play;
    const card = () => {
      const label = l("small"), name = l("strong"), beats = [1,2,3,4].map(n=>l("div",null,l("b",null,n)));
      return {label,name,beats,el:l("div",{class:"is-bar"},l("div",null,label,name),l("div",{class:"is-beats"},beats))};
    };
    const now = card(), next = card(), form = chordRow(chords.map(c=>c.name));
    const tip = l("p",{class:"is-tip"},kept.bandOut ? "The dashed bars are yours. Keep counting until the band comes back." : s.tip);
    function fill(card,label,name,bar,silent) {
      const call = bar==null ? [] : s.call(bar);
      card.label.textContent = label;
      card.name.textContent = name;
      card.el.classList.toggle("is-out",silent);
      card.beats.forEach((cell,i)=>cell.replaceChildren(cell.firstChild,
        ...call.filter(([at])=>Math.floor(at)===i).map(([at,note])=>l("strong",{style:"--late:"+at%1},note))));
    }
    let last;
    function paint(state=last) {
      last = state;
      const {bar,beat=-1,round=0} = state, live = bar!=null, at = live ? round*count+bar : -1;
      const silent = live && out(at), coming = live && out(at+1), after = live ? (bar+1)%count : 0;
      fill(now,live ? silent ? "Now · band out" : "Now" : beat<0 ? "Loading" : "Count-in",
        live ? chords[bar].name : beat<0 ? "…" : beat+1,bar,silent);
      fill(next,coming ? "Next · band out" : silent ? "Next · band back" : "Next",chords[after].name,after,coming);
      now.beats.forEach((cell,i)=>cell.classList.toggle("active",i===beat));
      form.mark(bar);
      Array.from(form.el.children).forEach((cell,i)=>cell.classList.toggle("is-out",out(round*count+i)));
      s.neck.update(live ? bar : 0,live ? beat : -1);
    }
    return {sheet:[form.el,s.neck.el].flat(),words:[l("div",{class:"is-now"},now.el,next.el),tip],paint};
  }

  function barsOf(B,{song,index=0}) {
    const {theory} = B.mods, home = theory.tonicPc(song.key);
    return {home,spell:midi=>theory.spellDegree(midi-home,song.key),chords:song.sections[index].chords.map(([c])=>({
      name:theory.chordName(c,song.key),root:(home+c.root)%12,tones:theory.chordPcs(c,song.key)}))};
  }
  // Play with band. One key starts and stops it. rest() puts the study's own
  // sheet and words back.
  function playAlong(api,{owner,place,study,rest}) {
    const player = bandPlayer(api);
    const key = mainKey("study-band","Play with band",()=>player.running() ? player.stop() : start());
    let stage, left, again;
    function live(on) {
      const {el} = place();
      el.classList.toggle("is-live",on);
      // A phone folds the headings away, so the sheet moves up under the thumb.
      if (on && matchMedia("(max-width:740px),(max-height:520px)").matches) el.scrollIntoView();
    }
    function start() {
      if (player.running()) {
        // A new take on the open stage must not flash the study behind it.
        again = true;
        player.stop();
        again = false;
      } else {
        if (!api.context.prefs().sound) return api.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});
        if (!switchMusic(api,owner)) return;
        if (api.audio.isPlaying()) api.audio.stopAll(60);
        face(key,"Cancel","stop");
      }
      const s = {gap:{play:4,rest:2},...study()};
      player.play({id:"practice",owner,label:s.label,
        find(B) {
          const part = s.part(B);
          if (!part) return;
          const {song,index=0} = part, bars = barsOf(B,part), {sheet,words} = place();
          stage = bandStage({...s,...s.stage(bars),chords:bars.chords});
          sheet.replaceChildren(...stage.sheet);
          words.replaceChildren(...stage.words);
          live(true);
          stage.paint({});
          if (kept.bandOut) song.practice = {gaps:true,gapSpec:s.gap};
          return {track:{id:"practice",song},tempo:song.tempo,hush:kept.bandOut,
            options:{sectionIndex:index,countIn:true,responseState:part.response}};
        },
        paint(state) {
          face(key,"Stop","stop");
          stage.paint(state);
        },
        end(failed) {
          if (left || again) return;
          stage = null;
          face(key,"Play with band","play");
          live(false);
          rest();
          if (failed) api.receipt({text:"The band couldn’t load",detail:"Choose Play with band to try again."});
        }});
    }
    const restart = () => player.running() && start();
    return {key,restart,stop:player.stop,running:player.running,
      out:twoWay("study-out","Band",[["in","Band stays"],["out","Band drops out"]],()=>kept.bandOut ? "out" : "in",value=>{
        kept.bandOut = value==="out";
        restart();
      }),
      repaint:()=>stage?.paint(),
      leave() { left = true; player.stop(); }
    };
  }

  // Practice and its Jam preview resolve this same step. The section, chord
  // names and changes come from the catalogue.
  const shuffleSteps = [
    ["ear","Ear","Hold C or C♯","Press Play loop and keep C going. Then press C♯ and hear which chord objects.",
      "C rubs against the C♯ in A7. On D7, C is the seventh. Try singing C through both chords."],
    ["neck","Neck","","Find A and C in two octaves. Play the call in each. Two notes move as D7 arrives. C♯ slips down to C, and G to F♯.",
      "Try frets 5 and 8 on the thin E. For the lower pair, play fret 7 on string 4 and fret 5 on string 3. On A7 the third and seventh are C♯ and G. On D7 they are F♯ and C."],
    ["time","Time","Long, short","Mute the strings and pick the rhythm. Leave beat four empty. Try it again with the last A ringing into the next bar.",
      "Count one-trip-let, two-trip-let. The C comes on the last syllable of two, just before the A on three."],
    ["music","Music","Texas Shuffle","Play A–C–A where it is printed. The same three notes work when D7 arrives in bar five.",
      "Listen for F♯ over D7. If the band loses you, leave a bar empty and come back on D7 in bar five. In Jam, Short replies answers you when input is on."],
    ["transfer","Another song","Long V Blues","Same A–C–A, but D7 makes you wait until bar five."]
  ];
  function shufflePlan(query) {
    const index = Math.max(0,shuffleSteps.findIndex(s=>s[0]===query.part));
    const [part,label,,tip,hint] = shuffleSteps[index];
    const transfer = part === "transfer", tempo = Number(query.tempo) === 84 ? 84 : 114;
    const href = (id=part,bpm=tempo)=>"#/library/practice?step=shuffle&part="+id+"&tempo="+bpm;
    const jam = "#/jam?study=shuffle&part="+part+"&tempo="+tempo;
    return {part,index,label,tip,hint,tempo,transfer,href,jam,title:transfer ? "Long V Blues" : "Texas Shuffle",
      track:transfer ? "v2:long-v-blues" : "v2:blues-shuffle",section:transfer?"opening":"easy"};
  }
  // The call sits on the highest string that has an A with its C three frets
  // up. It is printed over A7 and D7, which both hold that A. E7 stays open.
  const shuffleOwner = "Quick change";
  const shuffleCall = [[0,"A"],[5/3,"C"],[2,"A"]];
  const callOver = (chords,bar) => bar%2===0 && chords[bar].tones.includes(9);
  const shuffleChords = [
    {name:"A7",root:9,tones:[9,1,4,7],midis:[45,52,55,61]},
    {name:"D7",root:2,tones:[2,6,9,0],midis:[50,57,60,66]}
  ];
  function shufflePlace(inst) {
    let start;
    for (let s=inst.strings-1;s>=0 && !start;s--) for (let f=Math.max(inst.capo,inst.starts[s]);f+4<=inst.frets && !start;f++) {
      if (inst.pitch(s,f)%12===9 && inst.playable(s,f) && inst.playable(s,f+3)) start = {s,f};
    }
    const lo = start?.f ?? inst.capo, cells = windowOf(inst,lo);
    return {lo,cells,called:start ? [start.f,start.f+3].map(f=>cells.find(n=>n.s===start.s && n.f===f)) : []};
  }
  // A7 under one hand, with A at the bottom. For D7 the A stays and the
  // other two slip down a fret. A tuning without that grip keeps the moves.
  function shuffleGrip({cells}) {
    const on = pc => cells.filter(n=>n.midi%12===pc), below = n => cells.find(c=>c.s===n.s && c.f===n.f-1);
    const span = list => Math.max(...list)-Math.min(...list);
    const thirds = on(1).filter(below), sevenths = on(7).filter(below);
    let grip, cost = Infinity;
    for (const a of on(9)) for (const third of thirds) for (const seventh of sevenths) {
      const notes = [a,third,seventh], strings = notes.map(n=>n.s);
      if (new Set(strings).size<3) continue;
      const score = span(strings)*10+span([...notes,below(third),below(seventh)].map(n=>n.f))+
        (a.midi<Math.min(third.midi,seventh.midi) ? 0 : 5)-Math.min(...strings)/10;
      if (score<cost) { grip = notes; cost = score; }
    }
    grip ||= [...thirds,...sevenths];
    return [grip,grip.map(n=>n.midi%12===9 ? n : below(n))];
  }
  const shuffleTrack = (B,p) => B.lessonTrack(p.track,p.section,{key:"A",tempo:p.tempo});
  function shuffleStudy(api,p) {
    const inst = instrument(api), {lo,cells,called} = shufflePlace(inst);
    return {label:p.title,tip:p.tip,
      part(B) {
        const found = shuffleTrack(B,p);
        // The lesson's own response, as Jam opens it. The full band plays.
        return found && {...found,response:{lesson:true,fullBand:true,choice:{mode:"responsive",space:1,variation:2,turn:2}}};
      },
      stage({chords,home,spell}) {
        const calls = bar => callOver(chords,bar);
        return {call:bar=>calls(bar) ? shuffleCall : [],
          neck:barNeck(api,inst,{lo,home,chords,spell,
            notes:bar=>cells.filter(n=>chords[bar].tones.includes(n.midi%12) || calls(bar) && called.includes(n)),
            look:(bar,n)=>calls(bar) && (called.includes(n) ? "is-held" : "is-quiet"),
            next:bar=>calls(bar) ? called.slice(0,1) : []})};
      }};
  }

  // Everything a step can sound goes through here, one thing at a time. The
  // key that started it stops it, and so does the transport.
  function pageSound(api,owner,p) {
    let live;
    const stop = () => { if (api.audio.current()?.owner===owner) api.audio.stopAll(60); };
    function start(key,begin,rest) {
      const repeat = live?.key===key;
      stop();
      if (repeat) return;
      if (!api.context.prefs().sound) return api.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});
      if (!switchMusic(api,owner)) return;
      const text = key.querySelector(".iv-btn-t"), label = text?.textContent, main = key.matches(".is-primary"), task = live = {key};
      if (main) face(key,"Stop","stop");
      else if (text) text.textContent = "Stop";
      begin({owner,place:"library",href:location.hash,onDone:()=>{
        if (live===task) live = null;
        if (main) face(key,label,"play");
        else if (text) text.textContent = label;
        rest?.();
      }});
    }
    return {stop,running:key=>key ? live?.key===key : !!live,
      loop:(key,{per=1,steps,onStep,rest})=>start(key,common=>api.audio.startTransport({...common,label:()=>p.label,
        beatsPerBar:4,stepsPerBeat:per,tempo:()=>p.tempo,steps,onStep}),rest),
      score:(key,notes,{countIn,onStep,rest}={})=>start(key,common=>api.audio.playScore(notes,{...common,label:p.label,
        tempo:p.tempo,exact:true,countIn,onStep}),rest)};
  }
  // Long, short. The middle of every beat is left open.
  const shufflePulse = (q,vel) => q%3===1 ? [] : [{drum:"hat",vel:q%3 ? vel*.7 : vel}];
  const loopKey = (k,onClick) => mainKey(k,"Play loop",onClick);
  // A row of keys on the sheet. One of them is held.
  const holdKey = (k,label,onclick,...content) => l("button",{type:"button",role:"radio","data-k":k,"aria-label":label,onclick},content);
  const holdOnly = (keys,i) => keys.forEach((key,j)=>key.setAttribute("aria-checked",String(i===j)));

  // Ear. One note stays while the two chords change under it.
  const heldNotes = {
    "C♯":{midi:73,up:4,over:["the third","rubs against C"]},
    C:{midi:72,up:3,over:["rubs against C♯","the seventh"]}
  };
  function shuffleEar(api,p,sound) {
    const inst = instrument(api), [start] = shufflePlace(inst).called;
    const bars = chordRow(["A7","D7"],"shuffle",(bar,key)=>sound.score(key,[{at:0,len:3.8,midis:voices(bar),roll:.018}],
      {onStep:()=>paint(bar,kept.held),rest}));
    const voices = bar => [...shuffleChords[bar].midis,heldNotes[kept.held].midi];
    // Each cell says what the note does there once it has been heard.
    const rows = Object.entries(heldNotes).map(([name,{midi,up,over}])=>{
      const cells = over.map(()=>l("span",{class:"is-over"},l("b"),l("small")));
      const el = holdKey("shuffle-hold-"+(name==="C" ? "c" : "sharp"),
        "Hold "+name+(start ? ", string "+(inst.strings-start.s)+", fret "+(start.f+up) : ""),()=>hold(name),
        l("span",{class:"is-key"},l("strong",null,name),l("small",null,start ? atFret(start.f+up) : "")),cells);
      return {name,midi,over,cells,el};
    });
    let fresh, due, seen = -1, heard;
    function draw() {
      holdOnly(rows.map(row=>row.el),rows.findIndex(row=>row.name===kept.held));
      bars.mark(seen);
      for (const row of rows) row.cells.forEach((cell,i)=>{
        const on = i===seen && row.name===heard;
        mark(cell.firstChild,(shuffleChords[i].tones.includes(row.midi%12) ? "is-tone" : "is-scale")+
          (row.name===kept.held ? "" : " is-quiet")+(on ? " sounding" : ""),row.name);
        if (on) cell.lastChild.textContent = row.over[i];
      });
    }
    function paint(bar,held) {
      seen = bar;
      heard = held;
      draw();
    }
    function hold(name) {
      kept.held = name;
      draw();
      // The next beat takes the new note up. With nothing playing, sound it now.
      fresh = true;
      if (!sound.running()) api.audio.audition(heldNotes[name].midi);
    }
    const rest = () => paint(-1);
    const play = loopKey("shuffle-loop",()=>{
      let held;
      sound.loop(play,{rest,
        steps(bar,beat) {
          // Struck again on three, because a high note fades before the bar is out.
          if (beat%2 && !fresh) return [];
          fresh = false;
          due = kept.held;
          return [{midis:voices(bar%2),vel:beat ? .85 : 1}];
        },
        onStep(bar) {
          held = due || held;
          due = null;
          paint(bar%2,held);
        }});
    });
    draw();
    return {play,keys:[play],body:[l("div",{class:"shuffle-ear"},l("small",null,start ? "String "+(inst.strings-start.s) : ""),bars.el,
      l("div",{class:"shuffle-held",role:"radiogroup","aria-label":"Held note"},rows.map(r=>r.el)))]};
  }

  // Neck. The call in both octaves, or the two notes that move into D7.
  function shuffleNeck(api,p,sound,say) {
    const inst = instrument(api), place = shufflePlace(inst), grips = shuffleGrip(place);
    const row = Math.max(0,Math.min(inst.strings-4,...grips[0].map(n=>n.s)));
    const pairs = place.cells.filter(n=>n.s>=row && [9,0].includes(n.midi%12));
    // The call again on lower strings, when this window holds an octave below.
    const lower = place.called.map(n=>pairs.find(c=>c.midi===n.midi-12));
    const octaves = [place.called,lower].filter(pair=>pair.length && pair.every(Boolean));
    const holder = l("div");
    let neck, current = 0;
    const same = (a,b) => a.s===b.s && a.f===b.f;
    const light = cells => holder.querySelectorAll("b").forEach(b=>b.classList.toggle("sounding",
      cells.some(n=>+b.dataset.fret===n.f && +b.dataset.string===inst.strings-n.s)));
    const still = () => kept.neck==="call";
    function show(bar,beat) {
      current = bar;
      bars.mark(bar);
      neck.update(bar,beat);
    }
    // At rest the rings show where each finger goes.
    const rest = () => { show(current,3); light([]); };
    const chord = bar => [shuffleChords[bar].midis[0],...grips[bar].map(n=>n.midi)];
    const bars = chordRow(["A7","D7"],"shuffle",(bar,key)=>sound.score(key,[{at:0,len:3.8,midis:chord(bar),roll:.018}],
      {onStep:()=>{ show(bar,3); if (!still()) light(grips[bar]); },rest}));
    const play = loopKey("shuffle-loop",()=>sound.loop(play,{per:3,rest,
      steps(bar,q) {
        if (!bar) return q%3 ? [] : [{drum:q ? "click" : "accent",vel:.7}];
        return [...shufflePulse(q,.7),...q%6 ? [] : [{midis:chord((bar-1)%2),vel:q ? .8 : 1}]];
      },
      onStep(bar,q) {
        if (q%3) return;
        show(bar ? (bar-1)%2 : 0,bar ? q/3 : -1);
        light(bar && !(q%6) && !still() ? grips[(bar-1)%2] : []);
      }}));
    const call = W({k:"shuffle-hear",label:"Hear call",onClick:()=>{
      // Bar one is the A7 bar.
      sound.score(call,octaves.flatMap((pair,i)=>callScore(pair.map(n=>n.midi),i*4).map((n,j)=>
        n.midi ? {...n,str:pair[j%2].s%6,cell:pair[j%2]} : n)),{countIn:4,rest,onStep:e=>{ show(0,3); light(e.cell ? [e.cell] : []); }});
    }});
    function draw() {
      // The call's own key leaves with it, so the call stops too.
      if (sound.running(call)) sound.stop();
      call.hidden = !still() || !octaves.length;
      neck = barNeck(api,inst,{lo:place.lo,row,rows:inst.strings-row,home:9,chords:shuffleChords,spell:midi=>pcName(midi%12),
        notes:bar=>still() ? pairs : grips[bar],
        next:bar=>still() ? [] : grips[bar].filter((n,i)=>!same(n,grips[1-bar][i]))});
      holder.replaceChildren(neck.el);
      show(current,3);
      say(still() ? p.tip.slice(0,p.tip.indexOf(" Two notes")) : p.tip.slice(p.tip.indexOf("Two notes")));
    }
    const view = twoWay("shuffle-neck","On the neck",[["call","The call"],["change","The change"]],()=>kept.neck,value=>{
      kept.neck = value;
      draw();
    });
    draw();
    return {play,keys:[play,view,call],body:[bars.el,holder]};
  }

  // A repeated pitch is a second attack, not a member of a pitch set.
  const callScore = ([a,c],from=0) => [{at:0,len:.75,midi:a},{at:5/3,len:.28,midi:c},{at:2,len:.8,midi:a},{at:3,len:1}]
    .map(n=>({...n,at:from+n.at,vel:.95}));

  // Time. The click can leave two bars out of every four.
  function shuffleTime(api,p,sound,say) {
    const out = bar => kept.clickOut && bar%4>1;
    const bars = chordRow([1,2,3,4].map(n=>"Bar "+n)), slots = Array.from({length:12},(_,q)=>l("div",null,
      q%3 ? l("small",null,q%3===1 ? "trip" : "let") : l("b",null,q/3+1)));
    const strokes = shuffleCall.map(([at,name])=>{
      const el = l("i"), q = Math.round(at*3);
      slots[q].append(el);
      return {el,q,name};
    });
    slots[9].append(l("em",null,"Rest"));
    const line = l("div",{class:"shuffle-line",role:"img","aria-label":"A on one, C on the last triplet of two, A on three, rest on four"},slots);
    function paint(bar,q,note) {
      bars.mark(bar);
      line.classList.toggle("is-out",bar>=0 && out(bar));
      slots.forEach((slot,i)=>slot.classList.toggle("active",i===q));
      for (const stroke of strokes) mark(stroke.el,"is-tone"+(note && stroke.q===q ? " sounding" : ""),stroke.name);
    }
    const rest = () => paint(-1,-1);
    const play = loopKey("shuffle-loop",()=>sound.loop(play,{per:3,rest,
      steps:(bar,q)=>out(bar) ? [] : [...shufflePulse(q,.9),...q%3 ? [] : [{drum:q ? "click" : "accent",vel:.8}]],
      onStep:(bar,q)=>paint(bar%4,q)}));
    const call = W({k:"shuffle-hear",label:"Hear call",onClick:()=>sound.score(call,callScore([69,72]),
      {countIn:4,rest,onStep:e=>paint(-1,Math.round(e.at*3),e.midi)})});
    function draw() {
      Array.from(bars.el.children).forEach((cell,i)=>{
        cell.classList.toggle("is-out",out(i));
        cell.textContent = out(i) ? "Just you" : "Bar "+(i+1);
      });
      say(kept.clickOut ? "The dashed bars are yours. Keep picking until the click comes back." : p.tip);
    }
    const click = twoWay("shuffle-click","Click",[["in","Click stays"],["out","Click drops out"]],()=>kept.clickOut ? "out" : "in",value=>{
      kept.clickOut = value==="out";
      draw();
    });
    draw();
    rest();
    return {play,keys:[play,click,call],body:[bars.el,line]};
  }

  // Four bars to a line. Each has a chord and, when there is one, a note about it.
  const barChart = (label,cells) => l("ol",{class:"is-chart","aria-label":label},cells);
  // Music and Another song. The whole chorus, with the bars the call goes over
  // and, in the second song, the bars that changed.
  function shuffleForm(p) {
    const cells = Array.from({length:12},(_,i)=>l("li",null,l("small",null,i+1))), B = window.IntervalBand;
    const chordsOf = plan => barsOf(B,shuffleTrack(B,plan)).chords;
    B?.ensureTracksV2().then(()=>{
      if (!shuffleTrack(B,p)) return;
      const chords = chordsOf(p), before = p.transfer && chordsOf(shufflePlan({part:"music"}));
      chords.forEach((chord,i)=>{
        const was = before && before[i].name!==chord.name;
        cells[i].classList.toggle("is-changed",!!was);
        cells[i].append(l("strong",null,chord.name),was ? l("span",null,"was "+before[i].name) :
          callOver(chords,i) ? l("span",null,"A–C–A") : "");
      });
    });
    return barChart(p.title+", 12 bars",cells);
  }

  function mountShuffle(view,api,query) {
    const p = shufflePlan(query), take = {label:p.title,tempo:p.tempo}, sound = pageSound(api,shuffleOwner,take);
    const context = api.context.get(), next = shuffleSteps[p.index+1];
    const standard = instrument(api).family === "guitar" && context.tuning === "standard" && !context.capo;
    const hint = p.part==="neck" && !standard ?
      "Find A on your instrument. C is three frets higher on the same string. Find the pair on another string." : p.hint;
    const {lo} = shufflePlace(instrument(api)), notes = {neck:"Frets "+lo+"–"+(lo+4)};
    const tip = l("p",{class:"is-tip"},p.tip), say = text => { tip.textContent = text; };
    const band = playAlong(api,{owner:shuffleOwner,place:()=>page,study:()=>shuffleStudy(api,p),rest});
    const step = {ear:shuffleEar,neck:shuffleNeck,time:shuffleTime}[p.part]?.(api,p,sound,say);
    if (step) take.label = p.label;
    const {play,body,keys} = step || {play:band.key,body:[shuffleForm(p)],keys:[band.key,band.out]};
    // A new tempo is a new address. Take the loop or the band along.
    const tempos = l("nav",{class:"shuffle-tempo","aria-label":"Tempo"},[84,114].map(n=>{
      const el = link("shuffle-bpm-"+n,n+" bpm",p.href(p.part,n),n===p.tempo);
      el.addEventListener("click",e=>{ kept.carry = !e.ctrlKey && !e.shiftKey && !e.metaKey && n!==p.tempo && (sound.running(play) || band.running()); });
      return el;
    }));
    const page = studyPage(api,"shuffle",{title:shuffleOwner,sub:"A · "+p.tempo+" bpm · 4/4",side:l("div",{class:"iv-row"},
        W({k:"shuffle-lesson",label:"Read the lesson",href:"#/library/FS02?s=quick-change",kind:"is-quiet"}),tempos),keys,
      row:stepRow(shuffleSteps.map(([id,name,note])=>link("shuffle-"+id,twoLines(name,notes[id] || note),p.href(id),id===p.part))),
      foot:[onward("shuffle",next ? {next:{name:next[1],href:p.href(next[0])}} : {again:{href:p.href("ear")}}),
        !step && jamLink(api,shuffleOwner,p.jam)]});
    function rest() {
      page.sheet.replaceChildren(...body);
      page.words.replaceChildren(...[tip,hint && more("Hint",hint)].filter(Boolean));
    }
    rest();
    view.replaceChildren(page.el);
    if (kept.carry) play.click();
    kept.carry = false;
    const key = setup(api);
    let leave = () => { unsubscribe(); band.leave(); sound.stop(); };
    // Another tuning needs its own chords and call.
    const unsubscribe = api.context.subscribe(()=>{
      if (key === setup(api)) return;
      leave();
      leave = mountShuffle(view,api,query);
    });
    return () => leave();
  }
  // Compare. The loop strums one chord. Moving one finger is what changes it.
  function minorCompare(api,p,sound) {
    const symbols = ["F","Fm"], boxes = symbols.map((symbol,i)=>chart(api,symbol,i ? "Minor" : "Major",()=>hold(i)));
    const grips = boxes.map(pitches), line = named(melody(instrument(api),grips));
    const voice = i => grips[i].length ? grips[i].filter(Boolean) : line.length ? [line[i].midi] : [];
    boxes.forEach((box,i)=>{ if (line[i]) moved(box,line[i]); });
    const keys = ["A","A♭"].map((name,i)=>{
      const n = line[i], dot = l("b");
      mark(dot,"is-moved",name);
      return holdKey("minor-"+(i ? "flat" : "natural"),n ? describe(n) : sayNote(name),()=>hold(i),dot,
        l("small",null,n ? "String "+n.string+" · "+atFret(n.f) : "The third of "+symbols[i]));
    });
    let held = 0, due;
    function show(on) {
      holdOnly(keys,held);
      [...boxes,...keys].forEach((el,i)=>el.classList.toggle("sounding",i%2===on));
    }
    function shine(i) {
      const print = boxes[i].querySelector(".fw-chart");
      if (print) window.IntervalLight?.strumChart(print,false,.8,.6,18);
    }
    function hold(i) {
      held = i;
      show();
      // The next strum takes it up. With nothing playing, sound it now.
      if (sound.running() || !voice(i).length) return;
      api.audio.audition(voice(i),{src:"chord"});
      shine(i);
    }
    const play = loopKey("study-loop",()=>sound.loop(play,{rest:()=>show(),
      steps(bar,beat) {
        due = held;
        return [{midis:voice(due),vel:[1,.8,.95,.8][beat],dur:1.4}];
      },
      onStep() { show(due); shine(due); }}));
    play.disabled = !voice(0).length || !voice(1).length;
    show();
    return {keys:[play],body:[l("div",{class:"is-pair"},boxes),
      l("div",{class:"is-switch",role:"radiogroup","aria-label":"The note that moves"},keys)]};
  }
  // The chart prints the moving third with the hexagon it has on the neck.
  function moved(box,{s,midi}) {
    if (pitches(box)[s]!==midi) return;
    const el = box.querySelector('.udf-n[data-id="s'+s+'"]'), shape = el?.querySelector(".udf-n-shape");
    if (!shape) return;
    el.classList.add("is-moved");
    shape.setAttribute("d",window.IntervalMarks.path("hex",+shape.dataset.radius));
  }

  function mount(view, api, query) {
    if (query.step==="shuffle") return mountShuffle(view,api,query);
    if (query.step==="modes") return mountModes(view,api,query);
    if (query.step==="position") return mountFive(view,api,query);
    if (query.step==="one") return mountOne(view,api,query);
    let p = plan(query), key = setup(api), page, body;
    const take = {label:"F · Fm",tempo:p.tempo}, sound = pageSound(api,owner,take);
    const band = playAlong(api,{owner,place:()=>page,study:()=>minorStudy(api,p),rest});
    const jam = jamLink(api,p.title,p.jam);
    // The same page with the line shown or hidden, or with the other ending.
    function turn(next) {
      p = plan(next);
      jam.href = p.jam;
      readdress(p.href);
      if (band.running()) band.restart();
      else rest();
    }
    const change = p.transfer ?
      twoWay("study-ending","Last chord",[["major","Ends on F"],["minor","Ends on Fm"]],()=>p.original ? "major" : "minor",ending=>turn({step:"transfer",ending})) :
      twoWay("study-show","The line",[["line","Show line"],["open","Hide line"]],()=>p.open ? "open" : "line",value=>turn({step:value==="open" ? "improvise" : "repeat"}));
    // At rest the band's own form and neck wait on the first chord.
    function waiting() {
      const s = minorStudy(api,p), {chords,home,spell} = barsOf(window.IntervalBand,s.part());
      const {neck,chord} = s.stage({chords,home,spell});
      const row = chordRow(p.names,"study",i=>{
        row.mark(i);
        neck.update(i,-1);
        api.audio.audition(chord(i),{src:"chord"});
      });
      row.mark(0);
      neck.update(0,-1);
      return [row.el,neck.el];
    }
    function rest() {
      page.sheet.replaceChildren(...body || waiting());
      page.words.replaceChildren(l("p",{class:"is-tip"},tip(api,p)),more("Minor iv",
        "Play F and sing A. Keep singing as you change to Fm and let your voice slip down to A♭. That one note is the third of the chord, and it tells your ear whether the chord is major or minor.",
        "In C major, F is the fourth chord. Fm comes from C minor, so musicians call it a borrowed chord. Let A♭ fall one more fret to G and you’re already playing a note of C."));
    }
    function draw() {
      const compare = p.at==="compare" && minorCompare(api,p,sound);
      const next = steps[steps.findIndex(([id])=>id===p.at)+1];
      body = compare?.body;
      page = studyPage(api,"",{title:p.title,sub:"C major · "+p.tempo+" bpm · 4/4",
        keys:compare?.keys || [band.key,change,band.out],
        row:stepRow(steps.map(([id,name,note])=>link("study-"+id,twoLines(name,note),practice+"?step="+id,p.at===id))),
        foot:[onward("",next ? {next:{name:next[1],href:practice+"?step="+next[0]}} : {again:{href:practice}}),!compare && jam]});
      rest();
      view.replaceChildren(page.el);
    }
    draw();
    const unsubscribe = api.context.subscribe(()=>{
      if (key === setup(api)) return;
      key = setup(api); band.stop(); sound.stop(); draw();
    });
    return () => { unsubscribe(); band.leave(); sound.stop(); };
  }
  // The band for a written study. Jam opens this same song.
  function studySong({name,bars,tempo,style,open,key="C",scale="major"}) {
    const B = window.IntervalBand, tokens = bars.split(" ");
    const song = B.loopSong({tonic:window.IVHost.parseNote(key).sp,scale,tempo,meter:{n:4,d:4},bars:tokens,
      style,players:B.defaultBand(style),preview:true,title:name});
    const section = song.sections[0];
    section.bars = tokens.length;
    section.chords = section.chords.slice(0,tokens.length);
    section.energy = 2;
    song.edited = true;
    // Both practice charts use the same piano for the written guide.
    Object.assign(song.band.keys,{on:true,voice:"piano",part:"comp"});
    song.spice = 0;
    // Leave the guitar part open when the player takes a chorus.
    if (open) song.band.gtr.on = false;
    delete song.master;
    return song;
  }
  // The shapes laid along the neck. The line's own note is large and the rest
  // of the chord steps back, so the ear and the eye follow one finger.
  function minorStudy(api,p) {
    const jam = preview({step:p.step,ending:p.original ? "major" : ""});
    return {label:p.transfer ? p.title : p.names.join(" · "),tip:tip(api,p),
      part:()=>({song:jam.song(),response:jam.response()}),
      stage({chords,home,spell}) {
        const inst = instrument(api);
        const grips = chords.map(c=>pitches(ivTools.grip(c.name,home,true))
          .flatMap((midi,s)=>midi ? [{s,f:midi-inst.midi[s],midi}] : []));
        const line = p.open ? [] : named(studyLine(api,p.names.slice(2),p.original),p.original);
        const frets = [...grips.flat(),...line].map(n=>n.f), lo = Math.max(inst.capo,Math.min(...frets,inst.frets-4)), hi = Math.max(lo+4,...frets);
        const now = bar => line.length ? inBar(line,bar) : undefined;
        // A line in another octave is drawn beside the chord.
        const notes = bar => [...grips[bar],...[now(bar)].filter(n=>n && !grips[bar].some(c=>sameCell(c,n)))];
        const falls = bar => bar>1 && !p.original;
        return {chord:bar=>grips[bar].map(n=>n.midi),call:bar=>now(bar) ? [[0,now(bar).name]] : [],
          neck:barNeck(api,inst,{lo,hi,home,chords,spell,notes,
            look:(bar,n)=>now(bar) && (!sameCell(now(bar),n) ? "is-quiet" : falls(bar) ? "is-held is-moved" : "is-held"),
            next:bar=>line.length ? [now(bar)].filter(Boolean) : grips[bar].filter(n=>!grips[(bar+3)%4].some(was=>sameCell(was,n)))})};
      }};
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
    return {routine:true,step:p.step,names:p.names,
      song:()=>studySong({name:p.transfer && !p.original ? "Clear Morning · Minor ending" : p.title,bars:p.bars,tempo:p.tempo,
        style:p.transfer ? "pop" : "neosoul",open:p.open}),
      response:()=>({study:true,choice:p.open ? {mode:"responsive"} : {mode:"steady",guide:true}}),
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
  const lenses = [["fixed","One scale","C pentatonic"],["line","Triad line","Three notes a chord"],["shift","Shift scales","C, F and G"]];
  // The one note a neighboring major pentatonic takes away from C's, and the
  // one it puts there.
  function scaleMove(parent) {
    const five = pc => [0,2,4,7,9].map(n=>(n+pc)%12), from = five(0), to = five(parent);
    return [from.find(n=>!to.includes(n)),to.find(n=>!from.includes(n))];
  }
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
      return {...path[i],fixed,shift,tone,root:ch.root,parent};
    });
  }

  function fivePanel(api,q,{sound,changed}={}) {
    const inst=instrument(api), left=api.context.get().hand==="left";
    // Jam has the band from the start. Practice hands the page to it and back.
    let live=!sound;
    const tap=(k,label,text,fn)=>l("button",{type:"button","data-k":"five-"+k,"aria-label":label,onclick:fn},text);
    // Moving the scale has nothing to show over C, so it opens on F.
    const look=id=>adjust({lens:id,...(id==="shift" && !live && q.bar<2 && {bar:2})});
    const choices=l("div",{class:sound?"is-steps":"is-lenses",role:"group","aria-label":"Note choices"},
      lenses.map(([id,name,note])=>tap(id,name,sound?twoLines(name,note):name,()=>look(id))));
    const track=sound ? chordRow(sweepNames,"five",i=>{
      adjust({bar:i});
      const {grips,line}=data[i];
      api.audio.audition((grips[0]||line).map(n=>n.midi),{src:"chord"});
    }).el : l("div",{class:"is-track","aria-label":"Chords"},sweepNames.map(name=>l("span",null,name)));
    const {el:grid,draw:drawGrid}=neckWindow(inst,left);
    const line=l("div",{class:"is-line"});
    const message=l("p",{class:"is-tip"});
    const lo=l("span"), rows=l("span");
    const prev=tap("lower","One fret lower",Be("minus"),()=>adjust({lo:q.lo-1}));
    const next=tap("higher","One fret higher",Be("plus"),()=>adjust({lo:q.lo+1}));
    const down=tap("down","Toward higher string numbers",Be("down"),()=>adjust({row:q.row-1}));
    const up=tap("up","Toward lower string numbers",Be("up"),()=>adjust({row:q.row+1}));
    const windowRow=l("div",{class:"is-five-window"},l("div",null,prev,lo,next),l("div",null,down,rows,up));
    const hear=sound && W({k:"five-hear",label:"Hear notes",onClick:()=>sound.score(hear,
      sequence.map(({midi,s},at)=>({at,len:.92,midi,str:s,vel:.95})))});
    const pulse=!sound && l("div",{class:"is-count","aria-label":"Beat"},[1,2,3,4].map(n=>l("span",null,n)));
    const flip=()=>adjust({hidden:!q.hidden});
    const hide=sound ? W({k:"five-hide",label:"Hide notes",onClick:flip}) : tap("hide","Hide notes","Hide notes",flip);
    let data,sequence,bar=live?0:q.bar,beat=-1,active=true;
    function adjust(patch) {
      if (!live) sound.stop();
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
      const name=n=>pcName(n.midi%12), chord=sweepNames[bar];
      const label=notes.length ? isLine ? notes.map(name).join(" → ") : pcName(parent)+" major pentatonic" : "";
      const place=n=>"string "+(inst.strings-n.s)+", fret "+n.f;
      const group=notes.reduce((a,n)=>{
        if(a.at(-1)?.s===n.s) a.at(-1).names.push(name(n));
        else a.push({s:n.s,names:[name(n)]});
        return a;
      },[]);
      const nextText=landing ? (sameCell(landing,notes.at(-1))?"Hold ":"Next ")+name(landing) : "";
      line.replaceChildren(l("strong",null,active ? q.hidden ? chord : label || "No line here" : "Count-in"),
        l("span",null,nextText || (active && notes.length ? isLine ? "One at a time" : notes.map(name).filter((x,i,a)=>a.indexOf(x)===i).length+" notes" : "")));
      const pair=["C and Am","F and Dm","G and Em"][Math.floor(bar/2)];
      const [was,now]=scaleMove(frame.parent), slides=was!=null &&
        pcName(was)+" moves "+((now-was+12)%12===1 ? "up" : "down")+" one fret to "+pcName(now)+" and the other four stay.";
      const arrival=slides && notes.findLast(n=>n.midi%12===now);
      message.textContent=!active ? "Listen for the first chord." : q.hidden ? "Play by ear. Show notes to bring the map back." :
        !notes.length ? "Try another string group or move one fret. The window stays where you put it." :
        isLine ? "Play "+group.map(g=>g.names.join(" and ")+" on string "+(inst.strings-g.s)).join(", then ")+". Leave beat four open." :
        q.lens==="fixed" ? slides ? "Try Shift scales. "+slides : "Keep C pentatonic under your hand. The filled notes belong to "+chord+"." :
        pair+" share this scale. "+(!slides ? live ? "The filled notes belong to "+chord+"." : "Press F and one note moves." :
          slides+(arrival ? " Find "+pcName(now)+" on "+place(arrival)+"." : ""));
      grid.setAttribute("aria-label",chord+". "+label+". "+(isLine?"Play one note at a time.":"")+" "+
        notes.map(n=>name(n)+", "+place(n)+(n.midi%12===frame.root?", root":frame.tone(n)?", chord tone":"")).join(". ")+
        (landing?". Next "+name(landing)+", "+place(landing):""));
      const shifted=q.lens==="shift" && slides && notes.length;
      drawGrid({lo:q.lo,row:q.row,rows:3,root:frame.root,tone:frame.tone,notes,next:landing ? [landing] : [],name,
        gone:shifted ? frame.fixed.filter(n=>n.midi%12===was) : [],look:n=>shifted && n.midi%12===now && "is-moved"});
      grid.setAttribute("aria-hidden",String(!!q.hidden));
      Array.from(track.children).forEach((n,i)=>{
        const selected=i===bar && active;
        n.classList.toggle("active",selected);
        if (sound) n.setAttribute("aria-pressed",String(selected));
      });
      Array.from(choices.children).forEach((n,i)=>n.setAttribute("aria-pressed",String(q.lens===lenses[i][0])));
      lo.textContent="Frets "+q.lo+"–"+(q.lo+4);
      rows.textContent="Strings "+(inst.strings-q.row)+"–"+(inst.strings-q.row-2);
      prev.disabled=q.lo<=inst.capo;
      next.disabled=q.lo+4>=inst.frets;
      down.disabled=q.row<=0;
      up.disabled=q.row+3>=inst.strings;
      const say=(key,text)=>{(key.querySelector(".iv-btn-t") || key).textContent=text;};
      if(hear){
        hear.disabled=!sequence.length;
        say(hear,isLine?"Hear line":"Hear notes");
      }
      say(hide,q.hidden?"Show notes":"Hide notes");
      hide.setAttribute("aria-label",hide.textContent);
    }
    // The band borrows the page. Whatever it hid comes back with the page.
    function play(on) {
      live=on;
      q.hidden=false;
      hear.hidden=on;
      hide.hidden=!on;
      bar=on?0:q.bar;
      beat=-1;
      draw();
    }
    if (sound) play(false);
    else draw();
    return {adjust,look,play,choices,track,message,windowRow,line,grid,hear,hide,art:!sound && paper(track,line,grid,l("div",{class:"is-foot"},pulse,hide)),
      call:n=>q.lens==="line" && !q.hidden ? data[n].line.map((c,i)=>[i,pcName(c.midi%12)]) : [],
      update(n,b,valid) {
        const repaint=bar!==n || active!==valid || (beat===3)!==(b===3);
        bar=n; beat=b; active=valid;
        if(repaint) draw();
        if(pulse) Array.from(pulse.children).forEach((el,i)=>el.classList.toggle("active",i===b));
      }};
  }

  function mountFive(view,api,query) {
    const q=fiveSettings(instrument(api),query), take={label:"",tempo:five.tempo}, sound=pageSound(api,five.title,take);
    let key=setup(api), page, parts;
    // The chosen window and note choice carry on while the band plays.
    const band=playAlong(api,{owner:five.title,place:()=>page,rest,study:()=>{
      const jam=previewFive(q);
      parts.play(true);
      return {label:take.label,gap:{play:6,rest:2},tip:"Stay in this window and let the chords come to you.",
        part:()=>({song:jam.song(),response:jam.response()}),
        stage:()=>({call:parts.call,neck:{el:[parts.line,parts.grid,parts.windowRow],update:(bar,beat)=>parts.update(bar,beat,true)}})};
    }});
    const jamHref=()=>"#/jam?study=major-minor&"+fiveParams(q), jam=jamLink(api,five.title,jamHref()), foot=l("div");
    // The window, the note choice and the bar are the address.
    function keep() {
      jam.href=jamHref();
      take.label="Frets "+q.lo+"–"+(q.lo+4);
      const next=lenses[lenses.findIndex(([id])=>id===q.lens)+1], focused=foot.contains(document.activeElement);
      foot.replaceChildren(...onward("position",next ? {next:{name:next[1],onClick:()=>parts.look(next[0])}} :
        {again:{onClick:()=>parts.adjust({lens:"fixed",bar:0})}}).filter(Boolean));
      if(focused) foot.firstChild.focus();
    }
    function rest() {
      parts.play(false);
      page.sheet.replaceChildren(parts.track,parts.line,parts.grid,parts.windowRow);
      page.words.replaceChildren(parts.message,more("Three ways to play",
        "Triad line gives you three notes of the chord, from low to high. Two notes can share a string. Play them in order and let the fourth beat breathe.",
        "One scale keeps C major pentatonic under your fingers. Shift scales changes the five notes every two bars. The hexagon is the note that moved. The diamond is the chord’s root when it’s in view."));
    }
    function draw(){
      Object.assign(q,fiveSettings(instrument(api),q));
      parts=fivePanel(api,q,{sound,changed(){ keep(); readdress(practice+"?"+fiveParams(q)); band.repaint(); }});
      page=studyPage(api,"position",{kind:"is-five",title:five.title,sub:"C major · "+five.tempo+" bpm · 4/4",row:parts.choices,
        keys:[band.key,band.out,parts.hear,parts.hide],foot:[foot,jam]});
      keep();
      rest();
      view.replaceChildren(page.el);
    }
    draw();
    const unsubscribe=api.context.subscribe(()=>{
      if(key===setup(api)) return;
      key=setup(api);band.stop();sound.stop();draw();
    });
    return ()=>{unsubscribe();band.leave();sound.stop();};
  }

  function previewFive(query) {
    return {routine:true,step:"position",names:sweepNames,
      song:()=>studySong({name:five.title,bars:sweep,tempo:five.tempo,style:"neosoul"}),
      response:()=>({study:true,choice:{mode:"steady",guide:false}}),
      showBand(draft,keep,discard) {
        const B=window.IntervalBand, api=window.interval.api;
        const q=draft.five ||= fiveSettings(instrument(api),query);
        Object.assign(q,fiveSettings(instrument(api),q));
        const back=W({k:"jam-return",label:"Practice",icon:"back",kind:"is-quiet",href:"#/library/practice?"+fiveParams(q)});
        const parts=fivePanel(api,q,{changed:()=>{back.href="#/library/practice?"+fiveParams(q);}});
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

  // Four beats of one mode over the home note. The pedal is a separate
  // backing voice. It never implies a finger on the neck.
  function parallelScore(pair,side) {
    if(pair.bed==null) return [];
    const pattern=[[0,.10,.64,.9],[1,.86,.52,.95],[2,1.50,1.05,1],[3,2.62,.42,.9],[4,3.15,.72,.95]];
    return [{at:0,len:3.93,end:3.93,midi:pair.bed,str:pair.bedString,vel:.85,side,pedal:true},
      ...pattern.map(([index,at,len,vel])=>{
        const cell=pair.sides[side].phrase[index];
        return {at,len,end:at+len,side,index,vel,midi:cell.midi,str:cell.voice,pos:{s:cell.s,f:cell.f}};
      })];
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
  const parallelPath=practice+"?step=modes";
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
    const take={tempo:78}, sound=pageSound(api,modeOwner,take);
    let sig=setup(api), model, neck, heads, side=0;
    const select=l("select",{"data-k":"mode-home","aria-label":"Home note",onchange:()=>choose(select.value,first)},
      roots.map(n=>l("option",{value:n,selected:n===home},n)));
    const slide=l("input",{type:"range",min:0,max:5,step:1,value:first,"data-k":"mode-range",
      "aria-label":"Parallel modes from brighter to darker",oninput:()=>choose(home,+slide.value)});
    const step=(label,by)=>l("button",{type:"button","data-k":"mode-"+label.toLowerCase(),
      onclick:()=>choose(home,first+by)},by<0?"‹ "+label:label+" ›");
    const brighter=step("Brighter",-1), darker=step("Darker",1);
    const line=l("div",{class:"is-line","aria-live":"polite"}), rulers=l("div",{class:"pm-rulers"}), tip=l("p",{class:"is-tip"});
    const why=l("details",null,l("summary",null,"Why these notes"),
      l("p",null,"Parallel modes share a home note. Move one step towards the darker end and just one of the seven notes drops by a semitone. Six stay the same."),
      rulers,l("p",null,"Each space is one semitone. Neighbors are a half step apart. With an empty space between them, they’re a whole step apart."));
    const songs=l("div",{class:"pm-songs"}), foot=l("div");
    const play=loopKey("mode-loop",()=>{
      const takes=[0,1].map(i=>parallelScore(model,i)), at=(bar,q)=>takes[bar%2].filter(n=>Math.round(n.at*2)===q);
      sound.loop(play,{per:2,rest,
        steps:(bar,q)=>at(bar,q).filter(n=>!(kept.gap && n.index===2)).map(({midi,vel,len})=>({midi,vel,dur:len*60/take.tempo})),
        onStep(bar,q) {
          if(!q) show(bar%2,kept.gap);
          for(const n of at(bar,q)) if(!n.pedal) light(kept.gap && n.index===2 ? null : n);
        }});
    });
    const gap=twoWay("mode-gap","The note that moves",[["hear","Hear it"],["gap","Leave a gap"]],()=>kept.gap ? "gap" : "hear",value=>{ kept.gap=value==="gap"; });
    const cue=comparisons.find(x=>x.id===query.cue && x.first===first && x.home===home &&
      [+query.bar-1,+query.bar-5].includes(x.bar));
    // A copied address from the Mode ruler still knows its way back.
    const back=cue ? {label:"Back to bar "+query.bar,href:barHref(cue,+query.bar-1)} :
      fromModes && !api.visit.outside(practice) ? {label:"Mode ruler",href:"#/fretboard/modes"} : undefined;
    const page=studyPage(api,"modes",{kind:"is-parallel",back,title:modeOwner,side:select,
      row:l("div",{class:"is-steps pm-range"},brighter,slide,darker),keys:[play,gap],foot:[foot]});
    page.words.append(tip,songs,why);
    view.replaceChildren(page.el);
    function rest(){ show(side); light(); }
    // Light the string that sounds. A gap stays unlit for the player to fill.
    function light(n){
      for(const b of page.sheet.querySelectorAll("b")) b.classList.toggle("sounding",
        !!n?.pos && +b.dataset.fret===n.pos.f && +b.dataset.midi===n.midi);
    }
    // The note this mode moves is filled. The other mode's note is an outline.
    function show(i,leave){
      side=i;
      heads.mark(i);
      const {sides,d}=model, [a,b]=sides, name=s=>s.notes[d].name, target=sides[i].phrase?.[2];
      const lead=l("strong",null,leave ? "Play "+name(sides[i]) : name(a)+" → "+name(b));
      lead.setAttribute("aria-label",leave ? "Play "+sayNote(name(sides[i])) : sayNote(name(a))+" to "+sayNote(name(b)));
      line.replaceChildren(lead,l("span",null,leave ? "String "+target.string+" · "+atFret(target.f) : "Lower the "+degreeNames[d]+" one fret"));
      if(!target) return;
      const cells=[a.phrase[0],a.phrase[1],a.phrase[2],b.phrase[2]].filter((n,j,all)=>all.findIndex(m=>sameCell(m,n))===j);
      const frets=cells.map(n=>n.f), rows=cells.map(n=>n.s), inst=instrument(api);
      const lo=Math.max(inst.capo,Math.min(...frets,inst.frets-4)), row=Math.min(...rows,inst.strings-4);
      const names=new Map([...a.phrase,...b.phrase].map(n=>[n.s+"/"+n.f,n.name]));
      neck.draw({lo,hi:Math.max(lo+4,...frets),row,rows:Math.max(4,Math.max(...rows)-row+1),home:a.notes[0].pc,
        tone:n=>!sameCell(n,sides[1-i].phrase[2]),notes:cells,next:leave ? [target] : [],
        look:n=>[a,b].some(s=>sameCell(n,s.phrase[2])) && "is-moved",name:n=>names.get(n.s+"/"+n.f)});
      neck.el.setAttribute("aria-label",home+" "+sides[i].name+". "+sides[i].phrase.slice(0,3).map(n=>sayNote(n.name)+", string "+n.string+", fret "+n.f).join(". "));
    }
    // A scale or one of its notes, on the rulers.
    function ruler(key,lane,degree){
      if(degree!=null) sound.stop();
      const dots=rulers.querySelectorAll('[data-side="'+lane+'"] button[data-degree]');
      sound.score(key,rulerScore(model,lane,degree),{
        onStep:ev=>{ if(ev.degree!=null) dots.forEach(dot=>dot.toggleAttribute("data-heard",+dot.dataset.degree===ev.degree)); },
        rest:()=>dots.forEach(dot=>dot.removeAttribute("data-heard"))});
    }
    function choose(root,i){
      if(i<0||i>5) return;
      const running=sound.running(play);
      sound.stop();
      home=root; first=i; side=0;
      readdress(pairHref(home,first)+(fromModes?"&from=modes":""));
      draw();
      if(running && !play.disabled) play.click();
    }
    function draw(){
      const inst=instrument(api);
      model=parallelPair(inst,home,first);
      const {sides,d,neighbour}=model, [a,b]=sides, valid=!!a.phrase, {contact}=model.ruler;
      take.label=home+" "+sides.map(s=>s.name).join(" · ");
      slide.value=String(first);
      slide.setAttribute("aria-valuetext",a.name+" and "+b.name);
      brighter.disabled=first===0; darker.disabled=first===5;
      heads=chordRow(sides.map(s=>home+" "+s.name),"mode",(i,key)=>valid &&
        sound.score(key,parallelScore(model,i),{rest,onStep:n=>{ if(n.pedal) show(i); else light(n); }}));
      neck=neckWindow(inst,api.context.get().hand==="left");
      page.sheet.replaceChildren(heads.el,line,valid ? neck.el :
        l("p",null,"No matching phrase in this range. Try another home note or tuning."));
      play.disabled=!valid;
      show(0);
      const mirrored=!!contact && api.context.get().hand==="left";
      const axis=Array.from({length:13},(_,n)=>l("span",null,String((contact?.f??0)+n)));
      const row=(s,i)=>{
        const notes=octaveNotes(s), positions=Array.from({length:13},()=>l("span",{"aria-hidden":"true"})), buttons=[];
        positions[sides[1-i].notes[d].semis].className="pm-ghost";
        for(const [j,n] of notes.entries()){
          const position=contact?"string "+contact.string+", "+atFret(contact.f+n.semis):n.semis+" semitones";
          const name=intervalNames[n.degree];
          const button=l("button",{type:"button",tabindex:j?-1:0,dataset:{degree:j},
            "aria-label":sayNote(n.name)+", "+name+", "+position,title:n.name+" · "+name+" · "+position,
            onclick:()=>ruler(button,i,j),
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
        const scale=W({k:"mode-scale-"+(i?"b":"a"),label:"Hear scale",kind:"is-quiet",onClick:()=>ruler(scale,i)});
        const steps=notes.slice(1).map((n,k)=>n.semis-notes[k].semis===1?"half":"whole");
        return l("div",{class:"pm-side",dataset:{side:i},role:"group","aria-label":sayNote(home)+" "+s.name,
          "aria-description":"Steps from home are "+steps.join(", ")},
          l("div",{class:"pm-title"},l("strong",null,home+" "+s.name),scale),
          l("div",{class:"pm-scale"},mirrored?positions.reverse():positions));
      };
      rulers.replaceChildren(l("div",{class:"pm-caption"},l("strong",null,contact?"String "+contact.string:"Intervals"),
        l("span",null,contact?"Frets "+contact.f+"–"+(contact.f+12):"Semitones from "+home)),row(a,0),row(b,1),
        l("div",{class:"pm-axis","aria-hidden":"true"},mirrored?axis.reverse():axis));
      const examples=comparisons.filter(x=>x.first===first && x.home===home);
      songs.replaceChildren(l("span",null,examples.length?"In a song":"Try in a song"),
        ...examples.length ? examples.map(x=>W({k:"mode-song-"+x.id,label:x.title,href:barHref(x,x.bar),kind:"is-quiet"})) :
        [W({k:"mode-try-e",label:"E Dorian and Aeolian",href:pairHref("E",3),kind:"is-quiet"})]);
      tip.textContent="Keep "+home+" ringing. From "+a.notes[neighbour].name+", reach for "+a.notes[d].name+" in "+a.name+" and "+b.notes[d].name+" in "+b.name+".";
      foot.replaceChildren(...onward("modes",{again:(home!=="E" || first!==3) && {href:parallelPath}}).filter(Boolean));
    }
    draw();
    const unsub=api.context.subscribe(()=>{
      if(sig===setup(api)) return;
      sig=setup(api);sound.stop();draw();
    });
    return ()=>{unsub();sound.stop();};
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
  // Eight bars of a song with the pair's note in two of them. The sheet holds
  // the chart at rest and the chord under your hand while the band plays.
  function mountPassage(view,api,ref,marker){
    const pair=()=>parallelPair(instrument(api),ref.home,ref.first), side=()=>pair().sides[ref.side];
    const {d,sides}=pair(), target=sides[ref.side].notes[d], toPair=pairHref(ref.home,ref.first), marked=bar=>bar%4===ref.bar;
    if(marker!==ref.bar+4) marker=ref.bar;
    const chart=barChart(ref.title+", "+ref.section+", 8 bars",Array.from({length:8},(_,i)=>
      l("li",{class:(marked(i)?"is-changed":"")+(i===marker?" is-selected":""),dataset:{bar:i+1}},l("small",null,i+1),
        l("strong",null,ref.chords[i%4]),marked(i) ? l("span",null,target.name) : "")));
    const line=target.name+" is the "+(ref.id==="kite-string"?"third of E":ref.id==="county-line"?"root of C":
      ref.id==="porch-light"?(ref.bar===1?"root of G":"third of A"):ref.id==="green-line"?"third of A":"minor third of Am")+".";
    const tip=line+" Play it on beat one of bars "+(ref.bar+1)+" and "+(ref.bar+5)+".";
    const band=playAlong(api,{owner:modeOwner,place:()=>page,rest,study:()=>({label:ref.title,tip,
      part(B) {
        const pick=passageTrack(B,ref,sides[ref.side]);
        if(!pick) return;
        const song=B.buildTrackV2Song(pick.track);
        return {song,index:pick.sectionIndex,response:song.jamResponse};
      },
      stage({chords,home,spell}) {
        const inst=instrument(api), {phrase}=side(), held=phrase?.[2];
        const lo=Math.max(inst.capo,Math.min(inst.frets-4,...phrase ? phrase.map(n=>n.f) : [inst.capo])), cells=windowOf(inst,lo);
        return {call:bar=>marked(bar) ? [[0,target.name]] : [],
          neck:barNeck(api,inst,{lo,home,chords,spell,notes:bar=>cells.filter(n=>chords[bar].tones.includes(n.midi%12)),
            look:(bar,n)=>held && marked(bar) && (sameCell(n,held) ? "is-held is-moved" : "is-quiet"),
            next:bar=>held && marked(bar) ? [held] : []})};
      }})});
    const page=studyPage(api,"modes",{kind:"is-parallel pm-passage",back:{label:modeOwner,href:toPair},title:ref.title,sub:ref.home+" "+sides[ref.side].name+" · 4/4",
      row:stepRow(comparisons.filter(x=>x.first===ref.first && x.home===ref.home).map(x=>link("mode-song-"+x.id,
        twoLines(x.title,x.home+" "+sides[x.side].name),barHref(x,x.bar),x===ref))),
      keys:[band.key,band.out],foot:[ref.bar,ref.bar+4].map(i=>W({k:"passage-cue-"+(i+1),label:"Compare bar "+(i+1),
        kind:"is-quiet",href:toPair+"&cue="+ref.id+"&bar="+(i+1)}))});
    function rest(){
      page.sheet.replaceChildren(chart);
      page.words.replaceChildren(l("p",{class:"is-tip"},tip));
    }
    rest();
    view.replaceChildren(page.el);
    let sig=setup(api);
    const off=api.context.subscribe(()=>{
      if(setup(api)===sig) return;
      sig=setup(api);
      band.stop();
    });
    return ()=>{off();band.leave();};
  }

  // One note. The fret stays put, the band moves the chords, and the note's
  // job is whatever its distance from the chord's root makes it.
  const oneOwner = "One note", onePath = practice+"?step=one";
  const oneLoops = [
    ["seven","Seven chords","Ballad","I IV vii° iii vi ii V I",84,"major"],
    ["four","Four chords","Pop","vi IV I V",96,"major"],
    ["three","Three chords","Jazz","ii7 V7 Imaj7 Imaj7",104,"major"],
    ["two","Two chords","Funk","i7 IV7",96,"Dorian"]
  ].map(([id,name,feel,bars,tempo,mode])=>({id,name,feel,bars,style:feel.toLowerCase(),tempo,mode,scale:mode.toLowerCase()}));
  const jobs = {
    "1":["Settles","The chord is built on it."],
    "♭3":["Darkens","This note makes the chord minor."],
    "3":["Sweetens","This note makes the chord major."],
    "♭5":["Unsettles","It sits halfway between one {root} and the next."],
    "5":["Steadies","It backs up the {root} in the bass."],
    "♭7":["Leans down","Two frets under {root}, and it tends to sink."],
    "7":["Leans up","One fret under {root}, close enough to climb."],
    "2":["Floats","Two frets above {root}, just outside the chord."],
    "4":["Hovers","Not in the chord, and not in the way."],
    "♯4":["Brightens","One fret under {fifth}, and it keeps its edge."],
    "♭6":["Deepens","Four frets under {root}, just outside the chord."],
    "6":["Warms","Two frets above {fifth}, just outside the chord."]
  };
  function jobOf({root,tones},pc,spell) {
    const above = tone => (pc-tone+12)%12, inside = tones.includes(pc);
    const step = ["1","♭2","2","♭3","3","4",inside ? "♭5" : "♯4","5","♭6","6","♭7","7"][above(root)];
    // Over a triad the count stays inside the octave. A seventh chord already
    // stacks past it, so the same notes are its 9, 11 and 13.
    const degree = tones.length>3 && !inside ? step.replace(/[246]$/,n=>+n+7) : step;
    const under = inside ? [] : tones.filter(tone=>above(tone)===1);
    const [verb,why] = under.length ? ["Rubs","One fret above "+spell(under[0])+". Slide down a fret and it fits."] :
      // A flat fifth is what names this chord, so its third only darkens it.
      step==="♭3" && above(tones[2])===9 ? ["Darkens","Three frets above {root}, the dark third."] : jobs[step];
    return {degree,inside,verb,why:why.replace("{root}",spell(root)).replace("{fifth}",spell(tones[2]))};
  }
  function oneModel(B,key,id) {
    const loop = oneLoops.find(l=>l.id===id), song = studySong({...loop,key,open:true}), bars = barsOf(B,{song});
    return {loop,song,...bars,notes:B.mods.theory.MODES[loop.scale].steps.map(n=>({pc:(bars.home+n)%12,name:bars.spell(bars.home+n)}))};
  }
  // Five frets that hold the whole scale. Your note goes on the thinnest string
  // that has it and each chord's root on the thickest.
  function onePlace(inst,notes,chords) {
    let best;
    for (let lo=inst.capo; lo+4<=inst.frets; lo++) {
      const cells = [];
      for (let s=0;s<inst.strings;s++) for (let f=lo;f<lo+5;f++) if (inst.playable(s,f)) cells.push({s,f,midi:inst.pitch(s,f)});
      const at = pc => cells.filter(n=>n.midi%12===pc);
      const picks = notes.map(n=>at(n.pc).at(-1)), rank = picks.filter(n=>!n).length*20+Math.abs(lo-5);
      if (!best || rank<best.rank) best = {rank,lo,picks,roots:chords.map(c=>at(c.root)[0])};
    }
    return best;
  }
  // The recorded strings sit up to twelve decibels apart from one stretch of the
  // range to the next. [top note, level in dB] evens out the one you hold.
  const bowLevels = [[38,-38],[41,-42],[45,-32],[48,-34],[60,-38],[64,-41],[70,-37],[74,-30],[Infinity,-40]];

  function mountOne(view,api,query) {
    const B = window.IntervalBand, player = bandPlayer(api);
    const one = kept.one ||= {key:"G",loop:"seven",note:2,hold:true,heard:{}};
    const flat = name => name?.replace("b","♭").replace("#","♯");
    if (homes.includes(flat(query.key))) one.key = flat(query.key);
    if (oneLoops.some(l=>l.id===query.loop)) one.loop = query.loop;
    const take = {}, sound = pageSound(api,oneOwner,take);
    // at is the bar on show. live is true from the first beat of the count, and
    // lit while the app itself sounds your note.
    let model, place, cells, bars, at = -1, live = false, lit = false, bowed, wait;
    const keys = l("div");
    const loops = l("nav",{class:"is-steps","aria-label":"Chords"},oneLoops.map(o=>l("button",{type:"button","data-k":"one-loop-"+o.id,
      onclick:()=>o.id!==one.loop && change({loop:o.id})},twoLines(o.name,o.feel+" · "+o.tempo+" bpm"))));
    const line = l("div",{class:"one-line"}), neck = l("div"), lead = l("small"), big = l("strong"), why = l("p"), tip = l("p",{class:"is-tip"});
    const play = mainKey("one-play","Play with band",toggle);
    const hold = twoWay("one-hold","Your note",[["on","Hold it for me"],["off","Band only"]],()=>one.hold ? "on" : "off",value=>{
      one.hold = value==="on";
      bow();
      show();
    });
    const heard = note => one.heard[one.loop+"/"+note] ||= [];
    const foot = onward("one",{again:{title:"Clear the numbers and listen again",onClick:()=>change({heard:{}})}});

    // The line, the neck and the words say one thing, so they change together.
    function show() {
      const {chords,notes,home,spell} = model, {pc,name} = notes[one.note], {s,f} = place.picks[one.note];
      const chord = chords[at], job = chord && jobOf(chord,pc,spell);
      if (chord) heard(one.note)[at] = true;
      const look = job => (!job ? "is-tone" : job.degree==="1" ? "is-root" : job.inside ? "is-tone" : "is-scale")+(pc===home ? " is-home" : "");
      bars.forEach((bar,i)=>{
        const known = heard(one.note)[i] && jobOf(chords[i],pc,spell);
        bar.el.classList.toggle("active",i===at);
        mark(bar.bead,known ? look(known)+(i===at && lit ? " sounding" : "") : "is-scale",known ? known.degree : name);
        bar.verb.textContent = known ? known.verb : "";
      });
      cells.forEach(({el,cell,note})=>{
        const mine = note===one.note, root = chord && cell===place.roots[at];
        mark(el,mine ? "is-held "+look(job)+(lit ? " sounding" : "") : root ? "is-root"+(chord.root===home ? " is-home" : "") :
          note==null ? "is-off" : "is-scale is-quiet"+(notes[note].pc===home ? " is-home" : ""),spell(cell.midi));
        if (note!=null) {
          el.setAttribute("aria-checked",String(mine));
          el.tabIndex = mine ? 0 : -1;
        }
      });
      lead.textContent = job ? name+" is the" : wait || "Your note";
      big.textContent = job ? job.degree+" of "+chord.name : name;
      why.replaceChildren(...job ? [l("b",null,job.verb+"."),job.why] :
        ["One finger on string "+(model.inst.strings-s)+(f ? ", fret "+f : ", open")+". Keep picking it while the chords change."]);
      tip.textContent = chords.every((_,i)=>heard(one.note)[i]) ? another() : player.running() ?
        "Press another note. The band keeps going." : "Press a chord to hear it on its own with "+name+".";
      foot[1].hidden = !Object.values(one.heard).some(bars=>bars.length);
    }
    // The next thing worth trying is the nearest note not yet heard here.
    function another() {
      const {notes,chords,spell,inst} = model, {picks} = place, from = picks[one.note];
      const [next] = notes.map((_,i)=>i).filter(i=>i!==one.note && !chords.every((_,b)=>heard(i)[b]))
        .sort((a,b)=>Math.abs(picks[a].midi-from.midi)-Math.abs(picks[b].midi-from.midi) || picks[b].midi-picks[a].midi);
      if (next==null) return "Keep your note and change the company. Try "+oneLoops[(oneLoops.indexOf(model.loop)+1)%oneLoops.length].name+".";
      const {pc,name} = notes[next], to = picks[next], by = to.f-from.f, fret = Math.abs(by);
      const over = chords.find(c=>jobOf(c,pc,spell).verb==="Rubs") || chords.find(c=>!c.tones.includes(pc)) || chords[0];
      return (to.s===from.s ? "Slide "+(by>0 ? "up " : "down ")+["","one fret","two frets","three frets","four frets"][fret]+" to "+name :
        "Now try "+name+" on string "+(inst.strings-to.s)+(to.f ? ", fret "+to.f : ", open"))+". Listen for it over "+over.name+".";
    }
    // The strings hold your note through every change. Changing it leaves the band alone.
    function bow() {
      const midi = one.hold && live ? place.picks[one.note].midi : undefined;
      if (midi===bowed) return;
      const t = B.transport, f = t.scheduleFrame(), list = [];
      if (bowed) list.push({inst:"synth",k:"off",n:bowed,f});
      if (midi) list.push({inst:"synth",k:"on",n:midi,v:.5,lv:.45,art:"sus",atk:.12,f,
        g:10**((-30-bowLevels.find(([top])=>midi<=top)[1])/20)});
      t.post({type:"events",gen:t.gen,list});
      bowed = midi;
      lit = !!midi;
    }
    function begin() {
      const {song} = model;
      at = -1;
      face(play,"Cancel","stop");
      wait = "Loading";
      show();
      player.play({id:"practice",owner:oneOwner,label:take.label,
        find:()=>({track:{id:"practice",song},tempo:song.tempo,options:{sectionIndex:0,countIn:true}}),
        paint({beat,bar=-1}) {
          face(play,"Stop","stop");
          if (beat==null) return;
          // Your note sounds alone through the count, then the first chord arrives under it.
          live = true;
          bow();
          wait = "Count-in · "+(beat+1);
          at = bar;
          show();
        },
        end(failed) {
          bowed = wait = undefined;
          live = lit = false;
          face(play,"Play with band","play");
          show();
          if (failed) api.receipt({text:"The band couldn’t load",detail:"Choose Play with band to try again."});
        }});
    }
    function toggle() {
      if (player.running()) return player.stop();
      if (!api.context.prefs().sound) return api.receipt({text:"Sound is off",detail:"Turn sound on in the volume controls."});
      if (!switchMusic(api,oneOwner)) return;
      if (api.audio.isPlaying()) api.audio.stopAll(60);
      begin();
    }
    // One chord on its own, then your note a beat later.
    function hear(i,key) {
      const {root,tones} = model.chords[i], {s,midi} = place.picks[one.note], up = (from,pc) => from+(pc-from%12+12)%12;
      player.stop();
      sound.score(key,[{at:0,len:3.8,midis:[up(40,root),...tones.map(pc=>up(52,pc))],roll:.018},{at:1,len:2.8,midi,str:s%6}],{
        onStep(e) {
          if (!e.midi) return;
          at = i;
          lit = true;
          show();
        },
        rest() { lit = false; show(); }});
    }
    function pick(i,focus) {
      const same = i===one.note;
      one.note = i;
      if (!same) address();
      if (player.running()) bow();
      else {
        // Both share an owner, so only stop a chord when the band is not playing.
        sound.stop();
        if (!same) at = -1;
        api.audio.audition(place.picks[i].midi);
      }
      show();
      if (focus) cells.find(c=>c.note===i).el.focus();
    }
    function change(next) {
      const running = player.running();
      player.stop();
      sound.stop();
      Object.assign(one,next);
      at = -1;
      draw();
      address();
      if (running) begin();
    }
    const ascii = name => name.replace("♭","b").replace("♯","#");
    const address = () => readdress(onePath+"&"+
      new URLSearchParams({key:ascii(one.key),note:ascii(model.notes[one.note].name),loop:one.loop}));
    function draw() {
      const inst = instrument(api), {chords,notes,song,spell} = model = {inst,...oneModel(B,one.key,one.loop)};
      place = onePlace(inst,notes,chords);
      Object.assign(take,{label:model.loop.name+" in "+one.key+" "+model.loop.mode,tempo:song.tempo});
      // The synth player holds your note. Its own part stays out.
      Object.assign(song.band.synth,{on:true,voice:"strings",part:"pad",vol:.7,pan:0});
      song.sections[0].mute = {synth:true};
      keys.replaceChildren(window.IVHost.menu({k:"one-key",label:"Key",value:one.key,
        options:homes.map(value=>({value,label:value+" "+model.loop.mode})),onChange(key) {
          change({key});
          keys.querySelector("summary").focus();
        }}));
      oneLoops.forEach((o,i)=>loops.children[i].setAttribute("aria-current",String(o===model.loop)));
      bars = chords.map((c,i)=>{
        const bead = l("b"), verb = l("small");
        const el = l("button",{type:"button","data-k":"one-bar-"+i,"aria-label":"Hear "+sayNote(c.name).replace("°"," diminished"),
          onclick:e=>hear(i,e.currentTarget)},l("strong",null,c.name),bead,verb);
        return {el,bead,verb};
      });
      line.style.setProperty("--bars",chords.length);
      line.replaceChildren(...bars.map(b=>b.el));
      const grid = neckWindow(inst,api.context.get().hand==="left");
      const all = [...new Set([...place.picks,...place.roots])];
      grid.draw({lo:place.lo,tone:()=>true,notes:all,name:n=>spell(n.midi)});
      cells = all.map(cell=>{
        const el = grid.el.querySelector('[data-string="'+(inst.strings-cell.s)+'"][data-fret="'+cell.f+'"]');
        const note = place.picks.includes(cell) ? place.picks.indexOf(cell) : null;
        if (note!=null) {
          el.setAttribute("role","radio");
          el.setAttribute("aria-label",sayNote(el.title));
          el.parentNode.classList.add("is-pick");
        }
        return {el,cell,note};
      });
      grid.el.setAttribute("role","radiogroup");
      grid.el.setAttribute("aria-label","Your note");
      grid.el.onclick = e => {
        const hit = cells.find(c=>c.note!=null && c.el.parentNode===e.target.closest(".is-pick"));
        if (hit) pick(hit.note,true);
      };
      grid.el.onkeydown = e => {
        const by = {ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];
        if (!by) return;
        e.preventDefault();
        e.stopPropagation();
        pick((one.note+by+7)%7,true);
      };
      neck.replaceChildren(grid.el);
      show();
    }
    const named = oneModel(B,one.key,one.loop).notes.findIndex(n=>n.name===flat(query.note));
    if (named>=0) one.note = named;
    draw();
    const page = studyPage(api,"one",{kind:"is-one",title:oneOwner,side:keys,row:loops,keys:[play,hold],foot});
    page.sheet.append(line,neck);
    page.words.append(l("div",{class:"one-job"},lead,big,why),tip,more("Where the numbers come from",
      "Start on the chord’s root and count up the scale to your note. From G to B is G, A, B, so B is the 3 of G. A ♭ is one fret lower.",
      "A chord with a 7 in it keeps counting. Its 9 is the 2 an octave higher, its 11 is the 4 and its 13 is the 6.",
      "On the neck, the red diamond is the chord’s root. Your note is solid when it belongs to the chord and open when it sits outside."));
    view.replaceChildren(page.el);
    // The address carries this choice from the start, so a pin made now keeps it.
    address();
    let key = setup(api);
    const unsubscribe = api.context.subscribe(()=>{
      if (key===setup(api)) return;
      key = setup(api);
      player.stop();
      sound.stop();
      at = -1;
      draw();
    });
    return ()=>{ unsubscribe(); player.stop(); sound.stop(); };
  }

  return {mount,preview,view,triadPath,fivePlan,parallelPair,parallelScore,rulerScore,oneLoops,oneModel,onePlace,jobOf};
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
  --lamp:#ffd080;
  margin:0 auto; padding:0 0 20px; max-width:880px; color:var(--iv-ink);
  font:500 16px/1.4 var(--iv-sans);
  & [hidden] {display:none}
  & .is-top, & .is-heading, & .is-count, & .is-track, & .is-chord>div {
    display:flex;align-items:center;gap:8px;justify-content:space-between
  }
  & .is-top {min-height:44px;margin-bottom:6px}
  & .is-top .iv-btn {margin:0 0 0 -10px;min-height:44px}
  & .is-heading {margin:0 0 15px}
  & .is-heading .iv-mpop {border:0}
  & .is-heading .iv-mbtn {padding:0 14px;min-height:44px}
  /* The five studies are one place. They share this bar, one width and one grid. */
  & .is-top:has(.iv-itabs) {display:grid;grid-template-columns:minmax(max-content,1fr) minmax(0,auto) minmax(max-content,1fr);margin-bottom:10px;border-bottom:1px solid var(--c-rule)}
  & .is-top>.iv-btn {justify-self:start}
  & .is-top>.iv-st-pinbtn {justify-self:end}
  @media(min-width:1000px) {
    & .is-heading {margin-bottom:8px;min-height:44px}
    & .is-heading>div {display:flex;align-items:baseline;flex-wrap:wrap;gap:0 16px}
    & .is-heading h1.iv-h {margin:0}
  }
  @media(max-width:740px),(max-height:520px) {
    & .is-top:has(.iv-itabs) {grid-template-columns:auto minmax(0,1fr) auto}
    & .is-top .iv-itabs {overflow-x:auto;scrollbar-width:none}
    & .is-top .iv-itabs a {flex:none}
    & .is-top:has(.iv-itabs) :is(.iv-btn-t,.iv-st-pinbtn span:last-child) {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  }
  & h1.iv-h {margin:0 0 4px; font:560 clamp(28px,4.5vw,42px)/1.02 "Newsreader",Georgia,serif;letter-spacing:-.035em}
  & .is-heading span, & small {color:var(--iv-muted);font-size:14px;font-weight:500}
  & .is-steps {display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);height:58px;border-block:1px solid var(--rule);margin-bottom:12px}
  & .is-steps>:is(a,button) {display:grid;align-content:center;text-align:center;text-decoration:none;font:500 16px/1.35 var(--iv-sans);color:inherit;background:none;border:0;min-width:0;padding:0 4px;cursor:pointer}
  & .is-steps strong {font-weight:700}
  & .is-steps small {font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  & .is-steps>:is([aria-current=step],[aria-current=true],[aria-pressed=true]), & .is-track .active, & .shuffle-tempo [aria-current] {box-shadow:inset 0 -3px currentColor;background:color-mix(in srgb,currentColor 5%,transparent)}
  & :is(.is-steps,.shuffle-tempo)>:is(a,button):hover {background:color-mix(in srgb,currentColor 8%,transparent)}
  & .is-work {display:grid;grid-template-columns:1.7fr 1fr;gap:clamp(18px,4vw,44px)}
  & .is-paper {background:var(--udf-board) var(--fo-sheet) center/512px; background-blend-mode:multiply; color:var(--press-ink);padding:12px 16px 6px;
    border-radius:4px;box-shadow:0 1px 1px #0003,0 5px 12px -6px #0004;min-width:0}
  /* The sheet is as tall for one study as for the next, so the keys never move. */
  & .is-work>.is-paper {padding:0 16px 6px}
  & .is-paper small {color:inherit}
  & .is-sheet {--row:clamp(30px,5.3*var(--iv-vh,1vh),44px);min-height:calc(6*var(--row) + 88px);display:grid;align-content:space-between}
  & .is-sounds {display:flex;align-items:center;gap:10px;padding:8px 0 6px;border-top:1px solid var(--rule)}
  & .is-sounds .iv-btn {min-height:46px;justify-content:center}
  & .is-sounds>.iv-btn:first-child {min-width:168px}
  & .is-choice .iv-seg button {min-height:40px;padding-inline:12px}
  & .is-notes {display:flex;flex-direction:column;min-width:0}
  & .is-notes p.is-tip {margin:4px 0 14px}
  & .is-foot-row {display:flex;flex-wrap:wrap;gap:4px;margin-top:auto;padding-top:8px}
  & .is-foot-row>div {display:contents}
  & .is-foot-row .iv-btn {min-height:44px;font-size:15px;padding-inline:12px}
  & .is-foot-row .is-quiet {padding-inline:8px}
  & .is-sheet:has(>.is-pair) {grid-template-rows:1fr auto;align-content:stretch;align-items:center}
  & .is-pair {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));padding-block:6px}
  & .is-chord {margin:0;display:grid;justify-items:center;gap:5px;font:inherit;border:0;padding:0 8px;background:none;color:inherit}
  & button.is-chord {cursor:pointer}
  & .is-chord+.is-chord {border-left:1px solid var(--rule)}
  & .is-chord>div {width:min(100%,146px);padding-inline:4px}
  & .is-chord strong {font-size:26px;letter-spacing:-.04em}
  & .is-chord.sounding strong {text-decoration:underline;text-underline-offset:4px}
  & .iv-cmp-grip {display:grid;justify-items:center;width:100%}
  & .is-chord .fw-chart {display:block;width:min(100%,190px);padding:0;margin:0;pointer-events:none}
  & .fw-chart-svg {display:block;width:100%;max-width:168px;height:clamp(116px,26*var(--iv-vh,1vh),180px)}
  & .udf-n.is-moved .udf-n-shape {fill:var(--mark-colour)}
  & .is-count span {display:grid;place-items:center;border-radius:50%;width:30px;height:30px;font-size:16px;line-height:1}
  & .is-count .active {background:var(--press-ink);color:var(--udf-board);box-shadow:inset 0 2px 3px #ffffff38,0 2px 3px #0004}
  & .is-count {justify-content:center;gap:clamp(2px,2.2vw,12px);padding-block:6px}
  & p.is-tip {font:500 21px/1.3 "Newsreader",Georgia,serif;letter-spacing:-.01em;margin:10px 0 18px;color:inherit;text-wrap:pretty}
  & details {border-top:1px solid var(--rule)}
  & summary {padding:11px 0;cursor:pointer;font-weight:600}
  & details p {margin:0 0 1em;line-height:1.5}
  & .is-track {gap:0;border-bottom:1px solid var(--rule);margin-bottom:6px}
  & .is-track span {text-align:center;flex:1;padding-block:6px}
  & .is-foot {border-top:1px solid var(--rule);display:flex;align-items:center;justify-content:space-between;gap:4px}
  & .is-next {display:flex;align-items:center;gap:7px;border:0;background:none;min-height:44px;padding:0 7px;
    font:600 14px/1.2 var(--iv-sans);color:inherit;cursor:pointer}
  & .is-next::before {content:"";width:13px;height:13px;border-radius:50%;border:1px solid currentColor}
  & .is-next[aria-pressed=true]::before {background:currentColor;box-shadow:inset 0 0 0 3px var(--udf-board)}
  & .is-string:not([hidden]) {display:grid;grid-template-columns:1.1fr repeat(3,1fr);align-items:center;
    border-top:1px solid var(--rule);text-align:center;padding-block:8px 4px}
  & .is-string small {color:inherit;font-size:13px}
  & .is-string span {display:grid;justify-items:center;gap:4px;position:relative;isolation:isolate}
  & .is-string span::before {content:"";position:absolute;top:14px;left:0;right:0;border-top:1px solid currentColor;opacity:.55;z-index:-1}
  & .is-string b {display:grid;place-items:center;border-radius:50%;width:29px;height:29px;
    font:600 16px/1 var(--iv-sans);border:1px solid currentColor;background:var(--udf-board)}
  & .is-string b:empty {visibility:hidden}
  & .is-string [data-current] b {color:var(--udf-board);background:var(--press-ink);border-color:var(--press-ink)}
  & .is-string [data-next] b {outline:2px solid var(--press-ink);outline-offset:3px}
  & .is-string [data-next] small {font-weight:750}
  & .is-line {display:flex;align-items:center;justify-content:space-between;gap:12px;padding:4px 5px 2px;font-size:15px}
  & .is-line strong {font:600 23px/1.15 "Newsreader",Georgia,serif}
  & .is-five-grid {display:grid;grid-template-columns:38px repeat(var(--frets,5),1fr);align-items:center;padding:5px 3px 6px}
  & .is-five-grid small {font-size:14px;text-align:center;color:inherit;font-variant-numeric:tabular-nums}
  & .is-five-grid div {height:clamp(40px,6vh,50px);position:relative;display:grid;place-items:center;place-content:center;border-right:1px solid var(--rule)}
  & .is-five-grid .is-wire::before {content:"";position:absolute;left:0;right:0;border-top:1px solid currentColor;opacity:.56}
  & .is-five-grid .is-gone {background:color-mix(in srgb,var(--mark-colour) 15%,transparent)}
  /* Fret numbers sit under the neck with the side dots a player looks down at. */
  & .is-five-grid .is-fret {position:relative;padding-top:9px;line-height:1.2}
  & .is-five-grid .is-dot::before {content:"";position:absolute;top:3px;left:calc(50% - 2.5px);width:5px;height:5px;border-radius:50%;background:currentColor}
  & .is-five-grid .is-double::before {left:calc(50% - 7px);box-shadow:9px 0 currentColor}
  /* One mark, drawn from the marker table. A quiet one stays opaque over its string. */
  & [data-mark] {--fill:var(--press-ink);--edge:var(--fill);--text:var(--udf-board);display:grid;place-items:center;position:relative;width:30px;height:30px;
    font:650 16px/1 var(--iv-sans);color:var(--text)}
  & [data-mark]>* {grid-area:1/1}
  & [data-mark] span {position:relative}
  & [data-mark] svg {position:absolute;inset:-16.7%;width:133.4%;height:133.4%;overflow:visible}
  & [data-mark] path {fill:var(--fill);stroke:var(--edge);stroke-width:1.7}
  & [data-mark] .is-ring {display:none;fill:none;stroke:var(--press-ink);stroke-width:2}
  & [data-mark] .is-cue {fill:none;stroke:var(--mark-home);stroke-width:3.2;stroke-linejoin:round;stroke-linecap:round}
  & [data-next] .is-ring {display:block}
  & [data-mark].is-home {--fill:var(--mark-home);--text:var(--mark-letter)}
  & [data-mark].is-moved {--fill:var(--mark-colour);--text:var(--udf-board)}
  & [data-mark].is-root {--fill:var(--mark-root);--text:var(--mark-letter)}
  & [data-mark].is-scale {--edge:var(--press-ink);--fill:var(--udf-board);--text:var(--press-ink)}
  & [data-mark].is-scale.is-home {--edge:var(--mark-home)}
  & [data-mark].is-scale.is-moved {--edge:var(--mark-colour)}
  & .is-quiet path {fill:color-mix(in srgb,var(--fill) 16%,var(--udf-board));stroke:color-mix(in srgb,var(--edge) 50%,var(--udf-board))}
  & .is-quiet span {color:color-mix(in srgb,var(--press-ink) 74%,var(--udf-board))}
  & .is-quiet .is-cue {stroke:color-mix(in srgb,var(--mark-home) 60%,var(--udf-board))}
  & .is-tone.sounding:not(.is-home,.is-moved) {--fill:var(--lamp);--text:#271a0c}
  & .is-scale.sounding:not(.is-home,.is-moved) {--edge:#ffbd54}
  & [data-mark].sounding svg {filter:drop-shadow(0 0 6px #ffbd54)}
  & [data-mark].is-home.sounding svg {filter:drop-shadow(0 0 6px var(--mark-home))}
  & [data-mark].is-moved.sounding svg {filter:drop-shadow(0 0 6px var(--mark-colour))}
  & [data-mark].is-root.sounding svg {filter:drop-shadow(0 0 6px var(--mark-root))}
  /* The chords in a row. A dashed one is left to the player. */
  & .is-form {display:grid;grid-template-columns:repeat(var(--bars),minmax(0,1fr));height:46px;border-bottom:1px solid var(--rule)}
  & .is-form>* {display:grid;place-items:center;margin:0;padding:0;border:0;background:none;color:inherit;min-width:0;white-space:nowrap;letter-spacing:-.03em;
    font:600 clamp(18px,calc(236px/var(--bars)),29px)/1 "Newsreader",Georgia,serif}
  & .is-form button {cursor:pointer}
  & .is-form button:hover {background:color-mix(in srgb,currentColor 6%,transparent)}
  & .is-form>*+* {border-left:1px solid var(--rule)}
  & .is-form .active {background:color-mix(in srgb,currentColor 9%,transparent);box-shadow:inset 0 -3px currentColor}
  & .is-form .is-out {outline:1px dashed currentColor;outline-offset:-5px}
  & .is-form .active.is-out {background:none}
  /* This bar and the next, with the beat and what to play on it. */
  & .is-now {margin-bottom:10px;border-block:1px solid var(--rule)}
  & .is-bar {padding:7px 0}
  & .is-bar+.is-bar {border-top:1px solid var(--rule)}
  & .is-bar>div:first-child {display:flex;align-items:baseline;justify-content:space-between;flex-direction:row-reverse;white-space:nowrap}
  & .is-bar>div>strong {font:600 36px/1.1 "Newsreader",Georgia,serif;letter-spacing:-.03em}
  & .is-beats {display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
  & .is-beats div {display:grid;grid-template-rows:26px 24px;align-items:center;justify-items:start}
  & .is-beats b {display:grid;place-items:center;width:26px;height:26px;border-radius:50%;font-size:14px;border:1px solid transparent}
  & .is-beats strong {grid-row:2;grid-column:1;font-size:21px;line-height:1;margin-left:calc(6px + var(--late,0)*(100% - 12px))}
  & .is-beats .active b {background:var(--iv-ink);color:var(--iv-paper)}
  & .is-out .is-beats b {border:1px dashed currentColor}
  & .is-out .is-beats .active b {background:none;color:inherit;border:2px solid currentColor}
  /* What you play on is raised like the app's keys. The held one is lit from below. */
  & .is-key, & .is-switch button {border-radius:8px;background:var(--fw-key);color:var(--iv-ink);
    box-shadow:inset 0 1px 0 var(--fw-key-hi),0 1px 0 var(--fw-key-edge),0 2px 4px -2px #28262038}
  & :is([aria-checked=true] .is-key,.is-switch [aria-checked=true]) {box-shadow:inset 0 0 0 2px var(--press-ink)}
  & .is-switch {display:grid;grid-template-columns:1fr 1fr;gap:12px;padding:2px 0 12px}
  & .is-switch button {display:flex;align-items:center;justify-content:center;gap:12px;min-height:56px;border:0;font:inherit;cursor:pointer}
  & .is-switch [data-mark] {width:36px;height:36px;font-size:19px}
  & .is-switch [aria-checked=false] [data-mark] path {fill:var(--udf-board)}
  & .is-switch [aria-checked=false] [data-mark] {--text:var(--press-ink)}
  /* Whole bars, four to a line. A tinted one is the bar to look at. */
  & .is-chart {display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:1fr;height:calc(6*var(--row) + 88px);list-style:none;margin:0;padding:0}
  & .is-chart li {display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto 24px;align-content:center;align-items:center;gap:2px 10px;padding:0 10px;min-width:0;border-left:1px solid var(--rule)}
  & .is-chart li:nth-child(4n+1) {border-left:0}
  & .is-chart li:nth-child(n+5) {border-top:1px solid var(--rule)}
  & .is-chart small {min-width:16px}
  & .is-chart strong {font:600 32px/1 "Newsreader",Georgia,serif;letter-spacing:-.03em}
  & .is-chart span {grid-column:2;font-weight:600;font-size:17px}
  & .is-chart .is-changed {background:color-mix(in srgb,var(--mark-colour) 11%,transparent)}
  & .is-chart .is-changed span {color:var(--mark-colour)}
  & .is-chart .is-selected {box-shadow:inset 0 -3px var(--mark-colour)}
    & nav.shuffle-tempo {display:grid;grid-template-columns:repeat(2,104px);border-bottom:1px solid var(--rule)}
  & nav.shuffle-tempo a {display:grid;place-content:center;min-height:43px;text-decoration:none;color:inherit;font-size:15px}
  /* A held note is one line through both chords. */
  & .shuffle-ear {display:grid;grid-template-columns:112px 1fr;grid-template-rows:46px 1fr;height:calc(6*var(--row) + 88px)}
  & .shuffle-ear>small {border-bottom:1px solid var(--rule);align-content:center;display:grid;padding-left:12px}
  & .shuffle-ear .is-form {border-left:1px solid var(--rule)}
  & .shuffle-held {grid-column:1/-1;display:grid;grid-auto-rows:1fr}
  & .shuffle-held>button {display:grid;grid-template-columns:112px 1fr 1fr;padding:0;border:0;background:none;
    color:inherit;font:500 16px/1.2 var(--iv-sans);text-align:left;align-items:stretch;cursor:pointer}
  & .shuffle-held>button+button {border-top:1px solid var(--rule)}
  & .shuffle-held .is-key {display:grid;place-content:center;justify-items:center;gap:3px;margin:12px 12px 12px 0}
  & .shuffle-held strong {font-size:26px;line-height:1}
  & .shuffle-held .is-over {position:relative;display:grid;grid-template-columns:40px 1fr;align-items:center;gap:12px;padding-left:20px;border-left:1px solid var(--rule);isolation:isolate}
  & .is-over::before {content:"";position:absolute;inset:50% 0 auto;border-top:1px solid currentColor;opacity:.3;z-index:-1}
  & [aria-checked=true] .is-over::before {border-top-width:3px;opacity:.75;margin-top:-1px}
  & .is-over small {font-size:16px;transform:translateY(-16px)}
  & .is-over [data-mark] {width:40px;height:40px;font-size:19px}
  & [aria-checked=false] .is-over small {color:color-mix(in srgb,currentColor 68%,var(--udf-board))}
  & .is-over:has(.sounding) small {font-weight:700}
  & .is-form:has(+.shuffle-line)>* {font:600 17px/1 var(--iv-sans);letter-spacing:0}
  & .shuffle-line {display:grid;grid-template-columns:repeat(12,minmax(0,1fr));height:calc(6*var(--row) + 42px)}
  & .shuffle-line>div {position:relative;display:grid;grid-template-rows:1fr 1.5fr;place-items:center;isolation:isolate}
  & .shuffle-line>div:nth-child(3n+4) {border-left:1px solid var(--rule)}
  & .shuffle-line>div:nth-child(-n+9)::before {content:"";position:absolute;inset:70% 0 auto;border-top:1px solid currentColor;opacity:.56;z-index:-1}
  & .shuffle-line small {font-size:16px}
  & .shuffle-line b {display:grid;place-items:center;width:38px;height:38px;border-radius:50%;font-size:21px;border:1px solid transparent}
  & .shuffle-line [data-mark] {width:42px;height:42px;font-size:21px;font-style:normal}
  & .shuffle-line em {font-style:normal;font-size:16px}
  & .shuffle-line .active {background:color-mix(in srgb,currentColor 12%,transparent)}
  & .shuffle-line .active b {background:var(--press-ink);color:var(--udf-board)}
  & .shuffle-line.is-out b {border:1px dashed currentColor}
  & .shuffle-line.is-out .active {background:none;box-shadow:inset 0 0 0 1px currentColor}
  & .shuffle-line.is-out .active b {background:none;color:inherit;border:2px solid currentColor}
  /* Your note is one line through every chord. */
  &.is-one {
    & .is-sheet {--neck:(6*var(--row) - 36px)}
    & .one-line {display:grid;grid-template-columns:repeat(var(--bars),minmax(0,1fr));border-bottom:1px solid var(--rule)}
    & .one-line button {position:relative;display:grid;grid-template-rows:31px 32px 18px;place-items:center;padding:0;font:inherit;color:inherit;
      background:none;border:0;cursor:pointer;isolation:isolate}
    & .one-line button+button {border-left:1px solid var(--rule)}
    & .one-line button::before {content:"";position:absolute;inset:45.5px 0 auto;border-top:3px solid currentColor;opacity:.75;z-index:-1}
    & .one-line button:hover {background:color-mix(in srgb,currentColor 6%,transparent)}
    & .one-line .active {background:color-mix(in srgb,currentColor 9%,transparent);box-shadow:inset 0 -3px currentColor}
    & .one-line strong {font:600 26px/1 "Newsreader",Georgia,serif;letter-spacing:-.03em}
    & .one-line small {font-size:14px;line-height:1.2;align-self:start}
    & .one-line .active small {font-weight:700}
    & .is-pick {cursor:pointer}
    & .is-pick:hover .is-quiet path {stroke:var(--edge)}
    & .is-off {visibility:hidden}
    .iv-lib & .is-five-grid .is-held {width:32px;height:32px;font-size:17px}
    & .one-job {display:grid;margin-bottom:10px}
    & .one-job>small {font-size:17px}
    & .one-job>strong {font:600 48px/1.02 "Newsreader",Georgia,serif;letter-spacing:-.035em}
    & .one-job p {margin:4px 0 0;min-height:2.8em;font-size:17px;line-height:1.4}
    & .one-job p b {margin-right:.35em}
    & .is-notes p.is-tip {margin:0 0 10px;min-height:2.6em;font-size:19px}
  }
  &.is-band {max-width:560px}
  &.is-band .is-tip {font-size:18px;margin:16px 0 8px}
}
/* On the page the neck fills what the sheet has left, however many strings it shows. */
.iv .iv-study, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study {
  .iv-lib & .is-five-grid {padding:6px 0 4px}
  .iv-lib & .is-five-grid div {height:min(var(--cell,46px),calc(var(--neck,6*var(--row))/var(--rows)))}
  .iv-lib & .is-five-grid .is-held {width:36px;height:36px;font-size:19px}
  .iv-lib & .is-five-grid .is-quiet {width:25px;height:25px;font-size:14px}
}
.iv[data-theme=dark] .iv-study .is-paper {background-color:#302e2b}
@media(min-width:1000px) {.iv .iv-lib .iv-study {max-width:1060px;padding-bottom:6px}}
/* The app draws a snapped half window at its own size. Fill the height it has. */
@media(min-width:1400px) and (min-height:1100px) {
  html[data-scale="1"] .iv .iv-lib .iv-study {
    max-width:1325px;
    &>:not(.is-top,.is-heading) {zoom:1.25}
  }
  .iv .iv-study, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study {
    html[data-scale="1"] .iv-lib & {
      & .is-sheet {--row:clamp(48px,5*var(--iv-vh,1vh),70px);--cell:64px}
      & .is-five-grid [data-mark] {zoom:1.2}
      /* The lamp measures a chord print in window pixels, so give those their own size. */
      & .is-chord .iv-cmp-grip {zoom:.8}
      & .is-chord .fw-chart {width:min(100%,350px)}
      & .is-chord .fw-chart-svg {max-width:330px;height:clamp(260px,28*var(--iv-vh,1vh),390px)}
    }
  }
}
.iv[data-place=jam]:has(.iv-study.is-band) [data-k="jam-play"] {min-height:52px;min-width:140px}
@media(max-width:740px) {
  .iv .iv-study, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study {
    & .is-work {display:block}
    & .is-paper {padding:5px 8px 2px}
    & .is-work>.is-paper {padding:0 8px 4px}
    & .is-heading {margin-bottom:10px}
    & .is-heading {flex-wrap:wrap;gap:0 8px}
    & .is-heading>div:first-child {display:flex;flex:1;gap:3px 16px;flex-wrap:wrap;align-items:baseline;justify-content:space-between}
    & .is-heading span {font-size:13px}
    & small, & .is-steps small {font-size:13px}
    & .is-steps {margin-bottom:10px}
    & .is-steps>:is(a,button) {font-size:14px}
    & .is-steps:has(>:nth-child(5)) small {display:none}
    & .is-sheet {--row:34px}
    & .is-sounds {flex-wrap:wrap;gap:6px}
    & .is-sounds>.iv-btn:first-child {min-width:150px}
    & .is-choice .iv-seg button {padding-inline:9px}
    & .fw-chart-svg {height:clamp(94px,16vh,142px)}
    & .is-chord {gap:1px}
    & p.is-tip {font-size:19px;margin:16px 0 12px}
    & .is-foot-row {padding:4px 0 12px}
    & .is-switch {gap:8px}
    & .is-switch button {gap:7px;padding:0 6px}
    & .is-chart strong {font-size:24px}
    & .is-chart li {padding:0 4px;gap:2px 4px}
    & .is-chart span {font-size:14px}
    & nav.shuffle-tempo {grid-template-columns:repeat(2,72px)}
    & .shuffle-ear, & .shuffle-held>button {grid-template-columns:76px 1fr 1fr}
    & .shuffle-ear .is-form {grid-column:2/-1}
    & .shuffle-held .is-over {padding-left:8px;gap:6px;grid-template-columns:32px 1fr}
    & .is-over [data-mark] {width:32px;height:32px;font-size:16px}
    & .is-over small {font-size:13px}
    & .shuffle-line small {font-size:12px}
    & .shuffle-line [data-mark] {width:30px;height:30px;font-size:16px}
    & .shuffle-line em {font-size:13px}
    &.is-one .one-line {grid-template-columns:repeat(min(4,var(--bars)),minmax(0,1fr))}
    &.is-one .one-line button:nth-child(n+5) {border-top:1px solid var(--rule)}
    &.is-one .one-line button:nth-child(4n+1) {border-left:0}
    /* While the band plays a phone keeps the sheet, the key and the two bars. */
    &.is-live :is(.is-top,.is-heading,.is-steps) {display:none}
    &.is-live .is-sounds>.iv-btn:first-child {min-width:96px}
    &.is-live.is-five .is-steps {display:grid;margin-bottom:4px}
    &.is-live .is-sheet {--cell:36px;min-height:0}
    & .is-now {display:grid;grid-template-columns:1fr 1fr;margin-top:8px}
    & .is-bar+.is-bar {border:0;border-left:1px solid var(--rule);padding-left:10px}
    & .is-bar:first-child {padding-right:10px}
    & .is-bar>div>strong {font-size:28px}
    & .is-beats strong {font-size:18px}
  }
}
@media(max-width:740px) and (max-height:680px),(max-height:520px) {
  .iv .iv-study, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study {
    & .is-top:has(.iv-itabs), & .is-heading {margin-bottom:0}
    & h1.iv-h {font-size:24px}
  }
}
/* A phone on its side keeps the chords, the neck and the two bars. */
@media(max-height:520px) {
  .iv .iv-study, .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study {
    &.is-live {padding:0}
    &.is-live :is(.is-top,.is-top:has(.iv-itabs),.is-heading,.is-steps) {display:none}
    &.is-live .is-sheet {--row:21px;--cell:28px;min-height:0}
    &.is-live .is-form {height:28px}
    &.is-live .is-bar {padding:2px 0}
    &.is-live .is-five-grid [data-mark] {zoom:.72}
  }
}
@media(max-width:360px){
  .iv .iv-study .is-steps>:is(a,button), .iv .iv-study small {font-size:12px}
  .iv .iv-study .is-heading>div {flex-direction:column}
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
  & :is(.is-lenses,.is-five-window,.is-foot) button {font:600 15px/1.14 var(--iv-sans);color:inherit;background:none;border:0;min-height:44px;cursor:pointer;padding:3px}
  & :is(.is-lenses,.is-five-window) button:disabled {opacity:.36;cursor:default}
  & .is-lenses {display:grid;grid-template-columns:repeat(3,1fr);border-block:1px solid var(--rule);margin-bottom:12px}
  & .is-lenses [aria-pressed=true] {box-shadow:inset 0 -3px currentColor}
  & .is-track>* {flex:1;min-width:0;text-align:center}
  & .is-track .active {font-weight:750;background:color-mix(in srgb,currentColor 6%,transparent)}
  & .is-five-window, & .is-five-window>div {display:flex;align-items:center;justify-content:space-between}
  & .is-five-window {margin:8px 0 0;gap:6px}
  & .is-five-window span {text-wrap:balance}
  & .is-five-window>div {flex:1;gap:1px;font-size:14px;font-weight:600;text-align:center;border-block:1px solid var(--rule)}
  & .is-five-window button {min-width:44px;display:grid;place-items:center}
  & .is-work .is-five-window {margin:0;border-top:1px solid var(--rule)}
  & .is-work .is-five-window>div {border:0}
  @media(max-width:380px){
    & .is-line strong {font-size:20px}
    & .is-line, & .is-five-window>div {font-size:13px}
    & .is-lenses button {font-size:14px}
    & .is-five-grid {grid-template-columns:31px repeat(var(--frets,5),1fr)}
  }
}
@media(max-height:700px){
  .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-five {
    & .is-heading>div {flex-direction:row}
    & .is-heading {margin-bottom:5px}
    & .is-top {margin:0}
    & h1.iv-h {font-size:23px}
    & .is-five-window {margin:5px 0}
    & .is-five-grid div {height:38px}
    & .is-lenses {margin-bottom:5px}
  }
}
@media(max-height:520px) and (min-width:600px){
  .iv .iv-jam.ivj2 .ivj-lesson-preview.iv-study.is-band.is-five {
    max-width:900px;grid-template-columns:minmax(290px,4fr) minmax(280px,5fr);gap:0 16px;
    & .is-paper {grid-column:2;grid-row:1/8}
    & .iv-row {grid-column:1}
    & .is-tip {margin:6px 0}
    & .is-five-window>div, & .is-lenses button {font-size:13px}
    & .is-line {padding-block:2px}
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
    & .is-line strong {font-size:20px}
    & .is-five-window>div {font-size:12px}
    & .is-foot {min-height:44px}
    & .is-top {flex-wrap:nowrap}
    & .is-heading>div {display:flex;align-items:baseline;gap:10px}
    & .is-track {padding:0}
  }
}
.iv .iv-study.is-parallel {
  & .pm-range {display:flex;align-items:center;gap:14px}
  & .pm-range button {white-space:nowrap;height:100%;font-weight:600}
  & .pm-range input {min-width:60px;flex:1;min-height:44px;accent-color:currentColor;cursor:pointer}
  & button:disabled {opacity:.5;cursor:default}
  & .pm-songs {display:flex;align-items:center;flex-wrap:wrap;gap:0 4px;border-top:1px solid var(--rule);padding:4px 0}
  & .pm-songs>span {font-size:14px;margin-right:auto}
  & .pm-songs a {padding:0 7px;min-height:44px}
  /* Both scales on one ruler, a semitone to a space. */
  & .pm-rulers {container-type:inline-size;margin-bottom:12px}
  & .pm-caption, & .pm-title {display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:14px}
  & .pm-side {padding:2px 0 7px;border-bottom:1px solid var(--rule)}
  & .pm-title strong {font:570 20px/1.15 "Newsreader",Georgia,serif;letter-spacing:-.03em}
  & .pm-title .iv-btn {min-height:36px;padding-inline:8px;font-size:15px}
  & .pm-scale, & .pm-axis {display:grid;grid-template-columns:repeat(13,minmax(0,1fr));isolation:isolate}
  & .pm-scale>span {position:relative;min-height:44px}
  & .pm-scale>span:before {content:"";position:absolute;top:32px;width:100%;border-top:1px solid currentColor;opacity:.55;z-index:-1}
  & .pm-scale>span:not(:last-child):after {content:"";position:absolute;right:0;top:20px;height:24px;border-right:1px solid currentColor;opacity:.34;z-index:-1}
  & .pm-scale .pm-ghost {background:color-mix(in srgb,var(--mark-colour) 12%,transparent);background-clip:content-box;padding-top:20px}
  & .pm-scale button {display:grid;grid-template-rows:20px 24px;justify-items:center;align-items:center;position:relative;
    min-width:0;width:100%;padding:0;border:0;cursor:pointer;background:none;color:inherit;font:570 14px/1 var(--iv-sans)}
  & .pm-scale button:focus-visible {outline:2px solid currentColor;outline-offset:0;z-index:1}
  /* An empty fret lends half its width to each neighboring touch target. */
  & .pm-scale button:after {position:absolute;content:"";inset:0}
  & .pm-scale>span:empty+span button:after {left:-48%}
  & .pm-scale>span:has(+span:empty) button:after {right:-48%}
  & .pm-scale b {display:grid;place-items:center;background:var(--iv-paper);height:24px;min-width:min(100%,23px);max-width:100%;font-size:15px;font-weight:620;letter-spacing:-.03em;border-radius:50%}
  & .pm-scale .pm-home {background:var(--mark-home);color:var(--mark-letter);border-radius:4px}
  & .pm-moved button>span {font-weight:750;color:var(--mark-colour)}
  & .pm-scale .pm-colour {width:100%;max-width:30px;background:var(--mark-colour);color:var(--udf-board);border-radius:0;
    clip-path:polygon(16% 0,84% 0,100% 50%,84% 100%,16% 100%,0 50%)}
  & .pm-scale button[data-heard] b {background:var(--lamp);color:#291907}
  & .pm-axis {padding:3px 0 6px;font:520 13px/1 var(--iv-sans);text-align:center}
  @container (max-width:310px) {
    & .pm-scale b {font-size:13px;letter-spacing:-.06em}
    & .pm-scale button {font-size:13px}
  }
}
`;
  document.head.append(style);
}
