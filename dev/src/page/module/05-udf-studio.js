function Ea() {
  try {
    return JSON.parse(sessionStorage.getItem("interval.routes") || "{}");
  } catch {
    return {};
  }
}
function Na(t) {
  try {
    sessionStorage.setItem("interval.routes", JSON.stringify(t));
  } catch {}
}
var Fa =
  '<svg viewBox="0 0 28 28"><path d="M3 18.5h22M3 13.5h22" stroke="currentColor" stroke-width="1.1" opacity=".45"/><ellipse cx="9.5" cy="18.5" rx="3.6" ry="2.7" transform="rotate(-18 9.5 18.5)" fill="currentColor"/><ellipse cx="18.5" cy="9" rx="3.6" ry="2.7" transform="rotate(-18 18.5 9)" fill="var(--iv-accent)"/></svg>';
function Oo(t) {
  let e = t,
    n = new Set();
  return {
    get: () => e,
    set(o, s) {
      (typeof o == "string" ? (e = { ...e, [o]: { ...e[o], ...s } }) : (e = { ...e, ...o }), n.forEach((i) => i(e)));
    },
    replace(o) {
      ((e = o), n.forEach((s) => s(e)));
    },
    subscribe(o) {
      return (n.add(o), () => n.delete(o));
    },
  };
}
var Jt = {
    mode: "map",
    tonic: { letter: 0, acc: 0 },
    scale: "major",
    labels: "notes",
    tuning: "standard",
    capo: 0,
    frets: 22,
    orientation: "h",
    leftHanded: !1,
    fretNumbers: "physical",
    fretSpacing: "compressed",
    theme: "auto",
    sound: !0,
    motion: "auto",
    system: "nps",
    present: !1,
    map: { focus: null, sel: null, iso: [], shapes: !0, guess: !1, found: [], misses: 0 },
    build: { start: 0, step: 0, mode: "watch", speed: 1, found: [], misses: 0, hint: 0, context: !1, at: null },
    compare: { kind: "neighbours", a: null, view: "overlay", route: !1, t: 2, context: !0 },
    octaves: { sel: null, guess: !1, found: [], misses: 0, shapes: !0 },
    modes: { kind: "parallel", b: null, d: null, view: "overlay", focus: null },
    chords: {
      deg: 0,
      sevenths: !1,
      view: "tones",
      shape: null,
      set: "GBE",
      voicing: null,
      next: null,
      context: !0,
      boxLabel: "finger",
    },
  },
  Bo = "udf.state.v1",
  Do = [
    "mode",
    "tonic",
    "scale",
    "labels",
    "tuning",
    "capo",
    "frets",
    "orientation",
    "leftHanded",
    "fretNumbers",
    "fretSpacing",
    "theme",
    "sound",
    "motion",
    "system",
  ];
function Ms(t) {
  return t.mode === "octaves"
    ? { ...t, mode: "map" }
    : t.mode === "modes"
      ? { ...t, mode: "compare", compare: { ...t.compare, kind: "modes" } }
      : t;
}
function Ho(t = Jt) {
  try {
    let e = typeof IntervalStore !== "undefined" ? IntervalStore.get(Bo) : null;
    if (!e) return structuredClone(t);
    let n = JSON.parse(e),
      o = structuredClone(t);
    for (let s of Do) s in n && (o[s] = n[s]);
    return (
      n.build?.start !== void 0 && (o.build.start = n.build.start),
      n.compare?.kind && (o.compare.kind = n.compare.kind),
      Ms(o)
    );
  } catch {
    return structuredClone(t);
  }
}
function _o(t) {
  try {
    let e = {};
    for (let n of Do) e[n] = t[n];
    ((e.build = { start: t.build.start }),
      (e.compare = { kind: t.compare.kind }),
      typeof IntervalStore !== "undefined" && IntervalStore.set(Bo, JSON.stringify(e)));
  } catch {}
}
function b(t, e = {}, ...n) {
  let o = document.createElement(t);
  for (let [s, i] of Object.entries(e || {}))
    i == null ||
      i === !1 ||
      (s === "class"
        ? (o.className = i)
        : s === "style" && typeof i == "object"
          ? Object.assign(o.style, i)
          : s.startsWith("on") && typeof i == "function"
            ? o.addEventListener(s.slice(2).toLowerCase(), i)
            : s === "html"
              ? (o.innerHTML = i)
              : i === !0
                ? o.setAttribute(s, "")
                : o.setAttribute(s, i));
  return (Pa(o, n), o);
}
function Pa(t, e) {
  for (let n of e.flat(1 / 0))
    n == null || n === !1 || t.appendChild(n instanceof Node ? n : document.createTextNode(String(n)));
}
function Xt(t, e) {
  let n = document.activeElement,
    o = n && t.contains(n) ? n.getAttribute("data-k") : null;
  if ((t.replaceChildren(e), o)) {
    let s = t.querySelector(`[data-k="${CSS.escape(o)}"]`);
    s && s.focus({ preventScroll: !0 });
  }
}
function Ae({ k: t, label: e, value: n, options: o, onChange: s, small: i }) {
  return b(
    "div",
    { class: `udf-seg${i ? " is-small" : ""}`, role: "radiogroup", "aria-label": e },
    o.map((a) =>
      b(
        "button",
        {
          type: "button",
          role: "radio",
          "aria-checked": String(a.value === n),
          class: a.value === n ? "is-on" : "",
          title: a.title || null,
          disabled: a.disabled || null,
          "data-k": `${t}:${a.value}`,
          onclick: () => s(a.value),
        },
        a.label,
      ),
    ),
  );
}
function Ss(t) {
  for (let e of t.querySelectorAll('[role="radiogroup"]')) {
    let n = [...e.querySelectorAll('[role="radio"]')],
      o = n.find((s) => s.getAttribute("aria-checked") === "true" && !s.disabled) || n.find((s) => !s.disabled);
    n.forEach((s) => s.setAttribute("tabindex", s === o ? "0" : "-1"));
  }
}
function Vo(t) {
  t.addEventListener("keydown", (e) => {
    let n = e.target.closest?.('[role="radio"]'),
      o = n?.closest('[role="radiogroup"]');
    if (!o) return;
    let i = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: "first", End: "last" }[e.key];
    if (!i) return;
    (e.preventDefault(), e.stopPropagation());
    let a = [...o.querySelectorAll('[role="radio"]')].filter((d) => !d.disabled),
      r = a.indexOf(n);
    i === "first" ? (r = 0) : i === "last" ? (r = a.length - 1) : (r = (r + i + a.length) % a.length);
    let c = a[r];
    (c.focus(), c.click());
  });
}
function K({ k: t, label: e, title: n, onClick: o, cls: s = "", pressed: i, disabled: a, icon: r }) {
  return b(
    "button",
    {
      type: "button",
      class: `udf-btn ${s}`,
      title: n || null,
      "aria-label": n && !e ? n : null,
      "aria-pressed": i === void 0 ? null : String(!!i),
      "data-k": t,
      disabled: a || null,
      onclick: o,
    },
    r ? b("span", { class: "udf-ico", "aria-hidden": "true", html: r }) : null,
    e ? b("span", { class: "udf-btn-t" }, e) : null,
  );
}
var se = window.IntervalIcons.udf;
var Ts = {
    X: { id: "X", offsets: [0, 2, 4], steps: "W\u2013W" },
    Y: { id: "Y", offsets: [0, 1, 3], steps: "H\u2013W" },
    Z: { id: "Z", offsets: [0, 2, 3], steps: "W\u2013H" },
  },
  La = Object.fromEntries(Object.values(Ts).map((t) => [t.offsets.join(","), t.id]));
function Go(t) {
  return La[t.join(",")] || null;
}
function qo(t, e, n = 1) {
  for (let o = e + n, s = 0; s < 24; o += n, s++) if (t.has(o)) return o;
  return null;
}
function bn(t) {
  return t.size === 7 ? 3 : t.size === 5 ? 2 : null;
}
function Bn(t, e, { startDegree: n = 0, startMidi: o, perString: s, minFret: i } = {}) {
  let a = s || bn(t);
  if (!a) return null;
  let r = Math.max(e.minFret, i ?? 0),
    c = o;
  if (c == null) {
    let d = t.notes[B(n, t.size)].pc;
    for (c = e.tuning[0] + r; B(c, 12) !== d; ) c++;
  } else n = t.byPc.get(B(c, 12))?.index ?? n;
  for (let d = 0; d < 4; d++, c += 12) {
    let f = [],
      p = c,
      u = B(n, t.size),
      m = !0;
    for (let v = 0; v < e.strings; v++) {
      let $ = [];
      for (let x = 0; x < a; x++) {
        let k = p - e.tuning[v];
        ($.push({ s: v, f: k, midi: p, index: u, id: `${v}:${k}` }), (p = qo(t, p, 1)), (u = B(u + 1, t.size)));
      }
      f.push($);
    }
    let h = f.flat(),
      w = Math.min(...h.map((v) => v.f)),
      y = Math.max(...h.map((v) => v.f));
    if (!(w < r))
      return (
        y > e.frets && (m = !1),
        m ? Ra(t, e, f, { startDegree: B(n, t.size), startMidi: c, k: a, minF: w, maxF: y }) : null
      );
  }
  return null;
}
function Ra(t, e, n, o) {
  let s = n.map((r, c) => {
      let d = r[0].f,
        f = r.map((u) => u.f - d),
        p = r.slice(1).map((u, m) => u.midi - r[m].midi);
      return {
        s: c,
        notes: r,
        firstFret: d,
        lastFret: r[r.length - 1].f,
        offsets: f,
        gaps: p,
        steps: p.map(mt).join("\u2013"),
        fragment: Go(f),
        names: r.map((u) => F(t.spell(u.midi).sp)),
      };
    }),
    i = [];
  for (let r = 0; r < s.length - 1; r++) i.push(Oa(t, e, s[r], s[r + 1]));
  let a = s.flatMap((r) => r.notes);
  return {
    ...o,
    system: "nps",
    anchor: s[0].firstFret,
    rows: s,
    shifts: i,
    notes: a,
    ids: new Set(a.map((r) => r.id)),
    drift: s[s.length - 1].firstFret - s[0].firstFret,
    sequence: s.map((r) => r.fragment || "?"),
    label: F(t.notes[o.startDegree].sp),
  };
}
function Oa(t, e, n, o) {
  let s = n.notes[0],
    i = o.notes[0],
    a = i.midi - s.midi,
    r = e.tuning[o.s] - e.tuning[n.s],
    c = t.spell(s.midi).sp,
    d = t.spell(i.midi).sp,
    f = B(d.letter - c.letter, 7),
    p = e.openSpellings[n.s],
    u = e.openSpellings[o.s],
    m = B(u.letter - p.letter, 7);
  return {
    from: n.s,
    to: o.s,
    value: o.firstFret - n.firstFret,
    groupSemis: a,
    stringSemis: r,
    scalePart: a - 5,
    tuningPart: 5 - r,
    groupInterval: Mt(a, f),
    stringInterval: Mt(r, m),
    groupNames: [F(c), F(d)],
    stringNames: [F(p), F(u)],
  };
}
function Dn(t) {
  let e = (d) => (d > 0 ? `+${d}` : d < 0 ? `\u2212${-d}` : "0"),
    [n, o] = t.groupNames,
    [s, i] = t.stringNames,
    a = [],
    r = (d) => (/^[aeiou]/i.test(d) ? "an" : "a");
  if (
    (t.scalePart !== 0 &&
      a.push(
        `${n}\u2192${o} is ${r(t.groupInterval.long)} ${t.groupInterval.long}, ${Math.abs(t.scalePart)} fret${Math.abs(t.scalePart) > 1 ? "s" : ""} ${t.scalePart > 0 ? "wider" : "narrower"} than a perfect 4th`,
      ),
    t.tuningPart !== 0 &&
      a.push(
        `the ${s}\u2192${i} strings are ${r(t.stringInterval.long)} ${t.stringInterval.long} apart, ${Math.abs(t.tuningPart)} fret${Math.abs(t.tuningPart) > 1 ? "s" : ""} ${t.tuningPart > 0 ? "closer" : "further"} than a 4th`,
      ),
    !a.length)
  )
    return {
      short: "no shift",
      text: `${n}\u2192${o} is a perfect 4th \u2014 exactly the distance between the strings \u2014 so the next string starts on the same fret.`,
      value: 0,
    };
  let c = a.join(", and ") + `: shift ${e(t.value)}.`;
  return { short: `shift ${e(t.value)}`, text: c[0].toUpperCase() + c.slice(1), value: t.value };
}
function Hn(t, e = bn(t)) {
  let n = t.size,
    o = [];
  for (let i = 0; i < n; i++) {
    let a = B(i * e, n),
      r = t.notes[a].semis,
      c = [0];
    for (let d = 1; d < e; d++) {
      let f = a + d;
      c.push(t.notes[B(f, n)].semis + 12 * Math.floor(f / n) - r);
    }
    o.push({ i, degree: a, offsets: c, fragment: Go(c), name: F(t.notes[a].sp) });
  }
  let s = bs(B(e, n), n);
  return {
    period: n,
    k: e,
    cells: o,
    cellAt: (i) => o[B(i, n)],
    offsetFor(i, a = 0) {
      let r = B(i * s, n),
        c = r;
      for (let d = r - 3 * n; d <= r + 3 * n; d += n) Math.abs(d - a) < Math.abs(c - a) && (c = d);
      return c;
    },
  };
}
function _n(t, e, { perString: n, maxStartFret: o } = {}) {
  let s = [],
    i = n || bn(t);
  if (!i) return s;
  let a = o ?? e.frets,
    r = e.tuning[0] + e.minFret;
  for (; !t.has(r); ) r++;
  for (; r - e.tuning[0] <= a; r = qo(t, r, 1)) {
    let c = Bn(t, e, { startMidi: r, perString: i });
    c && c.startMidi === r && s.push(c);
  }
  return s;
}
function Qt(t, e) {
  let n = new Set([...t.ids].filter((a) => e.ids.has(a))),
    o = new Set([...t.ids].filter((a) => !n.has(a))),
    s = new Set([...e.ids].filter((a) => !n.has(a))),
    i = t.rows.map((a, r) => ({ s: r, shared: a.notes.filter((c) => e.ids.has(c.id)).length }));
  return { shared: n, onlyA: o, onlyB: s, perString: i };
}
function zo(t, e, n) {
  let o = [];
  for (let s = 0; s < t.rows.length; s++)
    if (s < n) o.push(...t.rows[s].notes);
    else if (s === n) {
      let i = e.rows[s].notes.filter((a) => !t.ids.has(a.id));
      o.push(...t.rows[s].notes, ...i);
    } else o.push(...e.rows[s].notes.filter((i) => i.midi > o[o.length - 1].midi));
  for (let s = 1; s < o.length; s++) if (o[s].midi <= o[s - 1].midi) throw new Error("Route is not ascending");
  return o;
}
var Ba = ["I", "II", "III", "IV", "V", "VI", "VII"],
  Da = { "4,7": "maj", "3,7": "min", "3,6": "dim", "4,8": "aug" },
  Ha = {
    "maj,11": "maj7",
    "maj,10": "7",
    "min,10": "m7",
    "min,11": "m(maj7)",
    "dim,10": "m7\u266D5",
    "dim,9": "\xB07",
    "aug,11": "+maj7",
    "aug,10": "+7",
  },
  _a = { maj: "", min: "m", dim: "\xB0", aug: "+" },
  Va = {
    maj7: "maj7",
    7: "7",
    m7: "7",
    "m(maj7)": "(maj7)",
    "m7\u266D5": "\xF87",
    "\xB07": "\xB07",
    "+maj7": "+maj7",
    "+7": "+7",
  };
function Qe(t, { sevenths: e = !1 } = {}) {
  return t.size !== 7 ? [] : t.notes.map((n, o) => Ga(t, o, e ? 4 : 3));
}
function Ga(t, e, n) {
  let o = t.notes[e],
    s = Array.from({ length: n }, (f, p) => {
      let u = (e + 2 * p) % 7,
        m = t.notes[u],
        h = B(m.pc - o.pc, 12),
        w = p === 0 ? "R" : Nt(2 * p, h);
      return { pc: m.pc, sp: m.sp, fn: ["R", "3", "5", "7"][p], label: w, semis: h, scaleIndex: u };
    }),
    i = Da[`${s[1].semis},${s[2].semis}`] || "other",
    a = n === 4 ? Ha[`${i},${s[3].semis}`] || "7?" : null,
    r = i === "maj" || i === "aug",
    c = Ba[e];
  ((c = r ? c : c.toLowerCase()), a ? (c += Va[a] ?? a) : (c += i === "dim" ? "\xB0" : i === "aug" ? "+" : ""));
  let d = F(o.sp) + (a ?? _a[i] ?? "?");
  return {
    degree: e,
    root: o.sp,
    rootPc: o.pc,
    quality: i,
    seventh: a,
    tones: s,
    byPc: new Map(s.map((f) => [f.pc, f])),
    roman: c,
    symbol: d,
    name: `${d} (${c})`,
  };
}
var qa = {
    C: {
      anchor: 1,
      notes: [
        [1, 0, "R"],
        [2, -1, "3"],
        [3, -3, "5"],
        [4, -2, "R"],
        [5, -3, "3"],
      ],
    },
    A: {
      anchor: 1,
      notes: [
        [1, 0, "R"],
        [2, 2, "5"],
        [3, 2, "R"],
        [4, 2, "3"],
        [5, 0, "5"],
      ],
    },
    G: {
      anchor: 0,
      notes: [
        [0, 0, "R"],
        [1, -1, "3"],
        [2, -3, "5"],
        [3, -3, "R"],
        [4, -3, "3"],
        [5, 0, "R"],
      ],
    },
    E: {
      anchor: 0,
      notes: [
        [0, 0, "R"],
        [1, 2, "5"],
        [2, 2, "R"],
        [3, 1, "3"],
        [4, 0, "5"],
        [5, 0, "R"],
      ],
    },
    D: {
      anchor: 2,
      notes: [
        [2, 0, "R"],
        [3, 2, "5"],
        [4, 3, "R"],
        [5, 2, "3"],
      ],
    },
  },
  Cs = ["C", "A", "G", "E", "D"],
  CsUke = ["C", "A", "G", "F", "D"],
  qaUke = {
    maj: {
      C: { anchor: 1, off: [0, 0, 0, 3], roles: ["5", "R", "3", "R"] },
      A: { anchor: 0, off: [0, -1, -2, -2], roles: ["R", "3", "5", "R"] },
      G: { anchor: 0, off: [0, 2, 3, 2], roles: ["R", "5", "R", "3"] },
      F: { anchor: 2, off: [1, -1, 0, -1], roles: ["3", "5", "R", "3"] },
      D: { anchor: 1, off: [0, 0, 0, -2], roles: ["5", "R", "3", "5"] },
    },
    min: {
      C: { anchor: 1, off: [0, 0, -1, 3], roles: ["5", "R", "3", "R"] },
      A: { anchor: 0, off: [0, -2, -2, -2], roles: ["R", "3", "5", "R"] },
      G: { anchor: 0, off: [0, 2, 3, 1], roles: ["R", "5", "R", "3"] },
      F: { anchor: 2, off: [0, -1, 0, 2], roles: ["3", "5", "R", "5"] },
      D: { anchor: 1, off: [0, 0, -1, -2], roles: ["5", "R", "3", "5"] },
    },
  },
  qaBari = {
    maj: {
      C: { anchor: 2, off: [1, -1, 0, -1], roles: ["3", "5", "R", "3"] },
      A: { anchor: 1, off: [0, 0, 0, -2], roles: ["5", "R", "3", "5"] },
      G: { anchor: 1, off: [0, 0, 0, 3], roles: ["5", "R", "3", "R"] },
      E: { anchor: 0, off: [0, -1, -2, -2], roles: ["R", "3", "5", "R"] },
      D: { anchor: 0, off: [0, 2, 3, 2], roles: ["R", "5", "R", "3"] },
    },
    min: {
      C: { anchor: 2, off: [0, -1, 0, 2], roles: ["3", "5", "R", "5"] },
      A: { anchor: 1, off: [0, 0, -1, -2], roles: ["5", "R", "3", "5"] },
      G: { anchor: 1, off: [0, 0, -1, 3], roles: ["5", "R", "3", "R"] },
      E: { anchor: 0, off: [0, -2, -2, -2], roles: ["R", "3", "5", "R"] },
      D: { anchor: 0, off: [0, 2, 3, 1], roles: ["R", "5", "R", "3"] },
    },
  };
function ivShapeSys(t) {
  let n = t.tuning.slice(1).map((o, s) => o - t.tuning[s]).join(",");
  if (t.strings === 6 && n === "5,5,5,4,5") return "caged";
  if (t.strings === 4 && n === "-7,4,5") return "fdcag";
  if (t.strings === 4 && n === "5,4,5") return t.tuning[0] <= 52 ? "bari" : "fdcag";
  return null;
}
function ivShapeOrder(t) {
  return ivShapeSys(t) === "fdcag" ? CsUke : Cs;
}
function ivShapeLabel(t) {
  return ivShapeSys(t) === "fdcag" ? "FDCAG" : "CAGED";
}
function As(t, e) {
  return !!ivShapeSys(t) && (e.quality === "maj" || e.quality === "min");
}
function Vt(t, e) {
  if (!As(e, t)) return [];
  let sys = ivShapeSys(e),
    ord = ivShapeOrder(e),
    n = [];
  for (let o of ord) {
    if (sys === "caged") {
      let s = qa[o],
        i = B(t.rootPc - e.tuning[s.anchor], 12);
      for (let a = i; a <= e.frets + 3; a += 12) {
        let r = s.notes.map(([f, p, u]) => {
          let m = a + p + (u === "3" && t.quality === "min" ? -1 : 0);
          return { s: f, f: m, fn: u, midi: e.tuning[f] + m };
        });
        if (r.some((f) => f.f < e.minFret || f.f > e.frets)) continue;
        if (!r.every((f) => { let p = t.byPc.get(B(f.midi, 12)); return p && p.fn === f.fn; }))
          throw new Error(`CAGED template ${o} produced a wrong tone`);
        let d = r.map((f) => f.f);
        n.push({ name: o, rootFret: a, notes: r, minF: Math.min(...d), maxF: Math.max(...d), id: `${o}${a}` });
      }
    } else {
      let tbl = (sys === "bari" ? qaBari : qaUke)[t.quality === "min" ? "min" : "maj"][o],
        i = B(t.rootPc - e.tuning[tbl.anchor], 12);
      for (let a = i; a <= e.frets + 3; a += 12) {
        let r = tbl.off.map((p, f) => ({ s: f, f: a + p, fn: tbl.roles[f], midi: e.tuning[f] + a + p }));
        if (r.some((f) => f.f < e.minFret || f.f > e.frets)) continue;
        if (!r.every((f) => { let p = t.byPc.get(B(f.midi, 12)); return p && p.fn === f.fn; }))
          throw new Error(`FDCAG template ${o} produced a wrong tone`);
        let d = r.map((f) => f.f);
        n.push({ name: o, rootFret: a, notes: r, minF: Math.min(...d), maxF: Math.max(...d), id: `${o}${a}` });
      }
    }
  }
  return (n.sort((o, s) => o.minF - s.minF || ord.indexOf(o.name) - ord.indexOf(s.name)), n);
}
function Ko(t, e) {
  let n = new Map(t.map((c) => [c.s, c])),
    o = Array.from({ length: e.strings }, (c, d) => (n.has(d) ? (n.get(d).f === e.minFret ? "open" : null) : "muted")),
    s = t.filter((c) => c.f > e.minFret),
    i = new Map(),
    a = null;
  if (s.length) {
    let c = Math.min(...s.map((h) => h.f)),
      d = t.every((h) => h.f > e.minFret),
      f = s.filter((h) => h.f === c),
      p;
    if (d && f.length >= 2) {
      let h = f.map((w) => w.s);
      ((a = { f: c, s1: Math.min(...h), s2: Math.max(...h), finger: 1 }),
        f.forEach((w) => i.set(w.s, 1)),
        (p = s.filter((w) => w.f !== c)));
    } else p = s.slice();
    p.sort((h, w) => h.f - w.f || h.s - w.s);
    let u = new Map();
    p.forEach((h) => u.set(h.f, (u.get(h.f) || 0) + 1));
    let m = a ? 2 : 1;
    for (let h of p) d && u.get(h.f) >= 3 ? (i.set(h.s, 3), (m = Math.max(m, 4))) : i.set(h.s, Math.min(4, m++));
  }
  let r = t.map((c) => c.f);
  return { marks: o, fingers: i, barre: a, minF: Math.min(...r), maxF: Math.max(...r) };
}
var Vn = [
    { id: "GBE", strings: [3, 4, 5] },
    { id: "DGB", strings: [2, 3, 4] },
    { id: "ADG", strings: [1, 2, 3] },
    { id: "EAD", strings: [0, 1, 2] },
  ],
  za = { R: "root position", 3: "1st inversion", 5: "2nd inversion" };
function ivTriadSets(e) {
  if (e.strings === 6) return Vn;
  if (e.strings === 7) return Vn.map((x) => ({ id: x.id, strings: x.strings.map((s) => s + 1) }));
  if (e.strings < 3) return [];
  const names = (e.stringNames || e.tuning.map((m) => ["C", "C♯", "D", "E♭", "E", "F", "F♯", "G", "A♭", "A", "B♭", "B"][B(m, 12)]));
  const out = [];
  for (let s = e.strings - 3; s >= 0; s--) {
    if (e.starts && e.starts[s] > 0) continue;
    out.push({ id: `${names[s]}${names[s + 1]}${names[s + 2]}`, strings: [s, s + 1, s + 2] });
  }
  return out;
}
function Gn(t, e, n, { maxSpan: o = 4 } = {}) {
  let s = t.tones.slice(0, 3),
    i = (c) => s.find((d) => d.pc === B(c, 12)),
    reent = e.tuning[n[0]] >= e.tuning[n[1]] || e.tuning[n[1]] >= e.tuning[n[2]],
    a = n.map((c) => {
      let d = [];
      for (let f = e.minFret; f <= e.frets; f++) {
        let p = i(e.tuning[c] + f);
        p && d.push({ s: c, f, midi: e.tuning[c] + f, fn: p.fn, label: p.label });
      }
      return d;
    }),
    r = [];
  for (let c of a[0])
    for (let d of a[1])
      for (let f of a[2]) {
        let p = [c, d, f];
        if (new Set(p.map((m) => m.fn)).size !== 3) continue;
        let u = p.map((m) => m.f);
        if (Math.max(...u) - Math.min(...u) > o) continue;
        if (!reent && !(c.midi < d.midi && d.midi < f.midi)) continue;
        let low = p.reduce((best, cur) => (cur.midi < best.midi ? cur : best), c);
        r.push({
          notes: p,
          bass: low.fn,
          inversion: za[low.fn],
          minF: Math.min(...u),
          maxF: Math.max(...u),
          center: (Math.min(...u) + Math.max(...u)) / 2,
        });
      }
  return (r.sort((c, d) => c.center - d.center || c.minF - d.minF), r);
}
function Wo(t, e, n, o) {
  let s = Gn(e, n, o),
    i = null;
  for (let a of s) {
    let r = a.notes.map((f, p) => ({ s: f.s, from: t.notes[p], to: f, semis: f.midi - t.notes[p].midi })),
      c = r.reduce((f, p) => f + Math.abs(p.semis), 0),
      d = Math.abs(a.center - t.center);
    (!i || c < i.cost || (c === i.cost && d < i.reach)) && (i = { to: a, moves: r, cost: c, reach: d });
  }
  return i;
}
var We = ["major", "dorian", "phrygian", "lydian", "mixolydian", "minor", "locrian"],
  gt = ["lydian", "major", "mixolydian", "dorian", "minor", "phrygian", "locrian"];
function Is(t, e) {
  let n = t.scale.id,
    o = We.indexOf(n);
  return o >= 0
    ? { tonic: t.notes[B(e, 7)].sp, scale: We[B(o + e, 7)] }
    : n === "majorPentatonic" && B(e, 5) === 4
      ? { tonic: t.notes[4].sp, scale: "minorPentatonic" }
      : n === "minorPentatonic" && B(e, 5) === 1
        ? { tonic: t.notes[1].sp, scale: "majorPentatonic" }
        : B(e, t.size) === 0
          ? { tonic: t.tonic, scale: n }
          : null;
}
function qn(t, e) {
  let n = t.notes.filter((a) => !e.has(a.pc)),
    o = e.notes.filter((a) => !t.has(a.pc)),
    s = t.notes.filter((a) => e.has(a.pc)),
    i = [];
  for (let a of n) {
    let r = o.find((c) => c.sp.letter === a.sp.letter);
    r && i.push({ a, b: r, semis: B(r.pc - a.pc + 6, 12) - 6 });
  }
  return { shared: s, onlyA: n, onlyB: o, pairs: i };
}
function zn() {
  let t = ve.major.steps;
  return gt.map((e, n) => {
    let o = ve[e].steps,
      s = o.map((a, r) => (a !== t[r] ? Nt(r, a) : null)).filter(Boolean),
      i = null;
    if (n > 0) {
      let a = ve[gt[n - 1]].steps,
        r = o.findIndex((c, d) => c !== a[d]);
      i = { from: Nt(r, a[r]), to: Nt(r, o[r]) };
    }
    return { id: e, name: ve[e].alt || ve[e].name, alts: s, change: i };
  });
}
function Uo(t) {
  let e = t.scale.id,
    n = We.indexOf(e);
  return n >= 0
    ? fe(t.notes[B(7 - n, 7)].sp, "major")
    : e === "majorPentatonic"
      ? fe(t.tonic, "major")
      : e === "minorPentatonic"
        ? fe(t.notes[1].sp, "major")
        : null;
}
function Ka(t) {
  return !!ivShapeSys(t);
}
function kn(t, e) {
  let lb = ivShapeLabel(e);
  return Ka(e)
    ? Uo(t)
      ? null
      : `${lb} here covers the major-scale modes and the pentatonics; ${t.name()} has its own shapes.`
    : `${lb} shapes assume standard-interval tuning.`;
}
var Wa = { E: 1, F: 1, D: 2, C: 3, A: 4, G: 5 },
  Kn = ["C", "A", "G", "E", "D"];
