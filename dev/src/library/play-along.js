// Play along: the real recording, its chords and the neck on one page.
// Every time kept here comes from the player's own tap. Nothing listens to the recording.
"use strict";
window.IVAlong = host => {
  const {l, W, Be, segmented, neck, setChildren, spell, ivTools, ivPinButton} = host;
  const songs = /*@@SONGS@@*/[];
  const KEY = "interval.playalong.v1", HOME = "#/library/play-along";
  const RATES = [.5,.6,.75,.9,1], SHORTEST = 1, NUDGE = .1;
  // Two taps this close, in seconds of the recording, are one change played twice.
  const SAME = .5;
  // A tap this long after a remembered change still means that change, and moves it.
  const LATE = .75;
  const LOST = {offline:"You’re offline.", blocked:"YouTube won’t play this recording here.", timeout:"The recording isn’t loading.",
    stopped:"The recording stopped."};
  const STYLE = `/*@@CSS@@*/`;

  const seconds = v => typeof v === "number" && Number.isFinite(v) && v >= 0;
  const tenth = v => Math.round(v * 10) / 10;
  const clock = (t, fine) => {
    const v = fine ? Math.round(t * 10) : Math.floor(t) * 10;
    return Math.floor(v / 600) + ":" + String(Math.floor(v / 10) % 60).padStart(2,"0") + (fine ? "." + v % 10 : "");
  };

  function recall(song) {
    const s = Object(Object(Object(window.IntervalStore.getJSON(KEY,{})).songs)[song.id]);
    const from = seconds(s.loop?.from) ? s.loop.from : null;
    const to = from !== null && seconds(s.loop?.to) && s.loop.to - from >= SHORTEST ? s.loop.to : null;
    return {
      loop:{from, to, on:to !== null && s.loop.on !== false},
      rate:RATES.includes(s.rate) ? s.rate : 1,
      marks:(Array.isArray(s.marks) ? s.marks : []).filter(m => seconds(m?.t) && song.chords[m.i])
        .map(m => ({t:m.t, i:m.i, ...m.start && {start:true}})).sort((a,b) => a.t - b.t),
      view:s.view === "shape" ? "shape" : "neck"
    };
  }
  function keep(song, state) {
    const all = Object(window.IntervalStore.getJSON(KEY,{}));
    window.IntervalStore.setJSON(KEY,{v:1, songs:{...Object(all.songs), [song.id]:state}});
  }

  function head(back, ...rest) {
    return l("div",{class:"pa-top"},
      W({k:"lib-back",label:back.label,kind:"is-small is-quiet",icon:"back",href:back.href}), rest, ivPinButton());
  }

  function mount(view, api, query) {
    if (!document.getElementById("iv-along-css"))
      document.head.append(l("style",{id:"iv-along-css"},STYLE));
    const song = songs.find(s => s.id === query?.song);
    return song ? page(view, api, song) : list(view);
  }

  function list(view) {
    view.replaceChildren(l("section",{class:"iv-along is-list","data-k":"play-along","aria-label":"Play along"},
      head({label:"Library",href:"#/library"}),
      l("h1",{class:"iv-h"},"Play along"),
      l("p",{class:"iv-note"},"The real recording, its chords and the neck on one page."),
      l("ul",null,songs.map(s => l("li",null,l("a",{href:HOME + "?song=" + s.id,"data-k":"pa-song-" + s.id},
        l("strong",null,s.title), l("span",null,s.artist),
        l("small",null,s.chords.map(c => c.name).join(" · ")))))),
      l("p",{class:"iv-note"},"The other songs are in the ", l("a",{class:"iv-textlink",href:"#/library"},"Library"),
        " readings, beside the idea you can hear in them.")));
    return () => {};
  }

  function page(view, api, song) {
    const count = song.chords.length, tones = song.chords.map(c => window.IntervalChords.parse(c.name));
    let {loop, marks, rate, view:shown} = recall(song);
    // at: the chord marked now. last: the time of the last look. began: where this pass started and with
    // which chord. moved: the chord a remembered change marked by itself, when, and that change (none where a pass begins).
    // left: where a recording that had been playing stopped by itself.
    let at = 0, player = null, heard = null, trouble = null, last = null, began = null, moved = null, left = null;
    let frame = 0, jumped = 0, tuned = false, played = false, board = null, grips = [], live = true, letGo = () => {};
    const save = () => keep(song,{loop:{...loop}, rate, marks:marks.map(m => ({...m})), view:shown});
    const now = () => player ? player.state().time : 0;
    const opening = () => left ?? (loop.on ? loop.from : song.start || 0);

    // ------------------------------------------------------------ the recording
    function start() {
      if (player) return;
      trouble = null;
      api.audio.stopAll();
      tuned = played = false;
      let made;
      player = made = window.IVSongPlayer(ui.video,{video:song.video, start:Math.floor(opening()),
        label:song.title + ", " + song.artist, onState:s => {if (live && (!made || player === made)) report(s)}});
      if (trouble && trouble !== "timeout") return drop();
      if (rate !== 1) player.setRate(rate);
      paint();
      run();
    }
    function drop() {
      player?.destroy();
      player = heard = last = began = moved = null;
      cancelAnimationFrame(frame);
      frame = 0;
      paint();
    }
    function toggle() {
      if (trouble === "timeout") drop();
      if (!player) return start();
      if (heard?.playing) player.pause(); else player.play();
    }
    function report(s) {
      const starts = s.playing && !heard?.playing;
      heard = s;
      trouble = s.error;
      if (s.error === "offline" || s.error === "blocked") {
        if (played) {left = s.time; trouble = "stopped"}
        if (player) drop();
        return;
      }
      // The length a player gives can be rounded up, so a loop to the last moment may meet the real end first.
      if (s.ended && loop.on && player && performance.now() - jumped > 400) {
        jumped = performance.now();
        player.seek(loop.from);
        return player.play();
      }
      if (starts) {
        played = true;
        left = null;
        if (api.audio.isPlaying?.()) api.audio.stopAll();
        began = {t:s.time, i:at};
      }
      // A remembered speed this recording doesn’t offer becomes the closest one it does.
      if (s.playing && s.rates.length > 1 && !tuned) {
        tuned = true;
        if (nearest() !== rate) player?.setRate(nearest());
      }
      paint();
      look();
      run();
    }
    // One look for each drawn frame, and only while the recording plays in a page that can be seen.
    function run() {
      if (!frame && player && heard?.playing && !document.hidden) frame = requestAnimationFrame(() => {frame = 0; look(); run()});
    }
    function look() {
      if (!player) return;
      const s = player.state();
      let t = s.time;
      // A loop that runs to the last moment turns just before it, while the player still counts as playing.
      const end = s.duration ? Math.min(loop.to, s.duration - .3) : loop.to;
      if (s.playing && loop.on && loop.from < end && t >= end && performance.now() - jumped > 400) {
        jumped = performance.now();
        player.seek(loop.from);
        t = loop.from;
      }
      if (last === null || t < last - .25 || t > last + 1.5) {
        // A loop starts on a whole tenth, so its first change may lie just past it.
        const m = marks.findLast(m => m.t <= t + .1);
        last = Math.max(t,m?.t ?? 0);
        moved = m && m.i !== at ? {t, i:m.i} : null;
        if (m) select(m.i);
        began = {t, i:at};
      } else if (t > last) {
        const m = marks.findLast(m => m.t > last && m.t <= t);
        last = t;
        if (m) {moved = {t:m.t, i:m.i, mark:m.start ? null : m}; select(m.i)}
      }
      const text = clock(t);
      if (ui.time.textContent !== text) ui.time.textContent = text;
    }

    // ------------------------------------------------------------ the chords
    function mark(t, i) {
      // Kept to the hundredth, and never ahead of the last look, or the tap would come back as a remembered change.
      t = Math.round(t * 100) / 100;
      // The chord a pass began on belongs to it too, or the first chord would be missing the next time round.
      if (began && began.t < t - SAME && !marks.some(m => m.t >= began.t && m.t < t - SAME) &&
          marks.findLast(m => m.t < began.t)?.i !== began.i) marks.push({t:began.t, i:began.i, start:true});
      marks = marks.filter(m => Math.abs(m.t - t) > SAME);
      marks.push({t, i});
      marks.sort((a,b) => a.t - b.t);
      last = Math.max(last ?? 0, t);
      save();
      paintSay();
    }
    // Choosing a chord only shows it. Next chord is the one key that keeps a time.
    function show(i) {
      moved = null;
      select(i);
    }
    function next() {
      const s = player?.state(), auto = moved;
      moved = null;
      let i = (at + 1) % count;
      if (s?.playing) {
        const after = auto ? s.time - auto.t : Infinity, ahead = marks.find(m => m.t > s.time);
        // The chord has just moved by itself, so this tap is that change played by hand, unless the next one is nearer.
        if (after <= (auto?.mark ? LATE : SAME) && !(ahead && ahead.t - s.time < after)) {
          if (!auto.mark) return;
          i = auto.i;
          marks = marks.filter(m => m !== auto.mark);
        }
        mark(s.time, i);
      }
      select(i);
    }
    function select(i) {
      if (i === at) return;
      at = i;
      paintAt();
      paintNeck();
    }
    function clear() {
      const before = marks;
      marks = [];
      moved = null;
      began = player && {t:now(), i:at};
      save();
      paintSay();
      ui.next.focus({preventScroll:true});
      api.receipt({text:"Taps cleared", detail:song.title, undo:() => {
        marks = before;
        if (live) {save(); paintSay()} else keep(song,{...recall(song), marks:before});
      }});
    }

    // ------------------------------------------------------------ the loop and the speed
    function setLoop(which) {
      const t = tenth(now()), end = heard?.duration || Infinity;
      if (which === "from") loop = {from:t, to:loop.to !== null && loop.to - t >= SHORTEST ? loop.to : null, on:false};
      else {
        const other = loop.from ?? 0, from = Math.min(t, other), to = Math.min(end, Math.max(t, other, from + SHORTEST));
        loop = {from:Math.max(0, Math.min(from, tenth(to - SHORTEST))), to:tenth(to), on:false};
      }
      loop.on = loop.to !== null;
      save(); paintLoop(); look();
    }
    function nudge(which, tenths) {
      const v = tenth(loop[which] + tenths * NUDGE);
      if (!fits(which, v)) return;
      loop = {...loop, [which]:v};
      paintLoop();
    }
    // One press is a tenth of a second. Held down it keeps going, in half seconds after the first second.
    function stepKey(which, by, icon, title) {
      let timer = 0, ran = 0;
      const again = () => {
        ran++;
        nudge(which, ran > 10 && fits(which, tenth(loop[which] + by * 5 * NUDGE)) ? by * 5 : by);
        timer = setTimeout(again, 100);
      };
      const button = W({k:"pa-" + which + (by < 0 ? "-back" : "-on"), icon, title,
        onClick:() => {if (!ran) {nudge(which, by); save()}}});
      button.addEventListener("pointerdown", e => {
        if (e.button) return;
        letGo();
        ran = 0;
        letGo = () => {
          clearTimeout(timer);
          letGo = () => {};
          for (const over of ["pointerup","pointercancel","blur"]) window.removeEventListener(over, stop);
          if (ran) save();
          setTimeout(() => {ran = 0}); // the click that ends a hold comes first
        };
        const stop = () => letGo();
        for (const over of ["pointerup","pointercancel","blur"]) window.addEventListener(over, stop);
        timer = setTimeout(again, 500);
      });
      return button;
    }
    function fits(which, v) {
      const from = which === "from" ? v : loop.from, to = which === "to" ? v : loop.to;
      return from >= 0 && (to === null || to - from >= SHORTEST - 1e-6) && !(which === "to" && heard?.duration && v > heard.duration);
    }
    // Before the player has said what it can do, show the speeds every YouTube player has.
    const offered = () => {
      const known = heard?.rates.length ? heard.rates : [.5,.75,1];
      return RATES.filter(v => v === 1 || known.some(r => Math.abs(r - v) < .001));
    };
    const nearest = () => offered().reduce((a,b) => Math.abs(b - rate) < Math.abs(a - rate) ? b : a);

    // ------------------------------------------------------------ the neck
    const inst = () => api.instrument(), ctx = () => api.context.get();
    function gripFor(name) {
      const {capo, hand, tuning} = ctx(), book = window.IntervalChords, chord = book.parse(name);
      let fig = ivTools.grip(name,null,true,{compact:true,passive:true});
      if (!fig) {
        // The helper wants every note of the chord. The Chord book’s open C7 leaves out its fifth, as most players do.
        const shape = capo ? book.make(book.rootFor(chord.root.pc - capo,chord.q),chord.q).ascii : chord.ascii;
        try {fig = window.FWChart?.element(shape,{caption:false,compact:true,interactive:false})} catch {}
        const heardPcs = (fig?.dataset.midis || "").split(",").filter(Boolean).map(m => m % 12);
        if (!heardPcs.includes(chord.root.pc) || heardPcs.some(p => !chord.pcs.has(p))) return null;
        fig.dataset.shape = book.parse(shape).sym;
      }
      const base = inst(), starts = window.IntervalInstruments.resolve({tuning}).tun.starts;
      const strings = fig.dataset.midis.split(",").map((m,s) => m === "" ? null : +m - base.tuning[s]);
      if (strings.some((f,s) => f !== null && (f > base.frets || f < Math.max(base.capo || 0,starts[s])))) return null;
      return {svg:fig.querySelector("svg"), strings, midis:fig.dataset.midis.split(",").filter(Boolean).map(Number),
        shape:capo ? fig.dataset.shape : "", hand};
    }
    function neckNote(s, f) {
      const midi = inst().midiAt(s,f), tone = tones[at].tones.find(t => t.pc === midi % 12);
      const labels = api.context.prefs().labels, degree = tone.deg === "1" ? "R" : tone.deg;
      const root = tone.semi === 0, name = spell(tone.n);
      return {id:s + ":" + f, s, f, midi, kind:"note", shape:root ? "diamond" : undefined,
        label:labels === "blank" ? "" : labels === "degrees" ? degree : name, sub:labels === "both" ? degree : "",
        title:name + ", " + (root ? "root" : degree) + " of " + tones[at].sym};
    }
    function scene() {
      const base = inst(), {hand, tuning} = ctx(), grip = shown === "shape" ? grips[at] : null;
      const starts = window.IntervalInstruments.resolve({tuning}).tun.starts, notes = [], out = [];
      for (let s = 0; s < base.strings; s++) {
        const low = Math.max(base.capo || 0,starts[s]);
        if (grip) {
          if (grip.strings[s] === null) out.push({id:"x" + s, s, f:low, kind:"mute"});
          else notes.push(neckNote(s,grip.strings[s]));
        } else for (let f = low; f <= base.frets; f++) if (tones[at].pcs.has(base.midiAt(s,f) % 12)) notes.push(neckNote(s,f));
      }
      return {label:song.title + ", " + tones[at].name + " on the neck",
        inst:{strings:base.strings,tuning:base.tuning,frets:base.frets,capo:base.capo || 0},
        neck:{from:0,to:base.frets}, orientation:"h", leftHanded:hand === "left", fretNumbers:"physical",
        stringNames:base.openSpellings.map(n => spell(n)), notes, marks:out,
        regions:[], links:[], steps:[], ribbons:[], badges:[], annotations:[], hulls:[], rail:null, isolate:null, activeString:null,
        describe:(s,f) => {
          const tone = tones[at].tones.find(t => t.pc === base.midiAt(s,f) % 12);
          return "String " + (base.strings - s) + ", " + (f ? "fret " + f : "open") + (tone ? ": " + spell(tone.n) : "");
        }, stringSpacing:spacing(base.strings)};
    }
    // On a desk the neck takes the height the page has left. A phone keeps the board’s own size.
    const desk = () => innerWidth >= 1000;
    const room = () => {section.dataset.room = desk() ? innerWidth >= 1600 ? "wide" : "desk" : innerHeight < 480 ? "side" : "stack"};
    function spacing(strings) {
      if (!desk()) return innerHeight < 480 ? 34 : innerHeight < 800 ? 36 : undefined;
      const top = ui.board.getBoundingClientRect().top, main = document.getElementById("iv-main");
      const floor = (main || view).getBoundingClientRect().bottom, scrolled = main?.scrollTop || 0;
      return Math.floor(Math.max(36, Math.min(58, (floor - top - scrolled - 51) / strings)));
    }
    function range() {
      const base = inst(), all = grips.filter(Boolean).flatMap(g => g.strings).filter(f => f !== null);
      if (desk() || shown === "neck" || !all.length) return {from:0,to:base.frets,fill:desk()};
      const own = grips[at]?.strings.filter(f => f !== null) ?? all;
      const span = a => [Math.max(0,Math.min(...a) - 1),Math.min(base.frets,Math.max(...a,base.capo + 3))];
      let [from, to] = span(all);
      if (to - from > 6) [from, to] = span(own);
      return {from,to};
    }
    const fit = animate => board.fitRange(range(),{animate});

    // ------------------------------------------------------------ the page
    const loopKey = (which, label) => l("div",{class:"pa-set",role:"group","aria-label":label},
      stepKey(which,-1,"minus",label + " earlier"),
      l("button",{type:"button",class:"iv-btn pa-time","data-k":"pa-" + which,onclick:() => setLoop(which)},
        l("small",null,label),l("b",null,"")),
      stepKey(which,1,"plus",label + " later"));
    const prev = api.libraryOrigin?.();
    const back = prev && !prev.href.startsWith(HOME) ? prev : {label:"Songs",href:HOME};
    const youtube = "https://www.youtube.com/watch?v=" + song.video + (song.start ? "&t=" + song.start + "s" : "");
    const ui = {
      video:l("div",{class:"pa-video"}),
      poster:l("button",{type:"button",class:"pa-poster","data-k":"pa-start","aria-label":"Play " + song.title + ", " + song.artist,
        onclick:() => {start(); if (player) ui.next.focus({preventScroll:true})}},
        l("span",{class:"pa-disc"},Be("play")),l("b",null,"Play recording")),
      row:l("div",{class:"pa-row",role:"group","aria-label":"Chords in order"}),
      next:W({k:"pa-next",label:"Next chord",kind:"is-primary",onClick:next}),
      play:l("span",{class:"pa-slot"}), time:l("output",{class:"pa-clock","aria-label":"Time","aria-live":"off"},clock(0)),
      from:loopKey("from","Loop start"), to:loopKey("to","Loop end"), loop:l("span",{class:"pa-slot"}),
      speed:l("div",{class:"pa-speed"}),
      say:l("p",{class:"pa-say"}), clear:W({k:"pa-clear",label:"Clear taps",kind:"is-small",onClick:clear}),
      name:l("h2",{class:"pa-name"}), pick:l("span",{class:"pa-slot"}),
      hear:W({k:"pa-hear",label:"Hear chord",icon:"sound",onClick:hear}), shape:l("span",{class:"pa-shape"}), legend:l("p",{class:"iv-mk-legend"}),
      board:l("div",{class:"iv-ln-neck pa-board"})
    };
    const section = l("section",{class:"iv-along" + (count > 4 ? " is-many" : ""),"data-k":"play-along","data-title":song.title,"aria-label":"Play along"},
      head(back,l("div",{class:"pa-title"},l("h1",{class:"iv-h"},song.title),l("span",null,song.artist))),
      l("div",{class:"pa-stage"},ui.video,ui.poster),
      l("div",{class:"pa-chords"},l("p",{class:"pa-part"},l("b",null,"Chords"),song.chordNote),ui.row,ui.next),
      l("div",{class:"pa-ctl",role:"group","aria-label":"Recording"},
        l("div",{class:"pa-move"},ui.play,ui.time),ui.speed,l("div",{class:"pa-loop"},ui.from,ui.to,ui.loop)),
      l("div",{class:"pa-info"},ui.say,song.tuneNote && l("p",{class:"pa-tune"},song.tuneNote),
        l("a",{class:"iv-textlink",href:youtube,target:"_blank",rel:"noopener noreferrer"},"Open on YouTube ↗"),ui.clear),
      l("div",{class:"pa-neck"},l("div",{class:"pa-bar"},ui.name,ui.pick,ui.hear,ui.shape,ui.legend),ui.board));

    function hear() {
      const grip = grips[at], base = 48 + tones[at].root.pc;
      api.audio.audition(grip?.midis ?? tones[at].tones.map(t => base + t.semi),{src:"chord"});
    }
    function paintAt() {
      [...ui.row.children].forEach((b,i) => i === at ? b.setAttribute("aria-current","true") : b.removeAttribute("aria-current"));
      const chip = ui.row.children[at], box = ui.row;
      if (box.scrollWidth > box.clientWidth) box.scrollLeft = chip.offsetLeft - (box.clientWidth - chip.offsetWidth) / 2;
      ui.name.textContent = tones[at].sym;
      ui.shape.textContent = grips[at]?.shape ? grips[at].shape + " shape, capo " + ctx().capo : "";
      ui.next.querySelector("small")?.remove();
      ui.next.append(l("small",null,tones[(at + 1) % count].sym));
      ui.next.setAttribute("aria-label","Next chord, " + tones[(at + 1) % count].name);
    }
    function paintChords() {
      grips = tones.map(c => gripFor(c.ascii));
      setChildren(ui.row,...tones.map((c,i) => l("button",{type:"button",class:"pa-chord" + (grips[i] ? "" : " is-bare"),"data-k":"pa-chord-" + i,
        "aria-label":c.name + ", chord " + (i + 1) + " of " + count,onclick:() => show(i)},
        l("strong",null,c.sym),grips[i] && l("span",{class:"fw-chart","aria-hidden":"true"},grips[i].svg))));
      paintAt();
    }
    function paintNeck() {
      section.dataset.view = shown;
      const sc = scene(), symbol = window.IntervalMarks.symbol;
      const key = [["root","Root"],["tone","Chord note"]].map(([role,words]) => '<span class="iv-mk">' + symbol(role) + "<span>" + words + "</span></span>");
      if (sc.marks.length) key.push('<span class="iv-mk"><svg class="pa-x" viewBox="-9 -9 18 18" width="17" height="17" aria-hidden="true"><path d="M-5,-5L5,5M5,-5L-5,5"/></svg><span>Don’t play</span></span>');
      if (shown === "shape" && !grips[at]) key.push("<span>No single shape in this tuning. These are all its notes.</span>");
      ui.legend.innerHTML = key.join("");
      board ||= neck(ui.board,{onCell:(s,f) => api.audio.audition(inst().midiAt(s,f)),onResize:() => {if (live && board) fit(false)}});
      board.update(sc);
      if (shown === "shape" && !desk()) fit(true);
    }
    function paintPick() {
      setChildren(ui.pick,segmented({k:"pa-view",label:"On the neck",value:shown,
        options:[{value:"neck",label:"Whole neck"},{value:"shape",label:"One shape"}],
        onChange:v => {shown = v; save(); paintPick(); paintNeck(); fit(false)}}));
    }
    function paintLoop() {
      for (const which of ["from","to"]) {
        const box = ui[which], v = loop[which], set = box.querySelector(".pa-time");
        set.querySelector("b").textContent = v === null ? "Set" : clock(v,true);
        set.disabled = !player;
        box.classList.toggle("is-set",v !== null);
        [[0,-1],[2,1]].forEach(([k,by]) => {box.children[k].disabled = v === null || !fits(which,tenth(v + by * NUDGE))});
      }
      setChildren(ui.loop,W({k:"pa-loop",label:loop.on ? "Turn loop off" : "Turn loop on",icon:"loop",disabled:loop.to === null,
        onClick:() => {loop = {...loop,on:!loop.on}; save(); paintLoop(); look()}}));
    }
    function paintSay() {
      const taps = marks.filter(m => !m.start).length;
      const text = trouble ? LOST[trouble] + " The chords and the neck still work." :
        taps === 1 ? "1 change tapped. The neck follows it next time round." :
        taps ? taps + " changes tapped. The neck follows them next time round." :
        "Tap Next chord at each change. Next time round, the neck follows.";
      ui.say.setAttribute("aria-live",trouble ? "polite" : "off");
      if (ui.say.textContent !== text) ui.say.textContent = text;
      ui.say.classList.toggle("is-lost",!!trouble);
      ui.clear.hidden = !marks.length;
    }
    let drawn = "";
    function paint() {
      const playing = !!heard?.playing, options = offered();
      const speed = heard?.ready ? heard.rate : nearest();
      const key = JSON.stringify([!!player,playing,options,speed,trouble,!!heard?.duration]);
      if (key === drawn) return;
      drawn = key;
      ui.poster.hidden = !!player;
      ui.poster.lastChild.textContent = trouble ? "Try again" : "Play recording";
      setChildren(ui.play,W({k:"pa-play",label:playing ? "Pause" : trouble === "timeout" ? "Try again" : "Play",icon:playing ? "pause" : "play",onClick:toggle}));
      setChildren(ui.speed,l("span",{class:"pa-label"},"Speed"),segmented({k:"pa-speed",label:"Speed",value:speed,
        options:options.map(v => ({value:v,label:Math.round(v * 100) + "%"})),
        onChange:v => {rate = v; save(); player?.setRate(v); if (heard) heard = {...heard,rate:v}; paint()}}));
      if (!player) ui.time.textContent = clock(opening());
      paintLoop();
      paintSay();
    }

    // ------------------------------------------------------------ arriving and leaving
    ui.row.style.setProperty("--n",count);
    room();
    view.replaceChildren(section);
    paintPick(); paintChords(); paint(); paintNeck(); fit(false);
    const seen = () => {if (document.hidden) {cancelAnimationFrame(frame); frame = 0} else {look(); run()}};
    let sized = "";
    const sizes = new ResizeObserver(() => {
      room();
      const size = [innerWidth,innerHeight,spacing(inst().strings)].join();
      if (size === sized) return;
      sized = size;
      board.update(scene());
      fit(false);
    });
    for (const box of [section,document.getElementById("iv-main")]) if (box) sizes.observe(box);
    // After the mouse, the hand goes back to the change: Space is Next chord again. A keyboard keeps its own place.
    const ready = e => {
      if (player && e.detail > 0 && !e.target.closest("a,.pa-top")) ui.next.focus({preventScroll:true});
    };
    // Esc stops playback everywhere in Interval. It closes an open panel first.
    const halt = e => {
      if (e.key === "Escape" && !e.repeat && heard?.playing && !document.querySelector("dialog[open]")) player?.pause();
    };
    // The same song open in another window keeps one set of taps between them.
    const elsewhere = e => {
      if (e.key !== KEY && e.key !== null) return;
      ({loop, marks, rate, view:shown} = recall(song));
      moved = null;
      drawn = "";
      paintPick(); paint(); paintNeck(); fit(false);
    };
    section.addEventListener("click",ready);
    document.addEventListener("keydown",halt,true);
    document.addEventListener("visibilitychange",seen);
    window.addEventListener("storage",elsewhere);
    window.addEventListener("pagehide",drop);
    const offs = [
      api.context.subscribe(() => {paintChords(); paintNeck(); fit(false)}),
      // Interval’s own band or score takes over the room. A single note or chord does not.
      api.audio.onTransport(t => {if (t?.playing && player) player.pause()})
    ];
    return () => {
      if (!live) return;
      live = false;
      letGo();
      drop();
      sizes.disconnect();
      offs.forEach(off => off?.());
      document.removeEventListener("keydown",halt,true);
      document.removeEventListener("visibilitychange",seen);
      window.removeEventListener("storage",elsewhere);
      window.removeEventListener("pagehide",drop);
      board?.destroy?.();
    };
  }
  return {mount};
};
