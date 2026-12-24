/* marker table v1 (29 Nov 2026): what each mark on a neck means, how it is drawn, and what a legend calls it.
   One table for every neck and every legend: the neck (IVHost.neck) draws its markers with path() below, and a
   legend draws the same shapes from the same tokens, so the key can never disagree with the neck it explains.
   Shape carries function (square home, diamond chord root, circle tone, hexagon colour note); fill says "in the
   selection" (filled) or "available" (outlined); hue only names (red root, blue home, jade colour note). Rings are
   relationships (next chord, same pitch). Light means sound and is not a marker. Canon: dev/design/MARKERS.md. */
(function () {
  "use strict";
  if (window.IntervalMarks) return;
  const f2 = (n) => n.toFixed(2);

  // One contour for the face and its parallel rules. The WebGL shape has
  // radius 13 in local units. Offsetting the arcs keeps their centres fixed.
  function path(shape, M, o = 0) {
    if (shape === "diamond") {
      const h = M * 0.89 + o, r = M * 0.16 + o, c = Math.SQRT1_2, R = f2(r);
      const P = (x, y) => f2((x - y) * c) + "," + f2((x + y) * c);
      return "M" + P(-h + r, -h) + "L" + P(h - r, -h) + "A" + R + "," + R + " 0 0 1 " + P(h, -h + r) +
        "L" + P(h, h - r) + "A" + R + "," + R + " 0 0 1 " + P(h - r, h) +
        "L" + P(-h + r, h) + "A" + R + "," + R + " 0 0 1 " + P(-h, h - r) +
        "L" + P(-h, -h + r) + "A" + R + "," + R + " 0 0 1 " + P(-h + r, -h) + "Z";
    }
    if (shape === "square" || shape === "tonic") {
      const A = M * 0.9 + o, r = M * 0.17 + o, R = f2(r);
      return `M${f2(-A + r)},${f2(-A)} H${f2(A - r)} A${R},${R} 0 0 1 ${f2(A)},${f2(-A + r)} V${f2(A - r)} A${R},${R} 0 0 1 ${f2(A - r)},${f2(A)} H${f2(-A + r)} A${R},${R} 0 0 1 ${f2(-A)},${f2(A - r)} V${f2(-A + r)} A${R},${R} 0 0 1 ${f2(-A + r)},${f2(-A)} Z`;
    }
    if (shape === "hex") {
      // Match sdShape's rounded hexagon. The six arc centres lie on
      // the inner hexagon, with its top edge at y = 10.304 / 13.
      const R = M * 11.898 / 13, r = M * 0.16 + o, a = f2(r);
      let d = "";
      for (let i = 0; i < 6; i++) {
        const u = i * Math.PI / 3;
        const p = v => f2(R * Math.cos(u) + r * Math.cos(v)) + "," + f2(R * Math.sin(u) + r * Math.sin(v));
        d += (i ? "L" : "M") + p(u - Math.PI / 6) + "A" + a + "," + a + " 0 0 1 " + p(u + Math.PI / 6);
      }
      return d + "Z";
    }
    const R = f2(M + o);
    return `M-${R},0 A${R},${R} 0 1,0 ${R},0 A${R},${R} 0 1,0 -${R},0 Z`;
  }

  // The exposed lower corner of the home square, outside the diamond.
  // Keep the point clear of the string and the ink inside the fret.
  function homeCue(radius, ring = 0, span = Infinity, upright = false) {
    const r = radius + ring;
    const x = Math.min(r, upright ? span : Infinity);
    const y = Math.min(r, upright ? Infinity : span);
    const arm = .36 * radius;
    return 'M'+f2(x-arm)+','+f2(y)+'H'+f2(x)+'V'+f2(y-arm);
  }

  // the roles, in the order a legend lists them
  const ROLES = {
    home: { shape: "square", words: "home" },
    root: { shape: "diamond", words: "chord root" },
    tone: { shape: "circle", words: "chord tone" },
    colour: { shape: "hex", words: "colour note" },
    other: { shape: "hex", words: "only in the other" }, // one light v1: in two shapes compared, outlined = the second shape
    scale: { shape: "circle", words: "also in the key" },
    rest: { shape: "dot", words: "rest of the scale" },
    passing: { shape: "mini", words: "rest of the scale" }, // pc-uke-2: the rest of the scale behind a chord, named
    octave: { shape: "ring", words: "another octave" },
    next: { shape: "ring", words: "in the next chord" },
    same: { shape: "ring2", words: "same pitch" },
  };
  const ORDER = Object.keys(ROLES);

  // These figures teach a particular chord or its arpeggio. A scale,
  // interval, melody or progression can use exactly the same pitches.
  // Key on stable score IDs, never on the caption or a guessed triad.
  const chords = new Set([
    "chord-quality", "chord-inversion", "triad-voicings", "arpeggios", "compact-grips",
    "b02r-em", "b12-power", "b13-barre", "e03-voicings", "e03-power", "e03-qualities",
    "e03-sus", "e03-sevenths", "e05-caged", "e05-capo", "e07-ii-v-i", "e07-diatonic",
    "e08-borrow", "e09-guide", "e15-bass-upper", "e15-strum", "e15-treatments",
    "e16-groove", "mini16-open", "e17-capo", "e19-melody-first", "e19-move",
    "e20-chord", "hls-chart", "ml10-bass"
  ]);
  const parts = {
    "connection-landmarks": ["grips"], "b03-together": ["separate", "together", "reduced"],
    "b03-ballad": ["em", "three", "am"], "b05s-sailor": ["d"], "b05a-three": ["a", "e", "dm"],
    "b05c-cg": ["c", "g"], "b05w-three": ["g"],
    "b08-triads": ["g-notes-chord", "minor-arpeggio", "major-arpeggio"],
    "b13s-sevenths": ["a", "e", "d", "b7"], "e14-compact": ["full", "compact"],
    "e22-parts": ["v1", "v2"], "e35-four": ["d", "uke", "banjo"],
    "n02-barre5": ["bm", "c"], "n05-caged": ["c", "a", "g", "e", "d"],
    "n06-triads": ["c4"], "n07-major": ["chord"], "u03-c-am": ["c", "am"],
    "uke-u11": ["g-picked", "g-strum"], "ub02-chords": ["g", "c"],
    "ub03-sailor": ["d"], "ub04-loop": ["g"], "bj00-strings": ["strum"], "bj03-chords": ["c", "d"]
  };
  function chordFigure(example, variant) {
    const id = example.instrument === "ukulele" ? variant.id.replace(/-(high|low|d|baritone)$/, "") : variant.id;
    return chords.has(example.id) || !!parts[example.id]?.includes(id);
  }

  function shapeOf(n) {
    if (n.shape === "diamond") return "diamond";
    if (n.kind === "tonic" || n.shape === "square") return "square";
    if (n.shape === "hex" || n.pair === "a" || n.pair === "b" || n.tone === "b") return "hex";
    return "circle";
  }

  // A scene note's role. A ring is a separate relationship.
  function roleOf(n) {
    if (!n || n.kind === "route" || n.hidden) return null;
    if (n.small) return "rest";
    if (n.kind === "ghost" || n.dim) return n.mini ? "passing" : n.label === "" ? "rest" : "scale";
    const shape = shapeOf(n);
    if (shape === "diamond") return "root";
    if (shape === "square") return "home";
    if (shape === "hex") return n.pair === "b" ? "other" : "colour";
    return "tone";
  }

  function symbol(role, home = false) {
    const r = ROLES[role] ? role : "tone", s = ROLES[r].shape, M = 6.4;
    let g;
    if (s === "dot") g = `<circle class="mk-shape" r="3"/>`;
    else if (s === "mini") g = `<circle class="mk-shape" r="5.2"/>`;
    else if (s === "ring") g = `<path class="mk-shape mk-under" d="${path("circle", 4.9)}"/><circle class="mk-ring" r="7.9"/>`;
    else if (s === "ring2") g = `<path class="mk-shape mk-under" d="${path("circle", 3.2)}"/><circle class="mk-ring" r="5.9"/><circle class="mk-ring" r="8.7"/>`;
    else g = `<path class="mk-shape" d="${path(s, M)}"/>`;
    if (r === "root" && home === true) g += `<path class="fw-c-home" d="${homeCue(M)}"/>`;
    return `<svg viewBox="-9.5 -9.5 19 19" width="17" height="17" aria-hidden="true" focusable="false" class="mk-sym is-${r}">${g}</svg>`;
  }

  // terms v1: each role's words open the term that explains it (dev/design/TERMS.md); "only in the other" has none
  const TERM = { home: "tonic", root: "root", tone: "chord-tone", colour: "colour-note", scale: "diatonic", rest: "scale", passing: "scale", octave: "octave", next: "chord-tone", same: "unison" };

  // items: [{ role, words }] -> <p class="iv-mk-legend">; words are the view's own, never the role's name alone
  function legend(items, el) {
    el = el || document.createElement("p");
    el.className = "iv-mk-legend";
    el.setAttribute("aria-label", "What the marks mean");
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const html = (items || [])
      .filter((x) => x && x.words)
      .map((x) => {
        const id = /^[a-z0-9-]+$/.test(x.term || "") ? x.term : TERM[x.role];
        return id
          ? `<a class="iv-mk iv-term" href="#/library/terms/${id}" data-term="${id}" aria-haspopup="dialog" aria-expanded="false">${symbol(x.role,x.home)}<span>${esc(x.words)}</span></a>`
          : `<span class="iv-mk">${symbol(x.role,x.home)}<span>${esc(x.words)}</span></span>`;
      })
      .join("");
    if (el.__h !== html) { el.__h = html; el.innerHTML = html; }
    el.hidden = !html;
    return el;
  }

  // the roles present among a scene's notes, with the words a view gave them; rings by kind ("ring:octave")
  function present(notes, words) {
    const seen = new Set();
    for (const n of notes || []) {
      const r = roleOf(n);
      if (!r) continue;
      seen.add(r);
      if (r === "root" && n.home) seen.add("homeRoot");
      if (n.shape === "square" && !(r === "root" && n.home)) seen.add("home");
      if (n.ring) seen.add("ring:" + n.ring);
    }
    const out = [];
    const add = (k, role) => {
      if (!seen.has(k) || !words[k]) return;
      const item = { role, words: words[k] };
      if (role === "root" && seen.has("homeRoot") && words.homeRoot) {
        item.words = words.homeRoot;
        item.home = true;
      }
      if (words.terms?.[k]) item.term = words.terms[k];
      out.push(item);
    };
    for (const r of ORDER) add(r, r);
    for (const k of Object.keys(words)) if (k.startsWith("ring:")) add(k, k === "ring:unison" ? "same" : k === "ring:octave" ? "octave" : "next");
    return out;
  }

  window.IntervalMarks = Object.freeze({ ROLES, ORDER, TERM, homeCue, path, ringPath: path, chordFigure, shapeOf, roleOf, symbol, legend, present });
})();