function Wn(t, e) {
  if (kn(t, e)) return [];
  let ord = ivShapeOrder(e),
    n = Uo(t),
    o = Qe(n)[0],
    s = Vt(o, e),
    i = Un(t),
    a = i && (i.quality === "maj" || i.quality === "min") ? Vt(i, e) : [],
    r = [];
  for (let p of s) {
    let u = p.minF - 1,
      m = p.minF + 3,
      h = Ya(t, e, u, m);
    if (!h) continue;
    let w = new Set(h.notes.map((y) => y.id));
    r.push({
      system: ivShapeSys(e) === "fdcag" ? "fdcag" : "caged",
      tonicSymbol: i?.symbol ?? null,
      parentShape: p.name,
      parent: n,
      frame: p,
      window: { lo: Math.max(u, e.minFret), hi: m },
      ...h,
      ids: w,
      startMidi: h.notes[0].midi,
      startDegree: t.byPc.get(B(h.notes[0].midi, 12)).index,
    });
  }
  let c = (p, u) => u.notes.filter((m) => p.ids.has(`${m.s}:${m.f}`)).length / u.notes.length,
    d = new Map();
  for (let p of r)
    for (let u of a)
      if (c(p, u) === 1) {
        let m = B(ord.indexOf(u.name) - ord.indexOf(p.parentShape), 5);
        d.set(m, (d.get(m) || 0) + 1);
      }
  let f = d.size ? [...d].sort((p, u) => u[1] - p[1])[0][0] : null;
  for (let p of r) {
    p.shape = f === null ? p.parentShape : ord[B(ord.indexOf(p.parentShape) + f, 5)];
    let u = null;
    for (let m of a) {
      if (m.name !== p.shape) continue;
      let h = c(p, m);
      h >= 0.6 && (!u || h > u.fit) && (u = { ...m, fit: h, complete: h === 1 });
    }
    ((p.home = u),
      (p.label = p.shape),
      (p.box = t.scale.id === "minorPentatonic" && f !== null ? Wa[p.shape] : null),
      (p.id = `caged-${p.shape}${p.minF}`));
  }
  return r;
}
function Un(t) {
  return t.size === 7 ? Qe(t)[0] : Ua(t);
}
function Ua(t) {
  let e = (i) => t.notes.some((a) => a.semis === i),
    n = e(4) && e(7) ? "maj" : e(3) && e(7) ? "min" : null;
  if (!n) return null;
  let s = [0, n === "maj" ? 4 : 3, 7].map((i, a) => {
    let r = t.notes.find((c) => c.semis === i);
    return { pc: r.pc, sp: r.sp, fn: ["R", "3", "5"][a], semis: i };
  });
  return {
    quality: n,
    rootPc: t.tonicPc,
    root: t.tonic,
    tones: s,
    byPc: new Map(s.map((i) => [i.pc, i])),
    symbol: F(t.tonic) + (n === "min" ? "m" : ""),
  };
}
function Ya(t, e, n, o) {
  let s = Array.from({ length: e.strings }, () => []),
    i = new Set();
  for (let f = 0; f < e.strings; f++)
    for (let p = n; p <= o; p++) {
      let u = e.tuning[f] + p;
      if (t.has(u)) {
        if (p > e.frets) return null;
        if (p < e.minFret) {
          if (f === 0) continue;
          let m = u - e.tuning[f - 1];
          (m <= o + 1 && !i.has(u) && s[f - 1].push({ s: f - 1, f: m, midi: u, rehomed: !0 }), i.add(u));
          continue;
        }
        i.has(u) || (s[f].push({ s: f, f: p, midi: u }), i.add(u));
      }
    }
  let a = s.map((f, p) => {
      (f.sort((m, h) => m.f - h.f),
        f.forEach((m) => {
          ((m.id = `${m.s}:${m.f}`), (m.index = t.byPc.get(B(m.midi, 12)).index));
        }));
      let u = f.slice(1).map((m, h) => m.midi - f[h].midi);
      return {
        s: p,
        notes: f,
        firstFret: f[0]?.f ?? null,
        lastFret: f[f.length - 1]?.f ?? null,
        offsets: f.map((m) => m.f - (f[0]?.f ?? 0)),
        gaps: u,
        steps: u.map(mt).join("\u2013"),
        fragment: null,
        names: f.map((m) => F(t.spell(m.midi).sp)),
      };
    }),
    r = a.flatMap((f) => f.notes);
  if (!r.length) return null;
  let c = r.map((f) => f.f),
    d = Math.min(...c);
  return { rows: a, notes: r, minF: d, maxF: Math.max(...c), anchor: d, perString: a.map((f) => f.notes.length) };
}
function Yo(t, e) {
  let n = `${F(e.parent.tonic)} major`,
    o = e.home ? e.tonicSymbol : null,
    s = e.parent.tonicPc === t.tonicPc && t.scale.id !== "minorPentatonic",
    i = [];
  return (
    o && e.shape === e.home?.name ? i.push(`${o} in its ${e.shape} shape`) : i.push(`${e.shape} shape`),
    (!s || e.shape !== e.parentShape) && i.push(`the ${e.parentShape}-shape window of ${n}`),
    i.join(" \xB7 ")
  );
}
function Jo(t, e) {
  let n = -1,
    o = -1;
  return (
    e.forEach((s, i) => {
      let a = 0;
      for (let c of t.ids) s.ids.has(c) && a++;
      let r = Math.abs(s.minF - t.minF);
      (a > o || (a === o && r < Math.abs(e[n].minF - t.minF))) && ((n = i), (o = a));
    }),
    { index: n, shared: o }
  );
}
var Gt = null;
function Es(t, e = {}) {
  let n = JSON.stringify([t.tonic, t.scale, t.tuning, t.frets, t.capo]);
  if (!Gt || Gt.sig !== n) {
    let s = fe(t.tonic, t.scale),
      i = gn({ tuningId: t.tuning, frets: t.frets, capo: t.capo }),
      a = bn(s),
      r = a ? _n(s, i, { perString: a }) : [],
      c = kn(s, i),
      d = c ? [] : Wn(s, i);
    Gt = { sig: n, key: s, inst: i, k: a, nps: r, caged: d, cagedWhyNot: c };
  }
  let o = t.system === "caged" && Gt.caged.length ? "caged" : "nps";
  return { ...Gt, system: o, positions: o === "caged" ? Gt.caged : Gt.nps, state: t, ...e };
}
function Rt(t, e = t.system) {
  return e === "caged" ? "CAGED" : t.k === 2 ? "2 per string" : "3 per string";
}
function js(t, e, n = t.state.labels) {
  let o = t.key.spell(e),
    s = F(o.sp);
  switch (n) {
    case "degrees":
      return { label: o.degree, sub: "" };
    case "both":
      return { label: s, sub: o.degree };
    case "blank":
      return { label: "", sub: "" };
    default:
      return { label: s, sub: "" };
  }
}
function Ns(t, e, n) {
  let o = t.inst,
    s = Wt(o, t.key, e, n),
    i = Oe(o, e);
  return `${`String ${i.number} (${i.name}), ${n === 0 ? "open" : `fret ${n}`}${o.capo ? `, capo-relative ${n - o.capo}` : ""}`}: ${s.pitch}${s.inScale ? `, degree ${s.degree}` : `, not in ${t.key.name()}`}`;
}
function _e(t, e, n, o = {}) {
  let s = t.inst.midiAt(e, n),
    i = t.key.has(s),
    a = B(s, 12) === t.key.tonicPc,
    r = o.kind || (a ? "tonic" : i ? "note" : "chromatic"),
    c = o.labelMode ? js(t, s, o.labelMode) : js(t, s),
    d = Wt(t.inst, t.key, e, n);
  return {
    id: `${e}:${n}`,
    s: e,
    f: n,
    midi: s,
    kind: r,
    label: c.label,
    sub: c.sub,
    title: `${d.pitch}${d.inScale ? `, degree ${d.degree}` : ""}, string ${t.inst.strings - e}, fret ${n}`,
    shape: a ? "square" : void 0,
    ...o,
    ...(o.kind === "ghost" ? { label: o.ghostLabel ?? "", sub: "" } : {}),
  };
}
function He(t, e) {
  let { inst: n, state: o } = t;
  return {
    label: e,
    inst: { strings: n.strings, tuning: n.tuning, frets: n.frets, capo: n.capo },
    neck: { from: 0, to: n.frets },
    orientation: o.orientation,
    leftHanded: o.leftHanded,
    fretNumbers: o.fretNumbers,
    fretSpacing: o.fretSpacing,
    stringNames: n.openSpellings.map((s) => F(s)),
    notes: [],
    regions: [],
    links: [],
    steps: [],
    ribbons: [],
    badges: [],
    marks: [],
    annotations: [],
    rail: null,
    isolate: null,
    activeString: null,
    describe: (s, i) => Ns(t, s, i),
  };
}
function St(t, { exclude: e = new Set(), kind: n = "ghost", showLabels: o = !1 } = {}) {
  let s = [],
    { inst: i, key: a } = t;
  for (let r = 0; r < i.strings; r++)
    for (let c = i.lowFret(r); c <= i.frets; c++) {
      let d = `${r}:${c}`;
      if (e.has(d)) continue;
      let f = i.midiAt(r, c);
      a.has(f) && s.push(_e(t, r, c, { kind: n, ghostLabel: o ? js(t, f).label : "" }));
    }
  return s;
}
function wn(t) {
  return { from: Math.max(0, t.minF - (t.minF > 0 ? 1 : 0)), to: t.maxF + 1 };
}
function Zt(t, e) {
  return e.system === "caged" ? e.shape : t.state.labels === "degrees" ? t.key.notes[e.startDegree].degree : e.label;
}
function Ue(t, e, { cap: n = !1 } = {}) {
  let o = e.system === "caged" ? `${e.shape} shape${e.box ? ` (box ${e.box})` : ""}` : `position from ${Zt(t, e)}`;
  return n ? o[0].toUpperCase() + o.slice(1) : o;
}
function Ye(t, e, n = "focus", o = "f") {
  return e
    ? e.system === "caged"
      ? [
          {
            id: `${o}w`,
            s: 0,
            s2: t.inst.strings - 1,
            from: Math.max(e.window.lo, t.inst.minFret),
            to: Math.max(e.window.hi, e.maxF),
            tone: `win-${n}`,
          },
        ]
      : e.rows.map((s) => ({ id: `${o}${s.s}`, s: s.s, from: s.firstFret, to: s.lastFret, tone: n }))
    : [];
}
function Yn(t, e, n = "home") {
  if (!e || e.system !== "caged" || !e.home) return [];
  let o = e.home.notes.filter((s) => e.ids.has(`${s.s}:${s.f}`)).map((s) => ({ s: s.s, f: s.f }));
  return o.length ? [{ id: n, points: o, tone: "home" }] : [];
}
function bt(t, e = [], n = t.positions) {
  let o = n.map((s, i) => ({
    id: `pos${i}`,
    from: s.anchor,
    to: s.anchor,
    chip: !0,
    shapeChip: s.system === "caged",
    label: Zt(t, s),
    title: `${Ue(t, s, { cap: !0 })}, frets ${s.minF}\u2013${s.maxF}`,
    tone: e.find((a) => a.i === i)?.tone || "none",
    active: e.some((a) => a.i === i),
    row: 0,
  }));
  return (
    e.forEach((s, i) => {
      let a = n[s.i];
      a &&
        o.push({ id: `bar${i}`, from: a.minF, to: a.maxF, label: "", tone: s.tone, active: !0, row: 1 + (s.row ?? i) });
    }),
    o
  );
}
function Xo(t) {
  let e =
    t.system === "caged"
      ? t.positions.findIndex((n) => n.shape === "E" && n.minF >= 1)
      : t.positions.findIndex((n) => n.startDegree === 0 && n.rows[0].firstFret >= 1);
  return e >= 0 ? e : 0;
}
function Fs(t) {
  return t > 0 ? `+${t}` : t < 0 ? `\u2212${-t}` : "0";
}
function Qo(t, e, n) {
  let o = t.spell(e),
    s = F(o.sp);
  return n === "degrees"
    ? { label: o.degree, sub: "" }
    : n === "both"
      ? { label: s, sub: o.degree }
      : n === "blank"
        ? { label: "", sub: "" }
        : { label: s, sub: "" };
}
function Ps(t, e, n = 5) {
  let o = { s: 0, f: n };
  return e.map((s) => {
    let i = null;
    for (let a = 0; a < t.strings; a++) {
      let r = s - t.tuning[a];
      if (r < t.minFret || r > t.frets) continue;
      let c = Math.abs(r - o.f) * 1 + Math.abs(a - o.s) * 0.6 + (r < o.f - 3 ? 2 : 0);
      (!i || c < i.cost) && (i = { s: a, f: r, cost: c });
    }
    return ((o = i || o), { midi: s, id: i ? `${i.s}:${i.f}` : null });
  });
}
function Jn(t, e) {
  let n = e;
  for (; B(n, 12) !== t.tonicPc; ) n++;
  let o = [n];
  for (let s = 1; s <= t.size; s++) {
    let i = o[o.length - 1] + 1;
    for (; !t.has(i); ) i++;
    o.push(i);
  }
  return o;
}
function Xn(t, { withAlt: e = !1 } = {}) {
  let n = t.scale.id,
    s =
      { dorian: "Dorian", phrygian: "Phrygian", lydian: "Lydian", mixolydian: "Mixolydian", locrian: "Locrian" }[n] ||
      t.scale.name.toLowerCase(),
    i = e && t.scale.alt ? ` (${t.scale.alt})` : "";
  return `${F(t.tonic)} ${s}${i}`;
}
function Ls(t, e, n) {
  let o = Math.min(e, n),
    s = Math.max(e, n);
  return 5 * (s - o) - (t.tuning[s] - t.tuning[o]);
}
function Zo(t, e, n, { from: o = t.minFret, to: s = t.frets } = {}) {
  let i = t.midiAt(e, n),
    a = Pt(t, i, { from: o, to: s }).filter((c) => !(c.s === e && c.f === n)),
    r = [];
  for (let c = -4; c <= 4; c++)
    if (c !== 0) for (let d of Pt(t, i + 12 * c, { from: o, to: s })) r.push({ ...d, delta: c, midi: i + 12 * c });
  return { midi: i, pc: B(i, 12), unisons: a.map((c) => ({ ...c, midi: i })), octaves: r };
}
function ei(t, e, n, o, { maxSpan: s = 4 } = {}) {
  let i = [];
  for (let a of o.unisons)
    i.push({
      kind: "unison",
      a: { s: e, f: n },
      b: { s: a.s, f: a.f },
      strings: a.s - e,
      frets: a.f - n,
      correction: Ls(t, e, a.s),
    });
  for (let a of o.octaves) {
    let r = Math.abs(a.s - e),
      c = a.f - n;
    Math.abs(a.delta) === 1 && (r === 2 || r === 3) && Math.abs(c) <= s
      ? i.push({
          kind: "octave",
          a: { s: e, f: n },
          b: { s: a.s, f: a.f },
          delta: a.delta,
          strings: a.s - e,
          frets: c,
          correction: Ls(t, e, a.s),
        })
      : Math.abs(a.delta) === 2 &&
        c === 0 &&
        i.push({
          kind: "double",
          a: { s: e, f: n },
          b: { s: a.s, f: a.f },
          delta: a.delta,
          strings: a.s - e,
          frets: 0,
          correction: Ls(t, e, a.s),
        });
  }
  return i;
}
function Os(t) {
  let { inst: e, key: n } = t;
  for (let o = Math.max(1, e.minFret); o <= e.frets; o++)
    if (B(e.midiAt(0, o), 12) === n.tonicPc) return { s: 0, f: o };
  return { s: 0, f: e.minFret };
}
function Rs(t) {
  let e = t.state.map,
    n = e.sel;
  if (!n) return null;
  let o = Zo(t.inst, n.s, n.f),
    s = ei(t.inst, n.s, n.f, o).filter((d) => d.kind !== "unison" || Math.abs(d.frets) <= 5),
    i = s.filter((d) => d.kind !== "double").map((d) => ({ ...d.b, midi: t.inst.midiAt(d.b.s, d.b.f) })),
    a = new Set(e.found || []),
    r = !!e.guess && i.some((d) => !a.has(`${d.s}:${d.f}`));
  return {
    sel: n,
    eq: o,
    links: s,
    targets: i,
    found: a,
    guessing: r,
    hidden: (d) => r && i.some((f) => `${f.s}:${f.f}` === d) && !a.has(d),
  };
}
var Bs = {
  id: "map",
  title: "Map",
  question: "Where is it?",
  scene(t, e) {
    let { key: n, inst: o, state: s } = t,
      i = s.map,
      a = He(t, `${n.name()} across the neck`),
      r = i.focus !== null && i.focus !== void 0 ? t.positions[i.focus] : null,
      c = Rs(t),
      d = c?.sel,
      f = d ? o.midiAt(d.s, d.f) : null,
      p = f === null ? null : B(f, 12),
      u = d ? n.spell(f).sp : null,
      m = new Set(i.iso || []);
    a.isolate = m.size ? m : null;
    a.question = !!c?.guessing;
    for (let h = 0; h < o.strings; h++)
      for (let w = o.lowFret(h); w <= o.frets; w++) {
        let y = o.midiAt(h, w),
          v = `${h}:${w}`,
          $ = d && d.s === h && d.f === w;
        if (!n.has(y) && !$) continue;
        let x = !r || r.ids.has(v),
          k = _e(t, h, w, x ? {} : { kind: "ghost" });
        if (p !== null) {
          let T = B(y, 12) === p;
          T && c.hidden(v)
            ? Object.assign(k, _e(t, h, w), { dim: !0, label: "", sub: "" })
            : T
              ? (Object.assign(k, _e(t, h, w), { ring: $ ? "selected" : y === f ? "unison" : "octave" }),
                (s.labels === "notes" || s.labels === "both") && (k.label = Ge(y, u)))
              : (k.dim = !0);
        }
        (m.size && !m.has(h) && (k.dim = !0), e.sounding.has(k.id) && (k.sounding = !0), a.notes.push(k));
      }
    if ((a.regions.push(...Ye(t, r)), (a.hulls = d ? [] : Yn(t, r)), c && i.shapes))
      for (let h of c.links) {
        let w = `${h.b.s}:${h.b.f}`;
        c.hidden(w) ||
          (a.links.push({ id: `${h.kind}-${w}`, kind: h.kind, a: h.a, b: h.b }),
          h.correction &&
            h.kind !== "double" &&
            a.badges.push({
              id: `c-${w}`,
              between: [h.a, h.b],
              text: `${h.correction > 0 ? "+" : "\u2212"}${Math.abs(h.correction)}`,
              tone: "shift",
            }));
      }
    if (m.size === 1) {
      let h = [...m][0],
        w = null;
      for (let y = o.lowFret(h); y <= o.frets; y++)
        n.has(o.midiAt(h, y)) &&
          (w !== null && a.steps.push({ s: h, f1: w, f2: y, text: mt(y - w), tone: y - w === 1 ? "half" : "" }),
          (w = y));
    }
    return (
      (a.ribbons = bt(t, r ? [{ i: i.focus, tone: "focus", row: 0 }] : [])),
      (a.marks = e.marks.filter((h) => h.lens === "map")),
      a
    );
  },
  view(t) {
    let e = t.state.map;
    return e.focus !== null && e.focus !== void 0 && t.positions[e.focus]
      ? wn(t.positions[e.focus])
      : e.sel && e.guess
        ? { from: 0, to: t.inst.frets, center: e.sel.f }
        : { from: 0, to: t.inst.frets };
  },
  onCell(t, e, n, o) {
    let s = t.state.map,
      i = Rs(t),
      a = `${e}:${n}`,
      r = t.inst.midiAt(e, n);
    if (i?.guessing) {
      let { sel: d, targets: f, found: p } = i;
      if (e === d.s && n === d.f) return o.audition(r, a);
      if (f.find((m) => m.s === e && m.f === n)) {
        (p.add(a), o.audition(r, a), o.set("map", { found: [...p] }));
        let m = f.filter((h) => !p.has(`${h.s}:${h.f}`)).length;
        o.feedback({
          ok: !0,
          text: m
            ? `Yes \u2014 ${r === t.inst.midiAt(d.s, d.f) ? "the same pitch" : "an octave away"}. ${m} more nearby.`
            : "All found. The shapes are drawn now.",
        });
      } else {
        (o.audition(r, null), o.mark("map", e, n), o.set("map", { misses: (s.misses || 0) + 1 }));
        let m = B(r, 12) === B(t.inst.midiAt(d.s, d.f), 12);
        o.feedback({
          ok: !1,
          text: m
            ? "Right note name \u2014 but look for one within a hand\u2019s reach (2\u20133 strings away)."
            : `That\u2019s ${F(t.key.spell(r).sp)}, not the same note.`,
        });
      }
      return;
    }
    let c = s.sel && s.sel.s === e && s.sel.f === n;
    (o.feedback(null),
      c || o.set("map", { sel: { s: e, f: n }, found: [], misses: 0 }),
      o.audition(r, a) /* marker states v1: a tap selects, never toggles */,
      o.announce(Ns(t, e, n)));
  },
  onString(t, e, n) {
    let o = new Set(t.state.map.iso || []);
    (o.has(e) ? o.delete(e) : o.add(e), n.set("map", { iso: [...o] }));
  },
  onRibbon(t, e, n) {
    if (!e.startsWith("pos")) return;
    let o = Number(e.slice(3));
    (n.set("map", { focus: t.state.map.focus === o ? null : o }), n.refit());
  },
  onEscape(t, e) {
    e.set("map", { sel: null, iso: [], guess: !1, found: [] });
  },
  step(t, e, n) {
    let o = t.positions.length,
      s = t.state.map.focus,
      i = s == null ? (n > 0 ? 0 : o - 1) : s + n;
    (e.set("map", { focus: i < 0 || i >= o ? null : i }), e.refit());
  },
  panel(t, e) {
    let { key: n, inst: o, state: s } = t,
      i = s.map,
      a = i.focus !== null && i.focus !== void 0 ? t.positions[i.focus] : null,
      r = Rs(t),
      c = [],
      d = [];
    r && c.push(...Qa(t, e, r));
    let f = t.positions.length,
      p = a ? `${Ue(t, a, { cap: !0 })} \xB7 frets ${a.minF}\u2013${a.maxF}` : "Whole neck";
    if (
      (d.push(
        b(
          "div",
          { class: "udf-field" },
          Tt(t, e, "map-sys"),
          f
            ? b(
                "div",
                { class: "udf-stepper" },
                K({
                  k: "map-pprev",
                  title: "Previous position",
                  icon: se.prev,
                  onClick: () => {
                    (e.set("map", { focus: a ? (i.focus > 0 ? i.focus - 1 : null) : f - 1 }), e.refit());
                  },
                }),
                b("span", { class: "udf-stepper-v", "aria-live": "polite" }, p),
                K({
                  k: "map-pnext",
                  title: "Next position",
                  icon: se.next,
                  onClick: () => {
                    (e.set("map", { focus: a ? (i.focus < f - 1 ? i.focus + 1 : null) : 0 }), e.refit());
                  },
                }),
              )
            : b("p", { class: "udf-note" }, "Position patterns need a five- or seven-note scale."),
          a && a.system === "caged" ? b("p", { class: "udf-note udf-pos-desc" }, Xa(t, a)) : null,
          b(
            "div",
            { class: "udf-row" },
            K({ k: "map-play", label: a ? "Play position" : "Play scale", icon: se.play, onClick: () => nr(t, e, a) }),
            a
              ? K({
                  k: "map-whole",
                  label: "Whole neck",
                  onClick: () => {
                    (e.set("map", { focus: null }), e.refit());
                  },
                })
              : null,
            a ? K({ k: "map-build", label: "How is this built?", cls: "is-link", onClick: () => e.goBuild(a) }) : null,
          ),
        ),
      ),
      (i.iso || []).length === 1)
    ) {
      let m = Oe(o, i.iso[0]);
      c.push(
        b(
          "p",
          { class: "udf-note" },
          `${m.name} string alone: every label is the step to the next scale note. Half steps (H) are where the scale \u201Cpinches\u201D.`,
        ),
      );
    } else
      !r &&
        !a &&
        ((h) => h && c.push(h))(ivHint("map", "Tap a note to hear it, and see everywhere else it lives."));
    r ||
      c.push(
        b(
          "div",
          { class: "udf-row" },
          K({
            k: "map-octaves",
            label: "Find the octaves",
            title: "Select the tonic and find its repeats yourself",
            onClick: () => {
              (e.set("map", { sel: Os(t), guess: !0, found: [], misses: 0 }), e.refit());
            },
          }),
        ),
      );
    let u = [b("div", { class: "udf-col" }, c), b("div", { class: "udf-col" }, d)];
    return r ? u : u.reverse();
  },
};
function Tt(t, e, n) {
  let o = !t.cagedWhyNot;
  return b(
    "div",
    { class: "udf-sys" },
    b("div", { class: "udf-field-label" }, "Positions"),
    Ae({
      k: n,
      label: "Fingering system",
      value: t.system,
      small: !0,
      onChange: (s) => {
        (e.set({ system: s }), e.refit());
      },
      options: [
        {
          value: "nps",
          label: Rt(t, "nps"),
          title: "Every string takes the same number of notes; positions slide diagonally",
        },
        {
          value: "caged",
          label: "CAGED",
          title: o ? "Five-fret windows framed by the five open-chord shapes" : t.cagedWhyNot,
          disabled: !o,
        },
      ],
    }),
  );
}
function Xa(t, e) {
  let n = Yo(t.key, e),
    o = e.home && !e.home.complete ? " One note of the chord shape falls just outside this window." : "",
    s = e.notes.some((i) => i.rehomed)
      ? " At the nut, notes that would need a fret below zero move to the next string down."
      : "";
  return `${n[0].toUpperCase()}${n.slice(1)}.${o}${s}`;
}
function Qa(t, e, n) {
  let { key: o, inst: s, state: i } = t,
    a = i.map,
    { sel: r, eq: c, links: d, targets: f, found: p, guessing: u } = n,
    m = Wt(s, o, r.s, r.f),
    h = o.spell(m.midi).sp,
    w = (T) => Oe(s, T).name,
    y = [];
  if (
    (y.push(
      b(
        "div",
        { class: "udf-readout", role: "status" },
        b(
          "div",
          { class: "udf-readout-main" },
          b(
            "span",
            { class: `udf-chipnote${m.inScale ? "" : " is-out"}${m.pc === o.tonicPc ? " is-tonic" : ""}` },
            Ge(m.midi, h),
          ),
          b(
            "span",
            null,
            m.inScale ? ` degree ${m.degree}` : ` not in ${o.name()}`,
            ` \xB7 ${w(r.s)} string, ${r.f === 0 ? "open" : `fret ${r.f}`}`,
          ),
        ),
        b(
          "div",
          { class: "udf-row" },
          K({
            k: "map-guess",
            label: "Guess first",
            pressed: !!a.guess,
            title: "Hide the nearby repeats and find them yourself",
            onClick: () => e.set("map", { guess: !a.guess, found: [], misses: 0 }),
          }),
          K({
            k: "map-shapes",
            label: "Shapes",
            pressed: a.shapes,
            title: "Draw the octave and unison shapes",
            onClick: () => e.set("map", { shapes: !a.shapes }),
          }),
          K({ k: "map-hear", label: "Hear them", icon: se.play, onClick: () => e.playSequence(tr(t, r, c)) }),
          K({ k: "map-clear", label: "Clear", onClick: () => e.set("map", { sel: null, guess: !1, found: [] }) }),
        ),
      ),
    ),
    u)
  ) {
    let T = f.filter((L) => !p.has(`${L.s}:${L.f}`)).length,
      C = e.lastFeedback();
    return (
      y.push(
        b(
          "div",
          { class: "udf-predict" },
          b(
            "p",
            { class: "udf-ask" },
            `Before looking: find ${T} more ${T === 1 ? "place" : "places"} within a hand\u2019s reach that play ${F(h)} \u2014 the same pitch on a neighbouring string, or an octave two or three strings away.`,
          ),
          C ? b("p", { class: C.ok ? "udf-ok" : "udf-miss", role: "status" }, C.text) : null,
          b(
            "div",
            { class: "udf-row" },
            K({
              k: "map-reveal",
              label: "Show me",
              onClick: () => e.set("map", { found: f.map((L) => `${L.s}:${L.f}`) }),
            }),
          ),
        ),
      ),
      y
    );
  }
  let v = new Map(),
    $ = (T, C, L) => {
      let _ = Ge(T, h);
      (v.has(_) || v.set(_, { m: T, items: [] }), v.get(_).items.push(`${w(C)} ${L === 0 ? "open" : L}`));
    };
  ($(m.midi, r.s, r.f), c.unisons.forEach((T) => $(T.midi, T.s, T.f)), c.octaves.forEach((T) => $(T.midi, T.s, T.f)));
  let x = [...v.values()].sort((T, C) => T.m - C.m);
  y.push(
    b(
      "div",
      { class: "udf-legend" },
      b("span", { class: "udf-legend-item" }, b("span", { class: "udf-key-sym r-unison" }), "same pitch"),
      b("span", { class: "udf-legend-item" }, b("span", { class: "udf-key-sym r-octave" }), "octave"),
      a.shapes
        ? b("span", { class: "udf-legend-item" }, b("span", { class: "udf-key-line k-octave" }), "octave shape")
        : null,
    ),
    b(
      "table",
      { class: "udf-octtable" },
      b(
        "tbody",
        null,
        x.map((T) =>
          b(
            "tr",
            { class: T.m === m.midi ? "is-sel" : "" },
            b("th", null, Ge(T.m, h)),
            b("td", null, T.items.join(" \xB7 ")),
          ),
        ),
      ),
    ),
  );
  let k = a.shapes ? Za(t, d) : [];
  return (
    k.length &&
      y.push(
        b(
          "ul",
          { class: "udf-hints" },
          k.map((T) => b("li", null, T)),
        ),
      ),
    y
  );
}
function Za(t, e) {
  let n = t.inst,
    o = (i) => Oe(n, i).name,
    s = (i) =>
      i === 0 ? "the same fret" : `${Math.abs(i)} fret${Math.abs(i) > 1 ? "s" : ""} ${i > 0 ? "up" : "back"}`;
  return e.map((i) => {
    let a = Math.abs(i.b.s - i.a.s),
      r =
        i.kind === "unison"
          ? "Same pitch"
          : i.kind === "double"
            ? "Two octaves"
            : i.delta > 0
              ? "Octave up"
              : "Octave down",
      c = i.correction
        ? ` (${i.correction > 0 ? "+" : "\u2212"}${Math.abs(i.correction)} because the shape crosses ${er(t, i)})`
        : "";
    return `${r}: ${o(i.b.s)} string, ${a} string${a > 1 ? "s" : ""} over, ${s(i.frets)}${c}.`;
  });
}
function er(t, e) {
  let n = t.inst,
    o = [];
  for (let s = Math.min(e.a.s, e.b.s); s < Math.max(e.a.s, e.b.s); s++)
    n.gap(s) !== 5 && o.push(`${Oe(n, s).name}\u2192${Oe(n, s + 1).name}`);
  return o.length ? o.join(", ") : "an irregular string pair";
}
function tr(t, e, n) {
  let o = [{ s: e.s, f: e.f, midi: t.inst.midiAt(e.s, e.f) }, ...n.unisons, ...n.octaves];
  return (o.sort((s, i) => s.midi - i.midi || s.s - i.s), o.map((s) => ({ midi: s.midi, id: `${s.s}:${s.f}` })));
}
function nr(t, e, n) {
  let { key: o, inst: s } = t,
    i;
  if (n) i = [...n.notes].sort((a, r) => a.midi - r.midi).map((a) => ({ midi: a.midi, id: a.id }));
  else {
    let a = s.minFret;
    for (let c = s.minFret; c <= s.frets; c++)
      if (B(s.midiAt(0, c), 12) === o.tonicPc) {
        a = c;
        break;
      }
    let r = t.nps.find((c) => c.rows[0].firstFret === a) || t.nps[0];
    i = r ? r.notes.slice(0, o.size + 1).map((c) => ({ midi: c.midi, id: c.id })) : [];
  }
  e.playSequence([...i, ...i.slice(0, -1).reverse()]);
}
var sr = [0, 2, 4, 7, 9],
  or = [0, 3, 5, 7, 10];
