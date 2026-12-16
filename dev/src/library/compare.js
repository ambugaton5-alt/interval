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
    const shape = root ? "diamond" : "circle";
    const g = ne("g", {"data-id":id, "data-label":note, transform:"translate("+x+","+y+")"},
      "udf-n " + (root ? "k-note s-dia" : moved ? "k-chord t-a" : "k-scale"));
    g.__n = {kind:"note", shape};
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
  return {host, render(fn) { paint = fn; lastWidth = 0; draw(); },
    sound(side, indices) {
      for (const g of notes.children)
        g.classList.toggle("is-sounding", indices.some(i => g.dataset.id === side + i));
    }};
}

return {
  id:"practice", title:"Tools", icon:"practice",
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
    const directory = ivTools.entries().filter(x => x.group === "Tools" && x.key !== "compare");
    this.directory = l("nav", {class:"iv-tool-list", "aria-label":"More tools"},
      l("h2", {class:"iv-h"}, "More tools"),
      directory.map(({key, title, sub, href, run, icon}) =>
        l(href ? "a" : "button", {href, type:href ? null : "button", "data-k":"tool-"+key, onclick:run},
          Be(icon), l("span", null, l("strong", null, title), l("small", null, sub)), l("span", {"aria-hidden":"true"}, "›"))));
  },
  deactivate() {
    if (this.api.audio.current()?.owner === "Compare chords") this.api.audio.stopAll(60);
  },
  primary() { this.play("both"); },
  play(which, row) {
    const {left, right, label} = this.pair, audio = this.api.audio;
    if (!this.api.context.prefs().sound) {
      this.api.receipt({text:"Sound is off", detail:"Turn sound on in the volume controls to hear the chords."});
      return;
    }
    this.deactivate();
    const indices = row == null ? [0,1,2] : [row];
    const order = which === "both" ? ["a","b"] : [which];
    const steps = order.map((side, j) => {
      const chord = side === "a" ? left : right;
      const shape = row == null && this.grips?.[side];
      const strings = shape ? shape.dataset.midis.split(",").flatMap((m,s) => m ? [s] : []) : null;
      const midis = shape ? shape.dataset.midis.split(",").filter(Boolean).map(Number) : indices.map(i => chord.notes[i].midi);
      const duration = row == null ? 1.4 : .85;
      return {side, at:j * duration, len:duration-.06, ...(row == null ? {midis,strings,roll:.018} : {midi:midis[0]})};
    });
    const paint = side => {
      this.sheet.sound(side, side ? indices : []);
      if (row == null && this.grips?.[side]) window.IntervalLight?.strumChart(this.grips[side],false);
      this.view.querySelectorAll("[data-side]").forEach(el => el.classList.toggle("is-playing", el.dataset.side === side));
    };
    audio.playScore(steps, {owner:"Compare chords", label, place:"practice", href:location.hash,
      tempo:75, exact:true, onStep:step => paint(step.side), onDone:() => paint(null)});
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
      const next = ivTools.compare({...state, ...patch});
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
    const swap = () => change({from:state.to, to:state.from});
    const controls = l("div", {class:"iv-cmp-pick"},
      select("root", "Root", roots),
      select("from", "From", qualities),
      l("button", {type:"button", title:"Swap chords", "aria-label":"Swap chords", "data-k":"cmp-swap", onclick:swap}, "⇄"),
      select("to", "To", qualities.filter(([k]) => k !== state.from)));
    const rows = [2,1,0].map(i => {
      const a = left.notes[i], b = right.notes[i], d = b.midi-a.midi;
      const n = Math.abs(d);
      const text = d ? (d < 0 ? "Down " : "Up ") + n + (n === 1 ? " semitone" : " semitones") : "Same " + (i === 0 ? "root" : i === 1 ? "third" : "fifth");
      const motion = d ? a.name + (d < 0 ? " falls to " : " rises to ") + b.name : a.name;
      return {i,a,b,d,text,motion};
    });
    const held = rows.filter(r => !r.d).reverse().map(r => r.a.name);
    this.summary = rows.filter(r => r.d).map(r => r.motion + ".").join(" ") + " " +
      held.join(" and ") + (held.length === 1 ? " stays put." : " stay put.");
    const hearing = (side, chord) => W({k:"cmp-"+side, label:chord.name, title:"Hear " + chord.label,
      icon:"play", kind:"is-quiet", onClick:() => this.play(side)});
    const matched = state.root === "F" && [state.from,state.to].sort().join() === "maj,min";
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
    const diagram = l("div", {class:"iv-cmp-diagram"}, this.sheet.host,
      l("div", {class:"iv-cmp-voices"}, rows.map(({i,a,b,text,motion,d}) =>
        l("button", {type:"button", "data-k":"cmp-voice-"+i, class:d ? "is-move" : "",
          "aria-label":"Hear " + motion + ", " + text, title:"Hear " + a.name + " → " + b.name,
          onclick:() => this.play("both",i)}, Be("play"), text))));
    const grip = c => l("a", {class:"iv-textlink", href:"#/library/chords/"+encodeURIComponent(c.symbol)}, c.name + " grips");
    const origin = this.origin;
    const back = origin ? W({k:"pr-back", label:origin.label, href:origin.href, kind:"is-quiet is-small", icon:"back"}) : null;
    if (back) back.setAttribute("aria-label", origin.label + " · Back to " + origin.title);
    be(this.view, l("section", {class:"iv-cmp", "aria-label":"Compare chords"},
      back,
      l("header", null, l("h1", {class:"iv-h"}, "Compare chords"), ivPinButton()), controls, sounds, diagram,
      l("p", {class:"iv-cmp-summary"}, this.summary),
      l("div", {class:"iv-cmp-links"}, matched && l("a", {class:"iv-textlink", "data-k":"cmp-practice", href:"#/library/practice"}, "Practice · 10 min"),
        grip(left), grip(right), l("a", {class:"iv-textlink", href:"#/library/E03"}, "How chords work"))),
      this.directory);
    this.sheet.render((w, ink, mark) => {
      const end = Math.round(w*.15);
      rows.forEach(({i,a,b,d}, j) => {
        const y = 39 + j*62, delta = Math.sign(d)*Math.min(12, 6+Math.abs(d)*2);
        const x1 = end+24, x2 = w-x1, y1 = y+delta, y2 = y-delta;
        const dy = delta*2/(x2-x1);
        const gap = d ? Math.min(80, w*.218) : 56;
        const x = w/2-gap, z = w/2+gap;
        const line = "M"+x1+","+y1+"L"+x+","+(y+dy*gap)+"M"+z+","+(y-dy*gap)+"L"+x2+","+y2;
        ink.append(ne("path", {d:line+(d ? "m-7,-4l7,4 -7,4" : "")}, d ? "is-move" : ""));
        mark("a"+i, end, y1, a.name, d, i === 0);
        mark("b"+i, w-end, y2, b.name, d, i === 0);
      });
    });
  },
};
};
