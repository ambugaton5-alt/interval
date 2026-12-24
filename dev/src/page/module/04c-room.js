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