function ir(t) {
  let e = t.state.build.at;
  if (e != null && t.caged[e]) return e;
  let n = t.caged.findIndex((o) => o.shape === "E" && o.minF >= 1);
  return n >= 0 ? n : 0;
}
function ar(t, e) {
  let { key: n } = t,
    o = (p) => B(p.midi - n.tonicPc, 12),
    s = Un(n),
    i = s && (s.quality === "maj" || s.quality === "min"),
    a = [],
    r = new Set(),
    c = (p, u) => {
      let m = u.filter((h) => !r.has(h.id));
      (m.forEach((h) => r.add(h.id)), a.push({ ...p, added: m, all: new Set(r) }));
    },
    d =
      i && e.home
        ? e.notes.filter((p) => e.home.notes.some((u) => u.s === p.s && u.f === p.f))
        : e.notes.filter((p) => e.frame.notes.some((u) => u.s === p.s && u.f === p.f));
  if ((c({ id: "chord", usesParent: !(i && e.home) }, d), i)) {
    c(
      { id: "arpeggio" },
      e.notes.filter((u) => s.byPc.has(B(u.midi, 12))),
    );
    let p = s.quality === "maj" ? sr : or;
    p.every((u) => n.notes.some((m) => m.semis === u)) &&
      n.size >= 5 &&
      c(
        { id: "penta", penta: s.quality },
        e.notes.filter((u) => p.includes(o(u))),
      );
  }
  r.size < e.notes.length && c({ id: "scale" }, e.notes);
  let f = t.caged[t.caged.indexOf(e) + 1];
  return (f && a.push({ id: "next", added: [], all: new Set(r), next: f }), a);
}
function xn(t) {
  let e = t.state.build;
  if (!t.caged.length) return null;
  let n = ir(t),
    o = t.caged[n],
    s = ar(t, o),
    i = s.length,
    a = Math.max(0, Math.min(i, e.step)),
    r = a >= 1 ? s[a - 1] : null,
    c = e.mode === "predict" && r && r.added.length > 0,
    d = new Set(e.found || []),
    f = [...o.notes].sort((w, y) => w.midi - y.midi).find((w) => B(w.midi, 12) === t.key.tonicPc),
    p = new Set(f && a === 1 ? [f.id] : []),
    u = c ? r.added.filter((w) => !p.has(w.id)) : [],
    m = !c || u.every((w) => d.has(w.id));
  return {
    i: n,
    p: o,
    stages: s,
    N: i,
    step: a,
    stage: r,
    predict: c,
    found: d,
    given: p,
    targets: u,
    done: m,
    shown: (w) =>
      r
        ? (a >= 2 ? s[a - 2].all : new Set()).has(w.id) || p.has(w.id)
          ? !0
          : r.all.has(w.id)
            ? !c || d.has(w.id)
            : !1
        : !1,
    summary: a === i,
  };
}
var Hs = {
  scene(t, e) {
    let n = xn(t),
      o = He(t, "Building a CAGED position");
    if (!n) return o;
    let { p: s, stage: i, step: a } = n,
      r = t.state.build;
    o.question = n.predict && !n.done;
    o.label = i ? `${Ue(t, s, { cap: !0 })}: ${Qn[i.id]}` : `The five CAGED windows of ${t.key.name()}`;
    let c = t.state.labels === "notes" ? "both" : t.state.labels,
      d = (p) => {
        let u = t.key.spell(p.midi);
        return c === "blank"
          ? { label: "", sub: "" }
          : c === "degrees"
            ? { label: u.degree, sub: "" }
            : { label: F(u.sp), sub: c === "both" ? u.degree : "" };
      },
      f = i?.id === "next" ? i.next : null;
    if (f) {
      let p = Qt(s, f),
        u = new Set();
      for (let [m, h] of [
        [s, "a"],
        [f, "b"],
      ])
        for (let w of m.notes) {
          if (u.has(w.id)) continue;
          u.add(w.id);
          let y = _e(t, w.s, w.f, p.shared.has(w.id) ? { pair: "ab" } : { tone: h, pair: h });
          (Object.assign(y, d(w)), e.sounding.has(y.id) && (y.sounding = !0), o.notes.push(y));
        }
      return (
        (o.regions = [...Ye(t, s, "a", "a"), ...Ye(t, f, "b", "b")]),
        (o.ribbons = bt(
          t,
          [
            { i: n.i, tone: "a", row: 0 },
            { i: n.i + 1, tone: "b", row: 1 },
          ],
          t.caged,
        )),
        o
      );
    }
    if (a === 0)
      for (let p of s.frame.notes) {
        let u = _e(t, p.s, p.f);
        (Object.assign(u, d(p)), o.notes.push(u));
      }
    else {
      let p = new Set(i.added.map((u) => u.id));
      for (let u of s.notes) {
        if (!n.shown(u)) continue;
        let m = _e(t, u.s, u.f, p.has(u.id) && a > 1 ? { ring: "added" } : {});
        (Object.assign(m, d(u)), e.sounding.has(m.id) && (m.sounding = !0), o.notes.push(m));
      }
    }
    return (
      (o.regions = Ye(t, s, n.predict && !n.done ? "cur" : "focus")),
      (o.hulls =
        a === 0
          ? [{ id: "home", points: s.frame.notes.map((p) => ({ s: p.s, f: p.f })), tone: "home" }]
          : i.usesParent
            ? [{ id: "home", points: s.frame.notes, tone: "home" }]
            : Yn(t, s)),
      (o.ribbons = bt(t, [{ i: n.i, tone: "focus", row: 0 }], t.caged)),
      (o.marks = e.marks.filter((p) => p.lens === "build")),
      r.mode === "predict" && n.predict && !n.done && (o.label += " \u2014 place the new notes"),
      o
    );
  },
  view(t) {
    let e = xn(t);
    if (!e) return { from: 0, to: t.inst.frets };
    let n = e.p,
      o = e.stage?.next,
      s = Math.min(n.window.lo, o ? o.window.lo : 99),
      i = Math.max(n.window.hi, o ? o.window.hi : 0);
    return { from: Math.max(0, s - 0.5), to: Math.min(t.inst.frets, i) + 0.6 };
  },
  onCell(t, e, n, o) {
    let s = xn(t),
      i = t.inst.midiAt(e, n),
      a = `${e}:${n}`;
    if (!s || !s.predict || s.done) return o.audition(i, a);
    if (s.targets.find((c) => c.id === a) && !s.found.has(a)) {
      let c = [...s.found, a];
      (o.audition(i, a), o.set("build", { found: c }));
      let d = s.targets.filter((f) => !c.includes(f.id)).length;
      o.feedback({
        ok: !0,
        text: d
          ? `Yes \u2014 ${F(t.key.spell(i).sp)} (${t.key.spell(i).degree}). ${d} to go.`
          : `All ${s.targets.length} placed.`,
      });
      return;
    }
    if (s.found.has(a) || s.stage.all.has(a)) return o.audition(i, a);
    (o.audition(i, null),
      o.mark("build", e, n),
      o.set("build", { misses: (t.state.build.misses || 0) + 1 }),
      o.feedback({ ok: !1, text: mr(t, s, e, n) }));
  },
  onRibbon(t, e, n) {
    e.startsWith("pos") &&
      (n.set("build", { at: Number(e.slice(3)), step: t.state.build.step ? 1 : 0, found: [], misses: 0 }),
      n.feedback(null),
      n.refit());
  },
  onEscape(t, e) {
    e.stopAll();
  },
  step(t, e, n) {
    let o = xn(t);
    o && (n < 0 || o.done) && ti(t, e, o, o.step + n);
  },
  panel(t, e) {
    let n = xn(t);
    if (!n) return [b("div", { class: "udf-col" }, Tt(t, e, "b-sys"), b("p", { class: "udf-note" }, t.cagedWhyNot))];
    let { p: o, N: s, step: i, stage: a } = n,
      r = t.state.build,
      c = t.caged.length,
      d = (h) => ti(t, e, n, h),
      f = dr(t, n),
      p = [
        b(
          "div",
          { class: "udf-field" },
          b("div", { class: "udf-field-label" }, "Window"),
          b(
            "div",
            { class: "udf-stepper" },
            K({
              k: "cb-prev",
              title: "Window below",
              icon: se.prev,
              disabled: n.i === 0,
              onClick: () => {
                (e.set("build", { at: n.i - 1, step: i ? 1 : 0, found: [] }), e.refit());
              },
            }),
            b(
              "span",
              { class: "udf-stepper-v", "aria-live": "polite" },
              `${Ue(t, o, { cap: !0 })} \xB7 frets ${o.minF}\u2013${o.maxF}`,
            ),
            K({
              k: "cb-next",
              title: "Window above",
              icon: se.next,
              disabled: n.i >= c - 1,
              onClick: () => {
                (e.set("build", { at: n.i + 1, step: i ? 1 : 0, found: [] }), e.refit());
              },
            }),
          ),
        ),
        b(
          "div",
          { class: "udf-row" },
          Ae({
            k: "b-mode",
            label: "Learning mode",
            value: r.mode,
            onChange: (h) => {
              (e.feedback(null),
                e.set("build", { mode: h, found: [], misses: 0, step: h === "predict" && i === 0 ? 1 : i }));
            },
            options: [
              { value: "watch", label: "Watch" },
              { value: "predict", label: "Predict", title: "Place each stage\u2019s new notes before they are shown" },
            ],
          }),
        ),
      ],
      u = Array.from({ length: s + 1 }, (h, w) =>
        b("button", {
          type: "button",
          class: `udf-dot${w === i ? " is-on" : ""}${w < i ? " is-past" : ""}`,
          "aria-label": w === 0 ? "Introduction" : Qn[n.stages[w - 1].id],
          "data-k": `cb-dot-${w}`,
          onclick: () => d(w),
        }),
      ),
      m = [
        b(
          "div",
          { class: "udf-step-card", "aria-live": "polite" },
          b("div", { class: "udf-step-count" }, i === 0 ? "Introduction" : `Stage ${i} of ${s} \xB7 ${Qn[a.id]}`),
          b("h3", { class: "udf-step-title" }, f.title),
          f.body.map((h) => b("p", null, h)),
          i === 0 ? fr(n) : null,
          n.predict ? pr(t, e, n) : null,
        ),
        b(
          "div",
          { class: "udf-transport" },
          K({ k: "b-reset", title: "Start again", icon: se.reset, onClick: () => d(0) }),
          K({ k: "b-prev", title: "Previous stage", icon: se.prev, disabled: i === 0, onClick: () => d(i - 1) }),
          K({
            k: "b-next",
            title: "Next stage",
            icon: se.next,
            disabled: i === s || !n.done,
            cls: "is-primary",
            onClick: () => d(i + 1),
          }),
          b("div", { class: "udf-dots" }, u),
        ),
        i >= 1 && a.id !== "next"
          ? b(
              "div",
              { class: "udf-row" },
              K({
                k: "cb-hear",
                label: "Play what\u2019s shown",
                icon: se.play,
                onClick: () => e.playSequence(rr(o.notes.filter((h) => n.shown(h)))),
              }),
            )
          : null,
        a?.id === "next"
          ? b(
              "div",
              { class: "udf-row" },
              K({
                k: "cb-continue",
                label: `Continue with the ${a.next.shape} shape`,
                icon: se.next,
                cls: "is-primary",
                onClick: () => {
                  (e.set("build", { at: n.i + 1, step: 1, found: [] }), e.refit());
                },
              }),
              K({
                k: "cb-compare",
                label: `Compare with ${Rt(t, "nps")}`,
                cls: "is-link",
                onClick: () => e.goSystems(n.i),
              }),
            )
          : null,
      ];
    return [b("div", { class: "udf-col" }, m), b("div", { class: "udf-col" }, Tt(t, e, "b-sys"), p)];
  },
};
function ti(t, e, n, o) {
  let s = Math.max(0, Math.min(n.N, o));
  (e.feedback(null), e.set("build", { step: s, found: [], misses: 0 }));
  let i = n.stages[s - 1];
  (t.state.build.mode === "watch" &&
    i &&
    i.added.length &&
    s > n.step &&
    e.playSequence(
      si(i.added).map((a) => ({ midi: a.midi, id: a.id })),
      { gap: 0.18 },
    ),
    e.refit());
}
var Qn = {
    chord: "chord shape",
    arpeggio: "chord tones",
    penta: "pentatonic",
    scale: "full scale",
    next: "next window",
  },
  si = (t) => [...t].sort((e, n) => e.midi - n.midi);
function rr(t) {
  let e = si(t).map((n) => ({ midi: n.midi, id: n.id }));
  return [...e, ...e.slice(0, -1).reverse()];
}
var lr = (t, e) => F(t.key.spell(e.midi).sp),
  cr = (t, e) => t.key.spell(e.midi).degree;
function Ds(t) {
  return t.length <= 1 ? t.join("") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
function ni(t, e) {
  let n = new Map(),
    o = (s) => B(s.midi - t.key.tonicPc, 12);
  for (let s of [...e].sort((i, a) => o(i) - o(a))) {
    let i = B(s.midi, 12);
    n.has(i) || n.set(i, `${lr(t, s)} (${cr(t, s)})`);
  }
  return Ds([...n.values()]);
}
function dr(t, e) {
  let { key: n, inst: o } = t,
    { p: s, stage: i, step: a } = e,
    r = (u) => Oe(o, u).name,
    c = Un(n);
  if (a === 0)
    return {
      title: "Five chord shapes, five windows",
      body: [
        "Any major or minor chord can be held in five shapes named after the open chords C, A, G, E and D. Each one sits inside a five-fret window of the scale, and the windows follow each other up the neck in C-A-G-E-D order.",
        `This is the ${s.parentShape}-shape window of ${F(s.parent.tonic)} major. Build it outward from the chord: shape \u2192 chord tones \u2192 pentatonic \u2192 scale.`,
      ],
    };
  let d = i.added;
  if (i.id === "chord") {
    if (i.usesParent)
      return {
        title: `${F(s.parent.tonic)} \xB7 ${s.parentShape} shape`,
        body: [
          `${n.name()} has a ${c ? `${c.quality === "dim" ? "diminished" : "non-major"} ` : ""}home chord, which has no CAGED shape, so this window is framed by the parent ${F(s.parent.tonic)} major chord in its ${s.parentShape} shape.`,
        ],
      };
    let u = d.filter((m) => B(m.midi, 12) === n.tonicPc);
    return {
      title: `${s.tonicSymbol} \xB7 ${s.shape} shape`,
      body: [
        `${s.tonicSymbol} in its ${s.shape} shape: root${u.length > 1 ? "s" : ""} on the ${Ds([...new Set(u.map((m) => r(m.s)))])} string${new Set(u.map((m) => m.s)).size > 1 ? "s" : ""}${s.home && !s.home.complete ? ". One note of the full shape lies just outside the window, so it is left out here" : ""}.`,
        s.shape !== s.parentShape
          ? `It is the same window as ${F(s.parent.tonic)} major\u2019s ${s.parentShape} shape \u2014 the relative key, seen from a different home.`
          : "The square marks home. Everything that follows is placed around it.",
      ],
    };
  }
  if (i.id === "arpeggio") {
    let u = d.length;
    return {
      title: `Every ${Ds(c.tones.map((m) => F(m.sp)))} in frets ${s.window.lo}\u2013${s.window.hi}`,
      body: [
        `${u ? `${u} more chord tone${u > 1 ? "s" : ""} \u2014 the same three notes in other octaves.` : "The shape already holds every chord tone in the window."} These are the notes a phrase can come to rest on.`,
      ],
    };
  }
  if (i.id === "penta") {
    let m = s.rows.map((h) => h.notes.filter((w) => i.all.has(w.id)).length).every((h) => h === 2);
    return {
      title: `Add ${ni(t, d)}`,
      body: [
        `Now it is the ${F(n.tonic)} ${i.penta === "maj" ? "major" : "minor"} pentatonic${m ? ": two notes on every string" : ""}. No two of its notes are a half step apart, which is why it is so forgiving to improvise with.`,
      ],
    };
  }
  if (i.id === "scale") {
    let u = ur(t, e);
    return {
      title: `Add ${ni(t, d)}`,
      body: [
        `All ${n.size} notes of ${n.name()}.${u ? ` Each new note fills one of the pentatonic\u2019s two wider gaps (${u}).` : ""} These two notes carry the scale\u2019s character \u2014 and its half steps.`,
      ],
    };
  }
  let f = i.next,
    p = Qt(s, f);
  return {
    title: `${s.shape} \u2192 ${f.shape}`,
    body: [
      `Up the neck, the ${f.shape}-shape window takes over: the two share ${p.shared.size} notes on frets ${Math.max(s.minF, f.minF)}\u2013${Math.min(s.maxF, f.maxF)}. Five windows, each overlapping the next, cover the neck and repeat twelve frets higher.`,
    ],
  };
}
function ur(t, e) {
  let n = t.key,
    o = e.stages.find((r) => r.id === "penta");
  if (!o || n.size !== 7) return null;
  let s = [...new Set(e.p.notes.filter((r) => o.all.has(r.id)).map((r) => B(r.midi - n.tonicPc, 12)))].sort(
      (r, c) => r - c,
    ),
    i = [...new Set(e.stage.added.map((r) => B(r.midi - n.tonicPc, 12)))].sort((r, c) => r - c),
    a = [];
  for (let r of i) {
    let c = [...s].reverse().find((p) => p < r) ?? s[s.length - 1] - 12,
      d = s.find((p) => p > r) ?? s[0] + 12;
    if (d - c !== 3) return null;
    let f = (p) => F(n.spell(n.tonicPc + B(p, 12) + 48).sp);
    a.push(`${f(c)}\u2013${f(d)}`);
  }
  return a.length === 2 ? a.join(", ") : null;
}
function fr(t) {
  return b(
    "ol",
    { class: "udf-stages" },
    t.stages.map((e) => b("li", null, b("strong", null, Qn[e.id]), e.added.length ? ` +${e.added.length}` : "")),
  );
}
function pr(t, e, n) {
  let o = n.targets.filter((a) => !n.found.has(a.id)).length,
    s = e.lastFeedback(),
    i = {
      chord: "the rest of the chord shape",
      arpeggio: "every other chord tone in the window",
      penta: "the notes that make it pentatonic",
      scale: "the notes that complete the scale",
    }[n.stage.id];
  return b(
    "div",
    { class: "udf-predict" },
    n.done
      ? b("p", { class: "udf-ok" }, "\u2713 All placed.")
      : b(
          "p",
          { class: "udf-ask" },
          `Inside the window, tap ${i}: ${o} ${o === 1 ? "note" : "notes"} ${o === n.targets.length ? "" : "still "}to place.`,
        ),
    s && !n.done ? b("p", { class: s.ok ? "udf-ok" : "udf-miss", role: "status" }, s.text) : null,
    n.done
      ? null
      : b(
          "div",
          { class: "udf-row" },
          K({
            k: "cb-show",
            label: "Show me",
            onClick: () => e.set("build", { found: [...n.found, ...n.targets.map((a) => a.id)] }),
          }),
        ),
  );
}
function mr(t, e, n, o) {
  let { key: s, inst: i } = t,
    a = i.midiAt(n, o),
    r = F(s.spell(a).sp),
    c = e.p.window;
  return o < c.lo || o > c.hi
    ? `Stay inside frets ${c.lo}\u2013${c.hi}: the whole point of the window is that the hand doesn\u2019t move.`
    : s.has(a)
      ? e.p.notes.some((d) => d.midi === a && d.id !== `${n}:${o}`)
        ? `${r} is right, but in this window that pitch is played on the string below.`
        : `${r} (${s.spell(a).degree}) belongs to a later stage.`
      : `${r} isn\u2019t in ${s.name()}.`;
}
function _s(t) {
  let e = t.state.build;
  if (!t.k) return null;
  if (e.reg !== null && e.reg !== void 0 && t.key.byPc.get(B(e.reg, 12))?.index === e.start) {
    let n = Bn(t.key, t.inst, { startMidi: e.reg, perString: t.k });
    if (n && n.startMidi === e.reg) return n;
  }
  return Bn(t.key, t.inst, { startDegree: e.start, perString: t.k });
}
function Zn(t) {
  let e = t.state.build,
    n = _s(t);
  if (!n) return null;
  let o = n.rows.length,
    s = Math.max(0, Math.min(o + 1, e.step)),
    i = s === o + 1,
    a = e.mode === "predict" && !i && s > 0,
    r = s >= 1 && s <= o ? s - 1 : -1,
    c = new Set(e.found || []),
    d = new Set([n.rows[0].notes[0].id]);
  a && e.hint >= 2 && r >= 0 && d.add(n.rows[r].notes[0].id);
  let f = (u) => (a ? (u < r ? !0 : u > r ? !1 : n.rows[u].notes.every((m) => c.has(m.id) || d.has(m.id))) : u < s);
  return {
    p: n,
    N: o,
    step: s,
    summary: i,
    predict: a,
    cur: r,
    found: c,
    given: d,
    rowDone: f,
    visible: (u) => (i || d.has(u.id) ? !0 : a ? (u.s < r ? !0 : (u.s === r && c.has(u.id)) || d.has(u.id)) : u.s < s),
    done: a ? f(r) : !0,
  };
}
var hr = {
    scene(t, e) {
      let { key: n, state: o } = t,
        s = He(t, `Building a ${t.k || 3}-notes-per-string shape in ${n.name()}`);
      s.gutterBadges = [];
      let i = Zn(t);
      if (!i) return s;
      let { p: a, N: r, cur: c, summary: d, predict: f } = i,
        p = o.build;
      ((p.context && !f) || d) && s.notes.push(...St(t, { exclude: a.ids }));
      for (let y of a.notes) {
        if (!i.visible(y)) continue;
        let v = _e(t, y.s, y.f, { emph: y.s === c });
        (e.sounding.has(v.id) && (v.sounding = !0), s.notes.push(v));
      }
      a.rows.forEach((y) => {
        i.rowDone(y.s) &&
          s.regions.push({
            id: `r${y.s}`,
            s: y.s,
            from: y.firstFret,
            to: y.lastFret,
            tone: y.s === c ? "cur" : "focus",
          });
      });
      let u = c >= 0 && i.rowDone(c) ? [c] : [];
      for (let y of u) {
        let v = a.rows[y];
        v.notes
          .slice(1)
          .forEach(($, x) =>
            s.steps.push({ s: y, f1: v.notes[x].f, f2: $.f, text: mt(v.gaps[x]), tone: v.gaps[x] === 1 ? "half" : "" }),
          );
      }
      for (let y = 0; y < r - 1; y++) {
        if (!(i.rowDone(y) && i.rowDone(y + 1))) continue;
        let v = a.rows[y].notes[0],
          $ = a.rows[y + 1].notes[0],
          x = a.shifts[y];
        (s.links.push({ id: `sp${y}`, kind: "spine", a: v, b: $, dim: x.value === 0 }),
          s.gutterBadges.push({
            id: `sh${y}`,
            s: y,
            text: Fs(x.value),
            tone: x.value !== 0 ? "shift" : "",
            faint: x.value === 0,
            title: Dn(x).text,
          }));
      }
      if (c >= 0 && i.rowDone(c)) {
        let y = a.rows[c],
          v = y.notes[y.notes.length - 1];
        s.badges.push({ id: "frag", at: v, after: !0, text: y.fragment || y.steps, tone: "frag" });
      }
      s.question = f && c >= 0 && !i.done;
      if (s.question) s.activeString = c;
      s.marks = e.marks.filter((y) => y.lens === "build");
      let m = Hn(n, t.k),
        h = m.offsetFor(a.startDegree, e.railOffset ?? 0);
      e.railOffset = h;
      let w = [];
      for (let y = h - 2; y <= h + r + 1; y++) {
        let v = y - h,
          $ = m.cellAt(y),
          x;
        (v < 0 || v >= r
          ? (x = "off")
          : i.rowDone(v) || d
            ? (x = "on")
            : f
              ? (x = v === c && p.hint >= 1 ? "on" : "hidden")
              : (x = "pending"),
          w.push({ key: y, pos: v, text: $.fragment || "", glyph: $.offsets, state: x, current: v === c }));
      }
      return ((s.rail = { items: w }), s);
    },
    view(t) {
      let e = Zn(t);
      return e ? { from: Math.max(0, e.p.minF - 0.5), to: e.p.maxF + 0.6 } : { from: 0, to: t.inst.frets };
    },
    onCell(t, e, n, o) {
      let s = Zn(t),
        i = t.inst.midiAt(e, n);
      if (!s || !s.predict || s.cur < 0 || s.done) {
        o.audition(i, `${e}:${n}`);
        return;
      }
      let a = s.p.rows[s.cur],
        r = a.notes.find((f) => f.s === e && f.f === n),
        c = t.state.build;
      if (r && !s.found.has(r.id) && !s.given.has(r.id)) {
        let f = [...s.found, r.id];
        (o.audition(i, r.id), o.set("build", { found: f }));
        let p = a.notes.every((u) => f.includes(u.id) || s.given.has(u.id));
        o.feedback(
          p
            ? { ok: !0, text: ri(t, s.p, s.cur) }
            : {
                ok: !0,
                text: `Yes \u2014 ${ai(t, i)}. ${a.notes.length - a.notes.filter((u) => f.includes(u.id) || s.given.has(u.id)).length} to go.`,
              },
        );
        return;
      }
      if (r) return;
      (o.audition(i, null), o.mark("build", e, n));
      let d = (c.misses || 0) + 1;
      (o.set("build", { misses: d, hint: Math.min(2, Math.max(c.hint || 0, d >= 3 ? 2 : d >= 2 ? 1 : 0)) }),
        o.feedback({ ok: !1, text: yr(t, s, e, n) }));
    },
    onEscape(t, e) {
      e.stopAll();
    },
    panel(t, e) {
      let { key: n, state: o, inst: s } = t,
        i = o.build,
        a = Zn(t);
      if (!a)
        return [
          b(
            "div",
            { class: "udf-col" },
            Tt(t, e, "b-sys"),
            b(
              "p",
              { class: "udf-note" },
              `Pattern construction needs a five- or seven-note scale; ${n.name()} has ${n.size}.`,
            ),
          ),
        ];
      let { p: r, N: c, step: d, summary: f, predict: p, cur: u } = a,
        m = [],
        h = [],
        w = [];
      (m.push(b("p", { class: "udf-credit" }, "Construction after Michael Pillitiere\u2019s three-fragment method.")),
        h.push(
          b(
            "div",
            { class: "udf-field" },
            b("div", { class: "udf-field-label" }, "Start on"),
            b(
              "div",
              { class: "udf-chips", role: "radiogroup", "aria-label": "Starting note" },
              n.notes.map(($, x) =>
                b(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    "aria-checked": String(x === i.start),
                    class: `udf-chip${x === i.start ? " is-on" : ""}${x === 0 ? " is-tonic" : ""}`,
                    "data-k": `b-start-${x}`,
                    onclick: () => e.setStart(x),
                  },
                  b("span", { class: "udf-chip-main" }, F($.sp)),
                  b("span", { class: "udf-chip-sub" }, $.degree),
                ),
              ),
            ),
          ),
          b(
            "div",
            { class: "udf-row" },
            Ae({
              k: "b-mode",
              label: "Learning mode",
              value: i.mode,
              onChange: ($) => e.setBuildMode($),
              options: [
                { value: "watch", label: "Watch" },
                { value: "predict", label: "Predict", title: "Place each string yourself before it is revealed" },
              ],
            }),
            !p && !f
              ? K({
                  k: "b-ctx",
                  label: "Scale context",
                  pressed: i.context,
                  onClick: () => e.set("build", { context: !i.context }),
                })
              : null,
          ),
        ));
      let y = vr(t, a);
      w.push(
        b(
          "div",
          { class: "udf-step-card", "aria-live": "polite" },
          b("div", { class: "udf-step-count" }, d === 0 ? "Introduction" : f ? "Complete" : `String ${d} of ${c}`),
          b("h3", { class: "udf-step-title" }, y.title),
          y.body.map(($) => b("p", null, $)),
          d === 0 ? wr(t) : null,
          p ? kr(t, e, a) : null,
        ),
      );
      let v = Array.from({ length: c + 2 }, ($, x) =>
        b("button", {
          type: "button",
          class: `udf-dot${x === d ? " is-on" : ""}${x < d ? " is-past" : ""}`,
          "aria-label": x === 0 ? "Introduction" : x === c + 1 ? "Complete" : `String ${x}`,
          "data-k": `b-dot-${x}`,
          onclick: () => e.goStep(x),
        }),
      );
      if (
        (w.push(
          b(
            "div",
            { class: "udf-transport" },
            K({ k: "b-reset", title: "Start again", icon: se.reset, onClick: () => e.goStep(0) }),
            K({
              k: "b-prev",
              title: "Previous step",
              icon: se.prev,
              disabled: d === 0,
              onClick: () => e.goStep(d - 1),
            }),
            p
              ? null
              : K({
                  k: "b-play",
                  title: e.isAuto() ? "Pause" : "Play the construction",
                  icon: e.isAuto() ? se.pause : se.play,
                  cls: "is-primary",
                  onClick: () => e.toggleAuto(),
                }),
            K({
              k: "b-next",
              title: "Next step",
              icon: se.next,
              disabled: d === c + 1 || (p && !a.done),
              cls: p && a.done ? "is-primary" : "",
              onClick: () => e.goStep(d + 1),
            }),
            b("div", { class: "udf-dots" }, v),
            p
              ? null
              : ivMenu({
                  k: "b-speed",
                  label: null,
                  title: "Playback speed",
                  value: String(i.speed),
                  options: [0.5, 1, 1.5].map(($) => ({ value: String($), label: `${$}\xD7` })),
                  onChange: ($) => e.set("build", { speed: Number($) }),
                }),
          ),
        ),
        f)
      ) {
        let $ = B(i.start + 1, n.size);
        w.push(
          b(
            "div",
            { class: "udf-row" },
            K({
              k: "b-hear",
              label: "Play the shape",
              icon: se.play,
              cls: "is-primary",
              onClick: () => e.playSequence(gr(r)),
            }),
            K({ k: "b-rebuild", label: "Rebuild from memory", onClick: () => e.rebuild() }),
            K({
              k: "b-nextstart",
              label: `Start on ${F(n.notes[$].sp)} \u2192`,
              onClick: () => e.setStart($, { keepSummary: !0 }),
            }),
            K({ k: "b-compare", label: "Compare with its neighbour", cls: "is-link", onClick: () => e.goCompare(r) }),
          ),
        );
      }
      return (m.push(b("div", { class: "udf-col" }, w), b("div", { class: "udf-col" }, Tt(t, e, "b-sys"), h)), m);
    },
  },
  en = (t) => (t.system === "caged" ? Hs : hr),
  ii = {
    id: "build",
    title: "Build",
    question: "How is it built?",
    scene: (t, e) => en(t).scene(t, e),
    view: (t) => en(t).view(t),
    onCell: (t, e, n, o, s) => en(t).onCell(t, e, n, o, s),
    onRibbon: (t, e, n) => en(t).onRibbon?.(t, e, n),
    onEscape: (t, e) => en(t).onEscape(t, e),
    panel: (t, e) => en(t).panel(t, e),
    step: (t, e, n) => (t.system === "caged" ? Hs.step(t, e, n) : e.goStep(t.state.build.step + n)),
  };
