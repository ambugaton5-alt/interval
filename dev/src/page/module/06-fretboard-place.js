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
          `Its colour note is the ${x.degree} (${F(x.sp)}); ${x.vsName} has ${x.theirs} there.`,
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
