// Loaded on the first visit to Tools. The app keeps ownership of the shell and audio.
"use strict";
window.IVCompare = function ({l, ne, be, W, Be, F, pt, ivMenu, ivPinButton, ivTools}) {
// A diagram is a sheet, without instrument contact metadata. Folio owns its
// light, printed guides and dies. The same SVG remains usable on Flat.
function ivDiagram(name, height) {
  const svg = ne("svg", {height, "aria-hidden":"true"}, "udf-neck");
  const host = l("div", {class:"udf-board iv-diagram-sheet", "data-diagram":name},
    l("div", {class:"udf-scroller"}, svg));
  const guides = ne("g", {}, "udf-l-links"), notes = ne("g", {}, "udf-l-notes");
  svg.append(guides, notes);
  const mark = (id, x, y, note, moved, root) => {
    const shape = root ? "diamond" : moved ? "hex" : "circle";
    const cls = root ? "udf-n k-note s-dia" : moved ? "udf-n k-note s-hex p-a" : "udf-n k-note";
    const g = ne("g", {"data-id":id, "data-label":note, transform:"translate("+x+","+y+")"}, cls);
    g.__n = {kind:"note", shape, ...(moved && !root ? {tone:"b"} : {})};
    g.__xy = [x, y];
    const size = [...note].length > 1 ? 17 : 20;
    const label = ne("text", {"font-size":size, y:size*.36, "text-anchor":"middle"}, "udf-n-label");
    label.textContent = note;
    g.append(ne("path", {d:window.IntervalMarks.path(shape,20), "data-radius":20}, "udf-n-shape"), label);
    notes.append(g);
  };
  let paint, lastWidth = 0;
  function draw() {
    const w = Math.round(svg.getBoundingClientRect().width);
    if (!paint || !w || w === lastWidth) return;
    lastWidth = w;
    guides.replaceChildren();
    notes.replaceChildren();
    paint(w, guides, mark);
  }
  new ResizeObserver(draw).observe(svg);
  return {host, render(fn, nextHeight) { if (nextHeight) svg.setAttribute("height", nextHeight); paint = fn; lastWidth = 0; draw(); },
    sound(side, indices) {
      for (const g of notes.children) {
        const on = indices.some(i => g.dataset.id === side + i);
        g.classList.toggle("is-sounding", on);
        if (g.__xy) window.IntervalLight?.pose?.(host, g.dataset.id, on ? { x: g.__xy[0], y: g.__xy[1], lift: -0.35, glow: 0.72 } : null);
      }
    }};
}

return {
  id:"practice", title:"Tools", icon:"tools",
  mount(host, api) {
    this.api = api;
    this.sheet = ivDiagram("triads", 202);
    this.view = l("div", {class:"iv-page iv-practice iv-tools"});
    host.append(this.view);
    const setup = () => {
      const {instrument,tuning,capo,hand} = api.context.get();
      return [instrument,tuning,capo,hand].join("/");
    };
    let last = setup();
    api.context.subscribe(() => {
      const key = setup();
      if (last === key) return;
      last = key;
      if (!host.hidden && this.pair) this.render(this.pair);
    });
    // Keep one directory in reading order. Jump within this page without
    // replacing the comparison URL or disturbing a Library return.
    const tools = ivTools.entries().filter(x => x.group === "Tools" && x.key !== "compare");
    const places = {fretboard:"Fretboard", library:"Library"};
    const jump = (section, target) => {
      section.scrollIntoView({block:"start", behavior:"instant"});
      target.focus({preventScroll:true});
    };
    this.showTools = () => jump(this.directory, this.directory.querySelector("[data-k=tool-pulse]"));
    const back = () => jump(this.view, this.view.querySelector("[data-k=cmp-tools]"));
    const quick = [
      tools.find(t => t.key === "pulse"),
      {key:"tuner", title:"Tuner", icon:"tuner", run:() => window.IntervalTunerOpen()},
      tools.find(t => t.key === "tune")
    ];
    this.directory = l("nav", {id:"iv-all-tools", class:"iv-tool-list", "aria-label":"All tools",
      onkeydown:e => {
        if (e.key !== "Escape" || e.defaultPrevented || !this.view.querySelector("[data-k=cmp-tools]").offsetWidth) return;
        e.preventDefault();
        e.stopPropagation();
        back();
      }},
      l("div", {class:"iv-tool-heading"}, l("h2", {class:"iv-h"}, "All tools"),
        l("button", {type:"button", class:"iv-tool-jump", "data-k":"cmp-return", onclick:back}, "Compare chords", Be("arrow"))),
      l("div", {class:"iv-tool-quick"}, quick.map(({key,title,icon,run}) =>
        l("button", {type:"button", "data-k":"tool-"+key, onclick:run, "aria-haspopup":"dialog"}, Be(icon), title))),
      tools.filter(t => t.href).map(({key, title, sub, href, icon}) =>
        l("a", {href, "data-k":"tool-"+key}, Be(icon),
          l("span", null, l("strong", null, title), l("small", null, sub)),
          l("span", {class:"iv-tool-place"}, places[href.split("/")[1]], Be("next")))));
  },
  deactivate() {
    if (this.api.audio.current()?.owner === "Compare chords") this.api.audio.stopAll(60);
  },
  primary() { this.play("both"); },
  play(which, row, rowPair) {
    const {left, right, label} = this.pair, audio = this.api.audio;
    if (!this.api.context.prefs().sound) {
      this.api.receipt({text:"Sound is off", detail:"Turn sound on in the volume controls to hear the chords."});
      return;
    }
    this.deactivate();
    const order = which === "both" ? ["a","b"] : [which];
    const steps = order.map((side, j) => {
      const chord = side === "a" ? left : right;
      const shape = row == null && this.grips?.[side];
      const strings = shape ? shape.dataset.midis.split(",").flatMap((m,s) => m ? [s] : []) : null;
      const midis = row != null
        ? [rowPair ? (side === "a" ? rowPair.a.midi : rowPair.b.midi) : chord.notes[row].midi]
        : (shape ? shape.dataset.midis.split(",").filter(Boolean).map(Number) : chord.notes.map(n => n.midi));
      const duration = row == null ? 1.4 : .85;
      return {side, at:j * duration, len:duration-.06, indices: row == null ? chord.notes.map((_, k) => k) : [row], ...(row == null ? {midis,strings,roll:.018} : {midi:midis[0]})};
    });
    const paint = (side,step,duration) => {
      this.sheet.sound(side, step ? step.indices : []);
      if (row == null) {
        for (const [key, fig] of Object.entries(this.grips || {})) {
          if (key === side) window.IntervalLight?.strumChart(fig,false,step.vel??.8,duration,step.roll*1000);
          else if (fig) window.IntervalLight?.stopChart?.(fig);
        }
      }
      this.view.querySelectorAll("[data-side]").forEach(el => el.classList.toggle("is-playing", el.dataset.side === side));
    };
    audio.playScore(steps, {owner:"Compare chords", label, place:"practice", href:location.hash,
      tempo:75, exact:true, onStep:(step,duration) => paint(step.side,step,duration), onDone:() => paint(null)});
  },
  route(path, query) {
    this.deactivate();
    this.api.setLocalNav(this.id, null);
    this.origin = this.api.libraryOrigin?.() || (this.lastHref === location.hash ? this.origin : null);
    this.lastHref = location.hash;
    this.render(ivTools.compare(query));
    this.api.restoreLibrary(this.view);
  },
  render(pair) {
    this.deactivate();
    this.pair = pair;
    const {left, right, state} = pair;
    const change = patch => {
      const merged = {...state, ...patch};
      if ("root" in patch && !("toRoot" in patch) && state.toRoot === state.root) merged.toRoot = patch.root;
      const next = ivTools.compare(merged);
      history.replaceState(history.state, "", next.href);
      this.lastHref = next.href;
      if (!window.IVStand) window.ivStandLoad?.().then(s => {
        if (location.hash === next.href) s.checkpoint?.();
      }, () => {});
      this.render(next);
      this.api.announce(next.label + ". " + this.summary);
    };
    const select = (field, title, choices) => {
      const key = "cmp-" + field;
      const menu = ivMenu({k:key, label:title, title, value:state[field],
        options:choices.map(([value,label]) => ({value,label,short:label === "Diminished" ? "Dim" : label === "Augmented" ? "Aug" : label})),
        onChange:value => {
          change({[field]:value});
          this.view.querySelector('[data-k="' + key + '"]')?.focus({preventScroll:true});
        }});
      return menu;
    };
    const qualities = Object.entries(ivTools.qualities).map(([k,[title]]) => [k,title]);
    const roots = ivTools.roots.map(k => [k,F(pt(k).sp)]);
    const swap = () => change({root:state.toRoot, toRoot:state.root, from:state.to, to:state.from});
    const toChoices = state.toRoot === state.root ? qualities.filter(([k]) => k !== state.from) : qualities;
    const controls = l("div", {class:"iv-cmp-pick"},
      l("div", {class:"iv-cmp-side"},
        select("root", "Root", roots),
        select("from", "From", qualities)),
      l("button", {type:"button", title:"Swap chords", "aria-label":"Swap chords", "data-k":"cmp-swap", onclick:swap}, Be("changes")),
      l("div", {class:"iv-cmp-side"},
        select("toRoot", "To root", roots),
        select("to", "To", toChoices)));
    const sourcePairs = pair.pairs || [2,1,0].map(i => {
      const a = left.notes[i], b = right.notes[i];
      return { i, a, b, d: b.midi - a.midi, fixedLabel: i === 0 ? "root" : i === 1 ? "third" : "fifth" };
    });
    const rows = sourcePairs.map((p, idx) => {
      const { i, a, b, d, fixedLabel } = p;
      const n = Math.abs(d);
      const text = d ? (d < 0 ? "Down " : "Up ") + n + (n === 1 ? " semitone" : " semitones") : "Same " + (fixedLabel || a.name);
      const motion = d ? a.name + (d < 0 ? " falls to " : " rises to ") + b.name : a.name;
      return { i, idx, a, b, d, text, motion };
    });
    const held = rows.filter(r => !r.d).reverse().map(r => r.a.name);
    const moveStr = rows.filter(r => r.d).map(r => r.motion + ".").join(" ");
    const heldStr = held.length ? held.join(" and ") + (held.length === 1 ? " stays put." : " stay put.") : "Every voice moves.";
    this.summary = [moveStr, heldStr].filter(Boolean).join(" ");
    const hearing = (side, chord) => W({k:"cmp-"+side, label:chord.name, title:"Hear " + chord.label,
      icon:"play", kind:"is-quiet", onClick:() => this.play(side)});
    const matched = state.root === state.toRoot && state.root === "F" && [state.from,state.to].sort().join() === "maj,min";
    this.grips = {};
    const hear = (side, chord) => l("div", {"data-side":side}, hearing(side,chord),
      l("div", {class:"iv-cmp-grip"}),
      l("small", null, chord.notes.map(n => n.degree).join(" · ")));
    const sounds = l("div", {class:"iv-cmp-sounds"},
      hear("a",left), W({k:"cmp-both", label:"Hear change", icon:"play", kind:"is-primary", onClick:() => this.primary()}), hear("b",right));
    const display = () => {
      if (this.pair !== pair) return;
      for (const [i, slot] of sounds.querySelectorAll(".iv-cmp-grip").entries()) {
        const fig = ivTools.grip(i ? right.symbol : left.symbol, null, matched);
        if (!fig) {
          slot.textContent = "Tones only";
          continue;
        }
        this.grips[i ? "b" : "a"] = fig;
        slot.append(fig);
        if (this.api.context.get().capo) slot.append(l("small", null, fig.dataset.shape + " shape"));
      }
    };
    // FWChart reads tuning and handedness from the installed shell. A cold
    // deep link may mount the place before window.interval is assigned.
    if (window.IntervalChords && window.interval) display();
    else window.IVChordsLoad().then(display, display);
    const isFour = rows.length > 3;
    const diagram = l("div", {class:`iv-cmp-diagram${isFour ? " is-4" : ""}`}, this.sheet.host,
      l("div", {class:"iv-cmp-voices"}, rows.map(r =>
        l("button", {type:"button", "data-k":"cmp-voice-"+r.i, class:r.d ? "is-move" : "",
          "aria-label":"Hear " + r.motion + ", " + r.text, title:"Hear " + r.a.name + " → " + r.b.name,
          onclick:() => this.play("both",r.i,r)}, Be("play"), r.text))));
    const grip = c => l("a", {class:"iv-textlink", href:"#/library/chords/"+encodeURIComponent(c.symbol)}, c.name + " grips");
    const origin = this.origin;
    const back = origin ? W({k:"pr-back", label:origin.label, href:origin.href, kind:"is-quiet is-small", icon:"back"}) : null;
    if (back) back.setAttribute("aria-label", origin.label + " · Back to " + origin.title);
    const rootName = F(pt(state.root).sp);
    const chemMoves = [
      ["maj", "min", "3 → ♭3"],
      ["maj", "sus4", "3 → 4"],
      ["maj", "sus2", "3 → 2"],
      ["maj", "maj7", "R → 7"],
      ["maj7", "dom7", "7 → ♭7"],
      ["min", "m7", "R → ♭7"],
    ];
    const chemLabel = (q) => q === "dom7" ? "7" : q === "maj" ? "Maj" : q === "min" ? "Min" : q;
    const chemStrip = l("div", {class:"iv-cmp-chem", role:"group", "aria-label":`One-fret moves from ${rootName}`},
      l("span", {class:"iv-cmp-chem-l"}, `One-fret moves from ${rootName}`),
      chemMoves.map(([from, to, delta]) => {
        const active = state.root === state.toRoot && state.from === from && state.to === to;
        return l("button", {
          type:"button",
          "data-k":`cmp-chem-${from}-${to}`,
          "aria-pressed":String(active),
          title:`Compare ${rootName} ${chemLabel(from)} and ${chemLabel(to)} (${delta})`,
          onclick:() => change({root:state.root, toRoot:state.root, from, to}),
        }, `${chemLabel(from)} → ${chemLabel(to)}`, l("small", null, delta));
      }));
    be(this.view, l("section", {class:"iv-cmp", "aria-label":"Compare chords"},
      back,
      l("header", null, l("h1", {class:"iv-h", "aria-label":"Compare chords"}, "Compare", l("span", null, " chords")),
        l("button", {type:"button", class:"iv-tool-jump", "data-k":"cmp-tools", "aria-controls":"iv-all-tools", onclick:this.showTools}, "All tools", Be("arrow")),
        ivPinButton()), controls, sounds, diagram,
      l("p", {class:"iv-cmp-summary"}, this.summary),
      chemStrip,
      l("div", {class:"iv-cmp-links"}, matched && l("a", {class:"iv-textlink", "data-k":"cmp-practice", href:"#/library/practice"}, "Practice · Major to minor"),
        grip(left), grip(right), l("a", {class:"iv-textlink", href:"#/library/E03"}, "How chords work"))),
      this.directory);
    this.sheet.render((w, ink, mark) => {
      const end = Math.round(w*.15);
      const y0 = isFour ? 32 : 39, step = isFour ? 52 : 62;
      rows.forEach(({i,a,b,d}, j) => {
        const y = y0 + j*step, delta = Math.sign(d)*Math.min(12, 6+Math.abs(d)*2);
        const x1 = end+24, x2 = w-x1, y1 = y+delta, y2 = y-delta;
        const dy = delta*2/(x2-x1);
        const gap = d ? Math.min(80, w*.218) : 56;
        const x = w/2-gap, z = w/2+gap;
        const line = "M"+x1+","+y1+"L"+x+","+(y+dy*gap)+"M"+z+","+(y-dy*gap)+"L"+x2+","+y2;
        ink.append(ne("path", {d:line+(d ? "m-7,-4l7,4 -7,4" : "")}, d ? "is-move" : ""));
        mark("a"+i, end, y1, a.name, d, a.degree === "1");
        mark("b"+i, w-end, y2, b.name, d, b.degree === "1");
      });
    }, isFour ? 220 : 202);
  },
};
};
