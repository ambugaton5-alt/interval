/* Interval · the Library's shelf (lib2.js). Source: dev/src/library/lib2.js and library.css; built by
   python3 -I dev/tools/page.py.txt build (minified, the CSS inlined at the marker). Loaded by the Library place
   (blocks/16-module.js, lxBoot), which mixes these methods into itself: `this` is the place.
   Shelf v2 (reference-first search, cards, hand-offs) plus shelf v3 (1 Dec 2026): four tabs, each keeping its place. */
window.IVLX = function (h) {
  "use strict";
  var l = h.el || h.l, be = h.setChildren || h.be, W = h.button || h.W, Ne = h.segmented || h.Ne, Be = h.icon || h.Be, wl = h.libraryTopics || h.wl, HO = h.handoff; /* IVHost v1 */
  var IVLXDIA = new RegExp("[" + String.fromCharCode(768) + "-" + String.fromCharCode(879) + "]", "g"),
    IVLXS = window.IntervalIcons.render("search",18),
    IVLXX = window.IntervalIcons.render("close",16),
    STYLE = `/*@@CSS@@*/`;
  // These come from songs.json at build time. Opening an article never fetches a player or thumbnail.
  const recordings = /*@@SONGS@@*/[];
  // shelf v3
  var SEGS = [
      { id: "reference", label: "Reference", title: "Music by topic" },
      { id: "lessons", label: "Guides", title: "Instrument guides and songs" },
      { id: "chords", label: "Chords", title: "Every grip for every chord" },
      { id: "terms", label: "Terms", title: "Every word Interval uses" },
    ],
    STUDIES = [
      ["finger", "Major and minor", "B08 E03"],
      ["match", "One pitch on two strings", "B01T B09 E05 LX-BSTRING"],
      ["anchor", "A common tone across chords", "B04 E09 LX-ONENOTE"],
      ["time", "A beat through silence", "B02 B05 B05F E04"]
    ],
    LAB_IDS = ["E08.one-note-change.1", "E03.first-inversion.1", "E31.dorian.1"],
    GUIDED_PATH = [
      { id: "s1", title: "1 · Ear & Neck Foundations", sub: "Notes, tuning, octaves, and why the B string warps", items: ["FS01", "B01T", "B09", "E05", "LX-BSTRING"], tool: { label: "Open whole neck", href: "#/fretboard/shapes?key=C&scale=major" } },
      { id: "s2", title: "2 · Intervals & Chords", sub: "Hear distances, build triads, invert bass notes, and move one fret", items: ["E01", "E03", "E03.first-inversion.1"], tool: { label: "Compare 1-fret moves", href: "#/practice/compare?root=C&from=maj&to=min" } },
      { id: "s3", title: "3 · Pentatonics & Connected Shapes", sub: "Two shapes (Rectangle & Stack) and how boxes tile the neck", items: ["FS02", "FS04", "LX-PENTA", "LX-SHAPES", "LX-CAGED"], tool: { label: "Reveal layers on Fretboard", href: "#/fretboard/shapes?key=A&scale=minor" } },
      { id: "s4", title: "4 · Harmony & Chord Changes", sub: "Track one moving note across progressions before memorizing new scales", items: ["FS05", "FS06", "E08.one-note-change.1", "E07", "E08", "E09"], tool: { label: "Play C–Am–F–G in Jam", href: "#/jam?key=C&scale=major&bars=I+vi+IV+V&tempo=84&name=One+note+moves" } },
      { id: "s5", title: "5 · Modes & Colour Notes", sub: "Keep the root and hear one note change the mode", items: ["FS03", "E31.dorian.1", "LX-MODES", "E31", "E27"], tool: { label: "Compare modes on the Mode ruler", href: "#/fretboard/modes?key=A&scale=dorian&hint=view:parallel" } },
      { id: "s6", title: "6 · Songs & Improvisation", sub: "Real recordings, common tones, and playing live with the band", items: ["LX-ONENOTE", "E29", "BTS-MIAB"], tool: { label: "Jam in your key", href: "#/jam?fit=1" } },
    ],
    SEG_IDS = SEGS.map((s) => s.id),
    TOPIC_ICON = { Theory: "interval", Fretboard: "fretboard", "Chords & Harmony": "chords", Technique: "hold", Improvisation: "phrase", Songwriting: "answer" },
    WIDE = "(min-width: 900px)",
    wide = () => matchMedia(WIDE).matches,
    reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches || (document.querySelector(".iv") || {}).dataset?.motion === "reduce",
    main = () => document.getElementById("iv-main"),
    feel = (k, v) => { try { window.IntervalFeel && window.IntervalFeel.haptic && window.IntervalFeel.haptic(k, v); } catch (e) {} },
    family = () => { try { return window.IntervalInstruments.current().family || "guitar"; } catch (e) { return "guitar"; } },
    // a card says its length once: in the line above its title when that line has it, else below
    clock = (r) => r.minutes && !/\d min\b/.test(r.kicker || "") ? `${r.minutes} min` : null,
    firstLine = (s) => { const m = /^(.+?[.!?])(\s|$)/.exec(s); return m ? m[1] : s; };
  return { lxInit() {
    if (!document.getElementById("iv-lx-css")) {
      let s = document.createElement("style");
      s.id = "iv-lx-css";
      s.textContent = STYLE;
      document.head.appendChild(s);
    }
    this.lx = { q: "", topic: this.mem.topic || "all" };
    this._ix = /* @__PURE__ */ new WeakMap();
    document.addEventListener("keydown", (k) => {
      if (this.host.hidden || this.current) return;
      let a = document.activeElement, typing = a && (a.tagName === "INPUT" || a.tagName === "TEXTAREA" || a.tagName === "SELECT" || a.isContentEditable);
      if (k.key === "/" && !typing && !k.metaKey && !k.ctrlKey) {
        let i = this.view.querySelector(".iv-lx-search input");
        if (i) {
          k.preventDefault();
          i.focus();
          i.select();
        }
      }
    });
    // trust 2: the open reading's "Written for" line follows the instrument in hand (and arrives with this script)
    this.api.context.subscribe(() => this.lxForSync());
    requestAnimationFrame(() => this.lxForSync());
  },
  // trust 2 (F-067): a reading written for one instrument says so when another is in hand (B11R's six-string directions
  // sat under a banjo header with nothing to say they were a guitar's). Here, not in the page, so Jam and the
  // Fretboard do not carry it before their first tap.
  lxForLine(t) {
    try {
      const cur = window.IntervalInstruments.current(this.api.context.get());
      if (!t || !cur) return null;
      if (/^BTS-/.test(t.id) && cur.family !== "guitar") {
        return l("p", { class: "iv-note iv-article-for" }, `Song study written around the original guitar part — chord diagrams and play-along adapt to your ${cur.instrument.noun}.`);
      }
      return t.instrument && cur.family !== t.instrument ? l("p", { class: "iv-note iv-article-for" }, `Written for the ${t.instrument}: the strings and frets it names are a ${t.instrument}’s, not your ${cur.instrument.noun}’s.`) : null;
    } catch (e) { return null; }
  },
  lxForSync() {
    const t = this.current && this.byId && this.byId.get(this.current), h = t && this.view.querySelector(".iv-article-head");
    if (!h) return;
    const was = h.querySelector(".iv-article-for"), now = this.lxForLine(t);
    was ? (now ? was.replaceWith(now) : was.remove()) : now && h.appendChild(now);
  }, lxSlug(t) {
    return String(t || "more").toLowerCase().split(/[^a-z]/)[0] || "more";
  }, parentId(r) {
    return r.parent || (String(r.id).includes(".") ? String(r.id).split(".")[0] : null);
  }, lxIsQ(r) {
    return r.kind === "question" || String(r.id).includes(".") && this.byId.has(String(r.id).split(".")[0]);
  }, lxGuide(r, inPath = this.lxShelf().inPath) {
    // A reference page belongs to its topic even when a guide also uses it.
    return r.kind === "lesson" || r.kind !== "reference" && inPath.has(r.id);
  }, lxShelf() {
    if (this._shelf) return this._shelf;
    let { content: t } = this.api, col = (i) => t.collections.find((c) => c.id === i), paths = t.collections.filter((c) => c.kind === "path" && c.items?.length), inPath = /* @__PURE__ */ new Map();
    for (let p of paths) p.items.forEach((id, i) => inPath.has(id) || inPath.set(id, { p, i }));
    let songs = (col("songs")?.items || []).filter((i) => !window.IV_LIB_MOVED || !Object.prototype.hasOwnProperty.call(window.IV_LIB_MOVED, i)).map((i) => this.byId.get(i)).filter(Boolean), studies = (col("studies")?.items || []).map((i) => this.byId.get(i)).filter(Boolean), side = new Set([...songs, ...studies].map((r) => r.id)), order = col("reference")?.items || [], rank = (r) => {
      if (/^BTS-/.test(r.id)) return -20;
      let i = order.indexOf(r.id);
      if (i >= 0) return i;
      let m = /^E([0-9]+)$/.exec(r.id);
      return m ? 500 + +m[1] : /^HLS/.test(r.id) ? 800 : 900;
    }, qs = /* @__PURE__ */ new Map(), refs = [];
    for (let r of t.readings) {
      if (window.IV_LIB_MOVED && Object.prototype.hasOwnProperty.call(window.IV_LIB_MOVED, r.id)) continue;
      if (this.lxIsQ(r)) {
        let p = this.parentId(r);
        qs.has(p) || qs.set(p, []);
        qs.get(p).push(r);
      } else if (!this.lxGuide(r, inPath)) refs.push(r);
    }
    refs.sort((a, b) => rank(a) - rank(b) || a.title.localeCompare(b.title));
    let tp = (r) => (r.topic === "Harmony" ? "Chords & Harmony" : r.topic || "More"), found = [...new Set(refs.map(tp))], topics = [...wl.filter((x) => found.includes(x)), ...found.filter((x) => !wl.includes(x))];
    return this._shelf = { refs, qs, topics, tp, paths, inPath, songs, studies };
  }, lxN(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(IVLXDIA, "").replace(/♭/g, "b").replace(/♯/g, "#");
  }, lxIdx(r) {
    let x = this._ix.get(r);
    if (x) return x;
    let N = window.ivNorm, st = (h2) => String(h2 || "").replace(/<[^>]*>/g, " "), body = (r.blocks || []).map((b) => [b.text, st(b.html), st(b.caption), ...(b.items || []).map(st), ...(b.rows || []).flat().map(st)].join(" ")).join(" ");
    x = { t: N(r.title), core: window.ivCore(r.title), s: N(r.summary), first: N(r.keywords?.[0]), k: N([].concat(r.keywords || []).join(" ") + " " + (r.topic || "") + " " + [].concat(r.asks || []).join(" ")), b: N(body), sec: (r.sections || []).map((c) => ({ id: c.id, title: c.title, n: N(c.title) })) };
    this._ix.set(r, x);
    return x;
  }, lxSearch(q) {
    const match = window.ivTopicMatcher(q), asked = window.ivQuery(q), { tokens } = asked;
    // one letter is a chord's name, or the start of a word still being typed
    if (!match && (!tokens.length || q.trim().length < 2)) return null;
    const moved = (id) => window.IV_LIB_MOVED && Object.prototype.hasOwnProperty.call(window.IV_LIB_MOVED, id);
    const out = [], rest = [], answers = [];
    for (const r of this.api.content.readings) {
      if (!r.title || moved(r.id)) continue;
      const x = this.lxIdx(r);
      // how much a page has of one word: its title says most, a passing mention in the text least
      const rate = (typed, any) => {
        const s = (typed.test(x.t) ? 12 : any.test(x.t) ? 10 : 0) + (any.test(x.k) ? 5 : 0) + (any.test(x.first) ? 2 : 0) + (x.sec.some((c) => any.test(c.n)) ? 4 : 0) + (any.test(x.s) ? 3 : 0);
        return s || (any.test(x.b) ? 1 : 0);
      };
      const rates = match ? [rate({ test: match }, { test: match })] : tokens.map((t) => rate(t.typed, t.any));
      const hits = rates.filter(Boolean).length, all = hits === rates.length;
      let sc = rates.reduce((n, v) => n + v, 0);
      // Pages about it come first, then your own instrument's pages that only mention it, then other instruments' pages
      // about it, then the rest that mention it. An exact chord is never a mere mention.
      const far = asked.far(r.instrument), mention = !match && rates.includes(1);
      const tier = !mention ? 2 * far : far ? 4 : r.instrument ? 1 : 3;
      if (!match) {
        for (const w of asked.soft) sc += w.test(x.t) ? 3 : w.test(x.k) ? 2 : 0;
        if (asked.phrase) sc += asked.phrase.test(x.t) ? 8 : asked.phrase.test(x.k) ? 5 : 0;
        if (x.core === asked.core) sc += 12;
        else if (x.core === asked.about) sc += 10;
      }
      if (asked.named && r.instrument === asked.named) sc += 8;
      this.lxIsQ(r) && (sc -= 1);
      r.kind === "lesson" && (sc -= 2);
      let sec = null, best = 0;
      for (const c of x.sec) {
        const n = match ? Number(match(c.n)) : tokens.filter((t) => t.any.test(c.n)).length;
        n > best && ((best = n), (sec = c));
      }
      const hit = { r, sc, sec, tier, hits }, i = asked.answer(r.id, r.instrument);
      if (i >= 0) answers[i] = hit;
      else if (all) out.push(hit);
      else if (hits * 2 >= rates.length && sc >= 5 * hits) rest.push(hit);
    }
    const order = (a, b) => a.tier - b.tier || b.hits - a.hits || b.sc - a.sc || (match ? a.r.title.localeCompare(b.r.title) : 0);
    const found = answers.filter(Boolean).slice(0, 2).concat(out.sort(order));
    // half the words is enough only when too few pages have them all
    const near = found.length < 3 ? rest.sort(order).slice(0, 8) : [];
    return { toks: match ? [this.lxN(q)] : asked.marks, out: found.concat(near), exact: found.length };
  }, lxMark(text, toks) {
    text = String(text || "");
    if (!toks?.length) return text;
    let low = this.lxN(text);
    if (low.length !== text.length) return text;
    let hits = [];
    for (let w of toks) {
      let i = 0;
      const music = window.ivMusicMatcher?.(w);
      for (; (i = low.indexOf(w, i)) >= 0; i += w.length) {
        if (/[a-z0-9#]/.test(low[i - 1] || "") || ((music || w.length === 1) && /[a-z0-9#]/.test(low[i + w.length] || ""))) continue;
        hits.push([i, i + w.length]);
      }
    }
    if (!hits.length) return text;
    hits.sort((a, b) => a[0] - b[0]);
    let m = [];
    for (let h2 of hits) {
      let z = m[m.length - 1];
      z && h2[0] <= z[1] ? z[1] = Math.max(z[1], h2[1]) : m.push([...h2]);
    }
    let o = [], p = 0;
    for (let [a, b] of m) {
      a > p && o.push(text.slice(p, a));
      o.push(l("mark", null, text.slice(a, b)));
      p = b;
    }
    p < text.length && o.push(text.slice(p));
    return o;
  }, lxKind(r) {
    let S = this.lxShelf();
    if (this.lxIsQ(r)) return "Question";
    if (S.inPath.has(r.id) && this.lxGuide(r)) return S.inPath.get(r.id).p.title;
    if (/^BTS-/.test(r.id)) return "Behind the Song · " + S.tp(r);
    if (/^HLS/.test(r.id)) return "How-to · " + S.tp(r);
    if (r.kind === "song" || S.songs.includes(r)) return "Song";
    if (r.kind === "study" || S.studies.includes(r)) return "Study";
    return S.tp(r);
  }, lxCard(r, { toks, sec, kind } = {}) {
    let S = this.lxShelf(), q = toks ? [] : S.qs.get(r.id) || [];
    return l("li", { class: "iv-lx-item" }, l("a", { class: "iv-lx-card", href: `#/library/${r.id}`, "data-k": `lib-${r.id}` }, kind ? l("span", { class: "iv-lx-kind" }, this.lxKind(r)) : null, l("strong", { class: "iv-lx-title" }, this.lxMark(r.title, toks)), l("span", { class: "iv-lx-meta" }, r.minutes ? `${r.minutes} min` : null), r.summary ? l("span", { class: "iv-lx-sum" }, this.lxMark(r.summary, toks)) : null), sec ? l("a", { class: "iv-lx-sec", href: `#/library/${r.id}?s=${sec.id}` }, "Jump to: ", this.lxMark(sec.title, toks)) : null, q.length ? l("div", { class: "iv-lx-qs" }, q.map((x) => l("a", { class: "iv-lx-q", href: `#/library/${x.id}`, "data-k": `lib-${x.id}` }, `“${x.title}”`))) : null);
  }, lxTopicNote(t) {
    return { Theory: "Intervals, scales, keys, rhythm and notation: the grammar under everything else.", Fretboard: "Where the notes live on the neck, and why shapes move the way they do.", "Chords & Harmony": "What a chord contains, how it’s voiced, and where it wants to go next.", Technique: "What the hands do, how to practice, and how to read charts, TAB and staff.", Improvisation: "Making lines up on the spot: phrasing, arpeggios, double stops.", Songwriting: "Riffs, drones, form and arrangement: building something of your own." }[t] || "";
  }, lxMine() {
    return window.ivMyPaths ? window.ivMyPaths(this.lxShelf().paths) : this.lxShelf().paths;
  }, lxNoun() {
    return window.ivPathFor ? window.ivPathFor().noun : "guitar";
  }, lxBackHref(t) {
    let S = this.lxShelf(), r = this.lxIsQ(t) ? this.byId.get(this.parentId(t)) || t : t;
    if (this.s3SegOf(LAB_IDS.includes(t.id) ? t : r) === "lessons") return "#/library?tab=lessons";
    return LAB_IDS.includes(t.id) ? "#/library?tab=reference" : `#/library?topic=${this.lxSlug(S.tp(r))}`;
  }, lxHandoff(t) {
    if (!HO) return null;
    let own = (this.lxIsQ(t) ? this.byId.get(this.parentId(t)) : t)?.tools || [], see = null, jam = null, extra = [], T = { E01: [["Intervals", "#/fretboard/intervals"]], E02: [["Mode ruler", "#/fretboard/modes"]], E03: [["Chords", "#/fretboard/chords"]], E05: [["the whole neck", "#/fretboard/shapes?box=all"]], E07: [["Harmony", "#/fretboard/keys"], null], E08: [["Harmony", "#/fretboard/keys"], null] }[this.lxIsQ(t) ? this.parentId(t) : t.id];
    for (let x of own) {
      let h2 = String(x.href || "");
      if (/^#\/jam/.test(h2)) jam = jam || { href: h2, label: x.label.replace(/^Jam\s*:?\s*/i, "") || "this" };
      else if (/^#\/(fretboard|library\/chords)/.test(h2) && !see) see = { href: h2, label: x.label.replace(/^(See|Open)\s+/i, "") };
      else if (/^#\/(fretboard|library\/chords)/.test(h2)) extra.push(l("a", { class: "iv-ho-i", href: h2, "data-k": `lib-ho-x${extra.length}` }, Be(x.icon || "fretboard"), l("span", { class: "iv-ho-v" }, "See"), l("span", { class: "iv-ho-t" }, x.label.replace(/^(See|Open)\s+/i, ""))));
      else if (/^#\/library\//.test(h2)) extra.push(l("a", { class: "iv-ho-i", href: h2, "data-k": `lib-ho-x${extra.length}` }, Be(x.icon || "read"), l("span", { class: "iv-ho-v" }, "Read"), l("span", { class: "iv-ho-t" }, x.label.replace(/^Read\s*:?\s*/i, ""))));
      else if (/^#\/tuner/.test(h2)) extra.push(l("a", { class: "iv-ho-i", href: h2, "data-k": `lib-ho-x${extra.length}` }, Be(x.icon || "tuner"), l("span", { class: "iv-ho-v" }, "Tune"), l("span", { class: "iv-ho-t" }, x.label.replace(/^(Open|Tune)\s*:?\s*/i, ""))));
    }
    if (T) see = see || { href: `${T[0][1]}${T[0][1].includes("?") ? "&" : "?"}from=library`, label: T[0][0] };
    if (["B08","E03"].includes(t.id)) {
      const root = t.id === "E03" ? "C" : "E";
      extra.push(l("a", { class: "iv-ho-i", href: `#/practice/compare?root=${root}&from=maj&to=min`, "data-k": "lib-ho-compare" },
        Be("chords"), l("span", { class: "iv-ho-v" }, "Compare"), l("span", { class: "iv-ho-t" }, `${root} and ${root}m`)));
    }
    return HO({ k: "lib-ho", see, jam, extra });
  }, lxShelfNav(t) {
    let S = this.lxShelf(), g = null, lab = "";
    if (this.lxIsQ(t)) {
      let p = this.byId.get(this.parentId(t));
      return p ? l("nav", { class: "iv-pathnav", "aria-label": "Back to the article" }, l("a", { class: "iv-pathnav-prev", href: `#/library/${p.id}` }, l("span", { class: "iv-kicker" }, "Back to the article"), l("strong", null, p.title)), l("span")) : null;
    }
    {
      let tp = S.tp(t);
      g = S.refs.filter((r) => S.tp(r) === tp);
      lab = tp;
    }
    let i = g.indexOf(t);
    if (i < 0 || g.length < 2) return null;
    let pv = g[i - 1], nx = g[i + 1];
    return l("nav", { class: "iv-pathnav", "aria-label": `More in ${lab}` }, pv ? l("a", { class: "iv-pathnav-prev", href: `#/library/${pv.id}` }, l("span", { class: "iv-kicker" }, `Previous in ${lab}`), l("strong", null, pv.title)) : l("span"), nx ? l("a", { class: "iv-pathnav-next", href: `#/library/${nx.id}`, "data-k": "lib-next" }, l("span", { class: "iv-kicker" }, `Next in ${lab}`), l("strong", null, nx.title)) : l("a", { class: "iv-pathnav-next", href: `#/library?topic=${this.lxSlug(lab)}` }, l("span", { class: "iv-kicker" }, lab), l("strong", null, "Back to the shelf")));
  },

    /* ================================================================================================ shelf v3
       The Library is four tabs in the header, Reference · Guides · Chords · Terms, and every tab keeps its own place.
       Canon: dev/design/NAVIGATION.md (rule 9) and dev/design/LIBRARY.md. Owner, 1 Dec 2026: "The library page needs a lot
       of organization and ui work. It currently involves far too much scrolling between sections", then "I want it as
       enjoyable to repeatedly use and navigate as possible".
       - The header holds the tabs (the Fretboard's grammar). The search field stays at the top of the page while it scrolls.
       - No screen is deeper than about one screenful: Reference is six topic cards, then a topic; Terms is A to Z with a
         letter strip on the edge, or fourteen topics; Guides lists the articles and songs for the selected instrument.
       - Each tab, and each topic inside one, remembers how far down you were. A swipe across the page changes tab.
       - A reading carries a line showing how far through it you are and, when it is long, a Contents key. */
    s3Init() {
      if (this.s3on) return;
      this.s3on = true;
      const m = this.mem;
      m.scroll3 = m.scroll3 || {};
      m.list3 = m.list3 || {};
      if (!SEG_IDS.includes(m.seg)) m.seg = null;
      const box = main();
      let t = null;
      box && box.addEventListener("scroll", () => {
        if (this.current !== null) return this.s3ReadScroll();
        this.s3Stuck();
        if (this.host.hidden || !this.s3live() || this.lx.q.trim()) return;
        clearTimeout(t);
        t = setTimeout(() => this.s3SaveScroll(), 160);
      }, { passive: true });
      // what changes with the instrument: the path, the chords, the terms' wording
      this.api.context.subscribe(() => {
        const ctx = this.api.context.get();
        const tuning = [ctx.instrument,ctx.tuning,ctx.capo].join("/");
        if (this.tessSlot && this.tessSlot.dataset.tuning !== tuning) {
          this.tessSlot.stop?.();
          const old = this.tessSlot;
          this.tessSlot = null;
          if (old.isConnected) {
            const fresh = this.s3Tess(this.current);
            if (fresh) old.replaceWith(fresh);
            else old.remove();
          }
        }
        if (this.current === null && this.s3live() && !this.host.hidden && m.seg !== "reference") this.s3Draw({ keep: true });
      });
      const mq = matchMedia(WIDE);
      const redraw = () => this.current === null && this.s3live() && m.seg === "reference" && this.s3Draw({ keep: true });
      mq.addEventListener ? mq.addEventListener("change", redraw) : mq.addListener(redraw);
    },
    // the search field turns into a sheet of its own once the tab slides under it
    s3Stuck() {
      const b = main();
      this.s3root && this.s3root.classList.toggle("is-stuck", !!b && b.scrollTop > 2 && this.current === null);
    },
    s3live() {
      return !!(this.s3root && this.s3root.isConnected);
    },
    // ------------------------------------------------------------------ where a page belongs
    s3SegOf(r) {
      // The labs, the song studies and the reference pages a guide uses stand on both shelves: stay on the one you came from.
      const both = LAB_IDS.includes(r.id) || /^BTS-/.test(r.id) || this.lxShelf().inPath.has(r.id);
      return this.lxGuide(r) || both && this.mem?.seg === "lessons" || this.walk?.items.includes(r.id) ? "lessons" : "reference";
    },
    s3Want(t, e) {
      t = t || [];
      e = e || {};
      const S = this.lxShelf(), m = this.mem, w = { seg: null };
      if (t[0] === "chords") w.seg = "chords";
      else if (t[0] === "terms") {
        w.seg = "terms";
        w.term = t[1] ? decodeURIComponent(t[1]) : null;
        if (e.topic != null) (w.termsMode = "topic"), (w.termsTopic = String(e.topic) === "all" ? null : String(e.topic));
        else if (!w.term && e.tab !== "terms") w.termsTopic = null;
      } else if (e.topic != null) {
        const s = String(e.topic).toLowerCase();
        w.seg = "reference";
        w.refTopic = s === "all" ? null : S.topics.find((x) => this.lxSlug(x) === s) || null;
      } else if (SEG_IDS.includes(e.tab)) {
        w.seg = e.tab;
        if (e.tab === "reference") w.refTopic = null;
      }
      if (!w.seg) w.seg = m.seg || "reference";
      if (e.q != null) w.q = String(e.q);
      return w;
    },
    s3Href(seg) {
      const m = this.mem;
      if (seg === "reference") return m.refTopic ? `#/library?topic=${this.lxSlug(m.refTopic)}` : "#/library?tab=reference";
      if (seg === "chords") return "#/library/chords";
      if (seg === "terms") return m.termsMode === "topic" && m.termsTopic ? `#/library/terms?topic=${m.termsTopic}` : "#/library/terms";
      return "#/library?tab=lessons";
    },
    s3Key() {
      const m = this.mem;
      return m.seg === "reference" ? `reference:${m.refTopic || ""}` : m.seg === "terms" ? `terms:${m.termsMode === "topic" ? m.termsTopic || "topics" : "az"}` : m.seg;
    },
    s3SaveScroll() {
      const b = main();
      if (b && this.mem.seg) (this.mem.scroll3[this.s3Key()] = Math.round(b.scrollTop)), this.save();
    },
    s3Leave() {
      this.stopRecording?.();
      this.tessSlot?.stop?.();
      this.current === null && this.s3live() && !this.lx.q.trim() && this.s3SaveScroll();
    },
    // ------------------------------------------------------------------ the tabs, in the header
    s3Nav(t, e) {
      if (this.current !== t?.[0]) this.stopRecording?.();
      this.tessSlot?.stop?.();
      this.s3Init();
      // leaving the shelf for a page: remember how far down it was
      if (this.current === null && this.s3live() && !this.lx.q.trim()) this.s3SaveScroll();
      const r = t && t[0] && this.byId.get(t[0]);
      this.s3NavDraw(r ? this.s3SegOf(r) : this.s3Want(t, e).seg, r);
    },
    s3NavDraw(seg, reading) {
      const toc = reading?.sections?.length >= 3 ? reading : null;
      if (this.s3navSeg === seg && this.s3navToc === toc && this.s3navEl?.isConnected) return;
      this.s3navSeg = seg;
      this.s3navToc = toc;
      const inRoom = this.api.room?.on;
      this.s3navEl = l("div", { class: "iv-fb-nav iv-lib-nav" },
        (window.IVHost.indexTabs || Ne)({ k: "lib-tab", label: "Library", size: "is-tabs", value: inRoom && seg === "lessons" ? "reference" : seg, options: (inRoom ? SEGS.filter((s) => s.id !== "lessons") : SEGS).map((s) => ({ value: s.id, label: inRoom && s.id === "reference" ? "Lessons" : s.label, title: inRoom && s.id === "reference" ? "Every lesson and article, by topic" : s.title })), onChange: (v) => this.s3Go(v) }));
      // Keep Contents reachable without covering the text or its controls.
      if (toc) {
        const btn = l("button", { type: "button", class: "iv-s3-tocbtn", "data-k": "lib-toc", "aria-haspopup": "dialog", title:"Contents", "aria-label":"Contents" },
          l("span", { class: "iv-s3-toclist", "aria-hidden": "true" }, l("i"), l("i"), l("i")), l("span", null, "Contents"));
        btn.addEventListener("click", () => this.s3Toc(toc, btn));
        this.s3navEl.append(btn);
      }
      this.api.setLocalNav("library", this.s3navEl);
    },
    s3Go(seg, o) {
      o = o || {};
      const m = this.mem, home = this.current === null && this.s3live();
      const hadQ = !!this.lx.q.trim();
      if (hadQ) (this.lx.q = ""), this.s3inp && (this.s3inp.value = ""), this.s3clr && (this.s3clr.hidden = true);
      if (home && seg === m.seg) {
        // the tab you are on, again: back to its first screen
        if (seg === "reference" && m.refTopic && !wide()) return (location.hash = "#/library?tab=reference");
        if (seg === "terms" && m.termsMode === "topic" && m.termsTopic) return (location.hash = "#/library/terms");
        if (hadQ) return this.s3Draw({ keep: true });
        const b = main();
        b && b.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
        return;
      }
      o.swipe && feel("snap");
      const to = this.s3Href(seg);
      if (location.hash === to) return this.route(...(this._lr || [[], {}]));
      location.hash = to;
    },
    // ------------------------------------------------------------------ the route
    s3Route(t, e) {
      this.s3Init();
      const w = this.s3Want(t, e), m = this.mem, was = this.s3live() && this.current === null ? m.seg : this.s3drawn;
      m.seg = w.seg;
      this.walk = null;
      if ("refTopic" in w) m.refTopic = w.refTopic;
      if (w.termsMode) m.termsMode = w.termsMode;
      if ("termsTopic" in w) m.termsTopic = w.termsTopic;
      if (w.term) (m.termsMode = "az"), (m.termsTopic = null);
      this.save();
      this.current = null;
      if (w.q != null) this.lx.q = w.q;
      const fresh = !this.s3live();
      if (fresh) this.s3Build();
      const dir = !fresh && was && was !== w.seg ? Math.sign(SEG_IDS.indexOf(w.seg) - SEG_IDS.indexOf(was)) : 0;
      this.s3Draw({ dir, term: w.term });
      this.s3NavDraw(w.seg);
      if (!w.term) {
        const y = this.lx.q.trim() ? 0 : m.scroll3[this.s3Key()] || 0;
        requestAnimationFrame(() => { const b = main(); b && (b.scrollTop = y); this.s3Stuck(); });
      }
      this.api.setTitle("library", "Library");
    },
    // compatibility: the place and the hooks call these names
    renderHome() {
      this.s3Init();
      this.s3live() || this.s3Build();
      this.s3Draw({ keep: true });
    },
    lxFill() {
      this.s3live() && this.s3Draw({ keep: true });
    },
    lxRoute() {
      return false;
    },
    // Keep the actual controls when a shelf redraws or a player comes back
    // from another tool. A sound comparison creates no learning record.
    s3Tess(reading) {
      const ctx = this.api.context.get();
      const standard = family() === "guitar" && ctx.tuning === "standard" && !ctx.capo;
      const direct = !reading && new URLSearchParams(location.hash.split("?")[1]).get("tess");
      const pick = reading ? STUDIES.find(row => row[2].split(" ").includes(reading)) :
        STUDIES.find(row => row[0] === direct) || STUDIES[0];
      if (!pick) return null;
      if (!standard && reading && pick[0] !== "time") return null;
      const [id, title] = standard ? pick : STUDIES[3];
      const key = [reading || "shelf", standard, id].join("-");
      if (this.tessSlot?.dataset.key === key) return this.tessSlot;
      const slot = this.tessSlot = l("section", {class:"iv-tess", "data-key":key, "data-noswipe":true, "aria-label":"Sound comparisons"});
      slot.dataset.tuning = [ctx.instrument,ctx.tuning,ctx.capo].join("/");
      const close = (focus = true) => {
        slot.stop?.();
        slot.stop = null;
        slot.replaceChildren(launch);
        if (focus) launch.focus({preventScroll:true});
      };
      const open = async (pressed) => {
        const at = location.hash;
        launch.setAttribute("aria-busy","true");
        try {
          await this.loadTess();
          if (!slot.isConnected || this.host.hidden || location.hash !== at) return;
          slot.stop = window.IVTess({slot, l, api:this.api, id, standard, close, reading});
          if (pressed) slot.querySelector('[data-k="tess-play"]')?.focus({preventScroll:true});
          slot.scrollIntoView({block:slot.clientWidth<761?"start":"nearest",behavior:"instant"});
        } catch (err) {
          close(false);
          launch.querySelector("span").textContent = "The players couldn’t load. Tap to try again.";
        } finally { launch.removeAttribute("aria-busy"); }
      };
      const launch = l("button", {type:"button",class:"ts-launch","data-k":"tess-open",onclick:()=>open(true)},
        l("i",{"aria-hidden":"true"},[6,14,22,11,18,9,5].map(n=>l("i",{style:{height:n+"px"}}))),
        l("strong",null,"Compare sounds"),l("span",null,title),Be("arrow"));
      close(false);
      if (direct === id) open(false);
      return slot;
    },
    // ------------------------------------------------------------------ the page: search on top, the tab under it
    s3Build() {
      const inp = l("input", { type: "search", value: this.lx.q, placeholder: "", "aria-label": "Search the Library", autocomplete: "off", spellcheck: "false", enterkeyhint: "search", "data-k": "lib-q" });
      const clr = l("button", { type: "button", class: "iv-lx-clear", "aria-label": "Clear search", hidden: this.lx.q ? null : true, html: IVLXX });
      let tmr = null;
      const run = () => {
        clearTimeout(tmr);
        tmr = null;
        const had = !!this.lx.q.trim(), v = inp.value;
        if (!had && v.trim() && this.mem.seg !== "terms") this.s3SaveScroll();
        this.lx.q = v;
        if (this.mem.seg === "terms" && v.trim() && this.s3panel.querySelector(".iv-s3-azlist")) return this.s3TermsFilter();
        this.s3Draw({ keep: true });
        const b = main();
        if (b && had && !v.trim()) b.scrollTop = this.mem.scroll3[this.s3Key()] || 0;
        else if (b && !had && v.trim() && this.mem.seg !== "terms") b.scrollTop = 0;
      };
      inp.addEventListener("input", () => {
        clearTimeout(tmr);
        clr.hidden = !inp.value;
        // The Terms recovery link carries the query. Keep it in step on every keystroke.
        if (this.mem.seg === "terms") run();
        else tmr = setTimeout(run, 90);
      });
      inp.addEventListener("keydown", (k) => {
        if (k.key === "Escape" && inp.value) (k.preventDefault(), (inp.value = ""), (clr.hidden = true), run());
      });
      clr.addEventListener("click", () => { inp.value = ""; clr.hidden = true; run(); inp.focus(); });
      this.s3inp = inp;
      this.s3clr = clr;
      this.s3status = l("p", { class: "iv-lx-status iv-s3-status", role: "status", "aria-live": "polite" });
      this.s3panel = l("div", { class: "iv-s3-panel" });
      window.ivFilterKeys?.(inp, this.s3panel, ".iv-lx-results a[href], .iv-lx-results > button, .iv-terms-row:not([hidden]) .iv-terms-name", () => tmr && run());
      this.s3dock = l("div", { class: "iv-s3-dock" }, l("div", { class: "iv-lx-search", role: "search" }, l("span", { class: "iv-lx-sico", "aria-hidden": "true", html: IVLXS }), inp, clr, l("kbd", { class: "iv-lx-kbd", "aria-hidden": "true" }, "/")));
      this.s3root = l("div", { class: "iv-lx iv-s3" },
        l("h1", { class: "iv-s3-sr" }, "Library"),
        this.s3dock, this.s3status, this.s3panel);
      be(this.view, this.s3root);
      this.s3Swipe(this.s3panel);
      // the A to Z strip needs to know how much of the screen is below the search field
      if (window.ResizeObserver) {
        const ro = new ResizeObserver(() => this.s3Measure());
        ro.observe(this.s3dock);
        main() && ro.observe(main());
      }
      requestAnimationFrame(() => this.s3Measure());
    },
    s3Measure() {
      const b = main();
      if (!b || !this.s3root || !this.s3root.isConnected) return;
      const d = this.s3dock.offsetHeight, r = b.getBoundingClientRect(), o = this.s3root.getBoundingClientRect(), st = this.s3root.style;
      st.setProperty("--s3-dock", `${d}px`);
      // the letter strip stands on the right edge, from under the search field to above the tab bar
      st.setProperty("--s3-top", `${Math.round(r.top + d + 6)}px`);
      st.setProperty("--s3-bot", `${Math.round(innerHeight - r.bottom + 10)}px`);
      st.setProperty("--s3-right", `${Math.round(Math.max(2, innerWidth - o.right + 3))}px`);
      const sp = this.s3strip;
      if (sp) requestAnimationFrame(()=>{
        const buttons = sp.querySelectorAll("button");
        const size = sp.clientHeight / Math.max(1,buttons.length);
        sp.classList.toggle("is-tight",size < 15);
        // On short screens this is one continuous scrub surface. Keyboard and
        // assistive users have the same letters in the full-size jump dialog.
        sp.classList.toggle("is-slider",size < 24);
        sp.setAttribute("aria-hidden",String(size < 24));
        for (const b of buttons) b.tabIndex = size < 24 ? -1 : 0;
      });
    },
    // the common chords' charts are drawn at once, so flicking along the strip never waits for one
    s3Charts() {
      const go = () => {
        for (const c of this.s3panel.querySelectorAll(".ivc-grid .ivc-card")) {
          const m = c.__mount;
          if (m) (c.__mount = null), m();
        }
      };
      (window.requestIdleCallback || ((f) => setTimeout(f, 60)))(go);
    },
    s3Draw(o) {
      o = o || {};
      if (!this.s3live()) return;
      const m = this.mem, seg = m.seg, q = this.lx.q.trim();
      this.s3root.dataset.seg = seg;
      this.s3inp.placeholder = { lessons: "Search the Library", reference: "Search the Library", chords: "Filter chords", terms: "Filter terms" }[seg];
      this.s3inp.setAttribute("aria-label", this.s3inp.placeholder);
      this.s3drawn = seg;
      this.s3root.querySelector(":scope > .iv-s3-scrub")?.remove();
      this.s3strip = null;
      if (q && seg !== "terms") {
        this.tessSlot?.stop?.();
        return this.s3Results(q, o);
      }
      this.s3status.textContent = "";
      const all = this.api.room?.on && (seg === "lessons" || seg === "reference");
      const body = all ? this.s3All() : seg === "lessons" ? this.s3Lessons() : seg === "chords" ? this.s3Chords() : seg === "terms" ? this.s3Terms(o) : this.s3Reference();
      this.s3Show(body, o.dir);
      if (!all && (seg === "lessons" || seg === "reference")) this.s3panel.prepend(l("div", {class:"iv-s3-front"}, this.s3Practice(), this.s3Tess()));
      // The Library’s own pins remain available in Guides and Reference.
      if (!all && (seg === "lessons" || seg === "reference") && window.ivStandSlot) {
        const st = l("div", { class: "iv-stand-slot", "data-stand": "library" });
        this.s3panel.prepend(st);
        window.ivStandSlot(st);
      }
      this.s3strip && (this.s3root.appendChild(this.s3strip), this.s3Measure());
      seg === "chords" && this.s3Charts();
      seg === "terms" && q && this.s3TermsFilter();
    },
    // The whole library on one page: every lesson, article and song study for this instrument, under its topic.
    s3All() {
      const S = this.lxShelf(), groups = new Map(), seen = new Set();
      const put = (name, r) => {
        if (!r || seen.has(r.id)) return;
        seen.add(r.id);
        groups.has(name) || groups.set(name, []);
        groups.get(name).push(r);
      };
      const heads = ["Fretboard", "Chords & Harmony", "Theory", "Technique", "Improvisation", "Songwriting"];
      heads.forEach((h) => groups.set(h, []));
      const song = (r) => /^BTS-/.test(r.id) || r.kind === "song";
      // The instrument's own topic (Ukulele, Bass, Banjo) holds its first lessons, and leads the page.
      const mine = this.lxMine().flatMap((c) => c.items.map((id) => this.byId.get(id)));
      [...mine, ...S.refs, ...LAB_IDS.map((id) => this.byId.get(id))].forEach((r) => r && !song(r) && put(S.tp(r) === "Practice" ? "Technique" : S.tp(r), r));
      [...S.songs, ...S.refs, ...mine].forEach((r) => r && song(r) && put("Songs", r));
      const mark = (r) => (r.kind === "reference" ? "Reference" : clock(r) || "");
      const order = [...[...groups.keys()].filter((h) => !heads.includes(h) && h !== "Songs"), ...heads, "Songs"].filter((h) => groups.get(h)?.length);
      const last = this.mem.last && this.byId.get(this.mem.last);
      const fact = l("section", { class: "iv-s3-fact iv-st-cardhost", "aria-live": "polite", "aria-label": "Worth knowing" });
      window.ivStandLoad?.().then((s) => fact.isConnected && s.fact(fact), () => {});
      return l("div", { class: "iv-s3-all" },
        l("div", { class: "iv-s3-allhead" },
          last ? l("a", { class: "iv-s3-again", href: `#/library/${last.id}`, "data-k": "lib-continue" }, l("small", null, "Last opened"), l("strong", null, last.title)) : null, fact),
        l("div", { class: "iv-s3-allcols" }, order.map((h) => l("section", { "aria-label": h },
          l("h2", { class: "iv-h" }, h),
          l("ul", null, groups.get(h).map((r) => l("li", null,
            l("a", { href: `#/library/${r.id}`, "data-k": `lib-${r.id}`, title: r.summary || null }, l("span", null, r.title.replace(/^Behind the Song:?\s*/i, "")), l("small", null, mark(r))))))))));
    },
    // Every Practice study by name, each a key of its own.
    s3Practice() {
      return l("section", {class:"iv-s3-practice", "aria-labelledby":"s3-practice-h"},
        Be("practice"), l("h2", {id:"s3-practice-h"}, "Practice"),
        l("ul", null, window.IVTools.studies.map(({title, step, href}) => l("li", null,
          l("a", {class:"iv-lx-chip", href, "data-k":"shelf-practice" + (step && "-" + step)}, title)))));
    },
    s3Show(body, dir) {
      const p = this.s3panel;
      p.classList.remove("is-in-l", "is-in-r");
      be(p, body);
      if (dir && !reduced()) {
        void p.offsetWidth;
        p.classList.add(dir > 0 ? "is-in-r" : "is-in-l");
      }
    },
    // ------------------------------------------------------------------ search across the shelf
    s3Results(q) {
      const task = window.ivSearchTask?.(q);
      const shortcut = task?.href?.startsWith("#/library/") && l("a", {class:"iv-s3-key iv-s3-cont", href:task.href, "data-k":"lib-q-"+task.task},
        l("span", null, l("strong", null, task.title), l("span", null, task.sub)), Be("arrow"));
      const res = this.lxSearch(q), hits = (res?.out || []).filter(h => "#/library/"+h.r.id !== task?.href);
      let chordHit = null;
      try {
        const B = window.IntervalChords;
        const c = B && B.parse && B.parse(window.ivChordQuery(q));
        if (c && c.href) chordHit = l("a", { class: "iv-s3-key iv-s3-cont", href: c.href, "data-k": "lib-q-chord" },
          l("span", null, l("span", { class: "iv-kicker" }, "Chord Book"), l("strong", null, `${c.sym} · ${c.name}`)), Be("arrow"));
      } catch (e) {}
      this.s3status.textContent = hits.length ? (res.exact ? `${hits.length} result${hits.length === 1 ? "" : "s"} for “${q}”` : `No exact match for “${q}”. Closest on the shelf:`) : (chordHit ? `Chord Book match for “${q}”` : "");
      // A study is asked for by its name: "quick ch" is enough, "major" alone is not.
      const name = window.ivNorm(q).trim(), study = name.includes(" ") && window.IVTools.studies.find(s => window.ivNorm(s.title).startsWith(name));
      const practice = study && l("a", {class:"iv-s3-key iv-s3-cont", href:study.href, "data-k":"lib-q-study"},
        l("span", null, l("span", {class:"iv-kicker"}, "Practice"), l("strong", null, study.title)), Be("arrow"));
      const start = task?.run && W({k:"lib-q-"+task.task, label:task.title + (task.task === "tune" ? " · Tuner" : ""), icon:task.icon, onClick:task.run});
      this.s3Show(l("div", { class: "iv-lx-results" }, chordHit, start, shortcut, practice, hits.length
        ? l("ul", { class: "iv-lx-list is-results" }, hits.map((h) => this.lxCard(h.r, { toks: res.toks, sec: h.sec, kind: true })))
        : chordHit || start || shortcut || practice ? null : l("div", { class: "iv-lx-empty" },
            l("p", null, l("strong", null, `Nothing on the shelf matches “${q}”.`), " Try a shorter word, a note name, or a chord symbol."),
            l("div", { class: "iv-row" }, W({ k: "lib-clr", label: "Clear search", kind: "is-small is-quiet", onClick: () => { this.s3inp.value = ""; this.s3clr.hidden = true; this.lx.q = ""; this.s3Draw({ keep: true }); this.s3inp.focus(); } })))));
    },
    // ------------------------------------------------------------------ Behind the Song showcase shelf
    s3InteractiveLabs() {
      const labs = LAB_IDS.map((id) => this.byId.get(id)).filter(Boolean);
      if (!labs.length) return null;
      const onRef = this.mem && this.mem.seg === "reference";
      return l("section", { class: "iv-s3-bts is-labs", "aria-labelledby": "s3-labs-h" },
        l("header", { class: "iv-s3-bts-h" },
          l("h2", { class: "iv-h", id: "s3-labs-h" }, Be("fretboard"), l("span", null, "Interactive labs")),
          l("p", { class: "iv-s3-bts-sub" }, "Hear it, find it on your neck, then play it live with the band.",
            onRef ? l("span", null, " ", l("a", { class: "iv-textlink iv-s3-gpath-cta", href: "#/library?tab=lessons", "data-k": "lib-to-gpath" }, "Follow the 6-stage learning path →")) : null)),
        l("ul", { class: "iv-s3-btsgrid", "aria-label": "Interactive labs" }, labs.map((r) =>
          l("li", null,
            l("a", { class: "iv-s3-key iv-s3-btscard", href: `#/library/${r.id}`, "data-k": `lib-lab-${r.id}` },
              l("span", { class: "iv-kicker" }, r.kicker || "Interactive lab"),
              l("strong", null, r.title),
              r.summary ? l("span", { class: "iv-s3-btssum" }, r.summary) : null,
              clock(r) ? l("span", { class: "iv-s3-btsmeta" }, clock(r)) : null)))));
    },
    s3GuidedPath() {
      return l("details", { class: "iv-s3-studies iv-s3-gpath", open: true },
        l("summary", { class: "iv-s3-studies-toggle", "data-k": "lib-guided-path" }, "6-stage learning path · From ear foundations to live playing"),
        l("div", { class: "iv-s3-gpath-grid", role: "list", "aria-label": "Guided learning path" },
          GUIDED_PATH.map((st) => {
            const links = st.items.map((id) => this.byId.get(id)).filter(Boolean);
            return l("article", { class: "iv-s3-stage", role: "listitem", "data-stage": st.id },
              l("h3", { class: "iv-s3-stage-h" }, st.title),
              l("p", { class: "iv-s3-stage-sub" }, st.sub),
              l("ul", { class: "iv-s3-stage-list" }, links.map((r) =>
                l("li", null, l("a", { href: `#/library/${r.id}`, "data-k": `gpath-${st.id}-${r.id}` }, r.title)))),
              st.tool ? l("a", { class: "iv-btn is-quiet is-small iv-s3-stage-tool", href: st.tool.href, "data-k": `gpath-tool-${st.id}` }, Be("arrow"), st.tool.label) : null);
          })));
    },
    s3BehindSongs(o) {
      o = o || {};
      const moved = (id) => window.IV_LIB_MOVED && Object.prototype.hasOwnProperty.call(window.IV_LIB_MOVED, id);
      const prefOrder = ["BTS-MIAB"];
      const bts = prefOrder.filter((id) => !moved(id)).map((id) => this.byId.get(id)).filter(Boolean);
      for (const r of this.api.content.readings) {
        if (/^BTS-/.test(r.id) && !moved(r.id) && !bts.includes(r)) bts.push(r);
      }
      if (!bts.length) return null;
      return l("section", { class: `iv-s3-bts${o.compact ? " is-compact" : ""}`, "aria-labelledby": "s3-bts-h" },
        l("header", { class: "iv-s3-bts-h" },
          l("h2", { class: "iv-h", id: "s3-bts-h" }, Be("behind-song"), l("span", null, "Behind the Song")),
          o.compact ? null : l("p", { class: "iv-s3-bts-sub" }, "Chord charts, recordings and moving voices on the neck.")),
        l("ul", { class: "iv-s3-btsgrid", "aria-label": "Behind the Song interactive studies" }, bts.map((r) => {
          const chCount = (r.sections && r.sections.length) || r.chapters || 0;
          return l("li", null,
            l("a", { class: "iv-s3-key iv-s3-btscard", href: `#/library/${r.id}`, "data-k": `lib-bts-${r.id}` },
              l("span", { class: "iv-kicker" }, r.kicker || "Behind the Song"),
              l("strong", null, r.title),
              r.summary ? l("span", { class: "iv-s3-btssum" }, r.summary) : null,
              l("span", { class: "iv-s3-btsmeta" }, [chCount && `${chCount} chapters`, clock(r)].filter(Boolean).join(" · "))));
        })));
    },
    // Keep the old lessons URL and list preferences. Guides have no first or required article.
    s3Lessons() {
      const ps = this.lxMine();
      const studies = this.s3BehindSongs();
      const songs = studies?.querySelectorAll("li").length;
      const bts = studies && l("details", {class:"iv-s3-studies", open:this.studiesOpen || null,
          ontoggle: ev => { this.studiesOpen = ev.currentTarget.open; } },
        l("summary", {class:"iv-s3-studies-toggle", "data-k":"lib-studies"}, `Behind the Song · ${songs} ${songs === 1 ? "study" : "studies"}`), studies);
      return l("div", { class: "iv-s3-lessons" }, this.s3GuidedPath(), this.s3InteractiveLabs(), bts,
        ps.length ? ps.map(c => this.s3Path(c)) :
          l("p", { class: "iv-s3-empty" }, `No guides yet for the ${this.lxNoun()}. Reference has articles for all instruments.`));
    },
    s3Path(c) {
      const articles = c.items.map(id => this.byId.get(id)).filter(Boolean);
      const asList = !!this.mem.list3[c.id];
      const items = articles.map(p =>
        l("li", { class: "iv-s3-step" },
          l("a", { class: asList ? null : "iv-s3-key", href: `#/library/${p.id}`, "data-k": `lib-${p.id}` },
            l("b", { "aria-hidden": "true" }, Be("read")), l("span", null, p.title))));
      const flip = l("button", { type: "button", class: "iv-s3-flip", "data-k": `lib-flip-${c.id}`, "aria-pressed": String(asList), onclick: () => { this.mem.list3[c.id] = !asList; this.save(); this.s3Draw({ keep: true }); } }, asList ? "Show as a strip" : "Show as a list");
      return l("section", { class: "iv-s3-path", "aria-labelledby": `s3p-${c.id}` },
        l("header", { class: "iv-s3-path-h" },
          l("h2", { class: "iv-h", id: `s3p-${c.id}` }, c.title),
          l("span", { class: "iv-s3-count" }, `${articles.length} articles`)),
        asList ? l("ul", { class: "iv-s3-steplist", "aria-label": c.title }, items) : this.s3Track(c, items),
        flip);
    },
    // desktop pass v2: a row a mouse can move along. Two arrow keys under its right end, level with "All as a list"
    // (shown on pointer screens only, by CSS), move it most of its width; each is dimmed at its end. They never lie
    // over a lesson. Trackpad, touch and keyboard move it as before.
    s3Track(c, steps) {
      const ol = l("ul", { class: "iv-s3-track", "aria-label": c.title }, steps);
      const key = (d, t) => l("button", { type: "button", class: "iv-s3-tb", "aria-label": t, onclick: () => ol.scrollBy({ left: d * ol.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector('.iv[data-motion="reduce"]') ? "auto" : "smooth" }) }, Be("arrow"));
      const next = key(1, "More articles"), prev = key(-1, "Previous articles");
      const ends = () => { prev.disabled = ol.scrollLeft < 4; next.disabled = ol.scrollLeft + ol.clientWidth > ol.scrollWidth - 4; };
      ol.addEventListener("scroll", ends, { passive: true });
      setTimeout(ends, 99);
      return l("div", { class: "iv-s3-tw" }, ol, next, prev);
    },
    // ------------------------------------------------------------------ Reference: six topics, then a topic
    s3Groups() {
      const S = this.lxShelf();
      return S.topics.map((t) => [t, S.refs.filter((r) => S.tp(r) === t)]).filter(([, a]) => a.length);
    },
    // Slice S2: shared horizontal topic-chip strip for Reference and Terms (A-Z scrubber stays strictly on Terms)
    s3TopicChips(items, activeId, onPick, ariaLabel) {
      return l("div", { class: "iv-lx-chips iv-s3-tchips", role: "group", "aria-label": ariaLabel },
        items.map((it) => l("button", {
          type: "button",
          class: "iv-lx-chip",
          "aria-pressed": String(it.id === activeId),
          "data-k": it.k,
          onclick: () => onPick(it.id),
        }, it.label, it.count != null ? l("small", null, String(it.count)) : null)));
    },
    s3Reference() {
      const g = this.s3Groups(), m = this.mem, isW = wide();
      const picked = m.refTopic && g.some(([x]) => x === m.refTopic) ? m.refTopic : null;
      const t = picked;
      const chipItems = [{ id: null, label: "All", k: "ref-chip-all" }].concat(
        g.map(([tp, arr]) => ({ id: tp, label: tp, count: arr.length, k: `ref-chip-${this.lxSlug(tp)}` }))
      );
      const chips = this.s3TopicChips(chipItems, picked, (pick) => {
        location.hash = pick ? `#/library?topic=${this.lxSlug(pick)}` : "#/library?tab=reference";
      }, "Reference topics");
      if (isW && t) {
        return l("div", { class: "iv-s3-ref is-wide" }, this.s3Rail(g, picked), l("div", { class: "iv-s3-refmain" }, chips, this.s3Topic(t, g)));
      }
      if (t) return l("div", { class: "iv-s3-ref" }, chips, this.s3Topic(t, g));
      const o = m.last && this.byId.get(m.last);
      const cont = o && !this.lxGuide(o)
        ? l("a", { class: "iv-s3-key iv-s3-cont", href: `#/library/${o.id}`, "data-k": "lib-continue" },
            l("span", null, l("span", { class: "iv-kicker" }, `Recently opened · ${this.lxKind(o)}`), l("strong", null, o.title)), Be("arrow"))
        : null;
      return l("div", { class: "iv-s3-ref" }, chips, cont, this.s3InteractiveLabs(),
        l("ul", { class: "iv-s3-tiles", "aria-label": "Topics" }, g.map(([t, a]) => {
          return l("li", null, l("a", { class: "iv-s3-key iv-s3-tile", href: `#/library?topic=${this.lxSlug(t)}`, "data-k": `lib-t-${this.lxSlug(t)}` },
            l("span", { class: "iv-s3-tile-i", "aria-hidden": "true" }, Be(TOPIC_ICON[t] || "read")),
            l("strong", null, t),
            l("span", { class: "iv-s3-tile-d" }, this.lxTopicNote(t)),
            l("span", { class: "iv-s3-tile-f" }, `${a.length} pages`)));
        })));
    },
    s3Rail(g, cur) {
      const total = g.reduce((n, [, a]) => n + a.length, 0);
      return l("nav", { class: "iv-s3-rail", "aria-label": "Topics" },
        l("a", { href: "#/library?tab=reference", "data-k": "lib-t-all", "aria-current": cur === null ? "page" : null },
          Be("library"), l("span", null, "All topics"), l("small", null, String(total))),
        g.map(([t, a]) =>
          l("a", { href: `#/library?topic=${this.lxSlug(t)}`, "data-k": `lib-t-${this.lxSlug(t)}`, "aria-current": t === cur ? "page" : null },
            Be(TOPIC_ICON[t] || "read"), l("span", null, t), l("small", null, String(a.length)))));
    },
    s3Topic(t, g) {
      const i = g.findIndex(([x]) => x === t), a = g[i][1], nx = g[(i + 1) % g.length][0];
      return l("section", { class: "iv-s3-topic", "aria-labelledby": "s3-topic-h" },
        l("header", { class: "iv-s3-topic-h" },
          wide() ? null : W({ k: "lib-topics", label: "Topics", icon: "back", kind: "is-quiet is-small", href: "#/library?tab=reference" }),
          l("h2", { class: "iv-h", id: "s3-topic-h", tabindex: "-1" }, t, l("span", null, `${a.length} pages`)),
          this.lxTopicNote(t) ? l("p", { class: "iv-lx-topic-d" }, this.lxTopicNote(t)) : null),
        l("ul", { class: "iv-lx-list iv-s3-list" }, a.map((r) => this.lxCard(r))),
        g.length > 1 ? l("a", { class: "iv-s3-key iv-s3-nexttopic", href: `#/library?topic=${this.lxSlug(nx)}`, "data-k": "lib-topic-next" },
          l("span", null, l("span", { class: "iv-kicker" }, "Next topic"), l("strong", null, nx)), Be("arrow")) : null);
    },
    // ------------------------------------------------------------------ Chords: the Chord book's shelf, laid flat
    s3Chords() {
      if (!window.IVCH || !window.IntervalChords) return l("p", { class: "iv-s3-empty" }, "The chords are still loading. Try again in a moment.");
      if (!this.chOn) {
        Object.assign(this, window.IVCH(Object.assign({}, window.IVHost, { api: this.api })));
        this.chOn = true;
      }
      if (!this.s3chWrap) {
        // a root picked on the tab redraws the tab, not the Chord book's own page
        const base = this.chRender;
        this.chRender = function () {
          if (this.current === null && this.mem.seg === "chords" && this.s3live()) return this.s3Draw({ keep: true });
          return base.call(this);
        };
        this.s3chWrap = true;
      }
      this.chCss && this.chCss();
      const el = this.chHome(window.IntervalChords.inst(), {});
      el.classList.add("is-inshelf");
      el.querySelector(".ivc-crumb")?.remove();
      const top = el.querySelector(".ivc-top"), who = top && top.querySelector(".ivc-lede strong");
      top && top.replaceWith(l("p", { class: "iv-s3-lede" }, "Every grip worked out for ", who || "your instrument", ". Press a chart to hear it; tap a name for every way to hold it."));
      return el;
    },
    // ------------------------------------------------------------------ Terms: A to Z with a letter strip, or by topic
    s3Terms(o) {
      const T = window.IVTerms;
      if (!(window.ivTermsReady && window.ivTermsReady())) {
        window.ivTermsLoad && window.ivTermsLoad().then(() => this.current === null && this.mem.seg === "terms" && this.s3Draw({ keep: true, term: o && o.term }), () => {});
        return l("p", { class: "iv-s3-empty", role: "status" }, "Opening the terms…");
      }
      const D = T.data, BY = D.t, m = this.mem, fam = family(), q = this.lx.q.trim();
      const mode = q || o.term ? "az" : m.termsMode === "topic" ? "topic" : "az";
      const total = Object.keys(BY).length;
      const head = l("header", { class: "iv-s3-terms-h" },
        l("p", { class: "iv-s3-lede" }, `${total} terms. A dotted word anywhere in Interval opens the same card, with a sound to hear and a way to go deeper.`),
        Ne({ k: "terms-mode", label: "Order the terms", value: mode, options: [{ value: "az", label: "A to Z" }, { value: "topic", label: "By topic" }], onChange: (v) => {
          if (v === m.termsMode && !q) return;
          if (q) (this.lx.q = ""), (this.s3inp.value = ""), (this.s3clr.hidden = true);
          m.termsMode = v; m.termsTopic = null; this.save();
          location.hash === "#/library/terms" ? this.s3Draw({ keep: true }) : (location.hash = "#/library/terms");
        } }));
      const row = (k) => {
        const t = BY[k], a = l("a", { class: "iv-term iv-terms-name", href: `#/library/terms/${k}`, "data-term": k, "data-fam": fam, "aria-haspopup": "dialog", "aria-expanded": "false" }, t.n);
        const r = l("div", { class: "iv-terms-row", "data-id": k }, l("dt", null, a), l("dd", null, firstLine((t.S && t.S[fam]) || t.s || "")));
        r.__hay = (t.n + " " + k.replace(/-/g, " ") + " " + D.a.filter((x) => x[1] === k).map((x) => x[0]).join(" ") + " " + ((t.S && t.S[fam]) || t.s || "")).toLowerCase();
        return r;
      };
      const byName = (a, b) => BY[a].n.localeCompare(BY[b].n, undefined, { sensitivity: "base" });
      let body;
      if (mode === "az") {
        const ids = Object.keys(BY).sort(byName), groups = new Map();
        for (const k of ids) {
          const c = (BY[k].n.normalize("NFD").replace(IVLXDIA, "").match(/[A-Za-z]/) || ["#"])[0].toUpperCase();
          const L = /^[0-9♭♯#]/.test(BY[k].n) ? "#" : c;
          groups.has(L) || groups.set(L, []);
          groups.get(L).push(k);
        }
        const keys = [...groups.keys()].sort((a, b) => (a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b)));
        const list = l("div", { class: "iv-s3-azlist iv-terms-index" }, keys.map((L) =>
          l("section", { class: "iv-s3-az", id: `az-${L === "#" ? "num" : L}`, "data-l": L, "aria-label": L === "#" ? "Numbers and signs" : L },
            l("h3", { class: "iv-s3-letter", tabindex:"-1" }, L === "#" ? "Numbers and signs" : L), l("dl", null, groups.get(L).map(row)))));
        const strip = l("nav", { class: "iv-s3-scrub", "aria-label": "Jump to a letter" }, keys.map((L) =>
          l("button", { type: "button", "data-l": L, "data-k": `terms-az-${L === "#" ? "num" : L}`, "aria-label": L === "#" ? "Numbers and signs" : `Terms starting with ${L}` }, L)));
        const bubble = l("div", { class: "iv-s3-bubble", "aria-hidden": "true" });
        strip.appendChild(bubble);
        const jump = this.s3Scrub(strip, list, bubble);
        const grid = l("dialog", {class:"iv-s3-jump", "aria-label":"Jump to letter"},
          l("div", {class:"iv-s3-jump-head"}, l("strong", null, "Jump to letter"),
            W({k:"terms-jump-close",label:"Close",onClick:()=>grid.close()})),
          l("div", {class:"iv-s3-letters"}, keys.map(L=>l("button", {
            type:"button", "data-l":L, "aria-label":L === "#" ? "Numbers and signs" : L,
            onclick:()=>{
              grid.close();
              jump(L);
              list.querySelector(`[data-l="${L}"] h3`)?.focus({preventScroll:true});
            }
          },L))));
        head.append(W({k:"terms-jump",label:"Jump to letter",onClick:()=>{
          const top = main().getBoundingClientRect().top + this.s3dock.offsetHeight;
          const first = [...list.children].find(s=>!s.hidden && s.getBoundingClientRect().bottom > top);
          for (const b of grid.querySelectorAll("[data-l]"))
            b.setAttribute("aria-current",String(b.dataset.l === first?.dataset.l));
          grid.showModal();
          grid.querySelector('[aria-current="true"]')?.focus();
        }}),grid);
        this.s3strip = strip;
        body = l("div", { class: "iv-s3-azwrap" }, list);
      } else if (!m.termsTopic || !D.topics.some(([id]) => id === m.termsTopic)) {
        body = l("ul", { class: "iv-s3-tiles is-small", "aria-label": "Topics" }, D.topics.map(([id, name]) => {
          const n = Object.keys(BY).filter((k) => BY[k].c === id).length;
          return l("li", null, l("a", { class: "iv-s3-key iv-s3-tile", href: `#/library/terms?topic=${id}`, "data-k": `terms-t-${id}` }, l("strong", null, name), l("span", { class: "iv-s3-tile-f" }, `${n} terms`)));
        }));
      } else {
        const name = D.topics.find(([id]) => id === m.termsTopic)[1], ids = Object.keys(BY).filter((k) => BY[k].c === m.termsTopic).sort(byName);
        body = l("section", { class: "iv-s3-topic iv-terms-index", "aria-labelledby": "s3-terms-h" },
          l("header", { class: "iv-s3-topic-h" },
            W({ k: "terms-topics", label: "Topics", icon: "back", kind: "is-quiet is-small", href: "#/library/terms" }),
            l("h2", { class: "iv-h", id: "s3-terms-h", tabindex: "-1" }, name, l("span", null, `${ids.length} terms`))),
          l("dl", { class: "iv-s3-termlist" }, ids.map(row)));
      }
      const termChipItems = [{ id: null, label: "All", k: "terms-chip-all" }].concat(
        (D.topics || []).map(([id, name]) => ({ id, label: name, k: `terms-chip-${id}` }))
      );
      const termChips = this.s3TopicChips(termChipItems, mode === "topic" ? (m.termsTopic || "__topics__") : null, (pick) => {
        if (q) (this.lx.q = ""), (this.s3inp.value = ""), (this.s3clr.hidden = true);
        if (!pick) {
          m.termsMode = "az"; m.termsTopic = null; this.save();
          location.hash === "#/library/terms" ? this.s3Draw({ keep: true }) : (location.hash = "#/library/terms");
        } else {
          m.termsMode = "topic"; m.termsTopic = pick; this.save();
          location.hash = `#/library/terms?topic=${pick}`;
        }
      }, "Terms topics");
      const out = l("div", { class: "iv-s3-terms" }, head, termChips, body);
      if (o.term && BY[o.term]) {
        // #/library/terms/<id>: its row, in view, with its card open
        requestAnimationFrame(() => {
          const a = out.querySelector(`.iv-terms-row[data-id="${CSS.escape(o.term)}"] a`);
          if (!a) return;
          a.scrollIntoView({ block: "center" });
          setTimeout(() => T.open(o.term, a, {}), 60);
        });
      }
      return out;
    },
    s3TermsFilter() {
      const v = this.lx.q.trim().toLowerCase(), list = this.s3panel.querySelector(".iv-s3-azlist");
      if (!list) return; // The terms loader will draw again when its rows arrive.
      const matches = window.ivTopicMatcher?.(v) || (text => text.includes(v));
      let shown = 0;
      for (const sec of list.querySelectorAll(".iv-s3-az")) {
        let n = 0;
        for (const r of sec.querySelectorAll(".iv-terms-row")) {
          const on = !v || matches(r.__hay);
          r.hidden = !on;
          n += on;
        }
        sec.hidden = !n;
        shown += n;
      }
      for (const b of this.s3root.querySelectorAll(".iv-s3-scrub button,.iv-s3-letters button")) b.disabled = !!list.querySelector(`.iv-s3-az[data-l="${CSS.escape(b.dataset.l)}"][hidden]`);
      this.s3panel.querySelector(".iv-s3-terms")?.classList.toggle("is-filtered", !!v);
      be(this.s3status, v
        ? [shown ? `${shown} term${shown === 1 ? "" : "s"} for “${this.lx.q.trim()}”. ` : `No term matches “${this.lx.q.trim()}”. `,
           l("a", { class: "iv-textlink", href: `#/library?tab=reference&q=${encodeURIComponent(this.lx.q.trim())}`, "data-k": "terms-everywhere" }, "Search the whole Library")]
        : []);
      if (v) { const b = main(); b && (b.scrollTop = 0); }
    },
    // the letter strip: press and slide down it; each letter passed is a detent under the finger
    s3Scrub(strip, list, bubble) {
      let on = false, last = null;
      const jump = (L) => {
        const sec = list.querySelector(`.iv-s3-az[data-l="${CSS.escape(L)}"]:not([hidden])`), b = main();
        if (!sec || !b) return false;
        b.scrollTop += sec.getBoundingClientRect().top - b.getBoundingClientRect().top - (this.s3dock ? this.s3dock.offsetHeight : 0) + 1;
        return true;
      };
      const at = (y) => {
        // Filtered letters still occupy their rows. Never remap a disabled
        // row to a different, enabled letter under the same finger.
        const bs = [...strip.querySelectorAll("button")];
        const btn = bs.find(b => b.getBoundingClientRect().bottom > y) || bs.at(-1);
        if (!btn || btn.disabled) {
          bubble.classList.remove("is-on");
          last = null;
          return;
        }
        const L = btn.dataset.l;
        if (L === last) return;
        last = L;
        jump(L) && feel("detent");
        bubble.classList.add("is-on");
        bubble.textContent = L;
        bubble.style.transform = `translateY(${btn.offsetTop + btn.offsetHeight / 2}px)`;
      };
      strip.addEventListener("pointerdown", (e) => {
        if (e.button > 0) return;
        e.preventDefault();
        on = true; last = null;
        try { strip.setPointerCapture(e.pointerId); } catch (x) {}
        strip.classList.add("is-on");
        at(e.clientY);
      });
      strip.addEventListener("pointermove", (e) => on && at(e.clientY));
      const up = () => { if (!on) return; on = false; strip.classList.remove("is-on"); bubble.classList.remove("is-on"); };
      strip.addEventListener("pointerup", up);
      strip.addEventListener("pointercancel", up);
      strip.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (b && e.detail === 0 && jump(b.dataset.l))
          list.querySelector(`.iv-s3-az[data-l="${CSS.escape(b.dataset.l)}"] h3`)?.focus({ preventScroll: true });
      });
      return jump;
    },
    // ------------------------------------------------------------------ a swipe across the page changes tab
    s3Swipe(panel) {
      let x0 = null, y0 = 0, t0 = 0, dx = 0, lock = null;
      const sideways = (el) => {
        for (; el && el !== panel; el = el.parentElement) {
          if (el.matches && el.matches("input, .udf, .fw-chart, [data-noswipe]")) return true;
          if (el.scrollWidth > el.clientWidth + 2 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return true;
        }
        return false;
      };
      const reset = (anim) => {
        panel.style.transition = anim && !reduced() ? "transform .2s cubic-bezier(.2,.7,.2,1), opacity .2s" : "";
        panel.style.transform = ""; panel.style.opacity = "";
        anim && setTimeout(() => (panel.style.transition = ""), 220);
      };
      panel.addEventListener("touchstart", (e) => {
        x0 = null;
        if (e.touches.length !== 1 || this.lx.q.trim() || document.querySelector(".iv-term-card.is-in, dialog[open]")) return;
        const t = e.touches[0];
        if (t.clientX < 24 || t.clientX > innerWidth - 24 || sideways(e.target)) return;
        x0 = t.clientX; y0 = t.clientY; t0 = Date.now(); dx = 0; lock = null;
      }, { passive: true });
      panel.addEventListener("touchmove", (e) => {
        if (x0 === null) return;
        const t = e.touches[0];
        dx = t.clientX - x0;
        const dy = t.clientY - y0;
        if (lock === null && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) lock = Math.abs(dx) > Math.abs(dy) * 1.7 ? "x" : "y";
        if (lock === "x" && !reduced()) {
          const i = SEG_IDS.indexOf(this.mem.seg), edge = (dx > 0 && i === 0) || (dx < 0 && i === SEG_IDS.length - 1);
          panel.style.transform = `translateX(${dx * (edge ? 0.12 : 0.3)}px)`;
          panel.style.opacity = String(1 - Math.min(0.3, Math.abs(dx) / 700));
        }
      }, { passive: true });
      panel.addEventListener("touchend", () => {
        if (x0 === null) return;
        x0 = null;
        if (lock !== "x") return reset(false);
        const fast = Date.now() - t0 < 320, i = SEG_IDS.indexOf(this.mem.seg), j = i + (dx < 0 ? 1 : -1);
        if ((Math.abs(dx) > 72 || (fast && Math.abs(dx) > 36)) && j >= 0 && j < SEG_IDS.length && this.current === null) {
          reset(false);
          this.s3Go(SEG_IDS[j], { swipe: true });
        } else {
          (j < 0 || j >= SEG_IDS.length) && Math.abs(dx) > 36 && feel("boundary");
          reset(true);
        }
      }, { passive: true });
      panel.addEventListener("touchcancel", () => { x0 = null; reset(true); }, { passive: true });
    },
    // A section is the stable anchor. Some explanations end before the next heading.
    s3Recording(rd, t) {
      if (t.kind !== "reference") return;
      const song = recordings.find(s => s.reference.reading === t.id);
      if (!song) return;
      const {id, title, artist, video, start, reference} = song;
      const section = rd.querySelector(".iv-prose > #s-" + CSS.escape(reference.section));
      if (!section) return;
      let anchor = section;
      for (let n = section.nextElementSibling; n && n.tagName !== "H2"; n = n.nextElementSibling) {
        if (!reference.after) anchor = n;
        else if (n.tagName === "P" && n.textContent.includes(reference.after)) { anchor = n; break; }
      }
      if (anchor === section) return;
      const stage = l("div", {id:"recording-" + id, class:"iv-song-stage", hidden:true});
      const label = title + " by " + artist;
      const time = start ? " · " + Math.floor(start / 60) + ":" + String(start % 60).padStart(2,"0") : "";
      const disc = l("span", {class:"iv-song-disc", "aria-hidden":"true"});
      const toggle = l("button", {type:"button", class:"iv-song-toggle", "data-k":"song-" + id,
        "aria-controls":stage.id}, disc,
        l("span", {class:"iv-song-byline"},
          l("span", {class:"iv-song-label"}, "A song to learn · YouTube" + time),
          l("span", {class:"iv-song-title"}, l("strong", null, title), l("span", null, artist))));
      const note = l("aside", {class:"iv-song", "aria-label":"A song to learn", "data-noterms":true, "data-noswipe":true},
        toggle, l("p", null, reference.tip), stage);
      const paint = open => {
        stage.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Close " + label : "Play " + label + " on YouTube" + time);
        disc.replaceChildren(Be(open ? "close" : "play"));
      };
      paint(false);
      toggle.addEventListener("click", () => {
        if (!stage.hidden) return this.stopRecording();
        this.tessSlot?.stop?.();
        this.api.audio.stopAll();
        const watch = l("a", {class:"iv-textlink", target:"_blank", rel:"noopener noreferrer",
          href:"https://www.youtube.com/watch?v=" + video + (start ? "&t=" + start + "s" : "")}, "Open on YouTube ↗");
        if (navigator.onLine === false) {
          stage.append(l("span", {role:"status"}, "Connect to the internet to hear the recording."));
        } else {
          // Only the desktop player needs a hostname. Keep the app and its storage on their original origin.
          const desktop = location.protocol === "http:" && location.hostname === "127.0.0.1" && location.port;
          const url = desktop ? new URL("recording.html", location.href) :
            new URL("https://www.youtube-nocookie.com/embed/" + video);
          if (desktop) {
            url.hostname = "localhost";
            url.hash = new URLSearchParams({video,start});
          } else {
            url.search = new URLSearchParams({origin:location.origin, playsinline:1, rel:0, autoplay:1});
            if (start) url.searchParams.set("start", start);
          }
          stage.append(l("iframe", {title:label + " on YouTube", allow:"autoplay; encrypted-media; picture-in-picture",
            allowfullscreen:true, referrerpolicy:"strict-origin-when-cross-origin", src:url.href}));
        }
        stage.append(watch);
        paint(true);
        // The Library stays mounted between visits. Remove even a still-loading frame on leave or audition.
        const stop = () => {
          this.stopRecording = null;
          off();
          window.removeEventListener("ivl-notes", stop);
          window.removeEventListener("pagehide", stop);
          document.removeEventListener("keydown", escape);
          stage.replaceChildren();
          paint(false);
          this.s3ReadScroll();
        };
        const escape = e => {
          if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
            stop();
            toggle.focus({preventScroll:true});
          }
        };
        const off = this.api.audio.onTransport(state => { if (state?.playing) stop(); });
        this.stopRecording = stop;
        window.addEventListener("ivl-notes", stop);
        window.addEventListener("pagehide", stop);
        document.addEventListener("keydown", escape);
        this.s3ReadScroll();
        note.scrollIntoView({block:note.offsetHeight > main().clientHeight ? "start" : "nearest", behavior:reduced() ? "instant" : "smooth"});
      });
      anchor.after(note);
    },
    // ------------------------------------------------------------------ a reading: how far through, and its contents
    s3Reading(t) {
      this.s3Init();
      this.s3NavDraw(this.s3SegOf(t), t);
      const rd = this.view.querySelector(".iv-reader");
      if (!rd || rd.querySelector(".iv-s3-prog")) return;
      this.s3Recording(rd, t);
      const study = this.s3Tess(t.id);
      if (study) rd.querySelector(".iv-article-head")?.after(study);
      rd.prepend(l("div", { class: "iv-s3-prog", "aria-hidden": "true" }, l("i")));
      const secs = (t.sections || []).map((s) => ({ s, el: document.getElementById(`s-${s.id}`) })).filter((x) => x.el);
      this.s3secs = secs;
      requestAnimationFrame(() => this.s3ReadScroll());
    },
    s3ReadScroll() {
      if (this.s3rq) return;
      this.s3rq = requestAnimationFrame(() => {
        this.s3rq = 0;
        const b = main(), rd = this.view.querySelector(".iv-reader");
        if (!b || !rd || this.host.hidden) return;
        const max = b.scrollHeight - b.clientHeight, f = max > 0 ? Math.min(1, b.scrollTop / max) : 0;
        const bar = rd.querySelector(".iv-s3-prog i");
        bar && (bar.style.transform = `scaleX(${f.toFixed(4)})`);
      });
    },
    s3Toc(t, btn) {
      const b = main(), top = b ? b.getBoundingClientRect().top + 72 : 120;
      let cur = 0;
      (this.s3secs || []).forEach((x, i) => { if (x.el.getBoundingClientRect().top <= top) cur = i; });
      const dlg = l("dialog", { class: "iv-s3-sheet", "aria-labelledby": "s3-toc-h" });
      let destination;
      const close = () => { dlg.close(); };
      dlg.addEventListener("close", () => {
        dlg.remove();
        if (!destination) btn.focus({ preventScroll: true });
      });
      dlg.addEventListener("click", (e) => e.target === dlg && close());
      be(dlg, l("div", { class: "iv-s3-sheet-in" },
        l("header", null, l("span", { class: "iv-kicker" }, "On this page"), l("h2", { class: "iv-h", id: "s3-toc-h" }, t.title),
          W({ k: "lib-toc-x", title: "Close", icon: "close", kind: "is-quiet is-small", onClick: close })),
        l("ol", null, (this.s3secs || []).map((x, i) => l("li", null, l("button", { type: "button", "data-k": `lib-toc-${x.s.id}`, "aria-current": i === cur ? "location" : null, onclick: () => {
          // The dialog owns a temporary history entry. Change the reading
          // only once that entry has been removed by the shared close hook.
          const here = location.hash;
          destination = x.el;
          function selectSection() {
            if (location.hash !== here || !destination.isConnected) return;
            const {ivPoint, ...state} = history.state || {};
            history.replaceState(state, "", "#/library/" + t.id + "?s=" + encodeURIComponent(x.s.id));
            destination.tabIndex = -1;
            destination.focus({preventScroll:true});
            destination.scrollIntoView({block:"start",behavior:reduced() ? "auto" : "smooth"});
          }
          const tracked = history.state?.ivSheet;
          if (tracked) addEventListener("popstate",selectSection,{once:true});
          close();
          if (!tracked) selectSection();
        } }, l("b", null, String(i + 1)), l("span", null, x.s.title)))))));
      (this.view.closest(".iv") || document.body).appendChild(dlg);
      dlg.showModal();
      // the open section is where the list starts; the keyboard starts there too, without a ring for a finger
      const on = dlg.querySelector('[aria-current="location"]');
      on && (on.scrollIntoView({ block: "nearest" }), btn.matches(":focus-visible") && on.focus());
    }
  };
};
