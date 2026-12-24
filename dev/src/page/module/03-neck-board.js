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
  s.appendChild(i);
  n.append(o, s, r);
  t.appendChild(n);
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
    k = new Set(),
    T = !1;
  // Freeze each diagram's own pitch and gauge table for this scene. A
  // standard example stays standard when the player changes instruments.
  let figure;
  function instrumentFor(inst) {
    const reg = window.IntervalInstruments, t = inst?.tuning;
    if (!reg || !t) return reg?.current();
    if (typeof t === "string") return reg.tuning(t) ? reg.current({tuning:t, capo:inst.capo}) : reg.current();
    const midi = Array.isArray(t) ? t.map(v => v?.midi ?? v) : t.midi;
    if (!midi?.every(Number.isFinite)) return reg.current();
    const named = reg.TUNINGS.find(row => row.midi.length === midi.length && (row.midi.every((m,s) => midi[s] === m) || row.open.every((m,s) => midi[s] === m)));
    if (named) return reg.current({tuning:named.id, capo:inst.capo});
    const starts = inst.starts || [];
    return { ...inst, midi, starts, reentrant:midi.some((m,s) => s && m < midi[s-1]),
      pitch:(s,f) => f >= (starts[s] || 0) && midi[s] != null ? midi[s] + f : null };
  }
  function C() {
    let g = window.innerWidth,
      M = window.innerHeight,
      A = window.matchMedia?.("(pointer: coarse)").matches,
      P = g < 560 || M < 460,
      G = h?.inst?.strings || 6,
      instId = figure?.id || "",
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
      // The room on a phone's side: the strings share what the tabs and the Play bar leave.
      stage = window.IVRoom?.form === "side" && n.closest(".iv-place-fretboard")?.closest(".iv-main"),
      le = (stage?.clientHeight && Math.max(22, Math.min(30, Math.floor((stage.clientHeight - 95) / G)))) || h?.stringSpacing || (!P && !h?.present && g >= 1100 && M <= 760 ? Math.max(33, Math.min(baseSs, Math.floor((M - (window.IVRoom?.on ? 384 : 448)) / Math.max(4, G)))) : baseSs);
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
  const phone = matchMedia("(max-width: 640px)");
  function vertical() {
    return h?.orientation === "v" || (phone.matches && document.documentElement.dataset.fbOrient === "vertical" && !!n.closest(".iv-place-fretboard"));
  }
  function L(fw=w) {
    let g = h.inst.strings,
      { from: M, to: A } = h.neck,
      P = C(),
      Y = vertical(),
      le = !!h.leftHanded,
      pl = document.documentElement?.dataset?.fbStrorder === "player",
      oe = M === 0 ? Math.max(P.minFw >= 44 ? 44 : 32, fw * 0.72) : 0,
      we = M === 0 ? 6 : 14,
      ge = 18,
      ke = M === 0 ? 0 : M - 1,
      xe = we + oe,
      I = Fo(h),
      R = Yt(I, ke),
      S = xe + (Yt(I, A) - R) * fw + ge,
      j = h.ribbons?.length ? Math.max(...h.ribbons.map(($e) => $e.row || 0)) + 1 : 0,
      X = h.rail ? 30 : 0,
      ie = h.links?.some(($e) => $e.curve) ? 38 : 0,
      atlas = h.ribbons?.some(r => /^(bx-|pad)/.test(r.tone)),
      gripCaption = !j && h.hulls?.length === 1 && h.hulls[0].id === "grip" && h.hulls[0].label,
      // Two 24px targets plus the outer string cell's 6px overhang.
      me = Math.max(atlas ? (Y ? 62 : 56) + Math.max(0,j-2)*(Y ? 26 : 24)
        : j ? 32 + (j - 1) * 9 : gripCaption ? Y ? 24+gripCaption.length*8 : 35 : Y ? 6 : 15, X, ie),
      Me = Math.max(38, X),
      G = Y ? Math.min(P.ss, Math.max(28, ((n.clientWidth || innerWidth) - Math.max(66,me+Me-12)) / g)) : P.ss,
      H = G / 2 - 6,
      Te = Math.max(10, Math.min(P.rMax, 15 * Math.pow(Math.min(fw, G) / 44, 0.7), fw * 0.46)),
      ot = ($e) => xe + (Yt(I, $e) - R) * fw,
      xt = ($e) => ($e <= 0 ? oe : fw * Aa(I, $e)),
      Ot = ($e) => ($e === 0 ? we + oe / 2 : ot($e) - xt($e) / 2),
      it,
      Ke,
      Bt,
      qe,
      Dt,
      un,
      fn;
    // Centre the printed span, including the open strings. The projection
    // is shared by the ink, hit cells, shadows and faces in either hand.
    if (e.managesState && !Y && !M && innerWidth >= 1100 && S <= s.clientWidth) {
      const margin = (s.clientWidth - S + we + ge) / 2;
      xe += margin - we;
      we = ge = margin;
      S = s.clientWidth;
    }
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
      fw,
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
      gripCaption,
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
    return y?.vert ? s.clientHeight || 480 : s.clientWidth || 600;
  }
  function ee() {
    return y?.vert ? s.scrollTop : s.scrollLeft;
  }
  function Q(g) {
    y?.vert ? (s.scrollTop = g) : (s.scrollLeft = g);
  }
  function D(g, M) {
    let A = M <= 0 ? g.padStart + g.openW / 2 : g.originAlong + (Yt(g.sp, M - 0.5) - g.C0) * g.fw;
    return g.lh && !g.vert ? g.length - A : A;
  }
  function V(g, M) {
    let A = g.lh && !g.vert ? g.length - M : M;
    return Ia(g.sp, (A - g.originAlong) / g.fw + g.C0) + 0.5;
  }
  // Pick a quiet gap at BOTH edges in the actual projection. A constant
  // margin slices a row of stops as the frets get closer together. Preserve
  // hand zoom. At awkward widths balance the two clearances locally.
  function landing(pos,g=y,first) {
    const width=q(), max=Math.max(0,Math.round(g.length)-width);
    pos=Math.max(0,Math.min(max,pos));
    if (!max) return 0;
    const edge=[], radii=new Map();
    for(const a of h.notes) radii.set(a.f,Math.max(radii.get(a.f)||0,a.dim?7:g.r));
    for(const a of h.ribbons||[]) if(a.chip) radii.set(a.from,Math.max(15,radii.get(a.from)||0));
    const reach=Math.ceil(Math.min(85,g.fw*1.32));
    for(let f=g.from;f<=g.to;f++){
      const x=g.center(f), p=g.lh&&!g.vert?g.length-x:x;
      for(const d of [p,p-width]) if(Math.abs(d-pos)<reach+32) edge.push([d,Math.max(9,radii.get(f)||0)]);
    }
    let best=pos, cost=Infinity;
    // On arrival the first note of a run must stay on this side of the
    // edge. An ordinary drag is free to move beyond that first note.
    const keep=first==null?null:g.lh&&!g.vert?g.length-g.center(first):g.center(first);
    for(let i=Math.max(0,Math.round(pos)-reach);i<=Math.min(max,pos+reach);i++){
      if(keep!=null && (keep-i<g.r+2 || i+width-keep<g.r+2))continue;
      let gap=4;
      for(const [x,r] of edge) gap=Math.min(gap,Math.abs(i-x)-r);
      const score=Math.abs(pos-i)+Math.max(0,2-gap)*100+(4-gap)*3;
      if(score<cost){cost=score;best=i}
    }
    return best;
  }
  function ce() {
    if (!h) return;
    // Switching the scroll axis clears the browser's old scroll position.
    // Carry the musical centre across, except on hidden questions and boards
    // whose host already chooses a frame for each orientation.
    const centre = y && y.vert !== vertical() && !h.question && !e.managesState ? camNow() : NaN;
    const previous = y;
    y = L();
    let g = y,
      { P: M, lane: A, center: P, wire: G, r: Y, n: le } = g,
      oe = g.vert ? g.across : g.length,
      we = g.vert ? g.length : g.across;
    (ue(i, { width: O(oe), height: O(we), viewBox: `0 0 ${O(oe)} ${O(we)}` }),
      (n.dataset.orient = g.vert ? "v" : "h"),
      (n.toggleAttribute("data-close", g.ss < 34)),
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
    const solo = h.activeString ?? (h.isolate?.size === 1 ? [...h.isolate][0] : null);
    let j = [];
    (solo != null && j.push({ id: `a${solo}`, s: solo, cls: "udf-lane is-active" }),
      je(
        f.lanes,
        j,
        (E) => E.id,
        () => ne("rect", {}, ""),
        (E, N) => {
          E.setAttribute("class", N.cls);
          let z = A(N.s);
          const start = Math.max(ke, ge, figure?.starts?.[N.s] || 0);
          ue(E, { ...S(!start && !g.from ? g.padStart+2 : G(Math.min(start,xe)), G(xe), z - g.ss / 2 + 3, z + g.ss / 2 - 3), rx: 6 });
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
      g.seams = [];
      let curInst = figure,
        midi = curInst?.midi,
        reent = curInst?.reentrant;
      const seams = g.seams;
      if (midi && midi.length === le && le >= 5 && !reent && document.documentElement?.dataset?.fbWarp !== "0") {
        let x0 = G(Math.max(ke, ge)),
          x1 = G(xe);
        for (let s0 = 0; s0 < le - 1; s0++) {
          let gap = midi[s0 + 1] - midi[s0];
          if (gap > 0 && gap !== 5) {
            seams.push({ id: "seam"+s0, s:s0, tone:"seam", text: ["","m2","M2","m3","M3","P4","TT","P5","m6","M6","m7","M7","P8"][gap] || gap+" st" });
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
    const No = new Set(figure?.inlays?.single || [3,5,7,9,15,17,19,21]), ws = new Set(figure?.inlays?.double || [12,24]);
    let X = Array.from({ length: le }, (E, N) => N),
      ie = h.isolate && h.isolate.size ? h.isolate : null;
    je(
      f.strings,
      X,
      (E) => E,
      () => ne("line"),
      (E, N) => {
        let z = g.from === 0 ? g.padStart + 2 : G(ke) - 8,
          N2 = (figure?.starts || [])[N] || 0;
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
                let w = figure?.widths;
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
      sd0 = g.vert ? g.boardMin - 6 : g.boardMin - 8,
      tagged = new Set(g.vert ? [] : (h.ribbons || []).filter(r => r.chip && !r.row).map(r => r.from));
    for (let E = Math.max(1, g.from); E <= g.to; E++) {
      if (
        (No.has(E) &&
          Te.push({ id: `${E}`, f: E, c: le % 2 === 0 ? me : (A(Math.floor(le / 2)) + A(Math.floor(le / 2) - 1)) / 2 }),
        ws.has(E))
      ) {
        let N = le >= 5 ? g.ss : g.ss / 2;
        (Te.push({ id: `${E}a`, f: E, c: me - N }), Te.push({ id: `${E}b`, f: E, c: me + N }));
      }
      // Omit the duplicate side dot directly under a printed tag.
      if (tagged.has(E)) continue;
      ws.has(E)
        ? Te.push({ id: `s${E}a`, f: E, side: 1, o: -3.6 }, { id: `s${E}b`, f: E, side: 1, o: 3.6 })
        : No.has(E) && Te.push({ id: `s${E}`, f: E, side: 1, o: 0 });
    }
    // Keep the side landmarks when a step row occupies the space between strings.
    if (h.steps?.length && solo != null) {
      for (let i = Te.length - 1; i >= 0; --i) if (!Te[i].side) Te.splice(i, 1);
    }
    (figure?.starts || []).forEach(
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
    // The Atlas already identifies each tile and doorway with its own ink.
    // A single long rule under their union would imply one hand position.
    let windows = (h.regions || []).filter(R => !/^(tile|door)/.test(R.tone)),
      rw = windows.map((R) => [Math.max(R.from, 0), R.to]),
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
          hasB = windows.some((R) => /(^|-)b$/.test(R.tone || ""));
        for (let R of windows) {
          let t = R.tone || "focus",
            k = /(^|-)b$/.test(t) ? "b" : /(^|-)a$/.test(t) || hasB ? "a" : "n";
          gp[k]
            ? ((gp[k].from = Math.min(gp[k].from, R.from)), (gp[k].to = Math.max(gp[k].to, R.to)))
            : (gp[k] = { id: k, from: R.from, to: R.to });
        }
        let sharedBoundary = gp.a && gp.b && gp.a.to === gp.b.from ? gp.a.to : null;
        const overlap = gp.a && gp.b && sharedBoundary == null && gp.a.to >= gp.b.from && gp.b.to >= gp.a.from;
        je(
          f.pills,
          Object.values(gp),
          (E) => E.id,
          () => ne("rect", {}, "udf-tab"),
          (E, N) => {
            let de = N.id === "b" && sharedBoundary === N.from ? P(N.from) + 1.5 : N.from <= 0 ? g.padStart + 1 : G(N.from - 1) + 1.5,
              pe = N.id === "a" && sharedBoundary === N.to ? P(N.to) - 1.5 : G(N.to) - 1.5,
              a0 = (g.vert ? g.boardMin - 30 : g.boardMax + 29) + (overlap && N.id === "a" ? (g.vert ? 3 : -3) : 0),
              a1 = a0 + 2;
            (E.setAttribute("class", `udf-tab t-${N.id}`), ue(E, { ...S(de, pe, a0, a1), rx: 1 }));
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
    i.setAttribute("role", e.onRibbon && it.some(r=>r.chip) ? "group" : "img");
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
        const selectable = e.onRibbon && N.chip;
        if (selectable) {
          E.removeAttribute("aria-hidden");
          ue(E,{role:"button",tabindex:0,"aria-pressed":String(!!N.active)});
        } else E.setAttribute("aria-hidden","true");
        let z = N.row || 0, Z = g.ribbonC(z);
        if (/^(bx|sp)-/.test(N.tone)) {
          const offset = g.ribbonRows < 2 ? 27 : N.span ? 19 + (g.vert ? 26 : 24)*z : g.vert ? 16 + 29*z : 16 + 21*z;
          Z = g.vert ? g.boardMax + offset : g.boardMin - offset;
        }
        if (N.chip) {
          // A fret index cannot describe the centre of a span with an even
          // number of frets, or with changing widths along the neck.
          const a = N.span && (N.span[0] ? G(N.span[0]-1) : g.padStart);
          const b = N.span && G(N.span[1]);
          let te = g.fwAt(N.from),
            ae = Math.min(te - 4, g.vert && N.tone!=="route" ? 20 : 28),
            de = N.span ? (a+b)/2 : P(N.from);
          const reach = g.ribbonRows > 1 ? 10.5 : 20;
          (ue(E.children[0], S(de - te / 2, de + te / 2, Z - reach, Z + reach)),
            ue(E.children[1], N.tone === "route"
              ? S(de - .8, de + .8, Z + 7, Z + 14)
              : { ...S(de - ae / 2, de + ae / 2, Z - 9, Z + 9), rx: 4 }));
          let pe = M(de, Z);
          ue(E.children[2], { x: O(pe.x), y: O(pe.y + 4), "text-anchor": "middle" });
          // One span, tag and hit area share the projection, even at the nut.
          // Break the rule at the tag so no ink can show through its lettering.
          if (N.span) {
            const half = g.ribbonRows < 2 ? 20 : 12;
            ue(E.children[0], S(a+1, b-1, Z-half, Z+half));
            const rule = E.children[3] || E.appendChild(ne("path", {}, "udf-ribbon-bar udf-span"));
            const point = (p,c=Z) => { const {x,y}=M(p,c); return O(x)+","+O(y); };
            const end = (x,dir) => {
              const edge = de - dir*(ae/2+2);
              if ((edge-x)*dir < 2) return "";
              return "M"+point(x,Z+(g.vert?-4:4))+"L"+point(x)+"M"+point(x)+"L"+point(edge);
            };
            rule.setAttribute("d",end(a+4,1)+end(b-4,-1));
          } else E.children[3]?.remove();
        } else {
          let te = P(N.from) - g.fwAt(N.from) * 0.42,
            ae = P(N.to) + g.fwAt(N.to) * 0.42;
          (ue(E.children[0], S(te, ae, Z - 6, Z + 6)),
            ue(E.children[1], N.tone === "route"
              ? S(P(N.from),P(N.to),Z-.65,Z+.65)
              : { ...S(te, ae, Z - 1.4, Z + 1.4), rx: 1.4 }),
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
            ze = Math.min(A(N.s), A(N.s2)) - g.ss * (fl ? 0.48 : 0.5),
            Xe = Math.max(A(N.s), A(N.s2)) + g.ss * (fl ? 0.48 : 0.5);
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
          tx.setAttribute("text-anchor", g.gripCaption ? "middle" : "start");
          tx.textContent !== lb && (tx.textContent = lb);
          if (lb && z.length) {
            let x0 = Math.min(...z.map((p) => p.x)) - Y - 4,
              y0 = Math.min(...z.map((p) => p.y)) - Y - 8,
              y1 = Math.max(...z.map((p) => p.y)) + Y + 17,
              q = { x: x0, y: y0 > 14 ? y0 : y1 };
            if (g.gripCaption) {
              // Keep the single grip's name above the hand-position rule,
              // out of the playing cells and the row of side inlays.
              const along = z.map(p=>g.vert ? p.y : p.x);
              const mid = (Math.min(...along)+Math.max(...along))/2;
              q = g.vert ? { x:(g.boardMax+g.across)/2+5, y:mid+4 } : { x:mid, y:16 };
            } else if (window.ivHullLabel && !g.vert && g.n > 1) {
              const sy = Array.from({length:g.n}, (_, s) => A(s)),
                dt = Te.map(p => p.peg ? M(G(p.f), A(p.s)) : M(P(p.f) + (p.o || 0), p.side ? sd0 : p.c));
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
          side = A(N.s) > (I + R) / 2 ? -1 : 1,
          across = A(N.s) + side * Math.min(g.ss / 2, Y + 7),
          te = M(z, across);
        if (!g.vert) te.y += 4;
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
        E.__inkSpan = null;
        if (N.kind === "pull" && N.a && N.b) {
          let ae = qe(N.a),
            de = qe(N.b),
            vx = de.x - ae.x,
            vy = de.y - ae.y,
            dist = Math.hypot(vx, vy) || 1,
            p0 = M(0, 0),
            pBow = M(0, N.bow || -1),
            bnx = pBow.x - p0.x,
            bny = pBow.y - p0.y,
            bnl = Math.hypot(bnx, bny) || 1;
          bnx /= bnl;
          bny /= bnl;
          let sameStr = N.a.s === N.b.s,
            lift = sameStr
              ? Math.min(Y * 0.9, Math.max(Y * 0.56, dist * 0.17))
              : Math.min(Y * 0.52, dist * 0.14);
          if (!sameStr) {
            let px = -vy / dist, py = vx / dist;
            if (px * bnx + py * bny < 0) ((px = -px), (py = -py));
            ((bnx = px), (bny = py));
          }
          let cp = { x: (ae.x + de.x) / 2 + bnx * lift, y: (ae.y + de.y) / 2 + bny * lift },
            sdx = cp.x - ae.x,
            sdy = cp.y - ae.y,
            slen = Math.hypot(sdx, sdy) || 1,
            st = { x: ae.x + (sdx / slen) * (Y + 3.2), y: ae.y + (sdy / slen) * (Y + 3.2) },
            edx = de.x - cp.x,
            edy = de.y - cp.y,
            elen = Math.hypot(edx, edy) || 1,
            en = { x: de.x - (edx / elen) * (Y + 5.2), y: de.y - (edy / elen) * (Y + 5.2) };
          z = `M${O(st.x)},${O(st.y)} Q${O(cp.x)},${O(cp.y)} ${O(en.x)},${O(en.y)}`;
          E.children[0].removeAttribute("d");
          E.children[1].setAttribute("d", z);
          let tx = en.x - cp.x,
            ty = en.y - cp.y,
            tlen = Math.hypot(tx, ty) || 1,
            ax = tx / tlen,
            ay = ty / tlen,
            sz = Math.min(5.2, Math.max(3.6, dist * 0.11)),
            sp = sz * 0.62;
          E.children[2].setAttribute(
            "d",
            `M${O(en.x - ax * sz - ay * sp)},${O(en.y - ay * sz + ax * sp)} L${O(en.x)},${O(en.y)} L${O(en.x - ax * sz + ay * sp)},${O(en.y - ay * sz - ax * sp)}`,
          );
          return;
        }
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
            held = ae.x === de.x && ae.y === de.y;
          if (held) {
            // A stationary voice spans the shoulders of one note.
            jn = { x: ae.x + (us - fs) * Y, y: ae.y + (fs + us) * Y };
            Ht = { x: ae.x + (us + fs) * Y, y: ae.y + (fs - us) * Y };
          }
          const En = { x: (jn.x + Ht.x) / 2 + us * pe, y: (jn.y + Ht.y) / 2 + fs * pe };
          ((z = `M${O(jn.x)},${O(jn.y)} Q${O(En.x)},${O(En.y)} ${O(Ht.x)},${O(Ht.y)}`),
            (Z = Ht),
            (te = { x: Ht.x - En.x, y: Ht.y - En.y }));
        } else {
          let ae;
          if (N.points) {
            ae = N.points.map(qe);
            if (ae.length === 2) E.__inkSpan = ae;
          }
          else {
            let de = qe(N.a),
              pe = qe(N.b),
              ze = pe.x - de.x,
              Xe = pe.y - de.y,
              dt = Math.hypot(ze, Xe) || 1,
              ut = N.kind === "spine" ? 0 : Math.min(1.2 * Y + 4, dt * .42);
            E.__inkSpan = [de,pe];
            ae = [
              { x: de.x + (ze / dt) * ut, y: de.y + (Xe / dt) * ut },
              { x: pe.x - (ze / dt) * ut, y: pe.y - (Xe / dt) * ut },
            ];
          }
          if (N.arrow && N.points && ae.length > 1) {
            // Put one arrow in each playable gap. Leave enough line
            // visible between the preceding rim and the arrow's shoulders.
            const arrows=[];
            for (let k=1;k<ae.length;k++) {
              const a=ae[k-1],b=ae[k],len=Math.hypot(b.x-a.x,b.y-a.y);
              const size=Math.min(8,(len-2*Y-10)*.66);
              if(size<3)continue;
              const x=(b.x-a.x)/len, y=(b.y-a.y)/len;
              const tip={x:b.x-x*(Y+9),y:b.y-y*(Y+9)};
              const wing=s=>O(tip.x-size*(x+s*y*.48))+","+O(tip.y-size*(y-s*x*.48));
              arrows.push("M"+O(tip.x)+","+O(tip.y)+"L"+wing(1)+"L"+wing(-1)+"Z");
            }
            E.children[2].setAttribute("d",arrows.join(""));
          }
          ((z = ae.map((de, pe) => `${pe ? "L" : "M"}${O(de.x)},${O(de.y)}`).join(" ")),
            (Z = ae[ae.length - 1]),
            (te = { x: Z.x - ae[ae.length - 2].x, y: Z.y - ae[ae.length - 2].y }));
        }
        if ((E.children[0].setAttribute("d", z), E.children[1].setAttribute("d", z), N.arrow && !N.points && Z && te)) {
          let ae = Math.hypot(te.x, te.y) || 1,
            de = te.x / ae,
            pe = te.y / ae,
            ze = Math.min(8, Math.max(4, ae * .8)),
            Xe = ze * .5,
            dt = Z.x - de * ze,
            ut = Z.y - pe * ze;
          E.children[2].setAttribute(
            "d",
            `M${O(Z.x)},${O(Z.y)} L${O(dt - pe * Xe)},${O(ut + de * Xe)} L${O(dt + pe * Xe)},${O(ut - de * Xe)} Z`,
          );
        } else if (!N.points || !N.arrow) E.children[2].removeAttribute("d");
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
    let un = (h.notes || []).filter((n) => !(n.f < ((figure?.starts || [])[n.s] || 0)));
    // A selected triad is a chord reading. Reassign the die before
    // drawing, so picking, engraving, motion and export agree.
    if (n.closest(".iv-at-neck") && window.IntervalFretboardState?.get().triadsInBox) {
      un = un.map(note => note.kind === "tonic" && !note.dim
        ? { ...note, shape:"diamond", home:true } : note);
    }
    // Reserve the shoulder of a neighbouring rule on a close staff.
    g.ringStops = new Set(un.filter(n=>n.ring).map(n=>n.s+":"+n.f));
    morph(f.notes, un, g);
    // Tuning intervals belong halfway between string names, including
    // when an open string is occupied or the nut scrolls out of sight.
    const gaps = [], fn = [];
    for (const b of h.badges || []) {
      if (b.at?.f === 0 && b.at.s % 1 === .5) gaps.push({ ...b, s: Math.floor(b.at.s) });
      else fn.push(b);
    }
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
        (ue(E.children[0], { x: O(z.x - ae / 2), y: O(z.y - 8), width: ae, height: 16, rx: 4 }),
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
    if (v || $) ct();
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
      let st0 = figure?.starts || [];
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
      i.querySelectorAll(".fw-visit").forEach(mark => mark.__place?.()),
      Pe(g, gaps));
    // A Jam change can replace every note without moving any fret numbers.
    // Reading scrollLeft here would lay out the whole neck just before the
    // legend and beat strip change. Scroll and resize still trim directly.
    if (!previous || g.vert || !n.closest(".iv-jam.is-playing") ||
        previous.vert !== g.vert || previous.lh !== g.lh ||
        previous.from !== g.from || previous.to !== g.to ||
        previous.sp !== g.sp || previous.fw !== g.fw ||
        previous.C0 !== g.C0 || previous.openW !== g.openW || previous.padStart !== g.padStart ||
        previous.originAlong !== g.originAlong || previous.length !== g.length) Ie();
    if (Number.isFinite(centre)) Q(D(y, centre) - q() / 2);
  }
  function Ee(g) {
    let M = ne("g", {}, "udf-n");
    return (
      (M.dataset.id = g.id),
      M.append(
        ne("path", {}, "udf-n-pulse"),
        ne("g", {}, "udf-n-ring"),
        ne("path", {}, "udf-n-shape"),
        ne("path", {}, "udf-n-split"),
        ne("text", {}, "udf-n-label"),
        ne("text", {}, "udf-n-sub"),
      ),
      M
    );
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
  // A chord preview can repeat one interrupted outline along every string.
  // Cache only the path data, never a positioned node or its live ink.
  const shoulderPaths = new Map();
  function J(g, M, A, jam) {
    let P = M.kind || "note",
      sh = window.IntervalMarks.shapeOf(M),
      shW = sh === "diamond" ? 1.19 : sh === "hex" ? 1.08 : 1,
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
      M.pair && oe.push(`p-${M.pair}`),
      sh === "diamond" && oe.push("s-dia"),
      sh === "square" && oe.push("s-sq"),
      sh === "hex" && oe.push("s-hex"),
      M.emph && oe.push("is-emph"),
      M.available && oe.push("is-available"),
      M.home && oe.push("is-home"),
      M.cls && oe.push(M.cls));
    // morph v1: a card arriving, travelling or about to land keeps saying so (and Folio lit cards keep fo-lit so SVG+WebGL never double-draw)
    // The guide pass owns its selection until it recomputes the notes.
    for (let c of ["udf-enter", "is-air", "m-in", "is-hover", "fo-lit", "fb-in-triad", "fb-ghost-under-triad", "fb-custom-off"])
      g.classList.contains(c) && oe.push(c);
    ((g.__xy = le), (g.__n = M));
    let we = oe.join(" ");
    g.getAttribute("class") !== we && g.setAttribute("class", we);
    let [ge, ke, xe, I, R, S] = g.children;
    // Pass the design radius to the lighting pass. A diamond's bounding
    // circle includes the rounded tips and is not the radius of the die.
    const radius = P === "target" ? Y * 0.86 : Y;
    ue(xe, { "data-radius": O(radius) });
    (ue(ge, { d: window.IntervalMarks.ringPath(sh, radius, Math.min(4, Y * .28)) }),
      ue(xe, { d: window.IntervalMarks.path(sh, radius) }),
      ue(I, { d: M.tone === "ab" ? re(P === "tonic" ? "tonic" : "circle", Y, A) : null }));
    // Paper clearance is absolute at small sizes. Interrupt the upper and
    // lower shoulders on a close staff rather than joining adjacent rings.
    let j = M.ring || "";
    if (M.dim && j === "lane") j = "";
    const tight = A.ss < 42 || A.ringStops.has((M.s+1)+":"+M.f) || A.ringStops.has((M.s-1)+":"+M.f);
    const forecast = P === "ghost" && j === "next" && !M.sounding;
    const ringKey = [j,sh,O(radius),A.ss,A.vert,M.home,M.tone,tight,forecast].join(":");
    if (ke.__k !== ringKey) {
      ke.__k = ringKey;
      ke.replaceChildren();
      const rule = off => {
        const r = radius + off;
        if (tight && r * 2 + 2 > A.ss && sh === "circle") {
          const y = A.ss / 2 - 1.5, x = Math.sqrt(r*r-y*y);
          const point = (u,v) => A.vert ? O(-v)+","+O(u) : O(u)+","+O(v);
          const d = [-1,1].map(s => `M${point(s*x,-y)}A${O(r)},${O(r)} 0 0 ${s>0?1:0} ${point(s*x,y)}`).join("");
          return ne("path", { d, "data-r":O(r) });
        }
        if (sh==="circle") return ne("circle",{r:O(r)});
        // Break the shoulders symmetrically for a close polygon pair.
        // The two side arcs remain concentric at the same clearance.
        const d=window.IntervalMarks.ringPath(sh,radius,off);
        const path=ne("path",{d,"data-r":O(r)});
        const limit=A.ss/2-1.8;
        if(tight && radius*1.2+off>limit){
          const key = [d, limit, A.vert].join("|");
          if (shoulderPaths.has(key)) {
            path.setAttribute("d", shoulderPaths.get(key));
            return path;
          }
          const len=path.getTotalLength(), pts=[];
          for(let i=0;i<100;i++) pts.push(path.getPointAtLength(len*i/100));
          const outside=p=>Math.abs(A.vert?p.x:p.y)>limit;
          const start=pts.findIndex(outside);
          if(start>=0) {
            let cmd="M",open="";
            for(const p of pts.slice(start).concat(pts.slice(0,start))) {
              if(outside(p)) cmd="M";
              else { open+=cmd+O(p.x)+","+O(p.y); cmd="L"; }
            }
            path.setAttribute("d",open);
          }
          // Bound the working set across continuous zoom and resizes.
          if (shoulderPaths.size >= 64) shoulderPaths.clear();
          shoulderPaths.set(key, path.getAttribute("d"));
        }
        return path;
      };
      if (j) ke.append(rule(forecast ? 1.2 : 4.25));
      if (j === "unison") ke.append(rule(8.25));
      if (M.home || sh === "square" && M.tone === "b") {
        const d = M.home
          ? window.IntervalMarks.homeCue(radius, j ? (j === "unison" ? 9 : 5) : 0, A.ss / 2 - 1.8, A.vert)
          : `M${O(radius*.85)},${O(radius*.88+(j ? 5 : 0))}h7`;
        const cue = ne("path", { d }, M.home ? "home-cue" : "other-cue");
        ke.append(cue);
      }
    }
    let H = M.label ?? "",
      X = [...H].length,
      ie = (X <= 1 ? Y * 1.06 : X === 2 ? Y * .96 : Y * .78);
    if (!M.small && !me && A.ss <= 32) ie = Math.max(ie, Math.min(Y * 1.23, X === 1 ? 13.2 : X === 2 ? 12 : 10));
    R.textContent !== H && (R.textContent = H);
    if (me) {
      let isDia = sh === "diamond",
        mFs = ie * (isDia ? (X === 1 ? 0.70 : 0.61) : 0.73),
        sFs = Math.max(5.8, Y * (isDia ? 0.50 : 0.53));
      ue(R, { "font-size": O(mFs), y: O(-Y * 0.08) });
      S.textContent !== me && (S.textContent = me);
      ue(S, { x: 0, y: O(Y * (isDia ? 0.57 : 0.60)), "font-size": O(sFs) });
    } else {
      ue(R, { "font-size": O(ie), y: O(ie * 0.36) });
      S.textContent !== "" && (S.textContent = "");
    }
    ue(g, { "aria-label": M.title || null, "data-s": M.s, "data-f": M.f });
    // The study overlay observes label writes even when a new grouping
    // leaves every note in place. Only Jam can skip that notification.
    if (!jam || g.getAttribute("data-label") !== H) g.setAttribute("data-label", H);
  }
  // A piece can travel along its string. At a change of role replace the
  // whole piece at once. Never tween the size or opacity of an inscription.
  // Live attacks, direct manipulation and reduced motion land immediately.
  let mw = { geo: "", t: 0, n: 0, hand: -1e9 };
  for (let ev of ["pointerdown", "pointerup", "keydown"]) s.addEventListener(ev, () => (mw.hand = performance.now()), { passive: !0, capture: !0 });
  function mlook(M) {
    let P = M.kind || "note";
    return (
      (P === "ghost" ? "g" : P === "target" ? "t" : P === "tonic" ? "k" : "c") +
      window.IntervalMarks.shapeOf(M)
    );
  }
  function mrole(M) {
    return [mlook(M),M.tone,M.pair,!!M.small,!!M.mini,!!M.dim,!!M.available].join("|");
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
  }
  function mland(now) {
    clearTimeout(mw.t);
    ((mw.t = 0), mw.n++);
    let any = !1;
    for (let E of [...f.notes.children]) {
      if (now) mstop(E);
      else E.__mv = null;
      if (E.classList.contains("is-air")) { E.classList.remove("is-air"); any=true; }
    }
    any && i.dispatchEvent(new CustomEvent("fw-air", { detail: { phase: "land", ms: now ? 0 : 180 } }));
  }
  // The sheet printer owns connector changes. Only stones travel with the morph.
  function morph(t, items, g) {
    let geo = [O(g.fw), g.from, g.to, g.vert, g.lh, g.n, O(g.ss), O(g.r), O(g.length), g.sp].join(),
      old = t.__keyed || new Map(),
      jam = n.closest(".iv-jam"),
      ok =
        mw.geo === geo &&
        old.size > 0 &&
        typeof i.animate == "function" &&
        !h.question && !he() && !document.hidden &&
        !items.some((N) => N.sounding) &&
        !(jam && jam.classList.contains("is-playing")) &&
        performance.now() - mw.hand > 450 &&
        document.documentElement.dataset.morph !== "off"; // tests compare a settled morph with a snap
    mw.geo = geo;
    if (!ok) {
      if (mw.t) mland(true);
      je(t, items, (N) => N.id, Ee, (E, N) => J(E, N, g, jam));
      return;
    }
    let nm = new Map();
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
      // one was a passing note, so "stays put" claimed every card and the whole neck swapped faces in place (Owner's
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
      // A new role reuses the cell, without moving the previous inscription.
      for (let [k, E] of cross) used.has(E) || take.has(k) || (take.set(k, E), used.add(E));
    }
    // Read all positions before writing to avoid a layout per moving note.
    const plan = [], kept = new Set(take.values()), wait = [];
    let far = Math.abs(tr);
    for (const [k,N] of nm) {
      const E = take.get(k), q = g.P(g.center(N.f), g.lane(N.s));
      const same = E && !N.dim && !N.small && !N.available && N.kind !== "ghost" &&
        !E.matches(".fb-ghost-under-triad,.fb-live-twin,.fb-custom-off") && mrole(E.__n) === mrole(N);
      const p = same ? mpos(E) : q;
      const dx = p.x-q.x, dy = p.y-q.y;
      if (same && Math.abs(dx)+Math.abs(dy) > .5) far = Math.max(far,Math.abs(N.f-E.__n.f));
      plan.push({k,N,E,q,dx,dy});
    }
    for (const E of old.values()) if (!kept.has(E)) { mstop(E); E.remove(); }
    const end = Math.min(195,140+18*Math.max(0,far-1)), ordered = new Map();
    let before = t.firstChild;
    for (const {k,N,E=Ee(N),q,dx,dy} of plan) {
      if (E.dataset.id !== k) E.dataset.id = k;
      const travel = Math.abs(dx)+Math.abs(dy) > .5;
      const unchanged = E.__xy && E.__xy.x === q.x && E.__xy.y === q.y && mrole(E.__n) === mrole(N);
      if (!unchanged) mstop(E);
      J(E,N,g,jam);
      if (E !== before) t.insertBefore(E,before);
      else before = before.nextSibling;
      ordered.set(k,E);
      if (unchanged && E.__mv) wait.push(...E.__mv);
      else if (travel) {
        E.classList.add("is-air");
        const move = E.animate([{translate:`${O(dx)}px ${O(dy)}px`},{translate:"0px 0px"}],
          {duration:end,easing:"cubic-bezier(.18,.72,.25,1)"});
        E.__mv = [move];
        wait.push(move);
      } else E.classList.remove("is-air");
    }
    t.__keyed = ordered;
    if (!wait.length) {
      if (mw.t) mland(true);
      return;
    }
    i.dispatchEvent(new CustomEvent("fw-air", {detail:{phase:"lift",ms:160}}));
    let tok = ++mw.n,
      done = () => tok === mw.n && mland(!1);
    Promise.allSettled(wait.map((A) => A.finished)).then(done);
    clearTimeout(mw.t);
    mw.t = setTimeout(function chk() {
      wait.some((A) => A.playState === "running") ? (mw.t = setTimeout(chk, 250)) : done();
    }, end + 600);
  }
  function Pe(g, gaps) {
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
      n.style.setProperty("--udf-gutter", `${oe}px`),
      n.style.setProperty("--udf-across", O(g.across)+"px"));
    let we = (S, j) => (g.vert ? { x: j, y: oe - S } : g.lh ? { x: S, y: j } : { x: oe - S, y: j }),
      ge = h.isolate && h.isolate.size ? h.isolate : null;
    p.names.classList.toggle("has-iso", !!ge && A.some((_, s) => ge.has(s)));
    (je(
      p.names,
      A.map((S, j) => ({ s: j, t: S })),
      (S) => S.s,
      (S) => {
        let j = ne("g", {}, "udf-sname");
        return (
          j.append(ne("rect", {}, "udf-sname-hit"), ne("text")),
          (j.dataset.string = S.s),
          j.addEventListener("keydown", (H) => {
            h.selectString !== false && (H.key === "Enter" || H.key === " ") && (H.preventDefault(), e.onString?.(S.s));
          }),
          j
        );
      },
      (S, j) => {
        let H = we(Y + G / 2 + 4, g.lane(j.s)),
          hh = h.selectString ? g.ss : Math.min(24, Math.max(18, g.ss - 6)),
          hw = h.selectString ? oe : Math.max(18, G - 2);
        if(e.onString && h.selectString !== false) ue(S,{role:"button",tabindex:0,"aria-pressed":String(!!ge?.has(j.s))});
        else for(const k of ["role","tabindex","aria-pressed"]) S.removeAttribute(k);
        (S.setAttribute("class", `udf-sname${ge && ge.has(j.s) ? " is-iso" : ""}`),
          S.setAttribute("aria-label", `${j.t} string (${g.n - j.s})`),
          ue(
            S.children[0],
            g.vert
              ? { x: O(H.x - hh / 2), y: h.selectString ? 0 : O(H.y - hw / 2 + 1), width: O(hh), height: O(hw) }
              : { x: h.selectString ? 0 : O(H.x - hw / 2), y: O(H.y - hh / 2), width: O(hw), height: O(hh) },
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
          let H = we(Y + G + le / 2 - 3, g.lane(j.s));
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
        const previous = S.style.transform;
        ((S.style.transform = `translate(${O(ie.x)}px, ${O(ie.y)}px) scale(${me ? 0.78 : 1})`),
          S.setAttribute(
            "class",
            `udf-cell-rail is-${j.state}${j.current ? " is-current" : ""}${me ? " is-peek" : ""}${S.__fresh ? " is-fresh" : ""}`,
          ),
          S.__fresh &&
            ((S.__fresh = !1),
            requestAnimationFrame(() => requestAnimationFrame(() => S.classList.remove("is-fresh")))));
        if (previous && previous !== S.style.transform) {
          S.__railMotion?.cancel();
          S.__railMotion = window.IntervalNib?.animate(S, [{transform:previous},{transform:S.style.transform}], 4);
        }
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
        (h.gutterBadges || []).concat(gaps,g.seams.filter(t =>
          !gaps.some(b => b.s === t.s) && !h.gutterBadges?.some(b => b.s === t.s))),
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
          (ue(S.children[0], { x: O(X.x - me / 2), y: O(X.y - 7), width: me, height: 14, rx: 3 }),
            ue(ie, { x: O(X.x), y: O(X.y + 4) }),
            S.setAttribute("aria-label", j.title || j.text));
        },
      ));
  }
  function Ie() {
    if (!y) return;
    const scroll = ee(), span = q();
    // Fret numbers are printed into the lit canvas. Trim only the corners
    // of the number strip, using the same projection as the ink. No glyph
    // measurements or new light pass on scroll.
    let start = 0, end = 0;
    if (y.length > span) {
      for (let fret = y.from; fret <= y.to; fret++) {
        const p = y.P(y.center(fret), 0);
        const pos = (y.vert ? p.y : p.x) - scroll;
        const pad = y.vert || fret >= 10 ? 12 : 7;
        if (Math.abs(pos) < pad) start = Math.ceil(pos + pad);
        if (Math.abs(span - pos) < pad) end = Math.ceil(span - pos + pad);
      }
    }
    const a = start + "px", b = `calc(100% - ${end}px)`, c = "calc(100% - 27px)";
    s.style.setProperty("--number-clip", !start && !end ? "" : y.vert
      ? `polygon(0 ${a},31px ${a},31px 0,100% 0,100% 100%,31px 100%,31px ${b},0 ${b})`
      : `polygon(0 0,100% 0,100% ${c},${b} ${c},${b} 100%,${a} 100%,${a} ${c},0 ${c})`);
  }
  function he() {
    return (
      n.closest('.udf-reduced,[data-motion="reduce"]') ||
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
    following: false,
    park: 0,
    own: -1e9,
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
    window.IntervalTouch?.stopGlide?.(s);
  }
  function camPut(fw, F) {
    (Math.abs(fw - w) > 0.01 && ((w = fw), ce()), y || ce(), (cam.own = performance.now()), Q(D(y, F) - q() / 2));
    for (let S of k) S.__follow(w, ee());
    e.onViewChange?.({ fw: w });
  }
  function camNow() {
    return y ? V(y, ee() + q() / 2) : NaN;
  }
  function camGo(P, G, following = false) {
    let sp = Fo(h),
      c0 = camNow();
    if (!isFinite(c0) || he()) {
      (camStop(), camPut(P, G));
      return;
    }
    // Aim within the actual scroll range. A spring targeting a point past
    // the nut otherwise spends several frames pushing against the edge.
    if (P === w) {
      const half = q()/2, limit = Math.max(0, y.length - half*2);
      const to = Math.max(0, Math.min(limit, D(y,G) - half));
      if (Math.abs(to - ee()) < .6) { camStop(); return; }
      G = V(y, to + half);
    }
    window.IntervalTouch?.stopGlide?.(s);
    if (!cam.raf || cam.sp !== sp) {
      ((cam.lw = Math.log(w)), (cam.U = Yt(sp, c0 - 0.5)), (cam.vl = 0), (cam.vu = 0), (cam.t = performance.now()));
    }
    ((cam.sp = sp),
      (cam.tl = Math.log(P)),
      (cam.tU = Yt(sp, G - 0.5)),
      (cam.following = following),
      cam.raf || (cam.raf = requestAnimationFrame(camStep)));
  }
  function camStep(t1) {
    cam.raf = 0;
    if (!h || !n.isConnected) return;
    if (he() || document.hidden) {
      camPut(Math.exp(cam.tl), Ia(cam.sp, cam.tU) + .5);
      return;
    }
    const dt = Math.max(0, (t1 - cam.t) / 1e3);
    cam.t = Math.max(cam.t, t1);
    // The closed-form spring can advance straight through a dropped frame.
    [cam.lw, cam.vl] = sd(cam.lw, cam.vl, cam.tl, 0.1, dt);
    [cam.U, cam.vu] = sd(cam.U, cam.vu, cam.tU, cam.following ? .065 : .12, dt);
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
    if (!h || !y || h.fixedFw || (cam.raf && !cam.following) || camParked() ||
        !Number.isFinite(f) || f<y.from || f>y.to) return;
    // Retarget only a previous follow. Keep its destination when the new
    // stop already fits there, including on mirrored and upright necks.
    const half = q()/2, x = stopPosition(f), margin = Math.min(half, Math.max(y.r+5, y.fwAt(f)*.55));
    const center = cam.raf ? D(y, Ia(cam.sp,cam.tU)+.5) : ee()+half;
    const target = Math.max(x-half+margin, Math.min(center, x+half-margin));
    if (Math.abs(target-center) < .6) return;
    camGo(w, V(y,Math.max(half,Math.min(y.length-half,target))), true);
  }
  function stopPosition(f) {
    const x = y.center(f);
    return y.lh && !y.vert ? y.length - x : x;
  }
  function kt(g, { animate: M = !0, center: A, auto: au = !1, lead: L0 } = {}) {
    if (!h || h.fixedFw) return;
    let P = _(g),
      G = A ?? g.center ?? (g.from + g.to) / 2;
    if(g.pattern && !y?.vert){
      // The two context frets can be wider than the entire spare space
      // on a phone. Fit every stop of this fingering before adding them.
      const [a,b]=g.pattern, sp=Fo(h), span=q();
      const lo=Yt(sp,Math.max(0,a-1)),hi=Yt(sp,b);
      const open=a?0:6+Math.max(C().minFw>=44?44:32,.72*P);
      P=Math.min(P,(span-open-4)/(hi-lo));
      G=a?Ia(sp,(lo+hi)/2)+.5:0;
    } else if (g.wires) {
      // Jam's narrow window closes on the outer wires. In compressed
      // spacing the midpoint in fret numbers misses the physical centre.
      const sp = Fo(h), width = q(), start = Yt(sp, Math.max(0, g.from - 1));
      let end = g.to;
      for (;;) {
        const right = Yt(sp, end), span = right - start;
        P = g.from ? width / span : Math.min((width - 6 - (C().minFw >= 44 ? 44 : 32)) / span, (width - 6) / (span + 0.72));
        if (P * Aa(sp, end) >= 34 || end <= g.from + 1) {
          G = Ia(sp, right - width / (2 * P)) + 0.5;
          break;
        }
        end--;
      }
    } else if (A === void 0 && g.center === void 0 && P <= Math.max(C().minFw, fwMa(h, C())) + 0.01) {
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
        camGo(w, G);
        return;
      }
    }
    if (!g.wires && au && y && M) {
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
    if (window.IntervalQuality?.tier('visual')==='high' && h.study==='lane' && !g.from && !h.neck.from && !g.wires) {
      const nut=6+Math.max(C().minFw>=44?44:32,.72*P);
      G=Math.min(G,Ia(Fo(h),Math.max(0,(q()/2-nut)/P))+.5);
    }
    // With the nut in view there is no room to pan towards the headstock.
    // If the far edge bisects a stop, fit to the closest full fret once.
    if (!au && !h.neck.from && !g.wires && !y?.vert && q()<525 &&
        ((e.managesState && !h.study) || (h.selectString && h.study==='lane'))) {
      const sp=Fo(h), run=q()-6-Math.max(C().minFw>=44?44:32,.72*P);
      if (!g.from && run>130 && P*Yt(sp,G-.5)<run-q()/2+20 && run<Yt(sp,h.neck.to)*P) {
        const f=Ia(sp,run/P), stop=Math.floor(f)+.5;
        if (Math.abs(Yt(sp,stop)*P-run)<18) {
          P=run/Yt(sp,Math.max(1,Math.round(f),Math.floor(Ia(sp,run/37))));
        }
        G=0;
      } else if (run<Yt(sp,h.neck.to)*P) {
        const next=L(P), half=q()/2;
        G=V(next,landing(D(next,G)-half,next,h.selectString?g.from:null)+half);
      }
    }
    au || (cam.park = 0);
    if (!M || !y) {
      (camStop(), camPut(P, G));
      return;
    }
    camGo(P, G);
  }
  function lt(g, M) {
    if (!h || h.fixedFw) return;
    (camStop(), camPark());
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
    if (cam.raf && g.button<=0) { camStop(); camPark(); }
    if (
      ((cam.dn = { x: g.clientX, y: g.clientY }),
      ($ = !1),
      Fe.set(g.pointerId, { x: g.clientX, y: g.clientY }),
      Fe.size === 2)
    ) {
      let [A, P] = [...Fe.values()],
        G = s.getBoundingClientRect(),
        Y = y?.vert ? (A.y + P.y) / 2 - G.top : (A.x + P.x) / 2 - G.left;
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
  // Only a synchronous audition of this cell can use its physical address.
  function selectCell(string, fret, input) {
    const previous = keyContact;
    keyContact = { board:s, s:string, f:fret };
    try { e.onCell?.(string, fret, input); }
    finally { keyContact = previous; }
  }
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
      selectCell(A, P, { pointer: g.pointerType }),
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
      const hover = matchMedia("(any-hover: hover) and (any-pointer: fine)");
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
      s.addEventListener("pointerdown", g => { if (g.pointerType !== "mouse") setH(null); });
      s.addEventListener(
        "pointermove",
        (g) => {
          if (g.pointerType !== "mouse" || !hover.matches || g.buttons) {
            hm && setH(null);
            return;
          }
          let cell = g.target.closest?.("[data-s][data-f]"),
            mk = cell
              ? i.querySelector(`.udf-n:not(.m-was)[data-s="${cell.dataset.s}"][data-f="${cell.dataset.f}"]`)
              : g.target.closest?.(".udf-n");
          setH(mk || null);
        },
        { passive: !0 },
      );
      s.addEventListener("pointerleave", () => setH(null), { passive: !0 });
      s.addEventListener("scroll", () => setH(null), { passive: true });
      s.addEventListener("pointercancel", () => setH(null));
      // The atlas already rebuilds its own scene on this event.
      if (!e.managesState) window.addEventListener("iv:fb-state", redrawState);
    })(),
    s.addEventListener(
      "wheel",
      (g) => {
        if (
          (((y?.vert ? Math.abs(g.deltaY) >= Math.abs(g.deltaX) : Math.abs(g.deltaX) > Math.abs(g.deltaY)) || g.shiftKey || g.ctrlKey || g.metaKey) &&
            ((cam.upAt = performance.now()), camStop(), camPark()),
          !(g.ctrlKey || g.metaKey))
        )
          return;
        g.preventDefault();
        let M = s.getBoundingClientRect(),
          A = y?.vert ? g.clientY - M.top : g.clientX - M.left;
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
      M && h.selectString !== false && e.onString?.(Number(M.dataset.string));
    }));
  let announcement = 0;
  function $t(g) {
    const seq = ++announcement;
    r.textContent = "";
    requestAnimationFrame(() => {
      if (announcement === seq && !r.textContent) r.textContent = g;
    });
  }
  function ct() {
    if (!h) return;
    const first = s => Math.max(h.neck.from, h.inst.capo || 0, figure?.starts?.[s] || 0);
    const valid = p => p && p.s >= 0 && p.s < h.inst.strings && p.f >= first(p.s) && p.f <= h.neck.to;
    if (valid(v)) return;
    // A shorter example, capo or different instrument can retire the old cell.
    const note = h.notes?.find(p => !p.hidden && !p.dim && p.kind !== "ghost" && valid(p));
    v = note ? { s:note.s, f:note.f } : null;
    for (let s=0; !v && s<h.inst.strings; s++)
      if (first(s)<=h.neck.to) v = { s, f:first(s) };
  }
  function ye(g, M) {
    camStop();
    camPark();
    ct();
    if (!v) return;
    const A = h.inst.strings;
    let s = v.s;
    do {
      s += g;
      if (s < 0 || s >= A) return;
    } while ((figure?.starts?.[s] || 0) > h.neck.to);
    const low = Math.max(h.neck.from, h.inst.capo || 0, figure?.starts?.[s] || 0);
    v = { s, f: Math.max(low, Math.min(h.neck.to, v.f + M)) };
    ce();
    jt();
    $t(h.describe ? h.describe(v.s, v.f) : `String ${A - v.s}, fret ${v.f}`);
  }
  function jt() {
    camStop();
    let g = stopPosition(v.f),
      M = ee(),
      A = q(),
      margin = Math.min(A/2, Math.max(y.r+5, y.fwAt(v.f)));
    if (g < M + margin) Q(g - margin);
    else if (g > M + A - margin) Q(g - A + margin);
  }
  (s.addEventListener("keydown", (g) => {
    if (!h) return;
    let M = y?.vert,
      A = h.leftHanded,
      P = !0,
      down = y.lane(1) > y.lane(0) ? 1 : -1,
      G = A && !M ? -1 : 1;
    switch ((($ = !0), g.key)) {
      case "ArrowRight":
        M ? ye(A ? -1 : 1, 0) : ye(0, G);
        break;
      case "ArrowLeft":
        M ? ye(A ? 1 : -1, 0) : ye(0, -G);
        break;
      case "ArrowUp":
        M ? ye(0, -1) : ye(-down, 0);
        break;
      case "ArrowDown":
        M ? ye(0, 1) : ye(down, 0);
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
        ct();
        if (!v) break;
        s.closest(".iv-jam") && i.querySelector(`.udf-cell[data-s="${v.s}"][data-f="${v.f}"]`)?.dispatchEvent(
          new CustomEvent("fw-press", { bubbles: true, detail: { state: "key" } }));
        selectCell(v.s, v.f, { keyboard: !0 });
        $t((h.describe ? h.describe(v.s, v.f) : `String ${h.inst.strings - v.s}, fret ${v.f}`) + ", selected");
        requestAnimationFrame(() => {
          s.isConnected && (!document.activeElement || document.activeElement === document.body) && s.focus({ preventScroll: !0 });
        });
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
        (($ = !0), ct(), ce(), v && jt(), $t(`${h?.label || "Fretboard"}. Arrow keys move, Enter selects.`));
    }),
    s.addEventListener("blur", () => {
      (($ = !1), ce());
    }));
  function redrawState() { if (h && n.isConnected) ce(); }
  // The app's own zoom can settle after the window resize. Watch the
  // measured scroller too. A manual camera stays manual past its park timer.
  let span;
  function resizeMap() {
    if (!y || cam.park || y.vert || innerWidth < 1100 || !s.clientWidth) return;
    const spacing = C().ss;
    if (span === s.clientWidth && y.ss === spacing) return;
    span = s.clientWidth;
    if (y.ss !== spacing || y.length < span) ce();
    e.resizeMap();
  }
  if (e.resizeMap) window.addEventListener("resize", resizeMap);
  let wt = new ResizeObserver(() => {
    if (h && n.isConnected && (y?.vert || vertical())) ce();
    else Ie();
    if (e.resizeMap) resizeMap();
    h && e.onResize?.();
  });
  wt.observe(s);
  let Et = {
    el: n,
    scroller: s,
    update(g) {
      let M = h && g.orientation !== h.orientation;
      if (h && (M || g.leftHanded !== h.leftHanded || g.fixedFw || g.question ||
          Fo(g) !== Fo(h) || g.neck.from !== h.neck.from || g.neck.to !== h.neck.to)) camStop();
      // The same printed box can become an overview without a path change.
      if (!!h?.question !== !!g.question) {
        n.toggleAttribute("data-question", !!g.question);
        i.toggleAttribute("data-question", !!g.question);
        if (g.question) {
          i.querySelectorAll(".fw-visit").forEach(mark => mark.remove());
          i.querySelectorAll("[data-fw-hit]").forEach(mark => mark.removeAttribute("data-fw-hit"));
          v = null;
          ++announcement;
          r.textContent = "";
        }
      }
      if (h?.study!==g.study) {
        if (g.study) i.dataset.studyCue=g.study;
        else i.removeAttribute("data-study-cue");
      }
      figure = instrumentFor(g.inst);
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
    // Would these frets fit the stage without going under the narrowest fret the board allows? A reading lab on a
    // phone asks before it frames a wide interval, so it can follow the note that moved instead of snapping to the nut.
    fitsRange: (g) => {
      if (!h || h.fixedFw) return !0;
      let M = q(), A = C(), P = Math.max(g.from, h.neck.from), G = Math.min(g.to, h.neck.to), Y = Fo(h),
        le = Yt(Y, G) - Yt(Y, Math.max(P, 1) - 1);
      return (P === 0 ? (M - 32) / (le + 0.72) : (M - 40) / le) >= Math.max(A.minFw, fwMa(h, A)) - 0.01;
    },
    zoomBy: lt,
    get fw() {
      return w;
    },
    get instrument() { return figure; },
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
      S.querySelectorAll("[data-blot],.udf-l-cells,.udf-l-cursor,.udf-l-marks,.udf-n-pulse,.fw-bend-ink,.fb-bend-lock,.fw-visit,.m-was,.m-lab,.fb-calliper-layer").forEach(n => n.remove());
      S.querySelectorAll("[data-sheet-ink]").forEach(n => n.removeAttribute("data-sheet-ink"));
      S.querySelectorAll(".udf-n").forEach(mark => {
        mark.classList.remove("fo-lit","is-sounding","is-air","is-hover","fw-spring");
        mark.removeAttribute("data-fw-hit");
        mark.removeAttribute("data-press");
      });
      S.querySelectorAll(".udf-string").forEach(n => n.style.removeProperty("visibility"));
      let j = o.cloneNode(!0),
        H = M.vert ? 0 : M.lh ? ke : 0,
        X = M.vert || M.lh ? 0 : A,
        ie = M.vert ? P : 0,
        me = n.closest(".udf")?.className || "udf",
        Me = (Te) => Math.round(Te * 10) / 10;
      return `<svg xmlns="${Po}" width="${Me(I)}" height="${Me(R)}" viewBox="0 0 ${Me(I)} ${Me(R)}" class="${me}"><style>${g}</style><rect width="100%" height="100%" class="udf-export-bg"/><g transform="translate(${H},0)">${j.innerHTML}</g><svg x="${X}" y="${ie}" width="${Me(ke)}" height="${Me(xe)}" viewBox="${Me(we)} ${Me(ge)} ${Me(ke)} ${Me(xe)}">${S.innerHTML}</svg></svg>`;
    },
    destroy() {
      window.removeEventListener("iv:fb-state", redrawState);
      window.removeEventListener("resize", resizeMap);
      (wt.disconnect(), camStop(), n.remove(), Et.legendEl?.remove());
    },
    frame(g, M) {
      kt(g, { ...M, auto: !0 });
    },
    nudge,
    landing,
    glide(f,settle=true) {
      if (!h || !y || h.fixedFw || !isFinite(f)) return;
      f = Math.max(h.neck.from, Math.min(h.neck.to, f));
      if(settle && (e.managesState || h.selectString)) f=V(y,landing(D(y,f)-q()/2)+q()/2);
      camGo(w, f);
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
