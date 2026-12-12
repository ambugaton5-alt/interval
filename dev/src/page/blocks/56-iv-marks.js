/* marker table v1 (29 Nov 2026): what each mark on a neck means, how it is drawn, and what a legend calls it.
   One table for every neck and every legend: the neck (IVHost.neck) draws its markers with path() below, and a
   legend draws the same shapes from the same tokens, so the key can never disagree with the neck it explains.
   Shape carries function (square home, diamond chord root, circle tone, hexagon colour note); fill says "in the
   selection" (filled) or "available" (outlined); hue only names (red root, blue colour note). Rings are
   relationships (next chord, same pitch). Light means sound and is not a marker. Canon: dev/design/MARKERS.md. */
(function () {
  "use strict";
  if (window.IntervalMarks) return;
  const f2 = (n) => n.toFixed(2);

  // M is the marker's radius in px, as the neck sizes it (Folio v2: crisp die-cut bevel radii synced 1:1 with WebGL sdShape)
  function path(shape, M) {
    if (shape === "diamond") {
      // the key root's square turned 45 degrees: crisp architectural corners (r = 0.16M)
      const h = M * 0.89, r = M * 0.16, c = Math.SQRT1_2, R = f2(r);
      const P = (x, y) => f2((x - y) * c) + "," + f2((x + y) * c);
      return "M" + P(-h + r, -h) + "L" + P(h - r, -h) + "A" + R + "," + R + " 0 0 1 " + P(h, -h + r) +
        "L" + P(h, h - r) + "A" + R + "," + R + " 0 0 1 " + P(h - r, h) +
        "L" + P(-h + r, h) + "A" + R + "," + R + " 0 0 1 " + P(-h, h - r) +
        "L" + P(-h, -h + r) + "A" + R + "," + R + " 0 0 1 " + P(-h + r, -h) + "Z";
    }
    if (shape === "square") {
      // true circular-arc corners (r = 0.17M) so SVG outline and WebGL sdBox match to < 0.05 px
      const A = M * 0.9, r = M * 0.17, R = f2(r);
      return `M${f2(-A + r)},${f2(-A)} H${f2(A - r)} A${R},${R} 0 0 1 ${f2(A)},${f2(-A + r)} V${f2(A - r)} A${R},${R} 0 0 1 ${f2(A - r)},${f2(A)} H${f2(-A + r)} A${R},${R} 0 0 1 ${f2(-A)},${f2(A - r)} V${f2(-A + r)} A${R},${R} 0 0 1 ${f2(-A + r)},${f2(-A)} Z`;
    }
    if (shape === "hex") {
      // crisp flat-top hexagon (apo = 0.9526M, corner chamfer c = 0.15 -> r = 0.16M, synced with sdShape!)
      const R = M * 1.1, c = 0.15,
        V = [0, 1, 2, 3, 4, 5].map((i) => [R * Math.cos((Math.PI / 3) * i), R * Math.sin((Math.PI / 3) * i)]),
        lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      let d = "";
      for (let i = 0; i < 6; i++) {
        const p = V[i], s0 = lp(p, V[(i + 5) % 6], c), s1 = lp(p, V[(i + 1) % 6], c);
        d += (i ? "L" : "M") + f2(s0[0]) + "," + f2(s0[1]) + " Q" + f2(p[0]) + "," + f2(p[1]) + " " + f2(s1[0]) + "," + f2(s1[1]) + " ";
      }
      return d + "Z";
    }
    return `M${-M},0 A${M},${M} 0 1,0 ${M},0 A${M},${M} 0 1,0 ${-M},0 Z`;
  }

  // Exact Euclidean parallel-offset ring path around a marker of radius M at distance off (matches WebGL sdShape iso-contour)
  function ringPath(shape, M, off) {
    const o = +off || 0;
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
      const R = M * 1.1 + o / 0.8660254, c = Math.min(0.24, (0.15 * M * 1.1 + o * 0.45) / R),
        V = [0, 1, 2, 3, 4, 5].map((i) => [R * Math.cos((Math.PI / 3) * i), R * Math.sin((Math.PI / 3) * i)]),
        lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      let d = "";
      for (let i = 0; i < 6; i++) {
        const p = V[i], s0 = lp(p, V[(i + 5) % 6], c), s1 = lp(p, V[(i + 1) % 6], c);
        d += (i ? "L" : "M") + f2(s0[0]) + "," + f2(s0[1]) + " Q" + f2(p[0]) + "," + f2(p[1]) + " " + f2(s1[0]) + "," + f2(s1[1]) + " ";
      }
      return d + "Z";
    }
    const R = f2(M + o);
    return `M-${R},0 A${R},${R} 0 1,0 ${R},0 A${R},${R} 0 1,0 -${R},0 Z`;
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
    next: { shape: "ring", words: "in the next chord" },
    same: { shape: "ring2", words: "same pitch" },
  };
  const ORDER = Object.keys(ROLES);

  // a scene note (as IVHost.neck takes it) -> its role; rings are reported separately
  function roleOf(n) {
    if (!n || n.kind === "route" || n.hidden) return null;
    const back = n.kind === "ghost" || n.dim; // drawn quietly: available, not in the selection
    if (back) return n.mini ? "passing" : n.label === "" ? "rest" : "scale";
    if (n.shape === "diamond") return "root";
    if (n.kind === "tonic" || n.shape === "square") return "home";
    // two shapes compared (one light v1): a note in only the first is the filled hexagon, only the second outlined;
    // a note in both is an ordinary mark (neck first v5: the key read pair "a" as a chord tone)
    if (n.pair === "a") return "colour";
    if (n.pair === "b") return "other";
    if (n.pair === "ab") return "tone";
    if (n.tone === "b") return "colour";
    return "tone";
  }

  function symbol(role) {
    const r = ROLES[role] ? role : "tone", s = ROLES[r].shape, M = 6.4;
    let g;
    if (s === "dot") g = `<circle class="mk-shape" r="3"/>`;
    else if (s === "mini") g = `<circle class="mk-shape" r="5.2"/>`;
    else if (s === "ring") g = `<path class="mk-shape mk-under" d="${path("circle", 5)}"/><circle class="mk-ring" r="7.6"/>`;
    else if (s === "ring2") g = `<path class="mk-shape mk-under" d="${path("circle", 4.4)}"/><circle class="mk-ring" r="6.4"/><circle class="mk-ring" r="8.6"/>`;
    else g = `<path class="mk-shape" d="${path(s, M)}"/>`;
    return `<svg viewBox="-9.5 -9.5 19 19" width="17" height="17" aria-hidden="true" focusable="false" class="mk-sym is-${r}">${g}</svg>`;
  }

  // terms v1: each role's words open the term that explains it (dev/design/TERMS.md); "only in the other" has none
  const TERM = { home: "tonic", root: "root", tone: "chord-tone", colour: "colour-note", scale: "diatonic", rest: "scale", passing: "scale", next: "target-note", same: "unison" };

  // items: [{ role, words }] -> <p class="iv-mk-legend">; words are the view's own, never the role's name alone
  function legend(items, el) {
    el = el || document.createElement("p");
    el.className = "iv-mk-legend";
    el.setAttribute("aria-label", "What the marks mean");
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const html = (items || [])
      .filter((x) => x && x.words)
      .map((x) => {
        const id = TERM[x.role];
        return id
          ? `<a class="iv-mk iv-term" href="#/library/terms/${id}" data-term="${id}" aria-haspopup="dialog" aria-expanded="false">${symbol(x.role)}<span>${esc(x.words)}</span></a>`
          : `<span class="iv-mk">${symbol(x.role)}<span>${esc(x.words)}</span></span>`;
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
      r && seen.add(r);
      n && n.ring && seen.add("ring:" + n.ring);
    }
    const out = [];
    for (const r of ORDER) if (seen.has(r) && words[r]) out.push({ role: r, words: words[r] });
    for (const k of Object.keys(words)) if (k.startsWith("ring:") && seen.has(k)) out.push({ role: k === "ring:unison" ? "same" : "next", words: words[k] });
    return out;
  }

  window.IntervalMarks = Object.freeze({ ROLES, ORDER, TERM, path, ringPath, roleOf, symbol, legend, present });
})();