function ai(t, e) {
  return F(t.key.spell(e).sp);
}
function gr(t) {
  let e = t.notes.map((n) => ({ midi: n.midi, id: n.id }));
  return [...e, ...e.slice(0, -1).reverse()];
}
function oi(t) {
  return t.fragment ? `${t.fragment}` : t.steps;
}
function br(t) {
  return t.gaps.map((e) => gs(e)).join(", ");
}
function vr(t, e) {
  let { key: n, inst: o } = t,
    { p: s, N: i, step: a, summary: r } = e,
    c = t.k,
    d = (u) => Oe(o, u).name;
  if (a === 0) {
    let u = n.scale.family === "diatonic";
    return {
      title: c === 3 ? "Three notes on every string" : "Two notes on every string",
      body: [
        `Each string takes the next ${c === 3 ? "three" : "two"} notes of ${n.name()}. On a single string, neighbouring scale notes can only make a few shapes${u ? " \u2014 exactly three:" : ":"}`,
      ],
    };
  }
  if (r) {
    let u = s.rows.map(oi).join(" "),
      m = s.shifts.filter((T) => T.scalePart !== 0),
      h = s.shifts.filter((T) => T.tuningPart !== 0),
      w = [],
      y = (T) => T.long.replace(" (tritone)", "").replace("augmented 4th", "tritone");
    for (let T of m) w.push(`${T.groupNames.join("\u2192")} is a ${y(T.groupInterval)}`);
    for (let T of h) w.push(`the ${T.stringNames.join("\u2192")} strings are a ${T.stringInterval.long} apart`);
    let v = Hn(n, c),
      $ = v.offsetFor(s.startDegree, 0),
      x = Array.from({ length: i }, (T, C) => v.cellAt($ + C).fragment || "\xB7").join(" "),
      k = Array.from({ length: Math.max(0, v.period - i) }, (T, C) => v.cellAt($ + i + C).fragment || "\xB7").join(" ");
    return {
      title: u,
      body: [
        `These ${i} strings are a window on a repeating ${v.period}-fragment cycle: ${x}${k ? ` \xB7 then ${k}` : ""}. Each string starts a fourth above the last \u2014 ${s.rows.map((T) => T.names[0]).join(" ")} \u2014 matching strings tuned in fourths.`,
        w.length
          ? `The shape drifts ${Fs(s.drift)} fret${Math.abs(s.drift) === 1 ? "" : "s"} because ${w.join(", and ")}.`
          : "The first fret never moves: every step between strings is a perfect 4th.",
      ],
    };
  }
  let f = s.rows[a - 1],
    p = [];
  return (
    a === 1 &&
      p.push(
        `Start on ${f.names[0]} \u2014 ${f.firstFret === 0 ? "the open" : `fret ${f.firstFret} of the`} ${d(0)} string.`,
      ),
    p.push(`${f.names.join("\u2013")}: ${br(f)}${f.fragment ? ` \u2014 that\u2019s ${f.fragment}.` : "."}`),
    a > 1 && p.push(Dn(s.shifts[a - 2]).text),
    { title: `${d(f.s)} string \xB7 ${oi(f)}`, body: p }
  );
}
function ri(t, e, n) {
  let o = e.rows[n],
    s = `${o.names.join("\u2013")} ${o.fragment ? `is ${o.fragment}` : ""}.`;
  return n > 0 ? `${s} ${Dn(e.shifts[n - 1]).text}` : s;
}
function yr(t, e, n, o) {
  let { key: s, inst: i } = t,
    a = i.midiAt(n, o),
    r = e.p.rows[e.cur],
    c = ai(t, a),
    d = Oe(i, r.s).name;
  if (n !== r.s)
    return r.notes.some((u) => u.midi === a)
      ? `${c} is right, but stay on the ${d} string \u2014 three notes per string.`
      : `Stay on the ${d} string for now.`;
  if (!s.has(a)) return `${c} isn\u2019t in ${s.name()}.`;
  let f = r.notes[0].midi,
    p = e.cur > 0 ? e.p.rows[e.cur - 1] : null;
  return a < f
    ? p
      ? `${c} is already used on the ${Oe(i, p.s).name} string. Continue upward from ${p.names[p.names.length - 1]}.`
      : `Too low \u2014 climb from ${r.names[0]}.`
    : `${c} is in the scale, but it\u2019s beyond this string\u2019s three notes.`;
}
function kr(t, e, n) {
  let { inst: o } = t,
    s = t.state.build,
    i = n.p.rows[n.cur],
    a = Oe(o, i.s).name,
    r = i.notes.filter((d) => !n.found.has(d.id) && !n.given.has(d.id)).length,
    c = e.lastFeedback();
  return b(
    "div",
    { class: "udf-predict" },
    n.done
      ? b("p", { class: "udf-ok" }, `\u2713 ${ri(t, n.p, n.cur)}`)
      : b(
          "p",
          { class: "udf-ask" },
          `Tap the ${r === i.notes.length ? i.notes.length : r} ${r === 1 ? "note" : "notes"} ${r === i.notes.length ? "" : "still missing "}on the ${a} string.`,
        ),
    c && !n.done ? b("p", { class: c.ok ? "udf-ok" : "udf-miss", role: "status" }, c.text) : null,
    n.done
      ? null
      : b(
          "div",
          { class: "udf-row" },
          K({
            k: "b-hint",
            label: s.hint >= 2 ? "Hints shown" : "Hint",
            disabled: s.hint >= 2,
            onClick: () => e.set("build", { hint: Math.min(2, (s.hint || 0) + 1) }),
          }),
          K({
            k: "b-show",
            label: "Show me",
            onClick: () => e.set("build", { found: [...n.found, ...i.notes.map((d) => d.id)] }),
          }),
        ),
    s.hint >= 1 && !n.done
      ? b(
          "p",
          { class: "udf-note" },
          `Hint: the cycle says ${i.fragment ? `${i.fragment} (${Ts[i.fragment].steps})` : i.steps}${s.hint >= 2 ? `, starting at fret ${i.firstFret}` : ""}.`,
        )
      : null,
  );
}
function $r(t, { w: e = 64, hgt: n = 22 } = {}) {
  let o = Math.max(4, t[t.length - 1]),
    s = 7,
    i = (c) => s + (c / o) * (e - 2 * s),
    a = Array.from(
      { length: o + 1 },
      (c, d) => `<line x1="${i(d)}" y1="5" x2="${i(d)}" y2="${n - 5}" class="udf-gl-fret"/>`,
    ).join(""),
    r = t.map((c) => `<circle cx="${i(c)}" cy="${n / 2}" r="4.2" class="udf-gl-dot"/>`).join("");
  return `<svg viewBox="0 0 ${e} ${n}" width="${e}" height="${n}" aria-hidden="true"><line x1="${s - 3}" y1="${n / 2}" x2="${e - s + 3}" y2="${n / 2}" class="udf-gl-string"/>${a}${r}</svg>`;
}
function wr(t) {
  let e = Hn(t.key, t.k),
    n = new Map();
  for (let s of e.cells) {
    let i = s.offsets.join(",");
    (n.has(i) || n.set(i, { ...s, count: 0, starts: [] }), n.get(i).count++, n.get(i).starts.push(s.name));
  }
  let o = [...n.values()].sort((s, i) => (s.fragment || "z").localeCompare(i.fragment || "z"));
  return b(
    "div",
    { class: "udf-frags" },
    o.map((s) => {
      let i = s.offsets.slice(1).map((a, r) => a - s.offsets[r]);
      return b(
        "div",
        { class: "udf-frag" },
        b("span", { class: "udf-frag-letter" }, s.fragment || "\xB7"),
        b("span", { class: "udf-frag-glyph", html: $r(s.offsets) }),
        b("span", { class: "udf-frag-steps" }, i.map(mt).join("\u2013")),
        b("span", { class: "udf-frag-from" }, `\xD7${s.count} \xB7 ${s.starts.join(" ")}`),
      );
    }),
  );
}
var li = new Set(We);
function xr(t) {
  let e = gt.indexOf(t);
  return e >= 0 ? gt[e < 6 ? e + 1 : e - 1] : t === "major" ? "mixolydian" : "major";
}
function Mr(t) {
  let e = t.scale.id;
  return e === "major" || e === "lydian" || e === "mixolydian"
    ? 5
    : e === "minor" || e === "dorian" || e === "phrygian"
      ? 2
      : e === "majorPentatonic"
        ? 4
        : 1;
}
function ci(t) {
  return li.has(t.scale.id) || t.scale.family === "pentatonic";
}
function Vs(t) {
  let e = t.state.modes,
    n = t.key,
    o = e.kind;
  o === "relative" && !ci(n) && (o = "parallel");
  let s,
    i = null;
  if (o === "parallel") {
    let c = e.b && e.b !== n.scale.id ? e.b : xr(n.scale.id);
    s = fe(n.tonic, c);
  } else {
    i = e.d !== null && e.d !== void 0 && e.d % n.size !== 0 ? e.d % n.size : Mr(n);
    let c = Is(n, i);
    s = fe(c.tonic, c.scale);
  }
  let a = qn(n, s),
    r = e.focus !== null && e.focus !== void 0 ? t.positions[e.focus] : null;
  return { kind: o, A: n, B: s, d: i, diff: a, focus: r };
}
var tn = (t) => Xn(t),
  nn = (t) => Xn(t, { withAlt: !0 }),
  di = {
    id: "modes",
    title: "Modes",
    question: "Which notes move?",
    scenes(t, e) {
      let n = Vs(t),
        { A: o, B: s, kind: i, focus: a } = n,
        r = t.inst,
        c = t.state.labels,
        d = i === "relative" ? "stacked" : t.state.modes.view,
        f = a ? wn(a) : null,
        p = (y) => !f || (y >= f.from && y <= f.to),
        u = bt(t, a ? [{ i: t.state.modes.focus, tone: "focus", row: 0 }] : []),
        m = Ye(t, a),
        h = (y, v, $, x = {}) => {
          let k = r.midiAt(y, v),
            T = B(k, 12) === $.tonicPc,
            L = Qo($, k, i === "relative" && c === "notes" ? "both" : c),
            _ = _e(t, y, v, { kind: T ? "tonic" : "note", shape: T ? "square" : void 0, ...x });
          return (
            (_.label = L.label),
            (_.sub = L.sub),
            (_.title = `${Ge(k, $.spell(k).sp)}, degree ${$.spell(k).degree} in ${nn($)}`),
            e.sounding.has(_.id) && (_.sounding = !0),
            p(v) || (_.dim = !0),
            _
          );
        };
      if (d === "stacked") {
        let y = (x, k, T) => {
            let C = He(t, nn(x));
            C.caption = T;
            for (let L = 0; L < r.strings; L++)
              for (let _ = r.minFret; _ <= r.frets; _++) {
                let q = r.midiAt(L, _);
                if (!x.has(q)) continue;
                let Q = i === "parallel" && !(k === "a" ? s : o).has(q);
                C.notes.push(h(L, _, x, Q ? { tone: k, pair: k } : {}));
              }
            return ((C.regions = m), (C.ribbons = u), C);
          },
          v = {
            text: nn(o),
            tone: i === "parallel" ? "a" : null,
            sub: i === "relative" ? `home: ${F(o.tonic)}` : "starting point",
          },
          $ = {
            text: nn(s),
            tone: i === "parallel" ? "b" : null,
            sub: i === "relative" ? `same notes, home: ${F(s.tonic)}` : Sr(n),
          };
        return [y(o, "a", v), y(s, "b", $)];
      }
      let w = He(t, `${nn(o)} compared with ${nn(s)}`);
      for (let y = 0; y < r.strings; y++)
        for (let v = r.minFret; v <= r.frets; v++) {
          let $ = r.midiAt(y, v),
            x = o.has($),
            k = s.has($);
          (!x && !k) ||
            (x && k
              ? w.notes.push(h(y, v, o))
              : x
                ? w.notes.push(h(y, v, o, { tone: "a", pair: "a" }))
                : w.notes.push(h(y, v, s, { tone: "b", pair: "b" })));
        }
      if (a)
        for (let y of n.diff.pairs)
          for (let v = 0; v < r.strings; v++)
            for (let $ = Math.max(f.from, r.minFret); $ <= f.to; $++) {
              if (B(r.midiAt(v, $), 12) !== y.a.pc) continue;
              let x = $ + y.semis;
              x < r.minFret ||
                x > r.frets ||
                w.links.push({
                  id: `c${v}:${$}`,
                  kind: "corr",
                  a: { s: v, f: $ },
                  b: { s: v, f: x },
                  curve: !0,
                  arrow: !0,
                });
            }
      return ((w.regions = m), (w.ribbons = u), [w]);
    },
    view(t) {
      let e = Vs(t);
      return e.focus ? wn(e.focus) : { from: 0, to: t.inst.frets };
    },
    onCell(t, e, n, o) {
      o.audition(t.inst.midiAt(e, n), `${e}:${n}`);
    },
    onRibbon(t, e, n) {
      if (!e.startsWith("pos")) return;
      let o = Number(e.slice(3));
      (n.set("modes", { focus: t.state.modes.focus === o ? null : o }), n.refit());
    },
    panel(t, e) {
      let n = Vs(t),
        { A: o, B: s, kind: i } = n,
        a = t.state.modes,
        r = [],
        c = [],
        d = ci(o);
      (c.push(
        b(
          "div",
          { class: "udf-row" },
          Ae({
            k: "m-kind",
            label: "Comparison",
            value: i,
            onChange: (u) => {
              (e.set("modes", { kind: u }), e.refit());
            },
            options: [
              { value: "parallel", label: "Parallel", title: "Same tonic, different notes" },
              ...(d ? [{ value: "relative", label: "Relative", title: "Same notes, different tonic" }] : []),
            ],
          }),
          i === "parallel"
            ? Ae({
                k: "m-view",
                label: "View",
                value: a.view,
                onChange: (u) => {
                  (e.set("modes", { view: u }), e.refit());
                },
                options: [
                  { value: "overlay", label: "Difference" },
                  { value: "stacked", label: "Stacked" },
                ],
              })
            : null,
        ),
      ),
        i === "parallel" && li.has(o.scale.id)
          ? c.push(Tr(t, e, o, s))
          : i === "parallel"
            ? c.push(
                b(
                  "div",
                  { class: "udf-field" },
                  b("div", { class: "udf-field-label" }, `Compare ${Xn(o)} with`),
                  b(
                    "div",
                    { class: "udf-scales" },
                    Nn.filter((u) => u.id !== o.scale.id).map((u) =>
                      b(
                        "button",
                        {
                          type: "button",
                          class: `udf-scale${s.scale.id === u.id ? " is-on" : ""}`,
                          "aria-pressed": String(s.scale.id === u.id),
                          "data-k": `m-b-${u.id}`,
                          onclick: () => e.set("modes", { b: u.id }),
                        },
                        b("span", null, u.name),
                      ),
                    ),
                  ),
                ),
              )
            : c.push(
                b(
                  "div",
                  { class: "udf-field" },
                  b("div", { class: "udf-field-label" }, "Same notes, another home"),
                  b(
                    "div",
                    { class: "udf-scales" },
                    o.notes.map((u, m) => {
                      let h = Is(o, m);
                      if (!h || m === 0) return null;
                      let w = fe(h.tonic, h.scale),
                        y = m === n.d;
                      return b(
                        "button",
                        {
                          type: "button",
                          class: `udf-scale${y ? " is-on" : ""}`,
                          "aria-pressed": String(y),
                          "data-k": `m-d-${m}`,
                          onclick: () => e.set("modes", { d: m }),
                        },
                        b("span", null, tn(w)),
                        b("small", null, `from degree ${u.degree}`),
                      );
                    }),
                  ),
                ),
              ));
      let f = t.positions.length,
        p = n.focus;
      if (
        (c.push(
          t.k
            ? b(
                "div",
                { class: "udf-field" },
                b("div", { class: "udf-field-label" }, "Focus"),
                b(
                  "div",
                  { class: "udf-stepper" },
                  K({
                    k: "m-pprev",
                    title: "Previous position",
                    icon: se.prev,
                    onClick: () => {
                      (e.set("modes", { focus: p ? (a.focus > 0 ? a.focus - 1 : null) : f - 1 }), e.refit());
                    },
                  }),
                  b(
                    "span",
                    { class: "udf-stepper-v" },
                    p ? `${Ue(t, p, { cap: !0 })} \xB7 frets ${p.minF}\u2013${p.maxF}` : "Whole neck",
                  ),
                  K({
                    k: "m-pnext",
                    title: "Next position",
                    icon: se.next,
                    onClick: () => {
                      (e.set("modes", { focus: p ? (a.focus < f - 1 ? a.focus + 1 : null) : 0 }), e.refit());
                    },
                  }),
                ),
              )
            : null,
          b(
            "div",
            { class: "udf-row" },
            K({
              k: "m-hear",
              label: `Hear ${i === "parallel" ? "both" : "both homes"}`,
              icon: se.play,
              cls: "is-primary",
              onClick: () => Cr(t, e, n),
            }),
            K({ k: "m-use", label: `Make ${tn(s)} the key`, onClick: () => e.setKey(s.tonic, s.scale.id) }),
          ),
        ),
        i === "parallel")
      ) {
        let { pairs: u, onlyA: m, onlyB: h } = n.diff;
        r.push(
          b(
            "div",
            { class: "udf-legend" },
            b("span", { class: "udf-legend-item" }, ivPairMark("tone"), "in both"),
            b(
              "span",
              { class: "udf-legend-item" },
              ivPairMark("colour"),
              `only ${tn(o)} (${m.map((w) => F(w.sp)).join(" ") || "\u2014"})`,
            ),
            b(
              "span",
              { class: "udf-legend-item" },
              ivPairMark("other"),
              `only ${tn(s)} (${h.map((w) => F(w.sp)).join(" ") || "\u2014"})`,
            ),
          ),
          b(
            "p",
            { class: "udf-insight" },
            u.length && u.length === m.length && m.length === h.length
              ? `${tn(s)} is ${tn(o)} with ${u.length === 1 ? "one note moved" : `${u.length} notes moved`}: ${u.map((w) => `${F(w.a.sp)} \u2192 ${F(w.b.sp)} (${w.a.degree} \u2192 ${w.b.degree})`).join(", ")}. Everything else stays exactly where it was.`
              : `${m.length} note${m.length === 1 ? "" : "s"} leave and ${h.length} arrive; ${n.diff.shared.length} stay put.`,
          ),
          b(
            "p",
            { class: "udf-note" },
            n.focus
              ? "Arrows show each moved note, one fret at a time, inside the focused position."
              : "Tap a position letter above the neck to see each moved note as an arrow.",
          ),
        );
      } else
        r.push(
          b(
            "p",
            { class: "udf-insight" },
            `Same seven notes, same shapes, same frets. Only home moves: ${F(o.tonic)} \u2192 ${F(s.tonic)}. The squares mark home, and every degree number is re-counted from it.`,
          ),
          b(
            "p",
            { class: "udf-note" },
            "A mode is a change of centre, not a change of fingering. Hear the difference: the same notes resolve somewhere else.",
          ),
        );
      return [b("div", { class: "udf-col" }, r), b("div", { class: "udf-col" }, c)];
    },
  };
function Sr(t) {
  let e = t.diff.pairs;
  return e.length ? e.map((n) => `${n.a.degree}\u2192${n.b.degree}`).join(" \xB7 ") : "different notes";
}
function Tr(t, e, n, o) {
  let s = zn(),
    i = gt.indexOf(n.scale.id),
    a = gt.indexOf(o.scale.id),
    r = (c) => {
      let d = a + c;
      (d === i && (d += c), d >= 0 && d < 7 && e.set("modes", { b: gt[d] }));
    };
  return b(
    "div",
    { class: "udf-field" },
    b("div", { class: "udf-field-label" }, `Parallel modes of ${F(n.tonic)} \xB7 brighter \u2192 darker`),
    b(
      "div",
      { class: "udf-rule", role: "radiogroup", "aria-label": "Mode to compare" },
      s.map((c, d) => {
        let f = d === i,
          p = d === a;
        return b(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": String(p),
            disabled: f || null,
            "data-k": `m-rule-${c.id}`,
            class: `udf-rule-stop${f ? " is-a" : ""}${p ? " is-b" : ""}`,
            title: c.change ? `${c.change.from} \u2192 ${c.change.to} from the mode to its left` : "brightest",
            onclick: () => e.set("modes", { b: c.id }),
          },
          b("span", { class: "udf-rule-name" }, c.name.slice(0, 3)),
          b("span", { class: "udf-rule-alts" }, c.alts.length ? c.alts.join(" ") : "\u2014"),
          f ? b("span", { class: "udf-rule-tag" }, "A") : p ? b("span", { class: "udf-rule-tag" }, "B") : null,
          d > 0 ? b("span", { class: "udf-rule-step", "aria-hidden": "true" }, c.change.to) : null,
        );
      }),
    ),
    b(
      "div",
      { class: "udf-row" },
      K({
        k: "m-brighter",
        label: "Brighter",
        icon: se.prev,
        disabled: a <= 0 || (a === 1 && i === 0),
        onClick: () => r(-1),
      }),
      K({
        k: "m-darker",
        label: "Darker",
        icon: se.next,
        disabled: a >= 6 || (a === 5 && i === 6),
        onClick: () => r(1),
      }),
      b("span", { class: "udf-note" }, "Each step lowers exactly one note."),
    ),
  );
}
function Cr(t, e, n) {
  let { A: o, B: s, kind: i } = n,
    a = t.inst,
    r = n.focus ? n.focus.minF + 1 : 5,
    c = a.tuning[0] + Math.max(a.minFret, r - 2),
    d = Jn(o, c),
    f = i === "parallel" ? Jn(s, d[0]) : Jn(s, d[0]),
    p = Ps(a, d, r),
    u = Ps(a, f, r),
    m = [],
    h = 0;
  for (let w of p) m.push({ ...w, t: (h += 0.26) });
  h += 0.5;
  for (let w of u) m.push({ ...w, t: (h += 0.26) });
  e.playEvents(m);
}
function Gs(t) {
  let e = t.positions.length;
  if (e < 2) return null;
  let n = t.state.compare.a;
  ((n == null || n < 0) && (n = Math.min(Xo(t), e - 2)), (n = Math.min(n, e - 2)));
  let o = t.positions[n],
    s = t.positions[n + 1];
  return { a: n, A: o, B: s, cmp: Qt(o, s) };
}
function ui(t, e) {
  let n = Math.max(0, Math.min(t.inst.strings - 1, t.state.compare.t));
  try {
    return zo(e.A, e.B, n);
  } catch {
    return null;
  }
}
// one light v1: a compare legend draws the marks themselves, from the marker table (56-iv-marks.js)
function ivPairMark(r) {
  let e = document.createElement("span");
  return ((e.className = "iv-ln-mk"), (e.innerHTML = window.IntervalMarks ? window.IntervalMarks.symbol(r) : ""), e);
}
function ts(t, e, n, o, s) {
  return e.notes.map((i) => {
    let a = n.shared.has(i.id),
      r = _e(t, i.s, i.f, a ? { pair: "ab" } : { tone: s, pair: s });
    return (o.sounding.has(r.id) && (r.sounding = !0), r);
  });
}
var Ar = {
    id: "compare",
    scenes(t, e) {
      let n = Gs(t),
        o = t.state.compare;
      if (!n) return [He(t, "Comparison unavailable")];
      let { A: s, B: i, cmp: a } = n,
        r = bt(t, [
          { i: n.a, tone: "a", row: 0 },
          { i: n.a + 1, tone: "b", row: 1 },
        ]),
        c = o.context ? St(t, { exclude: new Set([...s.ids, ...i.ids]) }) : [];
      if (o.view === "stacked") {
        let p = (u, m, h) => {
          let w = He(t, h);
          return (
            w.notes.push(...(o.context ? St(t, { exclude: u.ids }) : []), ...ts(t, u, a, e, m)),
            (w.regions = Ye(t, u, m, m)),
            (w.ribbons = r.filter((y) => y.chip || y.tone === m).map((y) => (y.chip ? y : { ...y, row: 1 }))),
            w
          );
        };
        return [p(s, "a", Ue(t, s, { cap: !0 })), p(i, "b", Ue(t, i, { cap: !0 }))];
      }
      let d = He(t, `${Ue(t, s, { cap: !0 })} and ${Ue(t, i)} compared`);
      d.notes.push(...c);
      let f = new Set();
      for (let p of [...ts(t, s, a, e, "a"), ...ts(t, i, a, e, "b")]) f.has(p.id) || (f.add(p.id), d.notes.push(p));
      if (
        ((d.regions = [...Ye(t, s, "a", "a"), ...Ye(t, i, "b", "b")]), (d.ribbons = r), o.route && t.system === "nps")
      ) {
        let p = ui(t, n);
        if (p) {
          d.links.push({ id: "route", kind: "route", points: p, arrow: !0 });
          let u = o.t,
            m = p.filter((h) => h.s === u);
          d.badges.push({ id: "shiftpt", at: m[m.length - 1], after: !0, text: "4 on this string", tone: "route" });
          for (let h of d.notes) !p.some((w) => w.s === h.s && w.f === h.f) && h.kind !== "ghost" && (h.dim = !0);
        }
      }
      return [d];
    },
    view(t) {
      let e = Gs(t);
      return e ? { from: Math.max(0, e.A.minF - 1), to: e.B.maxF + 1 } : { from: 0, to: t.inst.frets };
    },
    onCell(t, e, n, o) {
      o.audition(t.inst.midiAt(e, n), `${e}:${n}`);
    },
    onString(t, e, n) {
      t.state.compare.route && n.set("compare", { t: e });
    },
    onRibbon(t, e, n) {
      if (!e.startsWith("pos")) return;
      let o = Number(e.slice(3));
      (n.set("compare", { a: Math.min(o, t.positions.length - 2) }), n.refit());
    },
    panel(t, e) {
      let n = Gs(t),
        o = t.state.compare;
      if (!n) return [b("p", { class: "udf-note" }, "Comparison needs a five- or seven-note scale.")];
      let { A: s, B: i, cmp: a, a: r } = n,
        c = Ue(t, s),
        d = Ue(t, i),
        f = a.perString.map((w) => w.shared),
        p = f.every((w) => w === f[0]),
        u = t.system === "caged",
        m = [],
        h = [];
      if (
        (h.push(
          b(
            "div",
            { class: "udf-field" },
            Tt(t, e, "c-sys"),
            b(
              "div",
              { class: "udf-stepper" },
              K({
                k: "c-prev",
                title: "Move down the neck",
                icon: se.prev,
                disabled: r === 0,
                onClick: () => {
                  (e.set("compare", { a: r - 1 }), e.refit());
                },
              }),
              b(
                "span",
                { class: "udf-stepper-v", "aria-live": "polite" },
                b("span", { class: "udf-sw t-a" }),
                ` ${Zt(t, s)} `,
                b("small", null, `${s.minF}\u2013${s.maxF}`),
                "  \u2194  ",
                b("span", { class: "udf-sw t-b" }),
                ` ${Zt(t, i)} `,
                b("small", null, `${i.minF}\u2013${i.maxF}`),
              ),
              K({
                k: "c-next",
                title: "Move up the neck",
                icon: se.next,
                disabled: r >= t.positions.length - 2,
                onClick: () => {
                  (e.set("compare", { a: r + 1 }), e.refit());
                },
              }),
            ),
          ),
        ),
        m.push(
          b(
            "div",
            { class: "udf-legend" },
            b("span", { class: "udf-legend-item" }, ivPairMark("tone"), `in both (${a.shared.size})`),
            b(
              "span",
              { class: "udf-legend-item" },
              ivPairMark("colour"),
              `only ${fi(t, s)} (${a.onlyA.size})`,
            ),
            b(
              "span",
              { class: "udf-legend-item" },
              ivPairMark("other"),
              `only ${fi(t, i)} (${a.onlyB.size})`,
            ),
          ),
          b(
            "p",
            { class: "udf-insight" },
            u
              ? `The ${s.shape} and ${i.shape} windows overlap on frets ${Math.max(s.minF, i.minF)}\u2013${Math.min(s.maxF, i.maxF)} and share ${a.shared.size} notes. Each CAGED window starts where a chord shape starts, so five windows cover the neck and then repeat twelve frets higher.`
              : p
                ? `Every string shares ${f[0]} of its ${t.k} notes. Overlapping windows like these tile the whole neck: no position is an island.`
                : `Shared notes per string: ${f.join(" \xB7 ")}. Overlapping windows tile the whole neck.`,
          ),
        ),
        h.push(
          b(
            "div",
            { class: "udf-row" },
            Ae({
              k: "c-view",
              label: "Comparison view",
              value: o.view,
              onChange: (w) => {
                (e.set("compare", { view: w }), e.refit());
              },
              options: [
                { value: "overlay", label: "Overlay" },
                { value: "stacked", label: "Stacked", title: "Two aligned boards that zoom and scroll together" },
              ],
            }),
            K({
              k: "c-ctx",
              label: "Scale context",
              pressed: o.context,
              onClick: () => e.set("compare", { context: !o.context }),
            }),
          ),
        ),
        !u)
      ) {
        let w = o.route ? ui(t, n) : null,
          y = Oe(t.inst, o.t).name;
        (h.push(
          b(
            "div",
            { class: "udf-row" },
            K({
              k: "c-route",
              label: o.route ? "Hide route" : "Show a way across",
              pressed: o.route,
              onClick: () => e.set("compare", { route: !o.route, view: "overlay" }),
            }),
            o.route && w
              ? K({
                  k: "c-playroute",
                  label: "Play route",
                  icon: se.play,
                  cls: "is-primary",
                  onClick: () => e.playSequence(w.map((v) => ({ midi: v.midi, id: v.id }))),
                })
              : null,
          ),
        ),
          o.route &&
            m.push(
              b(
                "div",
                null,
                b(
                  "p",
                  { class: "udf-insight" },
                  `One way up: play the ${c} until the ${y} string, add a fourth note there, and you\u2019re in the ${d}. It\u2019s an illustration, not the only good route.`,
                ),
                b("div", { class: "udf-field-label" }, "Shift on string"),
                b(
                  "div",
                  { class: "udf-chips is-compact", role: "radiogroup", "aria-label": "String to shift on" },
                  Array.from({ length: t.inst.strings }, (v, $) => $)
                    .reverse()
                    .map((v) =>
                      b(
                        "button",
                        {
                          type: "button",
                          role: "radio",
                          "aria-checked": String(v === o.t),
                          class: `udf-chip${v === o.t ? " is-on" : ""}`,
                          "data-k": `c-t-${v}`,
                          onclick: () => e.set("compare", { t: v }),
                        },
                        b("span", { class: "udf-chip-main" }, Oe(t.inst, v).name),
                        b("span", { class: "udf-chip-sub" }, String(t.inst.strings - v)),
                      ),
                    ),
                ),
              ),
            ));
      }
      return [b("div", { class: "udf-col" }, m), b("div", { class: "udf-col" }, h)];
    },
  },
  fi = (t, e) => (e.system === "caged" ? `the ${e.shape} shape` : `from ${Zt(t, e)}`);
