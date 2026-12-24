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
