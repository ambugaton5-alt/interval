var oa = Object.defineProperty;
var ia = (t, e) => {
  for (var n in e) oa(t, n, { get: e[n], enumerable: !0 });
};
var Ce = (t, e = "") =>
    `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"${e}>${t}</svg>`,
  ho = window.IntervalIcons.app;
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
    { el: s, body: o, open: () => (s.open ? null : s.showModal()), close: () => s.close() }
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
  let n = (e ? la : ra)[String(t)];
  if (n === void 0) throw new Error(`Unsupported accidental ${t}`);
  return n;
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
   Carries musical setup only (never playhead, mic/MIDI state, or open sheets). Display choices live inside optional `hint`. */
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
