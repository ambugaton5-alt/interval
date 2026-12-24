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
            // An explicit mode choice in Write is part of composing. Keep
            // borrowed chords intact and let the palette follow the choice.
            if (!this.writing() && !this.linkKey && m !== S.key.mode && S.keyChosen !== m && this.fitOf(S, m) < this.fitOf(S, S.key.mode)) {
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
            (this._writeDelay = null),
            this.comparison && (this.comparison.before = false),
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
      return window.IntervalBand?.tonicName(t) || F(t);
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
    // Keep comparison local to one chord or one ending. Rebuild an
    // audition from the current key, groove and players on every change.
    changeFor(before, after) {
      const edits = [];
      if (before.sections.length !== after.sections.length) return {form:true};
      for (const [si,s] of after.sections.entries()) {
        const old = before.sections[si];
        if (s.id !== old.id || s.bars !== old.bars || s.meter !== old.meter || s.tempo !== old.tempo) return {form:true};
        for (let bar=0;bar<s.bars;bar++) {
          const prev = old.chords[bar] || [], next = s.chords[bar] || [];
          if (prev.length !== next.length) return {target:{id:s.id,bar,half:0}};
          next.forEach((c,half)=>{
            if (JSON.stringify(c)!==JSON.stringify(prev[half])) edits.push({target:{id:s.id,bar,half},original:prev[half],kind:"chord"});
          });
          const a = old.barFills?.[bar], b = s.barFills?.[bar];
          if (JSON.stringify(a)!==JSON.stringify(b))
            edits.push({target:{id:s.id,bar,half:0,tail:Math.max(a?.span || 0,b?.span || 0)},original:a,kind:"fill"});
        }
      }
      return edits.length === 1 ? edits[0] : {};
    },
    scheduleWrite(song, edit) {
      this._writeDelay = null;
      const B = window.IntervalBand;
      if (!this.songPlaying()) return;
      try {
        if (!B.updateLoop({song,writeEdit:edit}) && edit.target)
          this._writeDelay = {...edit.target,cycle:B.transport.cycle};
      } catch {
        this.api.receipt({text:"The band kept the earlier version", detail:"Choose Play from here to start with your changes."});
      }
    },
    writeRevision(before, after, undo = false) {
      const B = window.IntervalBand, edit = this.changeFor(before,after);
      const target = edit.target;
      if (!undo && edit.kind) {
        const key = [B.songId,target.id,target.bar,target.half,edit.kind].join("/");
        if (this.comparison?.key !== key) this.comparison = {key, ...edit, songId:B.songId};
        this.comparison.before = false;
      } else this.comparison = null;
      if (this.marked && !this.passage(after)) {
        if (this.marked.on) Object.assign(edit,{mode:this.st.repeat || "section",from:this.secIdx()});
        this.marked=null;
        this.api.announce("Marked bars cleared");
      } else if (this.marked?.on && edit.form) Object.assign(edit,{mode:"range",range:this.marked});
      this.scheduleWrite(after,edit);
    },
    compareEdit() {
      const B = window.IntervalBand, ref = this.comparison;
      if (!ref || ref.songId !== B.songId || !this.songPlaying()) return;
      const song = structuredClone(this.song()), p = ref.target;
      const s = song.sections.find(sec=>sec.id===p.id);
      if (!s || p.bar>=s.bars) return;
      if (!ref.before) {
        if (ref.kind==="chord") s.chords[p.bar][p.half]=ref.original;
        else if (ref.original) (s.barFills ??= {})[p.bar]=ref.original;
        else if (s.barFills) delete s.barFills[p.bar];
      }
      ref.before = !ref.before;
      this.scheduleWrite(song,{target:p});
      this.api.announce((ref.before ? "Before" : "After") + (this._writeDelay ? " · Next pass" : ""));
      this.render();
    },
    endComparison() {
      if (this.comparison?.before && this.comparison.songId === window.IntervalBand.songId)
        this.scheduleWrite(this.song(),{target:this.comparison.target});
      this.comparison = null;
    },
    editSong(t, e, nextPass = false) {
      let n = window.IntervalBand,
        o = n.songId,
        s = this.song();
      if (!s) return;
      let i = structuredClone(s);
      t(i);
      // Shortening a section also removes its out-of-range endings. Undo
      // restores the original bars and fills together.
      for (const sec of i.sections) if (sec.barFills) {
        for (const bar of Object.keys(sec.barFills)) if (+bar >= sec.bars) delete sec.barFills[bar];
        if (!Object.keys(sec.barFills).length) delete sec.barFills;
      }
      if (this.refuseBar(i, o)) return false;
      // Only reverse the fields touched by this edit. Key, tempo, mixer and
      // meter can move independently while a chord edit waits on the stack.
      const fields = [...new Set([...Object.keys(s), ...Object.keys(i)])]
        .filter(k => JSON.stringify(s[k]) !== JSON.stringify(i[k]));
      const before = JSON.stringify({ id: o, s, fields, sec: this.songSec, nextPass, mark:this.marked && !this.passage(i) ? this.marked : null, cell:this.songCell });
      (this.songUndo.push(before),
        this.songUndo.length > 60 && this.songUndo.shift());
      (this.undoLog.push("song"),
        this.undoLog.length > 120 && this.undoLog.shift(),
        (i.edited = !0),
        n.saveSong(o, i),
        this.save(),
        (this._sfSig = null),
        this.writing() && !nextPass ? this.writeRevision(s,i) : this.songPlaying() && n.updateLoop({ song: i }, nextPass),
        e && this.api.announce(e),
        this.render());
    },
    undoSong() {
      let t = this.songUndo.pop();
      if (!t) return;
      let { id, s: prior, fields, sec: n, nextPass, mark, cell } = JSON.parse(t);
      if (id !== window.IntervalBand.songId) return;
      const before = this.song(), e = structuredClone(before);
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
      if (fields.includes("beatId")) window.IntervalBand.useBeat(e.beatId || null);
      (window.IntervalBand.saveSong(id, e),
        (this._sfSig = null),
        (this.songSec = this.st.songSec = Math.min(n | 0, e.sections.length - 1)),
        (this.songCell = this.writing() ? cell || this.songCell : null),
        !this.passage() && mark && (this.marked=mark),
        this.writing() && !nextPass ? this.writeRevision(before,e,true) : this.songPlaying() && window.IntervalBand.updateLoop({ song: e }, nextPass),
        this.api.announce("Undone"),
        this.render());
    },
    songPlaying() {
      return this.playing && !!window.IntervalBand?.songPlaying;
    },
    openSong(t, { quiet: e = !1, restoring = false } = {}) {
      if (this.refuseBar(IntervalStore.getJSON("interval.band.v1")?.songs?.[t], t)) return false;
      this._writeSheet?.close();
      this.marked = this.comparison = null;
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
        (this.fillBar = null),
        this.rhythm?.clearUndo?.(),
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
      if (this.writing()) this.endComparison();
      if (this.writing() && this.songPlaying()) {
        const live = window.IntervalBand.position()?.mark;
        this.songSec = this.st.songSec = t;
        const here = live?.sid === this.song().sections[t].id;
        this.songCell = {bar:here ? live.bi : 0,half:here ? live.seg : 0};
        this.fillBar = null;
        this.save();
        this.render();
        return;
      }
      ((this.songSec = t),
        (this.fillBar = null),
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
      const marks = !this.writing() && this.songPlaying() && B.soundingMarks();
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
    names() {
      let t = this.performedForm(),
        e = this.api.context.get();
      return t.full && window.IntervalBand
        ? window.IntervalBand.changeNames(t.full, e.tonic, t.lib?.mode || e.scale)
        : null;
    },
    readings() {
      let t = this.api.context.get(), form = this.performedForm(),
        e = JSON.stringify([t.tonic, t.scale, form.bars, form.full]);
      return (this._rsig !== e && ((this._rsig = e), (this._r = Ni(this.key(), this.chords()))), this._r);
    },
    previewBars(e) {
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
          players: e.routine === true || e.band ? B.defaultBand(style) :
            style !== B.prefs.style && B.prefs.followStyle ? B.lineup(style, B.prefs.players) : B.prefs.players,
          preview: e.routine === true || !!e.band,
          title: e.name || (e.from === "circle" ? "Circle progression" : "Your progression") });
        song.sections[0].bars = bars.length;
        song.sections[0].chords = song.sections[0].chords.slice(0, bars.length);
        song.edited = true;
        if (e.routine === true) {
          song.sections[0].energy = 2;
          // Both practice charts use the same piano for the written guide.
          Object.assign(song.band.keys,{on:true,voice:"piano",part:"comp"});
          song.spice = 0;
          // Leave the guitar part open when the player takes a chorus.
          if (e.step === "improvise") song.band.gtr.on = false;
        } else if (!e.band) song.beatId = B.prefs.beatId;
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
    offerSong(e, song, names) {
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
      const draft = this.pending = { song, names, source, params:e, entry, guided:!!e.ret || source === "Neck" || e.routine === true };
      if (e.routine === true) draft.response = {study:true,
        choice:e.step === "improvise" ? {mode:"responsive"} : {mode:"steady",guide:true}};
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
        started = await B.previewTrack({ id: "handoff", song: draft.song }, {responseState:draft.response});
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
        return l("section", {class:"ivj-lesson-preview","data-k":"jam-preview","aria-labelledby":"jam-preview-title"},
          W({k:"jam-return",label:neck ? "Back to neck" : from?.label === "Reference" ? "Back to reference" : "Back to lesson",
            icon:"back",kind:"is-quiet",href}),
          l("div",{class:"iv-kicker"},neck ? "Neck preview" : "Lesson preview"),
          l("h1",{class:"iv-h",id:"jam-preview-title"},song.title),
          l("p",null,song.key.tonic + " " + song.key.mode + " · " + song.tempo + " bpm · " + song.meter + " · " + measures.length + (measures.length === 1 ? " bar" : " bars")),
          l("ol",{"aria-label":"Preview chords"},measures),
          l("p",null,"Your song is unchanged. Keep this as a new song to edit or loop it."),
          l("div",{class:"iv-row"},
            keep,
            W({k:"jam-discard",label:"Discard",kind:"is-quiet",onClick:()=>this.cancelPreview()})));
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
      if (e.study === "major-minor") {
        const hash = location.hash;
        const current = () => location.hash === hash && this.studyVisit === visitId && this.jamShown();
        return ivStudyLoad().then(study => {
          if (current()) {
            this.studyTools = study;
            this.previewBars(study.preview(e));
          }
        }, () => {
          if (current()) this.api.receipt({text:"Practice couldn’t load", detail:"Return to Practice and try again."});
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
      if (e.bars) return window.IntervalBand && this.previewBars(e);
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
      if (t[0] === "write") {
        history.replaceState(null, "", "#/jam");
        if (t[1] === "fill" && this.songMode()) return this.openFill(this.song().sections[this.secIdx()].bars - 1);
        if (["band","drums","section"].includes(t[1])) return this.openTray(t[1] === "section" ? "arrangement" : t[1]);
        return this.revealTray();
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
      if (!this.writing()) this.songCell = null;
      this.start();
    },
    cancelStart(announce = false) {
      this.bandStarting = null;
      window.IntervalBand?.stop();
      this.render();
      if (announce) this.api.announce("Band start cancelled");
    },
    deactivate() {
      this._writeSheet?.close();
      if (this.comparison?.before) this.endComparison();
      this.studyVisit = null;
      // A request still fetching samples has no transport outside Jam yet.
      if (this.bandStarting) this.cancelStart();
      if (this.pending?.saving) this.pending.saving = null;
    },
    activate() {
      if (window.IntervalBand?.barIssue(this.song())) return;
      // A direct Jam visit needs the Stand for the first Play checkpoint.
      // Its stylesheet can reload all the print fonts. Start it with the
      // room, outside the first downbeat, without holding up playback.
      window.ivStandLoad?.().catch(() => {});
      if (this.songMode() && new URLSearchParams(location.hash.split("?")[1]).get("study") !== "major-minor") {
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
            loopSong: this.repeat() === "song" || this.repeat() === "range",
            range: this.repeat() === "range" ? this.marked : null,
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
                window.IVStand && window.IVStand.checkpoint && window.IVStand.checkpoint(),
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
                this.writing() && s!==this.song() && this.scheduleWrite(this.song(),this.changeFor(s,this.song())),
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
                window.IVStand && window.IVStand.checkpoint && window.IVStand.checkpoint(),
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
    // In Write the page belongs to the player. The audio cursor can
    // cross a section or wrap a loop without rebuilding the editor.
    writeTick(t, force = false) {
      const song = this.song(), sec = song.sections[this.secIdx()];
      const m = t.mark, here = !t.counting && (m?.sid ? sec.id === m.sid : t.section === this.secIdx());
      const hits = window.IntervalBand.drumsHeard();
      if (hits.length && this.rhythmHost?.isConnected)
        this._writeHits = (this._writeHits || []).concat(hits).slice(-64);
      const prev = this._chartPos;
      const changed = force || !prev || prev.mark !== m || prev.counting !== t.counting || prev.inBar > t.inBar + .5;
      this._chartPos = t;
      if (this.fillBar != null && this.wtab() === "drums" && (changed || prev?.step !== t.step)) {
        const grid = this.inspHost?.querySelector(".ivj-fill-grid");
        grid?.querySelectorAll(".is-step").forEach(el=>el.classList.remove("is-step"));
        if (here && t.bar === this.fillBar) grid?.querySelectorAll(`[data-step="${t.step}"]`).forEach(el=>el.classList.add("is-step"));
      }
      if (!changed && t.beat === prev.beat) return;
      const sounding = here ? this.cellIndex({bar:t.bar,half:t.half}) : -1;
      this.pos = {bar:t.bar ?? -1, step:t.counting ? -1 : t.beat, counting:t.counting,
        pulses:t.beats, chord:sounding >= 0 ? sounding : Math.max(0,this.cellIndex())};
      this.dockCount?.set(t.bar,t.beat,t.beats,Number(m?.meter?.split("/")[1]) || this.countDenominator,t.counting,
        !m?.meter || m.meter===song.meter ? song.groups : null);
      if (changed) {
        this.writeNow = sounding;
        this.paintRail();
        if (sounding >= 0 && !force) {
          this.lightGrip(t);
          if (this.boardHost?.offsetWidth) this.paintChord();
        }
        this.view.querySelectorAll(".ivj-secs [data-k^=ivs-sec-]").forEach(el=>{
          const index = Number(el.dataset.k.slice(8));
          const on = !t.counting && (m?.sid ? song.sections[index]?.id === m.sid : index === t.section);
          el.classList.toggle("is-now",on);
          if (on) el.setAttribute("aria-current","true"); else el.removeAttribute("aria-current");
          el.querySelectorAll("[data-measure]").forEach(mark=>mark.classList.toggle("is-sounding",on && Number(mark.dataset.measure)===t.bar));
        });
        this.paintWriteStatus();
      }
      this.view.querySelector(".ivj-secs .is-now")?.style.setProperty("--beat-ink", String(t.beat % 2 ? .68 : 1));
      this.paintBeat();
      this.response?.paint?.(t);
      const label = t.counting ? "Count-in" : [m?.name, song.sections.find(s=>s.id===m?.sid)?.name].filter(Boolean).join(" · ");
      this.api.audio.update?.({label,beat:this.pos.step,beats:t.beats,tempo:t.tempo});
    },
    paintWriteStatus() {
      const extra = this.view.querySelector('[data-k="jam-hear-next"]');
      if (extra) {
        const t = window.IntervalBand.transport;
        extra.setAttribute("aria-pressed",String(t.opts?.extraCycle!=null && t.opts.extraCycle===t.cycle));
      }
      const el = this.view.querySelector(".ivj-edit-status");
      if (!el) return;
      let text = "";
      if (this.playing && this._writeDelay && this._writeDelay.id === this.song().sections[this.secIdx()]?.id) {
        const {bar,half,cycle} = this._writeDelay, B = window.IntervalBand;
        const t = this._chartPos;
        if (B.transport.cycle > cycle && B.transport.position()?.arr === B.transport.arr) this._writeDelay = null;
        else if (bar === (this.wtab()==="drums" ? this.fillBar : this.songCell?.bar)) {
          const heard = this.writeNow >= 0 && t?.bar === bar && t.half === half && t.mark?.name;
          text = (heard ? heard+" now · " : "") + (this.repeat()==="off" ? "Next play" : "Next pass");
        }
      }
      const p = this.passage();
      if (p && this.marked.on && this.songCell) {
        const idx=p.find({id:this.song().sections[this.secIdx()].id,bar:this.songCell.bar});
        if (idx<p.a || idx>p.b) text="Outside loop";
      }
      if (el.textContent !== text) el.textContent = text;
    },
    bandTick() {
      if (!this.bandOn()) return;
      let t = window.IntervalBand.position();
      if (t && this.writing() && this.songPlaying()) {
        this.writeTick(t);
        this._bandFrame = requestAnimationFrame(() => this.bandTick());
        return;
      }
      t &&
        t.section != null &&
        t.section !== this.songSec &&
        ((this.songSec = t.section),
        (this.st.songSec = t.section),
        (this.songCell = null),
        (this.fillBar = null),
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
          s = t.counting ? -1 : t.beat;
        if (
          (s !== this.lastBeat || o) &&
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
        // Count in the whole bar, even when a second chord starts halfway through.
        this.dockCount?.set(t.bar, t.beat, t.beats, Number(t.mark?.meter?.split("/")[1]) || this.countDenominator,
          t.counting, this.songMode() ? this.song()?.groups : null);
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
          this.api.audio.update?.({ label: i, beat: Math.max(-1, s), beats: t.beats, tempo: t.tempo }));
      }
      if (this._bandFrame) cancelAnimationFrame(this._bandFrame);
      this._bandFrame = requestAnimationFrame(() => this.bandTick());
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
            const pulse = Math.floor(c / e.sub);
            this.dockCount?.set(Math.max(0, d), pulse, e.beats, this.countDenominator, r < i);
            if (
              ((this.pos = { bar: r, step: c, pulse, pulses: e.beats, chord: d < 0 ? this.pos.chord : d, counting: r < i }),
              this.paintPlayhead(),
              this.paintBeat(),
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
      if (this.songMode() && this.repeat()==="range") {
        const p=this.passage(), sec=this.song().sections[this.secIdx()], cells=this.cells();
        if (!p || !cells[t]) return null;
        const index=p.find({id:sec.id,bar:cells[t].bar});
        if (index>=p.a && index<=p.b) {
          const end=sec.id===p.end.id ? cells.findLastIndex(c=>c.bar===p.end.bar) : cells.length-1;
          const first=sec.id===p.start.id ? cells.findIndex(c=>c.bar===p.start.bar) : -1;
          let next=t;
          for (let i=0;i<cells.length;i++) {
            if (++next>end) {
              if (first<0 || sec.id!==p.end.id || window.IntervalBand.transport.opts?.extraCycle===window.IntervalBand.transport.cycle) return null;
              next=first;
            }
            if (next===t || !e[next]) break;
            if (e[next].symbol!==e[t].symbol) return next;
          }
          return null;
        }
      }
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
      if (this.vamp() || this.repeat() === "section" || !this.songMode()) return null;
      const sections = this._performed?.sections;
      if (!sections) return null;
      const si = this.secIdx(), ctx = this.api.context.get(), now = this.chords()[t];
      for (let n = si + 1; n < (this.repeat() === "song" ? si + sections.length + 1 : sections.length); n++) {
        for (const token of sections[n % sections.length]) {
          const chord = this.readChord(token, window.IntervalBand.ivNumeral(token, this.modeOf(ctx.scale)), ctx);
          if (chord.symbol !== now?.symbol) return Ni(this.key(), [chord])[0];
        }
      }
      return null;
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
    // jam v2: the rail's now / next marks and the beat counter, painted in place on a change
    paintRail() {
      let rail = this.view.querySelector(".iv-jam-rail");
      if (!rail) return;
      let a = this.writing() && this.songPlaying() ? this.writeNow : Math.max(0, this.pos.chord),
        r = a >= 0 ? this.nextChange(a) : null,
        lis = [...rail.children];
      lis.forEach((li, w) => {
        let now = w === a && this.playing,
          nx = w === r && this.playing && !this.vamp();
        (li.classList.toggle("is-now", now), li.classList.toggle("is-next", nx), li.classList.toggle("is-sel", w === a && !this.playing));
        let slot = li.querySelector(".ivj-beat");
        if (slot && (now || nx || slot.firstChild)) slot.replaceWith(this.beatSlot(w, a, nx));
      });
      this.paintPair();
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
    // Ranges are rehearsal state. Section IDs survive reordering and
    // split chords share one bar address. No edits to the stored song.
    passage(song = this.song(), mark = this.marked) {
      if (!song || !mark || mark.songId !== window.IntervalBand.songId) return null;
      if (this._passage?.song===song && this._passage.mark===mark) return this._passage.value;
      const bars = song.sections.flatMap((s,si)=>Array.from({length:s.bars},(_,bar)=>({id:s.id,bar,si})));
      const find = p=>bars.findIndex(m=>m.id===p.id && m.bar===p.bar);
      const a = find(mark.from), b = find(mark.to);
      if (a<0 || b<a || mark.ids !== bars.slice(a,b+1).map(m=>m.id).join("/")) return null;
      const start = bars[a], end = bars[b], local = start.id===end.id;
      const label = local ? (a===b ? "Bar "+(start.bar+1) : (start.bar+1)+"–"+(end.bar+1)) : (b-a+1)+" bars";
      const value = {bars,a,b,find,start,end,label,extra:b+1<bars.length};
      this._passage = {song,mark,value};
      return value;
    },
    setPassage(first,last,on=false) {
      const song = this.song(), sections = song.sections;
      const bars = sections.flatMap(s=>Array.from({length:s.bars},(_,bar)=>({id:s.id,bar})));
      const index = p=>bars.findIndex(m=>m.id===p.id && m.bar===p.bar);
      let a = index(first), b = index(last);
      if (a<0 || b<0) return;
      if (b<a) [a,b] = [b,a];
      this.marked = {songId:window.IntervalBand.songId,from:bars[a],to:bars[b],on,
        ids:bars.slice(a,b+1).map(m=>m.id).join("/")};
      if (on) this.setWriteLoop("range");
      else { this.api.announce("Marked "+this.passage().label); this.render(); }
    },
    setWriteLoop(mode) {
      const active = mode==="range";
      if (active && !this.passage()) return;
      if (this.marked) this.marked.on = active;
      if (mode==="chord" || (this.playing && !this.songPlaying())) {
        if (active) { this.start(); this.render(); }
        else this.setRepeat(mode);
        return;
      }
      if (!active) {
        this.st.repeat = mode;
        this.st.repeatTouched = true;
        this.save();
      }
      if (this.songPlaying()) this.scheduleWrite(this.song(),{mode,range:active ? this.marked : null,from:this.secIdx()});
      this.api.announce(active ? "Loop "+this.passage().label : mode==="off" ? "Play once" : "Loop "+mode);
      this.render();
    },
    hearNext() {
      if (!this.songPlaying() || !this.marked?.on || !this.passage()?.extra) return;
      this.scheduleWrite(this.song(),{extra:true});
      this.api.announce("Next bar once, then back to the loop");
      this.render();
    },
    passageControls() {
      const p = this.passage(), on = p && this.marked.on;
      return l("div",{class:"ivj-range-actions"},
        p ? W({k:"jam-loop-marked",label:"Loop "+p.label,pressed:on,kind:"is-small",
          onClick:()=>this.setWriteLoop(on ? this.st.repeat || "section" : "range")}) : null,
        on && p.extra && this.songPlaying() ? W({k:"jam-hear-next",label:"Hear next bar",kind:"is-small is-quiet",
          onClick:()=>this.hearNext()}) : null,
        !p ? W({k:"jam-mark",label:"Mark bars",kind:"is-small is-quiet",icon:"loop",onClick:()=>this.markSheet()}) : null);
    },
    writeSheet(title) {
      const titleEl = l("h2",{class:"iv-h"},title);
      const sheet = l("dialog",{class:"ivj-write-sheet","aria-label":title},
        l("header",null,titleEl,W({k:"jam-sheet-close",label:"Close",kind:"is-small is-quiet",onClick:()=>sheet.close()})));
      this._writeSheet = sheet;
      sheet.addEventListener("close",()=>{
        if (this._writeSheet === sheet) this._writeSheet = null;
        sheet.remove();
      },{once:true});
      sheet.addEventListener("click",e=>{ if(e.target===sheet && (e.clientX<sheet.getBoundingClientRect().left ||
        e.clientX>sheet.getBoundingClientRect().right || e.clientY<sheet.getBoundingClientRect().top ||
        e.clientY>sheet.getBoundingClientRect().bottom)) sheet.close(); });
      this.view.closest(".iv").append(sheet);
      return sheet;
    },
    markSheet() {
      const song = this.song(), p = this.passage(), sec = song.sections[this.secIdx()];
      const list = song.sections.flatMap(s=>Array.from({length:s.bars},(_,bar)=>({id:s.id,bar,name:s.name})));
      const pick = (label,idx,k)=>l("label",null,label,l("select",{"data-k":k},list.map((b,i)=>
        l("option",{value:String(i),selected:idx===i || null},b.name+" · Bar "+(b.bar+1)))));
      const from = p?.a ?? list.findIndex(b=>b.id===sec.id && b.bar===(this.songCell?.bar || 0));
      const left = pick("From",from,"jam-range-from"), right = pick("Through",p?.b ?? from,"jam-range-to");
      const sheet = this.writeSheet("Mark bars");
      sheet.append(l("div",{class:"ivj-range-fields"},left,right),
        W({k:"jam-range-apply",kind:"is-primary",label:"Loop bars",onClick:()=>{
          sheet.close(); this.setPassage(list[left.querySelector("select").value],list[right.querySelector("select").value],true);
        }}));
      sheet.showModal();
    },
    writeLoopMenu(R,S) {
      const p = this.passage(), on = p && this.marked.on;
      const actions = [
        ...(p ? [{value:"range",label:"Loop "+p.label,action:()=>this.setWriteLoop("range")}]:[]),
        {value:"mark",label:"Mark bars",action:()=>this.markSheet()},
        ...(on && p.extra && this.songPlaying() ? [{value:"hear",label:"Hear next bar",action:()=>this.hearNext()}]:[]),
        {value:"section",label:"Loop section",hint:this.form().name},
        ...(S.sections.length>1 ? [{value:"song",label:"Loop song"}]:[]),
        {value:"chord",label:"Loop chord"},{value:"off",label:"Play once"},
        ...(p ? [{value:"clear",label:"Clear marks",action:()=>{
          this.marked=null; if(on) this.setWriteLoop(this.st.repeat || "section"); else this.render();
        }}]:[]),
        {value:"jump",label:"Play from here",action:()=>{
          this.marked=null;
          if (this.vamp()) this.st.repeat="section";
          this.startSong(this.secIdx(),Math.max(0,this.cellIndex()));
        }}
      ];
      return ivMenu({k:"jam-repeat",kind:"ivj-loop-menu"+(on?" is-marked":""),icon:"loop",value:R,title:on ? "Loop "+p.label : "Loop and playback",
        show:on ? p.label : ({chord:"Chord",off:"Once",section:S.sections.length>1?"Section":"Loop"})[R] || "Loop",
        options:actions,onChange:v=>this.setWriteLoop(v)});
    },
    numberHandle(sec,cell,number,i) {
      const point = {id:sec.id,bar:cell.bar};
      const select = (a,b) => this.setPassage(a,b,!!this.marked?.on);
      const handle = l("button",{type:"button",class:"ivj-measure","data-k":"jam-measure-"+i,
        title:"Mark bar "+number+" · Drag across bar numbers to loop a passage",
        "aria-label":"Mark "+sec.name+" bar "+number,
        onclick:e=>{
          if (handle.dragged) return;
          select((e.shiftKey || this.waitingEnd) && this.passage() ? this.marked.from : point,point);
          this.waitingEnd=!this.waitingEnd && !e.shiftKey;
          this.view.querySelector(`[data-k="jam-measure-${i}"]`)?.focus({preventScroll:true});
        }},number);
      handle.addEventListener("pointerdown",e=>{
        if (e.button!==0) return;
        handle.dragged=false;
        const p = this.passage(), at = p?.find(point);
        const start = p && p.a!==p.b && at===p.a ? this.marked.to :
          p && p.a!==p.b && at===p.b ? this.marked.from : point;
        let end=point;
        handle.setPointerCapture(e.pointerId);
        const move = ev=>{
          const li=document.elementFromPoint(ev.clientX,ev.clientY)?.closest(".iv-jam-bar");
          if (!li || li.dataset.measure==null || Math.abs(ev.clientX-e.clientX)<4) return;
          handle.dragged=true;
          end={id:sec.id,bar:Number(li.dataset.measure)};
          this.view.querySelectorAll(".iv-jam-bar[data-measure]").forEach(node=>{
            const n=Number(node.dataset.measure);
            node.classList.toggle("is-marking",n>=Math.min(start.bar,end.bar) && n<=Math.max(start.bar,end.bar));
          });
        };
        const finish = ev=>{
          handle.removeEventListener("pointermove",move);
          handle.removeEventListener("pointerup",finish);
          handle.removeEventListener("pointercancel",finish);
          this.view.querySelectorAll(".is-marking").forEach(el=>el.classList.remove("is-marking"));
          if (handle.dragged && ev.type==="pointerup") { this.waitingEnd=false; select(start,end); }
        };
        handle.addEventListener("pointermove",move);
        handle.addEventListener("pointerup",finish);
        handle.addEventListener("pointercancel",finish);
      });
      return l("span",{class:"ivj-measure-wrap"},handle);
    },
    repeat() {
      if (this.marked?.on && this.passage()) return "range";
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
    fitDeck() {
      this.view?.style.removeProperty("--deck-h");
    },
    secIdx() {
      let t = this.song();
      return t ? Math.max(0, Math.min(this.songSec, t.sections.length - 1)) : 0;
    },
    // the bar and half each rail chord stands for, in the section on show
    cells() {
      let t = this.song(),
        e = [];
      if (!t) return e;
      let n = t.sections[this.secIdx()];
      for (let o = 0; o < n.bars; o++)
        for (let s = 0; s < (n.chords[o] || [null]).length; s++) e.push({ bar: o, half: s });
      return e;
    },
    cellIndex(t = this.songCell) {
      return t ? this.cells().findIndex((e) => e.bar === t.bar && e.half === t.half) : -1;
    },
    songLength(t) {
      let e = this.api.context.get(),
        n = t.sections.reduce((s, i) => s + i.bars, 0),
        o = Math.round(n * window.IntervalBand.barSeconds(t.meter || "4/4", e.tempo));
      return `${t.meter || "4/4"} \xB7 ${n} bars, ${Math.floor(o / 60)}:${String(o % 60).padStart(2, "0")}`;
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
          e = this.writing() ? t?.querySelector(".iv-jam-bar.is-edit") :
            t?.querySelector(".iv-jam-bar.is-now") || t?.children[Math.max(0, this.pos.chord)];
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
    libraryBeat(t) {
      const e = window.IntervalBand;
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

        b = Math.max(1, Math.min(4, t.bars || 1)),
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
        };
      return {...e.fitBeat(a,i),name:t.name,meter:t.meter,from:t.id};
    },
    applyRhythm(t) {
      const e=window.IntervalBand, n=this.song();
      if (!n) return;
      const s = t.meter !== n.meter, G = Array.isArray(t.groups) && t.groups.length>1 ? t.groups : null;
      const pattern = this.libraryBeat(t);
      let r = "lib-"+t.id;
      if (e.prefs.beats[r] && JSON.stringify(e.prefs.beats[r]) !== JSON.stringify(pattern)) r+="-"+Date.now().toString(36);
      (e.saveBeat(r,pattern),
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
      (this.rhythm?.update(), !this.songPlaying() && this.bandOn() && e.updateLoop({}), this.renderRhythmLib());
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
      if (wasPlaying) this.start();
      this.api.announce(`${entry.title} ready`);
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
        c = kind === "loop" ? At.find((d) => d.id === "four-chord") || At[0] : null,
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
      const studio = this.wmode === "studio";
      if ((studio || this.writing()) && !this.studioStyles) {
        this.studioStyles = true;
        ivPlaceStyles("studio")?.then(ok => {
          if (!ok) {
            this.studioStyles = false;
            this.api.receipt({text:"Some editor styles couldn’t load", detail:"Reopen Write to retry."});
          } else if (this.writing() && this.jamShown() && this.board && this._boardWidth !== this.board.scroller.clientWidth) this.fitBoard(true);
        });
      }
      window.IntervalBand?.jamFrom?.(() => this.chartSpec());
      // Reparenting boardHost during Play / Write resets native scroll.
      // Preserve the player's view when the aperture is unchanged.
      const left = this.board?.scroller.scrollLeft;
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
        a = Math.max(0, this.pos.chord),
        r = this.nextChange(a),
        d = window.IntervalBand,
        u = this.names(),
        h = this.durs(),
        p = c ? d.STYLES[d.prefs.style] : null,
        S = this.songMode() ? this.song() : null,
        cells = S ? this.cells() : null,
        passage = this.writing() && this.passage(S),
        R = this.repeat(),
        // The editor stays live even while another section is sounding.
        writing = this.writing(),
        wtab = writing ? this.wtab() : "",
        X = S && writing ? this.barInHand() : -1,
        onPhone = this.phoneStage(),
        pair = this.phonePair() && !this.st.largeCharts,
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
          this.writeDesk ? W({
            k: "jam-write-neck", label: "Neck", kind: "is-small", pressed: !!this.st.writeNeck,
            title: "Show the fretboard and scale guides while writing",
            onClick: () => {
              this.set({writeNeck: !this.st.writeNeck});
              this.view.querySelector('[data-k="jam-write-neck"]')?.focus({preventScroll:true});
            },
          }) : this.shapes() ? this.chartSizeButton() : null,
          ivPinButton(),
        ];
      const widePlace = this.view.closest('[data-placebar="desk"]') ||
        (innerWidth >= 900 && this.view.closest('[data-placebar="rail"]'));
      this.writeDesk = !!(writing && S && !onPhone && !this.pending && widePlace);
      this.strip = this.writeDesk && !this.st.writeNeck;
      this.writeGrid = this.strip ? this.sectionDrums(S) : null;
      const inviteEl = !onPhone && !this.strip ? this.inviteLine(S) : null;
      const deskGrid = !onPhone && !this.pending && (this.writeDesk || !this.shapes() || !this.st.largeCharts);
      ((this.guideHost = this.guideHost || l("div", { class: "iv-jg" })),
        (this.songHost = this.songHost || l("div", { class: "ivj-songtab" })),
        this.view.classList.remove("is-deck", "show-neck", "show-tool"),
        this.view.classList.toggle("is-playing", !!this.playing),
        this.view.classList.toggle("ivj-writing-strip", this.strip),
        this.view.classList.toggle("has-band", c),
        this.view.classList.toggle("no-shapes", !this.shapes()),
        (this.view.dataset.jamDesk = deskGrid ? "1" : "0"),
        (this.view.dataset.jamShapes = this.shapes() ? (this.st.largeCharts && !this.writeDesk ? "large" : "on") : "off"),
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
        this.lying()
          ? null
          : l(
              "div",
              { class: `ivj-toprow${onPhone && writing && S && S.sections.length > 1 ? " has-secs" : ""}` },
              onPhone && writing && S && S.sections.length > 1 ? this.sectionNav(S) : this.trackBar(S, o),
              this.modeSwitch(),
              this.strip ? this.passageControls() : null,
            ),
        this.pending ? this.previewControls(this.pending) : null,
        deskGrid ? null : inviteEl,
        // S3 + Brain v2.8 + CF2: sections, Reharm Dial (Straight · Colorful · Spicy), Circle popover, Undo, Shapes, Pin
        // phone stage: upright, the sections keep a row of their own; on its side they share the chords' row
        onPhone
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
          ? l("div", { class: "ivj-subrow" }, !this.strip && S && S.sections.length > 1 ? this.sectionNav(S) : null, inviteEl || null)
          : null,
        this.strip ? this.writeOutline(S, cells.length) : null,
        this._jamCue && !this.playing && !writing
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
            { class: `iv-jam-rail${pair ? " ivj-index" : this.shapes() ? " ivj-gripped" : ""}${this.st.largeCharts && !this.writeDesk ? " is-large" : ""}`, "aria-label": S ? `${o.name} chords` : "Progression" },
            (() => {
              const optSeq = !pair && this.shapes() ? this.gripSeq(i.map((m, w) => u?.[w] || m.symbol)) : null;
              return i.map((m, w) => {
                let y = u?.[w] || m.symbol,
                  cell = cells?.[w],
                  number = cell ? String(cell.bar + 1) + (h[w] < 1 ? "abcd"[cell.half] : "") : String(w + 1),
                  v = o.full ? o.full[w].replace(/b(?=[IViv])/g, "♭").replace(/#(?=[IViv])/g, "♯") : o.bars[w],
                  fn = this.fnOf(v),
                  place = passage ? passage.find({id:S.sections[this.secIdx()].id,bar:cell.bar}) : -1,
                  marked = passage && place >= passage.a && place <= passage.b,
                  isNext = w === r && this.playing && !this.vamp();
                return l(
                  "li",
                  {
                    class: `iv-jam-bar${h[w] < 1 ? " is-half" : ""}${w === a && this.playing ? " is-now" : ""}${isNext ? " is-next" : ""}${w === a && !this.playing ? " is-sel" : ""}${w === X ? " is-edit" : ""}`,
                    "data-fn": fn || null,
                    "data-measure": cell ? String(cell.bar) : null,
                    "data-range": marked ? (this.marked.on ? "on" : "marked") : null,
                    "data-left": marked && place===passage.a && !cell.half ? "1" : null,
                    "data-right": marked && place===passage.b && cells[w+1]?.bar!==cell.bar ? "1" : null,
                  },
                  l(
                    "button",
                    {
                      type: "button",
                      "data-k": `jam-bar-${w}`,
                      "aria-pressed": S ? String(w === X) : null,
                      "aria-label": `${h[w] < 1 ? "Half bar" : "Bar"} ${number}: ${y}, ${v}${fn ? `, ${fn}` : ""}${this.readings()?.[w]?.chordMode ? `, ${this.readings()[w].chordMode.name}` : ""}${this.playing && !writing ? " — jump here" : S && writing ? " — change this chord" : " — hear this chord"}`,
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
                    this.beatSlot(w, a, isNext),
                  ),
                  this.strip && cell ? this.numberHandle(S.sections[this.secIdx()],cell,number,w) : null,
                  this.strip && cell ? this.writePulse(cell, w) : null,
                );
              });
            })(),
          )),
          pair ? l("div",{class:"ivj-pair"}) : null,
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
                  l("div", { class: "ivj-opts", role: "group", "aria-label": "Track options" }, ...trackOpts()),
                )
              : l("div", { class: "iv-jam-pin" }, this.guideHost, this.boardHost),
            this.legend(),
          ),
          !onPhone && writing ? this.inspector(f, g, s, e) : null,
        ),
      ),
        this.api.paintTransport?.(),
        this.paintSheets(f, g, s, e),
        S && X >= 0 && wtab === "chords" && this.renderChords(),
        wtab === "arrangement" && S && this.renderSongTab(),
        this.sheetOpen("prog") && d && this.renderLibrary(),
        wtab === "band" && c && this.renderBand(),
        wtab === "drums" && c && (this.renderRhythmLib(), this.rhythmHost.isConnected && this.renderRhythm()),
        pair && this.paintPair(),
        !studio && this.renderGuide(),
        !studio && this.renderBoard(!this.boardFitted),
        left && (this.board.scroller.scrollLeft = left),
        this.showEditor(wtab),
        c || this.tray() !== "band" || this.renderGrid());
      if (writing && this.songPlaying()) {
        const t = d.position();
        if (t) this.writeTick(t,true);
      }
      if (this.strip || this.st.largeCharts && this.shapes()) this.railFollow();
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
      return this.response;
    },
    loadResponse() {
      return ivLate("band-response.js?v=@@HASH:band-response.js@@",()=>!!window.IVBandResponse);
    },
    guideShape(sec) {
      return sec && /^I (vi IV|V vi) (IV|iv)$/.test(window.IntervalBand.sectionTokens(sec).join(" "));
    },
    openResponse() {
      if (this.wmode !== "play") {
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
      const button = W({k:"jam-response",label:state.study && state.choice?.guide ? "Guide" :
        state.study && state.choice?.mode === "responsive" ? "Responsive" : "Improvise",
        kind:"is-small",onClick:async () => {
          if (button.disabled) return;
          button.disabled = true;
          try {
            await this.loadResponse();
            if (this.jamShown() && state === this.responseState() && button.isConnected)
              window.IVBandResponse(this,state,{W,l});
          } catch { this.api.receipt({text:"Band response unavailable. Try again."}); }
          finally { button.disabled = false; }
        }});
      button.setAttribute("aria-haspopup","dialog");
      button.setAttribute("aria-label","Improvise · Band response");
      button.toggleAttribute("data-active", !!state.choice?.mode);
      button.toggleAttribute("data-listening", !!ivLiveListenActive());
      state.open = () => this.openResponse();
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
      // Use the existing flexible space. The counter collapses before the controls move.
      this.countDenominator = Number(String(meter).split("/")[1]) || 4;
      this.dockCount = this.playing && !this.bandStarting ? window.IVBeat?.counter?.() : null;
      if (this.dockCount) {
        const beats = this.barBeats();
        this.dockCount.el.classList.add("ivj-gap");
        this.dockCount.set(this.pos.pulse == null ? this.pos.bar : this.pos.chord, this.pos.pulse ?? this.pos.step,
          beats, this.countDenominator, this.pos.counting);
      }
      return [
        playButton,
        this.tempoKnob(e),
        l(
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
        this.dockCount?.el || l("span", { class: "ivj-gap" }),
        c && !this.phoneStage() ? this.responseButton() : null,
        ...ivTransportListenControls(),
        ...(() => {
          const rec = window.IntervalBand?.recorder;
          if (!rec) return [];
          const rst = rec.state();
          if (this.phoneStage() && !rst.recording && !rst.hasTake) return [];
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
        l("div", { class: "ivj-dock-cue" },
          window.IVBandResponse?.ending(this, this.responseState(), l, true),
          l("p", { class: "ivj-cue", "aria-hidden": "true" }, ...this.cueParts()),
          c && this.phoneStage() && this.wmode !== "studio" && !this.writing() ? this.responseButton() : null),
      ];
    },
    // Brain v2.8: the harmony control (reharmonization, layer 2) with instant Undo. 12 Dec 2026, Owner: the three steps
    // are named for what they do to the chords: As written (0) · Added color (1) · Swapped chords (2)
    circleButton() {
      return W({
        k: "jam-circle",
        label: "Circle",
        icon: "fifths-compass",
        kind: "is-quiet is-small ivj-circlebtn",
        title: "Show this song on the circle of fifths",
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
          title: "Circle of fifths",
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
      const name = i == null ? chord.symbol : this.names()?.[i] || chord.symbol;
      return this.gripFor(name, chord.numeral, i ?? "next");
    },
    paintPair() {
      const pair = this.view.querySelector(".ivj-pair");
      if (!pair) return;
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
    lightGrip(t, beats) {
      if (!this.jamShown()) return;
      const f = this.view.querySelector(".ivj-pair > :first-child figure.fw-chart, .iv-jam-bar.is-now figure.fw-chart");
      if (!f) return;
      if (!t) return window.IntervalLight?.strumChart(f,false,.62,57*beats/this.api.context.get().tempo,14);
      // One impression per chord. Follow the accompaniment at the audible
      // change, never the transport's next loop or an unrelated fill.
      const p=window.IntervalBand.transport?.position?.(), m=t.mark;
      const arr=p?.mark===m && p.arr, events=arr?.events;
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
      if (pair) return this.pairGrip(i,this.chords()[i])?.querySelector("figure.fw-chart");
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
        syms = [...rail.children].map((_, w) => u?.[w] || ch[w]?.symbol),
        seq = this.gripSeq(syms);
      [...rail.children].forEach((li, w) => {
        let old = li.querySelector(".ivj-grip"),
          y = syms[w],
          v = o.full ? o.full[w].replace(/b(?=[IViv])/g, "\u266D").replace(/#(?=[IViv])/g, "\u266F") : o.bars[w],
          g = y ? this.gripFor(y, v, w, seq ? seq[w] : null) : null;
        g && old && g !== old && old.replaceWith(g);
      });
    },
    // the beat counter under the chord playing (ink, like the dock's meter), and "next" under the chord coming
    beatSlot(w, a, isNext) {
      let el = l("span", { class: "ivj-beat", "aria-hidden": "true" });
      if (isNext) el.append(l("span", { class: "ivj-next" }, "next"));
      else if (w === a && this.playing && window.IVBeat) {
        let per = this.beatsPer(w),
          b = window.IVBeat.bar(per > 1 ? window.IVBeat.ctxGroups(per) : [1], "ivj-beatbar");
        // On a narrow rail show the second chord's beats as 3, 4 in 4/4.
        if (this.durs()[w] < 1 && this.cells()[w]?.half) {
          const offset = Math.round(this.barBeats() / 2);
          b.segs.forEach((s, i) => s.setAttribute("data-count", offset + i + 1));
        }
        (b.set(this.beatIn(w)), el.append(b.el), (this._beatBar = b), (this._beatW = w));
      }
      return el;
    },
    barBeats() {
      if (this.pos.pulses) return this.pos.pulses;
      const meter = this.api.context.get().meter;
      return window.IntervalBand?.METERS?.[meter?.n + "/" + meter?.d]?.beats || meter?.n || 4;
    },
    beatsPer(w) {
      let n = this.barBeats();
      if (this.durs()[w] < 1 && this.cells()[w]?.half) return Math.max(1, Math.floor(n / 2));
      return Math.max(1, Math.round(n * (this.durs()[w] || 1)));
    },
    beatIn(w) {
      let s = this.pos.pulse ?? this.pos.step;
      if (!Number.isInteger(s) || s < 0 || this.pos.counting) return -1;
      let per = this.beatsPer(w);
      return this.durs()[w] < 1 && this.cells()[w]?.half ? Math.max(0, s - Math.round(this.barBeats() / 2)) : s % per;
    },
    paintBeat() {
      if (this.strip || this.fillBar != null && this.wtab() === "drums") this.paintPulse();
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
      if (this.pending?.guided || !this.lying()) return this.api.setLocalNav("jam", back || null);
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
      if (m !== "write") this.endComparison();
      if (m === "studio" && !direct) this.studioRig = false;
      if (this.writing() && m !== "write" && this.songPlaying()) {
        const t=window.IntervalBand.position();
        if (t?.mark) {
          this.songSec = this.st.songSec = t.section;
          this.pos.chord = t.change;
        }
      }
      this.wmode = m;
      if (m === "play") { this.songCell = null; this.save(); }
      this.api.announce(m === "studio" ? "Studio" : this.writing() ? "Write. Change the chords, the sections, the band and the drums." : "Play");
      this.render();
      requestAnimationFrame(() => document.querySelector(`[data-k="jam-mode:${this.wmode}"]`)?.focus({ preventScroll: !0 }));
    },
    pickTab(v) {
      if (v !== this.wtab()) this.endComparison();
      this.wmode = "write";
      v === "chords" ? ((this.winsp = "chords"), this.render()) : ((this.winsp = "tray"), this.set({ tray: v }));
      requestAnimationFrame(() => this.inspHost?.querySelector(`[data-k="jam-tray:${v}"]`)?.focus({ preventScroll: !0 }));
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
      let c = this.hasBand(),
        tab = this.wtab(),
        S = this.songMode() ? this.song() : null,
        body =
          tab === "chords"
            ? [
                this.chordsHost,
                S && !this.writeDesk && this.songCell ? this.compactChordFields(S) : null,
                S && !this.writeDesk ? this.compactActions(S,tab) : null,
                this.writeDesk ? null : l(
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
      return (this.inspHost = l("section", { class: `ivj-insp is-${tab}`, "data-k": "jam-insp", "aria-label": "Write" }, this.trayTabs(), ...body));
    },
    chartRow(S, rail) {
      if (S?.sections.length > 1 && rail.classList.contains("ivj-index"))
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
      let rs = [];
      try { rs = this.readings() || []; } catch {}
      if (rs.length) {
        let norm = (c) => String(c || "").trim().replace(/♭/g, "b").replace(/♯/g, "#"),
          syms = new Set(rs.map((r) => norm(r?.chord?.symbol)).filter(Boolean)),
          roots = new Set([...syms].map((c) => c.split("/")[0])),
          seqRe = /([A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\d?(?:\/[A-G][#b]?)?(?:\s*[–—-]\s*[A-G][#b]?(?:m|maj|min|dim|aug|sus|add)?\d?(?:\/[A-G][#b]?)?){1,7})/g,
          m;
        while ((m = seqRe.exec(txt)) !== null) {
          let toks = m[1].split(/\s*[–—-]\s*/).map(norm).filter(Boolean);
          if (toks.some((tk) => !syms.has(tk) && !roots.has(tk.split("/")[0]))) return null;
        }
      }
      return l("p", { class: "ivj-invite", "data-k": "jam-invite" }, txt);
    },
    // a bar's editor opens under the neck on an upright phone: bring it on screen once, and put the page back when it closes
    showEditor(key) {
      let main = this.view?.closest(".iv-main");
      if (this.strip) {
        if (main && key !== this._editKey) main.scrollTop = 0;
        this._editKey = key;
        return;
      }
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
    // the string spacing that keeps every string on the first screen: the room left under the chords, shared by the strings
    neckSpacing() {
      let side = innerHeight < 460 && innerWidth > innerHeight;
      if (this.view?.closest("[data-placebar]")) {
        this.watchStage();
        if (this.writing() && this.view.closest('[data-placebar="desk"][data-middle]'))
          return Math.max(32, Math.min(50, Math.floor((innerHeight - 725) / this.api.instrument().strings)));
        const beside = !!this.view.querySelector(".ir-livebar .ir-fluid")?.clientWidth;
        if (!this.phoneStage() && !this.writing() && (beside || document.documentElement.hasAttribute("data-short") || this.view.closest('[data-placebar="desk"][data-low]'))) {
          let main = this.view?.closest(".iv-main"),
            host = this.boardHost;
          if (main && host?.isConnected && host.getClientRects().length) {
            let top = host.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop,
              n = this.api.instrument().strings || 6,
              room = main.clientHeight - top - 8,
              // Reserve the fret numbers, hand range and legend in Jam Play.
              fit = Math.floor((room - (beside ? 107 : 52)) / n);
            if (beside && fit < 50) return (this._ss = Math.max(26, fit));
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
        room = main.clientHeight - top - 4,
        fit = Math.floor((room - 41) / n),
        // Short phones use the Play spacing floor so the controls above
        // the neck and the first editor rows can stay on screen together.
        // Chords also has the three pitch fields and the shape/ending row.
        editorHeight = S && editing && this.wtab()==="chords" ? 294 : 198,
        most = editing ? Math.min(32, Math.floor((room - editorHeight - 41) / n)) : 44;
      this.view.style.setProperty("--ivj-room", `${Math.max(120, room)}px`);
      return (this._ss = Math.max(editing && !side && n <= 6 && innerHeight >= 700 ? 28 : 22, Math.min(44, most, fit)));
    },
    // fit the strings again when the room changes: Jam coming on screen, the transport docking, a rotation
    refitStage() {
      if (!this.board || !this.view?.isConnected || !this.boardHost?.getClientRects().length) return;
      if (!this.phoneStage() && !this.view.closest("[data-placebar]")) return;
      let was = this._ssDrawn;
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
      if (S && (this.writing() || this.marked?.on)) return this.writeLoopMenu(R,S);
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
        type: "button", class: "ivj-shapesbtn", "data-k": "jam-large",
        "aria-pressed": String(!!this.st.largeCharts),
        onclick: e => {
          // Keep the current bar, focus and playback intact during resize.
          this.st.largeCharts = !this.st.largeCharts;
          this.save();
          e.currentTarget.setAttribute("aria-pressed", String(this.st.largeCharts));
          if (this.phonePair()) {
            this.render();
            this.view.querySelector('[data-k="jam-large"]')?.focus({preventScroll:true});
          } else this.view.querySelector(".iv-jam-rail")?.classList.toggle("is-large", this.st.largeCharts);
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
            "bVI",
            "bVII",
            "V",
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
    // One arrangement and one selection for Write, Play and the overview.
    writeOutline(song, count) {
      const page = (by) => {
        const rail = this.view.querySelector(".iv-jam-rail");
        rail?.scrollBy({left: by * (rail.clientWidth + 8), behavior:this.scrollBehavior()});
      };
      return l("aside", {class:"ivj-outline", "aria-label":"Song overview"},
        l("div", {class:"ivj-outline-h"},
          l("div", null, l("h3", {class:"ivj-h3"}, "Song"), l("small", null, this.songLength(song))),
          W({k:"ivs-add-here", label:"+ Section", kind:"is-small", onClick:()=>this.addSection(this.secIdx())})),
        this.sectionNav(song),
        count > 4 ? l("div", {class:"ivj-page-turn"},
          W({k:"ivs-page-back", label:"Previous", kind:"is-small is-quiet", onClick:()=>page(-1)}),
          W({k:"ivs-page-next", label:"Next", kind:"is-small is-quiet", onClick:()=>page(1)})) : null);
    },
    sectionDrag(ev,index) {
      if (!this.strip || ev.button!==0 || !ev.target.closest(".ivj-ordinal")) return;
      const button=ev.currentTarget, row=button.parentElement, id=ev.pointerId;
      const move=e=>{
        const target=document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-k^=ivs-sec-]");
        for (const el of row.children) el.classList.toggle("is-drop",el===target && target!==button);
      };
      const done=e=>{
        const at=[...row.children].findIndex(el=>el.classList.contains("is-drop"));
        row.querySelector(".is-drop")?.classList.remove("is-drop");
        button.removeEventListener("pointermove",move);
        button.removeEventListener("pointerup",done);
        button.removeEventListener("pointercancel",done);
        if (e.type==="pointerup" && at>=0 && at!==index) {
          this._justMoved=true;
          setTimeout(()=>this._justMoved=false,0);
          const selected=this.song().sections[this.secIdx()].id;
          this.editSong(song=>song.sections.splice(at,0,song.sections.splice(index,1)[0]),"Section moved");
          this.songSec=this.st.songSec=this.song().sections.findIndex(s=>s.id===selected);
          this.save();
          this.render();
        }
      };
      button.setPointerCapture(id);
      button.addEventListener("pointermove",move);
      button.addEventListener("pointerup",done);
      button.addEventListener("pointercancel",done);
    },
    sectionSummary(sec, i) {
      const B = window.IntervalBand, ctx = this.api.context.get();
      const tokens = B.sectionTokens(sec).flatMap(t=>t.split(","));
      const chords = B.changeNames(tokens.slice(0, 4), ctx.tonic, ctx.scale);
      return [l("small", {class:"ivj-ordinal",title:"Drag to move section"}, String(i+1).padStart(2,"0")),
        l("strong", null, sec.name),
        l("span", null, sec.bars === 1 ? "1 bar" : `${sec.bars} bars`),
        l("small", {class:"ivj-summary"}, chords.join("   ") + (tokens.length > 4 ? "  …" : "")),
        l("i",{class:"ivj-song-bars","aria-hidden":"true"},Array.from({length:sec.bars},(_,bar)=>
          l("i",{"data-measure":String(bar),class:sec.barFills?.[bar] ? "has-fill" : ""})))];
    },
    // Match the player's precedence: section pattern, chosen beat, style.
    sectionDrums(song) {
      const B = window.IntervalBand, sec = song.sections[this.secIdx()], p = B.prefs;
      const meter = sec.meter || song.meter;
      const grid = B.gridFor(p.style, meter);
      const pattern = song.patterns?.[sec.beat];
      const beat = pattern || p.beats?.[p.beatId] || B.styleBeat(p.style, meter, sec.energy, song.groups);
      const groups = (meter===song.meter && song.groups) || B.METERS?.[meter]?.groups ||
        window.IVBeat.groups(grid.beats,Number(meter.split("/")[1]));
      const starts = new Set();
      let at = 0;
      for (const size of groups) { if (at) starts.add(at); at += size; }
      return {...grid, sec, pattern, starts, beat:B.fitBeat(beat, grid.steps)};
    },
    drumBar(grid, bar) {
      const {beat, steps, beats, sub, sec} = grid, A = window.IntervalBand.mods.arranger;
      const fill = A.barFill(sec.barFills?.[bar], sub, beats);
      const {pat} = A.beatBar(beat, bar, steps, !!fill, 1);
      const cut = fill ? steps - fill.span * sub : steps;
      const hit = (lane, i) => (i < cut ? pat[lane]?.[i] : fill.lanes[lane]?.[i-cut]) || ".";
      return {hit, fill, cut, lanes:[...new Set([...Object.keys(pat), ...Object.keys(fill?.lanes || {})])]};
    },
    writePulse(cell, w) {
      const {bar, half} = cell, grid = this.writeGrid, {sub, beats, sec} = grid;
      const {hit, fill, cut, lanes} = this.drumBar(grid, bar);
      const parts = sec.chords[bar]?.length || 1;
      const bounds = window.IntervalBand.mods.arranger.chordBoundaries(parts,grid.steps,sub);
      const marks = Array.from({length:beats}, (_, beat) => {
        const ticks = [];
        for (let k=0; k<sub; k++) {
          const i = beat * sub + k;
          if (i < bounds[half] || i >= bounds[half+1]) continue;
          const sounding = lanes.filter(k=>".goxX".indexOf(hit(k,i))>0);
          const cross = sounding.some(k=>"HOCPR".includes(k));
          const head = sounding.some(k=>!"HOCPR".includes(k));
          ticks.push(l("i", {"data-v":String(Math.max(0,...sounding.map(k=>".goxX".indexOf(hit(k,i))))),
            class:[cross?"hat":"",head?"head":""].join(" ")}));
        }
        return ticks.length ? l("span", {class:beat * sub >= cut ? "is-fill" : "",
          "data-group":grid.starts.has(beat) ? "1" : null, "data-beat":String(beat)}, ticks) : null;
      });
      const active = this.wtab() === "drums" && this.fillBar === bar;
      return l("div", {class:"ivj-pulse-row"},
        l("div", {class:"ivj-pulses", "aria-hidden":"true","data-compact":beats>6?"true":null}, marks),
        half === parts - 1 ? l("button", {type:"button", class:`ivj-fill-link${fill ? " has-fill" : ""}`,
          "data-k":`jam-fill-${w}`, "aria-pressed":String(active),
          "aria-label":`${fill ? "Edit" : "Add"} fill in ${sec.name}, bar ${bar+1}`,
          onclick:()=>this.openFill(bar)}, fill ? "Fill" : "+ Fill") : null);
    },
    syncPattern() {
      const B = window.IntervalBand, song = this.song(), beatId = B.prefs.beatId || null;
      if (song && (song.beatId || null) !== beatId) B.saveSong(B.songId, {...song,beatId});
      this.refreshPulses();
    },
    refreshPulses() {
      if (!this.strip || this.pulseFrame) return;
      this.pulseFrame = requestAnimationFrame(()=>{
        this.pulseFrame = null;
        if (!this.strip || !this.song()) return;
        this.writeGrid = this.sectionDrums(this.song());
        const cells = this.cells();
        this.view.querySelectorAll(".ivj-pulse-row").forEach((row,i)=>{
          if (cells[i]) row.replaceWith(this.writePulse(cells[i],i));
        });
        this.paintPulse();
      });
    },
    paintPulse() {
      if (this.strip) {
        this.view.querySelector(".ivj-pulses .is-on")?.classList.remove("is-on");
        const bar = this.view.querySelector(".iv-jam-rail")?.children[this.songPlaying() ? this.writeNow : this.pos.chord];
        if (this.playing && !this.pos.counting) bar?.querySelector(`[data-beat="${this.pos.pulse ?? this.pos.step}"]`)?.classList.add("is-on");
      }
      const grid = this.view.querySelector(".ivj-fill-grid");
      if (grid) {
        grid.querySelectorAll(".is-now").forEach(el=>el.classList.remove("is-now"));
        if (this.playing && !this.pos.counting && this.writeNow >= 0 && this.cells()[this.pos.chord]?.bar === this.fillBar)
          grid.querySelectorAll(`[data-beat="${this.pos.step}"]`).forEach(el=>el.classList.add("is-now"));
      }
    },
    // the track's sections, as Interval's own tabs: tap one to see and play its chords
    sectionNav(t) {
      let e = this.secIdx(),
        n = this.songPlaying();
      requestAnimationFrame(() => {
        let row = this.view.querySelector(".ivj-secnav"),
          on = row?.querySelector("button.is-on");
        if (!row) return;
        if (this.strip && on) {
          const delta = on.getBoundingClientRect().top - row.getBoundingClientRect().top;
          if (delta < 0 || delta + on.offsetHeight > row.clientHeight) row.scrollTop += delta;
          return;
        }
        let edge = () =>
          (row.classList.toggle("is-over", row.scrollWidth > row.clientWidth + 2),
          row.classList.toggle("is-end", row.scrollLeft + row.clientWidth >= row.scrollWidth - 2));
        (row.__edge || ((row.__edge = edge), row.addEventListener("scroll", edge, { passive: !0 })), edge());
        if (!on || row.scrollWidth <= row.clientWidth + 2) return;
        let x = on.offsetLeft - row.offsetLeft;
        (x < row.scrollLeft || x + on.offsetWidth > row.scrollLeft + row.clientWidth) &&
          (row.scrollTo({ left: Math.max(0, x - 24), behavior: "auto" }), edge());
      });
      return l(
        "nav",
        { class: "ivj-secnav", "aria-label": `${t.title}: sections` },
        l(
          "div",
          { class: "iv-seg is-tabs ivj-secs", role: "tablist", "aria-orientation": this.strip ? "vertical" : "horizontal" },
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
                onclick: () => { if (!this._justMoved) this.selectSection(s); },
                onpointerdown: event=>this.sectionDrag(event,s),
              },
              this.strip ? this.sectionSummary(o, s) : o.name,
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
    // Store scale offsets, never the displayed note name. Root, quality and
    // slash bass keep the same meaning when the track changes key.
    chordFields(song, cell, chord) {
      const B = window.IntervalBand, T = B.mods.theory, si = this.secIdx();
      const notes = Array.from({length:12}, (_,pc)=>({value:String(pc), label:T.spellDegree(pc,song.key)}));
      const change = (field, value)=>{
        const next = {...chord};
        if (field === "bass" && value === "") delete next.bass;
        else next[field] = field === "q" ? value : Number(value);
        if (next.bass === next.root) delete next.bass;
        if (this.editSong(s=>{
          const cells = s.sections[si].chords;
          (cells[cell.bar] ??= [null])[cell.half] = next;
        }, T.chordName(next,song.key)) === false) return;
        this.hearToken(B.romanOf(next));
        this.inspHost?.querySelector(`[data-k="ivs-${field}"]`)?.focus({preventScroll:true});
      };
      const quality = ["maj","min","5","dim","aug","sus2","sus4","6","m6","7","maj7","m7","m7b5","dim7","add9","madd9","9","maj9","m9","m11","13","69","7sus4","7b9","7#9","mmaj7","maj7s11","aug7"];
      const names = {maj:"Major",min:"Minor",dim:"Dim",aug:"Aug"};
      return l("div",{class:"ivj-chord-fields"},
        ivMenu({k:"ivs-root",label:"Root",value:String(chord.root),options:notes,onChange:v=>change("root",v)}),
        ivMenu({k:"ivs-q",label:"Quality",value:chord.q,options:quality.filter(q=>T.QUALITIES[q]).map(q=>({
          value:q, label:names[q] || T.QUALITIES[q].sfx, hint:T.chordName({root:chord.root,q},song.key)
        })),onChange:v=>change("q",v)}),
        ivMenu({k:"ivs-bass",label:"Bass",value:chord.bass == null || chord.bass === chord.root ? "" : String(chord.bass),
          options:[{value:"",label:"Root"},...notes.filter(x=>Number(x.value)!==chord.root)],onChange:v=>change("bass",v)}));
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
        u = (v) => v.replace(/b(?=[IViv])/g, "♭").replace(/#(?=[IViv])/g, "♯"),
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
        quals = curCell ? (this.moreQuals && !this.strip ? [...baseQuals, ...extraQuals] : baseQuals) : [];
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
            this.strip ? l("strong",{class:"ivj-in-hand"},this.names()?.[this.cellIndex()]) : null,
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
            W({
              k: "jam-prog",
              label: this.strip ? "Progressions" : "Progressions…",
              kind: "is-small is-quiet",
              title: "Browse chord progressions in this key",
              onClick: () => this.openSheet("prog"),
            }),
          ),
          this.strip ? this.chordFields(n,r,curCell || t.chordOf(i[r.bar].split(",")[r.half])) : null,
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
                  this.strip ? null : W({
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
            { class: "ivs-chords"+(this.strip ? " ivj-palette-page" : "") },
            this.strip && c.length>7 ? l("div",{class:"ivj-chord-set"},
              Ne({k:"jam-palette",label:"Chord selection",size:"is-small",
                value:this.moreChords?"more":"main",options:[{value:"main",label:"In key"},{value:"more",label:"More chords"}],
                onChange:v=>{
                  this.moreChords=v==="more"; this.renderChords();
                  this.chordsHost.querySelector(`[data-k="jam-palette:${v}"]`)?.focus({preventScroll:true});
                }}),
              W({k:"jam-alternatives",label:"Alternatives",kind:"is-small is-quiet",onClick:()=>this.alternatives()})
            ) : null,
            c.map((v, x) => this.strip && c.length>7 && (x>=7)!==!!this.moreChords ? null :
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
                      (this.songCell =
                        !this.st.writeAdvance ? {bar:k, half:I} :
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
                l("small", null, u(v)),
                l("strong", null, d[x]),
              ),
            ),
          ),
          this.strip || this.phoneStage() || !this.st.writeAdvance ? null :
            l("p", { class: "iv-note" }, "Choosing a chord moves the selection to the next change."),
        ),
      );
    },
    // S3: 3 permanent Build tabs — Arrangement · Band · Drums (never vanish mid-session)
    phone() {
      return matchMedia("(max-width: 700px)").matches;
    },
    tray() {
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
      if (t === "drums" || t === "rhythm") this.fillBar = null;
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
    writeChoices() {
      const B=window.IntervalBand, song=this.song(), si=this.secIdx(), sec=song.sections[si];
      const grid=this.sectionDrums(song), bar=this.fillBar ?? sec.bars-1;
      if (this.wtab()==="chords") {
        const {bar,half}=this.songCell, T=B.mods.theory;
        const from=sec.chords[bar]?.[half] || B.chordOf(B.sectionTokens(sec)[bar].split(",")[half]);
        const minor=/^(min|m(?!aj))/.test(from.q);
        const names = minor ? ["maj","m7","sus2","min"] : ["min",from.root===7?"7":"maj7","sus4","maj"];
        const spell=pc=>T.spellDegree(T.mod12(pc-T.tonicPc(song.key)),song.key);
        const base=T.chordPcs(from,song.key);
        return names.filter(q=>q!==from.q).slice(0,3).map(q=>{
          const next={...from,q}, tones=T.chordPcs(next,song.key);
          const out=base.filter(pc=>!tones.includes(pc)), add=tones.filter(pc=>!base.includes(pc));
          const held=base.filter(pc=>tones.includes(pc)).map(spell);
          const move=out.length===1 && add.length===1 ? spell(out[0])+" → "+spell(add[0]) :
            add.length===1 && !out.length ? "Add "+spell(add[0]) : tones.map(spell).join(" · ");
          return {name:T.chordName(next,song.key), hint:move+(held.length===2 ? " · Keep "+held.join(" and ") : ""),
            edit:s=>{ (s.sections[si].chords[bar] ??= [null])[half]=next; }};
        });
      }
      if (this.fillBar!=null) {
        const rise=(song.sections[si+1]?.energy || 0)>sec.energy;
        const options=[["pickup","Snare pickup","Leave space until the last beat"],
          ["toms","Tom run","Move from snare to low toms"],["build","Build","Grow louder into the change"]];
        if (rise) options.reverse();
        return options.map(([id,name,hint])=>({name,hint,edit:s=>{
          (s.sections[si].barFills ??= {})[bar]=this.ending(id,grid);
        }}));
      }
      // Match the metre first, then choose different densities close to
      // this section's energy. Never replace an explicitly scored part.
      if (grid.pattern) return [];
      const density=b=>Object.values(b.lanes).reduce((n,row)=>n+[...row.s].filter(x=>x!==".").length,0)/b.bars;
      const source=density(grid.beat), target=source*(1+((sec.energy||3)-3)*.09);
      const entries=B.RHYTHMS.filter(r=>r.meter===song.meter && r.meter===(sec.meter || song.meter) &&
        r.id!==grid.beat.from && (!song.groups || !r.groups || String(song.groups)===String(r.groups)))
        .map(row=>{const beat=this.libraryBeat(row);return {row,beat,n:density(beat)};})
        .sort((a,b)=>Math.abs(a.n-target)-Math.abs(b.n-target));
      const picks=[entries[0],entries.find(r=>r.n<source),entries.find(r=>r.n>source),...entries];
      return [...new Set(picks.filter(Boolean))].slice(0,3).map(({row,beat,n})=>({
        name:row.name,hint:(n<source?"More space":n>source?"More movement":"Similar density")+" · "+row.genre,
        row,edit:s=>{
          const id="preview-"+row.id;
          (s.patterns ??= {})[id]=beat;
          for(const x of s.sections) if(!x.beat) x.beat=id;
          s.swing=row.swing ?? null;
        }
      }));
    },
    alternatives() {
      const song=this.song(), si=this.secIdx(), sec=song.sections[si], B=window.IntervalBand;
      const chord=this.wtab()==="chords", groove=!chord && this.fillBar==null;
      const bar=chord ? this.songCell.bar : this.fillBar ?? this.songCell?.bar ?? 0;
      const sheet=this.writeSheet("Alternatives"), choices=this.writeChoices();
      const caption=groove ? "Track beat · "+song.sections.filter(s=>!s.beat).map(s=>s.name).join(", ") :
        sec.name+" · Bar "+(bar+1)+(chord ? " · "+this.names()[this.cellIndex()] : " · Fill");
      const status=l("p",{class:"ivj-audition-status",role:"status"});
      let active=null, commit=false, serial=0, audition=null;
      const restore=()=>{
        serial++;
        audition?.abort();
        audition=null;
        if (active && !commit && this.songPlaying() && this.song() === song) this.scheduleWrite(song,active);
        active=null;
      };
      const preview=async (choice,button)=>{
        restore();
        const token=serial;
        const copy=structuredClone(song);
        choice.edit(copy);
        active=this.changeFor(song,copy);
        sheet.querySelectorAll("[data-choice]").forEach(el=>el.setAttribute("aria-pressed",String(button===el)));
        if (this.songPlaying()) {
          this.scheduleWrite(copy,active);
          status.textContent=choice.name+(this._writeDelay ? " · Next pass" : " · With the band");
        } else {
          audition=new AbortController();
          status.textContent="Loading…";
          const built=B.buildSong(copy,{});
          const chosen=built.sections[si], count=chosen.bars;
          // From the selected measure into the next chord, on a disposable score.
          if (!groove) {
            const following=built.sections[si+1]?.chords?.[0] || chosen.chords[0];
            chosen.chords=[chosen.chords[bar],bar+1<count?chosen.chords[bar+1]:following];
            chosen.bars=2;
            chosen.barFills=chosen.barFills?.[bar] ? {0:chosen.barFills[bar]} : {};
          }
          try {
            const ok=await B.previewTrack({song:built},{sectionIndex:si,signal:audition.signal});
            if (token===serial) status.textContent=ok ? choice.name+" · Preview" : "Preview unavailable";
          } catch { if (token===serial) status.textContent="Preview unavailable"; }
        }
      };
      sheet.append(l("h3",null,caption));
      if (!choices.length) sheet.append(l("p",null,"Keep the written part or choose another beat in Library."));
      choices.forEach((choice,i)=>{
        const play=l("button",{type:"button",class:"ivj-alt-play","data-choice":String(i),"data-k":"jam-try-"+i,
          "aria-pressed":"false","aria-label":"Hear "+choice.name,onclick:()=>preview(choice,play)},
          Be("play"),l("span",null,l("strong",null,choice.name),l("small",null,choice.hint)));
        sheet.append(l("div",{class:"ivj-alt-row"},play,
          W({k:"jam-apply-"+i,label:"Apply",kind:"is-small",title:"Apply "+choice.name,onClick:()=>{
            restore(); commit=true; sheet.close();
            if (choice.row) this.applyRhythm(choice.row);
            else this.editSong(choice.edit,choice.name);
          }})));
      });
      const stop=W({k:"jam-alt-stop",label:this.songPlaying()?"Original":"Stop",kind:"is-small is-quiet",
        onClick:()=>{restore(); status.textContent=""; sheet.querySelectorAll("[data-choice]").forEach(el=>el.setAttribute("aria-pressed","false"));}});
      if (choices.length) sheet.append(l("div",{class:"ivj-option-set"},status,stop));
      sheet.addEventListener("close",restore,{once:true});
      sheet.showModal();
    },
    writeChordMenu() {
      return l("div",{class:"ivj-write-options"},
        W({k:"jam-play-here",label:"Play from here",kind:"is-small is-quiet",onClick:()=>{
          this.marked=null;
          if (this.vamp()) this.st.repeat="section";
          this.startSong(this.secIdx(),Math.max(0,this.cellIndex()));
        }}),
        W({k:"jam-write-options",label: ["Options","Added color","Swapped chords"][window.IntervalBand.getSpice() || 0],
          kind:"is-small is-quiet",onClick:()=>{
            const sheet = this.writeSheet("Options");
            sheet.append(l("h3",null,"Harmony · Whole song"),this.reharmDial(),
              l("div",{class:"ivj-option-set"},this.circleButton(),
              W({k:"ivs-advance",label:"Auto-advance",pressed:!!this.st.writeAdvance,kind:"is-small",
                onClick:()=>this.set({writeAdvance:!this.st.writeAdvance})})));
            sheet.addEventListener("click",e=>{if(e.target.closest("button")) sheet.close()});
            sheet.showModal();
          }}));
    },
    compareButton() {
      if (!this.songPlaying() || this.comparison?.songId !== window.IntervalBand.songId) return null;
      return W({k:"jam-compare",label:this.comparison.before ? "Before" : "Compare",pressed:!!this.comparison.before,
        kind:"is-small is-quiet",title:this.comparison.before ? "Return to the edit" : "Hear before the edit",
        onClick:()=>this.compareEdit()});
    },
    compactChordFields(song) {
      const B=window.IntervalBand, sec=song.sections[this.secIdx()], cell=this.songCell;
      const chord=sec.chords[cell.bar]?.[cell.half] || B.chordOf(B.sectionTokens(sec)[cell.bar].split(",")[cell.half]);
      return this.chordFields(song,cell,chord);
    },
    compactActions(song,tab) {
      const chord = tab === "chords", sec = song.sections[this.secIdx()];
      const bar = this.songCell?.bar ?? 0, fill = sec.barFills?.[bar];
      const shape = ()=>{
        const i=this.cellIndex(), c=this.chords()[i], name=this.names()?.[i] || c?.symbol;
        const grip=name && this.gripFor(name,c?.numeral,"shape-"+i);
        const sheet=this.writeSheet(name || "Shape");
        sheet.append(grip || l("p",null,"No shape in this position."));
        sheet.showModal();
      };
      const scored = !chord && this.fillBar==null && song.patterns?.[sec.beat];
      return l("div",{class:"ivj-compact-actions"},
        chord ? W({k:"jam-shape",label:"Shape",kind:"is-small is-quiet",onClick:shape}) : null,
        !scored && !this.vamp() ? W({k:"jam-alternatives",label:"Alternatives",kind:"is-small is-quiet",
          onClick:()=>this.alternatives()}) : null,
        this.compareButton(),
        chord ? W({k:"jam-add-fill",label:fill ? "Fill" : "+ Fill",kind:"is-small is-quiet",
          title:"Fill in "+sec.name+", bar "+(bar+1),onClick:()=>this.openFill(bar)}) : null,
        l("small",{class:"ivj-edit-status",role:"status"}));
    },
    trayTabs() {
      // Write's tabs: a bar's chord, the sections, the band, the drums. Undo stands at the end of the row.
      let song = this.songMode(),
        n = [
          song ? { value: "chords", label: "Chords", title: "Change the chord in a bar, and how the whole track is harmonized" } : null,
          { value: "arrangement", label: song ? "Section" : "Progression", title: "Sections, energy and chords" },
          { value: "band", label: "Band", title: "Style, players, rigs and room" },
          { value: "drums", label: "Drums", title: "Active band groove and customizable drum machine" },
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
        this.writeDesk ? l("small",{class:"ivj-edit-status",role:"status"}) : null,
        this.writeDesk ? this.compareButton() : null,
        this.writeDesk && !this.vamp() && ((this.wtab()==="drums" && !(this.fillBar==null && this.writeGrid?.pattern)) ||
          (!this.strip && this.wtab()==="chords")) ?
          W({k:"jam-alternatives",label:"Alternatives",kind:"is-small is-quiet",onClick:()=>this.alternatives()}) : null,
        this.writeDesk && this.wtab() === "chords" ? this.writeChordMenu() : null,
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
    openFill(bar) {
      if (this.fillBar !== bar) this.endComparison();
      this.fillBar = bar;
      this.songCell = {bar, half:0};
      if (!this.playing) {
        this.pos.chord = this.startAt = Math.max(0, this.cellIndex());
      }
      this.pickTab("drums");
    },
    patternEditor(song) {
      const grid = this.writeGrid || this.sectionDrums(song);
      const {sec, pattern} = grid;
      const fill = this.fillBar != null;
      if (fill) this.fillBar = Math.min(this.fillBar, sec.bars - 1);
      const mode = Ne({k:"jam-pattern", label:"Drums", size:"is-small", value:fill ? "fill" : "beat",
        options:[{value:"beat",label:"Beat"},{value:"fill",label:"Fill"}],
        onChange:v=>{
          if (v === "fill") this.openFill(sec.bars - 1);
          else { this.endComparison(); this.fillBar = null; this.render(); }
          this.inspHost?.querySelector(`[data-k="jam-pattern:${v}"]`)?.focus({preventScroll:true});
        }});
      // A scored part can include bass and keys and overrides the beat library.
      // Never discard it just by opening Drums.
      const part = pattern && !fill ? l("div", {class:"ivj-scored"},
        l("strong", null, pattern.name || `${sec.name} · Written part`),
        W({k:"jam-use-track-beat", label:"Use track beat", kind:"is-small",
          title:"Replace this section’s written pattern, including any linked parts. Undo restores it.",
          onClick:()=>this.editSong(s=>delete s.sections[this.secIdx()].beat, "Following the track beat")})) : null;
      return l("section", {class:`iv-jam-drums ivj-pattern${fill ? " is-fill" : ""}`},
        l("div", {class:"ivj-pattern-mode"}, mode,
          !this.writeDesk ? this.compactActions(song,"drums") : null),
        fill ? this.fillEditor(grid) : part || this.rhythmHost);
    },
    ending(id, {beats,sub}) {
        const data = {}, length = id === "pickup" || beats < 3 ? 1 : 2, n = length*sub;
        for (let i=0; i<n; i++) {
          const k = id === "toms" ? "STMF"[Math.floor(i*4/n)] : id === "build" && i%2 ? "F" : "S";
          const c = id === "build" ? "goxX"[Math.floor(i*4/n)] : i%sub ? "x" : "X";
          const seq = data[k] || ".".repeat(n);
          data[k] = seq.slice(0,i) + c + seq.slice(i+1);
        }
        return {lanes:data,span:length,sub};
    },
    fillEditor(grid) {
      const {sec, sub, beats, steps} = grid, bar = this.fillBar, si = this.secIdx();
      const {fill, hit} = this.drumBar(grid, bar), B = window.IntervalBand;
      const span = fill?.span || (beats > 2 ? 2 : 1), len = span * sub, cut = steps - len;
      const lanes = {H:"Hi-hat", S:"Snare", K:"Kick", T:"High tom", M:"Mid tom", F:"Floor tom", O:"Open hat", C:"Crash"};
      const save = (data, focus, length = span, gain = fill?.gain) => {
        this.editSong(song=>{
          const section = song.sections[si];
          if (data) (section.barFills ??= {})[bar] = {sub, span:length, lanes:data, ...(gain && gain!==1 ? {gain} : {})};
          else if (section.barFills) {
            delete section.barFills[bar];
            if (!Object.keys(section.barFills).length) delete section.barFills;
          }
        }, data ? `Fill in ${sec.name}, bar ${bar+1}` : "Fill removed");
        if (focus) this.inspHost?.querySelector(`[data-k="${focus}"]`)?.focus({preventScroll:true});
      };
      const preset = id=>{
        const part = this.ending(id,grid);
        save(part.lanes,"jam-fill-"+id,part.span,1);
      };
      const strength = this.fillStrength || "x";
      const first = this.phoneStage() ? cut : 0;
      const indices = Array.from({length:steps-first}, (_,i)=>first+i);
      const count = i=> B.mods.arranger.stepCount(i, sub);
      const block = i=>({"data-step":String(i),"data-beat":String(Math.floor(i/sub)), "data-start":i%sub===0 ? "1" : null,
        "data-group":i>first && grid.starts.has(i/sub) ? "1" : null});
      const label = `${sec.name} · Bar ${bar+1}`;
      const stroke = (event,lane,i)=>{
        if (event.button!==0 || !event.isPrimary) return;
        const node=event.currentTarget, row=node.parentElement;
        const value=event.shiftKey ? "X" : strength;
        const seq=Array.from(fill?.lanes[lane] || ".".repeat(len));
        const mark=seq[i-cut]===value ? "." : value;
        let last=i, swept=false;
        const paint=(at)=>{
          seq[at-cut]=mark;
          const b=row.querySelector(`[data-step="${at}"]`);
          if (b) {
            b.dataset.v=String(".goxX".indexOf(mark));
            b.setAttribute("aria-pressed",String(mark!=="."));
          }
        };
        const move=e=>{
          if (e.pointerId!==event.pointerId) return;
          const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest(".ivj-fill-hit");
          if (!hit || !row.contains(hit)) return;
          const at=Number(hit.dataset.step);
          if (at===last) return;
          swept=true;
          for(let j=Math.min(last,at); j<=Math.max(last,at); j++) paint(j);
          last=at;
        };
        const finish=e=>{
          node.removeEventListener("pointermove",move);
          node.removeEventListener("pointerup",finish);
          node.removeEventListener("pointercancel",finish);
          if (!swept) return;
          if (e.type==="pointercancel") { this.render(); return; }
          node.swept=true;
          save({...fill?.lanes,[lane]:seq.join("")},`ivf-${lane}-${last}`);
        };
        node.setPointerCapture(event.pointerId);
        node.addEventListener("pointermove",move);
        node.addEventListener("pointerup",finish);
        node.addEventListener("pointercancel",finish);
      };
      const cell = (lane, i)=>{
        if (i<cut) return l("span", {...block(i),class:"ivj-lead-hit","data-v":String(".goxX".indexOf(hit(lane,i))),"aria-hidden":"true"});
        const k = `ivf-${lane}-${i}`, at = i-cut, seq = fill?.lanes[lane] || ".".repeat(len);
        const level = ".goxX".indexOf(seq[at]);
        return l("button", {...block(i),type:"button","data-k":k,class:"ivj-fill-hit","data-v":String(level),
          "aria-pressed":String(level>0), "aria-label":`${lanes[lane]}, beat ${Math.floor(i/sub)+1}, step ${i%sub+1}, ${["off","ghost","soft","normal","accent"][level]}`,
          onpointerdown:event=>stroke(event,lane,i),
          onclick:event=>{
            if (event.currentTarget.swept) return;
            const v = event.shiftKey ? "X" : strength;
            const next = seq[at] === v ? "." : v;
            if (next !== "." && !this.playing) B.hit(lane, next === "X" ? 1 : next === "x" ? .77 : .34);
            save({...fill?.lanes,[lane]:seq.slice(0,at)+next+seq.slice(at+1)},k);
          },
          onkeydown:event=>{
            const row = Object.keys(lanes), pos = row.indexOf(lane);
            const move = {ArrowRight:[lane,i+1], ArrowLeft:[lane,i-1], ArrowDown:[row[pos+1],i], ArrowUp:[row[pos-1],i]}[event.key];
            if (move) {
              event.preventDefault();
              this.inspHost.querySelector(`[data-k="ivf-${move[0]}-${move[1]}"]`)?.focus();
            }
          }});
      };
      const rows = Object.keys(lanes).filter(k=>!"MOC".includes(k) || this.moreDrums || fill?.lanes[k]);
      return l("div", {class:"ivj-fill"},
        l("div", {class:"ivj-fill-tools"},
          ivMenu({k:"jam-fill-target", title:"Fill position", value:String(bar),
            options:Array.from({length:sec.bars}, (_,i)=>({value:String(i),label:`${sec.name} · Bar ${i+1}`})),
            onChange:n=>this.openFill(Number(n))}),
          [["pickup","Snare pickup"],["toms","Tom run"],["build","Build"]].map(([id,name])=>
            W({k:"jam-fill-"+id,label:name,kind:"is-small",onClick:()=>preset(id)})),
          W({k:"jam-fill-remove", label:"Remove fill",kind:"is-small is-quiet",disabled:!fill || null,onClick:()=>save(null)})),
        l("div", {class:"ivj-fill-scroll"},
          l("div", {class:"ivj-fill-grid", role:"group", "aria-label":label, style:`--steps:${indices.length}`},
            l("span", {class:"ivj-fill-caption"}, "Beat"),
            indices.map(i=>l("span",{...block(i),class:`ivj-fill-count${i>=cut?" is-tail":""}`},count(i))),
            rows.map(k=>l("div",{class:"ivj-fill-row","data-l":k},l("strong",null,lanes[k]),indices.map(i=>cell(k,i)))))),
        l("div", {class:"ivj-fill-foot"},
          W({k:"jam-fill-lanes", label:"More drums", kind:"is-small is-quiet", pressed:!!this.moreDrums,
            onClick:()=>{this.moreDrums=!this.moreDrums; this.render();}}),
          fill && beats > 2 ? ivMenu({k:"jam-fill-span", title:"Fill length", value:String(span),
            options:[{value:"1",label:"Last beat"},{value:"2",label:"Last two beats"}],
            onChange:v=>{
              const n = Number(v)*sub;
              const resized = Object.fromEntries(Object.entries(fill.lanes).map(([k,s])=>[k,s.padStart(n,".").slice(-n)]));
              save(resized,"jam-fill-span",Number(v));
            }}) : l("small",null, fill ? "Last beat" : "No written fill"),
          fill ? ivMenu({k:"jam-fill-gain",title:"Whole fill strength",value:String(fill.gain || 1),
            options:[{value:"0.68",label:"Softer"},{value:"1",label:"As written"},{value:"1.18",label:"Stronger"}],
            onChange:v=>{
              const raw=sec.barFills[bar];
              this.editSong(song=>{
                const next={...raw,gain:Number(v)};
                if (next.gain===1) delete next.gain;
                song.sections[si].barFills[bar]=next;
              },"Fill strength");
            }}) : null,
          Ne({k:"jam-fill-strength", label:"Hit strength", size:"is-small", value:strength,
            options:[{value:"g",label:"Ghost"},{value:"x",label:"Normal"},{value:"X",label:"Accent"}],
            onChange:v=>{this.fillStrength=v; this.render();}})));
    },
    trayBody(f, g, s, e) {
      let t = this.api,
        c = this.hasBand(),
        d = window.IntervalBand,
        r = this.tray();
      if (r === "drums") {
        let S0 = this.songMode() ? this.song() : null;
        if (c && S0) return this.patternEditor(S0);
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
    showStage(m) {
      m === "drums" && this.openTray("drums");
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
          const sec = this.song()?.sections[this.secIdx()];
          return { style: t.prefs.style, meter: sec?.meter || `${e.meter.n}/${e.meter.d}`,
            energy: sec?.energy ?? t.prefs.energy, tempo: sec?.tempo ?? e.tempo };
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
        onPattern: () => this.syncPattern(),
        heard: () => {
          if (!this.writing() || !this.songPlaying()) return t.drumsHeard();
          const hits=this._writeHits || []; this._writeHits=null;
          return hits;
        },
        undoEdit: () => this.undoAny(),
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
              label: "Studio Bleed",
              pressed: (t.getBleed ? t.getBleed() : 0.075) > 0.001,
              kind: "is-small",
              title: "Subtle 2 ms high-passed drum and amp room cross-bleed for live studio cohesion",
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
    // ── the library: 169 progressions, searchable, each one playable here ──
    renderLibrary() {
      let t = window.IntervalBand,
        e = this.lib,
        // band data v1: the rows' text and counts arrive after the first tap (bandtext.json); paint again once when they do
        Bt = t.ensureBandText && !this.libText && ((this.libText = !0), t.ensureBandText().then(() => this.libHost && this.libHost.isConnected && this.renderLibrary())),
        n = this.api.context.get(),
        o = t.search({ q: e.q, genre: e.genre, rarity: e.rarity }),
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
          placeholder: "Search progressions: dorian, sad\u2026",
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
          ].concat([null, ...t.GENRES].map((r) =>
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
              "Nothing matches. Try a mood (dreamy, dark), a genre, or a numeral like ♭VII.",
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
          `${t.library.length} progressions, shown in ${F(n.tonic)}. Choose a progression to play with the band. Use Play to hear it first.`,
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
      if (this.writing() && this.songMode()) this.endComparison();
      if (this.writing() && this.songMode() && this.playing) {
        this.songCell = this.cells()[t];
        this.winsp = "chords";
        this.save();
        this.render();
        this.focusBar();
        return;
      }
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
    legend() {
      return null; // marker table v1: one key per neck, drawn by the neck itself
    },
    renderGuide() {
      let t = this.positions(),
        e = this.position(),
        preview = this.studyTools?.view(this)?.control,
        n = eo.find((o) => o.id === this.st.system);
      (be(
        this.guideHost,
        l("div", { class: "iv-jam-neckhead iv-jg-read", "aria-live": "polite" }),
        l(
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
              { id: "follow", label: "Follow chords", hint: "Move the hand position to each chord\u2019s root", pressed: this.st.follow, onClick: () => this.set({ follow: !this.st.follow }) },
              !preview && { id: "preview", label: "Show the next chord", pressed: this.st.preview, onClick: () => this.set({ preview: !this.st.preview }) },
              { id: "adjust", label: "Adjust for chords outside the key", pressed: this.st.adjust, onClick: () => this.set({ adjust: !this.st.adjust }) },
              { id: "count", label: "Count-in", pressed: this.st.countIn, onClick: () => this.set({ countIn: !this.st.countIn }) },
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
                e.whole ? "Whole neck" : `${e.name} \xB7 frets ${e.span}`,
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
        ),
        l(
          "details",
          {
            class: "iv-jg-detail",
            open: this.detailOpen || null,
            ontoggle: (o) => {
              this.detailOpen = o.target.open;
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
          l("span", { class: "iv-jam-num" }, this.performedForm().full?.[o] || this.form().bars[o]),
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
      let t = Math.max(0, this.pos.chord),
        e = this.nextChange(t);
      if (
        (this.view.querySelectorAll(".iv-jam-bar").forEach((n, o) => {
          (n.classList.toggle("is-now", o === t && this.playing),
            n.classList.toggle("is-next", o === e && this.playing && !this.vamp()),
            n.classList.toggle("is-sel", o === t && !this.playing));
        }),
        this.fitNext)
      ) {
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
            colour: "colour note",
            scale: "also fits",
            terms: { scale: "scale" },
            "ring:next": p && p.chord ? `in ${p.chord.symbol}, coming next` : "in the next chord",
          },
        };
      (this.board || (this.board = tt(this.boardHost, { onCell: (D, V) => e.audio.audition(s.midiAt(D, V)) })),
        this.board.update(Q),
        this.legendHost?.remove(),
        (t || !this.boardFitted) && this.fitBoard(!0));
    },
    // marker table v1: paintLegend retired; the neck draws its own key (IntervalMarks)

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
// Activate links in their original cascade positions. Share in-flight loads.
// A failed link can be requested again on the next visit.
function ivPlaceStyles(place) {
  const loads = [];
  for (const link of document.querySelectorAll("link[data-places]")) {
    if (!link.dataset.places.split(" ").includes(place) || link.sheet) continue;
    if (!link.loadingSheet) link.loadingSheet = new Promise(resolve => {
      link.onload = link.onerror = event => {
        const ok = event.type === "load";
        link.onload = link.onerror = link.loadingSheet = null;
        if (!ok) link.removeAttribute("href");
        resolve(ok);
      };
      link.href = link.dataset.sheet;
    });
    loads.push(link.loadingSheet);
  }
  return loads.length ? Promise.all(loads).then(results => results.every(Boolean)) : null;
}
var [Pl] = await Promise.all([Fl(), ivPlaceStyles(location.hash.split(/[/?]/)[1] || "stand")]);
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
    for (const pack of window.IntervalBand.offlinePacks()) {
      const file = pack + ".json";
      const key = new URL(file,document.baseURI).pathname;
      const map = available.has(key) && await audio.match(key);
      if (!map) { missing.add(file); continue; }
      const files = pack.startsWith("kits/") ? [pack+".mp3"] :
        (await map.json()).parts.map(part=>"inst/"+part.file);
      for (const path of files) if (!available.has(new URL(path,document.baseURI).pathname)) missing.add(path);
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
