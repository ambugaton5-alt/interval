function On(t) {
  Object.assign(Lo, t);
}
var Fo = (t) => {
    let v = t?.fretSpacing || Lo.fretSpacing;
    return v === "true" || v === "compressed" ? v : "even";
  },
  fwSq = (t) => (t === "true" ? _t : t === "compressed" ? _t ** 0.5 : 1),
  fwMa = (t, A) =>
    Fo(t) === "compressed"
      ? Math.min(A.minFw, 33) / Aa("compressed", A.land ? Math.min(13, t?.neck?.to ?? 22) : (t?.neck?.to ?? 22))
      : 0,
  Aa = (t, e) => {
    let q = fwSq(t);
    return q === 1 ? 1 : q ** (e - xs);
  },
  Yt = (t, e) => {
    let q = fwSq(t);
    return q === 1 ? e : (q ** (1 - xs) * (1 - q ** e)) / (1 - q);
  },
  Ia = (t, e) => {
    let q = fwSq(t);
    return q === 1 ? e : Math.log(1 - (e * (1 - q)) / q ** (1 - xs)) / Math.log(q);
  };
function ne(t, e = {}, n) {
  let o = document.createElementNS(Po, t);
  n && o.setAttribute("class", n);
  for (let s in e) o.setAttribute(s, e[s]);
  return o;
}
function ue(t, e) {
  for (let n in e) {
    let o = e[n];
    o == null ? t.removeAttribute(n) : t.getAttribute(n) !== String(o) && t.setAttribute(n, o);
  }
}
var O = (t) => Math.round(t * 10) / 10;
function je(t, e, n, o, s) {
  let i = t.__keyed || new Map(),
    a = new Map();
  for (let c of e) {
    let d = n(c);
    if (a.has(d)) continue;
    let f = i.get(d);
    (f || ((f = o(c)), (f.__fresh = !0)), s(f, c), a.set(d, f));
  }
  for (let [c, d] of i) a.has(c) || d.remove();
  let r = t.firstChild;
  for (let c of a.values()) c !== r ? t.insertBefore(c, r) : (r = r.nextSibling);
  t.__keyed = a;
}
function tt(t, e = {}) {
  let n = document.createElement("div");
  n.className = "udf-board";
  let o = ne("svg", { role: "group", "aria-label": "Strings" }, "udf-gutter"),
    s = document.createElement("div");
  ((s.className = "udf-scroller"),
    (s.tabIndex = 0),
    s.setAttribute("role", "application"),
    s.setAttribute("aria-roledescription", "fretboard"));
  let i = ne("svg", { role: "img" }, "udf-neck"),
    a = ne("title");
  i.appendChild(a);
  let r = document.createElement("div");
  ((r.className = "udf-sr"), r.setAttribute("aria-live", "polite"));
  let c = document.createElement("div");
  c.className = "udf-fade udf-fade-start";
  let d = document.createElement("div");
  ((d.className = "udf-fade udf-fade-end"), s.appendChild(i), n.append(o, s, c, d, r), t.appendChild(n));
  let f = {};
  for (let g of [
    "bg",
    "lanes",
    "regions",
    "frets",
    "strings",
    "inlays",
    "pills",
    "numbers",
    "capo",
    "ribbons",
    "hulls",
    "steps",
    "barres",
    "links",
    "notes",
    "badges",
    "marks",
    "annos",
    "cursor",
    "cells",
  ])
    ((f[g] = ne("g", {}, `udf-l-${g}`)), i.appendChild(f[g]));
  let p = {};
  for (let g of ["window", "rail", "names", "snums", "gbadges", "smarks"])
    ((p[g] = ne("g", {}, `udf-g-${g}`)), o.appendChild(p[g]));
  let u = ne("defs");
  ((u.innerHTML = `<marker id="udf-arrow-${Math.random().toString(36).slice(2, 7)}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="udf-arrowhead"/></marker>`),
    i.insertBefore(u, i.firstChild));
  let m = u.firstChild.id,
    h = null,
    w = 52,
    y = null,
    v = null,
    $ = !1,
    x = null,
    k = new Set(),
    T = !1;
  function C() {
    let g = window.innerWidth,
      M = window.innerHeight,
      A = window.matchMedia?.("(pointer: coarse)").matches,
      P = g < 560 || M < 460,
      G = h?.inst?.strings || 6,
      instId = window.IntervalInstruments?.current()?.id || "",
      Y = M < 480 ? Math.max(28, Math.min(44, Math.floor((M - 172) / G))) : 44,
      uw = g >= 1680 && M >= 800,
      baseSs = P
        ? Y
        : uw
          ? G <= 4
            ? 58
            : G <= 6
              ? 50
              : 44
          : instId === "bass"
            ? 50
            : instId === "ukulele"
              ? 48
              : instId === "banjo"
                ? 46
                : G >= 7
                  ? 40
                  : 44,
      le = h?.stringSpacing || baseSs;
    return h?.present
      ? { ss: le, minFw: 44, maxFw: 200, fitMax: Math.min(180, Math.max(90, g / 11)), compact: P, rMax: 28 }
      : {
          ss: le,
          minFw: M < 480 && g > M ? 34 : A || P ? 44 : 34,
          maxFw: uw ? 160 : 140,
          fitMax: P ? 66 : Math.min(uw ? 140 : 124, Math.max(86, g / 18)),
          compact: P,
          rMax: uw ? 23 : 21,
          land: M < 480 && g > M,
        };
  }
  function L() {
    let g = h.inst.strings,
      { from: M, to: A } = h.neck,
      P = C(),
      G = P.ss,
      Y = h.orientation === "v",
      le = !!h.leftHanded,
      pl = document.documentElement?.dataset?.fbStrorder === "player",
      oe = M === 0 ? Math.max(P.minFw >= 44 ? 44 : 32, w * 0.72) : 0,
      we = M === 0 ? 6 : 14,
      ge = 18,
      ke = M === 0 ? 0 : M - 1,
      xe = we + oe,
      I = Fo(h),
      R = Yt(I, ke),
      S = xe + (Yt(I, A) - R) * w + ge,
      j = h.ribbons?.length ? Math.max(...h.ribbons.map(($e) => $e.row || 0)) + 1 : 0,
      H = G / 2 - 6,
      X = h.rail ? 30 : 0,
      ie = h.links?.some(($e) => $e.curve) ? 38 : 0,
      me = Math.max(j ? 26 + (j - 1) * 9 + 6 : Y ? 6 : 15, X, ie),
      Me = Math.max(34, X),
      Te = Math.max(10, Math.min(P.rMax, 15 * Math.pow(Math.min(w, G) / 44, 0.7), w * 0.46)),
      ot = ($e) => xe + (Yt(I, $e) - R) * w,
      xt = ($e) => ($e <= 0 ? oe : w * Aa(I, $e)),
      Ot = ($e) => ($e === 0 ? we + oe / 2 : ot($e) - xt($e) / 2),
      it,
      Ke,
      Bt,
      qe,
      Dt,
      un,
      fn;
    Y
      ? ((Ke = H + Me),
        (it = H + me),
        (Bt = le ? ($e) => Ke + (g - 1 - $e) * G : ($e) => Ke + $e * G),
        (qe = Ke - H),
        (Dt = Ke + (g - 1) * G + H),
        (un = ($e) => Dt + 13 + ($e ? 13 + ($e - 1) * 9 : 0)),
        (fn = qe - 19))
      : ((it = H + me),
        (Ke = H + Me),
        (Bt = pl ? ($e) => it + $e * G : ($e) => it + (g - 1 - $e) * G),
        (qe = it - H),
        (Dt = it + (g - 1) * G + H),
        (un = ($e) => qe - 13 - ($e ? 13 + ($e - 1) * 9 : 0)),
        (fn = Dt + 25));
    let ds = it + Ke + (g - 1) * G;
    return {
      n: g,
      from: M,
      to: A,
      ss: G,
      fw: w,
      fwAt: xt,
      sp: I,
      C0: R,
      r: Te,
      vert: Y,
      lh: le,
      openW: oe,
      padStart: we,
      padEnd: ge,
      w0: ke,
      originAlong: xe,
      length: S,
      across: ds,
      near: Ke,
      far: it,
      wire: ot,
      center: Ot,
      lane: Bt,
      P: ($e, pn) => (Y ? { x: pn, y: $e } : { x: le ? S - $e : $e, y: pn }),
      ribbonRows: j,
      boardMin: qe,
      boardMax: Dt,
      ribbonC: un,
      numC: fn,
      m: P,
    };
  }
  function _(g) {
    let M = q(),
      A = C(),
      P = Math.max(g.from, h.neck.from),
      G = Math.min(g.to, h.neck.to),
      Y = Fo(h),
      le = Yt(Y, G) - Yt(Y, Math.max(P, 1) - 1),
      oe = 32,
      we = P === 0 ? (M - oe) / (le + 0.72) : (M - oe - 8) / le;
    return Math.max(A.minFw, fwMa(h, A), Math.min(g.fill ? Math.max(A.fitMax, Math.min(150, we)) : A.fitMax, we));
  }
  function q() {
    return h?.orientation === "v" ? s.clientHeight || 480 : s.clientWidth || 600;
  }
  function ee() {
    return h?.orientation === "v" ? s.scrollTop : s.scrollLeft;
  }
  function Q(g) {
    h?.orientation === "v" ? (s.scrollTop = g) : (s.scrollLeft = g);
  }
  function D(g, M) {
    let A = M <= 0 ? g.padStart + g.openW / 2 : g.originAlong + (Yt(g.sp, M - 0.5) - g.C0) * g.fw;
    return g.lh && !g.vert ? g.length - A : A;
  }
  function V(g, M) {
    let A = g.lh && !g.vert ? g.length - M : M;
    return Ia(g.sp, (A - g.originAlong) / g.fw + g.C0) + 0.5;
  }
  function ce() {
    if (!h) return;
    y = L();
    let g = y,
      { P: M, lane: A, center: P, wire: G, r: Y, n: le } = g,
      oe = g.vert ? g.across : g.length,
      we = g.vert ? g.length : g.across;
    (ue(i, { width: O(oe), height: O(we), viewBox: `0 0 ${O(oe)} ${O(we)}` }),
      (n.dataset.orient = g.vert ? "v" : "h"),
      (n.dataset.lh = g.lh ? "1" : "0"),
      s.setAttribute("aria-label", h.label || "Fretboard"),
      (a.textContent = h.label || "Fretboard"));
    let ge = h.inst.capo || 0,
      ke = g.w0,
      xe = g.to,
      I = g.boardMin,
      R = g.boardMax,
      S = (E, N, z, Z) => {
        let te = M(E, z),
          ae = M(N, Z);
        return {
          x: O(Math.min(te.x, ae.x)),
          y: O(Math.min(te.y, ae.y)),
          width: O(Math.abs(ae.x - te.x)),
          height: O(Math.abs(ae.y - te.y)),
        };
      };
    let bgItems = [{ id: "board", cls: "udf-boardbg", rect: S(G(ke), G(xe), I, R) }];
    if (g.from === 0) {
      bgItems.push({ id: "open-cradle", cls: "udf-open-cradle", rect: S(g.padStart + 2, G(0) - 2, I, R) });
    }
    for (let [rId, r0, r1] of [
      ["reg-5-8", 4, 8],
      ["reg-12-16", 11, 16],
    ]) {
      let a = Math.max(ke, r0),
        b = Math.min(xe, r1);
      b > a && bgItems.push({ id: rId, cls: "udf-regband", rect: S(G(a), G(b), I, R) });
    }
    je(
      f.bg,
      bgItems,
      (E) => E.id,
      () => ne("rect", {}, "udf-boardbg"),
      (E, N) => {
        E.setAttribute("class", N.cls);
        ue(E, N.rect);
      },
    );
    let j = [];
    (h.activeString !== null &&
      h.activeString !== void 0 &&
      j.push({ id: `a${h.activeString}`, s: h.activeString, cls: "udf-lane is-active" }),
      je(
        f.lanes,
        j,
        (E) => E.id,
        () => ne("rect", {}, ""),
        (E, N) => {
          E.setAttribute("class", N.cls);
          let z = A(N.s);
          ue(E, { ...S(G(Math.max(ke, ge)), G(xe), z - g.ss / 2 + 3, z + g.ss / 2 - 3), rx: 6 });
        },
      ));
    let H = [];
    for (let E = ke; E <= xe; E++) H.push(E);
    je(
      f.frets,
      H,
      (E) => E,
      () => ne("line"),
      (E, N) => {
        let z = N === 0,
          oc = N === 12 || N === 24;
        E.setAttribute("class", z ? "udf-nut" : oc ? "udf-fret is-octave" : "udf-fret");
        let Z = M(G(N), I),
          te = M(G(N), R);
        ue(E, { x1: O(Z.x), y1: O(Z.y), x2: O(te.x), y2: O(te.y) });
      },
    );
    {
      let fl = f.frets;
      for (let el of [...fl.querySelectorAll(":scope>.is-octave-sub,:scope>.udf-warp-seam")]) el.remove();
      for (let oc of [12, 24]) {
        if (oc >= ke && oc <= xe) {
          let gx = G(oc) - 3.2,
            Z = M(gx, I),
            te = M(gx, R);
          fl.appendChild(ne("line", { x1: O(Z.x), y1: O(Z.y), x2: O(te.x), y2: O(te.y) }, "udf-fret is-octave-sub"));
        }
      }
      let curInst = window.IntervalInstruments?.current?.(),
        midi = curInst?.midi,
        reent = curInst?.reentrant;
      if (midi && midi.length === le && le >= 5 && !reent && document.documentElement?.dataset?.fbWarp !== "0") {
        let x0 = G(Math.max(ke, ge)),
          x1 = G(xe);
        for (let s0 = 0; s0 < le - 1; s0++) {
          let gap = midi[s0 + 1] - midi[s0];
          if (gap > 0 && gap !== 5) {
            let ym = (A(s0) + A(s0 + 1)) / 2,
              Z = M(x0, ym),
              te = M(x1, ym);
            fl.appendChild(
              ne(
                "line",
                {
                  x1: O(Z.x),
                  y1: O(Z.y),
                  x2: O(te.x),
                  y2: O(te.y),
                  "stroke-dasharray": "4 4",
                  "aria-hidden": "true",
                },
                "udf-warp-seam",
              ),
            );
          }
        }
      }
      let nb = fl.querySelector(":scope>.udf-nutblock");
      if (ke === 0) {
        let hv = Math.max(1.95, Math.min(2.35, g.ss * 0.046)),
          gp = Math.max(2.0, Math.min(2.45, g.ss * 0.046)),
          hr = 0.95,
          c0 = G(0),
          a1 = c0 + hv / 2,
          a2 = c0 - hv / 2,
          a3 = a2 - gp,
          a4 = a3 - hr;
        if (!nb) {
          nb = ne("g", { "aria-hidden": "true" }, "udf-nutblock");
          nb.append(
            ne("rect", {}, "udf-nutp is-tone"),
            ne("rect", {}, "udf-nutp is-heavy"),
            ne("rect", {}, "udf-nutp is-hair"),
          );
        }
        fl.appendChild(nb);
        let [t0, t1, t2] = nb.children;
        ue(t0, S(a3, a2, I, R));
        ue(t1, S(a2, a1, I, R));
        ue(t2, S(a4, a3, I, R));
        let nl = fl.querySelector(":scope>.udf-nut");
        nl && nl.style.setProperty("stroke-width", a1 - a4 + "px");
      } else nb && nb.remove();
    }
    let X = Array.from({ length: le }, (E, N) => N),
      ie = h.isolate && h.isolate.size ? h.isolate : null;
    je(
      f.strings,
      X,
      (E) => E,
      () => ne("line"),
      (E, N) => {
        let z = g.from === 0 ? g.padStart + 2 : G(ke) - 8,
          N2 = (window.IntervalInstruments?.current()?.starts || [])[N] || 0;
        N2 > 0 && (z = Math.max(z, G(N2)));
        let Z = M(z, A(N)),
          te = M(G(xe) + 6, A(N));
        (E.setAttribute("class", `udf-string${ie && ie.has(N) ? " is-iso" : ""}${ie && !ie.has(N) ? " is-muted" : ""}`),
          ue(E, {
            x1: O(Z.x),
            y1: O(Z.y),
            x2: O(te.x),
            y2: O(te.y),
            "stroke-width": O(
              (() => {
                let w = window.IntervalInstruments?.current()?.widths;
                return w && w.length === le ? w[N] : 0.8 + (le - 1 - N) * (1.1 / Math.max(1, le - 1));
              })(),
            ),
          }));
      },
    );
    let me = (A(0) + A(le - 1)) / 2,
      // (pc-uke-2 drew these as broad faint discs; with Folio the only look, its fret markers v1 prints them in the
      // strings' full ink, which a broad disc turned into a blot: back to the small dot, pc-uke-3)
      Me = O(Math.max(4.6, Math.min(6.2, g.ss * 0.13))),
      Te = [],
      sd0 = g.vert ? g.boardMin - 6 : g.boardMin - 8;
    for (let E = Math.max(1, g.from); E <= g.to; E++) {
      if (
        (No.has(E) &&
          Te.push({ id: `${E}`, f: E, c: le % 2 === 0 ? me : (A(Math.floor(le / 2)) + A(Math.floor(le / 2) - 1)) / 2 }),
        ws.has(E))
      ) {
        let N = le >= 5 ? g.ss : g.ss / 2;
        (Te.push({ id: `${E}a`, f: E, c: me - N }), Te.push({ id: `${E}b`, f: E, c: me + N }));
      }
      ws.has(E)
        ? Te.push({ id: `s${E}a`, f: E, side: 1, o: -3.6 }, { id: `s${E}b`, f: E, side: 1, o: 3.6 })
        : No.has(E) && Te.push({ id: `s${E}`, f: E, side: 1, o: 0 });
    }
    (window.IntervalInstruments?.current()?.starts || []).forEach(
      (st, s) => st > 0 && st >= g.from && st <= g.to && Te.push({ id: `peg${s}`, f: st, peg: 1, s }),
    );
    je(
      f.inlays,
      Te,
      (E) => E.id,
      () => ne("circle", {}, "udf-inlay"),
      (E, N) => {
        let z = N.peg ? M(G(N.f), A(N.s)) : N.side ? M(P(N.f) + N.o, sd0) : M(P(N.f), N.c);
        (E.setAttribute("class", N.peg ? "udf-inlay udf-peg" : N.side ? "udf-inlay is-side" : "udf-inlay"),
          ue(E, { cx: O(z.x), cy: O(z.y), r: N.peg ? Math.max(3.2, g.ss * 0.09) : N.side ? 2.6 : Me }));
      },
    );
    let rw = (h.regions || []).map((R) => [Math.max(R.from, 0), R.to]),
      ot = [];
    for (let E = Math.max(g.from, 0); E <= g.to; E++) {
      if (E === 0 && !ge && g.from !== 0) continue;
      let N = h.fretNumbers === "capo" && ge ? E - ge : E;
      if (N < 0) continue;
      let z = E > 0 && (No.has(E) || ws.has(E));
      ot.push({
        f: E,
        text: String(N),
        strong: z || (E === ge && ge > 0),
        landmark: z,
        double: ws.has(E),
        open: E === 0 && !ge,
        inWin: rw.some(([a, b]) => E >= a && E <= b),
      });
    }
    let xt = (E) => (g.vert ? { x: g.numC, y: M(P(E), 0).y + 4 } : { x: M(P(E), 0).x, y: g.numC });
    (je(
      f.numbers,
      ot,
      (E) => E.f,
      () => ne("text", {}, "udf-fretnum"),
      (E, N) => {
        let z = xt(N.f);
        (E.setAttribute(
          "class",
          `udf-fretnum${N.strong ? " is-strong" : ""}${N.open ? " is-open" : ""}${N.inWin ? " is-in" : ""}${N.strong || N.inWin || N.open ? "" : " is-minor"}`,
        ),
          ue(E, { x: O(z.x), y: O(z.y) }),
          E.textContent !== N.text && (E.textContent = N.text));
      },
    ),
      (() => {
        let gp = {},
          hasB = (h.regions || []).some((R) => /(^|-)b$/.test(R.tone || ""));
        for (let R of h.regions || []) {
          let t = R.tone || "focus",
            k = /(^|-)b$/.test(t) ? "b" : /(^|-)a$/.test(t) || hasB ? "a" : "n";
          gp[k]
            ? ((gp[k].from = Math.min(gp[k].from, R.from)), (gp[k].to = Math.max(gp[k].to, R.to)))
            : (gp[k] = { id: k, from: R.from, to: R.to });
        }
        let sharedBoundary = gp.a && gp.b && gp.a.to === gp.b.from ? gp.a.to : null;
        je(
          f.pills,
          Object.values(gp),
          (E) => E.id,
          () => ne("rect", {}, "udf-tab"),
          (E, N) => {
            let de = N.id === "b" && sharedBoundary === N.from ? P(N.from) + 1.5 : N.from <= 0 ? g.padStart + 1 : G(N.from - 1) + 1.5,
              pe = N.id === "a" && sharedBoundary === N.to ? P(N.to) - 1.5 : G(N.to) - 1.5,
              a0 = g.vert ? g.boardMin - 31 : g.boardMax + 12,
              a1 = g.vert ? g.boardMin - 9 : g.boardMax + 30;
            (E.setAttribute("class", `udf-tab t-${N.id}`), ue(E, { ...S(de, pe, a0, a1), rx: 6 }));
          },
        );
      })());
    let Ot = ge ? [{ id: "zone" }, { id: "bar" }] : [];
    je(
      f.capo,
      Ot,
      (E) => E.id,
      (E) => ne("rect", {}, E.id === "bar" ? "udf-capo" : "udf-capozone"),
      (E, N) => {
        N.id === "zone"
          ? ue(E, S(g.from === 0 ? g.padStart : G(ke), G(ge - 1), I - 6, R + 6))
          : ue(E, { ...S(G(ge) - g.fwAt(ge) * 0.16 - 3, G(ge) - 3, I - 4, R + 4), rx: 3 });
      },
    );
    let it = h.ribbons || [];
    je(
      f.ribbons,
      it,
      (E) => E.id,
      (E) => {
        let N = ne("g", {}, "udf-ribbon");
        return (
          N.append(
            ne("rect", {}, "udf-ribbon-hit"),
            ne("rect", {}, "udf-ribbon-bar"),
            ne("text", {}, "udf-ribbon-label"),
          ),
          (N.dataset.ribbon = E.id),
          N.setAttribute("role", "button"),
          N.setAttribute("tabindex", "0"),
          N.addEventListener("keydown", (z) => {
            (z.key === "Enter" || z.key === " ") && (z.preventDefault(), z.stopPropagation(), e.onRibbon?.(E.id));
          }),
          N
        );
      },
      (E, N) => {
        E.setAttribute(
          "class",
          `udf-ribbon t-${N.tone || "none"}${N.active ? " is-active" : ""}${N.chip ? " is-chip" : ""}${N.shapeChip ? " is-shape" : ""}`,
        );
        let z = N.row || 0,
          Z = g.ribbonC(z);
        if (N.chip) {
          let te = g.fwAt(N.from),
            ae = Math.min(te - 4, 30),
            de = P(N.from);
          (ue(E.children[0], S(de - te / 2, de + te / 2, Z - 12, Z + 12)),
            ue(E.children[1], { ...S(de - ae / 2, de + ae / 2, Z - 9, Z + 9), rx: 9 }));
          let pe = M(de, Z);
          ue(E.children[2], { x: O(pe.x), y: O(pe.y + 4), "text-anchor": "middle" });
        } else {
          let te = P(N.from) - g.fwAt(N.from) * 0.42,
            ae = P(N.to) + g.fwAt(N.to) * 0.42;
          (ue(E.children[0], S(te, ae, Z - 6, Z + 6)),
            ue(E.children[1], { ...S(te, ae, Z - 2.5, Z + 2.5), rx: 2.5 }),
            ue(E.children[2], { x: 0, y: 0 }));
        }
        (E.children[2].textContent !== (N.label || "") && (E.children[2].textContent = N.label || ""),
          E.setAttribute("aria-label", N.title || N.label || ""));
      },
    );
    let Ke = h.regions || [];
    (je(
      f.regions,
      Ke,
      (E) => E.id,
      () => ne("rect"),
      (E, N) => {
        if ((E.setAttribute("class", `udf-region t-${N.tone || "focus"}`), N.s2 !== void 0)) {
          /* neck first v3: a flush region meets its neighbours edge to edge (the Neck's zones tile the board) */
          let fl = N.flush ? 0 : 1,
            de = N.from <= 0 ? g.padStart + fl : G(N.from - 1) + 1.5 * fl,
            pe = G(N.to) - 1.5 * fl,
            ze = Math.min(A(N.s), A(N.s2)) - g.ss * (fl ? 0.42 : 0.5),
            Xe = Math.max(A(N.s), A(N.s2)) + g.ss * (fl ? 0.42 : 0.5);
          ue(E, { ...S(de, pe, ze, Xe), rx: fl ? 10 : 0 });
          return;
        }
        let z = Y + 5,
          Z = P(N.from) - z,
          te = P(N.to) + z,
          ae = A(N.s);
        ue(E, { ...S(Z, te, ae - z, ae + z), rx: O(z) });
      },
    ),
      je(
        f.hulls,
        h.hulls || [],
        (E) => E.id,
        () => {
          let g = ne("g");
          g.append(ne("path", {}, "udf-hull-a"), ne("text", {}, "udf-hull-t"));
          return g;
        },
        (E, N) => {
          E.setAttribute("class", `udf-hull t-${N.tone || "home"}`);
          let z = [...N.points].map((te) => M(P(te.f), A(te.s)));
          E.children[0].setAttribute(
            "d",
            window.ivHull
              ? window.ivHull(z, Y + 6)
              : z.map((te, ae) => `${ae ? "L" : "M"}${O(te.x)},${O(te.y)}`).join(" "),
          );
          let lb = N.label || "",
            tx = E.children[1];
          tx.textContent !== lb && (tx.textContent = lb);
          if (lb && z.length) {
            let x0 = Math.min(...z.map((p) => p.x)) - Y - 4,
              y0 = Math.min(...z.map((p) => p.y)) - Y - 8,
              y1 = Math.max(...z.map((p) => p.y)) + Y + 17,
              q = { x: x0, y: y0 > 14 ? y0 : y1 };
            if (window.ivHullLabel && !g.vert && g.n > 1) {
              let sy = [];
              for (let s = 1; s <= g.n; s++) sy.push(A(s));
              let mid = (A(1) + A(g.n)) / 2,
                dt = [3, 5, 7, 9, 15, 17, 19, 21].map((f) => M(P(f), mid));
              if (g.n >= 4)
                for (const s of [2, g.n - 2]) dt.push(M(P(12), (A(s) + A(s + 1)) / 2), M(P(24), (A(s) + A(s + 1)) / 2));
              q =
                window.ivHullLabel(
                  tx,
                  E,
                  N.id,
                  z,
                  (h.notes || []).map((n) => M(P(n.f), A(n.s))),
                  Y,
                  sy,
                  g.across,
                  (h.hulls || []).map((u) => u.id),
                  dt,
                ) || q;
            }
            tx.setAttribute("x", O(q.x));
            tx.setAttribute("y", O(q.y));
          }
        },
      ));
    let Bt = h.steps || [];
    je(
      f.steps,
      Bt,
      (E) => `${E.s}:${E.f1}:${E.f2}`,
      () => ne("text", {}, "udf-step"),
      (E, N) => {
        let z = (P(N.f1) + P(N.f2)) / 2,
          Z = g.vert ? (g.lh ? 1 : -1) * 0 : -(Y + 5),
          te = g.vert ? M(z, A(N.s) + (g.lh ? -1 : 1) * (Y * 0) - Y - 6) : M(z, A(N.s) + Z);
        (ue(E, { x: O(te.x), y: O(te.y) }),
          E.setAttribute("class", `udf-step${N.tone ? ` t-${N.tone}` : ""}`),
          E.textContent !== N.text && (E.textContent = N.text));
      },
    );
    let qe = (E) => M(P(E.f), A(E.s)),
      Dt = h.links || [];
    (je(
      f.links,
      Dt,
      (E) => E.id,
      (E) => {
        let N = ne("g", {}, "udf-link");
        return (
          N.append(ne("path", {}, "udf-link-a"), ne("path", {}, "udf-link-b"), ne("path", {}, "udf-link-head")),
          N
        );
      },
      (E, N) => {
        E.setAttribute("class", `udf-link k-${N.kind}${N.tone ? ` t-${N.tone}` : ""}${N.dim ? " is-dim" : ""}`);
        let z,
          Z = null,
          te = null;
        if (N.curve && !N.points) {
          let ae = qe(N.a),
            de = qe(N.b),
            pe = Y + 9 + Math.min(10, Math.hypot(de.x - ae.x, de.y - ae.y) * 0.08),
            ze = M(0, -pe),
            Xe = M(0, 0),
            dt = ze.x - Xe.x,
            ut = ze.y - Xe.y,
            mo = Math.hypot(dt, ut) || 1,
            us = dt / mo,
            fs = ut / mo,
            jn = { x: ae.x + us * (Y * 0.75), y: ae.y + fs * (Y * 0.75) },
            Ht = { x: de.x + us * (Y * 0.95), y: de.y + fs * (Y * 0.95) },
            En = { x: (jn.x + Ht.x) / 2 + us * pe, y: (jn.y + Ht.y) / 2 + fs * pe };
          ((z = `M${O(jn.x)},${O(jn.y)} Q${O(En.x)},${O(En.y)} ${O(Ht.x)},${O(Ht.y)}`),
            (Z = Ht),
            (te = { x: Ht.x - En.x, y: Ht.y - En.y }));
        } else {
          let ae;
          if (N.points) ae = N.points.map(qe);
          else {
            let de = qe(N.a),
              pe = qe(N.b),
              ze = pe.x - de.x,
              Xe = pe.y - de.y,
              dt = Math.hypot(ze, Xe) || 1,
              ut = N.kind === "spine" ? 0 : Y + 3;
            ae = [
              { x: de.x + (ze / dt) * ut, y: de.y + (Xe / dt) * ut },
              { x: pe.x - (ze / dt) * ut, y: pe.y - (Xe / dt) * ut },
            ];
          }
          if (N.arrow && N.points && ae.length > 1) {
            let de = ae[ae.length - 1],
              pe = ae[ae.length - 2],
              ze = Math.hypot(de.x - pe.x, de.y - pe.y) || 1;
            ae[ae.length - 1] = { x: de.x - ((de.x - pe.x) / ze) * (Y + 3), y: de.y - ((de.y - pe.y) / ze) * (Y + 3) };
          }
          ((z = ae.map((de, pe) => `${pe ? "L" : "M"}${O(de.x)},${O(de.y)}`).join(" ")),
            (Z = ae[ae.length - 1]),
            (te = { x: Z.x - ae[ae.length - 2].x, y: Z.y - ae[ae.length - 2].y }));
        }
        if ((E.children[0].setAttribute("d", z), E.children[1].setAttribute("d", z), N.arrow && Z && te)) {
          let ae = Math.hypot(te.x, te.y) || 1,
            de = te.x / ae,
            pe = te.y / ae,
            ze = 8,
            Xe = 4.5,
            dt = Z.x - de * ze,
            ut = Z.y - pe * ze;
          E.children[2].setAttribute(
            "d",
            `M${O(Z.x)},${O(Z.y)} L${O(dt - pe * Xe)},${O(ut + de * Xe)} L${O(dt + pe * Xe)},${O(ut - de * Xe)} Z`,
          );
        } else E.children[2].removeAttribute("d");
      },
    ),
      je(
        f.barres,
        h.barres || [],
        (E) => E.id,
        () => ne("rect", {}, "udf-barre"),
        (E, N) => {
          let z = Y * 0.62,
            Z = Math.min(A(N.s1), A(N.s2)),
            te = Math.max(A(N.s1), A(N.s2));
          ue(E, { ...S(P(N.f) - z, P(N.f) + z, Z - z, te + z), rx: O(z) });
        },
      ));
    let un = (h.notes || []).filter((n) => !(n.f < ((window.IntervalInstruments?.current()?.starts || [])[n.s] || 0)));
    morph(f.notes, un, g); // morph v1
    let fn = h.badges || [];
    je(
      f.badges,
      fn,
      (E) => E.id,
      () => {
        let E = ne("g", {}, "udf-badge");
        return (E.append(ne("rect"), ne("text")), E);
      },
      (E, N) => {
        let z,
          Z = Math.max(20, [...N.text].length * 7 + 10);
        if (N.before && N.between) {
          let [de, pe] = N.between,
            ze = Math.min(P(de.f), P(pe.f)) - Y - 5 - (g.vert ? 10 : Z / 2);
          z = M(ze, (A(de.s) + A(pe.s)) / 2);
        } else if (N.between) {
          let de = qe(N.between[0]),
            pe = qe(N.between[1]);
          z = { x: (de.x + pe.x) / 2, y: (de.y + pe.y) / 2 };
        } else z = qe(N.at);
        if (N.nudge) {
          let de = M(N.nudge[0], N.nudge[1]),
            pe = M(0, 0);
          z = { x: z.x + (de.x - pe.x), y: z.y + (de.y - pe.y) };
        }
        E.setAttribute("class", `udf-badge${N.tone ? ` t-${N.tone}` : ""}${N.faint ? " is-faint" : ""}`);
        let te = E.children[1];
        te.textContent !== N.text && (te.textContent = N.text);
        let ae = Math.max(20, [...N.text].length * 7 + 10);
        if (N.after) {
          let de = g.vert ? { x: 0, y: 1 } : { x: g.lh ? -1 : 1, y: 0 },
            pe = Y + 6 + (g.vert ? 9 : ae / 2);
          z = { x: z.x + de.x * pe, y: z.y + de.y * pe };
        }
        (ue(E.children[0], { x: O(z.x - ae / 2), y: O(z.y - 9), width: ae, height: 18, rx: 9 }),
          ue(te, { x: O(z.x), y: O(z.y + 4) }));
      },
    );
    let ds = h.marks || [];
    je(
      f.marks,
      ds,
      (E) => E.id,
      () => {
        let E = ne("g", {}, "udf-mark");
        return (E.append(ne("path")), E);
      },
      (E, N) => {
        let z = qe(N),
          Z = Y * 0.55;
        (E.setAttribute("class", `udf-mark k-${N.kind}`),
          E.children[0].setAttribute(
            "d",
            `M${O(z.x - Z)},${O(z.y - Z)} L${O(z.x + Z)},${O(z.y + Z)} M${O(z.x + Z)},${O(z.y - Z)} L${O(z.x - Z)},${O(z.y + Z)}`,
          ));
      },
    );
    let po = h.annotations || [];
    je(
      f.annos,
      po,
      (E) => E.id,
      () => ne("text", {}, "udf-anno"),
      (E, N) => {
        let z = N.at ? qe(N.at) : M(P(N.f), A(N.s)),
          Z = N.side === "below" ? 1 : -1,
          te = g.vert ? { x: z.x + (Y + 8), y: z.y + 4 } : { x: z.x, y: z.y + Z * (Y + 9) + (Z > 0 ? 8 : 0) };
        (ue(E, { x: O(te.x), y: O(te.y), "text-anchor": g.vert ? "start" : N.anchor || "middle" }),
          E.setAttribute("class", `udf-anno${N.tone ? ` t-${N.tone}` : ""}`),
          E.textContent !== N.text && (E.textContent = N.text));
      },
    );
    let $e = $ && v ? [v] : [];
    je(
      f.cursor,
      $e,
      () => "c",
      () => ne("rect", {}, "udf-cursor"),
      (E, N) => {
        let z = M(P(N.f), A(N.s)),
          Z = g.fwAt(N.f) - 4,
          te = g.ss - 6;
        ue(
          E,
          g.vert
            ? { x: O(z.x - te / 2), y: O(z.y - Z / 2), width: O(te), height: O(Z), rx: 8 }
            : { x: O(z.x - Z / 2), y: O(z.y - te / 2), width: O(Z), height: O(te), rx: 8 },
        );
      },
    );
    let pn = [],
      sa = Math.max(g.from, ge);
    {
      let st0 = window.IntervalInstruments?.current()?.starts || [];
      for (let E = 0; E < le; E++) for (let N = Math.max(sa, st0[E] || 0); N <= g.to; N++) pn.push({ s: E, f: N });
    }
    (je(
      f.cells,
      pn,
      (E) => `${E.s}:${E.f}`,
      (E) => {
        let N = ne("rect", {}, "udf-cell");
        return ((N.dataset.s = E.s), (N.dataset.f = E.f), N);
      },
      (E, N) => {
        let z = M(P(N.f), A(N.s)),
          Z = g.fwAt(N.f),
          te = g.ss;
        ue(
          E,
          g.vert
            ? { x: O(z.x - te / 2), y: O(z.y - Z / 2), width: O(te), height: O(Z) }
            : { x: O(z.x - Z / 2), y: O(z.y - te / 2), width: O(Z), height: O(te) },
        );
      },
    ),
      Pe(g),
      Ie());
  }
  function Ee(g) {
    let M = ne("g", {}, "udf-n");
    return (
      (M.dataset.id = g.id),
      M.append(
        ne("circle", {}, "udf-n-pulse"),
        ne("g", {}, "udf-n-ring"),
        ne("path", {}, "udf-n-shape"),
        ne("path", {}, "udf-n-split"),
        ne("text", {}, "udf-n-label"),
        ne("text", {}, "udf-n-sub"),
      ),
      M.classList.add("udf-enter"),
      M.addEventListener("animationend", (A) => {
        A.animationName === "udf-pop" && M.classList.remove("udf-enter");
      }),
      M
    );
  }
  function U(g, M) {
    // marker table v1: one geometry for every neck and legend (56-iv-marks.js); the diamond is drawn right first
    // time, so fw-script no longer rewrites it after the fact
    return window.IntervalMarks.path(g === "tonic" ? "square" : g, M);
  }
  function re(g, M, A) {
    let P = A.lh && !A.vert ? -1 : 1;
    if (g === "tonic") {
      let G = M * 0.9;
      return A.vert
        ? `M${-G},0 H${G} V${G} H${-G} Z`
        : P > 0
          ? `M0,${-G} H${G} V${G} H0 Z`
          : `M0,${-G} H${-G} V${G} H0 Z`;
    }
    return A.vert
      ? `M${-M},0 A${M},${M} 0 0,0 ${M},0 Z`
      : P > 0
        ? `M0,${-M} A${M},${M} 0 0,1 0,${M} Z`
        : `M0,${-M} A${M},${M} 0 0,0 0,${M} Z`;
  }
  function J(g, M, A) {
    let P = M.kind || "note",
      sh =
        M.shape === "diamond"
          ? "diamond"
          : P === "tonic" || M.shape === "square"
            ? "tonic"
            : M.tone === "b" || M.pair === "a" || M.pair === "b"
              ? "hex"
              : "circle",
      shW = sh === "diamond" ? 1.15 : sh === "hex" ? 1.1 : 1,
      me = M.sub ?? "",
      G = A.sp !== "even" && M.f > 0 ? Math.max(7.2, Math.min(A.r, (A.fwAt(M.f) * 0.405) / shW)) : A.r,
      /* neck first v5: a small mark is the rest of the scale around the shape in front (marker table: rest) */
      /* pc-uke-2: a mini is the rest of the scale behind a chord, named: a small paper chip under the chord's cards */
      Y = M.small ? Math.max(4, G * 0.4) : M.mini ? Math.max(6, G * 0.64) : G,
      le = A.P(A.center(M.f), A.lane(M.s));
    ue(g, { transform: `translate(${O(le.x)},${O(le.y)})` });
    let oe = ["udf-n", `k-${P}`];
    (M.tone && oe.push(`t-${M.tone}`),
      M.ring && oe.push(`r-${M.ring}`),
      M.sounding && oe.push("is-sounding"),
      M.dim && oe.push("is-dim"),
      M.small && oe.push("is-small"),
      M.mini && oe.push("is-mini"),
      me && oe.push("has-sub"),
      M.shape === "diamond" && oe.push("s-dia"),
      // one light v1: in two shapes compared, a note in only one of them is the note that differs (a hexagon)
      M.pair && oe.push(`p-${M.pair}`),
      M.shape !== "diamond" && (P === "tonic" || M.shape === "square")
        ? oe.push("s-sq")
        : M.shape !== "diamond" && (M.tone === "b" || M.pair === "a" || M.pair === "b") && oe.push("s-hex"),
      M.emph && oe.push("is-emph"),
      M.cls && oe.push(M.cls));
    // morph v1: a card arriving, travelling or about to land keeps saying so (and Folio lit cards keep fo-lit so SVG+WebGL never double-draw)
    for (let c of ["udf-enter", "is-air", "m-in", "is-hover", "fo-lit"]) g.classList.contains(c) && oe.push(c);
    ((g.__xy = le), (g.__n = M));
    let we = oe.join(" ");
    g.getAttribute("class") !== we && g.setAttribute("class", we);
    let [ge, ke, xe, I, R, S] = g.children;
    (ue(ge, { r: O(Y + 3) }),
      xe.setAttribute("d", U(sh, P === "target" ? Y * 0.86 : Y)),
      M.tone === "ab" ? I.setAttribute("d", re(P === "tonic" ? "tonic" : "circle", Y, A)) : I.removeAttribute("d"));
    let j = M.ring || "",
      scR = Math.min(1, Y / 13.5),
      mkRing = (off) =>
        sh === "circle"
          ? ne("circle", { r: O(Y + off) })
          : ne("path", { d: window.IntervalMarks.ringPath(sh === "tonic" ? "square" : sh, P === "target" ? Y * 0.86 : Y, off), "data-r": O((P === "target" ? Y * 0.86 : Y) + off) });
    ke.__k !== `${j}:${sh}:${P === "target" ? 1 : 0}:${O(Y)}` &&
      ((ke.__k = `${j}:${sh}:${P === "target" ? 1 : 0}:${O(Y)}`),
      (ke.textContent = ""),
      j === "unison"
        ? ke.append(mkRing(3 * scR), mkRing(6 * scR))
        : j && ke.append(mkRing(3.5 * scR)));
    let H = M.label ?? "",
      X = [...H].length,
      ie = (X <= 1 ? Y * 1 : X === 2 ? Y * 0.86 : Y * 0.7) * (P === "ghost" ? 0.94 : 1);
    R.textContent !== H && (R.textContent = H);
    if (me) {
      let isDia = M.shape === "diamond",
        mFs = ie * (isDia ? 0.50 : 0.56),
        sFs = Math.max(5.8, Y * (isDia ? 0.36 : 0.40));
      ue(R, { "font-size": O(mFs), y: O(-Y * (isDia ? 0.14 : 0.15)) });
      S.textContent !== me && (S.textContent = me);
      ue(S, { x: 0, y: O(Y * (isDia ? 0.49 : 0.52)), "font-size": O(sFs) });
    } else {
      ue(R, { "font-size": O(ie), y: O(ie * 0.36) });
      S.textContent !== "" && (S.textContent = "");
    }
    (M.title && g.setAttribute("aria-label", M.title),
      (g.dataset.label = H),
      (g.dataset.s = String(M.s)),
      (g.dataset.f = String(M.f)));
  }
  // morph v1 (30 Nov 2026): when a scene changes the notes on a neck that has not itself moved, cards go where they
  // are going instead of blinking there.
  //  - A note that stays put stays put. If its role changes (a chord tone becomes a passing dot, a circle becomes the
  //    home square) the old card dissolves off the top of the new one; if only its label changes, the label dissolves.
  //  - A note that changes by a fret or two along its string (a third flattened, a target a step further away) slides
  //    there, as does a lone note of the same role on that string, or a group that all shifts by the same amount.
  //    Only like is paired with like: a chord tone never slides into being a passing note.
  //  - Everything that slides starts together and lands together (common fate; no stagger), one duration for the
  //    whole move, 210 ms for a fret and up to 300 ms for longer moves, slow in and slow out, lifted a hair mid-way.
  //  - What leaves shrinks away (170 ms); what arrives pops in just after (50 ms late, 260 ms).
  //  - A card that travels is in the air (is-air): the lit paper drops its shadow when it lifts and draws it again
  //    once everything has landed, dissolving between the two (fw-air), so one extra shadow build per change.
  //  - No morph while anything sounds or the band plays (sound and sight land together), on a zoom, resize or new
  //    range (the neck itself moved), with nothing on the neck before, or for a change the hand made on the neck itself
  //    (a tap, a key on the focused neck: direct manipulation answers at once). Reduced motion: dissolves, nothing
  //    travels.
  //  - A change mid-morph starts from where each card is painted now.
  let mw = { geo: "", t: 0, n: 0, hand: -1e9, ls: null };
  for (let ev of ["pointerdown", "pointerup", "keydown"]) s.addEventListener(ev, () => (mw.hand = performance.now()), { passive: !0, capture: !0 });
  function mlook(M) {
    let P = M.kind || "note";
    return (
      (P === "ghost" ? "g" : P === "target" ? "t" : P === "tonic" ? "k" : "c") +
      (M.shape === "diamond"
        ? "d"
        : P === "tonic" || M.shape === "square"
          ? "s"
          : M.tone === "b" || M.pair === "a" || M.pair === "b"
            ? "h"
            : "o")
    );
  }
  function mrole(M) {
    return `${mlook(M)}|${M.tone || ""}|${M.pair || ""}|${M.small ? "s" : ""}`;
  }
  function mpos(E) {
    let p = E.__xy || { x: 0, y: 0 };
    if (!E.__mv) return { x: p.x, y: p.y };
    let v = getComputedStyle(E).translate;
    if (!v || v === "none") return { x: p.x, y: p.y };
    let [X, Y] = v.split(" ").map(parseFloat);
    return { x: p.x + (X || 0), y: p.y + (Y || 0) };
  }
  function mstop(E) {
    for (let a of E.__mv || []) a.cancel();
    E.__mv = null;
    for (let w of E.querySelectorAll(":scope > .m-lab")) w.remove();
  }
  function mland(now) {
    clearTimeout(mw.t);
    ((mw.t = 0), mw.n++);
    let any = !1;
    for (let E of [...f.notes.children]) {
      if (now) {
        if (E.classList.contains("m-was")) {
          (mstop(E), E.remove());
          continue;
        }
        mstop(E);
      } else if (E.classList.contains("m-was")) {
        E.remove();
        continue;
      } else {
        E.__mv = null;
        for (let w of E.querySelectorAll(":scope > .m-lab")) w.remove();
      }
      (E.classList.contains("is-air") || E.classList.contains("m-in")) && (E.classList.remove("is-air", "m-in"), (any = !0));
      E.style.transformOrigin && (E.style.transformOrigin = "");
    }
    any && i.dispatchEvent(new CustomEvent("fw-air", { detail: { phase: "land", ms: now ? 0 : 180 } }));
  }
  // what is drawn between and around the cards (arrows, interval badges, outlines) is drawn where they land, so when
  // it changes in a morph it waits, hidden, until the cards are nearly there and then fades in
  function mlay(ms) {
    let L = [f.links, f.badges, f.hulls, f.steps, f.barres, f.annos, f.marks],
      now = L.map((x) => x.innerHTML),
      was = mw.ls;
    mw.ls = now;
    if (ms > 0 && was)
      L.forEach((x, j) => {
        now[j] !== was[j] &&
          now[j] &&
          x.animate([{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.5 }, { opacity: 1 }], { duration: ms + 60, easing: "cubic-bezier(.4, 0, .2, 1)" });
      });
  }
  function morph(t, items, g) {
    let geo = [O(g.fw), g.from, g.to, g.vert, g.lh, g.n, O(g.ss), O(g.r), O(g.length), g.sp].join(),
      old = t.__keyed || new Map(),
      jam = n.closest(".iv-jam"),
      ok =
        mw.geo === geo &&
        old.size > 0 &&
        typeof i.animate == "function" &&
        !document.hidden &&
        !items.some((N) => N.sounding) &&
        !(jam && jam.classList.contains("is-playing")) &&
        performance.now() - mw.hand > 450 &&
        document.documentElement.dataset.morph !== "off"; // tests compare a settled morph with a snap
    mw.geo = geo;
    if (!ok) {
      (mw.t || t.querySelector(":scope > .m-was")) && mland(!0);
      je(t, items, (N) => N.id, Ee, (E, N) => J(E, N, g));
      // the connector layers are read once things are still, not on every snap (a zoom draws every frame)
      ((mw.ls = null), clearTimeout(mw.lt), (mw.lt = setTimeout(() => mw.ls || mlay(0), 300)));
      return;
    }
    let red = he(),
      nm = new Map();
    for (let N of items) nm.has(N.id) || nm.set(N.id, N);
    // who becomes whom. A transposition (one shift along the strings explains nearly the whole new picture, and
    // almost nothing that stays put keeps its role and label, as when a key moves and degrees are shown) moves the
    // pattern as one. Otherwise a note that stays put stays put, and what left is paired with what arrived on the
    // same string in the same role, the shift most of them share first.
    let take = new Map(),
      tr = 0,
      role = (E) => E.__n && mrole(E.__n);
    if (old.size >= 4 && nm.size >= 4) {
      let here = new Map(),
        best = 0,
        still = 0;
      for (let E of old.values()) E.__n && here.set(`${E.__n.s}:${E.__n.f}`, E);
      for (let d = -6; d <= 6; d++) {
        if (!d) continue;
        let c = 0;
        for (let N of nm.values()) {
          let E = here.get(`${N.s}:${N.f - d}`);
          E && role(E) === mrole(N) && c++;
        }
        (c > best || (c === best && c && Math.abs(d) < Math.abs(tr))) && ((best = c), (tr = d));
      }
      for (let [k, N] of nm) {
        let E = old.get(k);
        E && role(E) === mrole(N) && (E.__n.label ?? "") === (N.label ?? "") && still++;
      }
      if (best >= 0.8 * nm.size && still <= 0.35 * nm.size)
        for (let N of nm.values()) {
          let E = here.get(`${N.s}:${N.f - tr}`);
          E && role(E) === mrole(N) && !E.__took && ((E.__took = 1), take.set(N.id, E));
        }
      else tr = 0;
      for (let E of take.values()) delete E.__took;
    }
    if (!tr) {
      // pc-uke-0 (6 Dec 2026): a cell that turns from a card into a passing note (or back) does not hold its card
      // first. With the scale shown behind a chord, every chord tone's old cell becomes a passing note and every new
      // one was a passing note, so "stays put" claimed every card and the whole neck swapped faces in place (Chris's
      // clip of I to ii). Cards now pair like to like first and slide; a cell left over still dissolves in place.
      let quiet = (M) => !!M && (M.kind === "ghost" || !!M.dim),
        cross = [];
      for (let [k, N] of nm)
        if (old.has(k)) {
          let E = old.get(k);
          quiet(E.__n) === quiet(N) ? take.set(k, E) : cross.push([k, E]);
        }
      // the passing notes on either side of such a swap fade where they are: they never travel across the cards
      let xk = new Set(cross.map(([k]) => k)),
        used = new Set(take.values()),
        rem = [...old.values()].filter((E) => !used.has(E) && !(quiet(E.__n) && xk.has(E.dataset.id))),
        add = [...nm.values()].filter((N) => !take.has(N.id) && !(quiet(N) && xk.has(N.id)));
      if (rem.length && add.length) {
        let cnt = new Map(),
          c = [],
          tally = (key) => cnt.set(key, (cnt.get(key) || 0) + 1);
        for (let E of rem) E.__n && tally(`r${E.__n.s}#${role(E)}`);
        for (let N of add) tally(`a${N.s}#${mrole(N)}`);
        for (let E of rem) {
          let o = E.__n;
          if (!o) continue;
          let r = role(E);
          for (let N of add)
            if (N.s === o.s && mrole(N) === r) {
              let d = N.f - o.f;
              Math.abs(d) <= 5 && c.push({ E, N, d, u: cnt.get(`r${o.s}#${r}`) === 1 && cnt.get(`a${o.s}#${r}`) === 1 });
            }
        }
        let dn = new Map(),
          dm = 0,
          dk = 0;
        for (let q of c) q.d && dn.set(q.d, (dn.get(q.d) || 0) + 1);
        for (let [d, k] of dn) (k > dk || (k === dk && Math.abs(d) < Math.abs(dm))) && ((dm = d), (dk = k));
        c.sort((x, y) => Math.abs(x.d) * (x.d === dm ? 0.5 : 1) - Math.abs(y.d) * (y.d === dm ? 0.5 : 1) || x.d - y.d);
        for (let q of c)
          used.has(q.E) ||
            take.has(q.N.id) ||
            !(Math.abs(q.d) <= 2 || q.u || (q.d === dm && dk >= 3)) ||
            (take.set(q.N.id, q.E), used.add(q.E));
      }
      // a card with nowhere to slide to dissolves in place into what its cell becomes (deflates to a dot, or swells)
      for (let [k, E] of cross) used.has(E) || take.has(k) || (take.set(k, E), used.add(E));
    }
    // what each card has to do, then every read (painted positions, sizes) before any write: no layout thrash, and a
    // redraw that changes nothing reads nothing
    let plan = [],
      need = new Set(),
      kept = new Set(take.values()),
      outs = [...old.values()].filter((E) => !kept.has(E));
    for (let [k, N] of nm) {
      let E = take.get(k);
      if (!E) {
        plan.push({ k, N });
        continue;
      }
      let o = E.__n || N,
        q = g.P(g.center(N.f), g.lane(N.s)),
        f0 = E.__xy || q,
        lk = mlook(o) !== mlook(N),
        lt = [N.label ?? "", N.sub ?? ""],
        lb = [E.children[4]?.textContent ?? "", E.children[5]?.textContent ?? ""],
        lc = lt[0] !== lb[0] || lt[1] !== lb[1],
        same = !lk && !lc && Math.abs(q.x - f0.x) + Math.abs(q.y - f0.y) <= 0.5 && E.dataset.id === k;
      (plan.push({ k, N, E, o, q, f0, lk, lt, lb, lc, same }), same || need.add(E));
    }
    for (let E of outs) need.add(E);
    let at = new Map(),
      msz = (E) => {
        let b = E.children[2].getBoundingClientRect();
        return Math.max(b.width, b.height);
      };
    for (let E of need) at.set(E, mpos(E));
    // a card's drawn size over its radius, per look, read from cards already on the neck (so the new size of a card
    // that changes look is known before anything is written; only a look not on the neck yet is read afterwards)
    let Yof = (M) => (g.sp !== "even" && M.f > 0 ? Math.max(9, Math.min(g.r, g.fwAt(M.f) * 0.46)) : g.r),
      fl = new Map(),
      fac = (E, M) => fl.has(mlook(M)) || fl.set(mlook(M), msz(E) / (2 * Yof(M)));
    if (!red)
      for (let m of plan)
        if (m.lk) {
          fac(m.E, m.o);
          if (!fl.has(mlook(m.N))) for (let X of old.values()) if (X.__n && mlook(X.__n) === mlook(m.N)) { fac(X, X.__n); break; }
          if (!fl.has(mlook(m.N))) {
            // a look not on the neck yet: measured on a hidden stand-in now, while the page's layout is still clean
            let X = Ee(m.N);
            (J(X, m.N, g), X.classList.remove("udf-enter"), (X.style.visibility = "hidden"), t.append(X), fac(X, m.N), X.remove());
          }
        }
    let a = new Map(),
      wait = [],
      mv = [],
      dis = [],
      labs = [],
      ins = [],
      far = Math.abs(tr);
    for (let { k, N, E, o, q, f0, lk, lt, lb, lc, same } of plan) {
      if (!E) {
        ((E = Ee(N)), (E.__fresh = !0), J(E, N, g), ins.push(E), a.set(k, E));
        continue;
      }
      if (same) {
        // nothing new for this card: one still travelling keeps going, and this morph lands when it has
        (J(E, N, g), a.set(k, E), E.__mv && wait.push(...E.__mv));
        continue;
      }
      let p = at.get(E) || f0,
        moved = Math.abs(q.x - p.x) + Math.abs(q.y - p.y) > 0.5;
      mstop(E);
      let was = null,
        lw = null;
      if (lk || (red && moved)) {
        ((was = E.cloneNode(!0)), was.classList.remove("udf-enter", "is-sounding", "m-in"), was.classList.add("m-was", "is-air"));
        (was.removeAttribute("data-id"), was.removeAttribute("data-press"), was.setAttribute("aria-hidden", "true"));
        (red ? ue(was, { transform: `translate(${O(p.x)},${O(p.y)})` }) : ue(was, { transform: `translate(${O(q.x)},${O(q.y)})` }),
          (was.__xy = red ? p : q), (was.__n = o));
      } else if (lc) lw = [0, 1].map((j) => (lt[j] === lb[j] ? void 0 : lb[j] ? E.children[4 + j].cloneNode(!0) : null));
      (E.dataset.id !== k && (E.dataset.id = k), J(E, N, g), a.set(k, E));
      moved && ((far = Math.max(far, Math.abs(N.f - o.f) || 1)), mv.push({ E, was, dx: p.x - q.x, dy: p.y - q.y, q }));
      was && (!moved || red) && dis.push({ E, was });
      lw && labs.push({ E, lw });
    }
    // the cards in their new order (as je does); what is leaving stays behind them until it has gone
    let r = t.firstChild;
    for (let E of a.values()) E !== r ? t.insertBefore(E, r) : (r = r.nextSibling);
    t.__keyed = a;
    // an old face sits on top of its card while it dissolves (the card under it is whole from the start)
    for (let m of [...mv, ...dis]) m.was && !m.was.isConnected && m.E.after(m.was);
    let run = (E, kf, op) => {
        let A = E.animate(kf, op);
        return ((E.__mv ||= []).push(A), wait.push(A), A);
      },
      gone = (E, A, ms) => {
        let x = () => E.isConnected && E.remove();
        ((A.onfinish = x), setTimeout(function chk() { A.playState === "running" ? setTimeout(chk, 250) : x(); }, ms + 700));
      },
      IN = "cubic-bezier(0, 0, .2, 1)",
      OUT = "cubic-bezier(.4, 0, 1, 1)",
      D = red ? 150 : Math.min(300, 210 + 30 * Math.max(0, far - 1)),
      air = !1,
      end = 0;
    // travel: one duration and one curve for every card that moves, lifted a hair at 40%
    for (let m of mv)
      for (let X of [m.E, m.was]) {
        if (!X) continue;
        (X.classList.add("is-air"), (air = !0));
        if (red) continue;
        X.style.transformOrigin = `${O(m.q.x)}px ${O(m.q.y)}px`;
        run(X, [{ translate: `${O(m.dx)}px ${O(m.dy)}px` }, { translate: "0px 0px" }], { duration: D, easing: "cubic-bezier(.4, 0, .2, 1)" });
        run(X, [{ scale: "1" }, { scale: "1.04", offset: 0.4 }, { scale: "1" }], { duration: D, easing: "ease-in-out" });
        end = Math.max(end, D);
      }
    // dissolves. A card that becomes a passing dot deflates into it; a dot that becomes a card swells out of it (with
    // the arrival's pop); a card that only changes outline or colour comes up fast under the old face, which goes
    // late, so the two never thin out together
    for (let m of [...dis, ...mv.filter((m) => m.was && !red)]) {
      let lo = m.was.__n && fl.get(mlook(m.was.__n)),
        k = !red && lo && m.dx === undefined ? fl.get(mlook(m.E.__n)) / lo : 1,
        c = m.E.__xy,
        tw = red ? 150 : m.dx !== undefined ? D : k < 0.85 || k > 1.18 ? 240 : 220;
      if (k < 0.85) {
        ((m.was.style.transformOrigin = `${O(c.x)}px ${O(c.y)}px`), (m.E.classList.add("is-air"), (air = !0)));
        run(m.E, [{ opacity: 0, offset: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], { duration: tw, easing: "linear" });
        gone(m.was, run(m.was, [{ scale: "1", opacity: 1 }, { opacity: 0.9, offset: 0.55 }, { scale: `${Math.max(0.2, k).toFixed(3)}`, opacity: 0 }], { duration: tw, easing: "cubic-bezier(.4, 0, .2, 1)", fill: "forwards" }), tw);
      } else if (k > 1.18) {
        ((m.E.style.transformOrigin = `${O(c.x)}px ${O(c.y)}px`), m.E.classList.add("is-air"), (air = !0));
        run(m.E, [{ scale: `${Math.max(0.2, 1 / k).toFixed(3)}` }, { scale: "1" }], { duration: tw, easing: "cubic-bezier(.2, .9, .3, 1.2)" });
        run(m.E, [{ opacity: 0, offset: 0 }, { opacity: 1, offset: 0.45 }, { opacity: 1 }], { duration: tw, easing: "linear" });
        gone(m.was, run(m.was, [{ opacity: 0, offset: 1 }], { duration: 90, easing: OUT, fill: "forwards" }), 90);
      } else if (!red && m.dx === undefined) {
        // same size, new face (a note becomes the home square, a circle the odd one out): two colours never blend;
        // the card dips as if pressed and springs back changed, as a pressed card does
        ((m.E.style.transformOrigin = m.was.style.transformOrigin = `${O(c.x)}px ${O(c.y)}px`), (tw = 230));
        gone(m.was, run(m.was, [{ scale: "1", opacity: 1, easing: OUT }, { scale: "0.88", opacity: 1, offset: 0.38 }, { scale: "0.88", opacity: 0, offset: 0.39 }, { scale: "0.88", opacity: 0 }], { duration: tw, fill: "forwards" }), tw);
        run(m.E, [{ scale: "0.88", opacity: 0, offset: 0 }, { scale: "0.88", opacity: 0, offset: 0.38 }, { scale: "0.88", opacity: 1, offset: 0.39, easing: "cubic-bezier(.2, .9, .3, 1.25)" }, { scale: "1", opacity: 1 }], { duration: tw });
      } else {
        run(m.E, [{ opacity: 0, offset: 0 }], { duration: red ? 150 : Math.round(tw * 0.7), easing: IN });
        gone(m.was, run(m.was, [{ opacity: 0, offset: 1 }], { duration: tw, easing: OUT, fill: "forwards" }), tw);
      }
      (m.was.classList.add("is-air"), (air = !0), (end = Math.max(end, tw)));
    }
    // labels: the old word fades as the new one comes up just behind it
    for (let { E, lw } of labs)
      lw.forEach((w, j) => {
        let R = E.children[4 + j];
        if (w) {
          (w.classList.add("m-lab"), w.setAttribute("aria-hidden", "true"), E.append(w)); // last: J reads children 0-5
          run(w, [{ opacity: 0, offset: 1 }], { duration: red ? 150 : 110, easing: IN, fill: "forwards" }).onfinish = () => w.remove();
        }
        w !== void 0 && run(R, [{ opacity: 0, offset: 0 }], { duration: red ? 150 : 160, delay: red || !w ? 0 : 40, easing: IN, fill: "backwards" });
        end = Math.max(end, red ? 150 : 220);
      });
    // what a transposition brings in slides in with the rest from where its note was a shift ago; what it pushes
    // out slides on with the rest and fades (common fate: the pattern moves as one)
    let from = (N, d) => (N.f + d >= 0 && N.f + d <= g.to + 1 ? g.P(g.center(N.f + d), g.lane(N.s)) : null);
    for (let E of ins) {
      let N = E.__n,
        q0 = tr && !red ? from(N, -tr) : null;
      if (q0) {
        let q = E.__xy;
        (E.classList.remove("udf-enter"), E.classList.add("is-air"), (air = !0));
        run(E, [{ translate: `${O(q0.x - q.x)}px ${O(q0.y - q.y)}px` }, { translate: "0px 0px" }], { duration: D, easing: "cubic-bezier(.4, 0, .2, 1)" });
        run(E, [{ opacity: 0, offset: 0 }], { duration: Math.round(D * 0.8), easing: IN });
        end = Math.max(end, D);
        continue;
      }
      (E.classList.add("is-air", "m-in"), (air = !0));
      red && run(E, [{ opacity: 0, offset: 0 }], { duration: 150, easing: "ease-out" });
      end = Math.max(end, red ? 150 : 310);
    }
    for (let E of outs) {
      let p = at.get(E) || E.__xy || { x: 0, y: 0 },
        ms = red ? 150 : 170;
      (mstop(E), E.classList.remove("udf-enter", "is-sounding", "m-in"), E.classList.add("m-was", "is-air"));
      (E.removeAttribute("data-id"), E.removeAttribute("data-press"), E.setAttribute("aria-hidden", "true"));
      (ue(E, { transform: `translate(${O(p.x)},${O(p.y)})` }), (E.style.transformOrigin = `${O(p.x)}px ${O(p.y)}px`), (air = !0));
      let q1 = tr && !red && E.__n ? from(E.__n, tr) : null;
      if (q1) {
        run(E, [{ translate: "0px 0px" }, { translate: `${O(q1.x - p.x)}px ${O(q1.y - p.y)}px` }], { duration: D, easing: "cubic-bezier(.4, 0, .2, 1)", fill: "forwards" });
        gone(E, run(E, [{ opacity: 0, offset: 1 }], { duration: D, easing: OUT, fill: "forwards" }), D);
        end = Math.max(end, D);
        continue;
      }
      gone(E, run(E, [{ opacity: 0, scale: red ? "1" : "0.8", offset: 1 }], { duration: ms, easing: OUT, fill: "forwards" }), ms);
      end = Math.max(end, ms);
    }
    if (!air && !end) {
      mw.ls || queueMicrotask(() => mlay(0));
      return;
    }
    queueMicrotask(() => mlay(air || mv.length ? end : 0)); // after the rest of this draw (badges come after the cards)
    air && i.dispatchEvent(new CustomEvent("fw-air", { detail: { phase: "lift", ms: 160 } }));
    // land when every animation of this morph (and the arrivals' pops) has finished, all at once; a newer morph or a
    // snap retires this one. The timer only catches a morph whose animations never finish (a hidden page).
    for (let E of ins) wait.push(...E.getAnimations({ subtree: !0 }).filter((A) => A.animationName === "udf-pop"));
    let tok = ++mw.n,
      done = () => tok === mw.n && mland(!1);
    Promise.allSettled(wait.map((A) => A.finished)).then(done);
    clearTimeout(mw.t);
    mw.t = setTimeout(function chk() {
      wait.some((A) => A.playState === "running") ? (mw.t = setTimeout(chk, 250)) : done();
    }, end + 600);
  }
  function Pe(g) {
    let M = h.rail || null,
      A = h.stringNames || [],
      P = M ? (g.m.compact ? 38 : 46) : 0,
      G = g.m.compact ? 28 : 34,
      Y = h.stringMarks ? 20 : 0,
      le = h.stringNumbers === !1 ? 0 : g.m.compact ? 13 : 15,
      oe = G + le + P + Y + (h.gutterExtra || 0);
    (g.vert
      ? ue(o, { width: O(g.across), height: oe, viewBox: `0 0 ${O(g.across)} ${oe}` })
      : ue(o, { width: oe, height: O(g.across), viewBox: `0 0 ${oe} ${O(g.across)}` }),
      n.style.setProperty("--udf-gutter", `${oe}px`));
    let we = (S, j) => (g.vert ? { x: j, y: oe - S } : g.lh ? { x: S, y: j } : { x: oe - S, y: j }),
      ge = h.isolate && h.isolate.size ? h.isolate : null;
    (je(
      p.names,
      A.map((S, j) => ({ s: j, t: S })),
      (S) => S.s,
      (S) => {
        let j = ne("g", {}, "udf-sname");
        return (
          j.append(ne("rect", {}, "udf-sname-hit"), ne("text")),
          (j.dataset.string = S.s),
          j.setAttribute("role", "button"),
          j.setAttribute("tabindex", "0"),
          j.addEventListener("keydown", (H) => {
            (H.key === "Enter" || H.key === " ") && (H.preventDefault(), e.onString?.(S.s));
          }),
          j
        );
      },
      (S, j) => {
        let H = we(Y + G / 2 + 2, g.lane(j.s)),
          hh = Math.min(24, Math.max(18, g.ss - 6)),
          hw = Math.max(18, G - 2);
        (S.setAttribute("class", `udf-sname${ge && ge.has(j.s) ? " is-iso" : ""}`),
          S.setAttribute("aria-label", `${j.t} string (${g.n - j.s})`),
          S.setAttribute("aria-pressed", String(!!(ge && ge.has(j.s)))),
          ue(
            S.children[0],
            g.vert
              ? { x: O(H.x - hh / 2), y: O(H.y - hw / 2 + 1), width: O(hh), height: O(hw) }
              : { x: O(H.x - hw / 2), y: O(H.y - hh / 2 + 1), width: O(hw), height: O(hh) },
          ),
          ue(S.children[1], { x: O(H.x), y: O(H.y + 5) }),
          S.children[1].textContent !== j.t && (S.children[1].textContent = j.t));
      },
    ),
      je(
        p.snums,
        le ? A.map((S, j) => ({ s: j })) : [],
        (S) => S.s,
        () => ne("text", {}, "udf-snum"),
        (S, j) => {
          let H = we(Y + G + le / 2, g.lane(j.s));
          ue(S, { x: O(H.x), y: O(H.y + 4), "aria-hidden": "true" });
          let X = String(g.n - j.s);
          S.textContent !== X && (S.textContent = X);
        },
      ));
    let ke = M ? M.items : [],
      xe = G + le + Y + P / 2 + 2;
    (je(
      p.smarks,
      h.stringMarks || [],
      (S) => S.s,
      () => ne("text", {}, "udf-smark"),
      (S, j) => {
        let H = we(Y / 2 + 1, g.lane(j.s));
        (ue(S, { x: O(H.x), y: O(H.y + 5) }), S.setAttribute("class", `udf-smark k-${j.kind}`));
        let X = j.kind === "muted" ? "\xD7" : "\u25CB";
        S.textContent !== X && (S.textContent = X);
      },
    ),
      je(
        p.window,
        M ? [1] : [],
        () => "w",
        () => ne("rect", {}, "udf-railwin"),
        (S) => {
          let j = we(xe, g.lane(0)),
            H = we(xe, g.lane(g.n - 1)),
            X = P / 2 - 3;
          g.vert
            ? ue(S, {
                x: O(Math.min(j.x, H.x) - g.ss / 2 + 4),
                y: O(j.y - X),
                width: O(Math.abs(H.x - j.x) + g.ss - 8),
                height: O(X * 2),
                rx: 8,
              })
            : ue(S, {
                x: O(j.x - X),
                y: O(Math.min(j.y, H.y) - g.ss / 2 + 4),
                width: O(X * 2),
                height: O(Math.abs(H.y - j.y) + g.ss - 8),
                rx: 8,
              });
        },
      ));
    let I = g.lane(1) - g.lane(0),
      R = ke.filter((S) => S.pos >= -1 && S.pos <= g.n);
    (je(
      p.rail,
      R,
      (S) => S.key,
      (S) => {
        let j = ne("g", {}, "udf-cell-rail is-fresh");
        return (j.append(ne("g", {}, "udf-glyph"), ne("text", {}, "udf-rail-letter")), j);
      },
      (S, j) => {
        let H = j.pos < 0 ? -0.62 : j.pos >= g.n ? g.n - 1 + 0.62 : j.pos,
          X = g.lane(0) + H * I,
          ie = we(xe, X),
          me = j.pos < 0 || j.pos >= g.n;
        ((S.style.transform = `translate(${O(ie.x)}px, ${O(ie.y)}px) scale(${me ? 0.78 : 1})`),
          S.setAttribute(
            "class",
            `udf-cell-rail is-${j.state}${j.current ? " is-current" : ""}${me ? " is-peek" : ""}${S.__fresh ? " is-fresh" : ""}`,
          ),
          S.__fresh &&
            ((S.__fresh = !1),
            requestAnimationFrame(() => requestAnimationFrame(() => S.classList.remove("is-fresh")))));
        let [Me, Te] = S.children,
          ot = j.state === "hidden" ? "?" : j.text || "";
        (Te.textContent !== ot && (Te.textContent = ot), ue(Te, { x: 0, y: j.glyph && j.state !== "hidden" ? -2 : 5 }));
        let xt = j.state === "hidden" ? "" : (j.glyph || []).join(",");
        if (Me.__k !== xt && ((Me.__k = xt), (Me.textContent = ""), xt)) {
          let Ot = j.glyph,
            it = Math.max(4, Ot[Ot.length - 1]),
            Ke = g.m.compact ? 24 : 30;
          Me.append(ne("line", { x1: -Ke / 2, y1: 9, x2: Ke / 2, y2: 9 }, "udf-glyph-line"));
          for (let Bt of Ot)
            Me.append(ne("circle", { cx: O(-Ke / 2 + (Bt / it) * Ke), cy: 9, r: 2.6 }, "udf-glyph-dot"));
        }
      },
    ),
      je(
        p.gbadges,
        h.gutterBadges || [],
        (S) => S.id,
        () => {
          let S = ne("g", {}, "udf-badge");
          return (S.append(ne("rect"), ne("text")), S);
        },
        (S, j) => {
          let H = (g.lane(j.s) + g.lane(j.s + 1)) / 2,
            X = we(G / 2 + 2, H);
          S.setAttribute("class", `udf-badge${j.tone ? ` t-${j.tone}` : ""}${j.faint ? " is-faint" : ""}`);
          let ie = S.children[1];
          ie.textContent !== j.text && (ie.textContent = j.text);
          let me = Math.max(22, [...j.text].length * 7 + 10);
          (ue(S.children[0], { x: O(X.x - me / 2), y: O(X.y - 9), width: me, height: 18, rx: 9 }),
            ue(ie, { x: O(X.x), y: O(X.y + 4) }),
            S.setAttribute("aria-label", j.title || j.text));
        },
      ));
  }
  function Ie() {
    let g = ee(),
      M = (h?.orientation === "v" ? s.scrollHeight - s.clientHeight : s.scrollWidth - s.clientWidth) || 0;
    (n.classList.toggle("can-back", g > 2), n.classList.toggle("can-fwd", g < M - 2));
  }
  function nt() {
    (x && cancelAnimationFrame(x.raf), (x = null));
  }
  function he() {
    return (
      n.closest(".udf")?.classList.contains("udf-reduced") ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    );
  }
  let cam = {
    raf: 0,
    t: 0,
    lw: 0,
    U: 0,
    vl: 0,
    vu: 0,
    tl: 0,
    tU: 0,
    sp: "even",
    lmin: 0,
    park: 0,
    own: -1e9,
    at: -1e9,
    upAt: -1e9,
    dn: null,
  };
  function sd(x0, v0, g0, hl, dt) {
    let yy = 1.3862944 / hl,
      j0 = x0 - g0,
      j1 = v0 + j0 * yy,
      ex = Math.exp(-yy * dt);
    return [ex * (j0 + j1 * dt) + g0, ex * (v0 - j1 * yy * dt)];
  }
  function camStop() {
    (cam.raf && cancelAnimationFrame(cam.raf), (cam.raf = 0));
  }
  function camPut(fw, F) {
    (Math.abs(fw - w) > 0.01 && ((w = fw), ce()), y || ce(), (cam.own = performance.now()), Q(D(y, F) - q() / 2));
    for (let S of k) S.__follow(w, ee());
    e.onViewChange?.({ fw: w });
  }
  function camNow() {
    return y ? V(y, ee() + q() / 2) : NaN;
  }
  function camGo(P, G) {
    let sp = Fo(h),
      c0 = camNow();
    if (!isFinite(c0)) {
      (camStop(), camPut(P, G));
      return;
    }
    if (!cam.raf) {
      ((cam.lw = Math.log(w)), (cam.U = Yt(sp, c0 - 0.5)), (cam.vl = 0), (cam.vu = 0), (cam.t = performance.now()));
    }
    let A0 = C();
    ((cam.sp = sp),
      (cam.tl = Math.log(P)),
      (cam.tU = Yt(sp, G - 0.5)),
      (cam.lmin = Math.log(Math.max(A0.minFw, fwMa(h, A0)))),
      (cam.at = performance.now()),
      cam.raf || (cam.raf = requestAnimationFrame(camStep)));
  }
  function camStep(t1) {
    if (((cam.raf = 0), !h)) return;
    let dt = Math.min(0.05, Math.max(0.001, (t1 - cam.t) / 1e3));
    cam.t = t1;
    let Wt = q() / Math.exp(cam.tl),
      d0 = Math.abs(cam.tU - cam.U),
      ld = cam.tl;
    (([cam.lw, cam.vl] = sd(cam.lw, cam.vl, ld, 0.1, dt)), ([cam.U, cam.vu] = sd(cam.U, cam.vu, cam.tU, 0.12, dt)));
    let fin =
        Math.abs(cam.U - cam.tU) * w < 0.6 &&
        Math.abs(cam.lw - cam.tl) < 0.004 &&
        Math.abs(cam.vu) * w < 12 &&
        Math.abs(cam.vl) < 0.04,
      fw = fin ? Math.exp(cam.tl) : Math.exp(cam.lw),
      F = Ia(cam.sp, fin ? cam.tU : cam.U) + 0.5;
    (camPut(fw, F), fin || (cam.raf = requestAnimationFrame(camStep)));
  }
  function camParked() {
    return cam.park > performance.now();
  }
  function camPark(ms = 6e3) {
    cam.park = Math.max(cam.park, performance.now() + ms);
  }
  function nudge(f) {
    /* camera-calm v1 */ if (!h || !y || h.fixedFw || cam.raf || camParked() || !isFinite(f)) return;
    let sp = Fo(h),
      Uv = q() / w,
      c0 = camNow();
    if (!isFinite(c0)) return;
    let Uc = Yt(sp, c0 - 0.5),
      uf = Yt(sp, f - 0.5),
      m = 0.55,
      lo = Uc - Uv / 2 + m,
      hi = Uc + Uv / 2 - m,
      nU = uf < lo ? Uc - (lo - uf) : uf > hi ? Uc + (uf - hi) : Uc;
    if (Math.abs(nU - Uc) < 0.05) return;
    let G = Ia(sp, nU) + 0.5;
    he() ? (camStop(), camPut(w, G)) : camGo(w, G);
  }
  function kt(g, { animate: M = !0, center: A, auto: au = !1, lead: L0 } = {}) {
    if (!h || h.fixedFw) return;
    (x && cancelAnimationFrame(x.raf), (x = null));
    let P = _(g),
      G = A ?? g.center ?? (g.from + g.to) / 2;
    if (A === void 0 && g.center === void 0 && P <= Math.max(C().minFw, fwMa(h, C())) + 0.01) {
      let I = q() / P;
      G =
        g.from === 0 && Fo(h) !== "even"
          ? Ia(Fo(h), Math.max(0, I / 2 - 1.1)) + 0.5
          : Math.max(g.from, 0) + I / 2 - (g.from === 0 ? 0.6 : 0.4);
    }
    if (camParked() && (au || !M)) {
      if (!M && !cam.raf) {
        let c0 = camNow();
        isFinite(c0) && camPut(w, c0);
      }
      return;
    }
    if (au && M && L0 && y && P <= Math.max(C().minFw, fwMa(h, C())) + 0.01) {
      let c0 = camNow();
      if (isFinite(c0)) {
        let sp = Fo(h),
          m0 = Yt(sp, c0 - 0.5),
          m1 = Yt(sp, (L0.from + L0.to) / 2 - 0.5);
        G = Ia(sp, (m0 + m1) / 2) + 0.5;
        he() ? (camStop(), camPut(w, G)) : camGo(w, G);
        return;
      }
    }
    if (au && y && M) {
      let sp = Fo(h),
        u = (f) => Yt(sp, f),
        lo = Math.max(g.from, h.neck.from),
        hi = Math.min(g.to, h.neck.to),
        uLo = u(Math.max(lo, 0.4) - 1),
        uHi = u(hi),
        Uv = q() / w,
        c0 = camNow();
      if (isFinite(c0)) {
        let Uc = Yt(sp, c0 - 0.5),
          m = 0.35;
        if (uHi - uLo + 2 * m <= Uv && P <= w * 1.35) {
          if (uLo >= Uc - Uv / 2 + m && uHi <= Uc + Uv / 2 - m) return;
          let nU = Math.min(Math.max(Uc, uHi + m - Uv / 2), uLo - m + Uv / 2);
          ((P = w), (G = Ia(sp, nU) + 0.5));
        }
      }
    }
    au || (cam.park = 0);
    if (!M || he() || !y) {
      (camStop(), camPut(P, G));
      return;
    }
    camGo(P, G);
  }
  function lt(g, M) {
    if (!h || h.fixedFw) return;
    (nt(), camStop(), camPark());
    let A = C(),
      P = L(),
      G = M ?? q() / 2,
      Y = V(P, ee() + G);
    ((w = Math.max(A.minFw, fwMa(h, A), Math.min(A.maxFw, w * g))), ce(), Q(D(y, Y) - G));
    for (let le of k) le.__follow(w, ee());
    e.onViewChange?.({ fw: w });
  }
  let Fe = new Map(),
    st = null,
    Le = null;
  (s.addEventListener("pointerdown", (g) => {
    if (
      ((cam.dn = { x: g.clientX, y: g.clientY }),
      ($ = !1),
      Fe.set(g.pointerId, { x: g.clientX, y: g.clientY }),
      Fe.size === 2)
    ) {
      let [A, P] = [...Fe.values()],
        G = s.getBoundingClientRect(),
        Y = h.orientation === "v" ? (A.y + P.y) / 2 - G.top : (A.x + P.x) / 2 - G.left;
      ((st = { d0: Math.hypot(A.x - P.x, A.y - P.y), fw0: w, mid: Y }), (Le = null));
      return;
    }
    let M = g.target.closest?.("[data-s],[data-ribbon]");
    Le = M && !g.ivCatch ? { x: g.clientX, y: g.clientY, target: M, t: performance.now() } : null;
  }),
    s.addEventListener("pointermove", (g) => {
      if (
        (cam.raf &&
          cam.dn &&
          Fe.has(g.pointerId) &&
          Math.hypot(g.clientX - cam.dn.x, g.clientY - cam.dn.y) > 10 &&
          (camStop(), camPark()),
        Fe.has(g.pointerId))
      )
        if ((Fe.set(g.pointerId, { x: g.clientX, y: g.clientY }), st && Fe.size === 2)) {
          let [M, A] = [...Fe.values()],
            P = Math.hypot(M.x - A.x, M.y - A.y),
            G = st.fw0 * (P / st.d0);
          lt(G / w, st.mid);
        } else
          Le &&
            (Math.hypot(g.clientX - Le.x, g.clientY - Le.y) > 10 || window.IntervalTouch?.mode === "pan") &&
            (Le = null);
    }));
  let Ze = (g) => {
    if (
      ((cam.upAt = performance.now()),
      (cam.dn = null),
      g.type === "pointercancel" && cam.raf && (camStop(), camPark()),
      Fe.delete(g.pointerId),
      Fe.size < 2 && (st = null),
      g.type !== "pointerup" || !Le)
    )
      return;
    let M = Le;
    if (((Le = null), M.target.dataset.ribbon)) {
      e.onRibbon?.(M.target.dataset.ribbon);
      return;
    }
    let A = Number(M.target.dataset.s),
      P = Number(M.target.dataset.f);
    ((v = { s: A, f: P }),
      e.onCell?.(A, P, { pointer: g.pointerType }),
      camParked() && camPark(),
      requestAnimationFrame(() => nudge(P)));
  };
  (s.addEventListener("pointerup", Ze),
    s.addEventListener("pointercancel", Ze),
    s.addEventListener("pointerleave", (g) => {
      g.pointerType === "mouse" && Fe.delete(g.pointerId);
    }),
    (() => {
      let hm = null;
      const setH = (m) => {
        if (m === hm) return;
        if (hm) {
          hm.classList.remove("is-hover");
          hm.dispatchEvent(new CustomEvent("fw-press", { bubbles: !0, detail: { mark: hm, state: "unhover" } }));
        }
        hm = m;
        if (hm) {
          hm.classList.add("is-hover");
          hm.dispatchEvent(new CustomEvent("fw-press", { bubbles: !0, detail: { mark: hm, state: "hover" } }));
        }
      };
      s.addEventListener(
        "pointermove",
        (g) => {
          if (g.pointerType !== "mouse" || g.buttons) {
            hm && setH(null);
            return;
          }
          let cell = g.target.closest?.("[data-s][data-f]"),
            mk = cell
              ? i.querySelector(`.udf-n[data-s="${cell.dataset.s}"][data-f="${cell.dataset.f}"]`)
              : g.target.closest?.(".udf-n");
          setH(mk || null);
        },
        { passive: !0 },
      );
      s.addEventListener("pointerleave", () => setH(null), { passive: !0 });
      window.addEventListener("iv:fb-state", () => {
        if (!h || !n.isConnected) return;
        ce();
      });
    })(),
    s.addEventListener(
      "wheel",
      (g) => {
        if (
          ((Math.abs(g.deltaX) > Math.abs(g.deltaY) || g.shiftKey || g.ctrlKey || g.metaKey) &&
            ((cam.upAt = performance.now()), camStop()),
          !(g.ctrlKey || g.metaKey))
        )
          return;
        g.preventDefault();
        let M = s.getBoundingClientRect(),
          A = h.orientation === "v" ? g.clientY - M.top : g.clientX - M.left;
        lt(Math.exp(-g.deltaY * 0.004), A);
      },
      { passive: !1 },
    ),
    s.addEventListener("scroll", () => {
      if ((Ie(), !T)) {
        for (let g of k) g.__follow(w, ee());
        let n0 = performance.now();
        !cam.raf && n0 - cam.own > 140 && (Fe.size > 0 || n0 - cam.upAt < 2500) && camPark();
      }
    }),
    o.addEventListener("click", (g) => {
      let M = g.target.closest?.("[data-string]");
      M && e.onString?.(Number(M.dataset.string));
    }));
  function $t(g) {
    ((r.textContent = ""), requestAnimationFrame(() => (r.textContent = g)));
  }
  function ct() {
    if (!v && h) {
      let g = (h.notes || []).find((M) => M.kind !== "ghost");
      v = g ? { s: g.s, f: g.f } : { s: 0, f: Math.max(h.neck.from, h.inst.capo || 0, (window.IntervalInstruments?.current()?.starts || [])[0] || 0) };
    }
  }
  function ye(g, M) {
    ct();
    // trust v1: the keyboard cursor obeys the pointer's rule. A short string (the banjo's fifth) has no frets below
    // its start, so the cursor cannot stand there; moving onto that string lands on its first real fret.
    let A = h.inst.strings,
      S2 = Math.max(0, Math.min(A - 1, v.s + g)),
      P = Math.max(h.neck.from, h.inst.capo || 0, (window.IntervalInstruments?.current()?.starts || [])[S2] || 0);
    ((v = { s: S2, f: Math.max(P, Math.min(h.neck.to, v.f + M)) }),
      ce(),
      jt(),
      $t(h.describe ? h.describe(v.s, v.f) : `String ${A - v.s}, fret ${v.f}`));
  }
  function jt() {
    let g = D(y, v.f),
      M = ee(),
      A = q();
    g < M + y.fw ? Q(g - y.fw * 1.5) : g > M + A - y.fw && Q(g - A + y.fw * 1.5);
  }
  (s.addEventListener("keydown", (g) => {
    if (!h) return;
    let M = h.orientation === "v",
      A = h.leftHanded,
      P = !0,
      G = A && !M ? -1 : 1;
    switch ((($ = !0), g.key)) {
      case "ArrowRight":
        M ? ye(A ? -1 : 1, 0) : ye(0, G);
        break;
      case "ArrowLeft":
        M ? ye(A ? 1 : -1, 0) : ye(0, -G);
        break;
      case "ArrowUp":
        M ? ye(0, -1) : ye(1, 0);
        break;
      case "ArrowDown":
        M ? ye(0, 1) : ye(-1, 0);
        break;
      case "Home":
        ye(0, -99);
        break;
      case "End":
        ye(0, 99);
        break;
      case "Enter":
      case " ":
        // F-011 / F-068: keep keyboard focus on the neck after selecting a cell and confirm via live region
        (ct(),
          e.onCell?.(v.s, v.f, { keyboard: !0 }),
          $t((h.describe ? h.describe(v.s, v.f) : `String ${h.inst.strings - v.s}, fret ${v.f}`) + ", selected"),
          requestAnimationFrame(() => {
            s.isConnected && (!document.activeElement || document.activeElement === document.body) && s.focus({ preventScroll: !0 });
          }));
        break;
      case "+":
      case "=":
        lt(1.2);
        break;
      case "-":
      case "_":
        lt(1 / 1.2);
        break;
      case "Escape":
        e.onEscape?.();
        break;
      default:
        P = !1;
    }
    P && g.preventDefault();
  }),
    s.addEventListener("focus", () => {
      ($ || s.matches(":focus-visible")) &&
        (($ = !0), ct(), ce(), $t(`${h?.label || "Fretboard"}. Arrow keys move, Enter selects.`));
    }),
    s.addEventListener("blur", () => {
      (($ = !1), ce());
    }));
  let wt = new ResizeObserver(() => {
    h && e.onResize?.();
  });
  wt.observe(s);
  let Et = {
    el: n,
    scroller: s,
    update(g) {
      let M = h && g.orientation !== h.orientation;
      ((h = g), h.fixedFw && (w = h.fixedFw), ce(), M && e.onResize?.());
      // marker table v1: a scene that names its roles gets a one-line key under the neck, of what is on screen now
      if (g.legend || Et.legendEl) {
        Et.legendEl ||= (Et.legendEl = document.createElement("p"));
        Et.legendEl.isConnected || n.after(Et.legendEl);
        window.IntervalMarks.legend(g.legend ? window.IntervalMarks.present(g.notes, g.legend) : [], Et.legendEl);
      }
    },
    fitRange: (g, o) =>
      kt(window.ivDeskRange && !(o && (o.auto || o.center != null)) ? window.ivDeskRange(Et, g) : g, o),
    fitFw: (g) => (h ? _(g) : 0),
    zoomBy: lt,
    get fw() {
      return w;
    },
    get scene() {
      return h;
    },
    get geometry() {
      return y;
    },
    link(g) {
      (k.add(g), g.__linkBack(Et));
    },
    __linkBack(g) {
      k.add(g);
    },
    __follow(g, M) {
      (Math.abs(w - g) > 0.01 && ((w = g), ce()), (T = !0), Q(M), Ie(), requestAnimationFrame(() => (T = !1)));
    },
    unlinkAll() {
      k.clear();
    },
    setCursor(g) {
      v = g;
    },
    toSVG(g = "") {
      let M = y,
        A = Number(o.getAttribute("width")),
        P = Number(o.getAttribute("height")),
        G = Number(i.getAttribute("width")),
        Y = Number(i.getAttribute("height")),
        le = ee(),
        oe = Math.min(q(), M.vert ? Y : G),
        we = M.vert ? 0 : le,
        ge = M.vert ? le : 0,
        ke = M.vert ? G : oe,
        xe = M.vert ? oe : Y,
        I = M.vert ? Math.max(A, ke) : A + ke,
        R = M.vert ? P + xe : Math.max(P, xe),
        S = i.cloneNode(!0);
      (S.querySelector(".udf-l-cells")?.remove(), S.querySelector(".udf-l-cursor")?.remove());
      let j = o.cloneNode(!0),
        H = M.vert ? 0 : M.lh ? ke : 0,
        X = M.vert || M.lh ? 0 : A,
        ie = M.vert ? P : 0,
        me = n.closest(".udf")?.className || "udf",
        Me = (Te) => Math.round(Te * 10) / 10;
      return `<svg xmlns="${Po}" width="${Me(I)}" height="${Me(R)}" viewBox="0 0 ${Me(I)} ${Me(R)}" class="${me}"><style>${g}</style><rect width="100%" height="100%" class="udf-export-bg"/><g transform="translate(${H},0)">${j.innerHTML}</g><svg x="${X}" y="${ie}" width="${Me(ke)}" height="${Me(xe)}" viewBox="${Me(we)} ${Me(ge)} ${Me(ke)} ${Me(xe)}">${S.innerHTML}</svg></svg>`;
    },
    destroy() {
      (wt.disconnect(), nt(), camStop(), n.remove(), Et.legendEl?.remove());
    },
    frame(g, M) {
      kt(g, { ...M, auto: !0 });
    },
    nudge,
    glide(f) {
      if (!h || !y || h.fixedFw || !isFinite(f)) return;
      f = Math.max(h.neck.from, Math.min(h.neck.to, f));
      he() ? (camStop(), camPut(w, f)) : camGo(w, f);
      camPark();
    },
    park: camPark,
    get parked() {
      return camParked();
    },
    get moving() {
      return !!cam.raf || performance.now() - cam.own < 150;
    },
  };
  return ((n.__udf = Et), Et);
}
var ja = "0.4.2";
