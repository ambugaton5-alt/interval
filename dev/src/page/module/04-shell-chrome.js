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
