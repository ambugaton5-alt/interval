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
      Object.assign(this, window.IVLX(Object.assign({}, window.IVHost, { l, be, W, Ne, Be, wl, ls })));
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
    clearTimeout(this._scrollT);
    const loadGen = (this._loadGen = (this._loadGen || 0) + 1);
    this._lr = [t, e];
    // shelf v3: the tab this page belongs to is lit in the header (Lessons · Reference · Chords · Terms)
    this.s3Nav && this.s3Nav(t, e);
    // terms v1: Library › Terms (#/library/terms) belongs to the term hook
    if (window.IVTermsRoute && window.IVTermsRoute(this, t, e)) return;
    if (window.IVCHHook && window.IVCHHook(this, t, e)) return;
    let n = t[0],
      o = document.getElementById("iv-main");
    if (n && this.byId.has(n) && !this.byId.get(n).blocks && window.ivContentText) {
      /* content text v1: the body arrives with content-text.json; hold the page on a quiet line until it does */
      const want = location.hash;
      this.current = null;
      be(this.view, l("div", { class: "iv-lx-wait", role: "status" }, l("p", { class: "iv-note" }, `Opening “${this.byId.get(n).title}”…`)));
      window.ivContentText().then(
        () => this._loadGen === loadGen && location.hash === want && this.route(t, e),
        () => this._loadGen === loadGen && location.hash === want && be(this.view, l("div", { class: "iv-lx-wait", role: "alert" }, l("p", { class: "iv-note" }, "This lesson couldn’t load. Check your connection, then try again."), W({ k: "lib-retry", label: "Try again", kind: "is-small", onClick: () => this.route(t, e) }))),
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
    } else if (this.s3Route) {
      // shelf v3: the four tabs, each keeping its own place (lib2.js, dev/src/library/)
      this.s3Route(t, e || {});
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
        lesson: n ? `${n.title} \xB7 ${o + 1} of ${n.items.length}` : "Lesson",
        reference: `Reference \xB7 ${t.topic}`,
        song: "Learning songs",
        study: "Study",
        question: `A question about ${this.byId.get(t.parent || (String(t.id).includes(".") ? String(t.id).split(".")[0] : null))?.title ?? "this topic"}`,
      }[t.kind],
      r = t.blocks.map((f) => this.block(f, t));
    this.linkVariants(t, r);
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
                      l("span", { class: "iv-kicker" }, `Next \xB7 ${o + 2} of ${n.items.length}`),
                      l("strong", null, i.title),
                    )
                  : l(
                      "span",
                      { class: "iv-note" },
                      "That\u2019s the whole path. The reference shelf goes deeper on every topic here.",
                    ),
              )
            : this.lxShelfNav
              ? this.lxShelfNav(t)
              : null,
          d.length
            ? l(
                "aside",
                { class: "iv-related" },
                l("div", { class: "iv-label" }, "Read next"),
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
      case "table":
        return l(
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
        // reading tools v1: the tool itself, in the lesson (readtools.js, on demand; dev/design/READING_TOOLS.md)
        if (window.ivReadingTool) return window.ivReadingTool(t, this.api, e);
        let slot = l("div", { class: "iv-fig iv-tool-slot", "aria-busy": "true" }, l("p", { class: "iv-missing" }, "Opening the tool\u2026"));
        ivLate("readtools.js?v=@@HASH:readtools.js@@", () => !!window.ivReadingTool).then(
          () => {
            let n = window.ivReadingTool(t, this.api, e);
            slot.isConnected !== !1 && (n ? slot.replaceWith(n) : slot.remove());
          },
          () => slot.replaceChildren(l("p", { class: "iv-missing" }, "This tool didn\u2019t load. Check your connection, then open the lesson again.")),
        );
        return slot;
      }
      case "check": {
        /* lab on demand v1: a check is plain details; it never waits for lab.js.
           A03: opening a check logs a non-scoring reveal in interval.srs.v1 without awarding right answers, streak, or advancing review dueAt. */
        const det = l("details", { class: "iv-check" }, l("summary", null, t.label || "Check your answer"), l("div", { html: t.html }));
        det.addEventListener("toggle", () => {
          if (det.open && e && e.id && window.IVSRS) {
            if (window.IVSRS.recordReadingReveal) window.IVSRS.recordReadingReveal(e.id);
          }
        });
        return det;
      }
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
/* practice v3 (1 Dec 2026; canon dev/design/NAVIGATION.md, Practice). The menu lives here, in the shell, so it shows before any
   script arrives: each exercise a ladder of levels (names here; what each level does is in practice.js, LV). Old drill
   addresses still open: PX3_OLD redirects them to their exercise and level. The record is interval.practice.v3 (written
   by practice.js; the home only reads it).
   practice next v1 (6 Dec 2026, Owner's "What should I practise on the guitar today?" review and its design doc): six
   sections named the way a player says what they want to work on, from knowing the neck to playing with the band.
   Scales and chords get homes of their own; Hear the rhythm joins the other listening exercises; From memory retires
   into Shape memory's recall levels (its address lands on level 3); Shape memory is Scale shapes; Arpeggios is new.
   `kw` carries the names a teacher would search for and the words a player would use for the problem. */
var PX3_SECS = [
    { id: "geo", icon: "area-geo", title: "Fretboard Geography", lede: "Map every note, landmark, and interval across the neck.", course: "The Unmapped Neck \u2192 Instant Landmarks", steps: 8, bridges: [["Unfolding Scale", "#/library/LX-SHAPES?lab=fold"], ["Message in a Bottle", "#/library/BTS-MIAB"], ["Interval Calliper", "#/fretboard/intervals?calliper=1"]] },
    { id: "scales", icon: "area-scales", title: "Scales, Shapes & Modes", lede: "Connect boxes, 3NPS lanes, arpeggios, and modal colours.", course: "Breaking Out of Box 1", steps: 10, bridges: [["Mode Rule", "#/fretboard/modes"]] },
    { id: "chords", icon: "area-chords", title: "Chords & Voice Leading", lede: "Clean open grips, 3-string triads, and progressive chart memory.", course: "Open Grips to Effortless Voice Leading", steps: 10, bridges: [["Creep: Inside 4 Chords", "#/library/BTS-CREEP"], ["Chord X-Ray", "#/fretboard/chords"]] },
    { id: "rhythm", icon: "area-rhythm", title: "Rhythm, Groove & Picking", lede: "Lock your right hand to the backbeat, gap click, and clean picking.", course: "Internalizing the Pocket", steps: 9, bridges: [["Everlong (Drop D)", "#/library/BTS-EVERLONG"], ["Pocket Grid", "#/jam"]] },
    { id: "ears", icon: "area-ears", title: "Functional Ear Training", lede: "Feel tonal gravity toward home, recognise chords, and echo phrases.", course: "From Guessing to Hearing Home", steps: 10, bridges: [["Creep: Two Small Changes", "#/library/BTS-CREEP?s=ch2-two-changes"]] },
    { id: "improv", icon: "area-improv", title: "Improvisation & Changes", lede: "Target chord tones on the beat and trade phrases with the band.", course: "Playing the Changes Like a Musician", steps: 8, bridges: [["Creep: Target Notes", "#/library/BTS-CREEP?s=ch6-note-job"], ["Progression X-Ray", "#/fretboard/chords"], ["Jam Studio", "#/jam"]] },
  ],
  PX3_AREA_ALIAS = { neck: "geo", time: "rhythm", lang: "improv" },
  PX3 = [
    { id: "find-note", sec: "geo", title: "Note Finder", icon: "spot", read: "B11R", see: ["the whole neck", "#/fretboard/shapes?box=all"],
      purpose: "Name and find any note from landmarks you already know.",
      kw: "find the note fretboard notes memorise memorize unison landmarks i don't know on neck lost above fret 5",
      lv: ["Name the note", "One string", "Find every note", "Same pitch", "Octaves", "Against the clock"] },
    { id: "build", sec: "geo", title: "Formula Builder", icon: "build", read: "N07", see: ["the scale on the Neck", "#/fretboard"],
      purpose: "Build scales and chords from their formulas, then play them anywhere.",
      kw: "build it scale triad seventh pentatonic formula theory which notes are in",
      lv: ["Spell it", "One string", "One position", "From any note", "Find a degree", "Anywhere"] },
    { id: "shapes", sec: "scales", title: "Scale Shapes", icon: "shape", read: "LX-SHAPES", see: ["every box, in Boxes", "#/fretboard/boxes"],
      purpose: "Play scale shapes at your tempo, rebuild them from memory, then find the doors between them.",
      kw: "play along tempo sequences threes fours shape boxes caged fdcag positions 3 per string connect neighbour bridge recall i forget stuck in one scales",
      lv: ["Play along", "Rebuild the box", "Play it from memory", "The doorway", "Out and back", "Out and back, blank", "Another key"] },
    { id: "caged", sec: "scales", title: "Shape Connections", icon: "caged", read: "LX-CAGED", see: ["the shapes on the Neck", "#/fretboard/shapes?view=shape&grips=1"],
      purpose: "One chord in five places, the scale grown out of each shape, and the doors between them.",
      kw: "caged fdcag connections system chord shapes five shapes map fretboard connect positions octave roots barre e shape a shape c shape g shape d shape f shape grow the scale position playing progression",
      lv: ["Five places", "Roots", "Grow the scale", "The join", "Name it anywhere", "One area"] },
    { id: "arpeggios", sec: "scales", title: "Arpeggio Outlines", icon: "arpeggio", read: "E21", see: ["the chord tones on the Neck", "#/fretboard"], jam: ["a progression", "#/jam"],
      purpose: "One chord, note by note, in one position: hear which note gives it its colour.",
      kw: "arpeggios arpeggio chord tones broken seventh maj7 dominant 7 minor sweep caged position outline root third fifth which note makes a",
      lv: ["Hear it", "With the route", "Landmarks", "From memory", "By ear", "Carry it"] },
    { id: "changes", sec: "chords", title: "Chord Changes", icon: "changes", read: "B04", see: ["the Chord book", "#/library/chords"], jam: ["a progression", "#/jam"],
      purpose: "Any chords from the chord book: clean grips, then clean changes in time.",
      kw: "chord changes switching anchor pivot finger transition my are slow",
      lv: ["Grip check", "What stays", "One minute", "Strum along", "A loop of four", "Next chord hidden"] },
    { id: "triads", sec: "chords", title: "Triad Chains", icon: "triad", read: "E19", see: ["the Chord book", "#/library/chords"], jam: ["a progression", "#/jam"],
      purpose: "Play the changes on three strings, moving as little as you can.",
      kw: "triads triad inversions voice leading three strings string set small shapes upper voices first inversion second inversion held notes common tones up the neck",
      lv: ["Hear it", "With the grips", "Held notes", "From memory", "A new loop", "New strings"] },
    { id: "fade-carry", sec: "chords", title: "Fade & Carry", icon: "fade-carry", read: "N02", see: ["Chord X-Ray", "#/fretboard/chords"], jam: ["Jam chart", "#/jam"],
      purpose: "Internalise any progression in four stages until you carry the changes when harmony drops out.",
      kw: "learn this progression fade and carry chart memory remember chords forget changes backing drops out",
      lv: ["With the chart", "Names only", "Chart hidden", "You carry it"] },
    { id: "strum", sec: "rhythm", title: "Strum Lab", icon: "strum", read: "B05", jam: ["a groove", "#/jam"],
      purpose: "Strum a pattern with the band, then carry it with only the drums.",
      kw: "strumming pattern rhythm old faithful anticipation funk swing subdivision echo patterns my is stiff ukulele chunk split formby fan triplet tima fingerpick",
      lv: ["Down and up", "The missed strum", "Pushes", "Sixteenths", "Shuffle", "Gears", "Ukulele strokes"] },
    { id: "keep-time", sec: "rhythm", title: "Gap Click", icon: "hold", read: "B02", jam: ["a groove", "#/jam"],
      purpose: "Keep strumming while the click drops out, then say where you were when it comes back.",
      kw: "keep the time internal pulse metronome gap 2 4 backbeat steady tempo rushing dragging i rush speed up slow down timing",
      lv: ["With the click", "Two and four", "One bar silent", "Two bars silent", "Four bars silent", "Eight bars silent"] },
    { id: "picking", sec: "rhythm", title: "Clean Picking", icon: "picking", read: "E28", jam: ["a groove", "#/jam"],
      purpose: "Diagnose string crossing, two-hand synchronisation, gallop patterns, and clean barre fretting.",
      kw: "picking alternate string crossing synchronisation sync gallop reverse gallop barre buzzes buzzing dead string mute clean fretting",
      lv: ["String crossing", "Two-hand sync", "Gallop & reverse", "Clean fretting & barre"] },
    { id: "hear-degree", sec: "ears", title: "Tonal Gravity", icon: "gravity", read: "E11", see: ["Keys", "#/fretboard/keys"],
      purpose: "Feel each degree\u2019s pull home to 1 after a cadence sets the key.",
      kw: "hear the degree benbassat gravity ear training scale functional hearing tonic cadence solfege by which note of key",
      lv: ["1\u20132\u20133 gravity", "Where\u2019s home", "Root, third or fifth", "Any degree", "In or out", "Two notes"] },
    { id: "hear-interval", sec: "ears", title: "Interval Ear", icon: "interval", read: "E01", see: ["Intervals", "#/fretboard/intervals"],
      purpose: "Two notes: name the distance between them.",
      kw: "hear an interval ear training third fifth sixth octave distance i mix intervals",
      lv: ["Four landmarks", "Thirds and sixths", "Every interval", "Up or down", "Together"] },
    { id: "hear-chords", sec: "ears", title: "Chord Ear", icon: "chords", read: "E03", see: ["Chords", "#/fretboard/chords"],
      purpose: "Major or minor, the sevenths, then whole progressions by number.",
      kw: "hear the chords chord quality seventh diminished augmented progression numbers ear i can't tell major from minor",
      lv: ["Major or minor", "Four triads", "Sevenths", "Any of eight", "Name the changes"] },
    { id: "hear-rhythm", sec: "ears", title: "Rhythm Dictation", icon: "echo", read: "E04", jam: ["a groove", "#/jam"],
      purpose: "A bar is strummed; pick it from three written rhythms.",
      kw: "hear the rhythm dictation reading counting syncopation ear",
      lv: ["Quarters and eighths", "Rests", "Sixteenths", "Off the beat", "Triplets", "Two bars"] },
    { id: "play-back", sec: "ears", title: "Echo & Play Back", icon: "phrase", read: "E11", jam: ["a groove", "#/jam"],
      purpose: "A few notes go by; find them and play them back.",
      kw: "play it back by ear transcribe find the melody echo learn songs",
      lv: ["Two notes", "Three with a start", "Three notes", "Four notes", "Five notes"] },
    { id: "land", sec: "improv", title: "Target the Chord", icon: "target", read: "N16", see: ["Chords", "#/fretboard/chords"], jam: ["a progression", "#/jam"],
      purpose: "Over a loop, land on a note of each chord as it arrives.",
      kw: "land on the chord target notes guide changes follow chords my solos ignore improvise",
      lv: ["Chord tones lit", "Nothing lit", "Aim for the third", "What stays"] },
    { id: "call-answer", sec: "improv", title: "Call & Answer", icon: "answer", read: "B15", jam: ["the band", "#/jam"],
      purpose: "An improvising partner plays a phrase and you answer it. Any tune, any style.",
      kw: "call and answer improvise improvisation response question partner phrase trade jam solo i run out of ideas",
      lv: ["Free", "Two notes only", "Copy the rhythm", "Land on the root"] },
  ],
  PX3_BY = Object.fromEntries(PX3.map((x) => [x.id, x])),
  // old address: [exercise, level, extra query]
  PX3_OLD = {
    name: ["find-note", 1], all: ["find-note", 3], "ps.degree-find": ["build", 5], "ps.chord-anatomy": ["build", 1, "target=triad"],
    "ps.ear-interval": ["hear-interval", 0], "ps.ear-chord": ["hear-chords", 0], "ps.ear-changes": ["hear-chords", 5],
    "play.changes": ["changes", 3], "play.echo": ["strum", 1], echo: ["strum", 1], "play.answer": ["call-answer", 0],
    "play.time": ["keep-time", 1], "play.strum": ["strum", 1], "play.hear": ["hear-rhythm", 1],
    "lens.atlas": ["shapes", 2],
    "lens.E01": ["find-note", 1], "lens.E02": ["find-note", 4], "lens.E03": ["find-note", 5], "lens.E04": ["find-note", 5],
    "lens.E05": ["shapes", 3], "lens.E06": ["shapes", 4], "lens.E07": ["shapes", 5], "lens.E08": ["shapes", 1],
    "lens.E09": ["build", 2], "lens.E10": ["play-back", 2], "lens.E11": ["build", 1, "target=triad"],
    "lens.E12": ["caged", 4], "lens.E13": ["land", 4], "lens.E14": ["land", 1], "lens.E15": ["hear-degree", 1], "lens.E16": ["find-note", 4],
    // practice next v1: From memory retired; its recall lives on as Scale shapes, Play it from memory
    "from-memory": ["shapes", 3],
  },
  // reading -> the exercise (and level) that practises it; each reading's first practice link, then chosen by hand (practice v3)
  PX3_READ = Object.fromEntries("B02:keep-time.3|B04:changes.3|B05:strum.2|B05A:changes.3|B05C:changes.3|B05F:strum.2|B05W:strum.1|B06:hear-interval.1|B08:hear-chords.1|B09:find-note.4|B11R:find-note.1|B13:changes.3|B13B:strum.5|B13S:changes.3|B14B:call-answer|B14L:call-answer|B15:call-answer|BC1:changes.3|BC2:hear-interval|BC3:find-note.1|E01:hear-interval.1|E02:build.5|E03:hear-chords.1|E04:hear-rhythm.1|E05:find-note.1|E08:hear-chords.5|E09:build.3|E11:play-back.1|E12:call-answer|E15:changes.4|E18:shapes.2|E21:arpeggios.2|E19:triads.2|LX-CAGED.use.1:caged.1|E27:call-answer|E28:picking.2|E29:land.1|E31:hear-chords|E32:build.1|E33:fade-carry.1|E34:fade-carry.1|E35:find-note.1|HV04:picking.3|LX-CAGED:caged.1|LX-HOME:hear-degree.1|LX-LENSES:shapes.4|LX-ODDMETER:hear-rhythm.1|LX-PENTA:shapes.3|LX-SHAPES:shapes.2|N01:changes.1|N02:picking.4|N03:shapes.2|N04:shapes.2|N05:caged.1|N06:triads.2|N07:build.3|N08:hear-chords.5|N09:hear-chords|N10:hear-chords.5|N11:hear-chords.5|N12:hear-chords.1|N13:strum.4|N15:arpeggios.2|N16:land.3|NC1:find-note.3|NC2:hear-chords.5|NC3:land.1|bj01:keep-time.1|bj05:call-answer|bs02:hear-interval|bs04:hear-rhythm.2|bs07:call-answer|u02:keep-time.3|u04:changes.2|u05:strum.2|u06:hear-interval|u08:hear-chords.1|u11:changes.3|u12:call-answer|u13:shapes.2|ub01:hear-rhythm.1|ub04:changes.3|ub05:call-answer".split("|").map((x) => x.split(":"))),
  // IVHost.drills: what the Library and older scripts read as "drills"
  ls = PX3.map((x) => ({ id: x.id, family: (PX3_SECS.find((s) => s.id === x.sec) || {}).title, title: x.title, purpose: x.purpose, read: x.read, icon: x.icon, evidence: `${x.lv.length} levels` }));
function ivPx3Mem() {
  try {
    let m = JSON.parse(IntervalStore.get("interval.practice.v3") || "{}") || {},
      r = m.x && m.x.shapes,
      hd = m.x && m.x["hear-degree"];
    if (!(m.v >= 2) && r) {
      let L = {};
      Object.keys(r.L || {}).forEach((k) => (L[+k + 1] = r.L[k]));
      ((r.L = L), r.lv && r.lv++);
    }
    if (!(m.v >= 3) && hd) {
      let L = {};
      Object.keys(hd.L || {}).forEach((k) => (L[+k + 1] = hd.L[k]));
      ((hd.L = L), hd.lv && hd.lv++);
    }
    return m;
  } catch {
    return {};
  }
}
/** The exercise a reading points to, as a handoff: { href, label }. */
function ivPracticeFor(rid) {
  let v = PX3_READ[rid];
  if (!v) return null;
  let [ex, lv] = v.split("."),
    x = PX3_BY[ex];
  return x ? { href: `#/practice/${ex}${lv ? `?level=${lv}` : ""}`, label: lv ? `${x.title} \xB7 ${x.lv[lv - 1]}` : x.title } : null;
}
/** The new address of an old one (#/practice/ps.ear-chord?only=maj,min), or null. */
function ivPx3Old(id, q) {
  let o = PX3_OLD[id];
  if (!o) return null;
  // practice next v1: From memory's levels were its own; the one it lands on stands in for all of them
  let keep = Object.entries(q || {}).filter(([k]) => k !== "fresh" && !((o[0] === "strum" || id === "from-memory") && k === "level")),
    lv = o[1];
  if (id === "ps.ear-chord" && !q.only) lv = 1;
  // Echo's levels on Strumming's ladder
  if (o[0] === "strum") lv = [1, 1, 1, 4, 3, 5][+(q || {}).level || 0] || 1;
  let parts = (lv ? [`level=${lv}`] : []).concat(o[2] ? [o[2]] : [], keep.map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%2C/gi, ",")}`));
  return { id: o[0], href: `#/practice/${o[0]}${parts.length ? `?${parts.join("&")}` : ""}` };
}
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
/* lesson v1 (1 Dec 2026): one drill host (play.js) for the whole app. Practice hosts its drills on the exercise pages and a
   lesson shows Chord changes' stages in place (readtools.js, [[tool changes]], through window.IVPlay): one instance, so
   one record, one set of grips and one drill sounding at a time. */