function qs(t) {
  if (!t.caged.length || !t.nps.length) return null;
  let e = t.state.compare.a;
  ((e == null || e < 0) &&
    (e = Math.max(
      0,
      t.caged.findIndex((i) => i.shape === "E" && i.minF >= 1),
    )),
    (e = Math.min(e, t.caged.length - 1)));
  let n = t.caged[e],
    o = Jo(n, t.nps),
    s = t.nps[o.index];
  return { i: e, A: n, B: s, cmp: Qt(n, s) };
}
var es = (t) => t.maxF - t.minF + 1,
  Ir = {
    scenes(t, e) {
      let n = qs(t),
        o = t.state.compare;
      if (!n) return [He(t, "CAGED is not available here")];
      let { A: s, B: i, cmp: a } = n,
        r = bt(t, [{ i: n.i, tone: "a", row: 0 }], t.caged);
      r.push({ id: "barB", from: i.minF, to: i.maxF, tone: "b", active: !0, row: 2 });
      let c = (p, u) => ts(t, p, a, e, u);
      if (o.view === "stacked") {
        let p = (u, m, h, w) => {
          let y = He(t, h);
          return (
            (y.caption = w),
            y.notes.push(...(o.context ? St(t, { exclude: u.ids }) : []), ...c(u, m)),
            (y.regions = Ye(t, u, m, m)),
            (y.ribbons =
              m === "a"
                ? r.filter((v) => v.id !== "barB")
                : r.filter((v) => v.chip || v.id === "barB").map((v) => (v.id === "barB" ? { ...v, row: 1 } : v))),
            y
          );
        };
        return [
          p(s, "a", `CAGED ${s.shape} shape`, {
            text: `CAGED \xB7 ${s.shape} shape`,
            tone: "a",
            sub: `${es(s)} frets \xB7 ${s.notes.length} notes`,
          }),
          p(i, "b", `3NPS from ${i.label}`, {
            text: `${Rt(t, "nps")} \xB7 from ${i.label}`,
            tone: "b",
            sub: `${es(i)} frets \xB7 ${i.notes.length} notes`,
          }),
        ];
      }
      let d = He(t, `CAGED ${s.shape} shape against the ${Rt(t, "nps")} position from ${i.label}`);
      o.context && d.notes.push(...St(t, { exclude: new Set([...s.ids, ...i.ids]) }));
      let f = new Set();
      for (let p of [...c(s, "a"), ...c(i, "b")]) f.has(p.id) || (f.add(p.id), d.notes.push(p));
      return ((d.regions = [...Ye(t, s, "a", "a"), ...Ye(t, i, "b", "b")]), (d.ribbons = r), [d]);
    },
    view(t) {
      let e = qs(t);
      return e
        ? { from: Math.max(0, Math.min(e.A.minF, e.B.minF) - 1), to: Math.max(e.A.maxF, e.B.maxF) + 1 }
        : { from: 0, to: t.inst.frets };
    },
    onCell(t, e, n, o) {
      o.audition(t.inst.midiAt(e, n), `${e}:${n}`);
    },
    onRibbon(t, e, n) {
      e.startsWith("pos") && (n.set("compare", { a: Number(e.slice(3)) }), n.refit());
    },
    panel(t, e) {
      let n = qs(t),
        o = t.state.compare;
      if (!n) return [b("p", { class: "udf-note" }, t.cagedWhyNot || "Comparison needs a five- or seven-note scale.")];
      let { A: s, B: i, cmp: a, i: r } = n,
        c = t.caged.length,
        d = s.rows.filter((h) => h.notes.length === 2).map((h) => Oe(t.inst, h.s).name),
        f = Rt(t, "nps"),
        p = t.key.size === 7,
        u = [
          b(
            "div",
            { class: "udf-legend" },
            b("span", { class: "udf-legend-item" }, ivPairMark("tone"), `in both (${a.shared.size})`),
            b("span", { class: "udf-legend-item" }, ivPairMark("colour"), `only CAGED (${a.onlyA.size})`),
            b("span", { class: "udf-legend-item" }, ivPairMark("other"), `only ${f} (${a.onlyB.size})`),
          ),
          b(
            "p",
            { class: "udf-insight" },
            p
              ? `Same notes, two ways to hold them. The ${s.shape} shape stays inside ${es(s)} frets by taking two notes on the ${jr(d)} string${d.length === 1 ? "" : "s"}; ${f} keeps three on every string and stretches over ${es(i)} frets instead. They share ${a.shared.size} of ${s.notes.length} notes.`
              : `For a pentatonic scale both systems put two notes on each string, so away from the nut the CAGED windows and the 2-per-string boxes are the same shapes${a.onlyA.size + a.onlyB.size === 0 ? " \u2014 as here" : ""}.`,
          ),
          b(
            "p",
            { class: "udf-note" },
            p
              ? "CAGED keeps the hand still around a chord you already know; 3NPS gives every string the same job, which suits fast, even picking. Neither is \u201Ccorrect\u201D."
              : "",
          ),
        ],
        m = [
          b(
            "div",
            { class: "udf-field" },
            b("div", { class: "udf-field-label" }, "CAGED window"),
            b(
              "div",
              { class: "udf-stepper" },
              K({
                k: "x-prev",
                title: "Previous CAGED window",
                icon: se.prev,
                disabled: r === 0,
                onClick: () => {
                  (e.set("compare", { a: r - 1 }), e.refit());
                },
              }),
              b(
                "span",
                { class: "udf-stepper-v", "aria-live": "polite" },
                b("span", { class: "udf-sw t-a" }),
                ` ${s.shape} shape `,
                b("small", null, `${s.minF}\u2013${s.maxF}`),
                "  \u2194  ",
                b("span", { class: "udf-sw t-b" }),
                ` from ${i.label} `,
                b("small", null, `${i.minF}\u2013${i.maxF}`),
              ),
              K({
                k: "x-next",
                title: "Next CAGED window",
                icon: se.next,
                disabled: r >= c - 1,
                onClick: () => {
                  (e.set("compare", { a: r + 1 }), e.refit());
                },
              }),
            ),
          ),
          b(
            "div",
            { class: "udf-row" },
            Ae({
              k: "c-view",
              label: "Comparison view",
              value: o.view,
              onChange: (h) => {
                (e.set("compare", { view: h }), e.refit());
              },
              options: [
                { value: "overlay", label: "Overlay" },
                { value: "stacked", label: "Stacked" },
              ],
            }),
            K({
              k: "x-hear",
              label: "Hear both",
              icon: se.play,
              onClick: () =>
                e.playSequence(
                  [...pi(s), ...pi(i)].map((h) => ({ midi: h.midi, id: h.id })),
                  { gap: 0.16 },
                ),
            }),
          ),
        ];
      return [b("div", { class: "udf-col" }, u), b("div", { class: "udf-col" }, m)];
    },
  },
  pi = (t) => [...t.notes].sort((e, n) => e.midi - n.midi);
function jr(t) {
  return t.length <= 1 ? t.join("") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`;
}
var mi = { neighbours: Ar, systems: Ir, modes: di };
function hi(t) {
  let e = t.state.compare.kind;
  return e === "systems" && t.cagedWhyNot ? "neighbours" : mi[e] ? e : "neighbours";
}
var Ct = (t) => mi[hi(t)],
  gi = {
    id: "compare",
    title: "Compare",
    question: "What\u2019s the difference?",
    scenes: (t, e) => (Ct(t).scenes ? Ct(t).scenes(t, e) : [Ct(t).scene(t, e)]),
    view: (t) => Ct(t).view(t),
    onCell: (t, e, n, o, s) => Ct(t).onCell?.(t, e, n, o, s),
    onString: (t, e, n) => Ct(t).onString?.(t, e, n),
    onRibbon: (t, e, n) => Ct(t).onRibbon?.(t, e, n),
    onEscape: (t, e) => Ct(t).onEscape?.(t, e),
    panel(t, e) {
      let n = hi(t),
        o = [
          { value: "neighbours", label: "Neighbours", title: "Two adjacent positions: what they share" },
          {
            value: "systems",
            label: "CAGED vs 3NPS",
            title: t.cagedWhyNot || "One CAGED window against the 3-per-string position that overlaps it most",
            disabled: !!t.cagedWhyNot,
          },
          { value: "modes", label: "Modes", title: "Parallel and relative modes: which notes move, which home moves" },
        ];
      return [
        b(
          "div",
          { class: "udf-subnav" },
          Ae({
            k: "c-kind",
            label: "What to compare",
            value: n,
            onChange: (s) => {
              (e.set("compare", { kind: s, a: null }), e.refit());
            },
            options: o,
          }),
        ),
        ...Ct(t).panel(t, e),
      ];
    },
  };
function Er(t) {
  return Qe(t.key, { sevenths: t.state.chords.sevenths });
}
function ns(t) {
  let e = Er(t);
  if (!e.length) return null;
  let n = t.state.chords,
    o = e[Math.min(n.deg, e.length - 1)],
    s = Vt(o, t.inst),
    i = (n.shape && s.find((a) => a.id === n.shape)) || null;
  return { list: e, chord: o, shapes: s, shape: i };
}
function zs(t) {
  let e = t.state.chords,
    n = Qe(t.key),
    sets = ivTriadSets(t.inst);
  if (!n.length || !sets.length) return null;
  let o = n[Math.min(e.deg, 6)],
    s = e.next !== null && e.next !== void 0 && e.next !== e.deg ? e.next : e.deg === 3 ? 4 : (e.deg + 3) % 7,
    i = n[s],
    a = sets.find((u) => u.id === e.set) || sets[0],
    r = a.strings,
    c = Gn(o, t.inst, r);
  if (!c.length) return null;
  let d = e.voicing;
  if (d == null || d >= c.length) {
    let u = 0;
    (c.forEach((m, h) => {
      Math.abs(m.center - 5) < Math.abs(c[u].center - 5) && (u = h);
    }),
      (d = u));
  }
  let f = c[d],
    p = Wo(f, i, t.inst, r);
  return { c1: o, c2: i, nextDeg: s, set: a, sets, strings: r, vs: c, vi: d, v1: f, lead: p, tri: n };
}
function Nr(t, e, n, o) {
  let s = t.state.labels,
    i = F(n.sp);
  return s === "blank"
    ? { label: "", sub: "" }
    : s === "degrees"
      ? { label: n.label, sub: "" }
      : { label: i, sub: n.label };
}
var bi = {
  id: "chords",
  title: "Chords",
  question: "What\u2019s in the chord?",
  scene(t, e) {
    let n = t.state.chords,
      { key: o, inst: s } = t,
      i = ns(t);
    if (!i) return He(t, "Chords need a seven-note scale");
    if (n.view === "voices") return Pr(t, e);
    let { chord: a, shapes: r, shape: c } = i,
      fbSt = window.IntervalFretboardState ? window.IntervalFretboardState.get() : null,
      fbRib = window.IVFbRibbon || null,
      voicingKeep = null,
      morphSemis = fbSt && fbSt.morphQual && { maj: [0, 4, 7], min: [0, 3, 7], dim: [0, 3, 6], aug: [0, 4, 8], maj7: [0, 4, 7, 11], "7": [0, 4, 7, 10], m7: [0, 3, 7, 10], m7b5: [0, 3, 6, 10], dim7: [0, 3, 6, 9] }[fbSt.morphQual],
      want7th = !!(fbSt && (fbSt.voicingFamily === "shell" || fbSt.voicingFamily === "drop2") && !n.sevenths && !morphSemis),
      chordSrc = want7th ? (Qe(o, { sevenths: !0 })[Math.min(n.deg, Math.max(0, o.size - 1))] || a) : a,
      d = He(t, `${chordSrc.symbol} chord tones in ${o.name()}`),
      f = new Set();
    if (fbSt && fbRib && ((fbSt.voicingFamily && fbSt.voicingFamily !== "triads") || (fbSt.inversion && fbSt.inversion !== "all"))) {
      let vs = fbRib.solveVoicingFamily(a.rootPc, fbSt.morphQual || chordSrc.quality, fbSt.voicingFamily || "triads", fbSt.inversion || "all", { open: s.tuning, frets: s.frets, minFret: s.minFret });
      voicingKeep = new Set();
      vs.slice(0, 6).forEach((v) => v.notes.forEach((x) => voicingKeep.add(`${x.s}:${x.f}`)));
    }
    const morphLabels = { 0: "R", 3: "♭3", 4: "3", 6: "♭5", 7: "5", 8: "♯5", 9: "𝄫7", 10: "♭7", 11: "7" };
    for (let p = 0; p < s.strings; p++)
      for (let u = s.minFret; u <= s.frets; u++) {
        let m = s.midiAt(p, u),
          pc = B(m, 12),
          h = chordSrc.byPc.get(pc);
        if (!h && morphSemis) {
          let sm = B(pc - a.rootPc, 12);
          if (morphSemis.includes(sm)) h = { pc, sp: sn(a.root, sm === 0 ? 0 : sm <= 4 ? 2 : sm <= 8 ? 4 : 6, sm), fn: sm === 0 ? "R" : sm <= 4 ? "3" : sm <= 8 ? "5" : "7", label: morphLabels[sm] || "•" };
        } else if (h && morphSemis && !morphSemis.includes(B(pc - a.rootPc, 12))) {
          h = null;
        }
        if (!h) continue;
        let w = pc === o.tonicPc,
          y = _e(t, p, u, { kind: w ? "tonic" : "note", shape: h.fn === "R" ? "diamond" : w ? "square" : void 0 });
        (Object.assign(y, Nr(t, y, h, chordSrc)),
          (y.title = `${Ge(m, h.sp)} \u2014 ${h.label === "R" ? "root" : h.label} of ${chordSrc.symbol}`),
          ((c && !c.notes.some((v) => v.s === p && v.f === u)) || (voicingKeep && !voicingKeep.has(`${p}:${u}`))) && (y.dim = !0),
          e.sounding.has(y.id) && (y.sounding = !0),
          d.notes.push(y),
          f.add(y.id));
      }
    const wantGhost = !!(fbSt && fbSt.ghostScale);
    return (
      // pc-uke-2 + FB3 Ghost scale: parent scale context or hollow dashed Ghost Scale rings beneath active chord tones
      (n.context || wantGhost) && d.notes.unshift(...St(t, { exclude: f, showLabels: !0 }).map((x) => (wantGhost ? ((x.kind = "ghost"), x) : ((x.mini = !0), x)))),
      c && (d.regions = c.notes.map((p) => ({ id: `sh${p.s}`, s: p.s, from: p.f, to: p.f, tone: "focus" }))),
      (d.ribbons = r.map((p, u) => ({
        id: `shape:${p.id}`,
        from: p.minF,
        to: p.minF,
        chip: !0,
        shapeChip: !0,
        label: p.name,
        title: `${p.name} shape, frets ${p.minF}\u2013${p.maxF}`,
        tone: c && c.id === p.id ? "focus" : "none",
        active: c && c.id === p.id,
        row: 0,
      }))),
      c && d.ribbons.push({ id: "shapebar", from: c.minF, to: c.maxF, tone: "focus", active: !0, row: 1 }),
      d
    );
  },
  insets(t, e) {
    let n = t.state.chords;
    if (n.view === "voices") return [];
    let o = ns(t);
    if (!o || !o.shape) return [];
    let { shape: s, chord: i } = o,
      a = t.inst,
      r = Ko(s.notes, a),
      c = s.notes.filter((w) => w.f > a.minFret),
      d = c.length ? Math.min(...c.map((w) => w.f)) : 1,
      f = d <= 3 ? 0 : d,
      p = Math.max(f + 4, s.maxF),
      u = He(t, `${i.symbol}, ${s.name} shape, as a chord box`),
      h = globalThis.matchMedia?.("(pointer: coarse)").matches || globalThis.innerWidth < 560 ? 44 : 32;
    // The gutter prints × and ○. Include those strings in the spoken grip
    // even when no stop on the board can carry their role.
    const byString = new Map(s.notes.map(note => [note.s, note]));
    u.label += ". " + r.marks.map((mark, index) => {
      const string = `String ${a.strings - index}`, note = byString.get(index);
      if (!note) return string + " muted";
      const pc = B(note.midi, 12), tone = i.byPc.get(pc);
      const where = mark === "open" ? "open" : `fret ${note.f}`;
      const finger = n.boxLabel === "finger" && r.fingers.get(index);
      return `${string} ${where}, ${F(tone.sp)}, ${tone.fn === "R" ? "chord root" : tone.label}${pc === t.key.tonicPc ? ", home" : ""}${finger ? ", finger " + finger : ""}`;
    }).join(". ");
    Object.assign(u, {
      orientation: "v",
      leftHanded: t.state.leftHanded,
      neck: { from: f, to: p },
      fixedFw: h,
      stringSpacing: h,
      stringMarks: r.marks.map((w, y) => (w ? { s: y, kind: w } : null)).filter(Boolean),
      barres: r.barre ? [{ id: "b", f: r.barre.f, s1: r.barre.s1, s2: r.barre.s2 }] : [],
      ribbons: [],
    });
    for (let w of c) {
      let pc = B(w.midi, 12), y = i.byPc.get(pc), home = pc === t.key.tonicPc,
        v = _e(t, w.s, w.f, { kind: home ? "tonic" : "note", shape: y.fn === "R" ? "diamond" : home ? "square" : void 0 });
      ((v.label = n.boxLabel === "fn" ? y.label : String(r.fingers.get(w.s) ?? "")),
        (v.sub = ""),
        e.sounding.has(v.id) && (v.sounding = !0),
        u.notes.push(v));
    }
    return [{ id: "chordbox", scene: u }];
  },
  view(t) {
    if (t.state.chords.view === "voices") {
      let o = zs(t);
      if (!o) return { from: 0, to: t.inst.frets };
      let s = [...o.v1.notes, ...o.lead.to.notes].map((i) => i.f);
      return { from: Math.max(0, Math.min(...s) - 1.5), to: Math.max(...s) + 1.5 };
    }
    let n = ns(t);
    return n?.shape ? { from: Math.max(0, n.shape.minF - 1), to: n.shape.maxF + 1 } : { from: 0, to: t.inst.frets };
  },
  onCell(t, e, n, o) {
    let m = t.inst.midiAt(e, n);
    (o.audition(m, `${e}:${n}`), window.IVFbRibbon && window.IVFbRibbon.showDualRole(m));
  },
  onRibbon(t, e, n) {
    if (!e.startsWith("shape:")) return;
    let o = e.slice(6);
    (n.set("chords", { shape: t.state.chords.shape === o ? null : o }), n.refit());
  },
  panel(t, e) {
    let n = t.state.chords,
      { key: o } = t,
      s = ns(t);
    if (!s) {
      let u = o.scale.id === "majorPentatonic" ? "major" : o.scale.id === "minorPentatonic" ? "minor" : null;
      return [
        b(
          "div",
          { class: "udf-col" },
          b(
            "p",
            { class: "udf-insight" },
            `Chords here are built by stacking every other scale note, which needs a seven-note scale. ${o.name()} has ${o.size}.`,
          ),
          u
            ? K({
                k: "ch-parent",
                label: `Use ${F(o.tonic)} ${ve[u].name.toLowerCase()} instead`,
                onClick: () => e.setKey(o.tonic, u),
              })
            : null,
        ),
      ];
    }
    let i = [],
      a = [],
      r = (u, m, h, w = s.list) =>
        b(
          "div",
          { class: "udf-chips udf-chordchips", role: "radiogroup" },
          w.map((y) =>
            b(
              "button",
              {
                type: "button",
                role: "radio",
                "aria-checked": String(y.degree === m),
                class: `udf-chip${y.degree === m ? " is-on" : ""}`,
                "data-k": `${u}-${y.degree}`,
                onclick: () => h(y.degree),
              },
              b("span", { class: "udf-chip-main" }, y.roman),
              b("span", { class: "udf-chip-sub" }, y.symbol),
            ),
          ),
        );
    if (
      (a.push(
        b(
          "div",
          { class: "udf-row" },
          Ae({
            k: "ch-view",
            label: "Chord view",
            value: n.view,
            onChange: (u) => {
              (e.set("chords", { view: u }), e.refit());
            },
            options: [
              { value: "tones", label: "Chord tones" },
              { value: "voices", label: "Voice leading" },
            ],
          }),
        ),
      ),
      n.view === "voices")
    )
      return Lr(t, e, r, i, a);
    let { chord: c, shapes: d, shape: f } = s;
    a.push(
      b(
        "div",
        { class: "udf-field" },
        b("div", { class: "udf-field-label" }, `Chords of ${o.name()}`),
        r("ch-deg", n.deg, (u) => {
          (e.set("chords", { deg: u, shape: null }), e.refit());
        }),
        b(
          "div",
          { class: "udf-row" },
          Ae({
            k: "ch-7",
            label: "Chord size",
            value: n.sevenths,
            onChange: (u) => e.set("chords", { sevenths: u, shape: null }),
            options: [
              { value: !1, label: "Triads" },
              { value: !0, label: "Sevenths" },
            ],
          }),
          K({
            k: "ch-ctx",
            label: "Scale context",
            pressed: n.context,
            onClick: () => e.set("chords", { context: !n.context }),
          }),
        ),
      ),
    );
    let p = c.tones.map((u) => `${F(u.sp)} (${u.label === "R" ? "root" : u.label})`).join(" \xB7 ");
    if (
      (i.push(
        b(
          "div",
          { class: "udf-readout", "data-home-pc": o.tonicPc },
          b(
            "div",
            { class: "udf-readout-main" },
            b("span", { class: "udf-chipnote" }, c.symbol),
            b("span", null, ` ${c.roman} of ${o.name()}`),
          ),
          b("div", { class: "udf-legend-row" }, b("span", { class: "udf-key-sym is-diamond" }), b("span", null, p)),
          b(
            "div",
            { class: "udf-row" },
            K({
              k: "ch-hear",
              label: f ? "Strum the shape" : "Arpeggio",
              icon: se.play,
              cls: "is-primary",
              onClick: () => Rr(t, e, c, f),
            }),
          ),
        ),
        b(
          "p",
          { class: "udf-note" },
          `Stacking thirds from ${F(c.root)} picks every other note of the scale. Diamonds mark the chord root${c.rootPc === o.tonicPc ? ", which is also home in this key" : ""}.`,
        ),
      ),
      d.length)
    ) {
      let u = f ? d.indexOf(f) : -1;
      if (
        (a.push(
          b(
            "div",
            { class: "udf-field" },
            b("div", { class: "udf-field-label" }, `${ivShapeLabel(t.inst)} shapes`),
            b(
              "div",
              { class: "udf-stepper" },
              K({
                k: "ch-sprev",
                title: "Previous shape",
                icon: se.prev,
                onClick: () => {
                  (e.set("chords", { shape: u > 0 ? d[u - 1].id : u === 0 ? null : d[d.length - 1].id }), e.refit());
                },
              }),
              b(
                "span",
                { class: "udf-stepper-v" },
                f ? `${f.name} shape \xB7 frets ${f.minF}\u2013${f.maxF}` : "Whole neck",
              ),
              K({
                k: "ch-snext",
                title: "Next shape",
                icon: se.next,
                onClick: () => {
                  (e.set("chords", { shape: u < d.length - 1 ? d[u + 1].id : null }), e.refit());
                },
              }),
            ),
          ),
        ),
        f)
      ) {
        i.push(
          b(
            "div",
            { class: "udf-boxcard" },
            b("div", { class: "udf-inset", "data-inset": "chordbox" }),
            b(
              "div",
              { class: "udf-boxcard-text" },
              b("div", { class: "udf-field-label" }, `${c.symbol} \xB7 ${f.name} shape`),
              Ae({
                k: "ch-boxlabel",
                label: "Chord box labels",
                small: !0,
                value: n.boxLabel,
                onChange: (h) => e.set("chords", { boxLabel: h }),
                options: [
                  { value: "finger", label: "Fingers" },
                  { value: "fn", label: "Tones" },
                ],
              }),
              b(
                "p",
                { class: "udf-note" },
                "One common fingering, offered as a suggestion. \xD7 muted, \u25CB open, bar = one finger across strings.",
              ),
            ),
          ),
        );
        let m = Fr(t, f);
        m &&
          i.push(
            b(
              "div",
              { class: "udf-row udf-linkrow" },
              b(
                "span",
                { class: "udf-note" },
                `Every note of this shape sits inside the ${m.p.shape}-shape position of ${o.name()}.`,
              ),
              K({
                k: "ch-scale",
                label: "See the scale around it",
                cls: "is-link",
                onClick: () => e.goPosition("caged", m.i),
              }),
            ),
          );
      } else
        i.push(
          b(
            "p",
            { class: "udf-note" },
            `Tap a shape letter above the neck (${ivShapeOrder(t.inst).join(" ")}) to see it as a chord box. The five shapes overlap and repeat up the neck.`,
          ),
        );
    } else
      a.push(
        b(
          "p",
          { class: "udf-note" },
          c.quality === "dim" || c.quality === "aug"
            ? `${ivShapeLabel(t.inst)} shapes are offered for major and minor triads.`
            : `${ivShapeLabel(t.inst)} shapes are offered in standard guitar and ukulele tunings.`,
        ),
      );
    return [b("div", { class: "udf-col" }, i), b("div", { class: "udf-col" }, a)];
  },
};
function Fr(t, e) {
  let n = null;
  return (
    t.caged.forEach((o, s) => {
      if (!e.notes.every((a) => o.ids.has(`${a.s}:${a.f}`))) return;
      let i = Math.abs(o.minF - e.minF);
      (!n || i < n.d) && (n = { p: o, i: s, d: i });
    }),
    n
  );
}
function Pr(t, e) {
  let n = zs(t),
    o = He(t, "Voice leading");
  if (!n) return o;
  let { v1: s, lead: i, c1: a, c2: r } = n;
  ((o.label = `${a.symbol} to ${r.symbol}, voice by voice`), (o.isolate = new Set(n.strings)));
  let c = (f, p, u, m) => {
      let h = p.tones.find((v) => v.fn === f.fn),
        w = _e(t, f.s, f.f, { kind: "note", tone: u === "ab" ? void 0 : u, pair: u, shape: f.fn === "R" ? "diamond" : void 0 }),
        y = t.state.labels;
      return (
        (w.label = y === "blank" ? "" : y === "degrees" ? h.label : F(h.sp)),
        (w.sub = y === "degrees" || y === "blank" ? "" : (m ?? h.label)),
        e.sounding.has(w.id) && (w.sounding = !0),
        w
      );
    },
    d = new Map();
  (s.notes.forEach((f) => d.set(`${f.s}:${f.f}`, c(f, a, "a"))),
    i.to.notes.forEach((f, p) => {
      let u = `${f.s}:${f.f}`;
      if (d.has(u)) {
        let m = s.notes[p],
          h = a.tones.find((y) => y.fn === m.fn).label,
          w = r.tones.find((y) => y.fn === f.fn).label;
        d.set(u, c(f, r, "ab", `${h}\u2192${w}`));
      } else d.set(u, c(f, r, "b"));
    }),
    (o.notes = [...d.values()]));
  /* neck first v5: the key names the compared marks (it listed the moving notes as "chord tone") */
  o.legend = { root: "chord root", colour: `in ${a.symbol} only: it moves`, other: `in ${r.symbol} only: it lands`, tone: "in both: it stays" };
  for (let f of i.moves)
    f.semis &&
      (o.links.push({ id: `v${f.s}`, kind: "voice", a: f.from, b: f.to, curve: !0, arrow: !0 }),
      o.badges.push({
        id: `vb${f.s}`,
        between: [f.from, f.to],
        nudge: [0, -(Math.abs(f.to.f - f.from.f) > 2 ? 30 : 27)],
        text: `${f.semis > 0 ? "+" : "\u2212"}${Math.abs(f.semis)}`,
        tone: "voice",
      }));
  return o;
}
function Lr(t, e, n, o, s) {
  let i = t.state.chords,
    a = zs(t);
  if (!a)
    return (
      o.push(b("p", { class: "udf-note" }, "Voice leading on string sets needs a six- or seven-string instrument.")),
      [b("div", { class: "udf-col" }, o), b("div", { class: "udf-col" }, s)]
    );
  let { c1: r, c2: c, v1: d, lead: f, vs: p, vi: u, set: m } = a;
  s.push(
    b(
      "div",
      { class: "udf-field" },
      b("div", { class: "udf-field-label" }, "From"),
      n(
        "vl-from",
        i.deg,
        (y) => {
          (e.set("chords", { deg: y, voicing: null, next: i.next === y ? null : i.next }), e.refit());
        },
        a.tri,
      ),
    ),
    b(
      "div",
      { class: "udf-field" },
      b("div", { class: "udf-field-label" }, "To"),
      n(
        "vl-to",
        a.nextDeg,
        (y) => {
          (e.set("chords", { next: y }), e.refit());
        },
        a.tri.filter((y) => y.degree !== i.deg),
      ),
    ),
    b(
      "div",
      { class: "udf-field" },
      b("div", { class: "udf-field-label" }, "Strings"),
      Ae({
        k: "vl-set",
        label: "String set",
        value: m.id,
        onChange: (y) => {
          (e.set("chords", { set: y, voicing: null }), e.refit());
        },
        options: (a.sets || Vn).map((y) => ({ value: y.id, label: y.id.split("").join("\xB7") })),
      }),
    ),
    b(
      "div",
      { class: "udf-field" },
      b("div", { class: "udf-field-label" }, `${r.symbol} voicing`),
      b(
        "div",
        { class: "udf-stepper" },
        K({
          k: "vl-prev",
          title: "Lower voicing",
          icon: se.prev,
          disabled: u === 0,
          onClick: () => {
            (e.set("chords", { voicing: u - 1 }), e.refit());
          },
        }),
        b("span", { class: "udf-stepper-v" }, `${d.inversion} \xB7 frets ${d.notes.map((y) => y.f).join("-")}`),
        K({
          k: "vl-next",
          title: "Higher voicing",
          icon: se.next,
          disabled: u >= p.length - 1,
          onClick: () => {
            (e.set("chords", { voicing: u + 1 }), e.refit());
          },
        }),
      ),
    ),
  );
  let h = (y) => {
      let v = r.tones.find((T) => T.fn === y.from.fn),
        $ = c.tones.find((T) => T.fn === y.to.fn),
        x = F(v.sp),
        k = F($.sp);
      return y.semis === 0
        ? b(
            "li",
            null,
            b("strong", null, x),
            ` stays: ${v.label === "R" ? "root" : v.label} of ${r.symbol} becomes ${$.label === "R" ? "the root" : $.label} of ${c.symbol}`,
          )
        : b(
            "li",
            null,
            b("strong", null, `${x} \u2192 ${k}`),
            ` ${y.semis > 0 ? "up" : "down"} ${Math.abs(y.semis)} fret${Math.abs(y.semis) > 1 ? "s" : ""} (${v.label === "R" ? "R" : v.label} \u2192 ${$.label === "R" ? "R" : $.label})`,
          );
    },
    w = f.moves.filter((y) => y.semis === 0).length;
  return (
    o.push(
      b(
        "p",
        { class: "udf-insight" },
        `${r.symbol} \u2192 ${c.symbol} (${r.roman} \u2192 ${c.roman}): ${f.cost} fret${f.cost === 1 ? "" : "s"} of total movement${w ? `, ${w} common tone${w > 1 ? "s" : ""} held` : ""}. Each voice stays on its own string and takes the shortest path.`,
      ),
      b("ul", { class: "udf-hints udf-moves" }, f.moves.map(h)),
      b(
        "div",
        { class: "udf-row" },
        K({ k: "vl-play", label: "Play both", icon: se.play, cls: "is-primary", onClick: () => Or(t, e, d, f.to) }),
        K({
          k: "vl-continue",
          label: `Continue from ${c.symbol}`,
          title: "Make the second chord the new starting point",
          onClick: () => {
            let v = Gn(c, t.inst, a.strings).findIndex(($) => $.notes.every((x, k) => x.f === f.to.notes[k].f));
            (e.set("chords", { deg: a.nextDeg, voicing: v, next: null }), e.refit());
          },
        }),
      ),
      b(
        "p",
        { class: "udf-note" },
        /* neck first v5: the words describe the marks this view draws (marker table, two shapes compared); the old
           line named ochre and blue cards that one light v1 retired */
        `Filled hexagon: in ${r.symbol} only, the note that moves. Outlined: in ${c.symbol} only, where it lands. A plain mark is in both and stays. Arrows and numbers give each voice's move in frets (semitones).`,
      ),
    ),
    [b("div", { class: "udf-col" }, o), b("div", { class: "udf-col" }, s)]
  );
}
function Rr(t, e, n, o) {
  let s = t.inst,
    i;
  if (o)
    i = o.notes
      .slice()
      .sort((a, r) => a.s - r.s)
      .map((a, r) => ({ midi: a.midi, id: `${a.s}:${a.f}`, t: r * 0.045, dur: 1.6 }));
  else {
    let r = [];
    for (let c of n.tones) {
      let d = null;
      for (let f = 0; f < s.strings; f++)
        for (let p = s.minFret; p <= s.frets; p++) {
          if (B(s.midiAt(f, p), 12) !== c.pc) continue;
          let u = s.midiAt(f, p);
          if (r.length && u <= r[r.length - 1].midi) continue;
          let m = Math.abs(p - 5) + f * 0.1 + (r.length ? (u - r[r.length - 1].midi) * 0.3 : 0);
          (!d || m < d.cost) && (d = { s: f, f: p, m: u, cost: m });
        }
      d && r.push({ midi: d.m, id: `${d.s}:${d.f}` });
    }
    i = [...r, { ...r[0], midi: r[0].midi + 12, id: null }].map((c, d) => ({ ...c, t: d * 0.28, dur: 0.9 }));
  }
  e.playEvents(i);
}
function Or(t, e, n, o) {
  let s = [];
  (n.notes.forEach((i, a) => s.push({ midi: i.midi, id: `${i.s}:${i.f}`, t: a * 0.05, dur: 1.2 })),
    o.notes.forEach((i, a) => s.push({ midi: i.midi, id: `${i.s}:${i.f}`, t: 1.25 + a * 0.05, dur: 1.4 })),
    e.playEvents(s));
}
var Mn = { map: Bs, build: ii, compare: gi, chords: bi },
  Br = ["map", "build", "compare", "chords"],
  Dr = {
    map: '<svg viewBox="0 0 24 24"><path d="M3 7h18M3 12h18M3 17h18" stroke="currentColor" stroke-width="1.2" opacity=".55"/><circle cx="7" cy="7" r="2" fill="currentColor"/><rect x="11" y="10" width="4" height="4" rx="1" fill="currentColor"/><circle cx="17" cy="17" r="2" fill="currentColor"/><circle cx="6" cy="17" r="2" fill="currentColor"/></svg>',
    build:
      '<svg viewBox="0 0 24 24"><rect x="3" y="15" width="8" height="4" rx="2" fill="currentColor"/><rect x="7" y="10" width="8" height="4" rx="2" fill="currentColor" opacity=".75"/><rect x="12" y="5" width="8" height="4" rx="2" fill="currentColor" opacity=".5"/></svg>',
    compare:
      '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="11" height="12" rx="3" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="10" y="6" width="11" height="12" rx="3" fill="currentColor" opacity=".35"/></svg>',
    modes:
      '<svg viewBox="0 0 24 24"><path d="M3 12h18" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M5 9v6M9 9v6M13 9v6M17 9v6" stroke="currentColor" stroke-width="1.1" opacity=".5"/><rect x="11" y="6" width="5" height="12" rx="2.5" fill="currentColor"/></svg>',
    chords:
      '<svg viewBox="0 0 24 24"><path d="M12 4l3.5 3.5L12 11 8.5 7.5z" fill="currentColor"/><circle cx="7" cy="16" r="3" fill="currentColor" opacity=".7"/><circle cx="17" cy="16" r="3" fill="currentColor" opacity=".45"/></svg>',
    octaves:
      '<svg viewBox="0 0 24 24"><circle cx="7" cy="17" r="3.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="17" cy="7" r="3.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-dasharray="2.4 2"/><path d="M9.4 14.6l5.2-5.2" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2.2"/></svg>',
  };
