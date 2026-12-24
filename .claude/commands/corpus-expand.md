Audit and expand Interval's supporting content corpus (**Terms**, **Stand Fact Cards**, **Jam Progressions**, and/or **Partner Lickbook**) for: $ARGUMENTS

Follow these steps:
1. Read `dev/project/handoffs/fretscience-aug-content-charter.md` and `dev/design/TESS_VOICE.md`.
2. Search existing entries across all domains with `interval_corpus_search` to check coverage, avoid duplicate aliases, and spot missing instrument variants (`ukulele`, `bass`, `banjo`).
3. Follow domain constraints:
   - **Terms (`domain: term`):** 15–45 word `s:` in warm, curious Tess voice (exclamation marks allowed when earned), `♯`/`♭` glyphs in prose, guarded `aka:` aliases, valid `hear:` tokens, and verified `read`/`see`/`practice`/`jam` routes (pointing only to active tool-backed readings, never expunged IDs).
   - **Facts (`domain: fact`):** `≤ 240` characters, concrete musical/historical facts, practice insights, or dry Tess quips, valid tags, and verified `go:` link.
   - **Progressions (`domain: progression`):** valid Roman numerals, mode, catalogue genres, rarity, and concise `why` prose focused on harmonic feel and what to try over it in Jam.
   - **Licks (`domain: lick`):** matches `partner.js` `Brain.LEX` played degrees, curly quotes, sentence punctuation (including `!` when earned), and character caps.
4. Validate every item with `interval_corpus_validate`, stage with `interval_corpus_upsert`, and compile with `interval_corpus_build`.
