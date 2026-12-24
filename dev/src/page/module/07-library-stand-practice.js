/* merges v1 (14 Dec): retired readings and the section that took each one in (CT5, Owner K2) */
var IV_LIB_MOVED = {
  "E30.strings.1": "E30?s=strings",
  "E30.intonation.1": "E30?s=the-two-minute-check",
};
function ivStudyLoad() {
  return Promise.all([ivLate("practice-session.js?v=@@HASH:practice-session.js@@", () => !!window.IVStudy), window.IVChordsLoad()])
    .then(() => window.IVStudy({l, W, Be, ivTools, ivPinButton, pt, ivLate}));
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
      if (this.s3Route && lr && !this.host.hidden && !rd) this.route(...lr);
      else if (this.current === null) this.view.childElementCount && this.renderHome();
      else {
        // practice v3: a reading drawn before the shelf script arrived gets its See · Read · Practice · Jam strip now
        let t = this.byId && this.byId.get(this.current),
          pr = this.view.querySelector(".iv-article > .iv-prose"),
          ho = t && pr && !pr.parentNode.querySelector(":scope > .iv-handoff") && this.lxHandoff(t);
        ho && pr.after(ho);
        t && this.s3Reading && this.s3Reading(t);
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
    // terms v1: Library › Terms (#/library/terms) belongs to the term hook
    if (window.IVTermsRoute && window.IVTermsRoute(this, t, e)) return;
    if (window.IVCHHook && window.IVCHHook(this, t, e)) return;
    let n = t[0],
      o = document.getElementById("iv-main");
    // merges v1 (14 Dec): a retired reading's address, from a pin, a bookmark or an old link, opens the section that took it in
    const moved = n && !this.byId.has(n) && IV_LIB_MOVED[n];
    if (moved) {
      location.replace("#/library/" + moved);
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
  renderReading(t) {
    let { api: e } = this,
      n = e.content.collections.find((f) => f.kind === "path" && f.items.includes(t.id)),
      o = n ? n.items.indexOf(t.id) : -1,
      s = o > 0 ? this.byId.get(n.items[o - 1]) : null,
      i = n && o < n.items.length - 1 ? this.byId.get(n.items[o + 1]) : null,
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
                t.sections.map((f) => l("li", null, l("a", { href: `#/library/${t.id}?s=${f.id}` }, f.title))),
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
          n
            ? l(
                "nav",
                { class: "iv-pathnav", "aria-label": `${n.title}` },
                s
                  ? l(
                      "a",
                      { class: "iv-pathnav-prev", href: `#/library/${s.id}` },
                      l("span", { class: "iv-kicker" }, "Previous"),
                      l("strong", null, s.title),
                    )
                  : l("span"),
                i
                  ? l(
                      "a",
                      { class: "iv-pathnav-next", href: `#/library/${i.id}`, "data-k": "lib-next" },
                      l("span", { class: "iv-kicker" }, "Next article"),
                      l("strong", null, i.title),
                    )
                  : l("a", { class: "iv-pathnav-next", href: "#/library?tab=lessons" }, "All guides"),
              )
            : this.lxShelfNav
              ? this.lxShelfNav(t)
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
    // "Read next" never repeats the Next card above it
    let nav = new Set([...this.view.querySelectorAll(".iv-pathnav a")].map((x) => x.getAttribute("href")));
    for (let x of this.view.querySelectorAll(".iv-related li")) nav.has(x.querySelector("a")?.getAttribute("href")) && x.remove();
    let rel = this.view.querySelector(".iv-related");
    rel && !rel.querySelector("li") && rel.remove();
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
      o = new Map();
    for (let s of n)
      for (let i of s.variants) {
        let a = [i.label, ...i.label.split(" \xB7 ")].map((r) => r.trim().toLowerCase()).filter((r) => r.length > 3);
        for (let r of a) o.set(r, o.has(r) ? (o.get(r)?.v === i ? o.get(r) : null) : { ex: s, v: i });
      }
    e.forEach((s, i) => {
      let a = t.blocks[i];
      if (!(!s || !["p", "ul", "ol"].includes(a.t)))
        for (let r of s.querySelectorAll("strong")) {
          let c = o.get(r.textContent.trim().toLowerCase());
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
// Practice activities: both theory/ear and playing exercises (practice.js + play.js + lenses.js).
const PX3_SECS = [
  { id: "geo", icon: "area-geo", title: "Fretboard & Theory", lede: "Map every note, landmark, scale formula, and chord spelling across the neck.", course: "The Unmapped Neck \u2192 Instant Landmarks", steps: 8, bridges: [["Unfolding Scale", "#/library/LX-SHAPES?lab=fold"], ["Interval Calliper", "#/fretboard/intervals?calliper=1"]] },
  { id: "ears", icon: "area-ears", title: "Ear Training", lede: "Feel tonal gravity toward home, hear intervals, chords, progressions, and rhythms.", course: "From Guessing to Hearing Home", steps: 10, bridges: [["Creep: Two Small Changes", "#/library/BTS-CREEP?s=ch2-two-changes"]] },
  { id: "scales", icon: "area-scales", title: "Scales & Arpeggios", lede: "Connect boxes, CAGED shapes, and chord-tone arpeggios.", course: "Breaking Out of Box 1", steps: 10, bridges: [["Modes", "#/fretboard/modes"]] },
  { id: "chords", icon: "area-chords", title: "Chords & Voice Leading", lede: "Clean open grips, 3-string triads, and progressive chart memory.", course: "Open Grips to Effortless Voice Leading", steps: 10, bridges: [["Chord Book", "#/library/chords"], ["Chords on Neck", "#/fretboard/chords"]] },
  { id: "rhythm", icon: "area-rhythm", title: "Rhythm & Picking", lede: "Lock your right hand to the backbeat, gap click, and clean picking.", course: "Internalizing the Pocket", steps: 9, bridges: [["Jam", "#/jam"]] },
  { id: "improv", icon: "area-improv", title: "Improvisation", lede: "Target chord tones on the beat and trade phrases with the band.", course: "Playing the Changes Like a Musician", steps: 8, bridges: [["Jam", "#/jam"]] },
];
const PX3_AREA_ALIAS = { neck: "geo", time: "rhythm", lang: "improv" };
const PX3 = [
  { id: "find-note", sec: "geo", cat: "theory", title: "Note Finder", icon: "spot", read: "B11R", see: ["the whole neck", "#/fretboard/shapes?box=all"],
    purpose: "Name and find any note, octave, or unison across the neck.",
    kw: "find note fretboard notes memorise memorize unison landmarks octaves",
    lv: ["Name the note", "One string", "Find every note", "Same pitch", "Octaves", "Against the clock"] },
  { id: "build", sec: "geo", cat: "theory", title: "Formula Builder", icon: "build", read: "N07", see: ["the scale on the Neck", "#/fretboard"],
    purpose: "Build scales, triads, and sevenths from their theory formulas.",
    kw: "build scale triad seventh pentatonic formula theory spell degrees which notes",
    lv: ["Spell it", "One string", "One position", "From any note", "Find a degree", "Anywhere"] },
  { id: "hear-degree", sec: "ears", cat: "theory", title: "Tonal Gravity", icon: "gravity", read: "E11", see: ["Circle of fifths", "#/fretboard/keys"],
    purpose: "Feel each scale degree’s pull toward home after a cadence.",
    kw: "hear degree gravity ear training scale functional hearing tonic cadence solfege",
    lv: ["1\u20132\u20133 gravity", "Where’s home", "Root, third or fifth", "Any degree", "In or out", "Two notes"] },
  { id: "hear-interval", sec: "ears", cat: "theory", title: "Interval Ear", icon: "interval", read: "E01", see: ["Intervals", "#/fretboard/intervals"],
    purpose: "Two notes: name the interval distance between them.",
    kw: "hear interval ear training third fifth sixth octave distance",
    lv: ["Four landmarks", "Thirds and sixths", "Every interval", "Up or down", "Together"] },
  { id: "hear-chords", sec: "ears", cat: "theory", title: "Chord Ear", icon: "chords", read: "E03", see: ["Chords", "#/fretboard/chords"],
    purpose: "Identify major, minor, triads, sevenths, and progressions by ear.",
    kw: "hear chords chord quality seventh diminished augmented progression numbers ear theory",
    lv: ["Major or minor", "Four triads", "Sevenths", "Any of eight", "Name the changes"] },
  { id: "hear-rhythm", sec: "ears", cat: "theory", title: "Rhythm Dictation", icon: "echo", read: "E04", jam: ["a groove", "#/jam"],
    purpose: "Hear a strummed bar and match it to its written rhythm.",
    kw: "hear rhythm dictation reading counting syncopation ear notation",
    lv: ["Quarters and eighths", "Rests", "Sixteenths", "Off the beat", "Triplets", "Two bars"] },
  { id: "play-back", sec: "ears", cat: "theory", title: "Echo & Play Back", icon: "phrase", read: "E11", jam: ["a groove", "#/jam"],
    purpose: "Hear a short melody and play it back on the neck.",
    kw: "play it back by ear transcribe melody echo",
    lv: ["Two notes", "Three with a start", "Three notes", "Four notes", "Five notes"] },
  { id: "shapes", sec: "scales", cat: "neck", title: "Scale Shapes", icon: "shape", read: "LX-SHAPES", see: ["Boxes", "#/fretboard/boxes"],
    purpose: "Play scale boxes at tempo, rebuild from memory, and link positions.",
    kw: "scale shapes boxes caged positions 3 per string recall doors",
    lv: ["Play along", "Rebuild the box", "Play it from memory", "The doorway", "Out and back", "Out and back, blank", "Another key"] },
  { id: "caged", sec: "scales", cat: "neck", title: "Shape Connections", icon: "caged", read: "LX-CAGED", see: ["Neck", "#/fretboard/shapes?view=shape&grips=1"],
    purpose: "One chord in five places, the scale around it, and where shapes join.",
    kw: "caged connections chord shapes five shapes octave roots position playing",
    lv: ["Five places", "Roots", "Grow the scale", "The join", "Name it anywhere", "One area"] },
  { id: "arpeggios", sec: "scales", cat: "neck", title: "Arpeggio Outlines", icon: "arpeggio", read: "E21", see: ["Neck", "#/fretboard"], jam: ["a progression", "#/jam"],
    purpose: "Outline chord tones note by note in one position.",
    kw: "arpeggios arpeggio chord tones broken seventh maj7 minor outline",
    lv: ["Hear it", "With the route", "Landmarks", "From memory", "By ear", "Carry it"] },
  { id: "changes", sec: "chords", cat: "neck", title: "Chord Changes", icon: "changes", read: "B04", see: ["Chord book", "#/library/chords"], jam: ["a progression", "#/jam"],
    purpose: "Clean grips, shared anchor fingers, and smooth changes in time.",
    kw: "chord changes switching anchor pivot finger transition",
    lv: ["Grip check", "What stays", "One minute", "Strum along", "A loop of four", "Next chord hidden"] },
  { id: "triads", sec: "chords", cat: "neck", title: "Triad Chains", icon: "triad", read: "E19", see: ["Chord book", "#/library/chords"], jam: ["a progression", "#/jam"],
    purpose: "Play chord changes on three strings with minimal finger movement.",
    kw: "triads triad inversions voice leading three strings upper voices common tones",
    lv: ["Hear it", "With the grips", "Held notes", "From memory", "A new loop", "New strings"] },
  { id: "fade-carry", sec: "chords", cat: "neck", title: "Fade & Carry", icon: "fade-carry", read: "N02", see: ["Chords", "#/fretboard/chords"], jam: ["Jam", "#/jam"],
    purpose: "Internalise a progression until you carry the changes without the chart.",
    kw: "fade and carry chart memory remember chords backing drops out",
    lv: ["With the chart", "Names only", "Chart hidden", "You carry it"] },
  { id: "strum", sec: "rhythm", cat: "rhythm", title: "Strum Lab", icon: "strum", read: "B05", jam: ["a groove", "#/jam"],
    purpose: "Strum a pattern with the band, then carry it over drums alone.",
    kw: "strumming pattern rhythm anticipation funk swing subdivision",
    lv: ["Down and up", "The missed strum", "Pushes", "Sixteenths", "Shuffle", "Gears", "Ukulele strokes"] },
  { id: "keep-time", sec: "rhythm", cat: "rhythm", title: "Gap Click", icon: "hold", read: "B02", jam: ["a groove", "#/jam"],
    purpose: "Keep time steady while the click drops out across empty bars.",
    kw: "keep time internal pulse metronome gap backbeat steady tempo rushing dragging",
    lv: ["With the click", "Two and four", "One bar silent", "Two bars silent", "Four bars silent", "Eight bars silent"] },
  { id: "picking", sec: "rhythm", cat: "rhythm", title: "Clean Picking", icon: "picking", read: "E28", jam: ["a groove", "#/jam"],
    purpose: "String crossing, two-hand synchronisation, gallops, and clean barre fretting.",
    kw: "picking alternate string crossing sync gallop barre clean fretting",
    lv: ["String crossing", "Two-hand sync", "Gallop & reverse", "Clean fretting & barre"] },
  { id: "land", sec: "improv", cat: "rhythm", title: "Target the Chord", icon: "target", read: "N16", see: ["Chords", "#/fretboard/chords"], jam: ["a progression", "#/jam"],
    purpose: "Land on a chord tone as each harmony arrives over a loop.",
    kw: "land chord target notes guide tones follow changes improvise solo",
    lv: ["Chord tones lit", "Nothing lit", "Aim for the third", "What stays"] },
  { id: "call-answer", sec: "improv", cat: "rhythm", title: "Call & Answer", icon: "answer", read: "B15", jam: ["Jam", "#/jam"],
    purpose: "Trade musical phrases with an improvising band partner.",
    kw: "call and answer improvise improvisation response phrase trade jam solo",
    lv: ["Free", "Two notes only", "Copy the rhythm", "Land on the root"] },
];
const PX3_BY = Object.fromEntries(PX3.map((x) => [x.id, x]));
const PX3_OLD = {
  "ps.ear-chord": ["hear-chords", 2],
  "ps.ear-changes": ["hear-chords", 5],
  "ps.ear-interval": ["hear-interval", 1],
  "ps.degree-find": ["hear-degree", 1],
  "ps.chord-anatomy": ["build", 1],
  "play.changes": ["changes", 1],
  "play.strum": ["strum", 1],
  "play.time": ["keep-time", 1],
  "play.hear": ["hear-rhythm", 1],
  "play.answer": ["call-answer", 1],
  "from-memory": ["shapes", 3],
};
function ivPx3Old(id, q) {
  const o = PX3_OLD[id];
  if (!o) return null;
  const keep = Object.entries(q || {}).filter(([k]) => k !== "fresh" && !((o[0] === "strum" || id === "from-memory") && k === "level"));
  let lv = o[1];
  if (id === "ps.ear-chord" && !q?.only) lv = 1;
  if (o[0] === "strum") lv = [1, 1, 1, 4, 3, 5][+(q || {}).level || 0] || 1;
  const parts = (lv ? [`level=${lv}`] : []).concat(keep.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/gi, ",")}`));
  return { id: o[0], href: `#/practice/${o[0]}${parts.length ? `?${parts.join("&")}` : ""}` };
}
function ivPX(api) {
  return ivLate("play.js?v=@@HASH:play.js@@", () => !!window.IVPX).then(
    () => window.__ivPX || (window.__ivPX = window.IVPX(Object.assign({}, window.IVHost, { l, be, W, Ne, Be, tt, fe, Ut, et, F, api: api || window.interval.api }))),
  );
}
window.IVPlay = () => ivPX();

// Tools & Practice activities share a directory with Find.
const ivTools = (() => {
  const directory = {
    compare: ["Compare chords", "Hear what moves and what stays", "#/practice/compare", "changes", "switch chords chord changes major minor suspended thirds"],
    routine: ["Major to minor", "Play F, then Fm — 10 min", "#/practice/major-minor", "practice", "routine improvise F Fm minor iv borrowed chord major to minor"],
    fiveFrets: ["Five frets", "Chords and scales across five frets", "#/practice/five-frets", "fretboard", "five frets position pentatonic triad line"],
    neck: ["Note map", "Notes across the neck", "#/fretboard/shapes", "fretboard", "find note scale shapes"],
    book: ["Chord book", "Fingerings and voicings", "#/library/chords", "library", "triads frets grip"],
    intervals: ["Intervals", "Distances between notes", "#/fretboard/intervals", "interval", "ear semitone"],
    keys: ["Circle of fifths", "Keys and their neighbours", "#/fretboard/keys", "fifths-compass", "related key signatures"],
    modes: ["Modes", "Seven colours of a scale", "#/fretboard/modes", "shape", "dorian lydian parallel modes"],
    changes: ["Common tones", "Shared notes on the neck", "#/fretboard/common", "chords", "chord tones changes"],
    pulse: ["Pulse", "Tempo and subdivisions", () => window.IntervalRhythm.open(), "hold", "metronome rhythm click"],
    tune: ["Tune by ear", "Open string reference tones", () => window.IntervalTunerOpen({mode:"ear"}), "tuner", "tuning tuner pitch"],
    jam: ["Jam", "A band in your key", "#/jam?fit=1", "jam", "groove loop backing track"],
  };
  const entries = () => [
    ...PX3.map((x) => ({
      key: "px-" + x.id,
      title: x.title,
      sub: x.purpose,
      icon: x.icon,
      kw: x.kw,
      group: "Practice",
      href: "#/practice/" + x.id,
    })),
    ...Object.entries(directory).map(([key, [title, sub, target, icon, kw]]) =>
      ({key, title, sub, icon, kw, group:["routine", "fiveFrets", "compare"].includes(key) ? "Practice" : "Tools", task:key === "compare" ? "change chords" : key === "tune" || key === "routine" ? key : null,
        ...(typeof target === "string" ? {href:target} : {run:target})})),
  ];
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
    ["E04","Rhythm and metre","hear-rhythm play.hear"],
    ["E28","Picking","picking"], ["E03","Chords","ps.root-bass"],
    ["E02","Scale degrees","degree"], ["ML10","Transposition","ps.transpose"], ["LX-CAGED","CAGED","caged"],
  ].flatMap(([id,label,names]) => names.split(" ").map(name => [name,{label,href:"#/library/"+id}])));
  function destination(href) {
    const [path,search] = String(href).split("?");
    const id = path.replace(/^#\/(?:practice|tools)\/?(?:exercises\/|area\/)?/,"");
    if (id === "compare") {
      if (search) {
        const c = compare(Object.fromEntries(new URLSearchParams(search)));
        return {label:c.label, href:c.href};
      }
      return {label:"Compare chords", href:"#/practice/compare"};
    }
    if (id === "major-minor" || id === "five-frets") {
      const labels = { "major-minor": "Major to minor", "five-frets": "Five frets" };
      return { label: labels[id], href: `#/practice/${id}${search ? "?" + search : ""}` };
    }
    if (id === "parallel-modes") return { label: "Modes", href: "#/fretboard/modes" };
    if (PX3_BY[id]) return { label: PX3_BY[id].title, href: `#/practice/${id}${search ? "?" + search : ""}` };
    const oldPx = ivPx3Old(id, search ? Object.fromEntries(new URLSearchParams(search)) : {});
    if (oldPx) return { label: PX3_BY[oldPx.id].title, href: oldPx.href };
    if (/^lens\.E(0[1-9]|1[0-6])$/.test(id)) return {label:"Guide · " + id.slice(5), href:"#/library/" + id.slice(5)};
    if (reading.has(id)) return reading.get(id);
    const key = legacy.get(id) || id;
    const item = Object.hasOwn(directory,key) && directory[key];
    return item && typeof item[2] === "string" ? {label:item[0],href:item[2]} : {label:"Practice",href:"#/practice"};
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
  return {entries, roots, qualities, compare, compareHere, destination, grip};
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
    (menu.querySelector(".is-on") || menu.querySelector("button:not([disabled])"))?.focus({ preventScroll: !0 });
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
let __ivListenSrc = "mic";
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
  __ivListenSrc = mode === "midi" ? "midi" : "mic";
  if (window.IntervalFretboardState) window.IntervalFretboardState.set({ listenSrc: __ivListenSrc });
  if (!window.IntervalListen) {
    await ivLate("listen-worklet.js?v=@@HASH:listen-worklet.js@@", () => !!window.IntervalListen).catch(() => {});
  }
  if (!window.IntervalListen || request !== inputRequest || document.hidden) return !1;
  const ctx = window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx;
  const ok = window.IntervalListen.connect
    ? await window.IntervalListen.connect(__ivListenSrc, ctx, fn)
    : __ivListenSrc === "midi"
      ? await window.IntervalListen.startMidi(fn)
      : await window.IntervalListen.startMic(ctx, fn, "listen-worklet.js?v=@@HASH:listen-worklet.js@@");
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
  const src = forceMode || (window.IntervalFretboardState ? window.IntervalFretboardState.get().listenSrc : null) || __ivListenSrc || "mic";
  return (window.IVPAT && window.IVPAT.connectLiveInput ? window.IVPAT.connectLiveInput(src) : ivConnectLiveInput(src));
}
if (typeof window !== "undefined") {
  if (!window.IVPAT) window.IVPAT = { connectLiveInput: (m, fn) => ivConnectLiveInput(m, fn) };
  window.addEventListener("hashchange", ivStopLiveListen);
  window.addEventListener("pagehide", ivStopLiveListen);
  document.addEventListener("visibilitychange", () => { if (document.hidden) ivStopLiveListen(); });
  window.addEventListener("iv:listen-readout", (ev) => {
    __ivListenReadout = (ev && ev.detail && ev.detail.text) || "";
    const show = !!(__ivListenReadout || ivLiveListenActive());
    document.querySelectorAll('[data-k="dock-listen-status"]').forEach((el) => {
      el.hidden = !show;
      el.textContent = __ivListenReadout || (ivLiveListenActive() ? "Listening…" : "");
    });
  });
  window.addEventListener("iv:listen", (ev) => {
    if (ev && ev.detail && ev.detail.type === "state") {
      const show = !!(__ivListenReadout || ivLiveListenActive());
      document.querySelectorAll('[data-k="dock-listen-status"]').forEach((el) => {
        el.hidden = !show;
        el.textContent = __ivListenReadout || (ivLiveListenActive() ? "Listening…" : "");
      });
      try { window.dispatchEvent(new CustomEvent("iv:fb-state")); } catch {}
      try { window.dispatchEvent(new CustomEvent("iv:paint-transport")); } catch {}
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
  const st = window.IntervalListen && window.IntervalListen.getState ? window.IntervalListen.getState() : null;
  const src = (st && st.mode) || (window.IntervalFretboardState ? window.IntervalFretboardState.get().listenSrc : null) || __ivListenSrc || "mic";
  const btn = W({
    k: "dock-listen",
    label: live ? "Stop listening" : "Listen",
    icon: src === "midi" ? "listen-midi" : "listen",
    kind: "is-quiet is-small iv-dock-listen-btn" + (live ? " is-on" : ""),
    pressed: live,
    title: live
      ? `Listening through ${src === "midi" ? "MIDI" : "the microphone"}. Tap to stop`
      : `Listen to your instrument through ${src === "midi" ? "MIDI" : "the microphone"}. Settings, Playing & input, changes the input`,
    onClick: () => ivToggleLiveListen(),
  });
  btn.setAttribute("aria-label",(live ? "Stop listening on " : "Listen through ") + (src === "midi" ? "MIDI" : "the microphone"));
  // 12 Dec 2026: Mic or MIDI is true of the whole app, so Settings owns it (Playing & input); the key beside Listen went
  const rd = live
    ? l("span", { class: "iv-dock-listen-readout", "data-k": "dock-listen-status", "aria-live": "polite" }, __ivListenReadout || "Listening…")
    : null;
  return [btn, rd].filter(Boolean);
}
// the three things Settings owns for every neck and every Listen: which input, which string is drawn on top, the B-string hairline
function ivNeckPrefs() {
  let d = { listenSrc: "mic", stringOrder: "tab", warpLine: !0 },
    s = null;
  try {
    s = window.IntervalFretboardState ? window.IntervalFretboardState.get() : IntervalStore.getJSON("interval.fb.v1", null);
  } catch {}
  if (s && typeof s === "object") for (let k of Object.keys(d)) s[k] != null && (d[k] = s[k]);
  window.IntervalFretboardState || (d.listenSrc = __ivListenSrc === "midi" ? "midi" : d.listenSrc);
  return d;
}
function ivSetNeckPrefs(patch, then) {
  let go = () => {
    window.IntervalFretboardState.set(patch);
    if (patch.listenSrc) {
      __ivListenSrc = patch.listenSrc;
      if (ivLiveListenActive()) ivToggleLiveListen(patch.listenSrc);
      else try { window.dispatchEvent(new CustomEvent("iv:paint-transport")); } catch {}
    }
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
   What moved: overlays live in Show only, box systems and their outlines in Box display only, Mic or MIDI in Settings
   only (12 Dec), the Listen key stays on the bar. On a wide screen Measure and Compare are keys on the bar (people use
   visible tools about twice as often as hidden ones, NN/g); on a phone they sit first in Tools, and either one shows
   as a key on the bar while it is on, so a mode that changes what a tap does is never on out of sight. */
var IV_SCALE_WORDS = { major: "major", minor: "minor", dorian: "Dorian", mixolydian: "Mixolydian", lydian: "Lydian", phrygian: "Phrygian", locrian: "Locrian", majorPentatonic: "major pentatonic", minorPentatonic: "minor pentatonic", harmonicMinor: "harmonic minor", melodicMinor: "melodic minor" };
var IV_PARALLEL = { major: "minor", minor: "major", dorian: "major", mixolydian: "minor", lydian: "minor", phrygian: "major", locrian: "major", majorPentatonic: "minorPentatonic", minorPentatonic: "majorPentatonic", harmonicMinor: "major", melodicMinor: "major" };
function ivNeckBar({ k = "nb", view, show, labels, chord, more, extra }) {
  const isFb = k !== "jg-nb",
    // the place's own necks (Neck, Boxes, Chords) carry the fretboard's tools; Intervals and the hosted lenses carry
    // only their own options, Focus, and the Listen key
    isPlace = k === "at-nb" || k === "fb-nb";
  if (isFb || IntervalStore.get("interval.fb.v1")) ivEnsureFb();
  let viewCtrl = view && view.options && view.options.length === 2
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
      { sep: "Explore", cls: "is-narrow" },
      { value: "fb-calliper", label: "Measure two notes", hint: measureHint, checked: calliperOn, cls: "is-narrow", action: toggleCalliper },
      { value: "fb-compare", label: compareOn ? `Comparing with ${compareWords}` : `Compare with ${compareWords}`, hint: compareOn ? `Untick to go back to ${baseWords}` : "The same home note in the other mood", checked: compareOn, cls: "is-narrow", action: flipCompare },
    );
  // the page's own options, then the two that are true of every neck view
  const isPhone = typeof window !== "undefined" && window.innerWidth <= 640;
  const viewItems = [
    ...own,
    ...(isFb && afterGroup ? [{ sep: "This view" }] : []),
    ...(isFb ? [{ value: "fb-zen", label: "Focus mode", hint: "Only the neck. Esc brings the page back", checked: !!fbSt.zen, action: () => setFb({ zen: !fbSt.zen }) }] : []),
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
          const rid = /\/chords|\/common|\/guide/.test(hh) ? "E19" : /\/modes/.test(hh) ? "LX-MODES" : /\/keys/.test(hh) ? "E07" : "LX-SHAPES";
          location.hash = (`#/library/${rid}?from=fretboard` + ivFbSnapParam()).slice(1);
        },
      },
      { sep: "Share" },
      { value: "fb-copy-link", label: "Copy a link", hint: "Opens this neck exactly: key, tuning and what it shows", action: () => ivEnsureFbExport((ex) => ex && ex.copySnapshotLink(window.interval)) },
      { value: "fb-export-svg", label: "Save as a picture", hint: "An SVG file that stays sharp at any size", action: () => ivEnsureFbExport((ex) => ex && ex.exportFolioSvg(window.interval)) },
      { value: "fb-print-svg", label: "Print a study sheet", action: () => ivEnsureFbExport((ex) => ex && ex.printFolioSheet()) },
    );
  }
  // Explore as keys: shown on a wide screen; on a phone only while on (CSS: .iv-nbkey.is-wide)
  const keys = isPlace
    ? [
        W({ k: `${k}-key:fb-calliper`, label: calliperOn ? "Measuring" : "Measure", icon: "calliper", kind: `is-quiet is-small iv-nbkey is-wide${calliperOn ? " is-on" : ""}`, pressed: calliperOn, title: calliperOn ? "Measuring: tap two notes. Tap here to stop" : measureHint, onClick: toggleCalliper }),
        W({ k: `${k}-key:fb-compare`, label: compareOn ? "Comparing" : "Compare", kind: `is-quiet is-small iv-nbkey is-wide iv-fb-compare-btn${compareOn ? " is-on" : ""}`, pressed: compareOn, title: compareHint, onClick: flipCompare }),
      ]
    : [];
  // the scale's name follows Comparing on a wide bar; a phone already reads it on the key chip above the neck
  compareOn && keys[1] && keys[1].querySelector(".iv-btn-t")?.append(l("span", { class: "iv-nbkey-x" }, ` · ${compareWords}`));
  const lisBtn = isFb
    ? W({
        k: `${k}-listen`,
        label: ivLiveListenActive() ? "Listening" : "Listen",
        icon: ((window.IntervalFretboardState ? window.IntervalFretboardState.get().listenSrc : __ivListenSrc) === "midi") ? "listen-midi" : "listen",
        kind: "is-quiet is-small iv-fb-calliper-btn iv-dock-listen-btn" + (ivLiveListenActive() ? " is-on" : ""),
        pressed: ivLiveListenActive(),
        title: "Play your instrument and the neck lights what it hears. Settings, Playing & input, chooses the microphone or MIDI",
        onClick: () => ivToggleLiveListen(),
      })
    : null;
  const lisRead = isFb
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
    l("span", { class: "iv-st-ico" }, Be("pin")),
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
      host.childElementCount || host.append(l("p", { class: "iv-missing" }, "Opening the slide rule\u2026"));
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
const PX3_DAILY = (() => {
  const STORE = "interval.practice.v3";
  let cache = null, saveErr = !1;
  const dayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const fresh = () => ({ x: {}, today: null, listen: { on: !1, lat: 0, wait: !1 }, courses: {}, recentAttempts: [] });
  const memory = () => {
    if (cache) return cache;
    let m = null;
    try { m = JSON.parse(IntervalStore.get(STORE) || "null"); } catch {}
    if (!m || typeof m !== "object") m = fresh();
    m.x = m.x && typeof m.x === "object" ? m.x : {};
    m.listen = Object.assign({ on: !1, lat: 0, wait: !1 }, m.listen || {});
    m.courses = m.courses && typeof m.courses === "object" ? m.courses : {};
    return (cache = m);
  };
  addEventListener("storage", (ev) => { if (ev.key === STORE || ev.key === null) cache = null; });
  const save = (m) => {
    cache = m;
    const ok = IntervalStore.setJSON ? IntervalStore.setJSON(STORE, m) : (IntervalStore.set(STORE, JSON.stringify(m)), !0);
    saveErr = !ok;
    return ok;
  };
  const suggested = (id) => {
    const ex = PX3_BY[id];
    if (!ex) return 1;
    const r = memory().x[id];
    if (!r || !r.L) return 1;
    for (let i = 1; i <= ex.lv.length; i++) {
      const L = r.L[i];
      if (!L || !L.last || !L.last[1] || L.last[0] / L.last[1] < 0.75) return i;
    }
    return Math.min(ex.lv.length, Math.max(1, r.lv || 1));
  };
  const plan = () => {
    const m = memory(), d = dayKey();
    if (m.today && m.today.d === d && Array.isArray(m.today.q) && m.today.q.length) return m.today;
    const picks = ["find-note", "hear-interval", "changes"].filter((id) => PX3_BY[id]);
    m.today = { d, q: picks.map((ex) => ({ ex, lv: suggested(ex), done: !1 })) };
    save(m);
    return m.today;
  };
  const todaySet = () => {
    const t = plan();
    const rows = t.q.map((b) => {
      const ex = PX3_BY[b.ex];
      return Object.assign({}, b, { title: ex ? ex.title : b.ex, href: `#/practice/${b.ex}?level=${b.lv}&today=1` });
    });
    const nextRow = rows.find((b) => !b.done);
    const done = rows.filter((b) => b.done).length;
    return { rows, done, total: rows.length, next: nextRow ? nextRow.href : null, summary: `${done} of ${rows.length} done` };
  };
  const instrumentKey = () => {
    try {
      const c = window.interval?.context?.get?.() || {};
      return `${c.instrument || "guitar"}:${c.tuning || "standard"}:${c.capo || 0}`;
    } catch { return "guitar:standard:0"; }
  };
  const objective = () => !1;
  const submit = (m, rec) => {
    save(m);
    try { window.IVSRS?.record?.(rec.id, rec.lv, rec.sc, rec.meta); } catch {}
  };
  const warning = () =>
    saveErr ? l("p", { class: "iv-note", role: "status" }, "Couldn\u2019t save practice progress in this browser.") : null;
  return { dayKey, memory, save, suggested, plan, todaySet, instrumentKey, objective, submit, warning };
})();
const PRACTICE_CATS = [
  { value: "all", label: "All", title: "Every theory, ear, fretboard, chord, and playing practice activity" },
  { value: "theory", label: "Theory & Ear", title: "Note naming, scale/chord formulas, ear training, and chord comparisons" },
  { value: "neck", label: "Neck & Chords", title: "Scale shapes, arpeggios, chord changes, triads, and guided chord sessions" },
  { value: "rhythm", label: "Rhythm & Improv", title: "Strumming, gap click, clean picking, targeting chord tones, and call & answer" },
];
const PRACTICE_SESSIONS = [
  { id: "major-minor", cat: "neck", title: "Major to minor", icon: "practice", href: "#/practice/major-minor",
    purpose: "Play F, then Fm over a band groove — hear and feel the third drop.", meta: "10 min · With band" },
  { id: "five-frets", cat: "neck", title: "Five frets", icon: "fretboard", href: "#/practice/five-frets",
    purpose: "Triad lines and shifting pentatonic scales inside one five-fret window.", meta: "With band" },
  { id: "compare", cat: "theory", title: "Compare chords", icon: "changes", href: "#/practice/compare",
    purpose: "Hear and see which voices stay put and which move between any two chords.", meta: "Interactive" },
];
var Qi = {
  id: "practice", title: "Practice", icon: "practice",
  mount(host, api) {
    this.host = host;
    this.api = api;
    this.view = l("div", { class: "iv-page iv-practice" });
    this.host.appendChild(this.view);
    this.activeCat = "all";
    this.activeId = null;
    api.context.subscribe((ev) => {
      if (ev?.kind === "prefs" && ev.keys && !ev.keys.some((k) => k === "spacing" || k === "text")) return;
      if (this.host.hidden) return;
      if (this.lnWant) {
        ivLens((i) => { if (this.lnWant) i.route(this.view, this.lnWant, Object.assign({}, this.lnQ, { fresh: 1 }), this.api); });
      } else if (this.p3Want) {
        this.p3?.context?.();
      }
    });
  },
  get pair() { return this.tool?.pair; },
  pxBoot() {
    this.pxFail = !1;
    ivPX(this.api).then(
      (X) => {
        if (this.pxOn) return;
        Object.assign(this, X);
        this.pxOn = !0;
      },
      (e) => { console.warn("Interval practice: play.js did not load or start", e); this.pxFail = !0; },
    );
  },
  pxWaiting(id, failed, retry) {
    const areaSec = id && id.startsWith("area:") ? PX3_SECS.find((s) => s.id === id.slice(5)) : null;
    const x = PX3_BY[id];
    const title = areaSec ? areaSec.title : x ? x.title : "Practice";
    const sec = areaSec || (x && PX3_SECS.find((s) => s.id === x.sec));
    if (this.view.parentNode !== this.host) this.host.replaceChildren(this.view);
    be(
      this.view,
      l("header", { class: "iv-x3-head" },
        W({ k: "pr-back", label: "Practice", icon: "back", kind: "is-quiet is-small", href: "#/practice" }),
        l("div", { class: "iv-x3-title" },
          l("span", { class: "iv-kicker" }, sec ? sec.title : "Practice"),
          l("h2", { class: "iv-h" }, title))),
      l("p", { class: "iv-note iv-pr-wait", role: "status" }, failed ? "This activity didn\u2019t load. Check the connection and try again." : "Opening\u2026"),
      failed ? l("div", { class: "iv-row iv-pr-wait-k" },
        W({ k: "pr-retry", label: "Try again", kind: "is-primary", onClick: retry || (() => this.p3Go(id, {})) })) : null,
    );
  },
  prRow(href, k, icon, title, purpose, small) {
    return l("li", null,
      l("a", { class: "iv-pr-drill", href, "data-k": k },
        Be(icon),
        l("span", { class: "iv-pr-drill-t" },
          l("strong", null, title),
          l("span", null, purpose),
          small ? l("small", null, small) : null),
        Be("arrow")));
  },
  lnGo(n, e) {
    this.lnQ = e || {};
    ivLens(
      (i) => { if (this.lnWant === n) i.route(this.view, n, e, this.api); },
      () => { if (this.lnWant === n) this.pxWaiting(n, !0); },
    );
  },
  p3Go(id, e) {
    const go = () => {
      if (this.p3Want !== id) return;
      if (this.view.parentNode !== this.host) this.host.replaceChildren(this.view);
      try {
        this.p3 || (this.p3 = window.IVPR3(
          Object.assign({}, window.IVHost, {
            l, be, W, Ne, Be, tt, fe, Ut, et, F,
            api: this.api, place: this, daily: PX3_DAILY,
            REG: { list: PX3, byId: PX3_BY, secs: PX3_SECS },
            B, Je, ivLens, ivLate, handoff: ivHandoff,
          }),
        ));
      } catch (err) {
        console.warn("Interval practice failed to start", err);
        return this.pxWaiting(id, !0);
      }
      id === "today" ? this.p3.today() : id.startsWith("area:") ? this.p3.openArea(this.view, id.slice(5), e) : this.p3.open(this.view, id, e);
    };
    window.IVPR3 ? go() : (this.pxWaiting(id, !1), ivLate("practice.js?v=@@HASH:practice.js@@", () => !!window.IVPR3).then(go, () => this.p3Want === id && this.pxWaiting(id, !0)));
  },
  stopActive() {
    this.visit = {};
    this.endStudy?.();
    this.endStudy = null;
    this.studyCtrl = null;
    this.tool?.deactivate?.();
    this.pxStop?.();
    if (this.lnWant) { this.lnWant = null; window.IVLENS?.__i?.stop?.(this.api); }
    if (this.p3Want) { this.p3Want = null; this.p3?.close?.(); }
    this.view.classList.remove("px-on", "iv-x3");
    this.api?.setTransportProvider?.("practice", null);
  },
  deactivate() {
    this.stopActive();
  },
  primary() {
    if (this.activeId === "compare") this.tool?.primary?.();
    else this.studyCtrl?.primary?.();
  },
  renderNav(cat) {
    if (this._navCat === cat && this._navEl?.isConnected) return;
    this._navCat = cat;
    this._navEl = l("div", { class: "iv-fb-nav iv-pr-nav" },
      ivIndexTabs({
        k: "pr-tab",
        label: "Practice",
        size: "is-tabs",
        value: cat,
        options: PRACTICE_CATS,
        onChange: (v) => {
          location.hash = v === "all" ? "#/practice" : `#/practice?cat=${v}`;
        },
      }),
    );
    this.api.setLocalNav("practice", this._navEl);
  },
  renderHome(cat = "all") {
    this.activeCat = cat;
    this.activeId = null;
    if (this.view.parentNode !== this.host) this.host.replaceChildren(this.view);
    this.view.className = "iv-page iv-practice";
    const row = (item) =>
      l("li", null,
        l("a", { class: "iv-pr-row", href: item.href, "data-k": "pr-" + item.id },
          l("span", { class: "iv-pr-row-ico", "aria-hidden": "true" }, Be(item.icon)),
          l("span", { class: "iv-pr-row-body" },
            l("strong", null, item.title),
            l("span", null, item.purpose)),
          l("span", { class: "iv-pr-row-meta" }, item.meta)));
    const pxItem = (x) => ({
      id: x.id, title: x.title, icon: x.icon, href: "#/practice/" + x.id,
      purpose: x.purpose, meta: `${x.lv.length} levels`,
    });
    const groups = [
      { id: "theory", cat: "theory", title: "Theory & Fretboard", items: [
        ...PX3.filter((x) => x.sec === "geo").map(pxItem),
        PRACTICE_SESSIONS.find((s) => s.id === "compare"),
      ] },
      { id: "ears", cat: "theory", title: "Ear Training", items: PX3.filter((x) => x.sec === "ears").map(pxItem) },
      { id: "sessions", cat: "neck", title: "Guided Sessions", items: PRACTICE_SESSIONS.filter((s) => s.cat === "neck") },
      { id: "chords", cat: "neck", title: "Chords & Voice Leading", items: PX3.filter((x) => x.sec === "chords").map(pxItem) },
      { id: "scales", cat: "neck", title: "Scales & Arpeggios", items: PX3.filter((x) => x.sec === "scales").map(pxItem) },
      { id: "rhythm", cat: "rhythm", title: "Rhythm & Picking", items: PX3.filter((x) => x.sec === "rhythm").map(pxItem) },
      { id: "improv", cat: "rhythm", title: "Improvisation", items: PX3.filter((x) => x.sec === "improv").map(pxItem) },
    ].filter((g) => cat === "all" || g.cat === cat);
    be(this.view,
      l("div", { class: "iv-pr-hub" },
        groups.map((g) =>
          l("section", { class: "iv-pr-group", "aria-labelledby": `pr-g-${g.id}` },
            l("header", { class: "iv-pr-group-h" },
              l("h2", { class: "iv-h", id: `pr-g-${g.id}` }, g.title),
              l("span", { class: "iv-pr-group-n" }, String(g.items.length))),
            l("ul", { class: "iv-pr-list" }, g.items.map(row))))));
    if (!this.api.restoreLibrary(this.host)) document.getElementById("iv-main").scrollTop = 0;
  },
  route(path, query) {
    query = query || {};
    let n = path[0] || "";
    this.api.setTitle("practice", "Practice");
    if (n === "parallel-modes") {
      location.replace("#/fretboard/modes");
      return;
    }
    const oldPx = n && ivPx3Old(n, query);
    if (oldPx) {
      history.replaceState(history.state, "", oldPx.href);
      query = Object.fromEntries(new URLSearchParams(oldPx.href.split("?")[1] || ""));
      n = oldPx.id;
    }
    if (n === "lens.atlas.go") {
      n = "shapes";
      query = Object.assign({}, query, { level: "2", sub: "go" });
      history.replaceState(history.state, "", "#/practice/shapes?level=2&sub=go");
    }
    // Practice hub (All / Theory & Ear / Neck & Chords / Rhythm & Improv)
    if (!n) {
      const cat = PRACTICE_CATS.some((c) => c.value === query.cat) ? query.cat : "all";
      this.stopActive();
      this.renderNav(cat);
      this.renderHome(cat);
      return;
    }
    const catFor = (id) => {
      if (id === "compare") return "theory";
      if (id === "major-minor" || id === "five-frets") return "neck";
      if (PX3_BY[id]) return PX3_BY[id].cat;
      return "all";
    };
    this.renderNav(catFor(n));
    this.stopActive();
    this.activeId = n;
    const visit = this.visit = {};
    const current = () => visit === this.visit && !this.host.hidden && location.hash.startsWith("#/practice");

    // 1. Guided band sessions (practice-session.js)
    if (n === "major-minor" || n === "five-frets") {
      if (this.view.parentNode !== this.host) this.host.replaceChildren(this.view);
      this.view.className = "iv-page iv-practice";
      be(this.view, l("div", { class: "iv-lx-wait", "aria-busy": "true" }));
      const studyQuery = n === "five-frets" ? { ...query, step: "position" } : query;
      ivStudyLoad().then((study) => {
        if (!current()) return;
        this.view.replaceChildren();
        const mounted = study.mount(this.view, this.api, studyQuery);
        if (typeof mounted === "function") {
          this.endStudy = mounted;
          this.studyCtrl = null;
        } else if (mounted) {
          this.endStudy = mounted.unmount;
          this.studyCtrl = mounted;
        }
        if (!this.api.restoreLibrary(this.host)) document.getElementById("iv-main").scrollTop = 0;
      }, () => {
        if (current()) be(this.view, l("p", { role: "alert" }, "Practice couldn\u2019t load."),
          W({ label: "Try again", onClick: () => this.route(path, query) }));
      });
      return;
    }

    // 2. Compare chords (compare.js)
    if (n === "compare") {
      if (this.tool) {
        if (!this.host.querySelector(".iv-cmp")) this.host.replaceChildren(this.tool.view);
        return this.tool.route(path, query);
      }
      be(this.host, l("div", { class: "iv-lx-wait", "aria-busy": "true" }));
      ivLate("compare.js?v=@@HASH:compare.js@@", () => !!window.IVCompare).then(() => {
        if (!current()) return;
        this.tool = window.IVCompare({ l, ne, be, W, Be, F, pt, ivMenu, ivPinButton, ivTools });
        this.host.replaceChildren();
        this.tool.mount(this.host, this.api);
        this.tool.route(path, query);
        this.api.setTitle("practice", "Practice");
      }, () => {
        if (current()) be(this.host, l("p", { role: "alert" }, "Practice couldn\u2019t load."),
          W({ label: "Try again", onClick: () => this.route(path, query) }));
      });
      return;
    }

    // 3. Practice v3 exercises (practice.js + play.js + lenses.js)
    if (n === "area" && path[1]) {
      const aid = PX3_AREA_ALIAS[path[1]] || path[1];
      if (PX3_SECS.some((s) => s.id === aid)) {
        this.p3Want = "area:" + aid;
        this.p3Go(this.p3Want, query);
        return;
      }
    }
    if (/^lens\./.test(n)) {
      if (this.view.parentNode !== this.host) this.host.replaceChildren(this.view);
      this.lnWant = n;
      window.IVLENS?.__i || this.pxWaiting(n, !1);
      this.lnGo(n, query);
      return;
    }
    if (PX3_BY[n] || n === "today") {
      this.p3Want = n;
      this.p3Go(n, query);
      return;
    }
    // Fallback to clean hub
    this.renderNav("all");
    this.renderHome("all");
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
    preview: !0,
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