function Ws(t, e = {}) {
  let n = e.persist === !1 ? structuredClone(Jt) : Ho(),
    o = Ms(Ks(n, e.state || {})),
    s = Oo(o),
    i = e.audio || ks(),
    a = { sounding: new Set(), marks: [], feedback: null, railOffset: null, auto: null },
    r = b("div", { class: "udf" }),
    c = b("nav", { class: "udf-tabs", "aria-label": "Experiences" }),
    d = b("div"),
    f = b("div", { class: "udf-actions" }),
    p = b("button", { type: "button", class: "udf-keybtn", "data-k": "keybtn", "aria-haspopup": "dialog" }),
    u = b("button", {
      type: "button",
      class: "udf-keybtn udf-keybtn-head",
      "data-k": "keybtn-head",
      "aria-haspopup": "dialog",
    }),
    m = b(
      "header",
      { class: "udf-head" },
      b(
        "div",
        { class: "udf-brand" },
        b("span", {
          class: "udf-mark",
          "aria-hidden": "true",
          html: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M3 9.5h18M3 14.5h18" stroke="currentColor" stroke-width="1"/><path d="M9 5v14M15 5v14" stroke="currentColor" stroke-width="1" opacity=".55"/><rect x="7.4" y="7.7" width="3.2" height="3.2" rx=".8" fill="var(--udf-tonic)"/><circle cx="15" cy="12" r="1.8" fill="currentColor"/></svg>',
        }),
        b("span", { class: "udf-brand-t" }, e.title || "Fretboard"),
      ),
      u,
      c,
      f,
    ),
    h = b("div", { class: "udf-labels" }),
    w = b("div", { class: "udf-ctx" }, p, h),
    y = b("div", { class: "udf-boards" }),
    v = b(
      "div",
      { class: "udf-zoom", role: "group", "aria-label": "View" },
      K({
        k: "present",
        title: "Present: large diagram for a projector or shared screen (Esc to exit)",
        icon: se.present,
        onClick: () => Pe(!s.get().present),
      }),
      K({ k: "z-out", title: "Zoom out", icon: se.minus, onClick: () => V[0]?.zoomBy(1 / 1.25) }),
      K({ k: "z-fit", title: "Fit to the current focus", icon: se.fit, onClick: () => Fe(!0) }),
      K({ k: "z-in", title: "Zoom in", icon: se.plus, onClick: () => V[0]?.zoomBy(1.25) }),
    ),
    $ = b(
      "details",
      { class: "udf-textview" },
      b("summary", null, "Describe this diagram"),
      b("div", { class: "udf-textview-body" }),
    ),
    x = b("div", { class: "udf-presentbar" }),
    k = b(
      "section",
      { class: "udf-stage", "aria-label": "Diagram" },
      x,
      y,
      b("div", { class: "udf-stage-foot" }, $, v),
    ),
    T = b("h2", { class: "udf-q" }),
    C = b("div", { class: "udf-panel-labels" }),
    L = b("div", { class: "udf-panel-body" }),
    _ = b("aside", { class: "udf-panel", "aria-label": "Controls and explanation" }, C, T, L),
    q = b("main", { class: "udf-main" }, k, _),
    ee = b("div", { class: "udf-sr", "aria-live": "polite" }),
    Q = b("dialog", { class: "udf-sheet", "aria-label": "Key and scale" }),
    D = b("dialog", { class: "udf-sheet", "aria-label": "Settings" });
  (r.append(m, w, q, ee, Q, D), t.appendChild(r), Vo(r));
  let V = [],
    ce = {
      onCell: (I, R, S) => re().onCell?.(U(), I, R, J, S),
      onString: (I) => re().onString?.(U(), I, J),
      onRibbon: (I) => re().onRibbon?.(U(), I, J),
      onEscape: () => re().onEscape?.(U(), J),
      onResize: () => st(),
    };
  function Ee(I) {
    for (; V.length < I; ) {
      let R = b("div", { class: "udf-boardwrap" }),
        S = b("div", { class: "udf-caption", hidden: !0 });
      (R.appendChild(S), y.appendChild(R));
      let j = tt(R, ce);
      ((j.__wrap = R), (j.__cap = S), V.length && V[0].link(j), V.push(j));
    }
    for (; V.length > I; ) {
      let R = V.pop();
      (R.destroy(), R.__wrap.remove(), V[0].unlinkAll());
    }
    y.dataset.count = String(I);
  }
  let U = () => Es(s.get()),
    re = () => Mn[s.get().mode] || Bs,
    J = {
      set: (I, R) => s.set(I, R),
      refit: () => requestAnimationFrame(() => Fe(!0)),
      announce: (I) => {
        ((ee.textContent = ""), requestAnimationFrame(() => (ee.textContent = I)));
      },
      audition(I, R) {
        if (window.IntervalFeel?.pressed?.([].concat(I))) return;
        let q = s.get().sound;
        (q && i.play(I),
          R && (q ? setTimeout(() => nt(R), (window.IntervalFeel?.audioLatency(i.context) || 0) * 1e3) : nt(R)));
      },
      playSequence(I, { gap: R, keepAuto: S } = {}) {
        S || Ie();
        let j = s.get(),
          H = R ?? 0.24 / (j.mode === "build" ? j.build.speed : 1),
          X = I.map((ie, me) => ({ ...ie, t: me * H, dur: H * 1.6 }));
        i.sequence(X, {
          muted: !j.sound,
          onStep: (ie) => {
            ((a.sounding = new Set([ie.id])), Le());
          },
          onDone: () => {
            ((a.sounding = new Set()), Le());
          },
        });
      },
      playEvents(I) {
        Ie();
        let R = s.get();
        i.sequence(
          I.map((S) => ({ ...S, dur: S.dur ?? 0.5 })),
          {
            muted: !R.sound,
            onStep: (S) => {
              S.id &&
                ((a.sounding = new Set([...a.sounding, S.id])),
                Le(),
                setTimeout(
                  () => {
                    (a.sounding.delete(S.id), Le());
                  },
                  Math.max(260, (S.dur ?? 0.5) * 600),
                ));
            },
            onDone: () => {
              ((a.sounding = new Set()), Le());
            },
          },
        );
      },
      setKey: (I, R) => A(I, R),
      stopAll() {
        (i.stop(), Ie(), (a.sounding = new Set()), jt());
      },
      mark(I, R, S) {
        let j = { id: `m${Math.random().toString(36).slice(2, 8)}`, lens: I, s: R, f: S, kind: "miss" };
        (a.marks.push(j),
          Le(),
          setTimeout(() => {
            ((a.marks = a.marks.filter((H) => H !== j)), Le());
          }, 900));
      },
      feedback(I) {
        ((a.feedback = I), ye());
      },
      lastFeedback: () => a.feedback,
      setStart(I, { keepSummary: R } = {}) {
        Ie();
        let S = s.get(),
          H = U().inst.strings;
        ((a.feedback = null),
          s.set("build", {
            start: I,
            reg: null,
            step: R || S.build.step === H + 1 ? H + 1 : S.build.mode === "predict" ? 1 : 0,
            found: [],
            misses: 0,
            hint: 0,
          }),
          J.refit());
      },
      setBuildMode(I) {
        (Ie(), (a.feedback = null));
        let R = s.get().build;
        s.set("build", { mode: I, step: I === "predict" ? 1 : Math.max(0, R.step), found: [], misses: 0, hint: 0 });
      },
      goStep(I) {
        let R = U(),
          S = R.inst.strings,
          j = s.get().build,
          H = Math.max(0, Math.min(S + 1, I));
        if (
          ((a.feedback = null),
          s.set("build", { step: H, found: [], misses: 0, hint: 0 }),
          H !== j.step + 1 && Ie(),
          j.mode === "watch" && H >= 1 && H <= S && H > j.step)
        ) {
          let X = _s(R);
          X &&
            J.playSequence(
              X.rows[H - 1].notes.map((ie) => ({ midi: ie.midi, id: ie.id })),
              { gap: 0.2, keepAuto: !0 },
            );
        }
      },
      isAuto: () => !!a.auto,
      toggleAuto() {
        if (a.auto) return (Ie(), ye());
        let I = U().inst.strings;
        s.get().build.step >= I + 1 && s.set("build", { step: 0 });
        let R = () => {
          let S = s.get().build;
          if (S.step >= I + 1) return (Ie(), ye());
          ((a.auto = setTimeout(R, 2600 / S.speed)), J.goStep(S.step + 1));
        };
        ((a.auto = setTimeout(R, 150)), ye());
      },
      rebuild() {
        (Ie(), (a.feedback = null), s.set("build", { mode: "predict", step: 1, found: [], misses: 0, hint: 0 }));
      },
      goCompare(I) {
        let R = U(),
          S = R.positions.findIndex((j) => j.startMidi === I.startMidi);
        (S < 0 && (S = R.positions.findIndex((j) => j.startDegree === I.startDegree)),
          (location.hash = "#/fretboard/boxes?mode=join"));
      },
      goBuild(I) {
        (I.system === "caged"
          ? (s.set("build", { at: U().caged.indexOf(I), step: 0, found: [], misses: 0 }), s.set({ system: "caged" }))
          : s.set("build", { start: I.startDegree, reg: I.startMidi, step: 0, found: [], misses: 0, hint: 0 }),
          he("build"));
      },
      goPosition(I, R) {
        location.hash = `#/fretboard/shapes?sys=${I === "nps" ? "nps" : "caged"}`;
      },
      goSystems(I) {
        location.hash = "#/fretboard/boxes?mode=stack";
      },
    };
  function Pe(I) {
    (s.set({ present: I }), requestAnimationFrame(() => Fe(!1)));
  }
  r.addEventListener("keydown", (I) => {
    !s.get().present ||
      I.target.closest?.("dialog, .udf-scroller") ||
      (I.key === "Escape"
        ? Pe(!1)
        : (I.key === "ArrowRight" || I.key === "ArrowLeft") &&
          re().step &&
          (I.preventDefault(), re().step(U(), J, I.key === "ArrowRight" ? 1 : -1)));
  });
  function Ie() {
    (a.auto && clearTimeout(a.auto), (a.auto = null));
  }
  function nt(I) {
    ((a.sounding = new Set([...a.sounding, I])),
      Le(),
      setTimeout(() => {
        (a.sounding.delete(I), Le());
      }, 520));
  }
  function he(I) {
    (I === "octaves"
      ? (s.get().map.sel || s.set("map", { sel: Os(U()) }), (I = "map"))
      : I === "modes" && (s.set("compare", { kind: "modes" }), (I = "compare")),
      Mn[I] &&
        (i.stop(),
        Ie(),
        (a.feedback = null),
        (a.sounding = new Set()),
        s.set({ mode: I }),
        (kt = null),
        requestAnimationFrame(() => Fe(!0))));
  }
  let kt = null,
    lt = null;
  function Fe(I) {
    if (!V[0]) return;
    let R = window.ivLand(re().view?.(U()) || { from: 0, to: U().inst.frets }, U().inst.frets);
    (V[0].fitRange(R, { animate: I && kt !== null }), (kt = R));
  }
  function st() {
    (clearTimeout(lt), (lt = setTimeout(() => Fe(!1), 120)));
  }
  function Le() {
    let I = U(),
      R = re(),
      S = R.scenes ? R.scenes(I, a) : [R.scene(I, a)];
    // marker table v1: Map and Chords say what their marks mean, one line under the neck, only what's on it
    {
      const nm = I.key?.name?.() || "",
        ton = nm.split(" ")[0],
        LW = {
          map: { terms: { tone: "scale" }, home: ton ? `${ton}, home` : "home", tone: nm ? `in ${nm}` : "in the scale", rest: nm ? `rest of ${nm}` : "rest of the scale" },
          chords: {
            root: "chord root",
            home: ton ? `${ton}, home` : "home",
            tone: "chord tone",
            scale: "same chord, outside this shape",
            terms: { scale: "chord-tone" },
            rest: nm ? `rest of ${nm}` : "rest of the scale",
            passing: nm ? `rest of ${nm}` : "rest of the scale",
          },
        }[R.id];
      for (const j of S) j.legend ||= LW;
    }
    if (I.state.present) {
      let j = (window.innerHeight - 150) / S.length / (I.inst.strings + 1.8);
      for (let H of S)
        Object.assign(H, { present: !0, stringSpacing: H.stringSpacing || Math.round(Math.max(52, Math.min(100, j))) });
    }
    (Ee(S.length),
      (y.dataset.orient = I.state.orientation),
      S.forEach((j, H) => {
        if (!j.question && S.length===1 && ["map","chords","build"].includes(R.id)) {
          if (j.activeString!=null || j.isolate?.size===1) j.study="lane";
          else if (R.id!=="build" && !j.isolate?.size) j.study="hand";
        }
        V[H].update(j);
        let X = V[H].__cap;
        j.caption
          ? ((X.hidden = !1),
            X.replaceChildren(
              ...[
                j.caption.tone ? b("span", { class: `udf-sw t-${j.caption.tone}` }) : null,
                b("span", { class: "udf-caption-t" }, j.caption.text),
                j.caption.sub ? b("span", { class: "udf-caption-s" }, j.caption.sub) : null,
              ].filter(Boolean),
            ))
          : (X.hidden = !0);
      }),
      $t(),
      ct(S));
  }
  let Ze = new Map();
  function $t() {
    let I = re(),
      R = I.insets ? I.insets(U(), a) : [],
      S = new Set(R.map((j) => j.id));
    for (let [j, H] of Ze) S.has(j) || (H.destroy(), Ze.delete(j));
    for (let { id: j, scene: H } of R) {
      let X = L.querySelector(`[data-inset="${j}"]`);
      if (!X) continue;
      let ie = Ze.get(j);
      (ie
        ? ie.el.parentNode !== X && X.appendChild(ie.el)
        : ((ie = tt(X, { onCell: (me, Me, Te) => re().onCell?.(U(), me, Me, J, Te) })), Ze.set(j, ie)),
        ie.update(H));
    }
  }
  function ct(I) {
    if (!$.open) return;
    let R = U(),
      S = $.querySelector(".udf-textview-body"),
      j = I.map((H) => {
        let X = [];
        for (let ie = R.inst.strings - 1; ie >= 0; ie--) {
          let me = H.notes.filter((Te) => Te.s === ie && Te.kind !== "ghost").sort((Te, ot) => Te.f - ot.f);
          if (!me.length) continue;
          let Me = Oe(R.inst, ie);
          X.push(
            b(
              "li",
              null,
              b("strong", null, `${Me.name} string (${Me.number})`),
              ": ",
              me
                .map(
                  (Te) =>
                    `${Ge(Te.midi, R.key.spell(Te.midi).sp)} at ${Te.f === 0 ? "open" : Te.f}${Te.kind === "tonic" ? " (tonic)" : ""}${(Te.pair ?? Te.tone) === "ab" ? " (shared)" : (Te.pair ?? Te.tone) === "a" ? " (first)" : (Te.pair ?? Te.tone) === "b" ? " (second)" : ""}`,
                )
                .join(", "),
            ),
          );
        }
        return b("div", null, b("p", { class: "udf-note" }, H.label), b("ul", null, X));
      });
    S.replaceChildren(...j);
  }
  $.addEventListener("toggle", () => Le());
  function ye() {
    let I = s.get(),
      R = U(),
      S = re();
    (T.replaceChildren(
      b("span", { class: "udf-q-t" }, S.question),
      b("span", { class: "udf-q-sub" }, `${S.title} \xB7 ${R.key.name()}`),
    ),
      r.classList.toggle("is-present", !!I.present),
      Xt(
        x,
        I.present
          ? b(
              "div",
              { class: "udf-presentbar-in" },
              b("span", { class: "udf-presentbar-t" }, R.key.name()),
              b("span", { class: "udf-presentbar-s" }, `${S.title} \xB7 ${S.question}`),
              S.step
                ? K({ k: "present-prev", title: "Back (\u2190)", icon: se.prev, onClick: () => S.step(R, J, -1) })
                : null,
              S.step
                ? K({ k: "present-next", title: "Forward (\u2192)", icon: se.next, onClick: () => S.step(R, J, 1) })
                : null,
              K({
                k: "present-exit",
                label: "Exit",
                title: "Leave presentation (Esc)",
                icon: se.close,
                onClick: () => Pe(!1),
              }),
            )
          : b("span"),
      ));
    let j = b("div", { class: "udf-panel-inner", "data-lens": S.id }, S.panel(R, J));
    (Xt(L, j),
      $t(),
      c.replaceChildren(
        ...Br.map((H) =>
          b(
            "button",
            {
              type: "button",
              "aria-current": I.mode === H ? "page" : null,
              class: `udf-tab${I.mode === H ? " is-on" : ""}`,
              "data-k": `tab-${H}`,
              onclick: () => he(H),
            },
            b("span", { class: "udf-tab-ico", "aria-hidden": "true", html: Dr[H] }),
            b(
              "span",
              { class: "udf-tab-txt" },
              b("span", { class: "udf-tab-t" }, Mn[H].title),
              b("span", { class: "udf-tab-q" }, Mn[H].question),
            ),
          ),
        ),
      ),
      p.replaceChildren(
        b("span", { class: "udf-keybtn-l" }, "Key"),
        b("span", { class: "udf-keybtn-v" }, R.key.name()),
        b("span", { class: "udf-ico", html: se.chevron }),
      ),
      (p.onclick = g),
      u.replaceChildren(
        b("span", { class: "udf-keybtn-v" }, R.key.name()),
        b("span", { class: "udf-ico", html: se.chevron }),
      ),
      (u.onclick = g),
      Xt(
        h,
        Ae({
          k: "labels",
          label: "Note labels",
          value: I.labels,
          small: !0,
          onChange: (H) => s.set({ labels: H }),
          options: [
            { value: "notes", label: "Notes" },
            { value: "degrees", label: "Degrees" },
            { value: "both", label: "Both" },
            { value: "blank", label: "Hide", title: "Show the neck without labels" },
          ],
        }),
      ),
      Xt(
        C,
        Ae({
          k: "labels2",
          label: "Note labels",
          value: I.labels,
          small: !0,
          onChange: (H) => s.set({ labels: H }),
          options: [
            { value: "notes", label: "Notes" },
            { value: "degrees", label: "Degrees" },
            { value: "both", label: "Both" },
            { value: "blank", label: "Hide" },
          ],
        }),
      ),
      Xt(
        f,
        b(
          "div",
          { class: "udf-actions-in" },
          K({
            k: "sound",
            title: I.sound ? "Sound on \u2014 tap to mute" : "Sound off \u2014 tap to unmute",
            icon: I.sound ? se.sound : se.mute,
            pressed: I.sound,
            cls: "is-quiet",
            onClick: () => {
              (I.sound && i.stop(), s.set({ sound: !I.sound }));
            },
          }),
          K({ k: "settings", title: "Instrument and display settings", icon: se.gear, cls: "is-quiet", onClick: P }),
        ),
      ),
      wt(I),
      Ss(r));
  }
  function jt() {
    (Le(), ye());
  }
  function wt(I) {
    let R = I.theme === "dark" || (I.theme === "auto" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
    ((r.dataset.theme = R ? "dark" : "light"), r.classList.toggle("udf-reduced", I.motion === "reduce"));
  }
  window.matchMedia?.("(prefers-color-scheme: dark)").addEventListener?.("change", () => wt(s.get()));
  function Et(I, R, S) {
    (I.replaceChildren(
      b(
        "div",
        { class: "udf-sheet-in" },
        b(
          "div",
          { class: "udf-sheet-head" },
          b("h2", null, R),
          K({ k: "sheet-close", title: "Close", icon: se.close, onClick: () => I.close() }),
        ),
        S,
      ),
    ),
      Ss(I));
  }
  (vi(Q), vi(D));
  function g() {
    (M(), Q.showModal());
  }
  function M() {
    let I = s.get(),
      R = U(),
      S = hn(I.tonic, I.scale),
      j = [
        ["Major-scale modes", ["major", "dorian", "phrygian", "lydian", "mixolydian", "minor", "locrian"]],
        ["Minor variants", ["harmonicMinor", "melodicMinor", "phrygianDominant"]],
        ["Pentatonic", ["majorPentatonic", "minorPentatonic"]],
      ];
    Et(
      Q,
      "Key",
      b(
        "div",
        { class: "udf-sheet-body" },
        b("div", { class: "udf-field-label" }, "Tonic"),
        b(
          "div",
          { class: "udf-tonics", role: "radiogroup", "aria-label": "Tonic" },
          Array.from({ length: 12 }, (H, X) => {
            let ie = X === R.key.tonicPc ? I.tonic : Je(X, I.scale),
              me = X === R.key.tonicPc;
            return b(
              "button",
              {
                type: "button",
                role: "radio",
                "aria-checked": String(me),
                class: `udf-tonic${me ? " is-on" : ""}`,
                "data-k": `ks-t-${X}`,
                onclick: () => {
                  (A(Je(X, I.scale), I.scale), M());
                },
              },
              F(ie),
            );
          }),
        ),
        S
          ? b(
              "div",
              { class: "udf-row" },
              K({
                k: "ks-enh",
                label: `Spell as ${F(S)} ${R.key.scale.name.toLowerCase()}`,
                onClick: () => {
                  (A(S, I.scale), M());
                },
              }),
            )
          : null,
        j.map(([H, X]) =>
          b(
            "div",
            { class: "udf-field" },
            b("div", { class: "udf-field-label" }, H),
            b(
              "div",
              { class: "udf-scales", role: "radiogroup", "aria-label": H },
              X.map((ie) => {
                let me = ve[ie],
                  Me = I.scale === ie;
                return b(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    "aria-checked": String(Me),
                    class: `udf-scale${Me ? " is-on" : ""}`,
                    "data-k": `ks-s-${ie}`,
                    onclick: () => {
                      (A(Je(Se(I.tonic), ie), ie), M());
                    },
                  },
                  b("span", null, me.name),
                  me.alt ? b("small", null, me.alt) : null,
                );
              }),
            ),
          ),
        ),
        b(
          "p",
          { class: "udf-note" },
          "Spelling follows the key: the same pitch is E\u266D in B\u266D major and D\u266F in E major.",
        ),
      ),
    );
  }
  function A(I, R) {
    a.railOffset = null;
    let S = s.get(),
      j = S.scale !== R || Se(S.tonic) !== Se(I);
    (s.set({ tonic: I, scale: R }),
      j &&
        (s.set("modes", { b: null, d: null, focus: null }),
        s.set("chords", {
          shape: null,
          voicing: null,
          next: null,
          deg: Math.min(S.chords.deg, ve[R].steps.length - 1),
        }),
        s.set("map", { focus: null, found: [], guess: !1 }),
        s.set("build", {
          step: Math.min(S.build.step, 0),
          found: [],
          reg: null,
          at: null,
          start: Math.min(S.build.start, ve[R].steps.length - 1),
        }),
        s.set("compare", { a: null })),
      J.refit());
  }
  function P() {
    (G(), D.showModal());
  }
  function G() {
    let I = s.get(),
      R = U(),
      S = (j) => {
        ((a.railOffset = null),
          s.set(j),
          ("tuning" in j || "capo" in j || "frets" in j) &&
            (s.set("chords", { shape: null, voicing: null }),
            s.set("modes", { focus: null }),
            s.set("map", { focus: null, sel: null, found: [], guess: !1 }),
            s.set("build", { at: null }),
            s.set("compare", { a: null })),
          G(),
          J.refit());
      };
    Et(
      D,
      "Instrument & display",
      b(
        "div",
        { class: "udf-sheet-body" },
        b(
          "div",
          { class: "udf-field" },
          b("div", { class: "udf-field-label" }, "Tuning"),
          b(
            "div",
            { class: "udf-scales" },
            Ln.map((j) =>
              b(
                "button",
                {
                  type: "button",
                  class: `udf-scale${I.tuning === j.id ? " is-on" : ""}`,
                  "aria-pressed": String(I.tuning === j.id),
                  "data-k": `st-tu-${j.id}`,
                  onclick: () => S({ tuning: j.id }),
                },
                b("span", null, j.name),
                b("small", null, j.notes.map((H) => H.replace(/\d/g, "")).join(" ")),
              ),
            ),
          ),
        ),
        b(
          "div",
          { class: "udf-field udf-grid2" },
          b(
            "div",
            null,
            b("div", { class: "udf-field-label" }, "Capo"),
            b(
              "div",
              { class: "udf-stepper" },
              K({
                k: "st-capo-",
                title: "Capo down",
                icon: se.minus,
                disabled: I.capo <= 0,
                onClick: () => S({ capo: I.capo - 1 }),
              }),
              b("span", { class: "udf-stepper-v" }, I.capo ? `Fret ${I.capo}` : "None"),
              K({
                k: "st-capo+",
                title: "Capo up",
                icon: se.plus,
                disabled: I.capo >= 9,
                onClick: () => S({ capo: I.capo + 1 }),
              }),
            ),
          ),
          b(
            "div",
            null,
            b("div", { class: "udf-field-label" }, "Frets"),
            Ae({
              k: "st-frets",
              label: "Fret count",
              value: I.frets,
              onChange: (j) => S({ frets: j }),
              options: [
                { value: 21, label: "21" },
                { value: 22, label: "22" },
                { value: 24, label: "24" },
              ],
            }),
          ),
        ),
        I.capo
          ? b(
              "div",
              { class: "udf-field" },
              b("div", { class: "udf-field-label" }, "Fret numbers"),
              Ae({
                k: "st-fn",
                label: "Fret numbering",
                value: I.fretNumbers,
                onChange: (j) => S({ fretNumbers: j }),
                options: [
                  { value: "physical", label: "Physical" },
                  { value: "capo", label: "From the capo" },
                ],
              }),
            )
          : null,
        b(
          "div",
          { class: "udf-field udf-grid2" },
          b(
            "div",
            null,
            b("div", { class: "udf-field-label" }, "Orientation"),
            Ae({
              k: "st-or",
              label: "Orientation",
              value: I.orientation,
              onChange: (j) => S({ orientation: j }),
              options: [
                { value: "h", label: "Horizontal" },
                { value: "v", label: "Vertical" },
              ],
            }),
          ),
          b(
            "div",
            null,
            b("div", { class: "udf-field-label" }, "Fret spacing"),
            Ae({
              k: "st-sp",
              label: "Fret spacing",
              value: I.fretSpacing || "compressed",
              onChange: (j) => S({ fretSpacing: j }),
              options: [
                { value: "even", label: "Even" },
                { value: "compressed", label: "Compressed" },
                { value: "true", label: "True to scale" },
              ],
            }),
          ),
          b(
            "div",
            null,
            b("div", { class: "udf-field-label" }, "Hand"),
            Ae({
              k: "st-lh",
              label: "Handedness",
              value: I.leftHanded,
              onChange: (j) => S({ leftHanded: j }),
              options: [
                { value: !1, label: "Right" },
                { value: !0, label: "Left" },
              ],
            }),
          ),
        ),
        b(
          "div",
          { class: "udf-field udf-grid2" },
          b(
            "div",
            null,
            b("div", { class: "udf-field-label" }, "Theme"),
            Ae({
              k: "st-th",
              label: "Theme",
              value: I.theme,
              onChange: (j) => S({ theme: j }),
              options: [
                { value: "auto", label: "Auto" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ],
            }),
          ),
          b(
            "div",
            null,
            b("div", { class: "udf-field-label" }, "Motion"),
            Ae({
              k: "st-mo",
              label: "Motion",
              value: I.motion,
              onChange: (j) => S({ motion: j }),
              options: [
                { value: "auto", label: "System" },
                { value: "reduce", label: "Reduced" },
              ],
            }),
          ),
        ),
        b(
          "div",
          { class: "udf-row" },
          K({ k: "st-svg", label: "Download diagram (SVG)", icon: se.download, onClick: oe }),
          K({ k: "st-copy", label: "Copy SVG", onClick: le }),
          K({
            k: "st-reset",
            label: "Restore defaults",
            onClick: () => {
              (s.replace(Ks(structuredClone(Jt), { mode: I.mode })), G(), J.refit());
            },
          }),
        ),
        b(
          "p",
          { class: "udf-note" },
          `${R.inst.name} tuning: ${R.inst.openSpellings.map((j, H) => Ge(R.inst.tuning[H], j)).join(" ")}. Fret numbers are physical frets unless you choose capo-relative.`,
        ),
      ),
    );
  }
  function Y() {
    let I = we(),
      R = V.map((S) => S.toSVG(I));
    return R.length === 1 ? R[0] : ge(R);
  }
  async function le(I) {
    let R = I?.currentTarget;
    try {
      (await navigator.clipboard.writeText(Y()), R && (R.querySelector(".udf-btn-t").textContent = "Copied"));
    } catch {
      R && (R.querySelector(".udf-btn-t").textContent = "Copy blocked here");
    }
  }
  function oe() {
    let I = Y(),
      R = new Blob([I], { type: "image/svg+xml" }),
      S = b("a", {
        href: URL.createObjectURL(R),
        download: `udf-${s.get().mode}-${U().key.name({ ascii: !0 }).replace(/\s+/g, "-")}.svg`,
      });
    (document.body.appendChild(S),
      S.click(),
      setTimeout(() => {
        (URL.revokeObjectURL(S.href), S.remove());
      }, 1e3));
  }
  function we() {
    let I = getComputedStyle(r),
      S = `svg{${["--udf-paper", "--udf-surface", "--udf-board", "--udf-ink", "--udf-ink2", "--udf-ink3", "--udf-line", "--udf-rule", "--udf-string", "--udf-tonic", "--udf-a", "--udf-a-edge", "--udf-a-ink", "--udf-b", "--udf-b-ink", "--udf-route", "--udf-focus", "--udf-font", "--udf-serif"].map((j) => `${j}:${I.getPropertyValue(j)}`).join(";")}}`;
    for (let j of document.styleSheets)
      try {
        for (let H of j.cssRules)
          ((H.type === CSSRule.FONT_FACE_RULE &&
            /DM Sans|UDF Accidentals/.test(H.style.getPropertyValue("font-family"))) ||
            (H.selectorText &&
              /udf-(n|string|fret|nut|region|hull|link|badge|step|inlay|fretnum|boardbg|ribbon|sname|cell-rail|rail-letter|railwin|glyph|capo|lane|anno|export|mark)/.test(
                H.selectorText,
              ))) &&
            (S += H.cssText);
      } catch {}
    return S;
  }
  function ge(I) {
    let R = I.map((X) => {
        let ie = /width="([\d.]+)" height="([\d.]+)"/.exec(X);
        return { w: +ie[1], h: +ie[2] };
      }),
      S = Math.max(...R.map((X) => X.w)),
      j = 0,
      H = I.map((X, ie) => {
        let me = `<g transform="translate(0,${j})">${X}</g>`;
        return ((j += R[ie].h + 12), me);
      });
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${j}">${H.join("")}</svg>`;
  }
  let ke = null,
    xe = null;
  return (
    s.subscribe((I) => {
      (jt(), clearTimeout(ke), e.persist !== !1 && (ke = setTimeout(() => _o(I), 250)), e.onStateChange?.(I));
      let R = JSON.stringify([I.orientation, I.leftHanded, I.frets, I.capo, I.tuning, I.present, I.fretSpacing]);
      (xe && R !== xe && requestAnimationFrame(() => Fe(!1)), (xe = R));
    }),
    jt(),
    (xe = JSON.stringify([o.orientation, o.leftHanded, o.frets, o.capo, o.tuning, o.present, o.fretSpacing])),
    requestAnimationFrame(() => Fe(!1)),
    r.addEventListener("pointerdown", () => s.get().sound && i.unlock?.(), { once: !0 }),
    {
      el: r,
      store: s,
      audio: i,
      get state() {
        return s.get();
      },
      setState(I) {
        let entries = Object.entries(I || {});
        if (!entries.length) jt();
        for (let [R, S] of entries)
          S && typeof S == "object" && !Array.isArray(S) && R in Jt && typeof Jt[R] == "object" && R !== "tonic"
            ? s.set(R, S)
            : s.set({ [R]: S });
        J.refit();
      },
      setMode: he,
      refit: () => Fe(!0),
      boards: V,
      destroy() {
        (i.stop(), Ie(), V.forEach((I) => I.destroy()), r.remove());
      },
    }
  );
}
function vi(t) {
  t.addEventListener("click", (e) => {
    e.target === t && t.close();
  });
}
function Ks(t, e) {
  let n = Array.isArray(t) ? [...t] : { ...t };
  for (let [o, s] of Object.entries(e || {}))
    s &&
    typeof s == "object" &&
    !Array.isArray(s) &&
    t &&
    typeof t[o] == "object" &&
    t[o] !== null &&
    !Array.isArray(t[o])
      ? (n[o] = Ks(t[o], s))
      : (n[o] = s);
  return n;
}
var { mod: Ve } = De,
  xi = [0, 2, 4, 5, 7, 9, 11];
function sn(t, e, n) {
  let o = Ve(t.letter + e, 7),
    s = Ve(Se(t) + n, 12);
  return { letter: o, acc: Ve(s - ft[o] + 6, 12) - 6 };
}
var Re = (t, e, n, o) => ({ id: t, semis: e, steps: n, role: o, name: Mt(e, n).long }),
  on = [
    Re("P1", 0, 0, "the same pitch"),
    Re("m2", 1, 1, "the smallest step; \u266D2 of Phrygian"),
    Re("M2", 2, 1, "a whole step; the 9 of a chord"),
    Re("m3", 3, 2, "the third of a minor chord"),
    Re("M3", 4, 2, "the third of a major chord"),
    Re("P4", 5, 3, "the gap between most guitar strings"),
    Re("A4", 6, 3, "the tritone spelled up a 4th: \u266F4 of Lydian"),
    Re("d5", 6, 4, "the tritone spelled up a 5th: \u266D5 of Locrian"),
    Re("P5", 7, 4, "the fifth of major and minor chords"),
    Re("m6", 8, 5, "\u266D6 of natural minor"),
    Re("M6", 9, 5, "the 6 that makes Dorian brighter than Aeolian"),
    Re("m7", 10, 6, "the \u266D7 of a dominant or minor 7th chord"),
    Re("M7", 11, 6, "the 7 of a major 7th chord"),
    Re("P8", 12, 7, "the same letter, one octave up"),
  ],
  Us = [
    Re("m9", 13, 8, "\u266D9: a tension on dominant chords"),
    Re("M9", 14, 8, "the 9: a 2nd an octave up"),
    Re("m10", 15, 9, "a minor 3rd an octave up"),
    Re("M10", 16, 9, "a major 3rd an octave up"),
    Re("P11", 17, 10, "the 11: a 4th an octave up"),
    Re("A11", 18, 10, "\u266F11: the Lydian colour on a chord"),
    Re("P12", 19, 11, "a 5th an octave up"),
    Re("m13", 20, 12, "\u266D13: a 6th an octave up"),
    Re("M13", 21, 12, "the 13: a 6th an octave up"),
  ],
  Sn = Object.fromEntries([...on, ...Us].map((t) => [t.id, t]));
function Mi(t) {
  t.semis > 12 && (t = Sn[Ys(t).id]);
  let e = 12 - t.semis,
    n = 7 - t.steps;
  return on.find((o) => o.semis === e && o.steps === n) || null;
}
function Ys(t) {
  return t.semis < 12 || t.id === "P8" ? t : on.find((e) => e.semis === t.semis - 12 && e.steps === t.steps - 7) || t;
}
function Js(t, e, n = 1) {
  return sn(t, n * e.steps, n * e.semis);
}
function Xs(t, e) {
  let n = Math.abs(e.midi - t.midi),
    o = e.midi >= t.midi ? 1 : -1,
    [s, i] = o > 0 ? [t, e] : [e, t];
  if (s.sp && i.sp) {
    let d = Math.floor(n / 12),
      f = Ve(i.sp.letter - s.sp.letter, 7) + 7 * d,
      p = Mt(n, f);
    return { semis: n, dir: o, names: [p], spelled: !0 };
  }
  let a = n % 12,
    r = on.filter((d) => d.semis === a || (a === 0 && n > 0 && d.id === "P8")),
    c = Math.floor(n / 12) - (a === 0 && n > 0 ? 1 : 0);
  return { semis: n, dir: o, spelled: !1, names: r.map((d) => Mt(d.semis + 12 * c, d.steps + 7 * c)) };
}
function Si(t, e) {
  let n = [];
  for (let o = 0; o < Math.min(t.strings, 4); o++) {
    let s = new Map();
    for (let i = 0; i + o < t.strings; i++) {
      let a = e - (t.tuning[i + o] - t.tuning[i]);
      (s.has(a) || s.set(a, []), s.get(a).push({ s: i, s2: i + o }));
    }
    n.push({
      d: o,
      groups: [...s].map(([i, a]) => ({ df: i, pairs: a })).sort((i, a) => a.pairs.length - i.pairs.length),
    });
  }
  return n;
}
var vt = {
    diatonic: {
      name: "Major-scale modes",
      parent: xi,
      modes: ["Ionian", "Dorian", "Phrygian", "Lydian", "Mixolydian", "Aeolian", "Locrian"],
    },
    melodicMinor: {
      name: "Melodic minor modes",
      parent: [0, 2, 3, 5, 7, 9, 11],
      modes: [
        "Melodic minor",
        "Dorian \u266D2",
        "Lydian augmented",
        "Lydian dominant",
        "Mixolydian \u266D6",
        "Locrian \u266E2",
        "Altered",
      ],
    },
    harmonicMinor: {
      name: "Harmonic minor modes",
      parent: [0, 2, 3, 5, 7, 8, 11],
      modes: [
        "Harmonic minor",
        "Locrian \u266E6",
        "Ionian \u266F5",
        "Dorian \u266F4",
        "Phrygian dominant",
        "Lydian \u266F2",
        "Altered \u266D\u266D7",
      ],
    },
    harmonicMajor: {
      name: "Harmonic major modes",
      parent: [0, 2, 4, 5, 7, 8, 11],
      modes: [
        "Harmonic major",
        "Dorian \u266D5",
        "Phrygian \u266D4",
        "Lydian \u266D3",
        "Mixolydian \u266D2",
        "Lydian augmented \u266F2",
        "Locrian \u266D\u266D7",
      ],
    },
  },
  _r = (t, e) => t.map((n, o) => Ve(t[(e + o) % 7] - t[e], 12));
function Vr(t, e) {
  if (((e = Ve(e, 7)), t === "diatonic")) return ve[We[e]];
  if (e === 0 && ve[t]) return ve[t];
  let n = vt[t];
  return { id: `${t}:${e}`, name: n.modes[e], steps: _r(n.parent, e), family: t };
}
function yt(t, e, n) {
  return Pn(t, Vr(e, n));
}
function Gr(t, { greek: e = !1 } = {}) {
  let n = t.scale.id,
    o = We.indexOf(n);
  return o >= 0 && (e || (o !== 0 && o !== 5)) ? vt.diatonic.modes[o] : t.scale.name;
}
var qr = {
  lydian: { deg: 3, vs: "major" },
  major: { deg: 6, vs: "mixolydian" },
  mixolydian: { deg: 6, vs: "major" },
  dorian: { deg: 5, vs: "minor" },
  minor: { deg: 5, vs: "dorian" },
  phrygian: { deg: 1, vs: "minor" },
  locrian: { deg: 4, vs: "phrygian" },
};
function qt(t) {
  let e = qr[t.scale.id];
  if (!e || t.size !== 7) return null;
  let n = t.notes[e.deg],
    o = fe(t.tonic, e.vs);
  return {
    index: e.deg,
    pc: n.pc,
    sp: n.sp,
    degree: n.degree,
    vs: e.vs,
    vsName: Gr(o, { greek: !0 }),
    theirs: o.notes[e.deg].degree,
  };
}
function Ti(t) {
  return t === 2
    ? [0, 1, 2, 4, 2, 1, 2, 0]
    : t === 4
      ? [0, 2, 3, 4, 3, 4, 2, 0]
      : t === 6
        ? [0, 2, 4, 6, 7, 6, 4, 0]
        : [0, 2, 4, t, 4, t, 2, 0];
}
var zr = (t) => sn(t, 4, 7),
  Kr = (t) => sn(t, 3, 5),
  rt = (() => {
    let t = [mn(0)];
    for (let n = 1; n <= 7; n++) t.push(zr(t[n - 1]));
    let e = [mn(0)];
    for (let n = 1; n <= 7; n++) e.push(Kr(e[n - 1]));
    return Array.from({ length: 12 }, (n, o) => {
      let s = o <= 7 ? t[o] : null,
        i = o >= 5 || o === 0 ? e[(12 - o) % 12] : null,
        a = o <= 5 || o === 6 ? s : i,
        r = o === 5 || o === 6 ? i : o === 7 ? s : null,
        c = sn(a, 5, 9),
        d = r ? sn(r, 5, 9) : null;
      return { i: o, major: a, majorAlt: r, minor: c, minorAlt: d, sharps: o <= 6 ? o : 0, flats: o >= 6 ? 12 - o : 0 };
    });
  })();
function Qs(t) {
  return Ve(t * 7, 12);
}
var Wr = [3, 0, 4, 1, 5, 2, 6],
  Ur = [6, 2, 5, 1, 4, 0, 3];
function Ci(t) {
  let e = t.notes.filter((a) => a.sp.acc !== 0).map((a) => a.sp),
    n = e.filter((a) => a.acc > 0),
    o = e.filter((a) => a.acc < 0),
    s = n.length ? Wr : Ur,
    i = (n.length ? n : o).sort((a, r) => s.indexOf(a.letter) - s.indexOf(r.letter));
  return { kind: n.length ? "sharps" : o.length ? "flats" : "none", count: i.length, list: i };
}
function Ai(t, e) {
  return t.notes.filter((n) => e.has(n.pc)).length;
}
var Yr = ["T", "PD", "T", "PD", "D", "T", "D"],
  Jr = ["T", "PD", "T", "PD", "D", "PD", "D"],
  Zs = { T: "Tonic \u2014 home", PD: "Predominant \u2014 moves away", D: "Dominant \u2014 leans home" };
function Ii(t, e, { sevenths: n = !1 } = {}) {
  let o = fe(t, e ? "minor" : "major"),
    s = Qe(o, { sevenths: n }).map((i, a) => ({
      ...i,
      fn: (e ? Jr : Yr)[a],
      weak: e ? a === 4 : a === 2,
      numeral: ki(t, i, n),
    }));
  if (e) {
    let i = Qe(fe(t, "harmonicMinor"), { sevenths: n });
    for (let a of [4, 6]) s.push({ ...i[a], fn: "D", borrowed: "harmonic minor", numeral: ki(t, i[a], n) });
  }
  return { key: o, chords: s };
}
var yi = ["I", "II", "III", "IV", "V", "VI", "VII"];
function ki(t, e, n = !1) {
  let o = Ve(e.root.letter - t.letter, 7),
    s = Ve(e.rootPc - Se(t), 12),
    i = Ve(s - xi[o] + 6, 12) - 6,
    a = e.quality === "maj" || e.quality === "aug",
    r = (i < 0 ? "\u266D".repeat(-i) : "\u266F".repeat(i)) + (a ? yi[o] : yi[o].toLowerCase());
  return (
    n && e.seventh
      ? (r += { maj7: "maj7", 7: "7", m7: "7", "m7\u266D5": "\xF87", "\xB07": "\xB07" }[e.seventh] ?? "")
      : e.quality === "dim" && (r += "\xB0"),
    r
  );
}
function an(t) {
  return t.size === 7 ? t : fe(t.tonic, t.scale.id === "majorPentatonic" ? "major" : "minor");
}
function $i(t) {
  let e = new Set(t.map((n) => n.pc));
  for (let n of ["diatonic", "harmonicMinor", "melodicMinor", "harmonicMajor"]) {
    let o = vt[n].parent;
    for (let s of t)
      if (o.map((a) => Ve(s.pc + a, 12)).every((a) => e.has(a))) {
        let a = yt(s.sp, n, 0);
        return {
          family: n,
          tonic: s.sp,
          key: a,
          name: n === "diatonic" ? `${F(s.sp)} major` : `${F(s.sp)} ${vt[n].modes[0].toLowerCase()}`,
        };
      }
  }
  return null;
}
function wi(t, e) {
  let n = t.key.notes.findIndex((i) => i.pc === e);
  if (n < 0) return null;
  let o = t.key.notes[n].sp;
  return { key: yt(o, t.family, n), name: `${F(o)} ${vt[t.family].modes[n]}`, family: t.family, index: n };
}
function Xr(t) {
  return t.tones.map((e) => ({
    ...e,
    sp: sn(t.root, { R: 0, 2: 1, 3: 2, 4: 3, 5: 4, "\u266F5": 4, 6: 5, 7: 6, 9: 1, 11: 3, 13: 5 }[e.fn] ?? 0, e.semis),
  }));
}
function Qr(t, e, n = null) {
  let o = an(t),
    s = Xr(e),
    i = s.filter((x) => !o.has(x.pc)),
    a = [],
    r = o.notes.map((x) => {
      let k = i.find((T) => T.sp.letter === x.sp.letter);
      return k
        ? (a.push({ from: x.sp, to: k.sp, pc: k.pc, was: x.pc }), { sp: k.sp, pc: k.pc })
        : { sp: x.sp, pc: x.pc };
    }),
    c = $i(r) || { family: null, name: `${o.name()} with ${a.map((x) => F(x.to)).join(" and ")}`, notes: r },
    d = new Set(r.map((x) => x.pc)),
    f = c.family ? wi(c, e.rootPc) : null,
    p = [],
    u = new Set([[...d].sort((x, k) => x - k).join()]),
    m = (x, k) => {
      if (!s.every((_) => x.has(_.pc))) return;
      let T = x.notes
        .map((_) => _.pc)
        .sort((_, q) => _ - q)
        .join();
      if (u.has(T)) return;
      u.add(T);
      let C = $i(x.notes),
        L = x.notes.filter((_) => !o.has(_.pc)).length;
      p.push({ why: k, cost: L, collection: C, mode: C ? wi(C, e.rootPc) : null });
    };
  for (let x of ["minor", "dorian", "mixolydian", "major", "lydian", "phrygian", "harmonicMinor", "melodicMinor"])
    x !== t.scale.id && m(fe(o.tonic, x), `borrowed from ${fe(o.tonic, x).name()}`);
  let h = Zr(o, e, n);
  (h && m(h.key, h.why), p.sort((x, k) => x.cost - k.cost));
  let w = i.length === 0,
    y =
      !w &&
      ["minor", "major", "dorian", "mixolydian", "lydian", "phrygian"].find(
        (x) => x !== t.scale.id && s.every((k) => fe(o.tonic, x).has(k.pc)),
      ),
    v;
  if (w) v = `Every note of ${e.symbol} is in ${o.name()}.`;
  else {
    let x = a.map((k) => `${F(k.from)} \u2192 ${F(k.to)}`).join(", ");
    ((v = `${e.symbol} needs ${x}; everything else stays.`),
      h?.resolves
        ? (v += ` It leans into ${n.symbol} (V of ${h.target.roman.replace(/maj7|7|ø7|°7/, "")}).`)
        : y && (v += ` It's borrowed from ${fe(o.tonic, y).name()}.`));
  }
  let $ = p.slice(0, 2);
  return {
    chord: e,
    tones: s,
    diatonic: w,
    changed: a,
    collection: c,
    pcs: d,
    notes: r,
    chordMode: f,
    why: v,
    alternatives: $,
    ambiguous: !w && $.some((x) => x.cost === a.length),
    guide: ji(e),
    tensions: f ? el(f.key, e) : [],
    character: f && f.family === "diatonic" ? qt(f.key) : null,
  };
}
function Zr(t, e, n) {
  if (!(e.quality === "maj" || e.quality === "dom7")) return null;
  let o = Ve(e.rootPc + 5, 12);
  if (o === t.tonicPc) return null;
  let s = Qe(t).find((a) => a.rootPc === o && a.quality !== "dim");
  return s
    ? {
        key: fe(s.root, s.quality === "min" ? "harmonicMinor" : "major"),
        target: s,
        resolves: !!n && n.rootPc === o,
        why: `V of ${s.roman.replace(/°/, "")}: it points at ${s.symbol}`,
      }
    : null;
}
function ji(t) {
  let e = (n) => t.tones.find((o) => o.fn === n);
  return [e("3"), e("7") || e("R")].filter(Boolean).map((n) => n.pc);
}
function el(t, e) {
  let n = new Set(e.tones.map((o) => o.pc));
  return t.notes
    .filter((o) => !n.has(o.pc))
    .map((o) => {
      let s = o.degree.replace(/\d+/, (a) => ({ 2: "9", 4: "11", 6: "13" })[a] || a),
        i = e.tones.some((a) => Ve(o.pc - a.pc, 12) === 1);
      return { pc: o.pc, sp: o.sp, label: s, rub: i };
    });
}
function Ei(t, e) {
  if (!e) return { common: [], moves: [] };
  let n = new Set(t.tones.map((i) => i.pc)),
    o = e.tones.map((i) => i.pc).filter((i) => n.has(i)),
    s = ji(t).map((i) => {
      let a = null;
      for (let r of e.tones) {
        let c = Ve(r.pc - i + 6, 12) - 6;
        (!a || Math.abs(c) < Math.abs(a.d) || (Math.abs(c) === Math.abs(a.d) && c < a.d)) && (a = { to: r.pc, d: c });
      }
      return { from: i, to: a.to, semis: a.d };
    });
  return { common: o, moves: s };
}
function Ni(t, e) {
  return e.map((n, o) => Qr(t, n, e[(o + 1) % e.length]));
}
function ss(t) {
  let e = t.scale.id;
  if (e === "majorPentatonic" || e === "minorPentatonic") return t;
  let n = t.notes[2] && Ve(t.notes[2].pc - t.tonicPc, 12) === 3;
  return fe(t.tonic, n ? "minorPentatonic" : "majorPentatonic");
}
var eo = [
  { id: "caged", label: "Five positions", short: "Positions" },
  { id: "nps", label: "Three per string", short: "3 per string" },
  { id: "pent", label: "Pentatonic boxes", short: "Pentatonic" },
  { id: "win5", label: "5-fret window", short: "5-fret" },
  { id: "neck", label: "Whole neck", short: "Whole neck" },
];
window.IntervalJamGear = (() => {
  const PARENT_OFF = {
    major: 0, majorPentatonic: 0,
    minor: 3, minorPentatonic: 3, harmonicMinor: 3, melodicMinor: 3,
    dorian: 10, phrygian: 8, lydian: 7, mixolydian: 5, locrian: 1,
  };
  function classify(chordRootPc, keyTonicPc, scaleId, inst) {
    const cPc = ((Number(chordRootPc) % 12) + 12) % 12;
    const kPc = ((Number(keyTonicPc) % 12) + 12) % 12;
    const off = Object.prototype.hasOwnProperty.call(PARENT_OFF, scaleId) ? PARENT_OFF[scaleId] : (/minor|dorian|phrygian|locrian/i.test(String(scaleId || "")) ? 3 : 0);
    const parentPc = (kPc + off) % 12;
    const d = (cPc - parentPc + 12) % 12;
    const fam = inst && inst.family;
    const canShiftStrings = (!inst || fam === "guitar" || fam === "bass") && !(inst && inst.reentrant);
    if (d === 0 || d === 9) {
      return {
        lane: "home",
        shift: 0,
        arrow: "•",
        short: canShiftStrings ? "• I/vi · home" : "I/vi · home",
        detail: "Home pentatonic anchor (0 string shift)",
      };
    }
    if (d === 5 || d === 2) {
      return {
        lane: "up",
        shift: 1,
        arrow: "↑",
        short: canShiftStrings ? "↑ IV/ii · +1 str" : "IV/ii · subdominant",
        detail: canShiftStrings ? "Shift pentatonic anchor +1 string (watch M3 warp seam on guitar)" : "Subdominant pentatonic lane (IV / ii)",
      };
    }
    if (d === 7 || d === 4) {
      return {
        lane: "down",
        shift: -1,
        arrow: "↓",
        short: canShiftStrings ? "↓ V/iii · −1 str" : "V/iii · dominant",
        detail: canShiftStrings ? "Shift pentatonic anchor −1 string" : "Dominant pentatonic lane (V / iii)",
      };
    }
    const df = ((cPc - kPc + 18) % 12) - 6;
    const sign = df > 0 ? "+" : "";
    return {
      lane: "borrowed",
      shift: 0,
      fretDelta: df,
      arrow: "↔",
      short: `↔ ${sign}${df} fr · borrowed`,
      detail: `Outside the home pentatonic — shift ${Math.abs(df)} fret${Math.abs(df) === 1 ? "" : "s"} ${df < 0 ? "down" : "up"} from tonic`,
    };
  }
  return { classify, win5: (key, inst) => os(key, inst, "win5") };
})();
function tl(t) {
  let e = t.filter((r) => r.f > 0),
    n = (e.length ? e : t).map((r) => r.f),
    o = Math.min(...n),
    s = Math.max(...n),
    i = null;
  for (let r of [Math.max(1, o), Math.max(1, o + 1)]) {
    let c = e.filter((d) => d.f < r || d.f > r + 3).length;
    (!i || c < i.out) && (i = { b: r, out: c });
  }
  let a = new Map();
  for (let r of t) a.set(r.id, r.f === 0 ? 0 : Math.max(1, Math.min(4, r.f - i.b + 1)));
  return { fingers: a, base: i.b, span: s - o + 1, stretches: i.out };
}
function nl(t) {
  let e = new Map();
  for (let n of t) {
    let o = n.offsets,
      s =
        o.length === 3
          ? o[1] === 1
            ? [1, 2, 4]
            : o[2] - o[1] === 1
              ? [1, 3, 4]
              : [1, 2, 4]
          : o.length === 2
            ? o[1] >= 3
              ? [1, 4]
              : [1, 3]
            : [1];
    n.notes.forEach((i, a) => e.set(i.id, i.f === 0 ? 0 : (s[a] ?? 4)));
  }
  return e;
}
function os(t, e, n) {
  let o = [];
  if (n === "win5") {
    let maxF = Math.max(4, e.frets || 12),
      starts = [0, 3, 5, 7, 9, 12].filter((lo) => lo === 0 || lo <= Math.max(0, maxF - 3)),
      out = [];
    for (let lo of starts) {
      let hi = Math.min(maxF, lo + 4),
        notes = [];
      for (let a = 0; a < e.strings; a++) {
        let minS = (e.starts && e.starts[a]) || 0;
        if (minS > 0) {
          if (lo === 0 && t.has(e.midiAt(a, 0))) notes.push({ s: a, f: 0, midi: e.midiAt(a, 0), id: `${a}:0` });
          for (let r = Math.max(minS, lo); r <= hi; r++)
            t.has(e.midiAt(a, r)) && notes.push({ s: a, f: r, midi: e.midiAt(a, r), id: `${a}:${r}` });
        } else {
          for (let r = Math.max(e.minFret || 0, lo); r <= hi; r++)
            t.has(e.midiAt(a, r)) && notes.push({ s: a, f: r, midi: e.midiAt(a, r), id: `${a}:${r}` });
        }
      }
      if (!notes.length) continue;
      let fgr = tl(notes);
      out.push({
        id: `win5-${lo}`,
        system: "win5",
        lo,
        hi,
        notes,
        ids: new Set(notes.map((a) => a.id)),
        fingers: fgr.fingers,
        name: lo === 0 ? "Open" : "5-fret window",
        span: `${lo}\u2013${hi}`,
      });
    }
    return out;
  }
  if (n === "neck") {
    let i = [];
    for (let a = 0; a < e.strings; a++)
      for (let r = e.minFret; r <= e.frets; r++)
        t.has(e.midiAt(a, r)) && i.push({ s: a, f: r, midi: e.midiAt(a, r), id: `${a}:${r}` });
    return [
      {
        id: "neck",
        system: n,
        lo: e.minFret,
        hi: e.frets,
        notes: i,
        ids: new Set(i.map((a) => a.id)),
        fingers: new Map(),
        name: "Whole neck",
        whole: !0,
      },
    ];
  }
  let s = n === "pent" ? ss(t) : t;
  if (n === "nps") {
    if (s.size !== 7) return [];
    o = _n(s, e, { perString: 3 }).map((i) => ({ notes: i.notes, rows: i.rows, kind: "nps" }));
  } else {
    if (kn(s, e)) return [];
    o = Wn(s, e).map((i) => ({ notes: i.notes, shape: i.shape, kind: "caged" }));
  }
  return o
    .filter((i) => i.notes.length)
    .map((i) => {
      let a = i.notes.map((h) => ({ s: h.s, f: h.f, midi: h.midi, id: `${h.s}:${h.f}` })),
        r = a.map((h) => h.f),
        c = i.kind === "nps" ? { fingers: nl(i.rows) } : tl(a),
        d = a.filter((h) => Ve(h.midi - s.tonicPc, 12) === 0).sort((h, w) => h.s - w.s || h.f - w.f)[0],
        f = d ? e.strings - d.s : null,
        p = d ? c.fingers.get(d.id) : null,
        u = Math.min(...r),
        m = Math.max(...r);
      return {
        id: `${n}-${u}`,
        system: n,
        lo: u,
        hi: m,
        notes: a,
        ids: new Set(a.map((h) => h.id)),
        fingers: c.fingers,
        shape: i.shape || null,
        rootString: f,
        rootFinger: p,
        name: d ? `${f}-${p || "open"}` : `Frets ${u}\u2013${m}`,
        span: `${u === m ? u : `${u}\u2013${m}`}`,
      };
    })
    .sort((i, a) => i.lo - a.lo);
}
function Fi(t, e = 5) {
  if (!t.length) return null;
  let n = (o) => (o.lo + o.hi) / 2;
  return t.reduce((o, s) => {
    let i = Math.abs(n(o) - e) - (o.rootString >= 5 ? 0.5 : 0);
    return Math.abs(n(s) - e) - (s.rootString >= 5 ? 0.5 : 0) < i ? s : o;
  });
}
function to(t, e, n, o = []) {
  if (t.whole) {
    let i = [];
    for (let a = 0; a < e.strings; a++)
      for (let r = e.minFret; r <= e.frets; r++)
        n.has(Ve(e.midiAt(a, r), 12)) && i.push({ s: a, f: r, midi: e.midiAt(a, r), id: `${a}:${r}` });
    return i;
  }
  let s = [];
  for (let i of t.notes) {
    let a = Ve(i.midi, 12);
    if (n.has(a)) {
      s.push({ ...i, finger: t.fingers.get(i.id) });
      continue;
    }
    let r = o.find((f) => f.was === a);
    if (!r) continue;
    let c = Ve(r.pc - r.was + 6, 12) - 6,
      d = i.f + c;
    d >= e.minFret && d <= e.frets && s.push({ s: i.s, f: d, midi: i.midi + c, id: `${i.s}:${d}`, moved: c });
  }
  return s;
}
function rn(t, { label: e, notes: n = [], regions: o = [], links: s = [], badges: i = [], marks: a = [], to: r = 12 }) {
  let c = t.context.get(),
    d = t.instrument(),
    f = Math.min(d.frets, r);
  return {
    label: e,
    inst: { strings: d.strings, tuning: d.tuning, frets: f, capo: d.capo },
    neck: { from: 0, to: f },
    orientation: "h",
    leftHanded: c.hand === "left",
    fretNumbers: "physical",
    stringNames: d.openSpellings.map((p) => F(p)),
    notes: n,
    regions: o,
    links: s,
    steps: [],
    ribbons: [],
    badges: i,
    marks: a,
    annotations: [],
    rail: null,
    isolate: null,
    activeString: null,
    describe: (p, u) => `String ${d.strings - p}, ${u ? `fret ${u}` : "open"}`,
    stringSpacing: innerHeight < 480 && innerWidth > innerHeight ? 26 : void 0,
  };
}
function ln(t) {
  let e = l("div", { class: "iv-tool-neck" }),
    n = null,
    o = { from: 0, to: 12 };
  return {
    host: e,
    show(s, i = { from: 0, to: Math.min(12, s.inst.frets) }) {
      (n || (n = tt(e, { onCell: t, onResize: () => n && requestAnimationFrame(() => n.fitRange(o)) })),
        n.update(s),
        (o = i),
        requestAnimationFrame(() => n.fitRange(o)));
    },
    refit() {
      n && requestAnimationFrame(() => n.fitRange(o));
    },
  };
}
function cn(t, { kicker: e, title: n, lead: o, read: s, extra: i = [], hint: h }) {
  /* iv-nav v1: one-line title; the lead and the reading sit behind "?"; a first visit gets one line of help */
  let a = s && t.content.readings.find((r) => r.id === s);
  return ivToolHead({ k: `th-${s || "tool"}`, kicker: e, title: n, help: o ? [o] : null, read: a ? [a] : null, actions: i, hint: h });
}
function dn(t, { melody: e, drone: n = [], tempo: o = 100, owner: s, label: i, gap: a = 0, onStep: r, onDone: c }) {
  let d = [],
    f = 0;
  for (let p of [].concat(e.length && Array.isArray(e[0]) ? e : [e])) {
    let u = f;
    (p.forEach((m, h) => d.push({ midi: m, at: u + h, len: 0.9, idx: h, part: u })),
      n.length && d.push({ midis: n, at: u, len: p.length + 0.5, drone: !0 }),
      (f += p.length + 1 + a));
  }
  (d.sort((p, u) => p.at - u.at),
    t.audio.playScore(d, {
      tempo: o,
      owner: s,
      label: i,
      place: "fretboard",
      href: location.hash,
      onStep: r,
      onDone: c,
    }));
}
var zt = (t, e) => e + B(t - e, 12),
  Kt = (t, e) => Ge(e, t.spell(e).sp);
var Pi = on.filter((t) => t.id !== "P1"),
  sl = ["Same string", "Next string up", "Two strings up", "Three strings up"],
  Li = (t) => (t === 0 ? "same fret" : `${Math.abs(t)} fret${Math.abs(t) === 1 ? "" : "s"} ${t > 0 ? "up" : "down"}`);
function Ri(t) {
  let e = { ref: null, iv: "M3", dir: 1, octave: !1, view: "from", guess: !1, tried: null, second: null },
    n = l("section", { class: "iv-tool", "data-tool": "intervals" }),
    o = ln((m, h) => r(m, h));
  function s() {
    let m = t.context.get(),
      h = fe(m.tonic, m.scale),
      w = t.instrument();
    {
      let tk = JSON.stringify([m.tonic, m.instrument, m.tuning]);
      e.refFor !== tk && (e.refFor !== void 0 && ((e.ref = null), (e.second = null)), (e.refFor = tk));
    }
    (!e.ref || e.ref.s >= w.strings || e.ref.f > w.frets || e.ref.f < w.minFret) && (e.ref = i(w, h));
    let y = w.midiAt(e.ref.s, e.ref.f),
      v = h.spell(y).sp,
      $ = Sn[e.iv];
    e.octave && $.semis < 12 && ($ = Us.find((T) => T.semis === $.semis + 12 && T.steps === $.steps + 7) || $);
    let x = Js(v, $, e.dir),
      k = y + e.dir * $.semis;
    return {
      c: m,
      key: h,
      inst: w,
      refMidi: y,
      refSp: v,
      iv: $,
      tSp: x,
      tMidi: k,
      places: Pt(w, k).sort((a,b) => Math.abs(a.f-e.ref.f) - Math.abs(b.f-e.ref.f)),
    };
  }
  function i(m, h) {
    let w = Math.min(1, m.strings - 1);
    for (let y = Math.max(m.minFret, 1); y <= m.frets; y++)
      if (B(m.midiAt(w, y) - h.tonicPc, 12) === 0) return { s: w, f: y };
    return { s: w, f: m.minFret };
  }
  let a = (m) => F(m);
  let playing = false;
  // Follow the score clock, including Stop and replay. Match the actual
  // pitch across alternate fingerings, never the same name an octave away.
  function hear(m, pitches, label, together = false) {
    if (playing) t.audio.stopAll();
    // Inverting C3–E3 plays E3–C4. Put that C4 on its own string
    // for the audition, then restore the normal diagram on Stop.
    const scene = c(m);
    const extra = [];
    if (!e.guess || e.tried) for (const pitch of pitches) {
      if (scene.notes.some(p => m.inst.midiAt(p.s, p.f) === pitch)) continue;
      const pos = Pt(m.inst,pitch).sort((a,b) => Math.abs(a.f-e.ref.f) - Math.abs(b.f-e.ref.f))[0];
      if (pos) extra.push({id:"aud"+pitch,s:pos.s,f:pos.f,kind:"tonic",label:a(m.key.spell(pitch).sp)});
    }
    if (extra.length) {
      scene.notes.push(...extra);
      show(m,scene);
    }
    const steps = together ? [{midis:pitches, at:0, len:1.8}] :
      pitches.map((midi,at) => ({midi, at, len:.9}));
    const light = (notes = []) => {
      for (const el of o.host.querySelectorAll(".udf-n[data-s]:not(.m-was)")) {
        const pitch = m.inst.midiAt(+el.dataset.s, +el.dataset.f);
        el.classList.toggle("is-sounding", notes.includes(pitch));
      }
    };
    let release;
    t.audio.playScore(steps, {
      tempo:90, owner:"Intervals", label, place:"fretboard", href:location.hash,
      onStep: step => {
        clearTimeout(release);
        light(step.midis || [step.midi]);
        release = setTimeout(() => light(), step.len * 60000 / 90);
      },
      onDone: () => {
        clearTimeout(release);
        light();
        playing = false;
        if (extra.length && n.isConnected) show(m);
      },
    });
    playing = t.audio.isPlaying();
    if (playing && o.host.getBoundingClientRect().top < 96)
      o.host.scrollIntoView({block:"center",behavior:"instant"});
  }
  function r(m, h) {
    let w = s(),
      y = w.inst.midiAt(m, h);
    if ((t.audio.audition(y), e.guess && !e.tried)) return ((e.tried = { s: m, f: h, ok: y === w.tMidi }), u());
    ((e.second = m === e.ref.s && h === e.ref.f ? null : { s: m, f: h }), u());
  }
  function c(m) {
    let h = [],
      w = [],
      v = { s: e.ref.s, f: e.ref.f };
    if (
      (h.push({
        id: "ref",
        ...v,
        kind: "tonic",
        ring: "selected",
        label: a(m.refSp),
        title: `Reference: ${Kt(m.key, m.refMidi)}`,
      }),
      !(e.guess && !e.tried))
    )
      if (e.view === "from")
        for (let k of m.places)
          (h.push({
            id: `t${k.s}:${k.f}`,
            s: k.s,
            f: k.f,
            kind: "note",
            tone: "b",
            label: a(m.tSp),
            title: `${Kt(m.key, m.tMidi)}: ${m.iv.name} ${e.dir > 0 ? "above" : "below"}`,
          }),
            k === m.places[0] && !e.second &&
              w.push({ id: "nearest", kind: "voice", a: v, b: { s: k.s, f: k.f } }));
      else {
        let k = B(m.refMidi, 12);
        for (let T = 0; T < m.inst.strings; T++)
          for (let C = m.inst.minFret; C <= m.inst.frets; C++) {
            let L = m.inst.midiAt(T, C);
            if (B(L, 12) !== k) continue;
            let _ = { s: T, f: C };
            (T === v.s && C === v.f) || h.push({ id: `r${T}:${C}`, s: T, f: C, kind: "tonic", label: a(m.refSp) });
            let ee = L + e.dir * m.iv.semis,
              Q = Pt(m.inst, ee)
                .filter((V) => (Math.abs(V.s - T) <= 2 && V.s !== T) || (V.s === T && Math.abs(V.f - C) <= 5))
                .sort((V, ce) => Math.abs(V.f - C) - Math.abs(ce.f - C))[0];
            if (!Q) continue;
            let D = `e${Q.s}:${Q.f}`;
            (h.some((V) => V.id === D) || h.push({ id: D, s: Q.s, f: Q.f, kind: "note", tone: "b", label: a(m.tSp) }),
              w.push({ id: `el${T}:${C}`, kind: "voice", a: _, b: { s: Q.s, f: Q.f } }));
          }
      }
    let x = e.tried && !e.tried.ok ? [{ id: "try", s: e.tried.s, f: e.tried.f, kind: "miss" }] : [];
    if (e.second) {
      let k = m.inst.midiAt(e.second.s, e.second.f),
        T = `t${e.second.s}:${e.second.f}`,
        C = h.find((L) => L.id === T || (L.s === e.second.s && L.f === e.second.f));
      const ring = k === m.refMidi ? "unison" : (k - m.refMidi) % 12 === 0 ? "octave" : "selected";
      (C
        ? (C.ring = ring)
        : h.push({ id: "second", ...e.second, kind: "note", ring, label: a(m.key.spell(k).sp) }),
        w.push({ id: "sec", kind: "route", points: [v, e.second] }));
    }
    return rn(t, {
      label: `${m.iv.name} from ${Kt(m.key, m.refMidi)}`,
      notes: h,
      links: w,
      marks: x,
      to: m.inst.frets,
    });
  }
  function d(m) {
    let h = Si(m.inst, e.dir * m.iv.semis),
      w = (y) => F(m.inst.openSpellings[y]);
    return l(
      "div",
      { class: "iv-ig-shapes" },
      l("h3", { class: "iv-label" }, "The shape, string by string"),
      l(
        "dl",
        { class: "iv-ig-dl" },
        h.map((y) => [
          l("dt", null, sl[y.d]),
          l(
            "dd",
            null,
            l("strong", null, Li(y.groups[0].df)),
            y.groups
              .slice(1)
              .map((v) =>
                l(
                  "span",
                  { class: "iv-ig-except" },
                  ` \xB7 ${Li(v.df)} from ${v.pairs.map(($) => `${w($.s)}\u2192${w($.s2)}`).join(", ")}`,
                ),
              ),
          ),
        ]),
      ),
      l("p", { class: "iv-note" }, f(m.inst)),
    );
  }
  function f(m) {
    let h = m.tuning.slice(1).map((y, v) => y - m.tuning[v]);
    if (m.reentrant)
      return "Re-entrant tuning: one string sits below its neighbour, so shapes that cross it turn around.";
    let w = h
      .map((y, v) => (y !== 5 ? `${F(m.openSpellings[v])}\u2192${F(m.openSpellings[v + 1])} is ${y} semitones` : null))
      .filter(Boolean);
    return w.length
      ? `Most neighbouring strings are a perfect 4th (5 frets) apart, so a shape that moves to the next string moves 5 frets back. Exceptions here: ${w.join("; ")} \u2014 any shape that crosses them shifts by the difference.`
      : "Every neighbouring pair is a perfect 4th apart, so these shapes never bend.";
  }
  function p(m) {
    let h = Mi(Ys(m.iv)),
      w = m.iv.id === "A4" || m.iv.id === "d5",
      y = [
        l(
          "p",
          { class: "iv-ig-big" },
          l("strong", null, `${a(m.refSp)} \u2192 ${a(m.tSp)}`),
          ` \u2014 ${m.iv.name}, ${m.iv.semis} semitone${m.iv.semis === 1 ? "" : "s"} ${e.dir > 0 ? "up" : "down"}`,
        ),
        l("p", { class: "iv-note" }, `${m.iv.role[0].toUpperCase()}${m.iv.role.slice(1)}.`),
        h && m.iv.id !== "P8"
          ? l(
              "p",
              { class: "iv-note" },
              `Turned upside down it's a ${h.name} (${h.semis} semitones): ${a(m.tSp)} ${e.dir > 0 ? "up" : "down"} to ${a(m.refSp)}.`,
            )
          : null,
        w
          ? l(
              "p",
              { class: "iv-note" },
              `Same sound as the ${m.iv.id === "A4" ? "diminished 5th" : "augmented 4th"} (${a(Js(m.refSp, Sn[m.iv.id === "A4" ? "d5" : "A4"], e.dir))}), different meaning: the spelling says which way it wants to resolve.`,
            )
          : null,
      ];
    if (
      (e.guess &&
        y.unshift(
          l(
            "p",
            { class: `iv-ig-guess ${e.tried ? (e.tried.ok ? "is-ok" : "is-miss") : ""}`, role: "status" },
            e.tried
              ? e.tried.ok
                ? "Yes \u2014 there it is, and every other place it lives."
                : `Not that one. It's ${a(m.tSp)}: the answers are marked.`
              : `Where is ${m.iv.name} ${e.dir > 0 ? "above" : "below"} ${a(m.refSp)}? Tap your guess.`,
            e.tried
              ? W({
                  k: "ig-again",
                  label: "Another",
                  kind: "is-small is-quiet",
                  onClick: () => {
                    e.tried = null;
                    let v = Pi.filter(($) => $.id !== e.iv && $.semis < 12);
                    ((e.iv = v[Math.floor(Math.random() * v.length)].id), u());
                  },
                })
              : null,
          ),
        ),
      e.second)
    ) {
      let v = m.inst.midiAt(e.second.s, e.second.f),
        $ = Xs({ midi: m.refMidi, sp: m.refSp }, { midi: v, sp: m.key.spell(v).sp }),
        x = Xs({ midi: m.refMidi }, { midi: v });
      y.push(
        l(
          "div",
          { class: "iv-ig-second", role: "status" },
          l(
            "p",
            null,
            l("strong", null, `${Kt(m.key, m.refMidi)} \u2192 ${Kt(m.key, v)}`),
            `: ${$.names[0].long}, ${$.semis} semitones ${$.dir > 0 ? "up" : "down"}.`,
            x.names.length > 1
              ? ` By sound alone it could be spelled ${x.names.map((k) => k.short).join(" or ")}; in ${m.key.name()} it's spelled ${$.names[0].short}.`
              : "",
          ),
          l(
            "div",
            { class: "iv-row" },
            W({
              k: "ig-hear2",
              label: "Hear it",
              icon: "play",
              kind: "is-small",
              onClick: () => hear(m, [m.refMidi, v], $.names[0].short),
            }),
            W({
              k: "ig-use",
              label: "Use as the reference",
              kind: "is-small is-quiet",
              onClick: () => {
                ((e.ref = e.second), (e.second = null), u());
              },
            }),
            W({
              k: "ig-clear",
              label: "Clear",
              kind: "is-small is-quiet",
              onClick: () => {
                ((e.second = null), u());
              },
            }),
          ),
        ),
      );
    }
    return l("div", { class: "iv-ig-readout" }, y);
  }
  function u() {
    let m = s();
    if (playing) t.audio.stopAll();
    (be(
      n,
      cn(t, {
        kicker: `Intervals \xB7 from ${Kt(m.key, m.refMidi)}`,
        title: "How far apart?",
        lead: "Pick a distance. Tap a second note to measure it, then choose Use as the reference to start there.",
        hint: ["intervals", "Tap a second note to measure the distance from the square."],
        read: "E01",
      }),
      l(
        "div",
        { class: "iv-ig-pick", role: "radiogroup", "aria-label": "Interval" },
        Pi.map((h) =>
          l(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": String(h.id === e.iv),
              class: `iv-ig-chip${h.id === e.iv ? " is-on" : ""}`,
              "data-k": `ig-${h.id}`,
              title: h.name,
              onclick: () => {
                ((e.iv = h.id), (e.second = null), (e.tried = null), u());
              },
            },
            l("strong", null, h.id),
            l("small", null, `${h.semis}`),
          ),
        ),
      ),
      /* app audit v2 (NAVIGATION rule 3): the toolbar every neck wears, Show then \u22EF; which way the interval runs (Up,
         Down) belongs to the interval itself, so it sits with Hear it */
      l(
        "div",
        { class: "iv-row iv-tool-controls" },
        ivNeckBar({
          k: "ig-nb",
          show: {
            value: e.view,
            title: "Which notes the neck marks",
            options: [
              { value: "from", label: "From this note" },
              { value: "every", label: "Everywhere" },
            ],
            onChange: (h) => {
              ((e.view = h), u());
            },
          },
          more: [
            { sep: "This interval" },
            { id: "oct", label: "Compound (add an octave)", hint: "A 3rd becomes a 10th", pressed: e.octave, onClick: () => ((e.octave = !e.octave), (e.second = null), u()) },
            { id: "inv", label: "Hear the inversion", hint: "The same two notes, the other way up", onClick: () => hear(m, [m.tMidi, m.refMidi + 12 * e.dir * (m.iv.semis >= 12 ? 2 : 1)], "Inversion") },
          ],
        }),
      ),
      o.host,
      l(
        "div",
        { class: "iv-row iv-tool-actions" },
        W({
          k: "ig-hear",
          label: "Hear it",
          icon: "play",
          onClick: () => hear(m, [m.refMidi, m.tMidi], m.iv.name),
        }),
        W({
          k: "ig-together",
          label: "Together",
          kind: "is-quiet",
          onClick: () => hear(m, [m.refMidi, m.tMidi], m.iv.name, true),
        }),
        Ne({
          k: "ig-dir",
          label: "Direction",
          value: e.dir,
          options: [
            { value: 1, label: "Up" },
            { value: -1, label: "Down" },
          ],
          onChange: (h) => {
            ((e.dir = h), (e.second = null), (e.tried = null), u());
          },
        }),
      ),
      e.view === "from" && !(e.guess && !e.tried)
        ? l("p", { class: "iv-note iv-ig-tagnote", role: "status" },
            l("strong", null, `${Kt(m.key, m.refMidi)} → ${Ge(m.tMidi, m.tSp)}`),
            m.places.length ? ` · ${m.iv.name} ${e.dir > 0 ? "up" : "down"}. ` +
              `Try string ${m.inst.strings - m.places[0].s}, ${m.places[0].f ? "fret " + m.places[0].f : "open"}.`
              : " is outside this tuning’s range. Try the other direction or move the starting note.")
        : null,
      l("div", { class: "iv-tool-cols" }, p(m), d(m)),
      ivHandoff({
        k: "ig-ho",
        see: { label: "The whole scale", href: "#/fretboard/shapes" },
        read: (() => {
          let r = t.content.readings.find((x) => x.id === "LX-BSTRING");
          return r ? { label: r.title, href: "#/library/LX-BSTRING" } : null;
        })(),
        practice: { label: "Intervals on the neck", href: "#/fretboard/intervals" },
      }),
    ),
      show(m));
  }
  function show(m,scene=c(m)) {
    o.show(scene, { from: 0, to: m.inst.frets, center:
      (e.ref.f + ((e.second || m.places[0])?.f ?? e.ref.f)) / 2 });
  }
  return {
    el: n,
    render: u,
    refit: () => o.refit(),
    route(m) {
      let h = s();
      if ((m.iv && Sn[m.iv] && ((e.iv = m.iv), (e.octave = !1)), m.ref)) {
        let w = pt(m.ref).sp;
        for (let y = 0; y < h.inst.strings && !m.done; y++)
          for (let v = Math.max(1, h.inst.minFret); v <= 7; v++)
            if (B(h.inst.midiAt(y, v) - Se(w), 12) === 0) {
              ((e.ref = { s: y, f: v }), (m.done = !0));
              break;
            }
      }
      (m.dir && (e.dir = m.dir === "down" ? -1 : 1), (e.second = null), (e.tried = null), (e.guess = !1));
    },
  };
}
var ol = ["1", "\u266D2", "2", "\u266D3", "3", "4", "\u266F4", "5", "\u266D6", "6", "\u266D7", "7", "8"],
  il = ["C", "D\u266D", "D", "E\u266D", "E", "F", "F\u266F", "G", "A\u266D", "A", "B\u266D", "B"],
  al = {
    major: "mixolydian",
    minor: "dorian",
    dorian: "minor",
    mixolydian: "major",
    lydian: "major",
    phrygian: "minor",
    locrian: "phrygian",
  },
  Oi = {
    "\u266D2": "m2",
    2: "M2",
    "\u266D3": "m3",
    3: "M3",
    4: "P4",
    "\u266F4": "A4",
    "\u266D5": "d5",
    5: "P5",
    "\u266F5": "m6",
    "\u266D6": "m6",
    6: "M6",
    "\u266D7": "m7",
    7: "M7",
    "\u266D\u266D7": "M6",
    "\u266F2": "m3",
    "\u266D4": "M3",
  },
  rl = { dorian: "vamp-dorian", mixolydian: "vamp-mixolydian", lydian: "vamp-lydian", phrygian: "vamp-phrygian" };
