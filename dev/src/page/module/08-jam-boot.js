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
