function Ro(t, { places: e, content: n, home: homeId, ...o }) {
  let homePlace = e.find((g) => g.id === (homeId || "stand")) || e[0];
  let s = So();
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
      l("span", { class: "iv-brand-mark", "aria-hidden": "true", html: Fa }),
      l("span", { class: "iv-brand-t" }, "Interval"),
    ),
    d = l("nav", { class: "iv-nav", "aria-label": "Places" }),
    railPip = l("span", { class: "iv-set-pip", "aria-hidden": "true", hidden: !0 }),
    barPip = l("span", { class: "iv-set-pip", "aria-hidden": "true", hidden: !0 }),
    f = l(
      "button",
      { type: "button", class: "iv-navitem iv-rail-set", "data-k": "settings-rail", onclick: () => $t() },
      l("span", { class: "iv-navitem-pill" }, Be("gear"), railPip),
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
    v = (y.appendChild(barPip), l(
      "header",
      { class: "iv-bar" },
      l("div", { class: "iv-bar-lead" }, u, m),
      l("div", { class: "iv-bar-tools" }, ctxWell, tn, w, y),
    )),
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
    ee = vo({ title: "Settings", id: "set" });
  (r.append(C, p, l("div", { class: "iv-work" }, v, $, x), k, T, q, ee.el),
    t.appendChild(r),
    new ResizeObserver(() => r.style.setProperty("--iv-bar-h", `${v.offsetHeight}px`)).observe(v),
    ($.tabIndex = -1),
    go(r));
  let Q = new Map(),
    TProv = new Map(),
    D = {
      context: s,
      audio: i,
      content: n,
      instrument: () => Ut(s.get()),
      navigate: (g, { replace: M = !1 } = {}) => (
        M ? history.replaceState(null, "", g) : (location.hash = g.replace(/^#/, "")),
        M && U()
      ),
      announce: (g) => {
        ((T.textContent = ""), requestAnimationFrame(() => (T.textContent = g)));
      },
      setLocalNav: (g, M) => {
        (a.place?.id === g && be(m, M), V.set(g, M));
      },
      setTransportProvider: (g, M) => {
        (M ? TProv.set(g, M) : TProv.delete(g), a.place?.id === g && jt());
      },
      paintTransport: () => jt(),
      setTitle: (g, M) => {
        (ce.set(g, M), a.place?.id === g && (u.textContent = M));
      },
      receipt: Ie,
      carry({ to: g, label: M, apply: A, contextPatch: P, why: G }) {
        let Y = location.hash || "#/fretboard",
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
      openSettings: () => $t(),
      places: () => e.map((g) => g.id),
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
  function U() {
    let g = Ee(location.hash),
      M = e.find((G) => G.id === g.place) || homePlace,
      A = Q.get(M.id);
    M.__mounted || (M.mount(A, D), (M.__mounted = !0));
    let P = a.place !== M;
    if ((P && a.place && q.open && q.close(), P)) {
      (a.place && (a.scroll[a.place.id] = $.scrollTop), a.place?.deactivate?.());
      for (let [G, Y] of Q) Y.hidden = G !== M.id;
      ((a.place = M),
        (r.dataset.place = M.id),
        (u.textContent = ce.get(M.id) || M.title),
        be(m, V.get(M.id) || null),
        M.activate?.(),
        ($.scrollTop = a.scroll[M.id] || 0));
    }
    (M.route?.(g.path, g.query),
      P && jt(),
      Q.get(M.id).querySelector("h1") ? u.setAttribute("role", "none") : u.removeAttribute("role"),
      (a.routes[M.id] = location.hash || `#/${M.id}`),
      Na(a.routes),
      re());
  }
  window.addEventListener("hashchange", U);
  function re() {
    be(
      d,
      ...e.map((g) => {
        let M = a.place?.id === g.id,
          A = M ? `#/${g.id}` : a.routes[g.id] || `#/${g.id}`,
          P = i.current(),
          G = !M && P?.playing && P.place === g.id;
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
            Be(g.icon),
            G ? l("span", { class: "iv-navitem-live", "aria-hidden": "true" }) : null,
          ),
          l("span", { class: "iv-navitem-t" }, g.title),
          G ? l("span", { class: "iv-sr" }, ", playing") : null,
        );
      }),
    );
  }
  function syncBackupPip() {
    let stale = !1;
    try {
      const S = window.IntervalStore,
        last = S && S.lastBackup(),
        hasWork = !!(S && (S.get("interval.practice.v3") || S.get("interval.stand.v1")));
      stale = hasWork && (!last || Date.now() - last.at > 14 * 864e5);
    } catch {}
    ((railPip.hidden = !stale), (barPip.hidden = !stale));
  }
  function J() {
    let g = s.get(),
      M = et(g),
      isMode = !["major", "minor", "majorPentatonic", "minorPentatonic"].includes(g.scale);
    (be(
      h,
      l("span", { class: `iv-ctxchip-mark${isMode ? " is-mode" : ""}`, "aria-hidden": "true" }),
      l("span", { class: "iv-ctxchip-key" }, M.keyShort),
      l(
        "span",
        { class: "iv-ctxchip-more", "aria-hidden": "true" },
        l("span", { class: "iv-ctxchip-inst" }, M.instrument),
      ),
      g.capo > 0 ? l("span", { class: "iv-ctxchip-capo", "aria-hidden": "true" }, `Capo ${g.capo}`) : null,
      Be("down", "iv-ctxchip-chev"),
    ),
      h.setAttribute("aria-label", `Key: ${M.key}. ${M.instrument}${g.capo > 0 ? `, Capo ${g.capo}` : ""}. Change`),
      (h.title = "Key and instrument (K)"),
      (h.onclick = () => (q.open ? q.close() : Fe())),
      Pe(),
      syncBackupPip(),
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
    (clearTimeout(a.receiptTimer),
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
                onClick: () => {
                  (Act.onClick && Act.onClick(), nt());
                },
              })
            : null,
          A
            ? W({
                k: "receipt-undo",
                label: "Undo",
                icon: "undo",
                kind: "is-quiet",
                onClick: () => {
                  (A(), nt());
                },
              })
            : null,
          W({ k: "receipt-close", title: "Dismiss", icon: "close", kind: "is-quiet", onClick: nt }),
        ),
      ),
      k.classList.remove("is-out"),
      (a.receiptTimer = setTimeout(nt, P)));
  }
  function nt() {
    (k.classList.add("is-out"), setTimeout(() => (k.hidden = !0), 200));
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
      q.open || q.show(),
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
    setSearchIn = l("input", {
      type: "search",
      class: "iv-set-search",
      "data-k": "set-search",
      placeholder: "Find a setting\u2026",
      "aria-label": "Find a setting",
      spellcheck: "false",
      oninput: () => applySetFilter(),
    });
    const wrap = l("div", { class: "iv-set-searchwrap" }, Be("search"), setSearchIn);
    closeBtn ? head.insertBefore(wrap, closeBtn) : head.appendChild(wrap);
  }
  function applySetFilter() {
    const qStr = (setSearchIn ? setSearchIn.value : "").trim().toLowerCase(),
      words = qStr ? qStr.split(/\s+/).filter(Boolean) : [],
      cards = [...ee.body.querySelectorAll(".iv-set-card")];
    let shown = 0;
    for (const card of cards) {
      const hay = ((card.dataset.setKw || "") + " " + (card.textContent || "")).toLowerCase(),
        ok = !words.length || words.every((w) => hay.includes(w));
      card.hidden = !ok;
      if (ok) shown++;
    }
    const emptyEl = ee.body.querySelector(".iv-set-empty");
    if (emptyEl) emptyEl.hidden = shown > 0;
    for (const tab of ee.body.querySelectorAll(".iv-set-tab")) {
      tab.classList.toggle("is-on", !words.length && tab.dataset.cat === setCat);
    }
  }
  function jumpSetCat(id) {
    setCat = id;
    if (setSearchIn && setSearchIn.value) {
      setSearchIn.value = "";
      applySetFilter();
    }
    for (const tab of ee.body.querySelectorAll(".iv-set-tab")) tab.classList.toggle("is-on", tab.dataset.cat === id);
    const pane = ee.body.querySelector(".iv-set-pane"),
      sec = ee.body.querySelector(`#set-sec-${id}`);
    if (pane && sec) {
      pane.scrollTo({ top: Math.max(0, sec.offsetTop - pane.offsetTop - 10), behavior: r.dataset.motion === "reduce" ? "auto" : "smooth" });
    }
  }
  function $t() {
    (ensureSetHeader(), setSearchIn && (setSearchIn.value = ""), ct(), ee.open());
  }
  function ct() {
    ensureSetHeader();
    s.prefs().sound === !1 && (s.setPrefs({ sound: !0, volume: 0 }), i.setVolume(0));
    const prevPane = ee.body.querySelector(".iv-set-pane"),
      prevScroll = prevPane ? prevPane.scrollTop : 0;
    let g = s.prefs(),
      ctxNow = s.get(),
      ctxMeta = et(ctxNow),
      M = (A) => {
        (s.setPrefs(A), ct());
      };
    if (g.volume > 0) setLastVol = g.volume;
    const scPref = window.IntervalScale ? IntervalScale.pref() : "auto",
      curScale = scPref === "room" ? "room" : scPref === "seat" ? "seat" : scPref === "desk" ? "compact" : g.text === "large" ? "large" : "normal",
      curZoom = window.IntervalScale ? IntervalScale.z() : 1,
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
    syncBackupPip();
    const cats = [
      { id: "look", label: "Look & display", sub: `${g.theme === "dark" ? "Black paper" : g.theme === "light" ? "Paper" : "Auto"} \xB7 ${curScale === "room" ? "Room 150%" : curScale === "seat" ? "Stand 115%" : curScale === "compact" ? "Compact" : curScale === "large" ? "Large" : "Standard"}` },
      { id: "sound", label: "Sound & engine", sub: `${g.volume === 0 ? "Silent" : Math.round((g.volume ?? 0.8) * 100) + "%"} \xB7 ${audioVal[0].toUpperCase() + audioVal.slice(1)}` },
      { id: "playing", label: "Playing & input", sub: `${ctxMeta.instrument.split(" \xB7 ")[0]} \xB7 ${spacingVal}` },
      { id: "data", label: "Your data", sub: lastBk ? "Backed up" : "No backup yet", warn: bkStale },
      { id: "about", label: "About & credits", sub: "Keys \xB7 Tour \xB7 Licences" },
    ];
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
            "data-k": `set-cat-${cItem.id}`,
            onclick: () => jumpSetCat(cItem.id),
          },
          l("span", { class: "iv-set-tab-t" }, l("b", null, cItem.label), l("small", null, cItem.sub)),
          cItem.warn ? l("span", { class: "iv-set-tab-pip", "aria-hidden": "true" }) : null,
        ),
      ),
    );

    // ── 1. Look & Display ──
    const secLook = l(
      "section",
      { class: "iv-sheet-sec iv-set-card", id: "set-sec-look", "data-set-cat": "look", "data-set-kw": "appearance theme dark light black paper display size zoom scale stand room lighting shader motion terms colorblind cvd vision" },
      l(
        "h3",
        null,
        l("span", null, "Look & display"),
        l("span", { class: "iv-set-badge" }, l("span", { class: "iv-set-swatches", "aria-hidden": "true" }, l("i", { class: "iv-set-sw is-day" }), l("i", { class: "iv-set-sw is-night" })), `${curZoom}x active`),
      ),
      l(
        "div",
        { class: "iv-grid2" },
        at(
          "Paper stock (theme)",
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
          "Size on screen",
          Ne({
            k: "set-scale",
            label: "Size on screen",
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
              { value: "seat", label: "Stand 115%", title: "Music stand distance" },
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
        l(
          "p",
          { class: "iv-note", "data-k": "set-q-note-visual" },
          "Live paper lighting casts per-frame card shadows and sounding lantern pools. High renders at up to 2x screen density; switching Off reloads the app." +
            (!ivLitOff() && Q && Q.note("visual") ? " " + Q.note("visual") : ""),
        ),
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
    const volPct = Math.round((g.volume ?? 0.8) * 100);
    const volReadout = l("span", { class: "iv-set-badge", "data-k": "set-vol-pct" }, volPct === 0 ? "Silent (0%)" : `${volPct}%`);
    const secSound = l(
      "section",
      { class: "iv-sheet-sec iv-set-card", id: "set-sec-sound", "data-set-cat": "sound", "data-set-kw": "sound audio volume mute speaker test chord strum quality studio 48khz nam amp capture improv partner haptics vibration" },
      l("h3", null, l("span", null, "Sound & engine"), volReadout),
      at(
        "Volume (0 is silent)",
        l(
          "div",
          { class: "iv-set-volrow" },
          W({
            k: "set-vol-mute",
            label: volPct === 0 ? "Unmute" : "Mute",
            icon: volPct === 0 ? "mute" : "sound",
            kind: "is-small",
            onClick: () => {
              const nv = (g.volume ?? 0.8) > 0 ? 0 : setLastVol || 0.75;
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
            },
          }),
          W({
            k: "set-vol-test",
            label: "Hear chord",
            icon: "play",
            kind: "is-small",
            onClick: () => {
              if ((s.prefs().volume ?? 0.8) <= 0) {
                Ie({ text: "Volume is at 0% (silent)", detail: "Raise Volume to audition sound." });
                return;
              }
              try {
                i.audition([40, 47, 52, 55, 59, 64]);
              } catch {}
            },
          }),
        ),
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
                "Studio plays full 48 kHz amp captures, per-fret acoustic & nylon recordings, sympathetic strings, recorded rooms and WAV export (+10\u201325 MB/guitar; reloads on change). Light uses modelled amps for older phones." +
                  (!isAmpLight() && Q.note("audio") ? " " + Q.note("audio") : "") +
                  ampNote(),
              ),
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
                "Deep plans 64 answers to each phrase and plays the best harmonic fit. Quick plays its first idea." +
                  (Q.note("partner") ? " " + Q.note("partner") : ""),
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
    const secPlaying = l(
      "section",
      { class: "iv-sheet-sec iv-set-card", id: "set-sec-playing", "data-set-cat": "playing", "data-set-kw": "playing input instrument guitar ukulele bass banjo tuning capo left right hand key metronome tempo pulse click fret spacing compressed even true luthier microphone listen mic midi input string order player tab hairline b-string" },
      l("h3", null, l("span", null, "Playing & input"), l("span", { class: "iv-set-badge" }, "One owner per setting")),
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
            l("span", null, `${ctxMeta.key} \xB7 ${ctxMeta.instrument}${ctxNow.capo > 0 ? ` \xB7 Capo ${ctxNow.capo}` : ""} \xB7 ${ctxNow.hand === "left" ? "Left-handed" : "Right-handed"}`),
          ),
          W({ k: "set-ctx-link", label: "Open Key chip \u2192", kind: "is-small", onClick: () => (ee.close(), Fe()) }),
        ),
        l(
          "div",
          { class: "iv-set-bridge" },
          l(
            "div",
            { class: "iv-set-bridge-t" },
            l("b", null, "Pulse, tempo & metronome click"),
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
      // 12 Dec 2026: these three were a key in the transport and two lines of each neck's menu. They are true of the
      // whole app, so they are set here, once.
      (() => {
        const np = ivNeckPrefs(),
          setNp = (patch) => ivSetNeckPrefs(patch, () => ct());
        return l(
          "div",
          { class: "iv-grid2", "data-k": "set-neck" },
          at(
            "Listen through",
            Ne({
              k: "set-listen-src",
              label: "Listen through",
              value: np.listenSrc === "midi" ? "midi" : "mic",
              onChange: (A) => setNp({ listenSrc: A }),
              options: [
                { value: "mic", label: "Microphone" },
                { value: "midi", label: "MIDI" },
              ],
            }),
          ),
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
        );
      })(),
    );

    // ── 4. Your Data (Promoted to Top-Level Trust Surface) ──
    const secData = ivDataSection(
      l(
        "div",
        { class: "iv-data-row", style: "margin-top:12px;padding-top:10px;border-top:1px solid var(--c-rule)" },
        W({
          k: "set-reset",
          label: "Restore defaults",
          onClick: () => {
            let A = s.reset();
            (ct(),
              Ie({
                text: "Defaults restored",
                detail: "Key, instrument, tempo and appearance. Reading places and practice history are untouched.",
                undo: () => {
                  (A(), ct());
                },
              }));
          },
        }),
      ),
      l("p", { class: "iv-note" }, "Resets key, instrument, tempo and display preferences only. Practice history and Stand pins stay untouched."),
    );
    secData.classList.add("iv-set-card");
    secData.id = "set-sec-data";
    secData.dataset.setCat = "data";
    secData.dataset.setKw = "your data backup restore export file copy json local storage undo persistence reset defaults";

    // ── 5. About, Shortcuts & Credits (set-about preserved for store.py contract) ──
    const secAbout = l(
      "details",
      { class: "iv-about iv-set-card", id: "set-sec-about", "data-k": "set-about", "data-set-cat": "about", "data-set-kw": "about tour keyboard shortcuts keys credits licences cc-by samples version", open: !0 },
      l("summary", null, l("span", null, "About Interval"), l("small", null, `v${ja} \xB7 tour, shortcuts & credits`)),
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
        l("h3", null, "Welcome tour"),
        l(
          "div",
          { class: "iv-data-row" },
          W({
            k: "set-tour",
            label: "Take the tour again",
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
              "Grand piano: Salamander Grand Piano by Alexander Holm, ",
              l("a", { href: "https://creativecommons.org/licenses/by/3.0/", target: "_blank", rel: "noopener" }, "CC BY 3.0"),
            ),
            l(
              "li",
              null,
              "Drum kits: DRSKit by the DrumGizmo team (Lars Muldjord, Bent Bisballe Nyeng) and Jes Eiler of DRSDrums, ",
              ccBy4(),
              "; MuldjordKit by Lars Muldjord and the DrumGizmo team (sfz port by kinwie), CC BY 4.0; Gogodze Phu Vol II by Karoryfer Lecolds, CC0; Virtuosity Drums by Versilian Studios and Karoryfer Samples, CC0",
            ),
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

    const emptyMsg = l("p", { class: "iv-note iv-set-empty", hidden: !0 }, "No setting matched your search. Try theme, studio, capo, left hand, spacing, or backup.");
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
        if (cur !== setCat) {
          setCat = cur;
          for (const tab of tabBar.querySelectorAll(".iv-set-tab")) tab.classList.toggle("is-on", tab.dataset.cat === cur);
        }
      },
      { passive: !0 },
    );
    be(ee.body, l("div", { class: "iv-set-hub" }, tabBar, pane));
    if (prevScroll > 0) pane.scrollTop = prevScroll;
    applySetFilter();
  }
  // a keyboard to use shortcuts with: a fine pointer that hovers (a phone has neither)
  function ivKeyboard() {
    return matchMedia("(hover: hover) and (pointer: fine)").matches;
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
    const status = l("p", { class: "iv-note iv-data-status", "data-k": "data-status", role: "status" }, last ? `Last backup: ${day(last.at)}.` : "No backup yet.");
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
    const backup = async () => {
      const t = S.exportText();
      S.requestPersist().then((ok) => ok != null && tell(ok));
      const r = await S.save(t, S.fileName());
      if (r === "saved") {
        (S.markBackedUp("file"), (status.firstChild.textContent = `Last backup: ${day(Date.now())}.`), syncBackupPip());
        say("Backup saved. Keep the file somewhere other than this device.");
      } else if (r === "unavailable") {
        (await S.copy(t))
          ? say("This view cannot save files, so the backup was copied instead. Paste it somewhere safe, or into Interval at its own address under Restore from a backup.")
          : (show(t), say("This view cannot save files. Copy the text below and paste it somewhere safe."));
      } else say("The backup was not saved.");
    };
    const copy = async () => {
      const t = S.exportText();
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
    const undoInfo = S.undoInfo();
    return l(
      "section",
      { class: "iv-sheet-sec iv-data" },
      head,
      status,
      l(
        "div",
        { class: "iv-data-row" },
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
    (jt(g), !!g?.playing != !!a.navLive && ((a.navLive = !!g?.playing), re()));
  });
  let ye = { key: null };
  function jt(g = i.current()) {
    // S3: unified persistent bottom Transport Bar — merges .iv-dock and .ivj-dock into one bar across all rooms
    let prov = a.place && TProv.get(a.place.id);
    if (prov) {
      let nodes = prov(g);
      if (nodes) {
        ((x.hidden = !1),
          x.classList.add("is-jam", "ivj-dock"),
          r.classList.add("has-dock"),
          (ye.key = `prov:${a.place.id}`),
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
          ye.meter.el,
          ye.tmenu,
          l("div", { class: "iv-dock-what" }, l("span", { class: "iv-dock-owner" }, g.owner), ye.label),
          ...ivTransportListenControls(),
          M ? W({ k: "dock-go", label: "Return", icon: "arrow", kind: "is-quiet", href: g.href }) : null,
        ),
      )),
      ye.label.textContent !== (g.label || "") && (ye.label.textContent = g.label || ""),
      (ye.tempo.textContent = g.tempo),
      window.IVDockMeter.update(ye.meter, g));
  }
  let wt = Ao(r, D);
  document.addEventListener("keydown", (g) => {
    let M = /input|textarea|select/i.test(g.target.tagName) || g.target.isContentEditable,
      A = document.querySelector("dialog[open]:not(.iv-panel)");
    if ((g.key === "k" && (g.metaKey || g.ctrlKey)) || (g.key === "/" && !M)) (g.preventDefault(), wt.open());
    else if (g.key.toLowerCase() === "k" && !M && !A && !g.metaKey && !g.ctrlKey && !g.altKey)
      (g.preventDefault(), q.open ? q.close() : Fe());
    else if (g.key === "Escape" && q.open && !A) q.close();
    else if (g.key === "Escape" && !M && i.isPlaying() && !A) i.stopAll();
    else if (g.key === " " && !g.repeat && !g.defaultPrevented && !A) {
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
  return (J(), U(), { api: D, context: s, audio: i, route: U, find: wt });
}
