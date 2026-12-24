var oa = Object.defineProperty;
var ia = (t, e) => {
  for (var n in e) oa(t, n, { get: e[n], enumerable: !0 });
};
var ho = window.IntervalIcons.app;
function l(t, e = {}, ...n) {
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
              : s === "dataset"
                ? Object.assign(o.dataset, i)
                : i === !0
                  ? o.setAttribute(s, "")
                  : o.setAttribute(s, i));
  for (let s of n.flat(1 / 0))
    s == null || s === !1 || o.appendChild(s instanceof Node ? s : document.createTextNode(String(s)));
  return o;
}
/** Settings › Credits: the CC BY 4.0 licence link, one maker for every line that needs it (rhythm slice 3: page bytes) */
const ccBy4 = () => l("a", { href: "https://creativecommons.org/licenses/by/4.0/", target: "_blank", rel: "noopener" }, "CC BY 4.0");
function be(t, ...e) {
  let n = document.activeElement,
    o = n && t.contains(n) ? n.getAttribute("data-k") : null;
  // Replacing a live Neck resets its scroll offset. Restoring it generates
  // a scroll event that the gesture handler mistakes for a real fling.
  // Tool panels can put the live neck after a header, ladder and chooser.
  // Leave its scroller and canvas mounted when those siblings change.
  const children = e.flat().filter(Boolean);
  const index = children.findIndex(child => child.parentNode === t &&
    (child.classList?.contains("iv-at-neck") || child.classList?.contains("iv-ln-neck")));
  if (index >= 0) {
    const neck = children[index];
    for (const child of [...t.childNodes]) if (child !== neck) child.remove();
    neck.before(...children.slice(0,index));
    neck.after(...children.slice(index+1));
  } else t.replaceChildren(...children);
  (o && t.querySelector(`[data-k="${CSS.escape(o)}"]`)?.focus({ preventScroll: !0 }),
    aa(t));
}
function Be(t, e = "") {
  return l("span", { class: `iv-ico ${e}`, "aria-hidden": "true", html: ho[t] || "" });
}
function W({
  k: t,
  label: e,
  title: n,
  icon: o,
  onClick: s,
  kind: i = "",
  pressed: a,
  disabled: r,
  href: c,
  current: d,
}) {
  let f = {
      class: `iv-btn ${i}`,
      title: n || null,
      "aria-label": n && !e ? n : null,
      "aria-pressed": a === void 0 ? null : String(!!a),
      "aria-current": d ? "page" : null,
      "data-k": t,
      disabled: r || null,
      onclick: s,
    },
    p = [o ? Be(o) : null, e ? l("span", { class: "iv-btn-t" }, e) : null];
  return c ? l("a", { ...f, href: c, type: null }, p) : l("button", { ...f, type: "button" }, p);
}
function Ne({ k: t, label: e, value: n, options: o, onChange: s, size: i = "" }) {
  return l(
    "div",
    { class: `iv-seg ${i}`, role: "radiogroup", "aria-label": e },
    o.map((a) =>
      l(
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
        a.icon ? Be(a.icon) : null,
        a.label,
      ),
    ),
  );
}
function aa(t) {
  for (let e of t.querySelectorAll('[role="radiogroup"]')) {
    let n = [...e.querySelectorAll('[role="radio"]')],
      o = n.find((s) => s.getAttribute("aria-checked") === "true" && !s.disabled) || n.find((s) => !s.disabled);
    n.forEach((s) => s.setAttribute("tabindex", s === o ? "0" : "-1"));
  }
}
function go(t) {
  t.addEventListener("keydown", (e) => {
    let n = e.target.closest?.('[role="radio"]'),
      o = n?.closest('[role="radiogroup"]');
    if (!o || o.closest(".udf")) return;
    let s = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: "first", End: "last" }[e.key];
    if (!s) return;
    e.preventDefault();
    let i = [...o.querySelectorAll('[role="radio"]')].filter((r) => !r.disabled),
      a = i.indexOf(n);
    ((a = s === "first" ? 0 : s === "last" ? i.length - 1 : (a + s + i.length) % i.length), i[a].focus(), i[a].click());
  });
}
/* app audit v2: the lighting's off switch (interval.lit), read where Settings draws the Lighting control */
function ivLitOff() {
  try {
    return IntervalStore.get("interval.lit") === "off";
  } catch {
    return !1;
  }
}
function at(t, ...e) {
  return l("div", { class: "iv-field" }, l("div", { class: "iv-label" }, t), ...e);
}
function bo({
  k: t,
  label: e,
  value: n,
  onPrev: o,
  onNext: s,
  prevDisabled: i,
  nextDisabled: a,
  prevTitle: r = "Previous",
  nextTitle: c = "Next",
}) {
  return l(
    "div",
    { class: "iv-stepper", role: "group", "aria-label": e },
    W({ k: `${t}-prev`, title: r, icon: "prev", onClick: o, disabled: i }),
    l("span", { class: "iv-stepper-v", "aria-live": "polite" }, n),
    W({ k: `${t}-next`, title: c, icon: "next", onClick: s, disabled: a }),
  );
}
function vo({ title: t, id: e, onClose: n }) {
  let o = l("div", { class: "iv-sheet-body" }),
    s = l(
      "dialog",
      { class: "iv-sheet", "aria-labelledby": `${e}-t`, "data-sheet": e },
      l(
        "div",
        { class: "iv-sheet-in" },
        l(
          "header",
          { class: "iv-sheet-head" },
          l("h2", { id: `${e}-t` }, t),
          W({ k: `${e}-close`, title: "Close", icon: "close", kind: "is-quiet", onClick: () => s.close() }),
        ),
        o,
      ),
    );
  return (
    s.addEventListener("click", (i) => i.target === s && s.close()),
    s.addEventListener("close", () => n?.()),
    { el: s, body: o, open: () => (s.open || window.IVRoom?.dock(s, e) ? null : s.showModal()), close: () => s.close() }
  );
}
var yo = {
  plural: (t, e, n = `${e}s`) => `${t} ${t === 1 ? e : n}`,
  list: (t) => (t.length <= 1 ? t.join("") : `${t.slice(0, -1).join(", ")} and ${t[t.length - 1]}`),
};
var De = {};
ia(De, {
  LETTERS: () => ps,
  LETTER_PC: () => ft,
  SCALES: () => Nn,
  SCALE_BY_ID: () => ve,
  TUNINGS: () => Ln,
  TUNING_BY_ID: () => Ft,
  accText: () => $o,
  altTonic: () => hn,
  bestTonic: () => Je,
  degreeLabel: () => Nt,
  describe: () => Wt,
  intervalBetween: () => pa,
  intervalName: () => Mt,
  keyOf: () => Pn,
  makeInstrument: () => gn,
  makeKey: () => fe,
  midiOf: () => hs,
  mod: () => B,
  modInverse: () => bs,
  noteName: () => F,
  octaveOf: () => wo,
  parseMidi: () => da,
  parseNote: () => pt,
  pcOf: () => Se,
  pitchName: () => Ge,
  positionsOf: () => Pt,
  sp: () => mn,
  spellScale: () => Fn,
  stepLong: () => gs,
  stepWord: () => mt,
  stringLabel: () => Oe,
});
var B = (t, e) => ((t % e) + e) % e,
  ps = ["C", "D", "E", "F", "G", "A", "B"],
  ft = [0, 2, 4, 5, 7, 9, 11],
  ms = [0, 2, 4, 5, 7, 9, 11],
  ra = { "-2": "\u{1D12B}", "-1": "\u266D", 0: "", 1: "\u266F", 2: "\u{1D12A}" },
  la = { "-2": "bb", "-1": "b", 0: "", 1: "#", 2: "x" };
function mn(t, e = 0) {
  return { letter: B(t, 7), acc: e };
}
function Se(t) {
  return B(ft[t.letter] + t.acc, 12);
}
function $o(t, e = !1) {
  // a third flat or sharp stands before the double one
  const n = e ? la : ra, one = Math.sign(t);
  return n[t] ?? n[one] + $o(t - one, e);
}
function F(t, { ascii: e = !1 } = {}) {
  return ps[t.letter] + $o(t.acc, e);
}
function wo(t, e) {
  let n = (t - (ft[e.letter] + e.acc)) / 12 - 1;
  if (!Number.isInteger(n)) throw new Error(`Spelling ${F(e)} does not match MIDI ${t}`);
  return n;
}
function Ge(t, e, n) {
  return F(e, n) + wo(t, e);
}
function hs(t, e) {
  return (e + 1) * 12 + ft[t.letter] + t.acc;
}
var ca = { "": 0, "#": 1, "\u266F": 1, b: -1, "\u266D": -1, "##": 2, x: 2, "\u{1D12A}": 2, bb: -2, "\u{1D12B}": -2 };
function pt(t) {
  let e = /^([A-Ga-g])(##|bb|#|b|x|♯|♭|𝄪|𝄫)?(-?\d+)?$/u.exec(String(t).trim());
  if (!e) throw new Error(`Cannot parse note "${t}"`);
  let n = ps.indexOf(e[1].toUpperCase()),
    o = ca[e[2] || ""];
  return { sp: mn(n, o), octave: e[3] === void 0 ? null : Number(e[3]) };
}
function da(t) {
  let { sp: e, octave: n } = pt(t);
  if (n === null) throw new Error(`"${t}" has no octave`);
  return hs(e, n);
}
var ua = new Set([0, 3, 4]),
  fa = { P: "perfect", M: "major", m: "minor", A: "augmented", d: "diminished" },
  ko = ["unison", "2nd", "3rd", "4th", "5th", "6th", "7th", "octave"];
function Mt(t, e) {
  let n = B(e, 7),
    o = Math.floor(e / 7),
    s = ms[n] + 12 * o,
    i = t - s,
    a;
  if (
    (ua.has(n)
      ? (a = { 0: "P", 1: "A", "-1": "d", 2: "AA", "-2": "dd" }[i])
      : (a = { 0: "M", "-1": "m", 1: "A", "-2": "d", 2: "AA" }[i]),
    !a)
  )
    return { short: `${t}st`, long: `${t} semitones`, semis: t };
  let r = e + 1,
    c = e === 7 ? "octave" : ko[n] && o === 0 ? ko[n] : `${r}th`,
    d = `${fa[a] || a} ${c}`;
  return (
    e === 0 && a === "P" && (d = "unison"),
    e === 7 && a === "P" && (d = "octave"),
    t === 6 && (n === 3 || n === 4) && (d += " (tritone)"),
    { short: a + r, long: d, semis: t, quality: a, number: r }
  );
}
function pa(t, e, n) {
  let o = B(e.letter - t.letter, 7),
    s = n === void 0 ? B(Se(e) - Se(t), 12) : n,
    i = Math.floor((s - ms[o] + 6) / 12);
  return Mt(s, o + 7 * Math.max(0, i));
}
function mt(t) {
  return { 1: "H", 2: "W", 3: "W+H", 4: "W+W" }[t] || `${t}`;
}
function gs(t) {
  return { 1: "half", 2: "whole", 3: "whole-and-a-half", 4: "two whole" }[t] || `${t}-semitone`;
}
var Nn = [
    { id: "major", name: "Major", alt: "Ionian", steps: [0, 2, 4, 5, 7, 9, 11], family: "diatonic" },
    { id: "dorian", name: "Dorian", steps: [0, 2, 3, 5, 7, 9, 10], family: "diatonic" },
    { id: "phrygian", name: "Phrygian", steps: [0, 1, 3, 5, 7, 8, 10], family: "diatonic" },
    { id: "lydian", name: "Lydian", steps: [0, 2, 4, 6, 7, 9, 11], family: "diatonic" },
    { id: "mixolydian", name: "Mixolydian", steps: [0, 2, 4, 5, 7, 9, 10], family: "diatonic" },
    { id: "minor", name: "Natural minor", alt: "Aeolian", steps: [0, 2, 3, 5, 7, 8, 10], family: "diatonic" },
    { id: "locrian", name: "Locrian", steps: [0, 1, 3, 5, 6, 8, 10], family: "diatonic" },
    { id: "harmonicMinor", name: "Harmonic minor", steps: [0, 2, 3, 5, 7, 8, 11], family: "minor" },
    { id: "melodicMinor", name: "Melodic minor", steps: [0, 2, 3, 5, 7, 9, 11], family: "minor" },
    { id: "phrygianDominant", name: "Phrygian dominant", steps: [0, 1, 4, 5, 7, 8, 10], family: "minor" },
    {
      id: "majorPentatonic",
      name: "Major pentatonic",
      steps: [0, 2, 4, 7, 9],
      letters: [0, 1, 2, 4, 5],
      family: "pentatonic",
    },
    {
      id: "minorPentatonic",
      name: "Minor pentatonic",
      steps: [0, 3, 5, 7, 10],
      letters: [0, 2, 3, 4, 6],
      family: "pentatonic",
    },
  ],
  ve = Object.fromEntries(Nn.map((t) => [t.id, t]));
function Nt(t, e) {
  let n = e - ms[t];
  return (n === 0 ? "" : n < 0 ? "\u266D".repeat(-n) : "\u266F".repeat(n)) + (t + 1);
}
function Fn(t, e) {
  let n = Se(t),
    o = e.letters || [0, 1, 2, 3, 4, 5, 6];
  return e.steps.map((s, i) => {
    let a = B(t.letter + o[i], 7),
      r = B(n + s, 12),
      c = B(r - ft[a] + 6, 12) - 6;
    return { index: i, sp: { letter: a, acc: c }, pc: r, semis: s, letterOffset: o[i], degree: Nt(o[i], s) };
  });
}
function ma(t) {
  let e = 0;
  for (let n of t) {
    let o = Math.abs(n.sp.acc);
    e += o >= 3 ? 100 : o === 2 ? 12 : o;
  }
  return e;
}
function Je(t, e) {
  let n = ve[e],
    o = [];
  for (let i = 0; i < 7; i++)
    for (let a of [0, -1, 1]) Se({ letter: i, acc: a }) === B(t, 12) && o.push({ letter: i, acc: a });
  let s = null;
  for (let i of o) {
    let a = ma(Fn(i, n)) + (i.acc === 1 ? 0.1 : 0);
    (!s || a < s.cost) && (s = { sp: i, cost: a });
  }
  return s.sp;
}
function hn(t, e) {
  let n = Se(t),
    o = ve[e];
  for (let s = 0; s < 7; s++)
    for (let i of [-1, 1, 0]) {
      let a = { letter: s, acc: i };
      if (Se(a) === n && (a.letter !== t.letter || a.acc !== t.acc) && Fn(a, o).every((c) => Math.abs(c.sp.acc) <= 1))
        return a;
    }
  return null;
}
var ha = { 0: 0, 1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 5, 9: 5, 10: 6, 11: 6 };
function fe(t, e) {
  let n = ve[e];
  if (!n) throw new Error(`Unknown scale ${e}`);
  return Pn(t, n);
}
function Pn(t, e) {
  let n = Fn(t, e),
    o = new Map(n.map((i) => [i.pc, i])),
    s = Se(t);
  return {
    tonic: t,
    tonicPc: s,
    scale: e,
    notes: n,
    size: n.length,
    byPc: o,
    has: (i) => o.has(B(i, 12)),
    spell(i) {
      i = B(i, 12);
      let a = o.get(i);
      if (a) return { sp: a.sp, degree: a.degree, inScale: !0, index: a.index };
      let r = B(i - s, 12),
        c = ha[r],
        d = B(t.letter + c, 7),
        f = B(i - ft[d] + 6, 12) - 6;
      return { sp: { letter: d, acc: f }, degree: Nt(c, r), inScale: !1, index: -1 };
    },
    name(i) {
      let a = {
        dorian: "Dorian",
        phrygian: "Phrygian",
        lydian: "Lydian",
        mixolydian: "Mixolydian",
        locrian: "Locrian",
      };
      return `${F(t, i)} ${a[e.id] || (ve[e.id] ? e.name.toLowerCase() : e.name)}`;
    },
  };
}
var Ln = window.IntervalInstruments.forModule.tunings(),
  Ft = Object.fromEntries(Ln.map((t) => [t.id, t]));
function gn({ tuningId: t = "standard", notes: e, frets: n = 22, capo: o = 0 } = {}) {
  let s = e ? { id: "custom", name: "Custom", notes: e } : Ft[t];
  if (!s) throw new Error(`Unknown tuning ${t}`);
  let i = s.notes.map(pt),
    a = i.map((r) => hs(r.sp, r.octave)),
    i0 = (s.openNotes || s.notes).map(pt),
    st = s.starts || a.map(() => 0);
  if (!s.reentrant) {
    for (let r = 1; r < a.length; r++)
      if (a[r] <= a[r - 1]) throw new Error("Tuning must ascend from the lowest string");
  }
  if (o < 0 || o >= n) throw new Error("Capo out of range");
  return {
    id: s.id,
    name: s.name,
    family: s.family || "guitar",
    reentrant: !!s.reentrant,
    tuning: a,
    openSpellings: i0.map((r) => r.sp),
    open: i0.map((r) => hs(r.sp, r.octave)),
    starts: st,
    strings: a.length,
    frets: n,
    capo: o,
    minFret: o,
    // trust 2 (5 Dec 2026, ADR-056): the one rule for where a string can be played. A string starts at the capo or at
    // its own first fret (the banjo's short string: 5), whichever is higher. Practice and Pt ask this; nothing else
    // should work it out again.
    lowFret: (r) => Math.max(o, st[r] || 0),
    playable: (r, c) => c >= Math.max(o, st[r] || 0) && c <= n,
    midiAt: (r, c) => a[r] + c,
    gap: (r) => a[r + 1] - a[r],
  };
}
function Pt(t, e, { from: n = t.minFret, to: o = t.frets } = {}) {
  let s = [];
  for (let i = 0; i < t.strings; i++) {
    let a = e - t.tuning[i];
    a >= Math.max(n, t.lowFret(i)) && a <= o && s.push({ s: i, f: a });
  }
  return s;
}
function Wt(t, e, n, o) {
  let s = t.midiAt(n, o),
    i = e.spell(s);
  return {
    s: n,
    f: o,
    midi: s,
    pc: B(s, 12),
    sp: i.sp,
    name: F(i.sp),
    pitch: Ge(s, i.sp),
    degree: i.degree,
    inScale: i.inScale,
    index: i.index,
    capoFret: o - t.capo,
  };
}
function Oe(t, e) {
  let n = t.open?.[e] ?? t.tuning[e],
    o = t.openSpellings[e];
  return { name: F(o), pitch: Ge(n, o), number: t.strings - e };
}
function bs(t, e) {
  for (let n = 1; n < e; n++) if (B(t * n, e) === 1) return n;
  return null;
}
var ht = window.IntervalInstruments.forModule.instruments(),
  Rn = {
    tonic: { letter: 0, acc: 0 },
    scale: "major",
    instrument: "guitar",
    tuning: "standard",
    capo: 0,
    hand: "right",
    tempo: 92,
    meter: { n: 4, d: 4 },
  },
  xo = {
    theme: "auto",
    labels: "notes",
    spacing: "compressed",
    haptics: "on",
    motion: "auto",
    text: "normal",
    volume: 0.8,
    sound: !0,
  },
  vs = { context: "interval.context.v1", prefs: "interval.prefs.v1" };
function Mo(t, e, n) {
  try {
    let o = n?.getItem(vs[t]);
    return o ? { ...e, ...JSON.parse(o) } : structuredClone(e);
  } catch {
    return structuredClone(e);
  }
}
function et(t) {
  let e = fe(t.tonic, t.scale),
    n = Ft[t.tuning],
    o = ht.find((s) => s.id === t.instrument);
  return {
    key: e.name(),
    keyShort: `${F(e.tonic)} ${ga(t.scale)}`,
    instrument: `${o?.name ?? "Guitar"}${n && !/^(standard)$/.test(n.id) ? ` \xB7 ${n.name.replace(/^Ukulele · /, "")}` : ""}${t.capo ? ` \xB7 capo ${t.capo}` : ""}`,
    tempo: `${t.tempo}`,
    meter: `${t.meter.n}/${t.meter.d}`,
  };
}
function ga(t) {
  return (
    {
      major: "major",
      minor: "minor",
      dorian: "Dorian",
      phrygian: "Phrygian",
      lydian: "Lydian",
      mixolydian: "Mixolydian",
      locrian: "Locrian",
      harmonicMinor: "harm. minor",
      melodicMinor: "mel. minor",
      phrygianDominant: "Phryg. dom.",
      majorPentatonic: "maj. pent.",
      minorPentatonic: "min. pent.",
    }[t] ?? t
  );
}
function ys(t, e) {
  let n = et(t),
    o = et(e),
    s = [];
  return (
    n.key !== o.key && s.push(`key ${n.key} \u2192 ${o.key}`),
    n.instrument !== o.instrument && s.push(`${n.instrument} \u2192 ${o.instrument}`),
    t.tempo !== e.tempo && s.push(`tempo ${t.tempo} \u2192 ${e.tempo}`),
    n.meter !== o.meter && s.push(`metre ${n.meter} \u2192 ${o.meter}`),
    t.hand !== e.hand && s.push(`${e.hand}-handed`),
    s
  );
}
function Ut(t) {
  let e = ht.find((n) => n.id === t.instrument) || ht[0];
  return gn({ tuningId: t.tuning, frets: e.frets, capo: t.capo });
}
var ba = () => {
  try {
    return globalThis.localStorage;
  } catch {
    return null;
  }
};
/* Portable Musical Scene v1: versioned URL-serializable contract shared by Library, Fretboard, Slide Rule, and Jam.
   Carries musical setup only (never playhead, audio input state, or open sheets). Display choices live inside optional `hint`. */
(function (root) {
  if (!root || root.IntervalScene) return;
  const normKey = (s) => {
    const m = /^([A-Ga-g])(##|bb|#|b|♯|♭)?$/.exec(String(s || "").trim());
    if (!m) return null;
    const acc = (m[2] || "").replace(/♯/g, "#").replace(/♭/g, "b");
    return m[1].toUpperCase() + acc;
  };
  const normRegion = (r) => {
    if (!r) return null;
    if (typeof r === "string") {
      const m = /^(\d{1,2})\s*[-:,]\s*(\d{1,2})$/.exec(r.trim());
      if (!m) return null;
      const from = Math.min(+m[1], +m[2]), to = Math.max(+m[1], +m[2]);
      return to <= 24 ? { from, to } : null;
    }
    if (typeof r === "object" && Number.isFinite(+r.from) && Number.isFinite(+r.to)) {
      const from = Math.max(0, Math.min(24, Math.round(+r.from)));
      const to = Math.max(from, Math.min(24, Math.round(+r.to)));
      return { from, to };
    }
    return null;
  };
  const normTargets = (t) => {
    if (!t) return null;
    const arr = Array.isArray(t) ? t : String(t).split(/[,\s]+/);
    const out = arr.map((x) => {
      if (typeof x === "number" && Number.isFinite(x)) return ((x % 12) + 12) % 12;
      const k = normKey(x);
      if (k) return k;
      if (/^\d{1,2}$/.test(String(x).trim())) return ((+x % 12) + 12) % 12;
      return null;
    }).filter((x) => x !== null);
    return out.length ? [...new Set(out)] : null;
  };
  function normalize(raw) {
    if (!raw || typeof raw !== "object") return { v: 1 };
    const out = { v: 1 };
    const tonic = normKey(raw.tonic || raw.key);
    if (tonic) out.tonic = tonic;
    const scale = raw.scale || raw.mode;
    if (typeof scale === "string" && /^[a-zA-Z0-9_-]+$/.test(scale.trim())) out.scale = scale.trim();
    if (typeof raw.chord === "string" && raw.chord.trim()) out.chord = raw.chord.trim().slice(0, 24);
    if (Array.isArray(raw.bars)) {
      const b = raw.bars.map((x) => String(x || "").trim()).filter(Boolean).slice(0, 32);
      if (b.length) out.bars = b;
    } else if (typeof raw.bars === "string" && raw.bars.trim()) {
      const b = raw.bars.trim().split(/\s+/).filter(Boolean).slice(0, 32);
      if (b.length) out.bars = b;
    }
    const tempo = +raw.tempo;
    if (Number.isFinite(tempo) && tempo >= 30 && tempo <= 260) out.tempo = Math.round(tempo);
    if (typeof raw.meter === "string" && /^\d{1,2}\/\d{1,2}$/.test(raw.meter.trim())) out.meter = raw.meter.trim();
    const region = normRegion(raw.region);
    if (region) out.region = region;
    const targets = normTargets(raw.targets);
    if (targets) out.targets = targets;
    if (typeof raw.name === "string" && raw.name.trim()) out.name = raw.name.trim().slice(0, 64);
    if (raw.hint && typeof raw.hint === "object") {
      const h = {};
      for (const [k, v] of Object.entries(raw.hint)) {
        if (/^(?:view|lens|tier|box|from|study)$/.test(k) && v != null && String(v).trim() !== "") h[k] = String(v).trim().slice(0, 32);
      }
      if (Object.keys(h).length) out.hint = h;
    }
    return out;
  }
  function toParams(input) {
    const s = normalize(input), p = new URLSearchParams();
    if (s.tonic) p.set("key", s.tonic);
    if (s.scale) p.set("scale", s.scale);
    if (s.chord) p.set("chord", s.chord);
    if (s.bars) p.set("bars", s.bars.join(" "));
    if (s.tempo) p.set("tempo", String(s.tempo));
    if (s.meter) p.set("meter", s.meter);
    if (s.region) p.set("region", `${s.region.from}-${s.region.to}`);
    if (s.targets) p.set("targets", s.targets.join(","));
    if (s.name) p.set("name", s.name);
    if (s.hint) {
      const hs = Object.entries(s.hint).map(([k, v]) => `${k}:${v}`).join(",");
      if (hs) p.set("hint", hs);
    }
    return p;
  }
  function fromParams(searchOrHash) {
    if (!searchOrHash) return { v: 1 };
    let qs = "";
    if (typeof searchOrHash === "string") {
      const qIdx = searchOrHash.indexOf("?");
      qs = qIdx >= 0 ? searchOrHash.slice(qIdx + 1) : searchOrHash;
    } else if (searchOrHash instanceof URLSearchParams) {
      qs = searchOrHash.toString();
    }
    const p = new URLSearchParams(qs);
    const hint = {};
    const rawHint = p.get("hint");
    if (rawHint) {
      for (const pair of rawHint.split(",")) {
        const [k, v] = pair.split(":");
        if (k && v) hint[k.trim()] = v.trim();
      }
    }
    if (p.get("from") && !hint.from) hint.from = p.get("from");
    return normalize({
      key: p.get("key") || p.get("tonic"),
      scale: p.get("scale") || p.get("mode"),
      chord: p.get("chord"),
      bars: p.get("bars"),
      tempo: p.get("tempo"),
      meter: p.get("meter"),
      region: p.get("region"),
      targets: p.get("targets"),
      name: p.get("name"),
      hint: Object.keys(hint).length ? hint : null,
    });
  }
  function href(route, input) {
    const clean = String(route || "fretboard/shapes").replace(/^#?\/?/, "");
    const qs = toParams(input).toString();
    return `#/${clean}${qs ? "?" + qs : ""}`;
  }
  function applyContext(api, input) {
    if (!api?.context?.set) return null;
    const s = normalize(input), patch = {};
    if (s.tonic && typeof pt === "function") {
      try { patch.tonic = pt(s.tonic).sp; } catch {}
    }
    if (s.scale && typeof ve !== "undefined" && ve[s.scale]) patch.scale = s.scale;
    if (s.tempo) patch.tempo = s.tempo;
    if (s.meter) {
      const [n, d] = s.meter.split("/").map(Number);
      if (n >= 1 && d >= 1) patch.meter = { n, d };
    }
    if (Object.keys(patch).length) api.context.set(patch, { silent: !1 });
    return s;
  }
  root.IntervalScene = Object.freeze({ VERSION: 1, normalize, toParams, fromParams, href, applyContext });
})(typeof window !== "undefined" ? window : globalThis);
function So({ storage: t = ba() } = {}) {
  let e = Mo("context", Rn, t),
    n = Mo("prefs", xo, t);
  (Ft[e.tuning] || (e.tuning = Rn.tuning), ve[e.scale] || (e.scale = Rn.scale));
  let o = new Set(),
    s = [],
    i = (r, keys = null) => o.forEach((c) => c({ kind: r, keys, context: e, prefs: n })),
    a = (includePrefs = false) => {
      try {
        t?.setItem(vs.context, JSON.stringify(e));
        if (includePrefs) t?.setItem(vs.prefs, JSON.stringify(n));
      } catch {}
    };
  return {
    get: () => e,
    prefs: () => n,
    set(r, { why: c = null, silent: d = !1 } = {}) {
      let f = va({ ...e, ...r }),
        p = ys(e, f);
      if (!p.length && JSON.stringify(f) === JSON.stringify(e)) return null;
      let u = { before: e, after: f, changes: p, why: c, at: Date.now() };
      return (s.push(u), s.length > 40 && s.shift(), (e = f), a(), i(d ? "context-silent" : "context"), u);
    },
    undo() {
      let r = s.pop();
      return r ? ((e = r.before), a(), i("context"), r) : null;
    },
    setPrefs(r, { requireSave = false } = {}) {
      // A display change must not write this tab's instrument or overwrite a
      // newer mute in another tab. Keep the usual in-memory fallback for edits.
      let saved = false;
      try {
        if (t) {
          const current = JSON.parse(t.getItem(vs.prefs) || "{}");
          t.setItem(vs.prefs, JSON.stringify({ ...current, ...r }));
          saved = true;
        }
      } catch {}
      if (requireSave && !saved) return false;
      n = { ...n, ...r };
      i("prefs", Object.keys(r || {}));
      return saved;
    },
    reset() {
      let r = { ctx: e, prefs: n };
      return (
        (e = structuredClone(Rn)),
        (n = structuredClone(xo)),
        a(true),
        i("context"),
        i("prefs"),
        () => {
          (({ ctx: e, prefs: n } = r), a(true), i("context"), i("prefs"));
        }
      );
    },
    subscribe(r) {
      return (o.add(r), () => o.delete(r));
    },
  };
}
function va(t) {
  {
    let R = window.IntervalInstruments?.resolve(t);
    R && (t = { ...t, instrument: R.inst.id, tuning: R.tun.id });
  }
  let e = ht.find((n) => n.id === t.instrument) || ht[0];
  return (
    e.tunings.includes(t.tuning) || (t = { ...t, tuning: e.tunings[0] }),
    (t.capo = Math.max(0, Math.min(9, t.capo | 0))),
    (t.tempo = Math.max(30, Math.min(260, Math.round(t.tempo)))),
    t
  );
}
function ks({ volume: t = 0.55 } = {}) {
  let e = null,
    n = null,
    o = new Map(),
    s = new Set(),
    i = [],
    a = 0;
  function r() {
    if (!e) {
      let u = globalThis.AudioContext || globalThis.webkitAudioContext;
      if (!u) return null;
      e = window.IntervalQuality ? window.IntervalQuality.newContext(u) : new u({ latencyHint: "interactive" });
      let m = e.createDynamicsCompressor();
      ((m.threshold.value = -14),
        (m.ratio.value = 3),
        (n = e.createGain()),
        (n.gain.value = t),
        n.connect(m).connect(e.destination));
    }
    return (e.state === "suspended" && e.resume(), e);
  }
  function c(u) {
    if (o.has(u)) return o.get(u);
    let m = $s(e.sampleRate, u),
      h = e.createBuffer(1, m.length, e.sampleRate);
    return (h.getChannelData(0).set(m), o.set(u, h), h);
  }
  function d(u, { when: m = 0, gain: h = 1, duration: w } = {}) {
    if (!r()) return null;
    let y = e.createBufferSource();
    y.buffer = c(u);
    let v = e.createGain();
    v.gain.value = h;
    let $ = e.createBiquadFilter();
    (($.type = "lowpass"), ($.frequency.value = 2400 + (u - 40) * 60), y.connect($).connect(v).connect(n));
    let x = e.currentTime + Math.max(0, m);
    return (
      y.start(x),
      w &&
        (v.gain.setValueAtTime(h, x + w),
        v.gain.exponentialRampToValueAtTime(1e-4, x + w + 0.12),
        y.stop(x + w + 0.15)),
      s.add(y),
      (y.onended = () => s.delete(y)),
      y
    );
  }
  function f(u, { onStep: m, onDone: h, muted: w = !1 } = {}) {
    p();
    let y = ++a,
      v = w ? null : r(),
      $ = v ? 0.06 : 0;
    u.forEach((k, T) => {
      (v && d(k.midi, { when: $ + k.t, duration: k.dur }),
        i.push(
          setTimeout(() => y === a && m?.(k, T), ($ + k.t + (v ? window.IntervalFeel?.audioLatency(e) || 0 : 0)) * 1e3),
        ));
    });
    let x = u.length ? u[u.length - 1].t + (u[u.length - 1].dur || 0.3) : 0;
    return (i.push(setTimeout(() => y === a && h?.(), ($ + x + 0.1) * 1e3)), { id: y, stop: p });
  }
  function p() {
    (a++, i.forEach(clearTimeout), (i = []));
    for (let u of s)
      try {
        u.stop();
      } catch {}
    s.clear();
  }
  return {
    play: d,
    sequence: f,
    stop: p,
    unlock: r,
    get available() {
      return !!(globalThis.AudioContext || globalThis.webkitAudioContext);
    },
    get context() {
      return e;
    },
  };
}
function $s(t, e, { seed: n = 1, a4: A = 440 } = {}) {
  let o = A * Math.pow(2, (e - 69) / 12),
    s = t / o,
    i = Math.min(2.6, 1.2 + 80 / o),
    a = Math.floor(t * i),
    r = new Float32Array(a),
    c = s - 0.5,
    d = Math.ceil(s) + 2,
    f = n >>> 0 || 1,
    p = () => ((f = (f * 1664525 + 1013904223) >>> 0) / 4294967296) * 2 - 1,
    u = 0,
    m = Math.min(0.85, 0.35 + o / 1600);
  for (let k = 0; k < d && k < a; k++) ((u += m * (p() - u)), (r[k] = u));
  let h = 0;
  for (let k = 0; k < d; k++) h += r[k];
  h /= d;
  for (let k = 0; k < d; k++) r[k] -= h;
  let w = Math.pow(Math.pow(0.001, 1 / (i * o)), 0.5),
    y = (k) => {
      let T = Math.floor(k),
        C = k - T;
      return T < 0 ? 0 : r[T] * (1 - C) + (r[T + 1] || 0) * C;
    };
  for (let k = d; k < a; k++) r[k] = w * 0.5 * (y(k - c) + y(k - c - 1));
  let v = 0;
  for (let k = 0; k < a; k++) v = Math.max(v, Math.abs(r[k]));
  let $ = v > 0 ? 0.9 / v : 1,
    x = Math.floor(t * 0.25);
  for (let k = 0; k < a; k++) {
    let T = $;
    (k < 48 && (T *= k / 48), k > a - x && (T *= (a - k) / x), (r[k] *= T));
  }
  return r;
}
var ya = 0.12,
  ka = 25;
// Set only during a board's onCell callback. A different pitch, an
// ambiguous score or an unrelated audition has no physical contact.
let keyContact;
function inkContact(board, midi, s, f) {
  const inst = board?.parentElement?.__udf?.instrument, open = inst?.midi?.[s];
  if (!Number.isInteger(s) || !Number.isFinite(open)) return;
  f ??= midi - open;
  if (Number.isInteger(f) && open + f === midi && f >= Math.max(inst.capo || 0, inst.starts?.[s] || 0))
    return { board, s, f };
}
function To(t) {
  // Restore the band before the first unlock, including a saved mute.
  const initial = t.prefs();
  window.IntervalBand?.setVolume?.(initial.sound === false ? 0 : initial.volume ?? 0.8);
  let e = null,
    n = null,
    o = new Map(),
    s = new Set(),
    i = null,
    a = { playing: !1 };
  function r() {
    if (e) return e;
    let k = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!k) return null;
    e = (() => {
      try {
        window.IntervalBand?.unlock(false);
        let b = window.IntervalBand?.transport?.ctx;
        if (b) return b;
      } catch {}
      return window.IntervalQuality ? window.IntervalQuality.newContext(k) : new k({ latencyHint: "interactive" });
    })();
    /* audio-lean v1: the band's context */ let T = e.createDynamicsCompressor();
    return (
      (T.threshold.value = -14),
      (T.ratio.value = 3),
      (n = e.createGain()),
      (n.gain.value = t.prefs().volume),
      n.connect(T).connect(e.destination),
      e
    );
  }
  let c = () => {
    let k = r();
    k && k.state !== "running" && k.resume();
    try {
      window.IntervalBand?.unlock(false);
    } catch {}
  };
  (globalThis.addEventListener?.("pointerdown", c, { capture: !0 }),
    globalThis.addEventListener?.("keydown", c, { capture: !0 }));
  let d = () => t.prefs().sound && r();
  function f(k, a4 = 440) {
    let key = a4 === 440 ? k : `${k}:${a4}`;
    if (!o.has(key)) {
      let T = $s(e.sampleRate, k, { seed: k * 7 + 3, a4 }),
        C = e.createBuffer(1, T.length, e.sampleRate);
      (C.copyToChannel(T, 0), o.set(key, C));
    }
    return o.get(key);
  }
  function p() {
    let k = e.createGain();
    return (k.connect(n), k);
  }
  function u(k, T, C, { dur: L = 1.6, vel: _ = 0.8, str: Sx = null, exact: ex = !1, releaseAt, contact, a4 = 440 } = {}) {
    // Written string ends and their marker steps share this context. The
    // local synth below also observes exact durations if the clocks differ.
    const timed = releaseAt != null;
    if (!(a4 && Math.abs(a4 - 440) > 0.05) && (!timed || window.IntervalBand?.transport?.ctx === e) &&
        window.IntervalBand?.note(T, C - e.currentTime, { vel: _, dur: L, str: Sx, exact: ex, at: timed ? C : null, releaseAt, contact })) return;
    let q = e.createBufferSource();
    q.buffer = f(T, a4);
    let ee = e.createGain();
    if (ex) {
      const floor = Math.max(0.015, L),
        ramp = Math.min(0.006, floor * 0.25);
      (ee.gain.setValueAtTime(0, C),
        ee.gain.linearRampToValueAtTime(_ * 0.55, C + ramp),
        ee.gain.setValueAtTime(_ * 0.55, C + Math.max(ramp, floor - ramp)),
        ee.gain.linearRampToValueAtTime(0, C + floor),
        q.connect(ee).connect(k),
        q.start(C),
        q.stop(C + floor + 0.015));
    } else (ee.gain.setValueAtTime(_ * 0.55, C),
      ee.gain.setTargetAtTime(0, C + L, 0.08),
      q.connect(ee).connect(k),
      q.start(C),
      q.stop(C + L + 0.6));
    if (contact) {
      if (i?.bus === k) i.localInk = true;
      try { window.IntervalNib?.local?.(e, C, L, _, contact); } catch {}
    }
  }
  function m(k, T, C, { strum: L = 0.014, dur: _ = 1.6, vel: q = 0.7, down: ee = !0, strings: ss = null, exact: ex = !1, contact } = {}) {
    // the hand v1: a chord is strummed by the band's guitarist's hand when the recorded guitar is ready
    if (T.length > 1 && window.IntervalBand?.strum?.(T, C - e.currentTime, { vel: q, down: ee, dur: _, roll: L, strings: ss, exact: ex, contact })) return;
    // Sort indices so a unison keeps both fingering positions.
    T.map((_, j) => j).sort((a, b) => ee ? T[a] - T[b] : T[b] - T[a]).forEach((j, V) =>
      u(k, T[j], C + V * L, { dur: _, vel: q * (1 - V * 0.04), exact: ex, contact: singleContact(contact, j) }),
    );
  }
  function singleContact(contact, j) {
    return contact && { board: contact.board, ...contact.positions[j], dir: contact.dir };
  }
  let h = null;
  function w() {
    if (!h) {
      h = e.createBuffer(1, e.sampleRate, e.sampleRate);
      let k = h.getChannelData(0),
        T = 12345;
      for (let C = 0; C < k.length; C++) k[C] = ((T = (T * 1103515245 + 12345) >>> 0) / 4294967296) * 2 - 1;
    }
    return h;
  }
  function y(k, T, C, L = 0.8, timed = false) {
    if (window.IntervalBand?.drum(T, C - e.currentTime, L, timed && window.IntervalBand.transport?.ctx === e ? C : null)) return;
    let _ = e.createGain();
    if ((_.connect(k), T === "kick")) {
      let D = e.createOscillator();
      (D.frequency.setValueAtTime(130, C),
        D.frequency.exponentialRampToValueAtTime(42, C + 0.12),
        _.gain.setValueAtTime(L * 1, C),
        _.gain.exponentialRampToValueAtTime(0.001, C + 0.34),
        D.connect(_),
        D.start(C),
        D.stop(C + 0.36));
      return;
    }
    let q = e.createBufferSource();
    q.buffer = w();
    let ee = e.createBiquadFilter(),
      Q = 0.06;
    if (T === "snare" || T === "rim") {
      ((ee.type = "bandpass"),
        (ee.frequency.value = T === "rim" ? 2600 : 1800),
        (ee.Q.value = T === "rim" ? 4 : 0.7),
        (Q = T === "rim" ? 0.05 : 0.18));
      let D = e.createOscillator(),
        V = e.createGain();
      (D.frequency.setValueAtTime(T === "rim" ? 520 : 190, C),
        V.gain.setValueAtTime(L * 0.5, C),
        V.gain.exponentialRampToValueAtTime(0.001, C + 0.08),
        D.connect(V).connect(k),
        D.start(C),
        D.stop(C + 0.1));
    } else if (T === "hat" || T === "open" || T === "ride")
      ((ee.type = "highpass"),
        (ee.frequency.value = T === "ride" ? 5200 : 7e3),
        (Q = T === "open" ? 0.32 : T === "ride" ? 0.4 : 0.045),
        (L *= T === "ride" ? 0.35 : 0.5));
    else if (T === "click" || T === "accent") {
      let D = e.createOscillator();
      ((D.frequency.value = T === "accent" ? 1760 : 1180),
        _.gain.setValueAtTime(L * 0.45, C),
        _.gain.exponentialRampToValueAtTime(0.001, C + 0.05),
        D.connect(_),
        D.start(C),
        D.stop(C + 0.06));
      return;
    }
    (_.gain.setValueAtTime(L, C),
      _.gain.exponentialRampToValueAtTime(0.001, C + Q),
      q.connect(ee).connect(_),
      q.start(C),
      q.stop(C + Q + 0.02));
  }
  function v(k = 90) {
    if (!i) return;
    let T = i;
    if (T.kind === "external") {
      ((i = null), T.stop?.(), T.onDone?.(), $({ playing: !1 }));
      return;
    }
    try {
      window.IntervalBand?.stopNotes();
    } catch {}
    // A local score can stop before a band node exists to send a retire.
    if (T.localInk) try { window.IntervalNib?.stop?.(e); } catch {}
    if (((i = null), T.timers.forEach(clearTimeout), clearInterval(T.tick), e)) {
      let C = e.currentTime;
      T.speech?.forEach(source => source.stop(C + k / 1e3));
      (T.bus.gain.cancelScheduledValues(C),
        T.bus.gain.setValueAtTime(T.bus.gain.value, C),
        T.bus.gain.linearRampToValueAtTime(0, C + k / 1e3),
        setTimeout(() => T.bus.disconnect(), k + 50));
    }
    (T.onDone?.(), $({ playing: !1 }));
  }
  function $(k) {
    ((a = k), s.forEach((T) => T(k)));
  }
  function x(k, T) {
    let F = window.IntervalFeel,
      L =
        F && F.atAudio
          ? F.atAudio(e, k, T, "score")
          : setTimeout(T, Math.max(0, (k - e.currentTime + (F?.audioLatency(e) || 0)) * 1e3));
    i?.timers.push(L);
  }
  return {
    adopt(k, T) {
      (i && i.kind === "external" ? (i.stop = T) : (v(40), (i = { timers: [], kind: "external", stop: T })),
        $({ playing: !0, ...k }));
    },
    update(k) {
      i && i.kind === "external" && $({ ...a, ...k });
    },
    isExternal: () => i?.kind === "external",
    unlock: c,
    decodeSpeech: bytes => r().decodeAudioData(bytes),
    isPlaying: () => !!i,
    current: () => a,
    setVolume: (k) => {
      try {
        window.IntervalBand?.setVolume(k);
      } catch {}
      n && n.gain.setTargetAtTime(k, e.currentTime, 0.03);
    },
    onTransport(k) {
      return (s.add(k), () => s.delete(k));
    },
    audition(k, { strum: T = 0.012, src: S = "audition", contact = keyContact, a4 = 440 } = {}) {
      let _ = [].concat(k);
      if (window.IntervalFeel?.pressed?.(_)) return;
      if (!d()) return;
      let C = n,
        L = e.currentTime + 0.002;
      if (contact && !inkContact(contact.board, _[0], contact.s, contact.f)) contact = undefined;
      _.length > 1 ? m(C, _, L, { strum: T }) : u(C, _[0], L, { contact, a4 });
      let ev = () =>
        globalThis.dispatchEvent?.(new CustomEvent("ivl-notes", { detail: { midis: _, vel: 0.7, dur: 1.2, src: S } }));
      S === "audition" ? ev() : setTimeout(ev, (window.IntervalFeel?.audioLatency(e) || 0) * 1e3);
    },
    playScore(
      k,
      {
        tempo: T = 90,
        owner: C = "Example",
        label: L = "",
        countIn: _ = 0,
        onStart,
        onStep: q,
        onDone: ee,
        place: Q,
        href: D,
        exact: ex = !1,
        inkBoard,
      } = {},
    ) {
      if ((v(40), !d())) return ee?.();
      let V = p(),
        ce = 60 / T,
        Ee = e.currentTime + 0.08;
      i = { bus: V, timers: [], kind: "score", onDone: ee };
      for (let J = 0; J < _; J++) y(V, J === 0 ? "accent" : "click", Ee + J * ce, 0.7);
      let U = Ee + _ * ce,
        re = U;
      function position(J) {
        if (!inkBoard) return;
        const id = typeof J.id === "string" && /^(\d+):(\d+)$/.exec(J.id);
        const s = J.pos?.s ?? (id ? +id[1] : J.str);
        const contact = inkContact(inkBoard, J.midi, s, J.pos?.f ?? (id ? +id[2] : undefined));
        if (contact && J.art === 'hammer-on') contact.art = J.art;
        return contact;
      }
      function strokeContact(notes, down) {
        if (!inkBoard) return;
        const positions = notes.map(position);
        if (positions.every((p, j) => p && p.s === notes[j].str))
          return { board: inkBoard, positions: positions.map(({ s, f, art }) => ({ s, f, art })), dir: down ? 1 : -1 };
      }
      // the hand v1: a strum a score writes out note by note (three or more notes on neighbouring strings, a few
      // hundredths of a beat apart, or notes at one instant) is one stroke of the band's guitarist's hand. Its lights
      // and steps stay where the score put them; only the sound is the hand's. A note that names its string plays there.
      let Hs = new Map();
      if (!ex) {
        let run = [], dir = 0;
        const shut = () => {
          const inst = run.length > 1 && run.every((J) => J.at === run[0].at);
          if ((run.length >= 3 || inst) && new Set(run.map((J) => J.str)).size === run.length)
            Hs.set(run[0], { all: run, down: inst ? !0 : dir >= 0 });
          ((run = []), (dir = 0));
        };
        for (let J of k) {
          const ok = J.midi !== void 0 && !J.midis && !J.drum && Number.isInteger(J.str);
          if (!ok) { shut(); continue; }
          if (run.length) {
            const P = run[run.length - 1], gap = J.at - P.at, d = Math.sign(J.str - P.str);
            if (gap < 0 || gap > 0.05 || d === 0 || (gap > 0 && dir !== 0 && d !== dir) || (gap === 0 && run.some((X) => X.at !== J.at)) || (gap > 0 && run.length > 1 && run.every((X) => X.at === run[0].at))) shut();
            else if (gap > 0 && dir === 0) dir = d;
          }
          run.push(J);
        }
        shut();
      }
      let Hin = new Set(), Hall = new Set(), stroke = new Map();
      for (let H of Hs.values()) for (let J of H.all) Hall.add(J);
      // a tune written over the chords: a string the tune has just taken (up to 0.6 of a beat before the stroke, or
      // with it) is left to the tune, as one guitar would; the stroke plays the chord's other strings
      const lone = k.filter((J) => J.midi !== void 0 && Number.isInteger(J.str) && !Hall.has(J));
      for (let [J0, H] of Hs) {
        const P0 = U + J0.at * ce, dur = Math.max(...H.all.map((J) => Math.max(0.25, (J.len ?? 1) * ce * 1.1)));
        const play = H.all.filter((J) => !lone.some((N) => N.str === J.str && J0.at - N.at <= 0.6 && J0.at - N.at >= -0.06));
        if (play.length >= 2 && window.IntervalBand?.strum?.(play.map((J) => J.midi), P0 - e.currentTime, { vel: 0.7, down: H.down, dur, strings: play.map((J) => J.str), contact: strokeContact(play, H.down) }))
          for (let J of H.all) {
            Hin.add(J);
            if (play.includes(J)) stroke.set(J, dur);
          }
      }
      for (let J of k) {
        // An occupied melody string keeps ringing. It has no new contact.
        if (Hin.has(J) && !stroke.has(J)) continue;
        let Pe = U + J.at * ce,
          Ie = stroke.get(J) ?? (ex ? Math.max(0.015, (J.len ?? 1) * ce) : Math.max(0.25, (J.len ?? 1) * ce * 1.1)),
          Vv = J.vel ?? 0.8;
        const contact = J.midis
          ? J.strings && strokeContact(J.midis.map((midi, j) => ({ midi, str: J.strings[j] })), J.down !== !1)
          : position(J);
        // A recorded voice replaces the instrument but retains its MIDI
        // cues. A separate contact or spoken cue can sound alongside it.
        const recorded = J.recording && J.recording instanceof AudioBuffer;
        if (recorded || J.speech) for (const buffer of [J.recording, J.speech]) {
          if (!(buffer instanceof AudioBuffer)) continue;
          const source = e.createBufferSource();
          source.buffer = buffer;
          source.connect(V);
          source.start(Pe);
          (i.speech ||= []).push(source);
        }
        (recorded || Hin.has(J)
          ? 0
          : J.chunk
          ? (window.IntervalBand?.chunk?.(J.midis || (J.midi != null ? [J.midi] : [64]), Math.max(0, Pe - e.currentTime), { vel: Vv }) || y(V, "rim", Pe, Vv * 0.65))
          : J.midis
          ? ex
            ? (window.IntervalBand?.strum?.(J.midis, Pe - e.currentTime, { vel: Vv, down: J.down !== !1, dur: Ie, roll: J.roll ?? 0.018, strings: J.strings || null, exact: !0, contact }) || J.midis.forEach((mm, j) => u(V, mm, Pe, { dur: Ie, vel: Vv, exact: !0, contact: singleContact(contact, j) })))
            : m(V, J.midis, Pe, { dur: Ie, vel: J.vel ?? 0.7, strings: J.strings || null, down: J.down !== !1, strum: J.roll ?? 0.014, contact })
          : J.midi !== void 0 && u(V, J.midi, Pe, { dur: Ie, vel: Vv, str: J.str, exact: ex, contact,
              releaseAt: ex && Number.isInteger(J.str) && Number.isFinite(J.end) && J.end > J.at ? U + J.end * ce : undefined }),
          (J.midis || J.midi !== void 0) &&
            x(Pe, () =>
              globalThis.dispatchEvent?.(
                new CustomEvent("ivl-notes", {
                  detail: { midis: J.midis || [J.midi], vel: ex ? Vv : J.vel ?? 0.7, dur: Ie, src: "score" },
                }),
              ),
            ),
          J.drum && y(V, J.drum, Pe, Vv, ex && !!onStart),
          x(Pe, () => q?.(J, Ie)),
          (re = Math.max(re, Pe + Ie)));
      }
      ($({ playing: !0, owner: C, label: L, beats: 0, beat: -1, tempo: T, place: Q, href: D }),
        x(re + 0.1, () => v(60)));
      // A player can tap ahead of a scheduled beat, before its visual cue.
      onStart?.({ context: e, start: U, secondsPerBeat: ce });
    },
    startTransport(k) {
      if ((v(40), !d())) return !1;
      let T = p(),
        C = k.stepsPerBeat || 4,
        L = k.beatsPerBar || 4,
        _ = 0,
        q = 0,
        ee = e.currentTime + 0.1;
      ((i = { bus: T, timers: [], kind: "transport", program: k, onDone: k.onDone }),
        $({
          playing: !0,
          owner: k.owner,
          label: k.label?.(0, 0) ?? "",
          beats: L,
          beat: -1,
          tempo: k.tempo ? k.tempo() : t.get().tempo,
          // the shared tempo drives it (so the dock may change it), or it keeps a tempo of its own
          follows: !k.tempo || !!k.followsTempo,
          place: k.place,
          carryJam: !!k.carryJam,
          href: k.href,
        }));
      let Q = () => {
        for (; i && ee < e.currentTime + ya; ) {
          let D = k.tempo ? k.tempo() : t.get().tempo,
            V = 60 / D / C,
            ce = k.swing && q % 2 === 1 ? V * k.swing : 0,
            Ee = ee + ce;
          for (let J of k.steps(_, q) || [])
            (J.drum && y(T, J.drum, Ee, J.vel ?? 0.8),
              J.midis && m(T, J.midis, Ee, { dur: J.dur ?? V * C * 1.8, vel: J.vel ?? 0.6, down: J.down ?? !0 }),
              J.midi !== void 0 && u(T, J.midi, Ee, { dur: J.dur ?? V * C, vel: J.vel ?? 0.7 }),
              (J.midis || J.midi !== void 0) &&
                x(Ee, () =>
                  globalThis.dispatchEvent?.(
                    new CustomEvent("ivl-notes", {
                      detail: { midis: J.midis || [J.midi], vel: J.vel ?? 0.6, dur: J.dur ?? V * C * 1.8 },
                    }),
                  ),
                ));
          let U = _,
            re = q;
          (x(Ee, () => {
            (k.onStep?.(U, re, Math.floor(re / C)),
              re % C === 0 &&
                $({
                  playing: !0,
                  owner: k.owner,
                  label: k.label?.(U, re) ?? "",
                  beats: L,
                  beat: Math.floor(re / C),
                  tempo: D,
                  follows: !k.tempo || !!k.followsTempo,
                  place: k.place,
                  carryJam: !!k.carryJam,
                  href: k.href,
                }));
          }),
            (ee += V),
            q++,
            q >= L * C && ((q = 0), _++));
        }
      };
      return ((i.tick = setInterval(Q, ka)), Q(), !0);
    },
    stopAll(k) {
      // leave release v1: given a length (leaving a place), whatever is playing lets go over it: the band engine's
      // voices and a partner fade with it, this bus ramps down. A note left ringing from the neck is not "playing"
      // and keeps its own decay, as before.
      if (k > 0 && i) {
        try {
          window.IntervalBand?.release?.(k);
        } catch {}
      }
      v(k > 0 ? k : 90);
    },
  };
}
var Co = {
  major: "major",
  maj: "major",
  ionian: "major",
  minor: "minor",
  min: "minor",
  m: "minor",
  aeolian: "minor",
  dorian: "dorian",
  phrygian: "phrygian",
  lydian: "lydian",
  mixolydian: "mixolydian",
  locrian: "locrian",
  "harmonic minor": "harmonicMinor",
  "melodic minor": "melodicMinor",
  "phrygian dominant": "phrygianDominant",
  "major pentatonic": "majorPentatonic",
  "minor pentatonic": "minorPentatonic",
  pentatonic: "minorPentatonic",
  blues: "minorPentatonic",
};
function $a(t) {
  let e = /^\s*([a-g])\s*(#|♯|b|♭)?\s*(.*?)\s*$/i.exec(t);
  if (!e) return null;
  let n = e[3].toLowerCase().replace(/\s+/g, " "),
    o = n === "" ? "major" : Co[n];
  if (!o || (n && !Co[n])) return null;
  let s = e[2] ? (/[#♯]/.test(e[2]) ? 1 : -1) : 0;
  return { tonic: { letter: "CDEFGAB".indexOf(e[1].toUpperCase()), acc: s }, scale: o };
}
function wa(t) {
  let n = [
    ["Home", "Pinned music and recent discoveries", "#/stand", "home", "stand home resume pins pinned recent"],
    ["Fretboard", "Every note of the key on the neck", "#/fretboard", "fretboard", "neck explore"],
    ["Library", "Reference, guides and studies", "#/library", "library", "read lessons articles"],
    [
      "Library \xB7 Chord book",
      "Every grip for every chord, on the instrument in your hands",
      "#/library/chords",
      "chord-book",
      "chord chords grips grip shapes voicings dictionary chart barre open caged triads drop shell power arpeggio",
      !0,
    ],
    [
      "Library \xB7 Terms",
      "Musical terms explained in plain language for your instrument",
      "#/library/terms",
      "read",
      "terms glossary dictionary words definitions vocabulary what is meaning",
      !0,
    ],
    [
      "Tools",
      "Compare chords, find notes and explore sounds",
      "#/practice",
      "tools",
      "tools toolbox compare chord changes notes",
    ],
    [
      "Jam",
      "Play along with a progression and a groove",
      "#/jam",
      "jam",
      "backing track accompaniment groove drums progression play along",
    ],
    /* app audit v1: the Fretboard as it is (Neck · Boxes · Chords · Intervals · Keys, NAVIGATION.md), each old view
       under the tab that took its job; the old words stay in the keywords, so "shapes" or "seams" still find them */
    [
      "Fretboard \xB7 Neck",
      "Follow the blue home squares from box to box across the neck",
      "#/fretboard",
      "note-map",
      "neck whole neck scale shapes scale shapes positions step walk caged pentatonic 3 per string three notes per string 3nps map notes where",
      !0,
    ],
    [
      "Fretboard \xB7 Boxes",
      "Every box of the scale: stacked up the neck, close up, and joined to its neighbours",
      "#/fretboard/boxes",
      "shape",
      "boxes box sheet shapes scale shapes caged positions patterns pentatonic boxes 3 per string three notes per string 3nps fingering fingers finger box one box one shape hand memorise memorize stack close-ups",
      !0,
    ],
    [
      "Fretboard \xB7 Boxes: Joins",
      "Each pair of neighbouring boxes in one drawing, and the notes they share",
      "#/fretboard/boxes?mode=join",
      "caged",
      "joins join connect route bridge next shape shift position change seams seam overlap shared notes doorway doorways compare neighbours other fingerings alternative routes slide",
      !0,
    ],
    [
      "Fretboard \xB7 Boxes: How 3 per string is built",
      "Three notes per string, fragment by fragment",
      "#/fretboard/build",
      "build",
      "build 3nps three notes per string construct pattern shape how it is built",
      !0,
    ],
    [
      "Fretboard \xB7 Neck: Same note elsewhere",
      "Tap a note to find the same pitch and its octaves",
      "#/fretboard/shapes?box=all&matches=1",
      "octaves",
      "same note elsewhere map notes octaves octave unison where repeats",
      !0,
    ],
    [
      "Fretboard \xB7 Neck: One string",
      "The scale laid out along a single string",
      "#/fretboard/string",
      "spot",
      "one string single string linear horizontal along the string",
      !0,
    ],
    [
      "Fretboard \xB7 Chords",
      "Chords of the key, CAGED chord shapes, voice leading",
      "#/fretboard/chords",
      "triad",
      "chords caged voice leading triads inversions chord box",
      !0,
    ],
    [
      "Fretboard \xB7 Chords: What stays",
      "The notes two chords share, held in place",
      "#/fretboard/common",
      "common",
      "common tones what stays shared notes pivot chord change voice leading",
      !0,
    ],
    [
      "Fretboard \xB7 Chords: Guide tones",
      "Thirds and sevenths leading through ii\u2013V\u2013I",
      "#/fretboard/guide",
      "phrase",
      "guide tones voice leading lines thirds sevenths ii v i jazz",
      !0,
    ],
    [
      "Fretboard \xB7 Intervals",
      "How far apart? Every place an interval lands, its shape, spelling and sound",
      "#/fretboard/intervals",
      "interval",
      "interval guide distance third fifth octave tritone shape inversion fragment pattern patterns repeat motif sequence g b shift seam b string major third tuning bend",
      !0,
    ],
    [
      "Fretboard \xB7 Harmony · Mode ruler",
      "Compare modes with the same root or the same notes",
      "#/fretboard/modes",
      "mode-rule",
      "harmony modes mode ruler mode rule scale ruler mode atlas slide rule dorian lydian mixolydian phrygian aeolian locrian parallel relative chords stacked thirds exotic scales scale names melodic minor harmonic minor harmonic major altered lydian dominant phrygian dominant spanish gypsy hungarian byzantine hirajoshi neapolitan",
      !0,
    ],
    [
      "Fretboard \xB7 Harmony · Circle of Fifths",
      "Find nearby keys and the chords they share",
      "#/fretboard/keys",
      "fifths-compass",
      "harmony fifths compass circle of fifths keys key signature relative minor sharps flats",
      !0,
    ],
    [
      "Jam \xB7 Follow the chords",
      "Each chord\u2019s tones, marked on your scale as the progression moves",
      "#/jam?follow=1&fit=1",
      "target",
      "follow the changes follow chords chord tones progression targets arpeggio",
      !0,
    ],
    [
      "Jam \xB7 ii\u2013V\u2013I study",
      "Three chords, one set of notes, three perspectives",
      "#/jam/ii-v-i",
      "prog-xray",
      "ii v i two five one jazz dorian mixolydian improvise",
      !0,
    ],
    [
      "Jam \xB7 Dorian vamp",
      "Improvise over a vamp that carries the major 6th",
      "#/jam/vamp-dorian",
      "loop",
      "dorian vamp modal improvise",
      !0,
    ],
  ].map(([o, s, i, a, r, c]) => ({ group: "Go to", title: o, sub: s, href: i, icon: a, kw: r, deep: c }));
  n.push(...ivTools.entries());
  return (
    n.push(
      {
        group: "Actions",
        title: "Key and instrument",
        sub: "Key, scale, instrument and tuning  \xB7  K",
        run: () => t.openContext(),
        icon: "key",
        kw: "key scale mode labels degrees names",
      },
      {
        group: "Actions",
        title: "Pulse \xB7 Metronome",
        sub: "Tempo, metre, subdivisions and feel  \xB7  M",
        run: () => (window.IntervalRhythm?.open ? window.IntervalRhythm.open() : t.openContext()),
        icon: "metronome",
        kw: "pulse metronome tempo bpm tap click beat meter time signature subdivisions groove",
      },
      {
        group: "Actions",
        title: "Instrument and tuning",
        sub: "Guitar, bass, ukulele or banjo, tuning, capo, hand",
        run: () => t.openContext({ expand: "inst" }),
        icon: "fretboard",
        kw: "instrument tuning capo ukulele guitar bass banjo 7-string 8-string extended range left handed drop d dadgad open g low g high g",
      },
      {
        group: "Actions",
        title: "Tuner",
        sub: "Listen to your strings, or tune by ear  \xB7  T",
        run: () => window.IntervalTunerOpen?.(),
        icon: "tuner",
        kw: "tuner tune tuning in tune out of tune flat sharp pitch strings a440 calibration microphone audio interface minifuse scarlett reference note",
      },
      // colour check v2: see the app as people with red-green colour blindness, or no colour vision, see it.
      // For this visit only: it isn't a setting, and a reload ends it.
      ...[
        ["grey", "greyscale", "No colour at all: roots, chord tones and colour notes should still read by shape"],
        ["deutan", "red\u2013green (deutan)", "The most common red\u2013green type"],
        ["protan", "red\u2013green (protan)", "The other common red\u2013green type"],
        ["off", "off", "Back to full colour"],
      ].map(([v, name, sub]) => ({
        group: "Actions",
        searchOnly: !0,
        title: `Colour check: ${name}`,
        sub,
        run: () => {
          window.__ivSessionCheck = v === "off" ? null : v;
          document.documentElement.dataset.check = v;
        },
        icon: "eye",
        kw: "colour color check preview blind blindness cvd accessibility greyscale grayscale deutan protan red green " + v,
      })),
      {
        group: "Actions",
        title: "Settings",
        task: "settings",
        sub: "Paper or black paper, text size, motion, sound, your data",
        run: () => t.openSettings(),
        icon: "gear",
        kw: "settings preferences dark light theme graphite paper text size volume mute motion reset",
      },
      {
        group: "Actions",
        searchOnly: !0,
        title: "Feel diagnostics",
        sub: "Tap-to-sound delay, light and sound sync, timing",
        run: () => window.IntervalFeel?.diagnostics?.open(),
        icon: "band",
        kw: "feel diagnostics latency delay lag timing sync calibration tap",
      },
    ),
    n
  );
}
function xa(t) {
  let e = {};
  try {
    e = JSON.parse(IntervalStore.get("interval.library.v1") || "{}");
  } catch {}
  let n = new Map((t.content?.readings ?? []).map((o) => [o.id, o]));
  return Object.entries(e.visited || {})
    .sort((o, s) => s[1] - o[1])
    .slice(0, 3)
    .map(([o]) => n.get(o))
    .filter(Boolean)
    .map((o) => ({ group: "Recent", title: o.title, sub: o.summary, href: `#/library/${o.id}`, icon: "library" }));
}
var Ma = ["Go to", "Chords", "Tools", "Practice", "Terms", "Readings", "Sections", "Actions"],
  Sa = { "Go to": 4, Chords: 8, Tools: 3, Practice: 5, Terms: 5, Readings: 8, Sections: 5, Actions: 3 };
function Ao(t, e) {
  let scope = "all",
    scopes = window.ivFindScopes || [
      { id: "all", label: "All" },
      { id: "practice", label: "Tools" },
      { id: "library", label: "Library" },
      { id: "terms", label: "Terms" },
      { id: "chords", label: "Chords" },
    ],
    n = l("input", {
      type: "search",
      placeholder: "Find a tool, guide, term, chord or key",
      "aria-label": "Find",
      "aria-controls": "iv-find-list",
      "aria-autocomplete": "list",
      autocomplete: "off",
      spellcheck: "false",
      "data-k": "find-input",
    }),
    scopeBar = l("div", { class: "iv-find-scopes", role: "radiogroup", "aria-label": "Filter Find by scope" }),
    srStatus = l("div", { class: "iv-sr", role: "status", "aria-live": "polite" }),
    o = l("ul", { class: "iv-find-list", id: "iv-find-list", role: "listbox", "aria-label": "Results" }),
    s = l(
      "dialog",
      { class: "iv-find", "aria-label": "Find" },
      l(
        "div",
        { class: "iv-find-in" },
        l(
          "div",
          { class: "iv-find-field" },
          Be("search"),
          n,
          l(
            "button",
            { type: "button", class: "iv-btn is-quiet", "aria-label": "Close", onclick: () => s.close(), html: "" },
            Be("close"),
          ),
        ),
        scopeBar,
        srStatus,
        o,
        l(
          "div",
          { class: "iv-find-hint" },
          "Try a key like \u201Cd dorian\u201D, a chord like \u201CAm7\u201D, or a topic.  \u2191 \u2193 Enter \xB7 Esc",
        ),
      ),
    );
  (s.addEventListener("click", (u) => u.target === s && s.close()), t.appendChild(s));
  let i = null,
    loadingTerms = false,
    indexedTerms = false,
    a = [],
    r = 0,
    paintScopes = () => {
      be(
        scopeBar,
        ...scopes.map((sc) =>
          l(
            "button",
            {
              type: "button",
              role: "radio",
              class: "iv-find-scope",
              "aria-checked": String(scope === sc.id),
              "data-k": `find-scope-${sc.id}`,
              onclick: () => {
                scope = sc.id;
                paintScopes();
                a = d(n.value);
                r = 0;
                f();
                n.focus();
              },
            },
            sc.label,
          ),
        ),
      );
    },
    c = () => {
      let u = wa(e).concat(window.ivExtraFind ? window.ivExtraFind() : [], window.ivTermsFind ? window.ivTermsFind() : []);
      // titles v1 (14 Dec, Owner K4): one lesson keeps one title on every instrument, so a path lesson names its path
      const inPath = new Map();
      for (const p of e.content?.collections ?? []) if (p.kind === "path") for (const id of p.items || []) inPath.has(id) || inPath.set(id, p.title);
      // a reference page keeps its place on the Reference shelf when a guide also uses it (lib2.js, lxGuide)
      for (const m of e.content?.readings ?? []) m.kind === "reference" && inPath.delete(m.id);
      for (let m of e.content?.readings ?? []) {
        let h = {
          lesson: "Lesson",
          reference: "Reference",
          song: "Learning songs",
          howto: "How-to",
          study: "Study",
          question: "Question",
        }[m.kind];
        u.push({
          group: "Readings",
          title: m.title,
          sub: `${inPath.get(m.id) || h + (m.instrument === "ukulele" ? " \xB7 ukulele" : "")} \xB7 ${m.summary}`,
          href: `#/library/${m.id}`,
          icon: "library",
          kw: `${(m.keywords || []).join(" ")} ${(m.asks || []).join(" ")} ${m.topic ?? ""} ${m.id}`,
          first: m.keywords?.[0],
          instrument: m.instrument,
        });
        for (let w of m.sections || [])
          u.push({
            group: "Sections",
            title: w.title,
            sub: `in ${m.title}`,
            href: `#/library/${m.id}?s=${w.id}`,
            icon: "read",
            kw: "",
            instrument: m.instrument,
            weak: !0,
          });
      }
      const n = window.ivNorm;
      return u.map((m) => ({ ...m, name: n(m.title), core: window.ivCore(m.title), hay: n(`${m.title} ${m.kw ?? ""}`), first: n(m.first), sum: n(m.sub) }));
    };
  // Before a word is typed, Find offers what you kept and what you had open last.
  function mine() {
    if (!window.IVRoom?.on) return xa(e);
    let S = {};
    try {
      S = JSON.parse(IntervalStore.get("interval.stand.v1") || "{}");
    } catch {}
    const row = (group) => (p) => ({ group, title: p.title, sub: p.sub || "", href: p.href, icon: { fretboard: "fretboard", jam: "jam", practice: "practice" }[p.place] || "library" });
    const pins = (S.pins || []).map(row("Pinned")), kept = new Set(pins.map((p) => p.href));
    return [
      ...pins,
      ...(S.setups || []).map((s) => ({ group: "Saved setups", title: s.name, sub: s.style || "", icon: "pin", run: () => window.ivStandLoad?.().then((x) => x.applySetup(s.id)) })),
      ...(S.lately || []).filter((p) => !kept.has(p.href)).slice(0, 5).map(row("Recent")),
    ];
  }
  function d(u) {
    !i &&
      window.ivContentText &&
      !window.ivContentTextReady?.() &&
      window.ivContentText().then(
        () => (i = null),
        () => {},
      );
    // Terms and reading bodies load independently. The initial empty query
    // already cached a list, so a populated index cannot stand in for readiness.
    const ready = !!window.ivTermsReady?.();
    if (!ready && !loadingTerms && window.ivTermsLoad && (u.trim() || scope === "terms")) {
      loadingTerms = true;
      window.ivTermsLoad().then(() => {
        loadingTerms = false;
        if (!s.open) return;
        const selected = r > 0 && a[r];
        a = d(n.value);
        r = selected ? Math.max(0, a.findIndex(x => x.title === selected.title && x.href === selected.href)) : 0;
        f();
      }, () => { loadingTerms = false; });
    }
    if (!i || indexedTerms !== ready) {
      i = c();
      indexedTerms = ready;
    }
    let m = u.trim().toLowerCase(),
      inScope = (x) => (window.ivFindMatchScope ? window.ivFindMatchScope(x, scope) : !0);
    if (!m) {
      if (scope === "chords") return window.ivFindChords ? window.ivFindChords("") : [];
      if (scope === "terms") return i.filter((x) => inScope(x)).slice(0, 12);
      if (scope === "practice") return i.filter((x) => inScope(x)).slice(0, 14);
      if (scope === "library") return [...xa(e), ...i.filter((x) => x.group === "Readings").slice(0, 10)];
      return [...mine(), ...i.filter((x) => x.group === "Go to" && !x.deep && !/^#\/(fretboard|library|practice|jam)$/.test(x.href || "")), ...i.filter((x) => x.group === "Actions" && !x.searchOnly)];
    }
    const asked = window.ivQuery(m), typed = window.ivNorm(m), tokens = asked.tokens;
    let w = [], rest = [], answers = [], music = window.ivMusicMatcher(u);
    if ((scope === "all" || scope === "chords") && window.ivFindChords) {
      w.push(...window.ivFindChords(u));
    }
    const task = window.ivTaskName(m);
    for (let x of i) {
      if (!inScope(x)) continue;
      const far = asked.far(x.instrument);
      const answer = x.group === "Readings" ? asked.answer(x.href.slice(10), x.instrument) : -1;
      if (answer >= 0) { answers[answer] = x; continue; }
      if (task && x.task === task) { w.push({...x, score:650}); continue; }
      if (music) {
        const score = music(x.title) ? 40 : music(x.hay) ? 22 : music(x.sum) ? 8 : 0;
        if (score) w.push({ ...x, far, score });
        continue;
      }
      const T = x.name;
      let k = 0, hits = 0;
      for (const { typed: t, any } of tokens) {
        const s = t.test(T) ? 40 : any.test(T) ? 30 : t.test(x.hay) ? 22 : any.test(x.hay) ? 18 : any.test(x.sum) ? 8 : 0;
        // a page's first keyword is what it is about
        s && (hits++, (k += s + (any.test(x.first) ? 6 : 0)));
      }
      if (!hits) continue;
      const all = hits === tokens.length;
      if (all) k += T === typed ? 200 : x.group !== "Sections" && x.core === asked.core ? 190 : x.group !== "Sections" && x.core === asked.about ? 150 : T.startsWith(typed) || (!asked.soft.length && x.core.startsWith(asked.core + " ")) ? 120 : 0;
      for (const s of asked.soft) k += s.test(T) ? 10 : s.test(x.hay) ? 6 : 0;
      if (asked.phrase) k += asked.phrase.test(T) ? 30 : asked.phrase.test(x.hay) ? 20 : 0;
      if (asked.named && x.instrument === asked.named) k += 25;
      // Half the words is enough only when too few pages have them all, and never on a passing mention.
      if (all) w.push({ ...x, far, score: k - (x.weak ? 15 : 0) });
      else if (!x.weak && hits * 2 >= tokens.length && k >= 18 * hits) rest.push({ ...x, far, hits, group: "Closest", score: k });
    }
    answers = answers.filter(Boolean).slice(0, 2);
    w = w.filter((x) => !answers.some((a) => a.href === x.href));
    const direct = {home:"#/stand", stand:"#/stand", pins:"#/stand", pinned:"#/stand", tools:"#/practice", circle:"#/fretboard/keys", chords:"#/fretboard/chords"};
    for (const hit of w) {
      if (hit.group === "Go to" && (hit.title.toLowerCase() === m || (direct[m] && hit.href === direct[m]))) hit.score += 500;
    }
    if (m === "pins" || m === "pinned") {
      const pins = w.find(hit => hit.href === "#/stand");
      if (pins) Object.assign(pins, {title:"Pinned on Home", href:"#/stand?show=pins", sub:"Open your pinned music"});
    }
    w.sort((x, k) => !!x.far - !!k.far || k.score - x.score);
    rest = w.length + answers.length < 3 ? rest.sort((x, k) => !!x.far - !!k.far || k.hits - x.hits || k.score - x.score).slice(0, 8) : [];
    let y = [],
      v = scope === "all" ? $a(u) : null;
    if (v) {
      let x = fe(v.tonic, v.scale);
      y.push({
        group: "Key",
        title: `Make ${x.name()} the key`,
        sub: "Every place follows; Undo is one tap away",
        icon: "key",
        run: () => {
          // Undo restores this key only: the shared history also holds tempo writes from the metronome and pulse.
          let was = e.context.get();
          return (
            e.context.set(v) &&
            e.receipt({
              text: `${x.name()} is now the key`,
              detail: "The fretboard, readings and Jam follow this key.",
              undo: () => e.context.set({ tonic: was.tonic, scale: was.scale }),
            })
          );
        },
      });
    }
    let $ = w[0];
    const best = (x) => ({ ...x, group: scope === "all" ? "Best match" : x.group });
    // A chord, a tool or a place asked for by name comes before the pages that answer a question, and so does the term
    // the question is about.
    if ($ && answers.length && !$.exact && $.score < 500 && $.name !== typed && ($.group !== "Terms" || $.core !== asked.core || asked.named)) $ = null;
    // A term, a tool or a place says what the thing is. The page about it stands beside it.
    if ($ && !v && !answers.length && $.group !== "Chords" && $.score < 500)
      answers = w.filter((x) => x !== $ && x.group === "Readings" && !x.far && x.score >= 28 * tokens.length).slice(0, $.group === "Readings" ? 0 : 1);
    // Enter on a chord opens its grips. Changing every place's key is an
    // explicit second choice, still first for a key with no matching chord.
    if ($) $.group === "Chords" && $.exact ? y.unshift(best($)) : y.push(best($));
    y.push(...answers.map(best));
    for (let x of Ma) y.push(...w.filter((k) => k.group === x && k !== $ && !answers.includes(k)).slice(0, scope === "all" ? Sa[x] : 14));
    return y.concat(rest);
  }
  function sel(w, scroll = false) {
    if (w === r || w < 0 || w >= a.length) return;
    o.querySelector(`#iv-find-${r}`)?.setAttribute("aria-selected", "false");
    r = w;
    let el = o.querySelector(`#iv-find-${r}`);
    el?.setAttribute("aria-selected", "true");
    n.setAttribute("aria-activedescendant", a.length ? `iv-find-${r}` : "");
    scroll && el?.scrollIntoView({ block: "nearest" });
  }
  function f() {
    let u = null,
      m = [];
    (a.forEach((h, w) => {
      (h.group !== u && ((u = h.group), m.push(l("li", { class: "iv-find-group", role: "presentation" }, u))),
        m.push(
          l(
            "li",
            {
              class: "iv-find-item",
              role: "option",
              id: `iv-find-${w}`,
              "aria-selected": String(w === r),
              onclick: () => p(w),
              onmousemove: () => sel(w),
            },
            Be(h.icon || "arrow"),
            l("div", { class: "iv-find-item-t" }, l("strong", null, h.title), h.sub ? l("span", null, h.sub) : null),
          ),
        ));
    }),
      be(
        o,
        m.length
          ? m
          : [
              l(
                "li",
                { class: "iv-find-empty" },
                scope === "all"
                  ? "Nothing matches that. Try a topic (\u201Ctriads\u201D), a chord (\u201CAm7\u201D), or a key (\u201Ca minor\u201D)."
                  : `Nothing in ${scopes.find((x) => x.id === scope)?.label || scope} matches that. Switch scope to All to search everywhere.`,
                W({k:"find-reset", label:scope === "all" ? "Browse topics" : "Search all",
                  onClick:()=>{
                    if (scope === "all") n.value = "";
                    scope = "all";
                    paintScopes();
                    a = d(n.value);
                    r = 0;
                    f();
                    n.focus();
                  }}),
              ),
            ],
      ),
      (srStatus.textContent = `${a.length} ${a.length === 1 ? "result" : "results"} in ${scopes.find((x) => x.id === scope)?.label || "All"}`),
      n.setAttribute("aria-activedescendant", a.length ? `iv-find-${r}` : ""),
      o.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" }));
  }
  function p(u) {
    let m = a[u];
    if (!m) return;
    s.close();
    if (m.href) {
      if (location.hash === m.href && m.href === "#/stand") document.getElementById("iv-main").scrollTop = 0;
      // Consume the temporary Find dialog entry. Back should reach the
      // original screen once, without an extra stop on a closed dialog.
      if (history.state?.ivSheet && location.hash !== m.href) location.replace(m.href);
      else location.hash = m.href.replace(/^#/, "");
    }
    m.run?.();
  }
  return (
    paintScopes(),
    n.addEventListener("input", () => {
      ((a = d(n.value)), (r = 0), f());
    }),
    n.addEventListener("keydown", (u) => {
      u.key === "ArrowDown"
        ? (u.preventDefault(), sel(Math.min(a.length - 1, r + 1), true))
        : u.key === "ArrowUp"
          ? (u.preventDefault(), sel(Math.max(0, r - 1), true))
          : u.key === "Enter" && (u.preventDefault(), p(r));
    }),
    {
      open(u = n.value, sc = scope) {
        ((scope = sc || "all"), paintScopes(), (n.value = u), (a = d(u)), (r = 0), f(), s.open || window.IVRoom?.dock(s, "find") || s.showModal(), n.focus());
        n.select();
      },
      search: d,
      setScope(sc) {
        ((scope = sc || "all"), paintScopes(), (a = d(n.value)), (r = 0), f());
      },
    }
  );
}
var Lt = {
    modes: "#/fretboard/modes",
    circle: "#/fretboard/keys",
    chords: "#/fretboard/chords",
    intervals: "#/fretboard/intervals",
    positions: "#/fretboard/boxes?mode=join",
    changes: "#/fretboard/common",
    connections: "#/fretboard/shapes?box=all",
    rhythm: "#/jam",
  };
// The old scene links are resolved at startup, before figure data arrives.
// Alias only u10's known scenes and let the figure choose the active tuning.
function ivU10Scene(example, id) {
  if (example !== "uke-u10") return;
  const scene = /^(explore|compare|transfer|why|try|recall|use)(?:-(?:high|low|baritone))?$/.exec(id)?.[1];
  if (scene) return ({ why: "compare", try: "compare", recall: "compare", use: "explore" })[scene] || scene;
}
function jo(t, e) {
  let n = String(t || "/");
  try {
    n = decodeURI(n);
  } catch {
    return { to: "#/fretboard", exact: !1 };
  }
  let [o, s] = n.split("#"),
    i = o.split("/").filter(Boolean),
    [a, r, c] = i,
    d = (f) => e.readings.find((p) => p.id.toLowerCase() === String(f).toLowerCase());
  if (!a) return { to: "#/fretboard", exact: !0 };
  if (a === "library") {
    if (!r) return { to: "#/library", exact: !0 };
    if (r === "read") {
      let f = e.readings.find((m) => m.slug === c);
      if (!f) return { to: "#/library", exact: !1 };
      let p = s && f.sections?.find((m) => m.id === s);
      if (p) return { to: `#/library/${f.id}?s=${p.id}`, exact: !0 };
      let u = /^example-(.+?)--(.+)$/.exec(s || "");
      let scene = u && f.id === "u10" && ivU10Scene(u[1], u[2]);
      return u && (scene || Ca(e, f, u[1], u[2]))
        ? { to: `#/library/${f.id}?fig=${u[1]}&v=${scene || u[2]}`, exact: !0 }
        : { to: `#/library/${f.id}`, exact: !s };
    }
    if (r === "ukulele" && c && d(c)) {
      let f = d(c).id,
        p = `uke-${f}`,
        scene = ivU10Scene(p, i[4]);
      return i[3] === "neck" && i[4] && (scene || e.examples?.[p]?.variants.some((u) => u.id.startsWith(`${i[4]}-`)))
        ? { to: `#/library/${f}?fig=${p}&v=${scene || i[4]}`, exact: !0 }
        : { to: `#/library/${f}`, exact: i.length === 3 };
    }
    return r === "tools" && Lt[c]
      ? { to: Lt[c], exact: !1 }
      : d(r)
        ? { to: `#/library/${d(r).id}`, exact: i.length === 2 }
        : { to: "#/library", exact: !1 };
  }
  if (a === "fretboard")
    return r
      ? (r === "charts" || r === "tools") && Lt[c]
        ? { to: Lt[c], exact: i.length === 3 && c !== "rhythm" }
        : Lt[r]
          ? { to: Lt[r], exact: !0 }
          : r === "figure"
            ? { to: "#/library/E03", exact: !1 }
            : { to: "#/fretboard", exact: !1 }
      : { to: "#/fretboard", exact: !0 };
  if (a === "practice" || a === "tools") {
    const {href} = ivTools.destination("#/practice/" + i.slice(1).join("/"));
    return {to:href, exact:!r || r === "compare"};
  }
  return a === "jam"
    ? { to: r === "charts" && Lt[c] ? Lt[c] : "#/jam", exact: i.length === 1 }
    : { to: "#/fretboard", exact: !1 };
}
function Ca(t, e, n, o) {
  return (
    e.blocks?.some((s) => s.t === "figure" && s.example === n) && t.examples?.[n]?.variants.some((s) => s.id === o)
  );
}
function Eo(t) {
  return /^#\/(library\/(read|ukulele|tools)\/|fretboard\/(charts|tools|connections|figure)|practice\/(exercises\/|(find|one-string|degree|landmarks|map|transfer)(?=$|[/?])|ear$|ps\.(root-bass|mode-compare|transpose)))/.test(
    t || "",
  );
}
var Po = "http://www.w3.org/2000/svg",
  No = { has: (f) => (window.IntervalInstruments?.inlays()?.single || [3, 5, 7, 9, 15, 17, 19, 21]).includes(f) },
  ws = { has: (f) => (window.IntervalInstruments?.inlays()?.double || [12, 24]).includes(f) },
  _t = 2 ** (-1 / 12),
  xs = 12,
  Lo = { fretSpacing: "compressed" };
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
function Ro(t, { places: e, content: n, home: homeId, ...o }) {
  let homePlace = e.find((g) => g.id === (homeId || "stand")) || e[0];
  let s = So();
  window.IntervalRhythm?.bindContext(s);
  (On({ fretSpacing: s.prefs().spacing || "compressed" }),
    s.subscribe((g) => {
      g?.kind === "prefs" && On({ fretSpacing: s.prefs().spacing || "compressed" });
    }));
  let i = (window.IntervalAudio = To(s)),
    a = { place: null, routes: Ea(), receiptTimer: null, scroll: {} },
    r = l("div", { class: "iv", "data-place": "" }),
    c = l(
      "a",
      { class: "iv-brand", href: `#/${homePlace.id}`, "aria-label": "Interval \u2014 home" },
      l("span", { class: "iv-brand-mark", "aria-hidden": "true" }),
      l("span", { class: "iv-brand-t" }, "Interval"),
    ),
    d = l("nav", { class: "iv-nav", "aria-label": "Places" }),
    f = l(
      "button",
      { type: "button", class: "iv-navitem iv-rail-set", "aria-label": "Settings", "data-k": "settings-rail", onclick: () => $t() },
      l("span", { class: "iv-navitem-pill" }, Be("gear")),
      l("span", { class: "iv-navitem-t" }, "Settings"),
    ),
    p = l("aside", { class: "iv-rail" }, c, d, l("div", { class: "iv-rail-foot" }, f)),
    u = l("h1", { class: "iv-title" }),
    m = l("div", { class: "iv-localnav" }),
    h = l("button", {
      type: "button",
      class: "iv-ctxchip",
      "data-k": "ctx-chip",
      "aria-haspopup": "dialog",
      "aria-expanded": "false",
      "aria-controls": "iv-keypanel",
    }),
    ctxWell = l("div", { class: "iv-ctx-well", role: "group", "aria-label": "Musical context" }, h),
    /* tuner v1: one tap from anywhere (dev/design/TUNER.md) */
    tn = W({ k: "tuner", title: "Tuner (T)", icon: "tuner", kind: "is-quiet", onClick: () => window.IntervalTunerOpen?.() }),
    w = W({ k: "find", title: "Find (/ or Ctrl K)", icon: "search", kind: "is-quiet", onClick: () => wt.open() }),
    y = W({ k: "settings", title: "Settings", icon: "gear", kind: "is-quiet iv-bar-set", onClick: () => $t() }),
    v = l(
      "header",
      { class: "iv-bar" },
      l("div", { class: "iv-bar-lead" }, u, m),
      l("div", { class: "iv-bar-tools" }, ctxWell, tn, w, y),
    ),
    $ = l("main", { class: "iv-main", id: "iv-main" }),
    x = l("div", { class: "iv-dock", role: "region", "aria-label": "Playback", hidden: !0 }),
    k = l("div", { class: "iv-receipt", role: "status", "aria-live": "polite", hidden: !0 }),
    T = l("div", { class: "iv-sr", "aria-live": "polite" }),
    C = l(
      "a",
      {
        class: "iv-skip",
        href: "#iv-main",
        onclick: (g) => {
          (g.preventDefault(), $.focus());
        },
      },
      "Skip to content",
    ),
    L = l("div", { class: "iv-panel-head" }),
    _ = l("div", { class: "iv-panel-body" }),
    q = l(
      "dialog",
      { class: "iv-panel", id: "iv-keypanel", "data-sheet": "ctx", "aria-label": "Key and instrument" },
      l("div", { class: "iv-panel-in" }, L, _),
    ),
    ee = vo({ title: "Settings", id: "set" }),
    room = ivRoom(r, n.readings);
  // A reversible local layout. Keep one set of live context and clock controls
  // across widths, including the key panel's anchor and keyboard focus.
  const placeBar = new URLSearchParams(location.search).get("menu") !== "classic";
  if (placeBar) {
    const tools = v.querySelector(".iv-bar-tools");
    const side = matchMedia("(orientation: landscape) and (max-height: 520px)");
    const rail = matchMedia("(min-width: 900px)");
    function layoutPlaces() {
      const w = innerWidth, h = innerHeight;
      const mode = side.matches ? "side" : w >= 1100 ? "desk" : rail.matches ? "rail" : "phone";
      if (mode !== r.dataset.placebar) {
        r.dataset.placebar = mode;
        const parent = mode === "desk" ? p : v;
        if (tools.parentElement !== parent) {
          const focus = tools.contains(document.activeElement) && document.activeElement;
          parent.insertBefore(tools, parent === p ? f.parentElement : null);
          if (focus) focus.focus({preventScroll:true});
        }
      }
      r.toggleAttribute("data-low", h < 900);
      r.toggleAttribute("data-middle", h >= 900 && h < 1070);
      r.toggleAttribute("data-shortest", h <= 742);
      r.toggleAttribute("data-tight", w < 1280);
      r.dataset.snug = w < 1400 ? "tight" : w < 1520 ? "snug" : "";
      r.toggleAttribute("data-close", w < 1616);
      // Jam's header takes two rows where one cannot hold its controls at this text size
      r.toggleAttribute("data-stack", w < (r.dataset.text === "large" ? 1440 : 1341));
      r.toggleAttribute("data-narrow", w < 370);
    }
    layoutPlaces();
    const sized = () => (layoutPlaces(), syncRoom()), seen = new MutationObserver(sized);
    window.addEventListener("resize", sized);
    seen.observe(document.documentElement,{attributes:true,attributeFilter:["data-scale"]});
    seen.observe(r,{attributes:true,attributeFilter:["data-text"]});
  }
  (r.append(C, p, l("div", { class: "iv-work" }, v, $, x), k, T, q, ee.el),
    t.appendChild(r),
    new ResizeObserver(() => r.style.setProperty("--iv-bar-h", `${v.offsetHeight}px`)).observe(v),
    ($.tabIndex = -1),
    go(r));
  const libraryReturn = ivLibraryReturn($, n.readings);
  let Q = new Map(),
    TProv = new Map(),
    D = {
      context: s,
      audio: i,
      content: n,
      libraryOrigin: libraryReturn.origin,
      restoreLibrary: libraryReturn.restore,
      visit: libraryReturn,
      instrument: () => Ut(s.get()),
      navigate: (g, { replace: M = !1 } = {}) => (
        M ? history.replaceState(null, "", g) : (location.hash = g.replace(/^#/, "")),
        M && U()
      ),
      announce: (g) => {
        ((T.textContent = ""), requestAnimationFrame(() => (T.textContent = g)));
      },
      setLocalNav: (g, M) => {
        (V.set(g, M), room.on && room.isStage(g) ? g === room.place && room.paintNav(M) : a.place?.id === g && be(m, M));
      },
      setTransportProvider: (g, M) => {
        (M ? TProv.set(g, M) : TProv.delete(g), (room.on || a.place?.id === g) && jt());
      },
      paintTransport: () => jt(),
      setTitle: (g, M) => {
        (ce.set(g, M), a.place?.id === g && (u.textContent = M));
      },
      receipt: Ie,
      dismissReceipt: nt,
      carry({ to: g, label: M, apply: A, contextPatch: P, why: G }) {
        let Y = location.hash || "#/stand",
          le = P ? s.set(P, { why: G, silent: !0 }) : null;
        (A?.(), g && (location.hash = g.replace(/^#/, "")));
        let oe = le?.changes ?? [];
        (Ie({
          text: M,
          detail: oe.length
            ? `Changed ${oe.join(", ")}${G ? ` \u2014 ${G}` : ""}.`
            : "Everything else stays as it was.",
          undo: () => {
            (le && s.undo(), (location.hash = Y.replace(/^#/, "")));
          },
        }),
          le && J());
      },
      openContext: (g) => Fe(g),
      openSettings: category => { $t(); if (category === "data") requestAnimationFrame(() => jumpSetCat("data")); },
      places: () => e.map((g) => g.id),
      room,
    },
    V = new Map(),
    ce = new Map();
  for (let g of e) {
    let M = l("section", { class: `iv-place iv-place-${g.id}`, "data-place": g.id, hidden: !0, "aria-label": g.title });
    ($.appendChild(M), Q.set(g.id, M));
  }
  function Ee(g) {
    let M = (g || "").replace(/^#\/?/, ""),
      [A, P = ""] = M.split("?"),
      G = A.split("/").filter(Boolean).map(decodeURIComponent);
    return { place: G[0] || homePlace.id, path: G.slice(1), query: Object.fromEntries(new URLSearchParams(P)) };
  }
  let visitNumber = 0;
  // ── the room ──
  const byId = (id) => e.find((g) => g.id === id),
    toolsKey = W({ k: "room-tools", label: "Tools", kind: "is-quiet", onClick: () => (a.place?.id === "practice" && !room.docked ? closePage() : (room.docked?.close(), (location.hash = "/practice"))) }),
    findKey = W({ k: "room-find", label: "Find", title: "Find (/)", kind: "is-quiet", onClick: () => (room.docked?.matches(".iv-find") ? room.undock() : wt.open()) }),
    setKey = W({ k: "room-settings", label: "Settings", kind: "is-quiet", onClick: () => (room.docked === ee.el ? room.undock() : $t()) }),
    pageName = l("div", { class: "iv-room-pagename" }),
    pageKeys = l("div", { class: "iv-room-pagekeys" }, pageName,
      W({ k: "room-wide", label: "Full page", kind: "is-quiet is-small", onClick: () => widen() }),
      W({ k: "room-close", label: "Close", kind: "is-quiet is-small", onClick: () => closePage() }));
  room.go = (id) => (location.hash = (id === "jam" ? "#/jam" : a.neck || "#/" + id).slice(1));
  room.repaint = () => jt();
  room.neckHref = () => a.neck;
  room.settings = () => $t();
  function closePage() {
    location.hash = (a.routes[room.place] || "#/" + room.place).slice(1);
  }
  function widen() {
    try { IntervalStore.set("interval.room.wide", room.wide ? "0" : "1"); } catch {}
    const at = $.scrollTop;
    (U(null, true), ($.scrollTop = at));
  }
  // Enter or leave the room when the window crosses its width. The same live views move; nothing is drawn twice.
  function syncRoom() {
    const form = (room.wanted && { desk: "desk", side: "side", phone: "hand", rail: "hand" }[r.dataset.placebar]) || "", on = !!form;
    if (form === room.form || !Q.size) return;
    room.undock();
    room.on = on;
    room.form = form;
    room.desk = form === "desk";
    on ? (r.dataset.room = form) : delete r.dataset.room;
    on ? ((r.dataset.look = ivLook()), (r.dataset.paper = ivPaper())) : (delete r.dataset.look, delete r.dataset.paper);
    if (on && a.place && room.isStage(a.place.id)) room.place = a.place.id;
    for (const id of ["jam", "fretboard"]) (on ? room.stage : $).append(Q.get(id));
    room.stage.hidden = !on;
    // Outside the room there is one main area, and nothing else answers to its name.
    if (on) $.before(room.bed, room.stage);
    else (room.bed.remove(), room.stage.remove());
    room.head.remove();
    room.desk ? room.stage.prepend(room.stageNav) : on && $.before(room.head, room.stageNav);
    if (on) ((room.desk ? d.after(room.song) : room.head.append(room.song)), p.insertBefore(room.bar, f.parentElement), room.bar.append(...(room.desk ? [toolsKey, findKey, setKey] : [toolsKey, findKey])), room.song.append(ctxWell), v.append(pageKeys));
    else (room.stageNav.remove(), setKey.remove(), (p.querySelector(".iv-bar-tools") || v.querySelector(".iv-bar-tools")).prepend(ctxWell), room.song.remove(), room.bar.remove(), pageKeys.remove(), ($.hidden = false));
    ye.key = null;
    if (a.place) (byId("jam").__mounted && byId("jam").render(), (a.shown = null), U(null));
  }
  // Show what an address asks for, keep what is already on the stage alive, and tell only the views that come and go.
  function arrange(g, M) {
    const show = room.view(g);
    r.dataset.nav = a.nav = show.nav;
    r.dataset.sub = show.nav === "tools" ? g.path[0] || "" : "";
    // A tool that fills the stage keeps the neck's own controls out of the bar, also while a page is open beside it.
    if (room.isStage(g.place)) r.toggleAttribute("data-tool", show.nav === "tools");
    if (show.nav === "play") ((a.play = location.hash), g.place === "fretboard" && (a.neck = location.hash));
    const was = a.shown || new Set(),
      now = new Set(show.page ? [M.id] : []);
    if (show.stage) (now.add(show.stage), (room.place = show.stage));
    room.split = !!(show.stage && show.page);
    if (show.page) room.docked?.close();
    if (show.page || show.stage !== "jam") room.closeJam();
    const S = show.stage && byId(show.stage), fresh = S && !was.has(S.id), jam = byId("jam");
    if (!jam.__mounted) (jam.mount(Q.get("jam"), D), (jam.__mounted = !0));
    if (S && !S.__mounted) (S.mount(Q.get(S.id), D), (S.__mounted = !0));
    for (const id of was) now.has(id) || byId(id).deactivate?.();
    for (const [id, Y] of Q) Y.hidden = !now.has(id);
    ((room.stage.hidden = !show.stage), ($.hidden = !show.page), (a.shown = now));
    if (show.stage) (room.paintNav(V.get(show.stage) || null), room.paintView());
    r.dataset.stage = show.stage || "";
    pageKeys.hidden = !(room.split || show.reads);
    const [, wideKey, closeKey] = pageKeys.children;
    be(pageName, g.place === "library" ? W({ k: "room-index", label: { chords: "Chords", terms: "Terms" }[g.path[0]] || "Library", icon: "back", kind: "is-quiet is-small", href: g.path[0] === "chords" || g.path[0] === "terms" ? "#/library/" + g.path[0] : "#/library" }) : l("h2", null, M.title));
    wideKey.hidden = !room.desk || g.place !== "library";
    wideKey.querySelector(".iv-btn-t").textContent = room.split ? "Full page" : "Beside the neck";
    closeKey.hidden = !(room.split || (!room.desk && g.place !== "library"));
    for (const [key, on] of [[toolsKey, show.nav === "tools"]]) key.classList.toggle("is-on", on);
    room.paint();
    room.paintMore();
    if (fresh && S !== M) (S.activate?.(), S.route?.([], {}));
    return was;
  }
  function U(event, styled = false) {
    const visit = ++visitNumber;
    let g;
    try { g = Ee(location.hash); } catch { g = null; }
    if (g?.place === "tools" || g?.place === "practice" &&
        (g.path.length && g.path[0] !== "compare" || g.query.tab || g.path.length > 1)) {
      const target = ivTools.destination(location.hash);
      history.replaceState(history.state, "", target.href);
      g = Ee(target.href);
    }
    if (g?.place === "home") {
      g.place = homePlace.id;
      history.replaceState(null, "", "#/stand");
    }
    if (room.on && !/^#\/?[^/?]/.test(location.hash)) g = Ee("#/jam");
    if (!g || (!e.some(place => place.id === g.place) && g.place !== "tuner")) {
      g = Ee("#/stand");
      history.replaceState(null, "", "#/stand");
      Ie({ text: "That link couldn’t open", detail: "You’re on Home. Try Find to look it up." });
    }
    let M = e.find((G) => G.id === g.place) || homePlace,
      A = Q.get(M.id);
    const pending = !styled && ivPlaceStyles(M.id, ...(room.on ? ["room", "jam", room.view(g).stage] : []));
    if (pending) {
      const href = location.hash;
      return pending.then(ok => {
        if (visit !== visitNumber || location.hash !== href) return;
        U(event, true);
        if (!ok) Ie({text:"Some styles couldn’t load", detail:"Reopen this page to retry."});
      });
    }
    libraryReturn.arrive(event);
    M.__mounted || (M.mount(A, D), (M.__mounted = !0));
    const was = room.on && arrange(g, M);
    let P = a.place !== M;
    // Keep the last comparison, including changes made in place.
    if (P && a.place && event?.oldURL) {
      const old = new URL(event.oldURL).hash;
      if (old.startsWith("#/practice/") && a.place.id === "practice") a.routes.practice = old;
      if (a.place.id === "jam") a.routes.jam = "#/jam";
    }
    if ((P && a.place && q.open && q.close(), P)) {
      (a.place && (a.scroll[a.place.id] = $.scrollTop), was || a.place?.deactivate?.());
      if (!was) for (let [G, Y] of Q) Y.hidden = G !== M.id;
      ((a.place = M),
        (r.dataset.place = M.id),
        (u.textContent = ce.get(M.id) || M.title),
        be(m, was && room.isStage(M.id) ? null : V.get(M.id) || null),
        was && was.has(M.id) ? null : M.activate?.(),
        ($.scrollTop = a.scroll[M.id] || 0));
    }
    if (M === homePlace || (M.id === "practice" && !g.path.length && !P)) $.scrollTop = 0;
    // Closing a page returns to a stage that never left. Only an address with something to say redraws it.
    (was && was.has(M.id) && P && room.isStage(M.id) && location.hash === a.routes[M.id] ? null : M.route?.(g.path, g.query),
      (P || was) && jt(),
      Q.get(M.id).querySelector("h1") ? u.setAttribute("role", "none") : u.removeAttribute("role"),
      (a.routes[M.id] = location.hash || `#/${M.id}`),
      Na(a.routes),
      re());
    if (M.id === "fretboard" || M.id === "jam") libraryReturn.restore(A);
    if (event?.oldURL && (document.activeElement === document.body || document.activeElement === w || (P && d.contains(document.activeElement)))) $.focus({preventScroll: true});
  }
  window.addEventListener("hashchange", U);
  function re() {
    if (room.on) return ivRoomNav();
    be(
      d,
      ...e.map((g) => {
        let M = a.place?.id === g.id,
          A = M || g === homePlace ? `#/${g.id}` : a.routes[g.id] || `#/${g.id}`,
          P = i.current(),
          G = !M && P?.playing && P.place === g.id;
        if (G && P.carryJam) A = "#/jam";
        return l(
          "a",
          {
            class: `iv-navitem${M ? " is-on" : ""}${G ? " is-playing-bg" : ""}`,
            href: A,
            "aria-current": M ? "page" : null,
            "data-k": `nav-${g.id}`,
            onclick: M
              ? (ev) => {
                  try { window.IntervalHaptics && window.IntervalHaptics.play("tick"); } catch {}
                  if (location.hash === A || (g.id === "stand" && (!location.hash || location.hash === "#/stand"))) {
                    ev.preventDefault();
                    $.scrollTo({ top: 0, behavior: r.dataset.motion === "reduce" ? "auto" : "smooth" });
                    g.id === "stand" && M && a.place?.route?.([], {});
                  }
                }
              : () => {
                  try { window.IntervalHaptics && window.IntervalHaptics.play("tick"); } catch {}
                },
          },
          l(
            "span",
            { class: "iv-navitem-pill" },
            placeBar ? l("span", { class: "iv-ico", "aria-hidden": "true",
              html: window.IntervalIcons.render(g.icon, null, "iv-place-cut") }) : Be(g.icon),
          ),
          l("span", { class: "iv-navitem-t", "data-label": g.title }, g.title),
          G ? l("span", { class: "iv-navitem-live", "aria-hidden": "true" }) : null,
          G ? l("span", { class: "iv-sr" }, ", playing") : null,
        );
      }),
    );
  }
  function ivRoomNav() {
    const study = (a.nav === "practice" && location.hash) || a.study || "#/library/practice",
      page = (a.nav === "library" && location.hash) || a.page || "#/library";
    ((a.study = study), (a.page = page));
    be(d, ...[["play", "Play", a.play || "#/jam"], ["practice", "Practice", study], ["library", "Library", page]].map(([id, title, href]) => {
      const on = a.nav === id;
      return l("a", { class: "iv-navitem" + (on ? " is-on" : ""), href: on && id === "library" ? "#/library" : href, "aria-current": on ? "page" : null, "data-k": "room-" + id },
        l("span", { class: "iv-navitem-t", "data-label": title }, title));
    }));
  }
  // Backup reminders live on Home, where the reason and action can be read.
  function J() {
    let g = s.get(),
      M = et(g),
      [inst, ...tuned] = et({ ...g, capo: 0 }).instrument.split(" \xB7 "),
      isMode = !["major", "minor", "majorPentatonic", "minorPentatonic"].includes(g.scale);
    (be(
      h,
      l("span", { class: `iv-ctxchip-mark${isMode ? " is-mode" : ""}`, "aria-hidden": "true" }),
      l("span", { class: "iv-ctxchip-key" }, M.keyShort),
      l(
        "span",
        { class: "iv-ctxchip-more", "aria-hidden": "true" },
        l("span", { class: "iv-ctxchip-inst" }, inst, tuned.map((x) => l("span", { class: "iv-ctxchip-tuning" }, ` \xB7 ${x}`))),
      ),
      g.capo > 0 ? l("span", { class: "iv-ctxchip-capo", "aria-hidden": "true" }, `Capo ${g.capo}`) : null,
      Be("down", "iv-ctxchip-chev"),
    ),
      h.setAttribute("aria-label", `Key: ${M.key}. ${M.instrument}${g.capo > 0 ? `, Capo ${g.capo}` : ""}. Change`),
      (h.title = "Key and instrument (K)"),
      (h.onclick = () => (q.open ? q.close() : Fe())),
      Pe(),
      q.open && (st() === he.sig ? Le() : Ze()));
  }
  function Pe() {
    let g = s.prefs(),
      M = g.theme === "dark" || (g.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches),
      nextTheme = M ? "dark" : "light",
      themeChanged = r.dataset.theme !== nextTheme,
      nextCheck = window.__ivSessionCheck || g.check || "off",
      nextHaptics = g.haptics || "on",
      nextTerms = g.terms || "on";
    if (themeChanged) r.dataset.theme = nextTheme;
    const study = g.studyLight === "off" ? "off" : "auto";
    if (r.dataset.studyLight !== study) r.dataset.studyLight = study;
    if (r.dataset.motion !== g.motion) r.dataset.motion = g.motion;
    if (document.documentElement.dataset.check !== nextCheck) document.documentElement.dataset.check = nextCheck;
    if (document.documentElement.dataset.haptics !== nextHaptics) document.documentElement.dataset.haptics = nextHaptics;
    if (document.documentElement.dataset.terms !== nextTerms) document.documentElement.dataset.terms = nextTerms;
    if (r.dataset.text !== g.text) r.dataset.text = g.text;
    if (document.documentElement.style.colorScheme !== nextTheme) document.documentElement.style.colorScheme = nextTheme;
    if (themeChanged) syncThemeChrome(M);
  }
  function syncThemeChrome(dark) {
    const paint = () => {
      const bg = getComputedStyle(r).backgroundColor;
      if (!bg || bg === "rgba(0, 0, 0, 0)") return;
      document.documentElement.style.backgroundColor = bg;
      document.body.style.backgroundColor = bg;
      let meta = document.querySelector('meta[name="theme-color"]');
      if (!meta) { meta = document.createElement("meta"); meta.name = "theme-color"; document.head.appendChild(meta); }
      const m = bg.match(/\d+/g);
      meta.content = m ? "#" + m.slice(0, 3).map((x) => (+x).toString(16).padStart(2, "0")).join("") : (dark ? "#1e1e1e" : "#eae9e5");
    };
    paint();
    requestAnimationFrame(paint);
  }
  addEventListener("load", () => syncThemeChrome(r.dataset.theme === "dark"), { once: true });
  document.getElementById("iv-folio-css")?.addEventListener("load", () => syncThemeChrome(r.dataset.theme === "dark"), { once: true });
  (matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", Pe), s.subscribe(() => J()), window.addEventListener("iv:paint-transport", () => jt()));
  function Ie({ text: g, detail: M, undo: A, action: Act, ms: P = 7e3 }) {
    // An action can synchronously display the next receipt. Retire this one
    // before invoking it, including during the dismiss animation.
    const once = (callback) => (event) => {
      if (k.inert || !k.contains(event.currentTarget)) return;
      nt();
      callback?.();
    };
    (clearTimeout(a.receiptTimer),
      (k.inert = false),
      (k.hidden = !1),
      be(
        k,
        l(
          "div",
          { class: "iv-receipt-in" },
          Be("carry"),
          l("div", { class: "iv-receipt-t" }, l("strong", null, g), M ? l("span", null, M) : null),
          Act
            ? W({
                k: "receipt-act",
                label: Act.label,
                icon: Act.icon || "read",
                kind: "is-quiet",
                href: Act.href || null,
                onClick: once(Act.onClick),
              })
            : null,
          A
            ? W({
                k: "receipt-undo",
                label: "Undo",
                icon: "undo",
                kind: "is-quiet",
                onClick: once(A),
              })
            : null,
          W({ k: "receipt-close", title: "Dismiss", icon: "close", kind: "is-quiet", onClick: nt }),
        ),
      ),
      k.classList.remove("is-out"),
      (a.receiptTimer = setTimeout(nt, P)));
  }
  function nt() {
    clearTimeout(a.receiptTimer);
    k.inert = true;
    (k.classList.add("is-out"), setTimeout(() => { if (k.classList.contains("is-out")) k.hidden = !0; }, 200));
  }
  let he = { scales: !1, more: null, taps: [], before: null },
    kt = ["major", "minor"],
    lt = [
      ["Modes", ["dorian", "phrygian", "lydian", "mixolydian", "locrian"]],
      ["Minor variants", ["harmonicMinor", "melodicMinor", "phrygianDominant"]],
      ["Pentatonic", ["majorPentatonic", "minorPentatonic"]],
    ];
  function Fe({ focus: g, expand: M } = {}) {
    (q.open || (he.before = structuredClone(s.get())),
      M && (he.more = M),
      Ze(),
      q.open || room.dock(q, "ctx") || q.show(),
      h.setAttribute("aria-expanded", "true"));
    let A = M ? `[data-k="ctx-more-${M}"]` : ".iv-tonic.is-on";
    requestAnimationFrame(() => q.querySelector(A)?.focus({ preventScroll: !0 }));
  }
  (q.addEventListener("keydown", (g) => {
    g.key === "Escape" && (g.preventDefault(), g.stopPropagation(), q.close());
  }),
    q.addEventListener("close", () => {
      (h.setAttribute("aria-expanded", "false"),
        (q.contains(document.activeElement) || document.activeElement === document.body) &&
          h.focus({ preventScroll: !0 }));
      let g = he.before;
      ((he.before = null), (he.taps = []));
      let M = g ? ys(g, s.get()) : [];
      if (M.length) {
        let A = M.join(", ");
        Ie({ text: "Every place follows", detail: `${A[0].toUpperCase()}${A.slice(1)}.`, undo: () => s.set(g) });
      }
    }));
  let st = () => {
    let { tempo: g, ...M } = s.get();
    return JSON.stringify([M, s.prefs().labels, he.scales, he.more]);
  };
  function Le() {
    let g = s.get(),
      P = q.querySelector(".iv-panel-title p");
    P && (P.textContent = et(g).instrument);
  }
  function Ze() {
    he.sig = st();
    let g = s.get(),
      M = s.prefs(),
      A = fe(g.tonic, g.scale),
      P = et(g),
      G = ht.find((S) => S.id === g.instrument),
      Y = Ft[g.tuning],
      le = hn(g.tonic, g.scale),
      oe = (S) => {
        (s.set(S, { silent: !0 }), J());
      },
      we = kt.includes(g.scale) ? kt : [...kt, g.scale],
      ge = (S, j) => {
        let H = ve[S],
          X = g.scale === S,
          ie = S === "major" ? "Major" : S === "minor" ? "Minor" : H.name;
        return l(
          "button",
          {
            type: "button",
            role: "radio",
            "aria-checked": String(X),
            class: `${j}${X ? " is-on" : ""}`,
            "data-k": `ctx-s-${S}`,
            onclick: () => oe({ scale: S, tonic: Je(Se(g.tonic), S) }),
          },
          ie,
        );
      },
      ke = (S, j, H, X) =>
        l(
          "section",
          { class: `iv-kp-disc${he.more === S ? " is-open" : ""}` },
          l(
            "button",
            {
              type: "button",
              class: "iv-kp-summary",
              "aria-expanded": String(he.more === S),
              "aria-controls": `kp-${S}`,
              "data-k": `ctx-more-${S}`,
              onclick: () => {
                ((he.more = he.more === S ? null : S), Ze());
              },
            },
            l("span", { class: "iv-kp-label" }, j),
            l("span", { class: "iv-kp-sum" }, H),
            Be("down"),
          ),
          he.more === S ? l("div", { class: "iv-kp-disc-body", id: `kp-${S}` }, X()) : null,
        );
    (be(
      L,
      l(
        "div",
        { class: "iv-panel-title" },
        l("h2", null, A.name()),
        l("p", null, P.instrument),
      ),
      W({ k: "ctx-close", title: "Close (Esc)", icon: "close", kind: "is-quiet", onClick: () => q.close() }),
    ),
      be(
        _,
        l(
          "section",
          { class: "iv-kp-sec" },
          l(
            "div",
            { class: "iv-tonics", role: "radiogroup", "aria-label": "Key note" },
            Array.from({ length: 12 }, (S, j) => {
              let H = j === A.tonicPc ? g.tonic : Je(j, g.scale),
                X = j === A.tonicPc;
              return l(
                "button",
                {
                  type: "button",
                  role: "radio",
                  "aria-checked": String(X),
                  class: `iv-tonic${X ? " is-on" : ""}`,
                  "data-k": `ctx-t-${j}`,
                  onclick: () => oe({ tonic: Je(j, g.scale) }),
                },
                F(H),
              );
            }),
          ),
          l(
            "div",
            { class: "iv-kp-scalerow" },
            l(
              "div",
              { class: "iv-seg iv-kp-scales", role: "radiogroup", "aria-label": "Scale" },
              we.map((S) => ge(S, "")),
            ),
            l(
              "button",
              {
                type: "button",
                class: "iv-btn is-quiet is-small iv-kp-moreb",
                "aria-expanded": String(he.scales),
                "aria-controls": "kp-scales",
                "data-k": "ctx-more-scales",
                onclick: () => {
                  ((he.scales = !he.scales), Ze());
                },
              },
              l("span", { class: "iv-btn-t" }, "More scales"),
              Be("down"),
            ),
          ),
          he.scales
            ? l(
                "div",
                { class: "iv-kp-scalelist", id: "kp-scales" },
                lt.map(([S, j]) =>
                  l(
                    "div",
                    { class: "iv-kp-group" },
                    l("div", { class: "iv-kp-label" }, S),
                    l(
                      "div",
                      { class: "iv-choices", role: "radiogroup", "aria-label": S },
                      j.filter((H) => !we.includes(H)).map((H) => ge(H, "iv-chip")),
                    ),
                  ),
                ),
              )
            : null,
          le
            ? W({
                k: "ctx-enh",
                label: `Spell it as ${F(le)} ${P.keyShort.split(" ").slice(1).join(" ")}`,
                kind: "is-link is-small",
                onClick: () => oe({ tonic: le }),
              })
            : null,
        ),
        /* iv-nav v1 (audit set 3): the key sheet owns key, scale, instrument and tuning. Tempo and metre belong to
           the transport of whatever plays (and Jam's song); labels to the neck toolbar. */
        ke(
          "inst",
          "Instrument",
          `${G.name} \xB7 ${Y.name.replace(/^Ukulele · /, "").replace(/^\d-string · /, "")}${g.capo ? ` \xB7 capo ${g.capo}` : ""}${g.hand === "left" ? " \xB7 left hand" : ""}`,
          () => [
            l(
              "div",
              { class: "iv-choices iv-inst-choices", role: "radiogroup", "aria-label": "Instrument" },
              ht.map((S) => {
                let H = g.instrument === S.id;
                return l(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    "aria-checked": String(H),
                    class: `iv-choice${H ? " is-on" : ""}`,
                    "data-k": `ctx-inst-${S.id}`,
                    onclick: () => H || oe({ instrument: S.id, tuning: S.tunings[0], capo: 0 }),
                  },
                  l("span", null, S.name),
                  l("small", null, S.meta || ""),
                );
              }),
            ),
            G.blurb ? l("p", { class: "iv-note iv-inst-blurb" }, G.blurb) : null,
            l("div", { class: "iv-kp-label" }, "Tuning"),
            l(
              "div",
              { class: "iv-choices", role: "radiogroup", "aria-label": "Tuning" },
              G.tunings.map((S) => {
                let j = Ft[S],
                  H = g.tuning === S;
                return l(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    "aria-checked": String(H),
                    class: `iv-choice${H ? " is-on" : ""}`,
                    "data-k": `ctx-tu-${S}`,
                    onclick: () => oe({ tuning: S }),
                  },
                  l("span", null, j.name.replace(/^Ukulele · /, "")),
                  l("small", null, (j.openNotes || j.notes).join(" ")),
                );
              }),
            ),
            Y.family === "banjo"
              ? l(
                  "p",
                  { class: "iv-note" },
                  "The 5th string is short: it starts at the 5th fret and sounds a high drone. The neck draws it from its peg; position systems that assume rising strings are switched off.",
                )
              : Y.reentrant
                ? l(
                    "p",
                    { class: "iv-note" },
                    "Re-entrant: the 4th string sits above the 3rd. Diagrams and sound keep that register; position systems that assume rising strings are switched off.",
                  )
                : Y.blurb
                  ? l("p", { class: "iv-note" }, Y.blurb)
                  : null,
            l(
              "div",
              { class: "iv-grid2" },
              at(
                "Capo",
                bo({
                  k: "ctx-capo",
                  label: "Capo",
                  value: g.capo ? `Fret ${g.capo}` : "None",
                  onPrev: () => oe({ capo: g.capo - 1 }),
                  onNext: () => oe({ capo: g.capo + 1 }),
                  prevDisabled: g.capo <= 0,
                  nextDisabled: g.capo >= 9,
                  prevTitle: "Capo down",
                  nextTitle: "Capo up",
                }),
              ),
              at(
                "Hand",
                Ne({
                  k: "ctx-hand",
                  label: "Hand",
                  value: g.hand,
                  onChange: (S) => oe({ hand: S }),
                  options: [
                    { value: "right", label: "Right" },
                    { value: "left", label: "Left" },
                  ],
                }),
              ),
            ),
          ],
        )
      ));
  }
  let setCat = "look",
    setLastVol = 0.75,
    setSearchIn = null;
  function ensureSetHeader() {
    if (setSearchIn) return;
    const head = ee.el.querySelector(".iv-sheet-head"),
      closeBtn = head && head.querySelector('[data-k="set-close"]');
    if (!head) return;
    // Opening Settings should not bring up the phone keyboard.
    closeBtn?.setAttribute("autofocus", "");
    setSearchIn = l("input", {
      type: "search",
      class: "iv-set-search",
      "data-k": "set-search",
      placeholder: "Find…",
      "aria-label": "Find a setting",
      spellcheck: "false",
      oninput: () => applySetFilter(true),
      onkeydown: ev => {
        if (ev.key === "Escape" && setSearchIn.value) {
          ev.preventDefault();
          setSearchIn.value = "";
          applySetFilter(true);
        }
      },
    });
    const wrap = l("div", { class: "iv-set-searchwrap" }, Be("search"), setSearchIn);
    closeBtn ? head.insertBefore(wrap, closeBtn) : head.appendChild(wrap);
  }
  function markSetCat(id) {
    for (const tab of ee.body.querySelectorAll(".iv-set-tab")) {
      const active = tab.dataset.cat === id;
      tab.classList.toggle("is-on", active);
      if (active) tab.setAttribute("aria-current", "location");
      else tab.removeAttribute("aria-current");
    }
  }
  function applySetFilter(fromInput = false) {
    const qStr = (setSearchIn ? setSearchIn.value : "").trim().toLowerCase(),
      words = qStr ? qStr.split(/\s+/).filter(Boolean) : [],
      cards = [...ee.body.querySelectorAll(".iv-set-card")];
    let shown = 0, first;
    for (const card of cards) {
      const hay = ((card.dataset.setKw || "") + " " + (card.textContent || "")).toLowerCase(),
        ok = !words.length || words.every((w) => hay.includes(w));
      card.hidden = !ok;
      if (ok) { shown++; first ||= card; }
    }
    const emptyEl = ee.body.querySelector(".iv-set-empty");
    if (emptyEl) emptyEl.hidden = shown > 0;
    const pane = ee.body.querySelector(".iv-set-pane");
    const status = ee.body.querySelector(".iv-set-status");
    if (status) status.textContent = !words.length ? "" : shown ? yo.plural(shown, "section") + " found" : "No settings found";
    if (fromInput && pane) {
      // Land directly on the named control, even when it sits below the fold.
      const target = /\b(mic|microphone|interface|input|listen)\b/.test(qStr) ? "set-listen-src" :
        /\b(motion|effects)\b/.test(qStr) ? "set-motion" :
        /\b(text|size|scale|zoom)\b/.test(qStr) ? "set-scale" :
        /\b(lighting|shader)\b/.test(qStr) ? "set-q-visual" : null;
      const field = target && first?.querySelector('[data-k="' + target + '"],[data-k^="' + target + ':"]')?.closest(".iv-field");
      const reset = /\breset\b/.test(qStr) && first?.querySelector('[data-k="set-reset"]');
      const hit = words.length ? reset || field || first : pane.querySelector("#set-sec-" + setCat);
      pane.scrollTop = hit ? Math.max(0, pane.scrollTop + hit.getBoundingClientRect().top - pane.getBoundingClientRect().top - 12) : 0;
    }
    markSetCat(words.length ? first?.dataset.setCat : setCat);
  }
  function jumpSetCat(id) {
    setCat = id;
    if (setSearchIn && setSearchIn.value) {
      setSearchIn.value = "";
      applySetFilter();
    }
    markSetCat(id);
    const pane = ee.body.querySelector(".iv-set-pane"),
      sec = ee.body.querySelector(`#set-sec-${id}`);
    if (pane && sec) {
      pane.scrollTo({ top: Math.max(0, sec.offsetTop - pane.offsetTop - 10), behavior: r.dataset.motion === "reduce" ? "auto" : "smooth" });
    }
  }
  function $t() {
    setCat = "look";
    (ensureSetHeader(), setSearchIn && (setSearchIn.value = ""), ct(), ee.open());
  }
  function ct() {
    ensureSetHeader();
    const prevPane = ee.el.open ? ee.body.querySelector(".iv-set-pane") : null,
      prevScroll = prevPane ? prevPane.scrollTop : 0;
    // Read old muted profiles without changing them until a volume action.
    let g = s.prefs().sound === false ? { ...s.prefs(), volume: 0 } : s.prefs(),
      ctxNow = s.get(),
      ctxMeta = et(ctxNow),
      M = (A) => {
        (s.setPrefs(A), ct());
      };
    if (g.volume > 0) setLastVol = g.volume;
    const scPref = window.IntervalScale ? IntervalScale.pref() : "auto",
      curScale = scPref === "room" ? "room" : scPref === "seat" ? "seat" : scPref === "desk" ? "compact" : g.text === "large" ? "large" : "normal",
      S = window.IntervalStore,
      lastBk = S ? S.lastBackup() : null,
      bkStale = !lastBk || Date.now() - lastBk.at > 14 * 864e5,
      Q = window.IntervalQuality,
      amp = window.IntervalAmp,
      isAmpLight = () => {
        try {
          return IntervalStore.get("interval.amp") === "modelled";
        } catch {
          return !1;
        }
      },
      audioVal = Q ? (isAmpLight() ? "light" : Q.pref("audio")) : "auto",
      visVal = ivLitOff() ? "off" : Q ? Q.pref("visual") : "auto",
      spacingVal = g.spacing || "compressed",
      fretTicks = spacingVal === "even" ? [14, 26, 38, 50, 62, 74, 86, 98] : spacingVal === "true" ? [20, 36, 50, 62, 72, 81, 89, 96] : [17, 31, 44, 56, 67, 77, 87, 96],
      rhyInfo = window.IntervalRhythm ? window.IntervalRhythm.tempo() : { bpm: ctxNow.tempo || 90, meter: "4/4" };

    const cats = [
      { id: "look", label: "Look & display", sub: `${g.theme === "dark" ? "Black paper" : g.theme === "light" ? "Paper" : "Auto"} \xB7 ${curScale === "room" ? "Room 150%" : curScale === "seat" ? "Music stand 115%" : curScale === "compact" ? "Compact" : curScale === "large" ? "Large" : "Standard"}` },
      { id: "sound", label: "Sound & engine", sub: `${g.volume === 0 ? "Silent" : Math.round((g.volume ?? 0.8) * 100) + "%"} \xB7 ${audioVal[0].toUpperCase() + audioVal.slice(1)}` },
      { id: "playing", label: "Playing & input", sub: `${ctxMeta.instrument.split(" \xB7 ")[0]} \xB7 ${spacingVal}` },
      { id: "data", label: "Your data", sub: lastBk ? "Backup verified" : "No verified backup", warn: bkStale },
      { id: "about", label: "About & credits", sub: "Keys \xB7 Guide \xB7 Licences" },
    ];
    const sectionNames = { look:"Display", sound:"Sound", playing:"Input", data:"Data", about:"About" };
    const tabBar = l(
      "nav",
      { class: "iv-set-tabs", "aria-label": "Settings sections" },
      cats.map((cItem) =>
        l(
          "button",
          {
            type: "button",
            class: `iv-set-tab${setCat === cItem.id ? " is-on" : ""}`,
            "data-cat": cItem.id,
            "aria-controls": "set-sec-" + cItem.id,
            title: cItem.label,
            "data-k": `set-cat-${cItem.id}`,
            onclick: () => jumpSetCat(cItem.id),
          },
          l("span", { class: "iv-set-tab-t" }, l("b", null, sectionNames[cItem.id]), l("small", null, cItem.sub)),
          cItem.warn ? l("span", { class: "iv-set-tab-pip", "aria-hidden": "true" }) : null,
        ),
      ),
    );

    // ── 1. Look & Display ──
    const secLook = l(
      "section",
      { class: "iv-sheet-sec iv-set-card", id: "set-sec-look", "data-set-cat": "look", "data-set-kw": "appearance theme dark light black paper display text size zoom scale stand room lighting shader motion effects terms colorblind cvd vision" },
      l(
        "h3",
        null,
        l("span", null, "Look & display"),
        l("span", { class: "iv-set-badge" }, l("span", { class: "iv-set-swatches", "aria-hidden": "true" }, l("i", { class: "iv-set-sw is-day" }), l("i", { class: "iv-set-sw is-night" })), g.theme === "dark" ? "Black paper" : g.theme === "light" ? "Paper" : "Auto"),
      ),
      l("p", { class: "iv-note" }, "Display changes apply across Interval on this device. Try a size here to see how it fits."),
      r.dataset.placebar === "desk" ? at(
        "Layout",
        Ne({
          k: "set-layout",
          label: "Layout",
          value: room.wanted ? "room" : "classic",
          onChange: (A) => {
            try { IntervalStore.set("interval.layout", A); } catch {}
            const url = new URL(location.href);
            url.searchParams.delete("layout");
            history.replaceState(history.state, "", url);
            location.reload();
          },
          options: [
            { value: "room", label: "Three places", title: "Play, Practice and Library, with one side panel" },
            { value: "classic", label: "Classic", title: "The five places in the side rail" },
          ],
        }),
      ) : null,
      room.on ? at(
        "Look",
        Ne({
          k: "set-look",
          label: "Look",
          value: r.dataset.look,
          onChange: (A) => {
            const url = new URL(location.href);
            url.searchParams.delete("look");
            history.replaceState(history.state, "", url);
            ivMarkChoice("set-look", (r.dataset.look = ivLook(A)));
          },
          options: [
            { value: "current", label: "Current", title: "Paper, trays and raised keys" },
            { value: "plain", label: "Plain", title: "One plain sheet, ink, and colour on the notes alone" },
          ],
        }),
      ) : null,
      room.on ? l("div", { class: "iv-set-paper" }, at(
        "Paper colour",
        Ne({
          k: "set-paper",
          label: "Paper colour",
          value: r.dataset.paper,
          onChange: (A) => {
            const url = new URL(location.href);
            url.searchParams.delete("paper");
            history.replaceState(history.state, "", url);
            ivMarkChoice("set-paper", (r.dataset.paper = ivPaper(A)));
          },
          options: [
            { value: "grey", label: "Grey" },
            { value: "white", label: "White" },
            { value: "ivory", label: "Ivory" },
            { value: "stone", label: "Stone" },
          ],
        }),
      )) : null,
      l(
        "div",
        { class: "iv-grid2" },
        at(
          "Theme",
          Ne({
            k: "set-theme",
            label: "Theme",
            value: g.theme,
            onChange: (A) => M({ theme: A }),
            options: [
              { value: "auto", label: "Auto" },
              { value: "light", label: "Paper" },
              { value: "dark", label: "Black paper" },
            ],
          }),
        ),
        at(
          "Text & screen size",
          Ne({
            k: "set-scale",
            label: "Text & screen size",
            value: curScale,
            onChange: (A) => {
              if (A === "normal") { window.IntervalScale && IntervalScale.set("auto"); M({ text: "normal" }); }
              else if (A === "compact") { window.IntervalScale && IntervalScale.set("desk"); M({ text: "normal" }); }
              else if (A === "large") { window.IntervalScale && IntervalScale.set("auto"); M({ text: "large" }); }
              else if (A === "seat") { window.IntervalScale && IntervalScale.set("seat"); M({ text: "normal" }); }
              else if (A === "room") { window.IntervalScale && IntervalScale.set("room"); M({ text: "large" }); }
            },
            options: [
              { value: "normal", label: "Standard", title: "Adaptive window sizing" },
              { value: "compact", label: "Compact", title: "Denser desktop layout" },
              { value: "large", label: "Large", title: "Larger reading type" },
              { value: "seat", label: "Music stand 115%", title: "Music stand distance" },
              { value: "room", label: "Room 150%", title: "Floor stand across room" },
            ],
          }),
        ),
      ),
      l(
        "div",
        { class: "iv-grid2" },
        at(
          "Lighting",
          l(
            "div",
            { class: "iv-row fw-litstatus" },
            Ne({
              k: "set-q-visual",
              label: "Lighting",
              value: visVal,
              onChange: (A) => {
                let wasOff = ivLitOff();
                try {
                  A === "off" ? IntervalStore.set("interval.lit", "off") : IntervalStore.remove("interval.lit");
                } catch {}
                A !== "off" && window.IntervalQuality?.set("visual", A);
                A === "off" || wasOff ? location.reload() : ct();
              },
              options: [
                { value: "auto", label: "Auto" },
                { value: "off", label: "Off" },
                { value: "standard", label: "Standard" },
                { value: "high", label: "High" },
              ],
            }),
          ),
        ),
        at(
          "Study light",
          Ne({
            k: "set-study-light",
            label: "Study light",
            value: g.studyLight || "auto",
            onChange: (A) => M({ studyLight: A }),
            options: [
              { value: "auto", label: "Auto" },
              { value: "off", label: "Off" },
            ],
          }),
        ),
      ),
      l(
        "p",
        { class: "iv-note", "data-k": "set-q-note-visual" },
        "Study light highlights a grip, position or string. Jam and whole-neck views stay evenly lit. Switching Lighting off or back on reloads the app and keeps the printed guides." +
          (!ivLitOff() && Q && Q.note("visual") ? " " + Q.note("visual") : ""),
      ),
      l(
        "div",
        { class: "iv-grid2" },
        at(
          "Motion",
          Ne({
            k: "set-motion",
            label: "Motion",
            value: g.motion,
            onChange: (A) => M({ motion: A }),
            options: [
              { value: "auto", label: "Follow system" },
              { value: "reduce", label: "Reduced" },
            ],
          }),
        ),
        at(
          "Term cards",
          Ne({
            k: "set-terms",
            label: "Term cards",
            value: g.terms || "on",
            onChange: (A) => M({ terms: A }),
            options: [
              { value: "on", label: "On" },
              { value: "off", label: "Off" },
            ],
          }),
        ),
      ),
      at(
        "Colour-vision preview (this visit)",
        Ne({
          k: "set-cvd",
          label: "Colour-vision preview",
          value: document.documentElement.dataset.check || "off",
          onChange: (A) => {
            window.__ivSessionCheck = A === "off" ? null : A;
            document.documentElement.dataset.check = A;
            ct();
          },
          options: [
            { value: "off", label: "Full colour" },
            { value: "deutan", label: "Deutan" },
            { value: "protan", label: "Protan" },
            { value: "grey", label: "Greyscale" },
          ],
        }),
      ),
    );

    // ── 2. Sound & Engine ──
    let volPct = Math.round((g.volume ?? 0.8) * 100);
    const volReadout = l("span", { class: "iv-set-badge", "data-k": "set-vol-pct" }, volPct === 0 ? "Silent (0%)" : `${volPct}%`);
    const secSound = l(
      "section",
      { class: "iv-sheet-sec iv-set-card", id: "set-sec-sound", "data-set-cat": "sound", "data-set-kw": "sound audio volume mute speaker test chord strum quality studio 48khz nam amp capture improv partner haptics vibration" },
      l("h3", null, l("span", null, "Sound & engine"), volReadout),
      at(
        "Listening volume",
        l(
          "div",
          { class: "iv-set-volrow" },
          W({
            k: "set-vol-mute",
            label: volPct === 0 ? "Unmute" : "Mute",
            icon: volPct === 0 ? "mute" : "sound",
            kind: "is-small",
            onClick: () => {
              const nv = volPct > 0 ? 0 : setLastVol || 0.75;
              (s.setPrefs({ volume: nv, sound: !0 }), i.setVolume(nv), nv || i.stopAll(), ct());
            },
          }),
          l("input", {
            type: "range",
            class: "iv-range",
            min: 0,
            max: 1,
            step: 0.05,
            value: g.volume,
            "aria-label": "Volume",
            "data-k": "set-vol",
            oninput: (A) => {
              let vVal = +A.target.value;
              if (vVal > 0) setLastVol = vVal;
              (s.setPrefs({ volume: vVal, sound: !0 }), i.setVolume(vVal), vVal || i.stopAll());
              const p = Math.round(vVal * 100);
              volReadout.textContent = p === 0 ? "Silent (0%)" : `${p}%`;
              const mute = secSound.querySelector('[data-k="set-vol-mute"]');
              if ((p === 0) !== (volPct === 0)) {
                mute.querySelector(".iv-btn-t").textContent = p === 0 ? "Unmute" : "Mute";
                mute.querySelector(".iv-ico").replaceWith(Be(p === 0 ? "mute" : "sound"));
              }
              volPct = p;
              tabBar.querySelector('[data-cat="sound"] small').textContent = volReadout.textContent + " · " + audioVal;
            },
          }),
          W({
            k: "set-vol-test",
            label: "Hear chord",
            icon: "play",
            kind: "is-small",
            onClick: () => {
              if (s.prefs().sound === false || (s.prefs().volume ?? 0.8) <= 0) {
                Ie({ text: "Volume is at 0% (silent)", detail: "Raise Volume to audition sound." });
                return;
              }
              try {
                i.audition([40, 47, 52, 55, 59, 64]);
              } catch {}
            },
          }),
        ),
        l("p", {class:"iv-note"}, "Volume changes what you hear. The song mix sets the level in exported WAV files."),
      ),
      Q
        ? (() => {
            const ampNote = () => {
              let st = amp?.status?.();
              return st && st.state === "modelled" && !isAmpLight() && st.why
                ? ` This device could not run the captured amp (${st.why}), so the modelled one plays.`
                : "";
            };
            return l(
              "div",
              { class: "iv-grid2", "data-k": "set-quality" },
              at(
                "Sound quality",
                Ne({
                  k: "set-q-audio",
                  label: "Sound quality",
                  value: audioVal,
                  onChange: (A) => {
                    const was = Q.tier("audio");
                    amp?.useModelled?.(A === "light");
                    Q.set("audio", A === "light" ? "standard" : A);
                    Q.tier("audio") !== was ? location.reload() : ct();
                  },
                  options: [
                    { value: "auto", label: "Auto" },
                    { value: "light", label: "Light" },
                    { value: "standard", label: "Standard" },
                    { value: "studio", label: "Studio" },
                  ],
                }),
              ),
              l(
                "p",
                { class: "iv-note", "data-k": "set-q-note-audio" },
                "Sound quality applies on this device. Studio adds 48 kHz amp captures, per-fret acoustic and nylon recordings, sympathetic strings and recorded rooms for playback and WAV export. Allow 10–25 MB more per guitar. Light uses modelled amps. Changing quality may reload the app." +
                  (!isAmpLight() && Q.note("audio") ? " " + Q.note("audio") : "") +
                  ampNote(),
              ),
              at("Jam recordings", Ne({
                k:"set-samples", label:"Jam recordings",
                value:IntervalStore.get("interval.quality.samples","demand"),
                options:[{value:"demand",label:"On play"},{value:"model",label:"Low data"},{value:"preload",label:"Preload"}],
                onChange:value=>{
                  if (IntervalStore.set("interval.quality.samples",value)) location.reload();
                  else document.querySelector('[data-k="set-samples-note"]').textContent = "Couldn’t save this setting. Storage is full or blocked.";
                }
              })),
              l("p",{class:"iv-note", "data-k":"set-samples-note", role:"status"},
                "On play loads recordings when you play. Low data uses built-in sounds for Jam and WAV export. Preload starts downloads when you open Jam or the neck. Changing this reloads the app."),
              at(
                "Improv partner",
                Ne({
                  k: "set-q-partner",
                  label: "Improv partner",
                  value: Q.pref("partner"),
                  onChange: (A) => (Q.set("partner", A), ct()),
                  options: [
                    { value: "auto", label: "Auto" },
                    { value: "quick", label: "Quick" },
                    { value: "deep", label: "Deep" },
                  ],
                }),
              ),
              l(
                "p",
                { class: "iv-note", "data-k": "set-q-note-partner" },
                "Controls phrase planning depth for Jam\u2019s improvisor (Improvise in Jam). Deep explores more harmonic replies; Quick responds with its first fit." +
                  (Q.note("partner") ? " " + Q.note("partner") : ""),
              ),
              l(
                "div",
                { class: "iv-data-row" },
                W({
                  k: "set-improv-link",
                  label: "Open Jam \u203A Improvise \u2192",
                  kind: "is-small",
                  onClick: () => {
                    (ee.close(), (location.hash = "#/jam?improvise=1"));
                  },
                }),
              ),
            );
          })()
        : null,
      l(
        "div",
        { class: "iv-grid2" },
        at(
          "Haptics",
          Ne({
            k: "set-haptics",
            label: "Haptics",
            value: g.haptics || "on",
            onChange: (A) => {
              let P = g.haptics || "on";
              (M({ haptics: A }),
                (document.documentElement.dataset.haptics = A),
                A !== "off" && A !== P && window.IntervalFeel?.haptic("snap"));
            },
            options: [
              { value: "on", label: "On" },
              { value: "light", label: "Light", title: "Taps only: no ticks while you drag" },
              { value: "off", label: "Off" },
            ],
          }),
        ),
        window.IntervalHaptics && window.IntervalHaptics.backend() === "vibrate"
          ? at(
              "Strength",
              Ne({
                k: "set-hstrength",
                label: "Haptic strength",
                value: g.hstrength || window.IntervalHaptics.strength(),
                onChange: (A) => {
                  (window.IntervalHaptics.setStrength(A), M({ hstrength: A }), window.IntervalFeel?.haptic("snap"));
                },
                options: [
                  { value: "soft", label: "Soft" },
                  { value: "normal", label: "Normal" },
                  { value: "firm", label: "Firm" },
                ],
              }),
              l(
                "small",
                { class: "iv-note ivh-mute", style: "display:block;flex-basis:100%;width:100%;margin-top:6px" },
                "Android silences a web page\u2019s vibration while the phone is on Mute: use Vibrate or Sound.",
              ),
            )
          : null,
      ),
    );

    // ── 3. Playing & Input (Rule-4 Owner Bridges + Fret Spacing Ruler) ──
    const fretSvg = `<svg viewBox="0 0 104 20" class="iv-set-fretruler" aria-hidden="true"><line x1="4" y1="3" x2="4" y2="17" stroke="currentColor" stroke-width="1.8"/>${fretTicks.map((xPos) => `<line x1="${xPos}" y1="3" x2="${xPos}" y2="17" stroke="currentColor" stroke-width="0.95" opacity="0.68"/>`).join("")}</svg>`;
    const np = ivNeckPrefs(), setNp = patch => ivSetNeckPrefs(patch, ct);
    const audioInput = l("select", {
      "data-k": "set-listen-src", "data-iv-native":"", "aria-label": "Input source",
      style:"width:100%;min-width:0;max-width:100%;min-height:44px;padding:0 10px;color:var(--iv-ink);background:var(--iv-paper);border:1px solid var(--iv-rule);border-radius:8px;font:inherit",
      onchange: async () => {
        const id = audioInput.value;
        if (!window.IntervalListen) await ivLate("listen-worklet.js?v=@@HASH:listen-worklet.js@@", () => !!window.IntervalListen).catch(() => {});
        window.IntervalListen?.setInput?.(id);
        if (ivLiveListenActive()) ivToggleLiveListen("mic");
      }
    }, l("option", { value: "" }, "Default audio input"));
    // Enumerating devices never requests capture. Labels require prior consent.
    navigator.mediaDevices?.enumerateDevices?.().then(devices => {
      const current = window.IntervalListen?.getInput?.() || "";
      for (const d of devices) if (d.kind === "audioinput" && d.label && d.deviceId && d.deviceId !== "default") {
        audioInput.append(l("option", { value:d.deviceId, selected:d.deviceId === current || null }, d.label));
      }
    }).catch(() => {});
    const secPlaying = l(
      "section",
      { class: "iv-sheet-sec iv-set-card", id: "set-sec-playing", "data-set-cat": "playing", "data-set-kw": "playing input source instrument guitar ukulele bass banjo tuning capo left right hand key metronome tempo pulse click fret spacing compressed even true luthier microphone listen mic interface input string order player tab hairline b-string" },
      l("h3", null, l("span", null, "Playing & input"), l("span", { class: "iv-set-badge" }, "Across Interval")),
      at(
        "Input source",
        audioInput,
        l("p", { class:"iv-note" }, "Use a microphone or audio interface. Start Listen to allow access. Device names appear here after permission."),
      ),
      l(
        "div",
        { class: "iv-set-bridges" },
        l(
          "div",
          { class: "iv-set-bridge" },
          l(
            "div",
            { class: "iv-set-bridge-t" },
            l("b", null, "Key, instrument, tuning, capo & hand"),
            l("span", null, "These choices carry across the Library, Fretboard and Tools."),
            l("span", null, `${ctxMeta.key} \xB7 ${ctxMeta.instrument}${ctxNow.capo > 0 ? ` \xB7 Capo ${ctxNow.capo}` : ""} \xB7 ${ctxNow.hand === "left" ? "Left-handed" : "Right-handed"}`),
          ),
          W({ k: "set-ctx-link", label: "Key & tuning \u2192", kind: "is-small", onClick: () => (ee.close(), Fe()) }),
        ),
        l(
          "div",
          { class: "iv-set-bridge" },
          l(
            "div",
            { class: "iv-set-bridge-t" },
            l("b", null, rhyInfo.song ? "Backing track tempo" : "Tempo & click"),
            l("span", null, rhyInfo.song ? "Your metronome tempo stays separate." : "A backing track keeps its own tempo."),
            l("span", null, `${rhyInfo.bpm} bpm \xB7 ${rhyInfo.meter}`),
          ),
          W({ k: "set-pulse-link", label: "Open Pulse \u2192", kind: "is-small", onClick: () => (ee.close(), window.IntervalRhythm?.open()) }),
        ),
      ),
      at(
        "Fret spacing",
        Ne({
          k: "set-spacing",
          label: "Fret spacing",
          value: spacingVal,
          onChange: (A) => M({ spacing: A }),
          options: [
            { value: "even", label: "Even" },
            { value: "compressed", label: "Compressed" },
            { value: "true", label: "True to scale" },
          ],
        }),
        l("div", { html: fretSvg }),
      ),
      l(
        "div",
        { class: "iv-grid2", "data-k": "set-neck" },
        at(
          "String on top of the neck",
          Ne({
            k: "set-strorder",
            label: "String on top of the neck",
            value: np.stringOrder === "player" ? "player" : "tab",
            onChange: (A) => setNp({ stringOrder: A }),
            options: [
              { value: "tab", label: "Thinnest", title: "As tablature is written: the thinnest string on top" },
              { value: "player", label: "Thickest", title: "As you see the neck looking down at it: the thickest string on top" },
            ],
          }),
        ),
        at(
          "Hairline at the B string",
          Ne({
            k: "set-warp",
            label: "Hairline at the B string",
            value: np.warpLine ? "on" : "off",
            onChange: (A) => setNp({ warpLine: A === "on" }),
            options: [
              { value: "on", label: "Shown" },
              { value: "off", label: "Hidden" },
            ],
          }),
          l("p", { class: "iv-note" }, "A dashed line on a six-string neck where shapes shift by one fret."),
        ),
      ),
    );

    // ── 4. Your Data (Promoted to Top-Level Trust Surface) ──
    // Keep the same data form during preference redraws, including pending verification.
    const secData = prevPane?.querySelector("#set-sec-data") || ivDataSection(ivResetPreference());
    secData.classList.add("iv-set-card");
    secData.id = "set-sec-data";
    secData.dataset.setCat = "data";
    secData.dataset.setKw = "your data backup restore export file copy json local storage undo persistence reset defaults offline downloads";

    // ── 5. About, Shortcuts & Credits (set-about preserved for store.py contract) ──
    const secAbout = l(
      "details",
      { class: "iv-about iv-set-card", id: "set-sec-about", "data-k": "set-about", "data-set-cat": "about", "data-set-kw": "about tour keyboard shortcuts keys credits licences cc-by samples version", open: !0 },
      l("summary", null, l("span", null, "About Interval"), l("small", null, `v${ja} \xB7 guide, shortcuts & credits`)),
      ivKeyboard()
        ? l(
            "section",
            { class: "iv-sheet-sec" },
            l("h3", null, "Keys"),
            l(
              "dl",
              { class: "iv-keys" },
              [
                ["K", "Key and instrument"],
                ["/", "Find (or Ctrl K)"],
                ["T", "Chromatic tuner"],
                ["M", "Pulse metronome"],
                ["Space", "Start Jam, or stop whatever is playing"],
                ["Esc", "Close a panel, or stop playback"],
                ["\u2190 \u2192", "Move within a set of options"],
              ].map(([A, P]) => [l("dt", null, l("kbd", null, A)), l("dd", null, P)]),
            ),
          )
        : null,
      l(
        "section",
        { class: "iv-sheet-sec" },
        l("h3", null, "Getting around"),
        l(
          "div",
          { class: "iv-data-row" },
          W({
            k: "set-tour",
            label: "Quick guide",
            icon: "play",
            kind: "is-small",
            onClick: () => {
              (ee.close(), window.IVTour && window.IVTour.start({ from: "settings" }));
            },
          }),
        ),
        l("p", { class: "iv-note" }, `Interval ${ja} \xB7 fretboard module ${n?.udfVersion ?? ""}`),
      ),
      l(
        "section",
        { class: "iv-sheet-sec fw-credits" },
        l("h3", null, "Credits"),
        l(
          "p",
          { class: "iv-note" },
          "Most instruments you hear are recordings shared freely by the people who made them, trimmed, tuned and mixed for Interval, alongside modelled voices such as the organ and synth.",
        ),
        l(
          "div",
          { class: "iv-set-credits-grid" },
          l(
            "ul",
            { class: "fw-credit-list" },
            l(
              "li",
              null,
              "Grand piano uses Alexander Holm’s Salamander Grand Piano. Moonlight grand uses ",
              l("a", { href: "https://www.ir.isas.jaxa.jp/~cyamauch/AccurateSalamander/", target: "_blank", rel: "noopener" }, "Moonlight Salamander 6.3"),
              " by Chisato Yamauchi, retuned by Hiroharu Narikawa from Holm’s recordings. Both under ",
              l("a", { href: "https://creativecommons.org/licenses/by/3.0/", target: "_blank", rel: "noopener" }, "CC BY 3.0"),
            ),
            l(
              "li",
              null,
              "Drum kits: DRSKit by the DrumGizmo team (Lars Muldjord, Bent Bisballe Nyeng) and Jes Eiler of DRSDrums, ",
              ccBy4(),
              "; MuldjordKit by Lars Muldjord and the DrumGizmo team (sfz port by kinwie), CC BY 4.0; Gogodze Phu Vol II by Karoryfer Lecolds, CC0; Virtuosity Drums by Versilian Studios and Karoryfer Samples, CC0",
            ),
            l("li", null, "Meta upright uses Meta Piano by Meta Creative Audio, CC0."),
            l("li", null, "Steel-string and nylon guitars: Meta Open Sound, CC0. Electric guitar DI: FreePats, CC0"),
            l(
              "li",
              null,
              "Call and answer's lead guitar, and the band's power chords and palm mutes: ",
              l("a", { href: "https://zenodo.org/records/14963133", target: "_blank", rel: "noopener" }, "Guitar-TECHS"),
              ", player 1, by Pedroza, Abreu, Corey and Roman, ",
              ccBy4(),
              "; notes, palm mutes, scale runs, vibrato and bends, each cut, tuned and levelled",
            ),
            l(
              "li",
              null,
              "Call and answer's real phrases: ",
              l("a", { href: "https://zenodo.org/records/3371780", target: "_blank", rel: "noopener" }, "GuitarSet"),
              " by Qingyang Xi, Rachel Bittner, Johan Pauwels, Xuzhou Ye and Juan Pablo Bello (NYU MARL, Queen Mary C4DM), ",
              ccBy4(),
              "; its solos (the microphone for the acoustic partner, the pickup for the electric), fitted to the tune by ",
              l("a", { href: "https://github.com/Signalsmith-Audio/signalsmith-stretch", target: "_blank", rel: "noopener" }, "Signalsmith Stretch"),
              " (Geraint Luff, Signalsmith Audio), MIT",
            ),
            l("li", null, "Bass: Killer Bass and, in Studio sound, Black And Blue Basses, both by Karoryfer Samples, CC0. Studio sound's upright: a 1958 Otto Rubner double bass recorded by D. Smolken, CC0. Studio sound's pick bass: Growlybass (a Jazz Bass recorded direct) by Karoryfer Samples, CC0"),
            l("li", null, "The partner's alto saxophone: Weresax by Karoryfer Samples, CC0"),
            l("li", null, "Jam's song counts: Chordonomicon (Kantarelis and others, 2024), CC BY-NC 4.0. The jazz partner's player counts contain information from the Weimar Jazz Database (Jazzomat Research Project), made available under the Open Database License 1.0"),
            l(
              "li",
              null,
              "Electric piano: ",
              l("a", { href: "https://github.com/sfzinstruments/jlearman.jRhodes3d", target: "_blank", rel: "noopener" }, "jRhodes3c and jRhodes3d"),
              " by Jeff Learman, samples ",
              ccBy4(),
            ),
            l("li", null, "Strings and percussion, and the metronome\u2019s woodblock and claves: VSCO-2 Community Edition and VCSL by Versilian Studios, CC0"),
            l(
              "li",
              null,
              "Drum feel measured from the ",
              l("a", { href: "https://magenta.tensorflow.org/datasets/groove", target: "_blank", rel: "noopener" }, "Groove MIDI Dataset"),
              " by Google Magenta, ",
              ccBy4(),
            ),
            l("li", null, "Amp captures: RiffSmith by Matt Hartman, played by Neural Amp Modeler (Steven Atkinson, TONE3000), MIT"),
            l(
              "li",
              null,
              "Studio sound's room and hall: ",
              l("a", { href: "https://www.openair.hosted.york.ac.uk/?page_id=452", target: "_blank", rel: "noopener" }, "The Dixon Studio Theatre"),
              " (Ben Lavin, Darren Robinson, Ya-Hsin Chou) and ",
              l("a", { href: "https://www.openair.hosted.york.ac.uk/?p=571", target: "_blank", rel: "noopener" }, "the Jack Lyons Concert Hall"),
              " (Alex Duffell, Aishwarya Sridhar, Zhong Li), University of York; www.openairlib.net, Audiolab, University of York, ",
              ccBy4(),
              "; direct sound removed, filtered and decay-shaped",
            ),
          ),
        ),
      ),
    );

    const emptyMsg = l("p", { class: "iv-note iv-set-empty", hidden: !0 }, "No match. Try text size, input source, motion or backup.");
    const status = l("span", { class:"iv-sr iv-set-status",role:"status" });
    const pane = l("div", { class: "iv-set-pane" }, secLook, secSound, secPlaying, secData, secAbout, emptyMsg);
    pane.addEventListener(
      "scroll",
      () => {
        if (setSearchIn && setSearchIn.value.trim()) return;
        const top = pane.scrollTop + 48;
        let cur = "look";
        for (const cItem of cats) {
          const elSec = pane.querySelector(`#set-sec-${cItem.id}`);
          if (elSec && elSec.offsetTop - pane.offsetTop <= top) cur = cItem.id;
        }
        if (pane.scrollTop > 0 && pane.scrollTop + pane.clientHeight >= pane.scrollHeight - 1) cur = cats.at(-1).id;
        if (cur !== setCat) {
          setCat = cur;
          markSetCat(cur);
        }
      },
      { passive: !0 },
    );
    be(ee.body, l("div", { class: "iv-set-hub" }, tabBar, status, pane));
    applySetFilter();
    if (prevScroll > 0) pane.scrollTop = prevScroll;
  }
  // a keyboard to use shortcuts with: a fine pointer that hovers (a phone has neither)
  function ivKeyboard() {
    return matchMedia("(hover: hover) and (pointer: fine)").matches;
  }
  // A context reset also changes the key and can transpose the open Jam song.
  // Offer only settings with one preference owner and no reload or audio change.
  function ivResetPreference() {
    const choices = [
      ["theme", "Theme", xo.theme, "Auto"],
      ["motion", "Motion", xo.motion, "Follow system"],
      ["studyLight", "Study light", "auto", "Auto"],
      ["terms", "Term cards", "on", "On"],
      ["spacing", "Fret spacing", xo.spacing, "Compressed"],
    ];
    const title = l("summary", { "data-k":"set-reset" }, "Reset one setting");
    const status = l("p", { class:"iv-note iv-data-said", "data-k":"set-reset-status", role:"status" });
    const consequence = l("p", {class:"iv-note",id:"set-reset-scope"});
    const choice = l("select", {
      "data-k":"set-reset-choice", "data-iv-native":true, "aria-label":"Setting to reset",
      "aria-describedby":"set-reset-scope", class:"iv-select",
      style:"min-height:44px;width:100%;max-width:100%;font:inherit", onchange:preview,
    }, choices.map(([key,name]) => l("option", {value:key}, name)));
    const confirm = W({ k:"set-reset-confirm", onClick:apply, label:"Reset" });
    const panel = l("details", {class:"iv-data-restore"}, title,
      choice, consequence,
      l("div", {class:"iv-data-row"}, confirm, W({k:"set-reset-cancel",label:"Cancel",kind:"is-quiet",onClick:()=>{
        panel.open=false;
        title.focus();
      }})),
      status,
    );
    // Toggle is deferred and may run after a quick keyboard confirmation.
    // Opening must never erase the announcement from the completed action.
    panel.addEventListener("toggle", () => {
      if (panel.open) reveal();
      else { choice.selectedIndex=0; preview(); }
    });
    function reveal() {
      panel.scrollIntoView({block:"start",behavior:"instant"});
    }
    function preview() {
      const [,name,,label] = choices[choice.selectedIndex];
      confirm.setAttribute("aria-label", "Reset " + name.toLowerCase() + " to " + label);
      consequence.textContent = name + " returns to " + label + ". Your instrument, volume, songs and saved history stay as they are.";
      status.textContent = "";
      if (panel.open) reveal();
    }
    function apply() {
      const [key,name,value,label] = choices[choice.selectedIndex];
      if (!s.setPrefs({ [key]:value }, {requireSave:true})) {
        status.textContent = "Nothing changed. Storage is full or blocked. Free some space or allow storage and try again.";
      } else {
        ct();
        confirm.focus({preventScroll:true});
        status.textContent = name + " is set to " + label + ".";
      }
      status.scrollIntoView({block:"nearest"});
    }
    preview();
    return panel;
  }
  /* store v1 (3 Dec 2026): Settings > About > Your data. A backup is one file (or one copied text) holding every
     interval.* key; restoring one replaces the player's keys at the top of the next page load. The section keeps its
     own nodes and never repaints the sheet while a restore is being chosen, so a pasted backup is not lost. */
  function ivDataSection(...tail) {
    const S = window.IntervalStore;
    const day = (t) => {
      const d = new Date(t);
      return isNaN(d) ? "an unknown date" : d.toLocaleDateString(void 0, { day: "numeric", month: "short", year: "numeric" });
    };
    const head = [
      l("h3", null, "Your data"),
      l(
        "p",
        { class: "iv-note" },
        "Everything stays on this device: your context, preferences, reading places and practice history. Nothing is sent anywhere, so a backup is the only second copy.",
      ),
    ];
    if (!S) return l("section", { class: "iv-sheet-sec" }, head, tail);
    const last = S.lastBackup();
    const status = l("p", { class: "iv-note iv-data-status", "data-k": "data-status", role: "status" }, last ? `Last verified backup: ${day(last.at)}.` : "No verified backup yet.");
    const keepNote = l("span", { class: "iv-data-keep" });
    status.append(" ", keepNote);
    const tell = (ok) => {
      keepNote.textContent =
        ok === !0
          ? "This browser has agreed to keep your data."
          : ok === !1
            ? "This browser may clear data from a site it thinks you have stopped using, so keep a backup."
            : "";
    };
    S.persisted().then(tell);
    const said = l("p", { class: "iv-note iv-data-said", "data-k": "data-said", role: "status" });
    const out = l("textarea", { class: "iv-data-text", "data-k": "data-out", rows: "3", readonly: !0, hidden: !0, "aria-label": "Your backup, to copy" });
    const say = (t) => {
      said.textContent = t;
    };
    const show = (t) => {
      ((out.value = t), (out.hidden = !1), out.focus(), out.select());
    };
    const devices = l("input", { type:"checkbox", checked:true, "data-k":"data-device" });
    const verify = l("input", {
      type:"file", accept:".json,application/json,text/plain", hidden:true, "data-k":"data-verify-in",
      onchange: async () => {
        const f = verify.files?.[0];
        verify.value = "";
        if (!f) return;
        try {
          const result = f.size > 8388608 ? "mismatch" : S.verifyBackup(await f.text());
          if (result === "verified") {
            status.firstChild.textContent = `Last verified backup: ${day(Date.now())}.`;
            window.IVStand?.refresh?.();
            say("Backup verified. Keep a copy away from this device.");
          } else say(result === "unrecorded" ? "File matches. Storage is full or blocked, so the date could not be recorded." :
            "Choose the exact file you just downloaded in this tab. Nothing was restored.");
        } catch { say("Couldn’t read the file. Choose it again."); }
      },
    });
    const verifyButton = W({k:"data-verify",label:"Verify downloaded file",kind:"is-small",onClick:()=>verify.click()});
    const backup = async (ev) => {
      const button = ev?.currentTarget;
      if (button) button.disabled = true;
      await window.IntervalBand?.settled?.();
      const t = S.exportText(devices.checked);
      S.requestPersist().then((ok) => ok != null && tell(ok));
      say("Waiting for download…");
      const r = await S.saveBackup(t);
      if (button) button.disabled = false;
      if (r === "requested" || r === "confirmed") {
        say((r === "confirmed" ? "File saved." : "Download started.") + " Reopen it with Verify downloaded file to check it without restoring.");
      } else if (r === "unavailable") {
        (await S.copy(t))
          ? say("This view cannot save files, so the backup was copied instead. Paste it somewhere safe, or into Interval at its own address under Restore from a backup.")
          : (show(t), say("This view cannot save files. Copy the text below and paste it somewhere safe."));
      } else say(r === "cancelled" ? "Save cancelled." : "Save failed. Retry or copy your backup.");
    };
    const copy = async () => {
      await window.IntervalBand?.settled?.();
      const t = S.exportText(devices.checked);
      (await S.copy(t))
        ? say("Copied. It is only a backup once you have pasted it somewhere: a note, an email to yourself, or Interval at another address.")
        : (show(t), say("Copying was blocked. Select the text below and copy it."));
    };
    let found = null;
    const foundNote = l("p", { class: "iv-note", "data-k": "data-found", role: "status" });
    const go = W({
      k: "data-restore-go",
      label: "Restore this backup",
      disabled: !0,
      onClick: () => {
        if (!found) return;
        S.stage(found.backup) ? location.reload() : (foundNote.textContent = "The restore could not start: this browser's storage is full or blocked. Nothing was changed.");
      },
    });
    const look = (text) => {
      const r = S.read(text);
      found = r.ok ? r : null;
      go.disabled = !r.ok;
      if (!text.trim()) foundNote.textContent = "";
      else if (!r.ok) foundNote.textContent = S.why(r.error);
      else {
        const m = r.summary;
        foundNote.textContent =
          `A backup from ${day(m.exportedAt)}` +
          (m.holds.length ? `, holding ${m.holds.join(", ")}` : "") +
          `. Restoring replaces what is saved on this device now; you can undo it afterwards.`;
      }
    };
    const paste = l("textarea", {
      class: "iv-data-text",
      "data-k": "data-paste",
      rows: "3",
      placeholder: "Or paste a copied backup here",
      "aria-label": "Paste a copied backup",
      spellcheck: "false",
      oninput: () => look(paste.value),
    });
    const file = l("input", {
      type: "file",
      accept: ".json,application/json,text/plain",
      hidden: !0,
      "data-k": "data-file-in",
      onchange: async () => {
        const f = file.files && file.files[0];
        if (!f) return;
        let t = "";
        try {
          t = f.size > 8388608 ? "x".repeat(8388609) : await f.text();
        } catch (g) {}
        ((paste.value = ""), look(t), (file.value = ""));
      },
    });
    const offline = l("p",{class:"iv-note",role:"status","data-k":"data-offline-report"});
    const checkOffline = async () => {
      offline.textContent = "Checking this device…";
      const report = await window.IntervalOffline?.inventory().catch(()=>null);
      offline.textContent = !report ? "Can’t verify this browser’s offline cache. Stay connected for downloads." :
        (report.bytes/1048576).toFixed(1)+" MiB of recordings cached. " +
        (report.missing.length ? "Missing files or packs for readings, tools or the current band: "+report.missing.join(", ")+
          ". Connect and play once, or choose Low data for built-in sounds." :
          "App files and current band packs found. Online videos and other voices may still need a connection.");
    };
    const undoInfo = S.undoInfo();
    return l(
      "section",
      { class: "iv-sheet-sec iv-data" },
      head,
      status,
      l("p", {class:"iv-note"}, "Backups include saved songs, rigs, practice history, reading places and preferences. Download unsaved drafts separately in Jam. Clearing site data erases local work. Resetting settings leaves your music in place."),
      l("label", {class:"iv-note"}, devices, " Include device settings such as lighting and quality. Restore skips these settings."),
      W({k:"data-offline",label:"Check offline files",kind:"is-small",onClick:checkOffline}),
      offline,
      verify,
      l(
        "div",
        { class: "iv-data-row" },
        verifyButton,
        W({ k: "data-backup", label: "Back up to a file", kind: "is-small", onClick: backup }),
        W({ k: "data-copy", label: "Copy backup", kind: "is-small is-quiet", onClick: copy }),
      ),
      said,
      out,
      l(
        "details",
        { class: "iv-data-restore", "data-k": "data-restore" },
        l("summary", null, "Restore from a backup"),
        l("div", { class: "iv-data-row" }, W({ k: "data-file", label: "Choose a backup file", kind: "is-small", onClick: () => file.click() }), file),
        paste,
        foundNote,
        l("div", { class: "iv-data-row" }, go),
      ),
      undoInfo
        ? l(
            "div",
            { class: "iv-data-undo", "data-k": "data-undo" },
            l("p", { class: "iv-note" }, `A backup was restored on ${day(undoInfo.at)}. What was here before is being kept in case you want it back.`),
            l(
              "div",
              { class: "iv-data-row" },
              W({
                k: "data-undo-go",
                label: "Undo the restore",
                kind: "is-small",
                onClick: () => {
                  S.undo() && location.reload();
                },
              }),
              W({
                k: "data-undo-keep",
                label: "Keep the restore",
                kind: "is-small is-quiet",
                onClick: () => {
                  (S.keep(), ct());
                },
              }),
            ),
          )
        : null,
      tail,
    );
  }
  // store v1: a restore is applied before the page boots; this is its receipt
  {
    const g = window.IntervalStore && window.IntervalStore.result();
    g &&
      setTimeout(() => {
        g.ok
          ? Ie({
              text: g.undone ? "Restore undone" : "Backup restored",
              detail: g.undone ? "Your earlier progress is back." : "Your progress on this device is now the backup's. Undo is in Settings, under Your data.",
              ms: 12e3,
            })
          : Ie({ text: "The restore did not finish", detail: "Nothing was changed: this browser's storage is full or blocked.", ms: 12e3 });
      }, 900);
  }
  i.onTransport((g) => {
    // Jam paints its beat and next chord in place. Replacing the transport
    // between pointerdown and pointerup would drop a press on Stop. State
    // changes still call paintTransport, and away views need the new chord.
    const tick = g?.playing && g.carryJam && a.navLive && (room.on ? byId("jam") : a.place?.id === "jam" && a.place).playing;
    if (!tick) jt(g);
    if (!!g?.playing !== !!a.navLive) { a.navLive = !!g?.playing; re(); }
  });
  let ye = { key: null };
  function jt(g = i.current()) {
    // S3: unified persistent bottom Transport Bar — merges .iv-dock and .ivj-dock into one bar across all rooms
    let prov = a.place && TProv.get(a.place.id);
    // In the room the band's controls stay whatever page is open, unless something else is sounding.
    const mine = !g?.playing || g.carryJam || g.place === "jam";
    if (room.on) prov = a.nav === "practice" && !(g?.playing && mine) ? () => room.studyBar(!!g?.playing, () => i.stopAll()) : mine ? TProv.get("jam") : null;
    const away = !room.on && !!(g?.playing && g.carryJam && a.place?.id !== "jam");
    // When the band stops the away controls disappear. Keep the reader's place.
    if (!away && ye.key === "jam-away" && x.contains(document.activeElement)) $.focus({ preventScroll: true });
    x.classList.toggle("is-away", away);
    if (away) {
      // Keep Stop and Return stable under the thumb while the chord changes.
      if (ye.key !== "jam-away") {
        ye.key = "jam-away";
        x.hidden = false;
        x.classList.remove("is-jam", "ivj-dock");
        r.classList.add("has-dock");
        ye.chord = l("strong", { class: "iv-away-chord", "data-k": "away-chord" });
        be(x, l("div", { class: "iv-dock-in iv-away-row" },
          W({ k: "dock-stop", label: "Stop", icon: "stop", kind: "is-primary", onClick: () => i.stopAll(90) }),
          ye.chord,
          W({ k: "dock-go", label: "Back to Jam", icon: "arrow", href: "#/jam" })));
      }
      const chord = g.label || "Jam";
      if (ye.chord.textContent !== chord) ye.chord.textContent = chord;
      ye.chord.title = g.owner;
      return;
    }
    if (prov) {
      let nodes = prov(g);
      if (nodes) {
        ((x.hidden = !1),
          x.classList.add("is-jam", "ivj-dock"),
          r.classList.add("has-dock"),
          (ye.key = `prov:${a.place?.id}`),
          be(
            x,
            l("div", { class: "iv-dock-in iv-jam-transport ivj-transport ivj-bar", role: "group", "aria-label": "Transport" }, ...nodes),
          ));
        return;
      }
    }
    x.classList.remove("is-jam", "ivj-dock");
    let listenLive = ivLiveListenActive();
    if (!g || !g.playing) {
      if (listenLive) {
        ((x.hidden = !1),
          r.classList.add("has-dock"),
          (ye.key = "listen-only"),
          be(
            x,
            l(
              "div",
              { class: "iv-dock-in", role: "group", "aria-label": "Live Listen Transport" },
              W({ k: "dock-stop", label: "Stop", icon: "stop", kind: "is-primary", onClick: () => ivStopLiveListen() }),
              ...ivTransportListenControls(),
            ),
          ));
        return;
      }
      ((x.hidden = !0), r.classList.remove("has-dock"), (ye.key = null));
      return;
    }
    ((x.hidden = !1), r.classList.add("has-dock"));
    let M = !!(g.href && a.place && a.place.id !== g.place),
      A = `${g.owner}|${g.beats}|${M}|${g.href}|${!!g.follows}`;
    (A !== ye.key &&
      ((ye.key = A),
      (ye.label = l("strong")),
      (ye.tempo = l("span", { class: "iv-num" })),
      /* S3: unified Transport Bar keeps identical Play/Stop + Tempo/Meter muscle memory across all rooms */
      (ye.tmenu = !g.follows
        ? l("span", { class: "iv-dock-tempo iv-dock-tempo-fixed", "data-k": "dock-tempo", title: "This keeps its own tempo" }, ye.tempo, " bpm")
        : ivMenu({
        k: "dock-tempo",
        title: "Tempo",
        value: null,
        show: " ",
        kind: "iv-dock-tempo",
        options: [
          { value: "slower", label: "Slower", hint: "Four beats a minute", action: () => s.set({ tempo: Math.max(30, s.get().tempo - 4) }) },
          { value: "faster", label: "Faster", hint: "Four beats a minute", action: () => s.set({ tempo: Math.min(260, s.get().tempo + 4) }) },
          { sep: "Tempo" },
          ...[60, 76, 92, 108, 124, 140].map((v) => ({ value: v, label: `${v} bpm` })),
        ],
        onChange: (v) => s.set({ tempo: v }),
      })),
      g.follows && ye.tmenu.querySelector(".iv-mbtn-v")?.replaceChildren(ye.tempo, " bpm"),
      (ye.meter = window.IVDockMeter.mount(g.beats, g.follows ? () => (ye.tmenu.open = !0) : null, g.groups)),
      be(
        x,
        l(
          "div",
          { class: "iv-dock-in" },
          W({ k: "dock-stop", label: "Stop", icon: "stop", kind: "is-primary", onClick: () => i.stopAll() }),
          g.owner === "Intervals" ? null : ye.meter.el,
          g.owner === "Intervals" ? null : ye.tmenu,
          l("div", { class: "iv-dock-what" }, l("span", { class: "iv-dock-owner" }, g.owner), ye.label),
          ...ivTransportListenControls(),
          M ? W({ k: "dock-go", label: "Return", icon: "arrow", kind: "is-quiet", href: g.href }) : null,
        ),
      )),
      ye.label.textContent !== (g.label || "") && (ye.label.textContent = g.label || ""),
      (ye.tempo.textContent = g.tempo),
      window.IVDockMeter.update(ye.meter, g));
  }
  let wt = Ao(r, D), pointed = false;
  document.addEventListener("pointerdown", () => (pointed = true), true);
  document.addEventListener("keydown", (g) => g.key === "Tab" && (pointed = false), true);
  document.addEventListener("keydown", (g) => {
    if (typeof g.key !== "string" || !g.key) return;
    let M = /input|textarea|select/i.test(g.target.tagName) || g.target.isContentEditable,
      A = document.querySelector("dialog[open]:not(.iv-panel,.is-docked)");
    if (g.key === "Escape" && !g.defaultPrevented && !A && room.on && room.open && !document.querySelector("details.iv-mpop[open],details.ivj-pop[open]")) return (g.preventDefault(), void room.undock());
    if ((g.key === "k" && (g.metaKey || g.ctrlKey)) || (g.key === "/" && !M)) (g.preventDefault(), wt.open());
    else if (g.key.toLowerCase() === "k" && !M && !A && !g.metaKey && !g.ctrlKey && !g.altKey)
      (g.preventDefault(), q.open ? q.close() : Fe());
    else if (g.key === "Escape" && q.open && !A) q.close();
    else if (g.key === "Escape" && !g.repeat && !g.defaultPrevented && !M && !A &&
        a.place?.id === "jam" && a.place.pending?.guided) {
      g.preventDefault();
      const back = $.querySelector('[data-k="jam-return"]');
      if (back && back.hash === libraryReturn.origin()?.href) back.click();
      else a.place.cancelPreview();
    }
    else if (g.key === "Escape" && !M && i.isPlaying() && !A) i.stopAll();
    else if (g.key === " " && !g.repeat && !g.defaultPrevented && !A && !M && room.on && x.querySelector(".iv-jam-play") && (pointed || !/^(BUTTON|A|SUMMARY)$/.test(document.activeElement?.tagName))) {
      // Space is the play button you can see, on every page. A key reached with Tab keeps Space for itself; one clicked
      // with the mouse does not, or Space after a click would press that key again.
      (g.preventDefault(), x.querySelector(".iv-jam-play").click());
    } else if (g.key === " " && !g.repeat && !g.defaultPrevented && !A) {
      let P = g.target;
      if (!(P === document.body || P === $ || P === document.documentElement)) return;
      i.isPlaying() ? (g.preventDefault(), i.stopAll()) : a.place?.primary && (g.preventDefault(), a.place.primary());
    }
  });
  let Et = Eo(location.hash)
    ? location.hash.slice(1)
    : o.legacyPaths && location.pathname.replace(/\/index\.html$/, "") !== "/"
      ? location.pathname + location.hash
      : null;
  if (Et) {
    let g = jo(Et, n);
    (history.replaceState(null, "", (o.legacyPaths ? "/" : "") + g.to),
      g.exact ||
        requestAnimationFrame(() =>
          Ie({ text: "That address has moved", detail: "This is the nearest page to the one it used to open." }),
        ));
  }
  return (syncRoom(), J(), U(), { api: D, context: s, audio: i, route: U, find: wt });
}
// Each visit remembers its own link. Only an opaque ID goes into
// browser history. Copied addresses and cold loads keep their normal links.
function ivLibraryReturn(main, readings) {
  const points = new Map();
  let outgoing, restoring = 0;
  function tag(fields, push = false) {
    try {
      history[push ? "pushState" : "replaceState"]({ ...history.state, ...fields }, "");
      return true;
    } catch { return false; }
  }
  function origin() {
    return points.get(history.state?.ivFrom);
  }
  // The studies link to each other. Their way out is the page before the first one.
  function outside(path) {
    let p = origin();
    while (p?.href.startsWith(path)) p = points.get(p.from);
    return p;
  }
  function here() {
    const p = points.get(history.state?.ivPoint);
    return p?.href === location.hash ? p : null;
  }
  function remember(el, target, label, title, extra = {}) {
    const group = el.closest(".iv-place");
    if (!group || group.hidden || !main.contains(group) || el.closest("dialog")) return;
    const key = Date.now().toString(36) + Math.random().toString(36).slice(2);
    const attr = ["data-pin","data-term","data-k","href"].find(a=>el.getAttribute(a));
    if (!attr) return;
    const selector = '[' + attr + '="' + CSS.escape(el.getAttribute(attr)) + '"]';
    const point = {
      key, from:history.state?.ivFrom, href:location.hash, target, label, title:title || label, selector,
      index:[...group.querySelectorAll(selector)].indexOf(el),
      offset:el.getBoundingClientRect().top-main.getBoundingClientRect().top,
      left:el.closest(".iv-table-wrap")?.scrollLeft || 0, ...extra
    };
    if (!tag({ivPoint:key, ivTerm:extra.term ? key : null}, !!extra.term && !history.state?.ivTerm)) return;
    points.set(key,point);
    if (points.size > 64) points.delete(points.keys().next().value);
    if (target) depart(point,target);
    return point;
  }
  function depart(point, target) {
    point.target = target;
    outgoing = point;
    // Default navigation updates location after click dispatch. A prevented
    // click must not attach its return target to a later, unrelated visit.
    setTimeout(()=>{if (outgoing === point && location.hash !== target) outgoing = null;},0);
  }
  const shell = main.closest(".iv");
  shell.addEventListener("click", ev => {
    if (ev.defaultPrevented || ev.button || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.altKey) return;
    const el = ev.target.closest('a[href^="#/"]');
    if (!el || el.target || el.download || el.hash === location.hash) return;
    // Only retrace a link known to have opened this entry, never a guessed
    // predecessor from a URL parameter or an external deep link.
    const from = origin();
    if (["pr-back","ch-origin","jam-return","jam-origin","fb-back","lib-back"].includes(el.dataset.k)) {
      if (from && el.hash === from.href) {
        ev.preventDefault();
        history.back();
        return;
      }
      const out = el.closest(".iv-study") && outside(ivPractice);
      if (out && el.hash === out.href) {
        // Arrive as Back would, at the link that led to Practice.
        depart({href:location.hash, state:{ivPoint:out.key, ivFrom:out.from}}, el.hash);
        return;
      }
    }
    if (el.closest(".iv-term-card")) return; // the card owns its parent sentence
    if (el.dataset.k === "cmp-practice" && el.closest(".iv-cmp")) {
      remember(el,el.hash,"Compare chords");
      return;
    }
    if (el.dataset.k === "sr-parallel" && location.hash.startsWith("#/fretboard")) {
      remember(el,el.hash,"Mode ruler");
      return;
    }
    if (location.hash.startsWith("#/jam") && (el.matches(".iv-navitem") || el.dataset.k?.startsWith("jg-to-"))) {
      const jam = main.querySelector(".iv-jam")?.__jam;
      if (!jam || jam.pending || jam.playing) return;
      const bar = jam.view.querySelector('[data-k="jam-bar-'+jam.pos.chord+'"]');
      // A top-level place switch needs a return point but no new Back chip.
      if (bar) remember(bar, el.matches(".iv-navitem") ? null : el.hash, "Jam", jam.song()?.title,
        {selection:jam.selection(),section:jam.secIdx()});
      return;
    }
    const parent = el.closest(".iv-reader,.ivc-page,.iv-s3,.iv-study");
    if (!parent || !location.hash.startsWith("#/library") || el.closest("dialog")) return;
    const id = location.hash.split("?")[0].split("/")[2];
    const reading = readings.find(x => x.id === id);
    const chord = parent.classList.contains("ivc-page");
    const label = chord ? "Chord" : parent.matches(".iv-study") ? "Practice" : reading?.kind === "reference" ? "Reference" : reading ? "Lesson" : "Library";
    const title = chord ? parent.querySelector("h1")?.textContent : reading?.title;
    remember(el,el.hash,label,title);
  });
  function arrive(event) {
    restoring++;
    const point = outgoing;
    outgoing = null;
    if (!point || !event?.oldURL || new URL(event.oldURL).hash !== point.href ||
        new URL(event.newURL).hash !== point.target || location.hash !== point.target) return;
    tag(point.state || {ivFrom:point.key});
  }
  function restore(view) {
    const point = here();
    if (!point) return false;
    if (point.selection) {
      const jam = view.querySelector(".iv-jam")?.__jam;
      if (!jam || jam.playing || jam.pending || point.selection.id !== window.IntervalBand?.songId ||
          point.section !== jam.secIdx() || point.selection.chord !== jam.pos.chord) return false;
    }
    const generation = ++restoring;
    requestAnimationFrame(() => {
      if (generation !== restoring || here() !== point || !view.getClientRects().length ||
          document.querySelector("dialog[open]:modal")) return;
      const link = view.querySelectorAll(point.selector)[point.index];
      if (!link || !link.getClientRects().length) return;
      const wrap = link.closest(".iv-table-wrap");
      if (wrap) wrap.scrollLeft = point.left;
      const frame = main.getBoundingClientRect(), box = link.getBoundingClientRect();
      main.scrollTop += box.top - frame.top - Math.max(0, Math.min(point.offset, frame.height-box.height));
      link.dataset.ivReturn = "";
      link.addEventListener("blur", () => delete link.dataset.ivReturn, {once:true});
      link.focus({preventScroll:true});
      const r = link.getBoundingClientRect();
      if (!link.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
        link.scrollIntoView({block:"center", inline:"center",behavior:"instant"});
      if (point.term) window.IVTerms?.restore(point,link);
    });
    return true;
  }
  return {arrive,restore,origin,outside,here,remember,depart};
}

// Use the authored spelling (including E sharp). One keyboard stop, with
// ordinary link behavior for each chord and the native table for readers.
function ivKeyChart(wrap) {
  wrap.classList.add("iv-key-chart");
  wrap.removeAttribute("tabindex");
  const table = wrap.querySelector("table");
  const rows = [...table.tBodies[0].rows];
  let entry;
  rows.forEach((row,y) => {
    const key = row.cells[0].textContent.trim();
    [...row.cells].slice(1).forEach((cell,x) => {
      const chord = cell.textContent.trim();
      const degree = table.tHead.rows[0].cells[x+1].textContent;
      const ascii = chord.replaceAll("♯","#").replaceAll("♭","b");
      const link = l("a", {
        "data-k":"key-chord-"+y+"-"+x,
        "aria-label":chord+", "+degree+" in "+key+" major, open Chord book",
        tabindex:entry ? "-1" : "0", href:"#/library/chords/"+encodeURIComponent(ascii)
      }, chord);
      cell.replaceChildren(link);
      if (!entry) entry=link;
    });
  });
  wrap.addEventListener("focusin", ev => {
    const link = ev.target.closest("td a");
    if (!link) return;
    entry.tabIndex = -1;
    entry = link;
    link.tabIndex = 0;
  });
  wrap.addEventListener("keydown", ev => {
    const cell = ev.target.closest("td");
    if (!cell || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
    const x = cell.cellIndex, y = cell.parentElement.sectionRowIndex;
    const next = { ArrowLeft:[x-1,y], ArrowRight:[x+1,y], ArrowUp:[x,y-1], ArrowDown:[x,y+1],
      Home:[1,y], End:[rows[y].cells.length-1,y] }[ev.key];
    if (!next) return;
    ev.preventDefault();
    const link = rows[next[1]]?.cells[next[0]]?.querySelector("a");
    if (link) {
      link.focus({preventScroll:true});
      link.scrollIntoView({inline:"nearest",block:"nearest",behavior:"instant"});
    }
  });
  return l("div",null,
    l("p",{class:"iv-note"},"Choose a chord to see its grips. On a keyboard, move with the arrow keys and press Enter."),
    wrap);
}
// The practice studies, in the order every page lists them. The studies,
// Home, recents, pins, the Library and Find all take a study's name, address
// and search words from here.
const ivPractice = "#/library/practice";
const ivStudies = [
  { step:"", name:"Major to minor", hint:"Lower one note and F becomes Fm.",
    kw:"F Fm minor iv borrowed chord major minor third" },
  { step:"shuffle", name:"Quick change", hint:"Keep C going as A7 changes to D7.",
    kw:"blues shuffle A7 D7 swing texas twelve bar" },
  { step:"position", name:"Five frets", hint:"Play six chords from one spot on the neck.",
    kw:"triads position pentatonic scale box" },
  { step:"modes", name:"Parallel modes", hint:"Keep the home note and move one other.",
    kw:"dorian lydian mixolydian phrygian aeolian locrian ionian brighter darker drone" },
  { step:"one", name:"One note", hint:"Hold one note while the chords change under it.",
    kw:"chord tones common tone changes guide tone hold" },
  { step:"caged", name:"Follow the light", hint:"One line through the five CAGED shapes, up the neck and back.",
    kw:"caged shapes connect positions whole neck C A G E D chord shapes pentatonic line follow the light spotlight" }
].map(s => ({ ...s, href:ivPractice + (s.step && "?step=" + s.step) }));

// Read the name from the address, so a pin saved under another name is still
// drawn with the right one.
function ivStudyAt(href) {
  const [path, query] = String(href || "").split("?");
  if (path !== ivPractice) return null;
  const q = Object.fromEntries(new URLSearchParams(query));
  const study = ivStudies.find(s => s.step && s.step === q.step) || ivStudies[0];
  const title = s => s ? s.split("-").map(w => w[0].toUpperCase() + w.slice(1)).join(" ") : "";
  const note = s => s ? s[0] + s.slice(1).replace("b", "♭").replace("#", "♯") : "";
  if (q.step === "modes" && q.song) return { name:title(q.song), detail:study.name };
  const part = s => ({ repeat:"With the band", improvise:"With the band", transfer:"Another song" })[s] || title(s);
  const detail = {
    "":part(q.step),
    shuffle:part(q.part),
    position:q.lo ? "Frets " + q.lo + "–" + (+q.lo + 4) : "",
    modes:q.home ? "Home note " + note(q.home) : "",
    one:q.note && q.key ? note(q.note) + " in " + note(q.key) : ""
  }[study.step];
  return { name:study.name, detail };
}
/* The room (22 Dec 2026, dev/design/ROOM.md). Three places, two bars that stay put and one side panel.
   The stage holds Jam and the Fretboard; pages open beside it or, for browsing, in its place. Windows docked here keep
   the neck in view. ?layout=room and ?layout=classic choose a layout and remember it.
   A phone has the same room in one column: a page or a window takes the stage's place, and the two bars stay. */
function ivRoomWanted() {
  const asked = new URLSearchParams(location.search).get("layout");
  if (asked === "room" || asked === "classic") {
    try { IntervalStore.set("interval.layout", asked); } catch {}
    return asked === "room";
  }
  try { return IntervalStore.get("interval.layout") === "room"; } catch { return false; }
}
/* The plain sheet, a trial look for the room (71-iv-plain.css). ?look=plain and ?look=current choose one and remember it. */
function ivLook(next) {
  const asked = next || new URLSearchParams(location.search).get("look");
  if (asked === "plain" || asked === "current") {
    try { IntervalStore.set("interval.look", asked); } catch {}
    return asked;
  }
  try { return IntervalStore.get("interval.look") === "plain" ? "plain" : "current"; } catch { return "current"; }
}
/* Look and Paper change the page without redrawing Settings, so their own choice is marked here. */
function ivMarkChoice(k, value) {
  for (const b of document.querySelectorAll(`[data-k^="${k}:"]`)) {
    const on = b.dataset.k === `${k}:${value}`;
    b.classList.toggle("is-on", on);
    b.setAttribute("aria-checked", String(on));
    b.tabIndex = on ? 0 : -1;
  }
}
/* The paper under the plain sheet, also a trial. ?paper=grey, white, ivory or stone. */
function ivPaper(next) {
  const names = ["grey", "white", "ivory", "stone"], asked = next || new URLSearchParams(location.search).get("paper");
  if (names.includes(asked)) {
    try { IntervalStore.set("interval.paper", asked); } catch {}
    return asked;
  }
  try { const kept = IntervalStore.get("interval.paper"); return names.includes(kept) ? kept : "grey"; } catch { return "grey"; }
}
function ivRoom(shell, readings) {
  const pages = new Set(readings.map((r) => r.id));
  const stageIds = ["jam", "fretboard"], TOOLS = new Set(["intervals", "keys", "modes"]);
  const stageNav = l("div", { class: "iv-room-stagenav" }),
    stage = l("div", { class: "iv-main iv-room-stage", tabIndex: -1, hidden: true }, stageNav),
    title = l("div", { class: "iv-room-title" }),
    more = l("div", { class: "iv-room-more" }),
    song = l("div", { class: "iv-room-song" }, title, more),
    view = l("div", { class: "iv-room-view" }),
    neck = l("div", { class: "iv-room-neckbar" }),
    bar = l("div", { class: "iv-room-keys" }),
    tools = l("div", { class: "iv-room-neck", role: "group", "aria-label": "Neck" }, view, neck),
    bed = l("div", { class: "iv-room-bed", "aria-hidden": "true" }),
    head = l("div", { class: "iv-room-head" });
  let docked = null, jamPanel = false, aside = null;
  const room = {
    wanted: ivRoomWanted(),
    on: false,
    // "desk", "hand" (one column) or "side" (a phone on its side); empty in the classic layout
    form: "",
    desk: false,
    tab: "",
    neckHref: () => "",
    stage, bed, head, stageNav, song, title, bar, tools,
    necks: {},
    // Each view of the stage hands its neck controls to the bottom bar. A redraw keeps the reader's place in them.
    setNeck(id, controls) {
      const held = neck.contains(document.activeElement) && document.activeElement.dataset.k;
      room.necks[id] = controls;
      if (id !== room.place) return;
      be(neck, controls);
      held && neck.querySelector(`[data-k="${CSS.escape(held)}"]`)?.focus({ preventScroll: true });
    },
    place: "jam",
    split: false,
    isStage: (id) => stageIds.includes(id),
    get wide() { try { return IntervalStore.get("interval.room.wide") === "1"; } catch { return false; } },
    // What one address shows: the stage behind it, whether a page is open, and which of the three places is lit.
    view(g) {
      // Measuring, the Circle and the Mode ruler are tools that need the whole stage.
      if (room.isStage(g.place)) return { stage: g.place, page: false, nav: g.place === "fretboard" && TOOLS.has(g.path[0]) ? "tools" : "play" };
      const lib = g.place === "library", first = g.path[0];
      if (lib && first === "practice") return { stage: null, page: true, nav: "practice" };
      const reads = lib && !!first && (pages.has(first) || ((first === "terms" || first === "chords") && !!g.path[1]));
      const nav = lib ? "library" : g.place === "practice" ? "tools" : "home";
      if (!room.desk) return { stage: null, page: true, nav, reads: reads || !lib };
      return (reads && !room.wide) || !lib ? { stage: room.place, page: true, nav } : { stage: null, page: true, nav, reads };
    },
    // One window at a time, always in the same frame. Returns false where there is no room, so the caller opens its own.
    dock(dialog, id) {
      if (!room.on) return false;
      if (docked && docked !== dialog) docked.close();
      if (jamPanel && id !== "replies" && id !== "studio") room.closeJam();
      docked = dialog;
      dialog.classList.add("is-docked");
      dialog.dataset.docked = id || dialog.dataset.sheet || "";
      if (!dialog.open) dialog.show();
      dialog.addEventListener("close", () => {
        dialog.classList.remove("is-docked");
        if (docked === dialog) docked = null;
        room.paint();
      }, { once: true });
      room.paint();
      return true;
    },
    get docked() { return docked?.open ? docked : null; },
    undock() {
      const d = room.docked;
      if (!d && jamPanel) return room.closeJam(), true;
      if (d) d.requestClose ? d.requestClose() : d.close();
      return !!d;
    },
    // A card that takes the panel without being a window of its own.
    aside(el) {
      if (aside === el) return;
      aside = el;
      room.paint();
    },
    // Practice hands the bar its own play key, so Play is always the same button.
    study: null,
    setStudy(study) {
      room.study = study;
      room.repaint?.();
    },
    studyBar(playing, stop) {
      const S = room.study, key = () => (S?.el.isConnected ? S.el.querySelector("[data-main]") : null);
      const words = (key()?.textContent || "").trim();
      return [
        W({ k: "jam-play", label: playing ? "Stop" : words || "Play", title: playing ? "Stop (Space)" : `${words || "Play"} (Space)`, icon: playing ? "stop" : "play", kind: "is-primary iv-jam-play", onClick: () => (playing ? stop() : key()?.click()) }),
        l("div", { class: "iv-room-now" }, l("strong", null, playing ? "Playing" : words || S?.title || "Practice"), l("span", null, S?.title || "")),
        l("span", { class: "ivj-gap" }),
        ...ivTransportListenControls(),
      ];
    },
    closeJam() {},
    get open() { return !!(room.docked || jamPanel); },
    // Jam's own editors sit in the same frame, drawn by Jam.
    panel(open) {
      if (jamPanel === !!open) return;
      jamPanel = !!open;
      room.paint();
    },
    // Song shows the chords you are playing over. Neck gives the whole instrument the room.
    // On a phone one row of tabs holds everything the stage can show. A desk keeps Song and Neck in the bottom bar.
    paintNav(local) {
      if (room.desk || shell.hasAttribute("data-tool")) return be(stageNav, local);
      const necks = io.filter((x) => !TOOLS.has(x.value));
      be(stageNav, ivIndexTabs({ k: "room-view", label: "On the stage", value: room.place === "jam" ? "jam" : room.tab || necks[0].value,
        options: [{ value: "jam", label: "Song" }, ...necks],
        onChange: (id) => (location.hash = id === "jam" ? "/jam" : ivFbHref(ivFbSub[id][0].key).slice(1)) }));
    },
    paintView() {
      if (!room.desk) return;
      be(neck, room.necks[room.place] || null);
      be(view, Ne({ k: "room-view", label: "On the stage", size: "is-small", value: shell.hasAttribute("data-tool") ? null : room.place,
        options: [{ value: "jam", label: "Song", title: "The chords and the neck" }, { value: "fretboard", label: "Neck", title: "The whole neck" }],
        onChange: (id) => room.go(id) }));
    },
    // Beside the song's name: what you can do with the page in front of you.
    paintMore() {
      const ST = window.IVStand, here = ST?.here?.(), pinned = !!(here && ST.find(here));
      // The link holds the key, tuning and view. Song can open without the script that knows them.
      const share = (use) => {
        ivEnsureFb();
        ivEnsureFbExport((ex) => {
          let tries = 50;
          const go = () => (window.IntervalFretboardState || !tries-- ? use(ex) : setTimeout(go, 60));
          go();
        });
      };
      const pin = (S) => {
        if (!S) return;
        const h = S.here(), cur = S.find(h);
        cur ? S.unpin(cur.id) : S.pin(h);
        room.paintMore();
      };
      be(more, ivMenu({ k: "room-more", label: "", title: "Pin and share", icon: "more", show: "", value: null, options: [
        { value: "pin", label: "Pin this page", hint: "Find shows your pins before you type", checked: pinned, action: () => (ST ? pin(ST) : window.ivStandLoad?.().then(pin, () => {})) },
        ...(room.desk ? [] : [{ value: "settings", label: "Settings", action: () => room.settings() }]),
        ...(stage.hidden ? [] : [
          { sep: "This neck" },
          { value: "link", label: "Copy a link", hint: "Opens this neck: key, tuning and what it shows", action: () => share((ex) => ex.copySnapshotLink(window.interval.api, location.href.split("#")[0] + (room.neckHref() || "#/fretboard"))) },
          { value: "picture", label: "Save as a picture", hint: "An SVG file that stays sharp at any size", action: () => share((ex) => ex.exportFolioSvg(window.interval.api)) },
          { value: "print", label: "Print a study sheet", action: () => share((ex) => ex.printFolioSheet()) },
          room.place === "fretboard" ? { value: "focus", label: "Focus mode", hint: "Only the neck. Esc brings the page back", action: () => window.IntervalFretboardState?.set({ zen: true }) } : null,
        ].filter(Boolean)),
      ] }));
    },
    paint() {
      if (!room.on) { delete shell.dataset.side; return; }
      const side = room.split ? "page" : room.docked || aside ? "window" : jamPanel && room.place === "jam" && !stage.hidden ? "jam" : "";
      if ((shell.dataset.side || "") === side) return;
      side ? (shell.dataset.side = side) : delete shell.dataset.side;
      shell.dispatchEvent(new CustomEvent("iv:room"));
    },
  };
  return (window.IVRoom = room);
}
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
  Dr = {map:se["note-map"], build:se.build, compare:se["compare-scales"], modes:se["mode-rule"], chords:se.triad, octaves:se.octaves};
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
          html: se.fretboard,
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
        practice: ivTools.compareHere(t),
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
function Bi(t) {
  let e = { root: null, view: "parallel", family: "diatonic", a: null, b: null, rel: null, relParent: null },
    n = l("section", { class: "iv-tool", "data-tool": "modes" }),
    o = ln((v, $) => t.audio.audition(t.instrument().midiAt(v, $))),
    s = () => (e.family === "diatonic" ? gt.map((v) => We.indexOf(v)) : [0, 1, 2, 3, 4, 5, 6]),
    i = (v) => vt[e.family].modes[v];
  function a() {
    let v = t.context.get(),
      $ = e.root || v.tonic;
    if (e.a === null) {
      let _ = We.indexOf(v.scale);
      e.a = e.family === "diatonic" && _ >= 0 ? _ : 0;
    }
    (e.b === null || e.b === e.a) && (e.b = e.family === "diatonic" ? We.indexOf(al[We[e.a]]) : (e.a + 1) % 7);
    let x = yt($, e.family, e.a),
      k = yt($, e.family, e.b),
      T = e.relParent || x.notes[(7 - e.a) % 7].sp,
      C = yt(T, e.family, 0);
    e.rel === null && (e.rel = e.a);
    let L = yt(C.notes[e.rel].sp, e.family, e.rel);
    return { c: v, root: $, A: x, B: k, parent: C, R: L, inst: t.instrument() };
  }
  function r(v) {
    let $ = (k) => {
        let T = yt(v.root, e.family, k),
          C = k === e.a,
          L = k === e.b,
          _ = new Set(T.notes.map((ee) => ee.semis)),
          q = L ? new Set(v.A.notes.map((ee) => ee.semis)) : C ? new Set(v.B.notes.map((ee) => ee.semis)) : null;
        return l(
          "div",
          { class: `iv-ma-row${C ? " is-a" : ""}${L ? " is-b" : ""}`, role: "row" },
          l(
            "button",
            {
              type: "button",
              class: "iv-ma-name",
              role: "rowheader",
              "data-k": `ma-row-${k}`,
              "aria-pressed": String(L),
              title: C ? "The reference (A)" : "Compare with this mode",
              onclick: () => {
                k !== e.a && ((e.b = k), y());
              },
            },
            l("span", null, i(k)),
            C ? l("em", null, "A") : L ? l("em", null, "B") : null,
          ),
          Array.from({ length: 13 }, (ee, Q) => {
            let D = Q === 12 ? 0 : Q,
              V = _.has(D),
              ce = V ? T.notes.find((U) => U.semis === D) : null,
              Ee = V && q && !q.has(D);
            return l(
              "span",
              {
                class: `iv-ma-cell${V ? " is-on" : ""}${Ee ? " is-diff" : ""}${Q === 0 || Q === 12 ? " is-root" : ""}`,
                role: "cell",
              },
              V ? (Q === 12 ? "8" : ce.degree) : "",
            );
          }),
        );
      },
      x = e.family === "diatonic" ? zn() : null;
    return l(
      "div",
      {
        class: "iv-ma-scroll",
        tabindex: "0",
        "aria-label": "Modes on one root, aligned by semitone. Scroll sideways if needed.",
      },
      l(
        "div",
        { class: "iv-ma-grid", role: "table", style: "--cols:13" },
        l(
          "div",
          { class: "iv-ma-row is-ruler", role: "row" },
          l("span", { class: "iv-ma-name", role: "columnheader" }, F(v.root)),
          ol.map((k) => l("span", { class: "iv-ma-cell", role: "columnheader" }, k)),
        ),
        s().map((k, T) => [
          x && T > 0
            ? l("div", { class: "iv-ma-step", "aria-hidden": "true" }, `${x[T].change.from} \u2192 ${x[T].change.to}`)
            : null,
          $(k),
        ]),
      ),
    );
  }
  function c(v) {
    let $ = v.parent,
      x = $.tonicPc,
      k = new Set($.notes.map((L) => L.pc)),
      T = 24,
      C = (L) => {
        let _ = B(x + L, 12);
        return k.has(_) ? F($.spell(_).sp) : "";
      };
    return l(
      "div",
      {
        class: "iv-ma-scroll",
        tabindex: "0",
        "aria-label": "One set of notes, seven tonal centres, aligned by pitch. Scroll sideways if needed.",
      },
      l(
        "div",
        { class: "iv-ma-grid is-rel", role: "table", style: `--cols:${T}` },
        l(
          "div",
          { class: "iv-ma-row is-ruler", role: "row" },
          l("span", { class: "iv-ma-name", role: "columnheader" }, "Pitch"),
          Array.from({ length: T }, (L, _) => l("span", { class: "iv-ma-cell", role: "columnheader" }, C(_))),
        ),
        [0, 1, 2, 3, 4, 5, 6].map((L) => {
          let _ = $.notes[L].semis,
            q = yt($.notes[L].sp, e.family, L),
            ee = L === e.rel;
          return l(
            "div",
            { class: `iv-ma-row${ee ? " is-b" : ""}${L === e.a ? " is-a" : ""}`, role: "row" },
            l(
              "button",
              {
                type: "button",
                class: "iv-ma-name",
                role: "rowheader",
                "data-k": `ma-rel-${L}`,
                "aria-pressed": String(ee),
                onclick: () => {
                  ((e.rel = L), y());
                },
              },
              l("span", null, `${F($.notes[L].sp)} ${i(L)}`),
              L === e.a ? l("em", null, "A") : null,
            ),
            Array.from({ length: T }, (Q, D) => {
              let V = k.has(B(x + D, 12)),
                ce = D >= _ && D <= _ + 12,
                Ee = V && ce ? q.spell(B(x + D, 12)).degree : "";
              return l(
                "span",
                {
                  class: `iv-ma-cell${V ? (ce ? " is-on" : " is-faint") : ""}${D === _ || D === _ + 12 ? " is-root" : ""}`,
                  role: "cell",
                },
                D === _ + 12 ? "8" : Ee,
              );
            }),
          );
        }),
      ),
    );
  }
  function d(v) {
    let $ = [],
      x = Math.min(12, v.inst.frets);
    for (let k = 0; k < v.inst.strings; k++)
      for (let T = Math.max(v.inst.minFret, (v.inst.starts && v.inst.starts[k]) || 0); T <= x; T++) {
        let C = v.inst.midiAt(k, T);
        if (e.view === "parallel") {
          let L = v.A.has(C),
            _ = v.B.has(C);
          if (!L && !_) continue;
          let q = (_ ? v.B : v.A).spell(C).degree;
          $.push({
            id: `${k}:${T}`,
            s: k,
            f: T,
            kind: B(C - v.A.tonicPc, 12) === 0 ? "tonic" : "note",
            tone: L && _ ? void 0 : L ? "a" : "b",
            label: q,
            title: `${F((_ ? v.B : v.A).spell(C).sp)} \u2014 ${L && _ ? "in both" : L ? `only in ${v.A.name()}` : `only in ${v.B.name()}`}`,
          });
        } else {
          if (!v.R.has(C)) continue;
          $.push({
            id: `${k}:${T}`,
            s: k,
            f: T,
            kind: B(C - v.R.tonicPc, 12) === 0 ? "tonic" : "note",
            label: v.R.spell(C).degree,
          });
        }
      }
    return rn(t, { label: e.view === "parallel" ? `${v.A.name()} and ${v.B.name()}` : v.R.name(), notes: $, to: x });
  }
  function f(v, $) {
    let x = zt(v.tonicPc, 57);
    return Ti($).map((k) => x + (k === 7 ? 12 : v.notes[k].semis));
  }
  function p(v) {
    let $ = zt(v.tonicPc, 45);
    return v.notes[4]?.semis === 7 ? [$, $ + 7] : [$, $ + 12];
  }
  function u(v) {
    let $ = v.A.notes.findIndex((k, T) => k.semis !== v.B.notes[T].semis),
      x = qt(e.view === "parallel" ? v.B : v.R);
    return e.view === "parallel" && $ > 0 ? $ : x ? x.index : 3;
  }
  function m(v, $) {
    let x = u(v),
      k = $ === "ab" ? [v.A, v.B] : [$ === "a" ? v.A : $ === "r" ? v.R : v.B];
    dn(t, {
      melody: k.map((T) => f(T, x)),
      drone: p(k[0]),
      tempo: 104,
      owner: "Modes",
      label: k.map((T) => T.name()).join(" then "),
    });
  }
  function h(v) {
    let $ = e.view === "parallel" ? v.B : v.R,
      x = qt($),
      k = [];
    if (e.view === "parallel") {
      let L = qn(v.A, v.B).pairs;
      k.push(
        l(
          "p",
          { class: "iv-ig-big" },
          l("strong", null, v.B.name()),
          ` is ${v.A.name()} with `,
          L.map((_, q) => [
            q ? (q === L.length - 1 ? " and " : ", ") : "",
            l("span", { class: "iv-ma-chg" }, `${F(_.b.sp)} for ${F(_.a.sp)}`),
            ` (${_.b.degree} for ${_.a.degree})`,
          ]),
          ".",
        ),
      );
    } else
      k.push(
        l(
          "p",
          { class: "iv-ig-big" },
          l("strong", null, v.R.name()),
          ` uses the notes of ${v.parent.name()} with ${F(v.R.tonic)} as home.`,
        ),
      );
    x &&
      k.push(
        l(
          "p",
          { class: "iv-note" },
          `Its color note is the ${x.degree} (${F(x.sp)}); ${x.vsName} has ${x.theirs} there.`,
        ),
      );
    let T = Qe($),
      C = e.view === "parallel" ? Qe(v.A) : null;
    return (
      k.push(
        l(
          "div",
          { class: "iv-ma-chords" },
          l("span", { class: "iv-label" }, `Chords in ${$.name()}`),
          l(
            "div",
            { class: "iv-row" },
            T.map((L, _) => {
              let q = C && C[_] && C[_].symbol !== L.symbol;
              return l(
                "button",
                {
                  type: "button",
                  class: `iv-chordchip${q ? " is-diff" : ""}`,
                  "data-k": `ma-chord-${_}`,
                  title: q ? `Differs from ${C[_].symbol} in ${v.A.name()}` : L.name,
                  onclick: () => t.audio.audition(L.tones.map((ee, Q) => zt(ee.pc, 52 + Q * 4))),
                },
                l("small", null, L.roman),
                l("strong", null, L.symbol),
              );
            }),
          ),
        ),
      ),
      l("div", { class: "iv-ig-readout" }, k)
    );
  }
  function w(v) {
    let $ = e.view === "parallel" ? v.B : v.R,
      x = $.scale.id,
      k = !!ve[x],
      T = qt($),
      C = [
        W({
          k: "ma-hear-b",
          label: `Hear ${$.name()}`,
          icon: "play",
          onClick: () => m(v, e.view === "parallel" ? "b" : "r"),
        }),
        e.view === "parallel"
          ? W({
              k: "ma-hear-ab",
              label: "A, then B",
              icon: "play",
              kind: "is-quiet",
              title: "The same phrase twice: only the changed note differs",
              onClick: () => m(v, "ab"),
            })
          : null,
      ];
    if (k) {
      let L = rl[x];
      C.push(
        W({
          k: "ma-jam",
          label: L ? `Jam a ${$.name()} vamp` : `Jam in ${$.name()}`,
          icon: "jam",
          kind: "is-quiet",
          onClick: () =>
            t.carry({
              to: L ? `#/jam/${L}?quiet=1` : "#/jam?fit=1",
              label: `Jam: ${$.name()}`,
              contextPatch: { tonic: $.tonic, scale: x },
              why: "you asked to play in this mode",
            }),
        }),
      );
    }
    return (
      T &&
        Oi[T.degree] &&
        C.push(
          W({
            k: "ma-iv",
            label: `The ${T.degree} in Intervals`,
            kind: "is-quiet",
            href: `#/fretboard/intervals?ref=${encodeURIComponent(F($.tonic))}&iv=${Oi[T.degree]}&from=modes`,
          }),
        ),
      l("div", { class: "iv-row iv-tool-actions" }, C)
    );
  }
  function y() {
    let v = a(),
      $ = Object.entries(vt).map(([x, k]) => ({ value: x, label: k.name.replace(" modes", "") }));
    (be(
      n,
      cn(t, {
        kicker: `Modes \xB7 ${F(v.root)}`,
        title: "How do modes relate?",
        lead:
          e.view === "parallel"
            ? "Same root, different notes: tap a row to compare it with A."
            : "Same notes, different home: tap a row to move the centre.",
        read: "E02",
      }),
      l(
        "div",
        { class: "iv-row iv-tool-controls" },
        Ne({
          k: "ma-view",
          label: "Comparison",
          value: e.view,
          options: [
            { value: "parallel", label: "Same root" },
            { value: "relative", label: "Same notes" },
          ],
          onChange: (x) => {
            if (x === "relative") {
              let k = yt(e.root || t.context.get().tonic, e.family, e.b);
              ((e.relParent = k.notes[(7 - e.b) % 7].sp), (e.rel = e.b));
            }
            ((e.view = x), y());
          },
        }),
        l(
          "label",
          { class: "iv-select" },
          l("span", { class: "iv-sr" }, "Root"),
          l(
            "select",
            {
              "data-k": "ma-root",
              onchange: (x) => {
                ((e.root = x.target.value ? pt(x.target.value).sp : null), (e.rel = null), (e.relParent = null), y());
              },
            },
            l("option", { value: "", selected: !e.root || null }, `Root: key (${F(v.c.tonic)})`),
            il.map((x) => l("option", { value: x, selected: e.root && F(e.root) === x ? !0 : null }, `Root: ${x}`)),
          ),
        ),
        l(
          "label",
          { class: "iv-select" },
          l("span", { class: "iv-sr" }, "Reference mode (A)"),
          l(
            "select",
            {
              "data-k": "ma-a",
              onchange: (x) => {
                ((e.a = +x.target.value), e.b === e.a && (e.b = null), (e.rel = null), (e.relParent = null), y());
              },
            },
            s().map((x) => l("option", { value: x, selected: x === e.a ? !0 : null }, `A: ${i(x)}`)),
          ),
        ),
      ),
      e.view === "parallel" ? r(v) : c(v),
      o.host,
      w(v),
      h(v),
      l(
        "details",
        { class: "iv-tool-more", open: e.family !== "diatonic" || null },
        l("summary", null, "More scale families"),
        l(
          "p",
          { class: "iv-note" },
          "The same idea \u2014 one parent scale, seven starting points \u2014 gives the modes of melodic, harmonic minor and harmonic major. The major-scale modes come first because nearly all the music you\u2019ll jam over lives there.",
        ),
        Ne({
          k: "ma-family",
          label: "Scale family",
          value: e.family,
          options: $,
          onChange: (x) => {
            ((e.family = x),
              (e.a = x === "diatonic" ? null : 0),
              (e.b = null),
              (e.rel = null),
              (e.relParent = null),
              y());
          },
        }),
      ),
    ),
      o.show(d(v)));
  }
  return {
    el: n,
    render: y,
    refit: () => o.refit(),
    route(v) {
      let $ = (x) => We.indexOf(x);
      (v.tonic && (e.root = pt(v.tonic).sp),
        v.mode && $(v.mode) >= 0 && ((e.family = "diatonic"), (e.b = $(v.mode))),
        v.vs && $(v.vs) >= 0 && ((e.family = "diatonic"), (e.a = $(v.vs))),
        (v.view === "relative" || v.view === "parallel") && (e.view = v.view),
        (v.mode || v.vs || v.tonic) && ((e.rel = null), (e.relParent = null)));
    },
  };
}
var ll = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 },
  cl = { I: 0, II: 1, III: 2, IV: 3, V: 4, VI: 5, VII: 6 },
  dl = /^([♭♯b#]?)(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(maj7|ø7|°7|°|7|\+|sus2|sus4)?$/;
function normJamRoman(raw) {
  let s = String(raw || "").trim().split(/\s+|\//)[0] || "";
  if (!s) return s;
  s = s.replace(/maj(9|11|13)$/i, "maj7")
    .replace(/m7b5$/i, "\xF87")
    .replace(/ø$/i, "\xF87")
    .replace(/dim7$/i, "\xB07")
    .replace(/dim$/i, "\xB0")
    .replace(/aug$/i, "+")
    .replace(/7?(sus[24])$/i, "$1")
    .replace(/add(9|11|2|4)$/i, "")
    .replace(/6\/9$/i, "")
    .replace(/(9|11|13)$/, "7")
    .replace(/6$/, "");
  return s;
}
function no(t) {
  let clean = dl.test(t) ? t : normJamRoman(t);
  let e = dl.exec(clean);
  if (!e) throw new Error(`Bad numeral ${t}`);
  let n = e[1] === "\u266D" || e[1] === "b" ? -1 : e[1] === "\u266F" || e[1] === "#" ? 1 : 0,
    o = e[2] === e[2].toUpperCase(),
    s = (ll[e[2].toUpperCase()] + n + 12) % 12,
    i = e[3] || "";
  return {
    num: t,
    semis: s,
    quality:
      i === "+"
        ? "aug"
        : i === "sus2"
          ? "sus2"
          : i === "sus4"
            ? "sus4"
            : i === "\xB0"
              ? "dim"
              : i === "\xB07"
                ? "dim7"
                : i === "\xF87"
                  ? "hdim7"
                  : i === "maj7"
                    ? "maj7"
                    : i === "7"
                      ? o
                        ? "dom7"
                        : "min7"
                      : o
                        ? "maj"
                        : "min",
    accLetter: n,
    letterSteps: cl[e[2].toUpperCase()],
  };
}
var ul = {
    aug: [0, 4, 8],
    sus2: [0, 2, 7],
    sus4: [0, 5, 7],
    maj: [0, 4, 7],
    min: [0, 3, 7],
    dim: [0, 3, 6],
    dom7: [0, 4, 7, 10],
    maj7: [0, 4, 7, 11],
    min7: [0, 3, 7, 10],
    hdim7: [0, 3, 6, 10],
    dim7: [0, 3, 6, 9],
  },
  fl = {
    aug: "+",
    sus2: "sus2",
    sus4: "sus4",
    maj: "",
    min: "m",
    dim: "\xB0",
    dom7: "7",
    maj7: "maj7",
    min7: "m7",
    hdim7: "m7\u266D5",
    dim7: "\xB07",
  },
  Di = {
    aug: "an augmented triad",
    sus2: "a suspended chord (2nd in place of the 3rd)",
    sus4: "a suspended chord (4th in place of the 3rd)",
    maj: "a major triad",
    min: "a minor triad",
    dim: "a diminished triad",
    dom7: "a dominant seventh",
    maj7: "a major seventh",
    min7: "a minor seventh",
    hdim7: "a half-diminished seventh",
    dim7: "a diminished seventh",
  };
var ivFN = { aug: ["R", "3", "\u266F5"], sus2: ["R", "2", "5"], sus4: ["R", "4", "5"] };
function as(t, e) {
  let n = no(t),
    o = Se(e),
    s = (e.letter + n.letterSteps) % 7,
    i = (o + n.semis) % 12,
    a = i - ft[s];
  a = ((a + 18) % 12) - 6;
  let r = { letter: s, acc: a },
    c = ul[n.quality].map((d, f) => ({ pc: (i + d) % 12, fn: (ivFN[n.quality] || ["R", "3", "5", "7"])[f], semis: d }));
  return {
    numeral: t,
    root: r,
    rootPc: i,
    quality: n.quality,
    symbol: `${F(r)}${fl[n.quality]}`,
    tones: c,
    byPc: new Map(c.map((d) => [d.pc, d])),
  };
}
function Tn(t, e, n = 3) {
  if ((t.quality === "maj" || t.quality === "min") && As(e, t)) {
    let i = Vt(t, e);
    if (i.length)
      return i
        .reduce((r, c) => (Math.abs(c.minF - n) < Math.abs(r.minF - n) ? c : r))
        .notes.map((r) => ({ s: r.s, f: r.f, midi: r.midi, fn: r.fn }));
  }
  let o = null,
    s = e.minFret,
    needs3 = [...t.byPc.values()].some((x) => x.fn === "3");
  for (let i = s; i <= e.frets - 3; i++) {
    let a = [];
    for (let d = 0; d < e.strings; d++) {
      let s0 = Math.max(s, (e.starts && e.starts[d]) || 0),
        p = [s0, i, i + 1, i + 2, i + 3]
        .filter((u, m, h) => h.indexOf(u) === m && u >= s0 && u <= e.frets && (u === s0 ? i <= s0 + 2 : !0))
        .find((u) => t.byPc.has(e.midiAt(d, u) % 12));
      p !== void 0 && a.push({ s: d, f: p, midi: e.midiAt(d, p), fn: t.byPc.get(e.midiAt(d, p) % 12).fn });
    }
    if ((a.sort((d, f) => d.midi - f.midi), !e.reentrant)) for (; a.length > 3 && a[0].fn !== "R"; ) a = a.slice(1);
    let r = new Set(a.map((d) => d.fn));
    if (!r.has("R") || (needs3 && !r.has("3"))) continue;
    let c = a.length * 2 + (r.has("5") ? 3 : 0) + (r.has("7") ? 3 : 0) + (a[0].fn === "R" ? 4 : 0) - Math.abs(i - n);
    (!o || c > o.score) && (o = { score: c, v: a });
  }
  return o ? o.v.sort((i, a) => i.s - a.s) : [];
}
var At = [
  {
    id: "IL-JAM-EM-01",
    name: "Room to answer",
    mode: "minor",
    bars: ["i", "\u266DVI", "\u266DIII", "\u266DVII"],
    key: "E",
  },
  { id: "IL-JAM-G-01", name: "Home and return", mode: "major", bars: ["I", "IV", "V", "I"], key: "G" },
  { id: "IL-JAM-C-01", name: "Out and back", mode: "major", bars: ["I", "vi", "ii", "V"], key: "C" },
  { id: "IL-JAM-AM-01", name: "Return to A", mode: "minor", bars: ["i", "iv", "\u266DVII", "i"], key: "A" },
  { id: "four-chord", name: "Four-chord loop", mode: "major", bars: ["I", "V", "vi", "IV"] },
  { id: "minor-four", name: "Minor four-chord loop", mode: "minor", bars: ["i", "\u266DVII", "\u266DVI", "\u266DVII"] },
  { id: "fifties", name: "The 50s turnaround", mode: "major", bars: ["I", "vi", "IV", "V"] },
  {
    id: "twelve-bar",
    name: "Three chords, plenty of mileage",
    mode: "major",
    bars: ["I", "I", "I", "I", "IV", "IV", "I", "I", "V", "IV", "I", "V"],
  },
  { id: "another-direction", name: "Four chords, another direction", mode: "major", bars: ["vi", "IV", "I", "V"] },
  { id: "iv-to-iv", name: "Major IV to minor iv", mode: "major", bars: ["I", "IV", "iv", "I"] },
  { id: "raised-four", name: "The raised-four lift", mode: "major", bars: ["I", "II", "IV", "I"] },
  { id: "country", name: "Country turnaround", mode: "major", bars: ["I", "IV", "I", "V"] },
  { id: "folk-circle", name: "Minor folk circle", mode: "minor", bars: ["i", "\u266DVII", "iv", "i"] },
  { id: "reggae", name: "Reggae four-chord loop", mode: "major", bars: ["I", "IV", "I", "V"] },
  { id: "ska", name: "Ska turnaround", mode: "major", bars: ["I", "vi", "IV", "V"] },
  { id: "andalusian", name: "Andalusian descent", mode: "minor", bars: ["i", "\u266DVII", "\u266DVI", "V"] },
  { id: "thirds", name: "Major chords a third apart", mode: "major", bars: ["I", "III", "\u266DVI", "I"] },
  { id: "metal", name: "Minor metal circuit", mode: "minor", bars: ["i", "\u266DVI", "\u266DVII", "i"] },
  { id: "power", name: "Four-chord power loop", mode: "major", bars: ["I", "\u266DVII", "IV", "I"] },
  { id: "punk", name: "Three-chord punk circuit", mode: "major", bars: ["I", "IV", "V", "IV"] },
  {
    id: "ii-v-i",
    group: "study",
    name: "ii\u2013V\u2013I",
    mode: "major",
    bars: ["ii7", "V7", "Imaj7", "Imaj7"],
    idea: "Three chords, one set of notes: the ii is Dorian, the V Mixolydian, the I Ionian \u2014 all the same key heard from three roots.",
  },
  {
    id: "minor-ii-v-i",
    group: "study",
    name: "Minor ii\u2013V\u2013i",
    mode: "minor",
    bars: ["ii\xF87", "V7", "i", "i"],
    idea: "The V borrows one note from harmonic minor (the raised 7th); everything else stays in the minor key.",
  },
  {
    id: "secondary",
    group: "study",
    name: "A dominant that points",
    mode: "major",
    bars: ["I", "VI7", "ii7", "V7"],
    idea: "VI7 is not in the key: it raises one note and leans straight into the ii.",
  },
  {
    id: "vamp-dorian",
    group: "study",
    name: "Dorian vamp",
    scale: "dorian",
    bars: ["i7", "i7", "IV7", "IV7"],
    idea: "The IV7 chord carries the major 6th that makes Dorian brighter than natural minor.",
  },
  {
    id: "vamp-mixolydian",
    group: "study",
    name: "Mixolydian vamp",
    scale: "mixolydian",
    bars: ["I", "I", "\u266DVII", "\u266DVII"],
    idea: "The \u266DVII chord is built on the \u266D7 \u2014 the one note that separates Mixolydian from major.",
  },
  {
    id: "vamp-lydian",
    group: "study",
    name: "Lydian vamp",
    scale: "lydian",
    bars: ["I", "I", "II", "II"],
    idea: "The major II chord holds the \u266F4: Lydian\u2019s float, in a chord.",
  },
  {
    id: "vamp-phrygian",
    group: "study",
    name: "Phrygian vamp",
    scale: "phrygian",
    bars: ["i", "i", "\u266DII", "\u266DII"],
    idea: "The \u266DII chord sits a half step above home: Phrygian\u2019s dark pull.",
  },
];
function Cn(t) {
  return t.scale || (t.mode === "major" ? "major" : "minor");
}
var An = [
    {
      id: "IL-RH-STRAIGHT-01",
      name: "Steady eighths",
      group: "Essentials",
      beats: 4,
      sub: 4,
      lanes: { kick: "x.......x.x.....", snare: "....x.......x...", hat: "x.x.x.x.x.x.x.x." },
    },
    {
      id: "IL-RH-SOLID-ROCK-01",
      name: "Solid backbeat",
      group: "Rock",
      beats: 4,
      sub: 4,
      lanes: { kick: "x.....x.x.......", snare: "....X.......X...", hat: "X.x.X.x.X.x.X.x." },
    },
    {
      id: "IL-RH-BROAD-HALF-01",
      name: "Broad half-time",
      group: "Rock",
      beats: 4,
      sub: 4,
      lanes: { kick: "x.......o.x.....", snare: "........X.......", hat: "x.x.x.x.x.x.x.x." },
    },
    {
      id: "IL-RH-SIXTEENTH-POCKET-01",
      name: "Sixteenth pocket",
      group: "Funk",
      beats: 4,
      sub: 4,
      lanes: { kick: "x.....x...x..x..", snare: "....X..o.o..X..o", hat: "xoxoxoxoxoxoxoxo" },
    },
    {
      id: "IL-RH-EIGHTH-SHUFFLE-01",
      name: "Easy shuffle",
      group: "Blues & shuffle",
      beats: 4,
      sub: 3,
      lanes: { kick: "x.....x.....", snare: "...X.....X..", hat: "x.xx.xx.xx.x" },
    },
    {
      id: "IL-RH-COUNTRY-TRAIN-01",
      name: "Train beat",
      group: "Country & folk",
      beats: 4,
      sub: 4,
      lanes: { kick: "x.......x.......", snare: "oooXoooooooXoooo" },
    },
    {
      id: "IL-RH-RNB-POCKET-01",
      name: "R&B pocket",
      group: "Funk",
      beats: 4,
      sub: 4,
      lanes: { kick: "x..x..x...x.....", snare: "....X.......X...", hat: "x.x.x.x.x.x.xox." },
    },
    {
      id: "IL-RH-MINIMAL-PULSE-01",
      name: "Minimal pulse",
      group: "Essential pulse",
      beats: 4,
      sub: 4,
      lanes: { kick: "x...x...x...x...", hat: "..x...x...x...x." },
    },
    {
      id: "IL-RH-WALTZ-01",
      name: "Three in a bar",
      group: "Essential pulse",
      beats: 3,
      sub: 2,
      meter: { n: 3, d: 4 },
      lanes: { kick: "x.....", snare: "..o.o.", hat: "x.x.x." },
    },
    {
      id: "IL-RH-SIX-EIGHT-01",
      name: "Two groups of three",
      group: "Essential pulse",
      beats: 2,
      sub: 3,
      meter: { n: 6, d: 8 },
      lanes: { kick: "x.....", snare: "...X..", hat: "xxxxxx" },
    },
    {
      id: "IL-RH-TWELVE-EIGHT-BLUES-01",
      name: "Slow blues \xB7 12/8",
      group: "Blues & shuffle",
      beats: 4,
      sub: 3,
      meter: { n: 12, d: 8 },
      lanes: { kick: "x.....x..x..", snare: "...X.....X..", hat: "xxxxxxxxxxxx" },
    },
    {
      id: "IL-RH-FIVE-SHORT-FIRST-01",
      name: "Five \xB7 2 + 3",
      group: "Odd meter",
      beats: 5,
      sub: 2,
      meter: { n: 5, d: 4 },
      grouping: [2, 3],
      lanes: { kick: "x...x.....", snare: "..X.....X.", hat: "x.x.x.x.x." },
    },
    {
      id: "IL-RH-SEVEN-LONG-FIRST-01",
      name: "Seven \xB7 3 + 2 + 2",
      group: "Odd meter",
      beats: 7,
      sub: 1,
      meter: { n: 7, d: 8 },
      grouping: [3, 2, 2],
      lanes: { kick: "x..x.x.", snare: "..X..X.", hat: "xxxxxxx" },
    },
    {
      id: "IL-RH-RIDE-SWING-01",
      name: "Ride time",
      group: "Jazz",
      beats: 4,
      sub: 3,
      lanes: { ride: "x..x.xx..x.x", kick: "o..o..o..o..", rim: "...x.....x.." },
    },
    { id: "IL-RH-BLANK-01", name: "Click only", group: "Essentials", beats: 4, sub: 1, click: !0, lanes: {} },
  ],
  so = ["kick", "snare", "rim", "hat", "open", "ride"],
  Hi = { kick: "Kick", snare: "Snare", rim: "Rim", hat: "Hi-hat", open: "Open hat", ride: "Ride" };
function oo(t) {
  return t.meter || { n: t.beats, d: 4 };
}
var pl = "http://www.w3.org/2000/svg",
  It = (t, e = {}, ...n) => {
    let o = document.createElementNS(pl, t);
    for (let s in e) e[s] !== null && e[s] !== void 0 && o.setAttribute(s, e[s]);
    for (let s of n.flat()) s != null && o.append(typeof s == "string" ? document.createTextNode(s) : s);
    return o;
  },
  ml = { "-1": "IV", 0: "I", 1: "V" },
  hl = { "-1": "ii", 0: "vi", 1: "iii" },
  gl = { "-1": "\u266DVI", 0: "\u266DIII", 1: "\u266DVII" },
  bl = { "-1": "iv", 0: "i", 1: "v" };
function _i(t) {
  let e = { i: null, minor: null, sevenths: !1, closeness: !1, chord: null, queue: [] },
    n = l("section", { class: "iv-tool", "data-tool": "keys" }),
    o = ln((y, v) => t.audio.audition(t.instrument().midiAt(y, v)));
  const modeParentOff = { major: 0, dorian: -2, phrygian: -4, lydian: -5, mixolydian: -7, minor: 3, locrian: 1, harmonicMinor: 3, melodicMinor: 3, phrygianDominant: -4, majorPentatonic: 0, minorPentatonic: 3 };
  function s() {
    let y = t.context.get(),
      v = ["minor", "dorian", "phrygian", "locrian", "harmonicMinor", "melodicMinor", "minorPentatonic"].includes(
        y.scale,
      ),
      pOff = y.scale in modeParentOff ? modeParentOff[y.scale] : v ? 3 : 0,
      pCell = rt[Qs(B(Se(y.tonic) + pOff, 12))];
    if (e.i === null) {
      e.minor = v;
      e.i = Qs(B(Se(y.tonic) + pOff, 12));
    }
    let $ = rt[e.i],
      x = e.minor ? $.minor : $.major,
      k = Ii(x, e.minor, { sevenths: e.sevenths }),
      T = Se(y.tonic) === Se(x) && (e.minor ? y.scale === "minor" : y.scale === "major"),
      modeNote = "";
    if (y.scale !== "major" && y.scale !== "minor" && pCell) {
      let scName = (ve[y.scale] && ve[y.scale].name) || y.scale;
      if (y.scale === "phrygianDominant")
        modeNote = `Current key: ${F(y.tonic)} Phrygian dominant — 5th mode of ${F(pCell.minor)} harmonic minor.`;
      else if (y.scale === "harmonicMinor" || y.scale === "melodicMinor")
        modeNote = `Current key: ${F(y.tonic)} ${scName} — shares its home with ${F(pCell.minor)} minor.`;
      else if (y.scale === "majorPentatonic" || y.scale === "minorPentatonic")
        modeNote = `Current key: ${F(y.tonic)} ${scName} — 5-note subset of ${F(y.scale === "majorPentatonic" ? pCell.major : pCell.minor)} ${y.scale === "majorPentatonic" ? "major" : "minor"}.`;
      else
        modeNote = `Current key: ${F(y.tonic)} ${scName} — shares ${F(pCell.major)} major / ${F(pCell.minor)} minor’s key signature.`;
    }
    return { c: y, cell: $, tonic: x, key: k.key, chords: k.chords, sameAsCtx: T, modeNote, inst: t.instrument() };
  }
  let i = (y, v, $ = !1) => {
    let x = v ? ($ ? y.minorAlt : y.minor) : $ ? y.majorAlt : y.major;
    return x ? `${F(x)}${v ? "m" : ""}` : "";
  };
  function a(y, v, $, x) {
    let k = (T, C) => `${(160 + T * Math.cos(C)).toFixed(2)} ${(160 + T * Math.sin(C)).toFixed(2)}`;
    return `M${k(v, $)} A${v} ${v} 0 0 1 ${k(v, x)} L${k(y, x)} A${y} ${y} 0 0 0 ${k(y, $)} Z`;
  }
  function r(y) {
    let v = It("svg", {
        viewBox: "0 0 320 320",
        class: "iv-coc",
        role: "radiogroup",
        "aria-label": "Circle of Fifths: 12 major keys outside, their relative minors inside",
      }),
      $ = new Set([-1, 0, 1].map((C) => B(e.i + C, 12))),
      x = (Math.PI * 2) / 12,
      k = (C, L) => fe(L ? rt[C].minor : rt[C].major, L ? "minor" : "major");
    for (let C = 0; C < 12; C++) {
      let L = -Math.PI / 2 + (C - 0.5) * x,
        _ = L + x,
        q = (L + _) / 2,
        ee = B(C - e.i + 6, 12) - 6;
      for (let Q of [!1, !0]) {
        let [D, V] = Q ? [76, 112] : [114, 156],
          ce = C === e.i && Q === e.minor,
          Ee = $.has(C),
          U = Ee ? (e.minor ? (Q ? bl : gl)[ee] : (Q ? hl : ml)[ee]) : null,
          re = e.closeness ? Ai(y.key, k(C, Q)) : null,
          J = (D + V) / 2,
          Pe = It(
            "g",
            {
              class: `iv-coc-cell${Q ? " is-minor" : ""}${ce ? " is-on" : ""}${Ee ? " is-near" : ""}`,
              role: "radio",
              tabindex: ce ? "0" : "-1",
              "aria-checked": String(ce),
              "data-k": `coc-${C}${Q ? "m" : ""}`,
              "aria-label": `${i(rt[C], Q)}${Q ? " minor" : " major"}${U ? `, ${U} of ${i(y.cell, e.minor)}` : ""}${re !== null ? `, ${re} notes shared` : ""}`,
            },
            It("path", { d: a(D, V, L, _) }),
            It(
              "text",
              {
                x: (160 + J * Math.cos(q)).toFixed(1),
                y: (160 + J * Math.sin(q) + (U || re !== null ? -2 : 4)).toFixed(1),
                class: "iv-coc-name",
              },
              i(rt[C], Q),
            ),
            U || re !== null
              ? It(
                  "text",
                  {
                    x: (160 + J * Math.cos(q)).toFixed(1),
                    y: (160 + J * Math.sin(q) + 11).toFixed(1),
                    class: "iv-coc-sub",
                  },
                  e.closeness ? `${re}` : U,
                )
              : null,
          );
        (Pe.addEventListener("click", () => c(C, Q)), v.append(Pe));
      }
      rt[C].majorAlt &&
        v.append(
          It(
            "text",
            {
              x: (160 + 162 * Math.cos(q)).toFixed(1),
              y: (160 + 162 * Math.sin(q) + 4).toFixed(1),
              class: "iv-coc-alt",
              "text-anchor": Math.cos(q) > 0.2 ? "start" : Math.cos(q) < -0.2 ? "end" : "middle",
            },
            i(rt[C], !1, !0),
          ),
        );
    }
    let T = Ci(y.key);
    return (
      v.append(
        It("circle", { cx: 160, cy: 160, r: 72, class: "iv-coc-hub" }),
        It("text", { x: 160, y: 152, class: "iv-coc-key" }, `${F(y.tonic)} ${e.minor ? "minor" : "major"}`),
        It(
          "text",
          { x: 160, y: 172, class: "iv-coc-sig" },
          T.count
            ? `${T.count} ${T.kind === "sharps" ? "\u266F" : "\u266D"}  ${T.list.map((C) => F(C)).join(" ")}`
            : "no \u266F or \u266D",
        ),
      ),
      v.addEventListener("keydown", (C) => {
        let L = C.key;
        if (L === "ArrowRight" || L === "ArrowDown") c(B(e.i + 1, 12), e.minor, !0);
        else if (L === "ArrowLeft" || L === "ArrowUp") c(B(e.i - 1, 12), e.minor, !0);
        else if (L === "Enter" || L === " ") c(e.i, !e.minor, !0);
        else return;
        C.preventDefault();
      }),
      l("div", { class: "iv-coc-wrap" }, v)
    );
  }
  function c(y, v, $) {
    ((e.i = y), (e.minor = v), (e.chord = 0));
    let x = s();
    (t.audio.audition(x.chords[0].tones.map((k, T) => zt(k.pc, 52 + T * 4))),
      w(),
      $ && n.querySelector(".iv-coc-cell.is-on")?.focus());
  }
  function d(y) {
    let v = ["T", "PD", "D"].map(($) => ({
      fn: $,
      items: y.chords.map((x, k) => ({ c: x, i: k })).filter((x) => x.c.fn === $),
    }));
    return l(
      "div",
      { class: "iv-coc-family" },
      l(
        "div",
        { class: "iv-row iv-coc-famhead" },
        l("span", { class: "iv-label" }, `Chords in ${F(y.tonic)} ${e.minor ? "minor" : "major"}`),
        Ne({
          k: "coc-7",
          label: "Chord size",
          value: e.sevenths,
          options: [
            { value: !1, label: "Triads" },
            { value: !0, label: "Sevenths" },
          ],
          onChange: ($) => {
            ((e.sevenths = $), w());
          },
        }),
      ),
      v.map(($) =>
        l(
          "div",
          { class: `iv-coc-fn is-${$.fn.toLowerCase()}` },
          l("span", { class: "iv-coc-fnname", title: Zs[$.fn] }, Zs[$.fn].split(" \u2014 ")[0]),
          l(
            "div",
            { class: "iv-row" },
            $.items.map(({ c: x, i: k }) =>
              l(
                "button",
                {
                  type: "button",
                  class: `iv-chordchip${e.chord === k ? " is-on" : ""}${x.borrowed ? " is-borrowed" : ""}${x.weak ? " is-weak" : ""}`,
                  "data-k": `coc-chord-${k}`,
                  "aria-pressed": String(e.chord === k),
                  title: x.borrowed
                    ? `From ${x.borrowed}: the raised 7th makes a strong pull home`
                    : x.weak
                      ? "A weaker version of this function"
                      : x.name,
                  onclick: () => {
                    ((e.chord = k), t.audio.audition(x.tones.map((T, C) => zt(T.pc, 52 + C * 4))), w());
                  },
                },
                l("small", null, x.numeral),
                l("strong", null, x.symbol),
              ),
            ),
          ),
        ),
      ),
      y.chords.some(($) => $.borrowed)
        ? l(
            "p",
            { class: "iv-note" },
            "Minor keys usually raise the 7th for their dominant: the V and vii\xB0 here come from harmonic minor, so they sit beside \u2014 not inside \u2014 the natural-minor family.",
          )
        : null,
    );
  }
  /* iv-nav v1: the progression builder moved to Jam (Keys › Jam in this key) */
  function m(y) {
    let v = (x) => i(rt[B(e.i + x, 12)], e.minor),
      $ = e.minor ? rt[B(e.i + 3, 12)].minor : rt[B(e.i - 3, 12)].minor;
    return l(
      "div",
      { class: "iv-ig-readout" },
      l(
        "p",
        { class: "iv-ig-big" },
        l("strong", null, `${F(y.tonic)} ${e.minor ? "minor" : "major"}`),
        ` \u2014 neighbours ${v(-1)} and ${v(1)} share 6 of its 7 notes; its relative ${e.minor ? "major" : "minor"} is ${i(y.cell, !e.minor)}.`,
      ),
      l(
        "details",
        { class: "iv-tool-more" },
        l("summary", null, "More relationships"),
        l(
          "ul",
          { class: "iv-note" },
          l(
            "li",
            null,
            "Clockwise each step adds a sharp (or removes a flat): the new key raises one note \u2014 the 4th becomes the new 7th.",
          ),
          l(
            "li",
            null,
            `Parallel ${e.minor ? "major" : "minor"}: ${e.minor ? `${F(y.tonic)} major` : `${F(y.tonic)} minor`} shares the root but sits three stations ${e.minor ? "clockwise" : "anticlockwise"} (with ${F($)}${e.minor ? "" : "m"}'s key signature).`,
          ),
          l(
            "li",
            null,
            "The ruled wedge holds this key\u2019s six major and minor chords; the diminished vii\xB0 is the one chord the circle can\u2019t show.",
          ),
          l(
            "li",
            null,
            "Enharmonic keys (F\u266F/G\u266D, B/C\u266D, D\u266D/C\u266F) sound the same and are spelled differently: pick the spelling with fewer accidentals unless the music says otherwise.",
          ),
        ),
      ),
    );
  }
  function h(y) {
    let v = e.chord !== null ? y.chords[e.chord] : null,
      $ = [],
      x = Math.min(12, y.inst.frets);
    for (let k = 0; k < y.inst.strings; k++)
      for (let T = Math.max(y.inst.minFret, (y.inst.starts && y.inst.starts[k]) || 0); T <= x; T++) {
        let C = y.inst.midiAt(k, T),
          L = B(C, 12),
          _ = v?.byPc.get(L);
        (!_ && !y.key.has(L)) ||
          $.push({
            id: `${k}:${T}`,
            s: k,
            f: T,
            kind: _ ? (L === y.key.tonicPc ? "tonic" : "note") : "ghost",
            shape: _?.fn === "R" ? "diamond" : void 0,
            label: _ ? F(_.sp) : "",
            sub: _ ? (_.fn === "R" ? "R" : _.label) : "",
          });
      }
    return rn(t, { label: v ? `${v.symbol} in ${F(y.tonic)}` : `${F(y.tonic)}`, notes: $, to: x });
  }
  function w() {
    let y = s();
    (be(
      n,
      cn(t, {
        kicker: "Circle of Fifths",
        title: "How do keys relate?",
        lead: "Tap any key to look inside it: the hatched wedge holds its chords. Your own key only changes when you choose Use.",
        hint: ["keys", "Tap any key to look inside it. Yours only changes when you choose Use."],
        read: "E07",
      }),
      y.modeNote ? l("p", { class: "iv-note iv-coc-mode" }, y.modeNote) : null,
      l(
        "div",
        { class: "iv-coc-layout" },
        l(
          "div",
          { class: "iv-coc-left" },
          r(y),
          l(
            "div",
            { class: "iv-row iv-tool-controls" },
            W({
              k: "coc-close",
              label: "Shared notes",
              pressed: e.closeness,
              kind: "is-small iv-toggle",
              title: "Count the notes each key shares with this one",
              onClick: () => {
                ((e.closeness = !e.closeness), w());
              },
            }),
            y.sameAsCtx
              ? l("span", { class: "iv-note" }, "This is the current key.")
              : W({
                  k: "coc-use",
                  label: `Use ${F(y.tonic)} ${e.minor ? "minor" : "major"}`,
                  icon: "key",
                  kind: "is-small",
                  onClick: () => {
                    let was = t.context.get();
                    (t.context.set({ tonic: y.tonic, scale: e.minor ? "minor" : "major" }, { silent: !0 }) &&
                      t.receipt({
                        text: `Key: ${F(y.tonic)} ${e.minor ? "minor" : "major"}`,
                        detail: "Every place follows; Jam\u2019s progression moves with it.",
                        undo: () => t.context.set({ tonic: was.tonic, scale: was.scale }),
                      }),
                      w());
                  },
                }),
          ),
        ),
        l("div", { class: "iv-coc-right" }, m(y), d(y)),
      ),
      e.chord !== null ? o.host : null /* iv-nav v1: the neck appears when there is a chord to show on it */,
      ivHandoff({
        k: "coc-ho",
        see: e.chord !== null ? { label: `${y.chords[e.chord].symbol} along the neck`, href: `#/fretboard/chords` } : { label: "This key on the neck", href: "#/fretboard/shapes" },
        read: (() => {
          let r = t.content.readings.find((x) => x.id === "E08");
          return r ? { label: r.title, href: "#/library/E08" } : null;
        })(),
        jam: {
          label: `Jam in ${F(y.tonic)} ${e.minor ? "minor" : "major"}`,
          onClick: () =>
            t.carry({
              to: "#/jam?fit=1",
              label: `Jam is in ${F(y.tonic)} ${e.minor ? "minor" : "major"}`,
              contextPatch: { tonic: y.tonic, scale: e.minor ? "minor" : "major" },
              why: "you chose this key on the circle",
            }),
        },
      }),
    ),
      o.show(h(y)));
  }
  return {
    el: n,
    render: w,
    refit: () => o.refit(),
    route(y) {
      if (y.key) {
        let v = pt(y.key).sp;
        ((e.minor = y.minor === "1"), (e.i = Qs(B(Se(v) + (e.minor ? 3 : 0), 12))));
      }
    },
    resetFromContext() {
      e.i = null;
    },
  };
}
/* pair=ii-V or pair=2-5 on a Voice leading link: the From and To chords as steps of the key, counted from 0 here.
   dev/corpus/theory.mjs reads the same two forms when it checks a link. */
function ivChordPair(v) {
  const R = { i: 0, ii: 1, iii: 2, iv: 3, v: 4, vi: 5, vii: 6 };
  const one = (x) => {
    x = String(x || "").toLowerCase().replace(/\u00B0$/, "");
    return /^[1-7]$/.test(x) ? +x - 1 : Object.prototype.hasOwnProperty.call(R, x) ? R[x] : null;
  };
  const parts = String(v || "").split("-");
  if (parts.length !== 2) return null;
  const a = one(parts[0]), b = one(parts[1]);
  return a == null || b == null || a === b ? null : [a, b];
}
/* iv-nav v1 (30 Nov 2026, audit set 2): four tabs, one row. Map and Shapes are one Neck; the old sub-tabs are views
   reached from the neck toolbar's View menu (dev/design/NAVIGATION.md). Group ids stay ("shapes") so old links land. */  var io = [
    { value: "shapes", label: "Neck", title: "Where does the scale live?" },
    { value: "boxes", label: "Boxes", title: "How do the boxes fit together?" },
    { value: "chords", label: "Chords", title: "What\u2019s in the chord?" },
    { value: "intervals", label: "Intervals", title: "How far apart? Every interval on the neck" },
    { value: "keys", label: "Harmony", title: "Mode ruler and Circle of Fifths" },
  ],
  ao = { build: { label: "How 3-per-string is built" }, compare: { label: "Compare neighbouring positions" } },
  ro = new Set(["chords", "build"]),
  ivRead = {
    shapes: ["LX-SHAPES", "LX-CAGED"],
    intervals: ["E01", "LX-BSTRING"],
    modes: ["LX-MODES", "LX-PENTA"],
    keys: ["E07", "LX-HOME"],
    chords: ["LX-CAGED", "E09"],
  },
  vl = { map: "E05", chords: "E03", build: "E02", compare: "E05" },
  yl = {
    shapes: ["Neck", "#/fretboard/shapes"],
    boxes: ["Boxes", "#/fretboard/boxes"],
    lenses: ["Fretboard", null],
    jam: ["Jam", "#/jam"],
    library: ["Library", null],
    practice: ["Tools", "#/practice"],
    modes: ["Mode ruler", "#/fretboard/modes"],
    keys: ["Circle of Fifths", "#/fretboard/keys"],
    intervals: ["Intervals", "#/fretboard/intervals"],
  },
  ivFbSub = {
    shapes: [
      // iv-atlas v4: one page (whole neck, seams, one box's fingering); its own box bar picks the zoom
      { key: "shapes", label: "Scale shapes", title: "The whole scale, its boxes and where they meet; tap a box for its fingering; tap a note on the whole neck to see everywhere it lives" },
      { key: "string", label: "One string", lens: "string", q: "How does the scale run along one string?" },
    ],
    /* neck first v5: Same note elsewhere is a tap on the whole neck; Repeating patterns went to Intervals (the shape,
       string by string, with the G–B bend); Other fingerings and Compare went to the sheet's Joins */
    boxes: [
      { key: "boxes", label: "Box sheet", title: "Every box side by side, and how each joins the next" },
      { key: "build", label: "How it’s built", title: "How 3-per-string positions are built, string by string", q: "How is a 3-per-string pattern built?" },
    ],
    intervals: [
      { key: "intervals", label: "Every interval", title: "Every place an interval lands: its shape, spelling and sound" },
    ],
    chords: [
      { key: "chords", label: "Chord shapes", title: "Chords of the key, CAGED chord shapes, voice leading" },
      { key: "common", label: "Common tones", lens: "common", q: "What stays put when the chord changes?" },
      { key: "guide", label: "Guide tones", lens: "voice", q: "Which notes lead from one chord to the next?" },
    ],
    keys: [
      { key: "modes", label: "Modes", title: "Mode ruler: same root or same notes" },
      { key: "keys", label: "Circle", title: "Circle of Fifths: keyhole, modes and neighbours" },
    ],
  },
  ivFindGroup = (k) => {
    const f = k && ivFbFind(k);
    return f ? f[0] : null;
  },
  ivFbFind = (k) => {
    for (const g in ivFbSub) {
      const x = ivFbSub[g].find((y) => y.key === k || y.key.split(":")[0] === k);
      if (x) return [g, x];
    }
    return null;
  },
  ivFbHref = (k) => {
    const [id, v] = String(k).split(":");
    return `#/fretboard/${id}${v ? `?view=${v}` : ""}`;
  },
  ivFbHome = {
    same: ["shapes"],
    string: ["string"],
    interval: ["intervals"],
    roots: ["shapes", { view: "map", layer: "root" }],
    seam: ["intervals"],
    fragment: ["intervals"],
    routes: ["boxes", { mode: "join" }],
    grow: ["shapes", { view: "shape", layer: "chord" }],
    caged: ["shapes", { view: "shape", grips: "1" }],
    common: ["common"],
    follow: ["chords"],
    voice: ["guide"],
    home: ["modes"],
  },
  ivFbDemo = {
    D01: "shapes",
    D02: "intervals",
    D03: "shapes",
    D04: "shapes",
    D05: "shapes",
    D06: "chords",
    D07: "keys",
    D08: "chords",
  },
  ivFbLensUrl = (e) => {
    e = e || {};
    const q = new URLSearchParams();
    for (const k in e) e[k] != null && k !== "lens" && q.set(k, e[k]);
    if (e.demo) {
      const s = q.toString();
      return `#/fretboard/explain${s ? `?${s}` : ""}`;
    }
    const h = ivFbHome[e.lens];
    let id = h ? h[0] : "map";
    if (h && h[1]) for (const k in h[1]) q.set(k, h[1][k]);
    const f = ivFbFind(id),
      hosted = !!(f && f[1].lens);
    hosted || ["opts", "scope"].concat(id === "shapes" ? [] : ["s", "f"]).forEach((k) => q.delete(k));
    hosted || id === "shapes" || q.delete("at");
    const s = q.toString();
    return `#/fretboard/${id}${s ? `?${s}` : ""}`;
  },
  ivFbExport = ((window.ivFbLensUrl = ivFbLensUrl), (window.ivFbHref = ivFbHref), (window.ivFbFind = ivFbFind), 1),
  Vi = {
    id: "fretboard",
    title: "Fretboard",
    icon: "fretboard",
    udf: null,
    mount(t, e) {
      ((this.api = e),
        (this.from = null),
        (this.udfWrap = l("div", { class: "iv-udf" })),
        (this.toolHost = l("div", { class: "iv-page iv-tools", hidden: !0 })),
        (this.ribbonHost = l("div", { class: "iv-fbr-slot", hidden: !0 })),
        (this.xrayHost = l("div", { class: "iv-fbx-slot", hidden: !0 })),
        (this.bar = l("div", { class: "iv-fb-bar" })),
        (this.foot = l("div", { class: "iv-fb-foot" })),
        t.append((this.sub = l("div", { class: "iv-fb-subwrap" })), this.ribbonHost, this.bar, this.udfWrap, this.foot, this.toolHost),
        (this.tools = {
          intervals: Ri(e),
          modes: ivLazyModes(e),
          keys: ivLazyCircle(e),
          lenses: ivLensTool(e),
          shapes: ivAtlasTool(e),
        }),
        (this.tools.boxes = this.tools.shapes));
      ["string", "common", "guide", "explain"].forEach(
        (k) => (this.tools[k] = this.tools.lenses),
      );
      let n = {
          play: (s) => e.audio.audition(s),
          sequence: (s, { onStep: i, onDone: a }) => {
            const boards = this.udfWrap.querySelectorAll(".udf-scroller");
            return e.audio.playScore(
              s.map((r) => ({ ...r, at: r.t, len: r.dur ?? 0.4 })),
              {
                tempo: 60,
                owner: "Fretboard",
                label: "Playing from the neck",
                inkBoard: boards.length === 1 ? boards[0] : undefined,
                onStep: i,
                onDone: a,
                place: "fretboard",
                href: location.hash,
              },
            );
          },
          // In the room a look at the chords leaves the band alone. The neck stops only what it started.
          stop: () => (e.room.on && e.audio.isExternal() ? null : e.audio.stopAll()),
          unlock: () => e.audio.unlock(),
          available: !0,
          get context() {
            return null;
          },
        },
        o = !1;
      ((this.udf = Ws(this.udfWrap, {
        persist: !1,
        audio: n,
        title: "Fretboard",
        state: this.moduleState(),
        onStateChange: (s) => {
          if (o) return;
          let i = e.context.get();
          if (s.scale !== i.scale || s.tonic.letter !== i.tonic.letter || s.tonic.acc !== i.tonic.acc) {
            let a = e.context.set({ tonic: s.tonic, scale: s.scale }, { silent: !0 });
            a &&
              e.receipt({
                text: "Key changed from the fretboard",
                detail: `${a.changes.join(", ")}. Every place follows.`,
                undo: () => e.context.set({ tonic: i.tonic, scale: i.scale }),
              });
          }
          if (s.mode === "compare" && s.compare?.kind === "modes") {
            (this.udf.setState({ compare: { kind: "neighbours" } }), (location.hash = "/fretboard/modes"));
            return;
          }
          s.mode !== this.mode &&
            ro.has(this.mode) &&
            ((this.mode = s.mode), history.replaceState(null, "", `#/fretboard/${s.mode}`), this.renderNav());
          this.strip && this.mode === "chords" && requestAnimationFrame(() => (this.renderStrip(), this.syncFb3()));
        },
      })),
        /* neck first v1: the toolbar and the chord strip are laid out by the neck view's own grid, so a phone can put
           the neck straight under the tabs (strip, neck, toolbar, question) without a second scroll */
        (this.strip = l("div", { class: "iv-fb-strip", hidden: !0 })),
        ((mn) => mn && mn.append(this.bar, this.strip, this.xrayHost))(this.udfWrap.querySelector(".udf-main")),
        (this.mode = null) /* iv-nav v1: the front door is the Neck, not the UDF's last mode */,
        e.context.subscribe((ev) => {
          if (ev?.kind === "prefs" && ev.keys && !ev.keys.some((k) => k === "spacing" || k === "theme" || k === "text")) {
            /* Labels is a preference too. Chords and Build draw from the module's own state, so hand the choice on;
               until 19 Dec 2026 it stopped here, and the Labels menu on Chords changed the setting but not the neck. */
            if (ev.keys.includes("labels")) ((o = !0), this.udf.setState({ labels: ev.prefs.labels }), (o = !1), ro.has(this.mode) && this.renderBar());
            return;
          }
          for (const k in this.tools) this.tools[k]?.resetFromContext?.();
          ((o = !0),
            this.udf.setState(this.moduleState()),
            (o = !1),
            this.renderBar(),
            this.tools[this.mode] ? this.tools[this.mode].render() : (this.stale = !0));
        }),
        this.renderNav());
    },
    moduleState() {
      let t = this.api.context.get(),
        e = this.api.context.prefs(),
        n = ht.find((s) => s.id === t.instrument),
        o = e.theme === "dark" || (e.theme === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
      return {
        tonic: t.tonic,
        scale: t.scale,
        tuning: t.tuning,
        capo: t.capo,
        frets: n.frets,
        leftHanded: t.hand === "left",
        labels: e.labels,
        fretSpacing: e.spacing || "compressed",
        theme: o ? "dark" : "light",
        sound: e.sound,
        motion: e.motion === "reduce" ? "reduce" : "auto",
      };
    },
    groupOf(n, e) {
      if (n === "explain") return (ivFindGroup(ivFbDemo[e && e.demo]) || this.lastGroup || "shapes");
      const f = ivFbFind(n);
      return f ? f[0] : "shapes";
    },
    subKey(n, e) {
      return n;
    },
    navMem(g, k) {
      let m = {};
      try {
        m = JSON.parse(IntervalStore.get("interval.fbnav.v1") || "{}");
      } catch (x) {}
      if (k === void 0) return m[g];
      if (m[g] !== k) {
        m[g] = k;
        try {
          IntervalStore.set("interval.fbnav.v1", JSON.stringify(m));
        } catch (x) {}
      }
    },
    renderNav() {
      let g = this.groupOf(this.mode, this.q),
        origin = this.api.libraryOrigin?.(),
        e = origin ? [origin.label,origin.href] : this.from && yl[this.from];
      // In the room, tools that take the whole neck stand together and the neck's own views stand together.
      const inRoom = this.api.room.on, tool = inRoom && (g === "intervals" || g === "keys");
      this.api.room.tab = g;
      (this.api.setLocalNav(
        "fretboard",
        l(
          "div",
          { class: "iv-fb-nav" },
          e
            ? W({
                k: "fb-back",
                label: e[0],
                icon: "back",
                kind: "is-quiet is-small iv-backchip",
                title: `Back to ${origin?.title || e[0]}`,
                href: e[1] || void 0,
                onClick: e[1] ? void 0 : () => history.back(),
              })
            : null,
          // menus v1 (6 Dec 2026): the Fretboard's tabs are index tabs, as the Library's and Practice's are
          // (NAVIGATION.md rule 2a): one look for "the parts of this place" everywhere
          ivIndexTabs({
            k: "fb-lens",
            label: tool ? "Neck tools" : "Fretboard",
            value: tool ? this.mode : g,
            options: tool ? [{ value: "intervals", label: "Intervals" }, { value: "keys", label: "Circle of Fifths" }, { value: "modes", label: "Mode ruler" }] : inRoom ? io.filter((x) => x.value !== "intervals" && x.value !== "keys") : io,
            onChange: (n) => {
              if (tool) return void (location.hash = ivFbHref(n).slice(1));
              const k = this.navMem(n),
                ok = k && (ivFbSub[n] || []).some((x) => x.key === k);
              location.hash = ivFbHref(ok ? k : ivFbSub[n][0].key).slice(1);
            },
          }),
        ),
      ),
        this.renderBar(),
        this.renderSub());
    },
    renderSub() {
      if (!this.sub) return;
      let g = this.groupOf(this.mode, this.q),
        list = ivFbSub[g] || [],
        cur = this.subKey(this.mode, this.q),
        G = io.find((x) => x.value === g) || io[0];
      (this.mode !== "explain" && this.navMem(g, cur), (this.lastGroup = g));
      if (g === "keys" && window.IntervalFretboardState) {
        const hs = cur === "keys" ? "circle" : "modes";
        if (window.IntervalFretboardState.get().harmonySub !== hs) window.IntervalFretboardState.set({ harmonySub: hs });
      }
      if (list.length < 2 || g !== "keys") {
        this.sub.replaceChildren();
        return;
      }
      this.sub.replaceChildren(
        l(
          "nav",
          { class: "iv-fb-sub", "aria-label": `${G.label} views` },
          Ne({
            k: "fb-sub",
            label: `${G.label} views`,
            value: cur,
            options: list.map((x) => ({ value: x.key, label: x.label, title: x.q || x.title || null })),
            onChange: (k) => {
              location.hash = ivFbHref(k).slice(1);
            },
          }),
        ),
      );
      requestAnimationFrame(() => {
        const r = this.sub.querySelector(".iv-seg"),
          on = r && r.querySelector(".is-on");
        if (on && r.scrollWidth > r.clientWidth + 2) {
          const a = on.getBoundingClientRect(),
            b = r.getBoundingClientRect();
          (a.right > b.right - 24 || a.left < b.left + 4) && (r.scrollLeft += a.left - b.left - 24);
        }
      });
    },
    /* Chords: which chord is the first thing you change, so its seven keys sit over the neck (they mirror the
       panel's own chips, which stay the source of truth: a tap here presses the one below) */
    renderStrip() {
      let st = this.strip;
      if (!st) return;
      /* neck first v5: Voice leading has two pickers (From, To); each is its own labelled row here, where before both
         ran together as one unlabelled strip of fourteen chips */
      let groups = this.mode === "chords" ? [...this.udfWrap.querySelectorAll(".udf-chordchips")] : [];
      if (((st.hidden = !groups.length), !groups.length)) return st.replaceChildren();
      let two = groups.length > 1;
      be(
        st,
        ...groups.map((gp, gi) => {
          let lab = (two && gp.closest(".udf-field")?.querySelector(".udf-field-label")?.textContent) || "";
          return l(
            "div",
            { class: `iv-fb-chords${two ? " is-labelled" : ""}`, role: "radiogroup", "aria-label": lab ? `${lab} chord` : "Chord of the key" },
            lab ? l("span", { class: "iv-fb-chords-l", "aria-hidden": "true" }, lab) : null,
            [...gp.querySelectorAll(":scope > button")].map((b0, i) =>
              l(
                "button",
                {
                  type: "button",
                  role: "radio",
                  "aria-checked": b0.getAttribute("aria-checked"),
                  class: `udf-chip${b0.classList.contains("is-on") ? " is-on" : ""}`,
                  "data-k": gi ? `fb-chord-to-${i}` : `fb-chord-${i}`,
                  onclick: () => this.udfWrap.querySelectorAll(".udf-chordchips")[gi]?.querySelectorAll(":scope > button")[i]?.click(),
                },
                l("span", { class: "udf-chip-main" }, b0.querySelector(".udf-chip-main")?.textContent || ""),
                l("span", { class: "udf-chip-sub" }, b0.querySelector(".udf-chip-sub")?.textContent || ""),
              ),
            ),
          );
        }),
      );
    },
    syncFb3() {
      let fbSt = window.IntervalFretboardState ? window.IntervalFretboardState.get() : null;
      if (window.IntervalFretboardState && !this._fbSub) {
        this._fbSub = window.IntervalFretboardState.subscribe(() => {
          if (this._fbSyncing) return;
          this._fbSyncing = !0;
          try {
            this.udf && ro.has(this.mode) && this.udf.setState({});
            ro.has(this.mode) ? this.renderBar() : this.syncFb3();
          } finally {
            this._fbSyncing = !1;
          }
        });
      }
      if (this.ribbonHost) {
        if (fbSt && fbSt.ribbon) {
          this.ribbonHost.hidden = !1;
          ivEnsureFbRibbon(() => window.IVFbRibbon && window.IVFbRibbon.mountRibbon(this.ribbonHost, this.api));
        } else {
          this.ribbonHost.hidden = !0;
          this.ribbonHost.replaceChildren();
        }
      }
      if (this.xrayHost) {
        let cv = (this.udf?.state?.chords && this.udf.state.chords.view) || "tones";
        if (this.mode === "chords" && cv === "tones") {
          this.xrayHost.hidden = !1;
          let st = this.udf.state,
            key = fe(st.tonic, st.scale),
            want7 = !!(st.chords?.sevenths || (fbSt && (fbSt.voicingFamily === "shell" || fbSt.voicingFamily === "drop2"))),
            list = Qe(key, { sevenths: want7 }),
            ch = list[Math.min(st.chords?.deg || 0, Math.max(0, list.length - 1))],
            wasLoaded = !!window.IVFbRibbon;
          ivEnsureFbRibbon(() => {
            if (!wasLoaded && fbSt && ((fbSt.voicingFamily && fbSt.voicingFamily !== "triads") || (fbSt.inversion && fbSt.inversion !== "all"))) {
              this.udf && this.udf.setState({});
            }
            window.IVFbRibbon &&
            window.IVFbRibbon.mountChordXray(this.xrayHost, this.api, {
              chordRootPc: ch ? ch.rootPc : key.tonicPc,
              quality: ch ? ch.quality : "maj",
              sevenths: want7,
              onGhostToggle: (v) => this.udf.setState({ chords: { context: v } }),
              onSelectRoot: (rPc) => {
                const idx = list.findIndex((c2) => c2.rootPc === rPc);
                if (idx >= 0 && idx !== (this.udf.state.chords?.deg || 0)) this.udf.setState({ chords: { deg: idx } });
              },
            });
          });
        } else {
          this.xrayHost.hidden = !0;
          this.xrayHost.replaceChildren();
          window.IVFbRibbon && window.IVFbRibbon.stopProg(this.api);
        }
      }
    },
    renderBar() {
      let t = ro.has(this.mode);
      this.renderStrip();
      this.syncFb3();
      if (((this.bar.hidden = !t), this.foot && (this.foot.hidden = !t), !t)) return;
      let A = this.api,
        u = this.udf,
        md = this.mode,
        V = IV_VIEWS,
        cv = (u.state.chords && u.state.chords.view) || "tones",
        fbSt = window.IntervalFretboardState ? window.IntervalFretboardState.get() : {},
        curInst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null,
        isReent = !!(curInst && (curInst.reentrant || curInst.family === "ukulele")),
        fbSet = (patch) => {
          ivEnsureFb();
          window.IntervalFretboardState && window.IntervalFretboardState.set(patch);
          this.renderBar();
        },
        z = (k) => () => this.udfWrap.querySelector(`[data-k="${k}"]`)?.click(),
        desc = () => {
          let d = this.udfWrap.querySelector(".udf-textview");
          d && (d.classList.toggle("is-shown"), (d.open = d.classList.contains("is-shown")), d.open && d.scrollIntoView({ block: "nearest" }));
        },
        neckView = md === "chords" ? null : V.neckOf[md],
        viewOpts = md === "chords" ? V.chords : V.neck;
      this.bar.replaceChildren(
        ivNeckBar({
          k: "fb-nb",
          view: {
            value: md === "chords" ? cv : neckView,
            options: viewOpts,
            onChange: (v) => {
              if (md === "chords" && (v === "tones" || v === "voices")) return (u.setState({ chords: { view: v } }), this.renderBar());
              location.hash = (md === "chords" ? V.chordsHref : V.neckHref)[v].slice(1);
            },
          },
          show: {
            value: null,
            // neck tools v1: the value names what is on (or Chord, the plain view), never the word Layers
            show: [fbSt.ghostScale && "Scale", fbSt.triadsInBox && "Triads", fbSt.octaves && "Octaves", fbSt.ribbon && "Ribbon", fbSt.campanella && "Campanella"].filter(Boolean).join(" + ") || "Chord",
            title: "What is drawn around the chord",
            options: [
              { sep: "Around the chord" },
              { value: "sh-ghost", label: "The scale behind it", checked: !!fbSt.ghostScale, hint: "The rest of the key as hollow rings, so each chord tone sits in its scale", action: () => fbSet({ ghostScale: !fbSt.ghostScale }) },
              { value: "sh-triads", label: "Triads in this box", checked: !!fbSt.triadsInBox, hint: "Three-string triads you can play here", action: () => fbSet({ triadsInBox: !fbSt.triadsInBox }) },
              { value: "sh-oct", label: "Octaves", checked: !!fbSt.octaves, hint: "Join each note to its octaves", action: () => fbSet({ octaves: !fbSt.octaves }) },
              { sep: "Guides" },
              { value: "sh-ribbon", label: "Formula ribbon", checked: !!fbSt.ribbon, hint: "All twelve steps in a strip above the neck", action: () => fbSet({ ribbon: !fbSt.ribbon }) },
              isReent ? { value: "sh-camp", label: "Campanella", checked: !!fbSt.campanella, hint: "Arcs that hand a line across the strings so the notes ring together", action: () => fbSet({ campanella: !fbSt.campanella }) } : null,
            ].filter(Boolean),
          },
          labels: {
            value: u.state.labels || "notes",
            options: ivLabelOpts(),
            onChange: (v) => A.context.setPrefs({ labels: v }),
          },
          extra:
            md === "chords" && cv === "voices"
              ? [ivVoicesFocus("voices")]
              : null,
          more: [
            { sep: "This view" },
            { id: "zin", label: "Zoom in", onClick: z("z-in") },
            { id: "zout", label: "Zoom out", onClick: z("z-out") },
            { id: "zfit", label: "Fit the neck to the view", onClick: z("z-fit") },
            { id: "desc", label: "Describe it in words", hint: "Every note on the neck, for a screen reader or a second look", onClick: desc },
          ],
        }),
      );
      let rd = A.content.readings.find((i) => i.id === vl[md]),
        carry = () => A.carry({ to: "#/jam?fit=1", label: "Jam is in the same key", why: null });
      this.foot.replaceChildren(
        ivHandoff({
          k: "fb-ho",
          see: md === "chords" ? { label: "These chords inside the scale", href: "#/fretboard/shapes?grips=1" } : md === "map" ? null : { label: "The whole scale", href: "#/fretboard/shapes" },
          read: rd ? { label: rd.title, href: `#/library/${rd.id}` } : null,
          practice: md === "chords" || md === "map" ? ivTools.compareHere(A) : null,
          jam: { label: "Jam in this key", onClick: carry },
        }),
      );
    },
    route(t, e) {
      e = e || {};
      let n = t[0];
      if (n === "lenses") {
        location.replace(ivFbLensUrl(e));
        return;
      }
      /* iv-nav v1: retired views land where their job went */
      if (n === "gbshift") return location.replace("#/fretboard/intervals");
      if (n === "follow") return location.replace("#/jam?follow=1&fit=1");
      /* neck first v5: views folded into others land where their job went, keeping what the address named */
      const keep = (o, ks) => { const q = new URLSearchParams(); for (const k of ks) e[k] != null && q.set(k, e[k]); for (const k in o) q.set(k, o[k]); const s2 = q.toString(); return s2 ? `?${s2}` : ""; };
      if (n === "map") return location.replace(`#/fretboard/shapes${keep({ box: "all" }, ["s", "f", "key", "scale", "from"])}`);
      if (n === "patterns") return location.replace(`#/fretboard/intervals${keep({}, ["key", "scale", "from"])}`);
      if (n === "fingerings") return location.replace(`#/fretboard/boxes${keep({ mode: "join" }, ["key", "scale", "from"])}`);
      if (n === "compare") return location.replace(e.kind === "modes" ? "#/fretboard/modes" : `#/fretboard/boxes${keep({ mode: "join" }, ["key", "scale", "from"])}`);
      if (n === "shapes" && e.sheet === "1") return location.replace(`#/fretboard/boxes${keep({}, ["mode", "join", "sys", "key", "scale", "from"])}`);
      if (n === "boxes") e = Object.assign({}, e, { sheet: "1" });
      if (n === "chords" && (e.cv === "tones" || e.cv === "voices")) {
        /* A link can open the view already set up (19 Dec 2026). Voice leading takes a string set and a chord pair:
           ?cv=voices&set=GBE&pair=ii-V. Chord tones takes a voicing family: ?cv=tones&family=shell. Either takes
           labels=blank, the same setting as the Labels menu. key and scale are read below, as on every neck link.
           "from" is already the place the reader came from, so the first chord of the pair cannot use that word. */
        const ch = { view: e.cv };
        if (e.cv === "voices") {
          const pr = ivChordPair(e.pair);
          if (pr) ((ch.deg = pr[0]), (ch.next = pr[1]), (ch.voicing = null));
          if (e.set && /^(?:[A-G][#b\u266F\u266D]?){3}$/.test(e.set)) ((ch.set = e.set.replace(/#/g, "\u266F").replace(/b/g, "\u266D")), (ch.voicing = null));
        }
        this.udf.setState({ chords: ch });
        if (e.labels && e.labels !== "fingers" && IV_LABELS[e.labels]) try { this.api.context.setPrefs({ labels: e.labels }); } catch {}
        if (e.cv === "tones" && ["triads", "shell", "drop2", "power"].includes(e.family)) {
          ivEnsureFb();
          let fam = e.family, tries = 0;
          let setFam = () => {
            let S = window.IntervalFretboardState;
            if (!S) return void (++tries < 25 && setTimeout(setFam, 60));
            if (S.get().voicingFamily === fam) return;
            S.set({ voicingFamily: fam });
            /* fb.js arrived after the page drew: draw it again with the family the link asked for */
            if (tries) try { this.udf && this.udf.setState({}); } catch {}
          };
          setFam();
        }
      }
      if (!e.fb && window.IntervalScene && (e.key || e.scale || e.tonic)) {
        try { window.IntervalScene.applyContext(this.api, e); } catch {}
      }
      if (!n || !(ivFbFind(n) || n === "explain")) n = this.mode && ivFbFind(this.mode) ? this.mode : "shapes";
      (n === "compare" && e.kind === "modes" && (n = "modes"),
        (this.from = e.from || (this.mode === n ? this.from : null)));
      let f = ivFbFind(n),
        d = f && f[1].lens ? f[1] : null;
      if (d)
        e = Object.assign({}, e, {
          lens: d.lens,
          hosted: n,
          hostQ: d.q,
          hostGroup: (io.find((x) => x.value === f[0]) || io[0]).label,
        });
      else if (n === "explain") {
        const g = ivFbDemo[e.demo] || "map";
        e = Object.assign({}, e, { hosted: "explain", hostGroup: (io.find((x) => x.value === g) || io[0]).label });
      }
      if (e && e.fb) {
        ivEnsureFb();
        let rawFb = e.fb, tries = 0;
        let hydrateFb = () => {
          if (window.IntervalFretboardState && window.IntervalFretboardState.decode) {
            let dec = window.IntervalFretboardState.decode(rawFb);
            if (dec) {
              window.IntervalFretboardState.set(dec);
              let ctxPatch = {};
              if (dec.key) ctxPatch.tonic = dec.key;
              if (dec.scale) ctxPatch.scale = dec.scale;
              if (dec.tun) ctxPatch.tuning = dec.tun;
              if (typeof dec.capo === "number") ctxPatch.capo = dec.capo;
              if (dec.hand) ctxPatch.hand = dec.hand;
              if (Object.keys(ctxPatch).length) try { this.api.context.set(ctxPatch); } catch {}
              if (dec.calliper) ivEnsureFbCalliper();
            }
            return;
          }
          if (++tries < 25) setTimeout(hydrateFb, 60);
        };
        hydrateFb();
      }
      if (e && e.calliper === "1") {
        ivEnsureFb();
        ivEnsureFbCalliper((cal) => cal && cal.setActive(!0));
      }
      let o = this.tools[n];
      ((this.udfWrap.hidden = !!o),
        (this.toolHost.hidden = !o),
        o
          ? (this.toolHost.firstChild !== o.el && this.toolHost.replaceChildren(o.el), o.route(e), o.render())
          : n !== this.udf.state.mode && this.udf.setMode(n),
        (this.mode = n),
        (this.q = e),
        this.renderNav(),
        requestAnimationFrame(() => (o ? o.refit() : this.udf.refit())));
    },
    activate() {
      requestAnimationFrame(() => (this.tools[this.mode] ? this.tools[this.mode].refit() : this.udf?.refit()));
    },
    deactivate() {
      window.IVFbRibbon && window.IVFbRibbon.stopProg(this.api);
    },
  };
var kl = ["C", "C\u266F", "D", "E\u266D", "E", "F", "F\u266F", "G", "A\u266D", "A", "B\u266D", "B"],
  In = (t, e) => {
    let n = e?.find((o) => o.pc === ((t % 12) + 12) % 12);
    return n ? n.name.replace("b", "\u266D").replace("#", "\u266F") : kl[((t % 12) + 12) % 12];
  },
  lo = (t) => Math.floor(t / 12) - 1;
function rs(t, e) {
  if (t.instrument !== "ukulele") return t.variants;
  let o = { ukuleleLowG: "low", ukuleleBaritone: "baritone", ukuleleD: "d" }[e.context.get().tuning] || "high",
    v = t.variants.filter((s) => s.register === o);
  if (v.length) return v;
  // Conv 10 U2: dual-edition baritone adaptation when a ukulele example has High-G/Low-G variants but no bespoke baritone variant
  if (o === "baritone" && t.instrument === "ukulele") {
    let base = t.variants.filter((s) => s.register === "low");
    if (!base.length) base = t.variants.filter((s) => s.register === "high");
    if (!base.length) base = t.variants;
    const BARI_UDF = [64, 59, 55, 50]; // string 1 = E4 down to string 4 = D3
    const pcN = ["C", "C\u266F", "D", "E\u266D", "E", "F", "F\u266F", "G", "A\u266D", "A", "B\u266D", "B"];
    return base.map((s) => {
      const sc = (s.score || []).map((ev) => {
        if (!ev.contact || ev.contact.string < 1 || ev.contact.string > 4) return { ...ev, midi: ev.midi - 5 };
        const m = BARI_UDF[ev.contact.string - 1] + ev.contact.fret;
        return { ...ev, midi: m };
      });
      const tones = s.tones ? s.tones.map((tn) => { const np = ((tn.pc - 5) % 12 + 12) % 12; return { ...tn, pc: np, name: pcN[np] }; }) : s.tones;
      const rootPc = s.tones && s.tones.find((tn) => tn.degree === "1");
      const newRoot = rootPc ? pcN[((rootPc.pc - 5) % 12 + 12) % 12] : s.root;
      return {
        ...s,
        id: `${s.id.replace(/-(high|low|d)$/, "")}-baritone`,
        register: "baritone",
        setup: { tuning: BARI_UDF, capo: s.setup?.capo ?? 0 },
        score: sc,
        tones,
        root: newRoot,
        description: s.description ? `${s.description} (Baritone D–G–B–E: same shape, sounding a fourth lower.)` : "Baritone D–G–B–E: same shape, sounding a fourth lower.",
      };
    });
  }
  let h = t.variants.filter((s) => s.register === "high");
  return h.length ? h : t.variants; /* 99zv registers v1 */
}
// The event builders (ex.py and corpus markdown) bake the beat length
// into both timestamps and durations. Older parent-bpm scores use beats.
// Normalize only at this boundary. playScore always consumes beats.
function lessonScore(example, variant) {
  const tempo = variant.bpm || variant.tempo || example.bpm || 72;
  const unit = variant.timeUnit ?? example.timeUnit ??
    (variant.duration != null && (variant.tempo || variant.bpm) ? "seconds" : "beats");
  const beatsPerUnit = unit === "seconds" ? tempo / 60 : 1;
  const strings = (variant.setup?.tuning || example.setup?.tuning)?.length || 6;
  const notes = variant.score.map(({ midi, at, length, contact }) => ({
    midi, at: at * beatsPerUnit,
    len: length == null ? 0.8 : length * beatsPerUnit,
    id: contact ? `${strings - contact.string}:${contact.fret}` : null,
    str: contact ? Math.max(0, Math.min(5, strings - contact.string)) : null,
  }));
  return { tempo, notes };
}
function ivFigureVariantIndex(example, api, id) {
  const target = ivU10Scene(example.id, id) || id;
  const list = rs(example, api);
  const direct = list.findIndex(v => v.id === target || v.id.startsWith(`${target}-`));
  if (direct >= 0) return direct;
  const stem = String(target).replace(/-(high|low|d|baritone)$/, "");
  return list.findIndex(v => v.id === stem || v.id.startsWith(`${stem}-`));
}
function co(t, e, { title: n } = {}) {
  let o = l("figure", { class: "iv-fig", "data-example": t.id }),
    s = l("figcaption", { class: "iv-fig-head" }),
    i = l("div", { class: "iv-fig-stage" }),
    a = l("div", { class: "iv-fig-text" });
  o.append(s, i, a);
  let r = 0,
    c = new Set(),
    figTurns = new Map(),
    d = null,
    pl = !1;
  function f() {
    let $ = rs(t, e);
    return $[Math.min(r, $.length - 1)];
  }
  function p() {
    let $ = f(),
      k = [...($.setup?.tuning || t.setup?.tuning || [64, 59, 55, 50, 45, 40])].reverse(),
      T = k.length,
      C = $.setup?.capo ?? t.setup?.capo ?? 0,
      _ = ($.contacts || $.score.map((U) => U.contact).filter(Boolean)).map((U) => U.fret),
      q = Math.min(..._),
      ee = Math.max(..._),
      Q = q <= 3 ? 0 : q - 1,
      D = Math.max(ee + 1, Q + 4),
      V = e.context.prefs(),
      ce = new Map(),
      root = $.root && window.IntervalMarks.chordFigure(t, $) ? Se(pt($.root).sp) : null;
    for (let U of $.score) {
      if (!U.contact) continue;
      let re = T - U.contact.string,
        J = `${re}:${U.contact.fret}`;
      if (ce.has(J)) continue;
      let Pe = $.tones?.find((nt) => nt.pc === ((U.midi % 12) + 12) % 12),
        chordRoot = root === B(U.midi, 12),
        Ie = chordRoot || (root === null && $.root && Pe?.degree === "1");
      ce.set(J, {
        id: J,
        s: re,
        f: U.contact.fret,
        midi: U.midi,
        kind: Ie ? "tonic" : "note",
        shape: chordRoot ? "diamond" : undefined,
        label: V.labels === "blank" ? "" : V.labels === "degrees" && Pe ? Pe.degree : `${In(U.midi, $.tones)}`,
        sub: V.labels === "both" && Pe ? Pe.degree : V.labels === "notes" ? String(lo(U.midi)) : "",
        title: `${In(U.midi, $.tones)}${lo(U.midi)}${chordRoot ? ", chord root" : ""}, string ${U.contact.string}, ${U.contact.fret ? `fret ${U.contact.fret}` : "open"}`,
        sounding: c.has(J),
      });
    }
    let Ee = k.map((U) => In(U, null));
    // The banjo's open fifth is already at fret 5. Board offsets count from the nut.
    const offsets = window.IntervalInstruments?.TUNINGS.find(row => row.open.length === T && row.open.every((m,s) => m === k[s]))?.midi || k;
    // Conv 10 U2: automatic unison ("same") & octave ("8ve") ties on ukulele diagrams updating live across High-G / Low-G / Baritone / D
    const figLinks = [], figBadges = [];
    if (t.instrument === "ukulele" && T === 4) {
      const vals = [...ce.values()];
      const byPc = new Map();
      for (const nv of vals) {
        const pcc = ((nv.midi % 12) + 12) % 12;
        if (!byPc.has(pcc)) byPc.set(pcc, []);
        byPc.get(pcc).push(nv);
      }
      for (const [, grp] of byPc) {
        if (grp.length < 2) continue;
        for (let gi = 0; gi < grp.length; gi++) {
          for (let gj = gi + 1; gj < grp.length; gj++) {
            const na = grp[gi], nb = grp[gj];
            if (na.s === nb.s) continue;
            const dm = Math.abs(na.midi - nb.midi);
            if (dm === 0) {
              na.ring = "unison"; nb.ring = "unison";
              figLinks.push({ id: `uu-${na.id}-${nb.id}`, kind: "unison", a: { s: na.s, f: na.f }, b: { s: nb.s, f: nb.f } });
              figBadges.push({ id: `uub-${na.id}-${nb.id}`, text: "same", between: [{ s: na.s, f: na.f }, { s: nb.s, f: nb.f }], faint: true });
            } else if (dm === 12) {
              figLinks.push({ id: `uo-${na.id}-${nb.id}`, kind: "octave", a: { s: na.s, f: na.f }, b: { s: nb.s, f: nb.f } });
              figBadges.push({ id: `uob-${na.id}-${nb.id}`, text: "8ve", between: [{ s: na.s, f: na.f }, { s: nb.s, f: nb.f }], faint: true });
            }
          }
        }
      }
    }
    return {
      label: `${t.title}: ${$.label}`,
      inst: { strings: T, tuning: offsets, frets: Math.max(D, 12), capo: C },
      neck: { from: Q, to: D },
      orientation: "h",
      leftHanded: e.context.get().hand === "left",
      fretNumbers: "physical",
      stringNames: Ee,
      notes: [...ce.values()],
      regions: [],
      links: figLinks,
      steps: [],
      ribbons: [],
      badges: figBadges,
      marks: [],
      annotations: [],
      rail: null,
      isolate: null,
      activeString: null,
      describe: (U, re) => `String ${T - U}, ${re ? `fret ${re}` : "open"}: ${In(offsets[U] + re, $.tones)}${lo(offsets[U] + re)}${ce.get(`${U}:${re}`)?.shape === "diamond" ? ", chord root" : ""}`,
    };
  }
  function u() {
    let $ = f(),
      { tempo: k, notes: T } = lessonScore(t, $);
    ((pl = !0),
      e.audio.playScore(T, {
      tempo: k,
      owner: "Example",
      inkBoard: d?.scroller,
      label: `${t.title} \xB7 ${$.label}`,
      place: "library",
      href: location.hash,
      // A note stays lit for as long as it rings, and joins the notes already ringing: a strum lights every string
      // it plays (12 Dec 2026). A note struck again restarts its own clock.
      onStep: (C, duration) => {
        if (!C.id) return;
        const turn = Symbol();
        figTurns.set(C.id, turn);
        c = new Set([...c, C.id]);
        d?.update(p());
        setTimeout(() => {
          if (figTurns.get(C.id) !== turn || !c.has(C.id)) return;
          figTurns.delete(C.id);
          c.delete(C.id);
          d?.update(p());
        }, (duration ?? (C.len ?? 1) * 60 / k) * 1000);
      },
      onDone: () => {
        (figTurns.clear(), (pl = !1), (c = new Set()), d?.update(p()), m());
      },
    }),
      m(!0));
  }
  function m($ = pl) {
    let x = rs(t, e),
      k = f(),
      T = x.length > 1 && x.length <= 3 && x.every((C) => C.label.length <= 22);
    be(
      s,
      l(
        "div",
        { class: "iv-fig-title" },
        l(
          "span",
          { class: "iv-kicker" },
          t.instrument === "ukulele"
            ? { low: "Ukulele \xB7 low G", baritone: "Baritone ukulele", d: "Ukulele \xB7 D tuning" }[k.register] ||
                "Ukulele \xB7 high G"
            : "Example",
        ),
        l("strong", null, n || t.title),
      ),
      l(
        "div",
        { class: "iv-fig-actions" },
        T
          ? Ne({
              k: `fig-${t.id}`,
              label: "Variant",
              size: "is-small",
              value: k.id,
              onChange: (C) => {
                ((r = x.findIndex((L) => L.id === C)), y());
              },
              options: x.map((C) => ({ value: C.id, label: C.label })),
            })
          : null,
        x.length > 1 && !T
          ? ivMenu({
              k: `fig-sel-${t.id}`,
              label: null,
              title: "Variant",
              value: String(r),
              options: x.map((C, L) => ({ value: String(L), label: C.label })),
              onChange: (C) => {
                ((r = +C), y());
              },
            })
          : null,
        W({
          k: `fig-play-${t.id}`,
          label: $ ? "Stop" : "Play",
          icon: $ ? "stop" : "play",
          kind: "is-ink is-small",
          onClick: () => ($ ? (e.audio.stopAll(), figTurns.clear(), (c = new Set()), d?.update(p()), (pl = !1), m()) : u()),
        }),
      ),
    );
  }
  function h() {
    let $ = f(),
      x = [],
      k = $.tones?.find((C) => C.degree === "3" || C.degree === "b3" || C.degree === "\u266D3");
    if ($.root && k) {
      let C = k.degree === "3" ? "major" : "minor",
        L = $l($.root);
      L &&
        x.push(
          W({
            k: `fig-fb-${t.id}`,
            label: `See ${$.root.replace("b", "\u266D")} ${C} on the neck`,
            icon: "fretboard",
            kind: "is-quiet is-small",
            onClick: () =>
              e.carry({
                to: "#/fretboard/shapes?box=all",
                label: `Opened ${$.root.replace("b", "\u266D")} ${C} in the Fretboard`,
                contextPatch: { tonic: L, scale: C },
                why: `from \u201C${n || t.title}\u201D`,
              }),
          }),
        );
    }
    /* iv-chords-everywhere v1: the example's chord, every grip */ try {
      let B = window.IntervalChords,
        cs =
          B &&
          B.fromTones &&
          $.root &&
          $.tones &&
          B.fromTones(
            $.root,
            $.tones.map((C) => C.pc),
          );
      cs &&
        x.push(
          W({
            k: `fig-cb-${t.id}`,
            label: `Every ${cs.sym} grip in the Chord book`,
            icon: "library",
            kind: "is-quiet is-small",
            href: cs.href,
          }),
        );
    } catch (C) {}
    let T = [
      ...new Set(
        rs(t, e)
          .filter((C) => C.score.length === 2)
          .map((C) => Math.abs(C.score[1].midi - C.score[0].midi))
          .filter((C) => C >= 1 && C <= 12),
      ),
    ];
    return (
      T.length >= 2 &&
        x.push(
          W({
            k: `fig-pr-${t.id}`,
            label: "Intervals on the neck",
            icon: "interval",
            kind: "is-quiet is-small",
            href: "#/fretboard/intervals",
          }),
        ),
      x.length ? l("div", { class: "iv-fig-carry" }, x) : null
    );
  }
  function w() {
    let $ = f();
    be(
      a,
      h(),
      $.description ? l("p", null, $.description) : null,
      $.changed || $.stayed
        ? l(
            "dl",
            { class: "iv-fig-diff" },
            $.changed ? [l("dt", null, "Changed"), l("dd", null, $.changed)] : null,
            $.stayed ? [l("dt", null, "Stayed"), l("dd", null, $.stayed)] : null,
          )
        : null,
    );
  }
  function y() {
    if ((m(), w(), !d)) return;
    let $ = p();
    (d.update($), requestAnimationFrame(() => d.fitRange({ from: $.neck.from, to: $.neck.to })));
  }
  let v = new IntersectionObserver(
    ($) => {
      !$.some((x) => x.isIntersecting) ||
        d ||
        ((d = tt(i, {
          onCell: (x, k) => {
            let T = p(),
              md = T.inst.tuning[x] + k;
            window.IntervalBand && window.IntervalBand.note
              ? window.IntervalBand.note(md, 0, { vel: 0.8, dur: 0.7 })
              : e.audio.audition(md);
          },
        })),
        v.disconnect(),
        y());
    },
    { rootMargin: "200px" },
  );
  return (
    v.observe(i),
    m(),
    w(),
    e.context.subscribe(() => o.isConnected && y()),
    (o.selectVariant = ($) => {
      let x = ivFigureVariantIndex(t, e, $);
      return x < 0 ? !1 : ((r = x), y(), !0);
    }),
    (o.play = () => u()),
    o
  );
}
/* reading fix v1: bring a figure fully into the space between the header and the tray. The neck draws a frame
   after the figure is inserted (IntersectionObserver), so it is measured again while it grows; a touch or wheel
   from the reader stops it. */
function ivRevealFig(el) {
  let sc = el.parentElement;
  for (; sc && sc !== document.body && !/(auto|scroll)/.test(getComputedStyle(sc).overflowY); ) sc = sc.parentElement;
  (!sc || sc === document.body) && (sc = document.scrollingElement);
  let smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches,
    live = !0,
    stop = () => {
      live = !1;
      ro.disconnect();
      for (let k of ["touchstart", "wheel", "keydown"]) removeEventListener(k, stop, !0);
    },
    go = () => {
      if (!live || !el.isConnected) return;
      let top = 0,
        bot = innerHeight,
        bar = document.querySelector(".iv-bar"),
        q;
      bar && (q = bar.getBoundingClientRect()).height && q.top < 4 && (top = q.bottom);
      for (let k of [".iv-rail", ".iv-dock"]) {
        let e = document.querySelector(k);
        e && (q = e.getBoundingClientRect()).height && q.width > innerWidth * 0.6 && q.top > innerHeight * 0.5 && (bot = Math.min(bot, q.top));
      }
      if (sc !== document.scrollingElement) {
        let b = sc.getBoundingClientRect();
        ((top = Math.max(top, b.top)), (bot = Math.min(bot, b.bottom)));
      }
      ((top += 10), (bot -= 12));
      let r = el.getBoundingClientRect(),
        dy = r.bottom > bot ? r.bottom - bot : 0;
      (r.top - dy < top && (dy = r.top - top), Math.abs(dy) > 2 && sc.scrollBy({ top: dy, behavior: smooth ? "smooth" : "auto" }));
    },
    ro = new ResizeObserver(() => go());
  (ro.observe(el), setTimeout(stop, 1200));
  for (let k of ["touchstart", "wheel", "keydown"]) addEventListener(k, stop, { capture: !0, passive: !0 });
  requestAnimationFrame(go);
}
function $l(t) {
  let e = /^([A-G])(b|#|♭|♯)?$/.exec(t || "");
  return e ? { letter: "CDEFGAB".indexOf(e[1]), acc: e[2] ? (/[b♭]/.test(e[2]) ? -1 : 1) : 0 } : null;
}
/* 99zu path v1: the guided path for the instrument in hand */ function ivPathFor() {
  let I = null;
  try {
    I = window.IntervalInstruments.current();
  } catch {}
  let f = (I && I.family) || "guitar";
  return {
    fam: f,
    tu: (I && I.tuning && I.tuning.id) || "",
    noun: { guitar: "guitar", bass: "bass", ukulele: "ukulele", banjo: "banjo" }[f] || "this instrument",
  };
}
function ivMyPaths(cs) {
  let { fam: f, tu: u } = ivPathFor(),
    ps = (cs || []).filter(
      (c) => c && c.kind === "path" && c.items && c.items.length && (c.instrument || "guitar") === f,
    ),
    hit = ps.filter((c) => Array.isArray(c.tunings) && c.tunings.includes(u));
  return hit.length ? hit : ps.filter((c) => !Array.isArray(c.tunings));
}
window.ivPathFor = ivPathFor;
window.ivMyPaths = ivMyPaths;
window.ivFirstLesson = () => {
  let p = ivMyPaths(window.__ivPathsAll)[0];
  return p ? `#/library/${p.items[0]}` : null;
};
var Gi = "interval.library.v1",
  wl = ["Theory", "Fretboard", "Chords & Harmony", "Technique", "Improvisation", "Songwriting"];
function xl() {
  try {
    return { visited: {}, places: {}, last: null, ...JSON.parse(IntervalStore.get(Gi) || "{}") };
  } catch {
    return { visited: {}, places: {}, last: null };
  }
}
/* merges v1 (14 Dec): retired readings and the section that took each one in (CT5, Owner K2) */
/* expungement (19 Dec): the readings in corpus.json removeReadings are gone from content.json; each opens the live reading nearest to it.
   Every target here must be a live reading or "" (the Library front page): dev/tests/library_redirects.mjs checks it. */
var IV_LIB_MOVED = {
  "E30.strings.1": "B00",
  "E30.intonation.1": "B00",
  "BTS-EVERLONG": "LX-ONENOTE",
  "HX-TUNINGS": "E26",
  "E31.relative.1": "E31",
  "E12.scale-sound.1": "E29",
  "E03.quality.1": "E03",
  "E29.target.1": "E29",
  "LX-PENTA.boxes.1": "LX-PENTA",
  "E04.sixteenths.1": "E04",
  "E08.number-system.1": "E08",
  "E01.registered-third.1": "E01",
  "E25.capo-key.1": "E33",
  "E05.octave.1": "E05",
  "E27.where-am-i.1": "E27",
  "E28.barre.1": "B13",
  "E03.seventh.1": "E03",
  "E07.sharps.1": "E07",
  "E25": "E33",
  "E28": "B01",
  "E28.pressure.1": "B01",
  "E06": "B14L",
  "E20": "N14",
  "E22": "FS03",
  "E23": "HLS-RIFF",
  "E24": "N18",
  "E30": "B00",
  "E10": "B02R",
  "E17": "E16",
  "HLS-READING": "B02R",
  "HLS-TAB": "B02R",
  "HLS-LISTEN": "B06",
  "HLS-CHORDS": "E15",
  "HLS-PRACTICE": "FS01",
  "MINI16": "E13?s=a-miniature-mapped",
  /* 22 Dec: recaps, duplicates and tool-less pages (Owner) */
  "BTS-CREEP": "N11",
  "E11": "B06",
  "E12": "B10",
  "E14": "E15",
  "E18": "FS01",
  "E19": "N06",
  "E21": "N15",
  "E32": "E03?s=chord-formulas",
  "BC1": "B05S",
  "BC2": "B09S",
  "BC3": "B13B",
  "NC1": "N06",
  "NC2": "N10",
  "NC3": "N16",
  "HV01": "B12",
  "B11": "LX-ONENOTE",
  "LX-LENSES": "LX-SHAPES",
  "HX-PROG": "LX-ODDMETER",
  "E27.blue-third.1": "E27",
  "E03.shell.1": "N09",
  "E08.two-five-one.1": "N10",
  "LX-CAGED.use.1": "LX-CAGED",
};
// Follow the light plays on the app's own neck. It shares the other studies' page and styles.
function ivCagedLoad() {
  return Promise.all([ivLate("caged.js?v=@@HASH:caged.js@@", () => !!window.IVCaged), ivStudyLoad()]).then(() => window.IVCaged({l, W, Be, ivPinButton}));
}
function ivStudyLoad() {
  return Promise.all([ivLate("practice-session.js?v=@@HASH:practice-session.js@@", () => !!window.IVStudy), window.IVChordsLoad()])
    .then(() => window.IVStudy({l, W, Be, ivTools, ivPinButton}));
}
var qi = {
  id: "library",
  title: "Library",
  icon: "library",
  mount(t, e) {
    ((this.api = e),
      (this.host = t),
      (this.mem = xl()),
      (this.byId = new Map(e.content.readings.map((o) => [o.id, o]))),
      (this.view = l("div", { class: "iv-lib" })),
      t.appendChild(this.view),
      (this.current = null),
      e.setLocalNav("library", null),
      this.lxBoot());
    {
      /* 99zu path v1: re-draw the home when the instrument changes */ let k = () => JSON.stringify(ivPathFor()),
        pk = k();
      e.context.subscribe(() => {
        let q = k();
        q !== pk && ((pk = q), this.current === null && this.view.childElementCount && this.renderHome());
      });
    }
    this._scrollT = null;
    document.getElementById("iv-main").addEventListener(
      "scroll",
      (o) => {
        if (!this.current || this.host.hidden) return;
        const id = this.current, top = o.target.scrollTop;
        clearTimeout(this._scrollT);
        this._scrollT = setTimeout(() => {
          ((this.mem.places[id] = top), this.save());
        }, 200);
      },
      { passive: !0 },
    );
  },
  save() {
    try {
      IntervalStore.set(Gi, JSON.stringify(this.mem));
    } catch {}
  },
  loadTess() {
    return ivLate("tess.js?v=@@HASH:tess.js@@", () => !!window.IVTess);
  },
  lxBoot() {
    let go = () => {
      if (this.lxOn || !window.IVLX) return;
      Object.assign(this, window.IVLX(Object.assign({}, window.IVHost, { l, be, W, Ne, Be, wl })));
      this.lxInit();
      /* content text v1: search reads the bodies too; the first search asks for them and searches again on arrival */
      const s0 = this.lxSearch;
      this.lxSearch = (q) => {
        if (!window.ivContentTextReady?.() && window.ivContentText && !this.lxTextWait)
          (this.lxTextWait = !0),
            window.ivContentText().then(
              () => ((this.lxTextWait = !1), (this._ix = new WeakMap()), this.current === null && this.lx.q.trim() && this.lxFill()),
              () => (this.lxTextWait = !1),
            );
        return s0.call(this, q);
      };
      this.lxOn = !0;
      // shelf v3: the Library's four tabs arrive with lib2.js; the page that asked for them is drawn again now
      let lr = this._lr, rd = lr && lr[0] && lr[0][0] && this.byId.has(lr[0][0]);
      if (this.s3Route && lr && !this.host.hidden && !rd && this.current !== "practice") this.route(...lr);
      else if (this.current === null) this.view.childElementCount && this.renderHome();
      else {
        // practice v3: a reading drawn before the shelf script arrived gets its See · Read · Practice · Jam strip now
        let t = this.byId && this.byId.get(this.current),
          pr = this.view.querySelector(".iv-article > .iv-prose"),
          ho = t && pr && !pr.parentNode.querySelector(":scope > .iv-handoff") && this.lxHandoff(t);
        ho && pr.after(ho);
        t && this.s3Reading && (this.s3Reading(t), this.drawNeighbours(t));
      }
    };
    if (window.IVLX) return go();
    let s = document.createElement("script");
    s.src = "lib2.js?v=@@HASH:lib2.js@@";
    s.onload = go;
    // shelf v3: if the shelf can't load, the plain shelf below stands in for it
    s.onerror = () => ((this.lxFail = !0), this.current === null && this.renderHome());
    document.head.appendChild(s);
  },
  route(t, e) {
    this.endStudy?.();
    this.endStudy = null;
    if (this.current && this.byId.has(this.current) && this.current !== t[0] && this._scrollT) {
      this.mem.places[this.current] = document.getElementById("iv-main").scrollTop;
      this.save();
    }
    clearTimeout(this._scrollT);
    this._scrollT = null;
    const loadGen = (this._loadGen = (this._loadGen || 0) + 1);
    this._lr = [t, e];
    // shelf v3: the tab this page belongs to is lit in the header (Lessons · Reference · Chords · Terms)
    this.s3Nav && this.s3Nav(t, e);
    if (t[0] === "practice") {
      this.current = "practice";
      this.api.setTitle("library", "Practice");
      this.api.setLocalNav("library", null);
      const current = () => this._loadGen === loadGen && !this.host.hidden;
      be(this.view, l("div", {class:"iv-lx-wait", "aria-busy":"true"}));
      (e.step === "caged" ? ivCagedLoad() : ivStudyLoad()).then(study => {
        if (!current()) return;
        this.endStudy = study.mount(this.view, this.api, e);
        if (!this.api.restoreLibrary(this.view)) document.getElementById("iv-main").scrollTop = 0;
      }, () => {
        if (current()) be(this.view, l("p", {role:"alert"}, "Practice couldn’t load."),
          W({label:"Try again", onClick:() => this.route(t,e)}));
      });
      return;
    }
    // terms v1: Library › Terms (#/library/terms) belongs to the term hook
    if (window.IVTermsRoute && window.IVTermsRoute(this, t, e)) return;
    if (window.IVCHHook && window.IVCHHook(this, t, e)) return;
    let n = t[0],
      o = document.getElementById("iv-main");
    // merges v1 (14 Dec): a retired reading's address, from a pin, a bookmark or an old link, opens the section that took it in
    const moved = n && Object.prototype.hasOwnProperty.call(IV_LIB_MOVED, n) ? IV_LIB_MOVED[n] : null;
    if (moved !== null) {
      location.replace(moved ? "#/library/" + moved : "#/library");
      return;
    }
    if (n && this.byId.has(n) && !this.byId.get(n).blocks && window.ivContentText) {
      /* content text v1: the body arrives with content-text.json; hold the page on a quiet line until it does */
      const want = location.hash;
      this.current = null;
      be(this.view, l("div", { class: "iv-lx-wait", role: "status" }, l("p", { class: "iv-note" }, `Opening “${this.byId.get(n).title}”…`)));
      window.ivContentText().then(
        () => this._loadGen === loadGen && location.hash === want && this.route(t, e),
        () => this._loadGen === loadGen && location.hash === want && be(this.view, l("div", { class: "iv-lx-wait", role: "alert" }, l("p", { class: "iv-note" }, "This article couldn’t load. Check your connection, then try again."), W({ k: "lib-retry", label: "Try again", kind: "is-small", onClick: () => this.route(t, e) }))),
      );
      this.api.setTitle("library", "Library");
      return;
    }
    if (n && this.byId.has(n)) {
      let s = this.current !== n;
      (s && this.renderReading(this.byId.get(n)),
        (this.current = n),
        (this.mem.last = n),
        (this.mem.visited[n] = Date.now()),
        this.save(),
        requestAnimationFrame(() => {
          if (this.host.hidden || loadGen !== this._loadGen) return;
          let i = e.fig && this.view.querySelector(`.iv-fig[data-example="${CSS.escape(e.fig)}"]`),
            retEl =
              (e.ret || e.lab) &&
              this.view.querySelector(
                `[data-lab="${CSS.escape(e.ret || e.lab)}"], [data-tool-id="${CSS.escape(e.ret || e.lab)}"], [data-lab-kind="${CSS.escape(e.lab || "")}"], #${CSS.escape(e.ret || e.lab)}`,
              );
          i
            ? (e.v && i.selectVariant?.(e.v), i.scrollIntoView({ block: "start" }))
            : retEl
              ? retEl.scrollIntoView({ block: "start" })
              : e.s
                ? document.getElementById(`s-${e.s}`)?.scrollIntoView({ block: "start" })
                : s && (o.scrollTop = this.mem.places[n] || 0);
        }));
      // A cached article can be reached by another link on its next visit.
      const back = this.view.querySelector('[data-k="lib-back"]');
      if (back) {
        const source = this.api.libraryOrigin();
        const from = source?.term || source?.atlas || source?.selection || source?.label === "Home" ? source : null;
        back.href = from?.href || this.lxBackHref?.(this.byId.get(n)) || "#/library";
        back.querySelector(".iv-btn-t").textContent = from?.label || "Library";
        if (from) back.setAttribute("aria-label",from.label+" · Back to "+from.title);
        else back.removeAttribute("aria-label");
      }
      this.api.restoreLibrary(this.view);
    } else if (this.s3Route) {
      // shelf v3: the four tabs, each keeping its own place (lib2.js, dev/src/library/)
      this.s3Route(t, e || {});
      this.api.restoreLibrary(this.view);
    } else if (!this.lxOn && !this.lxFail) {
      // the shelf is on its way (lib2.js); hold a quiet page rather than draw a shelf that is about to change
      this.current = null;
      be(this.view, l("div", { class: "iv-lx-wait", "aria-busy": "true" }));
    } else
      (((this.lxRoute && this.lxRoute(e)) || this.current !== null || !this.view.childElementCount) &&
        this.renderHome(),
        (this.current = null),
        requestAnimationFrame(() => (o.scrollTop = this.homeScroll || 0)));
    this.api.setTitle("library", "Library");
  },
  deactivate() {
    this.endStudy?.();
    this.endStudy = null;
    clearTimeout(this._scrollT);
    if (this.current) {
      this.mem.places[this.current] = document.getElementById("iv-main").scrollTop;
      this.save();
    }
    this._loadGen = (this._loadGen || 0) + 1;
    this.current || (this.homeScroll = document.getElementById("iv-main").scrollTop);
    this.s3Leave && this.s3Leave();
  },
  // shelf v3: the shelf itself is drawn by lib2.js (dev/src/library/). This stands in only if lib2.js could not load.
  renderHome() {
    be(
      this.view,
      l(
        "div",
        { class: "iv-page iv-lib-home iv-lx-wait", role: "alert" },
        l("p", { class: "iv-note" }, "The Library couldn\u2019t load. Check your connection, then try again."),
        W({ k: "lib-retry", label: "Try again", kind: "is-small", onClick: () => location.reload() }),
      ),
    );
  },
  guideOf(t) {
    return this.api.content.collections.find((f) => f.kind === "path" && f.items.includes(t.id));
  },
  // Read from the Reference shelf, a page ends with its topic's neighbours; read from a guide, with the guide's. The
  // shelf script knows which (s3SegOf), and stays with the guide being walked. A page drawn before it arrived gets them
  // again then.
  drawNeighbours(t) {
    const guide = this.s3SegOf?.(t) !== "reference" && this.guideOf(t),
      at = guide ? guide.items.indexOf(t.id) : -1,
      prev = guide && this.byId.get(guide.items[at - 1]),
      next = guide && this.byId.get(guide.items[at + 1]),
      nav = guide
        ? l(
            "nav",
            { class: "iv-pathnav", "aria-label": guide.title },
            prev
              ? l("a", { class: "iv-pathnav-prev", href: `#/library/${prev.id}` }, l("span", { class: "iv-kicker" }, "Previous"), l("strong", null, prev.title))
              : l("span"),
            next
              ? l("a", { class: "iv-pathnav-next", href: `#/library/${next.id}`, "data-k": "lib-next" }, l("span", { class: "iv-kicker" }, "Next article"), l("strong", null, next.title))
              : l("a", { class: "iv-pathnav-next", href: "#/library?tab=lessons" }, "All guides"),
          )
        : this.lxShelfNav?.(t),
      article = this.view.querySelector(".iv-article"),
      related = article.querySelector(".iv-related");
    if (this.s3SegOf) this.walk = guide || null;
    article.querySelector(".iv-pathnav")?.remove();
    nav && article.insertBefore(nav, related);
    if (!related) return;
    // "Related articles" never repeats a card above it
    const shown = new Set([...article.querySelectorAll(".iv-pathnav a")].map((x) => x.hash)), rows = [...related.querySelectorAll("li")];
    for (const row of rows) row.hidden = shown.has(row.querySelector("a").hash);
    related.hidden = rows.every((row) => row.hidden);
  },
  renderReading(t) {
    let { api: e } = this,
      n = this.guideOf(t),
      a = (t.kicker ? String(t.kicker).replace(/\s*[·•]\s*\d+\s*min.*$/i, "").trim() : "") || {
        lesson: n ? n.title : "Guide",
        reference: `Reference \xB7 ${t.topic}`,
        song: "Learning songs",
        howto: `How-to \xB7 ${t.topic}`,
        study: "Study",
        question: `A question about ${this.byId.get(t.parent || (String(t.id).includes(".") ? String(t.id).split(".")[0] : null))?.title ?? "this topic"}`,
      }[t.kind],
      r = t.blocks.map((f) => this.block(f, t));
    this.linkVariants(t, r);
    // The two voicings are independent controls. Place them beside their diagram.
    if (t.id === "B03") {
      const at = t.blocks.findIndex(b => b.example === "b03-ballad");
      const figure = r[at];
      const listen = (id, label) => W({
        k:"listen-"+id, label, icon:"play", kind:"is-small",
        onClick:()=>{ if (figure.selectVariant(id)) figure.play(); }
      });
      if (figure?.play) r.splice(at,0,l("div",{class:"iv-row"},listen("em","Hear Em"),listen("am","Hear Am")));
    }
    // audit set 6: a five-minute lesson needs no contents list; a long reading does
    let c =
        (t.sections || []).length > 2 && (t.minutes || 0) >= 10
          ? l(
              "nav",
              { class: "iv-toc", "aria-label": "On this page" },
              l("div", { class: "iv-label" }, "On this page"),
              l(
                "ol",
                null,
                // the list numbers itself, so a heading that carries the same number does not say it twice
                t.sections.map((f, i) => l("li", null, l("a", { href: `#/library/${t.id}?s=${f.id}` }, f.title.replace(/^(\d+)[.)]\s+/, (all, n) => (+n === i + 1 ? "" : all))))),
              ),
            )
          : null,
      d = (t.related || []).map((f) => this.byId.get(f)).filter(Boolean);
    be(
      this.view,
      l(
        "div",
        { class: "iv-reader" },
        l(
          "div",
          { class: "iv-reader-back" },
          // audit set 7: one back link, "← Library", to where this reading sits on the shelf; its tools end the page
          W({ k: "lib-back", label: "Library", icon: "back", kind: "is-quiet is-small", href: this.lxBackHref ? this.lxBackHref(t) : "#/library" }),
        ),
        l(
          "article",
          { class: "iv-article", "aria-labelledby": "iv-article-title" },
          l(
            "header",
            { class: "iv-article-head" },
            l(
              "div",
              { class: "iv-article-meta" },
              l("span", { class: "iv-kicker" }, a),
              l("span", { class: "iv-kicker" }, `${t.minutes} min`),
              ivPinButton(),
            ),
            l("h1", { class: "iv-h iv-article-title", id: "iv-article-title" }, t.title),
            l("p", { class: "iv-article-lede" }, t.summary),
            this.lxForLine ? this.lxForLine(t) : null, // trust 2: lib2.js (a reading drawn first gets it on arrival)
          ),
          c,
          l("div", { class: "iv-prose" }, r),
          this.lxHandoff ? this.lxHandoff(t) : null,
          t.sources?.length
            ? l(
                "footer",
                { class: "iv-sources" },
                l("div", { class: "iv-label" }, "Sources"),
                l(
                  "ul",
                  null,
                  t.sources.map((f) =>
                    l("li", null, l("a", { href: f.href, target: "_blank", rel: "noopener" }, f.label)),
                  ),
                ),
              )
            : null,
          d.length
            ? l(
                "aside",
                { class: "iv-related" },
                l("div", { class: "iv-label" }, "Related articles"),
                l(
                  "ul",
                  null,
                  d.map((f) =>
                    l(
                      "li",
                      null,
                      l("a", { href: `#/library/${f.id}` }, l("strong", null, f.title), l("span", null, f.summary)),
                    ),
                  ),
                ),
              )
            : null,
        ),
      ),
    );
    this.drawNeighbours(t);
    // terms v1: the first use of each term in the reading opens its card (dev/design/TERMS.md)
    window.ivTermsScan && window.ivTermsScan(this.view.querySelector(".iv-prose"), { reading: t.id, inst: t.instrument });
    // shelf v3: a reading's contents sheet and the line that shows how far through it you are
    this.s3Reading && this.s3Reading(t);
  },
  linkVariants(t, e) {
    let n = t.blocks
        .filter((s) => s.t === "figure")
        .map((s) => this.api.content.examples[s.example])
        .filter(Boolean),
      fullMap = new Map(),
      partMap = new Map(),
      readingControls = new Set(),
      sectionControls = new Map(),
      blockSec = [];
    for (let s of n)
      for (let i of rs(s, this.api)) {
        const entry = { ex: s, v: i };
        const fullKey = (i.label || "").trim().toLowerCase();
        if (fullKey.length > 3)
          fullMap.set(fullKey, fullMap.has(fullKey) ? (fullMap.get(fullKey)?.v === i ? fullMap.get(fullKey) : null) : entry);
        for (let r of (i.label || "").split(" \xB7 ").map((x) => x.trim().toLowerCase()).filter((x) => x.length > 3 && x !== fullKey))
          partMap.set(r, partMap.has(r) ? (partMap.get(r)?.v === i ? partMap.get(r) : null) : entry);
      }
    const addCtrl = (secIdx, raw) => {
      const k = String(raw || "").trim().toLowerCase();
      if (!k) return;
      readingControls.add(k);
      let set = sectionControls.get(secIdx);
      if (!set) sectionControls.set(secIdx, (set = new Set()));
      set.add(k);
    };
    let sec = 0;
    t.blocks.forEach((b, idx) => {
      if (b.t === "h2") sec++;
      blockSec[idx] = sec;
      if (b.t === "tool" && b.tool === "play") {
        addCtrl(sec, "play along");
        if (Array.isArray(b.vars)) b.vars.forEach((v) => addCtrl(sec, v?.label));
        else if (typeof b.vars === "string")
          for (const part of b.vars.split("|")) {
            const m = /^([^:]+):/.exec(part.trim());
            if (m) addCtrl(sec, m[1]);
          }
        if (b.keys)
          for (const k of String(b.keys).split(/[,;]+/)) if (k.trim()) addCtrl(sec, `in ${k.trim()}`);
      } else if (b.t === "lab" && Array.isArray(b.states)) {
        b.states.forEach((st) => addCtrl(sec, st?.label));
      }
    });
    e.forEach((s, i) => {
      let a = t.blocks[i];
      if (!s || !["p", "ul", "ol"].includes(a.t)) return;
      const secSet = sectionControls.get(blockSec[i]);
      for (let r of s.querySelectorAll("strong")) {
        const key = r.textContent.trim().toLowerCase();
        const fullMatch = fullMap.get(key);
        let c = fullMatch && !secSet?.has(key) ? fullMatch : !readingControls.has(key) ? partMap.get(key) : null;
        if (!c) continue;
        let d = l(
          "button",
          {
            type: "button",
            class: "iv-varlink",
            "aria-expanded": "false",
            title: `Hear \u201C${c.v.label}\u201D and see it here`,
          },
          Be("play"),
          r.textContent,
        );
        (d.addEventListener("click", () => {
          // reading fix v1: the chip has a play mark, so a tap plays the variant, and the figure comes fully into view.
          // A second tap plays it again (it used to close the figure); another chip replaces it.
          let cur = s.nextElementSibling;
          if (cur?.classList.contains("iv-fig-inline") && cur.dataset.for === r.textContent) {
            (ivRevealFig(cur), cur.play?.());
            return;
          }
          (s.parentElement.querySelectorAll(".iv-fig-inline").forEach((u) => u.remove()),
            s.parentElement.querySelectorAll(".iv-varlink").forEach((u) => u.setAttribute("aria-expanded", "false")));
          let p = co(c.ex, this.api, { title: c.ex.title });
          (p.classList.add("iv-fig-inline"),
            (p.dataset.for = r.textContent),
            s.after(p),
            p.selectVariant?.(c.v.id),
            d.setAttribute("aria-expanded", "true"),
            ivRevealFig(p),
            p.play?.());
        }),
          r.replaceWith(d));
      }
    });
  },
  block(t, e) {
    switch (t.t) {
      case "p":
        return l("p", { html: t.html });
      case "h2":
        return l("h2", { id: `s-${t.id}`, tabindex: "-1" }, t.text);
      case "h3":
        return l("h3", { id: `s-${t.id}` }, t.text);
      case "ul":
        return l(
          "ul",
          null,
          t.items.map((n) => l("li", { html: n })),
        );
      case "ol":
        return l(
          "ol",
          null,
          t.items.map((n) => l("li", { html: n })),
        );
      case "quote":
        return l("blockquote", { html: t.html });
      case "note":
        return l("p", { class: "iv-prose-note", html: t.html });
      case "missing":
        return l("p", { class: "iv-missing" }, Be("mute"), t.text);
      case "table": {
        const chords = e.id === "E33" && t.head.join("|") === "Key|I|ii|iii|IV|V|vi|vii°";
        const table = l(
          "div",
          {
            class: "iv-table-wrap",
            role: "region",
            "aria-label": t.caption ? t.caption.replace(/<[^>]+>/g, "") : "Table",
            tabindex: "0",
          },
          l(
            "table",
            null,
            t.caption ? l("caption", { html: t.caption }) : null,
            l(
              "thead",
              null,
              l(
                "tr",
                null,
                t.head.map((n) => l("th", { scope: "col", html: n })),
              ),
            ),
            l(
              "tbody",
              null,
              t.rows.map((n) =>
                l(
                  "tr",
                  null,
                  n.map((o, s) => (s === 0 ? l("th", { scope: "row", html: o }) : l("td", { html: o }))),
                ),
              ),
            ),
          ),
        );
        return chords ? ivKeyChart(table) : table;
      }
      case "img":
        return t.src
          ? l(
              "figure",
              { class: "iv-diagram" },
              l("img", { src: t.src, alt: t.alt, loading: "lazy" }),
              t.caption ? l("figcaption", { html: t.caption }) : null,
            )
          : null;
      case "figure": {
        let n = this.api.content.examples[t.example];
        return n
          ? co(n, this.api, { title: t.title })
          : l("p", { class: "iv-missing" }, `Example \u201C${t.title}\u201D is not in this build.`);
      }
      case "lens":
        return ivLensBlock(t, this.api, e);
      case "video":
        t = Object.assign({ tool: "video" }, t);
      case "checkpoint":
        t.tool || (t = Object.assign({ tool: "checkpoint" }, t));
      case "tool": {
        if (t.tool === "practice") return null;
        // reading tools v1: the tool itself, in the lesson (readtools.js, on demand; dev/design/READING_TOOLS.md)
        if (window.ivReadingTool) return window.ivReadingTool(t, this.api, e);
        let slot = l("div", { class: "iv-fig iv-tool-slot", "aria-busy": "true" }, l("p", { class: "iv-missing" }, "Opening the tool\u2026"));
        ivLate("readtools.js?v=@@HASH:readtools.js@@", () => !!window.ivReadingTool).then(
          () => {
            let n = window.ivReadingTool(t, this.api, e);
            slot.isConnected !== !1 && (n ? slot.replaceWith(n) : slot.remove());
          },
          () => slot.replaceChildren(l("p", { class: "iv-missing" }, "This tool didn\u2019t load. Check your connection, then open the article again.")),
        );
        return slot;
      }
      case "check":
        // Keep the answer available on demand, without scoring a reading.
        if (/^FS\d+$/.test(e?.id)) return l("details", {class:"iv-lesson-answer"},
          l("summary", null, "Check answer"), l("p", {html:t.html}));
        // Older readings keep the explanation separately. It belongs in
        // the article and opening it must never create a review event.
        return l("p", { html: t.html });
      case "lab": {
        const rule = t.kind === "rule",
          mk = () => {
            let L = window.IVLAB;
            L.__i || (L.__i = L(Object.assign({}, window.IVHost, { l, be, W, Ne, Be, tt, fe, pt, F, hs })));
            return L.__i.render(t, this.api, e);
          };
        if (window.IVLAB && (!rule || window.IVSR)) return mk();
        let slot = l("div", { class: "iv-lab-slot", "aria-busy": "true" }, l("p", { class: "iv-missing" }, "Opening the demonstration\u2026"));
        ivLabReady(rule).then(
          () => slot.isConnected !== false && slot.replaceWith(mk()),
          () => slot.replaceChildren(l("p", { class: "iv-missing" }, t.alt || "This demonstration didn\u2019t load. The text around it describes what it shows.")),
        );
        return slot;
      }
      default:
        return null;
    }
  },
  findSummary() {
    return yo.plural(this.api.content.readings.length, "reading");
  },
};
// Tools share a directory with Find. Old pins open the nearest musical resource.
// No exercise runtime, daily queue or grading writes are needed to resolve a link.
const ivTools = (() => {
  const studies = ivStudies.map(({name, hint, ...study}) => ({...study, title:name, sub:hint}));
  const directory = {
    compare: ["Compare chords", "Hear what moves and what stays", "#/practice/compare", "changes", "switch chords chord changes major minor suspended thirds"],
    routine: ["Practice", studies.map(s => s.title).join(" · "), "#/library/practice", "practice", "routine"],
    neck: ["Note map", "Notes across the neck", "#/fretboard/shapes", "note-map", "find note scale shapes"],
    book: ["Chord book", "Fingerings and voicings", "#/library/chords", "chord-book", "triads frets grip"],
    intervals: ["Intervals", "Distances between notes", "#/fretboard/intervals", "interval", "ear semitone"],
    keys: ["Circle of Fifths", "Keys and their neighbours", "#/fretboard/keys", "fifths-compass", "related key signatures"],
    modes: ["Mode ruler", "Seven colours of a scale", "#/fretboard/modes", "mode-rule", "modes dorian lydian"],
    changes: ["Common tones", "Shared notes on the neck", "#/fretboard/common", "common", "chord tones changes"],
    pulse: ["Pulse", "Tempo and subdivisions", () => window.IntervalRhythm.open(), "metronome", "metronome rhythm click"],
    tune: ["Tune by ear", "Open string reference tones", () => window.IntervalTunerOpen({mode:"ear"}), "ear", "tuning tuner pitch"],
    jam: ["Jam", "A band in your key", "#/jam?fit=1", "jam", "groove loop backing track"],
    improvise: ["Improvise", "Short replies, Trade and Listen", "#/jam?improvise=1", "improvise", "jam improviser improvisor partner trade trading call and answer call-and-response solo band response mic interface live input"],
  };
  const entries = () => Object.entries(directory).map(([key, [title, sub, target, icon, kw]]) =>
    ({key, title, sub, icon, kw, group:key === "routine" ? "Practice" : "Tools", task:key === "compare" ? "change chords" : key === "tune" || key === "routine" ? key : null,
      ...(typeof target === "string" ? {href:target} : {run:target})}))
    .concat(studies.map(({title, sub, kw, href}) => ({title, sub:"Practice · " + sub, href, icon:"practice", kw, group:"Practice"})));
  const roots = "C C# Db D Eb E F F# Gb G Ab A Bb B".split(" ");
  const qualities = {
    maj:["Major", "", [0,4,7], [0,2,4]],
    min:["Minor", "m", [0,3,7], [0,2,4]],
    sus2:["Sus2", "sus2", [0,2,7], [0,1,4]],
    sus4:["Sus4", "sus4", [0,5,7], [0,3,4]],
    dim:["Diminished", "dim", [0,3,6], [0,2,4]],
    maj7:["Major 7", "maj7", [0,4,7,11], [0,2,4,6]],
    m7:["Minor 7", "m7", [0,3,7,10], [0,2,4,6]],
    dom7:["Dom 7", "7", [0,4,7,10], [0,2,4,6]],
    m7b5:["Half-dim", "m7♭5", [0,3,6,10], [0,2,4,6]],
    dim7:["Dim 7", "dim7", [0,3,6,9], [0,2,4,6]],
    add9:["Add9", "add9", [0,2,4,7], [0,1,2,4]],
    aug:["Augmented", "aug", [0,4,8], [0,2,4]],
  };
  const clean = (q = {}) => {
    const norm = (x) => String(x || "").replace("♯","#").replace("♭","b");
    const qAlias = (x) => (x === "7" ? "dom7" : x);
    const rootRaw = norm(q.root);
    const root = roots.includes(rootRaw) ? rootRaw : "F";
    const toRaw = norm(q.toRoot);
    const toRoot = roots.includes(toRaw) ? toRaw : root;
    const fRaw = qAlias(q.from), tRaw = qAlias(q.to);
    const from = Object.hasOwn(qualities,fRaw) ? fRaw : "maj";
    let to = Object.hasOwn(qualities,tRaw) ? tRaw : (from === "min" ? "maj" : "min");
    if (toRoot === root && to === from) to = from === "min" ? "maj" : "min";
    return {root, toRoot, from, to};
  };
  function chord(root, quality) {
    const [label, suffix, steps, letters] = qualities[quality], sp = pt(root).sp;
    return {
      name:F(sp) + suffix, symbol:root + suffix, label:F(sp) + " " + label.toLowerCase(),
      notes:Fn(sp,{steps,letters}).map(t => ({
        name:F(t.sp), degree:t.degree, midi:hs(sp,3) + t.semis,
      })),
    };
  }
  function voicePairs(left, right, sameRoot) {
    const ln = left.notes, rn = right.notes;
    if (sameRoot && ln.length === rn.length) {
      return ln.map((_, k) => ln.length - 1 - k).map(i => {
        const a = ln[i], b = rn[i];
        return { i, a, b, d: b.midi - a.midi, fixedLabel: i === 0 ? "root" : i === 1 ? "third" : i === 2 ? (ln.length === 4 ? "fifth" : "fifth") : "seventh" };
      });
    }
    // Minimal-movement voice-leading across arbitrary roots & 3/4-note voicings:
    // anchor common pitch classes first (0 semitones), then pair remaining voices by minimum |d|.
    const usedR = new Set(), matched = new Map();
    const closestShift = (am, bm) => {
      let best = bm;
      while (best - am > 6) best -= 12;
      while (am - best > 6) best += 12;
      return best;
    };
    for (let ai = ln.length - 1; ai >= 0; ai--) {
      const a = ln[ai], apc = ((a.midi % 12) + 12) % 12;
      const ri = rn.findIndex((x, k) => !usedR.has(k) && (((x.midi % 12) + 12) % 12) === apc);
      if (ri >= 0) {
        usedR.add(ri);
        const adj = closestShift(a.midi, rn[ri].midi);
        matched.set(ai, { i: ai, a, b: { ...rn[ri], midi: adj }, d: 0 });
      }
    }
    for (let ai = ln.length - 1; ai >= 0; ai--) {
      if (matched.has(ai)) continue;
      const a = ln[ai];
      let bestK = -1, bestMidi = a.midi, bestDist = 99;
      for (let ri = 0; ri < rn.length; ri++) {
        if (usedR.has(ri)) continue;
        const adj = closestShift(a.midi, rn[ri].midi);
        const dist = Math.abs(adj - a.midi);
        if (dist < bestDist) { bestDist = dist; bestK = ri; bestMidi = adj; }
      }
      if (bestK < 0) {
        // 3 -> 4 note expansion: pick closest note in target
        for (let ri = 0; ri < rn.length; ri++) {
          const adj = closestShift(a.midi, rn[ri].midi);
          const dist = Math.abs(adj - a.midi);
          if (dist < bestDist) { bestDist = dist; bestK = ri; bestMidi = adj; }
        }
      } else {
        usedR.add(bestK);
      }
      const rb = rn[Math.max(0, bestK)];
      matched.set(ai, { i: ai, a, b: { ...rb, midi: bestMidi }, d: bestMidi - a.midi });
    }
    const out = [];
    for (let ai = ln.length - 1; ai >= 0; ai--) out.push(matched.get(ai));
    // Include any unmatched extra 4th target voice if expanding from 3-note -> 4-note chord
    for (let ri = rn.length - 1; ri >= 0; ri--) {
      if (!usedR.has(ri) && out.length < rn.length) {
        const b = rn[ri];
        let bestA = ln[0], bestDist = 99;
        for (const a of ln) {
          const adj = closestShift(b.midi, a.midi);
          const dist = Math.abs(b.midi - adj);
          if (dist < bestDist) { bestDist = dist; bestA = { ...a, midi: adj }; }
        }
        out.unshift({ i: out.length, a: bestA, b, d: b.midi - bestA.midi });
      }
    }
    return out;
  }
  function compare(q) {
    const state = clean(q), {root,toRoot,from,to} = state, left = chord(root,from), right = chord(toRoot,to);
    const sameRoot = root === toRoot;
    const params = { root: state.root, ...(sameRoot ? {} : { toRoot: state.toRoot }), from: state.from, to: state.to };
    const pairs = voicePairs(left, right, sameRoot);
    return {state, left, right, pairs, href:"#/practice/compare?" + new URLSearchParams(params), label:left.name + " → " + right.name};
  }
  const compareHere = api => {
    const tonic = api.context.get().tonic;
    return compare({root:roots.find(x => x === F(tonic,{ascii:true})) || roots.find(x => Se(pt(x).sp) === Se(tonic))});
  };
  const aliases = {
    neck:"geo scales find name all find-note one-string shapes landmarks map transfer from-memory lens.atlas lens.atlas.go",
    compare:"chords changes build hear-chords play.changes ps.chord-anatomy ps.ear-chord ps.ear-changes",
    book:"triads", changes:"land fade-carry arpeggios", keys:"hear-degree ps.degree-find",
    intervals:"ears ear hear-interval ps.ear-interval", modes:"ps.mode-compare",
    jam:"improv lang call-answer play.answer play-back",
  };
  const legacy = new Map(Object.entries(aliases).flatMap(([key, ids]) => ids.split(" ").map(id => [id, key])));
  const reading = new Map([
    ["B02","Rhythm","rhythm time keep-time play.time"],
    ["B05","Strumming","strum play.strum echo play.echo"],
    ["B01","Picking","picking"],
    ["E04","Rhythm and metre","hear-rhythm play.hear"],
    ["E03","Chords","ps.root-bass"],
    ["E02","Scale degrees","degree"], ["ML10","Transposition","ps.transpose"], ["LX-CAGED","CAGED","caged"],
  ].flatMap(([id,label,names]) => names.split(" ").map(name => [name,{label,href:"#/library/"+id}])));
  function destination(href) {
    const [path,search] = String(href).split("?");
    const id = path.replace(/^#\/(?:practice|tools)\/?(?:exercises\/|area\/)?/,"");
    if (id === "compare" && search) {
      const c = compare(Object.fromEntries(new URLSearchParams(search)));
      return {label:c.label, href:c.href};
    }
    if (/^lens\.E(0[1-9]|1[0-6])$/.test(id)) return {label:"Guide · " + id.slice(5), href:"#/library/" + id.slice(5)};
    if (reading.has(id)) return reading.get(id);
    const key = legacy.get(id) || id;
    const item = Object.hasOwn(directory,key) && directory[key];
    return item && typeof item[2] === "string" ? {label:item[0],href:item[2]} : {label:"Tools",href:"#/practice"};
  }
  // Chord names in these tools are concert pitches. A capo changes the
  // shape underneath. Check every resulting pitch, including short drones.
  function grip(symbol, homePc, matched = false, chart = {}) {
    const book = window.IntervalChords, c = book?.parse(symbol.replace("°","dim"));
    if (!c || c.bass || !window.FWChart) return null;
    const cp = window.interval?.api.context.get().capo || 0;
    const shape = cp ? book.make(book.rootFor(c.root.pc-cp,c.q),c.q) : c;
    const v = book.fwVoice(shape.ascii, chart.near), inst = book.inst();
    if (!v || !inst || v.frets.some((f,s) => f != null && f+book.capoShiftAt(inst,s,cp)>inst.frets)) return null;
    const fig = window.FWChart.element(shape.ascii, {caption:false, homePc, near:chart.near, compact:chart.compact});
    if (!fig) return null;
    // Match the book’s four-string F. Preserve its D-string F and the two
    // highest strings while lowering only the third on the G string.
    if (matched && symbol === "Fm" && !cp && inst.std6 && v.frets.length===6 &&
        v.frets.slice(-4).join() === "3,1,1,1" &&
        book.fwVoice("F",chart.near)?.frets.join() === ",,3,2,1,1") {
      for (const field of ["frets","midis","tones"]) v[field] = [null,null,...v[field].slice(-4)];
      v.fingers = [0,0,3,1,1,1];
      v.barre = {fret:1, from:3, to:5};
      fig.dataset.midis = v.midis.join();
      fig.dataset.pcs = v.midis.slice(2).map(m => m%12).join();
      fig.innerHTML = window.FWChart.svg(v, {homePc,compact:chart.compact,pitches:v.midis});
    }
    const notes = fig.dataset.midis.split(",").filter(Boolean).map(Number);
    const pcs = new Set(notes.map(m => m%12));
    if (!notes.length || pcs.size !== c.pcs.size || notes.some(m => !c.pcs.has(m%12))) return null;
    fig.dataset.sym = c.sym;
    fig.dataset.shape = shape.sym;
    if (chart.passive) {
      fig.setAttribute("aria-label", c.name + " chord chart, low to high strings: " +
        v.frets.map(f => f == null ? "muted" : f).join(", "));
      return fig;
    }
    fig.setAttribute("role","button");
    fig.tabIndex = 0;
    const label = c.name + (cp ? " · " + shape.sym + " shape, capo " + cp : "");
    fig.title = "Hear " + label;
    fig.setAttribute("aria-label", fig.title + ". Strings " + v.frets.map(f => f == null ? "muted" : f === 0 ? "open" : f).join(", "));
    const hear = () => {
      if (window.IntervalLight?.strumChart) window.IntervalLight.strumChart(fig,true);
      else window.interval.api.audio.audition(notes, {src:"chord"});
    };
    // The live surface already plucks individual strings on pointer input.
    fig.addEventListener("click", e => { if (!window.IntervalLight || e.detail === 0) hear(); });
    fig.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault(); e.stopPropagation();
      if (!e.repeat) hear();
    });
    return fig;
  }
  return {entries, studies, roots, qualities, compare, compareHere, destination, grip};
})();
window.IVTools = ivTools;
/* One loader for late scripts: a failed fetch is tried again (three tries in all) instead of leaving the place
   half-built until the next reload. ready() says whether the script's global has arrived. */
function ivLate(src, ready) {
  let all = (ivLate.all = ivLate.all || {}),
    key = src.split("?")[0],
    r = all[key];
  if (ready()) return Promise.resolve();
  if (r && r.state === "loading") return r.p;
  r = all[key] = { state: "loading", tries: 0 };
  r.p = new Promise((res, rej) => {
    let go = () => {
        let s = document.createElement("script");
        s.src = src;
        s.onload = () => (ready() ? ((r.state = "ready"), res()) : again(s));
        s.onerror = () => again(s);
        document.head.appendChild(s);
      },
      again = (s) => {
        s.remove();
        ++r.tries < 3 ? setTimeout(go, 700 * r.tries) : ((r.state = "failed"), rej(new Error(`${src} did not load`)));
      };
    go();
  });
  return r.p;
}
ivLate.failed = (src) => ivLate.all?.[src.split("?")[0]]?.state === "failed";
/* lab on demand v1 (30 Nov 2026): lab.js and sliderule.js load when a reading or Keys \u203a Modes needs them,
   never on first load. sliderule.js wraps window.IVLAB, so lab.js always loads first. */
/* iv-nav v1 (30 Nov 2026, audit sets 1 and 7; canon dev/design/NAVIGATION.md): the shared controls every tool uses.
   ivMenu: a key that prints its value and opens a short menu of exclusive choices (5+ choices, or a toolbar slot).
   ivNeckBar: the one toolbar every neck wears: View · Show · Labels · Box display · Chord · Listen · Tools, in that order,
   words fixed (neck tools v1, 13 Dec 2026: the ⋯ became Tools).
   ivHandoff: links between musical resources.
   ivToolHead: a one-line question as the title; its explanation and reading links sit behind "?". */
function ivMenu({ k, label, value, options, onChange, title, kind = "", show, icon }) {
  let cur = options.find((o) => o.value === value),
    shown = show != null ? show : cur ? cur.short || cur.label : "—",
    d = l("details", { class: `iv-mpop ${kind}`, "data-k": `${k}-pop` }),
    menu = l(
      "div",
      { class: "iv-menu", role: "menu", "aria-label": label || title || "" },
      options.map((o, i) =>
        o.sep
          ? l("p", { class: `iv-menu-h${o.cls ? " " + o.cls : ""}`, role: "presentation" }, o.sep)
          : l(
              "button",
              {
                type: "button",
                /* neck tools v1 (13 Dec 2026): an on/off item says so with `checked` (a tick in the margin and
                   menuitemcheckbox), never with a "✓ " typed into its words; a plain action has neither */
                role: o.checked != null ? "menuitemcheckbox" : o.action ? "menuitem" : "menuitemradio",
                "aria-checked": o.checked != null ? String(!!o.checked) : o.action ? null : String(o.value === value),
                class: `iv-menu-i${o.value === value && !o.action ? " is-on" : ""}${o.checked != null ? " is-check" : ""}${o.checked ? " is-checked" : ""}${o.cls ? " " + o.cls : ""}`,
                disabled: o.disabled || null,
                title: o.title || null,
                "data-k": `${k}:${o.value != null ? o.value : i}`,
                onclick: () => {
                  d.open = !1;
                  o.action ? o.action() : o.value !== value && onChange && onChange(o.value);
                },
              },
              l("span", { class: "iv-menu-t" }, o.label),
              o.hint ? l("small", { class: "iv-menu-hint" }, o.hint) : null,
            ),
      ),
    );
  d.append(
    l(
      "summary",
      { class: "iv-btn iv-mbtn is-small", "data-k": k, title: title || null, "aria-haspopup": "menu" },
      icon ? Be(icon, "iv-mbtn-i") : null,
      label ? l("span", { class: "iv-mbtn-l" }, label) : null,
      shown != null && shown !== "" ? l("span", { class: "iv-mbtn-v" }, shown) : null,
      Be("down", "iv-mbtn-c"),
    ),
    menu,
  );
  /* the menu is fixed to the viewport, so no scrolling or clipping ancestor can cut it off; it opens upward when
     there is more room above (Jam's toolbar sits just over the transport) and closes if the page scrolls under it */
  let unscroll = null;
  d.addEventListener("toggle", () => {
    unscroll && (unscroll(), (unscroll = null));
    if (!d.open) return;
    for (const o of document.querySelectorAll("details.iv-mpop[open]")) o !== d && (o.open = !1);
    // reading fix v1: room is measured between the header and the tray (or the transport), not the window's edges,
    // so a menu low on the page no longer opens under the tray
    let r = d.querySelector("summary").getBoundingClientRect(),
      vw = innerWidth,
      vh = innerHeight,
      sTop = 0,
      sBot = vh;
    {
      let b = document.querySelector(".iv-bar"),
        q;
      b && (q = b.getBoundingClientRect()).height && q.top < 4 && q.bottom <= r.top && (sTop = q.bottom);
      for (let k of [".iv-rail", ".iv-dock"]) {
        let e = document.querySelector(k);
        e && (q = e.getBoundingClientRect()).height && q.width > vw * 0.6 && q.top > vh * 0.5 && q.top >= r.bottom && (sBot = Math.min(sBot, q.top));
        // in the three-places layout the rail is the bar across the top
        e && q.height && q.width > vw * 0.6 && q.top < 4 && q.bottom <= r.top && (sTop = Math.max(sTop, q.bottom));
      }
    }
    let w = Math.min(Math.max(menu.scrollWidth, 200), 320, vw - 16),
      below = sBot - r.bottom - 12,
      above = r.top - sTop - 12,
      want = Math.min(menu.scrollHeight || 300, Math.max(440, vh * 0.72)),
      up = below < want && above > below;
    Object.assign(menu.style, {
      position: "fixed",
      left: `${Math.max(8, Math.min(r.left, vw - w - 8))}px`,
      right: "auto",
      top: up ? "auto" : `${r.bottom + 8}px`,
      bottom: up ? `${vh - r.top + 8}px` : "auto",
      maxHeight: `${Math.max(112, (up ? above : below) - 8)}px`,
    });
    let onScroll = (e) => e.target instanceof Node && !menu.contains(e.target) && (d.open = !1);
    addEventListener("scroll", onScroll, !0);
    addEventListener("resize", onScroll);
    unscroll = () => (removeEventListener("scroll", onScroll, !0), removeEventListener("resize", onScroll));
    const at = menu.querySelector(".is-on") || menu.querySelector("button:not([disabled])");
    if (!at) return;
    // the chosen row is in view when a menu is taller than its room
    menu.scrollTop += at.getBoundingClientRect().bottom + 8 - menu.getBoundingClientRect().bottom;
    at.focus({ preventScroll: !0 });
  });
  menu.addEventListener("keydown", (e) => {
    let b = [...menu.querySelectorAll("button:not([disabled])")],
      i = b.indexOf(document.activeElement),
      m = { ArrowDown: 1, ArrowUp: -1, Home: "a", End: "z" }[e.key];
    if (e.key === "Escape") return (e.preventDefault(), (d.open = !1), d.querySelector("summary").focus());
    if (!m || !b.length) return;
    e.preventDefault();
    i = m === "a" ? 0 : m === "z" ? b.length - 1 : (i + m + b.length) % b.length;
    b[i].focus();
  });
  return d;
}
ivMenu.closeAll = (except) => {
  for (const o of document.querySelectorAll("details.iv-mpop[open]")) (except && o.contains(except)) || (o.open = !1);
};
addEventListener("pointerdown", (e) => ivMenu.closeAll(e.target), !0);
addEventListener("keydown", (e) => e.key === "Escape" && ivMenu.closeAll());
var IV_LABELS = {
  notes: { value: "notes", label: "Notes", hint: "Letter names" },
  degrees: { value: "degrees", label: "Degrees", hint: "Numbers from the home note" },
  both: { value: "both", label: "Both", hint: "Name with its degree" },
  fingers: { value: "fingers", label: "Fingers", hint: "Which finger plays it" },
  blank: { value: "blank", label: "Blank (Recall)", hint: "Plain dots: tap any fret to reveal" },
};
var IV_VIEWS = {
  neck: [
    /* neck first v5: two views of the neck; the sheet is the Boxes tab, the same note is a tap on the whole neck */
    { value: "scale", label: "Whole neck", short: "Neck", hint: "The whole scale and its boxes. Tap a note to hear it" },
    { value: "string", label: "One string", short: "String", hint: "The scale along a single string" },
  ],
  neckHref: { scale: "#/fretboard/shapes", sheet: "#/fretboard/boxes", octaves: "#/fretboard/shapes?box=all", string: "#/fretboard/string", patterns: "#/fretboard/intervals", fingerings: "#/fretboard/boxes?mode=join", build: "#/fretboard/build", compare: "#/fretboard/boxes?mode=join" },
  neckOf: { shapes: "scale", map: "scale", string: "string" },
  chords: [
    { value: "tones", label: "Chord tones", hint: "The chord along the neck, shape by shape" },
    { value: "voices", label: "Voice leading", short: "Voices", hint: "How each note moves to the next chord: every voice, what stays, or the guide tones" },
  ],
  /* neck first v5: Common tones and Guide tones are two ways of reading voice leading, chosen under the neck */
  voicesFocus: [
    { value: "voices", label: "Every voice", title: "Each note of the chord and where it goes" },
    { value: "common", label: "What stays", title: "The notes both chords share, held in place" },
    { value: "guide", label: "Guide tones", title: "The 3rds and 7ths that lead from chord to chord" },
  ],
  chordsHref: { tones: "#/fretboard/chords?cv=tones", voices: "#/fretboard/chords?cv=voices", common: "#/fretboard/common", guide: "#/fretboard/guide" },
};
/* neck first v5: Voice leading reads three ways (every voice, what stays, the guide tones); the same switch sits on
   all three, so they read as one view (the Chords View menu lists Voice leading once) */
function ivVoicesFocus(value) {
  return Ne({
    k: "vl-focus",
    label: "Voice leading",
    size: "is-small",
    value,
    options: IV_VIEWS.voicesFocus,
    onChange: (v) => {
      v !== value && (location.hash = IV_VIEWS.chordsHref[v].slice(1));
    },
  });
}
function ivLabelOpts(keys = ["notes", "degrees", "both", "blank"]) {
  return keys.map((x) => IV_LABELS[x]).filter(Boolean);
}
function ivEnsureFb() {
  if (window.__ivFbLoading || window.IntervalFretboardState) return;
  window.__ivFbLoading = true;
  const sc = document.createElement("script");
  sc.src = new URL("fb.js", document.baseURI).href;
  sc.async = true;
  sc.onload = () => {
    Vi?.syncFb3?.();
    window.dispatchEvent(new Event("iv:fb-ready"));
  };
  document.head.appendChild(sc);
}
function ivEnsureFbRibbon(cb) {
  if (window.IVFbRibbon) return cb && cb(window.IVFbRibbon);
  ivLate("fb-ribbon.js?v=@@HASH:fb-ribbon.js@@", () => !!window.IVFbRibbon).then(() => cb && window.IVFbRibbon && cb(window.IVFbRibbon), () => {});
}
function ivEnsureFbCalliper(cb) {
  if (window.IVFbCalliper) return cb && cb(window.IVFbCalliper);
  ivLate("fb-calliper.js?v=@@HASH:fb-calliper.js@@", () => !!window.IVFbCalliper).then(() => cb && window.IVFbCalliper && cb(window.IVFbCalliper), () => {});
}
function ivEnsureFbExport(cb) {
  if (window.IVFbExport) return cb && cb(window.IVFbExport);
  ivLate("fb-export.js?v=@@HASH:fb-export.js@@", () => !!window.IVFbExport).then(() => cb && window.IVFbExport && cb(window.IVFbExport), () => {});
}
let __ivListenReadout = "";
let inputRequest = 0;
function ivLiveListenActive() {
  try {
    return !!(window.IntervalListen && window.IntervalListen.getState && window.IntervalListen.getState().active);
  } catch {
    return !1;
  }
}
async function ivConnectLiveInput(mode = "mic", fn = null) {
  const request = ++inputRequest;
  ivEnsureFb();
  if (mode === "off" || mode === !1) {
    ivStopLiveListen();
    return !1;
  }
  if (mode !== "mic") return !1;
  if (!window.IntervalListen) {
    await ivLate("listen-worklet.js?v=@@HASH:listen-worklet.js@@", () => !!window.IntervalListen).catch(() => {});
  }
  if (!window.IntervalListen || request !== inputRequest || document.hidden) return !1;
  const ctx = window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx;
  const ok = window.IntervalListen.connect
    ? await window.IntervalListen.connect("mic", ctx, fn)
    : await window.IntervalListen.startMic(ctx, fn, "listen-worklet.js?v=@@HASH:listen-worklet.js@@");
  if (ok) { try { window.IntervalBandV2?.attachListen?.(); } catch {} }
  return ok;
}
function ivStopLiveListen() {
  inputRequest++;
  __ivListenReadout = "";
  try { window.IntervalListen && window.IntervalListen.stop(); } catch {}
}
function ivToggleLiveListen(forceMode) {
  if ((ivLiveListenActive() || window.IntervalListen?.getState?.().status === "starting") && !forceMode) {
    ivStopLiveListen();
    return Promise.resolve(!1);
  }
  const src = forceMode || "mic";
  return (window.IVPAT && window.IVPAT.connectLiveInput ? window.IVPAT.connectLiveInput(src) : ivConnectLiveInput(src));
}
if (typeof window !== "undefined") {
  if (!window.IVPAT) window.IVPAT = { connectLiveInput: (m, fn) => ivConnectLiveInput(m, fn) };
  let __ivListenPlace = location.hash.replace(/^#\/?/, "").split(/[/?]/)[0] || "home";
  const ivSyncDockListenText = () => {
    let text = __ivListenReadout;
    if (!text && ivLiveListenActive() && /^#\/jam(?:$|[/?])/.test(location.hash)) {
      const d = window.IntervalListen?.getDiagnostics?.();
      if (d?.active) {
        const modeLabel = d.deviceLabel || "Audio";
        text = d.lastNoteName ? `Heard ${d.lastNoteName}` : d.onsetsHeard > 0 ? "Rhythm / chords" : `Listening (${modeLabel})`;
      }
    }
    const show = !!(text || ivLiveListenActive());
    document.querySelectorAll('[data-k="dock-listen-status"]').forEach((el) => {
      el.hidden = !show;
      el.textContent = text || (ivLiveListenActive() ? "Listening…" : "");
    });
  };
  window.addEventListener("hashchange", () => {
    const nextPlace = location.hash.replace(/^#\/?/, "").split(/[/?]/)[0] || "home";
    if (nextPlace !== __ivListenPlace) {
      __ivListenPlace = nextPlace;
      ivStopLiveListen();
    }
  });
  window.addEventListener("pagehide", ivStopLiveListen);
  document.addEventListener("visibilitychange", () => { if (document.hidden) ivStopLiveListen(); });
  window.addEventListener("iv:listen-readout", (ev) => {
    __ivListenReadout = (ev && ev.detail && ev.detail.text) || "";
    ivSyncDockListenText();
  });
  window.addEventListener("iv:listen", (ev) => {
    const ty = ev && ev.detail && ev.detail.type;
    if (ty === "state") {
      ivSyncDockListenText();
      try { window.dispatchEvent(new CustomEvent("iv:fb-state")); } catch {}
      try { window.dispatchEvent(new CustomEvent("iv:paint-transport")); } catch {}
    } else if ((ty === "noteOn" || ty === "onset") && /^#\/jam(?:$|[/?])/.test(location.hash)) {
      ivSyncDockListenText();
    }
  });
  document.addEventListener("pointerdown", (ev) => {
    if (!window.IVFbCalliper && (ev.altKey || ev.shiftKey || ev.pointerType === "touch") && ev.target && ev.target.closest && ev.target.closest(".iv-place-fretboard .udf-scroller")) {
      ivEnsureFbCalliper();
    }
  }, { capture: !0, passive: !0 });
}
function ivTransportListenControls() {
  const live = ivLiveListenActive() || window.IntervalListen?.getState?.().status === "starting";
  const input = window.IntervalListen?.getDiagnostics?.().deviceLabel || "audio input";
  const btn = W({
    k: "dock-listen",
    label: live ? "Stop listening" : "Listen",
    icon: "listen",
    kind: "is-quiet is-small iv-dock-listen-btn" + (live ? " is-on" : ""),
    pressed: live,
    title: live
      ? "Stop listening through " + input
      : "Listen through a microphone or audio interface. Choose the device in Playing & input.",
    onClick: () => ivToggleLiveListen(),
  });
  btn.setAttribute("aria-label",(live ? "Stop listening on " : "Listen through ") + input);
  const rd = live
    ? l("span", { class: "iv-dock-listen-readout", "data-k": "dock-listen-status", "aria-live": "polite" }, __ivListenReadout || "Listening…")
    : null;
  return [btn, rd].filter(Boolean);
}
// Shared neck preferences. Audio device selection belongs to Listen.
function ivNeckPrefs() {
  let d = { stringOrder: "tab", warpLine: !0 },
    s = null;
  try {
    s = window.IntervalFretboardState ? window.IntervalFretboardState.get() : IntervalStore.getJSON("interval.fb.v1", null);
  } catch {}
  if (s && typeof s === "object") for (let k of Object.keys(d)) s[k] != null && (d[k] = s[k]);
  return d;
}
function ivSetNeckPrefs(patch, then) {
  let go = () => {
    window.IntervalFretboardState.set(patch);
    then && then();
  };
  if (window.IntervalFretboardState) return go();
  // the fretboard's state script loads on first use
  ivEnsureFb();
  let n = 0,
    t = setInterval(() => (window.IntervalFretboardState ? (clearInterval(t), go()) : ++n > 120 && clearInterval(t)), 50);
}
// neck tools v1: the lenses script (atlas.js) links its lab with the same snapshot
typeof window !== "undefined" && (window.ivFbSnap = () => ivFbSnapParam());
function ivFbSnapParam() {
  if (window.IntervalFretboardState && window.IntervalFretboardState.encode) {
    try {
      const s = window.IntervalFretboardState.encode();
      if (s) return "&fb=" + encodeURIComponent(s);
    } catch {}
  }
  return "";
}
/* neck tools v1 (13 Dec 2026, dev/project/audit/claude-dec13-neckmenu): the unlabelled ⋯ that held about 25 items
   (six groups, four of them repeats of Show, Box display and Listen) becomes one menu with a name, Tools, that
   holds only what that neck can use, in four short groups that never mix kinds:
     Explore          on/off ways of reading the neck (Measure, Compare)      ticks
     This view        the page's own options (a lens's box system, zoom, Describe, Focus, Upright)
     Take this view   compare chords, Jam or the Library                       links
     Share            out of Interval: a link, a picture, a printed sheet     actions
   What moved: overlays live in Show only, box systems and their outlines in Box display only, audio input in Settings
   only (12 Dec), the Listen key stays on the bar. On a wide screen Measure and Compare are keys on the bar (people use
   visible tools about twice as often as hidden ones, NN/g); on a phone they sit first in Tools, and either one shows
   as a key on the bar while it is on, so a mode that changes what a tap does is never on out of sight. */
var IV_SCALE_WORDS = { major: "major", minor: "minor", dorian: "Dorian", mixolydian: "Mixolydian", lydian: "Lydian", phrygian: "Phrygian", locrian: "Locrian", majorPentatonic: "major pentatonic", minorPentatonic: "minor pentatonic", harmonicMinor: "harmonic minor", melodicMinor: "melodic minor" };
var IV_PARALLEL = { major: "minor", minor: "major", dorian: "major", mixolydian: "minor", lydian: "minor", phrygian: "major", locrian: "major", majorPentatonic: "minorPentatonic", minorPentatonic: "majorPentatonic", harmonicMinor: "major", melodicMinor: "major" };
function ivNeckBar(o) {
  const room = window.IVRoom;
  if (!room?.desk || !(o.k === "at-nb" || o.k === "fb-nb")) return ivNeckTools(o);
  room.setNeck("fretboard", ivNeckTools(o, true));
  return l("span", { hidden: true });
}
function ivNeckTools({ k = "nb", view, show, labels, chord, more, extra }, inRoom) {
  const room = window.IVRoom;
  const isFb = k !== "jg-nb",
    // the place's own necks (Neck, Boxes, Chords) carry the fretboard's tools; Intervals and the hosted lenses carry
    // only their own options, Focus, and the Listen key
    isPlace = k === "at-nb" || k === "fb-nb";
  if (isFb || IntervalStore.get("interval.fb.v1")) ivEnsureFb();
  let viewCtrl = !inRoom && view && view.options && view.options.length === 2
      ? Ne({ k: `${k}-view`, label: "View", size: "is-small", value: view.value, options: view.options.map((o) => ({ value: o.value, label: o.label, title: o.hint })), onChange: view.onChange })
      : null,
    slot = (id, name, c) =>
      c && c.options && c.options.length
        ? ivMenu({ k: `${k}-${id}`, label: name, value: c.value, options: c.options, onChange: c.onChange, title: c.title, show: c.show })
        : null,
    m = (more || []).filter(Boolean),
    own = [];
  // the caller's own items: a group with options becomes a titled set of ticks; a toggle says pressed; a {sep} names a group
  let afterGroup = !1;
  for (const g of m)
    if (g.sep) (own.push({ sep: g.sep }), (afterGroup = !1));
    else if (g.options) {
      own.push({ sep: g.label });
      for (const o of g.options) own.push({ ...o, value: `${g.id}=${o.value}`, checked: o.value === g.value, action: () => o.value !== g.value && g.onChange(o.value) });
      afterGroup = !0;
    } else (afterGroup && (own.push({ sep: isFb ? "This view" : "While you play" }), (afterGroup = !1)), own.push({ value: g.id || g.label, label: g.label, hint: g.hint, action: g.onClick, disabled: g.disabled, checked: g.pressed == null ? undefined : !!g.pressed }));
  const fbSt = window.IntervalFretboardState ? window.IntervalFretboardState.get() : { orient: "horizontal", zen: false, compareMode: false };
  const setFb = (patch) => {
    const apply = () => window.IntervalFretboardState && window.IntervalFretboardState.set(patch);
    if (window.IntervalFretboardState) apply();
    else ivEnsureFb(apply);
  };
  const ctxApi = window.interval && window.interval.context;
  const ctxNow = (ctxApi && ctxApi.get && ctxApi.get()) || {};
  const curScale = ctxNow.scale || "major";
  const tonicWord = (() => {
    const t = ctxNow.tonic;
    const L = t && (typeof t.letter === "number" ? "CDEFGAB"[t.letter] : t.letter);
    return L ? L + (t.acc > 0 ? "♯".repeat(t.acc) : t.acc < 0 ? "♭".repeat(-t.acc) : "") : "";
  })();
  const compareOn = !!fbSt.compareMode,
    // Compare flips the key to its parallel scale (same home note) and remembers the one to come back to; the words
    // name both, so the player always knows which one the neck is showing
    baseScale = compareOn ? fbSt.compareBase || IV_PARALLEL[curScale] || "major" : curScale,
    targetScale = compareOn ? curScale : IV_PARALLEL[curScale] || "minor",
    sw = (x) => `${tonicWord} ${IV_SCALE_WORDS[x] || x}`.trim(),
    compareWords = sw(targetScale),
    baseWords = sw(baseScale);
  const flipCompare = () => {
    const run = () => {
      const FS = window.IntervalFretboardState;
      if (!FS) return;
      const cur = FS.get(), nextOn = !cur.compareMode;
      if (nextOn) {
        const target = (cur.compareTarget && cur.compareTarget !== curScale && IV_PARALLEL[cur.compareTarget] != null) ? cur.compareTarget : (IV_PARALLEL[curScale] || "minor");
        FS.set({ compareMode: !0, compareBase: curScale, compareTarget: target });
        try { ctxApi && ctxApi.set && ctxApi.set({ scale: target }, { silent: !0 }); } catch {}
      } else {
        const back = cur.compareBase || IV_PARALLEL[curScale] || "major";
        FS.set({ compareMode: !1 });
        try { ctxApi && ctxApi.set && ctxApi.set({ scale: back }, { silent: !0 }); } catch {}
      }
    };
    if (window.IntervalFretboardState) run();
    else ivEnsureFb(run);
  };
  const calliperOn = !!fbSt.calliper,
    toggleCalliper = () => ivEnsureFbCalliper((cal) => cal && cal.toggle()),
    measureHint = "Tap two notes to read the distance between them." + (matchMedia("(any-pointer: fine)").matches ? " Alt-drag with a mouse." : ""),
    compareHint = compareOn ? `Showing ${compareWords}. Tap to go back to ${baseWords}` : `The same home note in the other mood: ${compareWords}`;
  const opts = [];
  if (isPlace)
    opts.push(
      { sep: "Explore", cls: inRoom ? "" : "is-narrow" },
      { value: "fb-calliper", label: "Measure two notes", hint: measureHint, checked: calliperOn, cls: inRoom ? "" : "is-narrow", action: toggleCalliper },
      { value: "fb-compare", label: compareOn ? `Comparing with ${compareWords}` : `Compare with ${compareWords}`, hint: compareOn ? `Untick to go back to ${baseWords}` : "The same home note in the other mood", checked: compareOn, cls: inRoom ? "" : "is-narrow", action: flipCompare },
    );
  // the page's own options, then the two that are true of every neck view
  const isPhone = typeof window !== "undefined" && window.innerWidth <= 640;
  const viewItems = [
    ...own,
    ...(isFb && afterGroup ? [{ sep: "This view" }] : []),
    ...(isFb && !room?.on ? [{ value: "fb-zen", label: "Focus mode", hint: "Only the neck. Esc brings the page back", checked: !!fbSt.zen, action: () => setFb({ zen: !fbSt.zen }) }] : []),
    ...(isPlace && isPhone ? [{ value: "fb-orient", label: "Upright neck", hint: "The nut at the top, for a phone held upright", checked: fbSt.orient === "vertical", action: () => setFb({ orient: fbSt.orient === "vertical" ? "horizontal" : "vertical" }) }] : []),
  ];
  if (viewItems.length) opts.push(viewItems[0].sep ? viewItems.shift() : { sep: isFb ? "This view" : "Options" }, ...viewItems);
  if (isPlace) {
    opts.push(
      { sep: "Take this view" },
      {
        value: "fb-compare-chords",
        label: "Compare chords",
        hint: "Major and minor on this key’s root",
        action: () => { location.hash = ivTools.compareHere(window.interval.api).href; },
      },
      {
        value: "fb-jam-view",
        label: "Jam over it",
        hint: "A band in this key, with this neck in front",
        action: () => {
          location.hash = ("#/jam?fit=1&from=fretboard" + ivFbSnapParam()).slice(1);
        },
      },
      {
        value: "fb-lib-view",
        label: "Read about it",
        hint: "Related guide",
        action: () => {
          const hh = location.hash || "";
          const rid = /\/common|\/guide/.test(hh) ? "E09" : /\/chords/.test(hh) ? "E03" : /\/modes/.test(hh) ? "LX-MODES" : /\/keys/.test(hh) ? "E07" : "LX-SHAPES";
          location.hash = (`#/library/${rid}?from=fretboard` + ivFbSnapParam()).slice(1);
        },
      },
      ...(room?.on ? [] : [{ sep: "Share" },
      { value: "fb-copy-link", label: "Copy a link", hint: "Opens this neck exactly: key, tuning and what it shows", action: () => ivEnsureFbExport((ex) => ex && ex.copySnapshotLink(window.interval)) },
      { value: "fb-export-svg", label: "Save as a picture", hint: "An SVG file that stays sharp at any size", action: () => ivEnsureFbExport((ex) => ex && ex.exportFolioSvg(window.interval)) },
      { value: "fb-print-svg", label: "Print a study sheet", action: () => ivEnsureFbExport((ex) => ex && ex.printFolioSheet()) }]),
    );
  }
  // Explore as keys: shown on a wide screen; on a phone only while on (CSS: .iv-nbkey.is-wide)
  const keys = isPlace && !inRoom
    ? [
        W({ k: `${k}-key:fb-calliper`, label: calliperOn ? "Measuring" : "Measure", icon: "calliper", kind: `is-quiet is-small iv-nbkey is-wide${calliperOn ? " is-on" : ""}`, pressed: calliperOn, title: calliperOn ? "Measuring: tap two notes. Tap here to stop" : measureHint, onClick: toggleCalliper }),
        W({ k: `${k}-key:fb-compare`, label: compareOn ? "Comparing" : "Compare", kind: `is-quiet is-small iv-nbkey is-wide iv-fb-compare-btn${compareOn ? " is-on" : ""}`, pressed: compareOn, title: compareHint, onClick: flipCompare }),
      ]
    : [];
  // the scale's name follows Comparing on a wide bar; a phone already reads it on the key chip above the neck
  compareOn && keys[1] && keys[1].querySelector(".iv-btn-t")?.append(l("span", { class: "iv-nbkey-x" }, ` · ${compareWords}`));
  const lisBtn = isFb && !inRoom
    ? W({
        k: `${k}-listen`,
        label: ivLiveListenActive() ? "Listening" : "Listen",
        icon: "listen",
        kind: "is-quiet is-small iv-fb-calliper-btn iv-dock-listen-btn" + (ivLiveListenActive() ? " is-on" : ""),
        pressed: ivLiveListenActive(),
        title: "Play your instrument and the neck lights what it hears. Settings, Playing & input, chooses a microphone or audio interface",
        onClick: () => ivToggleLiveListen(),
      })
    : null;
  const lisRead = isFb && !inRoom
    ? l(
        "span",
        {
          class: "iv-dock-listen-readout iv-fb-calliper-btn",
          "data-k": "dock-listen-status",
          "aria-live": "polite",
          hidden: !(__ivListenReadout || ivLiveListenActive()),
        },
        __ivListenReadout || (ivLiveListenActive() ? "Listening…" : ""),
      )
    : null;
  // Keep the local menu distinct from the Tools destination.
  const menuName = isFb ? "Neck tools" : "Options";
  return l(
    "div",
    { class: "iv-neckbar", role: "toolbar", "aria-label": "What the neck shows", "data-k": k },
    viewCtrl || slot("view", "View", view),
    slot("show", "Show", show),
    slot("labels", "Labels", labels),
    slot("chord", "Chord", chord),
    ...(extra || []),
    lisBtn,
    lisRead,
    opts.length ? ivMenu({ k: `${k}-more`, label: menuName, title: menuName, show: "", value: null, options: opts, kind: "is-more is-named", icon: isFb ? null : "sliders" }) : null,
    // after Tools, so Tools never moves when a mode comes on (and the Drone key Compare brings lands beside Compare)
    ...keys,
  );
}
function ivHandoff({ k = "ho", see, read, practice, jam, extra }) {
  let one = (id, verb, x) =>
    x && (x.href || x.onClick)
      ? l(
          "a",
          {
            class: "iv-ho-i",
            href: x.href || "#",
            "data-k": `${k}-${id}`,
            title: x.title || null,
            onclick: x.onClick
              ? (e) => {
                  x.href || e.preventDefault();
                  x.onClick(e);
                }
              : null,
          },
          Be({ see: "fretboard", read: "read", practice: "practice", jam: "jam" }[id]),
          l("span", { class: "iv-ho-v" }, verb),
          l("span", { class: "iv-ho-t" }, x.label),
        )
      : null;
  const tool = practice?.href?.startsWith("#/practice/") ? ivTools.destination(practice.href) : practice;
  let items = [one("see", "See", see), one("read", "Read", read), one("practice", "Explore", tool), one("jam", "Jam", jam), ...(extra || [])].filter(Boolean);
  return items.length ? l("nav", { class: "iv-handoff", "aria-label": "Where to go next" }, items) : null;
}
var IV_HINTS = "interval.hints.v1";
function ivHint(id, text) {
  let seen = {};
  try {
    seen = JSON.parse(IntervalStore.get(IV_HINTS) || "{}") || {};
  } catch (e) {}
  if (!text || seen[id]) return null;
  let p = l(
    "p",
    { class: "iv-hint", "data-k": `hint-${id}` },
    l("span", null, text),
    l(
      "button",
      {
        type: "button",
        class: "iv-hint-x",
        "aria-label": "Got it: hide this tip",
        title: "Got it",
        onclick: () => {
          try {
            let all = JSON.parse(IntervalStore.get(IV_HINTS) || "{}") || {};
            ((all[id] = 1), IntervalStore.set(IV_HINTS, JSON.stringify(all)));
          } catch (e) {}
          p.remove();
        },
      },
      "\u00D7",
    ),
  );
  return p;
}
/* Slice S2: universal Pin button mounted consistently in ivToolHead beside ? across Fretboard, Library, Practice, and Jam */
function ivPinButton() {
  const isPinned = () => {
    try { return !!window.IVStand?.find(window.IVStand.here()); } catch { return !1; }
  };
  let pinned = isPinned();
  const btn = l(
    "button",
    {
      type: "button",
      class: "iv-st-pinbtn",
      "data-k": "stand-pin-here",
      "data-iv-pin-bound": "1",
      "aria-pressed": String(pinned),
      title: pinned ? "Unpin from Home" : "Pin to Home",
      onclick: () => {
        const toggle = (ST) => {
          if (!ST) return;
          const h = ST.here(), cur = ST.find(h);
          if (cur) ST.unpin(cur.id); else ST.pin(h);
          ST.syncPinBtn && ST.syncPinBtn(btn);
        };
        if (window.IVStand) toggle(window.IVStand);
        else if (window.ivStandLoad) window.ivStandLoad().then(toggle, () => {});
      },
    },
    Be("pin"),
    l("span", null, pinned ? "Pinned" : "Pin"),
  );
  return btn;
}
function ivToolHead({ k = "th", title, help, read, kicker, actions, hint, noPin }) {
  let box = help || (read && read.length) ? l("div", { class: "iv-th-help", hidden: !0, id: `${k}-help` }, help ? (Array.isArray(help) ? help : [help]).map((x) => (typeof x === "string" ? l("p", null, x) : x)) : null, read && read.length ? l("p", { class: "iv-th-read" }, read.map((r, i) => l("a", { class: "iv-textlink", href: `#/library/${r.id}`, "data-k": `${k}-read-${i}` }, r.title))) : null) : null,
    q = box
      ? l(
          "button",
          {
            type: "button",
            class: "iv-th-q",
            "aria-expanded": "false",
            "aria-controls": `${k}-help`,
            title: "What is this?",
            "data-k": `${k}-q`,
            onclick: (e) => {
              let b = e.currentTarget,
                o = b.getAttribute("aria-expanded") !== "true";
              b.setAttribute("aria-expanded", String(o));
              box.hidden = !o;
              o && window.ivTermsScan && window.ivTermsScan(box); // terms v1: the help's terms open their cards
            },
          },
          "?",
        )
      : null,
    pinBtn = noPin ? null : ivPinButton();
  return l(
    "header",
    { class: "iv-th" },
    l("div", { class: "iv-th-row" }, l("h2", { class: "iv-h iv-th-title" }, title), q, pinBtn, ...(actions || [])),
    kicker ? l("span", { class: "iv-sr" }, kicker) : null,
    box,
    hint ? ivHint(hint[0], hint[1]) : null,
  );
}
/* iv-nav v1, rule 7: no native selects. Any <select> the app draws (the Jam studio, the partner, figures, the
   slide rule) is shown as a menu key that prints its value; the select stays in the page, visually hidden, as the
   source of truth, so existing code and tests keep reading and setting it. */
function ivSelectMenu(sel) {
  let lab =
      sel.getAttribute("aria-label") ||
      sel.closest("label")?.querySelector(".iv-sr, .udf-sr")?.textContent ||
      sel.title ||
      "",
    opts = [...sel.options].map((o) => ({ value: o.value, label: o.textContent, disabled: o.disabled }));
  return ivMenu({
    k: `sel-${sel.dataset.k || lab.toLowerCase().replace(/\W+/g, "-")}`,
    label: lab.length <= 18 ? lab : null,
    title: lab || null,
    value: sel.value,
    options: opts,
    kind: "is-select",
    onChange: (v) => {
      sel.value = v;
      sel.dispatchEvent(new Event("input", { bubbles: !0 }));
      sel.dispatchEvent(new Event("change", { bubbles: !0 }));
    },
  });
}
function ivUpgradeSelects(root) {
  for (const sel of root.querySelectorAll("select:not(.iv-native-hidden):not([data-iv-native])")) {
    sel.classList.add("iv-native-hidden");
    sel.tabIndex = -1;
    sel.setAttribute("aria-hidden", "true");
    let m = ivSelectMenu(sel);
    sel.after(m);
    sel.__ivMenu = m;
    new MutationObserver(() => {
      let n = ivSelectMenu(sel);
      sel.__ivMenu && sel.__ivMenu.replaceWith(n);
      sel.__ivMenu = n;
    }).observe(sel, { childList: !0, subtree: !0, attributes: !0, attributeFilter: ["disabled"] });
    sel.addEventListener("change", () => {
      let n = ivSelectMenu(sel);
      sel.__ivMenu && sel.__ivMenu.isConnected && sel.__ivMenu.replaceWith(n);
      sel.__ivMenu = n;
    });
  }
}
(() => {
  let q = !1,
    run = () => ((q = !1), ivUpgradeSelects(document)),
    mo = new MutationObserver(() => q || ((q = !0), requestAnimationFrame(run)));
  mo.observe(document.documentElement, { childList: !0, subtree: !0 });
  addEventListener("DOMContentLoaded", run);
})();
function ivLabReady(rule) {
  return ivLate("lab.js?v=@@HASH:lab.js@@", () => !!window.IVLAB).then(() => (rule ? ivLate("sliderule.js?v=@@HASH:sliderule.js@@", () => !!window.IVSR) : null));
}
function ivLazyModes(e) {
  let host = l("div", { class: "iv-lazy-tool" }),
    real = null,
    want = null,
    make = () =>
      window.IVSR && window.IVSR.tool
        ? window.IVSR.tool(e, Object.assign({}, window.IVHost, { l, be, W, Ne, Be, tt, fe, pt, F, hs }), () => Bi(e))
        : Bi(e),
    load = () =>
      ivLabReady(!0)
        .catch(() => {})
        .then(() => {
          if (real) return;
          real = make();
          host.replaceChildren(real.el);
          want && real.route(want);
          real.render();
          requestAnimationFrame(() => real.refit && real.refit());
        });
  return {
    el: host,
    route(q) {
      want = q;
      if (real) return real.route(q);
      host.childElementCount || host.append(l("p", { class: "iv-missing" }, "Opening the Mode ruler\u2026"));
      load();
    },
    render() {
      real && real.render();
    },
    refit() {
      real && real.refit && real.refit();
    },
    resetFromContext() {
      real && real.resetFromContext && real.resetFromContext();
    },
  };
}
function ivCircleReady() {
  return ivLate("circle.js?v=@@HASH:circle.js@@", () => !!window.IVCircle);
}
window.IVCircleLoad = ivCircleReady;
function ivLazyCircle(e) {
  let host = l("div", { class: "iv-lazy-tool" }),
    real = null,
    want = null,
    make = () =>
      window.IVCircle && window.IVCircle.tool
        ? window.IVCircle.tool(e)
        : _i(e),
    load = () =>
      ivLate("circle.js?v=@@HASH:circle.js@@", () => !!window.IVCircle)
        .catch(() => {})
        .then(() => {
          if (real) return;
          real = make();
          host.replaceChildren(real.el);
          want && real.route && real.route(want);
          real.render && real.render();
        });
  return {
    el: host,
    route(q) {
      want = q;
      if (real) return real.route && real.route(q);
      host.childElementCount || host.append(l("p", { class: "iv-missing" }, "Opening the Circle of Fifths\u2026"));
      load();
    },
    render() {
      real && real.render && real.render();
    },
    refit() {
      real && real.refit && real.refit();
    },
    resetFromContext() {
      real && real.resetFromContext && real.resetFromContext();
    },
  };
}
// Home keeps the Stand route and storage IDs so existing links and pins survive.
var ivStandPlace = {
  id: "stand",
  title: "Home",
  icon: "home",
  mount(t) {
    this.host = l("div", { class: "iv-sth", "data-k": "stand-home" });
    t.append(this.host);
  },
  route(path, query) {
    let h = this.host;
    (window.ivStandLoad ? window.ivStandLoad() : Promise.reject(new Error("no stand hook"))).then(
      (S) => {
        if (h.closest("[hidden]")) return;
        S.home(h);
        if (window.interval.api.restoreLibrary(h)) return;
        if (query?.show === "pins") {
          const heading = h.querySelector("#iv-sth-pins");
          if (heading) {
            heading.tabIndex = -1;
            heading.scrollIntoView({block:"start"});
            heading.focus({preventScroll:true});
          } else window.interval.api.receipt({ text:"No pins yet", detail:"Use Pin beside a reading or tool to keep it on Home." });
        }
      },
      () => be(h, l("p", { class: "iv-note", role: "status" }, "Home couldn’t load."),
        W({ k: "home-retry", label: "Try again", onClick: () => this.route() })),
    );
  },
};
// Tools still resolve old addresses and Find entries before the view is loaded.
var Qi = {
  id:"practice", title:"Tools", icon:"tools",
  mount(host, api) { this.host = host; this.api = api; },
  get pair() { return this.tool?.pair; },
  deactivate() { this.tool?.deactivate(); },
  primary() { this.tool?.primary(); },
  route(path, query) {
    if (this.tool) return this.tool.route(path, query);
    const visit = this.visit = {};
    const current = () => visit === this.visit && !this.host.hidden && location.hash.startsWith("#/practice");
    be(this.host, l("div", {class:"iv-lx-wait", "aria-busy":"true"}));
    ivLate("compare.js?v=@@HASH:compare.js@@", () => !!window.IVCompare).then(() => {
      if (!current()) return;
      this.tool = window.IVCompare({l, ne, be, W, Be, F, pt, ivMenu, ivPinButton, ivTools});
      this.host.replaceChildren();
      this.tool.mount(this.host, this.api);
      this.tool.route(path, query);
      this.api.setTitle("practice","Tools");
    }, () => {
      if (current()) be(this.host, l("p", {role:"alert"}, "Tools couldn’t load."),
        W({label:"Try again", onClick:() => this.route(path, query)}));
    });
  },
};
var ta = "interval.jam.v1",
  Al = { x: 0.8, X: 1, o: 0.35 },
  Il = new Set(["major", "lydian", "mixolydian", "majorPentatonic"]),
  Zi = {
    form: "four-chord",
    groove: "IL-RH-STRAIGHT-01",
    countIn: !0,
    hold: !1,
    lead: "key",
    system: "caged",
    posLo: null,
    preview: !1,
    adjust: !0,
    fingers: !1,
    follow: !1,
    custom: null,
  },
  jl = [
    { value: "key", label: "Key", title: "One set of notes for the whole progression" },
    { value: "chord", label: "Chord", title: "The same notes, heard from each chord\u2019s root" },
    { value: "tones", label: "Chord tones", title: "Only the notes of the chord" },
    { value: "pent", label: "Pentatonic", title: "Five notes, no half-step rubs in the key" },
  ],
  El = {
    lydian: "major",
    major: "mixolydian",
    mixolydian: "major",
    dorian: "minor",
    minor: "dorian",
    phrygian: "minor",
    locrian: "phrygian",
  },
  ea = {
    "\u266D2": "m2",
    2: "M2",
    "\u266D3": "m3",
    3: "M3",
    4: "P4",
    "\u266F4": "A4",
    "\u266D5": "d5",
    5: "P5",
    "\u266D6": "m6",
    6: "M6",
    "\u266D7": "m7",
    7: "M7",
  };
// The playable cue (12 Dec 2026): what a hand does to get from one chord to the next, in a player's words.
// "F and C stay put. A sinks to A♭, and the chord darkens." (the voice canon, 12 Dec 2026). Common tones stay; each note that leaves goes to the nearest note that arrives.
// Pure and dependency-free so dev/tests/harmony_cues.mjs can run it in Node against dev/tests/fixtures/harmony-cues.json.
// A tone is { pc: 0..11, sp: "the name to print" }, root first. The caller chooses the spelling.
function ivChangeCue(from, to) {
  const mod = (n) => ((n % 12) + 12) % 12;
  const step = (a, b) => mod(b - a + 6) - 6; // -6..5: the short way round, a tritone falls
  const fromPcs = new Set(from.map((t) => t.pc));
  const toPcs = new Set(to.map((t) => t.pc));
  const keep = from.filter((t) => toPcs.has(t.pc));
  const leave = from.filter((t) => !toPcs.has(t.pc));
  const arrive = to.filter((t) => !fromPcs.has(t.pc));
  // Pair the smaller group into the larger: least total travel, then the smallest largest step, then the first found.
  const swap = leave.length > arrive.length;
  const small = swap ? arrive : leave;
  const large = swap ? leave : arrive;
  let best = null;
  const used = new Array(large.length).fill(false);
  const pick = [];
  const walk = (i) => {
    if (i === small.length) {
      let sum = 0;
      let max = 0;
      for (let k = 0; k < small.length; k++) {
        const a = swap ? large[pick[k]] : small[k];
        const b = swap ? small[k] : large[pick[k]];
        const d = Math.abs(step(a.pc, b.pc));
        sum += d;
        if (d > max) max = d;
      }
      if (!best || sum < best.sum || (sum === best.sum && max < best.max)) best = { sum, max, pick: pick.slice() };
      return;
    }
    for (let j = 0; j < large.length; j++) {
      if (used[j]) continue;
      used[j] = true;
      pick[i] = j;
      walk(i + 1);
      used[j] = false;
    }
  };
  walk(0);
  const moves = [];
  const taken = new Set();
  if (best)
    for (let k = 0; k < small.length; k++) {
      const a = swap ? large[best.pick[k]] : small[k];
      const b = swap ? small[k] : large[best.pick[k]];
      taken.add(best.pick[k]);
      moves.push({ from: a, to: b, semis: step(a.pc, b.pc) });
    }
  moves.sort((x, y) => from.indexOf(x.from) - from.indexOf(y.from));
  const spare = large.filter((_, j) => !taken.has(j));
  const third = (c) => mod(c[1].pc - c[0].pc);
  const flip =
    from.length === 3 && to.length === 3 && from[0].pc === to[0].pc && from[2].pc === to[2].pc && moves.length === 1 && moves[0].from === from[1] && ((third(from) === 4 && third(to) === 3) || (third(from) === 3 && third(to) === 4))
      ? moves[0].semis
      : 0;
  return { keep, moves, add: swap ? [] : spare, drop: swap ? spare : [], flip };
}

// The cue as sentences. Notes are printed through `show` (the app passes its accidental formatter).
function ivChangeCueText(cue, show = (s) => s) {
  const list = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a[a.length - 1]}`);
  const name = (t) => show(t.sp);
  const size = ["", "a half step", "a whole step", "a minor third", "a major third", "a fourth", "a tritone"];
  const out = [];
  const { keep, moves, add, drop } = cue;
  if (keep.length) out.push(`${list(keep.map(name))} ${keep.length > 1 ? "stay" : "stays"} put.`);
  const together = !keep.length && !add.length && !drop.length && moves.length > 1 && moves.every((m) => m.semis === moves[0].semis);
  // Same root, the third moving one fret: major to minor darkens, minor to major brightens. Triads only.
  const flip = cue.flip ? (cue.flip < 0 ? ", and the chord darkens" : ", and the chord brightens") : "";
  if (together) out.push(`Every note ${moves[0].semis < 0 ? "sinks" : "climbs"} ${size[Math.abs(moves[0].semis)]}.`);
  // Several notes going the same way share one verb: "C and E sink to B and D."
  else if (moves.length > 1 && moves.every((m) => m.semis < 0 === moves[0].semis < 0))
    out.push(`${list(moves.map((m) => name(m.from)))} ${moves[0].semis < 0 ? "sink" : "climb"} to ${list(moves.map((m) => name(m.to)))}.`);
  else if (moves.length) out.push(`${list(moves.map((m) => `${name(m.from)} ${m.semis < 0 ? "sinks" : "climbs"} to ${name(m.to)}`))}${flip}.`);
  if (add.length) out.push(`Add ${list(add.map(name))}.`);
  if (!moves.length && !add.length && drop.length) out.push(`Let ${list(drop.map(name))} go.`);
  return out.join(" ");
}
function Nl() {
  try {
    return { ...Zi, ...JSON.parse(IntervalStore.get(ta) || "{}") };
  } catch {
    return { ...Zi };
  }
}
var fo = (t, e) => (t.scale ? t.scale === e : (t.mode === "major") === Il.has(e)),
  na = {
    id: "jam",
    title: "Jam",
    icon: "jam",
    mount(t, e) {
      // Write and Band open at once: their editors arrive while the player looks at the first chord.
      setTimeout(() => (window.requestIdleCallback || setTimeout)(() => ivPlaceStyles("studio")), 900);
      e.room.closeJam = () => this.dropPanel();
      ((this.api = e),
        (this.st = Nl()),
        (window.IntervalBand || !this.st.engine) && (this.st.engine = "band"),
        (this.lib = { q: "", genre: null, rarity: null, all: !1 }),
        (this.pos = { bar: -1, step: -1, chord: 0 }),
        (this.lookahead = !1),
        (this.view = l("div", { class: "iv-page iv-jam" })),
        (this.view.__jam = this),
        (window.IVJam = { snapshot: () => this.snapshot(), restore: (s) => this.restoreSnapshot(s), openPin: (s,c) => this.openPin(s,c) }),
        t.appendChild(this.view),
        (this.boardHost = l("div", { class: "iv-jam-neck" })),
        (this.gridHost = l("div", { class: "iv-jam-grid" })),
        (this.bandHost = l("div", { class: "ivb-band" })),
        (this.libHost = l("div", { class: "ivb-lib" })),
        (this.rhythmHost = l("div", { class: "ivr-host" })),
        (this.chordsHost = l("div", { class: "ivj-chords" })),
        (this.rlibHost = l("div", { class: "ivj-rlib" })),
        (this.undoLog = []),
        (this.browserUndo = []),
        this.restoreHandoffUndo(),
        (this.songSec = this.st.songSec || 0),
        this.restoreSelection(this.st.selection),
        (this.songUndo = []),
        (this.rhythm = null),
        (this.board = null),
        e.context.subscribe((n) => {
          if (n?.kind === "prefs") {
            if (n.keys && !n.keys.some((k) => k === "spacing" || k === "theme" || k === "text")) return;
            this.boardFitted = !1;
          }
          let o = e.context.get();
          if (this.jamShown() && !this.selectingSong && n?.kind !== "prefs" && this.songMode() && !window.IntervalBand.barIssue(this.song())) {
            let S = this.song(),
              id = window.IntervalBand.songId,
              m = this.modeOf(o.scale),
              k = window.IntervalBand.prefs;
            // jam v2: a key change carries the song to the new tonic; it keeps the mode its chords live in unless the
            // new mode fits them as well (Synthwave set to "C major" is i – ♭VI – ♭III – ♭VII: C minor)
            // jam link key v1: a Library link names its own key and then replaces the chords, so the chords on
            // screen at that moment have no say (it used to leave a minor link reading in major)
            if (!this.linkKey && m !== S.key.mode && S.keyChosen !== m && this.fitOf(S, m) < this.fitOf(S, S.key.mode)) {
              let keep = S.key.mode,
                want = o.scale,
                wantName = fe(o.tonic, want).name();
              m = keep;
              this.jamShown() &&
                requestAnimationFrame(() => {
                  this.api.context.set({ scale: this.scaleOf(keep) }, { why: `${S.title}\u2019s chords are in ${keep}`, silent: !0 });
                  this.api.receipt({
                    text: `${S.title} stays in ${this.key().name()}`,
                    detail: `Its chords live there. Undo reads them in ${wantName}.`,
                    undo: () => {
                      let T = this.song();
                      T && window.IntervalBand.saveSong(window.IntervalBand.songId, { ...T, keyChosen: this.modeOf(want) });
                      this.api.context.set({ scale: want }, { why: "undo", silent: !0 });
                    },
                  });
                });
            }
            let M = `${o.meter.n}/${o.meter.d}`;
            window.IntervalBand.METERS[M] || (M = S.meter);
            (S.key.mode !== m ||
              S.tempo !== o.tempo ||
              S.style !== k.style ||
              S.meter !== M ||
              JSON.stringify(window.IntervalBand.ivTonic(S.key.tonic)) !==
                JSON.stringify({ letter: o.tonic.letter, acc: o.tonic.acc || 0 })) &&
              (S.meter !== M && this.beatFits(M) === !1 && window.IntervalBand.useBeat(null),
              window.IntervalBand.saveSong(id, {
                ...S,
                key: { tonic: this.tonicName(o.tonic), mode: m },
                tempo: o.tempo,
                style: k.style,
                meter: M,
              }),
              (this._sfSig = null));
          }
          (this.bandOn() &&
            n?.kind !== "prefs" &&
            window.IntervalBand.updateLoop({ tonic: o.tonic, scale: o.scale, tempo: o.tempo, meter: o.meter }),
            this.render());
        }),
        e.audio.onTransport((n) => {
          !n.playing &&
            this.playing &&
            ((this.playing = !1),
            !this.bandStarting && this.jamShown() && this.api.announce("Band stopped"),
            (this.lookahead = !1),
            (this.pos = { bar: -1, step: -1, chord: this.pos.chord }),
            this.render());
        }),
        matchMedia("(max-width: 700px)").addEventListener?.("change", () => ((this.boardFitted = !1), this.render())),
        matchMedia("(max-width: 640px)").addEventListener?.("change", () => this.view?.isConnected && ((this.boardFitted = !1), this.render())),
        ["(forced-colors: active)", "(max-height: 705px)"].forEach(q =>
          matchMedia(q).addEventListener?.("change", () => this.view?.isConnected && this.phoneStage() && this.render())),
        matchMedia("(orientation: landscape) and (max-height: 520px)").addEventListener?.("change", () => this.view?.isConnected && this.render()),
        // A link can open over Jam itself. Back may restore the same hash,
        // so distinguish the preview entry from a dialog above it.
        addEventListener("popstate", event => {
          if (this.pending?.entry && event.state?.ivPreset !== this.pending.entry) this.cancelPreview();
        }),
        addEventListener("hashchange", () => {
          if (this.pending?.listening && !/^#\/jam(?:$|[/?])/.test(location.hash)) {
            this.pending.listening = false;
            window.IntervalBand.stop();
          }
          if (this.pending?.guided && !/^#\/jam(?:$|[/?])/.test(location.hash)) this.cancelPreview();
        }),
        addEventListener("iv:listen", (ev) => {
          if (ev?.detail?.type !== "state" || !this.jamShown()) return;
          const active = !!ivLiveListenActive();
          const btn = this.view?.querySelector("[data-k=jam-response]");
          btn?.toggleAttribute("data-listening", active);
          const state = this.responseState();
          // Listen in the dock also works partway through a Classic pass.
          // Its original score cannot supply live replies.
          if (active && state?.fullBand === false && !window.IntervalBandV2 && this.playing) {
            const band = window.IntervalBand, tr = band.transport, song = tr.song;
            band.ensureBandV2().then(engine => {
              if (engine && tr.playing && tr.song === song && tr.opts?.response?.duet && tr.arr?.engine !== "v2")
                tr.update(song);
            }, () => {});
          }
          if (active && state && !state.paint && !this.pending) {
            this.loadResponse().then(() => {
              if (this.jamShown() && state === this.responseState() && state.button?.isConnected) {
                window.IVBandResponse.bindState(this, state);
              }
            }, () => {});
          } else if (state?.paint) {
            state.paint((this.playing || this.pending?.listening) && window.IntervalBand?.position?.());
          }
        }),
        document.addEventListener("pointerdown", (n) => {
          this.view
            .querySelectorAll("details.ivj-pop[open]")
            .forEach(
              (o) =>
                o.contains(n.target) || ((o.open = !1), o.classList.contains("ivj-song") && (this.songMenuOpen = !1)),
            );
        }),
        this.view.addEventListener("keydown", (n) => {
          let o = n.key === "Escape" && n.target.closest?.("details.ivj-pop[open]");
          o && (n.stopPropagation(), (o.open = !1), o.querySelector("summary")?.focus());
        }),
        window.IntervalBand?.subscribe(() => {
          let n = window.IntervalBand;
          if (n.writeConflict !== this.lastConflict) {
            this.lastConflict = n.writeConflict;
            if (this.jamShown()) this.render();
          }
          if (n.unsavedSong && !this.view.querySelector(".ivj-unsaved") && this.jamShown()) this.render();
          if (this.playing && this.st.engine === "band" && !n.looping && e.audio.isExternal?.()) e.audio.stopAll();
          // Sample loading, the first scheduled batch and adoption all emit.
          // Keep Cancel under the pointer while the status changes.
          if (this.bandStarting) {
            const button = this.startButton, label = this.startLabel();
            if (button?.isConnected && button.getAttribute("aria-description") !== label) {
              button.querySelector(".iv-btn-t").textContent = label;
              button.setAttribute("aria-description", label);
            }
          }
          if (this.bandHost.isConnected) this.renderBand();
        }),
        window.IntervalBand?.recorder?.subscribe(() => {
          this.api.paintTransport?.();
        }),
        this.render());
    },
    save() {
      try {
        this.st.selection = this.selection();
        IntervalStore.set(ta, JSON.stringify(this.st));
      } catch {}
    },
    selection() {
      return { id: window.IntervalBand?.songId, chord: this.pos.chord, start: this.startAt || 0, cell: this.songCell || null };
    },
    restoreSelection(s) {
      if (!s || !this.song() || s.id !== window.IntervalBand.songId) return;
      let cells = this.cells();
      this.pos.chord = cells[s.chord] ? s.chord : 0;
      this.startAt = cells[s.start] ? s.start : 0;
      this.songCell = this.cellIndex(s.cell) >= 0 ? s.cell : null;
    },
    set(t) {
      (Object.assign(this.st, t), this.save(), this.render());
    },
    // ── the band: is it here, and is it the one playing ──
    hasBand() {
      return !!window.IntervalBand && this.st.engine === "band";
    },
    bandOn() {
      return (
        this.playing && this.st.engine === "band" && !!window.IntervalBand?.looping && !window.IntervalBand.previewing
      );
    },
    findForm(t) {
      if (t === "custom") return this.st.custom || null;
      if (typeof t == "string" && t.startsWith("lib:") && window.IntervalBand) {
        let e = window.IntervalBand.progById(t.slice(4));
        return e ? window.IntervalBand.ivForm(e) : null;
      }
      return At.find((e) => e.id === t) || null;
    },
    form() {
      return (
        (this.songMode() && this.sectionForm(this.songSec)) ||
        this.findForm(this.st.form) ||
        At.find((t) => t.id === "four-chord") ||
        At[0]
      );
    },
    // ── songs: the Jam plays a loop or a song; a song is sections, each a form the neck follows ──
    songMode() {
      return this.hasBand() && !!this.song();
    },
    song() {
      let t = window.IntervalBand;
      return t && t.songId ? t.songs[t.songId] || null : null;
    },
    modeOf(t) {
      return { majorPentatonic: "major", minorPentatonic: "minor" }[t] || t;
    },
    scaleOf(t) {
      return ve[t] ? t : /minor/i.test(t) ? "minor" : "major";
    },
    tonicName(t) {
      return F(t).replace("♭", "b").replace("♯", "#");
    },
    sectionForm(t) {
      let e = this.song();
      if (!e || !e.sections.length) return null;
      let n = Math.max(0, Math.min(e.sections.length - 1, t | 0)),
        o = e.sections[n],
        s = this.api.context.get(),
        i = JSON.stringify([n, o.name, o.chords, o.bars, s.scale]);
      if (this._sfSig === i) return this._sf;
      let a = window.IntervalBand.sectionTokens(o),
        r = window.IntervalBand.ivForm({
          id: "song",
          name: o.name,
          roman: a.join(" "),
          mode: this.modeOf(s.scale),
          why: "",
          style: window.IntervalBand.prefs.style,
          tempo: s.tempo,
        });
      return (
        (r.id = "song"),
        (r.section = n),
        (r.scale = void 0),
        (r.lib = null),
        (this._sfSig = i),
        (this._sf = r),
        r
      );
    },
    // a form as the band's bar tokens ("ii7,V7" when a bar changes twice)
    formBars(t) {
      let e = t.full || t.bars.map((r) => window.IntervalBand.rnToken(r)),
        n = t.dur || t.bars.map(() => 1),
        o = [],
        s = [],
        i = 0;
      return (
        e.forEach((r, c) => {
          (s.push(r), (i += n[c]), i >= 0.999 && (o.push(s.join(",")), (s = []), (i = 0)));
        }),
        s.length && o.push(s.join(",")),
        o
      );
    },
    refuseBar(song, target) {
      const B = window.IntervalBand;
      const issue = B?.barIssue(song) || (target && B?.barIssue(B.songs[target]));
      if (!issue) return false;
      this.api.receipt({ text: "Your song is unchanged", detail: issue });
      return true;
    },
    editSong(t, e, nextPass = false) {
      let n = window.IntervalBand,
        o = n.songId,
        s = this.song();
      if (!s) return;
      let i = structuredClone(s);
      t(i);
      if (this.refuseBar(i, o)) return false;
      // Only reverse the fields touched by this edit. Key, tempo, mixer and
      // meter can move independently while a chord edit waits on the stack.
      const fields = [...new Set([...Object.keys(s), ...Object.keys(i)])]
        .filter(k => JSON.stringify(s[k]) !== JSON.stringify(i[k]));
      const before = JSON.stringify({ id: o, s, fields, sec: this.songSec, nextPass });
      (this.songUndo.push(before),
        this.songUndo.length > 60 && this.songUndo.shift());
      (this.undoLog.push("song"),
        this.undoLog.length > 120 && this.undoLog.shift(),
        (i.edited = !0),
        n.saveSong(o, i),
        this.save(),
        (this._sfSig = null),
        this.songPlaying() && n.updateLoop({ song: i }, nextPass),
        e && this.api.announce(e),
        this.render());
    },
    undoSong() {
      let t = this.songUndo.pop();
      if (!t) return;
      let { id, s: prior, fields, sec: n, nextPass } = JSON.parse(t);
      if (id !== window.IntervalBand.songId) return;
      const e = structuredClone(this.song());
      for (const k of [...fields, "edited"]) {
        if (k in prior) e[k] = prior[k];
        else delete e[k];
      }
      if (fields.includes("meter") || fields.includes("key") || fields.includes("tempo")) {
        const [num, den] = e.meter.split("/").map(Number);
        this.selectingSong = true;
        try {
          this.api.context.set({ tonic: window.IntervalBand.ivTonic(e.key.tonic), scale: this.scaleOf(e.key.mode),
            meter: { n: num, d: den }, tempo: e.tempo }, { why: "undo", silent: true });
        } finally { this.selectingSong = false; }
      }
      (window.IntervalBand.saveSong(id, e),
        (this._sfSig = null),
        (this.songSec = this.st.songSec = Math.min(n | 0, e.sections.length - 1)),
        (this.songCell = null),
        this.songPlaying() && window.IntervalBand.updateLoop({ song: e }, nextPass),
        this.api.announce("Undone"),
        this.render());
    },
    songPlaying() {
      return this.playing && !!window.IntervalBand?.songPlaying;
    },
    openSong(t, { quiet: e = !1, restoring = false } = {}) {
      if (this.refuseBar(IntervalStore.getJSON("interval.band.v1")?.songs?.[t], t)) return false;
      this.cancelPreview();
      let n = window.IntervalBand,
        P = this.song();
      if (!restoring && P && n.songId !== t && !n.barIssue(P) && (P.beatId || null) !== (n.prefs.beatId || null))
        n.saveSong(n.songId, { ...P, beatId: n.prefs.beatId || null });
      if (!n.useSong(t)) {
        this.api.receipt({ text: "Track unavailable", detail: "It may have been removed in another tab." });
        return false;
      }
      (this.playing && this.api.audio.stopAll(),
        (this.songUndo = []),
        (this._sfSig = null),
        (this.songSec = 0),
        (this.pos.chord = 0),
        (this.startAt = 0),
        (this.st.songSec = 0),
        (this.songCell = null));
      let o = restoring ? n.songs[t] : this.healKey(n.songs[t], t),
        s = this.api.context.get(),
        i = n.ivTonic(o.key.tonic),
        a = this.scaleOf(o.key.mode);
      (this.st.repeat !== "chord" && (this.st.repeat = o.sections.length > 1 ? "song" : "section"), this.save());
      let M = (o.meter || "4/4").split("/").map(Number);
      o.style && o.style !== n.prefs.style && n.applyStyle(o.style);
      n.usePlayers(o.band);
      n.useBeat(o.beatId && n.prefs.beats[o.beatId] ? o.beatId : null);
      this.rhythm?.update();
      if (i.letter !== s.tonic.letter ||
        (i.acc || 0) !== (s.tonic.acc || 0) ||
        a !== s.scale ||
        o.tempo !== s.tempo ||
        M[0] !== s.meter.n ||
        M[1] !== s.meter.d) {
        this.selectingSong = true;
        try {
          this.api.context.set(
            { tonic: i, scale: a, tempo: o.tempo, meter: { n: M[0], d: M[1] } },
            { why: `${o.title} is in ${o.key.tonic} ${a === "major" || a === "minor" ? a : ve[a].name}` },
          );
        } finally {
          this.selectingSong = false;
        }
      } else {
        this.render();
      }
      e || this.api.announce(`${o.title}: ${o.sections.length} sections`);
    },
    selectSection(t) {
      ((this.songSec = t),
        (this.st.songSec = t),
        (this.songCell = null),
        (this.pos.chord = 0),
        (this.startAt = 0),
        this.save(),
        this.playing && this.songMode() ? this.start() : this.render());
    },
    // Preview and Apply use the same bar count, repeats and split chords.
    sectionChanges(song, form, completeLoops = false) {
      const section = song.sections[this.secIdx()];
      const tokens = this.formBars(form);
      let bars = song.sections.length === 1 ? tokens.length : Math.max(section.bars, tokens.length);
      if (completeLoops) {
        const copies = Math.min(Math.round(bars / tokens.length), Math.floor(32 / tokens.length));
        bars = Math.max(1, copies) * tokens.length;
      }
      const chords = Array.from({ length: Math.min(32, bars) }, (_, i) =>
        tokens[i % tokens.length].split(",").map(token => window.IntervalBand.chordOf(token)));
      return { bars: chords.length, chords };
    },
    // a progression picked while writing a song goes into the section you are on
    fillSection(t, opts = {}) {
      let e = this.song();
      if (!e) return;
      let n = Math.min(this.songSec, e.sections.length - 1),
        o = e.sections[n],
        changes = this.sectionChanges(e, t, opts.completeLoops);
      let c = e.sections.length === 1,
        u = c && this.prevFormName && e.title === this.prevFormName;
      if (this.editSong(
        (a) => {
          let r = a.sections[n];
          Object.assign(r, changes);
          if (u) a.title = t.name;
        },
        opts.quiet ? null : c ? `Playing ${t.name}` : `${o.name} now plays ${t.name}`,
      ) === false) return;
      ((this.songCell = null), (this.pos.chord = 0), (this.startAt = 0));
      if (!opts.quiet) {
        this.api.receipt({
          text: c ? t.name : `${o.name}: ${t.name}`,
          detail: c ? "Tap any chord to change it, or add a section to make a song" : "Tap any chord to change it",
          undo: () => this.undoSong(),
        });
      }
    },
    // F-064 / A01: snapshot & restore the complete Jam state (song, context, rig, arc, spice, prefs) for Stand pins, checkpoints, and coherent Undo
    snapshot() {
      let n = window.IntervalBand,
        s = this.song(),
        c = this.api && this.api.context ? this.api.context.get() : {};
      return {
        form: this.st.form,
        custom: this.st.custom ? JSON.parse(JSON.stringify(this.st.custom)) : null,
        groove: this.st.groove || null,
        songId: n && n.songId ? n.songId : null,
        song: s ? JSON.parse(JSON.stringify(s)) : null,
        response: this.responseRecord(this.responseState(true)),
        songSec: this.songSec || 0,
        songCell: this.songCell ? JSON.parse(JSON.stringify(this.songCell)) : null,
        selection: this.selection(),
        mix: n?.prefs ? structuredClone({ players: n.prefs.players, room: n.prefs.room,
          energy: n.prefs.energy, bleed: n.prefs.bleed, beatId: n.prefs.beatId,
          beat: n.prefs.beats?.[n.prefs.beatId] || null }) : null,
        style: n && n.prefs ? n.prefs.style : null,
        rig: n && n.prefs ? n.prefs.rig || null : null,
        arc: n && typeof n.getArc === "function" ? n.getArc() : null,
        spice: n && typeof n.getSpice === "function" ? n.getSpice() : null,
        tempo: c.tempo || null,
        ctx: c && c.tonic ? JSON.parse(JSON.stringify({ tonic: c.tonic, scale: c.scale, meter: c.meter, tempo: c.tempo })) : null,
        returnTo: this.st.returnTo || null,
        returnVariant: this.st.returnVariant || null,
        lead: this.st.lead,
        hold: !!this.st.hold,
        adjust: this.st.adjust,
        follow: this.st.follow,
        repeat: this.st.repeat,
        repeatTouched: !!this.st.repeatTouched,
      };
    },
    openPin(snap, setup) {
      if (!this.jamShown() || this.pending) return;
      if (!snap?.song) return this.restoreSnapshot(snap);
      const B = window.IntervalBand, id = snap.songId;
      const disk = IntervalStore.getJSON("interval.band.v1"), saved = disk?.songs?.[id];
      const current = B.unsavedSong?.id === id ? B.unsavedSong.song : saved;
      if (this.refuseBar(current)) return;
      const same = id === B.songId && JSON.stringify(current) === JSON.stringify(this.song());
      const changed = JSON.stringify(current) !== JSON.stringify(snap.song) ||
        (snap.mix?.beat && JSON.stringify(disk?.beats?.[snap.mix.beatId]) !== JSON.stringify(snap.mix.beat));
      this.pinCopy = changed ? snap : null;
      if (!current) return this.render();
      if (!same) {
        if (!this.restoreSnapshot(snap, { selectOnly: true })) return;
      } else {
        // A pin is navigation. Keep the live session and its edit history.
        if (!this.playing && !changed) {
          if (snap.response) this.restoreResponse(snap.response);
          this.songSec = this.st.songSec = snap.songSec || 0;
          this.restoreSelection(snap.selection);
          this.save();
        }
        this.render();
      }
      // The live song owns its key and tempo. Restore only the instrument
      // from the pin, and never treat that navigation as a song edit.
      if (!this.playing && setup?.instrument) {
        const {instrument,tuning,capo,hand} = setup;
        this.selectingSong = true;
        try { this.api.context.set({instrument,tuning,capo,hand}, {silent:true}); }
        finally { this.selectingSong = false; }
      }
    },
    loadTrackBrowser() {
      return ivLate("track-browser.js?v=@@HASH:track-browser.js@@", () => !!window.IntervalTrackBrowser);
    },
    async openVersion(snap, options) {
      if (!window.IntervalTrackBrowser) {
        try { await this.loadTrackBrowser(); }
        catch {
          this.api.receipt({text:"Versions unavailable. Try again."});
          return false;
        }
      }
      if (options?.current && !options.current()) return false;
      return window.IntervalTrackBrowser.openVersion(this, snap, options);
    },
    restoreSnapshot(snap, opts = {}) {
      this.selectingSong = true;
      try { return this.applySnapshot(snap, opts); }
      finally { this.selectingSong = false; }
    },
    applySnapshot(snap, { selectOnly = false } = {}) {
      if (!snap || !this.api) return false;
      if (this.refuseBar(snap.song, snap.songId)) return false;
      let n = window.IntervalBand;
      if (selectOnly && snap.song && !n.songs[snap.songId]) return false;
      this.playing && this.api.audio.stopAll();
      if (snap.form) this.st.form = snap.form;
      if (snap.custom !== undefined) this.st.custom = snap.custom ? JSON.parse(JSON.stringify(snap.custom)) : null;
      if (snap.groove !== undefined) this.st.groove = snap.groove;
      if (snap.returnTo !== undefined) this.st.returnTo = snap.returnTo;
      if (snap.returnVariant !== undefined) this.st.returnVariant = snap.returnVariant;
      if (snap.lead !== undefined) this.st.lead = snap.lead;
      if (snap.hold !== undefined) this.st.hold = !!snap.hold;
      if (snap.adjust !== undefined) this.st.adjust = snap.adjust;
      if (snap.follow !== undefined) this.st.follow = snap.follow;
      if (snap.repeatTouched !== undefined) this.st.repeatTouched = !!snap.repeatTouched;
      if (snap.song && n) {
        let sid = snap.songId || "pinned-" + Date.now().toString(36);
        let cloned = JSON.parse(JSON.stringify(snap.song));
        if (!selectOnly) n.saveSong(sid, cloned);
        if (this.openSong(sid, { quiet: !0, restoring: true }) === false) return false;
        if (selectOnly && JSON.stringify(n.songs[sid]) !== JSON.stringify(cloned)) {
          // The original was changed elsewhere. Its live setup wins too.
          this.render();
          return true;
        }
        if (typeof snap.songSec === "number" && snap.songSec >= 0 && snap.songSec < (cloned.sections?.length || 1)) {
          this.songSec = this.st.songSec = snap.songSec;
        }
        if (snap.songCell !== undefined) this.songCell = snap.songCell ? JSON.parse(JSON.stringify(snap.songCell)) : null;
      } else {
        if (n && n.songId) n.useSong(null);
      }
      if (snap.style && n && n.prefs && snap.style !== n.prefs.style) {
        try { n.applyStyle(snap.style); } catch {}
      }
      if (snap.repeat !== undefined) this.st.repeat = snap.repeat;
      if (snap.mix && n) {
        const { players, room, energy, bleed, beatId } = snap.mix;
        n.setPrefs({ players: structuredClone(players), room, energy, bleed, beatId }, { restoring: true });
      }
      if (snap.rig !== undefined && n && typeof n.setRig === "function") {
        try { n.setRig(snap.rig); } catch {}
      }
      if (snap.arc && n && typeof n.setArc === "function") {
        try { n.setArc(snap.arc); } catch {}
      }
      if (snap.spice != null && n && typeof n.setSpice === "function") {
        try { n.setSpice(snap.spice); } catch {}
      }
      this.restoreResponse(snap.response ?? snap.song?.jamResponse);
      this.pos.chord = 0;
      this.startAt = 0;
      this.restoreSelection(snap.selection);
      this.save();
      // openSong already synchronized a selected song's key, meter and tempo.
      const restoreContext = !selectOnly || !snap.song;
      if (restoreContext && snap.ctx) {
        this.linkKey = !0;
        try {
          this.api.context.set(
            { tonic: snap.ctx.tonic, scale: snap.ctx.scale, meter: snap.ctx.meter, tempo: snap.ctx.tempo },
            { why: "undo", silent: !0 },
          );
        } catch {}
        this.linkKey = !1;
      } else if (restoreContext && snap.tempo && this.api.context.get().tempo !== snap.tempo) {
        this.api.context.set({ tempo: snap.tempo }, { why: "undo", silent: !0 });
      }
      this.render();
      return true;
    },
    groove() {
      return An.find((t) => t.id === this.st.groove) || An[0];
    },
    key() {
      let t = this.api.context.get();
      return fe(t.tonic, t.scale);
    },
    // Keep the simplified numeral for the scale reader. The neck and the
    // audition need the same full chord as the arranger, including slash bass.
    readChord(token, numeral, ctx) {
      const base = as(numeral, ctx.tonic), band = window.IntervalBand;
      if (!token || !band) return base;
      const theory = band.mods.theory, chord = band.chordOf(token);
      if (!chord || !theory.QUALITIES[chord.q]) return base;
      const key = { tonic: band.tonicName(ctx.tonic), mode: this.modeOf(ctx.scale) };
      const pcs = theory.chordPcs(chord, key), symbol = theory.chordName(chord, key);
      const roles = { 0: "R", 2: "2", 3: "3", 4: "3", 5: "4", 6: "5", 7: "5", 8: "♯5",
        9: chord.q === "dim7" ? "7" : "6", 10: "7", 11: "7", 13: "9", 14: "9", 15: "9", 17: "11", 18: "11", 21: "13" };
      const tones = theory.QUALITIES[chord.q].iv.map((d, i) => ({ pc: pcs[i], fn: roles[d], semis: d % 12, interval: d }));
      return { numeral, symbol, root: band.ivTonic(symbol.match(/^[A-G][♯♭#b]?/)[0]), rootPc: pcs[0],
        quality: ({ 7: "dom7", m7: "min7", m7b5: "hdim7" })[chord.q] || chord.q,
        bassPc: chord.bass == null ? null : theory.mod12(theory.tonicPc(key) + chord.bass),
        tones, byPc: new Map(tones.map((tone) => [tone.pc, tone])) };
    },
    // The editor keeps its written cells. Names, notes, auditions and cues
    // follow the same section neighbours and substitutions as the arranger.
    performedForm() {
      const B = window.IntervalBand, form = this.form();
      if (!this.songMode() || !B?.soundingSections || !form.full) return form;
      const song = this.song(), si = this.secIdx(), only = this.repeat() === "section" ? si : undefined;
      const marks = this.songPlaying() && B.soundingMarks();
      const keys = [song, si, only, form, marks, B.getSpice(), window.IntervalBrain, this.repeat()];
      if (this._performed?.keys.every((x,i) => x === keys[i])) return this._performed.form;
      let sections;
      if (marks?.length) {
        sections = song.sections.map(() => []);
        for (const m of marks) sections[m.si]?.push(B.romanOf(m.chord));
      } else {
        sections = B.soundingSections(song, only).map(bars => bars.flatMap(bar => bar.split(",")));
      }
      const full = sections[si];
      if (full?.length !== form.full.length) return form;
      const mode = this.modeOf(this.api.context.get().scale);
      const result = { ...form, full, bars: full.map(token => B.ivNumeral(token, mode)) };
      this._performed = { keys, form: result, sections };
      return result;
    },
    chords() {
      const ctx = this.api.context.get(), form = this.performedForm();
      const sig = JSON.stringify([ctx.tonic, ctx.scale, form.bars, form.full]);
      if (sig !== this._chordSig) {
        this._chords = form.bars.map((num, i) => this.readChord(form.full?.[i], num, ctx));
        this._chordSig = sig;
      }
      return this._chords;
    },
    // what each change lasts, in bars (library forms can change twice in a bar)
    durs() {
      let t = this.form();
      return t.dur || t.bars.map(() => 1);
    },
    // the band's bars: Roman tokens, one per bar ("ii7,V7" for two chords in a bar)
    // trust 2 A2 (ADR-068): what Jam would play now, as the band's spec; the band resolves it the way it plays it
    // (IntervalBand.jamChart), so Practice's "What Jam is playing" is Jam's song, not Jam's saved form
    chartSpec() {
      let t = this.api.context.get();
      if (this.songMode()) {
        let s = this.song();
        if (window.IntervalBand.barIssue(s)) return null;
        return { song: s, tonic: t.tonic, scale: t.scale, tempo: t.tempo, meter: t.meter, title: s.title };
      }
      return this.hasBand() ? { tonic: t.tonic, scale: t.scale, tempo: t.tempo, meter: t.meter, bars: this.bandBars().bars, title: this.form().name } : null;
    },
    bandBars() {
      const t = this.form();
      if (this.vamp()) {
        const e = t.full || t.bars.map((r) => window.IntervalBand.rnToken(r));
        let r = e[Math.max(0, this.pos.chord)] || e[0];
        return { bars: [r], first: Math.max(0, this.pos.chord) };
      }
      // start the loop at the bar holding the chosen chord
      let o = this.formBars(t), a = this.changeBar(this.startAt || 0);
      return { bars: o.slice(a.bar).concat(o.slice(0, a.bar)), first: a.first };
    },
    changeBar(t) {
      let e = this.durs(),
        n = 0,
        o = [];
      for (let i = 0; i < e.length; i++) (o.push(n), (n += e[i]));
      let s = Math.floor((o[t] ?? 0) + 1e-6),
        i = o.findIndex((a) => Math.floor(a + 1e-6) === s);
      return { bar: s, first: Math.max(0, i) };
    },
    names(full = this.performedForm().full) {
      let t = this.performedForm(),
        e = this.api.context.get();
      return full && window.IntervalBand
        ? window.IntervalBand.changeNames(full, e.tonic, t.lib?.mode || e.scale)
        : null;
    },
    readings() {
      let t = this.api.context.get(), form = this.performedForm(),
        e = JSON.stringify([t.tonic, t.scale, form.bars, form.full]);
      return (this._rsig !== e && ((this._rsig = e), (this._r = Ni(this.key(), this.chords()))), this._r);
    },
    async previewTrackSection(e) {
      const B = window.IntervalBand, hash = location.hash;
      const request = this.studyVisit = {};
      const current = () => this.studyVisit === request && location.hash === hash && this.jamShown();
      try {
        await B.ensureTracksV2();
        if (!current()) return;
        const result = B.lessonTrack(e.track, e.section, e);
        if (!result) throw Error("Unknown track section");
        const { song, index, section } = result;
        const bars = section.roman;
        const names = B.changeNames(bars.trim().split(/[ ,]+/), pt(song.key.tonic).sp, song.key.mode);
        this.offerSong({ ...e, bars }, song, names, index);
      } catch {
        if (current()) this.api.receipt({text:"Section unavailable", detail:"Your song is unchanged."});
      }
    },
    previewBars(e) {
      if (e.track) return this.previewTrackSection(e);
      if (e.routine === true) return this.offerSong(e, e.song(), e.names);
      const B = window.IntervalBand, ctx = this.api.context.get();
      // Validate before normalising individual tokens. A slash bass must never
      // hide the rest of a split bar or silently discard a pending sketch.
      if (this.refuseBar({ sections: [{ roman: e.bars }] })) return;
      let song, names;
      try {
        const bars = e.bars.trim().split(/\s+/).map(bar => bar.split(",").map(raw => {
          const token = B.rnToken(raw);
          try {
            const chord = B.chordOf(token);
            if (Number.isFinite(chord.root) && (chord.bass == null || Number.isFinite(chord.bass))) return token;
          } catch {}
          if (token.includes("/")) throw new Error();
          const simple = normJamRoman(token);
          no(simple);
          return simple;
        }).join(","));
        if (bars.length > 32) throw new Error();
        const tonic = e.key ? pt(e.key).sp : ctx.tonic;
        const scale = ve[e.scale] ? e.scale : e.mode === "minor" ? "minor" : e.key ? "major" : ctx.scale;
        const style = B.STYLES[e.style] ? e.style : B.prefs.style;
        const groove = An.find(g => g.id === e.groove);
        const [n, d] = String(e.meter).split("/").map(Number);
        const meter = B.METERS[e.meter] ? { n, d } : groove ? oo(groove) : ctx.meter;
        const tempo = +e.tempo >= 40 && +e.tempo <= 240 ? Math.round(+e.tempo) : ctx.tempo;
        names = B.changeNames(bars.flatMap(bar => bar.split(",")), tonic, scale);
        song = B.loopSong({ tonic, scale, tempo, meter, bars, style,
          players: e.band ? B.defaultBand(style) :
            style !== B.prefs.style && B.prefs.followStyle ? B.lineup(style, B.prefs.players) : B.prefs.players,
          preview: !!e.band,
          title: e.name || (e.from === "circle" ? "Circle progression" : "Your progression") });
        song.sections[0].bars = bars.length;
        song.sections[0].chords = song.sections[0].chords.slice(0, bars.length);
        song.edited = true;
        if (!e.band) song.beatId = B.prefs.beatId;
        delete song.master;
        if (e.region && window.IntervalScene) {
          const sc = window.IntervalScene.normalize({ region: e.region });
          if (sc.region) { this.st.posLo = sc.region.from; this.save(); }
        }
      } catch {
        this.api.receipt({ text: "Couldn’t read this progression", detail: "Your song is unchanged." });
        return;
      }
      this.offerSong(e, song, names);
    },
    offerSong(e, song, names, sectionIndex = 0) {
      const entry = e.band && performance.now();
      history.replaceState(entry ? {...history.state, ivPreset:entry} : history.state, "", "#/jam");
      this.cancelPreview();
      // A suggested preset leaves the active transport running until a
      // deliberate Stop, Audition or successful Keep.
      if (!e.band) {
        if (this.bandStarting) this.cancelStart();
        if (this.playing) this.api.audio.stopAll();
      }
      const source = e.from === "circle" ? "Circle" : e.from === "shapes" && !e.ret ? "Neck" : e.ret || e.from === "library" ? "Library" : "Link";
      const draft = this.pending = { song, names, source, params:e, entry, sectionIndex, guided:!!e.ret || source === "Neck" || e.routine === true };
      // The lesson has a disposable performance of its own. Opening it
      // must not change the player's song, saved backing or input permission.
      if (draft.guided && (e.track === "v2:blues-shuffle" || e.track === "v2:long-v-blues")) {
        draft.response = {lesson:true, fullBand:true,
          choice:{mode:"responsive", space:1, variation:2, turn:2}};
      } else if (e.routine === true) draft.response = e.response();
      this.render();
      if (draft.guided) {
        // Forward can rebuild a silent preview after we clean the URL.
        // Remember only its input on the originating visit, never playback.
        const from = this.api.libraryOrigin?.();
        if (from) from.preview = e;
        this.api.announce((e.routine === true ? "Practice" : e.ret ? "Lesson" : "Neck") + " preview. " + song.title + ". Your song is unchanged.");
        return;
      }
      this.api.receipt({ text: source + " preview", detail: "Your song is unchanged. Undo closes the preview.",
        undo: () => { if (this.pending === draft) this.undoAny(); } });
    },
    async auditionPreview() {
      const draft = this.pending, B = window.IntervalBand;
      if (!draft) return;
      if (draft.listening) {
        draft.listening = false;
        B.stop();
        this.render();
        this.api.announce("Preview stopped");
        return;
      }
      if (this.bandStarting) this.cancelStart();
      this.api.audio.stopAll();
      const attempt = draft.listening = {};
      this.render();
      let started = false;
      try {
        started = await B.previewTrack({ id: "handoff", song: draft.song }, {responseState:draft.response,sectionIndex:draft.sectionIndex,countIn:!!draft.response?.lesson});
      } catch {}
      if (this.pending !== draft || draft.listening !== attempt) return;
      if (started) return this.api.announce("Preview playing");
      draft.listening = false;
      this.render();
      this.api.receipt({ text: "Couldn’t play this preview", detail: "Choose Play preview to try again." });
    },
    focusBar() {
      if (!this.jamShown()) return;
      const bar = this.view.querySelector(".iv-jam-bar:is(.is-edit,.is-sel,.is-now) button");
      bar?.focus({ preventScroll: true });
      bar?.scrollIntoView({block:"nearest",inline:"nearest"});
    },
    saveButton(options, busy) {
      const button = W(options);
      // Keep the keyboard position through a repaint. The action guards
      // against repeat activation until the pending write settles.
      if (busy) {
        button.setAttribute("aria-busy", "true");
        button.setAttribute("aria-disabled", "true");
        button.querySelector(".iv-btn-t").textContent = "Saving…";
      }
      return button;
    },
    previewControls(draft) {
      const keep = this.saveButton({k:"jam-keep",label:"Keep as new",kind:draft.guided ? "" : "is-primary",
        onClick:()=>this.keepPreview()}, draft.saving);
      if (draft.guided) {
        const {song, names, params} = draft;
        if (params.routine === true) return params.showBand(draft, keep, () => this.cancelPreview());
        const neck = draft.source === "Neck";
        const [id, block] = (params.ret || "").split("#");
        const from = this.api.libraryOrigin?.();
        const path = "#/library/" + encodeURIComponent(id);
        const href = neck ? (from?.atlas ? from.href : "#/fretboard/shapes") : from?.href.split("?")[0] === path ? from.href :
          path + (block ? "?ret=" + encodeURIComponent(block) : "");
        // Keep split chords together in their original measure. The saved
        // chart is unrelated to this audition and returns on Discard.
        let i = 0;
        const measures = params.bars.trim().split(/\s+/).map((bar,n) =>
          l("li",null,l("small",null,"Bar " + (n+1)),
            l("strong",null,bar.split(",").map(()=>names[i++]).join(" · "))));
        const practice = params.ret === "practice" && /^#\/library\/practice\?step=shuffle&/.test(params.practiceHref);
        const card = l("section", {class:"ivj-lesson-preview","data-k":"jam-preview","aria-labelledby":"jam-preview-title"},
          W({k:"jam-return",label:practice ? "Back to Practice" : neck ? "Back to neck" : from?.label === "Reference" ? "Back to reference" : "Back to lesson",
            icon:"back",kind:"is-quiet",href:practice ? params.practiceHref : href}),
          l("div",{class:"iv-kicker"},practice ? "Practice" : neck ? "Neck preview" : "Lesson preview"),
          l("h1",{class:"iv-h",id:"jam-preview-title"},params.track ? song.title + " · " + song.sections[draft.sectionIndex].name : song.title),
          l("p",null,song.key.tonic + " " + song.key.mode + " · " + song.tempo + " bpm · " + song.meter + " · " + measures.length + (measures.length === 1 ? " bar" : " bars")),
          l("ol",{"aria-label":"Preview chords"},measures),
          draft.response?.lesson && l("p",{class:"ivj-lesson-cue"},
            params.cue || (params.track === "v2:blues-shuffle"
              ? "Play A–C–A in bar one. Leave D7 open for the answer in bar two."
              : "Wait for the change in bar five.")),
          l("p",null,"Your song is unchanged. Keep this as a new song to edit or loop it."),
          l("div",{class:"iv-row"},
            keep,
            W({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:()=>this.cancelPreview()})));
        if (draft.response?.lesson && draft.listening) {
          const rail = card.querySelector("ol");
          let previous, beat;
          const follow = () => {
            if (!card.isConnected || this.pending !== draft || !draft.listening) return;
            const B = window.IntervalBand;
            const pos = B.previewing === "handoff" && B.position();
            if (pos && (previous !== pos.mark || beat !== pos.beat)) {
              previous = pos.mark;
              beat = pos.beat;
              const bar = pos.counting ? -1 : pos.bar % measures.length;
              measures.forEach((m,i) => i === bar ? m.setAttribute("aria-current","step") : m.removeAttribute("aria-current"));
              draft.response.paint?.(pos,rail);
            }
            requestAnimationFrame(follow);
          };
          requestAnimationFrame(follow);
        }
        return card;
      }
      return l("div", { class: "iv-jam-head ivj-head", "data-k": "jam-preview" },
        l("strong", null, draft.source + " · " + draft.names.join(" – ")),
        W({ k: "jam-audition", label: draft.listening ? "Stop preview" : "Audition", onClick: () => this.auditionPreview() }),
        keep,
        W({ k: "jam-discard", label: "Discard", kind: "is-quiet", onClick: () => this.cancelPreview() }));
    },
    async keepPreview() {
      const draft = this.pending, B = window.IntervalBand;
      if (!draft || draft.saving || this.refuseBar(draft.song)) return;
      const snap = this.snapshot();
      const request = draft.saving = {};
      const current = () => this.pending === draft && draft.saving === request;
      this.render();
      let id;
      const copy = {...draft.song};
      if (draft.response) {
        // The isolated audition always uses the written harmony. A kept
        // song follows Jam's Harmony control just like any editable copy.
        delete copy.spice;
        copy.jamResponse = this.responseRecord(draft.response);
      }
      try { id = await B.commitPreview(copy, current); } catch {}
      if (!current()) return;
      draft.saving = null;
      if (!id) {
        this.render();
        this.api.receipt({ text: "Couldn’t save this song", detail: "The preview is still here. Try Keep as new again." });
        return;
      }
      const returnFocus = document.activeElement?.dataset.k === "jam-keep";
      const e = draft.params;
      if (this.bandStarting) this.cancelStart();
      if (draft.response) B.setSpice(0);
      this.cancelPreview();
      this.st.engine = "band";
      this.openSong(id, { quiet: true, restoring: true });
      if (e.track) this.songSec = this.st.songSec = draft.sectionIndex;
      if (draft.response) this.responseState().cueMode = draft.response.nextNote === false ? "off" : "note";
      if (draft.five) this.responseState().five = draft.five;
      this.st.returnTo = e.ret || null;
      this.st.returnVariant = e.variant || null;
      if (e.groove && An.some(g => g.id === e.groove)) this.st.groove = e.groove;
      const lead = e.lead === "penta" ? "pent" : e.lead;
      if (["tones", "pent", "key", "chord"].includes(lead)) this.st.lead = lead;
      if (e.adjust != null) this.st.adjust = e.adjust !== "0";
      if (e.follow != null) this.st.follow = e.follow !== "0";
      this.st.hold = e.hold === "1";
      this.st.repeat = this.st.hold ? "chord" : draft.song.sections.length > 1 ? "song" : "section";
      this.pos.chord = this.startAt = Math.max(0, Math.min(draft.names.length - 1, +e.chord | 0));
      // Persist a pointer, never another copy that could overwrite newer edits.
      delete snap.song;
      this.st.keptFrom = { id, snap };
      const token = this.restoreHandoffUndo();
      this.save();
      this.render();
      if (returnFocus) this.focusBar();
      this.api.receipt({ text: "Kept “" + draft.song.title + "” as a new song",
        detail: "Undo brings back the song you had before. Both are kept in Songs.",
        undo: () => { if (token && this.browserUndo.at(-1) === token && B.songId === id) this.undoFromControl(); } });
    },
    restoreHandoffUndo() {
      const token = this.st.keptFrom, B = window.IntervalBand;
      if (!token || token.id !== B?.songId || !B.songs[token.snap?.songId]) return;
      this.browserUndo.push(token);
      this.undoLog.push("browser");
      return token;
    },
    cancelPreview() {
      if (!this.pending) return;
      // Discard and Keep resolve this visit. Back has already changed visits.
      const from = this.api.libraryOrigin?.();
      if (from?.preview && from.preview === this.pending.params) delete from.preview;
      if (this.pending.listening) window.IntervalBand.stop();
      this.pending = null;
      this.render();
    },
    route(t, e = {}) {
      if (window.IntervalBand?.barIssue(this.song())) return;
      const visitId = this.studyVisit = {};
      if (e.study === "major-minor" || e.study === "shuffle") {
        const hash = location.hash;
        const current = () => location.hash === hash && this.studyVisit === visitId && this.jamShown();
        return ivStudyLoad().then(study => {
          if (current()) {
            this.studyTools = study;
            this.previewBars(study.preview(e.study === "shuffle" ? {...e, step:"shuffle"} : e));
          }
        }, () => {
          if (current()) this.api.receipt({text:"Practice couldn’t load", detail:"Return to Practice and try again."});
        });
      }
      // Most of the progression library loads on request. A link to one of those waits for it, and leaves the
      // song alone until it arrives.
      const lib = [t[0], e.band].find((x) => x?.startsWith("lib:"))?.slice(4);
      if (lib && window.IntervalBand && !window.IntervalBand.progById(lib)) {
        const B = window.IntervalBand, hash = location.hash;
        return B.ensureCatalogue().catch(() => null).then(() => {
          if (location.hash !== hash || this.studyVisit !== visitId || !this.jamShown()) return;
          if (B.progById(lib)) return this.route(t, e);
          history.replaceState(history.state, "", "#/jam");
          this.api.receipt({text:"That progression didn’t load", detail:"Check your connection, then open the link again. Your song hasn’t changed."});
        });
      }
      const visit = this.api.visit, point = visit?.here();
      const preview = visit?.origin()?.preview;
      if (preview && !this.pending && !this.playing && location.hash === "#/jam")
        return this.previewBars(preview);
      // Restore only a cursor in the same stopped song. Never restore an
      // old song snapshot, seek a live band, or trigger a chord audition.
      if (point?.selection && !this.playing && !this.pending &&
          point.selection.id === window.IntervalBand?.songId && point.section === this.secIdx()) {
        this.restoreSelection(point.selection);
        this.render();
        return;
      }
      if (e.from === "shapes" && e.fit === "1" && visit?.origin()?.atlas) {
        // The neck and Jam already share the key. This visit is navigation,
        // not an edit to push onto the song's Undo stack.
        history.replaceState(history.state, "", "#/jam");
        if (this.mismatch()) this.fitForm();
        this.render();
        return;
      }
      if (e.track || e.bars) return window.IntervalBand && this.previewBars(e);
      const form = t[0] && window.IntervalBand && this.findForm(t[0]);
      const preset = e.band?.startsWith("lib:") && window.IntervalBand?.progById(e.band.slice(4));
      if ((preset || form?.lib) && this.refuseBar({ sections: [preset || form.lib] })) return;
      if (form && (e.from || e.key) && !e.band)
        return this.previewBars({ name: form.name, mode: form.mode, scale: form.scale, ...e, bars: this.formBars(form).join(" ") });
      if (t[0] === "neck") return history.replaceState(null, "", "#/jam");
      // Legacy links describe a new arrangement. Writing the key to the
      // shared context here transposes and saves the *current* song.
      if (e.band) {
        const B = window.IntervalBand;
        if (preset) {
          const d = this.findForm(e.band), scale = this.api.context.get().scale;
          return this.previewBars({...e, bars:this.formBars(d).join(" "),
            scale:fo(d,scale) ? scale : Cn(d), tempo:preset.tempo, meter:preset.meter || "4/4",
            style:preset.style, name:(preset.genres?.[0] || "Loop").replace(/ &.*/, "") + " loop"});
        }
        const match = e.band.startsWith("tpl:") && B?.resolveTrack(e.band);
        const song = match?.track ? B.buildTrackV2Song(match.track) : match?.template?.make();
        if (song && !this.refuseBar(song)) {
          if (match.template) song.title = match.template.name;
          this.offerSong(e,song,[song.title]);
        }
        return;
      }
      if (e.improvise === "1" || t[0] === "improvise") {
        history.replaceState(history.state, "", "#/jam");
        this.wmode = "play";
        this.render();
        requestAnimationFrame(() => { if (this.jamShown()) this.openResponse(); });
        return;
      }
      if (t[0] === "studio") {
        history.replaceState(null, "", "#/jam");
        this.studioRig = t[1] === "rig";
        return this.setMode("studio", true);
      }
      if (["song", "band", "rhythm", "progressions", "chords", "drums"].includes(t[0]))
        return (history.replaceState(null, "", "#/jam"), this.openTray(t[0]));
      let ivPrev = e.from ? this.snapshot() : null;
      let handoffUndoToken = null;
      if (ivPrev) {
        handoffUndoToken = { snap: ivPrev, label: e.from === "circle" ? "Circle handoff" : "Library handoff", rig: ivPrev.rig, arc: ivPrev.arc };
        this.browserUndo = this.browserUndo || [];
        this.browserUndo.push(handoffUndoToken);
        if (this.browserUndo.length > 20) this.browserUndo.shift();
        this.undoLog.push("browser");
      }
      if (e.key) {
        this.linkKey = !!form;
        try {
          this.api.context.set(
            { tonic: pt(e.key).sp, scale: ve[e.scale] ? e.scale : e.mode === "minor" ? "minor" : "major" },
            { why: e.from === "circle" ? "from the Circle" : "from the Library", silent: !0 },
          );
        } catch {}
        this.linkKey = !1;
      }
      if (e.tempo && +e.tempo >= 40 && +e.tempo <= 240)
        this.api.context.set({ tempo: Math.round(+e.tempo) }, { why: e.from === "circle" ? "from the Circle" : "from the Library", silent: !0 });
      e.follow === "1" && !this.st.follow && this.set({ follow: !0 }); /* iv-nav v1: Chords › Follow the changes lives here */
      if (e.groove && An.find((g) => g.id === e.groove)) {
        this.st.groove = e.groove;
        this.api.context.set({ meter: oo(An.find((g) => g.id === e.groove)) }, { why: e.from === "circle" ? "from the Circle" : "from the Library", silent: !0 });
        this.save();
      }
      if (e.meter && /^\d+\/\d+$/.test(e.meter)) {
        const [mn, md] = e.meter.split("/").map(Number);
        if (mn >= 1 && mn <= 16 && [2, 4, 8, 16].includes(md))
          this.api.context.set({ meter: { n: mn, d: md } }, { why: e.from === "circle" ? "from the Circle" : "from the Library", silent: !0 });
      }
      if (e.style && window.IntervalBand?.applyStyle) {
        try { window.IntervalBand.applyStyle(e.style); } catch {}
      }
      if (form && t[0] !== this.st.form) this.pickForm(t[0], { quiet: !!e.quiet || !!e.from });
      if (e.quiet) history.replaceState(null, "", `#/jam${t[0] ? `/${t[0]}` : ""}`);
      e.fit && (history.replaceState(null, "", "#/jam"), this.mismatch() && this.fitForm());
      if (ivPrev) {
        history.replaceState(null, "", "#/jam");
        this.playing && this.start();
        this.render();
        if (e.ret) this.st.returnTo = e.ret;
        if (e.variant) this.st.returnVariant = e.variant;
        const [retReading, retBlock] = e.ret ? String(e.ret).split("#") : [];
        const retHref = retReading ? `#/library/${encodeURIComponent(retReading)}${retBlock ? `?ret=${encodeURIComponent(retBlock)}` : ""}` : null;
        const srcLabel = e.from === "circle" ? "the Circle" : e.from === "library" || e.ret ? "the Library" : "a link";
        const prevTitle = ivPrev.song && ivPrev.song.title ? `“${ivPrev.song.title}”` : "your previous progression";
        this.api.receipt({
          text: `Jam updated from ${srcLabel}`,
          detail: e.ret
            ? `${prevTitle} is kept in Undo. Undo puts it back completely, or return straight to that figure.`
            : `${prevTitle} is kept in Undo. Press Undo to put back your song, key, and groove.`,
          action: retHref ? { label: "Back to lesson", icon: "read", href: retHref } : null,
          undo: () => {
            if (handoffUndoToken && this.browserUndo) {
              const idx = this.browserUndo.lastIndexOf(handoffUndoToken);
              if (idx >= 0) this.browserUndo.splice(idx, 1);
            }
            this.restoreSnapshot(ivPrev);
            this.api.announce("Previous song and settings restored");
          },
        });
      }
    },
    mismatch() {
      if (this.songMode()) return !1;
      return !fo(this.form(), this.api.context.get().scale);
    },
    fitForm() {
      let t = this.api.context.get(),
        e = this.st.form,
        n = At.find((o) => o.scale === t.scale) || At.find((o) => !o.scale && fo(o, t.scale));
      n &&
        ((this.st.form = n.id),
        (this.st.hold = !1),
        (this.pos.chord = 0),
        (this.startAt = 0),
        this.save(),
        this.playing && this.start(),
        this.api.receipt({
          text: `Jam is in ${this.key().name()}`,
          detail: `Switched to ${n.name}, a ${n.scale ? ve[n.scale].name : n.mode} progression.`,
          undo: () => this.set({ form: e }),
        }),
        this.render());
    },
    primary() {
      if (this.pending && !this.playing && !this.bandStarting) return this.auditionPreview();
      if (this.bandStarting) return this.cancelStart(true);
      if (this.playing) return this.api.audio.stopAll();
      this.songCell = null;
      this.start();
    },
    cancelStart(announce = false) {
      this.bandStarting = null;
      window.IntervalBand?.stop();
      this.render();
      if (announce) this.api.announce("Band start cancelled");
    },
    deactivate() {
      this.studyVisit = null;
      // A request still fetching samples has no transport outside Jam yet.
      if (this.bandStarting && !this.api.room.on) this.cancelStart();
      if (this.pending?.saving) this.pending.saving = null;
    },
    checkpoint() {
      if (window.IVStand) return window.IVStand.checkpoint?.();
      const song = this.song();
      window.ivStandLoad?.().then(stand => {
        if (this.jamShown() && this.song() === song) stand.checkpoint?.();
      }, () => {});
    },
    activate() {
      if (window.IntervalBand?.barIssue(this.song())) return;
      // Draw saved pins immediately. A first phone visit can wait for the
      // first touch, while a direct desktop visit preloads Home for Play.
      if (!window.IVStand && (matchMedia("(min-width: 800px)").matches || window.IntervalStore?.get("interval.stand.v1")))
        window.ivStandLoad?.().catch(() => {});
      if (this.songMode() && !["major-minor","shuffle"].includes(new URLSearchParams(location.hash.split("?")[1]).get("study"))) {
        let id = window.IntervalBand.songId,
          S = this.healKey(this.song(), id),
          x = this.api.context.get(),
          a = this.scaleOf(S.key.mode);
        a !== x.scale &&
          this.modeOf(x.scale) !== S.key.mode &&
          this.api.context.set({ scale: a }, { why: `${S.title} is in ${S.key.mode}`, silent: !0 });
      }
      this.paintBarChip(this.song(), this.form());
      requestAnimationFrame(() => this.fitBoard(!0));
    },
    pickForm(t, { quiet: e = !1 } = {}) {
      let n = this.findForm(t),
        o = this.api.context.get();
      if (!n || (n.lib && this.refuseBar({ sections: [n.lib] }))) return;
      if (this.songMode())
        return (
          (this.prevFormName = this.findForm(this.st.form)?.name),
          (this.st.form = t),
          this.save(),
          this.fillSection(n)
        );
      if (
        ((this.st.form = t), (this.st.hold = !1), (this.pos.chord = 0), (this.startAt = 0), this.save(), fo(n, o.scale))
      )
        e ||
          this.api.receipt({
            text: `${n.name} is ready`,
            detail: `In ${this.key().name()} — change the key any time; the chords follow.`,
          });
      else {
        let s = Cn(n);
        this.api.carry({
          label: `${n.name} is ready`,
          contextPatch: { scale: s, tonic: Je(Se(o.tonic), s) },
          why: n.scale ? `it lives in ${ve[s].name}` : `this form is in a ${n.mode} key`,
        });
      }
      (n.lib && /Pent|blues/.test(n.lib.scale || "") && ((this.st.lead = "pent"), this.save()),
        this.playing && this.start(),
        this.render());
    },
    pickGroove(t) {
      let e = An.find((s) => s.id === t),
        n = oo(e),
        o = this.api.context.get();
      ((this.st.groove = t),
        this.save(),
        (n.n !== o.meter.n || n.d !== o.meter.d) &&
          this.api.carry({
            label: `Groove: ${e.name}`,
            contextPatch: { meter: n },
            why: `the groove is in ${n.n}/${n.d}`,
          }),
        this.playing && this.start(),
        this.render());
    },
    start() {
      if (this.refuseBar(this.song())) return;
      // the strings are in use now, and Undo stays in Jam's header
      this.api.dismissReceipt();
      this.songMode() && !this.vamp()
        ? this.startSong(this.secIdx())
        : this.hasBand()
          ? this.startBand()
          : this.startGroove();
    },
    startLabel() {
      return window.IntervalBand?.isLoading?.() ? "Loading sounds…" : "Starting…";
    },
    // Replacing the rail also detaches every glazed chord and the neck.
    // Keep their exposures when Play starts on the bar already in view.
    startRail(t, change) {
      if (change != null || this.pos.chord !== 0 || t !== this.songSec || this.song().sections.length !== 1 ||
          this.playing || this.pending || this.writing() || this._jamCue || !this.boardFitted ||
          !this.jamShown() || Object.values(this.sheets || {}).some(sh => sh.el.open) ||
          this._shownSong !== window.IntervalBand.songId || !this._shownTokens ||
          this._shownTokens !== this.performedForm().full?.join(" ")) return null;
      return this.view.querySelector(".iv-jam-rail");
    },
    showPlaying(rail) {
      const form = this.performedForm();
      if (!rail?.isConnected || !this.view.contains(rail) || this.writing() || this.pending ||
          this._shownTokens !== form.full?.join(" ")) return this.render();
      this._shownForm = form;
      this.view.classList.add("is-playing");
      for (const button of rail.querySelectorAll(".iv-jam-bar > button")) {
        button.setAttribute("aria-label", button.getAttribute("aria-label").replace(/ — hear this chord$/, " — jump here"));
      }
      this.paintRail();
      this.paintReadout();
      this.renderBoard();
      if (this.st.largeCharts && this.shapes()) this.railFollow();
    },
    startSong(t, change = null) {
      this._chartPos = null;
      if (this._far) this._far.run = null;
      const attempt = {};
      let e = window.IntervalBand,
        n = this.api,
        o = n.context.get(),
        s = this.song();
      const rail = this.startRail(t, change);
      ((this.songSec = t),
        (this.st.songSec = t),
        (this.lookahead = !1),
        (this.bandFirst = 0),
        (this.pos.chord = change ?? 0),
        (this.bandStarting = attempt),
        rail ? n.paintTransport() : this.render(),
        e
          .playSong({
            song: s,
            tonic: o.tonic,
            scale: o.scale,
            tempo: o.tempo,
            meter: o.meter,
            from: t,
            loop: this.repeat() === "section",
            loopSong: this.repeat() === "song",
            jump: change == null ? null : this.cells()[change],
            countIn: change == null && this.st.countIn,
            source: "jam",
            responseState: this.responseState(),
          })
          .then(
            (ok) => {
              if (this.bandStarting !== attempt) return;
              if (ok === !1) return ((this.bandStarting = !1), this.render());
              if (!this.playing) n.announce("Band playing");
              ((this.bandStarting = !1),
                (this.playing = !0),
                (this._playStartedAt = Date.now()),
                (this._jamCue = !1),
                this.checkpoint(),
                n.audio.adopt(
                  {
                    carryJam: true,
                    owner: `Backing track · ${s.title}`,
                    label: "",
                    beats: o.meter.n,
                    groups: s.groups || e.METERS?.[`${o.meter.n}/${o.meter.d}`]?.groups,
                    beat: -1,
                    tempo: o.tempo,
                    place: "jam",
                    href: "#/jam",
                  },
                  () => {
                    if (this._playStartedAt && Date.now() - this._playStartedAt >= 8000) this._jamCue = !0;
                    this._playStartedAt = 0;
                    e.stop();
                  },
                ),
                this.showPlaying(rail),
                this.rhythm?.tick(),
                this.bandTick(),
                window.IntervalLight?.afterJamTick?.(this.board?.el));
            },
            (i) => {
              if (this.bandStarting !== attempt) return;
              ((this.bandStarting = !1),
                this.render(),
                n.receipt({ text: "The band couldn’t start", detail: String(i?.message || i) }));
            },
          ));
    },
    // ── the recorded band plays the progression ──
    startBand() {
      this._chartPos = null;
      const attempt = {};
      let t = window.IntervalBand,
        e = this.api,
        n = e.context.get(),
        o = this.form(),
        s = this.bandBars();
      ((this.lookahead = !1),
        (this.bandFirst = s.first),
        (this.bandStarting = attempt),
        this.render(),
        t
          .playLoop({
            tonic: n.tonic,
            scale: n.scale,
            tempo: n.tempo,
            meter: n.meter,
            bars: s.bars,
            countIn: this.st.countIn,
            title: o.name,
            source: "jam",
            responseState: this.responseState(),
          })
          .then(
            (ok) => {
              if (this.bandStarting !== attempt) return;
              if (ok === !1) return ((this.bandStarting = !1), this.render());
              if (!this.playing) e.announce("Band playing");
              ((this.bandStarting = !1),
                (this.playing = !0),
                (this._playStartedAt = Date.now()),
                (this._jamCue = !1),
                this.checkpoint(),
                e.audio.adopt(
                  {
                    carryJam: true,
                    owner: `Jam \xB7 ${o.name}`,
                    label: this.st.countIn ? "Count-in" : "",
                    beats: n.meter.n,
                    groups: t.METERS?.[`${n.meter.n}/${n.meter.d}`]?.groups,
                    beat: -1,
                    tempo: n.tempo,
                    follows: !0,
                    place: "jam",
                    href: "#/jam",
                  },
                  () => {
                    if (this._playStartedAt && Date.now() - this._playStartedAt >= 8000) this._jamCue = !0;
                    this._playStartedAt = 0;
                    t.stop();
                  },
                ),
                this.render(),
                this.rhythm?.tick(),
                this.bandTick());
            },
            (i) => {
              if (this.bandStarting !== attempt) return;
              ((this.bandStarting = !1),
                this.render(),
                e.receipt({ text: "The band couldn’t start", detail: String(i?.message || i) }));
            },
          ));
    },
    // follow the band: chord changes, beats, the next-chord preview, the dock
    bandTick() {
      if (!this.bandOn()) return;
      // Booked first, so an error in one drawing cannot stop the chart for the rest of the song.
      cancelAnimationFrame(this._bandFrame);
      this._bandFrame = requestAnimationFrame(() => this.bandTick());
      let t = window.IntervalBand.position();
      t &&
        t.section != null &&
        t.section !== this.songSec &&
        ((this.songSec = t.section),
        (this.st.songSec = t.section),
        (this.pos.chord = -1),
        (this.lastBeat = null),
        this.render());
      if (t) {
        if (this.songPlaying() && this._shownForm !== this.performedForm()) {
          this._shownForm = this.performedForm();
          if (this._shownTokens !== this._shownForm.full?.join(" ")) this.render();
        }
        let e = this.chords(),
          n = this.vamp() ? this.pos.chord : t.counting ? -1 : (t.change + (this.bandFirst || 0)) % e.length,
          o = n >= 0 && n !== this.pos.chord,
          s = t.beat;
        if (
          (s !== this.lastBeat || o || t.counting !== this.pos.counting) &&
          ((this.lastBeat = s),
          (this.pos = { bar: t.bar ?? -1, step: s, chord: n < 0 ? this.pos.chord : n, counting: t.counting }),
          this.response?.paint?.(t),
          this.paintBeat(),
          o)
        )
          ((this.lookahead = !1), this.onChordChange());
        else if (!t.counting) {
          let i = this.nextChange(this.pos.chord),
            d = this.durs()[this.pos.chord] < 1 && !t.half ? Math.round(t.beats / 2) - 1 : t.beats - 1,
            a = !this.vamp() && (this.st.preview || this.response?.study) && i !== null && t.beat === d;
          !this.vamp() && i !== null && t.beat === d && this.preRoll(i);
          a !== this.lookahead && ((this.lookahead = a), this.renderBoard());
        }
        // Read the audible bar after mounting Now, including a repeated
        // chord. A tempo edit can replace the mark in the middle of a bar.
        const prev = this._chartPos;
        this._chartPos = t;
        if (!t.counting && t.mark && (!prev?.mark || prev.counting || t.mark.bar !== prev.mark.bar ||
            t.half !== prev.half || t.inBar + .5 < prev.inBar)) this.lightGrip(t);
        let i = t.counting
          ? "Count-in"
          : (this.names()?.[this.pos.chord] || e[this.pos.chord]?.symbol || "") +
            (t.section != null ? ` · ${this.form().name}` : "");
        (i !== this.lastLabel || s !== this.lastDockBeat) &&
          ((this.lastLabel = i),
          (this.lastDockBeat = s),
          this.api.audio.update?.({ label: i, beat: t.counting ? -1 : s, beats: t.beats, tempo: t.tempo }));
      }
    },
    // ── Interval's own drum machine (odd metres, the groove grid) ──
    startGroove() {
      let { api: t } = this,
        e = this.groove(),
        n = this.chords(),
        o = t.instrument(),
        s = n.map((r) => this.auditionChord(r)),
        i = this.st.countIn ? 1 : 0,
        a = e.beats * e.sub;
      ((this.lookahead = !1),
        (this.playing = t.audio.startTransport({
          carryJam: true,
          owner: `Jam \xB7 ${this.form().name}`,
          place: "jam",
          href: "#/jam",
          beatsPerBar: e.beats,
          stepsPerBeat: e.sub,
          swing: e.swing || 0,
          label: (r) => (r < i ? "Count-in" : n[this.chordAt(r, i)].symbol),
          steps: (r, c) => {
            let d = [];
            if (r < i) return (c % e.sub === 0 && d.push({ drum: c === 0 ? "accent" : "click", vel: 0.8 }), d);
            e.click && c % e.sub === 0 && d.push({ drum: c === 0 ? "accent" : "click", vel: 0.7 });
            for (let p of so) {
              let u = e.lanes[p]?.[c];
              u && u !== "." && d.push({ drum: p, vel: Al[u] ?? 0.7 });
            }
            let f = this.chordAt(r, i);
            return (
              c === 0
                ? d.push({ midis: s[f], vel: 0.62, dur: (60 / t.context.get().tempo) * e.beats * 0.95 })
                : a >= 8 && c === a / 2 && d.push({ midis: s[f].slice(-3), vel: 0.3, down: !1, dur: 0.5 }),
              d
            );
          },
          onStep: (r, c) => {
            let d = r < i ? -1 : this.chordAt(r, i),
              f = d !== this.pos.chord;
            if (
              ((this.pos = { bar: r, step: c, chord: d < 0 ? this.pos.chord : d, counting: r < i }),
              this.paintPlayhead(),
              f && d >= 0)
            ) {
              ((this.lookahead = !1), this.onChordChange());
              if (!c) this.lightGrip(null,e.beats);
              return;
            }
            if (!c && d >= 0) this.lightGrip(null,e.beats);
            let p = Math.floor(c / e.sub),
              u = this.chordAt(r + 1, i),
              m =
                !this.vamp() &&
                this.st.preview &&
                p === e.beats - 1 &&
                (r < i || n[u].symbol !== n[this.pos.chord].symbol);
            m !== this.lookahead && c % e.sub === 0 && ((this.lookahead = m), this.renderBoard());
            p === e.beats - 1 &&
              c % e.sub === 0 &&
              r >= i &&
              !this.vamp() &&
              n[u].symbol !== n[this.pos.chord].symbol &&
              this.preRoll(u);
          },
        })),
        this.render(),
        this.playing &&
          matchMedia("(orientation: landscape) and (max-height: 520px)").matches &&
          requestAnimationFrame(() =>
            this.view.querySelector(".iv-jam-rail")?.scrollIntoView({ block: "start", behavior: "instant" }),
          ));
    },
    chordAt(t, e) {
      let n = this.form().bars.length;
      return this.vamp() ? this.pos.chord : (((t - e + (this.startAt || 0)) % n) + n) % n;
    },
    nextChange(t) {
      let e = this.chords();
      if (!e[t] || this.vamp()) return null;
      const through = this.songMode() && this.repeat() !== "section" &&
        (this.song().sections.length > 1 || this.repeat() === "off");
      for (let n = 1; n < e.length; n++) {
        if (through && t + n >= e.length) break;
        let o = (t + n) % e.length;
        if (e[o].symbol !== e[t].symbol) return o;
      }
      return null;
    },
    nextReading(t, next) {
      if (next !== null) return this.readings()[next];
      const on = this.across(t);
      return on && Ni(this.key(), [on.chord])[0];
    },
    // The change that waits in a later section: where it stands, and the beats this chord still lasts over there.
    across(t) {
      if (this.vamp() || this.repeat() === "section" || !this.songMode()) return null;
      const sections = this._performed?.sections;
      if (!sections) return null;
      const si = this.secIdx(), ctx = this.api.context.get(), now = this.chords()[t], held = [];
      for (let n = si + 1; n < (this.repeat() === "song" ? si + sections.length + 1 : sections.length); n++) {
        const at = n % sections.length, cells = this.cells(at);
        for (const [i, token] of sections[at].entries()) {
          const chord = this.readChord(token, window.IntervalBand.ivNumeral(token, this.modeOf(ctx.scale)), ctx);
          if (chord.symbol !== now?.symbol) return { si: at, i, chord, held };
          held.push(this.beatsPer(i, 1 / (cells.filter((c) => c.bar === cells[i]?.bar).length || 1), cells[i]));
        }
      }
      return null;
    },
    // What the hand goes to next: its name and shape, and the beats of each cell that come before it.
    upNext(t) {
      const chords = this.chords(), n = chords.length, r = this.nextChange(t), on = r === null && this.across(t), held = [this.beatsPer(t)];
      if (r === null && !on) return { held };
      for (let w = t + 1; on ? w < n : w % n !== r; w++) held.push(this.beatsPer(w % n));
      if (on) return { ...this.voiced(on.chord, on.i, this._performed.sections[on.si]), si: on.si, held: held.concat(on.held) };
      return { ...this.voiced(chords[r], r), si: this.secIdx(), held };
    },
    voiced(chord, i, tokens) {
      const names = this.names(tokens);
      return { i, chord, name: names?.[i] || chord.symbol, voice: this.gripSeq((tokens || this.chords()).map((c, w) => names?.[w] || c.symbol))?.[i] };
    },
    onChordChange() {
      (this.st.follow && this.followChord(), this.paintChord(), this.paintRail(), this.railFollow(), this.momentCue());
    },
    // band moments v1 (3 Dec 2026): when the band does something of its own, say so once, in a line (the band's
    // own director decides what and when: IntervalBand.momentNow; Jam's ⋯ › Band moments turns it off)
    momentCue() {
      let B = window.IntervalBand,
        k = B && B.momentNow ? B.momentNow() : null;
      if (k === this._moment) return;
      this._moment = k;
      let M = k && window.IntervalMoments && window.IntervalMoments.words[k];
      M && this.api.receipt({ text: M[0], detail: M[1] });
    },
    // jam v2: the rail's now / next marks and the beat counter, painted in place on a change. Through the count-in the
    // first chord is the one that comes next.
    paintRail() {
      let rail = this.view.querySelector(".iv-jam-rail");
      if (!rail) return;
      let a = Math.max(0, this.pos.chord),
        r = this.nextChange(a),
        on = !!this.playing,
        live = on && !this.pos.counting;
      rail.querySelectorAll(".iv-jam-bar").forEach((li, w) => {
        let now = w === a && live,
          nx = on && w === (live ? r : a);
        (li.classList.toggle("is-now", now), li.classList.toggle("is-next", nx), li.classList.toggle("is-sel", w === a && !on));
        let slot = li.querySelector(".ivj-beat");
        if (now || nx || slot.firstChild) slot.replaceWith(this.beatSlot(w, a, nx));
      });
      this.openRow();
      this.markAhead();
      this._counted = !!this.pos.counting;
      this.paintPair();
    },
    markAhead() {
      const c = this._chart, r = this.nextChange(Math.max(0, this.pos.chord));
      this.view.querySelector(".ivj-ahead")?.classList.toggle("is-next", !!this.playing && !this.pos.counting && !this.vamp() && (r === null || (c.row >= 0 && c.cards[r].r !== c.row)));
    },
    positions() {
      let t = this.api.instrument(),
        e = this.key(),
        n = this.st.system,
        o = JSON.stringify([e.tonic, e.scale.id, t.tuning, t.capo, t.frets, n]);
      if (this._psig !== o) {
        this._psig = o;
        let s = os(e, t, n);
        (!s.length && n === "nps" && (s = os(e, t, "caged")), s.length || (s = os(e, t, "win5")), s.length || (s = os(e, t, "neck")), (this._p = s));
      }
      return this._p;
    },
    position() {
      let t = this.positions(),
        e = this.studyTools?.view(this)?.hand || t.find((n) => n.lo === this.st.posLo) || null;
      return (e || ((e = Fi(t, this.st.posLo ?? 5)), e && !e.whole && ((this.st.posLo = e.lo), this.save())), e);
    },
    stepPosition(t) {
      let e = this.positions(),
        n = this.position(),
        o = Math.max(0, e.indexOf(n.base || n)),
        s = e[(o + t + e.length) % e.length];
      if (this.response?.study) this.response.manualPosition = true;
      ((this.st.posLo = s.lo), this.save(), this.renderGuide(), this.renderBoard(!0), this.paintGrips());
    },
    followChord() {
      let t = this.readings()[Math.max(0, this.pos.chord)],
        e = this.position(),
        n = (i) => (i.lo + i.hi) / 2,
        o = this.positions().filter((i) => i.notes.some((a) => a.s <= 1 && B(a.midi - t.chord.rootPc, 12) === 0));
      if (!o.length || o.includes(e)) return;
      let s = o.reduce((i, a) => (Math.abs(n(a) - n(e)) < Math.abs(n(i) - n(e)) ? a : i));
      ((this.st.posLo = s.lo), (this.fitNext = !0), (this.fitAuto = !0));
    },
    // a beat before the change, the camera starts toward where your hand is going: it shows both
    // positions if they fit, and settles on the new one as the chord lands
    preRoll(i) {
      if (!this.st.follow || !this.board?.frame || this.vamp() || window.IntervalTouch?.handHeld?.(this.boardHost))
        return;
      let now = performance.now();
      if (this._preI === i && now - (this._preAt || 0) < 600) return;
      ((this._preI = i), (this._preAt = now));
      let t = this.readings()[Math.max(0, i)],
        e = this.position(),
        n = (x) => (x.lo + x.hi) / 2,
        o = t
          ? this.positions().filter((x) => x.notes.some((a) => a.s <= 1 && B(a.midi - t.chord.rootPc, 12) === 0))
          : [];
      if (!o.length || o.includes(e)) return;
      let s = o.reduce((x, a) => (Math.abs(n(a) - n(e)) < Math.abs(n(x) - n(e)) ? a : x)),
        b = this.rangeOf(s);
      // camera-calm v1: one move, straight to where the hand is going (framing both, then settling, read as a rubber band)
      this.board.frame(b);
    },
    rangeOf(e) {
      let n = this.api.instrument();
      // Include open strings and twelve complete stops. Follow a higher hand
      // position with the same span, without overriding a player's manual pan.
      if (this.view?.closest('[data-placebar="desk"]') && n.frets >= 12) {
        const end = e.whole || e.hi <= 12 ? 12 : Math.min(n.frets, e.hi + 1);
        return end === 12 ? {from:0, to:12, center:0, fill:true} : {from:end-11, to:end, wires:true};
      }
      // In landscape Write the editor shares the screen with the neck.
      // Use the actual playing window, including on the very first fit.
      if ((this.board?.scroller.clientWidth || innerWidth) <= 520)
        return { from: e.whole ? 0 : e.lo, to: e.whole ? 5 : Math.min(n.frets, Math.max(e.hi, e.lo + 4)), wires: true };
      return e.whole
        ? { from: 0, to: 12 }
        : window.ivLand({ from: Math.max(0, e.lo - 2), to: Math.min(n.frets, Math.max(e.hi + 2, e.lo + 7)) }, n.frets);
    },
    // ── the page. On top: the backing track you are playing (presets, transport, its sections and chords) and the
    // neck that shows the mode for each chord. Underneath: building the track (song, band, drums). ──
    repeat() {
      let t = this.st.repeat || "section";
      return !this.songMode() && (t === "off" || t === "song") ? "section" : t;
    },
    vamp() {
      return this.repeat() === "chord";
    },
    setRepeat(t) {
      ((this.st.repeat = t), (this.st.repeatTouched = !0), this.save());
      let e = this.songMode() ? this.form().name : "the progression";
      (this.api.announce(
        t === "chord"
          ? "Looping the chord"
          : t === "song"
            ? "Looping the song"
            : t === "section"
              ? `Looping ${e}`
              : "Playing through to the end",
      ),
        this.playing ? this.start() : this.render());
    },
    secIdx() {
      let t = this.song();
      return t ? Math.max(0, Math.min(this.songSec, t.sections.length - 1)) : 0;
    },
    // the bar and half each rail chord stands for, in the section on show
    cells(i = this.secIdx()) {
      let t = this.song(),
        e = [];
      if (!t) return e;
      let n = t.sections[i];
      for (let o = 0; o < n.bars; o++)
        for (let s = 0; s < (n.chords[o] || [null]).length; s++) e.push({ bar: o, half: s });
      return e;
    },
    cellIndex(t = this.songCell) {
      return t ? this.cells().findIndex((e) => e.bar === t.bar && e.half === t.half) : -1;
    },
    scrollBehavior() {
      return this.view.closest('[data-motion="reduce"]') || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    },
    railFollow() {
      if (this._rfPending) return;
      this._rfPending = !0;
      const run = () => {
        this._rfPending = !1;
        let t = this.view?.querySelector(".iv-jam-rail"),
          e = t?.querySelector(".iv-jam-bar.is-now") || t?.children[Math.max(0, this.pos.chord)];
        !t ||
          !e ||
          t.scrollWidth <= t.clientWidth + 2 ||
          ((e.offsetLeft < t.scrollLeft + 4 || e.offsetLeft + e.offsetWidth > t.scrollLeft + t.clientWidth - 4) &&
            t.scrollTo({
              left: Math.max(0, e.offsetLeft - 12),
              behavior: this.scrollBehavior(),
            }));
      };
      typeof requestAnimationFrame === "function" ? requestAnimationFrame(run) : run();
    },
    // does the beat the drums play fit a metre? (null: the style's own groove, which always fits)
    beatFits(t) {
      let e = window.IntervalBand,
        n = e.prefs.beatId && e.prefs.beats[e.prefs.beatId];
      return n ? (n.meter || "4/4") === t : null;
    },
    METER_LIST: ["4/4", "3/4", "6/8", "12/8", "5/4", "7/4", "5/8", "7/8", "9/8", "11/8"],
    // a metre, and how its bar is counted (2+2+3 or 3+2+2); a new metre starts from its usual count
    setMeter(t, g) {
      let e = this.song();
      if (!e) return;
      let G = Array.isArray(g) && g.length ? g : null;
      if (e.meter === t && String(e.groups || "") === String(G || "")) return;
      let [n, o] = t.split("/").map(Number),
        s = this.beatFits(t) === !1,
        c = this.api.context.get().meter;
      (s && window.IntervalBand.useBeat(null),
        this.editSong(
          (i) => {
            i.meter = t;
            G ? (i.groups = G) : delete i.groups;
          },
          `${t}${G ? `, counted ${G.join("+")}` : ""}${s ? ": the drums play the style's groove" : ""}`,
        ),
        (c.n !== n || c.d !== o) && this.api.context.set({ meter: { n, d: o } }),
        this.rhythm?.update());
    },
    // ── the rhythm library, at the top of Drums: tap a groove and the band plays it ──
    applyRhythm(t) {
      let e = window.IntervalBand,
        n = this.song();
      if (!n) return;
      let o =
          {
            "4/4": 16,
            "3/4": 12,
            "2/4": 8,
            "6/4": 24,
            "6/8": 12,
            "12/8": 12,
            "5/4": 20,
            "7/4": 28,
            "5/8": 10,
            "7/8": 14,
            "8/8": 16,
            "9/8": 18,
            "10/8": 20,
            "11/8": 22,
            "13/8": 26,
            "15/8": 30,
          }[t.meter] || 16,
        s = t.meter !== n.meter,
        b = Math.max(1, Math.min(4, t.bars || 1)),
        G = Array.isArray(t.groups) && t.groups.length > 1 ? t.groups : null,
        i = e.gridFor(e.prefs.style, t.meter).steps,
        a = {
          name: t.name,
          meter: t.meter,
          from: t.id,
          bars: b,
          steps: o,
          lanes: Object.fromEntries(
            Object.entries(t.lanes).map(([c, d]) => [c, typeof d == "string" ? { s: d } : { ...d }]),
          ),
          ext: structuredClone(t.ext || {}),
        },
        r = `lib-${t.id}`;
      (e.saveBeat(r, { ...e.fitBeat(a, i), name: t.name, meter: t.meter, from: t.id }),
        e.useBeat(r),
        this.editSong(
          (c) => {
            c.meter = t.meter;
            c.beatId = r;
            c.swing = t.swing ?? null;
            G ? (c.groups = G) : delete c.groups;
          },
          `${t.name}${s ? `, in ${t.meter}` : ""}`,
        ));
      if (s) {
        let [c, d] = t.meter.split("/").map(Number);
        this.api.context.set({ meter: { n: c, d } });
      }
      (this.rhythm?.update(), this.bandOn() && e.updateLoop({}), this.renderRhythmLib());
    },
    renderRhythmLib() {
      if (!this.rlibHost?.isConnected) return; // drum machine v2: the library lives inside the machine
      let t = window.IntervalBand,
        e = (this.rlib = this.rlib || { genre: null, meter: null }),
        n = this.song(),
        o = t.prefs.beatId && t.prefs.beats[t.prefs.beatId]?.from,
        s = t.RHYTHMS.filter((a) => (!e.genre || a.genre === e.genre) && (!e.meter || a.meter === e.meter)),
        i = (a, r, c, d) =>
          l(
            "div",
            { class: "ivj-chiprow", role: "group", "aria-label": a },
            [null, ...r].map((u) =>
              l(
                "button",
                {
                  type: "button",
                  class: `ivb-genre${c === u ? " is-on" : ""}`,
                  "aria-pressed": String(c === u),
                  "data-k": `ivr-lib-${a === "Genre" ? "g" : "m"}-${(u || "all").replace(/[^a-z0-9]+/gi, "-")}`,
                  onclick: () => d(u),
                },
                u || (a === "Genre" ? "All genres" : "Any time"),
              ),
            ),
          );
      be(
        this.rlibHost,
        l(
          "details",
          {
            class: "ivj-libdet",
            open: e.open || null,
            ontoggle: (a) => {
              let w = !!a.target.open;
              w !== !!e.open && ((e.open = w), this.renderRhythmLib());
            },
          },
          l(
            "summary",
            { class: "ivj-libsum", "data-k": "ivr-lib-open" },
            l("span", { class: "ivj-h3" }, "Groove library"),
            l("small", null, `${t.RHYTHMS.length} grooves from around the world`),
          ),
          e.open
            ? l(
                "div",
                { class: "ivj-rlib-in" },
                l(
                  "p",
                  { class: "iv-note ivj-h3-note" },
                  `Tap one and the band plays it${n ? `; it becomes ${n.title}'s beat, yours to change above` : ""}.`,
                ),
                i(
                  "Genre",
                  t.RHYTHM_GENRES,
                  e.genre,
                  (a) => ((e.genre = e.genre === a ? null : a), this.renderRhythmLib()),
                ),
                i(
                  "Time",
                  this.METER_LIST,
                  e.meter,
                  (a) => ((e.meter = e.meter === a ? null : a), this.renderRhythmLib()),
                ),
                s.length
                  ? l(
                      "div",
                      { class: "ivj-grooves", role: "list" },
                      s.map((a) =>
                        l(
                          "button",
                          {
                            type: "button",
                            role: "listitem",
                            class: `ivj-groove${o === a.id ? " is-on" : ""}`,
                            "aria-current": o === a.id ? "true" : null,
                            "data-k": `ivr-lib-${a.id}`,
                            title: a.note || a.name,
                            onclick: () => this.applyRhythm(a),
                          },
                          l("span", { class: "ivj-groove-n" }, a.name),
                          l("small", null, `${a.genre} \xB7 ${a.meter}${a.swing ? " \xB7 swung" : ""}`),
                        ),
                      ),
                    )
                  : l("p", { class: "iv-note" }, "No grooves match. Try another genre or time."),
              )
            : null,
        ),
      );
    },
    // with the band, there is always a track; a loop is a track of one section
    ensureSong() {
      if (this._ensuring) return !1;
      // Only a fresh, plain desktop visit gets the first rebuilt track.
      // A link, return visit or pending edit always owns its arrangement.
      const band = window.IntervalBand, first = band.sessionRows?.[0];
      if (first && location.hash === "#/jam" && !this.pending && !this.startFailed &&
          this.st.form === "four-chord" && !Object.keys(band.songs).length) {
        const entry = band.resolveTrack(first.track)?.track;
        if (entry) {
          this._ensuring = true;
          try { this.loadTrackV2(entry); } finally { this._ensuring = false; }
          return true;
        }
        if (!this.startTracks) {
          this.startTracks = band.ensureTracksV2().then(() => {
            this.startFailed = !band.resolveTrack(first.track)?.track;
            this.startTracks = null;
            if (this.jamShown() && !this.song()) this.render();
          });
        }
        be(this.view, l("p", { role:"status", class:"iv-note" }, "Opening Jam…"));
        return true;
      }
      this._ensuring = !0;
      try {
        let t = window.IntervalBand,
          e = this.api.context.get(),
          n = this.findForm(this.st.form) || At.find((s) => s.id === "four-chord") || At[0],
          o = t.newSong("loop", {
            tonic: e.tonic,
            scale: e.scale,
            tempo: e.tempo,
            meter: e.meter,
            bars: this.formBars(n),
            name: n.name,
            one: !0,
          });
        (t.saveSong(o, { ...t.songs[o], preset: "start" }), this.openSong(o, { quiet: !0 }));
      } finally {
        this._ensuring = !1;
      }
      return !0;
    },
    canUndo() {
      return !!this.pending || this.songUndo.length > 0 || (this.browserUndo?.length > 0) || !!this.rhythm?.canUndo || (this.spiceUndo?.length > 0) || (window.IntervalBand?.getSpice?.() > 0);
    },
    pushBrowserUndo(label) {
      let snap = this.snapshot ? this.snapshot() : null;
      if (!snap) return;
      this.browserUndo = this.browserUndo || [];
      this.browserUndo.push({ snap, label: label || "Track change", rig: window.IntervalBand?.prefs?.rig || null, arc: window.IntervalBand?.getArc?.() || "flat" });
      if (this.browserUndo.length > 20) this.browserUndo.shift();
      this.undoLog.push("browser");
    },
    undoBrowser() {
      if (!this.browserUndo?.length) return;
      let prev = this.browserUndo.pop();
      if (prev.id || prev.selectOnly) {
        const song = window.IntervalBand.songs[prev.snap.songId];
        if (!song) return this.api.announce("The previous song is no longer in Songs.");
        if (prev.id) delete this.st.keptFrom;
        if (!this.restoreSnapshot({ ...prev.snap, song: prev.snap.song || song }, { selectOnly: true })) return;
        return this.api.announce("Previous track restored");
      } else if (!this.restoreSnapshot(prev.snap)) return;
      if (prev.rig) window.IntervalBand?.setRig?.(prev.rig);
      if (prev.arc) window.IntervalBand?.setArc?.(prev.arc);
      this.api.announce("Previous track restored");
      this.render();
    },
    undoFromControl() {
      this.undoAny();
      // After the last change the key disappears in Play or disables in
      // Write. Stay on Undo while there are still changes to undo.
      if (document.activeElement?.dataset.k !== "jam-undo") this.focusBar();
    },
    undoAny() {
      if (this.pending) return this.cancelPreview();
      for (; this.undoLog.length; ) {
        let t = this.undoLog.pop();
        if (t === "browser" && this.browserUndo?.length) return this.undoBrowser();
        if (t === "spice" && this.spiceUndo?.length) {
          let prev = this.spiceUndo.pop();
          window.IntervalBand?.setSpice?.(prev);
          this.bandOn() && window.IntervalBand?.updateLoop?.({});
          this.api.announce(prev === 0 ? "Original progression restored" : "Reharmonization undone");
          return this.render();
        }
        if (t === "song" && this.songUndo.length) return this.undoSong();
        if (t === "drums" && this.rhythm?.canUndo) return (this.rhythm.undo(), this.render());
      }
      if (this.browserUndo?.length) return this.undoBrowser();
      if (this.songUndo.length) return this.undoSong();
      if (this.rhythm?.canUndo) return (this.rhythm.undo(), this.render());
      if (window.IntervalBand?.getSpice?.() > 0) {
        window.IntervalBand.setSpice(0);
        this.bandOn() && window.IntervalBand.updateLoop?.({});
        this.api.announce("Original progression restored");
        return this.render();
      }
    },
    paintUndo() {
      let t = this.view.querySelector("[data-k=jam-undo]");
      t && (t.disabled = !this.canUndo());
    },
    // L3 Unified Job-First Jam Track Browser: strictly lazy-loaded from track-browser.js + tracks-v2.json
    ensureTrackBrowser() {
      let B = window.IntervalBand;
      let p1 = this.loadTrackBrowser();
      let p2 = B?.ensureTracksV2 ? B.ensureTracksV2() : Promise.resolve(null);
      let p3 = B?.ensureBandText ? B.ensureBandText() : Promise.resolve(null);
      return Promise.all([p1, p2, p3]);
    },
    loadTrackV2(entry, { keepKey = !1, roleId = null } = {}) {
      let B = window.IntervalBand,
        n = this.api.context.get(),
        o = this.song(),
        s = B.songId,
        wasPlaying = !!this.playing;
      if (!entry || !B || this.refuseBar(entry)) return;
      let sid = B.newSong(entry.id, { keepKey, tonic: n.tonic, scale: n.scale, roleId });
      if (o && o.preset && !o.edited && s && s !== sid && !B.unsavedSong) B.deleteSong(s, { unusedPreset: true });
      if (entry.rigId) B.setRig?.(entry.rigId);
      if (entry.arc) B.setArc?.(entry.arc);
      if (entry.mixChain && typeof entry.mixChain.bleed === "number") B.setBleed?.(entry.mixChain.bleed);
      this.songCell = null;
      this.openSong(sid, { quiet: !0 });
      this.api.announce(`${entry.title} ready`);
      if (wasPlaying) return this.start();
      this.api.receipt({
        text: `${entry.title} loaded`,
        detail: entry.subtitle || null,
        undo: () => this.undoFromControl(),
      });
    },
    // a new track from scratch, straight into the builder (Owner: "easy access to the custom track builder")
    buildNew(kind) {
      let e = window.IntervalBand,
        r = this.api.context.get(),
        c = kind === "loop" ? (e.sessionRows ? e.ivForm(e.sessionRows[0]) : At.find((d) => d.id === "four-chord") || At[0]) : null,
        d = e.newSong(kind, {
          tonic: r.tonic,
          scale: r.scale,
          tempo: r.tempo,
          meter: r.meter,
          ...(c ? { bars: this.formBars(c), name: c.name, one: !0 } : {}),
        });
      (this.closeSheet("track"), (this.trkTerm = ""), this.openSong(d), this.revealTray());
    },
    LOOPS: [
      "axis",
      "sensitive",
      "mixorock",
      "epic",
      "aeolianvamp",
      "andalusian",
      "dorianvamp",
      "onechord",
      "blues12",
      "minorblues",
      "iiVI",
      "lushpair",
      "heavy",
      "reggae",
      "sevenrock",
      "fivedorian",
      "balkan",
      "karsilama",
    ],
    loadPreset(t) {
      let e = window.IntervalBand,
        n = this.api.context.get(),
        o = this.song(),
        s = e.songId,
        i = !!this.playing,
        a,
        r;
      if (t.startsWith("v2:") || t.startsWith("tpl:")) {
        let resolvedNow = e.resolveTrack?.(t);
        if (resolvedNow && resolvedNow.kind === "v2") {
          this.loadTrackV2(resolvedNow.track);
          return;
        }
        if (t.startsWith("v2:")) {
          e.ensureTracksV2?.().then(() => {
            let res = e.resolveTrack?.(t);
            if (res && res.kind === "v2") this.loadTrackV2(res.track);
          });
          return;
        }
      }
      if (t.startsWith("tpl:"))
        ((r = e.TEMPLATES.find((c) => c.id === t.slice(4))?.name),
          (a = e.newSong(`template:${t.slice(4)}`, {
            tonic: n.tonic,
            scale: n.scale,
            tempo: n.tempo,
            meter: n.meter,
          })));
      else {
        let c = e.progById(t.slice(4)),
          d = this.findForm(t);
        if (!c || !d || this.refuseBar({ sections: [c] })) return;
        e.applyStyle(c.style);
        let u = fo(d, n.scale) ? n.scale : Cn(d),
          h = u === n.scale ? n.tonic : Je(Se(n.tonic), u);
        let m = c.meter ? c.meter.split("/").map(Number) : null;
        ((r = `${(c.genres?.[0] || "Loop").replace(/ &.*/, "")} loop`),
          (this.st.form = t),
          (a = e.newSong("loop", {
            tonic: h,
            scale: u,
            tempo: c.tempo,
            meter: m ? { n: m[0], d: m[1] } : { n: 4, d: 4 },
            bars: this.formBars(d),
            name: r,
            one: !0,
          })));
        e.saveSong(a, { ...e.songs[a], band: e.defaultBand(c.style), style: c.style });
      }
      (e.saveSong(a, { ...e.songs[a], preset: t }),
        o && o.preset && !o.edited && s && s !== a && !e.unsavedSong && e.deleteSong(s, { unusedPreset: true }),
        (this.songCell = null),
        this.openSong(a, { quiet: !0 }),
        i && this.start(),
        this.api.announce(`${r} ready`));
      requestAnimationFrame(() =>
        this.view
          .querySelector(".ivj-preset.is-on")
          ?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: this.scrollBehavior() }),
      );
    },
    exportReceipt(state, label) {
      const message = { requested:"Download started", confirmed:label+" saved", cancelled:"Save cancelled" };
      this.api.receipt({text:message[state] || "Save failed", detail:label});
    },
    draftNotice(band) {
      const draft = band?.unsavedSong;
      if (!draft) return null;
      const { id, song, conflict } = draft;
      return l("div", { class: "iv-row ivj-unsaved", role: "alert" },
        l("span", null, draft.recovered ? `Recovered “${song.title}”. The saved song is unchanged.` :
          `“${song.title}” ${conflict ? "changed in another tab" : "isn’t saved"}. ${draft.recoverable ? "A recovery copy is on this device." : "Only in memory. Keep this tab open."}`),
        this.saveButton({ k: "jam-retry", label: conflict ? "Save as copy" : "Retry", kind: "is-small",
          onClick: async () => {
            if (this.savingDraft) return;
            this.savingDraft = true;
            this.render();
            let result;
            try { result = await band.commitDraft(draft); } catch {}
            this.savingDraft = false;
            const returnFocus = document.activeElement?.dataset.k === "jam-retry";
            if (result) {
              if (conflict) this.openSong(result, { restoring: true });
              else this.render();
              if (returnFocus) this.focusBar();
              this.api.receipt({ text: "Song saved" });
              return;
            }
            this.render();
            this.api.receipt({ text: "Still unsaved", detail: "Keep this tab open or download the draft." });
          } }, this.savingDraft),
        W({ k: "jam-draft", label: "Download draft", kind: "is-small is-quiet", onClick: async () => {
          // A separate restore file keeps both the last saved version and this edit.
          const backup = IntervalStore.exportAll();
          const library = JSON.parse(backup.keys["interval.band.v1"] || "{}");
          const copy = band.newSongId();
          library.songs = { ...library.songs, [copy]: { ...song, title: song.title + " draft" } };
          library.songId = copy;
          backup.keys["interval.band.v1"] = JSON.stringify(library);
          const result = await IntervalStore.save(JSON.stringify(backup), "interval-with-draft.json");
          this.exportReceipt(result, "Draft backup");
        } }));
    },
    render() {
      const inRoom = this.api.room.on;
      if (this.wmode === (inRoom ? "studio" : "band")) this.wmode = inRoom ? "band" : "studio";
      const studio = this.wmode === "studio", banding = this.wmode === "band";
      if ((studio || banding || this.writing()) && !this.studioStyles) {
        this.studioStyles = true;
        const drawn = !!window.IntervalStudio;
        ivPlaceStyles("studio")?.then(ok => {
          if (!ok) {
            this.studioStyles = false;
            this.api.receipt({text:"Some editor styles couldn’t load", detail:"Reopen Write to retry."});
          } else if (this.jamShown() && !drawn && (this.wmode || "play") !== "play") {
            // The editors arrived after the panel was drawn. Draw it again and keep the key in hand.
            const held = this.view.contains(document.activeElement) && document.activeElement.dataset.k;
            this.render();
            held && this.view.querySelector(`[data-k="${CSS.escape(held)}"]`)?.focus({ preventScroll: true });
          } else if (this.writing() && this.jamShown() && this.board && this._boardWidth !== this.board.scroller.clientWidth) this.fitBoard(true);
        });
      }
      window.IntervalBand?.jamFrom?.(() => this.chartSpec());
      // Reparenting boardHost during Play / Write resets native scroll.
      // Preserve the player's view when the aperture is unchanged.
      const left = this.board?.scroller.scrollLeft;
      // The pair moves whole into the new page, which drops the focus from its two buttons.
      const held = this._far?.el.contains(document.activeElement) && document.activeElement;
      let { api: t } = this,
        e = t.context.get(),
        c = this.hasBand();
      const issue = window.IntervalBand?.barIssue(this.song());
      if (issue) return be(this.view,
        l("h2", { class: "iv-h" }, this.song().title),
        l("p", { role: "alert" }, issue + " Your original is in Songs. Back it up in Settings."),
        W({ k: "jam-recover-loop", label: "Start a new loop", kind: "is-primary", onClick: () => this.buildNew("loop") }));
      if (c && !this.song() && this.ensureSong()) return;
      let n = this.key(),
        o = this.performedForm(),
        s = this.groove(),
        i = this.chords(),
        d = window.IntervalBand,
        u = this.names(),
        h = this.durs(),
        p = c ? d.STYLES[d.prefs.style] : null,
        S = this.songMode() ? this.song() : null,
        cells = S ? this.cells() : null,
        R = this.repeat(),
        // Play and Write (12 Dec 2026): a bar is changed only in Write, on its Chords tab, with the band stopped
        writing = this.writing(),
        wtab = writing ? this.wtab() : banding ? (this.btab === "rig" ? "rig" : this.tray()) : "",
        X = S && wtab === "chords" && !this.playing ? this.barInHand() : -1,
        onPhone = this.phoneStage(),
        far = this.farView(),
        pair = far || (this.phonePair() && !this.st.largeCharts),
        // what changes how the track looks or is harmonized: beside the sections on a desk, under the neck on a phone
        // the harmony control and the Circle change the chords, so they live in Write; Undo is on Write's tab row
        trackOpts = () => [
          c && this.canUndo() && !writing
            ? W({
                k: "jam-undo",
                label: "Undo",
                kind: "is-quiet is-small",
                title: "Undo the last change to the track, reharmonization, or beat",
                onClick: () => this.undoFromControl(),
              })
            : null,
          studio ? null : this.shapesButton(),
          this.shapes() && (onPhone || this.farView(true)) ? this.chartSizeButton() : null,
          ivPinButton(),
        ];
      const inviteEl = !onPhone ? this.inviteLine(S) : null;
      const deskGrid = !onPhone && !this.pending;
      ((this.guideHost = this.guideHost || l("div", { class: "iv-jg" })),
        (this.songHost = this.songHost || l("div", { class: "ivj-songtab" })),
        this.view.classList.remove("is-deck", "show-neck", "show-tool"),
        this.view.classList.toggle("is-playing", !!this.playing),
        this.view.classList.toggle("has-band", c),
        this.view.classList.toggle("no-shapes", !this.shapes()),
        (this.view.dataset.jamDesk = deskGrid ? "1" : "0"),
        (this.view.dataset.jamShapes = this.shapes() ? (far || (onPhone && this.st.largeCharts) ? "large" : "on") : "off"),
        (this.view.dataset.jamWrite = writing ? (wtab || "1") : "0"));
      let f = (m) =>
          l(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": String(m.id === this.st.form),
              class: `iv-jam-form${m.id === this.st.form ? " is-on" : ""}`,
              "data-k": `jam-form-${m.id}`,
              onclick: () => this.pickForm(m.id),
            },
            l("span", null, m.name),
            l("small", null, m.bars.slice(0, 4).join(" – ") + (m.bars.length > 4 ? " …" : "")),
          ),
        g = At.filter((m) => m.group === "study");
      this.view.classList.add("ivj2");
      // jam head 1: while Jam is on screen its tempo is the one in force, so the bar's metronome chip shows and changes it
      window.IntervalRhythm &&
        ((window.IntervalRhythm.owner = {
          name: "jam",
          active: () => this.jamShown() && /^#\/jam/.test(location.hash),
          tempo: () => ({ bpm: this.api.context.get().tempo, meter: this.song()?.meter || "4/4" }),
          set: (v) => this.api.context.set({ tempo: Math.max(30, Math.min(260, Math.round(v))) }),
        }),
        window.IntervalRhythm.repaint?.());
      this._shownForm = o;
      this._shownSong = d?.songId;
      this._shownTokens = o.full?.join(" ");
      this.paintBarChip(S, o);
      this._tProvBound || ((this._tProvBound = !0), this.api.setTransportProvider?.("jam", () => this.transportControls()));
      (be(
        this.view,
        this.draftNotice(d),
        d?.writeConflict && l("div", { class: "iv-row", role: "alert" }, d.writeConflict,
          W({ k: "jam-conflict-close", label: "Dismiss", kind: "is-small", onClick: () => { d.clearWriteConflict(); this.render(); } })),
        this.pinCopy && l("div", { class: "iv-row", role: "status" },
          `“${this.pinCopy.song.title}” has changed or was removed.${d.songId === this.pinCopy.songId ? " Showing the current song." : ""}`,
          W({ k: "jam-pin-copy", label: "Keep pinned version as a new song", kind: "is-small", onClick: async () => {
            const pin = this.pinCopy;
            if (!pin || this.copyingPin) return;
            this.copyingPin = true;
            try { await this.openVersion(pin, { copy: true, current: () => this.pinCopy === pin && this.jamShown() }); }
            finally { this.copyingPin = false; }
          } }),
          W({ k: "jam-pin-close", label: "Dismiss", kind: "is-small is-quiet", onClick: () => { this.pinCopy = null; this.render(); } })),
        // jam head 1: the track is a full-width bar at the top of Jam, not a squeezed title in the app's bar
        // in Write on an upright phone the sections take the track’s place beside the switch, so the chords and the neck keep the screen
        (inRoom && (be(this.api.room.title, this.trackBar(S, o)), this.api.room.paintMore(), true)) || this.lying()
          ? null
          : l(
              "div",
              { class: `ivj-toprow${onPhone && writing && S && S.sections.length > 1 ? " has-secs" : ""}` },
              onPhone && writing && S && S.sections.length > 1 ? this.sectionNav(S) : this.trackBar(S, o),
              this.modeSwitch(),
            ),
        this.pending ? this.previewControls(this.pending) : null,
        deskGrid ? null : inviteEl,
        // S3 + Brain v2.8 + CF2: sections, Reharm Dial (Straight · Colorful · Spicy), Circle popover, Undo, Shapes, Pin
        // phone stage: upright, the sections keep a row of their own; on its side they share the chords' row
        inRoom && !onPhone ? null : onPhone
          ? S && S.sections.length > 1 && !this.lying() && !writing && !pair
            ? l("header", { class: "iv-jam-head ivj-head ivj-head3 is-stage" }, this.sectionNav(S))
            : null
          : l(
              "header",
              { class: "iv-jam-head ivj-head ivj-head3" },
              !deskGrid && S && S.sections.length > 1 ? this.sectionNav(S) : null,
              l("span", { class: "ivj-gap" }),
              ...trackOpts(),
            ),
        deskGrid && !studio
          ? l("div", { class: "ivj-subrow" }, (S && S.sections.length > 1) || inviteEl
              ? l("div", { class: "ivj-tabline" }, S && S.sections.length > 1 ? this.sectionNav(S) : null, inviteEl) : null)
          : null,
        this._jamCue && !this.playing
          ? (() => {
              const slot = l("div", { class: "ivj-cueslot" });
              const mount = (ST) => {
                if (!slot.isConnected || !ST || !ST.cuePrompt) return;
                slot.replaceChildren(
                  ST.cuePrompt({
                    href: "#/jam",
                    title: S ? S.title : o.name,
                    placeholder: "e.g. Watch the bar 4 turnaround; try chord tones on beat 1.",
                    onSkip: () => { this._jamCue = !1; },
                    onDone: () => { setTimeout(() => { this._jamCue = !1; slot.remove(); }, 1800); },
                  }),
                );
              };
              if (window.IVStand && window.IVStand.cuePrompt) mount(window.IVStand);
              else if (window.ivStandLoad) window.ivStandLoad().then(mount, () => {});
              return slot;
            })()
          : null,
        l(
          "div",
          { class: this.responseState().study && !writing && !this.pending ? "ivj-centre is-study" : "ivj-centre" },
          this.mismatch()
            ? l(
                "div",
                { class: "iv-jam-mismatch", role: "note" },
                l(
                  "p",
                  null,
                  `${o.name} wants ${o.scale ? ve[o.scale].name : `a ${o.mode} key`}; the key is ${n.name()}.`,
                ),
                l(
                  "div",
                  { class: "iv-row" },
                  W({
                    k: "jam-fit-key",
                    label: `Play it in ${F(e.tonic)} ${ve[Cn(o)].name.toLowerCase()}`,
                    kind: "is-small",
                    onClick: () =>
                      this.api.carry({
                        label: `${o.name} in ${F(e.tonic)}`,
                        contextPatch: { scale: Cn(o), tonic: Je(Se(e.tonic), Cn(o)) },
                        why: "the progression needs it",
                      }),
                  }),
                  W({
                    k: "jam-fit-form",
                    label: "Pick a progression for this key",
                    kind: "is-small is-quiet",
                    onClick: () => this.fitForm(),
                  }),
                ),
              )
            : null,
          this.chartRow(S, l(
            "ol",
            { class: `iv-jam-rail${pair ? " ivj-index" : this.shapes() ? " ivj-gripped" : ""}${onPhone && this.st.largeCharts ? " is-large" : ""}`, "aria-label": S ? `${o.name} chords` : "Progression" },
            (() => {
              const optSeq = !pair && this.shapes() ? this.gripSeq(i.map((m, w) => u?.[w] || m.symbol)) : null;
              return i.map((m, w) => {
                let y = u?.[w] || m.symbol,
                  cell = cells?.[w],
                  number = cell ? String(cell.bar + 1) + (h[w] < 1 ? (cell.half ? "b" : "a") : "") : String(w + 1),
                  v = ivRoman((o.full || o.bars)[w]),
                  fn = this.fnOf(v);
                return l(
                  "li",
                  {
                    class: `iv-jam-bar${h[w] < 1 ? " is-half" : ""}${cell?.half ? " is-second" : ""}${w === X ? " is-edit" : ""}`,
                    "data-fn": fn || null,
                  },
                  l(
                    "button",
                    {
                      type: "button",
                      "data-k": `jam-bar-${w}`,
                      "aria-pressed": S ? String(w === X) : null,
                      "aria-label": `${h[w] < 1 ? "Half bar" : "Bar"} ${number}: ${y}, ${v}${fn ? `, ${fn}` : ""}${this.readings()?.[w]?.chordMode ? `, ${this.readings()[w].chordMode.name}` : ""}${this.playing ? " — jump here" : S && writing ? " — change this chord" : " — hear this chord"}`,
                      // A native click commits a completed tap or key activation.
                      // A swipe along a long chart must not audition a chord.
                      onclick: () => this.seek(w),
                    },
                    l("span", { class: "iv-jam-bar-n" }, number),
                    l("strong", { class: "iv-jam-sym" }, y),
                    // jam head 2: two lines, chord over numeral and function; the chord's mode is named once, under
                    // the neck, for the chord in hand (it was a third and fourth line on every card)
                    l(
                      "span",
                      { class: "ivj-numrow" },
                      l("span", { class: "iv-jam-num" }, v),
                      fn ? l("span", { class: "ivj-fn" }, fn) : null,
                    ),
                    !pair && this.shapes() ? this.gripFor(y, v, w, optSeq ? optSeq[w] : null) : null,
                    l("span", { class: "ivj-beat", "aria-hidden": "true" }),
                  ),
                );
              });
            })(),
          )),
          far ? this.farPair() : pair ? l("div",{class:"ivj-pair"}) : null,
          studio ? (deskGrid ? l("div", { class: "ivj-studio-stage" }, window.IntervalStudio?.rigPanel(this, true)) : window.IntervalStudio?.rigPanel(this, true)) : l(
            "div",
            { class: `iv-jam-stage${onPhone ? " is-stage" : ""}${onPhone && writing ? " is-editing" : ""}${writing ? ` is-write is-w-${wtab}` : ""}` },
            onPhone
              ? // phone stage: the neck first, the bar's editor against it, then the reading and the options
                l(
                  "div",
                  { class: "iv-jam-pin" },
                  this.boardHost,
                  writing ? this.inspector(f, g, s, e) : null,
                  this.guideHost,
                  this.inviteLine(S),
                  inRoom ? null : l("div", { class: "ivj-opts", role: "group", "aria-label": "Track options" }, ...trackOpts()),
                )
              : l("div", { class: "iv-jam-pin" }, this.guideHost, this.boardHost),
          ),
          (!onPhone && writing) || (banding && this.btab !== "replies") ? this.inspector(f, g, s, e) : null,
        ),
      ),
        this.api.room.panel((writing && this.api.room.desk) || banding),
        held && held.focus({ preventScroll: true }),
        this.api.paintTransport?.(),
        this.paintSheets(f, g, s, e),
        S && X >= 0 && this.renderChords(),
        wtab === "arrangement" && S && this.renderSongTab(),
        this.sheetOpen("prog") && d && this.renderLibrary(),
        wtab === "band" && c && this.renderBand(),
        wtab === "drums" && c && (this.renderRhythmLib(), this.drumsCustom && this.renderRhythm()),
        this.paintRail(),
        !studio && this.renderGuide(),
        this.fitChart(),
        !studio && this.renderBoard(!this.boardFitted),
        left && (this.board.scroller.scrollLeft = left),
        inRoom || this.showEditor(wtab),
        c || this.tray() !== "band" || this.renderGrid());
      if (this.st.largeCharts && this.shapes()) this.railFollow();
      const state = this.responseState();
      if (state.study && !writing && !studio && (!this.pending || this.pending.response)) {
        if (!this.pending && !this.studyTools) ivStudyLoad().then(study=>{
          this.studyTools = study;
          if (state === this.responseState() && this.jamShown() && !this.writing() && this.wmode !== "studio") {
            this.renderGuide();
            this.renderBoard(true);
          }
        },()=>{});
        const attach = () => {
          if (state === this.responseState() && this.jamShown())
            window.IVBandResponse.ending(this,state,l);
        };
        if (window.IVBandResponse) attach();
        else this.loadResponse().then(attach,()=>{});
      }
    },
    // Only explicit keeps and snapshots own a response. The live object
    // includes callbacks, a DOM button and transport revisions.
    responseRecord(state) {
      const c = state?.choice, study = state?.study === true;
      const sound = ["moonlight","meta","ep","piano"].includes(state?.voice) ? {voice:state.voice} : {};
      if (!["steady","responsive","trade"].includes(c?.mode))
        return study || sound.voice ? {v:1,study,choice:null,...sound} : undefined;
      const level = x => [0,1,2].includes(x) ? x : 1;
      const choice = {mode:c.mode,space:level(c.space),variation:level(c.variation),turn:c.turn === 4 ? 4:2};
      if (study && c.mode === "steady") choice.guide = c.guide === true;
      return {v:1,study,choice,...sound};
    },
    restoreResponse(record) {
      const value = record?.v === 1 ? this.responseRecord(record) : null;
      this.response = {id:window.IntervalBand.songId,...value};
    },
    responseState(underlying = false) {
      if (!underlying && this.pending?.response) return this.pending.response;
      if (!this.response || this.response.id !== window.IntervalBand.songId)
        this.restoreResponse(this.song()?.jamResponse);
      // The dock can open the input before Improvise is loaded. Use the
      // same Short replies default, preserving explicit Original (null),
      // practice prompts and a deliberately chosen backing.
      const state = this.response;
      // Low Tide has its own piano accompaniment. A deliberate Duet choice
      // still silences it without changing other songs or the stored mix.
      if (this.song()?.trackV2Id === "v2:low-tide") state.fullBand ??= true;
      if (!this.pending && !state.study && ivLiveListenActive()) {
        if (state.choice === undefined)
          state.choice = {mode:"responsive", space:1, variation:2, turn:2, revision:state.revision = (state.revision || 0) + 1};
        if (["responsive","trade"].includes(state.choice?.mode)) state.fullBand ??= false;
      }
      return state;
    },
    loadResponse() {
      return ivLate("band-response.js?v=@@HASH:band-response.js@@",()=>!!window.IVBandResponse);
    },
    guideShape(sec) {
      return sec && /^I (vi IV|V vi) (IV|iv)$/.test(window.IntervalBand.sectionTokens(sec).join(" "));
    },
    openResponse() {
      if (this.wmode !== "play" && !this.api.room.on) {
        this.wmode = "play";
        this.render();
      }
      const state = this.responseState();
      if (!state) return;
      this.loadResponse().then(() => {
        if (this.jamShown() && state === this.responseState()) {
          window.IVBandResponse(this, state, { W, l });
        }
      }, () => {
        this.api.receipt({ text: "Band response unavailable. Try again." });
      });
    },
    responseButton() {
      const state = this.responseState();
      if (state.study) state.canGuide = !!this.guideShape(this.pending?.song?.sections[0] || this.song()?.sections[this.secIdx()]);
      const button = W({k:"jam-response",label:this.api.room.on ? "Band" : state.lesson ? "Improvise" : state.choice?.guide ? "Guide" : window.ivReplyName(state.choice) || "Improvise",
        kind:"is-small",onClick:async () => {
          if (button.disabled) return;
          if (this.api.room.on) return this.wmode === "band" ? this.closePanel() : this.openBand();
          button.disabled = true;
          try {
            await this.loadResponse();
            if (this.jamShown() && state === this.responseState() && button.isConnected)
              window.IVBandResponse(this,state,{W,l});
          } catch { this.api.receipt({text:"Band response unavailable. Try again."}); }
          finally { button.disabled = false; }
        }});
      button.setAttribute("aria-haspopup","dialog");
      button.setAttribute("aria-label",this.api.room.on ? "Band: replies, players, drums and rig" : "Improvise · Band response");
      this.api.room.on && button.setAttribute("aria-pressed",String(this.wmode === "band"));
      button.toggleAttribute("data-active", !!state.choice?.mode);
      button.toggleAttribute("data-listening", !!ivLiveListenActive());
      state.open = () => this.api.room.on ? this.openBand("replies") : this.openResponse();
      state.button = button;
      if (this.pending?.saving) button.disabled = true;
      if ((state.choice || state.study || ivLiveListenActive()) && !state.paint) {
        const bind = () => {
          if (state.button === button && state === this.responseState()) window.IVBandResponse.bindState(this,state);
        };
        if (window.IVBandResponse) bind();
        else this.loadResponse().then(bind,()=>{});
      } else state.paint?.((this.playing || this.pending?.listening) && window.IntervalBand.position());
      return button;
    },
    // S3: Unified Transport Bar controls rendered inside the single persistent .iv-dock
    transportControls() {
      if (this.pending && !this.playing && !this.bandStarting) return [W({ k: "jam-play", label: this.pending.params?.routine === true ?
        (this.pending.listening ? "Stop" : "Play") : this.pending.listening ? "Stop preview" : "Play preview",
        kind: "is-primary", onClick: () => this.auditionPreview() }), this.pending.response ? this.responseButton() : null].filter(Boolean);
      let t = this.api,
        e = t.context.get(),
        c = this.hasBand(),
        S = this.songMode() ? this.song() : null,
        o = this.form(),
        R = this.repeat(),
        meter = S?.meter || `${e.meter?.n || 4}/${e.meter?.d || 4}`;
      const playButton = W({
          k: "jam-play",
          label: this.bandStarting
            ? this.startLabel()
            : this.playing
              ? "Stop"
              : "Play",
          icon: this.playing || this.bandStarting ? "stop" : "play",
          kind: "is-primary iv-jam-play",
          title: this.bandStarting
            ? "Cancel band start (Space)"
            : this.playing
              ? "Stop (Space)"
              : S && S.sections.length > 1
                ? `Play from ${o.name} (Space)`
                : "Play (Space)",
          onClick: () => this.primary(),
        });
      playButton.setAttribute("aria-label", this.bandStarting ? "Cancel band start" : this.playing ? "Stop band" : "Play band");
      this.startButton = this.bandStarting ? playButton : null;
      if (this.bandStarting) playButton.setAttribute("aria-description",playButton.textContent.trim());
      const inRoom = this.api.room.on;
      return [
        playButton,
        this.tempoKnob(e),
        inRoom && !this.api.room.desk ? null : l(
          "button",
          {
            type: "button",
            class: "ivj-meter-pill",
            "data-k": "jam-meter-pill",
            title: `Time signature: ${meter}. Tap to change`,
            "aria-label": `Time signature ${meter}. Change`,
            onclick: () => this.showMeter(),
          },
          meter,
        ),
        this.loopButton(R, S),
        this.api.room.desk ? this.api.room.tools : null,
        l("span", { class: "ivj-gap" }),
        inRoom ? [
          W({ k: "jam-write", label: "Write", kind: "is-small", pressed: this.writing(), title: "Change the chords and the sections", onClick: () => this.writing() ? this.closePanel() : this.openWrite() })] : null,
        c && (inRoom || !this.phoneStage()) ? this.responseButton() : null,
        ...ivTransportListenControls(),
        ...(() => {
          const rec = window.IntervalBand?.recorder;
          if (!rec) return [];
          const rst = rec.state();
          if ((inRoom || this.phoneStage()) && !rst.recording && !rst.hasTake) return [];
          const out = [
            W({
              k: "jam-rec",
              label: rst.recording
                ? `Stop Rec (${Math.floor(rst.seconds / 60)}:${String(Math.floor(rst.seconds % 60)).padStart(2, "0")})`
                : "Rec",
              pressed: rst.recording,
              kind: rst.recording ? "is-small is-primary" : "is-small is-quiet",
              title: rst.recording ? "Stop recording and finish WAV take" : "Record band mix + mic/interface to WAV",
              onClick: () => (rst.recording ? rec.stop() : rec.start()),
            }),
          ];
          if (!rst.recording && rst.hasTake) {
            out.push(
              W({
                k: "jam-rec-save",
                label: "Save WAV",
                kind: "is-small is-quiet",
                title: `Download recorded WAV (${rst.seconds}s)`,
                onClick: () => rec.download(),
              }),
            );
          }
          return out;
        })(),
        inRoom && !this.api.room.desk ? null : l("div", { class: "ivj-dock-cue" },
          window.IVBandResponse?.ending(this, this.responseState(), l, true),
          l("p", { class: "ivj-cue", "aria-hidden": "true" }, ...this.cueParts()),
          c && !inRoom && this.phoneStage() && this.wmode !== "studio" && !this.writing() ? this.responseButton() : null),
      ].flat().filter(Boolean);
    },
    // In the room, Write and Band share the side panel with every other window. Band holds what Studio, Improvise and the
    // Drums tab held: how the band answers you, who plays, the beat and the rig.
    // Leaving for another window or another view closes the editor without starting it again.
    dropPanel() {
      if (this.wmode === "write" || this.wmode === "band") this.setMode("play", true);
    },
    openWrite() {
      this.toStage(() => { this.winsp = "chords"; this.api.room.undock(); this.setMode("write"); });
    },
    openBand(tab = this.btab || "replies") {
      this.toStage(() => {
        this.btab = tab;
        this.wmode = "band";
        const open = this.api.room.docked;
        if (tab === "replies") return this.render(), open?.matches(".iv-response") || this.openResponse();
        open?.close();
        this.render();
      });
    },
    toStage(then) {
      if (this.jamShown()) return then();
      this.api.room.go("jam");
      const wait = (n) => this.jamShown() ? then() : n && setTimeout(wait, 50, n - 1);
      wait(40);
    },
    closePanel() {
      if (this.wmode === "band" && this.btab === "replies" && this.api.room.docked) return this.api.room.docked.close();
      this.setMode("play");
    },
    repliesClosed() {
      if (this.wmode === "band" && this.btab === "replies") this.setMode("play");
    },
    sideHead(name, tabs) {
      return l("header", { class: "iv-side-head" }, l("h2", null, name), tabs || null,
        W({ k: "side-close", title: "Close (Esc)", icon: "close", kind: "is-quiet", onClick: () => this.closePanel() }));
    },
    bandHead() {
      return [this.sideHead("Band"), Ne({ k: "jam-band", label: "Band", size: "is-tabs", value: this.btab, onChange: (v) => this.openBand(v), options: [
        { value: "replies", label: "Replies", title: "How the band answers what you play" },
        { value: "players", label: "Players", title: "Who plays, and how loud" },
        { value: "drums", label: "Drums", title: "The groove, or your own beat" },
        { value: "rig", label: "Rig", title: "Amps, pedals and room" }] })];
    },
    // Brain v2.8: the harmony control (reharmonization, layer 2) with instant Undo. 12 Dec 2026, Owner: the three steps
    // are named for what they do to the chords: As written (0) · Added color (1) · Swapped chords (2)
    circleButton() {
      return W({
        k: "jam-circle",
        label: "Circle",
        icon: "fifths-compass",
        kind: "is-quiet is-small ivj-circlebtn",
        title: "Show this song on the Circle of Fifths",
        onClick: () => this.openCirclePopover(),
      });
    },
    reharmDial() {
      let B = window.IntervalBand;
      let cur = B && B.getSpice ? B.getSpice() : 0;
      let seg = Ne({
        k: "jam-spice",
        label: "Harmony",
        size: "is-small",
        value: cur,
        options: [
          { value: 0, label: "As written", title: "The chords as the track has them" },
          { value: 1, label: "Added color", title: "The same chords with sevenths, ninths and richer voicings" },
          { value: 2, label: "Swapped chords", title: "Some chords swapped: borrowed from the parallel key, or a tritone away" },
        ],
        onChange: (v) => {
          if (v === cur) return;
          this.spiceUndo = this.spiceUndo || [];
          this.spiceUndo.push(cur);
          this.undoLog.push("spice");
          B && B.setSpice && B.setSpice(v);
          if (v > 0 && typeof ivLate === "function" && !window.IntervalBrain) {
            try { ivLate("music-brain.js").then(() => { this.bandOn() && B && B.updateLoop && B.updateLoop({}); this.render(); }); } catch {}
          }
          this.bandOn() && B && B.updateLoop && B.updateLoop({});
          this.api.announce(["Harmony as written", "Harmony with added color", "Harmony with substitutions"][v] || "Harmony updated");
          this.render();
        },
      });
      seg.classList.add("ivj-spice");
      seg.prepend(Be("spice-dial", "ivj-spice-ic"));
      if (cur > 0) seg.classList.add("is-active");
      return seg;
    },
    // CF2: Contextual Jam Fifths Compass / Circle Popover projecting active chart onto IVCircle (lazy-loaded)
    openCirclePopover() {
      this.sheets = this.sheets || {};
      let sh = this.sheets.circle;
      if (!sh) {
        sh = this.sheets.circle = vo({
          title: "Circle of Fifths",
          id: "ivj-circle",
          onClose: () => {
            requestAnimationFrame(() => this.view.querySelector("[data-k=jam-circle]")?.focus({ preventScroll: !0 }));
          },
        });
        sh.el.classList.add("ivj-sheet", "ivj-sheet-circle");
        (this.view.closest(".iv") || document.body).append(sh.el);
      }
      sh.open();
      this.paintCirclePopover(sh);
    },
    paintCirclePopover(sh) {
      let body = sh.body;
      let mount = () => window.IVCircle.jamPopover.call(this, sh, { be, l, W, normJamRoman });
      if (window.IVCircle) mount();
      else {
        be(body, l("p", { class: "iv-note", role: "status" }, "Opening Circle of Fifths…"));
        ivCircleReady().then(mount, () => be(body, l("p", { class: "iv-note" }, "Circle of Fifths didn’t load.")));
      }
    },
    // ── jam v2 (30 Nov 2026) ──
    // a chord's function, read from the numeral the card prints (dev/design/CUT_PAPER.md, colour paper)
    fnOf(v) {
      let m = /^([\u266d\u266fb#]?)([ivIV]+)/.exec(String(v || "").trim());
      if (!m) return null;
      let b = m[2].toUpperCase(),
        flat = m[1] === "\u266d" || m[1] === "b",
        sharp = m[1] === "\u266f" || m[1] === "#";
      if (sharp) return null;
      if (flat) return b === "III" ? "home" : b === "VI" ? "away" : b === "VII" ? "tension" : null;
      // jam head 2: a dominant seventh on II, III, VI or VII is borrowed from the key it points to (V7 of V, of vi, ...):
      // it pulls, so it is tension, whatever its degree would be at home (City Pop's III7 read "home")
      if (/^(II|III|VI|VII)$/.test(m[2]) && /^(7|9|11|13)(?!\d)/.test(String(v).trim().slice(m[0].length))) return "tension";
      return { I: "home", III: "home", VI: "home", II: "away", IV: "away", V: "tension", VII: "tension" }[b] || null;
    },
    gripSeq(syms) {
      let C = window.FWChart, CH = window.IntervalChords;
      if (!C) return null;
      let p = this.position(),
        near = p && !p.whole ? [p.lo, p.hi] : null,
        x = this.api.context.get(),
        sk = [syms.join(","), near ? near.join("-") : "", x.tuning, x.capo, x.instrument, x.frets].join("|");
      this._gripSeq = this._gripSeq || new Map();
      let cached = this._gripSeq.get(sk);
      if (cached) return cached;
      let vs = syms.map((s) => {
        try {
          if (!s) return null;
          let shape = s;
          if (x.capo && CH) {
            const chord = CH.parse(s);
            if (!chord) return null;
            const shift = n => CH.rootFor(n.pc - x.capo, chord.q);
            shape = CH.make(shift(chord.root), chord.q, chord.bass && shift(chord.bass)).ascii;
          }
          return C.voice(shape, near);
        } catch { return null; }
      });
      if (CH && CH.optimizeFingering) {
        try { vs = CH.optimizeFingering(vs, { loop: true }); } catch {}
      }
      this._gripSeq.set(sk, vs);
      if (this._gripSeq.size > 24) this._gripSeq.delete(this._gripSeq.keys().next().value);
      return vs;
    },
    // the grip for a card: the chord book's grip that sits in the hand position the neck shows, so grip and scale meet
    gripFor(y, v, w, optVoice) {
      let C = window.FWChart;
      if (!C) return null;
      let p = this.position(),
        near = p && !p.whole ? [p.lo, p.hi] : null,
        x = this.api.context.get(),
        homePc = this.key().tonicPc,
        matched = y === "Fm" && !x.capo && x.tuning === "standard" &&
          (this.responseState().study || this.chords().some(c => c.symbol === "F")),
        fsig = !matched && optVoice && optVoice.fingers ? optVoice.fingers.join("") : "",
        k = [w, y, v, fsig, near ? near.join("-") : "", x.tuning, x.capo, x.instrument, x.frets, x.hand, homePc, matched].join("|");
      this._grips = this._grips || new Map();
      let g = this._grips.get(k);
      if (!g) {
        let f = null;
        try {
          let shape = y;
          if (x.capo) {
            const book = window.IntervalChords, chord = book?.parse(y);
            if (!chord) return null;
            const shift = n => book.rootFor(n.pc - x.capo, chord.q);
            shape = book.make(shift(chord.root), chord.q, chord.bass && shift(chord.bass)).ascii;
          }
          // Keep Practice's four-string F → Fm change, including the
          // pitches heard on tap. Other positions use their own book grip.
          if (matched) f = ivTools.grip(y,homePc,true,{near,compact:true,passive:true});
          f ||= C.element(shape, { num: v, caption: !1, near, homePc, compact: true, voice: optVoice || null, interactive: !1 });
          if (f && x.capo) {
            const pc = window.IntervalChords.parse(y).pcs;
            if (f.dataset.pcs.split(",").some(n => !pc.has(+n))) return null;
          }
        } catch {}
        if (!f) return null;
        g = l("span", { class: "ivj-grip" }, f);
        (this._grips.set(k, g), this._grips.size > 96 && this._grips.delete(this._grips.keys().next().value));
      }
      return g;
    },
    // Two large grips on the phone. Use the same cached chart for the
    // printed shape, its audition and the light. The rail keeps every jump.
    phonePair() {
      return this.phoneStage() && !this.lying() && !this.writing() && this.shapes() &&
        !matchMedia("(forced-colors: active)").matches;
    },
    pairGrip(i, chord) {
      if (!chord) return null;
      const names = this.names(), name = names?.[i] || chord.symbol;
      const voice = i == null ? null : this.gripSeq(this.chords().map((c, w) => names?.[w] || c.symbol))?.[i];
      return this.gripFor(name, chord.numeral, i ?? "next", voice);
    },
    paintPair() {
      const pair = this.view.querySelector(".ivj-pair");
      if (!pair) return;
      if (pair === this._far?.el) return this.paintFar();
      const a = Math.max(0,this.pos.chord), r = this.nextChange(a);
      const now = this.chords()[a], next = this.nextReading(a,r)?.chord;
      const cell = (label,i,chord) => {
        const name = i == null ? chord?.symbol : this.names()?.[i] || chord?.symbol;
        const head = l("span",{class:"ivj-caption"},l("small",null,label),name && l("strong",null,name));
        const grip = this.pairGrip(i,chord);
        if (i == null) return l("div",null,head,grip);
        return l("button",{type:"button","data-bar":i,onclick:()=>this.seek(i)},head,grip);
      };
      const hold = this.vamp() || this.repeat() !== "off";
      pair.replaceChildren(cell("Now",a,now),cell(next ? "Next" : hold ? "Hold" : "End",r,next));
    },
    // ── Large charts on a desk screen: the chord now and the one after it, to read with a guitar in the hands. The two
    // frames, their labels and the count stay where they are. Only the chords travel, one frame to the left at a change.
    farView(on = this.st.largeCharts) {
      return !!on && this.shapes() && !this.phoneStage() && !this.writing() && this.wmode !== "studio" &&
        !this.pending && !this.responseState().study;
    },
    farPair() {
      if (this._far) return this._far.el;
      const f = (this._far = { turn: 0, chords: [], now: l("small"), next: l("small", null, "Next"), where: l("small", { class: "ivj-where" }),
        count: l("b", { class: "ivj-count", "aria-hidden": "true" }), beats: l("span", { class: "ivj-beat", "aria-hidden": "true" }) });
      f.frames = [
        l("button", { type: "button", "data-k": "jam-now", onclick: () => this.seek(f.at) }, l("span", { class: "ivj-caption" }, f.now), f.beats),
        l("button", { type: "button", "data-k": "jam-next", onclick: () => (f.up.si === this.secIdx() ? this.seek(f.up.i) : this.selectSection(f.up.si)) },
          l("span", { class: "ivj-caption" }, f.next, f.count), f.where),
      ];
      return (f.el = l("div", { class: "ivj-pair is-far" }, ...f.frames));
    },
    paintFar() {
      const f = this._far, a = Math.max(0, this.pos.chord), up = this.upNext(a), now = this.voiced(this.chords()[a], a),
        was = f.chords, step = this.playing && was[0]?.name !== now.name && was[1]?.name === now.name;
      if (step) f.turn++;
      // Three sets of drawings take turns, so the shape that leaves and the same shape coming back can share the screen.
      f.chords = [now, up.chord && up].map((c, k) => {
        if (!c) return null;
        const grip = this.gripFor(c.name, c.chord.numeral, "far" + ((f.turn + k) % 3), c.voice);
        return was.find((o) => o?.name === c.name && o.grip === grip) ||
          { name: c.name, grip, el: l("span", { class: "ivj-chord" }, l("strong", null, c.name), grip) };
      });
      const slide = step && this.scrollBehavior() === "smooth";
      if (step) f.gone = slide && was[0].el;
      for (const el of f.el.querySelectorAll(".ivj-chord")) if (el !== f.gone && !f.chords.some((c) => c?.el === el)) el.remove();
      f.chords.forEach((c, k) => {
        if (!c || c.el.parentNode === f.frames[k]) return;
        f.frames[k].prepend(c.el);
        c.el.style.setProperty("--ink", ivInkWidth(c.el.firstChild, (f.font ||= ivInkFont(c.el.firstChild))).toFixed(2));
      });
      if (slide) {
        const gone = f.gone, ride = (el, from, to) => el.animate({ transform: [`translateX(${from}%)`, `translateX(${to}%)`] },
          { duration: Math.min(360, 36000 / this.api.context.get().tempo), easing: "cubic-bezier(.4,0,.2,1)" });
        for (const c of f.chords) c && ride(c.el, 100, 0);
        ride(gone, 0, -100).onfinish = () => gone.remove();
      }
      f.up = up;
      f.at = a;
      f.next.textContent = up.chord ? "Next" : this.vamp() || this.repeat() !== "off" ? "Hold" : "End";
      f.where.textContent = up.chord && up.si !== this.secIdx() ? (up.i ? "in " : "to ") + this.song().sections[up.si].name : "";
      f.frames.forEach((el, k) => {
        const c = f.chords[k], i = k ? (up.si === this.secIdx() ? up.i : null) : a;
        el.disabled = !c;
        i == null ? el.removeAttribute("data-bar") : (el.dataset.bar = i);
        el.setAttribute("aria-label", c ? `${k ? "Next" : "Now"}: ${c.name}${this.playing ? " — jump here" : " — hear this chord"}` : f.next.textContent);
      });
      // The beats of a hold are counted from where it began. One too long to draw beat by beat shows the bar in hand.
      const left = up.held.reduce((x, y) => x + y, 0), counting = this.playing && this.pos.counting, key = counting || f.chords.map((c) => c?.name).join("|");
      f.left = left;
      if (!this.playing || f.run?.key !== key || left > f.run.total) {
        const long = left > 16, bar = window.IVBeat.bar((counting ? [this.barBeats()] : long ? up.held.slice(0, 1) : up.held).flatMap((n) => window.IVBeat.ctxGroups(n)), counting ? "is-count" : "");
        f.run = { key, long, bar, total: left };
        f.beats.replaceChildren(bar.el);
      }
      this.paintCount();
    },
    paintCount() {
      const f = this._far;
      if (!f?.run || f.at !== Math.max(0, this.pos.chord)) return;
      const beat = this.playing ? this.beatIn(f.at) : -1, left = f.left - Math.max(0, beat), counting = this.playing && this.pos.counting;
      f.now.replaceChildren(...(counting ? ["Starts", l("b", { class: "ivj-count" }, this.barBeats() - beat)] : ["Now"]));
      f.count.textContent = counting || beat < 0 || !f.up.chord ? "" : left;
      f.run.bar.set(beat < 0 ? -1 : counting || f.run.long ? beat : f.run.total - left);
    },
    lightGrip(t, beats) {
      if (!this.jamShown()) return;
      const f = this.view.querySelector(".ivj-pair > :first-child figure.fw-chart, .iv-jam-bar.is-now figure.fw-chart");
      if (!f) return;
      if (!t) return window.IntervalLight?.strumChart(f,false,.62,57*beats/this.api.context.get().tempo,14);
      // One impression per chord. Follow the accompaniment at the audible
      // change, never the transport's next loop or an unrelated fill.
      const p=window.IntervalBand.transport?.position?.(), m=t.mark;
      // a bar line can pass between the two looks at the clock
      const arr=p?.mark===m ? p.arr : null, events=arr?.events;
      const end=arr?.marks.find(x=>x.t>m.t)?.t ?? m.t+60*t.beats/t.tempo;
      let vel=.62, dur=end-m.t, delay=0;
      if (events) {
        for (let i=0;i<events.length;i++) {
          const a=events[i];
          if (a.t>m.t+.08 || a.t>=end) break;
          if (a.t<m.t-.035 || !(a.inst==='keys'&&a.k==='on' || a.inst==='gtr'&&a.k==='pluck')) continue;
          vel=a.v;
          delay=1000*(a.t-p.sec);
          let release=end;
          for (let j=i+1;j<events.length&&events[j].t<end;j++) {
            const b=events[j];
            if (b.inst===a.inst && (a.inst==='keys' ? b.k==='off'&&b.n===a.n :
              (b.k==='damp'||b.k==='pluck')&&(b.s===a.s||b.s===-1))) { release=b.t; break; }
          }
          dur=Math.max(.03,release-a.t);
          break;
        }
      }
      window.IntervalLight?.strumChart(f,false,vel,dur,16,delay);
    },
    railFigure(i) {
      const pair = this.view.querySelector(".ivj-pair");
      if (pair) return pair.querySelector(`[data-bar="${i}"] figure.fw-chart`) || this.pairGrip(i,this.chords()[i])?.querySelector("figure.fw-chart");
      return this.view.querySelectorAll(".iv-jam-rail > li")[i]?.querySelector("figure.fw-chart");
    },
    // a new hand position, chosen by hand: each card's grip moves into it (a position the band's follow picks does not)
    paintGrips() {
      if (this.view.querySelector(".ivj-pair")) return this.paintPair();
      let rail = this.view.querySelector(".iv-jam-rail.ivj-gripped");
      if (!rail) return;
      let u = this.names(),
        o = this.performedForm(),
        ch = this.chords(),
        cells = [...rail.querySelectorAll(".iv-jam-bar")],
        syms = cells.map((_, w) => u?.[w] || ch[w]?.symbol),
        seq = this.gripSeq(syms);
      cells.forEach((li, w) => {
        let old = li.querySelector(".ivj-grip"),
          y = syms[w],
          v = ivRoman((o.full || o.bars)[w]),
          g = y ? this.gripFor(y, v, w, seq ? seq[w] : null) : null;
        g && old && g !== old && old.replaceWith(g);
      });
      this.fitChart();
    },
    // ── the chart on a desk: every bar of the section is on screen, at the largest shapes the room over the neck allows.
    // `bars` holds how many chords each bar has. A half bar keeps most of a bar's width, and a split bar opens the same
    // column in every row, so the bar lines still stand above each other. `ahead` is the card of what follows: it takes
    // the free end of the last row, or a column of its own beside a full grid.
    chartRows(bars, per, W, H, cap, gap, half, ahead) {
      const rows = Math.ceil(bars.length / per), tracks = [];
      for (let p = 0; p < per; p++) tracks.push(bars.some((c, i) => i % per === p && c > 1) ? 2 : 1);
      const pairs = tracks.filter((c) => c > 1).length, own = ahead === "own" || (ahead && !(bars.length % per)),
        room = W - gap * (per + pairs - !own), share = (half) => per + pairs * (2 * half - 1);
      half ||= pairs && (room / share(0.66)) * 0.66 < 84 ? 1 : 0.66;
      const tail = own ? Math.max(100, Math.min(150, (room / (share(half) + 0.5)) / 2)) : 0, full = (room - tail) / share(half);
      return { per, rows, tracks, half, tail, full, narrow: pairs ? full * half : 0, h: Math.min(cap, (H - gap * (rows - 1)) / rows) };
    },
    chartPlan(bars, W, H, cap, shapes, ink, gain, ahead) {
      const gap = 6, n = bars.length, high = (p) => Math.min(cap, H - (p.rows - 1) * (28 + gap)),
        // the narrowest card sets the one scale of the section
        lay = (per, open) => [0.66, 1].map((half) => {
          const p = this.chartRows(bars, per, W, H, cap, gap, half, open ? "own" : ahead), fit = ivGripFit(p.narrow || p.full, open ? high(p) : p.h, ink);
          return { ...p, g: fit.u * Math.min(1, fit.type / 16) };
        }).reduce((a, b) => (b.g > a.g * 1.05 ? b : a));
      let best = null, most = 0;
      if (shapes) for (let per = Math.min(16, Math.max(4, n)); per >= 4; per--) {
        // whole phrases: fours, or an even split of the section. Rows that are nearly even have to earn it.
        const even = per >= n || !(n % per);
        if (!even && per % 4 && n % per < per - 1) continue;
        const p = lay(per), g = p.g * (even ? 1 : per % 4 ? 0.88 : 0.8);
        if (g > most * gain) ((best = p), (most = g));
      }
      // Small finger numbers cannot be read from a chair. Where the shapes come out a third larger, or at all, names
      // keep every bar in sight and only the row in hand opens, with the chord after it at its end. Four bars to a row
      // have the widest cards.
      if (most < 0.62) {
        let per = n <= 8 ? Math.max(4, n) : Math.min(8, Math.ceil(n / 2)), p = lay(per, true);
        for (; p.narrow && p.narrow < 64 && per > 4; p = lay(per, true)) per = Math.max(4, Math.ceil(per / 2));
        // no height for these rows: longer ones, while a name still fits its bar
        for (let q; p.rows > 1 && p.rows * 34 - gap > H && !p.narrow && (q = lay(Math.min(n, per + 4), true)).full > Math.max(62, ink.sym * 12 + 16); p = q) per += 4;
        const open = [p, most < 0.5 && lay(4, true)].filter((q) => shapes && q && q.rows > 1 && q.rows * 34 - gap <= H && q.g >= 0.3 && (most < 0.32 || q.g > most * (most < 0.45 ? 1.15 : 1.3))).sort((a, b) => b.g - a.g)[0];
        if (open) best = { ...open, open: high(open), h: 28 };
        else if (most < 0.32) best = { ...(p = lay(per)), names: true, h: Math.max(28, Math.min(72, p.h)) };
      }
      best.total = (best.open ? best.open - best.h : 0) + best.rows * best.h + gap * (best.rows - 1);
      return best;
    },
    // The far view: the pair and the neck share the room, and the section stands beside the pair as names alone, in whole
    // phrases at the largest type that fits. With the replies monitor in that place, it is a strip over the pair.
    farPlan(rail, main, beside, bars, song, sym) {
      const pair = this._far.el, box = pair.getBoundingClientRect(), desk = this.view.closest('[data-placebar="desk"]'), W = rail.clientWidth;
      // a narrower window keeps the neck's controls between the pair and the neck
      const between = beside || desk ? 0 : this.boardHost.getBoundingClientRect().top - box.bottom;
      beside ||= !desk;
      const tabs = !beside && this.view.querySelector(".ivj-secnav"), n = this.api.instrument().strings || 6,
        room = main.clientHeight - ((beside ? rail.getBoundingClientRect() : box).top - main.getBoundingClientRect().top + main.scrollTop) - 16 - between,
        neck = n * Math.max(26, Math.min(50, Math.floor(room * 0.06))) + 52,
        plan = (bars, H, sym) => [Math.min(4, bars.length), 8, 16, bars.length].filter((per, i) => !i || (per > 4 && bars.length % per === 0))
          .map((per) => {
            const p = this.chartRows(bars, per, W, H, H, 0);
            return { ...p, names: true, type: Math.min(40, p.h * 0.55, ((p.narrow || p.full) - 10) / sym) };
          })
          .sort((a, b) => b.type - a.type)[0];
      // The strip has one height for the whole song: the lowest that sets every section at a readable size, while the shapes keep theirs.
      let index = 0;
      if (beside) for (const h of [34, 48, 72, 96]) {
        if (index && room - neck - h - 8 < 168) break;
        index = h;
        if (song.every((b) => !b || plan(b, h, 4.5).type >= 12)) break;
      }
      const pairH = Math.floor(Math.max(150, Math.min(room - neck - (index && index + 8), pair.clientWidth * 0.66))),
        top = tabs ? tabs.offsetHeight + 8 : 0;
      this.view.style.setProperty("--far-h", pairH + "px");
      this.view.style.setProperty("--index-top", top + "px");
      // a strip has one height for the song, a panel beside the pair is as tall as its names need
      const p = plan(bars, index || pairH - top, sym);
      return { ...p, h: index ? p.h : Math.min(p.h, p.type * 3) };
    },
    fitChart() {
      const rail = this.view?.querySelector(".iv-jam-rail"), main = this.view?.closest(".iv-main"), far = this.farView(),
        beside = !!this.view?.querySelector(".ir-livebar .ir-fluid")?.clientWidth;
      if (!rail || !main || this.view.dataset.jamDesk !== "1" || !rail.getClientRects().length || this.view.querySelector(".ivj-centre.is-study")) return;
      // out of the desk layout the chart is drawn anew, without the desk's sizes
      if (!(beside || far || this.api.room.on || this.view.closest('[data-placebar="desk"]'))) return rail.matches(".is-fit") && this.render();
      const S = this.songMode() ? this.song() : null, bars = [], cells = [...rail.querySelectorAll(".iv-jam-bar")], shapes = this.shapes() && !far, gap = far ? 0 : 6, studio = this.wmode === "studio", writing = this.writing(), low = this.under();
      const count = (list) => {
        const out = [];
        list.forEach(({ bar }) => (out[bar] = (out[bar] || 0) + 1));
        return out.length && !out.includes(undefined) && Math.max(...out) < 3 ? out : null;
      };
      let at = 0;
      const mine = count(S ? this.cells() : this.durs().map((d) => { const bar = Math.floor(at); at += Math.min(1, d); return { bar }; }));
      bars.push(...(mine && mine.reduce((a, b) => a + b, 0) === cells.length ? mine : cells.map(() => 1)));
      rail.classList.add("is-fit");
      // names are measured, so a font still on its way asks for a second fit
      if (document.fonts.status === "loading") document.fonts.ready.then(() => this.refitStage());
      cells[0].removeAttribute("data-card");
      const vh = innerHeight, W = rail.clientWidth - (far ? 0 : 4), n = this.api.instrument().strings || 6,
        top = this.chartBelow() ? (this.api.room.desk ? 22 : 40) + (this.view.querySelector(".ivj-subrow")?.offsetHeight || 0) : rail.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop,
        room = main.clientHeight - top - 20,
        // what stands under the chart: the neck at its closest strings with its map and key, the reading when the monitor
        // has the place beside the chart, and in Write the panel. A tall window gives the strings their full spacing first.
        under = low ? (vh < 900 ? 25 : 50) * n + 41 + this.underNeck() : 22 * n + 107 + (beside ? 60 : 0),
        H = studio ? 92 : Math.max(low ? 44 : 76, Math.min(vh * 0.27, room - under), low ? 0 : room - under - 50 * n - 60),
        cap = Math.max(Math.min(200, vh * 0.225), H * 0.6),
        dims = cells.map((li) => li.querySelector(".fw-chart-svg")?.viewBox.baseVal).filter((v) => v?.width),
        inks = (k) => cells.map((li) => ivInkWidth(li.querySelector(k))), syms = inks(".iv-jam-sym"), font = ivInkFont(cells[0].querySelector(".iv-jam-sym")),
        // what a card keeps for its edges, read from a card
        s = getComputedStyle(cells[0].firstChild), edge = (...sides) => sides.reduce((sum, k) => sum + parseFloat(s["padding" + k]) + parseFloat(s[`border${k}Width`]), 0),
        box = { x: edge("Left", "Right"), y: edge("Top", "Bottom") },
        // the widest name (in ems), the widest numeral, and the largest drawing of the section
        ink = { ...box, sym: Math.max(...syms), num: Math.max(...inks(".iv-jam-num")) * 15 + 3, vw: Math.max(90, ...dims.map((v) => v.width)), vh: Math.max(80, ...dims.map((v) => v.height)) },
        follows = !!S && !far && !writing && !studio && !this.vamp() && this.repeat() !== "section" && S.sections.length > 1,
        ahead = follows && this.across(),
        song = [bars, ...(S ? S.sections.map((_, i) => count(this.cells(i))) : [])],
        index = far && this.farPlan(rail, main, beside, bars, song, ink.sym),
        // One height for the whole song, from a plain drawing, so a new section never moves the neck. A second row has
        // to earn its height there; inside that height it is free. In Play the reading beside the chart needs 92, or 124
        // where its lines are short or its type is large.
        total = index ? index.h * index.rows : Math.max(low || studio || beside ? 0 : W < 900 || main.closest('[data-text="large"]') ? 124 : 92, ...song.map((b) => (b ? this.chartPlan(b, W, H, studio ? 92 : cap, shapes, { ...box, sym: 2.6, num: 40, vw: 122, vh: 104 }, 1.08, follows).total : 0))),
        p = index || this.chartPlan(bars, W, total, total, shapes, ink, 0.98, !!ahead);
      if (!p.open) p.h = (total - gap * (p.rows - 1)) / p.rows;
      rail.style.cssText = `--cols:${p.tracks.map((t) => (t > 1 ? `minmax(0,${p.half}fr) `.repeat(2) : "minmax(0,1fr)")).join(" ")}${p.tail ? ` ${p.tail}px` : ""};--chart-h:${Math.round(total)}px`;
      let bar = 0, k = 0;
      this._chart = {
        plan: p, total, rail, ink, bars, ahead, font, row: null,
        cards: cells.map((li, i) => {
          const c = bars[bar], span = c > 1 ? 1 : p.tracks[bar % p.per], r = Math.floor(bar / p.per);
          li.style.gridColumn = "span " + span;
          ++k >= c && ((k = 0), bar++);
          return { li, r, sym: syms[i], w: c > 1 ? p.narrow : span > 1 ? p.narrow * 2 + gap : p.full };
        }),
      };
      this.openRow();
    },
    // Sizes the cards, with one name size and one shape scale. In a section too long to show every shape, the row in hand
    // is the open one.
    openRow() {
      const c = this._chart;
      if (!c || !c.rail.isConnected) return;
      const { plan: p, cards, ink, rail } = c, r = p.open ? cards[Math.min(cards.length - 1, Math.max(0, this.pos.chord))].r : -1;
      if (c.row === r) return;
      c.row = r;
      const heights = Array.from({ length: p.rows }, (_, i) => (i === r ? c.total - (p.rows - 1) * (p.h + 6) : p.h)),
        fit = !p.names && rail.querySelector(".iv-jam-bar .fw-chart-svg") && ivGripFit(p.narrow || p.full, heights[Math.max(0, r)], ink),
        drawn = cards.filter((x) => fit && (!p.open || x.r === r)), plain = cards.filter((x) => !drawn.includes(x)),
        set = (list, kind, size, tuck) => list.forEach(({ li, r: i }) => {
          const v = list === drawn && li.querySelector(".fw-chart-svg")?.viewBox.baseVal, px = { sym: size, ...(v && { gw: v.width * fit.u, gh: v.height * fit.u, gc: ink.vw * fit.u }) };
          li.style.cssText = `grid-column:${li.style.gridColumn};` + Object.keys(px).map((key) => `--${key}:${px[key].toFixed(1)}px`).join(";");
          li.dataset.card = kind;
          li.toggleAttribute("data-tuck", tuck);
          li.toggleAttribute("data-open", i === r);
        });
      rail.style.setProperty("--rows", heights.map((h) => h.toFixed(1) + "px").join(" "));
      if (fit) set(drawn, fit.kind, fit.type, fit.tuck);
      // names alone take the size that fits the tightest of them, and the bars' numbers and numerals give way together
      if (plain.length) {
        const h = heights[plain[0].r], line = h < 56, size = p.type || Math.min(line ? 16 : Math.max(19, Math.min(26, h * 0.34)), ...plain.map((x) => (x.w - ink.x - 3) / x.sym));
        set(plain, p.type ? "index" : line ? "line" : "name", size, plain.some((x) => x.w - ink.x - 36 - (line ? ink.num : 0) < x.sym * size));
      }
      // words that do not fit go whole: the function on every card, then the numeral
      const free = (p.narrow || p.full) - ink.x - (!fit ? 24 : fit.kind === "under" ? fit.tuck && 24 : ink.vw * fit.u + 4);
      rail.classList.toggle("is-terse", free < ink.num + 54);
      rail.classList.toggle("is-bare", free < ink.num);
      const next = p.open ? cards.findIndex((x) => x.r > r) : -1;
      this.paintAhead(p.open && next < 0 && !c.ahead && this.repeat() !== "off" ? 0 : next, fit);
    },
    // The card at the end of the chart, like the sign after the last bar line of a paper chart: the section that follows
    // and its first chord. While a long section shows one row of shapes, it is the first chord of the row after that.
    paintAhead(i, fit) {
      const { plan: p, rail, ahead, cards, bars, font } = this._chart, row = i >= 0,
        on = row ? this.voiced(this.chords()[i], i) : ahead && this.voiced(ahead.chord, 0, this._performed.sections[ahead.si]);
      const old = rail.querySelector(".ivj-ahead"), held = old?.contains(document.activeElement);
      old?.remove();
      if (!on && !p.tail) return;
      const free = bars.length % p.per, tracks = p.tracks[free], where = row ? `bar ${parseInt(cards[i].li.textContent)}` : on && this.song().sections[ahead.si].name,
        name = l("strong", { class: "iv-jam-sym" }, on?.name), grip = on && this.shapes() && this.gripFor(on.name, on.chord.numeral, "ahead", on.voice),
        v = grip && grip.querySelector(".fw-chart-svg").viewBox.baseVal, w = p.tail || (tracks > 1 ? p.narrow * 2 + 6 : p.full),
        u = v && Math.min(Math.max(fit ? fit.u : 0, 0.8), (w - 22) / v.width),
        li = l("li", { class: "ivj-ahead" }, on && l("button", { type: "button", "aria-label": `To ${where}: ${on.name}`,
          onclick: () => {
            row ? this.seek(i) : this.selectSection(ahead.si);
            this.view.querySelector(`[data-k="jam-bar-${row ? i : 0}"]`)?.focus({ preventScroll: true });
          } }, name, l("small", null, "to " + where), grip, l("span", { class: "ivj-next" }, on.name === this.names()?.at(row ? i - 1 : -1) ? "stay" : "next")));
      li.style.gridArea = p.tail ? "1/-2/-1/-1" : `${p.rows}/${p.tracks.slice(0, free).reduce((a, b) => a + b, 1)}/auto/span ${tracks}`;
      rail.append(li);
      held && li.firstChild?.focus({ preventScroll: true });
      this.markAhead();
      const px = { sym: Math.min(fit ? fit.type : 20, (w - 22) / ivInkWidth(name, font)), ...(v && { gw: v.width * u, gh: v.height * u }) };
      for (const key in px) li.style.setProperty("--" + key, px[key].toFixed(1) + "px");
    },
    // the beat counter under the chord playing (ink, like the dock's meter), and "next" under the chord coming
    beatSlot(w, a, isNext) {
      let el = l("span", { class: "ivj-beat", "aria-hidden": "true" });
      if (isNext) el.append(l("span", { class: "ivj-next" }, "next"));
      if (w === a && this.playing && window.IVBeat) {
        let per = this.pos.counting ? this.barBeats() : this.beatsPer(w),
          b = window.IVBeat.bar(per > 1 ? window.IVBeat.ctxGroups(per) : [1], this.pos.counting ? "ivj-beatbar is-count" : "ivj-beatbar");
        (b.set(this.beatIn(w)), el.append(b.el), (this._beatBar = b), (this._beatW = w));
      }
      return el;
    },
    barBeats() {
      const meter = this.api.context.get().meter;
      return window.IntervalBand?.METERS?.[meter?.n + "/" + meter?.d]?.beats || meter?.n || 4;
    },
    beatsPer(w, dur = this.durs()[w] || 1, cell = this.cells()[w]) {
      const n = this.barBeats();
      return Math.max(1, dur < 1 && cell?.half ? Math.floor(n / 2) : Math.round(n * dur));
    },
    beatIn(w) {
      let s = this.pos.step;
      if (!Number.isInteger(s) || s < 0) return -1;
      if (this.pos.counting) return s;
      let per = this.beatsPer(w);
      return this.durs()[w] < 1 && this.cells()[w]?.half ? Math.max(0, s - Math.round(this.barBeats() / 2)) : s % per;
    },
    paintBeat() {
      if (this._counted !== !!this.pos.counting) this.paintRail();
      this.paintCount();
      let b = this._beatBar,
        w = this._beatW;
      if (!b || !b.el.isConnected) return;
      w === this.pos.chord ? b.set(this.beatIn(w)) : b.set(-1);
    },
    // the bar's title slot carries the track: its name opens presets and your tracks (the key chip sits beside it)
    // audit set 4: a phone on its side gives the neck the height, so the chords chip moves up into the bar and the
    // sections get the whole row above the chords
    paintBarChip(S, o) {
      const from = this.jamShown() && !this.pending?.guided && this.api.libraryOrigin?.();
      const back = from && W({k:"jam-origin",label:from.label,icon:"back",href:from.href,
        title:"Back to "+from.title,kind:"is-quiet iv-backchip"});
      if (back) back.setAttribute("aria-label",from.label+" · Back to "+from.title);
      if (this.pending?.guided || !this.lying() || this.api.room.on) return this.api.setLocalNav("jam", back || null);
      let n = S ? this.songMenu(S) : l("h2", { class: "iv-h" }, o.name);
      this.api.setLocalNav("jam", l("div", { class: "ivj-barchip" }, back || null, n, this.modeSwitch()));
    },
    lying() {
      return matchMedia("(orientation: landscape) and (max-height: 520px)").matches;
    },
    // phone stage (12 Dec 2026, Owner: "still needs a total layout overhaul"): on a phone, upright or on its side, the
    // first screen is the instrument: the track, the chords and every string, with the transport under them
    phoneStage() {
      return matchMedia("(max-width: 640px), (orientation: landscape) and (max-height: 520px)").matches;
    },
    // ── Play and Write (12 Dec 2026, Owner: "yes" to the Jam prototype's four questions). One switch at the top of Jam.
    // Play is the instrument: track, chords, neck, transport. Write is the same screen with a panel docked under the
    // neck (beside it for a bar's chord on a phone on its side): Chords, Section, Band, Drums. Build's sheet is gone.
    writing() {
      return this.wmode === "write";
    },
    async showMeter() {
      await ivPlaceStyles("studio");
      if (this.jamShown()) window.IntervalStudio?.openMeter ? window.IntervalStudio.openMeter(this) : this.openTray("arrangement");
    },
    wtab() {
      return this.winsp === "tray" || !this.songMode() ? this.tray() : "chords";
    },
    setMode(m, direct = false) {
      if (!direct && m === (this.wmode || "play")) return;
      if (m === "studio" && !direct) this.studioRig = false;
      this.wmode = m;
      if (m === "play") { this.songCell = null; this.save(); }
      this.api.dismissReceipt();
      this.api.announce(m === "studio" ? "Studio" : this.writing() ? "Write. Change the chords, the sections, the band and the drums." : "Play");
      this.render();
      requestAnimationFrame(() => document.querySelector(`[data-k="jam-mode:${this.wmode}"]`)?.focus({ preventScroll: !0 }));
    },
    pickTab(v) {
      this.wmode = "write";
      v === "chords" ? ((this.winsp = "chords"), this.render()) : ((this.winsp = "tray"), this.set({ tray: v }));
      requestAnimationFrame(() => this.inspHost?.querySelector(`[data-k="jam-tray:${v}"]`)?.focus({ preventScroll: !0 }));
    },
    barTitle() {
      const cell = this.cells()[Math.max(0, this.barInHand())];
      return cell ? `Bar ${cell.bar + 1}: ${this.names()?.[this.barInHand()] || ""}` : "Chords";
    },
    // the bar Write's Chords tab is changing: the one tapped, or the one in hand when Write opened
    barInHand() {
      this.cellIndex() < 0 && (this.songCell = this.cells()[Math.max(0, this.pos.chord)] || this.cells()[0] || null);
      return this.cellIndex();
    },
    modeSwitch() {
      let seg = Ne({
        k: "jam-mode",
        label: "Jam view",
        size: "is-small",
        value: this.wmode || "play",
        options: [
          { value: "play", label: "Play", title: "Play over the track" },
          { value: "write", label: "Write", title: "Change the chords, the sections, the band and the drums" },
          { value: "studio", label: "Studio", title: "Band mix and rig" },
        ],
        onChange: (v) => this.setMode(v),
      });
      seg.classList.add("ivj-mode");
      return seg;
    },
    inspector(f, g, s, e) {
      if (this.wmode === "band")
        return (this.inspHost = l("section", { class: `ivj-insp is-band is-b-${this.btab}`, "data-k": "jam-insp", "aria-label": "Band" }, ...this.bandHead(),
          l("div", { class: "iv-jam-tray" }, this.btab === "rig" ? window.IntervalStudio?.rigPanel(this) : this.trayBody(f, g, s, e))));
      let c = this.hasBand(),
        tab = this.wtab(),
        S = this.songMode() ? this.song() : null,
        body =
          tab === "chords"
            ? [
                this.playing || !S
                  ? l("p", { class: "iv-note ivj-insp-wait" }, "The band is mid-song. Stop them and this bar is yours to change.")
                  : this.chordsHost,
                l(
                  "div",
                  { class: "ivj-harm", role: "group", "aria-label": "Harmony for the whole track" },
                  l("span", { class: "iv-label" }, "Harmony"),
                  c ? this.reharmDial() : null,
                  this.circleButton(),
                ),
              ]
            : [
                l(
                  "div",
                  { class: "iv-jam-tray", role: "tabpanel", id: "jam-tray", "aria-label": this.trayName() },
                  this.trayBody(f, g, s, e),
                ),
              ];
      return (this.inspHost = l("section", { class: `ivj-insp is-${tab}`, "data-k": "jam-insp", "aria-label": "Write" }, this.api.room.desk ? this.sideHead(tab === "chords" ? this.barTitle() : "Sections") : null, this.trayTabs(), ...body));
    },
    chartRow(S, rail) {
      if (S?.sections.length > 1 && this.phoneStage() && rail.classList.contains("ivj-index"))
        return l("div",{class:"ivj-indexrow"},l("header",{class:"iv-jam-head ivj-head ivj-head3 is-stage"},this.sectionNav(S)),rail);
      return this.lying() && S && S.sections.length > 1 ? l("div", { class: "ivj-chartrow" }, this.sectionNav(S), rail) : rail;
    },
    inviteLine(S) {
      if (!S || S.edited || !(S.invitation || S.trackV2Id)) return null;
      let d = window.IntervalBand,
        e = this.api.context.get(),
        tr = S.trackV2Id && d?.resolveTrack?.(S.trackV2Id)?.track,
        txt = tr && d.formatInvitation ? d.formatInvitation(tr, e.tonic, e.scale) : S.invitation;
      if (!txt) return null;
      // Never show an invitation that names a chord progression absent from the displayed section.
      // It keeps its place there, so the chart under it stays where it is.
      let rs = [], away = !1;
      try { rs = this.readings() || []; } catch {}
      if (rs.length) {
        let norm = (c) => String(c || "").trim().replace(/♭/g, "b").replace(/♯/g, "#"),
          syms = new Set(rs.map((r) => norm(r?.chord?.symbol)).filter(Boolean)),
          roots = new Set([...syms].map((c) => c.split("/")[0])),
          seqRe = /([A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\d?(?:\/[A-G][#b]?)?(?:\s*[–—-]\s*[A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\d?(?:\/[A-G][#b]?)?){1,7})/g,
          m;
        while ((m = seqRe.exec(txt)) !== null) {
          let toks = m[1].split(/\s*[–—-]\s*/).map(norm).filter(Boolean);
          if (toks.some((tk) => !syms.has(tk) && !roots.has(tk.split("/")[0]))) away = !0;
        }
      }
      return l("p", { class: `ivj-invite${away ? " is-away" : ""}`, "data-k": "jam-invite", "aria-hidden": away ? "true" : null, style: `--ch:${txt.length}` }, txt);
    },
    // a bar's editor opens under the neck on an upright phone: bring it on screen once, and put the page back when it closes
    showEditor(key) {
      let main = this.view?.closest(".iv-main");
      if (key && key !== this._editKey) {
        this._editKey || (this._editTop = main ? main.scrollTop : null);
        // bring on screen a bar’s chords (or the top of a longer tab) and no more; the chords (or the neck) never leave the screen for it
        setTimeout(() => {
          let host = this.inspHost;
          if (!main || !host?.isConnected || !this.boardHost?.isConnected) return;
          let mr = main.getBoundingClientRect(),
            hr = host.getBoundingClientRect(),
            pal = key === "chords" && this.chordsHost.isConnected ? this.chordsHost.getBoundingClientRect() : null,
            keep = this.view.querySelector(".ivj-toprow") || this.boardHost,
            need = (pal ? pal.bottom + 8 : Math.min(hr.bottom, hr.top + 180)) - mr.bottom,
            most = keep.getBoundingClientRect().top - mr.top - 10;
          need > 0 && most > 0 && (main.scrollTop += Math.min(need, most));
        }, 160);
      } else if (!key && this._editKey && main && this._editTop != null) {
        main.scrollTop = this._editTop;
        this._editTop = null;
      }
      this._editKey = key;
    },
    // What Write keeps on screen between the strings and the transport. The Chords panel sets it for every tab, playing or
    // not, so the neck stays where it is.
    underNeck() {
      const top = (el) => el.getBoundingClientRect().top, panel = this.inspHost, neck = this.boardHost.querySelector(".udf-board") || this.boardHost;
      if (!panel.isConnected || !panel.offsetHeight) return 180;
      if (this.wtab() === "chords" && !this.playing) this._panel = panel.offsetHeight;
      return top(panel) - top(neck) - neck.offsetHeight + (this._panel || 150) + 6;
    },
    // Whether the editor stands under the neck and takes its height. In the room it stands beside it.
    under() {
      return this.writing() && !this.api.room.desk;
    },
    // In the room's Song view the chords stand under the neck, by the Play key. The neck keeps its place in every song.
    chartBelow() {
      return !!this.api.room.on && !this.phoneStage() && !this.farView() && this.wmode !== "studio" && !this.view?.querySelector(".ivj-centre.is-study");
    },
    // What the song takes under the neck.
    chartHeight() {
      const h = (s) => this.view.querySelector(s)?.offsetHeight || 0, song = h(".iv-jam-rail");
      if (this.chartBelow()) return 24 + song + h(".ivj-subrow");
      if (!this.api.room.on || !this.phoneStage()) return 0;
      // The neck's own map and key stand between the strings and the song.
      return (h(".ivj-secnav") ? 28 : 20) + (this.lying() || this.writing() ? 0 : 58) + (h(".ivj-chartrow") || h(".ivj-indexrow") || song) + h(".ivj-pair") + (h(".ivj-indexrow") ? 0 : h(".ivj-head3.is-stage"));
    },
    // the string spacing that keeps every string on the first screen: the room left under the chords, shared by the strings
    neckSpacing() {
      let side = innerHeight < 460 && innerWidth > innerHeight;
      if (this.view?.closest("[data-placebar]")) {
        this.watchStage();
        const beside = !!this.view.querySelector(".ir-livebar .ir-fluid")?.clientWidth,
          desk = !!this.view.closest('[data-placebar="desk"]') || !!this.api.room.on;
        if (!this.phoneStage() && (desk || !this.under()) && (beside || desk || this.farView() || document.documentElement.hasAttribute("data-short"))) {
          let main = this.view?.closest(".iv-main"),
            host = this.boardHost;
          if (main && host?.isConnected && host.getClientRects().length) {
            let top = host.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop,
              n = this.api.instrument().strings || 6,
              room = main.clientHeight - top - 8 - this.chartHeight(),
              far = this.farView(),
              // Reserve the fret numbers, hand range and legend in Jam Play. The far view keeps the fret numbers only.
              fit = Math.floor((room - (this.under() ? 33 + this.underNeck() : far ? 52 : beside || desk ? 107 : 52)) / n);
            // The markers stop growing at 72, and the line under the key keeps its place.
            if (desk && !far && !this.under() && fit > 60) return (this._ss = Math.min(72, fit - 10));
            if ((beside || desk || far) && fit < 50) return (this._ss = Math.max(n <= 6 && innerHeight < 800 ? 22 : 26, fit));
            if (fit < 44) return (this._ss = Math.max(30, Math.min(44, fit)));
            return void 0;
          }
          return this._ss;
        }
      }
      // on a desk screen under 900 px tall, Write draws the strings closer so its panel starts on the first screen
      if (!this.phoneStage() && !this.view?.querySelector(".ivj-centre.is-study")) return side ? 25 : this.writing() && innerHeight < 900 ? 30 : void 0;
      this.watchStage();
      let main = this.view?.closest(".iv-main"),
        host = this.boardHost;
      // not laid out yet (Jam is drawn before it is shown): the last fit, and watchStage fits again when it appears
      if (!main || !host?.isConnected || !host.getClientRects().length) return this._ss || (side ? 25 : void 0);
      let top = host.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop,
        n = this.api.instrument().strings || 6,
        S = this.songMode() ? this.song() : null,
        editing = this.writing() && !this.lying(),
        room = main.clientHeight - top - 4 - this.chartHeight(),
        fit = Math.floor((room - 41) / n),
        // Short phones use the Play spacing floor so the controls above
        // the neck and the first editor rows can stay on screen together.
        most = editing ? Math.min(32, Math.floor((room - 198 - 41) / n)) : 44;
      this.view.style.setProperty("--ivj-room", `${Math.max(120, room)}px`);
      return (this._ss = Math.max(editing && !side && n <= 6 && innerHeight >= 700 ? 28 : 22, Math.min(44, most, fit)));
    },
    // fit the strings again when the room changes: Jam coming on screen, the transport docking, a rotation
    refitStage() {
      this.fitChart();
      if (!this.board || !this.view?.isConnected || !this.boardHost?.getClientRects().length) return;
      if (!this.phoneStage() && !this.view.closest("[data-placebar]")) return;
      let was = this._ssDrawn;
      this.view.querySelector(".ivj-secnav")?.__edge?.();
      this.neckSpacing() !== was && this.renderBoard();
      if (this._boardWidth !== this.board.scroller.clientWidth && !this.board.parked) this.fitBoard(true);
    },
    watchStage() {
      if (this._stageRO || typeof ResizeObserver === "undefined") return;
      let main = this.view?.closest(".iv-main");
      if (!main) {
        // drawn before it is attached to the page: look again over the next frames
        (this._stageTry = (this._stageTry || 0) + 1) < 60 && requestAnimationFrame(() => (this.watchStage(), this.refitStage()));
        return;
      }
      this._stageRO = new ResizeObserver(() => this.refitStage());
      (this._stageRO.observe(main), this._stageRO.observe(this.view));
    },
    // ── the key follows the song: a song's key is the mode its chords live in ──
    songChords(S) {
      let sig = JSON.stringify([S.key, S.sections.map((x) => x.chords)]);
      if (this._scSig === sig) return this._sc;
      let B = window.IntervalBand,
        out = [];
      for (let sec of S.sections) {
        let toks = [];
        try {
          toks = B.sectionTokens(sec);
        } catch {}
        for (let tk of toks)
          for (let p of String(tk).split(","))
            try {
              out.push(as(B.ivNumeral(p, S.key.mode), B.ivTonic(S.key.tonic)));
            } catch {}
      }
      return ((this._scSig = sig), (this._sc = out), out);
    },
    fitOf(S, mode) {
      let ch = this.songChords(S),
        k;
      try {
        k = fe(window.IntervalBand.ivTonic(S.key.tonic), this.scaleOf(mode));
      } catch {
        return 0;
      }
      // triads only: a blues's dominant sevenths don't make its major key wrong; a minor tonic triad in a major key does
      return ch.filter((c) => c.tones.slice(0, 3).every((x) => k.has(x.pc))).length;
    },
    bestMode(S) {
      let best = S.key.mode,
        bf = this.fitOf(S, best);
      for (let m of ["major", "minor", "dorian", "mixolydian", "lydian", "phrygian", "harmonicMinor", "phrygianDominant"]) {
        let f = this.fitOf(S, m);
        f > bf && ((best = m), (bf = f));
      }
      return best;
    },
    // a song saved in a mode its chords don't live in (a minor song set to major from another place) reads in its own
    healKey(S, id) {
      if (!S || (S.keyChosen && S.keyChosen === S.key.mode)) return S;
      // only a mode that plainly doesn't fit: fewer than half the chords in it, and another holding three in four
      // (a template's own mode, say harmonic colour in a minor song, is never second-guessed)
      let n = this.songChords(S).length,
        m = this.bestMode(S);
      if (
        m === S.key.mode ||
        !["major", "minor", "dorian", "mixolydian", "lydian", "phrygian"].includes(S.key.mode) ||
        this.fitOf(S, S.key.mode) * 2 >= n ||
        this.fitOf(S, m) * 4 < n * 3
      )
        return S;
      let T = { ...S, key: { ...S.key, mode: m } };
      return (window.IntervalBand.saveSong(id, T), (this._sfSig = null), T);
    },
    jamShown() {
      return !!this.view?.isConnected && !this.view.closest("[hidden]");
    },
    // tempo: steppers for big moves; drag the number sideways for one bpm at a time (a detent each)
    tempoKnob(e) {
      let t = this.api,
        set = (v) => t.context.set({ tempo: Math.max(30, Math.min(260, Math.round(v))) }),
        drag = null,
        val = l(
          "span",
          {
            class: "iv-stepper-v ivj-bpm",
            "aria-live": "polite",
            title: "Drag sideways to change the tempo",
            onpointerdown: (ev) => {
              if (ev.button > 0) return;
              drag = { x: ev.clientX, v: e.tempo, last: e.tempo, moved: !1 };
              try {
                ev.currentTarget.setPointerCapture(ev.pointerId);
              } catch {}
            },
            onpointermove: (ev) => {
              if (!drag) return;
              let v = Math.max(30, Math.min(260, Math.round(drag.v + (ev.clientX - drag.x) / 7)));
              if (v === drag.last) return;
              drag.last = v;
              drag.moved = !0;
              ev.currentTarget.classList.add("is-dragging");
              ev.currentTarget.firstChild.textContent = String(v);
              window.IntervalFeel?.haptic?.(v === 30 || v === 260 ? "boundary" : "detent", v % 10 === 0 ? 1 : 0.5); // haptics v2: a ruler, firmer every 10
            },
            onpointerup: (ev) => {
              if (!drag) return;
              let v = drag.last;
              drag = null;
              ev.currentTarget.classList.remove("is-dragging");
              v !== e.tempo && set(v);
            },
            onpointercancel: (ev) => {
              drag = null;
              ev.currentTarget.classList.remove("is-dragging");
              ev.currentTarget.firstChild.textContent = String(e.tempo);
            },
          },
          l("b", null, String(e.tempo)),
          l("small", null, "bpm"),
        );
      return l(
        "div",
        { class: "iv-stepper ivj-tempo", role: "group", "aria-label": `Tempo, ${e.tempo} beats a minute` },
        W({ k: "jam-tempo-top-prev", title: "Slower", icon: "prev", onClick: () => set(e.tempo - 4) }),
        val,
        W({ k: "jam-tempo-top-next", title: "Faster", icon: "next", onClick: () => set(e.tempo + 4) }),
      );
    },
    // loop: one button that cycles, like a music player's repeat (loop the section, hold this chord, play through)
    loopButton(R, S) {
      let multi = !!S && S.sections.length > 1,
        order = multi ? ["song", "section", "chord", "off"] : ["section", "chord"],
        cur = order.includes(R) ? R : multi ? "song" : "section",
        next = order[(order.indexOf(cur) + 1) % order.length],
        name = { song: "Loop", section: multi ? "Section" : "Loop", chord: "Loop chord", off: "Play once" },
        long = {
          song: "Loop the song",
          section: multi ? "Loop this section" : "Loop",
          chord: "Hold this chord",
          off: "Play through once",
        },
        why = {
          song: "Looping the whole song",
          section: multi ? `Looping ${this.form().name}` : "Looping the progression",
          chord: "Staying on this chord",
          off: "Playing through to the end",
        },
        ico = { song: ho["loop-song"], section: ho.loop, chord: ho["loop-one"], off: ho.once };
      // In the room everything about where the song starts and comes round again is under one key.
      if (this.api.room.on)
        return ivMenu({
          k: "jam-repeat", title: "Loop and count-in", kind: "ivj-looppop", value: cur, show: name[cur],
          icon: { song: "loop-song", section: "loop", chord: "loop-one", off: "once" }[cur],
          options: [
            { sep: "Repeat" },
            ...order.map((id) => ({ value: id, label: long[id] === "Loop" ? "Loop the chords" : long[id] })),
            { sep: "Start" },
            { value: "count", label: "Count-in", hint: "One bar before the song begins", checked: !!this.st.countIn, action: () => this.set({ countIn: !this.st.countIn }) },
            this.api.room.desk ? null : { value: "meter", label: `Time signature \u00B7 ${S?.meter || "4/4"}`, action: () => this.showMeter() },
          ].filter(Boolean),
          onChange: (id) => this.setRepeat(id),
        });
      return l(
        "button",
        {
          type: "button",
          class: `ivj-loopbtn is-${cur}`,
          "data-k": "jam-repeat",
          title: `${why[cur]}. Tap to ${long[next].toLowerCase()}.`,
          "aria-label": `${long[cur]}. Tap to ${long[next].toLowerCase()}.`,
          onclick: () => this.setRepeat(next),
        },
        l("span", { class: "ivj-loopico", "aria-hidden": "true", html: ico[cur] || ico.section }),
        l("span", { class: "ivj-looplbl" }, name[cur]),
      );
    },
    chartSizeButton() {
      return l("button", {
        type: "button", class: "ivj-shapesbtn", "data-k": "jam-large", title: "Read this chord and the next from your chair",
        "aria-pressed": String(!!this.st.largeCharts),
        onclick: () => {
          // Keep the current bar, focus and playback intact during resize.
          this.st.largeCharts = !this.st.largeCharts;
          this.save();
          this.render();
          this.view.querySelector('[data-k="jam-large"]')?.focus({preventScroll:true});
          this.railFollow();
        },
      }, l("span", { class: "ivj-shapes-t" }, "Large charts"));
    },
    shapesButton() {
      let on = this.shapes();
      return l(
        "button",
        {
          type: "button",
          class: "ivj-shapesbtn",
          "data-k": "jam-shapes",
          "aria-pressed": String(on),
          title: on ? "Hide the chord shapes" : "Show a chord shape under each chord",
          onclick: () => this.set({ shapes: !on }),
        },
        l("span", {
          class: "ivj-shapesico",
          "aria-hidden": "true",
          html: ho["chord-book"],
        }),
        l("span", { class: "ivj-shapes-t" }, "Shapes"),
      );
    },
    auditionChord(chord) {
      const grip = Tn(chord, this.api.instrument(), 1).map((note) => note.midi);
      const pcs = new Set(grip.map((midi) => midi % 12));
      if (chord.tones.every((tone) => pcs.has(tone.pc)) &&
          (chord.bassPc == null || Math.min(...grip) % 12 === chord.bassPc)) return grip;
      // No complete grip in this tuning. Voice the actual chord in root position.
      const start = 45 + B(chord.rootPc - 9, 12);
      const notes = chord.tones.map((tone) => start + (tone.interval ?? tone.semis)).sort((a, b) => a - b);
      if (chord.bassPc != null && chord.bassPc !== chord.rootPc)
        notes.unshift(start - 12 + B(chord.bassPc - chord.rootPc, 12));
      return notes;
    },
    gripPitches(chord, fig) {
      fig ||= this.pairGrip(null,chord)?.querySelector("figure.fw-chart");
      const pitches = (fig?.dataset.midis || "").split(",").filter(Boolean).map(Number);
      const pcs = new Set(pitches.map(n => n % 12));
      const match = pitches.length && chord.tones.every(n => pcs.has(n.pc)) &&
        pitches.every(m => chord.tones.some(n => n.pc === m%12) || m%12 === chord.bassPc) &&
        (chord.bassPc == null || Math.min(...pitches)%12 === chord.bassPc);
      return match ? pitches : this.auditionChord(chord);
    },
    hearToken(t) {
      if (this.songPlaying()) return;
      const ctx = this.api.context.get();
      const numeral = window.IntervalBand.ivNumeral(t, this.modeOf(ctx.scale));
      this.api.audio.audition(this.gripPitches(this.readChord(t, numeral, ctx)), { src: "chord" });
    },
    palette() {
      let t = this.api.context.get().scale,
        e =
          /minor/i.test(t) && t !== "minorPentatonic"
            ? "minor"
            : t === "minorPentatonic"
              ? "minor"
              : t === "majorPentatonic"
                ? "major"
                : t;
      return (
        {
          major: [
            "I",
            "ii",
            "iii",
            "IV",
            "V",
            "vi",
            "vii\xB0",
            "Imaj7",
            "ii7",
            "iii7",
            "IVmaj7",
            "V7",
            "vi7",
            "Vsus4",
            "Iadd9",
            "bVII",
            "iv",
            "bVI",
            "bIII",
            "II7",
            "III7",
          ],
          minor: [
            "i",
            "ii\xB0",
            "bIII",
            "iv",
            "v",
            "V",
            "bVI",
            "bVII",
            "i7",
            "iv7",
            "V7",
            "bIIImaj7",
            "bVImaj7",
            "bVII7",
            "ii\xF87",
            "IV",
            "Vsus4",
          ],
          dorian: [
            "i",
            "ii",
            "bIII",
            "IV",
            "v",
            "vi\xB0",
            "bVII",
            "i7",
            "ii7",
            "IV7",
            "bIIImaj7",
            "bVIImaj7",
            "v7",
            "iv",
            "V",
          ],
          mixolydian: [
            "I",
            "ii",
            "iii\xB0",
            "IV",
            "v",
            "vi",
            "bVII",
            "I7",
            "ii7",
            "IVmaj7",
            "v7",
            "bVIImaj7",
            "iv",
            "V",
          ],
          lydian: ["I", "II", "iii", "#iv\xB0", "V", "vi", "vii", "Imaj7", "II7", "iii7", "Vmaj7", "vi7", "IV"],
          phrygian: ["i", "bII", "bIII", "iv", "v\xB0", "bVI", "bvii", "i7", "bIImaj7", "iv7", "bVImaj7", "V"],
          locrian: ["i\xB0", "bII", "biii", "iv", "bV", "bVI", "bvii", "i\xF87", "bIImaj7", "iv7"],
        }[e] || ["I", "ii", "iii", "IV", "V", "vi", "vii\xB0"]
      );
    },
    // the track's sections, as Interval's own tabs: tap one to see and play its chords
    sectionNav(t) {
      let e = this.secIdx(),
        n = this.songPlaying();
      requestAnimationFrame(() => {
        let row = this.view.querySelector(".ivj-secnav"),
          on = row?.querySelector("button.is-on");
        if (!row) return;
        let edge = () =>
          (row.classList.toggle("is-over", row.scrollWidth > row.clientWidth + 2),
          row.classList.toggle("is-past", row.scrollLeft > 2),
          row.classList.toggle("is-end", row.scrollLeft + row.clientWidth >= row.scrollWidth - 2));
        (row.__edge || ((row.__edge = edge), row.addEventListener("scroll", edge, { passive: !0 }),
          // a mouse wheel over a row of sections wider than its place walks along it
          row.addEventListener("wheel", (ev) => {
            if (ev.deltaX || row.scrollWidth <= row.clientWidth + 2) return;
            ev.preventDefault();
            row.scrollLeft += ev.deltaY;
          }, { passive: !1 })), edge());
        if (!on || row.scrollWidth <= row.clientWidth + 2) return;
        let x = on.getBoundingClientRect().left - row.getBoundingClientRect().left + row.scrollLeft;
        (x < row.scrollLeft || x + on.offsetWidth > row.scrollLeft + row.clientWidth) &&
          (row.scrollTo({ left: Math.max(0, x - 40), behavior: "auto" }), edge());
      });
      return l(
        "nav",
        { class: "ivj-secnav", "aria-label": `${t.title}: sections` },
        l(
          "div",
          { class: "iv-seg is-tabs ivj-secs", role: "tablist" },
          t.sections.map((o, s) =>
            l(
              "button",
              {
                type: "button",
                role: "tab",
                class: `${s === e ? "is-on" : ""}${s === e && n ? " is-now" : ""}`,
                "aria-selected": String(s === e),
                "data-k": `ivs-sec-${s}`,
                title: `${o.name} · ${o.bars} bars · ${["sparse", "light", "steady", "lively", "full"][o.energy - 1]}`,
                onclick: () => this.selectSection(s),
              },
              o.name,
            ),
          ),
        ),
      );
    },
    nextName(t) {
      let e = ["Intro", "Verse", "Pre-chorus", "Chorus", "Post-chorus", "Bridge", "Solo", "Breakdown", "Outro"],
        n = e.indexOf(t);
      return t === "Verse" ? "Chorus" : t === "Chorus" ? "Verse" : e[(n + 1) % e.length] || "Verse";
    },
    // a new section after `at`, starting with its chords; two sections make a song, so play runs through it
    addSection(t, e = !1) {
      let n = this.song(),
        o = n.sections[t],
        s = e ? o.name : this.nextName(o.name);
      (this.editSong(
        (i) =>
          i.sections.splice(t + 1, 0, {
            ...structuredClone(i.sections[t]),
            id: "s" + Date.now().toString(36),
            name: s,
            ...(e
              ? {}
              : { energy: Math.min(5, Math.max(1, o.energy + (/chorus/i.test(s) ? 1 : /verse/i.test(s) ? -1 : 0))) }),
          }),
        e ? `${o.name} twice` : `Added ${s}`,
      ),
        n.sections.length === 1 &&
          !this.st.repeatTouched &&
          this.st.repeat !== "chord" &&
          ((this.st.repeat = "song"), this.save()),
        this.selectSection(t + 1));
    },
    // the Song tab: the selected section's name, length, energy and place in the song; then progressions to fill it
    renderSongTab() {
      if (window.IntervalStudio?.section(this, "arrangement")) return;
      let t = this.song();
      if (!t) return be(this.songHost);
      let e = this.secIdx(),
        n = t.sections[e],
        o = ["Intro", "Verse", "Pre-chorus", "Chorus", "Post-chorus", "Bridge", "Solo", "Breakdown", "Outro"],
        s = ["Sparse", "Light", "Steady", "Lively", "Full"];
      be(
        this.songHost,
        l(
          "div",
          { class: "ivj-sec", role: "group", "aria-label": `${n.name}: section` },
          l(
            "div",
            { class: "ivj-sec-top" },
            l(
              "div",
              { class: "ivj-secname" },
              ivMenu({
                k: "ivs-secname",
                title: "Section name",
                value: n.name,
                options: (o.includes(n.name) ? o : [n.name, ...o]).map((i) => ({ value: i, label: i })),
                onChange: (val) => this.editSong((a) => (a.sections[e].name = val), `Now called ${val}`),
              }),
            ),
            l("span", { class: "ivj-sec-of" }, `section ${e + 1} of ${t.sections.length}`),
          ),
          l(
            "div",
            { class: "ivj-field ivj-time" },
            l("span", { class: "iv-label" }, `Time \xB7 the whole track`),
            l(
              "div",
              { class: "ivj-chiprow", role: "radiogroup", "aria-label": "Time signature" },
              this.METER_LIST.map((i) =>
                l(
                  "button",
                  {
                    type: "button",
                    role: "radio",
                    class: `ivb-genre${(t.meter || "4/4") === i ? " is-on" : ""}`,
                    "aria-checked": String((t.meter || "4/4") === i),
                    "data-k": `ivs-meter-${i.replace("/", "-")}`,
                    title:
                      {
                        "12/8": "Four groups of three",
                        "5/4": "Three plus two",
                        "7/4": "Four plus three",
                        "5/8": "Three plus two eighths",
                        "7/8": "Two, two, three",
                        "9/8": "Two, two, two, three",
                        "11/8": "Three, three, three, two",
                      }[i] || i,
                    onclick: () => this.setMeter(i),
                  },
                  i,
                ),
              ),
            ),
          ),
          l(
            "div",
            { class: "ivj-fields" },
            l(
              "div",
              { class: "ivj-field" },
              l("span", { class: "iv-label" }, "Length"),
              bo({
                k: "ivs-bars",
                label: "Length",
                value: `${n.bars} bar${n.bars > 1 ? "s" : ""}`,
                prevTitle: "One bar shorter",
                nextTitle: "One bar longer",
                onPrev: () =>
                  n.bars > 1 &&
                  this.editSong((i) => (i.sections[e].bars--, i.sections[e].chords.splice(i.sections[e].bars))),
                onNext: () =>
                  n.bars < 32 &&
                  this.editSong((i) => {
                    let a = i.sections[e];
                    (a.chords.push(structuredClone(a.chords[a.bars - 1] || [null])), a.bars++);
                  }),
              }),
            ),
            l(
              "div",
              { class: "ivj-field" },
              l("span", { class: "iv-label" }, "Energy"),
              Ne({
                k: "ivs-energy",
                label: "Energy",
                size: "is-small",
                value: n.energy,
                options: s.map((i, a) => ({ value: a + 1, label: i })),
                onChange: (i) =>
                  this.editSong((a) => (a.sections[e].energy = i), `${n.name}: ${s[i - 1].toLowerCase()}`),
              }),
            ),
            l(
              "div",
              { class: "ivj-field" },
              l("span", { class: "iv-label" }, "Tempo"),
              bo({
                k: "ivs-sec-tempo",
                label: "Section tempo",
                value: Number.isFinite(n.tempo) ? `${n.tempo} bpm` : `Same (${t.tempo})`,
                prevTitle: "Slower section tempo",
                nextTitle: "Faster section tempo",
                onPrev: () =>
                  this.editSong((i) => {
                    const base = Number.isFinite(i.sections[e].tempo) ? i.sections[e].tempo : i.tempo;
                    const next = Math.max(40, base - 4);
                    if (next === i.tempo) delete i.sections[e].tempo;
                    else i.sections[e].tempo = next;
                  }),
                onNext: () =>
                  this.editSong((i) => {
                    const base = Number.isFinite(i.sections[e].tempo) ? i.sections[e].tempo : i.tempo;
                    const next = Math.min(240, base + 4);
                    if (next === i.tempo) delete i.sections[e].tempo;
                    else i.sections[e].tempo = next;
                  }),
              }),
            ),
            l(
              "div",
              { class: "ivj-field" },
              l("span", { class: "iv-label" }, "Meter"),
              Ne({
                k: "ivs-sec-meter",
                label: "Section meter",
                size: "is-small",
                value: n.meter || "",
                options: [
                  { value: "", label: `Same (${t.meter || "4/4"})` },
                  ...["4/4", "3/4", "6/8", "5/4", "7/8"].map((m) => ({ value: m, label: m })),
                ],
                onChange: (m) =>
                  this.editSong((a) => {
                    if (!m) delete a.sections[e].meter;
                    else a.sections[e].meter = m;
                  }),
              }),
            ),
          ),
          l(
            "div",
            { class: "iv-row ivj-sec-acts" },
            W({
              k: "ivs-add",
              label: `Add ${this.nextName(n.name)}`,
              icon: "plus",
              kind: "is-small",
              title: `A new section after ${n.name}, starting with its chords`,
              onClick: () => this.addSection(e),
            }),
            W({ k: "ivs-dup", label: "Duplicate", kind: "is-small is-quiet", onClick: () => this.addSection(e, !0) }),
            W({
              k: "ivs-left",
              label: "Earlier",
              icon: "prev",
              kind: "is-small is-quiet",
              disabled: e === 0 || null,
              onClick: () => (
                this.editSong((i) => i.sections.splice(e - 1, 0, i.sections.splice(e, 1)[0])),
                this.selectSection(e - 1)
              ),
            }),
            W({
              k: "ivs-right",
              label: "Later",
              icon: "next",
              kind: "is-small is-quiet",
              disabled: e >= t.sections.length - 1 || null,
              onClick: () => (
                this.editSong((i) => i.sections.splice(e + 1, 0, i.sections.splice(e, 1)[0])),
                this.selectSection(e + 1)
              ),
            }),
            W({
              k: "ivs-del",
              label: "Remove",
              kind: "is-small is-quiet",
              disabled: t.sections.length < 2 || null,
              onClick: () => (
                this.editSong((i) => i.sections.splice(e, 1), `Removed ${n.name}`),
                this.selectSection(Math.max(0, e - 1))
              ),
            }),
          ),
        ),
      );
    },
    songMenu(t) {
      if (this.trackPaint) return window.IntervalTrackBrowser?.songMenu.call(this, t, {l,W});
      return l(
        "button",
        {
          type: "button",
          class: "ivj-song ivj-titlebtn",
          "data-k": "ivs-song",
          "aria-haspopup": "dialog",
          title: "Presets, your backing tracks, rename, export",
          onclick: () => this.openSheet("track"),
        },
        l("h2", { class: "iv-h" }, t.title),
        l("span", { class: "ivj-caret", "aria-hidden": "true" }),
      );
    },
    // S3: direct tap-to-edit inline chord popover (keeps neck & chart visible; replaces .ivj-progbtn crowding)
    renderChords() {
      let t = window.IntervalBand,
        e = this.api.context.get(),
        n = this.song();
      if (!n) return be(this.chordsHost);
      this.chordsHost.classList.add("ivj-chordpop");
      let o = this.secIdx(),
        s = n.sections[o],
        i = t.sectionTokens(s),
        a = (v) => {
          try {
            return t.changeNames(v, e.tonic, e.scale);
          } catch {
            return v;
          }
        },
        r = this.songCell && this.songCell.bar < s.bars ? this.songCell : null;
      if (!r) return be(this.chordsHost);
      let c = this.palette(),
        d = a(c),
        barCount = (s.chords[r.bar] && s.chords[r.bar].length) || 1,
        h = barCount > 1,
        curCell = (s.chords[r.bar] && s.chords[r.bar][r.half]) || (s.chords[r.bar] && s.chords[r.bar][0]) || null,
        baseQuals = curCell
          ? [
              { q: "maj", label: "Major" },
              { q: "min", label: "Minor" },
              { q: curCell.q === "min" || /^m(?!aj)/.test(curCell.q) ? "m7" : "7", label: curCell.q === "min" || /^m(?!aj)/.test(curCell.q) ? "m7" : "7" },
              { q: "maj7", label: "maj7" },
              { q: "sus4", label: "sus4" },
            ]
          : [],
        extraQuals = [
          { q: "add9", label: "add9" },
          { q: curCell?.q === "min" || /^m(?!aj)/.test(curCell?.q || "") ? "7" : "m7", label: curCell?.q === "min" || /^m(?!aj)/.test(curCell?.q || "") ? "7" : "m7" },
          { q: "m9", label: "m9" },
          { q: "9", label: "9" },
          { q: "13", label: "13" },
          { q: "m7b5", label: "m7♭5" },
          { q: "dim7", label: "dim7" },
        ],
        quals = curCell ? (this.moreQuals ? [...baseQuals, ...extraQuals] : baseQuals) : [];
      be(
        this.chordsHost,
        l(
          "div",
          { class: "ivs-palette", role: "group", "aria-label": `Chord for ${s.name}, bar ${r.bar + 1}` },
          l(
            "div",
            { class: "ivs-palette-h" },
            l(
              "h3",
              { class: "ivj-h3" },
              `Bar ${r.bar + 1}`,
              h ? l("small", null, ` ${r.half + 1}/${barCount}`) : null,
            ),
            barCount < 4
              ? W({
                  k: "ivs-split",
                  label: h ? "Add chord" : "Split bar",
                  kind: "is-small is-quiet",
                  title: h ? "Add another chord in this bar (up to 4)" : "Split bar to add chord changes",
                  onClick: () =>
                    this.editSong((v) => {
                      let x = v.sections[o].chords[r.bar] || [null];
                      if (x.length < 4) {
                        x.splice(r.half + 1, 0, structuredClone(x[r.half] || x[0]));
                        v.sections[o].chords[r.bar] = x;
                        r.half = r.half + 1;
                      }
                    }),
                })
              : W({
                  k: "ivs-split",
                  label: "One chord",
                  kind: "is-small is-quiet",
                  title: "One chord for the whole bar",
                  onClick: () =>
                    this.editSong((v) => {
                      let x = v.sections[o].chords[r.bar] || [null];
                      ((v.sections[o].chords[r.bar] = [x[0]]), (r.half = 0));
                    }),
                }),
            h
              ? W({
                  k: "ivs-unsplit",
                  label: "Remove chord",
                  kind: "is-small is-quiet",
                  title: "Remove the selected chord from this bar",
                  onClick: () =>
                    this.editSong((v) => {
                      let x = v.sections[o].chords[r.bar] || [null];
                      if (x.length > 1) {
                        x.splice(r.half, 1);
                        v.sections[o].chords[r.bar] = x;
                        r.half = Math.max(0, Math.min(r.half, x.length - 1));
                      }
                    }),
                })
              : null,
            l("label", { class: "ivs-advance", title:"Auto-advance" },
              l("input", { type:"checkbox", "data-k":"ivs-auto-advance", "aria-label":"Auto-advance", checked:this.autoAdvance || null,
                onchange: ev => { this.autoAdvance = ev.target.checked; this.renderChords();
                  this.chordsHost.querySelector("[data-k=ivs-auto-advance]")?.focus({preventScroll:true}); } }),
              l("span", null, "Auto-advance")),
            W({
              k: "jam-prog",
              label: "Progressions…",
              kind: "is-small is-quiet",
              title: "Browse progressions",
              onClick: () => this.openSheet("prog"),
            }),
          ),
          quals.length
            ? l(
                "div",
                { class: "ivj-chordpop-quals", role: "group", "aria-label": "Chord quality" },
                [
                  ...quals.map((qopt) =>
                    W({
                      k: `ivs-qual-${qopt.q}`,
                      label: qopt.label,
                      pressed: curCell.q === qopt.q,
                      kind: "is-small is-quiet",
                      onClick: () => {
                        const changed = { ...curCell, q: qopt.q };
                        if (this.editSong((z) => {
                          let U = z.sections[o].chords;
                          U[r.bar] = U[r.bar] || [null];
                          U[r.bar][r.half] = changed;
                        }) === false) return;
                        this.hearToken(t.romanOf(changed));
                        if (curCell.q !== changed.q) {
                          const key = this.key(), pair = [curCell, changed].map(c => {
                            const token = t.romanOf(c);
                            return this.readChord(token, t.ivNumeral(token, this.modeOf(e.scale)), e);
                          });
                          const [from, to] = Ni(key, pair).map(x => x.chord.tones.map(({pc}) =>
                            ({ pc, sp: F(x.notes.find(n => n.pc === pc)?.sp || key.spell(pc).sp) })));
                          // Use the freshly rendered editor's own caption. The next
                          // render (including Undo) replaces it with the current cue.
                          const cue = `${pair[0].symbol} → ${pair[1].symbol}. ${ivChangeCueText(ivChangeCue(from, to))}`;
                          const line = [document.querySelector(".ivj-dock .ivj-cue"),
                            this.chordsHost.querySelector(".ivs-palette > .iv-note"),
                            this.guideHost.querySelector(".iv-jg-next")].find(node=>node?.offsetWidth);
                          if (line) line.textContent = cue;
                          this.api.announce(cue);
                        }
                      },
                    }),
                  ),
                  W({
                    k: "ivs-more-quals",
                    icon: this.moreQuals ? "minus" : "plus",
                    pressed: !!this.moreQuals,
                    kind: "is-small is-quiet",
                    title: this.moreQuals ? "Show common chord qualities" : "More chord qualities (add9, 9, m9, 13, m7♭5, dim7)",
                    onClick: () => ((this.moreQuals = !this.moreQuals), this.renderChords()),
                  }),
                ],
              )
            : null,
          l(
            "div",
            { class: "ivs-chords" },
            c.map((v, x) =>
              l(
                "button",
                {
                  type: "button",
                  class: `iv-chip ivs-pal${i[r.bar].split(",")[r.half] === v ? " is-on" : ""}`,
                  "data-k": `ivs-pal-${x}`,
                  onclick: () => {
                    let k = r.bar,
                      I = r.half;
                    (this.hearToken(v),
                      (this.songCell = !this.autoAdvance ? { bar:k, half:I } :
                        I + 1 < i[k].split(",").length
                          ? { bar: k, half: I + 1 }
                          : k + 1 < s.bars
                            ? { bar: k + 1, half: 0 }
                            : { bar: k, half: I }),
                      this.playing ||
                        ((this.pos.chord = Math.max(0, this.cellIndex())), (this.startAt = this.pos.chord)),
                      this.editSong((z) => {
                        let U = z.sections[o].chords;
                        ((U[k] = U[k] || [null]), (U[k][I] = t.chordOf(v)));
                      }));
                  },
                },
                l("small", null, ivRoman(v)),
                l("strong", null, d[x]),
              ),
            ),
          ),
          l("p", { class:"iv-note" }, this.autoAdvance ? "Choose a chord to move to the next change." : "Choose a chord to hear it here."),
        ),
      );
    },
    // S3: 3 permanent Build tabs — Arrangement · Band · Drums (never vanish mid-session)
    phone() {
      return matchMedia("(max-width: 700px)").matches;
    },
    tray() {
      if (this.api.room.on) return this.wmode === "band" ? (this.btab === "drums" ? "drums" : "band") : "arrangement";
      let t =
        { form: "arrangement", song: "arrangement", progressions: "arrangement", chords: "arrangement", neck: "arrangement", rhythm: "drums" }[this.st.tray] || this.st.tray || "arrangement";
      return ["arrangement", "band", "drums"].includes(t) ? t : "arrangement";
    },
    trayName() {
      return {
        arrangement: "Arrangement",
        band: "Band",
        drums: "Drums",
      }[this.tray()];
    },
    openTray(t) {
      if (this.api.room.on && /^(band|drums|rhythm)$/.test(t)) return this.openBand(t === "band" ? "players" : "drums");
      ((t = { form: "arrangement", song: "arrangement", progressions: "arrangement", chords: "arrangement", neck: "arrangement", rhythm: "drums" }[t] || t),
        (this.wmode = "write"),
        (this.winsp = "tray"),
        this.set({ tray: t }));
    },
    // a new loop or song opens in Write, on its chords
    revealTray() {
      ((this.wmode = "write"), (this.winsp = "chords"), this.render());
    },
    // ── the three sheets. One dialog each, made on first use and kept; render() repaints whichever is open ──
    sheetOpen(id) {
      return !!this.sheets?.[id]?.el.open;
    },
    sheetTitle(id) {
      return id === "track"
        ? "Backing tracks"
        : id === "prog"
          ? this.songMode()
            ? `Chords for ${this.form().name}`
            : "Progression"
          : this.hasBand()
            ? "Build the backing track"
            : "Accompaniment";
    },
    openSheet(id) {
      this.sheets = this.sheets || {};
      let sh = this.sheets[id];
      if (sh?.el.open) return;
      if (!sh) {
        let k = { track: "ivs-song", prog: "jam-prog", build: "jam-build" }[id];
        const stopTrackPreview = () => {
          if (id !== "track" || !(window.IntervalBand?.previewing || this._tb?.pendingPreview)) return;
          if (this._tb) this._tb.pendingPreview = null;
          window.IntervalBand.stop();
        };
        sh = this.sheets[id] = vo({
          title: this.sheetTitle(id),
          id: `ivj-${id}`,
          onClose: () => {
            if (sh.el.open) return;
            if (id === "track") this.renamingSong = false;
            stopTrackPreview();
            this.render();
            requestAnimationFrame(() => {
              // A sideways phone puts the song trigger in the shell's local nav.
              if (!this.jamShown() || document.querySelector("dialog[open]:modal")) return;
              this.view.closest(".iv")?.querySelector(`[data-k="${CSS.escape(k)}"]`)?.focus({preventScroll:true});
            });
          },
        });
        sh.el.classList.add("ivj-sheet", `ivj-sheet-${id}`);
        // The dialog's close event arrives on a later frame. Invalidate a
        // loading preview now, before it can start behind the closed sheet.
        if (id === "track") sh.el.addEventListener("beforetoggle", ev => {
          if (ev.newState === "closed") stopTrackPreview();
        });
        // a pick closes its sheet, so what you chose lands on the neck
        sh.body.addEventListener("click", (ev) => {
          let b = ev.target.closest?.("button");
          b && id === "prog" && b.matches(".iv-jam-form") && setTimeout(() => this.closeSheet(id), 140);
        });
        (this.view.closest(".iv") || document.body).append(sh.el);
      }
      if (id === "track" && (!window.IntervalTrackBrowser || !window.IntervalBand?.tracksV2?.())) {
        this.ensureTrackBrowser().then(() => { if (this.sheetOpen("track")) this.render(); }).catch(() => {});
      }
      ((sh.el.querySelector(".iv-sheet-head h2").textContent = this.sheetTitle(id)), sh.open(), this.render());
      // the track list's search sits under the sheet's head while the list scrolls
      sh.el.style.setProperty("--ivj-headh", `${sh.el.querySelector(".iv-sheet-head").offsetHeight}px`);
      requestAnimationFrame(() =>
        sh.body.querySelector(".is-on, [aria-current=true]")?.scrollIntoView({ block: "center" }),
      );
    },
    closeSheet(id) {
      this.sheets?.[id]?.el.open && this.sheets[id].close();
    },
    paintSheets(f, g, s, e) {
      let S = this.songMode() ? this.song() : null;
      for (let id of ["track", "prog"]) {
        if (!this.sheetOpen(id)) continue;
        let sh = this.sheets[id];
        sh.el.querySelector(".iv-sheet-head h2").textContent = this.sheetTitle(id);
        if (id === "track") {
          if (!S) {
            this.closeSheet("track");
            continue;
          }
          // Keep the focused input, selection and unfinished text across repaints.
          if (this.renamingSong && sh.body.querySelector("[data-k=ivs-title]")) continue;
          this.trackPaint = !0;
          let m = this.songMenu(S);
          this.trackPaint = !1;
          if (this.renamingSong) {
            be(sh.body, m);
          } else if (window.IntervalTrackBrowser) {
            window.IntervalTrackBrowser.render(this, sh.body, m);
          } else {
            be(sh.body, l("p", { class: "iv-note" }, "Loading backing tracks\u2026"));
            this.ensureTrackBrowser().then(() => { if (this.sheetOpen("track")) this.render(); }).catch(() => {});
          }
        }
        id === "prog" && be(sh.body, this.progBody(f, g));
      }
    },
    // the chip that opens the Chords sheet: the progression's first numerals, as the rail shows them
    // the track bar: what is loaded, in words a player uses, and the one way to change it
    trackBar(S, o) {
      let c = this.api.context.get(),
        meter = S?.meter || `${c.meter?.n || 4}/${c.meter?.d || 4}`,
        kind = S ? (S.sections.length > 1 ? "Song" : "Loop") : "Progression",
        key = `${F(c.tonic)} ${(ve[c.scale]?.name || "").toLowerCase()}`.trim();
      return l(
        "button",
        {
          type: "button",
          class: "ivj-trackbar",
          "data-k": "ivs-song",
          "aria-haspopup": "dialog",
          "aria-label": `Change track, ${S ? S.title : o.name}, ${kind.toLowerCase()} in ${key}, ${c.tempo} bpm, ${meter}`,
          onclick: () => this.openSheet(S ? "track" : "prog"),
        },
        l(
          "span",
          { class: "ivj-trackbar-t" },
          l("span", { class: "ivj-trackbar-n" }, S ? S.title : o.name),
          l("span", { class: "ivj-trackbar-m" }, `${kind} \u00B7 ${key} \u00B7 ${c.tempo} bpm \u00B7 ${meter}`),
        ),
        l("span", { class: "ivj-trackbar-go" }, "Change", l("span", { class: "ivj-caret", "aria-hidden": "true" })),
      );
    },
    trayTabs() {
      // Write's tabs: a bar's chord, the sections, the band, the drums. Undo stands at the end of the row.
      let song = this.songMode(),
        n = [
          song ? { value: "chords", label: "Chords", title: "Change the chord in a bar, and how the whole track is harmonized" } : null,
          { value: "arrangement", label: song ? "Section" : "Progression", title: "Sections, energy and chords" },
          ...(this.api.room.on ? [] : [{ value: "band", label: "Band", title: "Style, players, rigs and room" },
          { value: "drums", label: "Drums", title: "Active band groove and customizable drum machine" }]),
        ].filter(Boolean);
      return l(
        "nav",
        { class: "iv-jam-traytabs", "aria-label": "What to change" },
        Ne({
          k: "jam-tray",
          label: "What to change",
          size: "is-tabs",
          value: this.wtab(),
          options: n,
          onChange: (o) => this.pickTab(o),
        }),
        this.hasBand()
          ? W({
              k: "jam-undo",
              label: "Undo",
              kind: "is-quiet is-small",
              disabled: !this.canUndo() || null,
              title: this.canUndo() ? "Undo the last change to the track, the harmony or the beat" : "Change a chord, the track or the beat first",
              onClick: () => this.undoFromControl(),
            })
          : null,
      );
    },
    trayBody(f, g, s, e) {
      let t = this.api,
        c = this.hasBand(),
        d = window.IntervalBand,
        r = this.tray();
      if (r === "drums") {
        let S0 = this.songMode() ? this.song() : null;
        let sty = d && d.STYLES ? d.STYLES[d.prefs.style] || d.STYLES.pop : null;
        let beatName = d?.prefs?.beatId && d.prefs.beats?.[d.prefs.beatId]?.name
          ? `“${d.prefs.beats[d.prefs.beatId].name}”`
          : sty ? `${sty.name} groove` : "Drum groove";
        let hasCustomBeat = !!(d?.prefs?.beatId && d.prefs.beats?.[d.prefs.beatId]);
        if (this.drumsCustom === undefined) this.drumsCustom = hasCustomBeat;
        let isBass = (window.IntervalInstruments?.current?.()?.family === "bass") || (t.context.get()?.instrument === "bass");
        let kickStrip = null;
        if (isBass && d && d.gridFor) {
          try {
            let mtr = S0?.meter || `${t.context.get()?.meter?.n || 4}/${t.context.get()?.meter?.d || 4}`;
            let gr = d.gridFor(d.prefs.style, mtr);
            let en = (S0 && S0.sections?.[this.secIdx()]?.energy) || d.prefs.energy || 3;
            let rawBeat = hasCustomBeat ? d.prefs.beats[d.prefs.beatId] : d.styleBeat(d.prefs.style, mtr, en, S0?.groups || null);
            let fit = d.fitBeat(rawBeat, gr.steps);
            let ks = String(fit?.lanes?.K?.s || "").padEnd(gr.steps, ".").slice(0, gr.steps);
            kickStrip = l(
              "div",
              { class: "ivj-kicklock", "data-k": "jam-bass-kicklock", role: "region", "aria-label": "Bass and kick drum" },
              l("div", { class: "ivj-kicklock-h" }, l("strong", null, "Bass and kick"), l("small", null, "The lit steps show where the kick lands.")),
              l(
                "div",
                { class: "ivj-kicklock-grid", style: `grid-template-columns:repeat(${gr.steps},minmax(0,1fr))` },
                Array.from({ length: gr.steps }, (_, si) => {
                  let hit = ks[si] && ks[si] !== ".";
                  let onBeat = si % gr.sub === 0;
                  let lbl = onBeat ? String(Math.floor(si / gr.sub) + 1) : (gr.sub === 4 && si % 4 === 2) || gr.sub === 2 ? "&" : "·";
                  return l("span", { class: `ivj-kl-step${hit ? " is-hit" : ""}${onBeat ? " is-beat" : ""}`, "data-kl-hit": hit ? "1" : null, title: `Step ${si + 1}${hit ? " (Kick hit)" : ""}` }, l("i", null), l("small", null, lbl));
                }),
              ),
            );
          } catch {}
        }
        let head = l(
          "div",
          { class: "ivj-drumhead" },
          l(
            "div",
            { class: "ivj-drumhead-t" },
            l("strong", { class: "ivj-brand-h" }, Be("pocket-grid", "ivj-brand-ico"), `Pocket Grid · ${beatName}`),
            l("small", null, this.drumsCustom ? "Tap a step to change the beat" : "Following the band"),
          ),
          W({
            k: "jam-drums-custom",
            label: "Edit beat",
            pressed: !!this.drumsCustom,
            kind: "is-small",
            onClick: () => {
              if (!c && d) { this.playing && t.audio.stopAll(); this.st.engine = "band"; this.save(); }
              this.drumsCustom = !this.drumsCustom;
              this.render();
            },
          }),
        );
        return l(
          "section",
          { class: "iv-jam-drums" },
          head,
          kickStrip,
          c
            ? (this.drumsCustom
                ? [this.rhythmHost]
                : [
                    l("p", { class: "iv-note" }, "The drums follow each section. Choose Edit beat to write your own."),
                  ])
            : l(
                "p",
                { class: "iv-note" },
                "Drum machine only. ",
                W({
                  k: "jam-use-band",
                  label: "Use band drums",
                  kind: "is-link",
                  onClick: () => { this.drumsCustom = !0; this.set({ engine: "band" }); },
                }),
              ),
        );
      }
      if (r === "band")
        return l(
          "section",
          { class: "iv-jam-grooves" },
          d && !c
            ? Ne({
                k: "jam-engine",
                label: "Accompaniment",
                value: this.st.engine,
                options: [
                  {
                    value: "band",
                    label: "The band",
                    title: "Recorded drums, bass, guitar and keys, arranged for the style",
                  },
                  { value: "groove", label: "Drum machine", title: "A drum groove and a strummed chord" },
                ],
                onChange: (m) => {
                  (this.playing && t.audio.stopAll(), this.set({ engine: m }));
                },
              })
            : null,
          c ? this.bandHost : this.groovePanel(s, e),
        );
      return l(
        "section",
        { class: "iv-jam-forms" },
        this.songMode() ? this.songHost : (window.IntervalStudio?.energyArcPanel ? window.IntervalStudio.energyArcPanel(this) : null),
        W({
          k: "jam-open-prog",
          label: this.songMode() ? `Choose chords for ${this.form().name}` : "Choose a progression",
          icon: "next",
          kind: "ivj-doorbtn",
          onClick: () => this.openSheet("prog"),
        }),
      );
    },
    // the Chords sheet: the progression library, your own progression, the studies
    progBody(f, g) {
      let d = window.IntervalBand;
      return [
        this.st.custom && !this.songMode()
          ? l(
              "div",
              { class: "iv-jam-formgroup" },
              l(
                "div",
                { class: "iv-jam-formlist", role: "radiogroup", "aria-label": "Your progression" },
                f(this.st.custom),
              ),
            )
          : null,
        d ? this.libHost : null,
        l(
          "details",
          {
            class: "iv-jam-formgroup ivb-studies",
            open: !d || this.studiesOpen || null,
            ontoggle: (m) => (this.studiesOpen = m.target.open),
          },
          l("summary", { class: "iv-label" }, "Studies — one idea each"),
          l("div", { class: "iv-jam-formlist", role: "radiogroup", "aria-label": "Studies" }, g.map(f)),
        ),
        d
          ? null
          : l(
              "div",
              { class: "iv-jam-formgroup" },
              l("p", { class: "iv-label" }, "Common progressions"),
              l(
                "div",
                { class: "iv-jam-formlist", role: "radiogroup", "aria-label": "Progression" },
                At.filter((m) => m.group !== "study").map(f),
              ),
            ),
      ];
    },
    shapes() {
      // Leave the neck and chord editor reachable on short screens.
      // An explicit Shapes choice always takes precedence.
      return this.wmode !== "studio" && (this.st.shapes ?? !(this.phoneStage() && (this.writing() || this.lying())));
    },
    stage() {
      return "neck";
    },
    renderRhythm() {
      let t = window.IntervalBand;
      // app audit v2: the drum machine is rhythm.js, loaded the first time the Drums tab opens; until it arrives the
      // tab says so, and if it never does, it says that and offers another try (NAVIGATION: a menu never waits)
      if (!t?.mountRhythm) {
        if (!t?.loadRhythm || !this.rhythmHost) return;
        if (!this.rhythmLoading) {
          be(this.rhythmHost, l("p", { class: "iv-note ivdr-wait", role: "status" }, "Opening the drum machine\u2026"));
          this.rhythmLoading = t.loadRhythm().then(
            () => ((this.rhythmLoading = null), this.rhythmHost.querySelector(".ivdr-wait")?.remove(), this.renderRhythm()),
            () => {
              this.rhythmLoading = null;
              be(this.rhythmHost, l("p", { class: "iv-note ivdr-wait", role: "status" }, "The drum machine didn\u2019t load. ", W({ k: "drums-retry", label: "Try again", kind: "is-link", onClick: () => this.renderRhythm() })));
            },
          );
        }
        return;
      }
      if (this.rhythm) return this.rhythm.update();
      this.rhythm = t.mountRhythm(this.rhythmHost, {
        ui: { l, W, Ne, be },
        spec: () => {
          let e = this.api.context.get();
          return { style: t.prefs.style, meter: `${e.meter.n}/${e.meter.d}`, energy: t.prefs.energy, tempo: e.tempo };
        },
        live: () => this.bandOn(),
        isPlaying: () => !!this.playing && this.st.engine === "band",
        starting: () => !!this.bandStarting,
        togglePlay: () => this.primary(),
        embedded: !0,
        groups: () => this.song()?.groups || null,
        setMeter: (m, g) => this.setMeter(m, g),
        swing: () => {
          let s = this.song();
          return s ? (s.swing ?? (t.STYLES[t.prefs.style] || {}).swing ?? 0) : null;
        },
        setSwing: (v) => this.editSong((s) => (s.swing = v), v ? "Swung" : "Straight"),
        // iv-nav v1 (audit set 3): the kit is chosen in Band and the time in the song's head; Drums keeps swing and the count
        openMeter: () => this.showMeter(),
        useGroove: (r) => this.applyRhythm(r),
        play: () => {
          this.playing || this.start();
        },
        onEdit: () => (this.undoLog.push("drums"), this.undoLog.length > 120 && this.undoLog.shift(), this.paintUndo()),
        announce: (e) => this.api.announce(e),
        receipt: (e) => this.api.receipt(e),
      });
    },
    groovePanel(s, e) {
      let { api: t } = this;
      return [
        l(
          "div",
          { class: "iv-choices", role: "radiogroup", "aria-label": "Groove" },
          An.map((p) => {
            let u = oo(p);
            return l(
              "button",
              {
                type: "button",
                role: "radio",
                "aria-checked": String(p.id === s.id),
                class: `iv-choice${p.id === s.id ? " is-on" : ""}`,
                "data-k": `jam-groove-${p.id}`,
                onclick: () => this.pickGroove(p.id),
              },
              l("span", null, p.name),
              l("small", null, `${u.n}/${u.d}${p.grouping ? ` \xB7 ${p.grouping.join("+")}` : ""} \xB7 ${p.group}`),
            );
          }),
        ),
        this.tempoField(),
        l(
          "div",
          { class: "iv-rhythm" },
          l("div", { class: "iv-rhythm-head" }, l("span", { class: "iv-label" }, "The groove’s hits")),
          this.gridHost,
        ),
      ];
    },
    tempoField() {
      let { api: t } = this,
        e = t.context.get(),
        n = (o) => t.context.set({ tempo: Math.max(30, Math.min(260, o)) });
      return at(
        "Tempo",
        l(
          "div",
          { class: "iv-row ivb-tempo" },
          bo({
            k: "jam-tempo",
            label: "Tempo",
            value: `${e.tempo} bpm`,
            onPrev: () => n(e.tempo - 4),
            onNext: () => n(e.tempo + 4),
            prevTitle: "Slower",
            nextTitle: "Faster",
          }),
          Ne({
            k: "jam-tempo-q",
            label: "Quick tempos",
            size: "is-small",
            value: [60, 76, 92, 108, 124, 140].includes(e.tempo) ? e.tempo : null,
            onChange: n,
            options: [60, 76, 92, 108, 124, 140].map((o) => ({ value: o, label: String(o) })),
          }),
        ),
      );
    },
    // ── the band panel: style, energy, players and their sounds ──
    bandToSong() {
      let t = window.IntervalBand,
        e = this.song();
      if (!e) return;
      let n = t.prefs.players,
        o = structuredClone(e.band || {});
      for (let i of ["drums", "bass", "gtr", "keys", "synth"]) {
        let a = n[i] || {};
        o[i] = {
          ...(o[i] || {}),
          on: !!a.on,
          vol: a.vol,
          ...(i === "drums" ? { kit: a.kit } : { voice: a.voice, ...(a.part ? { part: a.part } : {}) }),
        };
      }
      t.saveSong(t.songId, { ...e, band: o, style: t.prefs.style, edited: !0 });
    },
    renderBand() {
      if (this.songMode?.() && window.IntervalStudio?.band(this)) return;
      let t = window.IntervalBand,
        e = t.prefs,
        n = this.api.context.get(),
        o = t.STYLES[e.style] || t.STYLES.pop,
        s = () => {
          (this.bandToSong(), this.bandOn() && t.updateLoop({}), this.render());
        },
        i = { drums: "Drums", bass: "Bass", gtr: "Guitar", keys: "Keys", synth: "Synth" },
        a = { drums: t.KITS, bass: t.BASS_VOICES, gtr: t.GTR_VOICES, keys: t.KEYS_VOICES, synth: t.SYNTH_VOICES || {} },
        r = {
          piano: "piano",
          ep: "ep",
          strings: "strings",
          acoustic: "acoustic",
          nylon: "nylon",
          clean: "electric",
          crunch: "electric",
          heavy: "electric",
          finger: "bass",
          pick: "bass",
          upright: "bass",
        },
        c = (m, w) => {
          let y = r[w] && t.instState[r[w]];
          return y === "loading"
            ? " (loading recording…)"
            : y === "missing"
              ? " (stand-in)"
              : m === "drums" && t.kitState[w] === "loading"
                ? " (loading…)"
                : m === "drums" && t.kitState[w] === "missing"
                  ? " (unavailable)"
                  : "";
        },
        d = (m) => {
          let w = e.players[m],
            y = m === "drums" ? w.kit : w.voice,
            opts = [];
          if (t.VOICE_GROUPS && t.VOICE_GROUPS[m]) {
            for (let [grp, ids] of t.VOICE_GROUPS[m]) {
              let valid = ids.filter((v) => a[m][v] && (v === y || !(t.VOICE_HIDDEN && t.VOICE_HIDDEN.has(v))));
              if (!valid.length) continue;
              opts.push({ sep: grp });
              for (let v of valid) opts.push({ value: v, label: a[m][v] + c(m, v) });
            }
          } else {
            for (let [v, $] of Object.entries(a[m])) opts.push({ value: v, label: $ + c(m, v) });
          }
          return l(
            "div",
            { class: `ivb-player${w.on ? "" : " is-off"}` },
            W({
              k: `band-${m}`,
              label: i[m],
              pressed: w.on,
              kind: "is-small ivb-player-on",
              title: w.on ? `${i[m]} plays — switch off to play this part yourself` : `${i[m]} sits out`,
              onClick: () => (t.setPlayer(m, { on: !w.on }), s()),
            }),
            l(
              "div",
              { class: "ivb-sound" },
              ivMenu({
                k: `band-${m}-sound`,
                title: `${i[m]} sound`,
                value: y,
                show: (a[m][y] || y) + c(m, y),
                options: opts,
                onChange: (val) => (
                  t.setPlayer(m, m === "drums" ? { kit: val } : { voice: val }),
                  t.setPrefs({ followStyle: !1 }),
                  s()
                ),
              }),
            ),
            l("input", {
              type: "range",
              class: "ivb-level",
              min: 0,
              max: 1.3,
              step: 0.01,
              value: w.vol,
              "aria-label": `${i[m]} level`,
              disabled: !w.on || null,
              oninput: (v) => {
                (t.setPlayer(m, { vol: +v.target.value }),
                  clearTimeout(this._bandT),
                  (this._bandT = setTimeout(() => this.bandToSong(), 300)),
                  this.bandOn() && t.updateLoop({}));
              },
            }),
          );
        },
        f = Object.entries(t.STYLES),
        u = ["Sparse", "Light", "Steady", "Lively", "Full"];
      be(
        this.bandHost,
        l(
          "div",
          { class: "ivj-stylepick" },
          l(
            "div",
            { class: "ivj-stylesel" },
            l("span", { class: "iv-label" }, "Style"),
            ivMenu({
              k: "band-style",
              title: "Band style",
              value: e.style,
              show: `${o.name} \xB7 ${o.meters[0]}`,
              options: Object.entries(
                f.reduce((v, [x, $]) => ((v[t.STYLE_GENRE[x] || $.genre || "More"] ||= []).push([x, $]), v), {}),
              ).flatMap(([grp, xs]) => [
                { sep: grp },
                ...xs.map(([$, k]) => ({ value: $, label: `${k.name} \xB7 ${k.meters[0]}`, hint: k.desc })),
              ]),
              onChange: (x) => {
                (t.applyStyle(x),
                  t.usePlayers(t.defaultBand(x)),
                  s(),
                  this.api.announce(`${t.STYLES[x].name}: its own kit and instruments`));
              },
            }),
          ),
          l(
            "p",
            { class: "iv-note ivj-styledesc" },
            `${o.desc}. Choosing a style brings its kit, bass, guitar, keys and synth; change any of them below.`,
          ),
        ),
        n.tempo !== o.tempo
          ? l(
              "p",
              { class: "iv-note ivb-styletempo" },
              `${o.name} usually sits around ${o.tempo} bpm. `,
              W({
                k: "band-style-tempo",
                label: `Use ${o.tempo}`,
                kind: "is-link",
                onClick: () => this.api.context.set({ tempo: o.tempo }),
              }),
            )
          : null,
        this.songMode()
          ? l("p", { class: "iv-note" }, "Energy is set for each section, beside its chords.")
          : at(
              "Energy",
              Ne({
                k: "band-energy",
                label: "Energy",
                value: e.energy,
                options: u.map((m, w) => ({ value: w + 1, label: m })),
                onChange: (m) => (t.setPrefs({ energy: m }), s()),
              }),
            ),
        at("Players", l("div", { class: "ivb-players" }, ["drums", "bass", "gtr", "keys", "synth"].filter((m) => e.players[m]).map(d))),
        window.IntervalStudio?.enginePanel ? window.IntervalStudio.enginePanel(this) : null,
        at(
          "Room cohesion",
          l(
            "div",
            { class: "iv-row" },
            W({
              k: "band-bleed",
              label: "Shared room",
              pressed: (t.getBleed ? t.getBleed() : 0.075) > 0.001,
              kind: "is-small",
              title: "Let the drums and amps share a little room sound",
              onClick: () => {
                let on = !((t.getBleed ? t.getBleed() : 0.075) > 0.001);
                t.setBleed && t.setBleed(on ? 0.075 : 0);
                this.renderBand();
              },
            }),
          ),
        ),
        window.IntervalStudio?.rigPanel ? window.IntervalStudio.rigPanel(this) : null,
        t.recorder
          ? (() => {
              const rst = t.recorder.state();
              return l(
                "div",
                { class: "iv-row", style: "margin-top:8px" },
                W({
                  k: "band-rec",
                  label: rst.recording
                    ? `Stop Rec (${Math.floor(rst.seconds / 60)}:${String(Math.floor(rst.seconds % 60)).padStart(2, "0")})`
                    : "Record Take (WAV)",
                  pressed: rst.recording,
                  kind: rst.recording ? "is-small is-primary" : "is-small",
                  onClick: () => (rst.recording ? t.recorder.stop() : t.recorder.start()).then(() => this.renderBand()),
                }),
                !rst.recording && rst.hasTake
                  ? W({
                      k: "band-rec-save",
                      label: `Save WAV (${rst.seconds}s)`,
                      kind: "is-small is-quiet",
                      onClick: () => t.recorder.download(),
                    })
                  : null,
              );
            })()
          : null,
        t.mountRhythm || t.loadRhythm
          ? l(
              "p",
              { class: "iv-note ivb-beatnote" },
              "Drums play ",
              l("strong", null, e.beatId && e.beats[e.beatId] ? `“${e.beats[e.beatId].name}”` : `the ${o.name} groove`),
              ". ",
              W({ k: "band-beat", label: "Edit the beat", kind: "is-link", onClick: () => this.openTray("drums") }),
            )
          : null,
        l(
          "p",
          { class: "iv-note" },
          "Drums, basses, guitars, pianos and strings are recordings (credited in Settings); organs, pads and synths are synthesized. Sounds load the first time a part needs them, and Play waits for them.",
        ),
      );
    },
    // ── searchable progressions for the current repertoire ──
    renderLibrary() {
      let t = window.IntervalBand,
        e = this.lib,
        // band data v1: the rows' text and counts arrive after the first tap (bandtext.json); paint again once when they do
        Bt = t.ensureBandText && !this.libText && ((this.libText = !0), (t.sessionRows ? t.ensureTracksV2() : t.ensureBandText()).then(() => this.libHost && this.libHost.isConnected && this.renderLibrary())),
        n = this.api.context.get(),
        o = t.searchJam({ q: e.q, genre: e.genre, rarity: e.rarity }),
        // band polish v1: the list leads with what fits the key and the band in front of you. rank 0: written in this
        // very scale; 1: the same family (no change of key); 2: picking it moves the key. Then the band's own style,
        // then its genre, then how common the progression is.
        kn = `${F(n.tonic)} ${(ve[n.scale] || {}).name || n.scale}`,
        base = { majorPentatonic: "major", minorPentatonic: "minor", blues: "minor" }[n.scale] || n.scale,
        rank = (r) => ((r.scale || r.mode) === base ? 0 : fo(r, n.scale) ? 1 : 2),
        sty = t.prefs.style,
        gt = String((t.STYLE_GENRE || {})[sty] || "").split(/,|&/).map((x) => x.trim()).filter(Boolean),
        aff = (r) => (r.style === sty ? 0 : r.genres.some((g) => gt.some((x) => g.includes(x))) ? 1 : 2),
        rar = { common: 0, interesting: 1, exotic: 2 },
        // band data v1: where a loop has been counted (Chordonomicon, songs per thousand in the band's genre), the count
        // sets its tier (1 in 50 songs or more, 1 in 330, rarer) and orders it within the tier; the label does otherwise
        use = (r) => (t.useOf ? t.useOf(r, sty) : -1),
        tier = (r) => { let u = use(r); return u < 0 ? rar[r.rarity] : u >= 20 ? 0 : u >= 3 ? 1 : 2; },
        ord = (L) => L.map((r, k) => [r, k]).sort((x, y) => rank(x[0]) - rank(y[0]) || aff(x[0]) - aff(y[0]) || tier(x[0]) - tier(y[0]) || use(y[0]) - use(x[0]) || x[1] - y[1]).map((x) => x[0]),
        plain = !(e.all || e.q || e.genre || e.rarity || e.fit),
        here = plain ? ord(o.filter((r) => rank(r) === 0)).slice(0, 8) : [],
        s = plain ? o.slice(0, 12).filter((r) => !here.includes(r)) : ord(e.fit ? o.filter((r) => rank(r) < 2) : o),
        total = e.fit ? o.filter((r) => rank(r) < 2).length : o.length,
        i = t.previewing,
        a = (r) => {
          let c = `lib:${r.id}`,
            d = c === this.st.form;
          return l(
            "div",
            { class: `ivb-prog r-${r.rarity}${d ? " is-on" : ""}` },
            l(
              "button",
              {
                type: "button",
                role: "radio",
                "aria-checked": String(d),
                class: `iv-jam-form${d ? " is-on" : ""}`,
                "data-k": `jam-lib-${r.id}`,
                onclick: () => this.pickForm(c),
                title: r.why,
              },
              l("span", null, r.name, l("i", { class: `ivb-rar r-${r.rarity}` }, t.RARITY[r.rarity])),
              l("small", null, r.roman.replace(/b/g, "♭").replace(/#/g, "♯"), " · ", t.chordsIn(r, n.tonic)),
              l("small", { class: "ivb-prog-meta" }, `${r.mood} \xB7 ${r.genres.slice(0, 3).join(", ")}${t.useText && t.useText(r, sty) ? ` \xB7 ${t.useText(r, sty)}` : ""}${rank(r) === 2 ? ` \xB7 moves the key to ${(ve[Cn(r)] || {}).name || Cn(r)}` : ""}`),
            ),
            W({
              k: `jam-lib-hear-${r.id}`,
              title:
                i === r.id ? `Stop ${r.name}` : `Listen to ${r.name} in ${t.STYLES[r.style].name.toLowerCase()} style`,
              icon: i === r.id ? "stop" : "play",
              kind: `is-quiet is-small ivb-hear${i === r.id ? " is-live" : ""}`,
              onClick: () => this.preview(r),
            }),
          );
        };
      this.libQ ||
        (this.libQ = l("input", {
          type: "search",
          class: "ivb-lib-q",
          "data-k": "jam-lib-q",
          placeholder: "Search progressions",
          "aria-label": "Search progressions",
          value: e.q,
          oninput: (r) => {
            ((e.q = r.target.value), this.renderLibrary());
          },
        }));
      let qf =
        document.activeElement === this.libQ
          ? [this.libQ.selectionStart, this.libQ.selectionEnd, this.libQ.selectionDirection]
          : null;
      be(
        this.libHost,
        l(
          "div",
          { class: "ivb-lib-bar" },
          this.libQ,
          Ne({
            k: "jam-lib-rar",
            label: "How common",
            size: "is-small",
            value: e.rarity,
            options: [
              { value: null, label: "All" },
              { value: "common", label: "Common" },
              { value: "interesting", label: "Interesting" },
              { value: "exotic", label: "Exotic" },
            ],
            onChange: (r) => ((e.rarity = r), this.renderLibrary()),
          }),
        ),
        l(
          "div",
          { class: "ivb-genres", role: "group", "aria-label": "Genre" },
          [
            l(
              "button",
              {
                type: "button",
                class: `ivb-genre ivb-fit${e.fit ? " is-on" : ""}`,
                "aria-pressed": String(!!e.fit),
                "data-k": "jam-lib-fit",
                title: `Only progressions that play in ${kn} as it is`,
                onclick: () => ((e.fit = !e.fit), this.renderLibrary()),
              },
              `Fits ${kn}`,
            ),
          ].concat([null, ...t.GENRES.filter(g=>!t.sessionRows || t.jamLibrary.some(p=>p.genres.includes(g)))].map((r) =>
            l(
              "button",
              {
                type: "button",
                class: `ivb-genre${e.genre === r ? " is-on" : ""}`,
                "aria-pressed": String(e.genre === r),
                "data-k": `jam-lib-g-${r || "all"}`,
                onclick: () => ((e.genre = e.genre === r ? null : r), this.renderLibrary()),
              },
              r || "All genres",
            ),
          )),
        ),
        total
          ? l(
              "div",
              { class: "ivb-proglist", role: "radiogroup", "aria-label": "Library" },
              here.length ? l("h4", { class: "ivb-lib-h", "data-k": "jam-lib-here" }, `In ${kn}`) : null,
              here.map(a),
              here.length && s.length ? l("h4", { class: "ivb-lib-h" }, "More starting points") : null,
              s.map(a),
            )
          : l(
              "p",
              { class: "iv-note" },
              "Nothing matches. Try a name or a chord numeral.",
            ),
        plain && o.length > s.length + here.length
          ? W({
              k: "jam-lib-all",
              label: `Show all ${o.length}`,
              kind: "is-quiet is-small",
              onClick: () => ((e.all = !0), this.renderLibrary()),
            })
          : null,
        l(
          "p",
          { class: "iv-note" },
          `${t.jamLibrary.length} progressions, shown in ${F(n.tonic)}. Choose a progression to play with the band. Use Play to hear it first.`,
        ),
      );
      if (qf && this.libQ.isConnected && document.activeElement !== this.libQ) {
        this.libQ.focus({ preventScroll: true });
        try {
          this.libQ.setSelectionRange(qf[0], qf[1], qf[2] || "none");
        } catch (er) {}
      }
    },
    preview(t) {
      let e = window.IntervalBand,
        n = this.api;
      if (e.previewing === t.id) {
        n.audio.stopAll();
        return;
      }
      this.playing && ((this.playing = !1), (this.pos = { bar: -1, step: -1, chord: this.pos.chord }), this.render());
      e.preview(t, n.context.get().tonic).then(
        () => {
          (n.audio.adopt(
            { owner: "Listening", label: t.name, beats: 4, beat: -1, tempo: t.tempo, place: "jam", href: "#/jam" },
            () => e.stop(),
          ),
            this.renderLibrary());
          let o = () => {
            e.previewing === t.id ? requestAnimationFrame(o) : this.libHost.isConnected && this.renderLibrary();
          };
          requestAnimationFrame(o);
        },
        (o) => n.receipt({ text: "Couldn’t play that", detail: String(o?.message || o) }),
      );
    },
    seek(t) {
      if (((this.pos.chord = t), (this.startAt = t), this.playing)) {
        if (this.songMode() && !this.vamp()) {
          if (!this.refuseBar(this.song())) this.startSong(this.secIdx(), t);
        } else this.start();
        return;
      }
      if (this.songMode()) {
        let r = this.cells()[t];
        // in Play a tap is a listen; in Write it takes the bar in hand, on the Chords tab
        this.writing() && ((this.songCell = r || null), (this.winsp = "chords"));
        this.save();
      }
      this.st.follow &&
        (this.followChord(), this.fitNext && ((this.fitNext = !1), (this.fitAuto = !1), (this.boardFitted = !1)));
      const chord = this.chords()[t];
      this.api.audio.audition(this.gripPitches(chord,this.railFigure(t)), { src: "chord" });
      this.render();
      // its chart lights with the sound, the way the neck does
      setTimeout(
        () => {
          let f = this.railFigure(t);
          f && window.IntervalLight?.strumChart(f, !1,.7,1.2,12);
        },
        (window.IntervalFeel?.lastLatency || 0) * 1e3 + 20,
      );
    },
    renderGuide() {
      let t = this.positions(),
        e = this.position(),
        preview = this.studyTools?.view(this)?.control,
        n = eo.find((o) => o.id === this.st.system);
      const inRoom = this.api.room.on, bar = l(
          "div",
          { class: "iv-jg-bar" },
          /* iv-nav v1: Jam's neck wears the same toolbar as every neck; its settings moved into ⋯ */
          ivNeckBar({
            k: "jg-nb",
            show: {
              value: this.st.lead,
              options: [
                { value: "key", label: "Scale", hint: "One set of notes for the whole progression" },
                { value: "chord", label: "Chord\u2019s mode", short: "Mode", hint: "The same notes, heard from each chord\u2019s root" },
                { value: "tones", label: "Chord tones", hint: "Only the notes of the chord" },
                { value: "pent", label: "Pentatonic", hint: "Five notes, no half-step rubs in the key" },
              ],
              onChange: (o) => this.set({ lead: o }),
            },
            labels: {
              value: this.st.fingers ? "fingers" : this.api.context.prefs().labels || "notes",
              options: ivLabelOpts(["notes", "degrees", "both", "fingers", "blank"]),
              onChange: (o) => (o === "fingers" ? this.set({ fingers: !0 }) : (this.st.fingers && this.set({ fingers: !1 }), this.api.context.setPrefs({ labels: o }))),
            },
            more: [
              preview,
              {
                id: "sys",
                label: "Fingering system",
                value: n.id,
                options: eo.map((o) => ({ value: o.id, label: o.label })),
                onChange: (o) => {
                  ((this.st.system = o), this.save(), this.renderGuide(), this.renderBoard(!0), this.paintGrips());
                },
              },
              inRoom && { id: "shapes", label: "Chord shapes", hint: "Draw each chord on its bar", pressed: this.shapes(), onClick: () => this.set({ shapes: !this.shapes() }) },
              inRoom && this.shapes() && (this.phoneStage() || this.farView(true)) && { id: "large", label: "Large charts", hint: "Read this chord and the next from your chair", pressed: !!this.st.largeCharts, onClick: () => this.set({ largeCharts: !this.st.largeCharts }) },
              { id: "follow", label: "Follow chords", hint: "Move the hand position to each chord\u2019s root", pressed: this.st.follow, onClick: () => this.set({ follow: !this.st.follow }) },
              !preview && { id: "preview", label: "Show the next chord", pressed: this.st.preview, onClick: () => this.set({ preview: !this.st.preview }) },
              { id: "adjust", label: "Adjust for chords outside the key", pressed: this.st.adjust, onClick: () => this.set({ adjust: !this.st.adjust }) },
              !inRoom && { id: "count", label: "Count-in", pressed: this.st.countIn, onClick: () => this.set({ countIn: !this.st.countIn }) },
              // band moments v1: the setting is the band's (its prefs); Jam shows it beside Count-in
              {
                id: "moments",
                label: "Band moments",
                hint: "Now and then the band does something of its own",
                pressed: !window.IntervalBand || window.IntervalBand.prefs.moments !== "off",
                onClick: () => {
                  let B = window.IntervalBand;
                  B && (B.setPrefs({ moments: B.prefs.moments === "off" ? "on" : "off" }), B.updateLoop && B.updateLoop({}), this.render && this.render());
                },
              },
            ],
          }),
          l(
            "div",
            { class: "iv-jg-where" },
            l(
              "div",
              { class: "iv-stepper iv-jg-pos", role: "group", "aria-label": "Hand position" },
              W({
                k: "jg-prev",
                title: "Previous position",
                icon: "prev",
                kind: "is-quiet",
                disabled: t.length < 2,
                onClick: () => this.stepPosition(-1),
              }),
              l(
                "span",
                { class: "iv-stepper-v", "data-k": "jg-posname" },
                // the frets say what a window is
                e.whole ? "Whole neck" : `${e.name} \xB7 frets ${e.span}`.replace("5-fret window \xB7 f", "F"),
              ),
              W({
                k: "jg-next",
                title: "Next position",
                icon: "next",
                kind: "is-quiet",
                disabled: t.length < 2,
                onClick: () => this.stepPosition(1),
              }),
            ),
          ),
        );
      this.api.room.desk && this.api.room.setNeck("jam", bar);
      (be(
        this.guideHost,
        l("div", { class: "iv-jam-neckhead iv-jg-read", "aria-live": "polite" }),
        this.api.room.desk ? null : bar,
        l(
          "details",
          {
            class: "iv-jg-detail",
            open: this.detailOpen || null,
            ontoggle: ({ target: o }) => {
              if (o.open && !this.detailOpen) o.scrollIntoView({ block: "nearest", behavior: this.scrollBehavior() });
              this.detailOpen = o.open;
            },
          },
          l("summary", null, "Why these notes"),
          l("div", { class: "iv-jg-why" }),
          l(
            "p",
            { class: "iv-note" },
            `Positions are named by the string and finger of the lowest root: 6-2 means the root on string 6 under your second finger. ${n.label} ${e.whole ? "" : `\xB7 ${t.length} positions in this key`}.`,
          ),
        ),
      ),
        this.paintReadout());
    },
    cueParts() {
      let t = this.cueNow;
      return t ? (t.symbol ? [l("b", null, `Next ${t.symbol}:`), ` ${t.text}`] : [t.text]) : [];
    },
    paintCue() {
      let t = document.querySelector(".ivj-dock .ivj-cue");
      t && be(t, ...this.cueParts());
    },
    paintReadout() {
      let t = this.guideHost?.querySelector(".iv-jg-read");
      if (!t) return;
      let e = this.key(),
        n = this.readings(),
        o = Math.max(0, this.pos.chord),
        s = n[o],
        i = this.nextChange(o),
        a = this.nextReading(o, i),
        r = (w) => F(s.notes.find((y) => y.pc === w)?.sp || e.spell(w).sp),
        c = this.st.lead,
        d =
          this.st.adjust && s.changed.length
            ? ` \xB7 ${s.changed.map((w) => `${F(w.from)}\u2192${F(w.to)}`).join(", ")}`
            : "",
        f =
          c === "key"
            ? `${an(e).name()}${d}`
            : c === "chord"
              ? s.chordMode
                ? s.chordMode.name
                : s.collection.name
              : c === "tones"
                ? s.tones.map((w) => F(w.sp)).join(" ")
                : ss(e).name(),
        p =
          c === "chord" && s.diatonic
            ? ` \u2014 ${an(e).name()}\u2019s notes from ${F(s.chord.root)}`
            : c === "key" && s.chordMode
              ? ` \u2014 ${s.chordMode.name} from the chord\u2019s root`
              : "",
        aimText = `Guide tones · ${s.guide.map(r).join(" and ")}.`,
        // The playable cue (07a-change-cue.js): what the hand keeps and moves to reach the next chord.
        cueText = a
          ? ivChangeCueText(
              ivChangeCue(
                s.chord.tones.map((w) => ({ pc: w.pc, sp: r(w.pc) })),
                a.chord.tones.map((w) => ({ pc: w.pc, sp: F(a.notes.find((y) => y.pc === w.pc)?.sp || e.spell(w.pc).sp) })),
              ),
            )
          : "";
      this.cueNow = a && cueText ? { symbol: a.chord.symbol, text: cueText } : { symbol: "", text: aimText };
      this.paintCue();
      let gear = window.IntervalJamGear && s.chord ? window.IntervalJamGear.classify(s.chord.rootPc, e.tonicPc, e.scale.id, this.api.instrument()) : null;
      be(
        t,
        l(
          "p",
          { class: "iv-jg-now" },
          l("strong", null, s.chord.symbol),
          " ",
          l("span", { class: "iv-jam-num" }, ivRoman(this.performedForm().full?.[o] || this.form().bars[o])),
          gear ? l("span", { class: `iv-jg-gear is-${gear.lane}`, "data-k": "jg-gear", title: gear.detail }, gear.short) : null,
          " \xB7 ",
          l("span", { class: "iv-jg-persp" }, f),
          l("span", { class: "iv-jg-sub" }, p),
        ),
        l(
          "p",
          { class: "iv-jg-next" },
          l("span", { class: "iv-jg-aim" }, aimText),
          a && cueText ? ` Next: ${a.chord.symbol}. ${cueText}` : "",
        ),
      );
      let h = this.guideHost.querySelector(".iv-jg-why");
      if (h) {
        let w = s.chordMode?.key.scale.id,
          y = El[w],
          v = s.character;
        be(
          h,
          l(
            "p",
            { class: "iv-note" },
            `${s.chord.symbol} contains ${s.tones.map(($) => F($.sp)).join(", ")}. `,
            s.why,
            s.ambiguous ? " Two readings are equally close here \u2014 choose by ear." : "",
          ),
          s.alternatives.length
            ? l(
                "ul",
                { class: "iv-jg-alts" },
                s.alternatives.map(($) =>
                  l(
                    "li",
                    null,
                    `Also heard as ${$.mode ? $.mode.name : $.collection?.name || "another collection"} \u2014 ${$.why} (${$.cost} note${$.cost === 1 ? "" : "s"} change).`,
                  ),
                ),
              )
            : null,
          s.tensions.length
            ? l(
                "p",
                { class: "iv-note" },
                "Tensions over this chord: ",
                l(
                  "span",
                  { class: "iv-jg-tens" },
                  s.tensions.map(($) =>
                    l(
                      "span",
                      {
                        class: `iv-jg-ten${$.rub ? " is-rub" : ""}`,
                        title: $.rub
                          ? "A half step above a chord tone: it rubs \u2014 pass through it or let it resolve"
                          : "A whole step above a chord tone",
                      },
                      `${$.label} ${F($.sp)}`,
                    ),
                  ),
                ),
              )
            : null,
          l(
            "div",
            { class: "iv-row" },
            y
              ? l(
                  "a",
                  {
                    class: "iv-textlink",
                    "data-k": "jg-to-modes",
                    href: `#/fretboard/modes?tonic=${encodeURIComponent(F(s.chordMode.key.tonic))}&mode=${w}&vs=${y}&from=jam`,
                  },
                  `Compare ${s.chordMode.name} with ${vt.diatonic.modes[["major", "dorian", "phrygian", "lydian", "mixolydian", "minor", "locrian"].indexOf(y)]}`,
                )
              : null,
            v && ea[v.degree]
              ? l(
                  "a",
                  {
                    class: "iv-textlink",
                    "data-k": "jg-to-intervals",
                    href: `#/fretboard/intervals?ref=${encodeURIComponent(F(s.chordMode.key.tonic))}&iv=${ea[v.degree]}&from=jam`,
                  },
                  `The ${v.degree} in Intervals`,
                )
              : null,
            l(
              "a",
              {
                class: "iv-textlink",
                "data-k": "jg-to-keys",
                href: `#/fretboard/keys?key=${encodeURIComponent(F(an(e).tonic))}&minor=${e.notes[2] && B(e.notes[2].pc - e.tonicPc, 12) === 3 ? 1 : 0}&from=jam`,
              },
              "This key on the circle",
            ),
            (() => {
              let c = this.api.context.get(),
                m =
                  c.meter && (c.meter.n === 5 || c.meter.n === 7)
                    ? ["LX-ODDMETER", "Why odd metres feel the way they do"]
                    : ["dorian", "phrygian", "lydian", "mixolydian", "locrian"].includes(c.scale)
                      ? ["LX-MODES", "Why this mode sounds the way it does"]
                      : ["LX-ONENOTE", "Why one note changes over each chord"];
              return this.api.content.readings.some((r) => r.id === m[0])
                ? l("a", { class: "iv-textlink", "data-k": "jg-to-library", href: `#/library/${m[0]}` }, m[1])
                : null;
            })(),
          ),
        );
      }
    },
    paintChord() {
      if (this.fitNext) {
        ((this.fitNext = !1), this.renderGuide(), this.renderBoard(!0));
        return;
      }
      (this.paintReadout(), this.renderBoard());
    },
    renderGrid() {
      let t = this.groove(),
        e = so.filter((o) => t.lanes[o]),
        n = t.beats * t.sub;
      (be(
        this.gridHost,
        t.click
          ? l("p", { class: "iv-note" }, "A click on every beat, accented on one.")
          : l(
              "table",
              { class: "iv-grid", "aria-label": `${t.name} hits` },
              l(
                "tbody",
                null,
                e.map((o) =>
                  l(
                    "tr",
                    null,
                    l("th", { scope: "row" }, Hi[o]),
                    Array.from({ length: n }, (s, i) => {
                      let a = t.lanes[o][i] || ".";
                      return l("td", {
                        class: `iv-cell${i % t.sub === 0 ? " is-beat" : ""}${a === "X" ? " is-accent" : a === "o" ? " is-soft" : a === "x" ? " is-hit" : ""}`,
                        "data-step": i,
                      });
                    }),
                  ),
                ),
              ),
            ),
      ),
        this.paintPlayhead());
    },
    paintPlayhead() {
      let t = this.playing && !this.pos.counting ? this.pos.step : -1;
      this.gridHost.querySelectorAll(".iv-cell").forEach((e) => e.classList.toggle("is-play", +e.dataset.step === t));
    },
    renderBoard(t = !1) {
      if (this.stage() === "drums") return;
      let { api: e } = this,
        n = e.context.get(),
        o = e.context.prefs(),
        s = e.instrument(),
        i = this.key(),
        a = an(i),
        r = this.readings(),
        c = Math.max(0, this.pos.chord),
        d = r[c],
        f = this.nextChange(c),
        p = this.nextReading(c, f),
        study = this.studyTools?.view(this),
        u = (study ? study.mode === "chord" : this.st.preview) && p && (!this.playing || this.lookahead),
        m = this.st.lead,
        h = this.position(),
        w = ss(i),
        y =
          m === "pent" ? new Set(w.notes.map((D) => D.pc)) : this.st.adjust ? d.pcs : new Set(a.notes.map((D) => D.pc)),
        v = m !== "pent" && this.st.adjust ? d.changed : [],
        $ = to(h, s, y, v).filter((D) => D.f <= Math.min(s.frets, h.whole ? 12 : 24)),
        x = m === "chord" ? d.character?.pc : m === "key" && i.scale.id !== "major" && i.scale.id !== "minor" ? qt(i)?.pc : null,
        k = new Set(
          m === "chord"
            ? d.tensions.filter((D) => D.rub).map((D) => D.pc)
            : m === "pent"
              ? [...y].filter((D) => !d.chord.byPc.has(D) && d.chord.tones.some((V) => B(D - V.pc, 12) === 1))
              : [],
        ),
        nextPitches = new Set(u ? p.chord.tones.map(tone => tone.pc) : []),
        L = (D) => d.notes.find((V) => V.pc === D)?.sp || d.tones.find((V) => V.pc === D)?.sp || i.spell(D).sp,
        _ = (D) => {
          if (m === "key" || m === "pent") return a.spell(D).degree;
          if (d.chordMode) return d.chordMode.key.spell(D).degree;
          let V = d.chord.byPc.get(D);
          return V ? V.fn : "";
        },
        q = [];
      for (let D of $) {
        let V = B(D.midi, 12),
          ce = d.chord.byPc.get(V);
        if (m === "tones" && !ce && !nextPitches.has(V)) {
          // A study may still promote this position to a named cue below.
          q.push({ id: `${D.s}:${D.f}`, s: D.s, f: D.f, kind: "ghost", small: !study, label: "" });
          continue;
        }
        let Ee = F(L(V)),
          U = _(V),
          re = o.labels === "degrees" ? U : o.labels === "blank" ? "" : Ee,
          J = o.labels === "both" && ce ? U : "";
        (this.st.fingers && D.finger !== void 0 && ((J = re), (re = D.finger === 0 ? "o" : String(D.finger))),
          q.push({
            id: `${D.s}:${D.f}`,
            s: D.s,
            f: D.f,
            midi: D.midi,
            // A chord can include the home note without being the home chord.
            // Keep the grip's diamond when both roles belong to the same note.
            kind: ce ? (V === a.tonicPc ? "tonic" : "note") : "ghost",
            home: ce?.fn === "R" && V === a.tonicPc,
            shape: ce?.fn === "R" ? "diamond" : V === a.tonicPc ? "square" : void 0,
            tone: !u && (D.moved || (V === x && !(ce && ["R", "3", "b3", "5"].includes(ce.fn)))) ? "b" : void 0,
            dim: void 0,
            label: ce || this.st.fingers ? re : o.labels === "blank" ? "" : re,
            sub: J,
            ring: nextPitches.has(V) ? "next" : void 0,
            title: `${Ee} \u2014 ${ce ? (ce.fn === "R" ? `${V === a.tonicPc ? "home and " : ""}root of ${d.chord.symbol}` : `the ${ce.fn} of ${d.chord.symbol}`) : `${U} in ${m === "chord" && d.chordMode ? d.chordMode.name : a.name()}`}${D.moved ? ` (moved ${D.moved > 0 ? "up" : "down"} for this chord)` : ""}${k.has(V) ? " \xB7 rubs against the chord" : ""}`,
          }));
      }
      if (u)
        for (let D of to(h, s, nextPitches, p.changed))
          if (D.f <= Math.min(s.frets, h.whole ? 12 : 24) && !q.some((V) => V.s === D.s && V.f === D.f))
            q.push({
              id: `${D.s}:${D.f}`,
              s: D.s,
              f: D.f,
              kind: "ghost",
              ring: "next",
              // jam head 2: a note coming in the next chord that the neck doesn't show yet carries its name (Owner's
              // screenshot: empty rings on C and D before D7)
              label: o.labels === "blank" ? "" : F(p.chord.byPc?.get(B(D.midi, 12))?.sp || L(B(D.midi, 12))),
              title: `${F(L(B(D.midi, 12)))} \u2014 coming in ${p.chord.symbol}`,
            });
      if (study && this.playing && !this.pos.counting) study.mark(q,c,this.lookahead ? f : null,r,o.labels,F);
      let pullLinks = [];
      if (u && p && p.chord && p.chord.symbol !== d.chord.symbol && !study) {
        let cue = ivChangeCue(
            d.chord.tones.map((V) => ({ pc: V.pc, sp: "" })),
            p.chord.tones.map((V) => ({ pc: V.pc, sp: "" })),
          ),
          moves = (cue.moves || []).filter((mv) => Math.abs(mv.semis) >= 1 && Math.abs(mv.semis) <= 2);
        if (moves.length) {
          let byPos = new Map(q.map((V) => [V.id, V])),
            winLo = h.whole || h.lo <= 1 ? 0 : h.lo,
            winHi = h.whole ? 12 : h.hi,
            inBox = (V) => V.f >= winLo && V.f <= winHi,
            usedSrc = new Set(),
            usedDst = new Set(),
            bowFor = (str, semis) => (str === s.strings - 1 ? 1 : str === 0 ? -1 : semis > 0 ? -1 : 1);
          for (let mv of moves) {
            let matched = 0;
            for (let src of q) {
              if (src.kind === "ghost" || !inBox(src) || B(src.midi, 12) !== mv.from.pc || usedSrc.has(src.id)) continue;
              let dst = byPos.get(`${src.s}:${src.f + mv.semis}`);
              if (!dst || dst.ring !== "next" || usedDst.has(dst.id)) continue;
              if (!h.whole && (dst.f < Math.max(0, winLo - 1) || dst.f > winHi + 1)) continue;
              usedSrc.add(src.id);
              usedDst.add(dst.id);
              matched++;
              pullLinks.push({
                id: `pull:${src.id}-${dst.id}`,
                kind: "pull",
                tone: Math.abs(mv.semis) === 1 ? "half" : "whole",
                a: { s: src.s, f: src.f },
                b: { s: dst.s, f: dst.f },
                bow: bowFor(src.s, mv.semis),
              });
            }
            if (!matched && !h.whole) {
              let best = null;
              for (let src of q) {
                if (src.kind === "ghost" || !inBox(src) || B(src.midi, 12) !== mv.from.pc || usedSrc.has(src.id)) continue;
                for (let dst of q) {
                  if (dst.ring !== "next" || !inBox(dst) || usedDst.has(dst.id)) continue;
                  let dstPc = dst.midi != null ? B(dst.midi, 12) : B(s.midiAt(dst.s, dst.f), 12);
                  if (dstPc !== mv.to.pc || Math.abs(dst.s - src.s) !== 1) continue;
                  let df = Math.abs(dst.f - src.f);
                  if (df > 3) continue;
                  if (!best || df < best.df) best = { src, dst, df };
                }
              }
              if (best) {
                usedSrc.add(best.src.id);
                usedDst.add(best.dst.id);
                pullLinks.push({
                  id: `pull:${best.src.id}-${best.dst.id}`,
                  kind: "pull",
                  tone: Math.abs(mv.semis) === 1 ? "half" : "whole",
                  a: { s: best.src.s, f: best.src.f },
                  b: { s: best.dst.s, f: best.dst.f },
                  bow: bowFor(best.src.s, mv.semis),
                });
              }
            }
          }
        }
      }
      let ee = Math.min(s.frets, Math.max(15, h.hi + 2)),
        Q = {
          label: `${d.chord.symbol}: ${m === "chord" && d.chordMode ? d.chordMode.name : m === "tones" ? "chord tones" : m === "pent" ? w.name() : a.name()}${h.whole ? "" : `, position ${h.name}`}`,
          inst: { strings: s.strings, tuning: s.tuning, frets: ee, capo: s.capo },
          neck: { from: 0, to: ee },
          orientation: "h",
          leftHanded: n.hand === "left",
          fretNumbers: "physical",
          stringNames: s.openSpellings.map((D) => F(D)),
          notes: q,
          regions: h.whole
            ? []
            : [{ id: "pos", s: 0, s2: s.strings - 1, from: Math.max(s.minFret, h.lo), to: h.hi, tone: "win-cur" }],
          links: pullLinks,
          steps: [],
          ribbons: [],
          badges: [],
          marks: [],
          annotations: [],
          rail: null,
          isolate: null,
          activeString: null,
          describe: (D, V) => `String ${s.strings - D}, ${V ? `fret ${V}` : "open"}`,
          stringSpacing: (this._ssDrawn = this.neckSpacing()),
          // marker table v1: the neck's own key, in Jam's words
          legend: {
            home: `${F(a.tonic)} home`,
            homeRoot: `${F(a.tonic)} home and root`,
            root: `${d.chord.symbol} root`,
            tone: `${d.chord.symbol} tone`,
            colour: "color note",
            scale: "also fits",
            terms: { scale: "scale" },
            "ring:next": p && p.chord ? `in ${p.chord.symbol}, coming next` : "in the next chord",
          },
        };
      (this.board || (this.board = tt(this.boardHost, { onCell: (D, V) => e.audio.audition(s.midiAt(D, V)) })),
        this.board.update(Q),
        (t || !this.boardFitted) && this.fitBoard(!0));
    },
    fitBoard(t) {
      if (!this.board || !t) return;
      this._boardWidth = this.board.scroller.clientWidth;
      let o = this.rangeOf(this.position());
      let au = this.fitAuto;
      // neck-pan v1: the camera follows the chords, but a hand on the neck wins for a few seconds
      if (au && window.IntervalTouch?.handHeld?.(this.boardHost)) {
        ((this.fitAuto = !1), (this.boardFitted = !0));
        return;
      }
      ((this.fitAuto = !1),
        (this.boardFitted = !0),
        requestAnimationFrame(() => (au && this.board.frame ? this.board.frame(o) : this.board.fitRange(o))));
    },
  };
/* loading v1 */ function ivContentFail(w) {
  try {
    console.warn("Interval: " + w + " did not load");
    if (document.getElementById("iv-content-fail")) return;
    const d = document.createElement("div");
    d.id = "iv-content-fail";
    d.setAttribute("role", "alert");
    d.style.cssText =
      "position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:2147483001;max-width:min(92vw,460px);padding:10px 14px;border-radius:12px;background:var(--iv-ink,#252622);color:var(--iv-paper,#f5f1e8);font:500 14px/1.4 var(--iv-sans,system-ui,sans-serif);box-shadow:0 8px 24px rgba(0,0,0,.25)";
    d.innerHTML =
      'Some lessons didn\u2019t load, so the Library may be incomplete. <button type="button" style="margin-left:8px;font:inherit;font-weight:700;color:inherit;background:none;border:0;text-decoration:underline;cursor:pointer;min-height:32px">Reload</button>';
    d.querySelector("button").onclick = () => location.reload();
    (document.body || document.documentElement).appendChild(d);
  } catch (e) {}
}
/* one source tree v1 (29 Nov 2026): the readings arrive composed. dev/content/tools/compose.py --ship builds
   content.json from the layers in dev/content/layers (inline, pass135, lib3, slide rule, lenses, first-steps,
   content136); it replaces seven fetches in a row, each revalidated, with one fetch the browser may cache, because
   the URL carries the file's hash. The browser's copies of compose's layering (ivOverlay, ivChecks, ivPass135) were
   deleted in trust 2 (5 Dec 2026, ADR-056): nothing called them; compose.py is the one that layers. */
async function Fl() {
  try {
    let r = await fetch("content.json?v=@@HASH:content.json@@");
    if (!r.ok) r = await fetch("content.json"); // a host that refuses query strings still serves the file
    if (!r.ok) throw new Error("HTTP " + r.status);
    return await r.json();
  } catch (e) {
    console.warn("Interval content not loaded", e);
    ivContentFail("lessons");
    return { readings: [], examples: {}, collections: [] };
  }
}
/* content text v1 (29 Nov 2026): content.json carries what the app needs to boot (titles, summaries, sections,
   paths: about 100 KB). The reading bodies and music examples (about 1.7 MB) are in content-text.json, fetched the
   first time a reading opens or the Library is searched, and otherwise quietly after the first tap, so a lesson is
   usually ready before it's asked for. The bodies are merged into the same reading objects everything else holds. */
let ivTextP = null;
window.ivContentText = function () {
  return (ivTextP ||= (async () => {
    let r = await fetch("content-text.json?v=@@HASH:content-text.json@@");
    if (!r.ok) r = await fetch("content-text.json");
    if (!r.ok) throw new Error("HTTP " + r.status);
    const x = await r.json(),
      c = window.interval?.api?.content || Pl;
    for (const rd of c.readings) {
      const b = x.bodies?.[rd.id];
      rd.blocks = b?.blocks || rd.blocks || [];
      if (b?.sources) rd.sources = b.sources;
      // slim index v1 (content pass 142): 67 KB of every first load was section titles, keywords and tools
      for (const k of ["sections", "keywords", "tools", "asks", "related"]) if (b?.[k] && !rd[k]) rd[k] = b[k];
    }
    c.examples ||= {};
    for (const [k, v] of Object.entries(x.examples || {})) k in c.examples || (c.examples[k] = v);
    window.dispatchEvent(new Event("iv-content-text"));
    return c;
  })().catch((e) => {
    ivTextP = null;
    console.warn("Interval lesson text not loaded", e);
    ivContentFail("lesson text");
    throw e;
  }));
};
window.ivContentTextReady = () => !!ivTextP && (window.interval?.api?.content || Pl).readings.every((r) => r.blocks);
(() => {
  const soon = () => {
    removeEventListener("pointerdown", soon, true);
    removeEventListener("keydown", soon, true);
    setTimeout(() => (window.requestIdleCallback || setTimeout)(() => window.ivContentText().catch(() => {}), { timeout: 4000 }), 1200);
  };
  addEventListener("pointerdown", soon, true);
  addEventListener("keydown", soon, true);
})();
function ivLens(cb, fail) {
  let L = window.IVLENS;
  if (L && L.__i) return cb(L.__i);
  (ivLens.q = ivLens.q || []).push(cb);
  fail && (ivLens.f = ivLens.f || []).push(fail);
  if (ivLens.q.length > 1) return;
  ivLate("lenses.js?v=@@HASH:lenses.js@@", () => !!window.IVLENS).then(
    () => {
      let L = window.IVLENS;
      try {
        L.__i || (L.__i = L(Object.assign({}, window.IVHost, { l, be, W, Ne, Be, tt, fe, gn, F })));
      } catch (e) {
        return (console.warn("Interval lenses failed to start", e), ivLens.no());
      }
      let q = ivLens.q;
      ivLens.q = [];
      ivLens.f = [];
      q.forEach((f) => {
        try {
          f(L.__i);
        } catch (e) {
          console.warn("Interval lenses", e);
        }
      });
    },
    () => (console.warn("Interval lenses not loaded"), ivLens.no()),
  );
}
ivLens.no = () => {
  let f = ivLens.f || [];
  ivLens.q = [];
  ivLens.f = [];
  f.forEach((x) => {
    try {
      x();
    } catch (e) {}
  });
};
function ivLensTool(api) {
  let el = l("div", { class: "iv-ln-host" }),
    t = null,
    want = null,
    boot = () =>
      ivLens((i) => {
        t || ((t = i.tool(api)), el.replaceChildren(t.el));
        want && (t.route(want), (want = null));
        t.render();
      });
  return {
    el,
    render() {
      t ? t.render() : boot();
    },
    refit() {
      t && t.refit();
    },
    route(q) {
      t ? t.route(q) : (want = q);
    },
  };
}
/* iv-atlas v1: Fretboard \u2192 Shapes, drawn by the lenses module (lenses.js, src/atlas.js) */ function ivAtlasTool(
  api,
) {
  let el = l("div", { class: "iv-ln-host iv-at-host" }),
    t = null,
    want = null,
    boot = () =>
      ivLens((i) => {
        if (!i.atlas) {
          el.replaceChildren(l("p", { class: "iv-note" }, "The Neck needs the newer lenses.js. Reload to get it."));
          return;
        }
        t || ((t = i.atlas(api)), el.replaceChildren(t.el));
        want && (t.route(want), (want = null));
        t.render();
      });
  return {
    el,
    render() {
      t ? t.render() : boot();
    },
    refit() {
      t && t.refit();
    },
    route(q) {
      t ? t.route(q) : (want = q);
    },
    resetFromContext() {
      t && t.resetFromContext && t.resetFromContext();
    },
  };
}
function ivLensBlock(b, api, r) {
  let L = window.IVLENS;
  if (L && L.__i) return L.__i.block(b, api, r);
  let h = l(
    "div",
    { class: "iv-fig iv-ln-fig is-loading" },
    l("p", { class: "iv-note" }, b.caption || b.alt || "Loading the neck…"),
  );
  ivLens((i) => {
    h.parentNode && h.replaceWith(i.block(b, api, r));
  });
  return h;
}
/* index tabs v1 (1 Dec 2026; NAVIGATION.md rule 2a): the tabs of the Library and Fretboard are index tabs cut into
   the top edge of the page, not pills in the header. */
function ivIndexTabs(o) {
  let e = Ne(o);
  e.className = "iv-itabs";
  return e;
}
/* IVHost v1 */ window.IVHost = Object.freeze({
  indexTabs: ivIndexTabs,
  version: 1,
  el: l,
  setChildren: be,
  button: W,
  segmented: Ne,
  icon: Be,
  neck: tt,
  scale: fe,
  tuningOf: Ut,
  describeContext: et,
  spell: F,
  parseNote: pt,
  midiOf: hs,
  tuning: gn,
  libraryTopics: wl,
  tools: ivTools,
  menu: ivMenu,
  neckBar: ivNeckBar,
  labelOpts: ivLabelOpts,
  views: IV_VIEWS,
  voicesFocus: ivVoicesFocus,
  handoff: ivHandoff,
  toolHead: ivToolHead,
  pinButton: ivPinButton,
  studies: ivStudies,
  studyAt: ivStudyAt,
  hint: ivHint,
});
/* P-Layout / C4: Retired 39-iv-demo-fixes, 44-iv-chords-hook, 51-iv-desk-js (zero MutationObservers) */
(() => {
  // 1. Back closes open <dialog> via native showModal/show/close lifecycle (replaces global MutationObserver)
  const openDlgs = new Set();
  const isModalDlg = (d) => d && d.tagName === "DIALOG" && d.open && !d.hasAttribute("data-no-back");
  const topModalDlg = () => {
    const a = [...document.querySelectorAll("dialog[open]")].filter(isModalDlg);
    return a[a.length - 1] || null;
  };
  const closeDlg = (d) => {
    const x = d.querySelector('[data-k$="-close"], .iv-sheet-head button[aria-label="Close"], button[aria-label="Close"]');
    if (x) { x.click(); if (!d.open) return; }
    const ev = new Event("cancel", { cancelable: true });
    d.dispatchEvent(ev);
    if (!ev.defaultPrevented && d.open) d.close();
  };
  let popping = false, ownBack = false;
  const trackOpen = (d) => {
    if (!isModalDlg(d) || openDlgs.has(d)) return;
    openDlgs.add(d);
    // The track sheet repaints Jam while open. Retain the visit's return
    // link through that repaint, including after saving a MIDI or WAV.
    try { history.pushState({ ...history.state, ivSheet: (history.state?.ivSheet || 0) + 1 }, "", location.href); } catch (e) {}
  };
  const trackClose = (d) => {
    if (!openDlgs.has(d)) return;
    openDlgs.delete(d);
    if (popping) return;
    const href = location.href;
    setTimeout(() => {
      try { if (location.href === href && history.state && history.state.ivSheet) { ownBack = true; history.back(); } } catch (e) {}
    }, 0);
  };
  if (typeof HTMLDialogElement !== "undefined") {
    const proto = HTMLDialogElement.prototype;
    for (const fn of ["showModal", "show"]) {
      const orig = proto[fn];
      if (orig && !orig.__ivTracked) {
        proto[fn] = function () { const r = orig.apply(this, arguments); trackOpen(this); return r; };
        proto[fn].__ivTracked = true;
      }
    }
    const origClose = proto.close;
    if (origClose && !origClose.__ivTracked) {
      proto.close = function () { const r = origClose.apply(this, arguments); trackClose(this); return r; };
      proto.close.__ivTracked = true;
    }
  }
  document.addEventListener("close", (ev) => { if (ev.target && ev.target.tagName === "DIALOG") trackClose(ev.target); }, true);
  addEventListener("popstate", () => {
    if (ownBack) { ownBack = false; return; }
    const d = topModalDlg();
    if (d && openDlgs.has(d)) { popping = true; try { closeDlg(d); } finally { openDlgs.delete(d); popping = false; } }
  });

  // 2. Only deliberately started Jam playback follows the player. Auditions stay local.
  const placeKey = (h) => {
    const p = String(h || "").replace(/^[^#]*#/, "").replace(/^\/+/, "").split(/[?&]/)[0].split("/");
    return p[0] === "fretboard" || p[0] === "library" ? p[0] + "/" + (p[1] || "") : p[0];
  };
  const beatMs = (a) => {
    let bpm = 0;
    try { bpm = +((a && a.current && a.current()) || {}).tempo || 0; } catch (e) {}
    return Math.max(250, Math.min(600, bpm > 0 ? 60000 / bpm : 450));
  };
  let lastHash = location.hash;
  const onNavLeave = () => {
    const now = location.hash;
    if (now === lastHash) return;
    const was = lastHash;
    lastHash = now;
    if (placeKey(was) === placeKey(now)) return;
    const a = window.interval && window.interval.audio;
    if (a?.current?.()?.carryJam) return;
    try { if (a) a.stopAll(beatMs(a)); } catch (e) {}
  };
  addEventListener("popstate", onNavLeave, { capture: true });
  addEventListener("hashchange", onNavLeave, { capture: true });

  // 3. Chord Book lazy route loader (folded from 44-iv-chords-hook.js; lib2.js renders chord search hits directly)
  let chTag = null;
  function loadChords(ok, bad) {
    if (window.IVCH) return ok();
    if (!chTag) {
      chTag = document.createElement("script");
      chTag.id = "iv-chords-js";
      chTag.src = "chords.js";
      chTag.addEventListener("error", () => { chTag.remove(); chTag = null; });
      document.head.appendChild(chTag);
    }
    chTag.addEventListener("load", ok, { once: true });
    chTag.addEventListener("error", bad, { once: true });
  }
  window.IVChordsLoad = () => new Promise((ok, bad) => loadChords(ok, bad));
  window.IVCHHook = (place, t, e) => {
    if (!t || t[0] !== "chords") return false;
    if (!t[1] && place.s3Route) return false;
    const request = place._loadGen;
    const go = () => {
      if (request !== place._loadGen || place.host.hidden) return;
      if (!place.chOn) {
        Object.assign(place, window.IVCH(Object.assign({}, window.IVHost, { api: place.api })));
        place.chOn = true;
      }
      place.chRoute(t, e || {});
      place.api.restoreLibrary(place.view);
    };
    if (window.IVCH) { go(); return true; }
    place.current = "chords";
    const wait = document.createElement("p");
    wait.className = "ivc-wait";
    wait.textContent = "Opening the chords…";
    place.view.replaceChildren(wait);
    loadChords(go, () => {
      wait.textContent = "The chords didn’t load. Check the connection, then ";
      const b = document.createElement("button");
      b.type = "button"; b.className = "iv-btn is-small"; b.textContent = "try again";
      b.onclick = () => window.IVCHHook(place, t, e);
      wait.appendChild(b);
    });
    return true;
  };

  // 4. Desktop neck framing, click-outside panel close & search focus guard (folded from 51-iv-desk-js.js)
  const mouseWide = () => matchMedia("(min-width: 1100px) and (pointer: fine)").matches;
  window.ivDeskRange = (board, range) => {
    try {
      if (!mouseWide() || !board || !board.fitFw || !range) return range;
      const sc = board.scene;
      if (!sc || !sc.neck || sc.neck.from > 0 || sc.orientation === "v" || sc.present || sc.fixedFw) return range;
      if (!board.el || !board.el.closest || !board.el.closest(".iv-place-fretboard")) return range;
      const frets = sc.neck.to;
      const whole = { from: 0, to: frets };
      const w0 = board.fitFw(whole), cap = board.fitFw({ from: 0, to: 1 });
      const fits = w0 >= 52, stretch = w0 >= cap - 0.5;
      if (range.from <= 0 && range.to >= frets) return stretch ? Object.assign({}, range, { fill: true }) : Object.assign({}, range, { fill: false });
      return fits ? (stretch ? Object.assign({}, whole, { fill: true }) : whole) : range;
    } catch (e) { return range; }
  };
  document.addEventListener("pointerdown", (ev) => {
    if (ev.pointerType !== "mouse" || !mouseWide()) return;
    const p = document.querySelector("dialog.iv-panel[open]");
    if (!p || p.contains(ev.target)) return;
    if (ev.target.closest && ev.target.closest('[data-k="ctx-chip"], dialog[open]:not(.iv-panel)')) return;
    p.close();
  }, true);
  const guard = { el: null, at: 0, sel: null, user: 0, key: "" };
  const isSearch = (t) => t && t.tagName === "INPUT" && (t.type === "search" || t.type === "text");
  document.addEventListener("input", (ev) => {
    const t = ev.target;
    if (!isSearch(t)) return;
    guard.el = t; guard.at = performance.now();
    guard.sel = [t.selectionStart, t.selectionEnd];
    guard.key = t.dataset.k || t.dataset.r || t.getAttribute("aria-label") || "";
  }, true);
  const markUser = () => { guard.user = performance.now(); };
  document.addEventListener("pointerdown", markUser, true);
  document.addEventListener("keydown", (ev) => {
    if (typeof ev.key !== "string" || !ev.key) return;
    if (ev.key === "Tab" || ev.key === "Escape" || ev.key === "Enter" || ev.key.startsWith("Arrow")) markUser();
  }, true);
  document.addEventListener("focusout", (ev) => {
    const t = ev.target;
    if (t !== guard.el) return;
    const now = performance.now();
    if (now - guard.at > 600 || now - guard.user < 400) return;
    requestAnimationFrame(() => {
      if (performance.now() - guard.user < 400) return;
      const a = document.activeElement;
      if (a && a !== document.body && a !== document.documentElement && isSearch(a)) return;
      let el = t;
      if (!el.isConnected) {
        el = [...document.querySelectorAll("input")].find(
          (i) => isSearch(i) && i.offsetParent && (i.dataset.k || i.dataset.r || i.getAttribute("aria-label") || "") === guard.key
        );
      }
      if (!el || !el.offsetParent) return;
      try {
        el.focus({ preventScroll: true });
        if (guard.sel && el.value.length >= guard.sel[1]) el.setSelectionRange(guard.sel[0], guard.sel[1]);
      } catch (e) {}
    });
  }, true);
})();
/* The chord card's drawing: where it goes (beside the name, under it, in the corner under the numeral, or under the name
   alone), how large, and whether the bar's number has to leave the name's line. */
function ivGripFit(w, h, { sym, num, vw, vh, x, y }) {
  const inW = w - x, inH = h - y, type = Math.max(12, Math.min(Math.round(Math.max(18, Math.min(40, h * (w > 200 ? 0.2 : 0.165)))), (inW - 2) / sym)),
    // beside a shape the name keeps to a third of the card. On one line with the bar's number it leaves room for "next".
    small = Math.max(18, Math.min(type, (inW * 0.32) / sym)), clear = Math.min(type, (inW - 34) / sym, (inW - 4) / (sym + 1.4)),
    alone = clear < 17 ? type : clear, top = type * 1.12;
  let best = null, most = -1;
  for (const [kind, gw, gh, worth, size] of [
    // in these two the numeral and the bar's number stand under the name, 32 px together
    ["beside", inH < small * 1.12 + 32 ? 0 : inW - Math.max(sym * small + 4, num, 48) - 4, inH, 1, small],
    ["under", inW, inH - top - 17, 1, type],
    ["corner", inH < top + 32 ? 0 : inW - Math.max(num, 48) - 4, inH - top, 0.92, type],
    ["plain", inW, inH - alone * 1.12, num > inW ? 1 : 0.85, alone],
  ]) {
    // past .6 the finger numbers are readable and a larger shape counts for half, so the numeral stays
    const u = Math.max(0, Math.min(2.4, gw / vw, gh / vh)), g = Math.min(u, 0.3 + u / 2) * worth;
    if (g > most) ((best = { kind, u, type: size, tuck: clear < (kind === "plain" ? 17 : type) }), (most = g));
  }
  return best;
}
/* What a player calls each way of playing with the band: on the Improvise cards, the transport key, exports and versions. */
window.ivReplyName = (c) => ({ responsive: "Short replies", trade: c?.turn === 4 ? "Trade fours" : "Trade twos", steady: "Room to play" })[c?.mode];
/* A numeral as it is printed: flats and sharps as glyphs. */
function ivRoman(v) {
  return v.replace(/b(?=[IViv\d])/g, "♭").replace(/#(?=[IViv\d])/g, "♯");
}
/* A word's own width in ems, whatever box it sits in. */
function ivInkFont(el) {
  const s = getComputedStyle(el);
  return `${s.fontWeight} 100px ${s.fontFamily}`;
}
// To ask an element for its font just after writing to the page costs a style pass, so a caller there brings the font.
function ivInkWidth(el, font = ivInkFont(el)) {
  const pen = (ivInkWidth.pen ||= document.createElement("canvas").getContext("2d"));
  pen.font = font;
  return pen.measureText(el.textContent).width / 100;
}
// Activate links in their original cascade positions. Share in-flight loads.
// A failed link can be requested again on the next visit. The section and amp
// editors are code as well as a sheet: their script runs once, from a copy.
function ivPlaceStyles(...places) {
  const loads = [];
  for (const link of document.querySelectorAll("[data-places]")) {
    if (!link.dataset.places.split(" ").some(p => places.includes(p)) || link.sheet) continue;
    if (!link.loadingSheet) link.loadingSheet = new Promise(resolve => {
      const code = link.tagName === "SCRIPT", file = code ? document.createElement("script") : link;
      file.onload = file.onerror = event => {
        const ok = event.type === "load";
        file.onload = file.onerror = link.loadingSheet = null;
        if (code) link.sheet = ok;
        else if (!ok) link.removeAttribute("href");
        resolve(ok);
      };
      if (code) ((file.src = link.dataset.sheet), document.head.append(file));
      else link.href = link.dataset.sheet;
    });
    loads.push(link.loadingSheet);
  }
  return loads.length ? Promise.all(loads).then(results => results.every(Boolean)) : null;
}
var [Pl] = await Promise.all([Fl(), ivPlaceStyles(location.hash.split(/[/?]/)[1] || "stand", ...(ivRoomWanted() ? ["room", "jam"] : []))]);
window.__ivPathsAll = Pl.collections;
window.interval = Ro(document.getElementById("app"), { places: [Vi, qi, ivStandPlace, Qi, na], home: "stand", content: Pl });

// Inspect the current owners without starting a set, requesting input or changing a transport.
window.interval.snapshot = () => {
  const {context,audio} = window.interval, band = window.IntervalBand;
  const current = audio.current(), rhythm = window.IntervalRhythm;
  const freeze = value => {
    if (value && typeof value === "object" && !Object.isFrozen(value)) {
      Object.freeze(value);
      Object.values(value).forEach(freeze);
    }
    return value;
  };
  return freeze(structuredClone({
    context:context.get(), preferences:context.prefs(),
    pulse:rhythm?.pulse, tempo:rhythm?.tempo() || {bpm:context.get().tempo,song:false},
    song:{id:band?.songId, tempo:band?.songs?.[band.songId]?.tempo, playing:!!band?.playing},
    owner:current?.playing ? current.owner : band?.playing ? "Jam" : null,
    comparison:context && document.querySelector(".iv[data-place=practice]") ? Qi.pair?.state : null,
  }));
};

/* F-004: Selective-Cache Offline PWA registration, storage persistence, and explicit offline sample feedback */
(() => {
  let swReg = null, lastOfflineNote = 0, persisted = null;
  const notify = (text, detail) => {
    try { window.interval && window.interval.api && window.interval.api.receipt && window.interval.api.receipt({ text, detail, ms: 6500 }); } catch (e) {}
  };
  const requestPersist = async () => {
    try {
      if (!navigator.storage || !navigator.storage.persist) return false;
      const already = navigator.storage.persisted ? await navigator.storage.persisted() : false;
      persisted = already ? true : await navigator.storage.persist();
      return persisted;
    } catch (e) { return false; }
  };
  const swStatus = (inventory=false) => new Promise((resolve) => {
    const base = { online: navigator.onLine !== false, swReady: !!swReg, persisted };
    const ctrl = navigator.serviceWorker && navigator.serviceWorker.controller;
    if (!ctrl || typeof MessageChannel === "undefined") return resolve(base);
    const ch = new MessageChannel();
    const t = setTimeout(() => resolve(base), 800);
    ch.port1.onmessage = (ev) => { clearTimeout(t); resolve(Object.assign(base, ev.data || {})); };
    try { ctrl.postMessage({ type: "iv-sw-status",inventory }, [ch.port2]); } catch (e) { clearTimeout(t); resolve(base); }
  });
  async function inventory() {
    const state = await swStatus(true);
    if (!state.recordings || !state.missing) return null;
    const available = new Set(state.recordings);
    const audio = await caches.open("interval-audio-v1");
    const missing = new Set(state.missing);
    const cacheKey = path => {
      const url = new URL(path,document.baseURI);
      return url.pathname + url.search;
    };
    for (const pack of window.IntervalBand.offlinePacks()) {
      const files = window.IntervalBand.recordingFiles;
      const file = files(pack).map;
      const key = cacheKey(file);
      const map = available.has(key) && await audio.match(key);
      if (!map) { missing.add(file); continue; }
      for (const path of files(pack, await map.json()).audio) {
        if (path && !available.has(cacheKey(path))) missing.add(path);
      }
    }
    return {missing:[...missing],bytes:state.audioBytes};
  }
  window.IntervalOffline = { requestPersist, status: swStatus, inventory };
  const local = /^(?:(?:.*\.)?localhost\.?|127(?:\.\d+){3}|\[::1\])$/i.test(location.hostname);
  const enableWorker = local ? new URLSearchParams(location.search).get("sw") === "1" : location.protocol === "https:";
  if (local && !enableWorker && navigator.serviceWorker?.getRegistration) {
    // Retire only Interval's own old registration. Leave saved songs and sample caches alone.
    navigator.serviceWorker.getRegistration("./").then((reg) => {
      const scope = new URL("./", location.href);
      if (reg?.scope === scope.href && reg.active?.scriptURL === new URL("sw.js", scope).href)
        return reg.unregister();
    }).catch(() => {});
  }
  if ("serviceWorker" in navigator && enableWorker) {
    const reg = () => {
      navigator.serviceWorker.register("sw.js", { scope: "./" }).then((r) => { swReg = r; }).catch(() => {});
    };
    if (document.readyState === "complete") setTimeout(reg, 1200);
    else addEventListener("load", () => setTimeout(reg, 1200), { once: true });
    navigator.serviceWorker.addEventListener("message", (ev) => {
      const d = ev.data;
      if (!d || d.type !== "iv-offline-sample") return;
      const now = Date.now();
      if (now - lastOfflineNote < 8000) return;
      lastOfflineNote = now;
      notify("Offline — that sound isn’t cached yet", "Connect once and play it to save it for offline use; already-played sounds keep working.");
    });
  }
  addEventListener("appinstalled", () => { requestPersist(); });
  addEventListener("offline", () => { notify("You’re offline", "Check cached files in Settings under Your data."); });
})();