function ivPX(api) {
  return ivLate("play.js?v=@@HASH:play.js@@", () => !!window.IVPX).then(
    () => window.__ivPX || (window.__ivPX = window.IVPX(Object.assign({}, window.IVHost, { l, be, W, Ne, Be, tt, fe, Ut, et, F, api: api || window.interval.api }))),
  );
}
window.IVPlay = () => ivPX();
/* lab on demand v1 (30 Nov 2026): lab.js and sliderule.js load when a reading or Keys \u203a Modes needs them,
   never on first load. sliderule.js wraps window.IVLAB, so lab.js always loads first. */
/* iv-nav v1 (30 Nov 2026, audit sets 1 and 7; canon dev/design/NAVIGATION.md): the shared controls every tool uses.
   ivMenu: a key that prints its value and opens a short menu of exclusive choices (5+ choices, or a toolbar slot).
   ivNeckBar: the one toolbar every neck wears: View · Show · Labels · Chord · ⋯, in that order, words fixed.
   ivHandoff: the one strip a tool ends with: See · Read · Practice · Jam.
   ivToolHead: a one-line question as the title; its explanation and reading links sit behind "?". */
function ivMenu({ k, label, value, options, onChange, title, kind = "", show }) {
  let cur = options.find((o) => o.value === value),
    shown = show != null ? show : cur ? cur.short || cur.label : "—",
    d = l("details", { class: `iv-mpop ${kind}`, "data-k": `${k}-pop` }),
    menu = l(
      "div",
      { class: "iv-menu", role: "menu", "aria-label": label || title || "" },
      options.map((o, i) =>
        o.sep
          ? l("p", { class: "iv-menu-h", role: "presentation" }, o.sep)
          : l(
              "button",
              {
                type: "button",
                role: o.action ? "menuitem" : "menuitemradio",
                "aria-checked": o.action ? null : String(o.value === value),
                class: `iv-menu-i${o.value === value && !o.action ? " is-on" : ""}`,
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
      want = Math.min(menu.scrollHeight || 300, 440),
      up = below < want && above > below;
    Object.assign(menu.style, {
      position: "fixed",
      left: `${Math.max(8, Math.min(r.left, vw - w - 8))}px`,
      right: "auto",
      top: up ? "auto" : `${r.bottom + 8}px`,
      bottom: up ? `${vh - r.top + 8}px` : "auto",
      maxHeight: `${Math.max(160, (up ? above : below) - 8)}px`,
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
    { value: "scale", label: "Whole neck", short: "Neck", hint: "The whole scale and its boxes. Tap a note: everywhere it lives" },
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
  sc.onload = () => Vi && Vi.syncFb3 && Vi.syncFb3();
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
function ivLiveListenActive() {
  try {
    return !!(window.IntervalListen && window.IntervalListen.getState && window.IntervalListen.getState().active);
  } catch {
    return !1;
  }
}
async function ivConnectLiveInput(mode = "mic", fn = null) {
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
  if (!window.IntervalListen) return !1;
  const ctx = window.IntervalBand && window.IntervalBand.transport && window.IntervalBand.transport.ctx;
  const ok = window.IntervalListen.connect
    ? await window.IntervalListen.connect(__ivListenSrc, ctx, fn)
    : __ivListenSrc === "midi"
      ? await window.IntervalListen.startMidi(fn)
      : await window.IntervalListen.startMic(ctx, fn, "listen-worklet.js?v=@@HASH:listen-worklet.js@@");
  return ok;
}
function ivStopLiveListen() {
  __ivListenReadout = "";
  try { window.IntervalListen && window.IntervalListen.stop(); } catch {}
}
function ivToggleLiveListen(forceMode) {
  if (ivLiveListenActive() && !forceMode) {
    ivStopLiveListen();
    return Promise.resolve(!1);
  }
  const src = forceMode || (window.IntervalFretboardState ? window.IntervalFretboardState.get().listenSrc : null) || __ivListenSrc || "mic";
  return (window.IVPAT && window.IVPAT.connectLiveInput ? window.IVPAT.connectLiveInput(src) : ivConnectLiveInput(src));
}
if (typeof window !== "undefined") {
  if (!window.IVPAT) window.IVPAT = { connectLiveInput: (m, fn) => ivConnectLiveInput(m, fn) };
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
  const live = ivLiveListenActive();
  const st = window.IntervalListen && window.IntervalListen.getState ? window.IntervalListen.getState() : null;
  const src = (st && st.mode) || (window.IntervalFretboardState ? window.IntervalFretboardState.get().listenSrc : null) || __ivListenSrc || "mic";
  const btn = W({
    k: "dock-listen",
    label: live ? "Listening" : "Listen",
    icon: src === "midi" ? "listen-midi" : "listen",
    kind: "is-quiet is-small iv-dock-listen-btn" + (live ? " is-on" : ""),
    pressed: live,
    title: live ? `Live ${src.toUpperCase()} listening active — tap to stop` : "Listen to your live instrument (Microphone or Web MIDI)",
    onClick: () => ivToggleLiveListen(),
  });
  const srcBtn = W({
    k: "dock-listen-src",
    label: src === "midi" ? "MIDI" : "Mic",
    kind: "is-quiet is-small",
    title: "Switch live input between Microphone and Web MIDI",
    onClick: () => {
      const next = src === "midi" ? "mic" : "midi";
      __ivListenSrc = next;
      if (window.IntervalFretboardState) window.IntervalFretboardState.set({ listenSrc: next });
      if (live) ivToggleLiveListen(next);
      else try { window.dispatchEvent(new CustomEvent("iv:paint-transport")); } catch {}
    },
  });
  const rd = live
    ? l("span", { class: "iv-dock-listen-readout", "data-k": "dock-listen-status", "aria-live": "polite" }, __ivListenReadout || "Listening…")
    : null;
  return [btn, srcBtn, rd].filter(Boolean);
}
function ivFbSnapParam() {
  if (window.IntervalFretboardState && window.IntervalFretboardState.encode) {
    try {
      const s = window.IntervalFretboardState.encode();
      if (s) return "&fb=" + encodeURIComponent(s);
    } catch {}
  }
  return "";
}
function ivNeckBar({ k = "nb", view, show, labels, chord, more, extra }) {
  const isFb = k !== "jg-nb";
  if (isFb || IntervalStore.get("interval.fb.v1")) ivEnsureFb();
  let viewCtrl = view && view.options && view.options.length === 2
      ? Ne({ k: `${k}-view`, label: "View", size: "is-small", value: view.value, options: view.options.map((o) => ({ value: o.value, label: o.label, title: o.hint })), onChange: view.onChange })
      : null,
    slot = (id, name, c) =>
      c && c.options && c.options.length
        ? ivMenu({ k: `${k}-${id}`, label: name, value: c.value, options: c.options, onChange: c.onChange, title: c.title, show: c.show })
        : null,
    m = (more || []).filter(Boolean),
    opts = [];
  for (const g of m)
    if (g.options) {
      opts.push({ sep: g.label });
      for (const o of g.options) opts.push({ ...o, value: `${g.id}=${o.value}`, label: (o.value === g.value ? "✓ " : "") + o.label, action: () => o.value !== g.value && g.onChange(o.value) });
    } else opts.push({ value: g.id || g.label, label: (g.pressed ? "✓ " : "") + g.label, hint: g.hint, action: g.onClick, disabled: g.disabled });
  const fbSt = window.IntervalFretboardState ? window.IntervalFretboardState.get() : { orient: "horizontal", stringOrder: "tab", warpLine: true, zen: false, boxSys: "caged", rectColour: false, warpShear: false, chunks3nps: false, compareMode: false, compareKind: "parallel" };
  const curInst = window.IntervalInstruments && window.IntervalInstruments.current ? window.IntervalInstruments.current() : null;
  const isReent = !!(curInst && (curInst.reentrant || curInst.family === "ukulele"));
  const setFb = (patch) => {
    const apply = () => window.IntervalFretboardState && window.IntervalFretboardState.set(patch);
    if (window.IntervalFretboardState) apply();
    else ivEnsureFb(apply);
  };
  const flipCompare = () => {
    const run = () => {
      const FS = window.IntervalFretboardState;
      if (!FS) return;
      const cur = FS.get(), nextOn = !cur.compareMode;
      const ctxApi = window.interval && window.interval.context;
      const curScale = (ctxApi && ctxApi.get && ctxApi.get().scale) || "major";
      const PARALLEL = { major: "minor", minor: "major", dorian: "major", mixolydian: "minor", lydian: "minor", phrygian: "major", locrian: "major", majorPentatonic: "minorPentatonic", minorPentatonic: "majorPentatonic", harmonicMinor: "major", melodicMinor: "major" };
      if (nextOn) {
        const target = (cur.compareTarget && cur.compareTarget !== curScale && PARALLEL[cur.compareTarget] != null) ? cur.compareTarget : (PARALLEL[curScale] || "minor");
        FS.set({ compareMode: !0, compareBase: curScale, compareTarget: target });
        try { ctxApi && ctxApi.set && ctxApi.set({ scale: target }, { silent: !0 }); } catch {}
      } else {
        const back = cur.compareBase || PARALLEL[curScale] || "major";
        FS.set({ compareMode: !1 });
        try { ctxApi && ctxApi.set && ctxApi.set({ scale: back }, { silent: !0 }); } catch {}
      }
    };
    if (window.IntervalFretboardState) run();
    else ivEnsureFb(run);
  };
  if (isFb) {
    opts.push(
      { sep: "Box System & Geometry" },
      { value: "fb-sys-caged", label: (fbSt.boxSys === "caged" ? "✓ " : "") + (isReent ? "FDCAG boxes" : "CAGED boxes"), action: () => setFb({ boxSys: "caged" }) },
      { value: "fb-sys-3nps", label: (fbSt.boxSys === "3nps" ? "✓ " : "") + "3NPS boxes", action: () => setFb({ boxSys: "3nps" }) },
      { value: "fb-sys-rect", label: (fbSt.boxSys === "rectStack" ? "✓ " : "") + "Rectangle & Stack", action: () => setFb({ boxSys: "rectStack" }) },
      { value: "fb-rect-colour", label: (fbSt.rectColour ? "✓ " : "") + "+2 Colour Notes → Mode", action: () => setFb({ rectColour: !fbSt.rectColour, boxSys: "rectStack" }) },
      { value: "fb-warp-shear", label: (fbSt.warpShear ? "✓ " : "") + "Preview All-Fourths (B-warp shear)", action: () => setFb({ warpShear: !fbSt.warpShear }) },
      { value: "fb-chunks-3nps", label: (fbSt.chunks3nps ? "✓ " : "") + "3NPS 3-Chunk Outlines (X / Y / Z)", action: () => setFb({ chunks3nps: !fbSt.chunks3nps, boxSys: "3nps" }) },
      { value: "fb-3nps-fold-lab", label: "Concept lab → Continuous Scale", action: () => { location.hash = "#/library/LX-SHAPES?lab=fold" + ivFbSnapParam(); } },
      { value: "fb-compare", label: (fbSt.compareMode ? "✓ " : "") + "Compare parallel scale", action: flipCompare },
      { sep: "X-Ray & Overlays" },
      { value: "fb-ribbon", label: (fbSt.ribbon ? "✓ " : "") + "Formula ribbon (12-semitone)", action: () => setFb({ ribbon: !fbSt.ribbon }) },
      { value: "fb-ghost", label: (fbSt.ghostScale ? "✓ " : "") + "Ghost scale rings", action: () => setFb({ ghostScale: !fbSt.ghostScale }) },
      { value: "fb-triads-box", label: (fbSt.triadsInBox ? "✓ " : "") + "Show Triads Inside This Box", action: () => setFb({ triadsInBox: !fbSt.triadsInBox }) },
      { value: "fb-octaves", label: (fbSt.octaves ? "✓ " : "") + "Octave connectors", action: () => setFb({ octaves: !fbSt.octaves }) },
      ...(isReent ? [{ value: "fb-campanella", label: (fbSt.campanella ? "✓ " : "") + "Campanella View", action: () => setFb({ campanella: !fbSt.campanella }) }] : []),
    );
  }
  const isPhone = typeof window !== "undefined" && window.innerWidth <= 640;
  opts.push(
    { sep: "Neck & Orientation" },
    ...(isFb ? [{ value: "fb-calliper", label: (fbSt.calliper ? "✓ " : "") + "Interval Calliper (measure 2 frets)", action: () => ivEnsureFbCalliper((cal) => cal && cal.toggle()) }] : []),
    ...(isFb ? [{ value: "fb-listen-mic", label: (ivLiveListenActive() && __ivListenSrc === "mic" ? "✓ " : "") + "Live Listen (Microphone)", action: () => ivToggleLiveListen(ivLiveListenActive() && __ivListenSrc === "mic" ? null : "mic") }] : []),
    ...(isFb ? [{ value: "fb-listen-midi", label: (ivLiveListenActive() && __ivListenSrc === "midi" ? "✓ " : "") + "Live Listen (Web MIDI)", action: () => ivToggleLiveListen(ivLiveListenActive() && __ivListenSrc === "midi" ? null : "midi") }] : []),
    ...(isFb && isPhone ? [{ value: "fb-orient", label: (fbSt.orient === "vertical" ? "✓ " : "") + "Portrait vertical neck", action: () => setFb({ orient: fbSt.orient === "vertical" ? "horizontal" : "vertical" }) }] : []),
    { value: "fb-strorder", label: (fbSt.stringOrder === "player" ? "✓ " : "") + "Player’s-eye string order", action: () => setFb({ stringOrder: fbSt.stringOrder === "player" ? "tab" : "player" }) },
    { value: "fb-warp", label: (fbSt.warpLine ? "✓ " : "") + "B-string warp hairline", action: () => setFb({ warpLine: !fbSt.warpLine }) },
    ...(isFb ? [{ value: "fb-zen", label: (fbSt.zen ? "✓ " : "") + "Stand Focus (Zen)", action: () => setFb({ zen: !fbSt.zen }) }] : []),
  );
  if (isFb) {
    opts.push(
      { sep: "Practice & Bridges" },
      {
        value: "fb-drill-view",
        label: "Drill this view",
        hint: "Practise this scale, shape, or chord in Practice",
        action: () => {
          const h = location.hash || "#/fretboard/shapes";
          let dest = "#/practice/shapes?level=1&from=fretboard";
          if (/\/chords|\/common|\/guide/.test(h)) dest = "#/practice/triads?from=fretboard";
          else if (/\/intervals/.test(h)) dest = "#/practice/hear-interval?from=fretboard";
          else if (/\/keys|\/modes/.test(h)) dest = "#/practice/hear-degree?from=fretboard";
          else if (/\/string/.test(h)) dest = "#/practice/find-note?level=2&from=fretboard";
          dest += ivFbSnapParam();
          location.hash = dest.slice(1);
        },
      },
      {
        value: "fb-jam-view",
        label: "Jam in this view",
        hint: "Carry key and fb.v1 view to Jam",
        action: () => {
          location.hash = ("#/jam?fit=1&from=fretboard" + ivFbSnapParam()).slice(1);
        },
      },
      {
        value: "fb-lib-view",
        label: "Concept lab → Library",
        hint: "Open the companion reading for this view",
        action: () => {
          const h = location.hash || "";
          const rid = /\/chords|\/common|\/guide/.test(h) ? "E19" : /\/modes/.test(h) ? "LX-MODES" : /\/keys/.test(h) ? "E07" : "LX-SHAPES";
          location.hash = (`#/library/${rid}?from=fretboard` + ivFbSnapParam()).slice(1);
        },
      },
      { sep: "Share & Print" },
      {
        value: "fb-copy-link",
        label: "Copy Snapshot Link",
        hint: "Shareable URL with this exact key, tuning & X-ray state",
        action: () => ivEnsureFbExport((ex) => ex && ex.copySnapshotLink(window.interval)),
      },
      {
        value: "fb-export-svg",
        label: "Export Folio SVG",
        hint: "Download vector-crisp archival Folio diagram",
        action: () => ivEnsureFbExport((ex) => ex && ex.exportFolioSvg(window.interval)),
      },
      {
        value: "fb-print-svg",
        label: "Print Folio Study Sheet",
        hint: "Open formatted archival Folio sheet for printing",
        action: () => ivEnsureFbExport((ex) => ex && ex.printFolioSheet()),
      },
    );
  }
  const cmpBtn = isFb
    ? l(
        "button",
        {
          type: "button",
          class: "iv-btn is-quiet is-small iv-fb-compare-btn" + (fbSt.compareMode ? " is-on" : ""),
          "aria-pressed": String(!!fbSt.compareMode),
          title: "Flip between parallel major and minor over the same home note",
          "data-k": `${k}-compare`,
          onclick: flipCompare,
        },
        fbSt.compareMode ? "Comparing (back)" : "Compare",
      )
    : null;
  const calBtn = isFb
    ? W({
        k: `${k}-calliper`,
        label: "Calliper",
        icon: "calliper",
        kind: "is-quiet is-small iv-fb-calliper-btn" + (fbSt.calliper ? " is-on" : ""),
        pressed: !!fbSt.calliper,
        title: "Interval Calliper: measure interval, inversion & B-string warp between two frets (Alt/Shift+drag)",
        onClick: () => ivEnsureFbCalliper((cal) => cal && cal.toggle()),
      })
    : null;
  const lisBtn = isFb
    ? W({
        k: `${k}-listen`,
        label: ivLiveListenActive() ? "Listening" : "Listen",
        icon: ((window.IntervalFretboardState ? window.IntervalFretboardState.get().listenSrc : __ivListenSrc) === "midi") ? "listen-midi" : "listen",
        kind: "is-quiet is-small iv-fb-calliper-btn iv-dock-listen-btn" + (ivLiveListenActive() ? " is-on" : ""),
        pressed: ivLiveListenActive(),
        title: "Live Listen: illuminate played notes & chords on the neck via Microphone or Web MIDI",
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
  return l(
    "div",
    { class: "iv-neckbar", role: "toolbar", "aria-label": "What the neck shows", "data-k": k },
    viewCtrl || slot("view", "View", view),
    slot("show", "Show", show),
    slot("labels", "Labels", labels),
    slot("chord", "Chord", chord),
    cmpBtn,
    calBtn,
    lisBtn,
    lisRead,
    ...(extra || []),
    opts.length ? ivMenu({ k: `${k}-more`, label: null, title: "More options", show: "⋯", value: null, options: opts, kind: "is-more" }) : null,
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
  let items = [one("see", "See", see), one("read", "Read", read), one("practice", "Practice", practice), one("jam", "Jam", jam), ...(extra || [])].filter(Boolean);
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
    try { return !!(window.IVStand && window.IVStand.find && window.IVStand.find(window.IVStand.here().href)); } catch { return !1; }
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
      title: pinned ? "Take down from your stand" : "Pin this setup to your stand",
      onclick: () => {
        const toggle = (ST) => {
          if (!ST) return;
          const h = ST.here(), cur = ST.find ? ST.find(h.href) : null;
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
/* Conv 08 · Adaptive Coach SRS (F-013, F-047): unified spaced-retrieval + interleaved scheduler + HabitTracker
   auto-remediation loop persisted under interval.srs.v1 via IntervalStore (zero raw localStorage, zero new keys). */
var ivSrsEngine = (() => {
  const SRS_KEY = "interval.srs.v1";
  const LENS_KEY = "interval.lenses.v1";
  const LEGACY_HABITS_KEY = "iv.habits.v1";
  const LENS_TO_EX = { E14: "land", E13: "land", E09: "build", E02: "find-note", E04: "find-note", E15: "hear-degree" };
  const HABIT_AREA = {
    "turnaround-rush": "rhythm",
    rushing: "rhythm",
    dragging: "rhythm",
    "missed-guide-tones": "improv",
    "narrow-register": "scales",
    overplaying: "improv",
  };
  let activeHabitPlaying = null;
  const dayStr = () => {
    const d = new Date();
    return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
  };
  const meanOf = (arr) => (arr.length ? arr.reduce((s, v) => s + v, 0) / arr.length : 0);
  const medianOf = (arr) => {
    if (!arr.length) return 0;
    const s = arr.slice().sort((a, b) => a - b), m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  };
  function read() {
    let d = null;
    try {
      d = IntervalStore.getJSON ? IntervalStore.getJSON(SRS_KEY, null) : JSON.parse(IntervalStore.get(SRS_KEY) || "null");
    } catch {}
    if (!d || typeof d !== "object") d = { v: 1, right: 0, wrong: 0, items: {} };
    if (!d.items || typeof d.items !== "object") d.items = {};
    if (!d.habits || typeof d.habits !== "object") d.habits = { v: 1, turns: [] };
    if (!Array.isArray(d.habits.turns)) d.habits.turns = [];
    if (!d.remedy || typeof d.remedy !== "object") d.remedy = { stepUps: {}, dismissed: {} };
    if (!d.remedy.stepUps || typeof d.remedy.stepUps !== "object") d.remedy.stepUps = {};
    if (!d.remedy.dismissed || typeof d.remedy.dismissed !== "object") d.remedy.dismissed = {};
    if (!d.habits.turns.length) {
      try {
        const leg = IntervalStore.getJSON ? IntervalStore.getJSON(LEGACY_HABITS_KEY, null) : JSON.parse(IntervalStore.get(LEGACY_HABITS_KEY) || "null");
        if (leg && Array.isArray(leg.turns) && leg.turns.length) d.habits.turns = leg.turns.slice(-32);
      } catch {}
    }
    return d;
  }
  function write(d) {
    try {
      if (IntervalStore.setJSON) IntervalStore.setJSON(SRS_KEY, d);
      else IntervalStore.set(SRS_KEY, JSON.stringify(d));
    } catch {}
    return d;
  }
  function emitChange() {
    try { dispatchEvent(new CustomEvent("iv:srs-change")); } catch {}
  }
  const PASS_RATIO = 0.75;
  function recordOutcome(itemKey, lv = 1, sc = null, meta = {}) {
    const key = String(itemKey || "practice:unknown");
    const lvl = Math.max(1, +lv || 1);
    const now = Date.now();
    const d = read();
    const prev = d.items[key] || { streak: 0, right: 0, wrong: 0, ef: 2.3, intervalDays: 0, lastAt: 0, dueAt: 0, levels: {} };
    const kind = meta.kind || "verified";
    // A03: reveals, opens, and ungraded 0/0 sessions never alter mastery, streak, or review dueAt
    if (kind === "reveal" || kind === "opened" || meta.of === 0 || sc == null || !Number.isFinite(+sc)) {
      const nextItem = Object.assign({}, prev, {
        source: meta.source || prev.source || "practice",
        lastSeenAt: now,
      });
      if (kind === "reveal") {
        nextItem.revealed = !0;
        nextItem.revealCount = (prev.revealCount || 0) + 1;
        nextItem.lastRevealedAt = now;
      } else if (kind === "opened") {
        nextItem.opened = !0;
        nextItem.openCount = (prev.openCount || 0) + 1;
      }
      d.items[key] = nextItem;
      write(d);
      emitChange();
      return d.items[key];
    }
    // Deduplicate repeated recording of the same attemptId
    if (meta.attemptId && prev.lastAttemptId === meta.attemptId) return prev;
    const ratio = Math.max(0, Math.min(1, +sc));
    const ok = ratio >= PASS_RATIO;
    const levels = Object.assign({}, prev.levels || {});
    const prevLv = levels[lvl] || (prev.lv === lvl ? {
      streak: prev.streak || 0, right: prev.right || 0, wrong: prev.wrong || 0,
      ef: prev.ef || 2.3, intervalDays: prev.intervalDays || 0, lastAt: prev.lastAt || 0, dueAt: prev.dueAt || 0,
    } : { streak: 0, right: 0, wrong: 0, ef: 2.3, intervalDays: 0, lastAt: 0, dueAt: 0 });
    const q = Math.round(ratio * 5);
    const ef = Math.max(1.3, Math.min(2.8, (prevLv.ef || 2.3) + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))));
    const streak = ok ? (prevLv.streak || 0) + 1 : 0;
    const intervalDays = !ok ? 0.25 : streak === 1 ? 1 : streak === 2 ? 2.5 : Math.min(21, Math.round((prevLv.intervalDays || 2.5) * ef * 10) / 10);
    const lvRec = {
      lv: lvl,
      streak,
      ef: Math.round(ef * 100) / 100,
      intervalDays,
      lastRatio: Math.round(ratio * 1000) / 1000,
      right: (prevLv.right || 0) + (ok ? 1 : 0),
      wrong: (prevLv.wrong || 0) + (ok ? 0 : 1),
      lastAt: now,
      dueAt: now + intervalDays * 864e5,
      evidence: kind,
    };
    levels[lvl] = lvRec;
    d.right = (d.right || 0) + (ok ? 1 : 0);
    d.wrong = (d.wrong || 0) + (ok ? 0 : 1);
    d.items[key] = Object.assign({}, prev, lvRec, {
      right: (prev.right || 0) + (ok ? 1 : 0),
      wrong: (prev.wrong || 0) + (ok ? 0 : 1),
      source: meta.source || prev.source || "practice",
      levels,
    });
    if (meta.attemptId) d.items[key].lastAttemptId = meta.attemptId;
    if (meta.checked && ok) d.items[key].checked = !0;
    write(d);
    emitChange();
    return d.items[key];
  }
  function recordReadingReveal(readingId) {
    if (!readingId) return null;
    return recordOutcome(`reading:${readingId}`, 1, null, { source: "library", kind: "reveal" });
  }
  function recordReadingCheck(readingId, ok = !0, meta = {}) {
    if (!readingId) return null;
    return recordOutcome(`reading:${readingId}`, 1, ok ? 1 : 0.4, Object.assign({ source: "library", checked: !!ok, kind: "verified" }, meta));
  }
  function isReadingChecked(readingId) {
    if (!readingId) return !1;
    const it = read().items[`reading:${readingId}`];
    return !!(it && it.checked);
  }
  function isReadingRevealed(readingId) {
    if (!readingId) return !1;
    const it = read().items[`reading:${readingId}`];
    return !!(it && (it.revealed || it.checked));
  }
  function lensDueCount(exId) {
    try {
      const ld = IntervalStore.getJSON ? IntervalStore.getJSON(LENS_KEY, null) : JSON.parse(IntervalStore.get(LENS_KEY) || "null");
      if (!ld || typeof ld !== "object") return 0;
      const now = Date.now();
      let n = 0;
      if (Array.isArray(ld.review)) {
        for (const r of ld.review) {
          if (r && !r.snoozed && r.due <= now && LENS_TO_EX[r.exId] === exId) n++;
        }
      }
      if (exId === "shapes" && ld.atlas && typeof ld.atlas === "object") {
        const sys = ld.atlas.sys === "nps" ? "nps" : "caged", g = ld.atlas[sys] || {};
        for (const k of Object.keys(g)) if (g[k] && g[k].seen && g[k].due <= now) n++;
      }
      return n;
    } catch {
      return 0;
    }
  }
  function needScore(exId, lv = 1, fallbackRec = null) {
    const d = read(), raw = d.items[`practice:${exId}`];
    const it = raw && raw.levels && raw.levels[lv] ? raw.levels[lv] : raw;
    const now = Date.now();
    const L = fallbackRec && fallbackRec.L ? fallbackRec.L[lv] : null;
    const fbRatio = L && L.last && L.last[1] ? L.last[0] / L.last[1] : null;
    const sc = it && it.lastRatio != null ? it.lastRatio : fbRatio;
    const lastAt = (it && it.lastAt) || (fallbackRec && fallbackRec.at) || 0;
    const age = lastAt ? Math.min((now - lastAt) / 864e5, 7) : 4.5;
    const miss = sc != null ? (1 - sc) * 8.5 : 2.5;
    const overdue = it && it.dueAt && it.dueAt <= now ? Math.min(4.5, 1.5 + (now - it.dueAt) / 864e5) : 0;
    const lensBoost = Math.min(4, lensDueCount(exId) * 2.2);
    return age + miss + overdue + lensBoost;
  }
  function needReason(exId, lv = 1, fallbackRec = null, isMusic = !1) {
    if (isMusic) return "Musical finish";
    const lensDue = lensDueCount(exId);
    const d = read(), raw = d.items[`practice:${exId}`], now = Date.now();
    const it = raw && raw.levels && raw.levels[lv] ? raw.levels[lv] : raw;
    const L = fallbackRec && fallbackRec.L ? fallbackRec.L[lv] : null;
    const fbRatio = L && L.last && L.last[1] ? L.last[0] / L.last[1] : null;
    const sc = it && it.lastRatio != null ? it.lastRatio : fbRatio;
    const lastAt = (it && it.lastAt) || (fallbackRec && fallbackRec.at) || 0;
    if (lensDue > 0) return `Due review \xB7 ${lensDue === 1 ? "1 item ready" : `${lensDue} items ready`}`;
    if (!lastAt) return "Not tried yet";
    if (sc != null && sc < PASS_RATIO) return `Weakest recent score (${Math.round(sc * 100)}%)`;
    if (it && it.dueAt && it.dueAt <= now) {
      const days = Math.max(1, Math.round((now - lastAt) / 864e5));
      return `Due review \xB7 ${days}d spacing`;
    }
    const days = Math.floor((now - lastAt) / 864e5);
    return days >= 2 ? `Due \xB7 ${days} days since last` : "Next up in rotation";
  }
  function normalizeTurn(turn = {}) {
    const ts = Number(turn.ts) || Date.now();
    const tempo = Math.max(40, Math.min(260, Number(turn.tempo) || 104));
    const beatErrMs = Number.isFinite(turn.beatErrMs) ? turn.beatErrMs : Number.isFinite(turn.timingMs) ? turn.timingMs : null;
    const spanSemis = Number.isFinite(turn.spanSemis) ? turn.spanSemis : Number.isFinite(turn.spanSemitones) ? turn.spanSemitones : 7;
    const noteCount = Number.isFinite(turn.noteCount) ? turn.noteCount : 4;
    const notesPerBeat = Number.isFinite(turn.notesPerBeat)
      ? turn.notesPerBeat
      : Number.isFinite(turn.restRatio)
        ? Math.max(0.4, (1 - Math.max(0, Math.min(0.95, turn.restRatio))) * 3.4)
        : noteCount / 4;
    let gtHits = Number.isFinite(turn.gtHits) ? turn.gtHits : 0;
    let gtOpps = Number.isFinite(turn.gtOpps) ? turn.gtOpps : 0;
    if (!gtOpps && Number.isFinite(turn.guideToneRate)) {
      gtOpps = 1;
      gtHits = turn.guideToneRate >= 0.5 ? 1 : 0;
    }
    const base = {
      ts,
      tempo,
      beatErrMs,
      isTurnaround: !!turn.isTurnaround,
      gtHits,
      gtOpps,
      spanSemis,
      notesPerBeat,
      noteCount,
      key: turn.key || null,
      style: turn.style || null,
    };
    if (Number.isFinite(turn.turnaroundTimingMs) && !turn.isTurnaround) {
      return [base, Object.assign({}, base, { isTurnaround: !0, beatErrMs: turn.turnaroundTimingMs })];
    }
    return [base];
  }
  function recordHabitTurn(turn) {
    if (!turn || typeof turn !== "object") return null;
    const d = read();
    const entries = normalizeTurn(turn);
    for (const e of entries) d.habits.turns.push(e);
    if (d.habits.turns.length > 32) d.habits.turns = d.habits.turns.slice(-32);
    write(d);
    try {
      if (IntervalStore.setJSON) IntervalStore.setJSON(LEGACY_HABITS_KEY, { v: 1, turns: d.habits.turns });
      else IntervalStore.set(LEGACY_HABITS_KEY, JSON.stringify({ v: 1, turns: d.habits.turns }));
    } catch {}
    emitChange();
    return entries[entries.length - 1];
  }
  function diagnoseHabits() {
    const d = read(), turns = d.habits.turns;
    if (!turns.length) return { turnsAnalyzed: 0, avgTempo: 104, topHabits: [], primaryHabit: null };
    if (window.IntervalBrain && window.IntervalBrain.HabitTracker) {
      try {
        const ht = new window.IntervalBrain.HabitTracker({ maxTurns: 32 });
        ht.turns = turns.slice(-32);
        return ht.diagnose();
      } catch {}
    }
    const errs = turns.map((t) => t.beatErrMs).filter(Number.isFinite);
    const turnErrs = turns.filter((t) => t.isTurnaround && Number.isFinite(t.beatErrMs)).map((t) => t.beatErrMs);
    const bodyErrs = turns.filter((t) => !t.isTurnaround && Number.isFinite(t.beatErrMs)).map((t) => t.beatErrMs);
    const meanErr = meanOf(errs);
    const turnDelta = turnErrs.length >= 2 && bodyErrs.length >= 2 ? meanOf(turnErrs) - meanOf(bodyErrs) : 0;
    let gtHits = 0, gtOpps = 0;
    for (const t of turns) { gtHits += t.gtHits || 0; gtOpps += t.gtOpps || 0; }
    const gtRate = gtOpps > 0 ? gtHits / gtOpps : null;
    const spans = turns.filter((t) => (t.noteCount || 0) >= 2).map((t) => t.spanSemis);
    const medSpan = medianOf(spans);
    const meanDens = meanOf(turns.map((t) => t.notesPerBeat || 0));
    const avgTempo = Math.round(meanOf(turns.map((t) => t.tempo || 104)) || 104);
    const habits = [];
    if (turnErrs.length >= 2 && bodyErrs.length >= 2 && turnDelta <= -10) {
      habits.push({ id: "turnaround-rush", severity: Math.min(1, Math.abs(turnDelta) / 28), deltaMs: Math.round(Math.abs(turnDelta)) });
    }
    if (errs.length >= 3 && Math.abs(meanErr) >= 14) {
      habits.push({ id: meanErr < 0 ? "rushing" : "dragging", severity: Math.min(1, Math.abs(meanErr) / 35), driftMs: Math.round(Math.abs(meanErr)) });
    }
    if (gtOpps >= 3 && gtRate !== null && gtRate < 0.45) {
      habits.push({ id: "missed-guide-tones", severity: Math.min(1, (0.65 - gtRate) / 0.65), gtPct: Math.round(gtRate * 100) });
    }
    if (spans.length >= 3 && medSpan < 6) {
      habits.push({ id: "narrow-register", severity: Math.min(1, (7 - medSpan) / 7), spanSemis: Math.round(medSpan) });
    }
    if (turns.length >= 3 && meanDens > 2.6) {
      habits.push({ id: "overplaying", severity: Math.min(1, (meanDens - 2.2) / 2), dens: Number(meanDens.toFixed(1)) });
    }
    habits.sort((a, b) => b.severity - a.severity);
    return { turnsAnalyzed: turns.length, avgTempo, topHabits: habits, primaryHabit: habits[0] || null };
  }
  function describeHabit(h, tempo, baseTempo, stepUps) {
    const pctTag = stepUps > 0 ? `75% + ${stepUps * 4} bpm` : `75% of ${baseTempo} bpm`;
    switch (h.id) {
      case "turnaround-rush":
        return {
          title: "Turnaround pocket \xB7 4-bar fix",
          bars: ["I", "vi", "ii", "V"],
          line: `Recent turnarounds arrived early. Play four bars at ${tempo} bpm (${pctTag}) and wait for beat 4 before bar 1.`,
        };
      case "rushing":
        return {
          title: "Pocket lay-back \xB7 4-bar fix",
          bars: ["I", "IV", "I", "V"],
          line: `Recent attacks sat ahead of the beat. Play four bars at ${tempo} bpm (${pctTag}), hearing the kick on beat 1 before you pick.`,
        };
      case "dragging":
        return {
          title: "Subdivision lock \xB7 4-bar fix",
          bars: ["I", "IV", "V", "I"],
          line: `Recent attacks lagged behind the pulse. Count eighth notes at ${tempo} bpm (${pctTag}) and aim at the front of each beat.`,
        };
      case "missed-guide-tones":
        return {
          title: "3rd & 7th landings \xB7 4-bar fix",
          bars: ["ii", "V", "I", "vi"],
          line: `Recent changes missed the 3rd or 7th. Land a half note on the 3rd of each chord on beat 1 at ${tempo} bpm (${pctTag}).`,
        };
      case "narrow-register":
        return {
          title: "Position shift \xB7 4-bar fix",
          bars: ["I", "V", "vi", "IV"],
          line: `Recent phrases stayed inside one box. Play a 3-note phrase in bar 1 at ${tempo} bpm (${pctTag}), then answer it up one position in bar 3.`,
        };
      default:
        return {
          title: "Breathing room \xB7 4-bar fix",
          bars: ["I", "V", "vi", "IV"],
          line: `Recent phrases left little silence. Play two bars at ${tempo} bpm (${pctTag}), then leave two full beats open for the band.`,
        };
    }
  }
  function activeRemediation(ctx = {}) {
    const rep = diagnoseHabits(), h = rep && rep.primaryHabit;
    if (!h || !h.id) return null;
    if (ctx.area && HABIT_AREA[h.id] && HABIT_AREA[h.id] !== ctx.area) return null;
    const d = read(), today = dayStr();
    if (d.remedy.dismissed[h.id] === today) return null;
    const baseTempo = Math.max(64, Math.min(200, Math.round(Number(ctx.tempo || rep.avgTempo || 104))));
    const stepUps = Math.max(0, Math.min(16, Number(d.remedy.stepUps[h.id] || 0)));
    const tempo = Math.max(52, Math.min(188, Math.round(baseTempo * 0.75) + stepUps * 4));
    let tonic = ctx.tonic || null;
    if (!tonic) {
      try {
        const c = window.interval && window.interval.api && window.interval.api.context.get();
        if (c && c.tonic) tonic = fe(c.tonic, c.scale || "major").tonic;
        tonic = tonic ? F(tonic).replace("\u266F", "#").replace("\u266D", "b") : "C";
      } catch {
        tonic = "C";
      }
    }
    const copy = describeHabit(h, tempo, baseTempo, stepUps);
    return {
      habitId: h.id,
      area: HABIT_AREA[h.id] || "rhythm",
      title: copy.title,
      line: copy.line,
      bars: copy.bars,
      baseTempo,
      tempo,
      stepUps,
      tonic: tonic || "C",
      style: ctx.style || (h.id === "missed-guide-tones" ? "jazz" : "rock"),
      playing: isRemediationPlaying(h.id),
    };
  }
  function isRemediationPlaying(habitId) {
    const bOn = !!(window.IntervalBand && window.IntervalBand.playing);
    if (!bOn) activeHabitPlaying = null;
    return !!(bOn && (!habitId || activeHabitPlaying === habitId));
  }
  function stopRemediationLoop() {
    activeHabitPlaying = null;
    try { window.IntervalBand && window.IntervalBand.stop && window.IntervalBand.stop(); } catch {}
    emitChange();
  }
  async function runRemediationLoop(specOrCtx) {
    const spec = specOrCtx && specOrCtx.habitId ? specOrCtx : activeRemediation(specOrCtx || {});
    if (!spec) return null;
    if (isRemediationPlaying(spec.habitId)) {
      stopRemediationLoop();
      return null;
    }
    try {
      await ivLate("music-brain.js", () => !!window.IntervalBrain);
    } catch {}
    const B = window.IntervalBrain;
    const baseDrill = B && B.generateRemediationDrill
      ? B.generateRemediationDrill(spec.habitId, { tempo: spec.baseTempo, tonic: spec.tonic, style: spec.style })
      : null;
    const drill = Object.assign(
      {
        id: `drill:${spec.habitId}`,
        habitId: spec.habitId,
        title: spec.title,
        bars: spec.bars,
        tonic: spec.tonic,
        style: spec.style,
        spice: spec.habitId === "missed-guide-tones" ? 1 : 0,
      },
      baseDrill || {},
      {
        tempo: spec.tempo,
        bars: ((baseDrill && Array.isArray(baseDrill.bars) && baseDrill.bars.slice(0, 4)) || spec.bars).slice(0, 4),
      },
    );
    activeHabitPlaying = spec.habitId;
    try {
      if (window.IntervalBand && window.IntervalBand.unlock) window.IntervalBand.unlock();
      if (window.IntervalBand && window.IntervalBand.practiceDrill) window.IntervalBand.practiceDrill(drill);
    } catch {}
    emitChange();
    return drill;
  }
  function bumpRemediationBpm(habitId, delta = 4) {
    const d = read();
    const id = habitId || (activeRemediation() || {}).habitId;
    if (!id) return null;
    const stepDelta = Math.round(delta / 4) || 1;
    d.remedy.stepUps[id] = Math.max(0, Math.min(16, (Number(d.remedy.stepUps[id]) || 0) + stepDelta));
    write(d);
    const next = activeRemediation();
    if (next && isRemediationPlaying(id)) {
      activeHabitPlaying = null;
      runRemediationLoop(next);
    } else emitChange();
    return next;
  }
  function dismissRemediation(habitId) {
    const d = read();
    const id = habitId || (activeRemediation() || {}).habitId;
    if (!id) return;
    if (isRemediationPlaying(id)) stopRemediationLoop();
    d.remedy.dismissed[id] = dayStr();
    write(d);
    emitChange();
  }
  return {
    PASS_RATIO,
    read,
    recordOutcome,
    recordReadingReveal,
    recordReadingCheck,
    isReadingChecked,
    isReadingRevealed,
    lensDueCount,
    needScore,
    needReason,
    recordHabitTurn,
    diagnoseHabits,
    activeRemediation,
    isRemediationPlaying,
    runRemediationLoop,
    stopRemediationLoop,
    bumpRemediationBpm,
    dismissRemediation,
  };
})();
window.IVSRS = ivSrsEngine;
function ivRenderRemediationRow(opts = {}) {
  const rem = ivSrsEngine.activeRemediation(opts);
  if (!rem) return null;
  const k = opts.k || "today-remedy";
  return l(
    "aside",
    { class: "iv-srs-remedy", "data-k": k, "data-habit": rem.habitId, "aria-label": "Coach focus" },
    l(
      "div",
      { class: "iv-srs-remedy-t" },
      l("span", { class: "iv-kicker" }, "Coach focus \xB7 4 bars"),
      l("strong", null, rem.title),
      l("span", null, rem.line),
    ),
    l(
      "div",
      { class: "iv-srs-remedy-acts" },
      W({
        k: `${k}-run`,
        label: rem.playing ? "Stop loop" : `Run 4-bar fix (${rem.tempo} bpm)`,
        icon: rem.playing ? "stop" : "play",
        kind: "is-quiet is-small",
        pressed: rem.playing,
        onClick: () => ivSrsEngine.runRemediationLoop(rem).then(() => opts.onUpdate && opts.onUpdate()),
      }),
      W({
        k: `${k}-step`,
        label: "+4 bpm",
        kind: "is-quiet is-small",
        title: "Step the 4-bar loop up by 4 bpm once clean",
        onClick: () => {
          ivSrsEngine.bumpRemediationBpm(rem.habitId, 4);
          opts.onUpdate && opts.onUpdate();
        },
      }),
      W({
        k: `${k}-hide`,
        label: "Not today",
        kind: "is-quiet is-small",
        onClick: () => {
          ivSrsEngine.dismissRemediation(rem.habitId);
          opts.onUpdate && opts.onUpdate();
        },
      }),
    ),
  );
}
window.ivRenderRemediationRow = ivRenderRemediationRow;
/* stand home v1 (5 Dec 2026; STAND.md, "The Stand as the hub"): with the switch on, the Stand is the first of five
   places and the app opens on it. The shell holds the place; stand.js draws it (IVStand.home), and redraws it each time
   it is opened, since what is on the stand changes everywhere else. */
var ivStandPlace = {
  id: "stand",
  title: "Stand",
  icon: "stand",
  mount(t) {
    this.host = l("div", { class: "iv-sth", "data-k": "stand-home" });
    t.append(this.host);
  },
  route() {
    let h = this.host;
    (window.ivStandLoad ? window.ivStandLoad() : Promise.reject(new Error("no stand hook"))).then(
      (S) => S.home(h),
      () => be(h, l("p", { class: "iv-note" }, "The stand couldn\u2019t load.")),
    );
  },
};
var Qi = {
  id: "practice",
  title: "Practice",
  icon: "practice",
  deactivate() {
    (this.pxStop && this.pxStop(), this.lnWant && window.IVLENS?.__i?.stop(this.api), this.p3 && this.p3.close());
  },
  pxBoot() {
    this.pxFail = !1;
    ivPX(this.api).then(
      (X) => {
        if (this.pxOn) return;
        Object.assign(this, X);
        this.pxOn = !0;
      },
      (e) => (console.warn("Interval practice: play.js did not load or start", e), this.pxFailed()),
    );
  },
  pxFailed() {
    this.pxFail = !0;
  },
  // an exercise or a guided path asked for before its script has arrived: say so, and offer a way on if it never does
  pxWaiting(id, failed, retry) {
    let areaSec = id && id.startsWith("area:") ? PX3_SECS.find((s) => s.id === id.slice(5)) : null,
      x = PX3_BY[id],
      lens = /^lens\./.test(id),
      title = areaSec ? areaSec.title : x ? x.title : (lens && window.IVLENS?.__i?.title?.(id)) || (lens ? "Guided paths" : "Practice"),
      sec = areaSec || (x && PX3_SECS.find((s) => s.id === x.sec));
    be(
      this.view,
      l(
        "header",
        { class: x || areaSec ? "iv-x3-head" : "iv-pr-head" },
        W({ k: "pr-back", label: "Practice", icon: "back", kind: "is-quiet is-small", href: "#/practice" }),
        l("div", { class: x || areaSec ? "iv-x3-title" : "iv-pr-title" }, l("span", { class: "iv-kicker" }, areaSec ? "Skill Area" : sec ? sec.title : "Guided paths"), l("h2", { class: "iv-h" }, title)),
      ),
      l("p", { class: "iv-note iv-pr-wait", role: "status" }, failed ? "This didn\u2019t load. Check the connection and try again." : "Opening\u2026"),
      failed
        ? l(
            "div",
            { class: "iv-row iv-pr-wait-k" },
            W({ k: "pr-retry", label: "Try again", kind: "is-primary", onClick: retry || (() => (this.pxWaiting(id, !1), lens ? this.lnGo(id, {}) : this.p3Go(id, {}))) }),
            W({ k: "pr-reload", label: "Reload Interval", kind: "is-quiet", onClick: () => location.reload() }),
          )
        : null,
    );
  },
  lnGo(n, e) {
    this.lnQ = e || {};
    ivLens(
      (i) => {
        this.lnWant === n && i.route(this.view, n, e, this.api);
      },
      () => {
        this.lnWant === n && this.pxWaiting(n, !0);
      },
    );
  },
  // practice v3: an exercise opens in practice.js (late), which hosts play.js and lenses.js inside it
  p3Go(id, e) {
    let go = () => {
      if (this.p3Want !== id) return;
      try {
        this.p3 ||
          (this.p3 = window.IVPR3(
            Object.assign({}, window.IVHost, { l, be, W, Ne, Be, tt, fe, Ut, et, F, api: this.api, place: this, REG: { list: PX3, byId: PX3_BY, secs: PX3_SECS }, B, Je, ivLens, ivLate, handoff: ivHandoff }),
          ));
      } catch (x) {
        return (console.warn("Interval practice v3 failed to start", x), this.pxWaiting(id, !0));
      }
      id === "today" ? this.p3.today() : id.startsWith("area:") ? this.p3.openArea(this.view, id.slice(5), e) : this.p3.open(this.view, id, e);
    };
    window.IVPR3 ? go() : (this.pxWaiting(id === "today" ? "" : id, !1), ivLate("practice.js?v=@@HASH:practice.js@@", () => !!window.IVPR3).then(go, () => this.p3Want === id && this.pxWaiting(id, !0)));
  },
  mount(t, e) {
    ((this.api = e),
      (this.view = l("div", { class: "iv-page iv-practice" })),
      t.appendChild(this.view),
      (this.host = t),
      e.context.subscribe((ev) => {
        if (ev?.kind === "prefs" && ev.keys && !ev.keys.some((k) => k === "spacing" || k === "text")) return;
        this.host.hidden ||
          (this.lnWant
            ? ivLens((i) => {
                this.lnWant && i.route(this.view, this.lnWant, Object.assign({}, this.lnQ, { fresh: 1 }), this.api);
              })
            : this.p3Want
              ? this.p3 && this.p3.context()
              : this.renderHome());
      }),
      this.pxBoot());
  },
  route(t, e) {
    let n = t[0];
    this.api.setLocalNav("practice", null);
    if (!n && e && e.tab === "paths") history.replaceState(null, "", "#/practice");
    if (n === "area" && t[1]) {
      let aid = PX3_AREA_ALIAS[t[1]] || t[1],
        sec = PX3_SECS.find((s) => s.id === aid);
      if (sec) {
        this.lnWant && ((this.lnWant = null), window.IVLENS?.__i?.stop(this.api), this.view.classList.remove("px-on"));
        this.p3Want = "area:" + sec.id;
        this.p3Go(this.p3Want, e);
        return;
      }
    }
    // old drill addresses (readings, bookmarks, other code) open their exercise and level
    let old = n && ivPx3Old(n, e);
    old && (history.replaceState(null, "", old.href), (e = Object.fromEntries(new URLSearchParams(old.href.split("?")[1] || ""))), (n = old.id));
    // Shape memory's reps are its first level
    n === "lens.atlas.go" && ((n = "shapes"), (e = Object.assign({}, e, { level: 2, sub: "go" })), history.replaceState(null, "", "#/practice/shapes?level=2&sub=go"));
    if (n && /^lens\./.test(n)) {
      this.p3Want && ((this.p3Want = null), this.p3 && this.p3.close());
      this.lnWant = n;
      window.IVLENS?.__i || this.pxWaiting(n, !1);
      this.lnGo(n, e);
      return;
    }
    this.lnWant && ((this.lnWant = null), window.IVLENS?.__i?.stop(this.api), this.view.classList.remove("px-on"));
    if (n && (PX3_BY[n] || n === "today")) {
      this.p3Want = n;
      this.p3Go(n, e);
      return;
    }
    this.p3Want && ((this.p3Want = null), this.p3 && this.p3.close());
    this.view.classList.remove("px-on", "iv-x3");
    this.renderHome();
  },
  // one row of the menu: icon, title, what it is, and a small line (the level you're on, how it went last time)
  prRow(href, k, icon, title, purpose, small, line) {
    return l(
      "li",
      null,
      l(
        "a",
        { class: "iv-pr-drill", href, "data-k": k },
        Be(icon),
        l("span", { class: "iv-pr-drill-t" }, l("strong", null, title), l("span", null, purpose), small ? l("small", line ? { "data-px-line": line } : null, small) : null),
        Be("arrow"),
      ),
    );
  },
  prHead(id, title, ...lede) {
    return l(
      "header",
      { class: "iv-pr-sec-head" },
      l("h2", { class: "iv-h", id }, title),
      lede.length ? l("p", { class: "iv-note" }, ...lede) : null,
    );
  },
  // the status line of an exercise: the level you're on and how the last round went
  p3Line(x, m) {
    let r = (m.x || {})[x.id];
    if (!r || !r.lv) return `${x.lv.length} levels \xB7 starts at ${x.lv[0]}`;
    let L = (r.L || {})[r.lv],
      last = L && L.last ? ` \xB7 last time ${L.last[0]} of ${L.last[1]}` : L && L.best != null && L.best >= 1 ? ` \xB7 best ${L.best}` : "";
    return `Level ${r.lv} of ${x.lv.length} \xB7 ${x.lv[r.lv - 1]}${last}`;
  },
  renderHome() {
    let m = ivPx3Mem(),
      d = new Date(),
      day = `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`,
      T = m.today && m.today.d === day && Array.isArray(m.today.q) && m.today.q.length ? m.today : null,
      e = et(this.api.context.get()),
      courses = m.courses || {};
    const defToday = [
      { ex: "find-note", lv: (m.x?.["find-note"]?.lv) || 1, done: false },
      { ex: "hear-degree", lv: (m.x?.["hear-degree"]?.lv) || 1, done: false },
      { ex: d.getDate() % 2 === 0 ? "land" : "call-answer", lv: 1, done: false },
    ];
    const todayRows = (T ? T.q : defToday).filter((b) => PX3_BY[b.ex]);
    const done = todayRows.filter((b) => b.done).length;
    const allDone = T && done === todayRows.length;
    const nextItem = todayRows.find((b) => !b.done) || todayRows[0];

    const SHORT_SEC = {
      geo: "Fretboard",
      scales: "Scales",
      chords: "Chords",
      rhythm: "Rhythm",
      ears: "Ear",
      improv: "Improv",
    };

    // 1. Hero Deck: Left = Today's 3-Round Session (visible preview + 1-tap start), Right = Active Guided Course Spotlight
    const todayCard = l(
      "section",
      { class: `iv-pr5-today${allDone ? " is-done" : ""}`, "aria-labelledby": "h-pr-today" },
      l(
        "div",
        { class: "iv-pr5-today-head" },
        l(
          "div",
          null,
          l("span", { class: "iv-kicker" }, allDone ? "Today\u2019s session \xB7 complete" : `Today\u2019s session \xB7 ${e.key}`),
          l("h2", { class: "iv-h", id: "h-pr-today" }, allDone ? "Well played today." : done > 0 ? `${done} of ${todayRows.length} rounds done` : "Three short rounds, ~8 min"),
        ),
        allDone
          ? W({ k: "pr-today", label: "Run again", icon: "play", kind: "is-quiet is-small", href: "#/practice/today" })
          : W({ k: "pr-today", label: done > 0 ? "Continue session" : "Start session", icon: "play", kind: "is-primary", href: "#/practice/today" }),
      ),
      l(
        "ol",
        { class: "iv-pr5-rounds", "aria-label": "Rounds in today\u2019s session" },
        todayRows.map((b, idx) => {
          const ex = PX3_BY[b.ex];
          const isNext = !allDone && nextItem && nextItem.ex === b.ex && !b.done;
          return l(
            "li",
            { class: b.done ? "is-done" : isNext ? "is-next" : "" },
            l(
              "a",
              { class: "iv-pr5-round", href: `#/practice/${b.ex}?level=${b.lv || 1}&today=1`, "data-k": `pr-today-row-${idx}` },
              l("span", { class: "iv-pr5-rnum", "aria-hidden": "true" }, b.done ? "\u2713" : String(idx + 1)),
              l("span", { class: "iv-pr5-rt" }, l("strong", null, ex.title), l("small", null, ex.lv[(b.lv || 1) - 1] || ex.lv[0])),
              Be("arrow"),
            ),
          );
        }),
      ),
    );

    // Pick the most relevant Guided Course to spotlight (in-progress first, else Fretboard Geography)
    const courseRanked = PX3_SECS.map((sec) => {
      const cr = courses[sec.id] || {};
      const doneN = Array.isArray(cr.done) ? cr.done.length : 0;
      const curStep = Math.min(sec.steps, Math.max(1, +cr.step || 1));
      const started = doneN > 0 || !!cr.step;
      return { sec, doneN, curStep, started, finished: doneN >= sec.steps };
    });
    const spot = courseRanked.find((c) => c.started && !c.finished) || courseRanked[0];
    const spotCard = l(
      "section",
      { class: "iv-pr5-spot", "aria-label": "Guided course spotlight" },
      l("span", { class: "iv-kicker" }, spot.started ? `In progress \xB7 ${SHORT_SEC[spot.sec.id] || spot.sec.title}` : "Guided path"),
      l("h2", { class: "iv-h" }, spot.sec.course),
      l("p", { class: "iv-note" }, spot.sec.lede),
      l(
        "div",
        { class: "iv-pr5-spot-prog" },
        l("span", { class: "iv-x4-pips", "aria-hidden": "true" }, Array.from({ length: spot.sec.steps }, (_, i) => l("i", { class: i < spot.doneN ? "is-done" : i + 1 === spot.curStep ? "is-now" : "" }))),
        l("small", null, spot.doneN > 0 ? `${spot.doneN} of ${spot.sec.steps} steps done` : `${spot.sec.steps} guided steps`),
      ),
      l(
        "div",
        { class: "iv-pr5-spot-acts" },
        W({ k: `pr-spot-go-${spot.sec.id}`, label: spot.started ? `Continue Step ${spot.curStep}` : "Open course", icon: "play", kind: "is-small", href: `#/practice/area/${spot.sec.id}` }),
        W({ k: "pr-spot-all", label: "All 6 courses", kind: "is-quiet is-small", onClick: () => { this.prTab = "courses"; this.renderHome(); } }),
      ),
    );

    const hero = l("div", { class: "iv-pr5-hero" }, todayCard, spotCard);

    // 2. Mode Switcher (Drills vs Guided Courses vs Preset Routines) + Search
    const tab = this.prTab === "courses" ? "courses" : this.prTab === "routines" ? "routines" : "drills";
    const activeSec = this.prSec || "all";
    const modeSeg = Ne({
      k: "pr-mode-seg",
      label: "Practice view",
      size: "is-small",
      value: tab,
      options: [
        { value: "drills", label: `Quick drills (${PX3.length})` },
        { value: "courses", label: `Guided courses (${PX3_SECS.length})` },
        { value: "routines", label: "Routines (6)" },
      ],
      onChange: (v) => { this.prTab = v; this.renderHome(); },
    });

    const find = l("input", {
      type: "search",
      value: this.prQuery || "",
      placeholder: "Search drills or problems: triads, rushing, ear, CAGED\u2026",
      "aria-label": "Search practice drills and courses",
      autocomplete: "off",
      spellcheck: "false",
      enterkeyhint: "search",
      "data-k": "pr-find",
    });
    const topBar = l("div", { class: "iv-pr5-bar" }, modeSeg, l("div", { class: "iv-x3-find" }, Be("search"), find));

    // 3. Quick Drills View: Clean category filter pills + Scannable 1-click Drill Cards (zero tiny pill soup!)
    const secFilterBar = l(
      "div",
      { class: "iv-pr5-cats", role: "tablist", "aria-label": "Filter drills by skill area" },
      l("button", {
        type: "button",
        role: "tab",
        "aria-selected": String(activeSec === "all"),
        class: `iv-pr5-cat${activeSec === "all" ? " is-on" : ""}`,
        "data-k": "pr-cat-all",
        onclick: () => { this.prSec = "all"; this.renderHome(); },
      }, `All (${PX3.length})`),
      PX3_SECS.map((sec) => {
        const cnt = PX3.filter((x) => x.sec === sec.id).length;
        const on = activeSec === sec.id;
        return l("button", {
          type: "button",
          role: "tab",
          "aria-selected": String(on),
          class: `iv-pr5-cat${on ? " is-on" : ""}`,
          "data-k": `pr-cat-${sec.id}`,
          onclick: () => { this.prSec = on ? "all" : sec.id; this.renderHome(); },
        }, Be(sec.icon), l("span", null, `${SHORT_SEC[sec.id] || sec.title}`), l("small", null, String(cnt)));
      }),
    );

    const drillCards = PX3.map((x) => {
      const sec = PX3_SECS.find((s) => s.id === x.sec);
      const rec = (m.x || {})[x.id];
      const lv = (rec && rec.lv) || 1;
      const L = rec && rec.L && rec.L[lv];
      const stat = L && L.last ? `Last: ${L.last[0]}/${L.last[1]}` : rec && rec.lv ? `Lv ${lv}/${x.lv.length}` : `${x.lv.length} levels`;
      const card = l(
        "a",
        { class: `iv-pr5-drill is-${x.sec}`, href: `#/practice/${x.id}`, "data-k": `pr-${x.id}`, "data-sec": x.sec },
        l(
          "div",
          { class: "iv-pr5-drill-top" },
          l("span", { class: "iv-pr5-ico", "aria-hidden": "true" }, Be(x.icon)),
          l("div", { class: "iv-pr5-drill-h" }, l("strong", null, x.title), l("span", { class: "iv-pr5-secbadge" }, SHORT_SEC[x.sec] || sec?.title || "")),
          l("span", { class: "iv-pr5-stat" }, stat),
        ),
        l("p", { class: "iv-pr5-purpose" }, x.purpose),
        l("span", { class: "iv-pr5-go" }, l("span", null, `Starts at: ${x.lv[lv - 1] || x.lv[0]}`), Be("arrow")),
      );
      card.dataset.find = `${x.title} ${sec ? sec.title : ""} ${sec ? sec.course : ""} ${x.purpose} ${x.kw} ${x.lv.join(" ")}`.toLowerCase().replace(/[\u2018\u2019']/g, "");
      return card;
    });
    const drillGrid = l("div", { class: "iv-pr5-grid", "aria-label": "Practice drills" }, drillCards);

    // 4. Guided Courses View: Clean 2-column course cards with direct launch + syllabus link
    const courseCards = PX3_SECS.map((sec) => {
      const cr = courses[sec.id] || {};
      const doneSet = new Set(Array.isArray(cr.done) ? cr.done : []);
      const curStep = Math.min(sec.steps, Math.max(1, +cr.step || 1));
      const doneN = doneSet.size;
      const status = doneN >= sec.steps ? `Complete \xB7 ${sec.steps}/${sec.steps}` : doneN > 0 || cr.step ? `Step ${curStep} of ${sec.steps}` : `${sec.steps} steps`;
      const exs = PX3.filter((x) => x.sec === sec.id);
      const card = l(
        "article",
        { class: `iv-pr5-course is-${sec.id}`, "data-k": `pr-area-card-${sec.id}` },
        l(
          "div",
          { class: "iv-pr5-course-top" },
          l("span", { class: "iv-pr5-ico", "aria-hidden": "true" }, Be(sec.icon)),
          l("div", { class: "iv-pr5-course-h" }, l("span", { class: "iv-kicker" }, sec.title), l("h3", { class: "iv-h" }, sec.course)),
          l("span", { class: "iv-pr5-stat" }, status),
        ),
        l("p", { class: "iv-note" }, sec.lede),
        l("span", { class: "iv-x4-pips", "aria-hidden": "true" }, Array.from({ length: sec.steps }, (_, i) => l("i", { class: doneSet.has(i + 1) ? "is-done" : (doneN || cr.step) && i + 1 === curStep ? "is-now" : "" }))),
        l("p", { class: "iv-pr5-course-inc" }, `Uses: ${exs.map((x) => x.title).join(" \xB7 ")}`),
        l(
          "div",
          { class: "iv-pr5-course-acts" },
          W({ k: `pr-course-${sec.id}`, label: doneN > 0 ? `Continue Step ${curStep}` : "Start course", icon: "play", kind: "is-small is-primary", href: `#/practice/area/${sec.id}` }),
          W({ k: `pr-area-${sec.id}`, label: "View syllabus & tools", kind: "is-quiet is-small", href: `#/practice/area/${sec.id}` }),
        ),
      );
      card.dataset.find = `${sec.title} ${sec.course} ${sec.lede} ${exs.map((x) => `${x.title} ${x.kw}`).join(" ")}`.toLowerCase().replace(/[\u2018\u2019']/g, "");
      return card;
    });
    const courseGrid = l("div", { class: "iv-pr5-courses", "aria-label": "Guided courses" }, courseCards);

    const drillsPanel = l("div", { class: "iv-pr5-panel", hidden: tab !== "drills" }, secFilterBar, drillGrid);
    const coursesPanel = l("div", { class: "iv-pr5-panel", hidden: tab !== "courses" }, courseGrid);
    const routinesPanel = l("div", { class: "iv-pr5-panel", hidden: tab !== "routines" }, l("p", { class: "iv-note" }, "Opening preset routines\u2026"));
    if (tab === "routines") {
      const mountR = () => {
        if (routinesPanel.isConnected && window.IVPracticeRoutinesUI && window.IVPracticeRoutinesUI.renderInto) {
          window.IVPracticeRoutinesUI.renderInto(routinesPanel, { el: l, button: W, icon: Be });
        }
      };
      if (window.IVPracticeRoutinesUI) mountR();
      else ivLate("practice.js?v=@@HASH:practice.js@@", () => !!window.IVPR3).then(() => { if (!window.IVPracticeRoutinesUI && window.IVPR3) { try { this.ensureP3 && this.ensureP3(); } catch (e) {} } mountR(); }, () => { routinesPanel.replaceChildren(l("p", { class: "iv-note" }, "Could not load routines. Reload Interval to try again.")); });
    }
    const none = l("p", { class: "iv-note iv-x3-find-none", hidden: !0 }, "Nothing here matches. Try a simpler word like scales, triads, rhythm, or ear.");

    const applyFilter = (q) => {
      const ws = String(q || "").toLowerCase().replace(/[\u2018\u2019']/g, "").split(/\s+/).filter((w) => w.length > 1 && !/^(i|my|the|a|an|to|and|of|on|in|is|it|me|can|cant|how|do|get|with)$/.test(w));
      let any = 0;
      if (ws.length) {
        drillsPanel.hidden = !1;
        secFilterBar.hidden = !0;
        coursesPanel.hidden = !0;
        routinesPanel.hidden = !0;
        drillCards.forEach((c) => {
          const hit = ws.every((w) => c.dataset.find.includes(w) || (w.length > 4 && c.dataset.find.includes(w.slice(0, -1))));
          c.hidden = !hit;
          if (hit) any++;
        });
        none.hidden = !!any;
      } else {
        none.hidden = !0;
        secFilterBar.hidden = !1;
        drillsPanel.hidden = tab !== "drills";
        coursesPanel.hidden = tab !== "courses";
        routinesPanel.hidden = tab !== "routines";
        drillCards.forEach((c) => {
          c.hidden = activeSec !== "all" && c.dataset.sec !== activeSec;
        });
      }
    };

    const remedy = ivRenderRemediationRow({ k: "today-remedy", onUpdate: () => !this.host.hidden && !this.p3Want && !this.lnWant && this.renderHome() });
    find.addEventListener("input", () => { this.prQuery = find.value; applyFilter(find.value); });
    be(this.view, hero, remedy, topBar, none, drillsPanel, coursesPanel, routinesPanel);
    applyFilter(this.prQuery || "");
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
