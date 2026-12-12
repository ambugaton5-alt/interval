Audit and expand Interval's supporting content corpus (**Terms**, **Stand Fact Cards**, **Jam Progressions**, and/or **Partner Lickbook**) for: $ARGUMENTS

Follow these steps:
1. Search existing entries across all domains with `interval_corpus_search` to check coverage, avoid duplicate aliases, and spot missing instrument variants (`ukulele`, `bass`, `banjo`).
2. Follow domain constraints:
   - **Terms (`domain: term`):** 15–45 word `s:` in Tess reference voice, `♯`/`♭` glyphs in prose, guarded `aka:` aliases, valid `hear:` tokens, and verified `read`/`see`/`practice`/`jam` routes.
   - **Facts (`domain: fact`):** `≤ 240` characters, verifiable musical/historical facts or dry Tess quips, valid tags, and verified `go:` link.
   - **Progressions (`domain: progression`):** valid Roman numerals, mode, catalogue genres, rarity, and concise `why` prose.
   - **Licks (`domain: lick`):** matches `partner.js` `Brain.LEX` played degrees, curly quotes, sentence punctuation, and character caps.
3. Validate every item with `interval_corpus_validate`, stage with `interval_corpus_upsert`, and compile with `interval_corpus_build`.
